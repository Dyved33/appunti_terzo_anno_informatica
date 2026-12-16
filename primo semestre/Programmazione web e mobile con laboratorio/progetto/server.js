// Server unico di BitMarket.
// Unisce: login JWT e cartella /private (esercizio lezione 16),
// lettura prodotti con filtri (esercizio 2 lezione 15),
// logging e 404 (esercizi 2 e 3 lezione 13).
const express = require("express");
const mysql = require("mysql2");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = 3000;

const JWT_SECRET = "mia_chiave_super_segreta";

// Middleware per loggare il metodo HTTP, l'URL e la durata della richiesta (lezione 13, esercizio 2)
app.use((req, res, next) => {
    const start = Date.now();
    res.on("finish", () => {
        const duration = Date.now() - start;
        console.log(`${req.method} ${req.url} - ${duration}ms`);
    });
    next();
});

app.use(express.json());
app.use(cookieParser());

// Pagine pubbliche: index.html, product.html, cart.html, account.html
app.use(express.static(__dirname + "/public"));

// Pool di connessioni al database (lezione 15)
const pool = mysql.createPool({
    host: "localhost",
    user: "user1",
    password: "pass1",
    database: "bitmarket",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Middleware di autenticazione per le PAGINE protette:
// senza token valido rimanda alla pagina di login (account.html)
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

// Middleware di autenticazione per le API protette:
// senza token valido risponde 401 in JSON, così lo script del client
// può controllare res.status === 401 (come in private_script.js della lezione 16)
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

// Cartella protetta: contiene checkout.html
app.use("/private", authenticateToken, express.static(__dirname + "/private"));


// ---------- Prodotti ----------

// Catalogo: solo prodotti disponibili, con filtri facoltativi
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

// Da fare: GET /api/products/:id (dettaglio prodotto, 400 se l'ID non è valido, 404 se non esiste)


// ---------- Utenti ----------

// Endpoint login con controllo nel DB (lezione 16)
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

// Endpoint per il logout
app.post("/api/logout", authenticateApi, (req, res) => {
    res.clearCookie("token");
    res.json({
        success: true,
        message: "Logout effettuato"
    });
});

// Dati dell'utente loggato (account.html lo usa per sapere se mostrare login o profilo)
app.get("/api/userinfo", authenticateApi, (req, res) => {
    res.json({
        success: true,
        nome: req.user.userName
    });
});

// Da fare: POST /api/register (INSERT in utenti, sul modello di /add-user in DB/esercizio1/server_transaction.js)
// Da fare: GET /api/orders (storico ordini dell'utente loggato, protetta con authenticateApi)


// ---------- Ordini ----------

// Da fare: POST /api/checkout, protetta con authenticateApi.
// Transazione sul modello di DB/esercizio1/server_transaction.js:
// beginTransaction -> controllo scorte -> INSERT ordini -> INSERT righe_ordine -> UPDATE scorte -> commit
// (rollback se un articolo è esaurito).


// Middleware per gestire errori 404, sempre in fondo (lezione 13, esercizio 2)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Risorsa non trovata"
    });
});

app.listen(PORT, () => {
    console.log(`Server in ascolto su http://localhost:${PORT}`);
});
