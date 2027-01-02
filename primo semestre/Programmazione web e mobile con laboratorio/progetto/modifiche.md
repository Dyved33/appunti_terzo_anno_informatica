## 1. Sicurezza password (`server.js`)

Corregge un potenziale crash durante la verifica delle password hashate nel database.

- **Dove:** `server.js` → `verificaPassword`
- **Cosa:** aggiunto `return false;` dentro `if (calcolato.length !== atteso.length)`.
- **Perché:** `crypto.timingSafeEqual` esegue un confronto a **tempo costante** (impiega sempre lo stesso tempo, così un attaccante non può ricavare quanti byte coincidono misurando il tempo di risposta), ma richiede due buffer della **stessa lunghezza**. Se nel DB ci fosse un hash corrotto o malformato, senza il `return false;` Node lancerebbe un `RangeError` mandando in errore la richiesta.

---

## 2. Punto 2 — `localStorage` e carrello

Fa sopravvivere il carrello passando da una pagina all'altra senza salvarlo sul server finché l'ordine non è confermato, riservando l'accesso agli utenti autenticati.

- **Dove:** `public/script/localStorage.js` 
- **Cosa:** definisce 5 funzioni usate da più pagine:
  - `leggiCarrello()`: legge la chiave `"carrello"` da `localStorage` e la riconverte in array con `JSON.parse`. È protetta da `try/catch` e controlla `Array.isArray`: se qualcuno ha scritto un valore non valido dalla console del browser, riparte da `[]` invece di bloccare la pagina.
  - `salvaCarrello(carrello)`: converte l'array in stringa con `JSON.stringify` (perché `localStorage` memorizza solo stringhe).
  - `svuotaCarrello()`: rimuove la chiave `"carrello"`.
  - `aggiungiAlCarrello(id, quantita)`: se il prodotto esiste già nel carrello somma la quantità, altrimenti aggiunge `{ id, quantita }`.
  - `rimuoviDalCarrello(id)`: crea un nuovo array escludendo l'articolo con quell'`id` tramite `filter`.
- **Perché:** in `localStorage` si salvano **solo `{ id, quantita }`** perché l'utente può modificarlo liberamente dalla console: prezzi, titoli e scorte si chiedono sempre al server. Il token JWT invece **non** va in `localStorage`, perché qualsiasi script iniettato (XSS) potrebbe leggerlo: resta nel cookie `HttpOnly`.

- **Dove:** `public/script/product.js` → listener `click` su `#aggiungi` e funzione `mostraInvitoAccesso`
- **Cosa:** prima di aggiungere chiama `GET /api/userinfo` (`credentials: "include"`); se non autenticato crea con `createElement`/`textContent` il messaggio *"Accedi per aggiungere al carrello."* con link ad `account.html`. Quando aggiunge passa `prodotto.id`.
- **Perché:** il cookie JWT è `HttpOnly`, quindi JavaScript non può sapere da solo se l'utente è loggato: deve chiederlo al server. Si usa `createElement` (e non `innerHTML`) per evitare XSS. Si passa `prodotto.id` (numero intero dal JSON del server) invece di `params.get("id")` (stringa), perché `/api/checkout` accetta solo interi.

- **Dove:** `private/script/cart.js` → `window.onload`, `aggiungiRiga` e `mostraCarrelloVuoto`
- **Cosa:** legge il carrello e per ogni articolo interroga `GET /api/products/:id` (con ciclo `for` + `await` per mantenere l'ordine). Se il prodotto non esiste più (`400`/`404`) lo toglie anche da `localStorage` avvisando l'utente. Il pulsante "Rimuovi" elimina sia la riga `<tr>` sia la voce in `localStorage`. Se non ci sono righe, `mostraCarrelloVuoto()` mostra un messaggio e nasconde tabella, totale e pulsante checkout con la classe `nascosto`.
- **Perché:** mostra sempre titoli, prezzi e scorte aggiornati dal DB ed evita che articoli eliminati ricompaiano ricaricando la pagina.

- **Dove:** `private/script/checkout.js` → `mostraRiepilogo` e listener `click` su `#confermaBtn`
- **Cosa:** popola `#riepilogo` e il totale dal carrello salvato; se il carrello è vuoto nasconde `#confermaBtn`; dopo `data.success` della `POST /api/checkout` chiama `svuotaCarrello()`.
- **Perché:** il totale mostrato qui è solo un'**anteprima** (il server ricalcola il totale vero dal DB dentro la transazione SQL). Svuotare solo dopo `data.success` evita di perdere il carrello se l'ordine fallisce.

- **Dove:** `public/script/account.js` → listener `click` su `#logoutButton`
- **Cosa:** chiama `svuotaCarrello()` quando `POST /api/logout` va a buon fine.
- **Perché:** `localStorage` è legato al browser, non all'utente: senza svuotarlo, il carrello resterebbe all'utente successivo che accede dallo stesso browser.

- **Dove:** `private/cart.html`, `private/checkout.html`, `public/product.html`, `public/account.html`, `public/index.html`, `public/404.html`
- **Cosa:**
  - incluso `localStorage.js` **prima** dello script specifico in `private/cart.html`, `private/checkout.html`, `public/product.html` e `public/account.html`;
  - aggiornati tutti i link "Carrello" a `/private/cart.html` (così la pagina è protetta dal middleware `authenticateToken`);
  - in `private/cart.html` usati percorsi assoluti (`/style/style.css`, `/script/localStorage.js`, `/index.html`, `/account.html`);
  - in `private/cart.html` aggiunti gli id `#messaggio`, `#riga-totale` e `#vai-checkout`.
- **Perché:** le funzioni condivise devono essere definite prima che lo script di pagina le chiami; nelle pagine dentro `/private/` i percorsi relativi punterebbero a `/private/style/...` (inesistente); gli id servono a `mostraCarrelloVuoto()` per mostrare/nascondere gli elementi.

---

## 3. Punto 3 — Quantità all'acquisto

Permette all'utente di scegliere la quantità sulla pagina prodotto e modificarla nel carrello rispettando la scorta. È un controllo di comodità lato client: il controllo definitivo contro manomissioni resta sul server in `/api/checkout`.

- **Dove:** `public/product.html` → `<div id="acquisto">`
- **Cosa:** raggruppa `<label for="quantita">Quantità:</label>`, `<input type="number" id="quantita" min="1" value="1">` e il pulsante `#aggiungi`; aggiornato il commento su `localStorage.js`.
- **Perché:** l'attributo `for` collega etichetta e campo (accessibilità e validazione W3C), e il `<div>` permette di nascondere in un colpo solo tutti e tre i controlli quando il prodotto è esaurito.

- **Dove:** `public/script/product.js` → `window.onload` e listener `click` su `#aggiungi`
- **Cosa:** se `prodotto.scorta > 0` imposta `inputQuantita.max = prodotto.scorta`, altrimenti nasconde `#acquisto`. Al click valida con `Number.isInteger(quantita) && quantita >= 1` e verifica che `giaNelCarrello + quantita <= prodotto.scorta` (mostrando *"Ne puoi aggiungere al massimo N."* o che il massimo è già nel carrello).
- **Perché:** `Number.isInteger` blocca stringhe vuote, decimali e numeri negativi; sommare la quantità già nel carrello impedisce di superare la scorta cliccando più volte "Aggiungi".

- **Dove:** `public/script/localStorage.js` e `private/cart.html`
- **Cosa:** aggiunta `aggiornaQuantitaCarrello(id, nuovaQuantita)` (e aggiornato il commento in `private/cart.html`).
- **Perché:** centralizza in un solo punto l'aggiornamento della quantità in `localStorage` senza duplicare la logica di lettura/scrittura.

- **Dove:** `private/script/cart.js` → `window.onload` e cella 3 di `aggiungiRiga`
- **Cosa:** al caricamento, se la scorta nel DB è scesa sotto la quantità salvata (ma è `> 0`), riduce automaticamente la quantità in `localStorage` e avvisa l'utente. Nella cella 3 crea `<input type="number" min="1" max="scorta">` con listener `change` che riporta eventuali valori fuori range tra `1` e `scorta`, aggiorna subtotale, totale e `localStorage`. Se `scorta <= 0` mostra `"Esaurito"`.
- **Perché:** tiene il carrello sincronizzato con la disponibilità reale; evitare `<input min="1" max="0">` previene un elemento HTML non valido quando un prodotto si esaurisce dopo essere stato aggiunto.

---

## 4. Punto 4 — Web Worker

Sposta filtraggio/ordinamento del catalogo e calcolo del totale del carrello in un thread separato (lezione 17), evitando di bloccare il main thread dell'interfaccia su cataloghi molto grandi.

- **Dove:** `public/script/worker.js` → `onmessage`
- **Cosa:** un unico Worker condiviso che distingue il compito tramite `e.data.azione`:
  - `"filtraCatalogo"` (predefinita): filtra per testo (`trim().toLowerCase()`), categoria, condizione e prezzo massimo; ordina per `prezzo-crescente`, `prezzo-decrescente` (usando `parseFloat`, perché `mysql2` restituisce i `DECIMAL` come stringhe) o `titolo-az` (usando `localeCompare(..., "it")`).
  - `"calcolaTotale"`: somma i valori numerici validi dell'array `subtotali` e restituisce `totale.toFixed(2)`.
- **Perché:** il Web Worker non può accedere al DOM (`document`/`window`), quindi comunica solo tramite messaggi (`postMessage`/`onmessage`). Riutilizzare un solo file con `azione` mantiene il progetto semplice e pulito.

- **Dove:** `public/script/catalogue.js` → `window.onload` e `applicaFiltri`
- **Cosa:** carica `/api/products` una sola volta all'avvio salvandolo in `prodottiCatalogo`, crea `new Worker("script/worker.js")`, invia `{ azione: "filtraCatalogo", prodotti, filtri }` sugli eventi live (`input` su ricerca/prezzo massimo, `change` su categoria/condizione/ordine) e intercetta `submit` con `event.preventDefault()`.
- **Perché:** evita una richiesta HTTP al server a ogni lettera digitata; `preventDefault()` impedisce che premere Invio nel form ricarichi la pagina.

- **Dove:** `private/script/cart.js` → `window.onload` e `aggiornaTotale`
- **Cosa:** crea `new Worker("/script/worker.js")`; `aggiornaTotale()` legge i valori delle celle `.subtotale` dal DOM e li invia con `{ azione: "calcolaTotale", subtotali }`. Quando il Worker risponde, `worker.onmessage` aggiorna `#totale`.
- **Perché:** il percorso deve essere **assoluto** (`/script/worker.js`) perché la pagina sta in `/private/` (altrimenti cercherebbe in `/private/script/worker.js`). I numeri si estraggono nel main thread perché il Worker non vede il DOM.

- **Dove:** `public/index.html` → `#filtri`
- **Cosa:** rimosso il commento `DA FARE` su `#ricerca`, aggiunto `<select id="ordine">` (`Predefinito`, `Prezzo: crescente`, `Prezzo: decrescente`, `Titolo: A-Z`) e tolto il pulsante submit "Filtra".
- **Perché:** con i filtri in tempo reale il pulsante "Filtra" non serve più, mentre il menu a tendina abilita l'ordinamento richiesto dal Worker.

- **Dove:** `server.js` → commento sopra `GET /api/products`
- **Cosa:** documenta che i filtri query lato server (`categoria`, `condizione`, `maxPrezzo`) restano nel codice anche se la home filtra nel Worker.
- **Perché:** mostrano comunque l'uso corretto delle query SQL parametrizzate con `?` contro la SQL injection.

---

## 5. Punto 5 — Immagini dei prodotti

Uniforma la resa grafica delle immagini nel catalogo e nella scheda prodotto, prevenendo layout rotti o icone mancanti.

- **Dove:** `public/style/style.css` → `.scheda img` e `.dettaglio img`
- **Cosa:** impostati `aspect-ratio: 4 / 3` e `object-fit: contain`.
- **Perché:** `aspect-ratio: 4 / 3` mantiene tutte le schede della griglia alla stessa altezza; `object-fit: contain` ridimensiona la foto dentro il riquadro senza tagliare parti del prodotto.

- **Dove:** `public/script/catalogue.js` (`creaScheda`) e `public/script/product.js`
- **Cosa:** aggiunto handler `onerror` che sostituisce `src` con `/images/placeholder.png` e azzera `onerror = null`.
- **Perché:** se un file immagine manca o è corrotto appare l'immagine di riserva; azzerare `onerror` impedisce un ciclo infinito di richieste nel caso mancasse anche `placeholder.png`.

- **Dove:** `public/product.html` → `<img id="immagine">`
- **Cosa:** `src` iniziale impostato a `/images/placeholder.png` invece di `""`.
- **Perché:** un attributo `src=""` vuoto è segnalato come errore dal validatore W3C e può causare un flash di immagine rotta prima che risponda la `fetch` del prodotto.

---

## 6. Punto 6 — Ruoli, pagina utente e area admin

Introduce la distinzione tra utenti normali e amministratori verificata lato server, separa il login dalla pagina di profilo personale e fornisce l'area di gestione prodotti/ordini.

- **Dove:** `database/bitmarket.sql` → `CREATE TABLE utenti`, `CREATE TABLE ordini` e `INSERT INTO utenti`
- **Cosa:**
  - `utenti`: aggiunta colonna `ruolo ENUM('utente', 'admin') NOT NULL DEFAULT 'utente'` e utente admin demo (`admin@bitmarket.it` / `admin123`, password salvata come `salt:hash` con `scrypt`).
  - `ordini`: aggiunta colonna `stato ENUM('In lavorazione', 'Spedito', 'Consegnato') NOT NULL DEFAULT 'In lavorazione'`.
- **Perché:** il `DEFAULT 'utente'` garantisce che chi si registra normalmente non possa mai diventare admin; gli `ENUM` limitano i valori ammessi direttamente a livello di database.

- **Dove:** `server.js` → middleware e route autenticazione/profilo
- **Cosa:**
  - `richiediAdmin` (API: risponde `403 Forbidden` JSON) e `richiediAdminPagina` (pagine: redirect a `/index.html`), più `app.use("/admin", authenticateToken, richiediAdminPagina, express.static(__dirname + "/admin"))`.
  - `POST /api/login`: legge anche `ruolo` dal DB e lo inserisce nel payload JWT.
  - `GET /api/userinfo`: restituisce `{ success, nome, ruolo }`.
  - `GET /api/profilo` *(nuova, `authenticateApi`)*: query con `LEFT JOIN ordini` e `COALESCE(SUM(o.totale), 0)`.
  - `GET /api/orders` *(aggiornata, `authenticateApi`)*: singola query con `JOIN` tra `ordini`, `righe_ordine` e `prodotti`, restituisce `righe`.
- **Perché:**
  - `401` (da `authenticateApi`) significa *non autenticato*; `403` (da `richiediAdmin`) significa *autenticato ma senza permessi*. Vanno messi **in quest'ordine** perché `richiediAdmin` legge `req.user` impostato dal middleware precedente.
  - Il payload JWT è leggibile ma **firmato** con `JWT_SECRET`: se l'utente modifica il proprio ruolo nel token, la firma non è più valida.
  - `LEFT JOIN` + `COALESCE` evita che un utente con 0 ordini sparisca dal risultato o riceva `NULL` al posto di `0`. `GET /api/profilo` espone l'email solo filtrando per `req.user.userId` (privacy).
  - La `JOIN` unica in `GET /api/orders` evita di lanciare una query SQL separata per ogni ordine.

- **Dove:** `server.js` → sezione `Admin` (tutte protette da `authenticateApi, richiediAdmin`)
- **Cosa:**
  - `GET /api/admin/products`: elenco completo, inclusi prodotti con `scorta = 0` (che il catalogo pubblico nasconde).
  - `PUT /api/admin/products/:id`: valida `id`, `prezzo >= 0` e `scorta` intera `>= 0`, poi aggiorna con `UPDATE`.
  - `POST /api/admin/products`: valida lunghezze, numeri, `condizione` nella whitelist dell'`ENUM` e percorso `immagine` (niente `..`; aggiunge `/images/` se manca), poi inserisce con `INSERT`.
  - `GET /api/admin/orders`: tutti gli ordini con `nome_utente` via `JOIN` con `utenti`.
  - `PUT /api/admin/orders/:id`: controlla che `stato` sia nella whitelist `["In lavorazione", "Spedito", "Consegnato"]`, poi aggiorna con `UPDATE`.
- **Perché:** i controlli HTML (`min`, `max`, `<select>`) si aggirano facilmente con `curl`, quindi validazione e whitelist vanno sempre fatte sul server. Per le immagini non si usa `multer` (non visto a lezione): basta indicare il file già presente in `public/images/`.

- **Dove:** `public/account.html` e `public/script/account.js`
- **Cosa:** in `#sezione-profilo` aggiunti i link "Il mio profilo" (`/private/profile.html`) e `#link-admin` (`/admin/admin.html`, inizialmente nascosto); rimossa la sezione `#lista-ordini` e `caricaOrdini()`. In `mostraProfilo(nome, ruolo)` il link admin viene mostrato solo se `ruolo === "admin"`.
- **Perché:** evita di duplicare lo storico ordini in due pagine. Nascondere il link admin lato client è solo pulizia di interfaccia: la vera sicurezza la garantiscono i middleware del server.

- **Dove:** `private/profile.html` e `private/script/profile.js` *(nuovi)*
- **Cosa:** pagina protetta in `/private/` con risorse assolute, dati riepilogativi (`data_registrazione` formattata con `toLocaleDateString("it-IT")`), grafici e storico ordini con dettaglio articoli. In `caricaOrdini()` le righe piatte della `JOIN` vengono raggruppate per `ordine_id` usando sia un array `ordini[]` sia un oggetto mappa `perId{}`.
- **Perché:** se si usasse solo un oggetto con chiavi numeriche e `Object.values()`, JavaScript riordinerebbe automaticamente gli ID in ordine crescente, perdendo il `DESC` restituito da MySQL (gli ordini più recenti finirebbero in fondo).

- **Dove:** `admin/admin.html` e `admin/script/admin.js` *(nuovi)*
- **Cosa:** area separata in `/admin/` (distinta da `/private/`, aperta a tutti gli utenti loggati) con form `#form-prodotto` (`POST`), tabella `#tab-prodotti` con modifica prezzo/scorta (`PUT` + aggiornamento grafici) e tabella `#tab-ordini` con `<select>` per cambiare stato (`PUT` su evento `change`).
- **Perché:** separa chiaramente le funzioni riservate agli amministratori dalle pagine personali di ogni utente.

- **Dove:** `public/style/style.css`
- **Cosa:** aggiunte classi `.azioni-account`, `.riquadro`, `.grafici-griglia` (2 colonne, 1 su mobile `<= 768px`), `.grafico` (`min-height: 300px`), `.ordine` e stile uniforme per `select` e `textarea` dentro `.form-account`.
- **Perché:** mantiene lo stile coerente con la palette del sito e assicura che profilo, area admin e grafici restino leggibili anche su schermi stretti.

---

## 7. Punto 7 — Google Charts (lezione 11)

Visualizza statistiche utente e amministratore seguendo lo schema della lezione 11: `loader.js` → `google.charts.load` → `setOnLoadCallback` → `DataTable` → `chart.draw`.

- **Dove:** `server.js` → sezione `Statistiche`
- **Cosa:**
  - `GET /api/stats/utente` (`authenticateApi`): query `GROUP BY` per `perCategoria` (`SUM(r.quantita * r.prezzo_unitario)`) e `perMese` (`DATE_FORMAT(data_ordine, '%Y-%m')`) filtrate su `req.user.userId`.
  - `GET /api/stats/admin` (`authenticateApi, richiediAdmin`): query per `scorte` (tutti i prodotti) e `venditePerCategoria` (tutti gli ordini, senza filtro utente).
- **Perché:** restituire due dataset in una sola risposta API riduce le chiamate HTTP necessarie per caricare ciascuna pagina.

- **Dove:** `private/profile.html` e `admin/admin.html`
- **Cosa:** incluso `<script src="https://www.gstatic.com/charts/loader.js"></script>` prima degli script di pagina.
- **Perché:** `google.charts` deve essere disponibile quando parte `window.onload` negli script della pagina.

- **Dove:** `private/script/profile.js` → `caricaStatistiche` / `ridisegnaGrafici`
- **Cosa:** `PieChart` ("Spesa per categoria") e `ColumnChart` ("Spesa per mese") con colori della palette BitMarket, conversione valori con `parseFloat`, messaggio `"Nessun ordine ancora presente."` se l'array è vuoto e ridisegno su `window.addEventListener("resize", ridisegnaGrafici)`.
- **Perché:** `mysql2` restituisce `SUM` e `DECIMAL` come stringhe, mentre `DataTable.addColumn("number", ...)` richiede numeri veri. Salvare i dati in `statsSalvate` permette di ridimensionare i grafici al cambio finestra senza rifare la `fetch` al server.

- **Dove:** `admin/script/admin.js` → `caricaStatisticheAdmin` / `ridisegnaGraficiAdmin`
- **Cosa:** `ColumnChart` ("Scorte per prodotto") con colonna `{ type: "string", role: "style" }` che colora di ambra (`#D97706`) i prodotti con `scorta <= 2` e blu (`#1D4ED8`) gli altri; `PieChart` ("Vendite per categoria") con messaggio se vuoto; `Gauge` ("Disponibili %", percentuale di prodotti con `scorta > 0`). Ridisegnati su `resize` tramite `statsAdmin`.
- **Perché:** segue gli esempi della lezione 11 (`role: "style"` e `Gauge`) rendendo subito evidenti le scorte critiche.

---

## 8. Sicurezza HTTP — Header `Content-Security-Policy`

Aggiunge una barriera a livello di browser contro attacchi XSS (citata nella lezione 16), dicendo al browser da quali origini può caricare risorse.

- **Dove:** `server.js` → middleware inserito subito dopo il logger (prima di `express.static` e delle route)
- **Cosa:** imposta l'header `Content-Security-Policy`:
  - `default-src 'self'`: come regola generale, carica risorse solo dallo stesso server.
  - `script-src 'self' https://www.gstatic.com`: consente JavaScript solo dal proprio server e da Google Charts; blocca `<script>` inline e domini esterni.
  - `style-src 'self' 'unsafe-inline' https://www.gstatic.com`: consente fogli di stile propri, di `gstatic` e stili inline.
- **Perché:** va messo prima di `express.static` e delle route così viene applicato a tutte le risposte. `'unsafe-inline'` è ammesso **solo** su `style-src` (perché Google Charts genera stili inline negli SVG e nei tooltip), mentre su `script-src` resta vietato per bloccare l'esecuzione di codice JavaScript iniettato.

---

## 9. Secret JWT casuale per ogni utente

Sostituisce la chiave simmetrica globale `JWT_SECRET` con un secret casuale diverso per ciascun utente, rigenerato a ogni login e azzerato al logout.

- **Dove:** `database/bitmarket.sql` → `CREATE TABLE utenti`
- **Cosa:** aggiunta la colonna `jwt_secret VARCHAR(128) NULL` (non selezionata nelle query che rispondono al client).
- **Perché:** `crypto.randomBytes(64).toString("hex")` genera 128 caratteri esadecimali; il valore resta `NULL` finché l'utente non effettua il login e torna `NULL` al logout.

- **Dove:** `server.js` → `verificaToken`, `authenticateToken`, `authenticateApi`, `POST /api/login`, `POST /api/logout`
- **Cosa:**
  - rimossa la costante globale `JWT_SECRET`;
  - aggiunta la funzione condivisa `async function verificaToken(token)` che:
    1. usa `jwt.decode(token)` senza verificare la firma solo per leggere `userId` (controllato con `Number.isInteger` e `> 0`);
    2. legge `jwt_secret` dell'utente dal DB (se manca o è `NULL`, restituisce `null`);
    3. chiama `jwt.verify(token, righe[0].jwt_secret, { algorithms: ["HS256"] })` dentro `try/catch`;
  - resi `async` entrambi i middleware `authenticateToken` e `authenticateApi` (Express 5 gestisce da solo gli errori dei middleware `async`), eliminando la duplicazione della verifica;
  - in `POST /api/login`: genera `const secret = crypto.randomBytes(64).toString("hex")`, lo salva con `UPDATE utenti SET jwt_secret = ? WHERE id = ?`, poi firma il token con `secret` e `algorithm: "HS256"`;
  - in `POST /api/logout`: riaggiunto `authenticateApi` e reso `async` per eseguire `UPDATE utenti SET jwt_secret = NULL WHERE id = ?` prima di `res.clearCookie(...)`;
  - aggiornato il commento di `GET /api/admin/users` per esplicitare che non restituisce né `password_hash` né `jwt_secret`.
- **Perché:**
  - **Vantaggi:** al logout il token precedente smette subito di valere anche se copiato (risolve il token replay della lezione 16); un secret compromesso vale solo per quell'utente e solo fino al login successivo; `algorithms: ["HS256"]` blocca token manomessi con `"alg": "none"`.
  - **Svantaggi:** a ogni richiesta protetta il server interroga il DB per leggere il secret (si perde il vantaggio stateless del JWT, avvicinandosi a una sessione); un nuovo login cambia il secret e chiude eventuali sessioni aperte su altri browser dello stesso utente (una sessione attiva per utente).

- **Dove:** `private/script/profile.js` e `admin/script/admin.js` → listener `click` su `#logoutButton`
- **Cosa:** cambiata la condizione da `if (res.ok)` a `if (res.ok || res.status === 401)`.
- **Perché:** con `authenticateApi` su `/api/logout`, se la sessione è già scaduta o invalidata il server risponde `401`, ma il client deve comunque svuotare il carrello e riportare l'utente al catalogo.
