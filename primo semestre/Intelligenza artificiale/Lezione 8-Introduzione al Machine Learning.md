# Introduzione al Machine Learning e alberi di decisione per la classificazione

## Cos'è il machine learning

L'**apprendimento automatico** (*machine learning*, ML) è lo studio di algoritmi che migliorano le loro prestazioni su un compito attraverso l'esperienza. A differenza della programmazione tradizionale, in cui si scrivono regole esplicite per trasformare i dati in output, nel machine learning si forniscono dati e output desiderati per ricavare automaticamente il programma (il modello).

*Definizione:* secondo Tom Mitchell (1998), un algoritmo apprende dall'esperienza $E$ rispetto a una classe di compiti $T$ e a una misura di prestazione $P$ se la sua prestazione su $T$, misurata da $P$, migliora con $E$. Un task di apprendimento ben definito è dato dalla terna $\langle P, T, E \rangle$.

![[Pasted image 20261111161705.png]]

**Quando si usa:** il machine learning è indicato quando:
- non esiste competenza umana disponibile (per esempio navigare su Marte);
- gli esseri umani non sanno formalizzare la propria competenza (per esempio il riconoscimento vocale o visivo);
- i modelli devono adattarsi al singolo utente (per esempio la medicina personalizzata);
- i modelli devono elaborare enormi quantità di dati (per esempio la genomica).

Non è invece utile quando esistono regole deterministiche semplici ed esatte, come il calcolo delle buste paga.

> [!example] Riconoscimento di cifre scritte a mano
> È difficile scrivere regole manuali che catturino tutte le varianti grafiche di una cifra scritta a mano (esempio da Geoffrey Hinton).
> ![[Pasted image 20261111161817.png|500]]

**Categorie di task e domini applicativi:** i compiti tipici si dividono in quattro famiglie:
- **Riconoscere pattern:** identità o espressioni facciali, parole scritte o parlate, immagini mediche.
- **Generare pattern:** generare immagini o sequenze di movimento.
- **Riconoscere anomalie:** transazioni di carte di credito insolite, letture anomale di sensori in una centrale nucleare.
- **Predizione:** prezzi futuri di azioni o tassi di cambio.

Tra i principali domini applicativi rientrano ricerca sul web, biologia computazionale, finanza, e-commerce, esplorazione spaziale, robotica, estrazione di informazioni, reti sociali e debugging di software.

**Esempi di formulazione $\langle P, T, E \rangle$:**
- **Dama:** $T$ = giocare a dama; $P$ = percentuale di partite vinte contro un avversario arbitrario; $E$ = giocare partite di allenamento contro se stesso.
- **Scrittura a mano:** $T$ = riconoscere parole scritte a mano; $P$ = percentuale di parole classificate correttamente; $E$ = database di immagini scritte a mano etichettate da umani.
- **Guida autonoma:** $T$ = guidare su autostrade a quattro corsie usando sensori visivi; $P$ = distanza media percorsa prima di un errore giudicato da un umano; $E$ = sequenza di immagini e comandi di sterzo registrati osservando un guidatore umano.
- **Filtro spam:** $T$ = categorizzare email come spam o legittime; $P$ = percentuale di email classificate correttamente; $E$ = database di email, alcune con etichette umane.

> [!example] Guida autonoma: sensori e apprendimento sul campo
> Il veicolo autonomo usa sensori come LADAR 3D a 360°, LADAR per rilevamento ostacoli, telecamere stereo e GPS/INU.
> ![[Pasted image 20261111162428.png|500]]
> Nei test su strada (es. DARPA Grand Challenge, *Stanley* di Sebastian Thrun), il ML integra mappatura laser del terreno, pianificazione di traiettoria, visione adattiva della strada e apprendimento dello stile di guida umano.
> ![[Pasted image 20261111162523.png|500]]

> [!example] Deep Learning e gerarchia delle rappresentazioni visive
> La crescita dell'interesse industriale (2014) deriva dalla capacità delle reti profonde di apprendere automaticamente rappresentazioni gerarchiche dai dati grezzi.
> ![[Pasted image 20261111162553.png|500]]
> Nei modelli di Andrew Ng per la visione artificiale, gli strati della rete estraggono concetti via via più complessi: dai pixel ai bordi (*edges*), poi alle parti di oggetti e infine ai modelli completi di volti, auto, elefanti o sedie.
> ![[Pasted image 20261111162621.png|500]]
> ![[Pasted image 20261111162655.png|500]]
> Addestrando su più classi (auto, volti, moto, aerei), il secondo strato apprende sia feature condivise tra oggetti sia feature specifiche, che diventano ancora più specializzate nel terzo strato.
> ![[Pasted image 20261111162726.png|500]]

> [!example] Segmentazione semantica di scene urbane
> Ogni pixel dell'immagine viene assegnato a una classe (edificio, strada, auto, cielo, albero, persona, strisce pedonali).
> ![[Pasted image 20261111162755.png|500]]

> [!example] Modelli generativi per il completamento di immagini
> Esperimento di Lee e Mumford (2003): dato metà volto come input, combinare inferenza *bottom-up* e *top-down* (*full posterior inference*) ricostruisce la parte mancante molto meglio della sola inferenza *feedforward*.
> ![[Pasted image 20261111162823.png|500]]

> [!example] Riconoscimento vocale
> In una pipeline tipica (*Feature Extraction $\to$ Neural Network $\to$ Decoder $\to$ Transducer & Language Model*), la rete neurale predice gli stati fonetici dallo spettrogramma audio. All'aumentare degli strati nascosti (fino a 8 strati), il *Word Error Rate* scende al 10,9% contro il 15,4% del modello di base GMM (Zeiler et al., 2013).
> ![[Pasted image 20261111162851.png|500]]

## Tipi di apprendimento

- **Apprendimento supervisionato** (*inductive learning*): dati di training + output desiderati (etichette).
- **Apprendimento non supervisionato:** dati di training senza output desiderati.
- **Apprendimento semi-supervisionato:** dati di training con solo una piccola parte etichettata.
- **Apprendimento per rinforzamento:** ricompense ottenute lungo una sequenza di azioni.

**Apprendimento supervisionato (regressione):** si dispone di coppie $(x_1, y_1), (x_2, y_2), \dots, (x_n, y_n)$ con $y$ a valori reali ($y \in \mathbb{R}$). Si impara una funzione $f(x)$ che approssimi $y$ dato $x$ (esempio: estensione del ghiaccio artico a settembre in funzione dell'anno, modellata con retta lineare o curva polinomiale).

![[Pasted image 20261111162320.png]]

**Apprendimento supervisionato (classificazione):** si dispone di coppie $(x_1, y_1), \dots, (x_n, y_n)$ con $y$ categorico (classe discreta). Si impara una funzione $f(x)$ che assegni ogni input a una classe, ad esempio distinguere un tumore al seno benigno ($0$) da uno maligno ($1$) in base alla dimensione del tumore (*Tumor Size*) tramite una soglia.

![[Pasted image 20261111163807.png]]

**Input multidimensionale:** in genere $x$ è un vettore di più attributi (*feature*), ciascuno rappresentato su una dimensione dello spazio. Nel dominio medico si possono combinare più attributi (es. *Tumor Size* ed *Age*, oppure *Clump Thickness*, *Uniformity of Cell Size*, *Uniformity of Cell Shape*), trasformando la soglia da un punto su una retta a un confine decisionale nello spazio multidimensionale.

![[Pasted image 20261111165617.png]]

**Apprendimento non supervisionato:** si hanno solo i dati $x_1, x_2, \dots, x_n$ senza etichette e si cerca la struttura nascosta nei dati. Il caso più comune è il *clustering*, che raggruppa punti simili tra loro.

![[Pasted image 20261111165632.png]]

- *Applicazione genomica:* raggruppare individui per similarità nei profili di espressione genica (fonte: Daphne Koller).

![[Pasted image 20261111165654.png]]

- *Independent Component Analysis (ICA):* separare un segnale audio combinato (due parlanti e rumore di fondo registrati da microfoni diversi) nelle sue sorgenti originali indipendenti.

![[Pasted image 20261111165741.png]]

**Apprendimento per rinforzamento:** l'agente interagisce con l'ambiente attraverso una sequenza di stati $s_t \in S$, azioni $a_t \in A(s_t)$ e ricompense $r_{t+1} \in \mathbb{R}$, spesso ritardate rispetto all'azione che le ha causate. L'obiettivo è imparare una *policy*, cioè una mappatura da stati ad azioni che indichi cosa fare in ogni stato.
- Esempi tipici: problema dell'assegnazione del credito (*credit assignment problem*, capire quali azioni passate meritano il merito o la colpa del risultato finale), giochi, navigazione di un robot in un labirinto, bilanciamento di un bastone sulla mano.

![[Pasted image 20261111165851.png]]

## Progettare e analizzare un sistema di apprendimento

**Passi di progettazione:**
1. Scegliere l'esperienza di training.
2. Scegliere esattamente cosa imparare, cioè la *target function*.
3. Scegliere come rappresentare la *target function*.
4. Scegliere un algoritmo di apprendimento per dedurre la *target function* dall'esperienza.

![[Pasted image 20261111173652.png]]

**Assunzione i.i.d. e distribuzioni:** generalmente si assume che gli esempi di training e test siano estratti in modo indipendente e identicamente distribuito (*i.i.d.*) dalla stessa distribuzione complessiva dei dati.
- Se gli esempi **non sono indipendenti**, si ricorre alla *collective classification*.
- Se la distribuzione del test è **diversa** da quella del training, si ricorre al *transfer learning*.

**Overfitting, underfitting e generalizzazione:**
- L'**overfitting** (*sovradattamento*) avviene quando un modello è troppo complesso rispetto ai dati disponibili e memorizza anche il rumore e i dettagli irrilevanti del training set: l'errore sul training è basso, ma sul test set resta alto perché il modello non generalizza.
- L'**underfitting** (*sottodattamento*) avviene quando il modello è troppo semplice per catturare i pattern reali: l'errore è alto sia sul training set sia sul test set.

<u>L'obiettivo dell'apprendimento è trovare il compromesso tra complessità e dati disponibili che minimizzi l'errore su dati mai visti</u> (approfondito nella [[Lezione 10-Overfitting, valutazione dei classificatori e classi sbilanciate|Lezione 10]]).

**Le tre componenti di ogni algoritmo di ML:** esistono decine di migliaia di algoritmi (con centinaia di nuovi ogni anno), ma ciascuno si scompone in **Representation** (rappresentazione), **Optimization** (ottimizzazione) ed **Evaluation** (valutazione).

- **Representation (spazio delle ipotesi):**
  - Funzioni numeriche: regressione lineare, reti neurali, *support vector machines* (SVM).
  - Funzioni simboliche: alberi di decisione, regole di logica proposizionale, regole di logica dei predicati del primo ordine.
  - Funzioni basate su istanze: *nearest-neighbor*, *case-based*.
  - Modelli grafici probabilistici: *Naïve Bayes*, *Bayesian networks*, *Hidden-Markov Models* (HMM), *Probabilistic Context Free Grammars* (PCFG), *Markov networks*.
- **Optimization (algoritmi di ricerca):**
  - Discesa del gradiente (*gradient descent*): Perceptron, Backpropagation.
  - Programmazione dinamica (*Dynamic Programming*): HMM Learning, PCFG Learning.
  - Dividi e conquista (*Divide and Conquer*): Decision tree induction, Rule learning.
  - Calcolo evolutivo (*Evolutionary Computation*): Genetic Algorithms (GA), Genetic Programming (GP), Neuro-evolution.
- **Evaluation (metriche di valutazione):** Accuracy, Precision e recall, Errore quadratico (*squared error*), Likelihood, Probabilità posteriore (*posterior probability*), Costo / Utilità (*Cost / Utility*), Margine (*Margin*), Entropia (*Entropy*), Divergenza K-L (*K-L divergence*), ecc.

**Ciclo del Machine Learning in pratica:**
1. Comprendere il dominio, la conoscenza preliminare e gli obiettivi.
2. Integrare i dati, selezionarli, pulirli e pre-processarli.
3. Imparare i modelli.
4. Interpretare i risultati.
5. Consolidare e distribuire la conoscenza scoperta.

*Osservazione:* in sintesi concettuale, apprendere significa usare esperienza diretta o indiretta per approssimare una funzione target attraverso una ricerca nello spazio delle ipotesi; metodi diversi usano linguaggi di rappresentazione e strategie di ricerca differenti.

## Classificazione e alberi di decisione

*Definizione:* dato un training set di record caratterizzati da una tupla $(x, y)$ (dove $x$ è l'insieme di attributi: *predittori*, *variabili indipendenti*, *input*; e $y$ è l'etichetta di classe: *risposta*, *variabile dipendente*, *output*), il task di **classificazione** consiste nell'imparare un modello che mappi ogni insieme di attributi $x$ in una delle etichette di classe predefinite $y$.

> [!example] Esempi di attributi e classi nella classificazione
> Categorizzazione email (attributi da header/testo $\to$ spam o non-spam), identificazione cellule tumorali (attributi da risonanza magnetica $\to$ maligno o benigno), catalogazione galassie (attributi da immagini telescopiche $\to$ ellittica, spirale o irregolare).
> ![[Pasted image 20261111173800.png]]

**Approccio generale (induzione e deduzione):** nella fase di *induzione*, l'algoritmo di apprendimento costruisce il modello a partire dal training set etichettato; nella fase di *deduzione*, il modello appreso viene applicato al test set per predire le classi mancanti.

![[Pasted image 20261111173943.png]]

**Principali tecniche di classificazione:**
- *Classifier di base:* alberi di decisione, metodi basati su regole, *nearest-neighbor*, reti neurali, Deep Learning, Naïve Bayes e *Bayesian Belief Networks*, Support Vector Machines.
- *Classifier di insieme (ensemble):* Boosting, Bagging, Random Forests.

**Come classifica un albero di decisione:** i nodi interni verificano un attributo, i rami rappresentano i possibili esiti del test e le foglie assegnano l'etichetta di classe. Per classificare un nuovo record si parte dalla radice e si segue il percorso determinato dai valori dei suoi attributi fino a raggiungere una foglia.

> [!example] Costruzione e uso di un albero di decisione
> Dal training set sul rischio di insolvenza (*Home Owner*, *Marital Status*, *Annual Income* $\to$ *Defaulted Borrower*) si induce l'albero che testa prima *Home Owner*, poi *Marital Status* e infine *Annual Income*.
> ![[Pasted image 20261111174024.png|500]]
> Per classificare il record di test `(Home Owner = No, Marital Status = Married, Annual Income = 80K)`, si scende su `No` $\to$ `Married` $\to$ foglia `NO`.
> ![[Pasted image 20261111174354.png|500]]

**Induzione degli alberi di decisione:** tra i principali algoritmi ci sono Hunt's Algorithm (uno dei primi), CART, ID3, C4.5, SLIQ e SPRINT.

![[Pasted image 20261111174416.png]]

**Procedura generale di Hunt:** sia $D_t$ l'insieme dei record di training che raggiungono il nodo $t$:
- Se tutti i record in $D_t$ appartengono alla stessa classe $y_t$, allora $t$ è un nodo foglia etichettato $y_t$.
- Se $D_t$ contiene record di più classi, si sceglie una condizione di test su un attributo per partizionare $D_t$ in sottoinsiemi più piccoli e si applica la procedura ricorsivamente a ciascun figlio.

![[Pasted image 20261111180634.png]]

> [!example] Traccia dell'algoritmo di Hunt su Defaulted Borrower
> (a) Partendo da `(7 No, 3 Yes)` la classe maggioritaria è `No`. (b) Si divide su *Home Owner*: il ramo `Yes` è puro `(3, 0)` e diventa foglia `No`, il ramo `No` ha `(4, 3)` e prosegue. (c) Si divide su *Marital Status*: `Married` è puro `(3, 0)`, `{Single, Divorced}` ha `(1, 3)`. (d) Si divide su *Annual Income* (`< 80K` / `>= 80K`), ottenendo foglie tutte pure: `(1, 0)` $\to$ `No` e `(0, 3)` $\to$ `Yes`.
> ![[Pasted image 20261111180700.png|500]]

**Scelte di progettazione nell'induzione:** bisogna stabilire:
- *Come dividere i record:* come formulare la condizione di test in base al tipo di attributo e quale misura usare per valutare la bontà dello split.
- *Quando fermare la divisione:* quando tutti i record in un nodo hanno la stessa classe o valori identici degli attributi, oppure applicando criteri di terminazione anticipata.

**Condizioni di test per tipo di attributo:**
- **Attributi nominali:** valori categorici senza ordine naturale (es. *Marital Status*). Si può usare un *multi-way split* (un ramo per ciascun valore distinto) oppure un *binary split* che partiziona i valori in due sottoinsiemi (es. `{Married}` vs `{Single, Divorced}`).

![[Pasted image 20261111180822.png]]

- **Attributi ordinali:** valori categorici ordinati (es. *Shirt Size*: Small, Medium, Large, Extra Large). Valgono sia il *multi-way split* sia il *binary split*, ma <u>il raggruppamento binario deve preservare l'ordinamento dei valori</u>: `{Small, Medium}` vs `{Large, Extra Large}` è valido, mentre `{Small, Large}` vs `{Medium, Extra Large}` viola l'ordine.

![[Pasted image 20261111180833.png]]

- **Attributi continui:** valori numerici (es. *Annual Income*). Si gestiscono in due modi:
  - *Binary decision:* test di soglia $(A < v)$ oppure $(A \geq v)$; si valutano i possibili valori di taglio $v$ per trovare lo split migliore (più costoso computazionalmente).
  - *Discretization (multi-way split):* si trasforma l'attributo in categorico ordinale tramite intervalli (es. `< 10K`, `[10K, 25K)`, …) trovati con *equal interval bucketing*, *equal frequency bucketing* (percentili) o *clustering*. La discretizzazione può essere *statica* (eseguita una volta all'inizio) o *dinamica* (ripetuta a ogni nodo).

![[Pasted image 20261111180846.png]]

**Come scegliere il miglior split:** si segue un approccio *greedy* che preferisce split capaci di produrre nodi figli con distribuzione di classe più pura (es. `(C0: 9, C1: 1)` ha bassa impurità rispetto a `(C0: 5, C1: 5)`). Per confrontare attributi diversi (come *Gender*, *Car Type* e *Customer ID* su un dataset da 20 record divisi 10/10) serve una misura quantitativa di impurità, approfondita nella [[Lezione 9-Misure di impurità e criteri di split negli alberi di decisione|Lezione 9]].

![[Pasted image 20261111180948.png]]
![[Pasted image 20261111181013.png]]

## Approfondimento dal libro di testo: teoria e algoritmo (AIMA, Cap. 19.3)

Il testo di riferimento (*Artificial Intelligence: A Modern Approach*) formalizza gli alberi di decisione partendo dalla **Boolean classification**, in cui gli input sono discreti e l'output è *vero* (esempio positivo) o *falso* (esempio negativo).

**Espressività degli alberi di decisione:** un albero booleano equivale a una formula logica in *disjunctive normal form* (DNF):

$$\text{Output} \Leftrightarrow (\text{Path}_1 \lor \text{Path}_2 \lor \cdots)$$

dove ogni $\text{Path}_i$ è la congiunzione $(A_m = v_x \land A_n = v_y \land \cdots)$ corrispondente a un percorso dalla radice a una foglia positiva. Qualsiasi funzione della logica proposizionale è quindi rappresentabile come albero di decisione. Tuttavia, alcune funzioni non ammettono un albero compatto: la funzione *majority* (vero se più della metà degli input è vera) e la funzione *parity* (vero se un numero pari di input è vero) richiedono alberi di dimensione esponenziale.

**Algoritmo `LEARN-DECISION-TREE` e casi ricorsivi:** trovare l'albero consistente minimo garantito è computazionalmente intrattabile; si usa quindi una strategia *greedy* divide-and-conquer che sceglie a ogni passo l'attributo più importante (quello che riduce di più l'incertezza) per ottenere percorsi brevi. Oltre ai due casi base già visti in Hunt (tutti positivi/negativi; mix di positivi e negativi da dividere), AIMA esplicita i due casi limite fondamentali della ricorsione:
1. Tutti gli esempi rimanenti hanno la stessa classe (*Yes* o *No*) $\to$ restituisce una foglia con quella classe.
2. Ci sono sia positivi che negativi $\to$ sceglie l'attributo con massima importanza e richiama ricorsivamente sui sottoinsiemi.
3. **Nessun esempio rimasto** per un certo ramo $\to$ combinazione mai osservata nel training; restituisce il valore di output più comune nel nodo **genitore**.
4. **Nessun attributo rimasto**, ma ci sono ancora esempi sia positivi che negativi $\to$ gli esempi hanno descrizione identica ma etichette diverse (per rumore, dominio non deterministico o attributo mancante); restituisce il valore di output più comune tra gli esempi **rimanenti**.

**Scelta dei test ed entropia:** l'importanza di un attributo si misura tramite l'*information gain*, basato sull'**entropia** della teoria dell'informazione. L'entropia misura l'incertezza di una variabile casuale $V$ con valori $v_k$ di probabilità $P(v_k)$:

$$H(V) = -\sum_k P(v_k) \log_2 P(v_k)$$

- Una variabile deterministica (moneta che esce sempre testa) ha entropia $0$ bit; una moneta equa ha entropia $1$ bit; un dado equo a quattro facce ha $2$ bit. Le formule complete di *information gain* sono sviluppate nella [[Lezione 9-Misure di impurità e criteri di split negli alberi di decisione|Lezione 9]].

**Generalizzazione e *decision tree pruning*:** spazi di ipotesi più ampi (polinomi di grado elevato o alberi con molti nodi) aumentano la capacità di adattamento ma rendono più probabile l'overfitting, soprattutto al crescere del numero di attributi rispetto al numero di esempi. Per contrastarlo negli alberi si usa il *pruning* (potatura): partendo dall'albero completo, si esaminano i nodi di test che hanno solo foglie come discendenti; se l'attributo sembra irrilevante (mantiene circa la stessa proporzione di positivi $p/(p+n)$ dell'insieme totale, quindi *information gain* vicino a zero, coerente con la *null hypothesis* di assenza di pattern verificata tramite test di significatività statistica), il sottoalbero viene sostituito con una foglia. L'analisi completa dell'overfitting e del test $\chi^2$ è trattata nella [[Lezione 10-Overfitting, valutazione dei classificatori e classi sbilanciate|Lezione 10]].

## Collegamenti

- [[Lezione 1-Fondamenti di intelligenza artificiale, machine learning e modelli generativi|Lezione 1]]: gerarchia IA $\supset$ ML $\supset$ Deep Learning $\supset$ IA generativa.
- [[Lezione 9-Misure di impurità e criteri di split negli alberi di decisione|Lezione 9]]: misure di impurità (Gini, Entropia, errore di misclassificazione) e criteri di split.
- [[Lezione 10-Overfitting, valutazione dei classificatori e classi sbilanciate|Lezione 10]]: overfitting, potatura (*pruning*) e valutazione dei classificatori.
