# Sicurezza di Rete

## Principi fondamentali della sicurezza

La sicurezza informatica ha importanza crescente per l'aumento di intrusori e attacchi, l'esigenza di fiducia nelle tecnologie ipermediali/di rete, la necessità di tecniche di protezione accessibili e l'attenzione ai costi.

<div style="display: flex; justify-content: center;">
  <img src="s_slide-03.png" width="500">
</div>
> [!info] Descrizione immagine (Slide 182)
> Schema di protezione perimetrale con **Firewall** (fonte: Steinauer, Katzke, Radack, *ITPro* 1999): separa gli utenti esterni (solo accesso Web verso *Open access*: Web server, Public files, FTP server) dagli utenti aziendali autorizzati (Web, e-mail, FTP verso la *Corporate network*: Web server, Corporate files, Mail host, Subnet, Internal host).

### Risorse Online di Riferimento
* **NIST Cybersecurity Framework:** `https://www.nist.gov/cyberframework`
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
* **Hoax e catene:** tecnicamente innocui ma pericolosi perché minano la fiducia nella rete e inducono comportamenti scorretti (lista aggiornata presso **CIAC**).
* **SPAM:** si contrasta con filtri nei *Mail User Agent*. Gli amministratori devono evitare che i propri server diventino fonte involontaria di SPAM (rischio collasso server o inserimento in liste di proscrizione/blacklist).
* **HTTP e Sicurezza:** il WWW è il servizio più critico. Le principali esposizioni riguardano **Cookies**, **programmi esterni** e **interfacce verso database**:
  * **Cookies (RFC 2109):** introdotti con Netscape 2.0, sono stringhe ASCII inviate dal server al browser e restituite dal client a ogni accesso successivo per tracciare le scelte utente e orientare il telemarketing.
  * **eTrust:** programma della EFF (`http://www.eff.org`) per definire uno standard di privacy online (i siti conformi espongono il logo eTrust).
  * **Interazione con database (CGI):** le *Common Gateway Interfaces* generano pagine dinamiche interrogando database tramite linguaggi come PHP 4, Perl, C, Tcl/Tk, Python; sono pericolose perché comportano l'esecuzione di programmi esterni.