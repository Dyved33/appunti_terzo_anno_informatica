# Sicurezza di rete moderna

Questa lezione raccoglie i contenuti del modulo 1 del materiale didattico sulla sicurezza della posta elettronica. L'obiettivo è capire come si autentica un dominio mittente, come si firma l'integrità di un messaggio e come si allineano i due mondi attraverso DMARC, con i loro limiti.

## Perché la posta è un caso difficile
SMTP nasce come infrastruttura di consegna federata: il nome visibile del mittente non prova l'origine. Le minacce tipiche sono lo spoofing del dominio, il phishing, la modifica in transito, la compromissione di un account, l'inoltro e l'abuso del recapito.

Autenticare il dominio e il server di invio non coincide con autenticare la persona né con cifrare il contenuto. Per questo serve un approccio multilivello: TLS tra MTA, firme del messaggio, DNS, policy di dominio e filtri antiphishing sono controlli complementari.

Il percorso del messaggio segue ruoli diversi: l'utente usa il MUA, il server submission (MSA) autentica l'utente e accetta l'invio (solitamente sulla porta 587), gli MTA instradano la posta interrogando i record MX e trasferendo messaggi via SMTP tra domini, e l'MDA consegna nella casella; IMAP e webmail sono fasi distinte dalla trasmissione SMTP.

## Envelope e intestazione From
L'identità usata per il recapito non è necessariamente quella che il destinatario vede nella sua interfaccia. Nello envelope SMTP, MAIL FROM o HELO/EHLO partecipano alla valutazione SPF, ma non rappresentano necessariamente il mittente visualizzato. Il dominio visibile nell'intestazione `From` è il riferimento usato da DMARC per l'allineamento. Il `Return-Path` conserva tipicamente il reverse-path dell'envelope: confrontarlo con `From` evita conclusioni errate.

## MIME e contenuti multiparte
Il corpo testuale, l'HTML e gli allegati viaggiano in strutture MIME; alcune trasformazioni impattano le firme. L'header MIME definisce Content-Type, encoding e boundary per le parti del corpo. Un rischio pratico è che banner, disclaimer e footer inseriti da gateway possano cambiare il body e invalidare DKIM. Un messaggio con allegato cifrato non rende automaticamente protetti header, metadati e caselle.

## Firma digitale del messaggio
La firma digitale prova il possesso della chiave privata associata al firmatario e l'integrità del dato firmato. Il mittente calcola un digest e lo firma con una chiave privata: il digest non è cifratura del contenuto. Il destinatario usa la chiave pubblica e controlla il digest; serve una base attendibile per associare chiave e identità. La firma non garantisce riservatezza: client compromessi e chiavi rubate possono emettere firme formalmente valide.

## Cifratura del contenuto (busta digitale ibrida)
La cifratura del contenuto usa solitamente una chiave simmetrica casuale protetta tramite crittografia asimmetrica. Il client cifra il messaggio con una chiave simmetrica di sessione e un algoritmo autenticato appropriato. La chiave di sessione viene incapsulata o cifrata per il destinatario mediante la sua chiave pubblica. Occorre verificare correttamente la chiave pubblica del destinatario: altrimenti è possibile cifrare per l'avversario.

## PGP e S/MIME
PGP e S/MIME rimangono modelli utili di firma e cifratura end-to-end, ma non risolvono da soli la falsificazione dei domini. OpenPGP è un ecosistema basato su chiavi e certificazioni proprie; gestione delle chiavi e usabilità sono parte del problema. S/MIME usa certificati X.509 e fiducia tramite PKI, frequente in ambienti gestiti, organizzazioni e caselle aziendali. SPF, DKIM e DMARC affrontano problemi distinti: conservare schemi crittografici, trust model e limiti, senza dedicare molte ore ai vecchi formati di pacchetto.

## SPF: autorizzare i server di invio
*Definizione:* SPF (Sender Policy Framework) consente a un dominio di pubblicare in DNS quali sistemi possono spedire posta per un'identità di envelope.

La policy SPF è un record TXT nel DNS del dominio di riferimento e può contenere ip4, ip6, a, mx, include e all. L'MTA ricevente considera l'IP della connessione e l'identità SMTP appropriata, non il solo From mostrato in webmail.

Gli esiti SPF sono pass, fail, softfail, neutral, none, temperror e permerror: hanno significati distinti, da non appiattire a sì/no.

Leggere un record SPF richiede di interpretare ogni meccanismo insieme a qualificatori, riferimenti DNS e default finale. Ad esempio, `v=spf1 ip4:192.0.2.0/24 include:_spf.example -all`: gli indirizzi sono riservati alla documentazione. Non è una semplice inclusione testuale: il controllo del dominio referenziato determina l'esito del meccanismo. I limiti sulle query DNS in SPF evitano espansioni costose: troppe interrogazioni portano a permerror.

## SPF e inoltro: rottura prevedibile
Un forwarder introduce un nuovo IP sorgente, mentre il dominio originario può rimanere nell'envelope. Se A invia a B e B inoltra a C senza riscrittura adeguata dell'identità SMTP di ritorno, l'IP di B non figura nell'SPF del dominio di A: presso C la verifica può fallire nonostante la mail sia legittima. Le mitigazioni prevedono che forwarder e destinatari usino, quando appropriato, SRS, DKIM e informazioni ARC; nessuna è magica.

## DKIM: autenticare una firma di dominio
*Definizione:* DKIM consente al dominio firmatario di applicare una firma a header selezionati e al corpo, verificabile con chiave pubblica DNS.

Nell'header `DKIM-Signature`, `d=` indica il dominio firmatario, `s=` il selettore, `h=` gli header firmati, `bh=` l'hash del body e `b=` la firma. La chiave pubblica viene ricercata in `s._domainkey.d`; i selettori permettono rotazione e più firmatari.

Attenzione: `dkim=pass` certifica una firma valida per `d=`, non necessariamente l'autenticità del `From` visibile.

La canonicalization (simple o relaxed) governa quali modifiche sintattiche la firma può tollerare. Le regole di canonicalization sono applicate prima di calcolare hash e firma. Una lista che aggiunge un footer o altera oggetto/header firmato può invalidare una firma DKIM preesistente. Una firma valida può essere applicata da un servizio terzo: l'allineamento DMARC rimane necessario.

## SPF e DKIM non sono sostituti
SPF attesta un canale di invio rispetto al dominio dell'envelope; DKIM attesta un contenuto firmato. SPF è sensibile al percorso di trasporto e può fallire con l'inoltro tradizionale. DKIM sopravvive spesso agli inoltri che non alterano il messaggio firmato, ma non a modifiche incompatibili. DMARC collega la verifica riuscita almeno di un meccanismo con il dominio del mittente che l'utente vede: SPF = percorso, DKIM = firma, DMARC = allineamento.

## DMARC: l'allineamento è il punto
*Definizione:* DMARC passa quando SPF oppure DKIM passa ed è allineato con il dominio dell'header `From`.

Il dominio autenticato in SPF deve coincidere o essere allineato organizzativamente a quello del From. Il dominio `d=` della firma DKIM valida deve risultare allineato, secondo la modalità relaxed o strict. SPF=pass e DKIM=pass su domini terzi non allineati non bastano a superare DMARC.

## DMARC: una matrice di decisione
Valutare due dimensioni distinte: pass/fail del meccanismo e allineamento del suo dominio.
- Caso A: SPF passa e si allinea; DKIM fallisce: DMARC passa grazie a SPF.
- Caso B: SPF fallisce; DKIM passa ma con `d=` non allineato: DMARC fallisce. Pass non allineato è insufficiente. Entrambi assenti: DMARC fail.
- Caso C: SPF fallisce; DKIM passa e si allinea: DMARC passa; una sola strada allineata è sufficiente.

## DMARC: policy e gradualità
Il record di policy comunica il trattamento richiesto dal dominio, non una garanzia di recapito.
- `p=none`: permette osservazione e raccolta di report; non richiede quarantena o rifiuto per i fallimenti DMARC.
- `p=quarantine`: chiede di trattare i messaggi non conformi come sospetti, ad esempio con filtraggio o quarantena.
- `p=reject`: chiede il rifiuto dei messaggi non conformi; il comportamento resta nelle mani del ricevente e delle sue policy.

## DMARC: reporting aggregato
I report aggregati XML aiutano a scoprire mittenti legittimi non autorizzati e abuso di dominio. `rua` indirizza i report aggregati; gli XML descrivono IP sorgenti, conteggi, valutazioni e policy applicata. L'analisi di IP e volume consente di distinguere canali ufficiali, fornitori terzi, inoltri e probabili abusi prima di stringere la policy. Le statistiche dei riceventi non sono complete né uniformi: non rappresentano necessariamente ogni singola mail.

## ARC: preservare esiti intermedi
*Definizione:* ARC (Authenticated Received Chain) conserva dichiarazioni verificabili sugli esiti osservati durante il percorso del messaggio.

ARC-Authentication-Results, ARC-Message-Signature e ARC-Seal formano un insieme per ciascun intermediario. Una lista può cambiare l'email: le verifiche del destinatario finale possono differire da quelle iniziali. `arc=pass` verifica struttura e integrità della catena; non implica che gli intermediari meritino fiducia. La fiducia accordata alle asserzioni ARC è una decisione locale del ricevente, non un risultato crittografico automatico. Un intermediario malevolo può produrre affermazioni firmate ma false: ARC non converte firme in verità.

## BIMI e loghi nel client di posta
BIMI lega indicatori di brand a un ecosistema di autenticazione del dominio e a requisiti dei provider. I provider che lo supportano richiedono normalmente DMARC con enforcement; le regole concrete variano. Un record DNS BIMI fa riferimento a un logo; alcuni client richiedono certificati del marchio VMC/CMC. Un logo visualizzato non garantisce bontà del messaggio; il suo ruolo è soprattutto anti-impersonation e UX.

## Autenticità del dominio e sicurezza del contenuto
Una mail correttamente autenticata può essere fraudolenta: SPF, DKIM e DMARC non sono filtri di contenuto. Un account legittimo compromesso permette a un attaccante con credenziali vere di inviare email che superano tutte le verifiche di dominio. Domini registrati per imitare marchi possono essere correttamente configurati e autenticati. Le difese aggiuntive sono classificazione dei contenuti, protezione endpoint, MFA, sensibilizzazione e monitoraggio dei segnali di frode.

## DNS e autenticazione: fiducia nella risposta
SPF e DKIM assumono che i dati DNS recuperati siano corretti: il protocollo e il deployment DNS contano. Il ricevente interroga resolver e cache; indisponibilità DNS e risposte incoerenti possono modificare le valutazioni. Quando utilizzato correttamente, DNSSEC aggiunge autenticità ai dati DNS, ma non sostituisce SPF, DKIM o DMARC. È importante distinguere una policy che fallisce da un errore temporaneo di interrogazione, registrando il codice diagnostico.

## TLS 1.3, QUIC e HTTP/3

### Che cosa protegge TLS
TLS protegge i dati di applicazione da un avversario di rete che può osservarli, ritardarli, modificarli o reiniettarli. L'handshake negozia parametri, autentica il server e deriva le chiavi; il record layer protegge i dati. TLS non protegge un endpoint compromesso e non decide se una richiesta HTTP sia legittima dal punto di vista applicativo.

HTTP/1.1 e HTTP/2 sono comunemente trasportati su TCP con TLS. HTTP/3 usa QUIC sopra UDP: UDP è il trasporto dei datagrammi, mentre QUIC realizza affidabilità, ritrasmissione, controllo della congestione e stream. QUIC integra il protocollo TLS 1.3 per l'handshake; i messaggi TLS viaggiano nei frame CRYPTO e non esiste un record layer TLS tradizionale sotto HTTP/3.

### Handshake e derivazione delle chiavi
Nel caso tipico completo TLS 1.2 richiede più turni di messaggi e presenta più varianti di negoziazione; la stima didattica usuale è 2-RTT, non una regola universale di latenza. TLS 1.3 può completare l'handshake in 1-RTT quando il ClientHello include un *key share*. Il client annuncia `supported_versions`, `supported_groups`, `key_share` e parametri applicativi; il server sceglie i parametri e, dopo ServerHello, i messaggi principali dell'handshake sono cifrati. I messaggi Finished verificano il transcript, cioè la sequenza dell'handshake, e legano le chiavi alla negoziazione.

Con ECDHE i peer combinano contributi effimeri per derivare un segreto condiviso senza inviarlo in rete. La *forward secrecy* limita l'effetto della futura sottrazione della chiave privata del certificato: da sola non consente di ricostruire le vecchie chiavi effimere. Non protegge una sessione compromessa mentre è attiva, endpoint vulnerabili o chiavi di sessione registrate.

HKDF deriva segreti separati per handshake e dati applicativi. Il transcript entra nelle derivazioni; `KeyUpdate` aggiorna le chiavi del traffico durante la connessione. In TLS 1.3 le cipher suite descrivono l'AEAD e l'hash, mentre i gruppi per lo scambio di chiave e gli algoritmi di firma sono negoziati separatamente. Per esempio, `TLS_AES_128_GCM_SHA256` indica AEAD e hash, non il gruppo di key exchange né lo schema di firma. TLS 1.3 non negozia static RSA, RC4, 3DES o le suite CBC di TLS 1.2; il certificato è normalmente cifrato dopo ServerHello.

### Certificati, AEAD e ripresa
Il client verifica che la chiave presentata appartenga al nome richiesto. La catena deve risalire a un'autorità attendibile; vanno verificati firme, validità temporale e uso del certificato. Il nome va confrontato con il Subject Alternative Name (SAN), non basandosi sul Common Name come criterio moderno principale. Revoca tramite OCSP/CRL e policy del client incidono sulla fiducia, ma il supporto non è uniforme.

TLS 1.3 usa AEAD, per esempio AES-GCM o ChaCha20-Poly1305, per cifrare e autenticare ciascun record. Chiavi e nonce devono essere usati secondo il protocollo. Un record valido protegge il trasporto; non impedisce all'applicazione di autorizzare un'operazione dannosa.

Con `NewSessionTicket` il server può fornire materiale per riprendere connessioni successive tramite PSK. La ripresa cambia messaggi e proprietà operative, quindi ticket e loro ciclo di vita vanno protetti. La modalità 0-RTT consente al client di inviare *early data* prima che l'handshake nuovo sia completato, riducendo la latenza. Questi dati non hanno le stesse garanzie anti-replay del traffico 1-RTT: un avversario può tentare di ripeterli. Operazioni non idempotenti, come ordini o pagamenti, richiedono di disabilitare 0-RTT o proteggerle con controlli applicativi adeguati.

### Metadati e protocolli applicativi
SNI tradizionale nel ClientHello espone normalmente il nome del server; ECH (Encrypted ClientHello), quando supportato e attivo, protegge il ClientHello interno ma non l'indirizzo IP di destinazione. DNS, dimensioni e tempi dei pacchetti possono continuare a rivelare metadati.

ALPN consente al client di annunciare protocolli applicativi come HTTP/1.1 e `h2`; il server ne seleziona uno durante l'handshake. `h2` identifica HTTP/2, non HTTP/3. HSTS istruisce i browser compatibili a usare HTTPS nelle visite successive; il primo accesso resta un caso particolare se non si usa il preload. HSTS non autentica il contenuto né corregge vulnerabilità dell'applicazione.

### QUIC e HTTP/3
QUIC usa stream indipendenti: la perdita di dati in uno stream non blocca la consegna ordinata degli altri stream come può accadere con il blocco a livello TCP in HTTP/2. Congestione, capacità della rete e dipendenze dell'applicazione possono comunque causare ritardi. QUIC usa livelli di cifratura Initial, Handshake, 0-RTT e 1-RTT; non offrono tutti le stesse proprietà. Le chiavi Initial derivano da informazioni pubbliche e non vanno considerate segrete dagli osservatori. Le chiavi successive derivano dall'handshake TLS. La protezione AEAD copre il payload e l'header protection maschera alcuni bit e il packet number; alcuni identificatori di connessione restano visibili.

Il Connection ID permette, in alcune condizioni, di mantenere una connessione quando cambia la coppia IP/porta. Prima di usare il nuovo percorso, gli endpoint lo validano. Gli identificatori e la loro rotazione vanno gestiti per limitare correlazioni persistenti. HTTP/3 può ridurre latenza e blocco tra stream, ma middlebox, disponibilità di UDP, overhead e fallback condizionano i risultati: il confronto con HTTP/2 va misurato nell'ambiente reale. Le versioni TLS ammesse, la validazione dei certificati e la verifica del nome sono parte della sicurezza; opzioni come `-k` o `--insecure` aggirano la verifica e non sono adatte alla produzione.

**Verifiche del modulo:** `openssl s_client -connect host:443 -servername host -alpn h2,http/1.1 -brief` mostra protocollo, suite, certificato e ALPN negoziati. In Wireshark si possono filtrare `tls.handshake`, `quic`, `tcp.port == 443` e `udp.port == 443`, tenendo conto dei limiti dei dissector. Per confrontare HTTP/2 e HTTP/3, verificare prima con `curl -V` che il client supporti HTTP/3 e confrontare richieste alla stessa risorsa, controllando cache e percorso; una prova non dimostra superiorità universale. Gli audit esterni, per esempio SSL Labs, vanno eseguiti solo su server autorizzati: documentano versione, certificato, suite e HSTS in una data precisa, ma non provano l'assenza di vulnerabilità applicative.

Le domande di verifica distinguono: l'effetto della sottrazione futura della chiave privata su sessioni ECDHE già registrate; il rischio di replay di un POST economico in 0-RTT; la differenza tra vedere IP/UDP in una cattura QUIC e poter leggere il payload.

## IPsec, IKEv2 e WireGuard

Una VPN protegge un tratto della comunicazione e sposta il punto in cui il pacchetto viene decifrato. Il traffico torna visibile al gateway e agli endpoint; essere collegati al tunnel non autorizza automaticamente l'accesso a ogni risorsa. Restano necessari ACL, segmentazione e controlli applicativi.

IPsec opera al livello IP. La SPD decide se il traffico deve essere ignorato, scartato o protetto; la SAD contiene le SA operative con SPI, algoritmi, chiavi, contatori e durata. Una SA è unidirezionale, quindi il traffico nelle due direzioni richiede stato per entrambe. I selettori determinano indirizzi e protocolli da proteggere. AH fornisce integrità e autenticazione ma non confidenzialità; i campi IP protetti da AH possono essere alterati dal NAT, perciò le VPN comuni usano soprattutto ESP e NAT-T. ESP può cifrare e autenticare il payload; indirizzi esterni e altri metadati restano osservabili.

In modalità transport rimane l'intestazione IP esterna originale e si protegge il payload IP. In modalità tunnel il pacchetto originale viene incapsulato dentro un nuovo pacchetto IP: nel caso site-to-site, gli indirizzi esterni identificano i gateway e quelli interni identificano gli host delle LAN. Il gateway destinatario autentica e decifra il pacchetto, poi lo inoltra secondo policy e routing. AES-GCM è un esempio di AEAD: il ricevente verifica il tag prima di accettare il testo in chiaro. Chiavi, nonce/IV e rekey devono essere coordinati. Il sequence number e la finestra anti-replay scartano pacchetti duplicati o troppo vecchi; non impediscono a un'applicazione di ripetere una richiesta valida.

### IKEv2 e strongSwan
IKEv2 è il piano di controllo: autentica i peer e negozia IKE SA e CHILD SA. `IKE_SA_INIT` scambia proposte, valori Diffie-Hellman e nonce; l'autenticazione del peer avviene dopo. `IKE_AUTH` scambia identità e autenticazione e negozia la prima CHILD SA, con selettori TSi/TSr che precisano il traffico protetto. Le proposte dei peer devono concordare cifratura, integrità/PRF e gruppo DH. La riuscita della negoziazione non assicura che route e policy siano corrette. `CREATE_CHILD_SA` crea o rinnova SA; scambi Informational gestiscono notifiche e cancellazioni. Rekey, delete e rilevamento dei peer non raggiungibili (DPD) fanno parte del ciclo di vita.

Quando viene rilevato NAT, NAT-T incapsula ESP in UDP, normalmente sulla porta 4500; IKE usa UDP 500. MOBIKE, se supportato e abilitato, permette ad alcuni deployment di aggiornare gli indirizzi quando il dispositivo cambia rete mantenendo la sessione.

In strongSwan `charon` negozia IKE e interagisce con IPsec del sistema operativo; `swanctl.conf` definisce connessioni, identità, autenticazione, CHILD SA, selettori e proposte. `swanctl --list-sas`, `journalctl`, `ip xfrm state` e `ip xfrm policy` aiutano a controllare lo stato. I selettori locali e remoti devono essere speculari tra i gateway; servono anche route e policy di forwarding coerenti.

Una topologia didattica usa GW-A (192.0.2.1) e GW-B (192.0.2.2) sul segmento esterno, con LAN-A 10.100.0.0/24 e LAN-B 10.200.0.0/24. Gli indirizzi 192.0.2.0/24 sono riservati alla documentazione: il laboratorio deve usare l'indirizzamento della rete isolata effettivamente predisposta.

### WireGuard
WireGuard riduce le opzioni negoziabili usando un insieme compatto di primitive, tra cui Curve25519, ChaCha20-Poly1305 e BLAKE2s. Crea un'interfaccia IP, tipicamente `wg0`; i peer si identificano con chiavi pubbliche e il protocollo combina materiale statico ed effimero per ricavare chiavi di sessione. Dopo traffico autenticato da un nuovo indirizzo, il peer può aggiornare l'endpoint, consentendo il roaming.

`AllowedIPs` realizza il *cryptokey routing*: in uscita contribuisce a scegliere il peer per i prefissi di destinazione; in ingresso verifica che il prefisso sorgente interno sia assegnato al peer. Prefissi sovrapposti o route predefinite non pianificate possono creare ambiguità, interruzioni o esposizioni. La configurazione associa a ogni interfaccia indirizzo e chiave privata, e a ogni peer chiave pubblica, endpoint e prefissi consentiti. La chiave privata va mantenuta segreta e fuori da repository e materiali condivisi. WireGuard non fornisce IAM o ZTNA: provisioning, revoca, rotazione delle chiavi e policy applicative vanno gestiti separatamente.

IKEv2/IPsec offre interoperabilità ampia, proposte negoziabili, certificati, selettori e supporto NAT; WireGuard ha configurazione e scelte crittografiche più compatte, ma richiede gestione esterna dei peer. La scelta dipende da interoperabilità, piattaforme, threat model e costi di manutenzione, non dal numero di righe di configurazione.

**Verifiche del modulo:** in due VM Linux isolate, registrare `ip -br a`, `ip route` e la connettività prima del tunnel. Con strongSwan caricare la configurazione con `swanctl --load-all`, avviare la CHILD SA con `swanctl --initiate --child net`, poi controllare `swanctl --list-sas`, `ip xfrm state` e `ip xfrm policy`. Per WireGuard generare le chiavi localmente, proteggere il file privato (per esempio con `umask 077`), avviare `wg0` con `wg-quick` e confrontare `wg show`, `ip route get` e ping tra gli indirizzi del tunnel. In una cattura sul segmento esterno cercare ESP, UDP/4500 per NAT-T e UDP/51820 per WireGuard. Un tunnel attivo non prova la raggiungibilità applicativa: controllare identità, credenziali, proposte, selettori o AllowedIPs, routing, firewall e MTU. Non collegare bridge di laboratorio a reti di produzione.

## Zero Trust, ZTNA, SSE e SASE

Firewall, DMZ e VPN restano utili, ma la sola posizione nella LAN non prova identità o autorizzazione. Cloud, SaaS, utenti mobili e fornitori distribuiscono i percorsi; credenziali rubate e segmentazione debole possono consentire movimento laterale. Accesso per risorsa, privilegio minimo, segmentazione e telemetria ne limitano la propagazione.

NIST SP 800-207 descrive Zero Trust come modello architetturale, non come prodotto. Ogni richiesta va valutata per soggetto, risorsa, azione e contesto. I principi delle slide articolano i tenet NIST: dati e servizi sono risorse; ogni comunicazione è protetta indipendentemente dalla posizione; l'accesso è concesso per sessione secondo policy dinamiche; lo stato degli asset viene monitorato; autenticazione e autorizzazione precedono l'accesso; la telemetria alimenta il miglioramento delle policy.

### Decisione e enforcement
Il *Policy Engine* (PE) valuta le policy e decide di concedere, negare o revocare l'accesso. Usa informazioni dell'identity provider, inventario e postura del dispositivo, threat intelligence, log e criticità della risorsa; registra motivazione e versione della regola. Il *Policy Administrator* (PA) traduce la decisione in un canale di accesso, configura l'enforcement point e ne gestisce la revoca. Il *Policy Enforcement Point* (PEP) è il punto che consente o blocca concretamente il traffico; può essere un gateway, un proxy, un agente endpoint o un controllo vicino all'applicazione. PE e PA sono ruoli logici distinti, anche se un prodotto può implementarli nello stesso servizio.

Il flusso è: il soggetto richiede una risorsa attraverso il PEP; il PE valuta identità e contesto; il PA prepara o interrompe il canale; il PEP applica la decisione durante la sessione e invia telemetria. Un'autenticazione riuscita non equivale ad autorizzazione. L'IdP fornisce identità e attestazioni; MFA riduce alcuni rischi legati alle password e MFA resistente al phishing rafforza l'accesso, ma il backend deve comunque limitare ruoli e azioni. La postura del dispositivo (patch, cifratura disco, stato dell'EDR, gestione aziendale) è un segnale incompleto, non una prova assoluta di innocuità. BYOD e dispositivi non gestiti richiedono livelli di accesso distinti.

RBAC assegna permessi in base ai ruoli, ma può essere troppo grossolano. ABAC valuta attributi di soggetto, risorsa, azione e ambiente: per esempio, consentire a un docente di leggere i verbali solo con MFA valida e dispositivo conforme. Policy complesse richiedono versionamento, test, simulazione e default deny. La microsegmentazione limita il traffico laterale tra servizi; anche i workload si identificano reciprocamente, per esempio con identità macchina e mTLS, e ricevono solo i privilegi necessari. Rotazione e revoca delle credenziali macchina sono necessarie quando i servizi cambiano.

Log di PE e PEP, errori di autenticazione e segnali di postura supportano rilevamento e revisione. Vanno limitati dati personali raccolti, conservazione e accesso ai log. Il piano di controllo introduce dipendenze: se PE/PA o IdP non sono raggiungibili, occorre definire il comportamento per nuove richieste e sessioni esistenti, le cache, la revoca, il fail-open/fail-closed, ridondanza e procedure di emergenza.

ZTNA concede accesso a specifiche applicazioni attraverso un punto di enforcement invece di rendere raggiungibile l'intera rete; non corregge errori di autorizzazione per oggetto nelle API. SSE (*Security Service Edge*) raggruppa servizi come SWG, CASB e ZTNA distribuiti nell'edge; SASE combina funzioni di rete, tra cui SD-WAN e instradamento verso PoP, con funzioni SSE, come FWaaS, SWG, CASB e ZTNA. Un CASB può integrarsi via API con un SaaS o operare inline; visibilità, shadow IT e ispezione del traffico cifrato impongono limiti e scelte di privacy. FWaaS sposta l'enforcement verso PoP distribuiti, ma latenza, errori di classificazione e visibilità restano da valutare. SSE e SASE sono insiemi funzionali, non sinonimi dello standard NIST.

**Verifiche del modulo:** disegnare una rete legacy con due sedi, utenti remoti, file server, CRM SaaS, database contabile e rete ospiti; indicare flussi necessari e movimento laterale possibile. Scrivere regole e test positivi/negativi, per esempio: docente con MFA può leggere il registro; amministrazione può scrivere sul sistema contabile da dispositivo conforme; ospite accede solo al portale pubblico; ruolo errato, MFA scaduta, dispositivo non conforme o risorsa ignota vengono negati. Un simulatore didattico locale `policy_engine.py` riceve JSON con ruolo, MFA, postura, azione e risorsa: annotare almeno sei casi, compresi identità valida con privilegi insufficienti. Valutare anche revoca quando la postura cambia e comportamento con PE offline. Il simulatore non è un motore ZTA di produzione.

## BGP, RPKI, crittografia post-quantistica e API Security

### BGP e validazione dell'origine
Internet collega Autonomous Systems (AS), ciascuno con una propria politica di routing. BGP, protocollo *path-vector*, scambia prefissi raggiungibili (NLRI) e attributi, tra cui AS_PATH; la scelta della rotta dipende anche dalle policy locali. Ricevere un annuncio dal vicino non prova che l'origine sia autorizzata. Un *hijack* si verifica quando un AS annuncia un prefisso che non dovrebbe originare, deviando o interrompendo traffico. Un *route leak* propaga rotte in modo incompatibile con le relazioni o la policy di transito: l'origine può essere corretta. La deviazione non rompe automaticamente TLS, ma può interrompere il servizio, esporre metadati o favorire attacchi complementari.

RPKI collega risorse IP e ASN a certificati di risorsa e oggetti firmati. Una ROA (*Route Origin Authorization*) autorizza un AS a originare determinati prefissi e può definire `maxLength`. Se una ROA autorizza AS64500 a originare `203.0.113.0/24` con `maxLength=24`, non autorizza un annuncio `/25`; un `maxLength` eccessivo amplia gli annunci permessi. Validator controllano firme e risorse e producono VRP (*Validated ROA Payload*); i router possono ricevere i VRP via RPKI-to-Router e applicare ROV agli annunci BGP.

ROV assegna tre esiti: `Valid` quando prefisso, lunghezza e ASN sono compatibili con una ROA; `Invalid` quando esistono dati pertinenti ma ASN o lunghezza non sono autorizzati; `Not Found` quando mancano dati pertinenti. `Not Found` non dimostra un hijack e `Valid` non certifica ogni AS_PATH né l'intero percorso. Rifiutare gli annunci invalid, preferire valid o limitarsi a monitorare è una scelta operativa. Filtri di prefisso, relazioni commerciali, monitoraggio e controlli contro i leak completano RPKI. Route collector, BGPStream e RIPE RIS offrono osservazioni parziali: nessun punto vede tutte le decisioni globali.

**Verifiche del modulo:** consultare in sola lettura servizi pubblici come RIPEstat o BGPStream; annotare prefisso, data/ora, ASN d'origine, percorso osservato e stato ROV, proponendo spiegazioni alternative per anomalie. Per classificare gli esiti, motivare l'uso di ASN, prefisso e `maxLength`; non inviare aggiornamenti BGP.

### Rischio quantistico e migrazione
Un computer quantistico fault-tolerant abbastanza capace potrebbe usare l'algoritmo di Shor contro le assunzioni di fattorizzazione di RSA e di logaritmo discreto usate da ECC/ECDH/ECDSA. Non è una capacità pratica generale oggi e tempi e probabilità non sono certi. I dati sensibili che devono restare riservati per anni sono esposti al rischio *harvest now, decrypt later*: un avversario registra oggi il traffico cifrato e tenta di decifrarlo in futuro. La forward secrecy classica protegge dalla successiva sottrazione di chiavi statiche, ma non da un futuro attacco quantistico ai key exchange ECDHE registrati.

Un KEM produce un segreto condiviso tramite chiave di incapsulamento pubblica, chiave di decapsulamento privata e ciphertext; una firma digitale usa chiavi di firma e verifica per autenticare dati. In TLS la migrazione del key agreement e quella dei certificati/firme sono problemi distinti. ML-KEM (FIPS 203) è un KEM basato su reticoli modulo; ML-DSA (FIPS 204) è uno schema di firma basato su reticoli modulo. Un handshake ibrido combina un segreto ECDHE classico e uno post-quantum nel key schedule: mira a mantenere sicurezza se almeno uno resiste, ma aumenta le dimensioni dei messaggi e richiede compatibilità e misure di frammentazione. Il PPTX riporta X25519MLKEM768 come gruppo TLS 1.3 definito da [RFC 10024](https://www.rfc-editor.org/rfc/rfc10024.html) (agosto 2026): combina X25519 e ML-KEM-768, senza rendere automaticamente post-quantum tutta la PKI.

La *crypto-agility* richiede inventario di terminatori TLS, VPN, firmware, certificati, librerie e dipendenze; test di dimensione dei messaggi, handshake, interoperabilità, fallback e telemetria; aggiornamento controllato e verifica di nomi e versioni standard. FIPS, RFC e indicazioni tecniche hanno ambiti distinti e non costituiscono automaticamente obblighi legali universali: per ACN, NIS2, PA e settori regolati vanno verificati soggetti, misure, scadenze e provvedimenti applicabili.

### Firewall, WAF e rischi delle API
Un firewall L3/L4 filtra tipicamente indirizzi, porte e stato della connessione. Consentire TCP/443 non autorizza ogni operazione HTTP. Un WAF o proxy applicativo può analizzare richieste e risposte HTTP quando sono accessibili in chiaro e bloccare pattern noti; non sostituisce autorizzazione lato server, validazione della logica di business o controlli di accesso per oggetto.

Tra i rischi API citati dal materiale OWASP API Security Top 10 (2023): API1 BOLA (*Broken Object Level Authorization*), quando l'applicazione non controlla il permesso sul singolo oggetto; API2 autenticazione non corretta; API5 autorizzazione di funzione non corretta; API4 consumo incontrollato di risorse. In `GET /invoices/{id}`, autenticare l'utente non dimostra che possa leggere qualsiasi fattura: il backend deve verificare identità, oggetto e azione. Per una risorsa altrui va restituito un diniego (ad esempio 403) senza divulgare dati.

Il rate limiting tutela la disponibilità con quote dimensionate per identità, IP, endpoint, operazione e finestra temporale. Query costose, upload grandi e job asincroni richiedono limiti specifici, code e backpressure; risposte 429 possono indicare il limite e `Retry-After`. Il conteggio semplice di richieste al secondo non basta e il rate limit non sostituisce l'autorizzazione.

**Verifiche del modulo:** analizzare dati BGP/RPKI pubblici in sola lettura e spiegare perché `Valid` non certifica l'AS_PATH; controllare un gruppo TLS ibrido solo se il client lo supporta; su una API demo che ascolta esclusivamente su `127.0.0.1`, confrontare l'accesso autorizzato e quello altrui (200 e 403) usando identità simulate, non autenticazione reale. Eseguire solo richieste documentate e limitate; osservare un 429 e distinguere il controllo di disponibilità dall'autorizzazione. L'audit conclusivo collega minaccia, protocollo, evidenza e limite residuo nei tre livelli: routing, crittografia e applicazione.

## Sintesi
Identità del dominio, integrità del messaggio e confidenzialità sono garanzie differenti. SPF controlla il server, DKIM firma, DMARC allinea al From, ARC preserva le valutazioni degli intermediari. Forwarder, deleghe, account compromessi e domini imitativi rendono necessaria una difesa multilivello. Saper leggere un header e i TXT DNS è più rilevante che ripetere definizioni senza interpretazione.

> [!todo] Contenuto del pptx da trascrivere
> Il materiale `Network_Security_UniPG_2026_150_slide_aggiuntive.pptx` (152 slide) contiene 5 moduli di cui solo il Modulo 1 (E-MAIL SECURITY, slide 4-32) è trasposto nella nota. Mancano: Modulo 2 TLS 1.3 & QUIC (slide 34-62), Modulo 3 IPSEC & WIREGUARD (slide 64-92), Modulo 4 ZERO TRUST & SASE (slide 94-122), Modulo 5 ROUTING·PQC·API (slide 124-152). Il contenuto testuale delle slide non è leggibile in questo ambiente (contenuto in immagini, nessun OCR/docling/tesseract disponibile). L'utente chiede che tutto il contenuto testuale del pptx sia riportato nella nota.
