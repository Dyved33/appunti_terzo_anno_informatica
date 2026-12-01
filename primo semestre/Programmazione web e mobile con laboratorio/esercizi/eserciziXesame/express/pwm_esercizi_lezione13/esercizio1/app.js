const express = require("express");
const app = express();
const port = 3000;

app.get("/", (req, res) => {
    res.send("Benvenuto nella home page");
});

app.get("/time", (req, res) => {
    res.send("Ora corrente: " + new Date().toLocaleTimeString());
});

app.get("/contact", (req, res) => {
    res.send("Contatto: email@example.com");
});

app.get("/greet", (req, res) => {
    const name = req.query.name || "ospite";
    res.send("Ciao, " + name + "! Benvenuto nel nostro sito.");
});

app.get("/greet2/:name", (req, res) => {
    const name = req.params.name;
    res.send("Ciao, " + name + "! Benvenuto nel nostro sito.");
});

app.listen(port, () => {
    console.log("Server avviato su http://127.0.0.1:" + port);
});
