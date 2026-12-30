CREATE DATABASE IF NOT EXISTS bitmarket;
GRANT ALL PRIVILEGES ON bitmarket.* TO 'admin'@'localhost';
USE bitmarket;

DROP TABLE IF EXISTS righe_ordine;
DROP TABLE IF EXISTS ordini;
DROP TABLE IF EXISTS prodotti;
DROP TABLE IF EXISTS utenti;

CREATE TABLE utenti (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome_utente VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  ruolo ENUM('utente', 'admin') NOT NULL DEFAULT 'utente',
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
  stato ENUM('In lavorazione', 'Spedito', 'Consegnato') NOT NULL DEFAULT 'In lavorazione',
  FOREIGN KEY (utente_id) REFERENCES utenti(id)
);

CREATE TABLE righe_ordine (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ordine_id INT NOT NULL,
  prodotto_id INT NOT NULL,
  quantita INT NOT NULL,
  prezzo_unitario DECIMAL(10, 2) NOT NULL, 
  FOREIGN KEY (ordine_id) REFERENCES ordini(id),
  FOREIGN KEY (prodotto_id) REFERENCES prodotti(id)
);

-- Utenti di prova: password in chiaro pass11, pass22, pass33 e admin123 (admin@bitmarket.it), salvate come "salt:hash" (scrypt)
INSERT INTO utenti (nome_utente, email, password_hash, ruolo) VALUES
('mario', 'mario.rossi@example.com', '095bedd196062cecd862312c509c7761:2057513d5ce6719eb8857e297bf8e8b542fa3467ece560833dc0d18783b3371cf1f0228e5741845f3286a24e308b352df0a83041e442c78269040f304f65a383', 'utente'),
('luigi', 'luigi.bianchi@example.com', '0b41e2c3d7abfd91fd387dd74b8e55ad:ce1e4e216c99c8f455469b4c7582a2cb4826439c79f2af412ae3c2cbdf1ff82f2ca7faf6281aa4504f4354932d9b4eb332643e05cf5ad5f2b528739113a6f427', 'utente'),
('anna', 'anna.verdi@example.com', '6c7d238db4bcd549ace99a558b9843a2:91eb840a34b20d9d9c8803ac9b40f8335e7af52781b1bdd116eede622a01c5c9851363f90d74de3a2f43da83f79ca2d17292bc90699c4e84a0d7725f10e851f8', 'utente'),
('admin', 'admin@bitmarket.it', '8f1575d39bf07d588b8e1a64a90bf412:47f1939d809af6d05c9910aa85289126ce7f71b96a642471570c23606c74c55af5a1a2facd85e775ceac88db7a81a8a197c920f0e37c9542caccf76ef0efbc78', 'admin');

-- Prodotti di prova (le immagini sono in public/images/)
INSERT INTO prodotti (titolo, categoria, condizione, descrizione, prezzo, immagine, scorta) VALUES
('PC Desktop Gaming Ryzen 5', 'PC Desktop', 'Nuovo', 'Ryzen 5 7600, 32 GB RAM, SSD 1 TB, RTX 4060.', 1099.00, '/images/pc-gaming.jpg', 3),
('Notebook ThinkPad T14', 'Portatili', 'Ricondizionato', 'Intel i5, 16 GB RAM, SSD 512 GB, schermo 14".', 549.00, '/images/thinkpad.jpg', 5),
('MacBook Air M1', 'Portatili', 'Usato', 'Apple M1, 8 GB RAM, SSD 256 GB, batteria al 89%.', 620.00, '/images/macbook-air.jpg', 1),
('Scheda video RTX 4070', 'Schede video', 'Nuovo', '12 GB GDDR6X, tre ventole.', 599.90, '/images/rtx4070.jpg', 4),
('SSD NVMe 1 TB', 'Archiviazione', 'Nuovo', 'PCIe 4.0, lettura fino a 7000 MB/s.', 79.90, '/images/ssd-nvme.jpg', 10),
('Monitor 27" 1440p', 'Monitor', 'Ricondizionato', 'IPS, 165 Hz, HDMI e DisplayPort.', 219.00, '/images/monitor27.jpg', 2),
('Tastiera meccanica', 'Periferiche', 'Usato', 'Switch rossi, layout italiano.', 45.00, '/images/tastiera.jpg', 0);
