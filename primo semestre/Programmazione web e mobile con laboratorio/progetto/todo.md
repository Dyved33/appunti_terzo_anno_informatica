# TODO BitMarket

Ordine consigliato: dall'alto verso il basso. Ogni punto dipende da quelli sopra (es. il carrello serve prima del checkout, il ruolo admin serve prima dei grafici admin).

Regola generale, la stessa usata finora:

- solo ciò che è stato fatto a lezione: `window.onload`, `fetch` + `async/await`, `textContent`, `classList` con `nascosto`, `pool.promise().execute` con `?`, risposte `{ success, message }`;
- niente librerie nuove: `crypto`, `--env-file` e `localStorage` sono già dentro Node e dentro il browser, Google Charts è della lezione 11;
- commenti in italiano, con `[CORSO]` / `[MIO]` dove si riprende un esercizio;
- quando un punto cambia una scelta della proposta, aggiorna anche `Proposta.md`.

## Fatto

- [x] Percorso del foglio di stile in `public/404.html` e `private/checkout.html`: ora è `/style/style.css`.
  - Perché era sbagliato: `express.static` serve `public/` come radice, quindi l'URL `/public/style/style.css` non esiste. Con `../` il percorso si risolveva contro l'URL della pagina (`/private/...` o un URL inesistente qualsiasi per la 404), non contro la cartella sul disco.
  - Stessa regola per tutto ciò che sta in `private/` o nella 404: risorse pubbliche con percorso assoluto (`/style/...`, `/script/...`, `/images/...`).

## 1. Sicurezza

Ora sono in chiaro: password degli utenti nel DB, password del DB e `JWT_SECRET` nel codice.

### 1.1 Password con hash (`crypto.scrypt`, già nella proposta)

- [ ] Rinomina la colonna `password` in `password_hash` (`VARCHAR(255)`), come scritto nella proposta.
- [ ] Registrazione: genera un salt e salva `salt:hash`.
- [ ] Login: `SELECT id, nome_utente, ruolo, password_hash FROM utenti WHERE email = ?`, poi ricalcola l'hash con il salt salvato e confronta. Non più `WHERE password = ?`.
- [ ] Utenti demo nello script SQL: genera gli hash una volta da terminale e incollali nell'`INSERT`.

Suggerimento:

```js
const crypto = require("crypto");// modulo nativo, nessuna installazione

function creaHash(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(password, salt, 64).toString("hex");
    return salt + ":" + hash;
}

function verificaPassword(password, salvato) {
    const [salt, hash] = salvato.split(":");
    const calcolato = crypto.scryptSync(password, salt, 64);
    // timingSafeEqual: il confronto dura sempre uguale, non rivela quanti caratteri coincidono
    return crypto.timingSafeEqual(calcolato, Buffer.from(hash, "hex"));
}
```

Per gli hash demo: `node -e 'const c=require("crypto");const s=c.randomBytes(16).toString("hex");console.log(s+":"+c.scryptSync("pass11",s,64).toString("hex"))'`.

### 1.2 Secret JWT casuale per ogni utente e credenziali del DB in `.env`

Deciso: ogni utente ha il proprio secret casuale, salvato nel DB e cambiato a ogni login e logout.

*Vantaggi:*

- al logout il secret cambia, quindi un token rubato smette subito di valere: risolve il "token replay" della lezione 16 (lì si propone la blacklist, questo è un modo più semplice per arrivarci);
- se un secret viene scoperto, vale solo per quell'utente e solo fino al login successivo.

*Svantaggi* (da scrivere in un commento, all'orale possono chiederlo):

- a ogni richiesta protetta il server legge il secret dal DB: si perde il vantaggio del JWT di non interrogare il server (lezione 16, "Sessioni vs JWT"). Nella pratica diventa simile a una sessione;
- un nuovo login cambia il secret, quindi chiude le sessioni aperte su altri browser dello stesso utente. Per il progetto va bene: una sessione per utente.

Passi:

- [ ] `utenti`: aggiungi `jwt_secret VARCHAR(128) NULL`. Non va mai selezionata nelle query che rispondono al client.
- [ ] Login: dopo aver verificato la password, genera il secret, salvalo, poi firma il token con quello:

```js
// [MIO] secret nuovo a ogni login: i token firmati prima non valgono più
const secret = crypto.randomBytes(64).toString("hex");
await pool.promise().execute("UPDATE utenti SET jwt_secret = ? WHERE id = ?", [secret, user.id]);

const token = jwt.sign(payload, secret, { algorithm: "HS256", expiresIn: "1h" });
```

- [ ] Verifica in due passi, in una funzione sola usata sia da `authenticateToken` sia da `authenticateApi` (oggi il codice di verifica è ripetuto nei due middleware):
  1. `jwt.decode(token)` legge `userId` **senza** controllare la firma: quel valore serve solo a sapere quale secret cercare, e non va usato per nient'altro;
  2. legge `jwt_secret` di quell'utente dal DB e chiama `jwt.verify(token, secret, { algorithms: ["HS256"] })`. Solo ora il payload è affidabile e va in `req.user`.

```js
// [MIO] restituisce il payload se il token è valido, altrimenti null
async function verificaToken(token) {
    const decodificato = jwt.decode(token);// NON verificato: serve solo a sapere di chi è il token
    if (!decodificato || !decodificato.userId) {
        return null;
    }

    const [righe] = await pool.promise().execute(
        "SELECT jwt_secret FROM utenti WHERE id = ?", [decodificato.userId]
    );
    if (righe.length == 0 || righe[0].jwt_secret === null) {
        return null;// utente inesistente o già uscito
    }

    try {
        return jwt.verify(token, righe[0].jwt_secret, { algorithms: ["HS256"] });
    }
    catch (err) {
        return null;// firma sbagliata o token scaduto
    }
}
```

- [ ] I due middleware diventano `async` (Express 5 gestisce da solo gli errori dei middleware `async`): `const payload = await verificaToken(req.cookies.token);`, poi redirect o `401` se è `null`.
- [ ] `algorithms: ["HS256"]` nel `verify`: impedisce a un token con `"alg": "none"` nell'header di essere accettato (la "manomissione token" della lezione 16).
- [ ] Logout: `UPDATE utenti SET jwt_secret = NULL WHERE id = ?`, poi `clearCookie`. Così il token vecchio non vale più nemmeno se qualcuno l'ha copiato.

Credenziali del DB, che restano comunque da togliere dal codice:

- [ ] Crea `.env` con `DB_USER`, `DB_PASSWORD`, `DB_NAME`. `JWT_SECRET` non serve più.
- [ ] Leggilo senza `dotenv`: Node ≥ 20.6 lo fa da solo (qui c'è Node 25). In `package.json`: `"start": "node --env-file=.env server.js"`. Nel codice: `process.env.DB_PASSWORD`.
- [ ] Aggiungi `.env` a `.gitignore` e crea `.env.example` con i nomi delle variabili e valori finti.
- [ ] Nello ZIP per il professore il `.env` deve esserci (o va spiegato in `init.md` come crearlo), altrimenti il server non si collega al DB.

### 1.3 Validazione lato server (ora mancante)

- [ ] `/api/checkout`: controlla che `articoli` sia un array (`Array.isArray`) e che ogni `quantita` sia un intero ≥ 1 (`Number.isInteger`). Oggi una quantità negativa da `localStorage` o da `curl` **aumenta la scorta e abbassa il totale**.
- [ ] Stesso controllo per ogni `id` (intero positivo), come già fatto in `GET /api/products/:id`.
- [ ] Rendi l'`UPDATE` della scorta sicuro anche con due ordini contemporanei: `UPDATE prodotti SET scorta = scorta - ? WHERE id = ? AND scorta >= ?` e, se `affectedRows == 0`, `throw` per andare nel `rollback`. In alternativa `SELECT ... FOR UPDATE` nel primo ciclo.
- [ ] Errore di disponibilità: risposta `409` invece di `500` (il `500` resta per gli errori veri del DB).
- [ ] `/api/register`: lunghezza minima della password, lunghezze massime coerenti con le colonne (`nome_utente` 50).
- [ ] In `catalogo.js` l'URL dei filtri è costruito concatenando stringhe: usa `URLSearchParams` (stessa classe già usata in `product.js`), così `&` o spazi nei valori non rompono la query. Diventa superfluo se i filtri passano al Web Worker (punto 3).

### 1.4 Header di sicurezza (opzionale, citato nella lezione 16)

- [ ] Middleware con `res.setHeader("Content-Security-Policy", ...)` per limitare gli script esterni. Deve permettere `https://www.gstatic.com`, altrimenti Google Charts non si carica.

## 2. `localStorage` e carrello

### Dove, come, perché

- **Perché:** il carrello deve restare passando da una pagina all'altra senza salvarlo sul server finché l'ordine non è confermato (scelta della proposta). Il token JWT invece **non** va in `localStorage`: lì JavaScript lo legge e un attacco XSS lo ruba (lezione 16). Resta nel cookie `HttpOnly`.
- **Cosa salvo:** solo `[{ id, quantita }]`, come da proposta. Prezzo, titolo e scorta si chiedono sempre al server, perché l'utente può modificare `localStorage` dalla console.
- **Come:** `localStorage` salva solo stringhe, quindi `JSON.stringify` in scrittura e `JSON.parse` in lettura.
- **Dove:** in un file condiviso `public/script/carrello.js`, incluso prima dello script della pagina in `product.html`, `cart.html` e `private/checkout.html` (lì con percorso assoluto `/script/carrello.js`).

```js
// [MIO] funzioni comuni per il carrello salvato nel browser
function leggiCarrello() {
    const salvato = localStorage.getItem("carrello");
    if (salvato === null) {
        return [];
    }
    return JSON.parse(salvato);
}

function salvaCarrello(carrello) {
    localStorage.setItem("carrello", JSON.stringify(carrello));
}

function svuotaCarrello() {
    localStorage.removeItem("carrello");
}
```

### Interventi per pagina

- [ ] `product.js`: aggiungi `{ id, quantita }`; se l'`id` c'è già, somma la quantità.
- [ ] `cart.js`: `leggiCarrello()`, per ogni articolo `GET /api/products/:id`, poi `aggiungiRiga` con titolo, prezzo e scorta. "Rimuovi" toglie l'articolo anche da `localStorage`.
- [ ] `checkout.js`: riempie `#riepilogo` dallo stesso carrello; dopo `data.success` chiama `svuotaCarrello()`.
- [ ] `account.js`: al logout chiama `svuotaCarrello()`, così il carrello non passa all'utente successivo sullo stesso browser.
- [ ] Carrello vuoto in `cart.html`: messaggio e pulsante "Procedi al checkout" nascosto.

### Carrello visibile solo dopo il login

Deciso: pagina protetta dal server.

- [ ] Sposta `cart.html` in `private/` e `cart.js` in `private/script/`. Il middleware `authenticateToken` fa già il redirect ad `account.html`.
- [ ] In `private/cart.html` usa percorsi assoluti per le risorse pubbliche (`/style/style.css`, `/script/carrello.js`), come per il checkout.
- [ ] Aggiorna i link "Carrello" in tutti i menu e footer (`/private/cart.html`) e il link "Procedi al checkout".
- [ ] Aggiorna la proposta: il carrello diventa pagina protetta.

- [ ] in `product.js`, prima di aggiungere, chiama `/api/userinfo`; se non è loggato mostra "Accedi per aggiungere al carrello" con il link ad `account.html`;
- [ ] (opzionale) nascondi la voce "Carrello" del menu agli utenti non loggati: serve uno script in ogni pagina, perché il menu è HTML statico ripetuto.

## 3. Quantità all'acquisto

- [ ] `product.html`: `<input type="number" id="quantita" min="1" value="1">` accanto al pulsante, con `<label>`.
- [ ] `product.js`: imposta `max = prodotto.scorta`. Al click controlla che `quantita già nel carrello + nuova ≤ scorta`; se no, messaggio "Ne puoi aggiungere al massimo N".
- [ ] `cart.js` (cella 3, c'è già il `DA FARE`): `input number` con `max = scorta`, evento `change` che aggiorna subtotale, `aggiornaTotale()` e `localStorage`.
- [ ] Il controllo vero resta sul server, nella transazione di `/api/checkout` (punto 1.3): l'`input` con `max` si aggira facilmente.

## 4. Web Worker

### Dove, come, perché

- **Perché:** la lezione 17 lo usa per non bloccare il main thread con calcoli lunghi; la traccia propone "filtrare un catalogo molto grande". Con 7 prodotti il guadagno non si vede: scrivi in un commento che la scelta è pensata per un catalogo grande.
- **Dove:** `public/script/worker.js`, creato da `catalogo.js` con `new Worker("script/worker.js")`.
- **Come:** il worker non vede il DOM. Il main thread carica i prodotti **una volta** con `fetch("/api/products")`, poi a ogni modifica dei filtri manda al worker `{ prodotti, filtri }` con `postMessage`; il worker restituisce l'array filtrato e ordinato; `onmessage` nel main thread ricrea le schede con `creaScheda`.

```js
// worker.js
onmessage = function (e) {
    const { prodotti, filtri } = e.data;
    const testo = filtri.ricerca.toLowerCase();

    const risultato = prodotti.filter(p =>
        p.titolo.toLowerCase().includes(testo) &&
        (filtri.categoria === "" || p.categoria === filtri.categoria) &&
        (filtri.condizione === "" || p.condizione === filtri.condizione) &&
        (filtri.maxPrezzo === "" || parseFloat(p.prezzo) <= parseFloat(filtri.maxPrezzo))
    );

    // ordinamento scelto dall'utente
    if (filtri.ordine === "prezzo-crescente") {
        risultato.sort((a, b) => a.prezzo - b.prezzo);
    }
    // ...

    postMessage(risultato);
};
```

- [ ] Ricerca testuale su `#ricerca` (c'è il `DA FARE` in `index.html` e `catalogo.js`).
- [ ] Nuovo `<select id="ordine">` (prezzo crescente/decrescente, titolo A-Z).
- [ ] Filtri sull'evento `input`/`change` invece del submit: i risultati cambiano mentre scrivi, che è il caso in cui il worker ha senso.
- [ ] Decidi cosa fare dei filtri lato server di `/api/products` (`categoria`, `condizione`, `maxPrezzo`): puoi lasciarli (non danno fastidio e mostrano le query parametrizzate) o toglierli. Consiglio: lasciarli e scriverlo nel commento.
- [ ] Secondo uso possibile, citato nella traccia: calcolo del totale del carrello nel worker. Facoltativo.

## 5. Immagini dei prodotti

Stato attuale: il DB contiene `images/pc-gaming.jpg` ecc., ma `public/images/` è vuota, quindi tutte le immagini sono rotte.

- [ ] Metti i file in `public/images/`, con gli stessi nomi dello script SQL. Usa immagini libere (Unsplash, Pexels, Wikimedia) o foto tue, e cita la fonte in `init.md`.
- [ ] Nel DB salva il percorso **assoluto** `/images/nome.jpg`: con `images/...` funziona solo dalle pagine nella radice, non da `/private/` (stesso problema del foglio di stile).
- [ ] Formato e peso: stesso rapporto per tutte (es. 4:3), larghezza ~800 px, `.jpg` o `.webp` sotto i 150 KB. Lo ZIP ha un limite di 100 MB.
- [ ] CSS: `.scheda img` e `.dettaglio img` con `width: 100%`, `aspect-ratio: 4 / 3` e `object-fit: contain` (o `cover`), così foto di dimensioni diverse non rompono la griglia.
- [ ] Immagine di riserva `public/images/placeholder.png` per i file mancanti: `img.onerror = () => { img.src = "/images/placeholder.png"; };` in `creaScheda` e in `product.js`.
- [ ] `alt` già impostato con il titolo: va bene.
- [ ] Se fai l'area admin con "aggiungi prodotto", non serve l'upload di file (richiederebbe `multer`, mai visto a lezione): basta un campo testo con il nome di un file già presente in `public/images/`.

## 6. Ruoli, pagina utente e area admin (richiesta del professore)

### 6.1 Ruolo nel DB e nel token

- [ ] `utenti`: aggiungi `ruolo ENUM('utente', 'admin') NOT NULL DEFAULT 'utente'` e un utente admin demo.
- [ ] Al login metti `ruolo` nel payload (è l'esempio della lezione 16: `"role": "admin"`). Il payload è leggibile ma firmato: l'utente non può cambiarsi il ruolo senza invalidare la firma.
- [ ] Nuovo middleware `richiediAdmin` da mettere **dopo** `authenticateApi`: se `req.user.ruolo !== "admin"` risponde `403`.
- [ ] Pagine admin in una cartella `admin/` servita con `app.use("/admin", authenticateToken, richiediAdmin, express.static(__dirname + "/admin"))`, per tenerla distinta da `private/` (che vale per ogni utente loggato). Per le pagine, `richiediAdmin` fa redirect invece di `403`.
- [ ] `/api/userinfo` restituisce anche il ruolo, così `account.js` mostra il link all'area admin solo agli admin.

### 6.2 Pagina utente

Deciso: pagina nuova `private/profilo.html` (con `private/script/profilo.js`), protetta da `authenticateToken` come il checkout.

- [ ] `account.html` resta per login, registrazione e logout; dopo il login mostra il link "Il mio profilo" (e "Area admin" se `ruolo` è `admin`).
- [ ] Aggiungi "Profilo" ai menu, oppure lascialo raggiungibile solo da `account.html`: decidi tu, ma tienilo uguale in tutte le pagine.
- [ ] Sposta lo storico ordini da `account.html` a `profilo.html`, così non è ripetuto in due pagine.

- [ ] Nuova API `GET /api/profilo` (protetta): nome utente, email, `data_registrazione`, numero ordini, totale speso. Prima volta in cui l'email esce dal DB: solo per l'utente stesso.
- [ ] Storico ordini con gli articoli (c'è il `DA FARE` in `account.js`): `JOIN` tra `ordini`, `righe_ordine` e `prodotti`. Basta una query sola con tutte le righe, poi raggruppi per `ordine_id` nel client.
- [ ] Data leggibile: `new Date(ordine.data_ordine).toLocaleDateString("it-IT")`.
- [ ] Grafici utente al punto 7.
- [ ] Colonna `stato` in `ordini`: `ENUM('In lavorazione', 'Spedito', 'Consegnato') NOT NULL DEFAULT 'In lavorazione'` (la prevede la traccia). Mostrata nello storico, modificabile dall'admin.

### 6.3 Area admin

Decise le tre funzioni qui sotto. API sotto `/api/admin/...`, tutte con `authenticateApi, richiediAdmin`.

- [ ] Elenco prodotti con modifica della scorta e del prezzo (`UPDATE` parametrizzato).
- [ ] Aggiunta di un prodotto (form + `INSERT`; immagine come al punto 5).
- [ ] Elenco di tutti gli ordini (con nome utente, via `JOIN` con `utenti`) e cambio di `stato` con un `<select>` e `fetch` `PUT /api/admin/ordini/:id`. Il server controlla che il valore sia uno dei tre ammessi.
- [ ] Grafici admin al punto 7.
- [ ] Mostra anche i prodotti con `scorta = 0` (il catalogo pubblico li nasconde).

## 7. Google Charts (lezione 11)

Schema da seguire, uguale a quello della lezione: `loader.js` da gstatic, `google.charts.load` con il pacchetto, `setOnLoadCallback`, `DataTable` o `arrayToDataTable`, `chart.draw(data, options)`. I dati arrivano da una `fetch` a un'API che fa una query con `GROUP BY`. Colori delle `options` presi dalla palette della proposta.

Pagina utente:

- [ ] **PieChart** "Spesa per categoria": `SUM(quantita * prezzo_unitario)` raggruppato per `prodotti.categoria`, solo per l'utente loggato.
- [ ] **ColumnChart** "Spesa per mese": `DATE_FORMAT(data_ordine, '%Y-%m')` raggruppato.

Area admin:

- [ ] **ColumnChart** "Scorte per prodotto", con `{ role: "style" }` per colorare di ambra le scorte basse (come l'esempio dei metalli della lezione).
- [ ] **PieChart** "Vendite per categoria" su tutti gli ordini.
- [ ] (Facoltativo) **Gauge** "Percentuale di prodotti disponibili", esempio della lezione.

Attenzioni:

- [ ] `mysql2` restituisce `SUM` e `DECIMAL` come stringhe: `parseFloat` prima di passarli alla `DataTable`, altrimenti la colonna `number` dà errore.
- [ ] Il grafico non si adatta da solo allo schermo: ridisegnalo sull'evento `resize` o dai al contenitore una larghezza in CSS, per il requisito "responsive".
- [ ] Senza ordini il grafico è vuoto: mostra un messaggio al posto del contenitore.

## 8. Rifiniture prima della consegna

- [ ] `node_modules/` è nel repository: aggiungilo a `.gitignore` e non metterlo nello ZIP (si ricrea con `npm ci`).
- [ ] `init.md`: aggiorna con `.env`, utente admin demo, password demo e immagini.
- [ ] `README` contiene le istruzioni del professore, non la documentazione del progetto: sostituiscilo con `init.md` o rinominalo.
- [ ] `Proposta.md`: aggiorna le pagine (carrello protetto, `profilo.html`, area admin), le tabelle `utenti` (`ruolo`) e `ordini` (`stato`) e i grafici.
- [ ] Controlla ogni pagina con il validatore W3C (lezione 5) e in modalità mobile.
- [ ] `/api/logout` usa `authenticateApi`: con il token scaduto il logout risponde `401` e il cookie resta. Il middleware serve (per azzerare `jwt_secret` bisogna sapere chi è l'utente), ma in caso di `401` il client deve comunque tornare al catalogo; in alternativa il server fa `clearCookie` anche quando il token non è valido.
- [ ] Nome dello ZIP: `progweb_anno_nome_cognome.zip`, con proposta in PDF.

## Decisioni prese

- Carrello in `private/`.
- Pagina profilo nuova, `private/profilo.html`.
- Area admin con scorte e prezzi, nuovi prodotti, stato degli ordini.
- Colonna `stato` in `ordini`.
- Secret JWT casuale per utente, cambiato a ogni login e logout.
