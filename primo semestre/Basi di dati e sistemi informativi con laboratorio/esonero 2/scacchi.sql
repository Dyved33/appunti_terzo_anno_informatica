CREATE TABLE GIOCATORE (
    nome VARCHAR(50) PRIMARY KEY,
    nazionalita VARCHAR(50)
);

CREATE TABLE APERTURA(
    eco VARCHAR(10) PRIMARY KEY,
    nome VARCHAR(50),
    variante VARCHAR(50)
);

CREATE TABLE PARTITA(
    bianco VARCHAR(50),
    nero VARCHAR(50),
    luogo VARCHAR(50),
    anno INTEGER,
    round INTEGER, 
    eco VARCHAR(10) REFERENCES APERTURA(eco), 
    risultato INTEGER, 
    num_mosse INTEGER,

    PRIMARY KEY(bianco, nero, luogo, anno, round)
);

#1) Determinare il numero di mosse delle partite aperte con la difesa francese
SELECT p.num_mosse 
FROM PARTITA AS p 
JOIN APERTURA AS a 
USING(eco) 
WHERE a.nome = 'Difesa francese';

SELECT p.num_mosse 
FROM PARTITA AS p 
INNER JOIN APERTURA AS a ON a.eco = p.eco 
WHERE a.nome = 'Difesa francese';

#2) Determinare la nazionalita’ dei giocatori che hanno giocato qualche partita nel 1996
SELECT g.nazionalita 
FROM GIOCATORE AS g
WHERE EXISTS(
    SELECT * FROM PARTITA AS p
    WHERE p.anno AND (p.bianco = g.nome OR p.nero = g.nero )
);

#3) i nomi e le varianti delle partite giocate da Kasparov e finite con un pareggio
SELECT DISTINCT a.nome, a.variante 
FROM APERTURA AS a
INNER JOIN PARTITA AS p ON a.eco = p.eco
INNER JOIN GIOCATORE AS g ON p.bianco = g.nome OR p.nero = g.nome #si può fare senza
WHERE g.nome = 'Kasparov' AND p.risultato = '1/2';

#(4) Ottenere i nomi dei giocatori della stessa nazionalita’ di Kramnik
SELECT GIOCATORE.nome FROM GIOCATORE WHERE GIOCATORE.nazionalita = 
    (SELECT GIOCATORE.nazionalita FROM GIOCATORE WHERE GIOCATORE.nome = 'Kramnik')

#5) Determinare i nomi e le varianti delle aperture il cui nome segue, nell’ordinamento lessicografico, il nome dell’apertura con codice E86
SELECT a.nome, a.variante 
FROM APERTURA AS a 
WHERE a.nome > (
    SELECT a.nome 
    FROM APERTURA AS a
    WHERE a.eco = 'E86' 
);

#6) Determinare le partite aperte con la variante ’1 e4 c5; 2 c3’
SELECT p.bianco, p.nero, p.luogo, p.anno, p.round
FROM PARTITA AS p 
INNER JOIN APERTURA AS a ON p.eco = a.eco
WHERE a.variante = '1 e4, c5; 2 c3';

#7) Determinare i risultati delle partite le cui aperture sono diverse da quelle usate da Kasparov con il Bianco (attenzione ai valori nulli!)
SELECT p.risultato 
FROM PARTITA AS p 
INNER JOIN  APERTURA AS a ON a.eco = p.eco
WHERE p.eco IS NOT NULL
AND p.eco NOT IN(
    SELECT eco
    FROM PARTITA
    WHERE bianco = 'Kasparov' AND eco IS NOT NULL
);

#8) Ottenere i nomi delle aperture di partite il cui numero di mosse e’ inferiore al numero di mosse di qualche partita giocata da Deep Blue
SELECT a.nome 
FROM APERTURA AS a
INNER JOIN PARTITA AS p ON p.eco = a.eco 
WHERE num_mosse < ANY(
    SELECT num_mosse 
    FROM PARTITA
    WHERE bianco = 'Deep Blue' OR nero = 'Deep Blue' AND num_mosse IS NOT NULL
);

#9) Ottenere la nazionalita’ dei giocatori che hanno vinto qualche partita con Bianco
SELECT g.nazionalita
FROM GIOCATORE AS g
JOIN PARTITA AS p ON g.nome = p.bianco
WHERE p.risultato = '1-0';

#10) Ottenere i nomi dei giocatori che, con il Nero, hanno vinto tutte le partite, ossia tali che non esista alcuna partita che non abbiano vinto (attenzione ai valori nulli!)
SELECT DISTINCT g.nome 
FROM GIOCATORE AS g
JOIN PARTITA AS p ON g.nome = p.nero 
WHERE NOT EXISTS(
    SELECT *
    FROM PARTITA AS p2
    WHERE p2.nero = g.nome
      AND (p2.risultato <> '0-1' OR p2.risultato IS NULL)
);

#11) Ottenere i nomi delle aperture giocate da tutti i giocatori di cui non e’ nota la nazionalita’. Si presti attenzione alla possibilita’ che esistano giocatori di cui non e’ nota la nazionalita’ e che non hanno giocato alcuna partita
SELECT a.nome 
FROM APERTURA AS a 
INNER JOIN PARTITA AS p ON p.eco = a.eco
JOIN GIOCATORE AS g ON g.nome = p.nero OR g.nome = p.bianco
WHERE g.nazionalita = 'Null';

#12) Ottenere il numero di vittorie con il Nero per ciascun giocatore che abbia giocato qualche partita
SELECT g.nome, COUNT(CASE WHEN p.risultato = '0-1' AND g.nome = p.nero THEN 1 END) 
FROM GIOCATORE AS g
INNER JOIN PARTITA AS p ON g.nome = p.nero OR g.nome = p.bianco
GROUP BY g.nome;