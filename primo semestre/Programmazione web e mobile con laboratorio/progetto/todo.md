# TODO BitMarket

## Possibile aggiunta: secret JWT casuale per ogni utente

Non deciso: da valutare se resta tempo.

Idea: ogni utente ha il proprio secret casuale, salvato nel DB e cambiato a ogni login e logout.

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
- [ ] In questo caso `/api/logout` deve tornare a usare il middleware (per azzerare `jwt_secret` bisogna sapere chi è l'utente), ma con `401` il client deve comunque tornare al catalogo.
- [ ] `JWT_SECRET` in `.env` non servirebbe più.

