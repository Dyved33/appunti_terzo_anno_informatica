# Proposta di progetto: BitMarket — Compravendita di PC e componenti hardware

## Descrizione

Il progetto consiste nella realizzazione di una piattaforma web dedicata alla **compravendita di PC completi** (desktop e portatili), **componenti hardware** e **periferiche**, nuovi, ricondizionati o usati. L'applicativo unisce un piccolo e-commerce (catalogo, scheda prodotto, carrello, checkout simulato e storico ordini) a un marketplace tra utenti.

Gli utenti possono interagire con la piattaforma in due modi:

- **Comprare**: sfogliare il catalogo degli articoli disponibili, cercarli e filtrarli, visualizzare il dettaglio con il **nome utente del venditore**, aggiungerli al carrello e completare un ordine tramite checkout.
- **Vendere**: gli utenti autenticati possono mettere in vendita i propri componenti o PC tramite form dedicato (impostando titolo, categoria, condizione, prezzo, quantità disponibile e descrizione).

Solo gli utenti standard pubblicano articoli in vendita; l'**amministratore** dispone invece di un'area riservata separata per moderare il catalogo (rimuovere eventuali annunci non idonei), consultare gli ordini effettuati sulla piattaforma e visualizzare le statistiche tramite grafici.

Non vengono gestiti pagamenti reali né spedizioni effettive: il checkout si limita a registrare l'ordine nel database, scalare la disponibilità degli articoli acquistati e mostrare una conferma all'utente. Nel database saranno preinseriti un account amministratore e alcuni account utente di prova con articoli già pubblicati per testare subito tutte le funzionalità.

## Pagine e contenuti

Il sito sarà composto da 7 pagine HTML, tutte collegate allo stesso foglio di stile (`/style.css`, usato con percorso assoluto dalla root così da funzionare anche nelle sottocartelle riservate) e strutturate con i tag semantici `<header>` (logo e menu di navigazione responsive), `<main>` e `<footer>`. Le pagine riservate sono separate da quelle pubbliche e protette lato server in base a login e ruolo.

1. **Home e catalogo (`index.html`)**
   Contiene una breve introduzione al sito, la barra di ricerca testuale e i filtri per categoria hardware (*PC Desktop*, *Portatili*, *CPU*, *GPU*, *RAM & Storage*, *Periferiche*), condizione (*Nuovo*, *Ricondizionato*, *Usato*), fascia di prezzo e ordinamento. I risultati sono mostrati in una griglia di schede con immagine, titolo, nome utente del venditore, categoria, condizione, prezzo, disponibilità e link al dettaglio (`prodotto.html?id=...`). Nella parte inferiore è presente un grafico realizzato con **Google Charts** che mostra la distribuzione degli articoli o i prezzi medi per categoria, con listener su `resize` per adattarsi allo schermo.

2. **Dettaglio prodotto (`prodotto.html`)**
   Legge l'ID numerico dell'articolo dall'URL (`?id=...` tramite `URLSearchParams`), carica i dati dal server e mostra immagine, descrizione completa, nome utente del venditore e una tabella HTML5 con le caratteristiche principali (categoria, condizione, disponibilità, prezzo). Include il selettore quantità e il pulsante per aggiungere l'articolo al carrello (nascosto o disabilitato se la scorta è esaurita o se l'utente loggato è il venditore stesso). Se l'ID non è valido o l'articolo non esiste, mostra un messaggio di errore chiaro.

3. **Carrello (`carrello.html`)**
   Mostra gli articoli selezionati dall'utente con immagine, nome utente del venditore, prezzo unitario, controlli per incrementare, decrementare o rimuovere le singole righe, subtotale per riga e totale complessivo aggiornato in tempo reale. Include il pulsante per passare al checkout.

4. **Vendi un articolo (`private/pubblica.html`)**
   Pagina protetta da autenticazione (accessibile agli utenti loggati) dedicata all'inserimento di un nuovo articolo in vendita. Il form usa i controlli e la validazione HTML5 (`required`, `min`, `maxlength`) per raccogliere titolo, categoria, condizione, prezzo, quantità disponibile, descrizione e immagine (selezionabile da preset per categoria o URL con immagine locale di fallback).

5. **Checkout (`private/checkout.html`)**
   Pagina protetta da autenticazione con il riepilogo degli articoli nel carrello affiancato al form di spedizione (nome e cognome, indirizzo, città, CAP con validazione tramite `pattern`, eventuali note). L'invio registra l'ordine su MySQL e svuota il carrello.

6. **Area personale — Utente standard (`account.html`)**
   Se l'utente non è autenticato mostra i form di **Login** e **Registrazione** (la registrazione crea sempre account con ruolo standard `utente`). Dopo l'accesso mostra il profilo essenziale, il pulsante di logout, lo **storico degli ordini effettuati** (data, totale e dettaglio articoli), l'elenco dei **propri articoli in vendita** (con possibilità di rimuoverli) e il riepilogo degli **articoli venduti** ad altri utenti.

7. **Area riservata — Amministratore (`admin/admin.html`)**
   Pagina accessibile esclusivamente agli utenti autenticati con ruolo `admin` (il link nel menu compare solo per questo ruolo e il server blocca ogni richiesta non autorizzata). Offre funzionalità aggiuntive rispetto all'area utente standard:
   - **Moderazione del catalogo**: elenco completo di tutti gli articoli presenti nel catalogo con relativo nome utente del venditore e pulsante per **rimuovere qualsiasi articolo**.
   - **Elenco ordini**: riepilogo di tutti gli ordini registrati sulla piattaforma (acquirente, data, totale e articoli).
   - **Statistiche con Google Charts**: grafici sull'andamento di ordini, ricavi e articoli per categoria, ridisegnati su evento `resize`.

## Funzionalità e interazioni

- **Architettura semplice senza classi o framework**: il frontend usa funzioni JavaScript semplici per manipolazione del DOM, gestione eventi e chiamate `fetch` (`async`/`await`) verso API REST JSON; il backend usa Express con route dirette e middleware standard.
- **Gestione degli ID**: ogni risorsa usa un ID intero auto-incrementale di MySQL (`INT AUTO_INCREMENT PRIMARY KEY`). Nel catalogo il link passa `?id=<numero>`, `prodotto.html` lo legge con `URLSearchParams` e interroga `GET /api/prodotti/:id`. Il server verifica che l'ID sia un intero positivo (altrimenti `400`) e che l'articolo esista (altrimenti `404`).
- **Carrello lato client**: aggiunta, modifica quantità e rimozione aggiornano il DOM senza ricaricare la pagina; il carrello è salvato in `localStorage` come array di oggetti `{ id, titolo, prezzo, immagine, venditore, quantita }`. Al checkout il server ignora i prezzi inviati dal client e legge prezzi e scorte reali dal database.
- **Filtraggio con Web Worker**: per mantenere fluida l'interfaccia durante ricerche e ordinamenti, i prodotti scaricati vengono filtrati e ordinati in background da un **Web Worker** dedicato (`worker.js`), che restituisce al main thread la lista già elaborata.
- **Google Charts**: grafici integrati nella home (distribuzione per categoria) e nell'area admin (andamento vendite), con listener su `window.resize` per ridisegnare il grafico al cambio di dimensione della finestra.
- **Sicurezza secondo quanto visto a lezione**:
  - **Autenticazione con JWT e cookie `HttpOnly`**: login e registrazione gestiscono la password come hash (modulo nativo `crypto` di Node.js); a login riuscito il server firma un JWT (`HS256`, `expiresIn: "1h"`) con `id`, `nome_utente` e `ruolo`, salvandolo in un cookie `HttpOnly` (`SameSite=Strict`) letto con `cookie-parser` (in locale su HTTP puro non viene impostato `secure: true`).
  - **Protezione delle cartelle riservate**: le pagine riservate sono separate in `/private` e `/admin` e protette prima di `express.static` tramite middleware `authenticateToken` (redirect se token assente o non valido) e `requireAdmin` (`req.user.ruolo === 'admin'`).
  - **Query parametrizzate e transazioni SQL**: tutte le query usano `pool.promise().execute(..., [...])` con placeholder `?` per prevenire SQL injection. Il checkout usa una transazione (`beginTransaction`, `commit`, `rollback`) per verificare che gli articoli esistano ancora e abbiano scorta sufficiente, impedire l'acquisto di articoli propri (`venditore_id !== req.user.id`), scalare la disponibilità e salvare ordine e righe d'ordine. Se un articolo nel carrello è stato eliminato o esaurito prima dell'invio, la transazione fa `rollback` e segnala all'utente di aggiornare il carrello.
  - **Controllo dei permessi e prevenzione XSS**: nelle API un utente può rimuovere solo i propri articoli (`WHERE id = ? AND venditore_id = ?`), mentre l'admin può rimuovere qualunque articolo. Nel frontend i testi inseriti dagli utenti (titolo, descrizione, nome utente del venditore) sono inseriti nel DOM con `textContent` per evitare XSS.
- **Middleware e gestione errori**: il server configura `express.static` per i file pubblici, `express.json()` per i body JSON, middleware di logging delle richieste e gestione delle rotte 404.

## Dati nel database

Il database MySQL userà `mysql2` con un pool di connessioni e sarà composto da quattro tabelle:

- **`utenti`**: `id` (`INT AUTO_INCREMENT PRIMARY KEY`), `nome_utente` (`UNIQUE`), `email` (`UNIQUE`), `password_hash`, `ruolo` (`'utente'` | `'admin'`), `data_registrazione`.
- **`prodotti`**: `id` (`INT AUTO_INCREMENT PRIMARY KEY`), `venditore_id` (FK -> `utenti.id`), `titolo`, `categoria`, `condizione` (`'Nuovo'` | `'Ricondizionato'` | `'Usato'`), `descrizione`, `prezzo`, `immagine`, `scorta`, `data_pubblicazione`.
- **`ordini`**: `id` (`INT AUTO_INCREMENT PRIMARY KEY`), `acquirente_id` (FK -> `utenti.id`), `data_ordine`, `totale`, `indirizzo`, `citta`, `cap`.
- **`righe_ordine`**: `id` (`INT AUTO_INCREMENT PRIMARY KEY`), `ordine_id` (FK -> `ordini.id`), `prodotto_id` (`INT NULL`, FK -> `prodotti.id` con `ON DELETE SET NULL`), `venditore_id` (`INT NULL`, FK -> `utenti.id` con `ON DELETE SET NULL`), `titolo_prodotto`, `quantita`, `prezzo_unitario` (salvano i dati dell'articolo al momento dell'acquisto).

Il catalogo pubblico mostra gli articoli con `scorta > 0`. La cancellazione da parte del venditore o dell'admin esegue un `DELETE FROM prodotti WHERE id = ?` reale, eliminando la riga dal database: grazie a `ON DELETE SET NULL` e ai dati salvati in `righe_ordine` (`titolo_prodotto`, `prezzo_unitario`, `venditore_id`), MySQL imposta automaticamente `prodotto_id = NULL` senza errori di chiave esterna e lo storico di ordini e vendite resta intatto. Nelle query pubbliche viene sempre selezionato solo `utenti.nome_utente` come venditore, senza esporre email o altri dati personali.

## Stile e layout

Per dare al sito un aspetto ordinato e adatto a un negozio di informatica userò una palette chiara ad alto contrasto:

- **Sfondo pagina**: grigio ghiaccio (`#F4F6F9`)
- **Card, form e superfici**: bianco (`#FFFFFF`) con bordi sottili (`#CBD5E1`)
- **Testo principale**: ardesia scuro (`#1E293B`) e testo secondario (`#475569`)
- **Colore primario** (header, link attivi, pulsanti principali): blu tech (`#1D4ED8`)
- **Colore d'accento** (badge disponibilità, avvisi, conferme): ambra (`#D97706`) e verde (`#15803D`)

Come tipografia userò il font **Inter** per titoli e testi e un font monospace (`JetBrains Mono, monospace`) per prezzi, codici ordine e specifiche tecniche. Le icone di navigazione e interfaccia (carrello, ricerca, utente, menu mobile) useranno Material Icons o Font Awesome.

Per i layout userò soluzioni diverse in base al contenuto:
- **Catalogo (`index.html`)**: CSS Grid responsive (3 colonne su desktop, 2 su tablet, 1 su mobile).
- **Dettaglio (`prodotto.html`) e Checkout (`private/checkout.html`)**: Flexbox a due colonne su desktop (immagine/tabella o riepilogo affiancati ad azioni/form), impilate su mobile.
- **Carrello (`carrello.html`) e Aree riservate (`account.html`, `admin/admin.html`)**: tabelle responsive e liste strutturate.
- **Navigazione**: barra orizzontale su desktop, menu a comparsa tramite pulsante hamburger su schermi stretti.

### Layout della pagina Catalogo (`index.html`)

```text
DESKTOP (1200px+)
+---------------------------------------------------------------------------------+
| [BitMarket]     Catalogo | Vendi | Carrello (2) | Area Utente | Admin*          |
+---------------------------------------------------------------------------------+
| Compra e vendi PC desktop, portatili e componenti hardware tra utenti           |
|                                                                                 |
| [ Cerca CPU, GPU, notebook...                   ] [ Cerca ]                     |
| [ Categoria: Tutte v ] [ Condizione: Tutte v ] [ Prezzo max: --- ] [ Ordina v ] |
+---------------------------------------------------------------------------------+
| +-----------------------+  +-----------------------+  +-----------------------+ |
| | [IMG]                 |  | [IMG]                 |  | [IMG]                 | |
| | ThinkPad T14 Gen 2    |  | RTX 3060 12GB         |  | Ryzen 5 5600X         | |
| | Venditore: Marco R.   |  | Venditore: Giulia B.  |  | Venditore: Luca V.    | |
| | Portatili - Ricondiz. |  | GPU - Usato           |  | CPU - Nuovo           | |
| | 430,00 EUR | Disp: 2  |  | 210,00 EUR | Disp: 1  |  | 125,00 EUR | Disp: 3  | |
| | [ Vedi dettaglio ]    |  | [ Vedi dettaglio ]    |  | [ Vedi dettaglio ]    | |
| +-----------------------+  +-----------------------+  +-----------------------+ |
|                                                                                 |
| +-----------------------+  +-----------------------+  +-----------------------+ |
| | [IMG]                 |  | [IMG]                 |  | [IMG]                 | |
| | Kit RAM 32GB DDR4     |  | SSD NVMe 1TB          |  | Monitor IPS 27" QHD   | |
| | Venditore: Sara M.    |  | Venditore: Marco R.   |  | Venditore: Paolo T.   | |
| | RAM - Nuovo           |  | Storage - Nuovo       |  | Periferiche - Ricond. | |
| | 68,00 EUR | Disp: 5   |  | 75,00 EUR | Disp: 4   |  | 160,00 EUR | Disp: 1  | |
| | [ Vedi dettaglio ]    |  | [ Vedi dettaglio ]    |  | [ Vedi dettaglio ]    | |
| +-----------------------+  +-----------------------+  +-----------------------+ |
+---------------------------------------------------------------------------------+
| Panoramica articoli per categoria (Google Charts)                               |
| +-----------------------------------------------------------------------------+ |
| |  [ Grafico a colonne con numero di articoli e prezzi medi per categoria ]   | |
| +-----------------------------------------------------------------------------+ |
+---------------------------------------------------------------------------------+
| BitMarket - Progetto Programmazione Web e Mobile    |   Contatti e Note legali  |
+---------------------------------------------------------------------------------+
* Il link "Admin" nel menu e visibile solo agli utenti autenticati con ruolo admin.

MOBILE (< 768px)
+-----------------------------------+
| [BitMarket]           (2)   [===] |
+-----------------------------------+
| Compra e vendi PC e componenti    |
| [ Cerca componente...     ] [Vai] |
| [ Categoria v ]  [ Condizione v ] |
| [ Prezzo max  ]  [ Ordina v     ] |
+-----------------------------------+
| +-------------------------------+ |
| | [IMG]                         | |
| | ThinkPad T14 Gen 2            | |
| | Venditore: Marco R.           | |
| | Portatili - Ricondizionato    | |
| | 430,00 EUR  |  Disp: 2        | |
| | [ Vedi dettaglio ]            | |
| +-------------------------------+ |
| +-------------------------------+ |
| | [IMG]                         | |
| | RTX 3060 12GB                 | |
| | Venditore: Giulia B.          | |
| | GPU - Usato                   | |
| | 210,00 EUR  |  Disp: 1        | |
| | [ Vedi dettaglio ]            | |
| +-------------------------------+ |
+-----------------------------------+
| Panoramica categorie (Chart)      |
| +-------------------------------+ |
| | [ Grafico adattato al 100% ]  | |
| +-------------------------------+ |
+-----------------------------------+
| BitMarket - Progetto PWM          |
| Contatti e Note legali            |
+-----------------------------------+
```
