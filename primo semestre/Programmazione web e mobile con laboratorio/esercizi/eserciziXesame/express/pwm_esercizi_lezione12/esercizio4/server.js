const http = require('http');
const fs = require('fs');

const server = http.createServer((req, res) => {
    let filePath = '';

    // Mappa dei percorsi
    if (req.url === '/') {
        filePath = 'index.html';
    } else if (req.url === '/about') {
        filePath = 'about.html';
    } else if (req.url === '/contact') {
        filePath = 'contact.html';
    } else {
        filePath = '404.html';
    }

    // Leggi il file e restituiscilo come risposta
    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('Errore interno del server');
        } else {
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(content);
        }
    });
});

// Avvia il server sulla porta 3000
server.listen(3000, () => {
    console.log('Server in ascolto su http://localhost:3000');
});

