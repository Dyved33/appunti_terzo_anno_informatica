CREATE TABLE persona(
    id_persona INTEGER PRIMARY KEY, 
    nome VARCHAR(50) NOT NULL,
    cognome VARCHAR(50) NOT NULL
);

CREATE TABLE film(
    id_film INTEGER PRIMARY KEY,
    id_registra VARCHAR(50),
    titolo VARCHAR(50),
    genere VARCHAR(50),
    anno INTEGER CHECK (anno > 0 OR NULL)
);

CREATE TABLE partecipazione(
    id_attore INTEGER REFERENCES persona(id_persona) ON DELETE CASCADE,
    id_film INTEGER REFERENCES film(id_film) ON DELETE CASCADE,
    ruolo VARCHAR(50) NOT NULL,

    PRIMARY KEY(id_attore, id_film)
);

CREATE TABLE cinema(
    id_cinema INTEGER PRIMARY KEY,
    nome VARCHAR(50) NOT NULL,
    indirizzo VARCHAR(50)
);

CREATE TABLE proiezione(
    id_cinema INTEGER REFERENCES cinema(id_cinema) ON DELETE CASCADE,
    id_film INTEGER REFERENCES film(id_film) ON DELETE CASCADE,
    giorno TIMESTAMP NOT NULL

    PRIMARY KEY(id_cinema, id_film, giorno)
);

#1) Definire la lista degli attori (nome e cognome) che hanno interpretato film drammatici precisandone il numero di film (drammatici e non) interpretati;
SELECT p.nome, p.cognome, COUNT(*) 
FROM persona AS p 
JOIN partecipazione pa ON pa.id_attore = p.id_persona
JOIN film AS f ON f.id_film = pa.id_film
WHERE f.genere = 'drammatico'
GROUP BY p.nome, p.cognome;

#2) Quali cinema hanno proiettato tutti i film nella BD?
SELECT c.id_cinema, c.nome
FROM cinema AS c
WHERE NOT EXISTS(
    SELECT * 
    FROM film AS f
    WHERE NOT EXISTS(
        SELECT * 
        FROM proiezione AS pr
        WHERE pr.id_cinema = c.id_cinema AND pr.id_film = f.id_film
    )
);

#3) Quali attori hanno interpretato, per ogni cinema nella BD, almeno un film proiettato in tale cinema?
SELECT p.nome, p.cognome
FROM persona AS p 
JOIN partecipazione AS pa ON pa.id_attore = p.id_persona 
WHERE NOT EXISTS(
    SELECT *
    FROM cinema AS c
    WHERE NOT EXISTS(
        SELECT *
        FROM proiezioni AS pr
        JOIN partecipazione AS pa ON pa.id_film = pr.id_film AND pa.id_attore = p.id_persona
    )
);

#4) Definire nome, cognome e film realizzati dai registi che hanno diretto almeno un film dello stesso genere di uno dei film diretti da David Cronenberg.
SELECT p.nome, p.cognome, f.titolo
FROM persona AS p
JOIN film AS f ON p.id_persona = f.id_regista
WHERE ANY(
    SELECT f.genere
    FROM film AS f 
    JOIN persona AS p ON p.id_persona = f.id_regista 
    WHERE p.nome = 'David' AND p.cognome = 'Cronenberg'
);

#5) Chi sono gli attori che hanno interpretato tutti i film di Lars von Trier?
SELECT p.nome, p.cognome
FROM persona AS p 
WHERE NOT EXISTS(
    SELECT * 
    FROM film AS f
    JOIN persona AS p1 ON p1= id_persona = f.id_regista
    WHERE p1.nome = 'Lars'AND p1.cognome = 'von Trier' AND NOT EXISTS(
        SELECT *
        FROM partecipazione AS pa
        WHERE pa.id_attore = p.id_persona AND pa.id_film = f.id_film
    )
);

#6) Quanti film ha realizzato il regista che ha diretto il maggior numero di film nella BD?
SELECT DISTINCT COUNT(*)
FROM film
WHERE id_regista IS NOT NULL
GROUP BY id_regista
HAVING COUNT(*) >= ALL (
    SELECT COUNT(*)
    FROM film
    WHERE id_regista IS NOT NULL
    GROUP BY id_regista
);