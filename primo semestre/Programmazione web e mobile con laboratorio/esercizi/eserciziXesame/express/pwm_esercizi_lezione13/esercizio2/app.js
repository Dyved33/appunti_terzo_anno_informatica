const express = require('express');

const app = express();
const PORT = 3000;

// Middleware per loggare il metodo HTTP, l'URL e la durata della richiesta
app.use((req, res, next) => {
    const start = Date.now(); // Tempo di inizio
    res.on('finish', () => {  // Eseguito quando la risposta viene inviata
        const duration = Date.now() - start;
        console.log(`${req.method} ${req.url} - ${duration}ms`);
    });
    next();
});

app.get('/', (req, res) => res.sendFile(__dirname + '/index.html'));
app.get('/about', (req, res) => res.sendFile(__dirname + '/about.html'));
app.get('/contact', (req, res) => res.sendFile(__dirname + '/contact.html'));

// Middleware per gestire errori 404 (pagina non trovata)
app.use((req, res) => {
    res.status(404).sendFile(__dirname + '/404.html');
});

app.listen(PORT, () => {
    console.log(`Server in ascolto su http://localhost:${PORT}`);
});
