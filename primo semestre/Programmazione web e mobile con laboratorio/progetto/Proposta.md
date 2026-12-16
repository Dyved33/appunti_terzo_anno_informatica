# Proposta di progetto: BitMarket — Negozio online di PC e componenti hardware

## Descrizione

Il progetto consiste nella realizzazione di un piccolo **e-commerce di PC e componenti hardware** (nuovi, ricondizionati e usati), con catalogo, scheda prodotto, carrello e checkout simulato.

Il progetto si concentra su un percorso principale: consultare il catalogo, aprire un prodotto, aggiungerlo al carrello, accedere e completare un acquisto simulato. L'utente autenticato può poi consultare lo storico dei propri ordini.

Non vengono gestiti pagamenti reali né spedizioni effettive: per confermare l'acquisto basta accedere e confermare il carrello. Il server registra l'ordine, aggiorna la disponibilità e mostra una conferma. Non vengono richiesti o memorizzati dati di spedizione. I prodotti sono preinseriti nel database tramite script SQL, insieme ad alcuni account utente di prova.

## Pagine e contenuti

Il sito sarà composto da 5 pagine HTML, tutte collegate allo stesso foglio di stile e strutturate con i tag semantici `<header>` (logo e menu di navigazione responsive), `<main>` e `<footer>`.

1. **Home e catalogo (`index.html`)**
   Contiene una breve introduzione al sito, la barra di ricerca testuale e i filtri per categoria hardware (*PC Desktop*, *Portatili*, *Schede video*, ...) e condizione (*Nuovo*, *Ricondizionato*, *Usato*). I risultati sono mostrati in una griglia di schede con immagine, titolo, categoria, condizione, prezzo, disponibilità e link al dettaglio (`product.html?id=...`).

2. **Dettaglio prodotto (`product.html`)**
   Legge l'ID numerico dell'articolo dall'URL, carica i dati dal server e mostra immagine, descrizione, categoria, condizione, disponibilità e prezzo. Permette di aggiungere il prodotto al carrello; il pulsante è disattivato per gli articoli esauriti. Se l'ID non è valido o l'articolo non esiste, mostra un messaggio chiaro.

3. **Carrello (`cart.html`)**
   Mostra gli articoli selezionati con prezzo unitario, quantità e subtotale, più il totale complessivo. L'utente può cambiare la quantità (fino alla disponibilità) o rimuovere articoli; il totale si aggiorna senza ricaricare la pagina. Il pulsante "Procedi al checkout" porta alla pagina di checkout.

4. **Checkout (`private/checkout.html`)** — pagina protetta
   Accessibile solo agli utenti autenticati: senza login il server reindirizza ad `account.html`. Mostra il riepilogo del carrello e il pulsante di conferma; dopo l'invio mostra l'esito dell'ordine (conferma con numero d'ordine oppure messaggio d'errore, ad esempio articolo esaurito).

5. **Area personale (`account.html`)**
   Se l'utente non è autenticato mostra i form di **Login** e **Registrazione**. Dopo l'accesso mostra il profilo essenziale (nome utente ed email), il pulsante di logout e lo **storico degli ordini** con data, articoli e totale.

## Funzionalità e interazioni

- **Architettura semplice**: il frontend usa funzioni JavaScript semplici per manipolazione del DOM, gestione eventi e chiamate `fetch` (`async`/`await`) verso API REST JSON; il backend usa Express con route dirette e middleware standard.
- **Gestione degli ID**: ogni risorsa usa un ID intero auto-incrementale di MySQL (`INT AUTO_INCREMENT PRIMARY KEY`). Nel catalogo il link passa `?id=<numero>`, `product.html` lo legge con `URLSearchParams` e interroga `GET /api/products/:id`. Il server verifica che l'ID sia un intero positivo (altrimenti `400`) e che l'articolo esista (altrimenti `404`).
- **Carrello lato client**: aggiunta, rimozione e cambio di quantità aggiornano il DOM e il totale senza ricaricare la pagina. Il carrello (ID prodotto e quantità) è salvato in `localStorage` per restare disponibile passando da una pagina all'altra. Al checkout il client invia solo ID e quantità: il server legge prezzi e disponibilità reali dal database.
- **Filtraggio con Web Worker**: ricerca, filtri e ordinamento del catalogo vengono elaborati da un **Web Worker** dedicato, che riceve l'elenco dei prodotti e i filtri con `postMessage` e restituisce i risultati al main thread per l'aggiornamento della pagina.
- **Sicurezza secondo quanto visto a lezione**:
  - **Autenticazione con JWT e cookie `HttpOnly`**: le password sono memorizzate usando `scrypt` con salt, tramite il modulo nativo `crypto` di Node.js. Dopo il login il server firma un JWT (`HS256`, `expiresIn: "1h"`) con `id` e `nome_utente`, salvandolo in un cookie `HttpOnly` con `sameSite: "Strict"`, letto con `cookie-parser`. Il logout cancella il cookie con `res.clearCookie`.
  - **Protezione delle pagine riservate**: la cartella `private/` (che contiene il checkout) è servita con `app.use("/private", authenticateToken, express.static("private"))`; le API dell'ordine e dello storico usano lo stesso middleware di autenticazione.
  - **Query parametrizzate e transazione SQL**: le query usano placeholder. Il checkout verifica la disponibilità, aggiorna le scorte e salva ordine e righe in una transazione (`beginTransaction`, `commit`, `rollback`). Se un articolo è esaurito, l'operazione viene annullata e l'utente riceve un messaggio.
  - **Prevenzione XSS**: i testi provenienti dal database sono aggiunti al DOM con `textContent` e non con `innerHTML`.
- **Middleware e gestione errori**: il server configura `express.static` per i file pubblici, `express.json()` per i body JSON, middleware di logging delle richieste e gestione delle rotte 404.

## Dati nel database

Il database MySQL userà `mysql2` con un pool di connessioni e sarà composto da quattro tabelle:

- **`utenti`**: `id` (`INT AUTO_INCREMENT PRIMARY KEY`), `nome_utente` (`UNIQUE`), `email` (`UNIQUE`), `password_hash`, `data_registrazione`.
- **`prodotti`**: `id` (`INT AUTO_INCREMENT PRIMARY KEY`), `titolo`, `categoria`, `condizione` (`'Nuovo'` | `'Ricondizionato'` | `'Usato'`), `descrizione`, `prezzo`, `immagine`, `scorta`.
- **`ordini`**: `id` (`INT AUTO_INCREMENT PRIMARY KEY`), `utente_id` (FK -> `utenti.id`), `data_ordine`, `totale`.
- **`righe_ordine`**: `id` (`INT AUTO_INCREMENT PRIMARY KEY`), `ordine_id` (FK -> `ordini.id`), `prodotto_id` (FK -> `prodotti.id`), `quantita`, `prezzo_unitario` (prezzo al momento dell'acquisto, così lo storico resta corretto anche se il prezzo del prodotto cambia).

Il catalogo pubblico mostra gli articoli con `scorta > 0`. Nelle query pubbliche non vengono mai esposte email o altri dati personali.

## Stile e layout

Per dare al sito un aspetto ordinato e adatto a un negozio di informatica userò una palette chiara ad alto contrasto:

- **Sfondo pagina**: grigio ghiaccio (`#F4F6F9`)
- **Card, form e superfici**: bianco (`#FFFFFF`) con bordi sottili (`#CBD5E1`)
- **Testo principale**: ardesia scuro (`#1E293B`) e testo secondario (`#475569`)
- **Colore primario** (header, link attivi, pulsanti principali): blu tech (`#1D4ED8`)
- **Colore d'accento** (badge disponibilità, avvisi, conferme): ambra (`#D97706`) e verde (`#15803D`)

Come tipografia userò i font di sistema, con un carattere monospace per prezzi e specifiche tecniche. Le icone saranno limitate agli elementi essenziali e realizzate con simboli testuali o CSS.

Per i layout userò soluzioni diverse in base al contenuto:
- **Catalogo (`index.html`)**: CSS Grid responsive (3 colonne su desktop, 1 su mobile).
- **Dettaglio (`product.html`)**: immagine e informazioni affiancate su desktop, impilate su mobile.
- **Carrello (`cart.html`)**: tabella dei prodotti con quantità e subtotali, totale in evidenza; su mobile ogni riga diventa una scheda impilata.
- **Checkout (`private/checkout.html`)**: riepilogo e pulsante di conferma in una colonna centrata.
- **Account (`account.html`)**: form di login e registrazione affiancati su desktop e impilati su mobile; storico ordini come elenco strutturato.
- **Navigazione**: barra orizzontale su desktop, menu a comparsa tramite pulsante hamburger su schermi stretti.

### Layout della pagina Catalogo (`index.html`)

Gli schemi sono intenzionalmente sintetici per restare leggibili nel PDF. Desktop e mobile saranno affiancati nella pagina finale della proposta.

**Desktop**

```text
┌──────────────────────────────────────────────────────────┐
│ BitMarket          Catalogo     Carrello     Account     │
├──────────────────────────────────────────────────────────┤
│ Titolo e introduzione                                     │
│ [ Ricerca                       ] [Categoria] [Condizione]│
│ [Prodotto]          [Prodotto]          [Prodotto]        │
│ [Prodotto]          [Prodotto]          [Prodotto]        │
├──────────────────────────────────────────────────────────┤
│ Footer                                                   │
└──────────────────────────────────────────────────────────┘
```

**Mobile**

```text
┌────────────────────────┐
│ BitMarket   ☰   Carrello│
├────────────────────────┤
│ Titolo e introduzione   │
│ [ Ricerca            ] │
│ [Categoria]            │
│ [Condizione]           │
│ [Prodotto]             │
│ [Prodotto]             │
│ [Prodotto]             │
├────────────────────────┤
│ Footer                 │
└────────────────────────┘
```
