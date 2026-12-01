const express = require("express");
const mysql = require("mysql2");

const app = express();

app.use(express.static("public"));
app.use(express.json());


// Creo un pool di connessioni
const pool = mysql.createPool({
    host: "localhost",
    user: "user1",
    password: "pass1",
    database: "mio_db",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});


// API per aggiungere un utente
app.post("/add-user", async (req, res) => {
    const { nome, email } = req.body;
    if (!nome || !email) {
        return res.status(400).json({
            success: false,
            message: "Nome ed email sono obbligatori!"
        });
    }
    const query = "INSERT INTO utenti (nome, email) VALUES (?, ?)";
    const connection = await pool.promise().getConnection();
    try {
        await connection.execute(query, [nome, email]);
        return res.json({
            success: true,
            message: "Utente aggiunto con successo!"
        });
    }
    catch (err) {
        console.error("Errore nell'inserimento:", err);
        return res.status(500).json({
            success: false,
            message: "Errore nell'inserimento nel database"
        });
    }
    finally {
        connection.release();
    }
});


// API per recuperare la lista utenti
app.get("/users", async (req, res) => {
    const query = "SELECT * FROM utenti";
    const connection = await pool.promise().getConnection();
    try {
        const [righe, colonne] = await connection.execute(query);
        res.json(righe);
    }
    catch (err) {
        console.error("Errore durante l'esecuzione della query:", err);
        res.status(500).json({
            success: false,
            message: "Errore"
        });
    }
    finally {
        connection.release();
    }
});


app.listen(3000, () => {
    console.log("Server con pool in ascolto sulla porta 3000");
});
