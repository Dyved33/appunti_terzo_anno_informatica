CREATE TABLE tennista (
    nome VARCHAR(50) PRIMARY KEY, 
    nazionalita VARCHAR(50)
);

CREATE TABLE torneo (
    cod_torneo INTEGER PRIMARY KEY, 
    nome VARCHAR(50), 
    superficie INTEGER
);

CREATE TABLE incontro (
    giocatore1 VARCHAR(50) REFERENCES tennista(nome), 
    giocatore2 VARCHAR(50) REFERENCES tennista(nome), 
    citta VARCHAR(50), 
    anno INTEGER, 
    turno INTEGER, 
    cod_torneo INTEGER REFERENCES torneo(cod_torneo), 
    vincitore VARCHAR(50) CHECK (vincitore = tennista(nome) OR vincitore=NULL), 
    durata_minuti INTEGER
);

/*1.Determinare la durata in minuti degli incontri disputati nei tornei con superficie 'Erba'.*/
SELECT incontro.durata_minuti 
FROM incontro JOIN torneo ON torneo.cod_torneo = incontro.cod_torneo
WHERE torneo.superficie = 'Erba';

/*2.Determinare la nazionalità dei tennisti che hanno giocato almeno un incontro nel 2023.*/
SELECT nazionalita  
FROM tennista
JOIN incontro ON tennista.nome = incontro.giocatore1 OR tennista.nome = incontro.giocatore2
WHERE tennista.nome = ANY(
    SELECT DISTINCT t.nazionalita
    FROM tennista t
    JOIN incontro i ON t.nome = i.giocatore1 OR t.nome = i.giocatore2
    WHERE i.anno = 2023
);

/*3.Ottenere i nomi e le superfici dei tornei in cui ha giocato 'Sinner' in incontri finiti senza un vincitore (vincitore IS NULL).*/
SELECT DISTINCT t.nome, t.superficie 
FROM torneo t 
JOIN incontro i ON t.cod_torneo = i.cod_torneo
WHERE (i.giocatore1 = 'Sinner' OR i.giocatore2 = 'Sinner') AND vincitore IS NULL;

/*4.Ottenere i nomi dei tennisti della stessa nazionalità di 'Alcaraz'.*/
SELECT t.nome
FROM tennista
WHERE t.nazionalita = (
    SELECT t1.nazionalita
    FROM tennista t1
    WHERE t1.nome = 'Alcaraz'
);

/*5.Determinare i nomi e le superfici dei tornei il cui nome precede, nell'ordinamento lessicografico, il nome del torneo con codice 'WIM'.*/
SELECT t1.nome, t1.superficie
FROM torneo t1
WHERE t1.nome < (
    SELECT t2.nome
    FROM torneo t2
    WHERE t2.cod_torneo = 'WIM'
);

/*6.Determinare tutti i dati degli incontri disputati nei tornei sulla superficie 'Terra rossa'.*/
SELECT i.giocatore1, i.giocatore2, i.citta, i.anno, i.turno, i.vincitore, i.durata_minuti, i.cod_torneo
FROM incontro AS i
JOIN torneo AS  t ON t.cod_torneo = i.cod_torneo
WHERE t.superficie =  'Terra rossa';

/*7.Determinare le città degli incontri disputati in tornei diversi da quelli in cui ha giocato 'Djokovic' come giocatore1 (attenzione ai valori nulli!).*/
SELECT DISTINCT i.cod_torneo 
FROM incontro AS i
WHERE i.cod_torneo NOT IN (
    SELECT i2.cod_torneo
    FROM incontro AS i2 
    WHERE i2.giocatore1 = 'Djokovic' AND i2.cod_torneo IS NOT NULL
);

/*8.Ottenere i nomi dei tornei in cui si è disputato almeno un incontro con durata inferiore alla durata di qualche incontro giocato da 'Nadal'.*/
SELECT DISTINCT t.nome 
FROM torneo AS t 
JOIN incontro AS i ON i.cod_torneo = t.cod_torneo 
WHERE i.durata <ANY(
    SELECT i2.durata
    FROM incontro AS i2
    WHERE i2.giocatore1 = 'Nadal' OR i2.giocatore2 = 'Nadal'
);

/*9.Ottenere la nazionalità dei tennisti che hanno vinto almeno un incontro giocando come giocatore1.*/
SELECT DISTINCT t.nazionalita
FROM tennista AS t
JOIN incontro AS i ON t.nome = i.giocatore1 
WHERE t.nome = i.vincitore;

/*10.Ottenere i nomi dei tennisti che, quando hanno giocato come giocatore2, hanno vinto tutti gli incontri disputati, ossia tali che non esista alcun incontro giocato come giocatore2 che non abbiano vinto (attenzione ai valori nulli!).*/
SELECT t.nome
FROM tennista t
WHERE NOT EXISTS (
    SELECT 1
    FROM incontro i
    WHERE i.giocatore2 = t.nome
      AND (i.vincitore <> t.nome OR i.vincitore IS NULL)
);

CREATE TABLE musicista (
    id_musicista INTEGER PRIMARY KEY, 
    nome, 
    cognome
);

CREATE TABLE brano (
    id_brano INTEGER PRIMARY KEY, 
    id_compositore INTEGER REFERENCES musicista(id_musicista), 
    titolo, 
    genere, 
    anno
); (dove id_compositore è una chiave esterna che fa riferimento a musicista)

CREATE TABLE esecuzione (
    id_interprete INTEGER PRIMARY KEY, 
    id_brano INTEGER, 
    strumento
); (dove id_interprete e id_brano sono chiavi esterne che fanno riferimento rispettivamente a musicista e brano)

CREATE TABLE festival (
    id_festival INTEGER PRIMARY KEY, 
    nome, 
    citta
);

CREATE TABLE scaletta (
    id_festival INTEGER , 
    id_brano INTEGER , 
    serata
); (dove id_festival e id_brano sono chiavi esterne che fanno riferimento rispettivamente a festival e brano)

/*Definire la lista degli interpreti (nome e cognome) che hanno suonato almeno un brano di genere 'Jazz', precisandone il numero totale di brani (Jazz e non) interpretati.*/
SELECT m.nome, m.cognome, COUNT(DISTINCT e.id_brano) AS num_brani
FROM musicista m
JOIN esecuzione e ON e.id_interprete = m.id_musicista
WHERE m.id_musicista IN (
    SELECT e2.id_interprete
    FROM esecuzione e2
    JOIN brano b ON b.id_brano = e2.id_brano
    WHERE b.genere = 'Jazz'
)
GROUP BY m.id_musicista, m.nome, m.cognome;

/*Quali festival hanno inserito in scaletta tutti i brani presenti nella base di dati?*/
SELECT f.id_festival, f.nome, f.citta
FROM festival f
WHERE NOT EXISTS (
    SELECT 1
    FROM brano b
    WHERE NOT EXISTS (
        SELECT 1
        FROM scaletta s
        WHERE s.id_festival = f.id_festival
          AND s.id_brano = b.id_brano
    )
);

/*Quali interpreti hanno suonato, per ogni festival nella base di dati, almeno un brano presente nella scaletta di tale festival?*/
SELECT m.id_musicista, m.nome, m.cognome
FROM musicista m
WHERE NOT EXISTS (
    SELECT 1
    FROM festival f
    WHERE NOT EXISTS (
        SELECT 1
        FROM scaletta s
        JOIN esecuzione e ON e.id_brano = s.id_brano
        WHERE s.id_festival = f.id_festival
          AND e.id_interprete = m.id_musicista
    )
);

/*Definire nome, cognome e titoli di tutti i brani composti dai musicisti che hanno composto almeno un brano dello stesso genere di uno dei brani composti da 'Ennio Morricone'.*/
SELECT m.nome, m.cognome, b.titolo
FROM musicista m
JOIN brano b ON b.id_compositore = m.id_musicista
WHERE m.id_musicista IN (
    SELECT b2.id_compositore
    FROM brano b2
    WHERE b2.genere IN (
        SELECT b3.genere
        FROM brano b3
        JOIN musicista m2 ON m2.id_musicista = b3.id_compositore
        WHERE m2.nome = 'Ennio'
          AND m2.cognome = 'Morricone'
    )
);

/*Chi sono gli interpreti che hanno suonato tutti i brani composti da 'Ludovico Einaudi'?*/
SELECT m.id_musicista, m.nome, m.cognome
FROM musicista m
WHERE NOT EXISTS (
    SELECT 1
    FROM brano b
    JOIN musicista c ON c.id_musicista = b.id_compositore
    WHERE c.nome = 'Ludovico'
      AND c.cognome = 'Einaudi'
      AND NOT EXISTS (
          SELECT 1
          FROM esecuzione e
          WHERE e.id_interprete = m.id_musicista
            AND e.id_brano = b.id_brano
      )
);

/*Quanti brani ha composto il musicista che ha composto il maggior numero di brani nella base di dati?*/
SELECT DISTINCT COUNT(*) AS max_brani
FROM brano
WHERE id_compositore IS NOT NULL
GROUP BY id_compositore
HAVING COUNT(*) >= ALL (
    SELECT COUNT(*)
    FROM brano
    WHERE id_compositore IS NOT NULL
    GROUP BY id_compositore
);