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
FROM persona AS p JOIN partecipazione AS pa ON p.id_persona = pa.id_attore
WHERE p.id_persona IN(
    SELECT pa2.id_attore
    FROM partecipazione AS pa2
    INNER JOIN film AS f ON pa2.id_film = f.id_film
    WHERE f.genere = 'Drammatico'
)
GROUP BY p.nome, p.cognome;

#2) Quali cinema hanno proiettao tutti i film nella BD?
SELECT c.nome
FROM cinema AS c 
INNER JOIN proiezione AS pr ON c.id_cinema = pr.id_cinema
GROUP BY c.nome
HAVING COUNT(DISTINCT pr.id_film) = (SELECT COUNT(*) FROM film);

#3) Quali attori hanno interpretato, per ogni cinema nella BD, almeno un film proiettato in tale cinema?
SELECT p.nome, p.cognome
FROM persona AS p 
WHERE NOT EXISTS(
    SELECT *
    FROM cinema AS c
    WHERE NOT EXISTS (
        SELECT *
        FROM proiezione AS pr
        INNER JOIN partecipazione AS pa ON pa.id_film = pr.id_film
        WHERE pr.id_cinema = c.id_cinema
          AND pa.id_attore = p.id_persona
    )
);

#4) Definire nome, cognome e film realizzati dai registi che hanno diretto almeno un film dello stesso genere di uno dei film diretti da David Cronenberg.
SELECT p.nome, p.cognome, f.titolo
FROM persona AS p
JOIN film AS f ON p.id_persona = f.id_regista
WHERE p.id_persona IN (
    SELECT f2.id_regista
    FROM film AS f2
    WHERE f2.genere IN (
        SELECT f3.genere
        FROM film AS f3
        JOIN persona AS reg ON f3.id_regista = reg.id_persona
        WHERE reg.nome = 'David' AND reg.cognome = 'Cronenberg'
    )
);

#5) Chi sono gli attori che hanno interpretato tutti i film di Lars von Trier?
SELECT p.id_persona, p.nome, p.cognome
FROM persona AS p
WHERE NOT EXISTS (
    SELECT *
    FROM film AS f
    JOIN persona AS reg ON f.id_regista = reg.id_persona
    WHERE reg.nome = 'Lars' AND reg.cognome = 'von Trier'
      AND NOT EXISTS (
          SELECT *
          FROM partecipazione AS pa
          WHERE pa.id_attore = p.id_persona
            AND pa.id_film = f.id_film
      )
);

#6) Quanti film ha realizzato il regista che ha diretto il maggior numero di film nella BD?
SELECT DISTINCT COUNT(*) 
FROM film
GROUP BY id_regista
HAVING count(*) >= ALL(
    SELECT COUNT(*) 
    FROM film
    GROUP BY id_regista
);