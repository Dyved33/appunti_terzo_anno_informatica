# k-NN, Naive Bayes e Reti Bayesiane

## Classificatori basati su istanze e k-NN

I *classificatori basati su istanze* non costruiscono un modello esplicito durante il training: memorizzano gli esempi etichettati e li usano direttamente al momento della classificazione.
- **Rote learner:** memorizza il training set e classifica un record solo se i suoi attributi coincidono esattamente con quelli di un esempio già visto.
- **Nearest neighbor (k-NN):** rilassa la corrispondenza esatta e usa i $k$ punti più vicini per decidere la classe ("se cammina come un'anatra e fa quack come un'anatra, è probabilmente un'anatra").

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261119170925.png" width="450">
</div>

*Definizione:* i **$k$ nearest neighbors** di un record $x$ sono i $k$ punti del training set con le distanze più piccole da $x$.

<div style="text-align: center;">
  <img src="Pasted image 20261119171031.png" alt="k nearest neighbors di x" width="450" />
  <p>I k nearest neighbors di un record x sono i punti dati che hanno le k distanze più piccole da x.</p>
</div>

**Ingredienti e procedura di classificazione:**

<div style="display: flex; align-items: flex-start; gap: 20px;">
  <div style="flex: 1;">
    <img src="Pasted image 20261119170948.png" width="450">
  </div>
  <div style="flex: 1.5;">
  Per classificare un record sconosciuto servono tre elementi:
  <ul>
    <li>l'insieme di record etichettati (training set);</li>
    <li>una <i>metrica di distanza</i> tra record;</li>
    <li>il valore di $k$, cioè il numero di vicini da recuperare.</li>
  </ul>
  La procedura è:
  <ol>
    <li>calcolare la distanza tra il record sconosciuto e tutti i record di training (tipicamente con la distanza euclidea);</li>
    <li>individuare i $k$ vicini più prossimi;</li>
    <li>assegnare l'etichetta tramite voto a maggioranza tra i $k$ vicini, oppure con voto pesato per l'inverso del quadrato della distanza ($w = 1/d^2$).</li>
  </ol>
  </div>
</div>

$$d(p, q) = \sqrt{\sum_i (p_i - q_i)^2}$$

> [!info] In altre parole:
> Il voto a maggioranza conta la classe più frequente tra i $k$ vicini; il voto pesato ($w = 1/d^2$) fa pesare molto di più i vicini più prossimi rispetto a quelli ai margini del vicinato.

> [!example] Diagramma di Voronoi (1-nearest neighbor)
> Con $k = 1$, lo spazio viene partizionato in celle di Voronoi: ogni regione contiene tutti i punti più vicini a un determinato esempio di training rispetto a qualsiasi altro.
> ![[Pasted image 20261119171123.png|450]]

**Scelta del valore di $k$:**
- Se $k$ è troppo piccolo, il classificatore è sensibile al rumore e agli outlier (*overfitting*: errore basso sul training, alto sul test).
- Se $k$ è troppo grande, il vicinato ingloba punti di altre classi (*underfitting*: confine troppo smussato). Ad esempio, nella figura seguente il punto $x$ ha $5$ vicini `+` stretti attorno a sé, ma un cerchio troppo ampio include molti `-` che ribaltano la maggioranza.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261119171212.png" width="400">
</div>

Per scegliere il $k$ migliore si prova una griglia di valori (es. $1, 3, 5, 7$) tramite **cross-validation** sul training set ([[Lezione 10-Overfitting, valutazione dei classificatori e classi sbilanciate|Lezione 10]]), scegliendo il $k$ con errore medio di validation minimo e tenendo il test set separato per la valutazione finale.

**Scaling e scelta della misura di similarità:**
- *Scaling:* attributi con scale molto diverse distorcono la distanza (es. altezza $1{,}5$–$1{,}8\text{ m}$, peso $90$–$300\text{ lb}$, reddito $10\,000$–$1\,000\,000\text{ \$}$). Il reddito dominerebbe il calcolo e va scalato.
- *Misura di similarità:* la distanza euclidea non cattura sempre la similarità semantica. Le due coppie binarie nella figura differiscono entrambe in esattamente 2 posizioni (distanza euclidea $\sqrt{2} = 1{,}4142$), ma la coppia a sinistra condivide 9 attributi `1` su 11 mentre quella a destra non ne condivide nessuno.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261119171304.png" width="450">
</div>

**Caratteristiche ed efficienza del k-NN:** i k-NN sono *lazy learners* (nessun modello costruito in training: addestramento immediato, classificazione costosa perché scorre l'intero training set).
- *Vantaggi:* producono confini decisionali di forma arbitraria e gestiscono naturalmente le interazioni tra variabili tramite decisioni locali.
- *Svantaggi:* sensibili ad attributi superflui o ridondanti; difficili da usare con valori mancanti; lenti in predizione.
- *Accelerazione:* indici spaziali multidimensionali (*k-d tree*), ricerca approssimata veloce di similarità o *Locality Sensitive Hashing* (LSH). Riduzione del training set con *condensing* (sottoinsieme più piccolo a parità di prestazioni) o *editing* (rimozione di record per efficienza).
- *Proximity graphs:* grafi in cui due vertici sono connessi se soddisfano requisiti geometrici (*nearest neighbor graphs*, *minimum spanning trees*, *Delaunay triangulations*, *relative neighborhood graphs*, *Gabriel graphs*).

## Naive Bayes Classifier

Il *Naive Bayes Classifier* è un classificatore probabilistico basato sul teorema di Bayes. Si chiama "naive" (ingenuo) perché assume l'**indipendenza condizionata** tra gli attributi data la classe: anche se nella realtà è spesso violata, funziona molto bene in molte applicazioni pratiche.

### Teorema di Bayes e regola MAP

Dalla definizione di probabilità condizionata $P(Y \mid X) = \frac{P(X, Y)}{P(X)}$ segue il teorema di Bayes:

$$P(Y \mid X) = \frac{P(X \mid Y)\, P(Y)}{P(X)}$$

dove:
- $P(Y \mid X)$ è la *probabilità posteriore* della classe $Y$ dato il record $X$;
- $P(X \mid Y)$ è la *verosimiglianza* (*likelihood*) di osservare $X$ data la classe $Y$;
- $P(Y)$ è la *probabilità prior* della classe $Y$;
- $P(X)$ è l'evidenza, cioè la probabilità di osservare $X$.

> [!example] Meningite e collo rigido
> Dati: $P(\text{collo rigido} \mid \text{meningite}) = 0{,}5$, prior $P(\text{meningite}) = 1/50\,000$ e $P(\text{collo rigido}) = 1/20$.
> $$P(\text{meningite} \mid \text{collo rigido}) = \frac{0{,}5 \times 1/50\,000}{1/20} = 0{,}0002$$
> Anche se il collo rigido è frequente nei malati di meningite, il prior della malattia è così basso che la probabilità posteriore resta trascurabile.

**Classificazione MAP:** dato un record $X = (X_1, X_2, \dots, X_d)$, si cerca la classe $Y$ che massimizza $P(Y \mid X_1, \dots, X_d) = \frac{P(X_1, \dots, X_d \mid Y)\, P(Y)}{P(X_1, \dots, X_d)}$. Poiché il denominatore $P(X_1, \dots, X_d)$ non dipende da $Y$, massimizzare il posteriore equivale alla regola *Maximum A Posteriori* (MAP):

$$\hat{Y} = \arg\max_Y \; P(X_1, X_2, \dots, X_d \mid Y)\, P(Y)$$

Stimare direttamente la probabilità congiunta $P(X_1, \dots, X_d \mid Y)$ è impraticabile perché richiederebbe esempi per ogni possibile combinazione di valori degli attributi in ogni classe.

### Assunzione di indipendenza condizionata

Due variabili $X$ e $Y$ sono *condizionalmente indipendenti* dato $Z$ se:

$$P(X \mid Y, Z) = P(X \mid Z)$$

Ad esempio, la lunghezza delle braccia e le abilità di lettura di un bambino appaiono correlate nella popolazione generale, ma fissata l'età ($Z$) diventano indipendenti.

Il Naive Bayes assume che tutti gli attributi $X_1, \dots, X_d$ siano condizionalmente indipendenti data la classe $Y_j$:

$$P(X_1, X_2, \dots, X_d \mid Y_j) = \prod_{i=1}^d P(X_i \mid Y_j)$$

Basta quindi stimare ogni $P(X_i \mid Y_j)$ separatamente dai dati e classificare nella classe $Y_j$ che massimizza:

$$P(Y_j) \prod_{i=1}^d P(X_i \mid Y_j)$$

### Stima delle probabilità ed esempio completo

Training set di $N = 10$ record:

| Tid | Refund | Marital Status | Taxable Income | Evade |
|---:|---|---|---:|---|
| 1 | Yes | Single | 125K | No |
| 2 | No | Married | 100K | No |
| 3 | No | Single | 70K | No |
| 4 | Yes | Married | 120K | No |
| 5 | No | Divorced | 95K | Yes |
| 6 | No | Married | 60K | No |
| 7 | Yes | Divorced | 220K | No |
| 8 | No | Single | 85K | Yes |
| 9 | No | Married | 75K | No |
| 10 | No | Single | 90K | Yes |

Obiettivo: classificare $X = (\text{Refund} = \text{No},\; \text{Marital Status} = \text{Divorced},\; \text{Taxable Income} = 120\text{K})$.

**1. Probabilità prior:** $P(Y) = \frac{N_c}{N} \implies P(\text{No}) = 7/10$, $P(\text{Yes}) = 3/10$.

**2. Attributi categorici:** $P(X_i \mid Y_k) = \frac{|X_{ik}|}{N_{c_k}}$ (conteggio del valore nella classe diviso i record della classe):
- *Refund:* $P(\text{Yes} \mid \text{No}) = 3/7$, $P(\text{No} \mid \text{No}) = 4/7$, $P(\text{Yes} \mid \text{Yes}) = 0$, $P(\text{No} \mid \text{Yes}) = 1$.
- *Marital Status:* $P(\text{Single} \mid \text{No}) = 2/7$, $P(\text{Divorced} \mid \text{No}) = 1/7$, $P(\text{Married} \mid \text{No}) = 4/7$; $P(\text{Single} \mid \text{Yes}) = 2/3$, $P(\text{Divorced} \mid \text{Yes}) = 1/3$, $P(\text{Married} \mid \text{Yes}) = 0$.

**3. Attributi continui (*Taxable Income*):** due strategie:
- *Discretizzazione:* si partiziona l'intervallo in bin trasformando l'attributo in ordinale.
- *Stima di densità gaussiana:* si assume che in ogni classe $Y_j$ l'attributo $X_i$ segua una distribuzione normale con media $\mu_{ij}$ e varianza campionaria $\sigma_{ij}^2$:

$$P(X_i \mid Y_j) = \frac{1}{\sqrt{2\pi\sigma_{ij}^2}} \exp\!\left(-\frac{(X_i - \mu_{ij})^2}{2\sigma_{ij}^2}\right)$$

Per *Taxable Income* $= 120\text{K}$:
- Classe `No`: $\mu = 110$, $\sigma^2 = 2975$ ($\sigma \approx 54{,}54$) $\implies P(120 \mid \text{No}) = \frac{1}{\sqrt{2\pi(2975)}} e^{-\frac{(120-110)^2}{2(2975)}} = 0{,}0072$.
- Classe `Yes`: $\mu = 90$, $\sigma^2 = 25$ ($\sigma = 5$) $\implies P(120 \mid \text{Yes}) = \frac{1}{\sqrt{2\pi(25)}} e^{-\frac{(120-90)^2}{2(25)}} = \frac{1}{5\sqrt{2\pi}} e^{-18} \approx 1{,}2 \times 10^{-9}$ (valore piccolissimo perché $120$ dista $6\sigma$ dalla media $90$).

**4. Classificazione finale di $X$:**
- $P(X \mid \text{No}) = \frac{4}{7} \times \frac{1}{7} \times 0{,}0072 \approx 0{,}0006 \implies P(X \mid \text{No}) P(\text{No}) = 0{,}0006 \times 0{,}7 = 0{,}00042$.
- $P(X \mid \text{Yes}) = 1 \times \frac{1}{3} \times 1{,}2 \times 10^{-9} = 4 \times 10^{-10} \implies P(X \mid \text{Yes}) P(\text{Yes}) = 4 \times 10^{-10} \times 0{,}3 = 1{,}2 \times 10^{-10}$.

Poiché $0{,}00042 > 1{,}2 \times 10^{-10}$, $X$ viene classificato come **Evade = No**.

*Probabilità condizionate parziali:* si possono calcolare anche su un solo attributo (es. $P(\text{Yes} \mid \text{Divorced}) = \frac{1/3 \times 3/10}{P(\text{Divorced})}$, $P(\text{No} \mid \text{Divorced}) = \frac{1/7 \times 7/10}{P(\text{Divorced})}$, $P(\text{Yes} \mid \text{Married}) = 0$ perché nessun evasore nel training set è sposato).

### Problema della zero-probability e soluzioni

Se anche una sola probabilità condizionata $P(X_i \mid Y_j)$ vale $0$, l'intero prodotto $P(Y_j) \prod_i P(X_i \mid Y_j)$ si azzera cancellando il contributo di tutti gli altri attributi.

> [!example] Azzeramento di entrambe le classi
> Eliminando il record `Tid = 7` dal training set restano $6$ `No` e $3$ `Yes`, con $P(\text{Divorced} \mid \text{No}) = 0$ e $P(\text{Refund} = \text{Yes} \mid \text{Yes}) = 0$ (per `Income | No` ora $\mu = 91, \sigma^2 = 685$).
> Per $X = (\text{Refund} = \text{Yes}, \text{Divorced}, 120\text{K})$ si ottiene:
> - $P(X \mid \text{No}) = \frac{2}{6} \times 0 \times 0{,}0083 = 0$
> - $P(X \mid \text{Yes}) = 0 \times \frac{1}{3} \times 1{,}2 \times 10^{-9} = 0$
> Entrambe le classi danno $0$ e il classificatore non riesce a decidere.

Per evitare probabilità nulle si sostituisce la stima grezza $\frac{N_{ic}}{N_c}$ con stimatori regolarizzati:
1. **Laplace smoothing (*add-one*):**

$$P(A_i = v \mid C) = \frac{N_{ic} + 1}{N_c + k_i}$$

dove $N_{ic}$ è il conteggio del valore $v$ nella classe $C$, $N_c$ il totale dei record nella classe $C$ e $k_i$ è il **numero di valori distinti dell'attributo $A_i$** (necessario affinché la somma delle probabilità sui valori di $A_i$ faccia $1$).

2. **m-estimate:**

$$P(A_i = v \mid C) = \frac{N_{ic} + m p}{N_c + m}$$

dove $p$ è la stima a priori della probabilità del valore dell'attributo (spesso $p = 1/k_i$) e $m$ è un parametro che pesa quanto conta il prior rispetto ai dati osservati.

> [!example] Classificazione di animali
> Training set di $20$ animali ($7$ *mammals* $M$ e $13$ *non-mammals* $N$):
>
> | Name | Give Birth | Can Fly | Live in Water | Have Legs | Class |
> |---|---|---|---|---|---|
> | human | yes | no | no | yes | mammals |
> | python | no | no | no | no | non-mammals |
> | salmon | no | no | yes | no | non-mammals |
> | whale | yes | no | yes | no | mammals |
> | frog | no | no | sometimes | yes | non-mammals |
> | komodo | no | no | no | yes | non-mammals |
> | bat | yes | yes | no | yes | mammals |
> | pigeon | no | yes | no | yes | non-mammals |
> | cat | yes | no | no | yes | mammals |
> | leopard shark | yes | no | yes | no | non-mammals |
> | turtle | no | no | sometimes | yes | non-mammals |
> | penguin | no | no | sometimes | yes | non-mammals |
> | porcupine | yes | no | no | yes | mammals |
> | eel | no | no | yes | no | non-mammals |
> | salamander | no | no | sometimes | yes | non-mammals |
> | gila monster | no | no | no | yes | non-mammals |
> | platypus | no | no | no | yes | mammals |
> | owl | no | yes | no | yes | non-mammals |
> | dolphin | yes | no | yes | no | mammals |
> | eagle | no | yes | no | yes | non-mammals |
>
> Esemplare da classificare: $A = (\text{Give Birth}=\text{yes},\; \text{Can Fly}=\text{no},\; \text{Live in Water}=\text{yes},\; \text{Have Legs}=\text{no})$.
> - $P(A \mid M) = \frac{6}{7} \times \frac{6}{7} \times \frac{2}{7} \times \frac{2}{7} = 0{,}060 \implies P(A \mid M)P(M) = 0{,}060 \times \frac{7}{20} = 0{,}021$
> - $P(A \mid N) = \frac{1}{13} \times \frac{10}{13} \times \frac{3}{13} \times \frac{4}{13} = 0{,}0042 \implies P(A \mid N)P(N) = 0{,}0042 \times \frac{13}{20} = 0{,}0027$
>
> Poiché $0{,}021 > 0{,}0027$, l'esemplare viene classificato come **mammals**.

### Proprietà e violazione dell'indipendenza

- Robusto a punti di rumore isolati e ad attributi irrilevanti.
- Gestisce valori mancanti ignorando l'istanza nella stima della probabilità di quell'attributo.
- Se gli attributi hanno dipendenze forti tra loro, si ricorre alle *Bayesian Belief Networks* (BBN).

**Quando l'indipendenza è violata:** su quattro cluster disposti a scacchiera XOR (prima immagine), l'indipendenza condizionata tra $X_1$ e $X_2$ non vale. Su due gaussiane inclinate correlate (seconda immagine), l'indipendenza è comunque violata ma Naive Bayes riesce lo stesso a tracciare un **confine decisionale obliquo** (a differenza degli alberi di decisione).

<div style="text-align: center;">
  <img src="Pasted image 20261119175944.png" width="400" alt="Immagine" />
  <p>L'indipendenza condizionata degli attributi è violata (pattern XOR)</p>
</div>

<div style="text-align: center;">
  <img src="Pasted image 20261119180020.png" width="400" alt="Immagine" />
  <p>Naive Bayes può costruire confini decisionali obliqui</p>
</div>

Esempio tabellare in cui l'indipendenza condizionata è violata (attributi $X = 1, 2, 3, 4$ e classi $Y = 1, 2, 3, 4$):

| | $X = 1$ | $X = 2$ | $X = 3$ | $X = 4$ |
|---|---:|---:|---:|---:|
| $Y = 1$ | 1 | 1 | 1 | 1 |
| $Y = 2$ | 0 | 1 | 0 | 0 |
| $Y = 3$ | 0 | 0 | 1 | 1 |
| $Y = 4$ | 0 | 0 | 1 | 1 |

## Bayesian Belief Networks (BBN)

Le *Bayesian Belief Networks* (BBN) rappresentano graficamente le dipendenze probabilistiche tra variabili casuali mediante due componenti:
1. Un **grafo orientato aciclico (DAG)**, dove ogni nodo è una variabile e ogni arco orientato indica una relazione di dipendenza diretta.
2. Una **tabella di probabilità condizionata (CPT)** per ogni nodo, dati i suoi genitori immediati.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261119180103.png" width="450">
</div>

**Relazioni nel grafo e proprietà di indipendenza:** nell'esempio seguente $D$ è genitore di $C$, $A$ è figlio di $C$, $B$ è discendente di $D$ e $D$ è antenato di $A$. <u>Ogni nodo in una rete bayesiana è condizionalmente indipendente da tutti i suoi non-discendenti, dati i suoi genitori.</u>

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261119180113.png" width="350">
</div>

Il Naive Bayes è un caso particolare di BBN in cui la classe $y$ è l'unico genitore di tutti gli attributi $X_1, \dots, X_d$.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261119180125.png" width="400">
</div>

**Struttura delle Probability Tables (CPT):**
- Nessun genitore $\implies$ probabilità prior $P(X)$.
- Un genitore $Y$ $\implies$ probabilità condizionata $P(X \mid Y)$.
- Più genitori $(Y_1, \dots, Y_k)$ $\implies$ probabilità condizionata $P(X \mid Y_1, \dots, Y_k)$.

### Esempio completo e inferenza su BBN

Variabili: *Exercise* ($E$), *Diet* ($D$), *Heart Disease* ($HD$), *Chest Pain* ($CP$), *Blood Pressure* ($BP$).

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261119180146.png" width="500">
</div>

Prior sui nodi radice:
- *Exercise:* `Yes` $= 0{,}7$, `No` $= 0{,}3$.
- *Diet:* `Healthy` $= 0{,}25$, `Unhealthy` $= 0{,}75$.

CPT di *Heart Disease* (genitori: *Exercise*, *Diet*):

| Exercise | Diet | HD = Yes | HD = No |
|---|---|---:|---:|
| Healthy | Yes | 0,25 | 0,75 |
| Healthy | No | 0,45 | 0,55 |
| Unhealthy | Yes | 0,55 | 0,45 |
| Unhealthy | No | 0,75 | 0,25 |

> [!warning] Attenzione:
> Nella slide le intestazioni di *Heart Disease* sono scambiate (`E=Healthy/Unhealthy`, `D=Yes/No`). Nell'inferenza qui sotto, il caso $E = \text{No}, D = \text{Yes}$ corrisponde alla colonna `E=Unhealthy, D=Yes` ($0{,}55 / 0{,}45$).

CPT dei figli di *Heart Disease*:

| Chest Pain | HD = Yes | HD = No | | Blood Pressure | HD = Yes | HD = No |
|---|---:|---:|---|---:|---:|---:|
| Yes | 0,80 | 0,01 | | High | 0,85 | 0,20 |
| No | 0,20 | 0,99 | | Low | 0,15 | 0,80 |

**Inferenza per $X = (E = \text{No},\; D = \text{Yes},\; CP = \text{Yes},\; BP = \text{High})$:**
Per la regola della catena sulla BBN, $CP$ e $BP$ dipendono solo da $HD$ (sono indipendenti da $E, D$ dato $HD$), quindi la probabilità a posteriori è proporzionale al prodotto:

$$P(HD \mid E, D, CP, BP) \propto P(HD \mid E, D) \cdot P(CP \mid HD) \cdot P(BP \mid HD)$$

- Per $HD = \text{Yes}$: $0{,}55 \times 0{,}80 \times 0{,}85 = 0{,}374$.
- Per $HD = \text{No}$: $0{,}45 \times 0{,}01 \times 0{,}20 = 0{,}0009$.

Poiché $0{,}374 > 0{,}0009$, si classifica $X$ come **HD = Yes**.

## Approfondimento dal libro di testo (AIMA)

Dal libro *Artificial Intelligence: A Modern Approach* (4ª ed.): §19.7 per k-NN, §12.6 e §20.2.2 per Naive Bayes, §13.1–13.2 per le reti bayesiane. Qui sono raccolti i complementi non coperti dalle slide.

**Complementi su k-NN (§19.7):**
- **Lookup $NN(k, x_q)$ e pareggi:** nella classificazione binaria si sceglie di solito $k$ **dispari** per evitare pareggi; per la regressione si prende media, mediana o regressione lineare sui soli $k$ vicini.
- **Overfitting sul caso continuo (terremoti):** con $k=1$ il confine segue gli outlier (overfitting), con $k=5$ è regolare, con $k$ grande si va in underfitting.
- **Metrica di Minkowski (norma $L^p$):**

$$L^p(x_j, x_q) = \left( \sum_i |x_{j,i} - x_{q,i}|^p \right)^{1/p}$$

  - $p = 2$: distanza euclidea (dimensioni omogenee: larghezza, altezza, profondità).
  - $p = 1$: distanza di Manhattan (dimensioni eterogenee: età, peso, sesso).
  - Attributi booleani: **distanza di Hamming** (numero di attributi diversi).
- **Normalizzazione e Mahalanobis:** per evitare dipendenza dalle unità di misura (metri vs miglia), si standardizza ogni feature in $(x_{j,i} - \mu_i)/\sigma_i$; la **distanza di Mahalanobis** tiene conto anche della covarianza tra dimensioni.
- **Maledizione della dimensionalità:** con $N$ punti uniformi in un ipercubo unitario a $n$ dimensioni, il lato medio $\ell$ dell'ipercubo che contiene i $k$ vicini è $\ell = (k/N)^{1/n}$. Con $k=10$ e $N=1\,000\,000$: $\ell = 0{,}003$ in 2 dimensioni, $2\%$ del lato in 3, metà del lato in 17, $94\%$ in 200 (dove oltre il $98\%$ dei punti cade nel guscio esterno dell'$1\%$ ed è praticamente outlier).

> [!info] In altre parole:
> Il k-NN funziona bene con poche dimensioni e molti dati; in molte dimensioni il "vicinato" diventa grande quasi quanto l'intero spazio e perde località.

- **k-d tree:** albero binario bilanciato che divide ogni nodo sulla mediana $m$ della dimensione $i$ ($i \bmod n$ al livello $i$, oppure dimensione più dispersa). Se la query è vicina al piano di taglio bisogna esplorare entrambi i rami. Conviene con almeno $2^n$ esempi (fino a ~10 dimensioni con migliaia di esempi, fino a ~20 con milioni).
- **Locality-Sensitive Hashing (LSH):** trova vicini *approssimati* entro raggio $c\,r$ se ne esiste uno entro $r$:
  1. Si creano $\ell$ proiezioni casuali (sottoinsiemi casuali di bit) e $\ell$ tabelle hash $g_1(x), \dots, g_\ell(x)$.
  2. Si inseriscono tutti gli esempi in ogni tabella.
  3. Per una query $x_q$ si uniscono i bucket $g_i(x_q)$ in un insieme di candidati $C$.
  4. Si calcola la distanza esatta solo su $C$. (Su 13 milioni di immagini web a 512 dimensioni, Torralba et al., 2008, accelera di ~1000 volte rispetto alla ricerca esaustiva).

**Complementi su Naive Bayes (§12.6 e §20.2.2):**
- **Forma causale e inferenza:** con una causa che genera effetti condizionalmente indipendenti $P(Cause, Effect_1, \dots, Effect_n) = P(Cause)\prod_i P(Effect_i \mid Cause)$, dati solo gli effetti osservati $e$ quelli non osservati sommano a $1$:

$$P(Cause \mid e) = \alpha\, P(Cause) \prod_j P(e_j \mid Cause)$$

Il costo è lineare negli effetti osservati. (Quando le indipendenze sono palesemente false, il modello è stato ironicamente chiamato *idiot Bayes*).
- **Classificazione di testi:** `Cause` = categoria (news, sport, economia, meteo, spettacoli) con prior $P(Category = c)$ (es. 9% di articoli sul meteo $\to 0{,}09$), effetti = variabili booleane $HasWord_i$ (es. `"stocks"` nel 37% degli articoli di economia $\to 0{,}37$).
- **Problema della sovra-confidenza:** violando l'indipendenza (es. `"first quarter"`), le probabilità posteriori si schiacciano troppo vicino a $0$ o $1$; l'ordinamento delle categorie spesso resta buono, ma dove servono probabilità calibrate (diagnosi medica) si preferiscono le reti bayesiane complete.
- **Problema dell'alba (Laplace smoothing):** in $N$ giorni il sole è sempre sorto; la probabilità che non sorga domani è stimata da Laplace come $1/(N + 2)$ (due esiti possibili al denominatore, prior uniforme $1$ al numeratore).
- **Apprendimento (§20.2.2):** con $n$ attributi booleani servono solo $2n + 1$ parametri stimati per massima verosimiglianza senza ricerca. *Vantaggi:* scala bene, tollera rumore e dati mancanti, produce probabilità (con boosting è tra i metodi più forti). *Svantaggi:* indipendenza raramente vera; non rappresenta ipotesi che richiedono strutture ad albero (es. ristorante).

**Complementi sulle Reti Bayesiane (§13.1–13.2):**
- **CPT e costo dei parametri:** ogni riga della CPT corrisponde a una combinazione di valori dei genitori (*conditioning case*) e somma a $1$; una variabile booleana con $k$ genitori booleani richiede $2^k$ probabilità indipendenti.
- **Esempio dell'allarme antifurto (Pearl):** *Burglary* ed *Earthquake* sono genitori di *Alarm*, che è genitore di *JohnCalls* e *MaryCalls* (John e Mary non percepiscono furti o terremoti direttamente né si accordano tra loro).
- **Markov blanket:** oltre all'indipendenza dai non-discendenti dati i genitori (*JohnCalls* indipendente da *Burglary*, *Earthquake* e *MaryCalls* dato *Alarm*), ogni variabile è condizionalmente indipendente da tutti gli altri nodi della rete dato il proprio **Markov blanket** = genitori, figli e genitori dei figli.

## Collegamenti

- [[Lezione 10-Overfitting, valutazione dei classificatori e classi sbilanciate|Lezione 10]]: overfitting, cross-validation e metriche di valutazione.
