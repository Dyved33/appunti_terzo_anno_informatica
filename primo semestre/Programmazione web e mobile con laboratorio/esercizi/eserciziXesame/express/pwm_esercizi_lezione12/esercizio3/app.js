// index.js
const http = require('http');

const hostname = '127.0.0.1';
const port = 3000;

const server = http.createServer((req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain');
  
  if (req.url === '/') {
    console.log(req.method);
    res.end('Benvenuto nella home page');
  }
  else if (req.url === '/time') {
    res.end(`Ora corrente: ${new Date().toLocaleTimeString()}`);
  }
  else if (req.url === '/contact') {
    res.end('Contatto: email@example.com');
  }
  else {
    res.statusCode = 404;
    res.end('404 - Risorsa non trovata');
  }
});

server.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}/`);
});
