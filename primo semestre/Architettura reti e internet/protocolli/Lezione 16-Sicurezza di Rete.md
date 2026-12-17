# Sicurezza di Rete

## Principi fondamentali della sicurezza

La sicurezza informatica è diventata fondamentale per la vita economica, finanziaria, militare, politica e sociale. Deve rispondere a quattro domande: come sono salvaguardati i dati, quali vulnerabilità hanno i sistemi che li ospitano, quali procedure garantiscono la sicurezza e chi può accedere alle informazioni?

È una combinazione di metodi, processi, strumenti e comportamenti che protegge sistemi, reti e dati da attacchi e accessi non autorizzati. La tecnologia da sola non basta: l'efficacia dipende anche dalle persone. Errori umani, negligenza e scarsa consapevolezza creano vulnerabilità; seguire le buone pratiche, aggiornarsi e rispettare i protocolli di sicurezza aiuta a prevenire le violazioni.

La digitalizzazione ha trasformato il lavoro di aziende, organizzazioni pubbliche e cittadini. I servizi cloud, ormai pervasivi, rendono meno definito il perimetro della rete aziendale e sollevano questioni sulla conservazione e sul trattamento dei dati. Anche infrastrutture essenziali come acqua, luce e gas sono gestite digitalmente e risultano quindi esposte agli attacchi informatici.

<div style="display: flex; justify-content: center;">
  <img src="s_slide-03.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 182)
> Schema di protezione perimetrale con **Firewall** (fonte: Steinauer, Katzke, Radack, *ITPro* 1999): separa gli utenti esterni (solo accesso Web verso *Open access*: Web server, Public files, FTP server) dagli utenti aziendali autorizzati (Web, e-mail, FTP verso la *Corporate network*: Web server, Corporate files, Mail host, Subnet, Internal host).

La pianificazione deve mantenere un equilibrio: non tutti gli attacchi sono probabili e può convenire lasciare esposto un rischio se proteggerlo costa troppo. Le slide raccomandano di formare i dipendenti sui rischi legati all'uso negligente delle credenziali, preferire chiavi crittografiche a login e password quando possibile e non far usare i dispositivi di lavoro a familiari o amici. Il docente osserva che cloud e delocalizzazione delle risorse hanno reso lo scenario attuale più complesso.

### Risorse Online di Riferimento
* **NIST Cybersecurity Framework:** `https://www.nist.gov/cyberframework`
  * FAQ: `https://nist.gov/faqs`
  * Framework 2.0: `https://csf.tools/framework/csf-v2-0/`
* **CERT (Computer Emergency Response Team, CMU):** `https://www.sei.cmu.edu/divisions/cert/`
* **Wheeler Secure Programming How To:** `https://dwheeler.com/secure-programs/`
* **ACN (Agenzia per la Cybersicurezza Nazionale):** `https://www.acn.gov.it`

### Le 8 Proprietà della Sicurezza
1. **Confidenzialità:** le informazioni possono essere lette solo da chi ne ha diritto.
2. **Integrità:** le informazioni possono essere modificate solo da chi ne ha diritto.
3. **Disponibilità:** informazioni leggibili/scrivibili quando necessario; risorse usabili solo da chi ne ha diritto.
4. **Tracciabilità:** individuazione di chi ha invocato un'operazione.
5. **Accountability:** misurazione di quanto viene utilizzata una risorsa (*billing*).
6. **Auditability:** possibilità di verificare l'efficacia dei meccanismi di sicurezza utilizzati.
7. **Forensics:** possibilità di provare che determinati attacchi hanno avuto luogo.
8. **Privacy:** controllo su chi, come e se può utilizzare le proprie informazioni personali.


## Attacchi e vulnerabilità

### Attacco a un sistema informatico
*Definizione:* un attacco a un sistema informatico è una sequenza di azioni eseguite per ottenerne il controllo e raccogliere o modificare le informazioni, oppure impedirne l'accesso. Può essere automatizzabile o meno; **ogni attacco è in realtà un attacco al Sistema Operativo (SO)**.

**Le 7 fasi di un attacco:**
1. Raccolta di informazioni `[giorni/mesi]`
2. Individuazione delle vulnerabilità `[giorni/mesi]`
3. Ricerca o costruzione di un programma (*exploit*) che sfrutti la vulnerabilità `[giorni/mesi]`
4. Esecuzione dell'exploit (attacco) `[pochi µs]`
5. Installazione di strumenti per il controllo
6. Cancellazione delle tracce dell'attacco
7. Accesso (o modifica) a un sottoinsieme delle informazioni

### Vulnerabilità
Difetto in un componente del sistema che, se sfruttato, genera un comportamento inatteso violando le proprietà di sicurezza. Si classificano in:
* **Procedurali:** nel modo in cui si opera.
* **Organizzative:** nelle persone che operano.
* **Degli strumenti informatici (hardware/software):**
  * *Specifica:* componente inutilmente più generale del necessario (es. libreria con più funzioni del richiesto).
  * *Implementazione:* errore commesso nello sviluppo (es. ipotesi errate sugli input, mancanza di controlli, confusione tra dati e programmi).
  * *Strutturale:* errore che nasce integrando i componenti nel sistema complessivo (es. affidabilità, prestazioni, controlli).

### Principali tipi di attacchi
1. **Buffer/stack overflow**
2. **Sniffing:** lettura di informazioni trasmesse/ricevute
3. **Connection stealing / insertion attack:** invio di richieste/messaggi su una connessione aperta da altri
4. **Replay attack:** ripetizione di richieste/messaggi trasmessi da un utente legittimo
5. **Interface attack:** invocazione di operazioni in un ordine imprevisto
6. **Man-in-the-middle:** interposizione tra utente e sistema
7. **Dictionary attack:** scoperta di password mediante confronto con un elenco
8. **Furto di identità**
9. **Reverse engineering del codice**
10. **Ricerca esaustiva** per la scoperta di informazioni


## Analisi del rischio e contromisure

Serve a giustificare i costi della sicurezza ed eliminare i rischi che possono provocare attacchi dannosi. Comprende 5 fasi:

1. **Analisi delle vulnerabilità:** metodologia *"cosa succede se"* (cambio parametri, input imprevisti, divulgazione segreti). Si cercano componenti non standard e vulnerabilità strutturali; può essere automatizzata per le vulnerabilità più note.
2. **Analisi degli attacchi:** associa attacchi a vulnerabilità e valuta risorse/competenze necessarie. Poiché gli attacchi sono automatizzabili, è critico ridurre il ritardo tra la rilevazione di un exploit e il rimedio.
3. **Analisi degli impatti:** stima la perdita aziendale in base a dati, risorse e processi coinvolti. Alcune perdite non sono quantificabili (es. vite umane) o lo sono difficilmente (es. danni d'immagine).
4. **Analisi delle minacce:** determina chi ha **interesse** a eseguire l'attacco (correlato all'impatto) e chi dispone delle **risorse** necessarie; l'attacco è eseguibile solo se l'intersezione tra i due insiemi non è vuota.
5. **Contromisure e Rischio Residuo:**
   * **Contromisure:** per ogni vulnerabilità ne esiste almeno una, di tipo **tecnico** (modifica applicazione), **organizzativo** (divieto d'uso) o **personale** (controlli, formazione). Conviene applicarla se il **rischio > costo della contromisura** (*prima si risolve un problema, minore è l'impatto sui costi*).
   * **Rischio residuo:** rischio che permane dopo l'applicazione delle contromisure; può essere **accettato** o **trasferito** a terzi (es. assicurazione).


## Organismi e normative

### CERT
Organismo di vigilanza in rete (`www.cert.org`) che ha ispirato analoghe organizzazioni regionali.

* **Crescita storica degli incidenti (1988–2003):** da **6** incidenti nel 1988 a **137.529** nel 2003 (totale 1988–2003: **319.992**).
* **Principali categorie di incidenti (2020–2022):** *Fraud* (848 $\rightarrow$ 2.900), *Malicious code* (295 $\rightarrow$ 375), *Other* (279 $\rightarrow$ 321), *Intrusions* (93 $\rightarrow$ 118), *Unclassified* (9 $\rightarrow$ 112), *Abusive content* (97 $\rightarrow$ 107), *Vulnerable* (36 $\rightarrow$ 72), *Information gathering* (31 $\rightarrow$ 45), *Information Content Security* (26 $\rightarrow$ 28), *Availability* (40 $\rightarrow$ 23), *Intrusion attempts* (20 $\rightarrow$ 21), *Test* (1).

### EU Cyber Resilience Act (CRA)
La slide cita anche la fonte: `https://eprnews.com/the-eu-cyber-resilience-act-685305/`.

Direttiva dell'Unione Europea per la protezione delle organizzazioni in materia di cybersecurity:
* Garantire dispositivi sul mercato UE con meno vulnerabilità e sicurezza mantenuta per l'intero ciclo di vita.
* Migliorare la trasparenza sulle proprietà di sicurezza di hardware e software.
* Proteggere consumatori e imprese con un quadro armonizzato di cybersecurity nell'UE.


## Esempi di attacchi e sicurezza in HTTP

* **Virus:** l'unica difesa è un **software antivirus costantemente aggiornato**. Riferimenti: **EICAR** (`http://www.eicar.com/`) e CRA.
* **Trojan Horse:** difesa basata sullo scaricare software con attenzione, verificandone l'integrità tramite **firma digitale** e tenendosi informati (mailing list, siti web).
* **Hoax e catene:** tecnicamente innocui ma pericolosi perché minano la fiducia nella rete e inducono comportamenti scorretti. Le slide rimandano alle liste CIAC: `http://ciac.llnl.gov/ciac/CIACHoaxes.html` e `http://ciac.llnl.gov/ciac/CIACChainLetters.html`.
* **SPAM:** si contrasta con filtri nei *Mail User Agent*. Gli amministratori devono evitare che i propri server diventino fonte involontaria di SPAM (rischio collasso server o inserimento in liste di proscrizione/blacklist).
* **HTTP e Sicurezza:** il WWW è il servizio più critico. Le principali esposizioni riguardano **Cookies**, **programmi esterni** e **interfacce verso database**:
  * **Cookies (RFC 2109):** introdotti con Netscape 2.0, sono stringhe ASCII inviate dal server al browser e restituite dal client a ogni accesso successivo per tracciare le scelte utente e orientare il telemarketing.
  * **eTrust:** programma della EFF (`http://www.eff.org`) per definire uno standard di privacy online (i siti conformi espongono il logo eTrust).
  * **Interazione con database (CGI):** le *Common Gateway Interfaces* generano pagine dinamiche interrogando database tramite linguaggi come PHP 4, Perl, C, Tcl/Tk, Python; sono pericolose perché comportano l'esecuzione di programmi esterni.

## CIA e classificazione dei dati

La triade **CIA** riassume tre obiettivi della sicurezza: *Confidentiality* (confidenzialità), *Integrity* (integrità) e *Availability* (disponibilità).

- **Confidenzialità:** i dati devono essere conservati in modo protetto e privato; solo il proprietario o chi è autorizzato può accedervi o divulgarli. Si usano, tra l'altro, chiavi crittografiche, liste di controllo degli accessi e autenticazione a più fattori. I dipendenti devono saper riconoscere ed evitare i pericoli.
- **Integrità:** i dati devono restare autentici, accurati e affidabili, senza manomissioni. Hash, crittografia, certificati e firme digitali possono proteggerli; la firma digitale e i certificati X.509 sono anche strumenti di non-ripudio.
- **Disponibilità:** dati e sistemi devono essere accessibili agli utenti autorizzati quando servono, senza tempi d'attesa eccessivi. Backup e disaster recovery permettono il ripristino; attacchi DoS e ransomware possono compromettere la disponibilità.

Vanno inoltre attivate l'**autenticazione**, che verifica l'identità di utenti e dispositivi prima dell'accesso, e il **non-ripudio**, supportato da firme digitali e log.

La classificazione organizza i dati in base al valore, alla sensibilità e agli obblighi normativi. Aiuta a cercarli e recuperarli, proteggerli, ottimizzare i processi e verificarne la conformità; riduce il rischio di furti e sanzioni e rende più chiaro quali risorse dati sono disponibili.

> [!example]
> ![[sicurezza-slide-190.png|300]]
>
> La figura evidenzia gli scopi della classificazione: individuare file sensibili, proteggere dati critici, tracciare i dati regolamentati, migliorare la ricerca e identificare dati duplicati o obsoleti.

Le buone pratiche indicate nelle slide sono:
- classificare i dati e le risorse secondo il livello di riservatezza; applicare crittografia e autenticazione a più fattori e mantenere aggiornati permessi e liste di controllo degli accessi;
- formare regolarmente i dipendenti sulla privacy, adattando la formazione agli standard aziendali e ai dati trattati nei diversi ruoli;
- usare controllo delle versioni, registri, checksum e funzioni hash per controllare i dati durante elaborazione, trasferimento e archiviazione; limitare le modifiche con controlli granulari degli accessi;
- verificare gli obblighi normativi: per esempio, nei trasferimenti di dati a fornitori terzi il GDPR richiede livelli adeguati di protezione e garanzie legali;
- predisporre ridondanza, *failover*, monitoraggio e backup, anche su cloud, per ripristinare i dati e mantenere la continuità operativa.

## Vettori e categorie di attacco

Un **vettore di attacco** è il metodo usato per accedere illegalmente a una rete, a un sistema o a una struttura, oppure per impedirne il funzionamento. Le slide distinguono vettori di ingegneria sociale elettronica, ingegneria sociale fisica e vulnerabilità tecniche, per esempio configurazioni errate. La catena di eventi che segue lo sfruttamento del vettore è il percorso di attacco.

Le categorie di attacchi più comuni comprendono:
- **Attacchi interni:** coinvolgono dipendenti, collaboratori o partner, che spesso hanno accesso a dati sensibili. Possono essere intenzionali (furto di dati, sabotaggio, divulgazione per denaro, vendetta o spionaggio industriale) oppure non intenzionali, per incuria o pigrizia, ad esempio cadendo in phishing o *vishing* o usando password banali.
- **Malware:** software concepito per danneggiare sistemi, reti o utenti, rubare dati o interrompere le operazioni. I virus si legano a file o programmi e si propagano quando vengono condivisi o eseguiti; possono corrompere file, rubare dati e danneggiare sistemi. I ransomware cifrano i file e chiedono denaro per la chiave di decifratura, bloccando sistemi e operazioni finché non viene pagato il riscatto. I trojan si presentano come software legittimi e possono creare backdoor per rubare dati, installare altro malware o assumere il controllo del dispositivo. I worm si replicano e diffondono in rete senza interazione umana, spesso sfruttando vulnerabilità dei sistemi operativi e infettando rapidamente molti dispositivi. Le botnet sono reti di dispositivi compromessi controllati da remoto, usate anche per attacchi DDoS, che sovraccaricano i sistemi con traffico illegittimo fino a renderli indisponibili.
- **Ingegneria sociale:** manipola le persone per ottenere informazioni o indurle ad azioni insicure. Il *phishing* usa e-mail o messaggi ingannevoli che sembrano legittimi per indurre a cliccare link dannosi, fornire credenziali o scaricare malware; può mirare a dipendenti con account privilegiati. Le frodi inducono persone o organizzazioni a divulgare dati riservati o fare pagamenti non autorizzati, per esempio fingendosi fornitori o dirigenti. Le truffe usano false pretese e senso di urgenza o paura per ottenere dati o denaro, come nelle false chiamate di assistenza tecnica o nelle finte lotterie. Le campagne di influenza diffondono disinformazione, spesso sui social media, per manipolare l'opinione pubblica o le decisioni e destabilizzare aziende o governi.
- **Errori di progettazione:** errori di codifica o configurazioni scorrette possono lasciare falle sfruttabili. Un esempio è la SQL injection, in cui una query inserita in un campo o modulo viene passata al database per alterarlo o prenderne il controllo.

## Aree della cybersecurity

La trasformazione digitale aumenta la superficie d'attacco e rende più complessi gli ambienti tecnologici. Le slide raccomandano una strategia unitaria e decentrata che isoli sistemi e applicazioni e distribuisca i controlli su più livelli.

> [!example]
> ![[sicurezza-slide-207.png|300]]

- **Sicurezza della rete:** protegge dispositivi, software e protocolli di comunicazione, mantenendo confidenzialità, integrità e disponibilità dei dati in transito. Le slide indicano i firewall come strumento principale: possono bloccare attacchi noti e prevenire quelli ignoti lasciando passare solo ciò che è indispensabile. Richiamano anche l'aggiornamento del personale tecnico sugli attacchi emergenti e sulle buone pratiche.
- **Sicurezza delle informazioni:** previene, identifica e corregge attacchi alle informazioni, anche non digitali. La sicurezza dei dati ne è un sottoinsieme e riguarda conservazione e trasmissione fra sistemi, database e filesystem. Gli strumenti di *data loss prevention* possono automatizzare rilevazione e classificazione.
- **Sicurezza del cloud:** protegge informazioni, applicazioni e servizi in cloud pubblico o privato. È spesso un'estensione delle regole aziendali; la difficoltà è dare accesso sicuro da client che possono essere poco protetti. Le slide citano *Identity and Access Management* (IAM) e *Multi-Factor Authentication* (MFA) per proteggere l'accesso.
- **Dispositivi di accesso:** laptop, desktop, smartphone e tablet sono possibili punti d'ingresso. Per i laptop usati da remoto le slide citano antivirus e autenticazione a più fattori; per i dispositivi mobili, strumenti di *Mobile Device Management* (MDM).
- **Sicurezza delle applicazioni:** si applica il principio *security by design*, integrando la sicurezza fin dalla progettazione, mantenendo soluzioni semplici, rispettando il GDPR e adottando misure preventive. Un *Web Application Firewall* filtra il traffico dell'applicazione e può prevenire code injection e cross-site scripting.
- **Zero trust:** nessun sistema, interno o esterno, è considerato affidabile per default. Si controllano gli accessi a ogni risorsa e si monitora l'intero ambiente, limitando i movimenti non autorizzati; l'identità va riconfermata quando si richiede accesso a una risorsa.
- **Sicurezza OT e IoT:** la sicurezza *Operational Technology* protegge i sistemi che controllano processi fisici, come produzione, energia e trasporti. Per l'IoT, diffuso anche in smart city, domotica e auto a guida autonoma, le slide citano autenticazione dei dispositivi, cifratura delle comunicazioni, segmentazione e monitoraggio. La convergenza fra IoT e OT dà luogo a sistemi cyber-fisici.

## MITRE ATT&CK

MITRE, ente fondato nel 1958 che gestisce centri di ricerca e sviluppo finanziati dal governo statunitense per affrontare sfide tecniche complesse, ha rilasciato nel 2015 il framework **ATT&CK** (*Adversarial Tactics, Techniques, and Common Knowledge*). È una base di conoscenze e un modello del comportamento degli aggressori, costruito su osservazioni reali. Nato per documentare le tattiche, tecniche e procedure (TTP) usate dopo la compromissione di sistemi Windows, si è esteso a Linux, macOS, dispositivi mobili, cloud e sistemi industriali.

Il modello distingue tattiche (obiettivi a breve termine), tecniche (mezzi per raggiungerli), tecniche secondarie più specifiche e procedure osservate, con i relativi metadati. ATT&CK non elenca tutti i vettori possibili: le slide indicano CAPEC (`https://capec.mitre.org/`) e CWE (`https://cwe.mitre.org/`) come riferimenti più adatti ai pattern di attacco e alle debolezze comuni del software.

Il **MITRE Cyber Analytics Repository (CAR)** (`https://car.mitre.org/`) raccoglie strumenti di analisi basati su ATT&CK. Per ciascuno documenta ipotesi, dominio operativo (host, rete o processo), tecniche e strategie collegate, glossario, pseudocodice (con implementazioni per Splunk ed EQL) e test. CAR include anche un modello dei dati osservabili e sensori per raccoglierli. I gruppi ATT&CK (`https://attack.mitre.org/groups`) sono cluster di attività monitorati con nomi comuni: organizzazioni diverse possono attribuire nomi differenti ad attività simili e le loro definizioni possono sovrapporsi solo in parte.

## IDS/IPS e framework NIST

I sistemi **IDS** (*Intrusion Detection System*) e **IPS** (*Intrusion Protection System* nella slide introduttiva; *Intrusion Prevention System* nella slide su SNORT) aiutano a identificare o prevenire intrusioni. Le slide citano SNORT (`https://snort.org/`), soluzione open source con servizi aggiuntivi di Cisco e Talos, e SURICATA (`https://suricata.io/`), sistema di *Network Security Monitoring* sostenuto da OISF che analizza traffico Web, SSL/TLS e DNS.

Il **NIST Cybersecurity Framework** è organizzato in cinque funzioni:
- **Identify:** conoscere risorse, rischi e minacce; comprende gestione degli asset, valutazione e strategia del rischio, identità e controllo degli accessi, politiche, condivisione di informazioni sulle minacce e rilevamento di anomalie.
- **Protect:** proteggere dati e risorse con controllo degli accessi, formazione, sicurezza dei dati, procedure, manutenzione, tecnologie protettive e pianificazione della risposta agli incidenti.
- **Detect:** individuare anomalie e incidenti tramite monitoraggio continuo, capacità di risposta, SIEM, EDR, analisi del comportamento di utenti ed entità e strumenti di indagine forense.
- **Respond:** gestire l'incidente e limitarne gli effetti con piani di risposta, mitigazione, comunicazione, miglioramento delle misure, segnalazioni legali e normative, analisi successiva e pianificazione del recupero.
- **Recover:** ripristinare le attività, i dati e i sistemi e prevenire incidenti futuri, aggiornando piani, procedure e comunicazioni sulla base delle lezioni apprese. Il recupero presuppone politiche di backup e disaster recovery.

> [!example]
> ![[sicurezza-slide-239.png|300]]

## Firewall

Un **firewall** controlla il traffico fra due o più reti secondo la politica di sicurezza: lascia passare il traffico autorizzato, rileva o segnala le violazioni e può svolgere funzioni di audit e accounting. Protegge riservatezza e integrità delle comunicazioni e controlla gli accessi alle risorse da dentro e fuori la intranet. Può inoltre gestire la sicurezza dei router, bilanciare il carico, offrire un'architettura client/server scalabile e controllare contenuti (virus, Java e ActiveX, URL, posta, HTTP e FTP); la politica può essere gestita centralmente e distribuita su più firewall.

Il firewall separa utenti *trusted* e *untrusted*: il traffico in entrata e in uscita attraversa il firewall e ogni socket (indirizzo IP e porta) viene verificato secondo le regole. I servizi pubblici vanno confinati a host specifici e controllati, chiudendo gli altri servizi agli altri host.

> [!example]
> ![[sicurezza-slide-252.png|300]]
> ![[sicurezza-slide-253.png|300]]
>
> La prima figura mostra il firewall fra la zona non fidata (Internet) e la zona fidata (LAN), a valle del router. La seconda rappresenta una rete perimetrale con router esterno, due reti perimetrali, un host a doppia interfaccia, router interno e rete interna.

Il firewall non protegge le macchine già compromesse nella zona fidata; più la rete è estesa, più è difficile mantenere tutti gli host allo stesso livello. Errori umani nelle regole possono comprometterne l'efficacia. La segmentazione di ambienti diversi (per esempio amministrazione e ricerca) la migliora. Le slide propongono, per un firewall Linux dedicato, un PC di fascia media con Linux, due schede di rete possibilmente ridondate e doppio alimentatore; raccomandano di disabilitare i servizi, l'accesso root e l'accesso remoto oppure limitarlo a indirizzi garantiti.

## Packet filtering con iptables

Un filtro di pacchetti analizza le intestazioni e decide il destino dei pacchetti. In Linux opera nel kernel; le slide descrivono **iptables**, filtro di quarta generazione introdotto nel 1999 in sostituzione di ipchains. Con Netfilter abilitato nel kernel (`CONFIG_NETFILTER=y`), il kernel mantiene la tabella `filter`, in cui iptables inserisce o rimuove regole.

Le regole possono controllare intestazioni IP (indirizzo sorgente e destinazione, protocollo, flag e opzioni come *source routing* e frammentazione) e TCP/UDP (porte sorgente e destinazione e flag TCP). Le azioni illustrate sono `ACCEPT` e `DROP`: quest'ultimo scarta il pacchetto senza avvisare il mittente oppure lo rifiuta con una risposta, per esempio *host unreachable*.

Il filtro può agire sul traffico in ingresso, per proteggere il sistema locale usando anche l'interfaccia da cui arriva il pacchetto, o in uscita, per gestire il traffico generato localmente. La tabella `filter` ha tre catene:
- `INPUT`: pacchetti destinati al sistema locale;
- `OUTPUT`: pacchetti generati dai processi locali;
- `FORWARD`: pacchetti inoltrati fra interfacce.

> [!example]
> ![[sicurezza-slide-260.png|300]]

Per ogni pacchetto ricevuto, il kernel determina prima la destinazione con il routing e lo valuta nella catena `INPUT`. Se la regola lo accetta e ci sono processi in attesa, viene consegnato al processo. Se non è accettato, può passare a `FORWARD` quando il forwarding è attivo e il pacchetto è destinato a un'altra interfaccia; se la regola `FORWARD` lo accetta, viene inoltrato. Se il forwarding non è attivo e il kernel non sa come inoltrarlo, viene scartato. I pacchetti generati da processi locali passano da `OUTPUT` e proseguono in rete solo se accettati. Una regola specifica l'operazione (aggiunta, cancellazione, inserimento o sostituzione), le condizioni e l'azione.

```bash
iptables -A INPUT -s 127.0.0.1 -p icmp -j DROP
iptables -D INPUT -s 127.0.0.1 -p icmp -j DROP
```

La prima regola scarta i pacchetti ICMP da `127.0.0.1`; la seconda cancella quella regola. Le condizioni possono usare `-s` e `-d` per indirizzi sorgente e destinazione (hostname, IP singolo o intervallo espresso con prefisso di rete o subnet mask), `-p` per il protocollo, `-i` per l'interfaccia d'ingresso (non con `OUTPUT`) e `-o` per quella d'uscita (non con `INPUT`); le slide indicano entrambe queste opzioni per `FORWARD`. `-f` seleziona i frammenti dal secondo in poi, `--tcp-flags` i flag TCP e `--source-port`/`--sport` e `--destination-port`/`--dport` porte singole o intervalli. `--tcp-flags` usa due campi: quali flag esaminare e quali devono risultare impostati.

Altri esempi delle slide: scartare i frammenti destinati a `192.168.1.1` con `iptables -A OUTPUT -f -d 192.168.1.1 -j DROP`; controllare tutti i flag TCP imponendo che siano impostati solo SYN e ACK con `iptables -A INPUT -p tcp --tcp-flags ALL SYN,ACK -j DROP`.

Le slide mostrano anche l'estensione `limit`, che limita la frequenza dei confronti (valore predefinito indicato: 3 al secondo), con esempi di regole per SYN flood e *ping of death*:

```bash
iptables -A FORWARD -p tcp --syn -m limit 1/s -j ACCEPT
iptables -A FORWARD -p icmp --icmp-type echo-request -m limit 1/s -j ACCEPT
```

## Audit e sistemi automatici

L'**audit** controlla e analizza la gestione e l'amministrazione dei sistemi. I log delle attività del sistema operativo, delle applicazioni e degli utenti sono la fonte primaria per rilevare attacchi e intrusioni. Devono contenere dati sufficienti a stabilire quando è avvenuto un evento e chi lo ha causato; la granularità dipende dal livello di sicurezza richiesto e dallo spazio disponibile. Un'azione eseguita da un utente a un'ora insolita può essere un segnale d'allarme. L'efficacia dell'audit dipende dai dati raccolti e dalla precisione dell'analisi; l'amministratore deve verificare che la registrazione sia configurata correttamente.

Software specializzati possono analizzare i dati di audit e identificare intrusioni durante o dopo un attacco. Alcuni riconoscono attacchi noti; altri individuano attività anomale. Le slide indicano come possibile evoluzione l'uso di metodi di analisi, comprese reti neurali, per inferire anomalie nell'attività dei sistemi e nelle modifiche ai file.

## Capitolo finale dal libro: Network Security Essentials

Il capitolo 1 di *Network Security Essentials* (William Stallings, 6ª edizione, 2017) distingue meglio alcuni obiettivi e metodi della sicurezza.

*Integrità dei dati* significa che dati e programmi sono modificati solo nei modi autorizzati; *integrità del sistema* significa che il sistema continua a svolgere la funzione prevista senza manipolazioni non autorizzate. Il libro separa inoltre la riservatezza dei dati dalla *privacy*, che riguarda il controllo delle persone su quali informazioni che le riguardano siano raccolte, conservate e divulgate. Aggiunge *autenticità* (verificare che identità, messaggio e origine siano genuini) e *accountability* (ricondurre un'azione in modo univoco a chi l'ha compiuta, anche tramite registri utili per indagini forensi).

Il libro distingue gli attacchi in:
- **Passivi:** osservano comunicazioni per leggere i contenuti o ricavare informazioni dai flussi di traffico. Sono difficili da rilevare; la difesa punta soprattutto a prevenirli, per esempio con la cifratura.
- **Attivi:** alterano i dati o creano flussi falsi. Comprendono impersonificazione (*masquerade*), ripetizione (*replay*), modifica dei messaggi e negazione del servizio. Sono difficili da prevenire in assoluto; la difesa mira a rilevarli e a ripristinare il servizio.

Nell'architettura X.800, un **servizio di sicurezza** applica una politica di sicurezza per proteggere risorse o trasferimenti; un **meccanismo** realizza uno o più servizi. X.800 raccoglie cinque categorie e quattordici servizi specifici. Tra questi, il libro distingue l'autenticazione dell'entità comunicante dall'autenticazione dell'origine dei dati; l'integrità può riguardare una connessione o un singolo blocco; il non-ripudio può fornire prova dell'origine o della ricezione. Fra i meccanismi specifici cita cifratura, firma digitale, controllo degli accessi, verifica d'integrità, scambio di autenticazione, inserimento di traffico per ostacolare l'analisi dei flussi, controllo del routing e notarizzazione tramite terza parte fidata. I meccanismi pervasivi comprendono funzionalità fidate, etichette di sicurezza, rilevamento degli eventi, audit trail e recupero.

I principi di progettazione sicura indicati dal libro sono: mantenere i meccanismi semplici (*economy of mechanism*); negare l'accesso per impostazione predefinita (*fail-safe defaults*); verificare ogni accesso (*complete mediation*); rendere aperto il progetto del meccanismo, mantenendo segrete le chiavi; richiedere privilegi distinti quando opportuno (*separation of privilege*); assegnare solo i permessi necessari (*least privilege*); ridurre i meccanismi condivisi; rendere le misure comprensibili e utilizzabili; isolare componenti e privilegi; incapsulare i dati; organizzare i controlli in moduli aggiornabili; applicare più livelli di difesa (*layering*); fare in modo che il sistema si comporti come gli utenti si aspettano (*least astonishment*).

La **superficie d'attacco** è l'insieme delle vulnerabilità raggiungibili e sfruttabili. Può essere di rete (protocolli, porte e servizi esposti), software (codice di applicazioni, utility e sistemi operativi) o umana (errori, ingegneria sociale e personale fidato). Ridurla aiuta a stabilire le priorità di verifica e rafforzamento; insieme alla difesa a più livelli riduce il rischio.

Un **albero di attacco** rappresenta in forma gerarchica un obiettivo come radice e i possibili sotto-obiettivi e modi per raggiungerlo come rami e foglie. Un nodo AND richiede tutti i sotto-obiettivi, un nodo OR ne richiede almeno uno; i rami possono indicare difficoltà o costo. L'albero aiuta a individuare vulnerabilità e a scegliere contromisure.

Nel modello generale di sicurezza di rete, mittente e destinatario comunicano attraverso un canale e un protocollo; una trasformazione di sicurezza protegge il messaggio usando informazioni segrete, per esempio una chiave. Una terza parte fidata può distribuire tali informazioni o arbitrare controversie. Il progetto deve quindi definire la trasformazione, generare il segreto, distribuirlo in modo sicuro e specificare il protocollo con cui le parti lo usano.
