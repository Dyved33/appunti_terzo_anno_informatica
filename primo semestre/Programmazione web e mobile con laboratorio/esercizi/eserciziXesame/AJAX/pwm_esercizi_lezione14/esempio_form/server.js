const express = require("express");

const app = express();
const port = 3000;

// Middleware per interpretare JSON
app.use(express.json());

app.use(express.static("public"));

app.post("/api/submit", (req, res) => {
    const { nome, email, eta, messaggio, citta } = req.body;
    const response = {
        messaggio: "Grazie per la tua iscrizione, " + nome + "!<br>" + "Email: " + email + "<br>" + "Età: " + eta + "<br>" + "Città: " + citta + "<br>" + "Messaggio: " + messaggio
    };
    res.json(response);
});

app.listen(port, () => {
    console.log("Server attivo su http://localhost:" + port);
});