# World Wide Web, HTTP, Secure Web e NTP

## World Wide Web e ipermedialità

Il **World Wide Web (WWW)** è un'architettura software che consente di accedere a documenti collegati tra loro e distribuiti su migliaia di macchine nell'Internet globale. Il suo successo deriva dall'aver realizzato un'interfaccia grafica semplice e immediata per accedere ai servizi Internet, nascondendone le complessità specifiche.

* **Origini:** nasce al **CERN** (Ginevra, Svizzera) nel **1989** grazie a **Tim Berners-Lee** (unico servizio Internet nato in Europa).
* **Browser e W 3 C:**
  * **1993:** viene sviluppato **Mosaic**, il primo browser, presso l'NCSA (*National Center for Supercomputing Applications*).
  * **1994:** Marc Andreessen lascia l'NCSA e fonda **Netscape Corp.**
  * **1994:** CERN e MIT fondano il **World Wide Web Consortium (W 3 C, `http://www.w3.org`)** per coordinare lo sviluppo delle tecnologie Web, con Tim Berners-Lee come direttore.
* **Hypermedia (Ipermedialità):** evoluzione dei concetti di **ipertesto** (documenti collegati tramite *link* per navigare lo spazio informativo) e **multimedialità** (integrazione di suoni, immagini, filmati). Indica la multimedialità distribuita su Internet e accessibile via *hyperlink*, fondamentale per telemarketing ed e-commerce.


## HTTP

L'**HyperText Transfer Protocol (HTTP)** è un protocollo a livello applicativo utilizzato dal WWW dal 1990 per sistemi informativi distribuiti, ipermediali e collaborativi. Fornisce un insieme aperto di metodi per specificare lo scopo di una richiesta e usa **URL** (*Unified Resource Location*), **URI** (*Identifier*) o **URN** (*Name*) per identificare la risorsa (es. `http://www.unipg.it`). Funge anche da protocollo generico tra agenti, proxy e gateway di altri sistemi (SMTP, NNTP, FTP, Gopher, WAIS).

### Evoluzione delle versioni HTTP
* **HTTP/0.9 (1991):** semplice protocollo per trasferire dati grezzi su Internet.
* **HTTP/1.0 (1996, RFC 1945):** introduce messaggi MIME e varianti nella semantica di richieste/risposte, ma non gestisce adeguatamente proxy gerarchici, caching, connessioni persistenti e virtual host.
* **HTTP/1.1 (1999, RFC 2068):** consolida il protocollo per 15 anni; diviene poi inefficiente per l'elevato carico sui server e la lentezza nel caricamento delle pagine.
* **HTTP/2 (2015, RFC 7540 e RFC 7541 HPACK):** basato su **SPDY/2** di Google (non sviluppato dal W 3 C), supportato da Apache dalla versione 2.4.17.
  * È **binario** (non testuale) e usa un'**unica connessione** *multiplexed* e concorrente (messaggi divisi in *frame* con lo stesso header).
  * Permette al client di indicare la **priorità** delle risorse, usa la **compressione degli header** per ridurre l'overhead e supporta il **server push** (caricamento proattivo nella cache del client).
  * **Migrazione a HTTP/2:** non richiede modifiche alle applicazioni esistenti, riduce il consumo di risorse su client e server e migliora le prestazioni (specie con crittografia); richiede attenzione a ottimizzazione TCP (finestra scorrevole su connessione unica), rimozione delle vecchie pratiche HTTP/1.1 e gestione del server push.
* **HTTP/3 (annunciato il 7 dicembre 2018):** estensione di HTTP/2 basata sul protocollo di trasporto **QUIC** (*Quick UDP Internet Connections*, sviluppato da Google in alternativa a TCP). Riduce la latenza, migliora lo streaming (*stream multiplexing*, *per-stream flow control*) e rende obbligatorio **TLS 1.3** per compressione e crittografia.

<div style="display: flex; justify-content: center;">
  <img src="w_slide-17.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 119)
> Linea temporale dell'evoluzione del protocollo HTTP: 1991 (HTTP/0.9), 1996 (HTTP/1.0), 1999 (HTTP/1.1), 2015 (HTTP/2).

<div style="display: flex; justify-content: center;">
  <img src="w_slide-20.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 122)
> Confronto dei tempi di instaurazione della connessione (*Zero RTT Connection Establishment*) tra **TCP** (100 ms), **TCP + TLS** (200 ms su connessione ripetuta, 300 ms su prima connessione) e **QUIC** (0 ms su connessione ripetuta, 100 ms su prima connessione).

### Funzionamento di HTTP/1.1
HTTP è un protocollo **richiesta/risposta senza stato (*stateless*)**.
* **Richiesta del client:** metodo di richiesta (URI), versione del protocollo, messaggio MIME con informazioni del client e corpo del messaggio.
* **Risposta del server:** linea di stato (versione protocollo + codice di errore/successo), messaggio MIME con informazioni del server, metainformazioni e corpo del messaggio.

```http
# Esempio di richiesta del client
GET [http://www.unipg.it/pub/test.html](http://www.unipg.it/pub/test.html) HTTP/1.1

# Esempio di risposta del server
HTTP/1.1 200 OK
Date: Mon, 16 Dec 2002 07:31:16 GMT
Server: Apache/1.3.12 (Unix) tomcat/1.0
Last-Modified: Son, 15 Dec 2002 14:57:00 GMT
ETag: "fc00-2b03-3c34713c"
Accept-Ranges: bytes
Content-Length: 11011
Connection: close
Content-Type: text/html

<html> <head> <title> Titolo pagina </title></head>
<body bgcolor="#12658E"> ...
```

<div style="display: flex; justify-content: center;">
  <img src="w_slide-10.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 112)
> Diagramma a fasi della comunicazione HTTP/1.1 tra **Web Client**, **World Wide Web**, **Web Server** e **Database**: connessione, richiesta e invio di un documento con form, chiusura connessione, compilazione e invio del form, elaborazione tramite script CGI con accesso al database, invio dell'output e chiusura connessione.

### Requisiti e Terminologia HTTP/1.1 (RFC 2068)
I requisiti della specifica usano tre parole chiave: **MUST** (requisito assoluto), **SHOULD** (raccomandato, ignorabile solo conoscendone le implicazioni) e **MAY** (opzionale).

| Termine | Definizione |
| :--- | :--- |
| **connection** | Circuito virtuale stabilito tra due programmi a livello di trasporto per comunicare. |
| **message / request / response** | Unità base di comunicazione HTTP (sequenza di byte conformi alla sintassi); richiesta o risposta. |
| **resource** | Oggetto o servizio identificabile via URI, disponibile in più rappresentazioni. |
| **entity** | Informazione trasferita come carico di una richiesta/risposta (entity-headers e entity-body). |
| **representation / variant** | Entità inclusa in una risposta soggetta a negoziazione; ciascuna rappresentazione è una variante. |
| **content negotiation** | Meccanismo per selezionare la rappresentazione appropriata nel servire una richiesta. |
| **client / user agent / server** | Il *client* avvia connessioni per inviare richieste; lo *user agent* è il client dell'utente finale (browser, spider); il *server* accetta connessioni e invia risposte. |
| **origin server** | Il server in cui la risorsa risiede o viene creata. |
| **proxy / gateway / tunnel** | Il *proxy* agisce da client e server per terzi; il *gateway* riceve richieste fingendosi origin server; il *tunnel* è un collegamento cieco tra due connessioni. |
| **cache / cachable** | Memoria locale che salva risposte memorizzabili (*cachable*) per ridurre latenza e banda. |
| **first-hand** | Risposta proveniente direttamente dall'origin server senza passare per proxy. |
| **explicit / heuristic expiration time** | Tempo oltre il quale una risorsa in cache non è più valida (stabilito dal server o arbitrariamente dalla cache). |
| **age / freshness lifetime** | Tempo trascorso dalla ricezione/validazione (*age*) e intervallo tra generazione e scadenza (*freshness lifetime*). |
| **fresh / stale** | Risposta che non ha superato (*fresh*) o ha superato (*stale*) il *freshness lifetime*. |
| **semantically transparent** | Cache il cui uso non altera il comportamento di client e origin server. |
| **validator** | Elemento del protocollo (es. *last-modified time*) usato per verificare l'equivalenza tra copia in cache ed entità. |


## Server web, pagine statiche e dinamiche, scripting server-side

Nell'interazione browser-server, il browser invia una **HTTP Request** (nome del file richiesto, indirizzi Internet di browser e server) e il server risponde con una **HTTP Response** (indirizzi Internet e documento richiesto).

### Pagine web statiche
Una **pagina statica** è un documento HTML (`.htm` o `.html`) memorizzato sul disco locale del web server che ha sempre lo stesso contenuto a ogni visualizzazione.

<div style="display: flex; justify-content: center;">
  <img src="w_slide-23.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 125)
> Schema del funzionamento di una pagina statica: il browser invia una `1 - HTTP request` via Internet al Web server, che preleva il file HTML dal disco locale e lo restituisce con una `2 - HTTP response`.

<div style="display: flex; justify-content: center;">
  <img src="w_slide-24.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 126)
> Esempio di pagina Web statica ("Architettura delle reti di computer", Facoltà di Scienze MFN, UniPG) visualizzata nel browser, affiancata dal relativo codice sorgente HTML 4.01 Transitional basato su tabelle e foglio di stile `archreti.css`.

### Pagine HTML dinamiche
Una **pagina dinamica** è un documento HTML generato da un'**Applicazione Web** (scritta con un linguaggio di scripting server-side) eseguita da un **Application Server**. Il contenuto varia in base ai dati inviati dal browser (es. tramite `<FORM>` con metodo `POST`).

<div style="display: flex; justify-content: center;">
  <img src="w_slide-26.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 128)
> Schema del funzionamento di una pagina dinamica: Browser $\leftrightarrow$ Internet $\leftrightarrow$ Web server $\leftrightarrow$ Application server $\leftrightarrow$ Applicazione Web.

* **Architetture dei Web Server:**
  * **Prefork** (es. Apache 1.3.x): avvia un nuovo processo (*fork*) per ogni richiesta; migliorato usando un *pool* di processi per ridurre i tempi di risposta.
  * **Threaded** (es. Apache 2.x): avvia un *thread* (*lightweight process*) per ogni richiesta, riducendo overhead e consumo di risorse.
* **Application Mapping:** il web server usa l'estensione del file richiesto (es. `.php`, `.py`, `.jsp`, `.aspx`) e una lista di *application mapping* per scegliere l'application server corretto; se l'estensione non è mappata, il file torna al browser senza elaborazione.
* **Round Trip e Variabili di Sessione:** il ciclo lato server da *HTTP request* a *HTTP response* è detto **round trip**. Al termine, l'applicazione termina e disalloca i dati; poiché HTTP è *stateless*, si usano **variabili di sessione** per conservare i dati tra connessioni successive.

> [!info] In altre parole
> - **Come il Web Server gestisce le richieste (Architetture):**
> 	- **Prefork (più "pesante"):** Per ogni utente che chiede una pagina, il server crea un **processo** separato. Per non perdere tempo a crearlo ogni volta da zero, tiene già pronti alcuni processi di riserva (_pool_).
> 	- **Threaded (più "leggero"):** Invece di avviare un processo intero per ogni richiesta, usa un **thread** (un "sotto-processo" molto più leggero), risparmiando memoria e lavoro al server.
> - **Come capisce se deve elaborare un file (Application Mapping):**
> 	- Il web server controlla l'estensione del file richiesto (ad esempio `.php` o `.py`) e guarda in una tabella di abbinamenti a quale **application server** passarlo per eseguirlo.
> 	- Se l'estensione non è in quella lista, il server non lo elabora affatto e lo invia direttamente al browser così com'è.
> - **Cosa succede tra una pagina e l'altra (Round Trip e Sessione):**
> 	- Un **round trip** è il singolo giro completo sul server: arriva una richiesta, viene elaborata e parte la risposta.
> 	- Appena risponde, l'applicazione sul server "dimentica" tutto e libera i dati dalla memoria. Poiché HTTP non ricorda le connessioni precedenti (_stateless_), si usano le **variabili di sessione** per tenere in memoria le informazioni dell'utente da una pagina all'altra.

### Esempi di scripting server-side: CGI e PHP

**1. CGI (Common Gateway Interface) in C:** richiede la compilazione del sorgente `prova.c` nell'eseguibile `prova.cgi` richiamato dal form HTML (`ACTION="./prova.cgi" METHOD="post"`).
```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
int main(void) {
    char namep[26] = "";
    scanf("%s", namep);
    printf("Digitato il seguente id: %s\n", namep);
    return 0;
}
```

<div style="display: flex; justify-content: center;">
  <img src="w_slide-32.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 134)
> Flusso dettagliato CGI (passi 1-7): il browser invia il form al Web server, che consulta gli *Application mappings* (`cgi \cgi-bin`), invoca l'Application server `mod_cgi`, esegue `prova.cgi` (che legge ID e genera HTML con `printf`) e restituisce la pagina al browser.

**2. PHP:** non richiede compilazione, ma occorre aggiungere il supporto PHP (`mod_php`) al Web server affinché interpreti lo script `prova.php`.
```php
<?php
echo "Digitato il seguente id: " . $_POST["IDF"];
echo "<BR>";
?>
```

<div style="display: flex; justify-content: center;">
  <img src="w_slide-34.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 136)
> Flusso dettagliato PHP (passi 1-7): analogo al CGI, ma usa il mapping `php /usr/bin/php` e l'Application server `mod_php` per interpretare `prova.php` e stampare l'output con `echo`.

### Let's Encrypt e Certbot
La **Electronic Frontier Foundation (EFF)** ha lanciato **Let's Encrypt** per fornire certificati X.509 gratuiti e diffondere HTTPS, rilasciando il software open source **Certbot** (`https://certbot.eff.org/`) per automatizzarne il rinnovo. Oggi è gestito dall'**ISRG** (*Internet Security Research Group*), che opera anche i progetti fratelli **Prossimo** (*memory safety*) e **Divvi Up** (metriche *privacy-respecting* con *Multi-Party Computation*).

<div style="display: flex; justify-content: center;">
  <img src="w_slide-35.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 137)
> Loghi di EFF, Let's Encrypt e Certbot, con la descrizione dei due progetti fratelli dell'ISRG: *Prossimo* e *Divvi Up*.

<div style="display: flex; justify-content: center;">
  <img src="w_slide-36.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 138)
> Elenco dei principali sponsor e finanziatori di Let's Encrypt divisi per livello (Diamond, Platinum, Gold, Silver: es. Chrome, Microsoft, AWS, Mozilla, Cisco, Meta, OVHcloud, GitHub, ecc.).


## Strumenti di programmazione web

* **PERL:** linguaggio ad alto livello, dinamico, procedurale e interpretato (eredita da C, sh, Awk, sed). Potente nella manipolazione di testi, molto usato per CGI, multipiattaforma, licenza GPL.
* **PHP (*PHP: Hypertext Preprocessor*):** linguaggio interpretato che ha rivoluzionato il web permettendo di integrare contenuti dinamici da database; dispone di API potenti e versatili.
* **Python:** dinamico, orientato agli oggetti, forte integrazione con altri linguaggi, estesa libreria standard, rapido da imparare, alta produttività e manutenibilità, multipiattaforma, licenza compatibile GPL, veloce ed efficiente.
* **JavaScript:** linguaggio interpretato dominante sul Web.
  * *Lato client:* eseguito sul dispositivo dell'utente tramite *JavaScript Virtual Machine* in modalità **"safe"** (nessun accesso a memoria, CPU o file di sistema).
  * *Lato server:* eseguito tramite *JavaScript script engine* in framework come **Node.js**.
* **AJAX (*Asynchronous JavaScript and XML*):** tecnica per creare *Rich Internet Application* scambiando dati in background tra browser e server senza ricaricare la pagina. Risolve il problema del *reload* dovuto allo stato *stateless* di HTTP. L'uso di JS, XML o asincronia non è strettamente obbligatorio; framework diffusi includono **jQuery** e **Dojo**.


## e-Commerce

* **Finanza Elettronica:** trading online su tutti i mercati (anche a borse chiuse) con costi di transazione enormemente ridotti.
* **Telemarketing:** siti ipermediali con grafica sofisticata, aggiornamenti in tempo reale, interattività, database, audio/video e ruolo crescente di **AR** (*Augmented Reality*) e **VR** (*Virtual Reality*).
* **Banner e animazioni:** fonte principale di guadagno pubblicitario tramite *animated GIF*, integrabili con MOV, MPEG e RealAudio/RealVideo.
* **Commercio Elettronico:** supera televendite e vendita per corrispondenza per immediatezza, illustrazione dei prodotti, sicurezza e offerte mirate. Le PMI lo adottano per **massimizzare profitti e sicurezza**, **aumentare nuovi affari** e **minimizzare i costi**.
* **Scelte operative (*How to*):** scelta tra **Outsourcing in Cloud** e **Intranet/Extranet**, garantendo sicurezza del trasporto (**TLS**), dei dati (**firma digitale**), integrità e disponibilità.

<div style="display: flex; justify-content: center;">
  <img src="w_slide-50.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 152)
> Diagramma decisionale che collega gli obiettivi aziendali (*Maximize Profit, Increase Business, Minimize Cost, Maximize Security*) alle azioni sul Web (pubblicità convenzionale vs WWW, acquisto servizio web vs gestione server proprio, messa in sicurezza).

<div style="display: flex; justify-content: center;">
  <img src="w_slide-51.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 153)
> Diagramma a blocchi dei fattori di costo e rischio nel fare business sul Web: nuovi clienti, costi pubblicitari, costi di sicurezza contro attacchi interni/esterni, outsourcing, assunzione o formazione del personale.


## Secure Web, SSL e TLS

### Rischi e requisiti di un sito web sicuro
* **Possibili violazioni:** estensibilità del server (aggancio a database), estensibilità del browser (ActiveX, Java, JavaScript, VBScript), distruzione del servizio (*Denial-of-Service*), supporto complicato (protocolli di basso livello).
* **Tre interventi fondamentali:** sicurezza del server e dei dati, sicurezza dei dati in transito (login, dati finanziari), sicurezza del computer dell'utente.
* **Requisiti essenziali:** accesso al server controllato da **Firewall**, **Autenticazione** (Server $\Leftrightarrow$ Browser), **Confidenzialità** (*Encryption*), **Integrità** (*Checksum*, MAC), **Non ripudiabilità** (firma elettronica).
* **Protezione utente:** attenzione ai download (plug-in, programmi, cookie); uso di strumenti di anonimizzazione (firewall, proxy web) e **Certificati Digitali** emessi da *Certification Authorities* (CA).

<div style="display: flex; justify-content: center;">
  <img src="w_slide-56.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 158)
> Schema "Autenticazione via HTTP" che illustra le domande di sicurezza (Autenticazione, Confidenzialità, Integrità, Non-ripudio) sia dal punto di vista del Browser verso il Server, sia del Server verso il Client.

<div style="display: flex; justify-content: center;">
  <img src="w_slide-57.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 159)
> Schema del funzionamento di **HTTPS** (tramite **OpenSSL**) basato su crittografia a doppia chiave (pubblica e privata): mostra i passaggi con chiavi $S(p), S(s), B(p), B(s)$ per garantire Autenticazione, Segretezza e Non-ripudio.

### SSL
Nato con Netscape (1996) come standard di fatto (mai adottato formalmente dall'IETF) con le stesse API dei socket, oggi è soppiantato da TLS.
* **Fasi della connessione:**
  1. *Iniziale:* negoziazione dell'algoritmo di crittografia, autenticazione (del server sempre, del client opzionale) e scambio della chiave simmetrica.
  2. *A regime:* trasmissione di pacchetti cifrati con **crittografia simmetrica** usando la chiave scambiata.
* **HTTPS vs HTTP:** HTTPS combina SSL/TLS e HTTP, usa la porta **443** (contro la **80** di HTTP) ed è ormai forzato dai criteri SEO dei motori di ricerca.
* **Certificati X.509 e CA:** ogni server possiede un certificato X.509 contenente chiave pubblica, *distinguished name*, numero di serie/data di pubblicazione e *expiration date*. Le **Certification Authority (CA)** (enti terzi *trusted*, es. Let's Encrypt, VeriSign) verificano l'identità del server e firmano digitalmente il certificato. Il browser verifica il certificato confrontandolo con la propria lista di CA.

<div style="display: flex; justify-content: center;">
  <img src="w_slide-67.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 169)
> Screenshot del sito ufficiale di **Certbot** (progetto EFF/Let's Encrypt) per ottenere certificati HTTPS gratuiti e automatizzati.

### TLS
Protocollo standard IETF (RFC 2246, RFC 5246) che opera sopra il livello Transport; è l'evoluzione di SSL (TLS 1.0 $\approx$ SSL 3.1).
* **Tre fasi principali:**
  1. Negoziazione dell'algoritmo (*TLS Handshake Protocol*).
  2. Scambio chiavi e autenticazione (*TLS Handshake Protocol*).
  3. Cifratura simmetrica e autenticazione dei messaggi (*TLS Record Protocol*).
* **Algoritmi tipici:**
  * *Scambio chiavi:* RSA, Diffie-Hellman, ECDH, SRP, PSK.
  * *Autenticazione:* RSA, DSA, ECDSA.
  * *Cifratura simmetrica:* RC 4, DES, Triple DES, AES, IDEA, Camellia (vecchio SSL: RC 2).
  * *Integrità (hash):* HMAC-MD 5, HMAC-SHA.
* **TLS 1.3 (RFC 8446, agosto 2018):** migliora generazione chiavi e algoritmi, introduce handshake **1-RTT** e **0-RTT**, rimuove funzioni obsolete e rafforza la sicurezza.

<div style="display: flex; justify-content: center;">
  <img src="w_slide-71.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 173)
> Schema dello **Stack TCP/IP con TLS**: mostra il livello `SSL/TLS` posizionato tra il livello *Application* (SNMP, HTTP, NNTP) e il livello *Transport* (TCP), sopra *Internet* (IP) e *Network Interface*.

> [!info] Differenza tra SSL e TLS
> La logica di fondo è la stessa: **handshake** (negoziare versione, cipher suite e certificati) → **scambio di chiavi** (generare un segreto condiviso) → **crittografia simmetrica** per i dati. ⁠ Le differenze sono nei dettagli.

## Network Time Protocol (NTP)

Il protocollo **NTP** sincronizza l'orologio dei sistemi connessi a Internet tramite migliaia di server globali.
* **Scala temporale UTC:** utilizza il *Tempo Universale Coordinato* (UTC, basato su UT 1 e rotazione terrestre), indipendente da fuso orario e ora legale (gestiti dal SO). Poiché la rotazione terrestre rallenta rispetto al *Tempo Atomico Internazionale* (TAI), l'IERS inserisce un **secondo bisestile** ogni ~18 mesi.
* **Gerarchia Stratum:**
  * **Stratum 1 (principali):** sincronizzati direttamente con i servizi orari nazionali (satellite, radio, modem telefonico).
  * **Stratum 2 (secondari):** sincronizzati con gli Stratum 1, e così via. I client normalmente si sincronizzano con server secondari pubblici.
* **Formati orari:**
  * **Timestamp (64 bit):** usato nelle intestazioni dei pacchetti; copre un'*era* di 136 anni (era attuale: 1° gennaio 1900 – 2036).
  * **Datestamp (128 bit):** usato internamente (include l'*Era number*).

<div style="display: flex; justify-content: center;">
  <img src="w_slide-76.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 178)
> Diagramma dei due formati orari NTP: **NTP Timestamp Format** (64 bit: 0-31 *Seconds since era epoch*, 32-63 *Fraction of Second*) e **NTP Datestamp Format** (128 bit: 0-31 *Era number*, 32-63 *Seconds since era epoch*, 64-127 *Fraction of Second*).

* **Configurazione su Ubuntu:**
```bash
# Installazione
apt install ntp

# File di configurazione: /etc/ntp.conf
pool 0.ubuntu.pool.ntp.org iburst
pool 1.ubuntu.pool.ntp.org iburst
pool 2.ubuntu.pool.ntp.org iburst
pool 3.ubuntu.pool.ntp.org iburst
# Fallback
pool ntp.ubuntu.com
```
