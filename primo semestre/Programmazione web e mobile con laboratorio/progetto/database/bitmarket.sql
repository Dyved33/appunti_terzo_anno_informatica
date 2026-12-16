-- Database di BitMarket: utenti, prodotti, ordini e righe d'ordine.
-- Da eseguire come root: crea il database, le tabelle e i dati di prova.
-- Le credenziali del server (user1 / pass1) sono le stesse degli esercizi del corso.
--
-- Legenda: [CORSO] = preso da un esercizio del corso (indicato), adattato a BitMarket;
--          [MIO] = scritto da Claude, non presente negli esercizi.
-- [CORSO] CREATE TABLE con AUTO_INCREMENT, NOT NULL, UNIQUE e INSERT dei dati di prova:
--         utenti.sql (lezione 16) e prodotti.sql (esercizio 2 lezione 15).
-- [MIO] CREATE DATABASE, GRANT, DROP TABLE, ENUM, DEFAULT, FOREIGN KEY, tabelle ordini e righe_ordine.

CREATE DATABASE IF NOT EXISTS bitmarket;
GRANT ALL PRIVILEGES ON bitmarket.* TO 'user1'@'localhost';
USE bitmarket;

-- Cancello le tabelle in ordine inverso rispetto alle chiavi esterne
DROP TABLE IF EXISTS righe_ordine;
DROP TABLE IF EXISTS ordini;
DROP TABLE IF EXISTS prodotti;
DROP TABLE IF EXISTS utenti;

CREATE TABLE utenti (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome_utente VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  -- Password in chiaro come nell'esercizio della lezione 16.
  -- La proposta prevede password_hash con scrypt: da decidere.
  password VARCHAR(255) NOT NULL,
  data_registrazione DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE prodotti (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titolo VARCHAR(150) NOT NULL,
  categoria VARCHAR(100) NOT NULL,
  condizione ENUM('Nuovo', 'Ricondizionato', 'Usato') NOT NULL,
  descrizione TEXT NOT NULL,
  prezzo DECIMAL(10, 2) NOT NULL,
  immagine VARCHAR(255) NOT NULL,
  scorta INT NOT NULL DEFAULT 0
);

CREATE TABLE ordini (
  id INT AUTO_INCREMENT PRIMARY KEY,
  utente_id INT NOT NULL,
  data_ordine DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  totale DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (utente_id) REFERENCES utenti(id)
);

CREATE TABLE righe_ordine (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ordine_id INT NOT NULL,
  prodotto_id INT NOT NULL,
  quantita INT NOT NULL,
  prezzo_unitario DECIMAL(10, 2) NOT NULL, -- prezzo al momento dell'acquisto
  FOREIGN KEY (ordine_id) REFERENCES ordini(id),
  FOREIGN KEY (prodotto_id) REFERENCES prodotti(id)
);

-- Utenti di prova
INSERT INTO utenti (nome_utente, email, password) VALUES
('mario', 'mario.rossi@example.com', 'pass11'),
('luigi', 'luigi.bianchi@example.com', 'pass22'),
('anna', 'anna.verdi@example.com', 'pass33');

-- Prodotti di prova (le immagini vanno messe in public/images/)
INSERT INTO prodotti (titolo, categoria, condizione, descrizione, prezzo, immagine, scorta) VALUES
('PC Desktop Gaming Ryzen 5', 'PC Desktop', 'Nuovo', 'Ryzen 5 7600, 32 GB RAM, SSD 1 TB, RTX 4060.', 1099.00, 'images/pc-gaming.jpg', 3),
('Notebook ThinkPad T14', 'Portatili', 'Ricondizionato', 'Intel i5, 16 GB RAM, SSD 512 GB, schermo 14".', 549.00, 'images/thinkpad.jpg', 5),
('MacBook Air M1', 'Portatili', 'Usato', 'Apple M1, 8 GB RAM, SSD 256 GB, batteria al 89%.', 620.00, 'images/macbook-air.jpg', 1),
('Scheda video RTX 4070', 'Schede video', 'Nuovo', '12 GB GDDR6X, tre ventole.', 599.90, 'images/rtx4070.jpg', 4),
('SSD NVMe 1 TB', 'Archiviazione', 'Nuovo', 'PCIe 4.0, lettura fino a 7000 MB/s.', 79.90, 'images/ssd-nvme.jpg', 10),
('Monitor 27" 1440p', 'Monitor', 'Ricondizionato', 'IPS, 165 Hz, HDMI e DisplayPort.', 219.00, 'images/monitor27.jpg', 2),
('Tastiera meccanica', 'Periferiche', 'Usato', 'Switch rossi, layout italiano.', 45.00, 'images/tastiera.jpg', 0);
