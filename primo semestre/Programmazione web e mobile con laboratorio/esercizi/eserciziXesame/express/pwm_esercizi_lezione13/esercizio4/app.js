const express = require('express');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = 3000;

app.use(cookieParser());

// Imposta un cookie
app.get('/set-cookie', (req, res) => {
    res.cookie('username', 'Alice', { maxAge: 900000, httpOnly: true });
    res.send('Cookie impostato!');
});

// Legge i cookie
app.get('/get-cookie', (req, res) => {
    res.send(`Cookie ricevuti: ${JSON.stringify(req.cookies)}`);
});

// Cancella un cookie
app.get('/clear-cookie', (req, res) => {
    res.clearCookie('username');
    res.send('Cookie cancellato!');
});

app.listen(PORT, () => {
    console.log(`Server in ascolto su http://localhost:${PORT}`);
});
