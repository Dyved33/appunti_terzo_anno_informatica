# Proposta di progetto: Cartoleria online

## Descrizione

Vorrei realizzare un piccolo negozio online di articoli di cartoleria, senza pagamenti reali. Il catalogo avrà pochi prodotti inseriti in anticipo (per esempio quaderni, penne e astucci), così da poter concentrare il lavoro sulle pagine, sul carrello e sul collegamento tra sito, server e database.

L'utente potrà consultare il catalogo, vedere la scheda di un prodotto, aggiungerlo al carrello e inviare un ordine con i dati di spedizione. Per consultare lo storico degli ordini sarà necessario accedere con un account di prova presente nel database. L'ordine sarà registrato come ricevuto o in lavorazione: non verranno gestiti pagamenti né spedizioni reali.

Il progetto riprende esercizi svolti durante il corso: pagine HTML e navigazione, form, layout responsive, manipolazione del DOM, richieste `fetch`, routing Express e query MySQL. Userò solo HTML, CSS, JavaScript, Node.js, Express e MySQL, senza framework grafici o librerie non affrontate a lezione.

## Pagine e contenuti

Il sito avrà cinque pagine HTML, tutte collegate allo stesso foglio di stile CSS. Ogni pagina avrà un header con il menu, una sezione principale e un footer.

1. **Home e catalogo (`index.html`)** — nome e breve presentazione del negozio, elenco di prodotti con immagine, nome, prezzo e descrizione breve. Un campo di ricerca potrà filtrare i prodotti mostrati.
2. **Dettaglio prodotto (`prodotto.html`)** — immagine più grande, descrizione completa, prezzo e pulsante per aggiungere il prodotto al carrello. La pagina mostrerà il prodotto selezionato tramite il suo identificativo nell'indirizzo.
3. **Carrello (`carrello.html`)** — prodotti scelti, quantità, prezzo per riga, totale e comandi per cambiare le quantità o rimuovere un prodotto. Un pulsante porterà al checkout.
4. **Checkout (`checkout.html`)** — riepilogo dell'ordine e form con nome, indirizzo, città e CAP. Dopo l'invio verrà mostrato un messaggio di conferma o di errore.
5. **I miei ordini (`ordini.html`)** — form di accesso per l'account di prova; dopo l'accesso, elenco degli ordini dell'utente con data, totale, stato e prodotti acquistati. Se non ci sono ordini, la pagina mostrerà un messaggio esplicativo.

Nel menu saranno presenti i collegamenti a catalogo, carrello e ordini. Il dettaglio si raggiungerà dalle schede del catalogo. Il carrello sarà conservato nel browser tra una pagina e l'altra; ordini e prodotti saranno invece letti o salvati nel database tramite il server.

## Funzionalità e interazioni

- Il catalogo e i dettagli dei prodotti saranno caricati dal server, che li leggerà da MySQL.
- Ricerca, aggiunta al carrello, modifica delle quantità e rimozione aggiorneranno la pagina modificando il DOM, senza ricaricarla. Il totale sarà ricalcolato in JavaScript.
- Il carrello verrà conservato in `localStorage`, così resterà disponibile navigando tra le pagine e ricaricando il sito.
- Al checkout, l'utente dovrà aver effettuato l'accesso; se non lo ha ancora fatto potrà raggiungere il form di accesso dalla pagina "I miei ordini". JavaScript invierà con `fetch` i prodotti del carrello e i dati di spedizione. Il server controllerà i dati e i prezzi usando il database, quindi registrerà l'ordine e le relative righe. Non considererà attendibili prezzi o totali calcolati solo dal browser.
- Il form di accesso invierà le credenziali al server. In caso di successo il server rilascerà un token JWT; un middleware Express proteggerà le richieste che inviano ordini o consultano lo storico. Il server assocerà ogni ordine all'utente autenticato.
- L'account di prova sarà predisposto nel database per poter provare l'accesso. Non prevedo la registrazione di nuovi account, per mantenere il progetto entro una dimensione gestibile.
- Non ci saranno pagamenti reali: l'invio del checkout registra soltanto l'ordine.

## Dati nel database

Prevedo quattro tabelle MySQL:

- **prodotti**: `id`, `nome`, `descrizione`, `prezzo`, `immagine`, `scorta`.
- **utenti**: `id`, `email`, `password` (salvata come hash), `nome`.
- **ordini**: `id`, `utente_id`, `data`, `totale`, `stato`, `indirizzo`, `citta`, `cap`.
- **righe_ordine**: `id`, `ordine_id`, `prodotto_id`, `quantita`, `prezzo_unitario`.

Le righe d'ordine collegheranno ogni ordine ai prodotti acquistati e conserveranno il prezzo al momento dell'acquisto. Il campo `utente_id` collegherà un ordine al suo proprietario. Il server userà `mysql2` e un pool di connessioni.

## Stile e layout

Vorrei uno stile semplice e leggibile, ispirato a una cartoleria. Userò uno sfondo avorio (`#FAF7F0`), testo grigio scuro (`#292B27`), verde scuro (`#315C4B`) per header e pulsanti e un giallo tenue (`#E8C66A`) per piccoli richiami. Per i font userò caratteri di sistema, senza dipendenze esterne. Le immagini avranno testi alternativi e i form etichette visibili. Su schermi piccoli il menu e le schede si disporranno in una colonna; su desktop il catalogo userà più colonne. Le pagine avranno impaginazioni adatte al contenuto: griglia per il catalogo, due colonne per il dettaglio e riepilogo affiancato al form nel checkout.

### Schema della pagina catalogo

Su desktop le schede saranno disposte in tre colonne. Su mobile saranno in una colonna, con controlli e testi comodi da leggere e usare.

```text
DESKTOP
+--------------------------------------------------+
| Cartoleria                 Catalogo Carrello Ordini|
+--------------------------------------------------+
| Titolo: Articoli per studiare e creare           |
| [Cerca un prodotto________________] [Cerca]       |
|                                                  |
| [Prodotto 1]       [Prodotto 2]       [Prodotto 3]|
| [immagine]         [immagine]         [immagine]  |
| nome, prezzo       nome, prezzo       nome, prezzo|
| [Dettagli]         [Dettagli]         [Dettagli]  |
|                                                  |
| [Prodotto 4]       [Prodotto 5]       [Prodotto 6]|
+--------------------------------------------------+
| Footer: nome del progetto e informazioni         |
+--------------------------------------------------+

MOBILE
+----------------------+
| Cartoleria      [☰]  |
+----------------------+
| Articoli per studiare|
| [Cerca________][Vai] |
| [Prodotto 1]         |
| [immagine]           |
| nome e prezzo        |
| [Vedi dettagli]      |
| [Prodotto 2]         |
| [immagine]           |
| nome e prezzo        |
| [Vedi dettagli]      |
+----------------------+
| Footer               |
+----------------------+
```

## Tecnologie e collegamento agli argomenti del corso

- HTML semantico, form e CSS per le pagine e i diversi layout.
- Media query per adattare il sito a desktop e mobile.
- JavaScript per eventi, manipolazione del DOM, carrello e richieste `fetch`.
- Node.js ed Express per servire le pagine, gestire le rotte e ricevere i dati JSON.
- MySQL e `mysql2` per catalogo, utenti e ordini; middleware e JWT per proteggere lo storico.

Come possibile estensione, se il lavoro principale sarà completato, potrei aggiungere un Web Worker per elaborare un filtro sul catalogo. Non è indispensabile per il funzionamento del negozio e il catalogo iniziale resterà piccolo.

## Limiti del progetto

Per mantenere il lavoro realizzabile, il catalogo avrà un numero ridotto di articoli, l'account sarà predisposto per la dimostrazione e lo stato dell'ordine sarà gestito in modo semplice. Non inserirò pagamenti, registrazione utenti, gestione amministrativa del catalogo o funzioni di spedizione reale.
