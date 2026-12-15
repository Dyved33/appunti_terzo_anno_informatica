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

#2) Quali cinema hanno proiettao tutti i film nella BD?

#3) Quali attori hanno interpreatato, per ogni cinema nella BD, almeno un film proiettato in tale cinema?

#4) Definire nome, cognome e film realizzati dai registi che hanno diretto almeno un film dello stesso genere di uno dei film diretti da David Cronenberg.

#5) Chi sono gli attori che hanno interpretato tutti i film di Lars von Trier?

#6) Quanti film ha realizzato il regista che ha diretto il maggior numero di film nella BD?