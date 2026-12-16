// Server unico di BitMarket.
//
// Legenda dei commenti:
//   [CORSO] = codice preso da un esercizio del corso (indicato), con nomi e percorsi adattati a BitMarket
//   [MIO]   = scritto da Claude, non presente negli esercizi
const express = require("express");
const mysql = require("mysql2");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = 3000;

// [CORSO] lezione 16 (login)
const JWT_SECRET = "mia_chiave_super_segreta";

// [CORSO] lezione 13, esercizio 2: middleware che logga metodo, URL e durata della richiesta
app.use((req, res, next) => {
    const start = Date.now();
    res.on("finish", () => {
        const duration = Date.now() - start;
        console.log(`${req.method} ${req.url} - ${duration}ms`);
    });
    next();
});

// [CORSO] lezioni 14 e 16: body JSON e lettura dei cookie
app.use(express.json());
app.use(cookieParser());

// [CORSO] lezione 13, esercizio 3: pagine pubbliche (index, product, cart, account)
app.use(express.static(__dirname + "/public"));

// [CORSO] lezione 15, esercizio 1 (server_pool.js): pool di connessioni.
// [MIO] nome del database cambiato da mio_db a bitmarket
const pool = mysql.createPool({
    host: "localhost",
    user: "user1",
    password: "pass1",
    database: "bitmarket",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// [CORSO] lezione 16: middleware di autenticazione JWT per le PAGINE protette.
// [MIO] il redirect va ad account.html invece che a index.html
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

// [MIO] variante di authenticateToken per le API: invece del redirect risponde 401 in JSON,
// così lo script del client può controllare lo stato (come private_script.js della lezione 16)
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

// [CORSO] lezione 16: cartella protetta (qui contiene checkout.html)
app.use("/private", authenticateToken, express.static(__dirname + "/private"));


// ==================== Prodotti ====================

// [CORSO] lezione 15, esercizio 2: lettura dei prodotti con filtri dalla query string.
// [MIO] colonne e filtri adattati allo schema BitMarket (condizione, scorta > 0);
// [MIO] pool.promise().execute al posto di getConnection, come nel login della lezione 16
app.get("/api/products", async (req, res) => {

    const { categoria, condizione, maxPrezzo } = req.query;
    let query = "SELECT id, titolo, categoria, condizione, prezzo, immagine, scorta FROM prodotti WHERE scorta > 0";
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
        const prezzo = parseFloat(maxPrezzo);
        if (!isNaN(prezzo)) {
            query += " AND prezzo <= ?";
            params.push(prezzo);
        }
    }

    try {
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

// [MIO] dettaglio di un prodotto.
// Usa req.params (lezione 13, esercizio 1) e parseInt/isNaN (lezione 15, esercizio 2)
app.get("/api/products/:id", async (req, res) => {
    const id = parseInt(req.params.id);

    if (isNaN(id) || id <= 0) { // Bad Request
        return res.status(400).json({
            success: false,
            message: "ID del prodotto non valido"
        });
    }

    const query = "SELECT id, titolo, categoria, condizione, descrizione, prezzo, immagine, scorta FROM prodotti WHERE id = ?";

    try {
        const [righe, colonne] = await pool.promise().execute(query, [id]);

        if (righe.length == 0) { // Not Found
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

// [CORSO] lezione 15, esercizio 1 (/add-user in server_pool.js): inserimento di un utente.
// [MIO] campi adattati (nome_utente, email, password) e messaggio per email o nome già usati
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
        // [MIO] ER_DUP_ENTRY è il codice di errore di MySQL per un valore UNIQUE ripetuto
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

// [CORSO] lezione 16: login con controllo nel DB, firma del JWT e cookie HttpOnly.
// [MIO] colonna nome -> nome_utente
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

        const payload = {
            userId: user.id,
            userName: user.nome_utente,
        };

        const token = jwt.sign(payload, JWT_SECRET, {
            algorithm: "HS256",
            expiresIn: "1h"
        });

        // Imposto il cookie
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

// [CORSO] lezione 16: logout (cancella il cookie). [MIO] authenticateApi al posto di authenticateToken
app.post("/api/logout", authenticateApi, (req, res) => {
    res.clearCookie("token");
    res.json({
        success: true,
        message: "Logout effettuato"
    });
});

// [CORSO] lezione 16: dati dell'utente loggato. [MIO] authenticateApi al posto di authenticateToken
app.get("/api/userinfo", authenticateApi, (req, res) => {
    res.json({
        success: true,
        nome: req.user.userName
    });
});


// ==================== Ordini ====================

// [MIO] storico ordini dell'utente loggato. Schema della query come /users (lezione 15, esercizio 1)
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
// [CORSO] lezione 15, esercizio 1 (server_transaction.js): getConnection, beginTransaction,
//         commit, rollback e release nel finally.
// [MIO] le query dentro la transazione (controllo scorte, INSERT di ordine e righe, UPDATE delle scorte)
app.post("/api/checkout", authenticateApi, async (req, res) => {

    // [MIO] il client manda solo [{ id, quantita }, ...]: prezzi e scorte si leggono dal database
    const { articoli } = req.body;

    if (!articoli || articoli.length == 0) { // Bad Request
        return res.status(400).json({ success: false, message: "Il carrello è vuoto" });
    }

    // [MIO] connection dichiarata fuori dal try, così se getConnection fallisce
    // (es. MySQL spento) l'errore finisce nel catch invece di bloccare la richiesta
    let connection;
    // [MIO] messaggio da mostrare all'utente se un articolo non è disponibile
    let messaggioErrore = "Errore durante la conferma dell'ordine";

    try {
        connection = await pool.promise().getConnection();
        await connection.beginTransaction();

        // [MIO] 1. controllo ogni articolo e calcolo il totale con i prezzi del database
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

        // [MIO] 2. salvo l'ordine. insertId (non negli esercizi) è l'id della riga appena inserita
        const [risultato] = await connection.execute(
            "INSERT INTO ordini (utente_id, totale) VALUES (?, ?)",
            [req.user.userId, totale]
        );
        const ordineId = risultato.insertId;

        // [MIO] 3. salvo le righe dell'ordine e scalo le scorte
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

        await connection.commit();
        console.log("Transazione completata con successo");
        return res.json({
            success: true,
            message: "Ordine n. " + ordineId + " confermato!",
            ordineId: ordineId
        });
    }
    catch (err) {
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
        if (connection) {
            connection.release();
        }
    }
});


// [CORSO] lezione 13, esercizio 3: middleware 404, sempre in fondo dopo tutte le route
app.use((req, res) => {
    res.status(404).sendFile(__dirname + "/public/404.html");
});

// [CORSO] lezione 13, esercizio 2
app.listen(PORT, () => {
    console.log(`Server in ascolto su http://localhost:${PORT}`);
});
