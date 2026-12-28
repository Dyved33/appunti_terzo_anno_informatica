# IP Security

## Panoramica su IP Security

RFC 1636, *Security in the Internet Architecture*, emesso nel 1994 dall'Internet Architecture Board (IAB), identifica due aree chiave per i meccanismi di sicurezza:

- proteggere l'infrastruttura di rete da monitoraggio e controllo non autorizzato del traffico;
- proteggere il traffico *end-user-to-end-user* usando meccanismi di autenticazione e cifratura.

L'IAB ha incluso autenticazione e cifratura come funzionalità necessarie nella generazione successiva di IP (IPv6); oggi **IPsec** esiste come famiglia di standard Internet utilizzabile sia con IPv4 sia con IPv6.

IPsec consente a un sistema di scegliere i protocolli di sicurezza, gli algoritmi per i servizi richiesti e le chiavi crittografiche necessarie. I servizi elencati da RFC 4301 sono:

- controllo degli accessi (*access control*);
- integrità senza connessione (*connectionless integrity*);
- autenticazione dell'origine dei dati (*data origin authentication*);
- rifiuto dei pacchetti ripetuti (*anti-replay*, una forma di integrità parziale della sequenza);
- confidenzialità (*confidentiality*);
- confidenzialità limitata del flusso di traffico (*limited traffic flow confidentiality*).

**Documenti di riferimento:** l'architettura IPsec è descritta da RFC 4301; AH da RFC 4302; ESP da RFC 4303. I documenti IKE descrivono la gestione delle chiavi; la specifica principale citata nelle slide è RFC 7296 per IKEv2. Altri documenti definiscono gli algoritmi crittografici, le funzioni pseudocasuali (PRF), lo scambio di chiavi e aspetti di policy, gestione e MIB.

**Applicazioni di IPsec:** protegge le comunicazioni attraverso LAN, WAN private e pubbliche e Internet, per esempio:

- connettività sicura tra sedi aziendali su Internet;
- accesso remoto sicuro su Internet;
- connettività extranet e intranet con partner;
- sicurezza del commercio elettronico.

*Caratteristica principale:* IPsec può cifrare e/o autenticare tutto il traffico a livello IP, proteggendo tutte le applicazioni distribuite (login remoto, client/server, posta elettronica, trasferimento file, accesso web).

**Vantaggi e uso nel routing:** implementato su un firewall o router, IPsec protegge tutto il traffico che attraversa il perimetro senza gravare con elaborazioni aggiuntive sul traffico interno all'azienda. Se il firewall è l'unico accesso da Internet e tutto il traffico esterno usa IP, IPsec è difficile da aggirare.

Operando sotto il livello di trasporto, IPsec è trasparente alle applicazioni e agli utenti: non richiede modifiche al software dei client o dei server, formazione degli utenti né distribuzione di chiavi per singolo utente. Può inoltre proteggere singoli utenti (lavoratori remoti) o sottoreti virtuali per applicazioni sensibili.

Nel routing, IPsec può autenticare gli annunci dei router, verificare l'identità dei router con cui si stabilisce o mantiene una relazione di vicinato, autenticare i messaggi di *redirect* e impedire la contraffazione degli aggiornamenti di routing.

## Protocolli e strutture di IPsec

IPsec garantisce segretezza, autenticazione e integrità servendosi di tre protocolli:

- **Authentication Header (AH):** integrità senza connessione, autenticazione dell'origine dei dati e protezione anti-replay (RFC 4302).
- **Encapsulating Security Payload (ESP):** cifratura (segretezza), anti-replay e opzionalmente integrità e autenticazione (RFC 4303).
- **Internet Key Exchange (IKE):** negoziazione delle associazioni di sicurezza e scambio delle chiavi (RFC 7296).

E di tre strutture:

1. **Security Policy Database (SPD):** contiene le regole di sicurezza relative ai flussi di dati IP in uscita e in entrata.
2. **Security Association Database (SAD):** memorizza i parametri operativi di tutte le associazioni di sicurezza stipulate con altre macchine.
3. **Security Association (SA):** connessione logica unidirezionale univocamente determinata da indirizzo IP di destinazione, *Security Parameters Index* (SPI) e identificatore del protocollo di sicurezza (AH o ESP).

## Security Association (SA)

*Definizione:* una **Security Association (SA)** è una connessione logica unidirezionale tra un mittente e un ricevitore che fornisce servizi di sicurezza al traffico trasportato su di essa.

Una SA è univocamente identificata da tre parametri:

- **Security Parameters Index (SPI):** intero senza segno a 32 bit assegnato alla SA, con significato solo locale.
- **IP Destination:** indirizzo dell'endpoint di destinazione della SA, che può essere un host finale oppure un sistema di rete come un firewall o un router.
- **Security protocol identifier:** indica se si tratta di una SA AH oppure ESP.

In qualsiasi pacchetto IP, la SA è individuata dall'indirizzo di destinazione nell'intestazione IPv4 o IPv6 e dallo SPI presente nell'intestazione di estensione AH o ESP.

![[Pasted image 20261116101715.png|500]]

<div style="text-align: center;">
  <img src="Pasted image 20261116112033.png" width="500">
  <p>Figura 9.2: architettura IPsec.</p>
</div>

## Security Association Database (SAD)

Il **SAD** definisce i parametri associati a ciascuna SA attiva. Una voce del SAD contiene normalmente:

- *Security Parameters Index* (SPI);
- contatore del numero di sequenza (*sequence number counter*);
- flag di overflow del contatore di sequenza (*sequence counter overflow*);
- finestra anti-replay (*anti-replay window*);
- informazioni AH/ESP (algoritmi di cifratura e autenticazione, chiavi, vettori di inizializzazione, durata);
- tempo di vita della SA (*lifetime*);
- modalità del protocollo IPsec (*tunnel*, *transport* o wildcard);
- *Path MTU* (dimensione massima di un pacchetto trasmissibile senza frammentazione e relative variabili di invecchiamento).

## Security Policy Database (SPD)

Lo **SPD** collega il traffico IP alle specifiche SA. Ogni voce definisce un sottoinsieme di traffico IP e punta a zero, una o più SA; in ambienti complessi più voci SPD possono riferirsi a una stessa SA, oppure più SA possono essere associate a una singola voce SPD.

Ogni voce SPD è definita da un insieme di valori di campi IP e di livello superiore chiamati **selectors**, usati per filtrare il traffico e determinare l'azione da applicare:

- **Remote IP address:** singolo indirizzo IP, elenco enumerato, intervallo di indirizzi o maschera (*wildcard*). Gli ultimi due servono quando più sistemi di destinazione condividono la stessa SA (per esempio dietro un firewall).
- **Local IP address:** singolo indirizzo IP, elenco enumerato, intervallo di indirizzi o maschera (*wildcard*), per supportare più sistemi sorgente che condividono la stessa SA.
- **Next layer protocol:** valore del campo *Protocol* in IPv4 o *Next Header* in IPv6 che identifica il protocollo sopra IP (numero di protocollo specifico, `ANY` o, solo per IPv6, `OPAQUE`). Se si usa AH o ESP, questo header precede immediatamente l'intestazione AH o ESP.
- **Name:** identificatore utente fornito dal sistema operativo. Non è un campo degli header IP o superiori ed è disponibile solo se IPsec è eseguito sullo stesso sistema operativo dell'utente.
- **Local and remote ports:** singoli valori di porta TCP o UDP, elenco enumerato di porte oppure porta jolly (*wildcard*).

**Elaborazione dei pacchetti:**

- **Pacchetti in uscita (*outbound*):** IPsec confronta i selettori del pacchetto con lo SPD. Se non c'è corrispondenza il pacchetto viene scartato; se c'è corrispondenza si applica una di tre azioni:
  - `DISCARD`: scarta il pacchetto;
  - `BYPASS`: inoltra il pacchetto senza elaborazione IPsec;
  - `PROTECT`: cerca nel SAD la SA associata (se non esiste, invoca IKE per crearla) e applica AH o ESP nella modalità prevista.
- **Pacchetti in entrata (*inbound*):** IPsec controlla il campo *Protocol* / *Next Header*. Se il pacchetto non è protetto si applica la policy SPD; se è protetto (AH/ESP), individua la SA nel SAD tramite IP destinazione, protocollo e SPI ed esegue decifratura e/o verifica.

![[Pasted image 20261116101735.png|500]]

## Authentication Header (AH)

**AH** (RFC 4302) è un'intestazione di estensione che fornisce integrità senza connessione, autenticazione dell'origine dei dati e protezione anti-replay, ma **non fornisce confidenzialità** (il payload resta in chiaro).

A differenza di ESP, AH autentica anche i campi immutabili dell'intestazione IP esterna (come indirizzi IP sorgente e destinazione). Proprio perché protegge l'intestazione IP, AH è incompatibile con il NAT, che modifica gli indirizzi IP in transito. Poiché ESP fornisce già sia cifratura sia autenticazione, in IPsec-v3 (RFC 4301) AH è reso facoltativo e deprecato per le nuove applicazioni, rimanendo incluso solo per retrocompatibilità.

## Encapsulating Security Payload (ESP)

**ESP** (RFC 4303) fornisce:

- confidenzialità;
- autenticazione dell'origine dei dati (*data origin authentication*);
- integrità senza connessione (*connectionless integrity*);
- servizio anti-replay (integrità parziale della sequenza);
- confidenzialità limitata del flusso di traffico (*traffic flow confidentiality*).

**Formato del pacchetto ESP:**

- **Header ESP:** contiene lo **SPI** (32 bit, per selezionare la SA nel SAD) e il **Sequence Number** (32 bit, appartenente alla SA, per l'anti-replay).
- **Payload Data:** i dati protetti. Se l'algoritmo crittografico richiede dati di sincronizzazione (come un *Initialization Vector*, IV), questi sono trasportati esplicitamente all'inizio del campo Payload Data; può inoltre essere presente *TFC padding* (*Traffic Flow Confidentiality*) per mascherare la lunghezza del traffico.
- **Trailer ESP:** contiene **Padding**, **Pad Length** e **Next Header**.
- **ICV (*Integrity Check Value* / Authenticator):** MAC calcolato sul pacchetto ESP (da SPI fino al trailer).

ESP cifra *Payload Data*, *Padding*, *Pad Length* e *Next Header*. Il campo **ICV** è presente solo se è abilitato il servizio di integrità (tramite algoritmo separato o algoritmo AEAD combinato) ed è calcolato **dopo la cifratura**: questo ordine riduce l'impatto degli attacchi DoS, perché il ricevente scarta i pacchetti non autentici prima di decifrarli. Poiché l'ICV non è cifrato, va calcolato con un algoritmo di integrità con chiave.

Il campo **Padding** ha tre scopi:

- espandere il testo in chiaro a un multiplo della dimensione del blocco richiesta dal cifrario;
- assicurare l'allineamento dei campi *Pad Length* e *Next Header*;
- mascherare la lunghezza reale del payload per offrire una parziale confidenzialità del flusso di traffico.

![[Pasted image 20261116101807.png|500]]

## Prevenzione dei replay attack

Anche se i pacchetti sono autenticati, un attaccante potrebbe catturarli e ritrasmetterli. Il campo **Sequence Number** (da $0$ a $2^{32} - 1$) impedisce il replay: esaurito l'intervallo, il mittente deve negoziare una nuova SA (in IPsec-v3 esistono anche gli *Extended Sequence Numbers* a 64 bit).

Il ricevente mantiene una finestra scorrevole di dimensione $W$ (tipicamente $W = 64$), dove $N$ è il numero di sequenza massimo finora autenticato nella finestra:

1. Se il numero di sequenza $M$ del pacchetto in arrivo rientra nella finestra ($N - W < M \le N$), non è ancora stato ricevuto e supera la verifica MAC, viene marcata la posizione corrispondente.
2. Se $M > N$ e il pacchetto supera la verifica MAC, la finestra viene fatta scorrere verso destra fino a includere $M$.
3. Se $M \le N - W$, oppure $M$ è già stato ricevuto, oppure la verifica MAC fallisce, il pacchetto viene scartato e viene segnalata un'anomalia.

![[Pasted image 20261116104955.png|500]]

## Modalità transport e tunnel

Sia AH sia ESP supportano due modalità operative:

- **Transport mode:** protegge principalmente i protocolli di livello superiore (segmento TCP/UDP o pacchetto ICMP), lasciando inalterata l'intestazione IP originale. È usata tipicamente per comunicazioni *end-to-end* tra due host. ESP in transport mode cifra e opzionalmente autentica il payload IP (in IPv6 anche gli extension header successivi a ESP), ma non l'intestazione IP; AH in transport mode autentica il payload IP e le parti immutabili dell'intestazione IP.
- **Tunnel mode:** protegge l'intero pacchetto IP originale, incapsulandolo all'interno di un nuovo pacchetto IP con una nuova intestazione IP esterna. È usata quando uno o entrambi gli estremi della SA sono *security gateway* (firewall o router): consente a interi host su reti dietro firewall di comunicare in modo sicuro senza implementare IPsec. ESP in tunnel mode cifra e opzionalmente autentica l'intero pacchetto IP interno (compresa la sua intestazione); AH in tunnel mode autentica l'intero pacchetto IP interno e le parti selezionate dell'intestazione IP esterna.

| Protocollo | Transport Mode SA | Tunnel Mode SA |
|---|---|---|
| **AH** | Autentica il payload IP e porzioni selezionate dell'header IP (e degli extension header IPv6). | Autentica l'intero pacchetto IP interno (header + payload) più porzioni selezionate dell'header IP esterno. |
| **ESP** | Cifra il payload IP (e gli extension header IPv6 successivi all'header ESP). | Cifra l'intero pacchetto IP interno. |
| **ESP con autenticazione** | Cifra il payload IP e lo autentica (sul testo cifrato), ma non autentica l'header IP. | Cifra l'intero pacchetto IP interno e autentica il pacchetto incapsulato (header ESP + payload cifrato). |

*Confronto (Tabella 9.1 del libro):* nella modalità transport l'autenticazione ESP si applica al testo cifrato del payload; nella modalità tunnel l'intero pacchetto IP originale è incapsulato nel nuovo pacchetto IP esterno.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261116111844.png" width="500">
</div>

![[Pasted image 20261116104938.png|500]]

![[Pasted image 20261116110953.png|500]]

## Combinazione di Security Associations

Una singola SA implementa AH oppure ESP, ma non entrambi. Per combinare servizi diversi o attraversare più tratti protetti si usa un **security association bundle**, cioè una sequenza di SA attraverso cui viene elaborato il traffico (con gli stessi endpoint oppure con endpoint distinti).

Le SA si combinano in bundle in due modi:

- **Transport adjacency:** applicazione di più protocolli di sicurezza allo stesso pacchetto IP senza tunneling. Consente un solo livello di combinazione (non ha senso combinare più di due modalità di trasporto: ESP in transport, o eventualmente AH ed ESP in cascata, oggi deprecato).
- **Iterated tunneling:** applicazione di più livelli di protezione tramite tunneling IP nidificato; consente più tunnel sovrapposti, ciascuno con propri nodi di inizio e fine.

**Schemi di combinazione:**

- **ESP con opzione di autenticazione:** una sola SA ESP applica prima cifratura e poi autenticazione al *ciphertext*. In transport mode protegge il payload ma non l'header IP; in tunnel mode cifra l'intero pacchetto interno e autentica l'incapsulamento fino all'indirizzo IP esterno di destinazione.
- **Transport adjacency (ESP interno + AH esterno):** due SA transport in bundle: ESP (senza autenticazione) cifra il payload IP, poi AH in transport mode autentica il risultato coprendo più campi dell'header IP. Lo svantaggio è l'overhead di due SA invece di una.
- **Transport-tunnel bundle (AH transport interno + ESP tunnel esterno):** realizza l'autenticazione prima della cifratura (utile per impedire alterazioni non rilevate dei dati di autenticazione e per conservare l'autenticazione a destinazione). AH in transport mode autentica payload e header IP, poi ESP in tunnel mode cifra l'intero pacchetto aggiungendo un nuovo header IP esterno.

![[Pasted image 20261116111026.png|500]]

**I quattro casi base di combinazione SA** (che ogni nodo conforme a IPsec deve supportare):

- **Tipo 1 (sicurezza punto-punto tra due host):** 1) ESP in transport mode; 2) eventualmente AH ed ESP in cascata (deprecato).
- **Tipo 2 (sicurezza fra intermediari / gateway VPN):** ESP in tunnel mode tra due security gateway.
- **Tipo 3 e Tipo 4 (combinazione di tipo 1 e tipo 2):** sovrapposizione di una SA end-to-end (tipo 1) tra host e di un tunnel (tipo 2) tra gateway (oppure un host remoto connesso in tunnel al gateway aziendale).

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261116111900.png" width="500">
</div>

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261116111943.png" width="500">
</div>

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261116111954.png" width="500">
</div>

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261116112010.png" width="500">
</div>

![[Pasted image 20261116111624.png|500]]

## Internet Key Exchange (IKE)

La gestione delle chiavi di IPsec determina e distribuisce le chiavi segrete: tipicamente servono quattro chiavi per una comunicazione bidirezionale tra due entità (coppie trasmissione/ricezione per integrità e confidenzialità).

L'architettura IPsec richiede il supporto per due modalità di gestione delle chiavi:

- **Manuale (*manual*):** l'amministratore configura a mano le chiavi su ogni sistema. Pratico solo per ambienti piccoli e statici.
- **Automatica (*automated*):** crea su richiesta le chiavi per le SA; indispensabile in sistemi distribuiti ampi e in evoluzione.

![[Pasted image 20261116111733.png|500]]

### IKEv1: ISAKMP e Oakley

Il protocollo automatizzato originario di IPsec (IKEv1) combina due componenti:

- **Oakley Key Determination Protocol:** protocollo di scambio chiavi basato su Diffie-Hellman con meccanismi di sicurezza aggiuntivi; è generico e non impone formati di pacchetto specifici.
- **ISAKMP (*Internet Security Association and Key Management Protocol*):** framework che definisce i formati dei messaggi e le procedure per negoziare attributi di sicurezza e gestire SA, compatibile con vari algoritmi di scambio chiavi.

### Caratteristiche della determinazione delle chiavi (Oakley / IKE)

La determinazione delle chiavi si basa su cinque meccanismi:

1. **Cookie contro attacchi di clogging (DoS):** lo scambio richiede un riscontro iniziale prima di eseguire le costose esponenziazioni modulari Diffie-Hellman. Il cookie dipende dal peer e da un segreto locale e deve essere veloce da calcolare e verificare (le slide descrivono un hash rapido MD5 su indirizzi IP, porte UDP sorgente/destinazione e un nonce segreto locale).
2. **Negoziazione di un gruppo (*group*):** definisce i parametri globali dello scambio Diffie-Hellman.
3. **Nonce:** prevengono gli attacchi di replay.
4. **Scambio dei valori pubblici Diffie-Hellman.**
5. **Autenticazione dello scambio Diffie-Hellman:** previene gli attacchi *man-in-the-middle*.

![[Pasted image 20261116111754.png|500]]

- **Gruppi per la generazione delle chiavi:** esponenziazione modulare con moduli da 768, 1024 o 1536 bit; curve ellittiche su $2^{155}$ o $2^{185}$; uso di nonce contro il replay.
- **Tre metodi di autenticazione:** firme digitali (*digital signatures*), cifratura a chiave pubblica (*public key encryption*) e cifratura simmetrica (*symmetric encryption*).

![[Pasted image 20261116111758.png|500]]

## Protocollo Diffie-Hellman

$A$ e $B$ concordano i parametri pubblici $\alpha$ e $\beta$:

- $A$ sceglie casualmente $X_a$ e calcola $Y_a = \alpha^{X_a} \bmod \beta$.
- $B$ sceglie casualmente $X_b$ e calcola $Y_b = \alpha^{X_b} \bmod \beta$.
- 1. $A \to B : Y_a$
- 2. $B \to A : Y_b$
- $A$ calcola $K = Y_b^{X_a} \bmod \beta$.
- $B$ calcola $K = Y_a^{X_b} \bmod \beta$.

![[Pasted image 20261116111817.png|500]]

**Vulnerabilità di Diffie-Hellman e autenticazione Oakley:** Diffie-Hellman permette ad $A$ e $B$ di ricavare la stessa chiave senza trasmetterla, ma i valori pubblici scambiati non identificano chi li ha inviati. Un intermediario $C$ può sostituire entrambi i valori: $A$ condivide una chiave con $C$ e $B$ ne condivide un'altra con $C$, permettendo a $C$ di decifrare, modificare e ricifrare il traffico. Inoltre le esponenziazioni modulari sono costose e sfruttabili per attacchi di esaurimento risorse.

Lo scambio *man-in-the-middle* è:

```text
A → B : Ya    (C intercetta)
C(A) → B : Yc
B → A : Yb    (C intercetta)
C(B) → A : Yc
```

$A$ calcola $K_1 = Y_c^{X_a} \bmod \beta$ e $B$ calcola $K_2 = Y_c^{X_b} \bmod \beta$, mentre $C$ ricava sia $K_1 = Y_a^{X_c} \bmod \beta$ sia $K_2 = Y_b^{X_c} \bmod \beta$.

Oakley risolve il problema aggiungendo autenticazione dei messaggi, *nonce* e cookie. L'autenticazione lega i valori DH alle identità dichiarate impedendo la sostituzione silenziosa; i nonce legano i messaggi alla sessione corrente; il cookie permette al ricevente di rinviare l'esponenziazione DH finché l'iniziatore non dimostra di poter ricevere risposte all'indirizzo dichiarato. Le slide descrivono l'autenticazione con firma digitale, cifratura con la chiave privata del mittente o chiave simmetrica già condivisa.

Nella notazione delle slide ($C_a, C_b$ cookie; $N_a, N_b$ nonce; $Y_a, Y_b$ valori pubblici DH; $SK_a, SK_b$ chiavi usate per autenticare):

```text
A → B : Ca, {A, B, Na, Ya}SKa
B → A : Cb, Ca, {B, A, Nb, Na, Yb, Ya}SKb
A → B : Ca, Cb, {A, B, Na, Nb, Ya, Yb}SKa
```

La presenza di entrambe le identità, dei nonce e dei valori DH nelle parti autenticate lega lo scambio ai due peer e alla sessione; $B$ esegue l'esponenziazione costosa solo dopo il terzo messaggio.

> [!info] *Nonce*
> Un *nonce* è un valore generato per uno scambio e non riutilizzato. I peer lo inseriscono nei messaggi e lo verificano per legarli allo scambio corrente e riconoscere messaggi riprodotti.

### ISAKMP e scambi IKEv1

ISAKMP fornisce il formato dei messaggi e il framework per negoziare attributi e SA; insieme a Oakley forma IKEv1, che usa UDP 500. Una proposta (*proposal*) indica il protocollo di sicurezza (AH o ESP) e una trasformazione (*transform*) indica gli algoritmi e gli attributi scelti. Ogni SA protegge un solo protocollo: per combinare AH ed ESP serve un bundle di SA.

Gli scambi ISAKMP citati nelle slide sono cinque:

- **Scambio base:** simile a Oakley, semplifica i meccanismi di firma e aggiunge la negoziazione completa della SA (protocollo e trasformazioni).
- **Scambio con protezione dell'identità:** aggiunge allo scambio base firme e scambio dei certificati per proteggere le identità dei peer.
- **Scambio di sola autenticazione:** autentica reciprocamente i peer senza scambiare chiavi.
- **Scambio aggressivo:** riduce al minimo i messaggi ma perde la protezione dell'identità.
- **Scambio informativo:** gestisce SA esistenti con notifiche di errore o messaggi di cancellazione.

I payload ISAKMP (IKEv1), concatenabili nella sequenza dei messaggi, sono:

| Tipo | Payload | Funzione |
|---|---|---|
| 0 | Riservato | Non assegnato |
| 1 | SA | Parametri dell'associazione negoziata |
| 2 | Proposal | Protocollo e insieme di trasformazioni proposti |
| 3 | Transform | Algoritmi e attributi crittografici |
| 4 | Key Exchange | Valori dello scambio di chiavi, per esempio DH |
| 5 | Identification | Identità del peer |
| 6 | Certificate | Certificato del peer |
| 7 | Certificate Request | Richiesta di certificato |
| 8 | Hash | Autenticazione e integrità tramite hash |
| 9 | Signature | Autenticazione tramite firma digitale |
| 10 | Nonce | Valore fresco contro replay |
| 11 | Notification | Errore o informazione sullo stato |
| 12 | Delete | Cancellazione di una SA |
| 13 | Vendor ID | Identificazione dell'implementazione |

### Algoritmi ESP nelle tabelle del materiale

Le tabelle elencano algoritmi di cifratura, autenticazione e compressione con i livelli di requisito normativo (`MUST`, `SHOULD`, `MAY`) riportati dalle RFC citate (non una graduatoria attuale di sicurezza). *AEAD* combina cifratura e autenticazione in un'unica operazione: con AEAD l'autenticazione separata è `AUTH_NONE` perché il tag è già prodotto dall'algoritmo combinato. Il materiale rimanda alla Tabella 9.4 del libro di testo (pag. 318).

| Cifratura | Stato riportato | AEAD | Riferimento o nota |
|---|---|---|---|
| `ENCR_NULL` | MUST | No | RFC 2410 |
| `ENCR_AES_CBC` | MUST | No | RFC 3602 |
| `ENCR_AES_CCM_8` | SHOULD | Sì | RFC 4309, IoT |
| `ENCR_AES_GCM_16` | MUST | Sì | RFC 4106 |
| `ENCR_CHACHA20_POLY1305` | SHOULD | Sì | RFC 7634 |

| Autenticazione | Stato riportato | Riferimento o nota |
|---|---|---|
| `AUTH_NONE` | MUST / MUST NOT | RFC 7296 e RFC 5282; solo con AEAD |
| `AUTH_HMAC_SHA1_96` | MUST- | RFC 2404 e RFC 7296 |
| `AUTH_AES_XCBC_96` | SHOULD / MAY | RFC 3566 e RFC 7296; IoT |
| `AUTH_AES_128_GMAC` | MAY | RFC 4543 |
| `AUTH_AES_256_GMAC` | MAY | RFC 4543 |
| `AUTH_HMAC_SHA2_256_128` | MUST | RFC 4868 |
| `AUTH_HMAC_SHA2_512_256` | SHOULD | RFC 4868 |

| Compressione | Stato riportato | Riferimento |
|---|---|---|
| `IPCOMP_DEFLATE` | MAY | RFC 3173 |
| `IPCOMP_LZS` | MAY | RFC 2395 |
| `IPCOMP_LZJH` | MAY | RFC 3051 |

## Complementi dal libro di testo

Il Capitolo 9 del libro (*IP Security*) approfondisce IKEv2 (RFC 7296), i formati dei suoi header e payload, e le suite crittografiche standard, oltre a contestualizzare l'evoluzione da IPsec-v2 a IPsec-v3 e da IKEv1 a IKEv2.

**Scambi IKEv2:** in IKEv2 i termini Oakley e ISAKMP non si usano più; i messaggi viaggiano a coppie su UDP (porta 500, o 4500 con NAT-T):

1. **Initial exchanges (4 messaggi in due coppie):**
   - prima coppia (`IKE_SA_INIT`): scambia algoritmi proposti, valori Diffie-Hellman (`KEi`, `KEr`) e nonce (`Ni`, `Nr`) per stabilire la **IKE SA**, un canale cifrato e autenticato su cui viaggeranno tutti i messaggi IKE successivi;
   - seconda coppia (`IKE_AUTH`, già protetta da cifratura e MAC `SK{...}`): scambia identità (`IDi`, `IDr`), certificati opzionali, autenticazione (`AUTH`), proposte e *traffic selectors* (`TSi`, `TSr`) per creare la prima **IPsec SA** (Child SA) nel SAD.
2. **CREATE_CHILD_SA exchange (2 messaggi cifrati):** crea ulteriori SA IPsec o rinnova (rekey) quelle esistenti.
3. **Informational exchange (2 messaggi cifrati):** trasporta notifiche (`N`), cancellazioni di SA (`D`), configurazioni (`CP`) ed errori.

**Formato header e payload IKEv2 (Tabella 9.3):** l'header IKEv2 contiene *Initiator SPI* (64 bit), *Responder SPI* (64 bit), *Next Payload* (8 bit), *Major/Minor Version* (4+4 bit), *Exchange Type* (8 bit), *Flags* (8 bit: bit initiator, version, response), *Message ID* (32 bit, per ritrasmissioni e matching richiesta/risposta) e *Length* (32 bit). Ogni payload inizia con un header generico (*Next Payload*, bit *Critical* che stabilisce se ignorare o rifiutare payload sconosciuti, *Payload Length*).

| Tipo payload IKEv2 | Parametri principali |
|---|---|
| Security Association | Proposte (gerarchia: Proposal → Protocol → Transform → Attribute) |
| Key Exchange | Numero gruppo DH, dati di scambio chiavi |
| Identification | Tipo ID, dati ID |
| Certificate / Certificate Request | Codifica certificato, dati certificato / CA |
| Authentication | Metodo di autenticazione, dati di autenticazione |
| Nonce | Dati nonce |
| Notify / Delete | Protocol-ID, dimensione SPI, tipo notifica / elenco SPI |
| Vendor ID | Identificatore implementazione |
| Traffic Selector | Numero di TS, elenco dei selettori di traffico |
| Encrypted | IV, payload IKE cifrati, Padding, Pad Length, ICV |
| Configuration | Tipo CFG, attributi di configurazione |
| EAP | Messaggio Extensible Authentication Protocol |

**Suite crittografiche IPsec:**

- **RFC 4308:** definisce due suite di interoperabilità: **VPN-A** (3DES-CBC, HMAC-SHA1-96, gruppo DH 1024-bit MODP) e **VPN-B** (AES-CBC 128-bit, AES-XCBC-MAC-96, gruppo DH 2048-bit MODP).
- **RFC 6379 (NSA Suite B):** usa AES-GCM, HMAC-SHA-256/384 e gruppi a curve ellittiche (ECP).

> [!info] IPsec-v3 e IPsec-v2
> *IPsec-v3* è il nome usato dalla roadmap IETF per l'architettura di [RFC 4301](https://www.rfc-editor.org/rfc/rfc4301.html), che sostituisce IPsec-v2 ([RFC 2401](https://www.rfc-editor.org/rfc/rfc2401.html)). Non è una nuova versione di IP né un singolo protocollo, ma l'aggiornamento della famiglia di standard per AH, ESP, SA e gestione delle chiavi.
>
> | IPsec-v2 (RFC 2401) | IPsec-v3 (RFC 4301 e documenti associati) |
> |---|---|
> | Modello di elaborazione meno dettagliato; selezione delle policy meno flessibile. | Modello di elaborazione rivisto; separa inoltro e selezione SPD, con cache SPD per alcuni flussi. |
> | SPD con selettori meno flessibili. | Selettori SPD più flessibili, inclusi intervalli di indirizzi e porte e tipi/codici ICMP. |
> | Non prevedeva la PAD nell'architettura. | Aggiunge la **Peer Authorization Database (PAD)**, che collega autenticazione dei peer, gestione delle SA e SPD. |
> | AH obbligatorio da implementare. | AH facoltativo; ESP aggiunge algoritmi combinati di cifratura e integrità (AEAD). |
> | Numeri di sequenza a 32 bit. | Aggiunge gli **Extended Sequence Numbers (ESN)** a 64 bit. |
>
> Riferimenti: [RFC 6071 §2.2](https://www.rfc-editor.org/rfc/rfc6071.html#section-2.2), [RFC 4301 §13](https://www.rfc-editor.org/rfc/rfc4301.html#section-13).

> [!info] IKEv1 e IKEv2
> IKEv1 era diviso in tre documenti distinti: RFC 2407 (IPsec DOI), RFC 2408 (ISAKMP) e RFC 2409 (IKE), con dettagli talvolta ambigui tra fase 1 e fase 2. IKEv2 ([RFC 7296](https://www.rfc-editor.org/rfc/rfc7296.html#appendix-A)) riunisce la specifica in un unico protocollo coerente: riduce lo scambio iniziale a quattro messaggi (negoziando anche la prima Child SA), usa numeri di sequenza per richieste/risposte, consente al responder di rimandare i calcoli DH costosi con un cookie anti-DoS e integra supporto nativo per NAT traversal, EAP e acquisizione di indirizzi. IKEv2 non è retrocompatibile con IKEv1; [RFC 9395](https://www.rfc-editor.org/rfc/rfc9395.html) ha spostato IKEv1 in stato *Historic*.
