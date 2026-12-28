# Aggiunte dal libro

Raccolta ragionata dei capitoli di William Stallings, *Network Security Essentials: Applications and Standards* (6ª ed.), non coperti direttamente dalle lezioni in aula ma potenzialmente richiesti all'esame orale.

## Capitolo 1 — Superfici d'attacco, attack tree e modello di sicurezza di rete

Completa la [[Lezione 1-Fondamenti di sicurezza informatica e protezione dei sistemi|Lezione 1]] con le sezioni 1.7 e 1.8 del testo.

### Attack surfaces e attack trees

*Definizione:* una **superficie d'attacco (*attack surface*)** è l'insieme delle vulnerabilità raggiungibili e sfruttabili in un sistema (porte aperte, servizi dietro firewall, parser di email/XML/documenti, form web/SQL, dipendenti esposti al social engineering). Si divide in tre categorie:

- **Network attack surface:** vulnerabilità dei protocolli di rete, DoS, interruzione dei collegamenti e intrusioni via rete.
- **Software attack surface:** difetti nel codice di applicazioni, utility, sistemi operativi e server web.
- **Human attack surface:** errori umani, ingegneria sociale e insider fidati.

Ridurre la superficie d'attacco (disattivare servizi inutili, esporre meno interfacce) e applicare la difesa in profondità (*layering*) sono strategie complementari: minore è la superficie e più profondi sono i livelli di difesa, minore è il rischio.

*Definizione:* un **attack tree** è un albero gerarchico che modella i modi con cui un attaccante può raggiungere un obiettivo di sicurezza (la radice). I nodi figli rappresentano sotto-obiettivi collegati in **OR** (basta un percorso) oppure in **AND** (servono tutti i passi); le foglie sono le azioni elementari. Ai nodi si possono associare costi o probabilità per individuare i percorsi più convenienti per l'attaccante.

### Modello per la sicurezza di rete

Nello scambio di un messaggio sicuro tra mittente e destinatario su un canale in cui opera un avversario, servono quattro elementi progettuali:

1. una **trasformazione legata alla sicurezza** (cifratura per riservatezza, codice di autenticazione/firma per integrità);
2. un'**informazione segreta** (chiave) condivisa o legata alle due parti e ignota all'avversario;
3. un **metodo di distribuzione** dell'informazione segreta (eventualmente tramite una terza parte fidata);
4. un **protocollo** che stabilisca come le parti usano trasformazione e segreto.

Un secondo modello riguarda la **sicurezza degli accessi** a un sistema informativo: un *gatekeeper* (autenticazione/firewall) filtra chi entra e controlli interni (antivirus, IDS, audit) proteggono dati e risorse da chi riesce a entrare.

## Capitolo 2 — Crittografia simmetrica e confidenzialità dei messaggi

### Principi della cifratura simmetrica

Un sistema di cifratura simmetrica ha cinque componenti: **testo in chiaro (*plaintext*)**, **algoritmo di cifratura**, **chiave segreta**, **testo cifrato (*ciphertext*)** e **algoritmo di decifratura**. La sicurezza non dipende dalla segretezza dell'algoritmo (principio di Kerckhoffs), ma dalla **chiave segreta** e dalla robustezza dell'algoritmo.

I sistemi si classificano lungo tre assi: tipo di operazioni (sostituzione e trasposizione), numero di chiavi (simmetrica vs asimmetrica) e modo di elaborazione del testo (**cifrari a blocchi**, un blocco alla volta, vs **cifrari a flusso**, un bit o byte alla volta).

**Attacchi alla cifratura:**

- **Forza bruta (*brute-force*):** prova tutte le chiavi possibili (in media metà dello spazio delle chiavi). Richiede di riconoscere un plaintext plausibile.
- **Crittoanalisi (*cryptanalysis*):** sfrutta proprietà matematiche dell'algoritmo e caratteristiche del plaintext. Si distingue in base a ciò che l'attaccante conosce:

| Tipo di attacco | Cosa conosce l'attaccante |
|---|---|
| *Ciphertext-only* | Solo algoritmo e testo cifrato (il più difficile per l'attaccante). |
| *Known-plaintext* | Algoritmo, testo cifrato e una o più coppie plaintext/ciphertext note. |
| *Chosen-plaintext* | Può far cifrare testi in chiaro a sua scelta e osservarne il ciphertext. |
| *Chosen-ciphertext* | Può far decifrare testi cifrati a sua scelta e osservarne il plaintext. |
| *Chosen-text* | Combinazione di *chosen-plaintext* e *chosen-ciphertext*. |

Un algoritmo è **computazionalmente sicuro** se il costo per violarlo supera il valore dell'informazione oppure il tempo richiesto supera la vita utile del dato.

### Cifrari a blocchi: Feistel, DES, 3DES e AES

**Struttura di Feistel:** schema di base di molti cifrari a blocchi (tra cui DES). Il blocco di ingresso viene diviso in due metà $L_0$ e $R_0$; in ogni round $i$, la metà destra entra in una funzione di round $F$ con una sottochiave $K_i$, il risultato viene combinato in XOR con la metà sinistra e poi le due metà si scambiano ($L_i = R_{i-1}$, $R_i = L_{i-1} \oplus F(R_{i-1}, K_i)$). Il vantaggio decisivo è che la **decifratura usa esattamente lo stesso algoritmo** applicando le sottochiavi in ordine inverso, senza dover invertire $F$. La sicurezza dipende da dimensione del blocco, lunghezza della chiave, numero di round e complessità della funzione di round e della *key schedule*.

**DES (*Data Encryption Standard*):** cifrario a blocchi Feistel su blocchi da **64 bit** con chiave effettiva da **56 bit** (64 bit con 8 bit di parità) e **16 round**. Con soli 56 bit ($2^{56}$ chiavi) è oggi violabile con forza bruta in poche ore ed è obsoleto.

**Triple DES (3DES):** estende la vita di DES applicandolo tre volte in sequenza **EDE** (*Encrypt-Decrypt-Encrypt*) con due chiavi (112 bit effettivi) o tre chiavi (168 bit effettivi): $C = E_{K_3}(D_{K_2}(E_{K_1}(P)))$. Usare la decifratura nel passo centrale garantisce retrocompatibilità con DES singolo quando $K_1 = K_2 = K_3$. Svantaggi: è lento in software e mantiene il blocco piccolo da 64 bit (vulnerabile ad attacchi sul blocco dopo grandi volumi di dati).

**AES (*Advanced Encryption Standard*, Rijndael):** standard NIST (FIPS 197) scelto per sostituire DES e 3DES. **Non** usa una rete di Feistel, ma una rete di sostituzione-permutazione che elabora l'intero blocco come una matrice di stato $4 \times 4$ di byte (**128 bit** fissi). Supporta tre lunghezze di chiave:

| Variante | Lunghezza chiave | Dimensione blocco | Numero di round |
|---|---|---|---|
| AES-128 | 128 bit | 128 bit | 10 |
| AES-192 | 192 bit | 128 bit | 12 |
| AES-256 | 256 bit | 128 bit | 14 |

Ogni round (tranne l'ultimo, che omette *MixColumns*) esegue quattro trasformazioni invertibili in sequenza:

1. **SubBytes:** sostituzione non lineare byte per byte tramite una S-box;
2. **ShiftRows:** scorrimento ciclico a sinistra delle righe della matrice di stato;
3. **MixColumns:** mescolamento lineare dei byte di ciascuna colonna nel campo finito $GF(2^8)$;
4. **AddRoundKey:** XOR bit a bit tra stato e sottochiave del round.

Prima del primo round si applica un *AddRoundKey* iniziale: poiché solo *AddRoundKey* usa la chiave, iniziare e terminare con esso impedisce all'attaccante di invertire passaggi esterni senza conoscere la chiave.

### Numeri casuali e pseudocasuali

La crittografia usa numeri casuali per chiavi di sessione, IV, nonce e generazione di chiavi RSA. Due requisiti: **casualità statistica** (distribuzione uniforme e indipendenza) e **imprevedibilità** (impossibile dedurre i valori futuri o passati da quelli osservati).

- **TRNG (*True Random Number Generator*):** estrae entropia da fenomeni fisici non deterministici (rumore termico, jitter di clock, tempi di input).
- **PRNG (*Pseudorandom Number Generator*):** algoritmo deterministico che espande un *seed* casuale in una sequenza lunga; per uso crittografico deve essere un **CSPRNG** (*cryptographically secure*), spesso basato su cifrari a blocchi (es. CTR_DRBG con AES) o funzioni hash.
- **PRF (*Pseudorandom Function*):** produce un output di lunghezza fissa a partire da un seed e da un valore di contesto (usata per derivare chiavi di sessione in TLS, IPsec, 802.11i).

### Cifrari a flusso e RC4

Un **cifrario a flusso (*stream cipher*)** genera un flusso pseudocasuale di bit chiamato **keystream** a partire dalla chiave (e idealmente da un nonce) e lo combina con il plaintext tramite XOR: $C_i = P_i \oplus k_i$.

> [!warning] Regola fondamentale degli stream cipher
> Non si deve mai riutilizzare lo stesso *keystream* per due messaggi diversi: se $C_1 = P_1 \oplus K$ e $C_2 = P_2 \oplus K$, allora $C_1 \oplus C_2 = P_1 \oplus P_2$, eliminando completamente la chiave.

**RC4:** cifrario a flusso storica a lunghezza di chiave variabile (da 1 a 256 byte), basato su un vettore di stato $S$ di 256 byte inizializzato con la chiave (KSA) e usato per generare un byte di keystream alla volta (PRGA). È velocissimo ma presenta bias statistici nei primi byte del keystream (sfruttati per violare WEP) e vulnerabilità che ne hanno portato il divieto in TLS 1.3 e nei protocolli moderni.

### Modalità operative dei cifrari a blocchi

Un cifrario a blocchi cifra un solo blocco (es. 128 bit). Per cifrare messaggi arbitrariamente lunghi si usano cinque modalità standard (NIST SP 800-38A):

| Modalità | Funzionamento | Pro | Contro |
|---|---|---|---|
| **ECB** (*Electronic Codebook*) | Ciascun blocco di plaintext è cifrato indipendentemente con la stessa chiave. | Semplice, parallelizzabile. | Blocchi di plaintext uguali producono blocchi cifrati uguali: rivela pattern strutturali. Mai usare per dati lunghi. |
| **CBC** (*Cipher Block Chaining*) | Ogni blocco di plaintext viene messo in XOR con il blocco cifrato precedente prima della cifratura; il primo usa un **IV** (*Initialization Vector*). | Nasconde i pattern; decifratura parallelizzabile; usato anche per autenticazione (CBC-MAC). | Cifratura sequenziale; richiede padding; un errore su un bit di $C_i$ corrompe $P_i$ e un bit di $P_{i+1}$. |
| **CFB** (*Cipher Feedback*) | Trasforma il cifrario a blocchi in uno stream cipher: cifra il registro di scorrimento (partendo da IV) e fa XOR di $s$ bit dell'output con $s$ bit di plaintext. | Non serve padding; lavora su unità piccole (es. 8 bit). | Cifratura sequenziale; gli errori si propagano finché il blocco corrotto non esce dal registro. |
| **OFB** (*Output Feedback*) | Come CFB, ma il feedback prende l'output del cifrario *prima* dello XOR col plaintext, generando un keystream indipendente dal messaggio. | Nessuna propagazione degli errori di trasmissione (1 bit errato in $C$ altera solo 1 bit in $P$). | Vulnerabile a modifica mirata di singoli bit (malleabilità) se manca integrità; l'IV/nonce non va mai riutilizzato. |
| **CTR** (*Counter*) | Cifra un contatore crescente (inizializzato da un nonce) e fa XOR del risultato con il plaintext. | **Parallelizzabile** in cifratura e decifratura, accesso casuale ai blocchi, precomputabile, niente padding. | Non bisogna **mai riutilizzare** la coppia `(chiave, contatore/nonce)`. |

**Link encryption vs end-to-end encryption:** nella *link encryption* ogni collegamento fisico è cifrato separatamente (protegge anche gli header di rete contro l'analisi del traffico, ma i dati tornano in chiaro in ogni router/switch intermedio); nella *end-to-end encryption* i dati restano cifrati dalla sorgente alla destinazione attraverso tutti i nodi intermedi, ma gli header di instradamento restano visibili. Spesso si combinano entrambe.

## Capitolo 3 — Crittografia a chiave pubblica e autenticazione dei messaggi

### Approcci all'autenticazione dei messaggi

Proteggere un messaggio da alterazione, falsificazione o riordinamento (attacchi attivi) si può fare in tre modi:

1. **Cifratura del messaggio:** il testo cifrato funge da autenticatore se il destinatario può riconoscere un plaintext strutturato valido (con chiave simmetrica autentica mittente e integrità; con chiave privata asimmetrica garantisce anche non ripudio; con chiave pubblica non autentica il mittente perché chiunque può cifrare).
2. **MAC (*Message Authentication Code*):** funzione con chiave segreta condivisa $K$ che produce un tag di lunghezza fissa $MAC(K, M)$ allegato al messaggio. Non cifra il messaggio (solo integrità e autenticazione dell'origine); non offre non ripudio perché entrambe le parti conoscono $K$.
3. **Funzione hash:** produce un digest $H(M)$ senza chiave; per autenticare il messaggio il digest va protetto con cifratura simmetrica, firma digitale oppure una chiave segreta (come in HMAC).

### Funzioni hash sicure (SHA-1, SHA-2, SHA-3)

Una funzione hash crittografica $H$ deve soddisfare: lunghezza di input arbitraria, output di lunghezza fissa, calcolo efficiente e tre proprietà di sicurezza:

- **Resistenza alla preimmagine (*one-way*):** dato $h$, è computazionalmente impossibile trovare $x$ tale che $H(x) = h$.
- **Resistenza alla seconda preimmagine (*weak collision resistance*):** dato $x$, è impossibile trovare $y \ne x$ tale che $H(y) = H(x)$.
- **Resistenza alle collisioni (*strong collision resistance*):** è impossibile trovare una qualsiasi coppia $x \ne y$ tale che $H(x) = H(y)$. Per il **paradosso del compleanno**, trovare una collisione richiede circa $2^{n/2}$ tentativi (non $2^n$), quindi servono digest di almeno 256 bit.

**Famiglia SHA (Tabella 3.1):** MD5 (128 bit) e SHA-1 (160 bit, violato teoricamente con $< 2^{69}$ operazioni e poi praticamente) sono deprecati. Oggi si usa **SHA-2** (costruzione Merkle-Damgård):

| Algoritmo | Digest (bit) | Dimensione max messaggio | Blocco (bit) | Parola (bit) | Passi (round) |
|---|---|---|---|---|---|
| SHA-1 | 160 | $< 2^{64}$ | 512 | 32 | 80 |
| SHA-224 | 224 | $< 2^{64}$ | 512 | 32 | 64 |
| SHA-256 | 256 | $< 2^{64}$ | 512 | 32 | 64 |
| SHA-384 | 384 | $< 2^{128}$ | 1024 | 64 | 80 |
| SHA-512 | 512 | $< 2^{128}$ | 1024 | 64 | 80 |

**SHA-3 (Keccak, FIPS 202):** standard alternativo a SHA-2 basato su una struttura completamente diversa, la **costruzione a spugna (*sponge construction*)** con fase di assorbimento (*absorbing*) e fase di spremitura (*squeezing*), immune agli attacchi *length-extension* che affliggono la struttura Merkle-Damgård. Produce digest da 224, 256, 384 e 512 bit più funzioni XOF a output estendibile (`SHAKE128`, `SHAKE256`).

### MAC, HMAC, CMAC e cifratura autenticata (CCM, GCM)

- **HMAC (RFC 2104):** usa una qualsiasi funzione hash crittografica $H$ come scatola nera con una chiave segreta $K$ espansa a un blocco ($K^+$): $\text{HMAC}_K(M) = H((K^+ \oplus opad) \| H((K^+ \oplus ipad) \| M))$. La sua sicurezza è dimostrabile matematicamente a partire dalla sicurezza di $H$.
- **CMAC (*Cipher-based MAC*):** costruisce un MAC a partire da un cifrario a blocchi (AES o 3DES) in modo simile a CBC-MAC, ma usando due sottochiavi derivate per l'ultimo blocco in modo da eliminare la vulnerabilità di CBC-MAC ai messaggi di lunghezza variabile.
- **Authenticated Encryption (AEAD):** fornisce simultaneamente confidenzialità e integrità (includendo anche *associated data* non cifrati ma autenticati, come header di rete). Due modalità NIST standard:
  - **CCM** (*Counter with CBC-MAC*): calcola CBC-MAC sul plaintext e cifra plaintext + MAC in modalità CTR (usata in IEEE 802.11i/WPA2).
  - **GCM** (*Galois/Counter Mode*): cifra in modalità CTR e calcola l'autenticazione con moltiplicazioni nel campo di Galois (**GHASH**), altamente parallelizzabile e velocissima in hardware (usata in TLS 1.3 e IPsec).

### Crittografia a chiave pubblica e algoritmi

Ogni utente ha una coppia di chiavi: **chiave pubblica** ($PU$) e **chiave privata** ($PR$). Deve essere computazionalmente impossibile ricavare $PR$ da $PU$. Ha tre applicazioni principali:

1. **Cifratura/decifratura:** cifra con $PU$ del destinatario, decifra con $PR$ del destinatario (confidenzialità).
2. **Firma digitale:** firma con $PR$ del mittente, verifica con $PU$ del mittente (autenticazione, integrità, non ripudio).
3. **Scambio di chiavi:** accordo di una chiave simmetrica di sessione.

*Attenzione:* la crittografia a chiave pubblica **non** è intrinsecamente più sicura di quella simmetrica (dipende dalla lunghezza delle chiavi) ed è ordini di grandezza più lenta: in pratica si usano schemi ibridi.

**RSA:** si basa sulla difficoltà computazionale di **fattorizzare il prodotto di due grandi numeri primi** $p$ e $q$:

1. Si scelgono due primi grandi $p, q$ e si calcola $n = p \cdot q$ e $\phi(n) = (p-1)(q-1)$.
2. Si sceglie l'esponente pubblico $e$ tale che $1 < e < \phi(n)$ e $\gcd(e, \phi(n)) = 1$ (spesso $65537$).
3. Si calcola l'esponente privato $d \equiv e^{-1} \pmod{\phi(n)}$.
4. Chiave pubblica $PU = \{e, n\}$, chiave privata $PR = \{d, n\}$.
5. Cifratura: $C = M^e \bmod n$. Decifratura: $M = C^d \bmod n$.

Per resistere agli attacchi a testo scelto o su messaggi piccoli, RSA reale usa schemi di padding probabilistico come **OAEP** (per la cifratura) e **PSS** (per la firma).

**Diffie-Hellman:** scambio di chiavi basato sulla difficoltà del **logaritmo discreto** modulo un primo grande $q$ con radice primitiva $\alpha$ (per i passi e l'attacco *man-in-the-middle* cfr. [[Lezione 8-IP Security#Protocollo Diffie-Hellman|Lezione 8]]).

**ElGamal:** cifratura e firma basate sul logaritmo discreto; ogni cifratura usa un parametro casuale $k$, quindi lo stesso plaintext produce ogni volta un ciphertext diverso (ma raddoppia la dimensione del messaggio).

**ECC (*Elliptic-Curve Cryptography*):** opera su gruppi di punti definiti da equazioni di curve ellittiche su campi finiti (problema del logaritmo discreto su curve ellittiche, ECDLP). Offre **la stessa sicurezza di RSA con chiavi molto più corte** (es. ECC a 256 bit equivale a RSA a 3072 bit), riducendo banda, memoria e carico computazionale (ideale per dispositivi mobili, TLS 1.3 e WireGuard).

### Firme digitali (DSS / DSA e ECDSA)

Una firma digitale lega un messaggio all'identità del firmatario: dipende dal messaggio, usa informazioni uniche del mittente, è facile da produrre e verificare ma computazionalmente impossibile da falsificare.

- **RSA-PSS:** firma l'hash del messaggio elevandolo alla chiave privata $d \bmod n$ dopo un padding casualizzato.
- **DSS (*Digital Signature Standard*, FIPS 186):** definisce tre famiglie approvate per la firma (non usabili per cifratura, tranne RSA): **DSA** (basato sul logaritmo discreto; il mittente genera una coppia di valori $(r, s)$ usando un parametro casuale segreto $k$ **da non riutilizzare mai**, pena il recupero immediato della chiave privata), **RSA** ed **ECDSA** (versione su curve ellittiche di DSA, con firme molto compatte).

## Capitolo 4 — Distribuzione delle chiavi e autenticazione degli utenti

### Autenticazione remota e distribuzione di chiavi simmetriche

L'autenticazione di un utente remoto si basa su uno o più fattori: *qualcosa che sai* (password/PIN), *qualcosa che possiedi* (smartcard, token OTP), *qualcosa che sei* (biometria statica) o *qualcosa che fai* (biometria comportamentale).

Con $N$ utenti, gestire chiavi simmetriche a coppie richiede $N(N-1)/2$ chiavi. Per scalare si usa un **KDC (*Key Distribution Center*)** con una gerarchia di chiavi a due livelli:

- **Master key:** chiave a lungo termine condivisa tra ogni utente e il KDC (solo $N$ chiavi totali).
- **Session key:** chiave temporanea generata dal KDC per una singola comunicazione tra $A$ e $B$.

Nel protocollo base con KDC, $A$ richiede una chiave di sessione $K_s$ al KDC includendo un **nonce** $N_1$ (contro il replay). Il KDC risponde cifrando con la master key di $A$ sia $K_s$ sia un *ticket* cifrato con la master key di $B$ contenente $\{K_s, ID_A\}$; $A$ inoltra il ticket a $B$, che autentica $A$ con uno scambio challenge-response (nonce $N_2$ e $f(N_2)$).

### Kerberos

**Kerberos** (sviluppato al MIT) è un servizio di autenticazione centralizzato basato su crittografia simmetrica che permette a un utente su una workstation non fidata di autenticarsi **una sola volta** (*single sign-on*) e accedere a più server di rete senza inviare la password in chiaro.

**Architettura:** separa il KDC in due server logici:

- **AS (*Authentication Server*):** verifica la password dell'utente (derivandone la chiave $K_c$) e rilascia un **TGT (*Ticket-Granting Ticket*)** cifrato con la chiave del TGS.
- **TGS (*Ticket-Granting Server*):** verifica il TGT e rilascia **service ticket** specifici per ciascun server applicativo $V$ richiesto dal client.

> [!info] In altre parole: come funzionano i 3 scambi di Kerberos
> 1. **Client → AS:** "Sono Alice, voglio accedere al TGS". L'AS risponde con una chiave di sessione $K_{c,tgs}$ (cifrata con la chiave derivata dalla password di Alice) e il **TGT** (cifrato con la chiave del TGS, che Alice non può leggere ma solo inoltrare). La password non viaggia mai in rete.
> 2. **Client → TGS:** Alice invia il TGT + un **Authenticator** (cifrato con $K_{c,tgs}$, contenente identità e timestamp per provare di essere la legittima titolare del TGT e prevenire replay). Il TGS risponde con la chiave di sessione $K_{c,v}$ e il **Service Ticket** per il server $V$.
> 3. **Client → Server $V$:** Alice invia il Service Ticket + un nuovo Authenticator cifrato con $K_{c,v}$. Il server $V$ verifica identità e timestamp (e opzionalmente risponde con `timestamp + 1` per **mutua autenticazione**).

**Kerberos v4 vs Kerberos v5 (RFC 4120):**

- **Crittografia:** v4 imponeva DES in modalità proprietaria **PCBC** (*Propagating CBC*, vulnerabile allo scambio di blocchi) e doppia cifratura ridondante; v5 supporta cifrari multipli (AES, ecc.) in modalità standard e rimuove la doppia cifratura.
- **Indipendenza dalla rete e dai byte:** v4 era legato a IPv4 e a codifiche non standard; v5 usa ASN.1 e supporta qualsiasi tipo di indirizzo di rete.
- **Durata e delega dei ticket:** v4 limitava la vita dei ticket a ~21 ore; v5 permette durate arbitrarie, ticket rinnovabili, postdatabili e **inoltrabili (*forwardable* / *proxiable*)** per delegare operazioni a un server intermedio.
- **Autenticazione tra realm (*inter-realm*):** un **realm** è un dominio amministrativo Kerberos con il proprio AS/TGS. In v4 l'autenticazione cross-realm richiedeva chiavi condivise dirette tra ogni coppia di realm ($N^2$ relazioni); v5 supporta **catene gerarchiche di fiducia** tra più realm.

### Distribuzione di chiavi pubbliche, X.509 e PKI

Le chiavi pubbliche si possono distribuire in quattro modi: annuncio pubblico (vulnerabile a falsificazione), directory pubblica, autorità di chiave pubblica (collo di bottiglia online) e **certificati a chiave pubblica** (emessi offline da una CA).

**Certificato X.509 (v3):** formato standard di certificato firmato dalla CA. Campi principali: *Version* (v1, v2, v3), *Serial Number*, *Signature Algorithm Identifier*, *Issuer Name* (la CA), *Period of Validity* (`Not Before` / `Not After`), *Subject Name* (titolare), *Subject Public Key Information*, identificatori univoci (v2) ed **Extensions** (v3: uso della chiave, policy, *Subject Alternative Name* SAN, vincoli di percorso), seguiti dalla firma della CA.

- **Gerarchia di CA e catene di certificati:** se due utenti hanno certificati emessi da CA diverse, costruiscono un percorso di verifica tramite certificati incrociati (*forward* e *reverse certificates*) lungo l'albero delle CA.
- **Revoca dei certificati:** necessaria prima della scadenza se la chiave privata è compromessa o il titolare cambia affiliazione. Gestita tramite **CRL** (*Certificate Revocation List*, elenco firmato periodicamente dalla CA con i numeri di serie revocati) o **OCSP** (*Online Certificate Status Protocol*, verifica in tempo reale).

**PKI / PKIX (IETF):** architettura che definisce ruoli e funzioni di gestione dell'intero ciclo di vita dei certificati:

- **End Entity (EE):** utente, server o dispositivo titolare del certificato.
- **CA (*Certification Authority*):** emette e revoca certificati e pubblica le CRL.
- **RA (*Registration Authority*):** verifica l'identità del richiedente per conto della CA.
- **CRL Issuer / Repository:** pubblicano certificati e liste di revoca.
- **Funzioni di gestione PKIX:** registrazione, inizializzazione, certificazione, recupero coppia di chiavi, generazione/aggiornamento chiavi, revoca e certificazione incrociata (*cross-certification*).

### Federated Identity Management (FIM)

Permette di condividere identità e attributi di un utente attraverso **domini di sicurezza autonomi e organizzazioni diverse**, abilitando il **Single Sign-On (SSO)** cross-dominio senza duplicare credenziali.

Tre ruoli principali:

- **Identity Provider (IdP):** autentica l'utente e gestisce i suoi attributi.
- **Service Provider (SP):** offre l'applicazione/servizio e si fida delle asserzioni firmate dall'IdP.
- **Utente / Principal:** accede allo SP tramite browser o client.

Lo standard di riferimento trattato dal libro è **SAML (*Security Assertion Markup Language*)**, basato su XML, che scambia tre tipi di asserzioni firmate: *Authentication* (l'utente si è autenticato con metodo X all'ora Y), *Attribute* (ruolo, dipartimento, ecc.) e *Authorization Decision*.

## Capitolo 5 — Network access control e sicurezza del cloud

### Network Access Control (NAC)

Il **NAC** controlla chi e *quali dispositivi* possono collegarsi a una rete aziendale, combinando autenticazione dell'utente e verifica della postura di sicurezza del dispositivo (patch, antivirus, configurazione).

Tre componenti principali:

- **Access Requestor (AR):** il nodo/dispositivo che chiede l'accesso.
- **Policy Server:** valuta credenziali e postura e decide la politica di accesso (accesso pieno, quarantena in una VLAN isolata per aggiornamenti, oppure rifiuto).
- **Network Access Server (NAS):** il punto di enforcement (switch, access point wireless, gateway VPN, RAS) che applica la decisione.

Metodi di enforcement: IEEE 802.1X, assegnazione dinamica di VLAN, firewall, DHCP (assegnazione indirizzi in rete di quarantena).

### EAP e IEEE 802.1X

**EAP (*Extensible Authentication Protocol*, RFC 3748):** framework generico di autenticazione che incapsula molteplici metodi di autenticazione (*EAP methods*) sopra collegamenti di livello 2 (PPP, Ethernet, Wi-Fi) senza richiedere IP attivo.

Ruoli EAP: **EAP peer** (il client), **EAP authenticator** (il dispositivo di accesso, spesso in modalità *pass-through* verso un server backend come RADIUS o Diameter) ed **EAP authentication server**.

Principali metodi EAP:

- **EAP-TLS:** mutua autenticazione con certificati X.509 su entrambi i lati (molto sicuro, richiede PKI sui client).
- **EAP-TTLS** (*Tunneled TLS*) / **PEAP:** solo il server presenta un certificato per creare un tunnel TLS, dentro il quale il client invia credenziali più semplici (es. password).
- **EAP-GPSK** (*Generalized Pre-Shared Key*): autenticazione leggera con chiave precondivisa.
- **EAP-IKEv2:** mutua autenticazione basata su IKEv2 (chiavi simmetriche o asimmetriche).

**IEEE 802.1X (Port-Based Network Access Control):** standard che applica EAP sulle porte di switch Ethernet e sugli access point Wi-Fi, usando il protocollo **EAPOL** (*EAP over LAN*).

Terminologia: **Supplicant** (client), **Authenticator** (switch/AP), **Authentication Server (AS)** (es. server RADIUS).

> [!info] In altre parole: porta controllata vs porta non controllata in 802.1X
> Ogni porta fisica dello switch/AP espone due porte logiche: la **porta non controllata** lascia passare *solo* traffico di autenticazione EAPOL verso l'AS; la **porta controllata** resta chiusa a tutto il resto del traffico finché l'AS non conferma l'autenticazione del supplicant e autorizza l'authenticator ad aprirla.

### Cloud Computing e sicurezza nel cloud

Secondo il NIST (SP 800-145), il cloud computing ha **cinque caratteristiche essenziali**: *broad network access*, *rapid elasticity*, *measured service*, *on-demand self-service* e *resource pooling* (multi-tenancy).

- **Tre modelli di servizio (responsabilità condivisa):**
  - **SaaS (*Software as a Service*):** applicazioni pronte (email, CRM); la sicurezza è quasi tutta a carico del provider.
  - **PaaS (*Platform as a Service*):** piattaforma di sviluppo/esecuzione; il cliente gestisce la sicurezza delle proprie app, il provider sistema operativo e infrastruttura.
  - **IaaS (*Infrastructure as a Service*):** VM, storage e reti virtuali; il cliente gestisce SO, firewall virtuali e applicazioni, il provider hardware e hypervisor.
- **Quattro modelli di deployment:** *public cloud*, *private cloud*, *community cloud* e *hybrid cloud*.
- **Attori NIST:** *Cloud Consumer*, *Cloud Provider*, *Cloud Auditor*, *Cloud Broker* e *Cloud Carrier*.

**Rischi specifici del cloud (CSA) e contromisure:** abuso dei servizi cloud, interfacce/API insicure, insider malevoli, vulnerabilità da tecnologie condivise (**multi-tenancy** e isolamento tra VM/hypervisor), perdita o fuga di dati, hijacking degli account, profilo di rischio sconosciuto.

**Protezione dei dati nel cloud:** i dati vanno protetti in transito (TLS/IPsec) e **a riposo (*at rest*)** tramite cifratura, affrontando il problema critico della **gestione delle chiavi**: se il cloud provider detiene sia i dati cifrati sia le chiavi, può decifrarli (per compromissione o ordine legale); l'approccio sicuro separa la gestione delle chiavi dal provider di storage (cifratura lato cliente o *Hardware Security Module* dedicato).

**Cloud Security as a Service (SecaaS):** erogazione dal cloud di servizi di sicurezza come gestione identità (IAM), DLP (*Data Loss Prevention*), sicurezza web ed email, SIEM, scansione vulnerabilità, cifratura e *business continuity*.

## Capitolo 7 — Sicurezza delle reti wireless

### Minacce wireless e sicurezza dei dispositivi mobili

Le reti wireless usano onde radio su un mezzo condiviso e privo di confini fisici netti: sono esposte a intercettazione passiva (*eavesdropping*), *rogue access point*, *evil twin* (AP falso con lo stesso SSID), spoofing MAC, attacchi *man-in-the-middle* e *jamming* (DoS fisico).

**Sicurezza dei dispositivi mobili:** smartphone e tablet sommano i rischi wireless a portabilità e BYOD: perdita/furto fisico, reti Wi-Fi pubbliche non fidate, app malevole, uso di servizi cloud non autorizzati, interazione con altri sistemi e mancanza di controllo aziendale. Le contromisure si basano su politiche **MDM (*Mobile Device Management*)**: cifratura completa del dispositivo, blocco schermo/wipe remoto, separazione dati personali/aziendali, VPN obbligatoria, controllo delle app e patch regolari.

### Panoramica IEEE 802.11

Architettura Wi-Fi (802.11):

- **STA (*Station*):** dispositivo wireless client.
- **BSS (*Basic Service Set*):** insieme di stazioni che comunicano tramite un **AP (*Access Point*)**; senza AP si ha una rete ad hoc (**IBSS**, *Independent BSS*).
- **DS (*Distribution System*)** ed **ESS (*Extended Service Set*):** più BSS collegati da una dorsale cablata formano un ESS visto dal livello superiore come un'unica LAN logica.

I dati passano dal livello LLC come **MSDU** (*MAC Service Data Unit*) e vengono incapsulati dal livello MAC in frame **MPDU** (*MAC Protocol Data Unit*).

### IEEE 802.11i (WPA2 / RSN)

Lo standard originale **WEP** (*Wired Equivalent Privacy*) era gravemente insicuro: chiave statica condivisa da tutti, RC4 con IV corto a 24 bit (ripetuto spesso → riutilizzo del keystream) e controllo di integrità lineare CRC-32 facilmente falsificabile. Come ponte temporaneo nacque **WPA** (con TKIP), seguito dallo standard completo **IEEE 802.11i / WPA2**, che definisce una **RSN (*Robust Security Network*)**.

**Le cinque fasi operative di IEEE 802.11i:**

1. **Discovery:** l'AP annuncia le capacità di sicurezza (Beacon/Probe) e la STA negozia protocollo di cifratura e metodo di autenticazione (802.1X oppure PSK).
2. **Authentication:** mutua autenticazione tramite **IEEE 802.1X / EAP** tra STA (*supplicant*), AP (*authenticator*) e server RADIUS (*AS*). Alla fine STA e AS condividono una chiave radice (AAA Key / MSK). In ambito domestico si salta EAP usando una **PSK (*Pre-Shared Key*)**.
3. **Key Generation and Distribution:** gerarchia delle chiavi e **4-way handshake** (vedi sotto).
4. **Protected Data Transfer:** cifratura e integrità dei frame con TKIP o CCMP.
5. **Connection Termination:** chiusura sicura e cancellazione delle chiavi temporanee.

**Gerarchia delle chiavi (Tabella 7.3):**

- **Chiavi pairwise (unicast STA ↔ AP):**
  - **MSK / AAA Key** ($\ge 256$ bit) o **PSK** (256 bit) → deriva la **PMK** (*Pairwise Master Key*, 256 bit), passata dall'AS all'AP.
  - Durante il **4-way handshake**, STA e AP scambiano due nonce (`ANonce` e `SNonce`) e applicano una PRF a PMK, nonce e indirizzi MAC per derivare la **PTK** (*Pairwise Transient Key*: 384 bit per CCMP, 512 bit per TKIP), suddivisa in:
    - **KCK** (128 bit): integrità dei messaggi EAPOL-Key durante l'handshake;
    - **KEK** (128 bit): cifratura delle chiavi di gruppo inviate dall'AP;
    - **TK** (*Temporal Key*, 128 bit CCMP / 256 bit TKIP): protegge i frame dati unicast (in TKIP include anche le chiavi per il MIC).
- **Chiavi di gruppo (broadcast/multicast AP → tutte le STA):** dalla **GMK** (*Group Master Key*, 128 bit) si deriva la **GTK** (*Group Temporal Key*, distribuita cifrata con KEK tramite *Group Key Handshake* e aggiornata quando una STA si disassocia).

**Protocolli di protezione dei dati:**

- **TKIP (*Temporal Key Integrity Protocol*, WPA):** soluzione di transizione compatibile con hardware WEP; usa ancora RC4 ma con chiave diversa per ogni pacchetto (key mixing), IV esteso a 48 bit contro il replay e un codice di integrità chiamato **Michael (MIC)** al posto di CRC-32. Oggi deprecato.
- **CCMP (*Counter Mode with CBC-MAC Protocol*, WPA2):** basato su **AES-128** in modalità **CCM** (cifratura CTR + integrità CBC-MAC, con numero di pacchetto a 48 bit contro il replay). Richiede hardware dedicato AES ed è lo standard di sicurezza di 802.11i.

## Capitolo 10 — Malware e attacchi DDoS

### Classificazione del malware e APT

Il **malware** è software inserito deliberatamente in un sistema con scopi dannosi (compromettere CIA). Si analizza lungo due dimensioni: **come si propaga** (contenuto infetto, sfruttamento vulnerabilità, ingegneria sociale) e **cosa fa il payload** (corruzione dati, agente d'attacco, furto info, occultamento).

**APT (*Advanced Persistent Threat*):** attacchi mirati, ben finanziati (spesso sponsorizzati da Stati o criminalità organizzata), che combinano tecniche avanzate (*zero-day*, ingegneria sociale mirata) e operano in modo **persistente** e furtivo per mesi o anni all'interno di un'organizzazione bersaglio per esfiltrare dati o sabotare sistemi.

### Meccanismi di propagazione

**1. Virus (contenuto infetto):** codice che si inserisce in un programma ospite e si replica quando l'ospite viene eseguito. Ciclo di vita in quattro fasi: *dormant* (inattivo), *propagation* (si replica), *triggering* (si attiva a una condizione), *execution* (esegue il payload).

- *Per bersaglio:* **boot sector infector**, **file infector / parasitic virus** (si aggancia agli eseguibili), **macro virus** (indipendente dalla piattaforma, dentro documenti Office), **e-mail virus**.
- *Per tecnica di occultamento:* **encrypted virus** (cifrato con chiave diversa a ogni infezione, ma decifratore costante), **stealth virus** (intercetta chiamate di sistema per nascondersi), **polymorphic virus** (cambia anche il codice del decifratore a ogni mutazione), **metamorphic virus** (riscrive completamente se stesso mantenendo lo stesso comportamento).

**2. Worm (sfruttamento di vulnerabilità):** programma autonomo che si propaga attraverso la rete senza bisogno di file ospite né intervento umano, sfruttando vulnerabilità software (es. *buffer overflow*). Fasi tipiche: **scanning** (ricerca target tramite scansione casuale, *hit-list*, topologica o locale su sottorete), exploit, copia del codice e attivazione. La propagazione segue una curva logistica a S (lenta all'inizio, esplosiva al centro, saturazione finale). Un **drive-by-download** sfrutta vulnerabilità del browser visitando pagine compromesse; un **blended attack** combina più vettori (virus + worm + trojan + exploit multipli); i **mobile code** (JavaScript, macro, applet) eseguono codice scaricato da sistemi remoti.

**3. Ingegneria sociale (spam, trojan):**

- **Trojan horse:** programma apparentemente utile che nasconde codice malevolo (spesso scaricato tramite **downloader** o generato con **attack kit** / *crimeware*).
- **Spam e phishing / spear-phishing:** email massive (o mirate a una specifica persona/azienda nello *spear-phishing*) che inducono la vittima ad aprire allegati infetti o fornire credenziali.

### Tipi di payload

- **Corruzione di sistema:** cancellazione/alterazione dati, **logic bomb** (payload innescato da una data o evento specifico), **ransomware** (cifra i file della vittima e chiede un riscatto per la chiave di decifratura).
- **Agenti d'attacco (Zombie / Bot / Botnet):** macchine compromesse controllate remotamente da un attaccante tramite canali *Command and Control* (C&C, es. IRC, HTTP, P2P) per lanciare DDoS, inviare spam, rubare dati o fare click fraud.
- **Furto di informazioni:** **keylogger** (registra i tasti premuti), **spyware** (raccoglie dati e abitudini di navigazione), **adware** (mostra pubblicità invasiva e traccia l'utente), phishing.
- **Occultamento (*stealthing*):**
  - **Backdoor (*trapdoor*):** punto d'accesso segreto che aggira l'autenticazione normale.
  - **Rootkit:** insieme di strumenti installati dopo la compromissione per mantenere privilegi di amministratore e nascondere processi, file e connessioni di rete. Può risiedere a livello utente, libreria, **kernel**, **hypervisor/VM** o firmware/BIOS; può essere persistente o solo in memoria.

### Contromisure contro il malware

La difesa segue un approccio a più livelli (prevenzione tramite patch, minimo privilegio e consapevolezza, più rilevamento e rimozione):

- **Scanner basati su firme (*signature-based*):** veloci e precisi per malware noti, ciechi agli *zero-day* e messi in difficoltà da virus polimorfici/metamorfici.
- **Analisi euristica ed emulazione (sandbox):** esegue il file sospetto in un ambiente isolato per osservarne il comportamento o cercare sequenze di istruzioni tipiche dei malware.
- **Behavior-blocking software:** monitora in tempo reale le chiamate di sistema dei processi e blocca azioni sospette (es. modifica di eseguibili, formattazione, apertura porte insolite) prima che abbiano effetto.
- **Controllo dell'integrità (*integrity checking*):** calcola e confronta hash crittografici dei file critici di sistema per rilevare modifiche non autorizzate (efficace anche contro rootkit).
- **Difesa perimetrale:** filtri su gateway email/web, IDS/IPS e segmentazione per contenere i worm.

### Attacchi DDoS (*distributed denial of service*)

Un attacco **DoS** impedisce agli utenti legittimi di accedere a una risorsa esaurendo banda di rete, CPU, memoria o tabelle di connessione (es. **SYN flood**). Un **DDoS** coordina migliaia di host compromessi (*zombie* / *botnet*) per moltiplicare il volume d'attacco e renderne difficile il filtraggio per IP sorgente.

**Tipologie principali:**

- **Direct DDoS attack:** gli zombie inviano pacchetti direttamente alla vittima (spesso con IP sorgente falsificato / *spoofed*), per esempio *SYN flood*, *UDP flood*, *ICMP flood* (*flooders*) o richieste HTTP pesanti.
- **Reflector DDoS attack (e amplificazione):** gli zombie inviano richieste con l'indirizzo IP sorgente **falsificato uguale a quello della vittima** verso server legittimi intermedi (*reflector*, come resolver DNS aperti, server NTP o router). I reflector rispondono alla vittima: l'attacco nasconde l'identità degli zombie e, se la risposta è molto più grande della richiesta (es. query DNS o NTP), produce un **attacco di amplificazione** devastante.

**Difese contro DDoS:** prevenzione tramite sicurezza degli host (ridurre gli zombie) e **ingress/egress filtering (BCP 38)** sugli ISP per bloccare l'IP spoofing; **SYN cookies** contro SYN flood; *rate limiting*, sovradimensionamento e CDN/servizi di scrubbing; rilevamento precoce (IDS/NBA) e tecniche di *traceback* per risalire alla sorgente del flusso.
