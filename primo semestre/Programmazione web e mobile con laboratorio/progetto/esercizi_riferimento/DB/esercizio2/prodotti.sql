-- Esercizio di riferimento: tabella prodotti dimostrativa.
-- Da completare con utenti, ordini e righe d'ordine di BitMarket.
CREATE TABLE prodotti (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    categoria VARCHAR(100) NOT NULL,
    prezzo DECIMAL(10, 2) NOT NULL,
    disponibile TINYINT(1) NOT NULL,
    data_inserimento DATETIME NOT NULL
);

INSERT INTO prodotti (nome, categoria, prezzo, disponibile, data_inserimento) VALUES
('Laptop X', 'Elettronica', 999.99, 1, '2025-05-14 12:59:09'),
('Mouse Pro', 'Accessori', 49.90, 1, '2025-05-14 12:59:09'),
('Sedia Ergonomica', 'Arredamento', 199.00, 0, '2025-05-14 12:59:09'),
('Tastiera Meccanica', 'Accessori', 129.50, 1, '2025-05-14 12:59:09'),
('Monitor 4K', 'Elettronica', 349.99, 1, '2025-05-14 12:59:09');

