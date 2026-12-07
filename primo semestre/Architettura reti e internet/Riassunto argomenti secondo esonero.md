## PARTE I: Architettura e Protocolli della Posta Elettronica (Lezioni 13 e 14)

### 1. Architettura del Servizio e Componenti Applicativi (Lezione 13)

Il servizio di posta elettronica è un'infrastruttura asincrona basata sulla cooperazione tra due moduli software ben distinti:

- **Mail User Agent (MUA):** programma applicativo lato utente finale (es. Thunderbird, Pine, Elm, Eudora, Outlook) responsabile della composizione dei messaggi secondo le specifiche sintattiche RFC 822 / RFC 5322, della gestione della rubrica, della visualizzazione delle intestazioni (_header_) scisse dal corpo (_body_), dell'interpretazione degli allegati multimediali e dell'archiviazione locale o remota.
- **Mail Transfer Agent (MTA) / Programma di Trasporto:** demone di sistema in esecuzione sui server (es. Sendmail, Postfix, Qmail, MMDF) che opera in modo trasparente all'utente per trasferire i messaggi tramite protocollo Simple Mail Transfer Protocol (SMTP, RFC 821), gestire la risoluzione degli indirizzi, la gestione degli alias e la generazione di notifiche d'errore (_bounce messages_).

#### Formato degli Indirizzi e Risoluzione DNS

L'indirizzo assume la sintassi `user@host.domain` oppure `user@domain`. Nel secondo caso, l'MTA mittente interroga il Domain Name System (DNS) richiedendo i record **MX (Mail Exchange)** associati al dominio di destinazione. Ogni record MX è corredato da una priorità numerica (valore inferiore = priorità più alta), consentendo di configurare server primari e host di backup geograficamente distribuiti.

#### Mail Relay e Controllo degli Accessi Antispam

La funzione di _Mail Relay_ consente a un MTA di accettare e inoltrare messaggi destinati a un dominio gestito da un host terzo. Se il server di posta primario è temporaneamente disconnesso, un relay secondario accumula i messaggi nello _spool_ e li consegna al ripristino del nodo principale.

Mentre le prime versioni di Sendmail (fino alla versione 8) consentivano l'architettura _open relay_ (permettendo a mittenti non autorizzati di iniettare spam mascherando l'IP), dalla versione 9 il relaying è strettamente limitato agli host dichiarati nelle tabelle di configurazione.

La configurazione di Sendmail viene gestita tramite il preprocessore macro **M4** nel file `/etc/mail/sendmail.mc`:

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

I principali file di supporto per le policy di sicurezza e instradamento sono:

- `/etc/mail/access`: tabella di controllo accessi indicizzata ad hash per autorizzare o respingere mittenti e IP (`REJECT`, `OK`, `550`).
- `/etc/mail/relay-domains`: elenco dei domini per cui il server accetta di eseguire il relaying (compresi virtual host e domini per l'accesso POP 3).
- `/etc/mail/sendmail.cw`: elenco dei domini e virtual host locali per cui la macchina si considera destinazione finale.
- `/etc/aliases`: tabella per gli alias di sistema elaborata dal comando `newaliases` (es. `nobody: /dev/null`, `MAILER-DAEMON: postmaster@mydom.it`, alias amministrativi obbligatori RFC 822 come `postmaster`, `abuse`, `cert`, `netman`, e liste di distribuzione).

#### Struttura del Messaggio RFC 822 / RFC 5322 e Limiti Storici

La struttura originaria impone la separazione tra intestazioni e corpo tramite riga vuota (`<CRLF>`). Tra le intestazioni figurano:

- `Received:` catena di tracciamento inserita in testa da ogni MTA attraversato (server, IP, timestamp).
- `Return-Path:` percorso di ritorno usato per recapitare eventuali notifiche di mancata consegna. L'MTA che completa la consegna lo ricava dal percorso inverso della busta SMTP (`MAIL FROM`).
- `Message-ID:` identificatore globalmente univoco generato dal primo MTA.
- `Date:`, `From:`, `To:`, `Cc:`, `Bcc:` (rimosso prima dell'invio ai destinatari ordinari), `Subject:`.

Ogni MTA aggiunge in testa un campo `Received:` con il server mittente, quello ricevente e l'ora di passaggio. Poiché ogni nuovo campo viene aggiunto prima dei precedenti, la catena si legge dal basso verso l'alto per ricostruire il percorso. `Date:` indica invece la data dichiarata dal messaggio e non sostituisce i timestamp registrati dai server.

_Limiti strutturali:_ Il formato RFC 822 nativo imponeva l'uso esclusivo di caratteri ASCII a 7 bit (standard ANSI X 3.4) e una lunghezza massima di riga di 1000 caratteri, rendendo impossibile il trasporto diretto di caratteri accentati, alfabeti non latini e file binari.

### 2. Posta Elettronica Certificata (PEC)

La Posta Elettronica Certificata è un sistema di trasmissione telematica che fornisce valore legale equiparato alla raccomandata con ricevuta di ritorno.

#### Quadro Normativo Italiano

- **DPR 11 febbraio 2005 n. 68** e **Circolare CNIPA 24 novembre 2005 n. 49**: regole generali per la formazione, trasmissione e validazione temporale.
- **Codice dell'Amministrazione Digitale (CAD, D.Lgs. 82/2005, integrato dal D.Lgs. 235/2010)**.
- **D.Lgs. 185/2008 (convertito in Legge 2/2009, art. 16)**: obbligo di PEC per nuove società, professionisti iscritti ad albi, società già costituite e Pubbliche Amministrazioni.

Una comunicazione ha valore legale pieno **solo se entrambe le caselle (mittente e destinatario) sono abilitate PEC**. Se una delle parti usa una casella ordinaria, la trasmissione degrada a posta standard priva di ricevuta di consegna valida in giudizio.

#### Garanzie ed Architettura di Trasmissione

1. **Conservazione dei Log:** i gestori devono registrare e conservare tutti gli eventi di trasmissione per un periodo minimo di **30 mesi**, opponibili a terzi.
2. **Riferimento Temporale Certo:** marcatura oraria sincronizzata costantemente con l'ora esatta ufficiale.
3. **Canali Cifrati Obbligatori:** accesso e trasporto vincolati esclusivamente a protocolli sicuri (`HTTPS`, `SMTPS`, `SMTP STARTTLS`, `POP 3 S`, `IMAPS`).
4. **Flusso delle Ricevute e Busta di Trasporto:**
    - **Accettazione:** il gestore del mittente valida l'identità e rilascia la _ricevuta di accettazione_ firmata digitalmente (testo e XML).
    - **Busta di Trasporto:** il gestore del mittente incapsula il messaggio originale e gli allegati in una _busta di trasporto_ firmata con la propria chiave privata.
    - **Consegna:** il gestore del destinatario deposita la busta nella casella di destinazione e genera la _ricevuta di avvenuta consegna_ (firmata digitalmente, contenente il timestamp e la copia integrale del messaggio), inviandola al mittente.

### 3. Formato dei Messaggi e Standard MIME

Lo standard **MIME (Multipurpose Internet Mail Extensions**, RFC 1341, 1521, 2045-2049) estende il formato RFC 822 consentendo il trasporto di dati arbitrari e multimediali senza modificare l'infrastruttura dei server SMTP intermedi.

#### Intestazioni MIME Generali

- `MIME-Version:` versione dello standard (tipicamente `1.0`).
- `Content-Description:` descrizione in chiaro del contenuto.
- `Content-ID:` identificatore univoco del segmento.
- `Content-Transfer-Encoding:` meccanismo di codifica impiegato per mappare i dati nel canale a 7 bit.
- `Content-Type:` tipologia del contenuto nella forma `tipo/sottotipo`.

#### Meccanismi di Codifica

- **7 bit / 8 bit / binary:** trasporto privo di modifiche, utilizzabile solo su canali trasparenti.
- **Quoted-Printable (RFC 2045):** ottimizzato per testo con rari caratteri speciali o accentati. I caratteri ASCII 33–126 restano invariati; i byte >127 vengono rappresentati da `=` seguito dal codice esadecimale (es. `è` in ISO-8859-1 diventa `=E 8`). Le righe sono limitate a 76 caratteri, con l'uso del carattere `=` a fine riga (_soft line break_) per le interruzioni fittizie.
- **Base 64 (RFC 2045):** impiegato per file binari e allegati. Raggruppa i dati in blocchi di 24 bit (3 byte) e li ricodifica in 4 caratteri da 6 bit presi da un alfabeto sicuro di 64 caratteri (`A-Z`, `a-z`, `0-9`, `+`, `/`), con `=` usato come padding. Produce righe troncate a 76 caratteri e introduce un **overhead dimensionale del 33%** (rapporto 4:3).

#### Classificazione dei MIME-Types Principali

|   |   |   |
|---|---|---|
|Tipo Principale|Sottotipi Notevoli|Significato e Riferimenti RFC|
|`text`|`plain`, `richtext`, `html`, `xml`, `sgml`|Informazioni testuali formattate o grezze (RFC 2046, 2854, 3023)|
|`image`|`gif`, `jpeg`, `png`|Immagini raster statiche (RFC 2045, 2046)|
|`audio`|`basic`, `mpeg`|Flussi audio digitali|
|`video`|`mpeg`, `quicktime`|Flussi video multimediali|
|`application`|`octet-stream`, `postscript`, `pdf`|Dati binari generici da elaborare esternamente|
|`message`|`rfc 822`, `partial`, `external-body`|Messaggio email incapsulato o frammentato|
|`multipart`|`mixed`, `alternative`, `parallel`, `digest`|Contenitore di parti multiple delimitate da una stringa sentinella (_boundary_)|

### 4. Il Protocollo SMTP (Simple Mail Transfer Protocol - Lezione 14)

Il protocollo SMTP (RFC 821, aggiornato da RFC 2821 e RFC 5321) gestisce il trasferimento affidabile dei messaggi su connessioni TCP. La porta di ascolto standard per il traffico server-to-server è la **25**, mentre la porta per la sottomissione dei messaggi dai client (_submission_) è la **587**.

SMTP instaura un canale bidirezionale tra due Interprocess Communication Environments (IPCE). Il dialogo è a passi bloccanti: il client invia un comando testuale e attende la risposta numerica a tre cifre del server prima di procedere.

#### Sintassi dei Comandi SMTP Principali

|   |   |   |
|---|---|---|
|Comando|Sintassi|Funzione Operativa|
|`HELO` / `EHLO`|`HELO <domain> <CRLF>`|Identifica il client e avvia la sessione|
|`MAIL`|`MAIL FROM:<reverse-path> <CRLF>`|Inizia la transazione indicando il mittente (percorso di ritorno/bounce)|
|`RCPT`|`RCPT TO:<forward-path> <CRLF>`|Identifica un destinatario (può essere ripetuto per più destinatari)|
|`DATA`|`DATA <CRLF>`|Avvia l'immissione del corpo del messaggio, terminata da `<CRLF>.<CRLF>`|
|`RSET`|`RSET <CRLF>`|Abortisce la transazione corrente senza chiudere la connessione|
|`VRFY`|`VRFY <string> <CRLF>`|Verifica l'esistenza di un utente o casella di posta|
|`EXPN`|`EXPN <string> <CRLF>`|Espande un alias o una lista di distribuzione mostrando gli indirizzi reali|
|`NOOP` / `HELP`|`NOOP <CRLF>`|Non esegue alcuna operazione / Richiede informazioni di aiuto|
|`QUIT`|`QUIT <CRLF>`|Chiude la sessione di trasmissione|

#### Codici di Risposta Numerici SMTP

Le risposte si articolano in classi definite dalla prima cifra:

- `2 xx`: Completamento con successo (es. `220 Service ready`, `221 Closing channel`, `250 OK`, `251 User not local; will forward`).
- `3 xx`: Errore intermedio/Azione ulteriore richiesta (es. `354 Start mail input; end with <CRLF>.<CRLF>`).
- `4 xx`: Errore temporaneo (es. `421 Service not available`, `450 Mailbox busy`, `451 Error in processing`, `452 Insufficient storage`).
- `5 xx`: Errore permanente (es. `500 Syntax error`, `501 Syntax error in parameters`, `502 Command not implemented`, `503 Bad sequence`, `550 Mailbox not found/No access`, `551 User not local; please try...`, `552 Storage exceeded`, `553 Mailbox name not allowed`, `554 Transaction failed`).

#### Ordine della sessione e gestione dei destinatari

La sessione inizia con `HELO` (o `EHLO`). Ogni transazione segue l'ordine `MAIL FROM`, uno o più `RCPT TO`, `DATA`; il server risponde `354` prima di ricevere il messaggio e `250` dopo averlo accettato, quando la trasmissione termina con `<CRLF>.<CRLF>`. Un destinatario rifiutato non impedisce di aggiungerne altri: nell'esempio, il server rifiuta un `RCPT TO` con `550`, ma accetta i successivi. `RSET` annulla la transazione senza chiudere la connessione; `QUIT` termina la sessione. `VRFY` interroga il server su un utente e può indicare che l'utente è inoltrato altrove (`251`), inesistente (`550`), non locale con indirizzo alternativo (`551`) o ambiguo (`553`). `EXPN` richiede l'espansione di un alias o di una lista; il server può negarla (`550 Access Denied`). Queste interrogazioni dipendono dalla configurazione del server.

Una notifica di mancata consegna è un nuovo messaggio SMTP indirizzato al mittente, con i dettagli dell'errore (per esempio `550 No Such User`). Nell'esempio della lezione la notifica usa `MAIL FROM:<>`, cioè un mittente di busta vuoto.

#### Esempio Completo di Transazione SMTP

```text
R: 220 mail.unipg.it Simple Mail Transfer Service Ready
S: HELO alpha.ing.unipg.it
R: 250 mail.unipg.it
S: MAIL FROM:<studente@alpha.ing.unipg.it>
R: 250 OK
S: RCPT TO:<docente@unipg.it>
R: 250 OK
S: DATA
R: 354 Start mail input; end with <CRLF>.<CRLF>
S: From: studente@alpha.ing.unipg.it
S: To: docente@unipg.it
S: Subject: Ricevimento
S: 
S: Buongiorno professore, confermo la presenza al ricevimento.
S: <CRLF>.<CRLF>
R: 250 OK
S: QUIT
R: 221 mail.unipg.it Service closing transmission channel
```

### 5. Meccanismi di Autenticazione dei Server Mail

Poiché SMTP non autentica nativamente la busta ed il mittente dichiarato in `MAIL FROM:`, sono stati introdotti tre protocolli coordinati via DNS (record `TXT`) per impedire lo spoofing:

- **SPF (Sender Policy Framework):** il dominio pubblica l'elenco degli IP autorizzati a inviare posta per suo conto. Il server ricevente confronta l'IP della connessione TCP con tale record.
- **DKIM (DomainKeys Identified Mail):** il server mittente firma digitalmente gli header ed il corpo del messaggio con la propria chiave privata; il ricevente estrae la chiave pubblica dal DNS e verifica l'integrità.
- **DMARC (Domain-based Message Authentication, Reporting and Conformance):** unifica SPF e DKIM imponendo l'allineamento dei domini. Consente al proprietario del dominio di definire la politica in caso di fallimento dei controlli (`none`, `quarantine`, `reject`) e di ricevere report statistici.

### 6. Protocolli di Accesso alle Caselle: POP 3 e IMAP 4

#### POP 3 (Post Office Protocol version 3)

Definito in RFC 1225 e RFC 1939, POP 3 consente al client di prelevare i messaggi dal server remoto su porta TCP **110** (o porta **995** in POP 3 S cifrato con SSL/TLS). POP 3 adotta un modello operativo basato sul download locale e la successiva cancellazione dal server.

La sessione POP 3 attraversa tre stadi fondamentali:

1. **AUTHORIZATION:** il client invia le credenziali (`USER`, `PASS` in chiaro).
2. **TRANSACTION:** il client interroga ed estrae i messaggi tramite i comandi:
    - `STAT`: restituisce il numero totale dei messaggi e la dimensione complessiva in byte.
    - `LIST [msg]`: elenca gli identificatori ed i byte dei messaggi.
    - `RETR msg`: scarica l'intero messaggio selezionato.
    - `DELE msg`: marca il messaggio per l'eliminazione.
    - `LAST`: indica l'ID dell'ultimo messaggio acceduto.
    - `RSET`: annulla le marcature di cancellazione.
3. **UPDATE:** con il comando `QUIT`, il server elimina definitivamente i messaggi marcati `DELE` e chiude la connessione. Le risposte del server iniziano con `+OK` (esito positivo) o `-ERR` (esito negativo).

#### IMAP 4 (Internet Message Access Protocol version 4)

Definito in RFC 2060, IMAP 4 consente l'accesso dinamico mantenendo i messaggi e le cartelle strutturate direttamente sul server remoto. Opera su porta TCP **143** (o **993** per IMAPS).

IMAP 4 sincronizza lo stato della mailbox tra più dispositivi contemporanei mediante l'uso dei _System Flags_:

- `\Seen`: messaggio letto.
- `\Answered`: messaggio a cui si è risposto.
- `\Flagged`: messaggio contrassegnato per attenzione speciale.
- `\Deleted`: messaggio marcato per la rimozione finale via `EXPUNGE`.
- `\Draft`: messaggio in fase di composizione (bozza).
- `\Recent`: messaggio giunto di recente. Questo flag viene notificato alla prima sessione che accede alla casella e non può essere alterato dal client.

Gli stati della sessione IMAP 4 comprendono: _Non Autenticato_ (autenticazione via `LOGIN` o `AUTHENTICATE Kerberos`), _Autenticato_ (selezione mailbox via `SELECT` o `EXAMINE` in sola lettura) e _Selezionato_ (manipolazione messaggi e ricerche complesse tramite chiavi quali `ALL`, `UNSEEN`, `NEW`, `FLAGGED`, `SUBJECT`, `SINCE`, `UID`).

#### Confronto Tecnico POP 3 vs IMAP 4

|   |   |   |
|---|---|---|
|Proprietà Funzionale|POP 3 (Post Office Protocol v 3)|IMAP 4 (Internet Message Access Protocol v 4)|
|**Porta Standard (Cifrata)**|110 (995 POP 3 S)|143 (993 IMAPS)|
|**Modello Operativo**|Download e locale storage (off-line)|Gestione e memorizzazione sul server (on-line/sincronizzato)|
|**Sincronizzazione Multi-device**|Non supportata (rischio disallineamenti)|Nativa e bidirezionale per messaggi e flag di stato|
|**Gestione Cartelle**|Esclusivamente locale sul MUA client|Cartelle e sottocartelle gestite sul server remoto|
|**Efficienza di Rete**|Scarica l'intero messaggio (compresi allegati)|Recupero selettivo (header, parti MIME, ricerche lato server)|

### 7. Sicurezza e Crittografia della Posta: PGP e GnuPG

La protezione della riservatezza e dell'autenticità dei messaggi è affidata a sistemi di crittografia a chiave pubblica basati sullo standard OpenPGP (RFC 4880), sviluppato originariamente da Phil Zimmermann in PGP e implementato nel software libero **GnuPG (GPG)** sotto licenza GPL.

#### Architettura della Cifratura Ibrida

PGP/GnuPG combina la velocità della crittografia simmetrica con la gestione delle chiavi della crittografia asimmetrica:

1. **Firma Digitale (Mittente):** viene calcolato l'hash del messaggio (algoritmi MD 5, SHA-1 o SHA-256) e cifrato con la **chiave privata del mittente**. Il ricevente applicherà la chiave pubblica del mittente per verificare l'autenticità.
2. **Cifratura del Messaggio:**
    - Viene generata una chiave simmetrica monouso (_session key_) casuale basata sui movimenti dell'hardware/mouse.
    - Il testo in chiaro e la firma vengono compressi con l'algoritmo ZIP (Ziv-Lempel) e cifrati con la _session key_ mediante un algoritmo simmetrico (IDEA o AES).
    - La _session key_ viene a sua volta cifrata con la **chiave pubblica del destinatario** e allegata al messaggio.
    - L'intero blocco viene codificato in ASCII con Base 64 per garantire il trasporto sicuro via MIME.
3. **Decifratura (Destinatario):** il destinatario usa la propria **chiave privata** per decifrare la _session key_ e, successivamente, decifra il testo con la chiave simmetrica ottenuta.

#### Gestione delle Chiavi e Web of Trust

Le chiavi dell'utente sono memorizzate in due portachiavi locali:

- `pubring`: raccoglie le chiavi pubbliche dei corrispondenti noti.
- `privring`: custodisce le chiavi private dell'utente, protette da una _passphrase_.

Per validare la genuinità delle chiavi pubbliche in assenza di una CA gerarchica, OpenPGP impiega il **Web of Trust (WoT)**, una rete decentralizzata di fiducia in cui gli utenti firmano reciprocamente le chiavi pubbliche per attestarne l'appartenenza.

#### Aspetti Legali e Politici

Sviluppato nei primi anni '90, PGP è stato al centro di storiche battaglie legali dovute alle restrittive leggi statunitensi sull'esportazione della crittografia e alle controversie sul brevetto RSA. La regolamentazione internazionale ha poi visto la firma dell'**Accordo di Wassenaar**, mentre l'esistenza di reti di sorveglianza di massa (come _Echelon_) ha spinto la comunità scientifica verso la promozione del software crittografico libero.

## PARTE II: Trasmissione Dati, Modulazione, Codifica e Reti di Accesso (Lezioni 6-10)

### 8. Lezione 6: Codifica PCM, Campionamento e Modulazioni Digitali Fondamentali

#### Codifica PCM (Pulse Code Modulation)

La codifica PCM è il metodo standard per convertire segnali analogici (es. voce) in flussi digitali tramite tre fasi sequenziali:

1. **Campionamento:** misurazione dell'ampiezza del segnale ad intervalli temporali regolari $T_c = 1/f_c$.
2. **Quantizzazione:** approssimazione del valore analogico continuo al livello discreto più vicino in un insieme finito di $M = 2^n$ livelli.
3. **Codifica:** conversione del valore quantizzato in una sequenza binaria a $n$ bit.

#### Teorema del Campionamento di Nyquist-Shannon

Il teorema stabilisce che un segnale con frequenza massima $f_{\max}$ può essere ricostruito idealmente se la frequenza di campionamento soddisfa $f_c \ge 2f_{\max}$.

Nelle reti telefoniche PSTN, la banda vocale è limitata tra 300 Hz e 3400 Hz ($f_{\max}=3{,}4\,\text{kHz}$). La frequenza di campionamento standard è fissata a $f_c=8000\,\text{Hz}=8\,\text{kHz}$, quindi $T_c=1/f_c=1/8000=125\,\mu\text{s}$. È un valore superiore al minimo teorico $2 \times 3{,}4=6{,}8\,\text{kHz}$.

#### Quantizzazione Uniforme e Non Uniforme

Nei sistemi uniformi, l'ampiezza di ciascun intervallo è costante e pari a $q = V_{pp}/M$, con errore di quantizzazione avente varianza pari a $q^2/12$. Nella realtà si adotta una quantizzazione logaritmica (compressione A-law in Europa, $\mu$-law negli USA), che garantisce un rapporto segnale/rumore di quantizzazione costante per tutte le ampiezze. L'adozione di 8 bit per campione ($M = 256$ livelli) rende l'errore di quantizzazione impercettibile all'orecchio umano.

#### Struttura del PCM Telefonico Europeo a 32 Canali (E-1)

Il sistema PCM europeo multipla su base TDM 32 canali da 8 bit ciascuno:

- Canale 0: riservato al sincronismo di trama.
- Canali 1–15 e 17–31: 30 canali vocali utili.
- Canale 16: riservato alla segnalazione d'utente e di rete.

Con 8000 trame al secondo e 32 canali a 8 bit per trama, la velocità complessiva del flusso **E-1 (primo ordine gerarchico)** è: $R_b=32 \times 8 \times 8000=2\,048\,000\,\text{bit/s}=2{,}048\,\text{Mbit/s}$

I raggruppamenti superiori comprendono supergruppi da 120 canali (4 flussi E-1, secondo ordine = 8,448 Mbit/s), 480, 1920 e 7680 canali.

#### Modulazioni Digitali di Base

- **ASK (Amplitude-Shift Keying):** varia l'ampiezza della portante in funzione del bit. Nel caso binario **OOK (On-Off Keying)**, lo '0' corrisponde ad ampiezza nulla e l' '1' all'ampiezza nominale. Molto sensibile al rumore.
- **FSK (Frequency-Shift Keying):** assegna due frequenze distinte $f_A$ ed $f_B$ ai simboli '1' e '0'. Richiede continuità di fase per consentire la demodulazione. Utilizzata nei modem fonici V.21/V.23 e nei sistemi GSM.
- **PSK (Phase-Shift Keying) / BPSK (2-PSK):** varia la fase della portante mantenendo ampiezza e frequenza costanti. Nella BPSK si impiegano le fasi opposte $0^\circ$ (per '1') e $180^\circ$ (per '0').
- **4-PSK (QPSK - Quadrature PSK):** raggruppa i bit a coppie (_dibit_) dividendo il flusso su due portanti in quadratura (sfasate di $90^\circ$). Il segnale risultante assume quattro fasi distinte ($45^\circ$, $135^\circ$, $225^\circ$, $315^\circ$), dimezzando la velocità di modulazione (baud) a parità di bps.

#### Diagrammi a Costellazione, Vettore Errore ed EVM

Nei sistemi di modulazione numerica in quadratura, il segnale è rappresentato sul piano cartesiano IQ (_In-phase_ e _Quadrature_).

- **Vettore Errore:** vettore che congiunge la posizione teorica del punto di costellazione con la posizione reale campionata dal ricevitore, a causa di rumore e distorsioni.
- **EVM (Error Vector Magnitude):** espresso in percentuale (%) come valore quadratico medio dell'errore rispetto al segnale ideale, oppure espresso in dB (rapporto di potenza): $\text{EVM}_{\text{dB}}=10 \log_{10}\left(\frac{P_{\text{errore}}}{P_{\text{ideale}}}\right)$. *Regola di interpretazione:* valori percentuali minori indicano segnali migliori (5% è migliore di 10%); valori in dB più negativi indicano segnali di qualità superiore ($-20\,\text{dB}$ è migliore di $-10\,\text{dB}$).

### 9. Lezione 7: Analisi EVM, Modulazioni Avanzate (DPSK, QAM, Trellis), Alterazioni del Canale e Limiti di Velocità

#### Misura dell'EVM e Strumentazione

La misura viene effettuata tramite analizzatori vettoriali di segnale o oscilloscopi dotati di software dedicati che demodulano il segnale, ricostruiscono matematicamente la costellazione ideale e calcolano il segnale differenza nei domini del tempo e della frequenza.

#### Modulazione Differenziale DPSK

Per evitare la complessità di recuperare la fase assoluta di riferimento ($0^\circ$) al ricevitore, la modulazione **DPSK (Differential PSK)** codifica l'informazione nei **salti di fase** tra simboli consecutivi. Nella 4-DPSK la mappatura dei dibit corrisponde a:

- $00 \implies \Delta\Phi=0^\circ$
- $01 \implies \Delta\Phi=90^\circ$
- $10 \implies \Delta\Phi=180^\circ$
- $11 \implies \Delta\Phi=-90^\circ$ (o $+270^\circ$)

#### Modulazione QAM (Quadrature Amplitude Modulation)

La QAM combina le modulazioni ASK e PSK facendo variare simultaneamente ampiezza e fase della portante tramite la somma in quadratura di due onde portanti sfasate di $90^\circ$.

- **16-QAM:** organizza i dati in _quadribit_ (4 bit). I tre bit meno significativi determinano il salto di fase tra 8 valori (secondo lo standard V.29), mentre il primo bit seleziona l'ampiezza della portante.
- **64-QAM:** costellazione bidimensionale a 64 punti (prodotto di due modulazioni PAM a 8 livelli in quadratura), largamente impiegata nei modem ADSL.

#### Codifica Trellis (TCM - Trellis Coded Modulation)

La codifica Trellis introduce memoria nella modulazione binaria tramite una macchina a stati finiti (diagramma a traliccio). Aggiungendo ridondanza convoluzionale, TCM consente di aumentare la cardinalità della costellazione senza incrementare la probabilità d'errore del simbolo.

#### Alterazioni del Segnale

1. **Attenuazione:** perdita di potenza del segnale lungo il canale. Misurata in decibel: $G_{\text{dB}}=10 \log_{10}\left(\frac{P_{\text{out}}}{P_{\text{in}}}\right)$. Se si vuole esprimere l’attenuazione come perdita positiva, si inverte il rapporto: $A_{\text{dB}}=10 \log_{10}\left(\frac{P_{\text{in}}}{P_{\text{out}}}\right)$. A parità di impedenza, si può usare anche $20 \log_{10}(V_{\text{out}}/V_{\text{in}})$ per il guadagno (o invertire il rapporto per l’attenuazione).
2. **Distorsione:** alterazione della forma d'onda causata da ritardi di propagazione differenziali alle diverse frequenze componente del segnale.
3. **Rumore e Rapporto Segnale/Rumore (SNR):** insieme di segnali indesiderati sovrapposti al segnale utile (es. rumore termico). Il rapporto SNR misura la qualità del canale: $\text{SNR}_{\text{dB}}=10 \log_{10}\left(\frac{P_{\text{segnale}}}{P_{\text{rumore}}}\right)$
4. **Interferenza Intersimbolica (ISI):** sovrapposizione tra impulsi adiacenti causata dalla banda limitata del canale, che arrotonda i segnali rettangolari.

#### Limiti di Velocità: Teoremi di Nyquist e Shannon

- **Teorema di Nyquist (Canale Ideale Privo di Rumore):** fissa la massima velocità teorica di trasmissione ($C_{\max}$) in funzione della larghezza di banda $B$ e del numero di livelli discreti di tensione $V$: $C_{\max}=2B\log_2(V)$
- **Teorema di Shannon (Canale Reale Affetto da Rumore):** stabilisce la massima capacità di informazione trasportabile in presenza di rumore bianco gaussiano: $C=B\log_2\left(1+\frac{S}{N}\right)$

#### Esempio Numerico Integrato

Consideriamo un canale telefonico con banda compresa tra 300 Hz e 3400 Hz ($B=3100\,\text{Hz}$) e un rapporto segnale/rumore $\text{SNR}=36\,\text{dB}$.

1. Convertiamo l'SNR da dB in rapporto lineare: $\text{SNR}_{\text{dB}}=36 \implies \frac{S}{N}=10^{36/10}=10^{3{,}6}\approx3981$
2. Calcoliamo la massima capacità teorica di Shannon: $C=3100 \times \log_2(1+3981)=3100 \times \log_2(3982)\approx3100 \times 11{,}959=37\,073\,\text{bit/s}$
3. Determiniamo il numero di livelli $V$ necessari applicando la formula di Nyquist ponendo $C_{\max}=C$: $37\,073=2 \times 3100 \times \log_2(V) \implies \log_2(V)=\frac{37\,073}{6200}\approx5{,}98 \implies V\approx2^6=64$ livelli

### 10. Lezione 8: Prestazioni di Rete, Codifica di Linea, Trasmissione a Blocchi e Controllo degli Errori

#### Throughput, Latenza e Jitter

Per distinguere le misure: il throughput dice quanti bit utili arrivano davvero nell’unità di tempo; la latenza dice quanto tempo impiega un pacchetto; il jitter dice quanto varia quel tempo da un pacchetto al successivo.

- **Throughput:** velocità effettiva con cui i dati utili attraversano la rete reale (bit/s).
- **Latenza:** tempo totale necessario ad un messaggio per giungere a destinazione. È la somma di quattro componenti; in formula, $T_{\text{tot}}=T_{\text{prop}}+T_{\text{trasm}}+T_{\text{inoltro}}+T_{\text{attesa}}$:
    - _Tempo di propagazione:_ tempo di transito del segnale nel mezzo fisico.
    - _Tempo di trasmissione:_ tempo di immissione del messaggio sulla linea ($\text{dimensione messaggio}/\text{velocità trasmissiva}$).
    - _Tempo di inoltro:_ tempo impiegato dagli apparati di rete (router/switch) per elaborare l'header.
    - _Tempo di attesa:_ tempo trascorso nelle code di attesa dei buffer di rete.
- **Jitter:** variabilità statistica del ritardo di trasmissione tra pacchetti consecutivi.

> [!example]
> Un trasferimento può avere throughput alto ma latenza alta: una volta iniziato, i dati arrivano rapidamente, ma il primo pacchetto impiega molto a raggiungere la destinazione. Se i pacchetti successivi arrivano con ritardi molto diversi, aumenta anche il jitter.

#### Velocità di Modulazione (Baud) vs Velocità di Trasmissione (bps)

- **Velocità di Modulazione (Baud Rate):** numero di simboli/variazioni di stato trasmessi al secondo.
- **Velocità di Trasmissione (Bit Rate, bps):** numero di bit informativi trasmessi al secondo.

La relazione fondamentale è $R_b=R_s \times \log_2(n)$, dove $R_b$ è il bit rate, $R_s$ il baud rate e $n$ il numero di simboli distinguibili. Per ogni simbolo si trasmettono $\log_2(n)$ bit. Ad esempio, una modulazione 16-QAM ($n=16 \implies \log_2(16)=4$ bit/simbolo) operante a 9600 bps corrisponde a una velocità di modulazione di $9600/4=2400\,\text{baud}$.

#### Schemi di Controllo Trasmissione: Asincrona vs Sincrona

- **Trasmissione Asincrona:** non richiede un clock condiviso. La linea in idle invia '1'. Ogni carattere è delimitato da un bit di _Start_ (0) per sincronizzare il ricevitore e da 1 o più bit di _Stop_ (1). L'overhead dovuto ai bit di controllo incide fino al **30%** sulla banda totale.
- **Trasmissione Sincrona:** i bit vengono inviati in blocchi continui (_trame_). Il sincronismo di bit viene estratto dal segnale tramite circuiti ad aggancio di fase **PLL (Phase-Locked Loop)**, mentre il sincronismo di carattere/trama è garantito da sequenze speciali di sincronismo (caratteri `SYN`).

#### Codifiche di Canale (Line Encoding)

La codifica di linea trasforma i bit in livelli o transizioni elettriche sul mezzo. La scelta influenza sincronizzazione, banda occupata e componente continua: una codifica può essere semplice ma rendere difficile al ricevitore capire dove finisce un bit e inizia il successivo.

- **NRZ (Not Return to Zero):** '1' = livello alto, '0' = livello basso. Semplice ed efficiente, ma perde la sincronizzazione in presenza di lunghe sequenze di '0' o '1' consecutivi.
- **RZ (Return to Zero):** il segnale torna sempre a zero a metà dell'intervallo di bit. Richiede un clock a frequenza doppia e tre livelli di tensione, riducendo la tolleranza al rumore.
- **Manchester:** divide il periodo di bit in due parti, introducendo una transizione a metà intervallo: '0' = transizione basso-alto; '1' = transizione alto-basso. Garantisce la sincronizzazione continua e ha valore medio nullo (assenza di componente continua), ma raddoppia la banda richiesta. Usata nelle LAN Ethernet.
- **AMI (Alternate Mark Inversion):** codifica a 3 livelli (+V, 0, -V). Lo '0' è rappresentato da tensione nulla, mentre l' '1' viene codificato alternando i valori +V e -V. Usato nel PCM americano.
- **Scrambling e Codifica 2 B 1 Q:** lo scrambling mescola i bit tramite registri a scorrimento a riciclo per eliminare le componenti continue. La codifica **2 B 1 Q (Two Binary, One Quaternary)** mappa gruppi di 2 bit in uno di 4 livelli di tensione senza aggiungere ridondanza. Largamente usata in ISDN (accesso base) e HDSL.

> [!info] In altre parole:
> Con una lunga sequenza di bit uguali, NRZ mantiene un livello costante e il ricevitore può perdere il ritmo dei bit. Manchester forza una transizione a metà di ogni bit e aiuta a mantenere il sincronismo, ma richiede più banda.

#### Trasmissione Orientata al Carattere vs Orientata al Bit

- **Orientata al Carattere:** adatta per testo ASCII. Usa caratteri di controllo `SYN` per la sincronizzazione, `STX` (Start of Text) ed `ETX` (End of Text) per delimitare le trame. Per garantire la trasparenza dei dati binari che potrebbero simulare un `ETX`, si usa il **byte stuffing**, anteponendo il carattere di escape `DLE` (Data Link Escape) e raddoppiando ogni `DLE` presente nei dati.
- **Orientata al Bit:** indipendente dalla struttura a byte. Usa il flag byte `01111110` (0 x 7 E) come delimitatore di trama e `01111111` come stato di idle. La trasparenza è garantita dal **bit stuffing**: il trasmettitore inserisce automaticamente uno '0' dopo ogni sequenza di cinque '1' consecutivi nei dati; il ricevitore rimuove ogni '0' preceduto da cinque '1'.

#### Controllo e Rilevamento degli Errori

Questi metodi aggiungono ridondanza per accorgersi delle alterazioni: rilevare un errore significa sapere che il blocco è probabilmente corrotto, non ricostruire automaticamente il dato originale. La parità controlla gruppi di bit; il CRC usa una divisione polinomiale in aritmetica modulo 2.

I disturbi sul canale generano tre tipologie di errore: _Single-bit_ (singolo bit alterato), _Multiple-bit_ (più bit non consecutivi) e _Burst_ (raffica di bit consecutivi alterati).

Tecniche di ridondanza per il rilevamento:

1. **VRC (Vertical Redundancy Check):** parità verticale su singolo carattere. Aggiunge un bit di parità (pari o dispari). Non rileva un numero pari di bit alterati: le inversioni possono compensarsi e lasciare invariata la parità.
2. **LRC (Longitudinal Redundancy Check):** parità bidimensionale applicata ai blocchi di byte. Controlla la parità anche lungo le colonne del blocco, quindi può rilevare alcune combinazioni di errori che sfuggono al VRC; resta vulnerabile quando gli errori si compensano su righe e colonne.
3. **CRC (Cyclic Redundancy Check):** algoritmo polinomiale ad alta efficienza orientato ai bit.
    - Una sequenza di k bit viene rappresentata dai coefficienti di un polinomio $M(x)$ di grado $k-1$.
    - Dato un polinomio generatore $G(x)$ di grado $r$ noto a trasmettitore e ricevitore, si moltiplica $M(x)$ per $x^r$ (aggiungendo $r$ zeri in coda).
    - Si esegue la divisione in aritmetica modulo 2 tra $x^rM(x)$ e $G(x)$: $x^rM(x)=G(x)Q(x)+R(x)$
    - Il resto $R(x)$ costituisce il _checksum_ a $r$ bit, che viene aggiunto ai dati. In aritmetica modulo 2 la trama inviata è $x^rM(x)+R(x)$, scelta in modo che sia divisibile per $G(x)$.
    - Il ricevitore divide il blocco per $G(x)$: se il resto è nullo, la trasmissione è corretta.

> [!info] Come leggere il controllo:
> Resto non nullo = il blocco non rispetta il CRC e viene segnalato come alterato. Resto nullo = il controllo non ha rilevato errori; non significa che sia matematicamente impossibile che un errore sia passato inosservato.

_Proprietà di_ _G(x)_ _ed Errori Burst:_

- Se il termine noto del polinomio generatore è $1$ (cioè $G(0)=1$), il CRC rileva tutti gli errori a bit singolo.
- Polinomi aventi $(x+1)$ come fattore rilevano tutti gli errori in numero dispari.
- Per raffiche d'errore di lunghezza $L$: se $L \le r$, il CRC rileva il **100%** degli errori a raffica; se $L=r+1$, la probabilità di mancato rilevamento è $1/2^{r-1}$; se $L>r+1$, la probabilità è $1/2^r$.

### 11. Lezione 9: Tecniche di Multiplazione, Modulazione per Modem e Interfacce Fisiche di Collegamento

#### Tecniche di Multiplazione

La multiplazione permette a più flussi di condividere lo stesso mezzo. FDM separa i flussi in frequenza, WDM applica lo stesso principio alle lunghezze d’onda della fibra, mentre TDM assegna loro turni temporali. In questo modo si capisce quale risorsa viene divisa: frequenza, lunghezza d’onda o tempo.

- **FDM (Frequency Division Multiplexing):** suddivide la banda del canale analogico in sottobande di frequenza separate da intervalli di guardia. Nel sistema telefonico analogico ogni canale vocale occupa 4 kHz (300–3400 Hz) modulati in SSB su portanti distanziate di 4 kHz (gruppi da 12 canali da 64 a 108 kHz, fino a 10800 canali).
- **WDM (Wavelength Division Multiplexing):** multiplazione ottica su fibra in cui segnali a diverse lunghezze d'onda traslano su un'unica fibra.
    - **DWDM (Dense WDM):** spaziatura strettissima tra canali (0,8 nm), fino a 16 o più lunghezze d'onda modulate in TDM con capacità superiori a **1 Tb/s**.
    - **CWDM (Coarse WDM):** spaziatura di 20 nm su 20 frequenze tra 1310 nm e 1610 nm per reti metropolitane fino a 60 km. Usato ad es. in Ethernet 10 GBase-LX 4 (4 lunghezze d'onda a 3,125 Gbps).
- **EDFA (Erbium-Doped Fiber Amplifier):** amplificatore ottico in fibra drogata ad erbio che amplifica direttamente il segnale WDM tramite pompaggio laser ed emissione stimolata di fotoni, senza conversione ottico-elettrica.
- **TDM (Time Division Multiplexing):** ripartizione temporale del canale su flussi digitali. Ogni flusso usa il mezzo nel proprio intervallo di tempo.
    - _TDM Sincrono:_ assegna slot temporali fissi a ciascun canale, anche se privo di dati da inviare; in quel caso lo slot resta vuoto e la banda è sprecata.
    - _TDM Statistico:_ assegna gli slot solo ai canali con dati in coda, sfruttando quelli che nel TDM sincrono resterebbero vuoti. Poiché gli slot non hanno più una posizione fissa per ciascun flusso, l’header indica a quale canale appartengono i dati.

> [!example]
> Se il canale A non ha dati da inviare in un certo istante, nel TDM sincrono il suo slot resta inutilizzato. Nel TDM statistico quello slot può essere assegnato al canale B, che ha dati in coda; l’intestazione permette al ricevitore di capire che quei dati sono di B.

#### Evoluzione dei Modem in Banda Fonica (DCE)

Il DTE è il terminale che produce o usa i dati; il DCE è l’apparato che li adatta al mezzo trasmissivo. Il modem svolge la conversione tra bit del DTE e segnale analogico adatto alla linea telefonica. Con l’aumento del bit rate, si passa da FSK a PSK/DPSK e poi a QAM, che codifica più bit in ogni simbolo.

- **Bassa velocità ($\le 1200\,\text{bps}$):** modulazione FSK (standard ITU **V.21** a 300 bps full-duplex e **V.23** a 1200/75 bps).
- **Media velocità ($4800\,\text{bps}$):** modulazione PSK/DPSK.
- **Alta velocità ($\ge 9600\,\text{bps}$):** modulazione QAM.

#### Standard per Modem Fonici Avanzati

|   |   |   |   |
|---|---|---|---|
|Standard ITU|Velocità (bps)|Modulazione|Caratteristiche Tecniche Chiave|
|**V.29**|9600 bps|16-QAM|Quadribit su linee dedicate a 4 fili, portante a 1700 Hz|
|**V.32**|9600 bps|QAM / TCM|Full-duplex su 2 fili a 2400 baud, **Codifica Trellis (TCM 32 stadi)** e **Soppressione dell'eco**|
|**V.34 / V.34 bis**|28,8 / 33,6 kbps|QAM Avanzata|Codifica non lineare, codifica multidimensionale, sfruttamento completo dei bordi di banda|
|**V.90**|56 kbps (down) / 33,6 kbps (up)|Asimmetrico (PCM / QAM)|Sfrutta la connessione digitale dell'ISP eliminando il rumore di quantizzazione in downstream|
|**V.92**|48 kbps (up) / 56 kbps (down)|PCM Adattativo|Quick Connect (10 s), Modem-on-Hold (16 min), modulazione adattativa con FEC/ARQ|

#### ADSL (Asymmetrical Digital Subscriber Line)

ADSL è asimmetrica perché riserva più capacità al download che all’upload. DMT divide la banda in molte sottoportanti: ciascuna può trasportare una parte dei dati, così le condizioni sfavorevoli su una frequenza non bloccano necessariamente tutte le altre. Le frequenze basse restano dedicate alla telefonia POTS, mentre le frequenze superiori trasportano i dati.

L'ADSL sfrutta l'ampia banda del doppino in rame escludendo i filtri a 4 kHz della centrale.

- **Modulazione DMT (Discrete MultiTone):** suddivide la banda tra 26 kHz e 1,1 MHz in **256 sottoportanti** indipendenti distanziate di 4,3125 kHz.
- **Ripartizione della Banda:**
    - $0$–$4\,\text{kHz}$: telefonia tradizionale analogica (POTS).
    - $26$–$138\,\text{kHz}$: banda di Upstream (32 o 64 sottoportanti).
    - $138\,\text{kHz}$–$1{,}1\,\text{MHz}$: banda di Downstream.
- **Standard:** ANSI T 1.413 Issue 1/2 e protocollo di Livello 1 per reti ATM (ATM Forum).

#### Interfacce Fisiche di Collegamento

Queste interfacce descrivono come il computer (DTE) comunica con una periferica o con un apparato di comunicazione (DCE). Centronics trasferisce più bit in parallelo; RS-232, USB e IEEE 1394 sono seriali, ma differiscono per segnali di controllo, velocità, distanze e modalità di condivisione del bus.

1. **Interfaccia Parallela Centronics:**
    - Collegamento a 8 bit asincrono monodirezionale per stampanti via connettore DB-25 femmina.
    - Gestisce fino a 3 porte (LPT 1, LPT 2, LPT 3) con indirizzi I/O contigui (es. LPT 1 su IRQ 7): Registro Dati (888, 8 bit out), Registro Stato (889, 5 bit in: occupata, carta esaurita, errore), Registro Controllo (890, 4 bit out).
2. **Interfaccia Seriale RS-232 / ITU V.24:**
    - Connettori DB-25 e DE-9 (DB-9). Il DTE usa le linee di controllo per coordinarsi con il DCE: `RTS` segnala la richiesta di trasmissione e `CTS` indica che il DCE è pronto. Circuiti principali: `C 101` (Massa protezione FG), `C 102` (Massa segnali GND), `C 103` (TxD), `C 104` (RxD), `C 105` (RTS), `C 106` (CTS), `C 107` (DSR), `C 108` (DTR), `C 109` (DCD - Portante), `C 110` (CG - Qualità segnale), `C 111/C 112` (Selezione velocità), `C 113/C 114/C 115` (Clock Tx/Rx), `C 125` (RI - Ring Indicator).
3. **Interfaccia USB (Universal Serial Bus):**
    - Bus seriale Plug & Play ed Hot-swap con supporto ad Hub a stella (fino a 127 periferiche).
    - _USB 1.1:_ 12 Mbps. _USB 2.0:_ 480 Mbps (alimentazione 5 V, 500 mA per porta). _USB 3.0:_ 5 Gbps.
4. **Interfaccia IEEE 1394 (FireWire / i.LINK):**
    - Bus seriale ad altissima velocità ideato da Apple/Sony per flussi audio/video in tempo reale (isocroni ed asincroni).
    - _1394 a:_ portata 4,5 m fino a 400 Mbps. _1394 b Long Reach:_ fino a 100 m e velocità da 800 Mbps a 3,2 Gbps.
    - Connettori a 4 pin (senza alimentazione) o 6 pin (con alimentazione da 8 V a 30 V DC fino a 1,5 A).

### 12. Lezione 10: Trasmissione Differenziale RS 422, Reti di Accesso a Banda Larga, Architetture in Fibra e Gerarchie Digitali (PDH/SDH)

#### Interfaccia Seriale Differenziale RS 422

La RS-422 trasmette segnali digitali su **linee differenziali a coppia ritorta**, offrendo immunità ai disturbi di modo comune per velocità fino a **10 Mbit/s** e distanze fino a **1200 metri (4000 piedi)**. Il ricevitore legge la differenza tra i due fili, $V_A-V_B$: un disturbo che si aggiunge in modo simile a entrambi tende quindi a cancellarsi nel calcolo della differenza.

*Logica della tensione differenziale ($V_A-V_B$):*

- **Stato Logico '1' (Idle):** $V_A<V_B$ (tensione differenziale negativa).
- **Stato Logico '0':** $V_A>V_B$ (tensione differenziale positiva).

All'uscita del driver, la tensione differenziale $|V_A-V_B| \ge 4\,\text{V}$, con tensione di modo comune inferiore a $7\,\text{V}$. Al ricevitore basta una differenza di almeno $200\,\text{mV}$ per riconoscere lo stato logico. La configurazione industriale usa due coppie: una per trasmettere e una per ricevere, così la comunicazione è full-duplex.

> [!example]
> Se un disturbo aggiunge $0{,}5\,\text{V}$ a entrambi i fili, $V_A$ e $V_B$ aumentano della stessa quantità ma $V_A-V_B$ resta invariata. Il ricevitore può quindi distinguere il dato dal disturbo comune.

#### Struttura della Rete di Accesso in Rame (PSTN)

L'infrastruttura di accesso in rame tra la centrale locale e l'utente si articola in:

- **Rete Primaria:** cavi multicoppia (centinaia di doppini) tra la centrale e l'armadio ripartilinea stradale (_cabinet_).
- **Rete Secondaria:** cavi a decine di coppie tra l'armadio ed il distributore di chiostrina.
- **Raccordo Cliente (Cablaggio Verticale):** doppino singolo tra il distributore e la borchia utente.

#### Architetture di Accesso in Fibra Ottica (FTTx)

Le sigle indicano fin dove arriva la fibra; il tratto restante usa un altro mezzo. In FTTC la fibra termina all’armadio e il rame raggiunge l’utente; in FTTB termina nell’edificio; in FTTH raggiunge l’abitazione. Più la fibra arriva vicino all’utente, meno il collegamento dipende dal tratto in rame.

- **FTTC (Fiber To The Cabinet):** la fibra collega la centrale all'armadio stradale; il tratto finale verso l'utente resta in rame (VDSL 2/EVDSL).
- **FTTB (Fiber To The Building):** la fibra arriva alla centralina del condominio.
- **FTTH (Fiber To The Home):** la fibra ottica arriva direttamente all'interno dell'abitazione dell'utente. Componenti chiave: **OLT (Optical Line Termination)** in centrale, che collega la rete dell’operatore alla rete ottica passiva; **ONU (Optical Network Unit)** e **ONT (Optical Network Termination)** sono apparati terminali che convertono il segnale ottico per la rete dell’utente. In genere ONU indica l’unità di terminazione lato rete di accesso, ONT quella posta direttamente presso il cliente.

#### Topologie FTTH: AON vs PON

La differenza riguarda ciò che si trova tra centrale e utenti. AON usa apparati alimentati e collegamenti punto-punto; PON condivide la fibra su una struttura ad albero usando splitter passivi, senza apparati attivi lungo quel tratto. “Passivo” descrive quindi la rete esterna, non l’assenza di apparati alle estremità.

- **AON (Active Optical Network):** architettura punto-a-punto (P 2 P) in cui ogni utente dispone di una fibra dedicata collegata a switch attivi in centrale.
- **PON (Passive Optical Network):** architettura ad albero condivisa priva di componenti attivi sul percorso, che impiega **ripartitori ottici passivi (splitter)**. Evoluzioni: _EPON / GE-PON_ (Gigabit Ethernet PON), _GPON_ (Gigabit PON con ATM/GEM), _XG-PON_ (10 G asimmetrico) e _XGS-PON_ (10 G simmetrico).

#### Apparati di Centrale xDSL

Il percorso logico è: linee degli utenti → DSLAM, che le aggrega → BRAS, che gestisce l’accesso e instrada il traffico verso la rete dell’ISP. Il DSLAM lavora a livello 2, mentre il BRAS svolge il ruolo di accesso e instradamento verso la rete IP.

- **DSLAM (Digital Subscriber Line Access Multiplexer):** switch di Livello 2 OSI situato in centrale che aggrega centinaia di linee xDSL in un unico flusso ad alta velocità verso la rete IP/ATM.
- **BRAS (Broadband Remote Access Server):** consolida ed instrada il traffico dai DSLAM verso la rete dell'ISP.

#### Comunicazioni Mobili e DVB-H

- **DVB-H (Handheld):** standard per la TV digitale terrestre su dispositivi mobili alimentati a batteria tramite incapsulamento pacchetti IP.
- **Evoluzione Mobile:** 3 G (UMTS, HSPA) $\to$ 4 G (LTE - Long Term Evolution, sviluppato dal gruppo NGMN) $\to$ **5 G**: impiega le onde millimetriche (**mmWave**) divise tra _Core Band_ ($<6\,\text{GHz}$) ed _Extended Band_ (fino a $90\,\text{GHz}$), che garantiscono enormi larghezze di banda a fronte di un raggio di copertura ridotto delle celle.

#### Gerarchie Digitali di Multiplexing: PDH vs SDH

Entrambe aggregano più flussi digitali per trasportarli insieme. La differenza chiave è il sincronismo: nel PDH i clock sono quasi, ma non perfettamente, sincronizzati; nell’SDH la rete condivide un riferimento temporale. Questo rende più semplice estrarre un singolo flusso dall’SDH.

#### PDH (Plesiochronous Digital Hierarchy)

- Il blocco base è la trama **E-1 ($2{,}048\,\text{Mb/s}$)** prodotta dalla codifica PCM (30 canali vocali + 2 di controllo).
- Per aggregare più flussi in livelli superiori ($E_2=8{,}448\,\text{Mb/s}$, $E_3=34{,}368\,\text{Mb/s}$, $E_4=139{,}264\,\text{Mb/s}$), il multiplexer TDM inserisce bit di giustificazione (_dummy bits_). I bit aggiunti compensano le piccole differenze tra i clock dei flussi in ingresso; il ricevitore li riconosce e li scarta. Per questo, nel PDH un canale singolo si recupera disaggregando ogni livello intermedio.
- _Svantaggio strutturale del PDH:_ per estrarre o inserire un singolo canale a 64 kbps da un flusso ad alto ordine, è necessario disaggregare l'intera gerarchia passo-passo tramite una catena complessa di demultiplexer.

#### SDH (Synchronous Digital Hierarchy) e SONET

L'SDH risolve le limitazioni del PDH imponendo che **tutti gli elementi di rete siano sincronizzati da clock atomici centralizzati**.

- Utilizza trame sincrone (per esempio **STM-1 a $155{,}52\,\text{Mb/s}$**, STM-4 a $622\,\text{Mb/s}$, STM-16 a $2{,}5\,\text{Gb/s}$, STM-64 a $10\,\text{Gb/s}$ e velocità fino a $140\,\text{Gb/s}$). In Nord America risponde allo standard ANSI **SONET** (trame STS-1 / OC-3).
- Consente l'estrazione e l'inserimento diretto (_Drop & Insert_) di singoli canali tramite apparati **ADM (Add-Drop Multiplexer)** senza dover disaggregare l'intero flusso. In pratica, l'ADM individua il canale nella trama sincrona e lo sostituisce o lo preleva, mentre gli altri canali continuano a transitare.
- Integra ricchi canali di gestione e sovrastruttura (_Overhead_) per l'autoprotezione su anelli ottici reinstradabili. Evoluzione attuale verso **OTN (Optical Transport Network)**.

## Conclusioni e Sintesi Comparativa dei Livelli Fisico e Applicativo

L'analisi svolta evidenzia la stretta interdipendenza tra i livelli dell'architettura di rete:

1. **Dalla Modulazione al Trasporto Applicativo:** I limiti teorici imposti dalla fisica del canale (Shannon e Nyquist) e le tecniche di modulazione numerica (QAM, DMT, WDM) determinano la capacità grezza disponibile. Sopra tale livello, le codifiche di linea (Manchester, 2 B 1 Q) e i meccanismi di controllo errori (CRC) garantiscono l'integrità del bitstream.
2. **Dall'Accesso Broadband ai Servizi Asincroni:** L'evoluzione delle reti fisiche da doppino analogico a FTTH e gerarchie SDH/OTN ha consentito di erogare servizi applicativi complessi. Su tale infrastruttura, la posta elettronica (SMTP, POP 3, IMAP 4) garantisce lo scambio globale di messaggi, la cui sicurezza ed incensurabilità è assicurata a livello applicativo dai protocolli crittografici (SPF/DKIM/DMARC e PGP/GnuPG) e dai quadri normativi di validità legale (PEC).
