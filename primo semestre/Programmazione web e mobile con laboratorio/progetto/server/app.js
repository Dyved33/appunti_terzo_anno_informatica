// Esercizio di riferimento: lettura e filtraggio prodotti con MySQL.
// Da integrare nel progetto: schema BitMarket e API per ordini e annunci.
const express = require("express");
const mysql = require("mysql2");

const app = express();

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

app.get('/', (req, res) => {
    res.redirect('/prodotti');
});

// Route per leggere i prodotti
app.get("/prodotti", async (req, res) => {

    const { categoria, disponibile, maxPrezzo } = req.query;
    let query = "SELECT * FROM prodotti WHERE 1=1";
    const params = [];

    if (categoria !== undefined) {
        query += " AND categoria = ?";
        params.push(categoria);
    }

    if (disponibile !== undefined) {
        query += " AND disponibile = ?";
        params.push(disponibile);
    }

    if (maxPrezzo !== undefined) {
        const prezzo = parseFloat(maxPrezzo);
        if (!isNaN(prezzo)) {
            query += " AND prezzo <= ?";
            params.push(prezzo);
        }
    }

    console.log("Eseguo la query:", query, params);

    const connection = await pool.promise().getConnection();

    try {
        const [righe, colonne] = await connection.execute(query, params);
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
    finally {
        connection.release();
    }
});


app.listen(3000, () => {
    console.log("Server in ascolto sulla porta 3000");
});
