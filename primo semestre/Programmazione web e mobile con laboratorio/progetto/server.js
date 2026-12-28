const express = require("express");
const mysql = require("mysql2");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = 3000;

// Chiave simmetrica usata da jwt.sign (al login) e jwt.verify (nei middleware di controllo)
const JWT_SECRET = "mia_chiave_super_segreta";

// middleware che logga metodo, URL e durata della richiesta
app.use((req, res, next) => {
    const start = Date.now();
    res.on("finish", () => {
        const duration = Date.now() - start;
        console.log(`${req.method} ${req.url} - ${duration}ms`);
    });
    next();
});

app.use(express.json());// converte il body JSON delle richieste POST in oggetto JavaScript
app.use(cookieParser());// popola req.cookies

app.use(express.static(__dirname + "/public"));// non serve autenticazione

const pool = mysql.createPool({
    host: "localhost",
    user: "user1",
    password: "pass1",
    database: "bitmarket",
    waitForConnections: true,// mette in coda le richieste 
    connectionLimit: 10,//max connessioni mantenute
    queueLimit: 0// nessun limite alla lunghezza della coda
});

function authenticateToken(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        return res.redirect(302, "/account.html");
    }

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = payload;
        next();
    }
    catch (err) {
        return res.redirect(302, "/account.html");
    }
}

function authenticateApi(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ // Unauthorized
            success: false,
            message: "Accesso non autorizzato"
        });
    }
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = payload;
        next();
    }
    catch (err) {
        return res.status(401).json({
            success: false,
            message: "Sessione scaduta, effettua di nuovo il login"
        });
    }
}

//se passa authenticateToken allora si può accedere al contenuto della cartella private
app.use("/private", authenticateToken, express.static(__dirname + "/private"));


// ==================== Prodotti ====================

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

    const query = "SELECT id, titolo, categoria, condizione, descrizione, prezzo, immagine, scorta FROM prodotti WHERE id = ?";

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

    if (!nome_utente || !email || !password) { // Bad Request
        return res.status(400).json({
            success: false,
            message: "Nome utente, email e password sono obbligatori!"
        });
    }

    const query = "INSERT INTO utenti (nome_utente, email, password) VALUES (?, ?, ?)";

    try {
        await pool.promise().execute(query, [nome_utente, email, password]);

        return res.json({
            success: true,
            message: "Registrazione completata, ora puoi accedere."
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

    const query = "SELECT id, nome_utente FROM utenti WHERE email = ? AND password = ?";

    try {
        const [righe, colonne] = await pool.promise().execute(query, [email, password]);

        if (righe.length == 0) {
            return res.status(401).json({ // Unauthorized
                success: false,
                message: "Credenziali non valide"
            });
        }

        const user = righe[0];

        // Dati inclusi nel token (visibili decodificando il JWT, quindi niente password)
        const payload = {
            userId: user.id,
            userName: user.nome_utente,
        };

        // Firma con algoritmo HMAC-SHA256 e scadenza dopo 1 ora
        const token = jwt.sign(payload, JWT_SECRET, {
            algorithm: "HS256",
            expiresIn: "1h"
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
            message: "Login riuscito"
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

// Rimuove il cookie "token" dal browser terminando la sessione lato client
app.post("/api/logout", authenticateApi, (req, res) => {
    res.clearCookie("token");
    res.json({
        success: true,
        message: "Logout effettuato"
    });
});

// Non interroga il DB: restituisce direttamente userName già estratto e verificato da authenticateApi in req.user
app.get("/api/userinfo", authenticateApi, (req, res) => {
    res.json({
        success: true,
        nome: req.user.userName
    });
});


// ==================== Ordini ====================

// Usa req.user.userId (dal JWT) così ogni utente può leggere solo i propri ordini, dal più recente
app.get("/api/orders", authenticateApi, async (req, res) => {
    const query = "SELECT id, data_ordine, totale FROM ordini WHERE utente_id = ? ORDER BY data_ordine DESC";

    try {
        const [righe, colonne] = await pool.promise().execute(query, [req.user.userId]);
        res.json({
            success: true,
            ordini: righe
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

// Checkout in una transazione.
// Garantisce atomicità: o vanno a buon fine tutti i controlli, gli inserimenti e gli aggiornamenti di scorta,
// oppure il rollback annulla tutto lasciando il DB coerente.
app.post("/api/checkout", authenticateApi, async (req, res) => {

    // il client manda solo [{ id, quantita }, ...]: prezzi e scorte si leggono dal database
    // (mai fidarsi di prezzi o totali inviati dal browser, che potrebbero essere modificati)
    const { articoli } = req.body;

    if (!articoli || articoli.length == 0) { // Bad Request
        return res.status(400).json({ success: false, message: "Il carrello è vuoto" });
    }

    // connection dichiarata fuori dal try, così se getConnection fallisce
    // (es. MySQL spento) l'errore finisce nel catch invece di bloccare la richiesta
    let connection;
    // messaggio da mostrare all'utente se un articolo non è disponibile
    // (viene sovrascritto prima di fare throw nei controlli applicativi)
    let messaggioErrore = "Errore durante la conferma dell'ordine";

    try {
        // Riserva una singola connessione dedicata dal pool: tutte le query della transazione
        // devono passare sulla stessa connessione, non su connessioni diverse del pool
        connection = await pool.promise().getConnection();
        await connection.beginTransaction();

        //  1. controllo ogni articolo e calcolo il totale con i prezzi del database
        let totale = 0;
        const prezzi = [];
        for (let i = 0; i < articoli.length; i++) {
            const [righe, colonne] = await connection.execute(
                "SELECT titolo, prezzo, scorta FROM prodotti WHERE id = ?",
                [articoli[i].id]
            );
            if (righe.length == 0) {
                messaggioErrore = "Un articolo del carrello non esiste più";
                throw new Error(messaggioErrore);
            }
            if (righe[0].scorta < articoli[i].quantita) {
                messaggioErrore = "Disponibilità insufficiente per " + righe[0].titolo;
                throw new Error(messaggioErrore);
            }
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
            await connection.execute(
                "UPDATE prodotti SET scorta = scorta - ? WHERE id = ?",
                [articoli[i].quantita, articoli[i].id]
            );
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
        return res.status(500).json({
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

// gestione di qualunque richiesta che non ha trovato corrispondenza nei file statici o nelle API sopra
app.use((req, res) => {
    res.status(404).sendFile(__dirname + "/public/404.html");
});

// Avvia il server HTTP in ascolto sulla porta configurata
app.listen(PORT, () => {
    console.log(`Server in ascolto su http://localhost:${PORT}`);
});
