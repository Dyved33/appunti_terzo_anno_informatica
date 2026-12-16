-- Creazione della tabella
CREATE TABLE utenti (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL
);

-- Inserimento dei dati
INSERT INTO utenti (nome, email) VALUES
('Mario Rossi', 'mario.rossi@example.com'),
('Luigi Bianchi', 'luigi.bianchi@example.com'),
('Anna Verdi', 'anna.verdi@example.com'),
('Paolo Neri', 'paolo.neri@example.com'),
('Giulia Gialli', 'giulia.gialli@example.com');

