-- Esercizio di riferimento: tabella utenti per il login.
-- Da allineare allo schema BitMarket con nome utente e ruolo.
-- Creazione della tabella
CREATE TABLE utenti (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
);

-- Inserimento dei dati
INSERT INTO utenti (nome, email, password) VALUES
('Mario Rossi', 'mario.rossi@example.com', 'pass11'),
('Luigi Bianchi', 'luigi.bianchi@example.com', 'pass22'),
('Anna Verdi', 'anna.verdi@example.com', 'pass33'),
('Paolo Neri', 'paolo.neri@example.com', 'pass44'),
('Giulia Gialli', 'giulia.gialli@example.com', 'pass55');
-- Esercizio di riferimento: tabella utenti per il login.
-- Da allineare allo schema BitMarket e ai ruoli previsti.
