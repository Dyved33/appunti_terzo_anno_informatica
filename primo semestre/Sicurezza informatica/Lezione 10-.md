# Email e sicurezza: SPF, DKIM, DMARC, ARC, BIMI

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

## Sintesi
Identità del dominio, integrità del messaggio e confidenzialità sono garanzie differenti. SPF controlla il server, DKIM firma, DMARC allinea al From, ARC preserva le valutazioni degli intermediari. Forwarder, deleghe, account compromessi e domini imitativi rendono necessaria una difesa multilivello. Saper leggere un header e i TXT DNS è più rilevante che ripetere definizioni senza interpretazione.

> [!example] Esercitazioni di laboratorio previste dal materiale
> - LAB 1: Osservare i record DNS con `dig` (confrontare SPF, DMARC, MX e un eventuale selettore DKIM di un dominio autorizzato).
> - LAB 2: Analisi header autentici (visualizzare “Mostra originale” o il sorgente completo di una mail ricevuta, riportare From, Return-Path, DKIM-Signature, Authentication-Results e il dominio `d=` senza dati personali).
> - LAB 3: Caso SPF pass, DMARC fail (distinguere una verifica tecnicamente riuscita dalla proprietà desiderata).
> - LAB 4: Modello dell'inoltro (simulare sulla carta i passaggi A → mailing list → B e prevedere il comportamento di ogni controllo).
> - LAB 5: Audit di un dominio didattico (costruire una checklist di rollout di DMARC evitando di bloccare immediatamente mittenti legittimi).
