const express = require('express');

const app = express();
const PORT = 3000;

app.use(express.static(__dirname + '/public'));

app.use((req, res) => {
    res.status(404).sendFile(__dirname + '/public/404.html');
});

app.listen(PORT, () => {
    console.log(`Server in ascolto su http://localhost:${PORT}`);
});

