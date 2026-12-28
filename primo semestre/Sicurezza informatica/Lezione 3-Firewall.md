# Firewall

Il firewall è uno strumento necessario, ma da solo non rende una macchina sicura. <u>Non è un singolo componente della rete, ma un insieme di componenti che cooperano tra loro:</u>

- firewall e *Intrusion Detection System* (IDS);
- scanner di contenuti di posta e web per virus e codice malevolo (*worm*);
- personal firewall.

*Osservazione:* il firewall rappresenta l'ultima linea di difesa perimetrale, a completamento dei livelli di difesa visti nella [[Lezione 1-Fondamenti di sicurezza informatica e protezione dei sistemi|Lezione 1]].

*Definizione:* i **firewall di rete** sono apparecchiature o sistemi che controllano il flusso del traffico tra due reti con livelli di sicurezza differenti (*different security postures*, NIST).

## La necessità dei firewall

I sistemi informativi aziendali sono evoluti da mainframe centralizzati a LAN, WAN private e infine connettività Internet. Essere connessi a Internet è ormai indispensabile per servizi e informazioni, ma espone la rete locale a minacce esterne.

Dotare ogni singola workstation e ogni server di difese autonome non è sempre sufficiente né sostenibile economicamente: in una rete con centinaia di sistemi eterogenei, ogni volta che emerge una vulnerabilità bisognerebbe aggiornare tutte le macchine coinvolte, con costi elevati di gestione e *patching*.

Il firewall si interpone tra la rete locale e Internet per stabilire un collegamento controllato ed erigere un perimetro di sicurezza esterno (*outer security wall*). Protegge la rete dagli attacchi provenienti da Internet e crea un **unico punto di passaggio obbligato (*single choke point*)** su cui applicare controlli e *auditing*. Può essere un singolo sistema o un insieme di sistemi cooperanti.

> [!info] Defense in depth
> Il firewall aggiunge uno strato di difesa che isola i sistemi interni dalle reti esterne, seguendo il principio della *difesa in profondità*.

## Obiettivi di progettazione e politica di accesso

Secondo Bellovin e Cheswick ([BELL94b]), un firewall deve soddisfare tre obiettivi:

1. **Tutto il traffico** (dall'interno verso l'esterno e viceversa) deve attraversare il firewall, bloccando fisicamente qualsiasi altro accesso alla rete locale.
2. **Solo il traffico autorizzato** può passare, secondo quanto stabilito dalla *security policy* locale.
3. **Il firewall stesso deve essere immune alla penetrazione:** richiede un sistema indurito (*hardened*) con un sistema operativo sicuro; in ambito governativo si richiedono spesso sistemi *trusted*.

La **politica di accesso del firewall (*firewall access policy*)** elenca i tipi di traffico autorizzati (intervalli di indirizzi, protocolli, applicazioni, contenuti) e deriva dall'analisi del rischio (*risk assessment*) e dalla politica di sicurezza aziendale.

La guida NIST **SP 800-41-1** elenca quattro categorie di caratteristiche su cui basare il filtraggio:

- **Indirizzi IP e valori di protocollo:** indirizzi sorgente e destinazione, porte, direzione, campi di livello rete e trasporto (usati da *packet filter* e *stateful inspection*).
- **Protocolli applicativi:** protocolli e contenuti autorizzati a livello applicativo (*application-level gateway*, per esempio filtraggio SMTP contro lo spam o HTTP verso siti consentiti).
- **Identità dell'utente:** tipicamente per utenti interni autenticati in modo forte (per esempio tramite IPsec).
- **Attività di rete:** orario della richiesta, *rate limiting* per rilevare scansioni, pattern di traffico.

**Capacità dei firewall:**

1. **Single choke point:** tiene fuori utenti non autorizzati, blocca servizi vulnerabili, difende da *IP spoofing* e attacchi di routing, semplificando la gestione della sicurezza.
2. **Monitoraggio degli eventi di sicurezza:** consente *auditing* e generazione di allarmi centralizzati.
3. **Piattaforma per funzioni di rete non di sicurezza:** *NAT* (traduzione di indirizzi privati in pubblici) e gestione di rete (statistiche e log d'uso).
4. **Piattaforma per IPsec e VPN:** supporto della modalità tunnel per le reti private virtuali.

**Limiti dei firewall:**

- non proteggono dagli attacchi che **aggirano** il firewall (connessioni *dial-out*, pool di modem per *dial-in*);
- non proteggono pienamente dalle **minacce interne** (dipendenti infedeli o utenti che collaborano inconsapevolmente con attaccanti esterni);
- non difendono da **reti wireless (WLAN)** mal protette accessibili dall'esterno, né da comunicazioni wireless dirette tra sistemi su lati opposti di un firewall interno;
- non bloccano **dispositivi portatili** (laptop, PDA) infettati fuori dalla rete aziendale e poi ricollegati all'interno.

> [!warning] Limiti operativi
> - Non proteggono le singole macchine: ogni host va configurato e protetto come se il firewall non esistesse.
> - Non difendono da vulnerabilità nuove e non ancora documentate nei protocolli.
> - Le regole di filtraggio sono difficili da progettare e mantenere (compromesso continuo tra libertà operativa e sicurezza).
> - Possono ridurre le prestazioni complessive della rete.

## Politiche di filtraggio e difesa perimetrale

Esistono due filosofie opposte per le regole di filtraggio:

- **Default deny (*default = discard*):** tutto ciò che non è espressamente autorizzato è proibito. È l'approccio più prudente, preferito da aziende e governi: si parte bloccando tutto e si abilitano i servizi uno per volta.
- **Default permit (*default = forward*):** tutto ciò che non è espressamente proibito è ammesso. È più comodo per gli utenti finali ma meno sicuro, perché costringe l'amministratore a rincorrere ogni nuova minaccia.

*Principio:* **difesa perimetrale**. Tutti i percorsi di ingresso alla rete privata vengono convogliati verso un unico punto controllato; all'interno della rete gli host si fidano reciprocamente.

**Servizi aggiuntivi (*add-on*) integrabili nel firewall:**

- **NAT (*static* e *hiding translation*):** mappa più indirizzi privati interni su un unico indirizzo pubblico, nascondendo la topologia interna.
- **DHCP:** assegna automaticamente indirizzi IP e parametri di rete agli host interni.
- **Cifratura (VPN):** cifra il traffico tra due gateway garantendo confidenzialità e integrità.
- **Filtraggio dei contenuti applicativi (*application content filtering*):** ispeziona payload applicativi (allegati di posta, pagine web) per bloccare virus e codice malevolo.

## Tipi di firewall

Un firewall può ispezionare il traffico a diversi livelli: singoli pacchetti, flussi di connessione a livello di trasporto oppure dettagli dei protocolli applicativi. Può operare come **filtro positivo** (lascia passare solo ciò che soddisfa i criteri) oppure come **filtro negativo** (scarta ciò che soddisfa determinati criteri).

### Packet filtering firewall

Applica una lista di regole a ogni pacchetto IP in ingresso e in uscita, decidendo se inoltrarlo (*forward*) o scartarlo (*discard*). Le regole valutano i campi delle intestazioni di rete e trasporto:

- indirizzo IP sorgente;
- indirizzo IP destinazione;
- porte di livello di trasporto sorgente e destinazione (TCP/UDP, per esempio SNMP o Telnet);
- campo *protocol* IP (indica il protocollo di trasporto);
- interfaccia di rete (per firewall con tre o più porte, quale interfaccia ha ricevuto o deve trasmettere il pacchetto).

Se un pacchetto corrisponde a una regola si esegue l'azione indicata; se nessuna regola corrisponde si applica l'azione di default (*deny* o *permit*).

> [!example] Ruleset di esempio per SMTP (Tabella 12.1 di Stallings)
> | Regola | Direzione | Indirizzo sorgente | Indirizzo dest. | Protocollo | Porta dest. | Azione |
> |------|-----------|-------------|-----------|----------|-----------|--------|
> | A    | In        | External    | Internal  | TCP      | 25        | Permit |
> | B    | Out       | Internal    | External  | TCP      | >1023     | Permit |
> | C    | Out       | Internal    | External  | TCP      | 25        | Permit |
> | D    | In        | External    | Internal  | TCP      | >1023     | Permit |
> | E    | Either    | Any         | Any       | Any      | Any       | Deny   |
>
> **Problema 1:** la regola D consente traffico esterno verso qualsiasi porta $>1023$. Un attaccante può aprire una connessione dalla propria porta 5150 verso un proxy web interno in ascolto sulla porta 8080. **Contromisura:** aggiungere il filtro sulla *porta sorgente* (25 per B e D, $>1023$ per A e C).
>
> **Problema 2:** le regole C e D permettono comunque a qualsiasi host interno di inviare posta verso l'esterno, e un attaccante esterno può falsificare (*spoof*) la porta sorgente 25 per contattare macchine interne. **Contromisura:** filtrare sul **flag ACK** di TCP, imponendo nella regola D che il flag ACK sia attivo (poiché TCP imposta ACK solo dopo che la connessione è già stata avviata dall'interno).

*Vantaggi:* semplicità, trasparenza per utenti e applicazioni, velocità elevata.

*Debolezze (SP 800-41-1):*

- non esamina i dati di livello superiore, quindi non blocca attacchi basati su vulnerabilità applicative o comandi specifici di un protocollo;
- logging limitato alle sole informazioni usate per il controllo di accesso (indirizzi sorgente/destinazione, tipo di traffico);
- non supporta schemi avanzati di autenticazione utente;
- vulnerabile ad attacchi che sfruttano debolezze di TCP/IP (come l'*IP spoofing* a livello 3), perché molti filtri non rilevano intestazioni alterate;
- esposto a falle dovute a errori di configurazione (poche variabili decisionali rendono facile autorizzare traffico indesiderato).

**Attacchi tipici ai packet filter e contromisure:**

- **IP address spoofing:** invio dall'esterno di pacchetti con indirizzo IP sorgente appartenente alla rete interna. *Contromisura:* scartare qualsiasi pacchetto con sorgente interna che arriva sull'interfaccia esterna (spesso configurato sul router esterno al firewall).
- **Source routing attacks:** la stazione mittente specifica manualmente il percorso del pacchetto per aggirare i controlli. *Contromisura:* scartare tutti i pacchetti con opzione di *source routing*.
- **Tiny fragment attacks:** frammentazione IP forzata per spostare l'intestazione TCP nel secondo frammento, aggirando le regole sulle porte TCP. *Contromisura:* imporre che il primo frammento contenga una porzione minima dell'header di trasporto; se il primo frammento viene rifiutato, memorizzare l'identificativo del pacchetto e scartare tutti i frammenti successivi.

### Stateful inspection firewall

Un packet filter tradizionale decide pacchetto per pacchetto senza memoria delle connessioni. Poiché la maggior parte delle applicazioni TCP usa porte server fisse (es. SMTP porta 25) e porte client effimere ($1024$–$65535$), un filtro statico è costretto ad aprire il traffico in ingresso su tutte le porte alte, creando una vulnerabilità sfruttabile.

Lo **stateful inspection firewall** stringe le regole mantenendo una **tabella di stato (*state table*)** delle connessioni TCP in uscita attualmente stabilite (Tabella 12.2 di Stallings). Il traffico in ingresso sulle porte alte viene consentito **solo** se corrisponde a una voce attiva nella tabella:

| Indirizzo sorgente | Porta sorgente | Indirizzo dest. | Porta dest. | Stato connessione |
|----------------|-------------|--------------|-----------|------------------|
| 192.168.1.100  | 1030        | 210.22.88.29 | 80        | Established      |
| 192.168.1.102  | 1031        | 216.32.42.123| 80        | Established      |

Oltre ai campi del packet filter, alcuni firewall stateful tracciano i **numeri di sequenza TCP** per prevenire il *session hijacking*, e ispezionano una porzione limitata di dati applicativi per protocolli noti (FTP, IM, SIP) in modo da riconoscere e tracciare eventuali connessioni secondarie correlate. Alla chiusura della sessione o alla scadenza del timeout, la voce viene rimossa dalla tabella.

### Application-level gateway (proxy applicativo)

Agisce da intermediario (*relè*) a livello applicativo. L'utente contatta il gateway usando l'applicazione (Telnet, FTP, HTTP), il gateway chiede l'host remoto di destinazione e richiede autenticazione (username e credenziali); solo se l'utente è autorizzato il gateway apre una seconda connessione verso l'host remoto e inoltra i dati applicativi tra i due estremi.

Se il gateway non implementa il modulo proxy per una certa applicazione, quel servizio non può attraversare il firewall. L'amministratore può anche abilitare solo un sottoinsieme sicuro dei comandi di un protocollo, bloccando il resto.

*Vantaggi:*

- sicurezza nettamente superiore ai packet filter: deve controllare solo poche applicazioni ammesse invece di gestire tutte le possibili combinazioni di porte TCP/IP;
- logging e auditing dettagliati del traffico a livello applicativo.

*Svantaggi:*

- elevato sovraccarico di elaborazione (*processing overhead*): ogni sessione richiede due connessioni separate giuntate sul gateway, che deve ispezionare e inoltrare tutto il traffico in entrambe le direzioni;
- supporto limitato alle sole applicazioni per cui esiste un modulo proxy.

### Circuit-level gateway (proxy di circuito)

Può essere un dispositivo autonomo oppure una modalità gestita da un application-level gateway per determinati servizi. Come il proxy applicativo, non permette una connessione TCP diretta end-to-end, ma instaura due connessioni TCP separate (una con l'host interno, una con l'host esterno).

Una volta stabilite le due connessioni, il gateway inoltra i segmenti TCP dall'una all'altra **senza esaminare il contenuto applicativo**: la sicurezza risiede interamente nella decisione iniziale di autorizzare o negare la connessione.

*Uso tipico:* quando l'amministratore si fida degli utenti interni, si usa il proxy applicativo sul traffico in ingresso (ispezionando i comandi) e il proxy di circuito sul traffico in uscita (riducendo l'overhead).

**Esempio: SOCKS** (RFC 1928, versione 5). Framework per applicazioni client-server su TCP e UDP che si colloca come strato sottile tra l'applicazione e il livello di trasporto (non fornisce instradamento di livello rete come ICMP).

Componenti di SOCKS:

- server SOCKS (tipicamente su firewall UNIX, disponibile anche per Windows);
- libreria client SOCKS installata sugli host interni protetti;
- versioni adattate (*SOCKS-ified*) dei client standard (FTP, Telnet), ottenute tramite ricompilazione o librerie dinamiche alternative.

Per connettersi attraverso il firewall, un client TCP apre una connessione verso la porta **1080** del server SOCKS; seguono negoziazione del metodo di autenticazione, autenticazione e richiesta di inoltro (*relay request*). Il server valuta la policy e apre la connessione remota o la rifiuta. Per UDP, il client usa comunque una connessione TCP autenticata per ottenere il permesso di inviare e ricevere datagrammi UDP finché la sessione TCP rimane attiva.

## Piattaforme firewall (firewall basing)

Un firewall viene comunemente installato su una macchina dedicata con un sistema operativo standard (UNIX/Linux), ma può esistere anche come modulo software integrato in un router o in uno switch LAN.

### Bastion host

Un **bastion host** è un sistema individuato dall'amministratore come **punto critico di forza** della sicurezza di rete, usato come piattaforma per ospitare *application-level* o *circuit-level gateway*.

Caratteristiche tipiche:

- piattaforma hardware con una versione sicura e indurita del sistema operativo (*hardened system*);
- installazione dei soli servizi essenziali (proxy per DNS, FTP, HTTP, SMTP);
- possibile richiesta di autenticazione aggiuntiva per accedere al bastion host, oltre all'autenticazione specifica di ciascun proxy;
- ogni proxy è configurato per supportare solo un sottoinsieme sicuro dei comandi del protocollo applicativo;
- ogni proxy limita l'accesso a uno specifico sottoinsieme di host interni protetti;
- registrazione dettagliata dei log di *audit* (tutto il traffico, ogni connessione, durata), indispensabile per rilevare e fermare gli attacchi;
- ogni modulo proxy è un piccolo componente dedicato alla sicurezza, molto più facile da verificare rispetto ai demoni standard (un server di posta UNIX supera spesso le 20.000 righe di codice, un mail proxy sta sotto le 1.000 righe);
- i proxy sono indipendenti l'uno dall'altro: se emerge una vulnerabilità si disattiva il singolo modulo senza compromettere gli altri, ed è semplice aggiungerne di nuovi;
- i proxy non hanno accesso al disco se non per leggere la configurazione iniziale, e le partizioni con gli eseguibili sono montate in sola lettura (*read-only*), rendendo difficile installare trojan o sniffer;
- ogni proxy gira come utente non privilegiato in una directory privata e isolata.

### Host-based firewall

Modulo software integrato nel sistema operativo o installato come componente aggiuntivo per proteggere un singolo host, molto diffuso sui server.

*Vantaggi:*

- regole di filtraggio costruite su misura per lo specifico server e le sue applicazioni;
- protezione indipendente dalla topologia di rete: intercetta sia attacchi esterni sia attacchi interni;
- affiancato a un firewall perimetrale aggiunge un ulteriore livello di difesa e permette di introdurre nuovi server con regole proprie senza riconfigurare il firewall di rete.

### Personal firewall

Controlla il traffico tra un singolo personal computer o workstation e Internet (o la intranet aziendale). In ambito domestico con più dispositivi, funzionalità simili possono risiedere anche nel router verso il modem DSL o via cavo.

È molto meno complesso dei firewall dedicati o per server: il suo obiettivo principale è bloccare gli accessi remoti non autorizzati al PC e monitorare le connessioni in uscita per individuare worm e malware.

Nei sistemi comuni (*netfilter* su Linux, *pf* su BSD e macOS) si configura da CLI o GUI: per default nega tutte le connessioni in ingresso non autorizzate e lascia passare quelle in uscita, consentendo di riattivare selettivamente servizi in ingresso (come file sharing 548/427, condivisione Windows 139, Web sharing 80/427, SSH 22, FTP 20–21 più 1024–65535 per le connessioni dati, condivisione stampanti 631/515, iChat 5297/5298, iTunes 3869, CVS 2401, Gnutella 6346, ICQ 4000, IRC 194, MSN 6891–6900, NTP 123, Retrospect 497, SMB 445, Timbuktu 407, VNC 5900–5902, WebSTAR Admin 1080/1443).

Funzionalità avanzate:

- **stealth mode:** scarta silenziosamente i pacchetti non richiesti, rendendo l'host invisibile alle scansioni su Internet;
- blocco del traffico UDP (accettando solo TCP sulle porte aperte);
- logging delle attività indesiderate;
- controllo delle applicazioni: solo programmi selezionati o firmati da una CA valida possono esporsi in rete.

## Posizionamento e configurazioni dei firewall

Il firewall funge da barriera tra sorgenti esterne non fidate e la rete interna; l'amministratore deve scegliere numero e collocazione degli apparati.

### Reti DMZ

Nelle architetture aziendali si distinguono un **firewall esterno** (ai margini della rete, subito dietro il *boundary router* verso Internet/WAN) e uno o più **firewall interni** (che proteggono il cuore della rete aziendale). Tra i due si colloca la **DMZ (*DeMilitarized Zone*)**, che ospita i sistemi accessibili dall'esterno ma bisognosi di protezione (web server aziendale, server di posta, server DNS).

- Il **firewall esterno** applica il controllo d'accesso ai sistemi in DMZ secondo le loro necessità di esposizione e fornisce una prima protezione alla rete aziendale.
- Il **firewall interno** svolge tre funzioni:
  1. applica un filtraggio più restrittivo rispetto al firewall esterno per proteggere server e workstation interni;
  2. fornisce protezione **bidirezionale (*two-way*)** verso la DMZ: protegge la rete interna da attacchi provenienti da host compromessi in DMZ (worm, rootkit, bot, malware) e protegge la DMZ da attacchi provenienti dalla rete interna;
  3. consente di separare più porzioni della rete interna tra loro (per esempio isolando i server interni dalle workstation degli utenti). È prassi comune collegare la DMZ a un'interfaccia di rete distinta del firewall esterno rispetto a quella usata per la rete interna.

### Virtual Private Network (VPN)

Una **VPN** collega computer o sedi aziendali attraverso una rete pubblica non sicura (Internet) usando cifratura e autenticazione nei livelli inferiori della pila (tipicamente **IPsec** a livello IP), offrendo una soluzione più economica delle linee private dedicate e abilitando l'accesso sicuro ai lavoratori remoti. Entrambi gli estremi devono condividere gli stessi protocolli di cifratura e autenticazione.

La collocazione della terminazione IPsec rispetto al firewall è decisiva (Figura 12.3 di Stallings):

- **IPsec integrato nel firewall:** soluzione preferibile, perché il firewall decifra il traffico VPN e può quindi applicare filtraggio, logging e scansione antivirus.
- **IPsec dietro (all'interno del) firewall:** il traffico VPN attraversa il firewall ancora cifrato in entrambe le direzioni, impedendo al firewall di filtrarlo, registrarlo o scansionarlo.
- **IPsec sul boundary router (fuori dal firewall):** sconsigliabile, perché il router di confine è un dispositivo meno protetto del firewall.

### Distributed firewall

Un'**architettura a firewall distribuito** combina firewall perimetrali dedicati (*stand-alone*, esterno e interno) con firewall residenti sugli host (*host-based* su centinaia di server e workstation, più personal firewall sugli endpoint locali e remoti), tutti gestiti da un controllo amministrativo centralizzato.

Offre protezione globale sul perimetro, difesa dalle minacce interne e regole su misura per singola macchina o applicazione. In questo scenario ha senso prevedere **sia una DMZ interna sia una DMZ esterna**: i server web con dati meno critici possono stare nella DMZ esterna (fuori dal firewall esterno) protetti dal proprio firewall *host-based*. Un elemento chiave è il **monitoraggio centralizzato di sicurezza** (*security monitoring*): aggregazione e analisi dei log, statistiche e monitoraggio granulare dei singoli host.

### Riepilogo delle topologie di posizionamento

1. **Host-resident firewall:** software firewall su PC e server, usabile da solo o in difesa in profondità.
2. **Screening router:** singolo router con packet filtering (stateless o stateful) tra rete interna ed esterna; tipico di ambienti SOHO.
3. **Single bastion inline:** un unico apparato firewall (stateful e/o proxy applicativo) posto tra router interno ed esterno (Figura 12.1a); tipico di piccole e medie organizzazioni.
4. **Single bastion T:** come il precedente, ma con una terza interfaccia di rete sul bastion host dedicata alla DMZ; comune nelle medie e grandi organizzazioni.
5. **Double bastion inline:** DMZ racchiusa tra due firewall bastion in serie (Figura 12.2); comune nelle grandi aziende e nei governi.
6. **Double bastion T:** due firewall bastion con la DMZ attestata su un'interfaccia separata; usato da grandi organizzazioni e governi (richiesto dallo standard governativo australiano ACSI33).
7. **Distributed firewall configuration:** combinazione di firewall perimetrali e host-based gestiti centralmente (Figura 12.4); adottata da grandi aziende e governi.
