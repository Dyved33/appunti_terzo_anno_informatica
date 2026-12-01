## Istruzioni per la Realizzazione e Consegna del Progetto

L'obiettivo è realizzare un progetto web, comprensivo di frontend, backend e un database operativo, rispettando le specifiche indicate di seguito. Prima di procedere con lo sviluppo, è necessario **inviare al docente una proposta di progetto**, redatta in formato PDF. La proposta deve includere: una descrizione del lavoro che si intende svolgere, la lista dei contenuti di ogni pagina, le funzionalità e le interazioni con l’utente previste, le informazioni da memorizzare nel database, le scelte stilistiche (come palette di colori e font) e il layout (anche disegnato a mano) di almeno una pagina, sia in modalità desktop che mobile.

### Requisiti del progetto:

- Il progetto deve prevedere un sito web composto da almeno 4 o 5 pagine HTML, collegate ad un unico foglio di stile CSS
- Ogni pagina deve contenere un header con il menu di navigazione, una sezione principale e un footer
- Le pagine devono mostrare l'utilizzo di diversi layout e adattarsi a schermi di dimensioni variabili
- Devono essere implementate funzioni JavaScript per la manipolazione del DOM, la gestione degli eventi e l’interazione con il server
- Il backend deve ospitare un'applicazione Node.js capace di eseguire operazioni lato server e gestire le richieste del client
- Il server deve connettersi a un database MySQL per archiviare e leggere informazioni
- Le tecnologie da usare sono HTML, CSS, JavaScript, Node.js e MySQL. **Non è consentito** l’uso di framework o librerie non trattati a lezione, come Bootstrap, Tailwind, React e Angular.

### Modalità di consenga

La consegna del progetto deve avvenire tramite caricamento di un unico file ZIP sulla pagina dell’insegnamento su UniStudium. Il file ZIP dovrà contenere: tutti i **file del progetto** (pagine HTML, file multimediali, CSS, script JavaScript, server Node e package.json), la **proposta** progettuale in formato PDF e una **documentazione** con le istruzioni su come avviare e utilizzare l’applicativo. Il file deve essere nominato nel seguente formato: `progweb_anno_nome_cognome.zip`. La dimensione massima consentita è di 100 MB.

---

### Vetrina prodotti con carrello e ordini (e-commerce minimale, senza pagamenti reali)

Cosa fa: un piccolo negozio online dove si possono sfogliare prodotti, aggiungerli al carrello e inviare un ordine.

Pagine:
- Home — catalogo prodotti con immagine, prezzo, descrizione breve
- Dettaglio prodotto — scheda completa con pulsante "Aggiungi al carrello"
- Carrello — riepilogo prodotti selezionati con quantità e totale (gestito in JS lato client, poi inviato al server)
- Ordine / checkout — form con dati di spedizione e invio ordine
- I miei ordini (login) — storico ordini dell'utente con stato

Funzionalità e interazioni:
- Aggiunta/rimozione prodotti dal carrello manipolando il DOM (nessun ricaricamento)
- Totale aggiornato in tempo reale in JS
- Invio ordine: carrello + dati spedizione inviati al server tramite fetch, che scrive ordini e righe d'ordine su MySQL
- Pagine protette per lo storico ordini (JWT)

Database: prodotti (id, nome, descrizione, prezzo, immagine, scorta), utenti, ordini (id, utente_id, data, totale, stato), righe_ordine (id, ordine_id, prodotto_id, quantità, prezzo_unitario).

Tecnologie: layout e tabelle CSS (Lez. 3-4), responsive (Lez. 5), DOM manipulation e eventi (Lez. 9-10), fetch/express.json() per invio ordine (Lez. 14), Express routing e middleware (Lez. 12-13), mysql 2 pool (Lez. 15), JWT per pagine protette (Lez. 16).

 Web Worker per calcolare il totale o filtrare un catalogo molto grande senza bloccare il main thread (Lez. 17).