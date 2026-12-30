# Avvio del server BitMarket

## Prerequisiti

Su Debian o Ubuntu, installa Node.js, npm e MariaDB:

```bash
sudo apt update
sudo apt install -y nodejs npm mariadb-server
sudo systemctl enable --now mariadb
```

## Inizializzazione del database

Apri il terminale nella cartella `progetto/`. Esegui questi comandi solo la prima volta, se il database `bitmarket` non esiste già:

```bash
sudo mariadb -e "CREATE USER 'admin'@'localhost' IDENTIFIED BY 'pass1';"
sudo mariadb < database/bitmarket.sql
```

`database/bitmarket.sql` elimina e ricrea le tabelle. Non reimportarlo dopo aver iniziato a usare il database.

## Avvio

Dalla cartella `progetto/`, installa le dipendenze e avvia il server:

```bash
npm ci
npm start
```

Lascia aperto il terminale. Il server ascolta su `http://localhost:8000`.

## Verifica

Apri `http://localhost:8000` nel browser. Per verificare che il server legga i prodotti dal database, esegui:

```bash
curl http://localhost:8000/api/products
```

Per provare il login, usa l’utente demo `mario.rossi@example.com` con password `pass11`.


## Immagini

Le immagini dei prodotti sono in `public/images/` (7 foto prodotto in `.jpg` ottimizzate + `placeholder.png` di riserva).

<!-- TODO: indicare qui la fonte/licenza delle immagini dei prodotti -->
