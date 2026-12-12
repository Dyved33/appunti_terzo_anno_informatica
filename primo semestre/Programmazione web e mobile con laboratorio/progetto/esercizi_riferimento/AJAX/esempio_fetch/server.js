// Esercizio di riferimento: esempio di fetch lato server.
// Da integrare nel progetto: API di catalogo, carrello e checkout.
const express = require("express");

const app = express();
const PORT = 3000;

app.use(express.static("public"));

app.get("/api/message", (req, res) => {
    res.json({ message: "Questo messaggio è stato inviato dal server!" });
});

app.listen(PORT, () => {
    console.log(`Server attivo su http://localhost:${PORT}`);
});
