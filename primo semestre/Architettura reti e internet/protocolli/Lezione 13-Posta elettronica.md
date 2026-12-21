+# Posta elettronica

## Architettura del servizio e componenti

*Definizione:* il servizio di posta elettronica (o *e-mail*) è un'infrastruttura asincrona di scambio messaggi basata sulla cooperazione tra due moduli software distinti: il Mail User Agent e il programma di trasporto.

<u>La gestione dei messaggi è ripartita tra l'interfaccia client lato utente e il demone di trasporto in esecuzione sui server</u>:

- **Mail User Agent (MUA):** programma applicativo (es. Thunderbird, Pine, Elm, Eudora, Outlook) che costituisce l'interfaccia verso l'utente finale:
  - *Composizione:* creazione del messaggio conforme alla sintassi RFC 822 / RFC 5322 tramite editor di testo; gestione della rubrica e dell'indirizzario; compilazione automatica delle intestazioni (*Subject*, destinatario in risposta).
  - *Visualizzazione:* separazione dell'intestazione (*header*) dal corpo (*body*); interpretazione e salvataggio degli allegati; invocazione di visualizzatori di sistema per formati specifici (PDF, Postscript, PNG); archiviazione e catalogazione in cartelle.
  - *Eliminazione:* rimozione manuale o automatica tramite filtri dei messaggi per evitare il superamento delle quote disco sulla *mailbox*.
- **Mail Transfer Agent (MTA) / Programma di trasporto:** demone di sistema (es. Sendmail, Postfix, Qmail, MMDF) trasparente all'utente finale:
  - *Trasferimento:* riceve il messaggio dal MUA, interpreta l'indirizzo di destinazione e apre una sessione verso l'host remoto di destinazione o verso un nodo intermedio (*Mail Relay*).
  - *Ricezione e instradamento:* ascolta e scambia posta tramite il protocollo Simple Mail Transfer Protocol (SMTP, RFC 821).
  - *Gestione alias:* risoluzione di sinonimi locali per mappare un indirizzo virtuale su un utente reale o su un insieme di destinatari (mailing list prototipali).
  - *Notifica di errore:* generazione automatica di avvisi al mittente in caso di mancato recapito per congestione, host irraggiungibile o errori sintattici (*bounce message*).

*Formato degli indirizzi:* sintassi nella forma `user@host.domain` oppure `user@domain`. Nel secondo caso il recapito presuppone la risoluzione nel [[Lezione 9-DNS|DNS]] del record **MX (Mail Exchange)** associato al dominio, con definizione di priorità numeriche per configurare server primari e host di backup secondari geograficamente distribuiti.

### Mail Relay e abuso antispam

*Definizione:* il Mail Relay = funzione che consente a un server MTA di accettare e inoltrare temporaneamente messaggi destinati a un dominio terzo gestito da un altro host.

- Se il server di posta primario è sovraccarico o temporaneamente disconnesso, un gestore secondario designato memorizza i messaggi in transito (*spool*) e li inoltra non appena il nodo principale torna operativo.
- Nelle prime versioni di Sendmail (fino alla v8) il relaying era aperto indiscriminatamente (*open relay*), consentendo agli *spammer* di iniettare messaggi contraffatti mascherando l'IP di origine. Dalla versione 9 gli host autorizzati al relay devono essere espressamente dichiarati nelle tabelle di configurazione.

### Configurazione di Sendmail

La configurazione nativa di Sendmail è storicamente gestita tramite il preprocessore macro **M4** nel file `/etc/mail/sendmail.mc`:

```m4
VERSIONID(`@(#)version.m4 8.9.1.1 (Berkeley) 7/2/98')
OSTYPE(linux)
MASQUERADE_AS(`miodominio.it')
define(`confCONNECTION_RATE_THROTTLE', `2')
define(`confMAX_DAEMON_CHILDREN', `200')
define(`confMAX_MESSAGE_SIZE', `5000000')
define(`confMIN_FREE_BLOCKS', `100')
FEATURE(`smrsh')
FEATURE(`use_cw_file')
FEATURE(`always_add_domain')
FEATURE(`relay_entire_domain')
FEATURE(`relay_based_on_MX')
FEATURE(`access_db', `hash /etc/mail/access')
```

I parametri e i file di supporto regolano l'instradamento e le policy di sicurezza:

- `/etc/mail/access`: tabella di controllo accessi indicizzata ad hash per filtrare accessi da domini, indirizzi o sottoreti IP:
  ```text
  cyberspammer.com   550 We don't accept mail from spammers
  spammer@aol.com    550 We don't accept mail from spammers
  150.10.1.13        REJECT
  151.20.0.0         OK
  193.133.108.0      OK
  210.205.1.2        550 We don't accept mail from spammers
  ```
- `/etc/mail/relay-domains`: elenco dei domini per cui il server accetta di eseguire il relaying (dominio principale, host secondari come `193.12.12.212`, domini per l'accesso POP3 come `libero.it`, `iol.it`, `tiscalinet.it`, `tin.it`, `tim.it`, `email.it`, e virtual host `vhost1.it`, `vhost2.it`).
- `/etc/mail/sendmail.cw`: elenco dei domini e virtual host locali per cui la macchina accetta la posta in ingresso considerandosi destinazione finale (`miodominio.it`, `vhost1.it`, `vhost2.it`).
- `/etc/aliases`: tabella di corrispondenza per gli alias di sistema gestiti dal comando `newaliases`:
  - `nobody: /dev/null`: scarto dei messaggi.
  - `MAILER-DAEMON: postmaster@mydom.it`: alias obbligatorio per notifiche di sistema.
  - `postmaster`, `abuse`, `cert`, `netman`: indirizzi amministrativi standard previsti da RFC 822.
  - `staff: joe@mydom.it, charlie@mydom.it, jane@mydom.it`: lista di distribuzione ad aggregazione di indirizzi.

### RFC 822 e RFC 5322

La struttura originaria di un messaggio email (RFC 822, aggiornato da RFC 5322) prevede una netta separazione tra intestazione (*header*) e corpo del testo (*body*), separati da una riga vuota (`<CRLF>`):

- **Intestazioni standard obbligatorie e opzionali:**
  - `Received:` catena di tracciamento inserita in testa da ogni MTA attraversato (server, indirizzo IP, timestamp).
  - `Message-ID:` stringa alfanumerica globalmente univoca generata dal primo MTA (es. `<B00002222000@mailhost.dom.it>`).
  - `Date:` marca temporale di composizione conforme a RFC (es. `Wed, 23 Oct 2000 10:22:00 +0100`).
  - `From:` indirizzo di posta dell'utente mittente.
  - `To:` destinatario primario.
  - `Cc:` copia conoscenza (*Carbon Copy*).
  - `Bcc:` copia conoscenza nascosta (*Blind Carbon Copy*, rimossa dall'header prima dell'invio ai destinatari ordinari).
  - `Subject:` oggetto sintetico del messaggio.
  - `Mime-Version:` intestazioni MIME.

*Limiti strutturali di RFC 822:* il formato nativo imponeva l'uso esclusivo di caratteri ASCII a 7 bit (standard ANSI X3.4) e una lunghezza massima per riga di 1000 caratteri. Questo impediva il trasporto diretto di caratteri accentati (italiano, francese, tedesco), alfabeti non latini (greco, cirillico, ebraico), scritture ideografiche (cinese, giapponese) e file binari non strutturati a record (immagini, audio, eseguibili).

## Posta Elettronica Certificata (PEC)

*Definizione:* sistema di trasmissione telematica che fornisce valore legale equiparato alla raccomandata con ricevuta di ritorno.

*Quadro normativo italiano:*
- DPR 11 febbraio 2005 n. 68 (regole generali per la formazione, trasmissione e validazione temporale della PEC) e Circolare CNIPA 24 novembre 2005 n. 49.
- Codice dell'Amministrazione Digitale (CAD, D.Lgs. 82/2005 modificato e integrato dal D.Lgs. 235/2010).
- D.Lgs. 185/2008 convertito in Legge 2/2009 (art. 16): obbligo di comunicazione della PEC al registro delle imprese per le nuove società, entro un anno per i professionisti iscritti a un ordine, entro tre anni per le società già costituite e per tutte le Pubbliche Amministrazioni.
- Ambiti d'uso raccomandati: trasmissione di atti verso la PA, gare d'appalto, convocazione di giunte e consigli societari, comunicazioni ufficiali intra-aziendali e invio dei cedolini dello stipendio ai lavoratori dipendenti.

<u>Una comunicazione ha valore legale di posta certificata solo se entrambe le caselle (mittente e destinatario) sono abilitate PEC</u>. Se una delle due parti usa una casella tradizionale, il sistema degrada fornendo certificazioni parziali e omettendo la ricevuta di avvenuta consegna.

*Obblighi e garanzie dei gestori:*
- **Conservazione dei log:** obbligo di registrazione e conservazione di tutti gli eventi di trasmissione per un periodo minimo di **30 mesi**, opponibili a terzi in giudizio.
- **Riferimento temporale certo:** marcatura oraria sincronizzata costantemente con gli istituti ufficiali che garantiscono l'ora esatta.
- **Canali cifrati obbligatori:** accesso e trasporto vincolati esclusivamente a protocolli crittografati sicuri (`HTTPS` per webmail, `SMTPS`, `SMTP STARTTLS`, `POP3S`, `IMAPS`).
- **Autenticazione forte del mittente:** credenziali verificate o certificati digitali per impedire lo spoofing dell'identità.

*Flusso di trasmissione e ricevute:*
1. **Accettazione:** il mittente invia il messaggio al proprio provider PEC. Il provider valida l'identità e rilascia la *ricevuta di accettazione* (firmata digitalmente dal gestore in formato testo e XML), che attesta data, ora e destinatario.
2. **Busta di trasporto:** il provider del mittente incapsula il messaggio originale, gli allegati e i metadati di spedizione all'interno di una *busta di trasporto* firmata digitalmente con la propria chiave privata per garantirne l'integrità.
3. **Inoltro tra gestori:** la busta di trasporto viene trasferita in modo sicuro al provider PEC del destinatario.
4. **Consegna:** il provider del destinatario deposita la busta di trasporto nella casella dell'utente e genera istantaneamente la *ricevuta di avvenuta consegna*.
5. **Ricevuta di consegna:** inviata al mittente, firmata dal provider del destinatario; contiene l'orario esatto di immissione nella casella e l'intero messaggio recapitato in allegato, costituendo prova legale sia del recapito temporale che dell'intero contenuto trasmesso.

![[Pasted image 20261120104951.png|500]]

## Formato dei messaggi e standard MIME

### Standard MIME

*Definizione:* estensione MIME (*Multipurpose Internet Mail Extensions*, RFC 1341, RFC 1521, RFC 2045-2049) del formato dei messaggi che consente il trasporto di dati arbitrari e multimediali senza alterare il funzionamento dei server di trasporto SMTP.

L'adozione di MIME ha richiesto modifiche solo al software MUA (client), lasciando inalterati i protocolli di trasporto intermedi:

- `MIME-Version:` indica la versione dello standard supportata (tipicamente `1.0`).
- `Content-Description:` descrizione testuale in chiaro della natura del contenuto.
- `Content-ID:` identificatore univoco del segmento MIME.
- `Content-Transfer-Encoding:` meccanismo di codifica impiegato per mappare i dati negli intervalli accettati dal trasporto.
- `Content-Type:` tipologia del contenuto strutturata nella forma `tipo/sottotipo`.

*Meccanismi di codifica dei dati:*
- **7bit / 8bit / binary:** flusso non modificato, applicabile dove il canale garantisce la trasparenza binaria senza filtri a 7 bit.
- **Quoted-Printable (RFC 2045):** ottimizzata per messaggi prevalentemente testuali con rari caratteri speciali o accentati:
  - I caratteri ASCII compresi tra 33 e 126 restano invariati.
  - I caratteri con codice superiore a 127 vengono rappresentati dal carattere `=` seguito da due cifre esadecimali (es. la lettera `è` in ISO-8859-1 diventa `=E8`).
  - Righe limitate a un massimo di 76 caratteri; le interruzioni di riga fittizie sono segnalate con un `=` a fine riga (*soft line break*).
- **Base64 (RFC 2045):** impiegata per allegati e file binari:
  - Divide il flusso binario in gruppi di 24 bit (3 byte) e li ricodifica in 4 caratteri da 6 bit ciascuno.
  - L'alfabeto di codifica è composto da 64 caratteri sicuri: `A-Z`, `a-z`, `0-9`, `+`, `/`, con il carattere `=` impiegato come *padding* di coda per completare i gruppi di 3 byte.
  - Produce righe troncate a massimo 76 caratteri. Introduce un sovraccarico (*overhead*) di dimensione pari a circa il **33%** (rapporto 4:3).

### Classificazione MIME-Types

| Tipo principale | Sottotipi notevoli | Significato e riferimenti RFC |
|---|---|---|
| `text` | `plain`, `richtext`, `html`, `xml`, `sgml` | Informazioni testuali formattate o grezze (RFC 2046, RFC 2854, RFC 3023) |
| `image` | `gif`, `jpeg`, `png` | Immagini raster statiche (RFC 2045, RFC 2046) |
| `audio` | `basic`, `mpeg` | Flussi audio digitali |
| `video` | `mpeg`, `quicktime` | Flussi video multimediali |
| `application` | `octet-stream`, `postscript`, `pdf` | Dati binari generici da salvare su disco o passare a programmi esterni |
| `message` | `rfc822`, `partial`, `external-body` | Messaggio email incapsulato o frammentato |
| `multipart` | `mixed`, `alternative`, `parallel`, `digest` | Contenitore di parti multiple delimitate da una stringa sentinella (*boundary*) |
