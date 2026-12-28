# Packet filter, proxy gateway, ambienti di rete e IDS

I firewall operano con velocità molto elevata per non fare da collo di bottiglia alle comunicazioni di rete. Il loro comportamento dipende strettamente dal livello della pila [[Lezione 2-Architettura delle reti, stack TCP-IP e protocolli applicativi|TCP/IP]] su cui prendono le decisioni di filtraggio.

## Packet filter firewall

Un *packet filter* decide se un pacchetto può passare o meno basandosi esclusivamente sulle informazioni presenti nelle intestazioni dei protocolli fino al livello di trasporto.

### Filtri a livello 3 e boundary router

Operano tipicamente sui router di confine (*boundary router*) esaminando:

- *Source address* del pacchetto (indirizzo IP sorgente);
- *Destination address* del pacchetto (indirizzo IP destinazione);
- tipo di traffico (protocolli di livello 3 come IP, ICMP, IPX, oppure protocolli di livello 2);
- caratteristiche del livello 4 (porta sorgente e porta destinazione TCP/UDP);
- informazioni interne al router (interfaccia fisica di ingresso e di uscita del pacchetto, utile per router con più interfacce di rete).

*Vantaggi:*
- semplicità di implementazione;
- trasparenza per l'utente e per le applicazioni;
- altissima velocità di elaborazione.

*Svantaggi:*
- nessun controllo per filtrare comandi o funzioni ai livelli più alti (mancanza di *user authentication*);
- funzioni di log praticamente inefficaci a fini di sicurezza applicativa;
- difficoltà nella formulazione e manutenzione di buone regole prive di falle.

### Regole e azioni del packet filter

Un ruleset di packet filtering definisce l'azione da intraprendere su ciascun pacchetto:

- *Accept:* il pacchetto è conforme alla regola e viene inoltrato;
- *Deny:* il pacchetto viene bloccato e viene inviata una notifica ICMP di errore all'host mittente;
- *Discard:* il pacchetto viene eliminato silenziosamente senza alcuna notifica (*black hole* = il firewall risulta trasparente all'esterno, non rivelando la propria presenza all'attaccante).

Una generica regola di chiusura (politica di *default deny*) si scrive impostando ogni campo a `Any` e l'azione su `Deny`, in modo da bloccare tutto il traffico non esplicitamente autorizzato dalle regole precedenti.

> [!tip] Ricorda
> Le prime 1023 porte sono le *well-known ports*, riservate a servizi di rete prestabiliti (come HTTP 80 o Telnet 23). Quando un client contatta un servizio remoto, alloca dinamicamente una porta con numero $> 1023$ a cui il server invierà le risposte. Una volta che la porta non è più necessaria, questa viene chiusa.

### Limite dei filtri statici e stateful inspection

In una connessione client-server (ad esempio Telnet verso la porta 23), il client $A$ invia pacchetti con porta sorgente $x > 1023$ e porta destinazione 23; il server $B$ risponde con porta sorgente 23 e porta destinazione $x$. Per consentire al client di ricevere la risposta con un filtro statico, bisognerebbe aprire tutte le porte alte verso la rete interna:

| Source address | Source port | Destination address | Destination port | Action |
| --- | --- | --- | --- | --- |
| Any | Any | 192.168.1.0/24 | > 1023 | Allow |

Questa regola espone la rete a rischi gravi: un attaccante esterno può fare spoofing (inviando pacchetti con porta sorgente 80 o 23) per penetrare indisturbato verso le porte superiori a 1023 degli host interni.

Per superare questo limite, gli **stateful inspection firewall** incorporano controlli a livello 4 e costruiscono dinamicamente una *state table* per validare il traffico di ritorno (*inbound*):

| Source address | Source port | Destination address | Destination port | Action |
| --- | --- | --- | --- | --- |
| 192.168.1.100 | 1030 | 210.9.88.29 | 80 | Established |

Quando un client interno avvia una connessione verso l'esterno, il firewall memorizza temporaneamente la quadrupla (indirizzi e porte). Quando arriva un pacchetto dall'esterno, il firewall lo lascia passare solo se appartiene a una sessione già registrata nella tabella come stabilita (*Established*). Al termine della sessione o dopo un timeout, la voce viene eliminata.

## Application-proxy gateway

Un *application-proxy gateway* (o proxy applicativo) opera a livello applicativo (livello 7) fungendo da relè completo tra l'host esterno e l'host interno:

$$\text{Outside host} \longleftrightarrow \text{Outside connection} \longleftrightarrow \text{Application gateway} \longleftrightarrow \text{Inside connection} \longleftrightarrow \text{Inside host}$$

Non esiste mai una connessione diretta a livello di trasporto tra l'host esterno e quello interno: il client stabilisce una connessione TCP con il gateway proxy, il quale analizza i dati a livello applicativo e, se autorizzati, instaura una seconda connessione distinta verso la destinazione finale inoltrando le richieste per conto del client.

### Filtri a livello 7

- Il routing tra le due interfacce di rete è effettuato a livello applicativo dal software del firewall: in caso di malfunzionamento o arresto del software, il routing è disabilitato (comportamento sicuro per default).
- Possibilità di autenticazione dell'utente (*user authentication*): credenziali utente (username e password), token hardware/software, autenticazione biometrica (remota solo come fattore supplementare).
- Filtri su specifici comandi del protocollo applicativo (ad esempio permettendo comandi `GET` in HTTP ma bloccando `PUT` o `DELETE`).

*Vantaggi:*
- sicurezza nettamente superiore ai packet filter;
- controllo mirato su un numero circoscritto di applicazioni (HTTP, FTP, posta elettronica);
- facilità di registrazione nei log e auditing approfondito del traffico.

*Svantaggi:*
- significativo sovraccarico di elaborazione (*processing overhead*) su ogni singola connessione;
- supporto limitato alle sole applicazioni espressamente implementate nel gateway.

### Proxy server dedicati

Sono server proxy specializzati per singole applicazioni che affiancano il gateway principale nell'ispezione dei contenuti (*content inspection*):

- scansione antivirus centralizzata;
- blocco di codice malevolo (*malicious code*, come applet Java, controlli ActiveX, codice JavaScript ostile, macro di documenti Word);
- gestione efficiente delle connessioni in uscita (*outbound*), come *web cache proxy* (per ridurre latenza e consumo di banda) ed *email proxy*.

I **personal firewall** proteggono invece esclusivamente la singola macchina su cui sono installati (come il firewall di Windows XP o ZoneAlarm), risultando essenziali per utenti mobili che si collegano da reti esterne non fidate.

## Ambienti di configurazione dei firewall

Nella progettazione delle architetture di sicurezza perimetrale si applicano alcune linee guida fondamentali:

- principio *KISS* (*Keep It Simple, Stupid!*): architetture semplici riducono gli errori di configurazione;
- utilizzo dei dispositivi di rete secondo il loro scopo naturale;
- sicurezza a più livelli (*defense in depth*): se è possibile impiegare più firewall in cascata o con ruoli differenziati, è sempre opportuno usarli;
- monitoraggio costante delle minacce provenienti dall'interno della rete stessa.

### DMZ e service leg

La *DeMilitarized Zone* (DMZ) è una sottorete cuscinetto interposta tra la rete pubblica esterna (Internet) e la rete interna protetta. Serve a ospitare i server che devono erogare servizi all'esterno (come Web server pubblici e server DNS):

- il *boundary router* (con filtri a pacchetto) riceve il traffico dall'ISP e lo convoglia verso la rete DMZ esterna;
- il *Main Firewall* controlla l'accesso pubblico e instrada le richieste verso l'External Web Server in DMZ;
- un secondo firewall (*Internal Firewall*) separa rigidamente la DMZ dalla rete interna protetta (*Interior Protected Network*), dove risiedono i server critici (come l'Internal Email Server e i database);
- la DMZ non può mai iniziare connessioni verso la rete interna: è la rete interna che può accedere alla DMZ. Se un server pubblico in DMZ viene compromesso, l'attaccante si trova confinato nella DMZ e bloccato dal firewall interno.

Nella variante **service leg**, il firewall dispone di una terza interfaccia dedicata ("gamba di servizio") a cui è collegata la DMZ, gestendo con un unico apparato la separazione tra traffico esterno, DMZ e LAN protetta.

### VPN e segmentazione Intranet/Extranet

- **VPN:** protocolli come IPSec, PPTP (sviluppato da Microsoft) e L2TP consentono di stabilire tunnel cifrati sicuri attraverso reti pubbliche. È possibile integrare le funzioni di terminazione VPN direttamente nel firewall, ma le operazioni crittografiche comportano un pesante impatto prestazionale sull'apparato.
- **Intranet ed Extranet:** i firewall vengono utilizzati per segmentare le reti interne (*Intranet*), isolando reparti critici, oppure per connettere in modo controllato partner commerciali e sedi distaccate (*Extranet*).

### Hub, switch e isolamento del traffico

- Gli **hub** sono dispositivi di livello 1 che replicano il traffico in *broadcast* su tutte le porte: ogni macchina collegata può intercettare (*sniffing*) tutto il traffico in transito.
- Gli **switch** sono apparati di livello 2 (bridge multiporta) che instradano i frame solo verso la specifica porta a cui è collegato il dispositivo destinatario in base al MAC address. Non consentono lo sniffing passivo tra porte diverse, rendendo l'ambiente sicuro per DMZ e sottoreti protette.
- *Attenzione con gli IDS:* l'isolamento del traffico operato dagli switch impedisce a una sonda IDS collegata a una normale porta di osservare il traffico delle altre porte. Per consentire il monitoraggio è necessario configurare una porta di *port mirroring* (SPAN), sulla quale lo switch inoltra una copia di tutti i frame transitanti.

## Intrusion Detection System (IDS)

I sistemi IDS rilevano e notificano (e nei sistemi di prevenzione IPS bloccano) tentativi di accesso non autorizzati o attività malevole sui sistemi di rete.

Gli IDS interagiscono direttamente con i firewall: quando la sonda IDS rileva un attacco (come un tentativo di DoS o una scansione aggressiva delle porte), istruisce dinamicamente il firewall per bloccare tempestivamente l'indirizzo IP dell'attaccante.

### Host-based IDS (HIDS)

Installato sulla singola macchina da proteggere, analizza log di sistema, chiamate di sistema e integrità dei file locali. È strettamente dipendente dal sistema operativo dell'host.

*Punti negativi:*
- impatto diretto sulle prestazioni e sulle risorse di calcolo della macchina;
- difficoltà nel riconoscere e mitigare attacchi di tipo DoS che saturano la rete;
- potenziale impatto sulla stabilità del sistema operativo ospitante.

### Network-based IDS (NIDS)

Dislocato in punti strategici della rete, monitora i pacchetti in transito analizzandoli alla ricerca di firme di attacco (*attack signatures*). Un singolo NIDS è in grado di monitorare molteplici macchine e intere sottoreti senza gravare sui singoli host.

*Punti negativi:*
- incapacità tipica di riassemblare e correlare firme di attacco distribuite o frammentate su più pacchetti TCP/IP distinti;
- necessità di collegarsi a switch dotati di funzionalità di *port mirroring*;
- le interfacce configurate in *promiscuous mode* (indispensabili per catturare tutto il traffico) sono facilmente individuabili in rete e possono essere rese bersaglio di attacchi DoS mediante invio massiccio di traffico inutile per saturarne la capacità di analisi;
- i NIDS sono spesso essi stessi oggetto diretto dell'attacco (DoS) che dovrebbero monitorare.

## Complementi dal libro di testo

Il Capitolo 11 del libro (*Intruders*) approfondisce le classi di intrusi, le tecniche di rilevamento delle intrusioni e la gestione delle password (per il *bastion host* e le relative configurazioni cfr. [[Lezione 3-Firewall#Bastion host|Lezione 3]] e [[Lezione 5-IDS, ambienti di rete, configurazioni dei firewall e TLS#Configurazioni dei firewall|Lezione 5]]).

**Classi di intrusi (Anderson):**

- **Masquerader:** individuo non autorizzato (tipicamente esterno) che supera i controlli di accesso per sfruttare l'account di un utente legittimo.
- **Misfeasor:** utente legittimo (tipicamente interno) che accede a dati o risorse non autorizzate oppure abusa dei privilegi concessi.
- **Clandestine user:** attaccante (interno o esterno) che ottiene controllo da supervisore sul sistema per eludere controlli di accesso e sopprimere l'auditing.

**Tecniche di rilevamento:**

- **Statistical anomaly detection:** raccoglie dati sul comportamento normale degli utenti e costruisce un profilo statistico; ogni deviazione significativa viene segnalata. Usa metriche come contatori, *gauge* (misure puntuali), *interval timer* e utilizzo delle risorse, valutate con media e deviazione standard, analisi multivariata, processi di Markov, serie temporali o test operazionali.
- **Rule-based detection:** confronta il comportamento osservato con regole che descrivono attacchi noti (*signature* / penetrazione) oppure comportamenti anomali.

**Base-rate fallacy:** negli IDS, se il numero reale di intrusioni è molto piccolo rispetto al numero di operazioni legittime, anche un sistema con ottima accuratezza produce un tasso elevato di falsi allarmi rispetto ai veri positivi. Questo rende molto difficile ottenere contemporaneamente un alto tasso di rilevamento e un basso numero di falsi positivi.

**IDS distribuiti, IDMEF e honeypot:** un *distributed intrusion detection system* combina un gestore centrale con agenti locali (HIDS/NIDS); per l'interoperabilità, l'IETF ha definito il formato XML **IDMEF** (RFC 4765/4766) e il protocollo di scambio sicuro **IDXP** (RFC 4767). Gli **honeypot** sono sistemi esca privi di valore produttivo pensati per attirare gli attaccanti lontano dai sistemi critici: ogni interazione con essi è sospetta. Possono essere posizionati fuori dal firewall esterno (per rilevare attacchi esterni), in DMZ (protetti dal firewall interno) o nella rete interna (per rilevare attaccanti interni, col rischio che se compromessi vengano usati come base d'attacco interna).

**Gestione delle password (Cap. 11.3):** le principali minacce sono attacchi offline/online di forza bruta e a dizionario (mitigati da *account lockout*, tipicamente max 5 tentativi), attacchi con password popolari, indovinamento mirato, *workstation hijacking* (mitigato da logout automatico per inattività), errori utente (password scritte, condivise o predefinite), riutilizzo su più sistemi e *electronic monitoring* su rete. Per proteggere il file delle password si usa lo schema UNIX con **hash lento e salt**: il *salt* (valore casuale salvato in chiaro accanto all'hash) impedisce l'uso di tabelle precomputate e fa sì che due utenti con la stessa password abbiano hash diversi, mentre la lentezza della funzione hash rallenta il cracking offline. Le strategie per ottenere password robuste sono quattro:

1. **User education:** linee guida agli utenti (poco efficace da sola su larga scala).
2. **Computer-generated passwords:** password generate dal sistema (difficili da ricordare, spingono gli utenti a scriverle).
3. **Reactive password checking:** il sistema esegue periodicamente un password cracker sulle password esistenti e fa cambiare quelle deboli (lascia finestre di vulnerabilità e richiede molta CPU).
4. **Proactive password checking:** controlla la robustezza al momento della scelta della password, bloccando quelle deboli (implementabile in modo compatto ed efficiente tramite **Bloom filter**, una struttura dati probabilistica che verifica l'appartenenza a un dizionario di password vietate con pochissima memoria).

