# Proposta di progetto: BitMarket — Compravendita di PC e componenti hardware

## Descrizione

Il progetto consiste nella realizzazione di una piattaforma web dedicata alla **compravendita di PC**, e **componenti hardware**. L'applicativo unisce un piccolo e-commerce (catalogo, scheda prodotto, carrello e checkout simulato) a un marketplace tra utenti.

Il progetto si concentra su un percorso principale: consultare il catalogo, aprire un prodotto, accedere e completare un acquisto simulato. Gli utenti autenticati possono inoltre pubblicare annunci.

Gli utenti possono interagire con la piattaforma in due modi:

- **Comprare**: sfogliare il catalogo degli articoli disponibili, cercarli e filtrarli, visualizzare il dettaglio con il **nome utente del venditore**, aggiungerli al carrello e completare un ordine tramite checkout.
- **Vendere**: gli utenti autenticati possono mettere in vendita i propri componenti o PC tramite form dedicato (impostando titolo, categoria, condizione, prezzo, quantità disponibile e descrizione).

Solo gli utenti standard pubblicano articoli in vendita. L'**amministratore** dispone di un'area riservata essenziale per moderare il catalogo e rimuovere annunci non idonei.

Non vengono gestiti pagamenti reali né spedizioni effettive: per confermare l'acquisto basta accedere e confermare il carrello. Il server registra l'ordine, aggiorna la disponibilità e mostra una conferma. Non vengono richiesti o memorizzati dati di spedizione. Nel database saranno preinseriti un account amministratore e alcuni account utente di prova con articoli già pubblicati.

## Pagine e contenuti

Il sito sarà composto da 5 pagine HTML, tutte collegate allo stesso foglio di stile e strutturate con i tag semantici `<header>` (logo e menu di navigazione responsive), `<main>` e `<footer>`. Le pagine e le API riservate sono protette lato server in base a login e ruolo; `account.html` resta accessibile senza login e mostra le funzioni disponibili in base allo stato dell'utente.

1. **Home e catalogo (`index.html`)**
   Contiene una breve introduzione al sito, la barra di ricerca testuale e i filtri per categoria hardware (*PC Desktop*, *Portatili*, ...) e condizione (*Nuovo*, *Ricondizionato*, *Usato*). I risultati sono mostrati in una griglia di schede con immagine, titolo, nome utente del venditore, categoria, condizione, prezzo, disponibilità e link al dettaglio (`product.html?id=...`). 

2. **Dettaglio prodotto (`product.html`)**
   Legge l'ID numerico dell'articolo dall'URL, carica i dati dal server e mostra immagine, descrizione, venditore, categoria, condizione, disponibilità e prezzo. Permette di aggiungere al carrello al massimo una unità dello stesso articolo; non consente l'acquisto al venditore stesso o di articoli esauriti. Se l'ID non è valido o l'articolo non esiste, mostra un messaggio chiaro.

3. **Carrello e checkout (`cart.html`)**
   Mostra gli articoli selezionati, il prezzo unitario e il totale. L'utente può rimuovere articoli; ogni riga corrisponde a una unità. Per confermare l'ordine deve autenticarsi e confermare il carrello. La pagina mostra l'esito dell'operazione.

4. **Area personale (`account.html`)**
   Se l'utente non è autenticato mostra i form di **Login** e **Registrazione** (la registrazione crea sempre account standard `utente`). Dopo l'accesso mostra il profilo essenziale, il pulsante di logout, lo **storico degli ordini**, i propri annunci attivi e il form per pubblicare un annuncio.

5. **Area riservata — Amministratore (`admin/index.html`)**
   Pagina accessibile esclusivamente agli utenti autenticati con ruolo `admin` (il link nel menu compare solo per questo ruolo e il server blocca ogni richiesta non autorizzata). Offre funzionalità aggiuntive rispetto all'area utente standard:
   - **Moderazione del catalogo**: elenco degli articoli con nome utente del venditore e pulsante per rimuovere un annuncio.

## Funzionalità e interazioni

- **Architettura semplice**: il frontend usa funzioni JavaScript semplici per manipolazione del DOM, gestione eventi e chiamate `fetch` (`async`/`await`) verso API REST JSON; il backend usa Express con route dirette e middleware standard.
- **Gestione degli ID**: ogni risorsa usa un ID intero auto-incrementale di MySQL (`INT AUTO_INCREMENT PRIMARY KEY`). Nel catalogo il link passa `?id=<numero>`, `product.html` lo legge con `URLSearchParams` e interroga `GET /api/products/:id`. Il server verifica che l'ID sia un intero positivo (altrimenti `400`) e che l'articolo esista (altrimenti `404`).
- **Carrello lato client**: aggiunta e rimozione aggiornano il DOM senza ricaricare la pagina. Il carrello, con una unità per prodotto, è salvato in `localStorage`. Al checkout il server ignora i prezzi inviati dal client e legge prezzi e disponibilità reali dal database.
- **Filtraggio con Web Worker**: ricerca, filtri e ordinamento del catalogo vengono elaborati da un **Web Worker** dedicato, che restituisce i risultati al main thread per l'aggiornamento della pagina.
- **Sicurezza secondo quanto visto a lezione**:
  - **Autenticazione con JWT e cookie `HttpOnly`**: le password sono memorizzate usando `scrypt` con salt, tramite il modulo nativo `crypto` di Node.js. Dopo il login il server firma un JWT (`HS256`, `expiresIn: "1h"`) con `id`, `nome_utente` e `ruolo`, salvandolo in un cookie `HttpOnly` letto con `cookie-parser`.
  - **Protezione delle pagine riservate**: `/admin/` e le API per pubblicare e moderare articoli sono protette da middleware di autenticazione e controllo del ruolo. La pagina account è pubblica; le sue funzioni personali richiedono autenticazione.
  - **Query parametrizzate e transazione SQL**: le query usano placeholder. Il checkout verifica disponibilità e venditore, aggiorna le scorte e salva ordine e righe in una transazione. Se un articolo è stato rimosso o esaurito, l'operazione viene annullata e l'utente riceve un messaggio.
  - **Controllo dei permessi e prevenzione XSS**: solo l'amministratore può rimuovere annunci dall'area admin. I testi inseriti dagli utenti sono aggiunti al DOM con `textContent`.
- **Middleware e gestione errori**: il server configura `express.static` per i file pubblici, `express.json()` per i body JSON, middleware di logging delle richieste e gestione delle rotte 404.

## Dati nel database

Il database MySQL userà `mysql2` con un pool di connessioni e sarà composto da quattro tabelle:

- **`utenti`**: `id` (`INT AUTO_INCREMENT PRIMARY KEY`), `nome_utente` (`UNIQUE`), `email` (`UNIQUE`), `password_hash`, `ruolo` (`'utente'` | `'admin'`), `data_registrazione`.
- **`prodotti`**: `id` (`INT AUTO_INCREMENT PRIMARY KEY`), `venditore_id` (FK -> `utenti.id`), `titolo`, `categoria`, `condizione` (`'Nuovo'` | `'Ricondizionato'` | `'Usato'`), `descrizione`, `prezzo`, `immagine`, `scorta`, `data_pubblicazione`.
- **`ordini`**: `id` (`INT AUTO_INCREMENT PRIMARY KEY`), `acquirente_id` (FK -> `utenti.id`), `data_ordine`, `totale`.
- **`righe_ordine`**: `id` (`INT AUTO_INCREMENT PRIMARY KEY`), `ordine_id` (FK -> `ordini.id`), `prodotto_id` (`INT NULL`, FK -> `prodotti.id` con `ON DELETE SET NULL`), `venditore_id` (`INT NULL`, FK -> `utenti.id` con `ON DELETE SET NULL`), `nome_venditore`, `titolo_prodotto`, `quantita`, `prezzo_unitario` (salvano i dati dell'articolo al momento dell'acquisto).

Il catalogo pubblico mostra gli articoli con `scorta > 0`. La rimozione di un annuncio da parte dell'amministratore elimina la riga da `prodotti`; grazie a `ON DELETE SET NULL` e ai dati salvati in `righe_ordine` (`titolo_prodotto`, `prezzo_unitario`, `nome_venditore`), lo storico degli ordini resta leggibile. Nelle query pubbliche non vengono mai esposte email o altri dati personali.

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
- **Carrello (`cart.html`)**: elenco prodotti e totale in una colonna.
- **Account (`account.html`) e area admin (`admin/index.html`)**: sezioni responsive con liste strutturate.
- **Navigazione**: barra orizzontale su desktop, menu a comparsa tramite pulsante hamburger su schermi stretti.

### Layout della pagina Catalogo (`index.html`)

Gli schemi sono intenzionalmente sintetici per restare leggibili nel PDF. Desktop e mobile saranno affiancati nella pagina finale della proposta.

**Desktop**

```text
┌──────────────────────────────────────────────────────────┐
│ BitMarket     Catalogo   Vendi   Carrello   Account      │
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
