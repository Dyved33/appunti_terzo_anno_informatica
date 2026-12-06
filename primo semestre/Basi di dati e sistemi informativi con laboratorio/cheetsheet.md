# Cheat sheet SQL

Riferimento rapido ai comandi e alle clausole SQL trattati nel corso. La sintassi può variare leggermente fra DBMS; gli esempi seguono PostgreSQL e le lezioni.

## Definire e modificare lo schema (DDL)

- `CREATE SCHEMA nome;` crea uno schema. `AUTHORIZATION utente` assegna il proprietario.
- `CREATE DOMAIN nome AS tipo [DEFAULT valore] [CHECK (condizione)];` definisce un dominio riutilizzabile.
- `CREATE TABLE nome (...);` crea una tabella con colonne, tipi e vincoli.
- `ALTER TABLE tabella ADD COLUMN colonna tipo;` aggiunge una colonna.
- `ALTER TABLE tabella DROP COLUMN colonna;` rimuove una colonna.
- `ALTER TABLE tabella ALTER COLUMN colonna SET DEFAULT valore;` imposta il valore predefinito; `DROP DEFAULT` lo rimuove.
- `ALTER TABLE tabella ADD CONSTRAINT nome_vincolo ...;` aggiunge un vincolo; `DROP CONSTRAINT nome_vincolo` lo elimina.
- `ALTER TABLE tabella RENAME COLUMN vecchio TO nuovo;` e `RENAME TO nuovo;` rinominano colonna o tabella (PostgreSQL).
- `ALTER DOMAIN dominio ...;` modifica default o vincoli di un dominio.
- `DROP TABLE tabella;`, `DROP SCHEMA schema;`, `DROP DOMAIN dominio;` eliminano oggetti. `CASCADE` elimina o modifica anche dipendenze; `RESTRICT` impedisce l'operazione se ci sono dipendenze (default).

Vincoli comuni nelle definizioni di tabella: `NOT NULL` richiede un valore; `UNIQUE` vieta duplicati; `PRIMARY KEY` identifica univocamente le righe; `FOREIGN KEY (...) REFERENCES altra_tabella(...)` impone l'integrità referenziale; `CHECK (condizione)` verifica una condizione; `DEFAULT valore` assegna un valore se omesso.

```sql
CREATE TABLE iscrizione (
    studente INTEGER REFERENCES persona(idpersona),
    corso INTEGER NOT NULL,
    voto INTEGER CHECK (voto BETWEEN 0 AND 30),
    PRIMARY KEY (studente, corso)
);
```

## Interrogare i dati

```sql
SELECT [DISTINCT] espressioni
FROM tabella [AS alias]
[WHERE condizione]
[GROUP BY colonne]
[HAVING condizione_sul_gruppo]
[ORDER BY espressioni [ASC | DESC]];
```

- `SELECT` sceglie colonne o espressioni; `*` indica tutte le colonne. `AS alias` assegna un nome al risultato.
- `DISTINCT` elimina duplicati; il comportamento predefinito è `ALL`, che li conserva.
- `FROM` indica le tabelle. Gli alias permettono di abbreviare i nomi e sono necessari per distinguere le copie in una self-join.
- `WHERE` filtra le righe prima del raggruppamento.
- `ORDER BY` ordina il risultato; `ASC` è crescente (default), `DESC` decrescente.
- `AND`, `OR`, `NOT` combinano condizioni; confronti: `=`, `<>`/`!=`, `<`, `<=`, `>`, `>=`.
- `BETWEEN a AND b` controlla un intervallo inclusivo; `IN (...)` verifica l'appartenenza a un insieme.
- `LIKE` confronta pattern: `%` rappresenta una sequenza qualsiasi, `_` un singolo carattere.
- `IS NULL` e `IS NOT NULL` verificano i valori nulli. Non usare `= NULL`.
- `IS [NOT] DISTINCT FROM` confronta valori trattando `NULL` come un valore confrontabile.
- Espressioni: `+`, `-`, `*`, `/`, `%`; concatenazione di stringhe con `||`; `LOWER()`, `UPPER()`, `CHARLENGTH()` operano sulle stringhe.

```sql
SELECT cognome || ', ' || nome AS nominativo
FROM persona
WHERE cognome LIKE 'R%'
ORDER BY cognome, nome;
```

## Join e insiemi

- `FROM A, B WHERE A.id = B.id` combina righe e seleziona le coppie che soddisfano la condizione (join nella sintassi tradizionale).
- `JOIN ... ON condizione` (o `INNER JOIN`) mantiene le coppie che soddisfano la condizione.
- `JOIN ... USING (colonna)` unisce usando una colonna omonima e la presenta una volta.
- `NATURAL JOIN` usa automaticamente tutte le colonne omonime; va usato sapendo quali colonne coincidono.
- `CROSS JOIN` produce il prodotto cartesiano.
- `LEFT [OUTER] JOIN` conserva tutte le righe a sinistra; `RIGHT` conserva quelle a destra; `FULL` conserva quelle di entrambe. Le colonne senza corrispondenza valgono `NULL`.
- `UNION` unisce risultati compatibili ed elimina duplicati; `UNION ALL` li conserva.
- `INTERSECT` restituisce le righe comuni; `EXCEPT` quelle del primo risultato assenti nel secondo. `ALL` conserva le occorrenze duplicate.

```sql
SELECT p.nome, f.voto
FROM persona AS p
LEFT JOIN frequenza AS f ON p.idpersona = f.idstudente;
```

## Raggruppamenti e funzioni aggregate

- `COUNT(*)` conta le righe; `COUNT(colonna)` conta i valori non nulli.
- `SUM(colonna)`, `AVG(colonna)`, `MIN(colonna)`, `MAX(colonna)` calcolano somma, media, minimo e massimo (ignorano i `NULL`).
- `GROUP BY colonne` raggruppa le righe con gli stessi valori per calcolare aggregati per gruppo.
- `HAVING condizione` filtra i gruppi dopo l'aggregazione; `WHERE` filtra invece le righe prima.

```sql
SELECT idcorso, AVG(voto) AS media
FROM frequenza
WHERE voto IS NOT NULL
GROUP BY idcorso
HAVING COUNT(*) >= 3;
```

## Query annidate

- Una `SELECT` può comparire dentro `WHERE` o `HAVING` e, nei casi visti, nelle istruzioni di modifica.
- `IN (subquery)` verifica se un valore è tra i risultati; `NOT IN` nega l'appartenenza (attenzione ai `NULL`).
- `= ANY (subquery)` è vero se il confronto vale per almeno un risultato; `<> ALL (subquery)` se vale per tutti.
- `EXISTS (subquery)` è vero se la query interna restituisce almeno una riga; `NOT EXISTS` se non ne restituisce.
- Una subquery correlata usa valori della query esterna e viene valutata in relazione a ciascuna riga esterna.
- Una subquery scalare restituisce un singolo valore e può essere confrontata, per esempio, con `MAX(...)` o `AVG(...)`.

```sql
SELECT idcorso
FROM corso
WHERE crediti = (SELECT MAX(crediti) FROM corso);
```

## Inserire, aggiornare e cancellare righe (DML)

- `INSERT INTO tabella (colonne) VALUES (valori);` inserisce una riga. Si possono inserire più righe separando le tuple da virgole, oppure inserire il risultato di una `SELECT`.
- `DEFAULT` richiede il valore predefinito; `NULL` inserisce un valore nullo. Le colonne omesse ricevono il default o `NULL` se consentito.
- `UPDATE tabella SET colonna = espressione [, ...] WHERE condizione;` aggiorna le righe selezionate. Senza `WHERE` aggiorna tutte le righe.
- `DELETE FROM tabella WHERE condizione;` elimina le righe selezionate. Senza `WHERE` elimina tutte le righe, ma lascia la tabella.

```sql
INSERT INTO corso (idcorso, crediti) VALUES (12, 6);
UPDATE corso SET crediti = crediti + 1 WHERE idcorso = 12;
DELETE FROM corso WHERE idcorso = 12;
```

## Transazioni e privilegi

- `COMMIT` conferma le modifiche della transazione.
- `ROLLBACK` annulla le modifiche non confermate; `ROLLBACK TO SAVEPOINT nome` torna a un punto di salvataggio.
- `SAVEPOINT nome` crea un punto a cui poter tornare nella transazione.
- `GRANT privilegio ON oggetto TO utente;` assegna un privilegio; `REVOKE privilegio ON oggetto FROM utente;` lo revoca.

Questi comandi fanno parte dei sottolinguaggi TCL e DCL presentati nel corso.
