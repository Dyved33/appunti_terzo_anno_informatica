const express = require("express");
const mysql = require("mysql2");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const app = express();
const PORT = 8000;

// salva "salt:hash" con salt casuale così due password uguali daranno hash diversi
function creaHash(password) {
    const salt = crypto.randomBytes(16).toString("hex");//generazione del salt di 16 byte casuali scritti in esadecimale
    const hash = crypto.scryptSync(password, salt, 64).toString("hex");//calcolo di un hash  di 64 byte composto da password + salt
    return salt + ":" + hash;
}

// ricalcola l'hash con il salt salvato e lo confronta con quello nel DB
function verificaPassword(password, salvato) {
    const [salt, hash] = salvato.split(":");// divide la stringa del DB in salt e hash
    const calcolato = crypto.scryptSync(password, salt, 64);// ricalcola l'hash con password e salt 
    const atteso = Buffer.from(hash, "hex");// hash salvato viene convertito da esadecimale a byte 
    if (calcolato.length !== atteso.length) {
        return false;// perché timingSafeEqual necessita di due stringhe della stessa lunghezza
    }
    return crypto.timingSafeEqual(calcolato, atteso);//confronto tra calcolato e atteso con tempo sempre uguale (=== si ferma al primo byte e un attaccante può capire cosa ha indovinato)
}

// middleware che logga metodo, URL e durata della richiesta
app.use((req, res, next) => {
    const start = Date.now();
    res.on("finish", () => {
        const duration = Date.now() - start;
        console.log(`${req.method} ${req.url} - ${duration}ms`);
    });
    next();
});

// limita da dove il browser può caricare risorse.
// - script-src: solo dal nostro server e da gstatic (Google Charts); blocca <script> inline e domini esterni (protezione XSS)
// - style-src: include 'unsafe-inline' solo perché Google Charts applica stili inline agli SVG e ai tooltip dei grafici
app.use((req, res, next) => {
    res.setHeader(
        "Content-Security-Policy",
        "default-src 'self'; script-src 'self' https://www.gstatic.com; style-src 'self' 'unsafe-inline' https://www.gstatic.com"
    );
    next();
});

app.use(express.json());// converte il body JSON delle richieste POST in oggetto JavaScript
app.use(cookieParser());// popola req.cookies

app.use(express.static(__dirname + "/public"));// non serve autenticazione

const pool = mysql.createPool({
    host: "localhost",
    user: "admin",
    password: "pass1",
    database: "bitmarket",
    waitForConnections: true,// mette in coda le richieste 
    connectionLimit: 10,//max connessioni mantenute
    queueLimit: 0// nessun limite alla lunghezza della coda
});

// Secret JWT casuale per ogni utente, salvato nel DB e cambiato a ogni login/logout.
// Vantaggi:
// - al logout il secret viene azzerato, quindi un token rubato smette subito di valere (risolve il token replay);
// - se un secret viene compromesso, vale solo per quell'utente e solo fino al login successivo.
// Svantaggi:
// - a ogni richiesta protetta il server interroga il DB per leggere il secret: si perde il vantaggio
//   stateless del JWT e nella pratica diventa simile a una sessione;
// - un nuovo login cambia il secret e chiude le sessioni aperte su altri browser dello stesso utente
//   (una sola sessione attiva per utente).
async function verificaToken(token) {
    if (!token) {
        return null;
    }

    // Passo 1: jwt.decode legge userId SENZA verificare la firma; serve solo a sapere quale secret cercare nel DB
    const decodificato = jwt.decode(token);
    if (!decodificato || !Number.isInteger(decodificato.userId) || decodificato.userId <= 0) {
        return null;
    }

    // Passo 2: legge il secret dell'utente dal DB e verifica firma + algoritmo HS256
    // (impedisce che un token manomesso con "alg": "none" venga accettato)
    const [righe] = await pool.promise().execute(
        "SELECT jwt_secret FROM utenti WHERE id = ?",
        [decodificato.userId]
    );
    if (righe.length == 0 || righe[0].jwt_secret === null) {
        return null;// utente inesistente o già uscito
    }

    try {
        return jwt.verify(token, righe[0].jwt_secret, { algorithms: ["HS256"] });
    }
    catch (err) {
        return null;// firma sbagliata o token scaduto
    }
}

async function authenticateToken(req, res, next) {// protegge le pagine statiche in /private (Express 5 gestisce gli errori dei middleware async)
    const payload = await verificaToken(req.cookies.token);

    if (!payload) {
        return res.redirect(302, "/account.html");
    }

    req.user = payload;
    next();
}

async function authenticateApi(req, res, next) {// protegge gli endpoint API riservati
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ // Unauthorized
            success: false,
            message: "Accesso non autorizzato"
        });
    }

    const payload = await verificaToken(token);

    if (!payload) {
        return res.status(401).json({
            success: false,
            message: "Sessione scaduta, effettua di nuovo il login"
        });
    }

    req.user = payload;
    next();
}

// risponde 403 se l'utente non è admin
function richiediAdmin(req, res, next) {
    if (!req.user || req.user.ruolo !== "admin") {
        return res.status(403).json({ // Forbidden
            success: false,
            message: "Accesso riservato agli amministratori"
        });
    }
    next();
}

// reindirizza al catalogo se non è admin
function richiediAdminPagina(req, res, next) {
    if (!req.user || req.user.ruolo !== "admin") {
        return res.redirect(302, "/index.html");
    }
    next();
}

//se passa authenticateToken allora si può accedere al contenuto della cartella private
app.use("/private", authenticateToken, express.static(__dirname + "/private"));

app.use("/admin", authenticateToken, richiediAdminPagina, express.static(__dirname + "/admin"));


// ==================== Prodotti ====================

// I filtri lato server (categoria, condizione, maxPrezzo) restano come esempio di query parametrizzate con "?",
// anche se catalogue.js carica una volta tutto il catalogo e fa filtraggio/ordinamento nel Web Worker (punto 4).
app.get("/api/products", async (req, res) => {

    const { categoria, condizione, maxPrezzo } = req.query;//parametri nell'url dopo ?

    let query = "SELECT id, titolo, categoria, condizione, prezzo, immagine, scorta FROM prodotti WHERE scorta > 0";// solo gli articoli con almeno 1 unità disponibile

    const params = [];

    if (categoria !== undefined) {
        query += " AND categoria = ?";
        params.push(categoria);
    }

    if (condizione !== undefined) {
        query += " AND condizione = ?";
        params.push(condizione);
    }

    if (maxPrezzo !== undefined) {
        // converto in numero e ignoro valori non numerici (parametri query = stringhe)
        const prezzo = parseFloat(maxPrezzo);

        if (!isNaN(prezzo)) {
            query += " AND prezzo <= ?";
            params.push(prezzo);
        }
    }

    try {
        // execute() restituisce una coppia [righe, metadatiColonne]
        const [righe, colonne] = await pool.promise().execute(query, params);
        res.json({
            success: true,
            prodotti: righe
        });
    }
    catch (err) {
        console.error("Errore nella query:", err);
        res.status(500).json({
            success: false,
            message: "Errore nel recupero dei prodotti"
        });
    }
});

// seleziona anche "descrizione" e non filtra scorta > 0 così la pagina prodotto può mostrare comunque lo stato "Esaurito".
app.get("/api/products/:id", async (req, res) => {
    const id = parseInt(req.params.id);

    // Rifiuta ID non numerici, zero o negativi prima di interrogare il DB
    if (isNaN(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "ID del prodotto non valido"
        });
    }

    const query = "SELECT id, titolo, categoria, condizione, descrizione, prezzo, immagine, scorta, link FROM prodotti WHERE id = ?";

    try {
        const [righe, colonne] = await pool.promise().execute(query, [id]);

        if (righe.length == 0) {
            return res.status(404).json({
                success: false,
                message: "Prodotto non trovato"
            });
        }

        res.json({
            success: true,
            prodotto: righe[0]
        });
    }
    catch (err) {
        console.error("Errore nella query:", err);
        res.status(500).json({
            success: false,
            message: "Errore nel recupero del prodotto"
        });
    }
});


// ==================== Utenti ====================

app.post("/api/register", async (req, res) => {
    const { nome_utente, email, password } = req.body;

    if (!nome_utente || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "Nome utente, email e password sono obbligatori!"
        });
    }

    if (typeof nome_utente !== "string" || typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({
            success: false,
            message: "Dati non validi"
        });
    }

    // lunghezze massime uguali a quelle delle colonne di utenti
    if (nome_utente.length > 50 || email.length > 255) {
        return res.status(400).json({
            success: false,
            message: "Nome utente al massimo 50 caratteri, email al massimo 255"
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            success: false,
            message: "La password deve avere almeno 8 caratteri"
        });
    }

    const query = "INSERT INTO utenti (nome_utente, email, password_hash) VALUES (?, ?, ?)";

    try {
        await pool.promise().execute(query, [nome_utente, email, creaHash(password)]);

        return res.json({
            success: true,
            message: "Registrazione completata, accesso consentito"
        });
    }
    catch (err) {
        console.error("Errore nell'inserimento:", err);
        // ER_DUP_ENTRY è il codice di errore di MySQL per un valore UNIQUE ripetuto
        if (err.code == "ER_DUP_ENTRY") {
            return res.status(409).json({ // Conflict
                success: false,
                message: "Nome utente o email già registrati"
            });
        }
        return res.status(500).json({
            success: false,
            message: "Errore nell'inserimento nel database"
        });
    }
});

app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email e password sono obbligatori"
        });
    }

    const query = "SELECT id, nome_utente, ruolo, password_hash FROM utenti WHERE email = ?";

    try {
        const [righe, colonne] = await pool.promise().execute(query, [email]);// mysql2 si aspetta sempre una lista (anche con un solo elemento)

        // stesso messaggio per email inesistente e password sbagliata 
        if (righe.length == 0 || !verificaPassword(password, righe[0].password_hash)) {
            return res.status(401).json({ // Unauthorized
                success: false,
                message: "Credenziali non valide"
            });
        }

        const user = righe[0];

        // Dati inclusi nel token (codificato ma non cifrato, quindi niente password).
        // Il ruolo è leggibile dal client ma firmato con il secret dell'utente: non si può falsificare senza invalidare la firma
        const payload = {
            userId: user.id,
            userName: user.nome_utente,
            ruolo: user.ruolo
        };

        // genera un secret casuale nuovo a ogni login: eventuali token precedenti dell'utente smettono subito di valere
        const secret = crypto.randomBytes(64).toString("hex");
        await pool.promise().execute(
            "UPDATE utenti SET jwt_secret = ? WHERE id = ?",
            [secret, user.id]
        );

        const token = jwt.sign(payload, secret, {
            algorithm: "HS256",//algoritmo 
            expiresIn: "1h"//scadenza
        });

        // Imposto il cookie nel browser:
        // - httpOnly: non leggibile da JavaScript (document.cookie), protegge da XSS
        // - secure: inviato solo su HTTPS (e su localhost nei browser moderni)
        // - maxAge: 3600000 ms = 1 ora, allineato a expiresIn del JWT
        // - sameSite "Strict": non inviato in richieste cross-site, protegge da CSRF
        res.cookie("token", token, {
            httpOnly: true,
            secure: true,
            maxAge: 3600000,
            sameSite: "Strict"
        });

        return res.json({
            success: true,
            message: "Login riuscito",
            ruolo: user.ruolo
        });

    }
    catch (err) {
        console.error("Errore query DB:", err);
        return res.status(500).json({
            success: false,
            message: "Errore interno al server"
        });
    }

});

// Usa authenticateApi perché per azzerare jwt_secret nel DB serve sapere chi è l'utente.
// Così il vecchio token smette subito di valere anche se qualcuno l'ha copiato.
app.post("/api/logout", authenticateApi, async (req, res) => {
    try {
        await pool.promise().execute(
            "UPDATE utenti SET jwt_secret = NULL WHERE id = ?",
            [req.user.userId]
        );
        res.clearCookie("token", {
            httpOnly: true,
            secure: true,
            sameSite: "Strict"
        });
        return res.json({
            success: true,
            message: "Logout effettuato"
        });
    }
    catch (err) {
        console.error("Errore nel logout:", err);
        return res.status(500).json({
            success: false,
            message: "Errore interno al server"
        });
    }
});

// Non interroga il DB, ma restituisce direttamente userName e ruolo già estratti e verificati da authenticateApi
app.get("/api/userinfo", authenticateApi, (req, res) => {
    res.json({
        success: true,
        nome: req.user.userName,
        ruolo: req.user.ruolo
    });
});

// dati del profilo dell'utente loggato 
app.get("/api/profilo", authenticateApi, async (req, res) => {
    const query = `
        SELECT u.nome_utente, u.email, u.ruolo, u.data_registrazione,
               COUNT(o.id) AS num_ordini,
               COALESCE(SUM(o.totale), 0) AS totale_speso
        FROM utenti u
        LEFT JOIN ordini o ON o.utente_id = u.id
        WHERE u.id = ?
        GROUP BY u.id
    `;

    try {
        const [righe] = await pool.promise().execute(query, [req.user.userId]);
        if (righe.length == 0) {
            return res.status(404).json({
                success: false,
                message: "Utente non trovato"
            });
        }
        return res.json({
            success: true,
            profilo: righe[0]
        });
    }
    catch (err) {
        console.error("Errore nella query profilo:", err);
        return res.status(500).json({
            success: false,
            message: "Errore nel recupero del profilo"
        });
    }
});


// ==================== Ordini ====================

// una sola query con JOIN restituisce ogni ordine insieme alle relative righe e al titolo del prodotto
app.get("/api/orders", authenticateApi, async (req, res) => {
    const query = `
        SELECT o.id AS ordine_id, o.data_ordine, o.totale, o.stato,
               r.quantita, r.prezzo_unitario,
               p.titolo
        FROM ordini o
        JOIN righe_ordine r ON r.ordine_id = o.id
        JOIN prodotti p ON p.id = r.prodotto_id
        WHERE o.utente_id = ?
        ORDER BY o.data_ordine DESC, o.id DESC
    `;

    try {
        const [righe] = await pool.promise().execute(query, [req.user.userId]);
        res.json({
            success: true,
            righe: righe
        });
    }
    catch (err) {
        console.error("Errore nella query:", err);
        res.status(500).json({
            success: false,
            message: "Errore nel recupero degli ordini"
        });
    }
});

// Checkout in un'unica transazione: o vanno a buon fine tutti i controlli, gli inserimenti e gli aggiornamenti di scorta, oppure il rollback annulla tutto lasciando il DB coerente
app.post("/api/checkout", authenticateApi, async (req, res) => {

    // N.B. il client manda solo id e quantità così prezzi e scorte si leggono dal database
    const articoli = req.body.articoli;

    // senza il controllo Array.isArray una stringa o un oggetto passerebbero il test sulla lunghezza
    if (!Array.isArray(articoli) || articoli.length == 0) { // Bad Request
        return res.status(400).json({ success: false, message: "Il carrello è vuoto" });
    }

    // id e quantità devono essere interi positivi: una quantità negativa (modificata in localStorage
    // o mandata con curl) aumenterebbe la scorta e abbasserebbe il totale.
    // Number.isInteger è false anche per stringhe, decimali e NaN
    for (let i = 0; i < articoli.length; i++) {
        if (!articoli[i] || !Number.isInteger(articoli[i].id) || articoli[i].id <= 0 ||
            !Number.isInteger(articoli[i].quantita) || articoli[i].quantita < 1) {
            return res.status(400).json({ success: false, message: "Articoli del carrello non validi" });
        }
    }

    let connection;// se getConnection fallisce l'errore finisce nel catch invece di bloccare la richiesta
    let messaggioErrore = "Errore durante la conferma dell'ordine";
    let statoErrore = 500;// diventa 409 se l'errore dipende dal carrello (articolo sparito o esaurito), non dal DB

    try {
        connection = await pool.promise().getConnection();
        await connection.beginTransaction();

        //  1. controllo ogni articolo e calcolo il totale con i prezzi del database
        let totale = 0;
        const prezzi = [];
        const titoli = [];// servono per il messaggio se l'UPDATE della scorta fallisce
        for (let i = 0; i < articoli.length; i++) {
            const [righe, colonne] = await connection.execute(
                "SELECT titolo, prezzo, scorta FROM prodotti WHERE id = ?",
                [articoli[i].id]
            );
            if (righe.length == 0) {
                messaggioErrore = "Un articolo del carrello non esiste più";
                statoErrore = 409;// Conflict: il carrello non è più coerente con il catalogo
                throw new Error(messaggioErrore);
            }
            if (righe[0].scorta < articoli[i].quantita) {
                messaggioErrore = "Disponibilità insufficiente per " + righe[0].titolo;
                statoErrore = 409;
                throw new Error(messaggioErrore);
            }
            titoli.push(righe[0].titolo);
            // mysql2 restituisce i DECIMAL come stringhe: parseFloat come nella lezione 15
            prezzi.push(parseFloat(righe[0].prezzo));
            totale += prezzi[i] * articoli[i].quantita;
        }

        //  2. salvo l'ordine. insertId (non negli esercizi) è l'id della riga appena inserita
        // (generato dall'AUTO_INCREMENT di MySQL) e serve come chiave esterna in righe_ordine
        const [risultato] = await connection.execute(
            "INSERT INTO ordini (utente_id, totale) VALUES (?, ?)",
            [req.user.userId, totale]
        );
        const ordineId = risultato.insertId;

        // 3. salvo le righe dell'ordine e scalo le scorte
        // Salvo prezzo_unitario nella riga così lo storico rimane corretto anche se in futuro cambia il listino
        for (let i = 0; i < articoli.length; i++) {
            await connection.execute(
                "INSERT INTO righe_ordine (ordine_id, prodotto_id, quantita, prezzo_unitario) VALUES (?, ?, ?, ?)",
                [ordineId, articoli[i].id, articoli[i].quantita, prezzi[i]]
            );
            // "AND scorta >= ?": se un altro ordine contemporaneo ha già preso i pezzi dopo il SELECT del punto 1,
            // l'UPDATE non trova la riga invece di portare la scorta sotto zero.
            // affectedRows è il numero di righe modificate: 0 vuol dire scorta insufficiente, quindi rollback
            const [aggiornamento] = await connection.execute(
                "UPDATE prodotti SET scorta = scorta - ? WHERE id = ? AND scorta >= ?",
                [articoli[i].quantita, articoli[i].id, articoli[i].quantita]
            );
            if (aggiornamento.affectedRows == 0) {
                messaggioErrore = "Disponibilità insufficiente per " + titoli[i];
                statoErrore = 409;
                throw new Error(messaggioErrore);
            }
        }

        // Tutto riuscito: rende permanenti gli INSERT e gli UPDATE della transazione
        await connection.commit();
        console.log("Transazione completata con successo");
        return res.json({
            success: true,
            message: "Ordine n. " + ordineId + " confermato!",
            ordineId: ordineId
        });
    }
    catch (err) {
        // Se fallisce un controllo o una query, annulla tutte le operazioni eseguite nella transazione
        if (connection) {
            await connection.rollback();
        }
        console.error("Errore nella transazione, rollback:", err);
        return res.status(statoErrore).json({
            success: false,
            message: messaggioErrore
        });
    }
    finally {
        // Restituisce sempre la connessione al pool (sia dopo commit che dopo rollback),
        // altrimenti il pool esaurirebbe le 10 connessioni disponibili
        if (connection) {
            connection.release();
        }
    }
});

// Valida il link esterno opzionale di un prodotto: vuoto -> null, altrimenti URL http/https valido (max 255 caratteri)
function validaLinkEsterno(valore) {
    if (valore === undefined || valore === null) {
        return { valido: true, valore: null };
    }
    if (typeof valore !== "string") {
        return { valido: false };
    }
    const pulito = valore.trim();
    if (pulito === "") {
        return { valido: true, valore: null };
    }
    if (pulito.length > 255) {
        return { valido: false };
    }
    try {
        const url = new URL(pulito);
        if (url.protocol !== "http:" && url.protocol !== "https:") {
            return { valido: false };
        }
        return { valido: true, valore: pulito };
    }
    catch (err) {
        return { valido: false };
    }
}

// ==================== Admin ====================

// Elenco completo dei prodotti (include anche scorta = 0, che il catalogo pubblico nasconde)
app.get("/api/admin/products", authenticateApi, richiediAdmin, async (req, res) => {
    const query = "SELECT id, titolo, categoria, condizione, descrizione, prezzo, immagine, scorta, link FROM prodotti ORDER BY id ASC";

    try {
        const [righe] = await pool.promise().execute(query);
        return res.json({
            success: true,
            prodotti: righe
        });
    }
    catch (err) {
        console.error("Errore query prodotti admin:", err);
        return res.status(500).json({
            success: false,
            message: "Errore nel recupero dei prodotti"
        });
    }
});

// Aggiorna prezzo, scorta e link esterno di un prodotto esistente
app.put("/api/admin/products/:id", authenticateApi, richiediAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    const prezzo = Number(req.body.prezzo);
    const scorta = Number(req.body.scorta);
    const checkLink = validaLinkEsterno(req.body.link);

    if (isNaN(id) || id <= 0) {
        return res.status(400).json({ success: false, message: "ID prodotto non valido" });
    }
    if (isNaN(prezzo) || prezzo < 0 || !Number.isInteger(scorta) || scorta < 0) {
        return res.status(400).json({ success: false, message: "Prezzo o scorta non validi" });
    }
    if (!checkLink.valido) {
        return res.status(400).json({ success: false, message: "Link non valido (deve iniziare con http:// o https://, max 255 caratteri)" });
    }

    try {
        const [risultato] = await pool.promise().execute(
            "UPDATE prodotti SET prezzo = ?, scorta = ?, link = ? WHERE id = ?",
            [prezzo, scorta, checkLink.valore, id]
        );
        if (risultato.affectedRows == 0) {
            return res.status(404).json({ success: false, message: "Prodotto non trovato" });
        }
        return res.json({ success: true, message: "Prodotto aggiornato" });
    }
    catch (err) {
        console.error("Errore aggiornamento prodotto:", err);
        return res.status(500).json({ success: false, message: "Errore nell'aggiornamento del prodotto" });
    }
});

// Aggiunge un nuovo prodotto
// N.B. l'immagine è il nome di un file già in public/images/
app.post("/api/admin/products", authenticateApi, richiediAdmin, async (req, res) => {
    const { titolo, categoria, condizione, descrizione, immagine } = req.body;
    const prezzo = Number(req.body.prezzo);
    const scorta = Number(req.body.scorta);
    const condizioniAmmesse = ["Nuovo", "Ricondizionato", "Usato"];

    if (typeof titolo !== "string" || titolo.trim().length < 1 || titolo.trim().length > 150) {
        return res.status(400).json({ success: false, message: "Titolo non valido (max 150 caratteri)" });
    }
    if (typeof categoria !== "string" || categoria.trim().length < 1 || categoria.trim().length > 100) {
        return res.status(400).json({ success: false, message: "Categoria non valida" });
    }
    if (!condizioniAmmesse.includes(condizione)) {
        return res.status(400).json({ success: false, message: "Condizione non valida" });
    }
    if (typeof descrizione !== "string" || descrizione.trim().length < 1) {
        return res.status(400).json({ success: false, message: "Descrizione obbligatoria" });
    }
    if (isNaN(prezzo) || prezzo < 0 || !Number.isInteger(scorta) || scorta < 0) {
        return res.status(400).json({ success: false, message: "Prezzo o scorta non validi" });
    }
    if (typeof immagine !== "string" || immagine.trim().length < 1 || immagine.trim().length > 255 || immagine.includes("..")) {
        return res.status(400).json({ success: false, message: "Percorso immagine non valido" });
    }
    const checkLink = validaLinkEsterno(req.body.link);
    if (!checkLink.valido) {
        return res.status(400).json({ success: false, message: "Link non valido (deve iniziare con http:// o https://, max 255 caratteri)" });
    }

    const immaginePulita = immagine.trim();
    const percorsoImmagine = immaginePulita.startsWith("/images/") ? immaginePulita : "/images/" + immaginePulita;

    try {
        const [risultato] = await pool.promise().execute(
            "INSERT INTO prodotti (titolo, categoria, condizione, descrizione, prezzo, immagine, scorta, link) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [titolo.trim(), categoria.trim(), condizione, descrizione.trim(), prezzo, percorsoImmagine, scorta, checkLink.valore]
        );
        return res.status(201).json({
            success: true,
            message: "Prodotto aggiunto",
            id: risultato.insertId
        });
    }
    catch (err) {
        console.error("Errore inserimento prodotto:", err);
        return res.status(500).json({ success: false, message: "Errore nell'inserimento del prodotto" });
    }
});

// Elimina un prodotto (blocca se è presente in almeno un ordine)
app.delete("/api/admin/products/:id", authenticateApi, richiediAdmin, async (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id) || id <= 0) {
        return res.status(400).json({ success: false, message: "ID prodotto non valido" });
    }

    try {
        const [risultato] = await pool.promise().execute("DELETE FROM prodotti WHERE id = ?", [id]);
        if (risultato.affectedRows == 0) {
            return res.status(404).json({ success: false, message: "Prodotto non trovato" });
        }
        return res.json({ success: true, message: "Prodotto eliminato" });
    }
    catch (err) {
        // righe_ordine.prodotto_id ha una FOREIGN KEY su prodotti(id) senza ON DELETE CASCADE
        if (err.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                success: false,
                message: "Impossibile eliminare: il prodotto è presente in uno o più ordini"
            });
        }
        console.error("Errore eliminazione prodotto:", err);
        return res.status(500).json({ success: false, message: "Errore nell'eliminazione del prodotto" });
    }
});

// Elenco di tutti gli ordini con il nome utente (JOIN con utenti)
app.get("/api/admin/orders", authenticateApi, richiediAdmin, async (req, res) => {
    const query = `
        SELECT o.id, o.data_ordine, o.totale, o.stato, u.nome_utente
        FROM ordini o
        JOIN utenti u ON u.id = o.utente_id
        ORDER BY o.data_ordine DESC, o.id DESC
    `;

    try {
        const [righe] = await pool.promise().execute(query);
        return res.json({
            success: true,
            ordini: righe
        });
    }
    catch (err) {
        console.error("Errore query ordini admin:", err);
        return res.status(500).json({
            success: false,
            message: "Errore nel recupero degli ordini"
        });
    }
});

// Cambia lo stato di un ordine controllando che il valore sia nella whitelist dell'ENUM
app.put("/api/admin/orders/:id", authenticateApi, richiediAdmin, async (req, res) => {
    const id = parseInt(req.params.id);
    const stato = req.body.stato;
    const statiAmmessi = ["In lavorazione", "Spedito", "Consegnato"];

    if (isNaN(id) || id <= 0) {
        return res.status(400).json({ success: false, message: "ID ordine non valido" });
    }
    if (!statiAmmessi.includes(stato)) {
        return res.status(400).json({ success: false, message: "Stato non valido" });
    }

    try {
        const [risultato] = await pool.promise().execute(
            "UPDATE ordini SET stato = ? WHERE id = ?",
            [stato, id]
        );
        if (risultato.affectedRows == 0) {
            return res.status(404).json({ success: false, message: "Ordine non trovato" });
        }
        return res.json({ success: true, message: "Stato dell'ordine aggiornato" });
    }
    catch (err) {
        console.error("Errore aggiornamento stato ordine:", err);
        return res.status(500).json({ success: false, message: "Errore nell'aggiornamento dell'ordine" });
    }
});

// Elenco di tutti gli utenti registrati (senza password_hash e jwt_secret)
app.get("/api/admin/users", authenticateApi, richiediAdmin, async (req, res) => {
    const query = "SELECT id, nome_utente, email, ruolo, data_registrazione FROM utenti ORDER BY id ASC";

    try {
        const [righe] = await pool.promise().execute(query);
        return res.json({
            success: true,
            utenti: righe
        });
    }
    catch (err) {
        console.error("Errore query utenti admin:", err);
        return res.status(500).json({
            success: false,
            message: "Errore nel recupero degli utenti"
        });
    }
});

// Elimina un utente (impedisce l'auto-eliminazione e blocca se ha ordini associati)
app.delete("/api/admin/users/:id", authenticateApi, richiediAdmin, async (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id) || id <= 0) {
        return res.status(400).json({ success: false, message: "ID utente non valido" });
    }
    if (id === req.user.userId) {
        return res.status(400).json({ success: false, message: "Non puoi eliminare il tuo stesso account" });
    }

    try {
        const [risultato] = await pool.promise().execute("DELETE FROM utenti WHERE id = ?", [id]);
        if (risultato.affectedRows == 0) {
            return res.status(404).json({ success: false, message: "Utente non trovato" });
        }
        return res.json({ success: true, message: "Utente eliminato" });
    }
    catch (err) {
        // ordini.utente_id ha una FOREIGN KEY su utenti(id) senza ON DELETE CASCADE
        if (err.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                success: false,
                message: "Impossibile eliminare: l'utente ha ordini associati"
            });
        }
        console.error("Errore eliminazione utente:", err);
        return res.status(500).json({ success: false, message: "Errore nell'eliminazione dell'utente" });
    }
});


// ==================== Statistiche (Google Charts) ====================

// Statistiche dell'utente loggato: spesa per categoria e per mese (una sola chiamata per profile.js)
app.get("/api/stats/utente", authenticateApi, async (req, res) => {
    const queryCategoria = `
        SELECT p.categoria, SUM(r.quantita * r.prezzo_unitario) AS totale
        FROM ordini o
        JOIN righe_ordine r ON r.ordine_id = o.id
        JOIN prodotti p ON p.id = r.prodotto_id
        WHERE o.utente_id = ?
        GROUP BY p.categoria
    `;
    const queryMese = `
        SELECT DATE_FORMAT(data_ordine, '%Y-%m') AS mese, SUM(totale) AS totale
        FROM ordini
        WHERE utente_id = ?
        GROUP BY mese
        ORDER BY mese ASC
    `;

    try {
        const [perCategoria] = await pool.promise().execute(queryCategoria, [req.user.userId]);
        const [perMese] = await pool.promise().execute(queryMese, [req.user.userId]);
        return res.json({
            success: true,
            perCategoria: perCategoria,
            perMese: perMese
        });
    }
    catch (err) {
        console.error("Errore statistiche utente:", err);
        return res.status(500).json({
            success: false,
            message: "Errore nel recupero delle statistiche"
        });
    }
});

// Statistiche globali per l'area admin: scorte di tutti i prodotti e vendite per categoria
app.get("/api/stats/admin", authenticateApi, richiediAdmin, async (req, res) => {
    const queryScorte = "SELECT titolo, scorta FROM prodotti ORDER BY scorta ASC, titolo ASC";
    const queryVendite = `
        SELECT p.categoria, SUM(r.quantita * r.prezzo_unitario) AS totale
        FROM righe_ordine r
        JOIN prodotti p ON p.id = r.prodotto_id
        GROUP BY p.categoria
    `;

    try {
        const [scorte] = await pool.promise().execute(queryScorte);
        const [venditePerCategoria] = await pool.promise().execute(queryVendite);
        return res.json({
            success: true,
            scorte: scorte,
            venditePerCategoria: venditePerCategoria
        });
    }
    catch (err) {
        console.error("Errore statistiche admin:", err);
        return res.status(500).json({
            success: false,
            message: "Errore nel recupero delle statistiche"
        });
    }
});


// gestione di qualunque richiesta che non ha trovato corrispondenza nei file statici o nelle API sopra
app.use((req, res) => {
    res.status(404).sendFile(__dirname + "/public/404.html");
});

// Avvia il server HTTP in ascolto sulla porta configurata
app.listen(PORT, () => {
    console.log(`Server in ascolto su http://localhost:${PORT}`);
});
