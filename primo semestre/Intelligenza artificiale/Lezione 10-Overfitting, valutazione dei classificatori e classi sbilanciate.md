# Overfitting, valutazione dei classificatori e classi sbilanciate

## Errori di classificazione

- *Errore di training* (o *errore apparente*): proporzione di esempi classificati in modo errato nel training set.
- *Errore di test*: proporzione di errori sul test set.
- *Errore di generalizzazione*: errore atteso del modello su nuovi record estratti casualmente dalla stessa distribuzione dei dati.

Per stimare la capacità di generalizzazione, training e test devono provenire dalla stessa distribuzione. L'errore di training da solo non basta: un modello può adattarsi molto bene agli esempi usati per costruirlo e fallire su quelli nuovi.

## Overfitting e complessità del modello

L'*underfitting* si verifica quando il modello è troppo semplice e commette molti errori sia sul training set sia sul test set. L'*overfitting* si verifica quando il modello è troppo complesso: riduce l'errore di training adattandosi anche al rumore, ma l'errore di test resta alto o cresce.

> [!example] Dataset a due classi
> Il materiale mostra 10 400 punti: 5 200 positivi (5 000 generati da una gaussiana centrata in $(10,10)$ più 200 punti rumorosi) e 5 200 negativi generati da una distribuzione uniforme. Il 10% dei dati è usato per il training e il 90% per il test. La nuvola centrale rende riconoscibile la classe positiva, mentre i punti rumorosi possono spingere il modello a inseguire dettagli casuali.
>
> ![[Pasted image 20261118162900.png|650]]

**Effetto del numero di nodi negli alberi:** aumentando i nodi, l'errore di training diminuisce sempre. Un albero piccolo traccia regioni ampie; un albero molto grande crea confini frastagliati per isolare singoli punti rumorosi. Le immagini seguenti mostrano la progressione sullo stesso dataset:

1. Curva dell'errore di training al crescere del numero di nodi (da 0 a ~150).

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261118162944.png" width="600">
</div>

2. **Albero con 4 nodi:** individua un confine rettangolare pulito attorno alla nuvola gaussiana centrale.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261118163002.png" width="600">
</div>

3. **Albero con 50 nodi:** riduce ulteriormente l'errore di training spezzettando il confine attorno ai punti anomali.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261118163020.png" width="600">
</div>

4. Confronto diretto tra i due alberi: sull'errore di training vince quello da 50 nodi, ma per scegliere il migliore serve valutare l'errore su dati mai visti.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261118163039.png" width="600">
</div>

Quando il training set è piccolo o non rappresenta bene la distribuzione, aumentando la complessità l'errore di training cala mentre l'errore di test risale (curva a U). Raddoppiare il numero di esempi di training riduce il divario tra errore di training ed errore di test a parità di complessità: con più esempi è meno probabile scambiare il rumore per una regola generale.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261118163217.png" width="600">
</div>

## Cause dell'overfitting

Le due cause principali sono:
- **Training set limitato:** pochi esempi rappresentano male la distribuzione e lasciano spazio a regole spurie.
- **Modello troppo complesso:** un modello con molti parametri o nodi può memorizzare particolari casuali.

**Confronto multiplo (*multiple comparison*):** anche scegliere il migliore fra molte alternative può produrre overfitting. Se si testano moltissimi candidati, alcuni appariranno efficaci per puro caso.

> [!example] Previsioni casuali sul mercato
> Supponiamo di prevedere a caso (probabilità $0{,}5$) se il mercato salirà o scenderà nei prossimi 10 giorni. La probabilità che un analista ne indovini almeno 8 su 10 segue una binomiale:
> $$P(X \geq 8) = \sum_{i=8}^{10}\binom{10}{i}(0{,}5)^{10} = \frac{\binom{10}{8}+\binom{10}{9}+\binom{10}{10}}{2^{10}} = 0{,}0547 \ (5{,}47\%).$$
> Se però **50 analisti** tirano a indovinare e si sceglie quello con più risposte corrette, la probabilità che almeno uno indovini $\ge 8$ giorni sale al:
> $$P(\text{almeno uno}) = 1 - (1 - 0{,}0547)^{50} = 0{,}9399 \ (93{,}99\%).$$

Lo stesso accade negli algoritmi *greedy*: partendo da un modello $M$, si prova ad aggiungere una componente $\gamma$ scelta da un insieme $\Gamma = \{\gamma_1, \dots, \gamma_k\}$ (es. una condizione di test in un decision tree) e la si accetta se $\Delta(M, M \cup \gamma) > \alpha$. Se $k$ è molto grande, una componente irrilevante può superare la soglia per caso ed entrare nel modello.

> [!example] Variabili rumorose
> Un esperimento confronta l'albero appreso sulle sole variabili $X$ e $Y$ (sinistra) con quello ottenuto aggiungendo 100 variabili rumorose uniformi (destra), usando il 30% dei dati per il training e il 70% per il test: le 100 variabili casuali offrono molti split che riducono l'errore sul training senza migliorare sul test.
>
> ![[Pasted image 20261118163355.png|600]]
> ![[Pasted image 20261118163406.png|600]]

## Selezione del modello

Poiché l'errore di training è una stima ottimistica su dati mai visti, la selezione del modello stima l'errore di generalizzazione durante la costruzione per limitarne la complessità.

**Stima per ri-sostituzione:** usa direttamente l'errore di training come stima dell'errore di generalizzazione. È ottimistica perché il modello è stato costruito su quegli stessi esempi.

**Validation set:** si divide il training set disponibile in due parti: una per addestrare il modello e il *validation set* per stimarne l'errore di generalizzazione e scegliere gli iperparametri. Il *test set* resta separato per la valutazione finale. Lo svantaggio è avere meno dati per l'addestramento.

**Rasoio di Occam e penalità di complessità:** a parità di prestazioni stimate si preferisce il modello più semplice, perché ha meno capacità di adattarsi al rumore:

$$E_{gen}(M) = E_{train}(M, D_{train}) + \alpha\, C(M)$$

dove $C(M)$ misura la complessità e $\alpha$ ne regola il peso. Per un albero $T$ con $k$ foglie su $N_{train}$ record, la **stima pessimistica dell'errore** è:

$$e_{gen}(T) = err(T) + \Omega \frac{k}{N_{train}}$$

dove $err(T)$ è il tasso di errore sul training set e $\Omega$ è il costo relativo associato all'aggiunta di ogni foglia.

> [!example] Confronto fra due alberi con la stima pessimistica
> $T_L$ ha errore di training $4/24$ e $7$ foglie; $T_R$ ha errore $6/24$ e $4$ foglie. Con $\Omega = 1$:
> $$e_{gen}(T_L) = \frac{4}{24} + 1 \cdot \frac{7}{24} = \frac{11}{24} \approx 0{,}458, \qquad e_{gen}(T_R) = \frac{6}{24} + 1 \cdot \frac{4}{24} = \frac{10}{24} \approx 0{,}417.$$
> $T_L$ commette meno errori sul training, ma la penalità di complessità favorisce $T_R$, più semplice.
>
> ![[Pasted image 20261118163531.png|600]]

**Minimum Description Length (MDL):** sceglie il modello che minimizza il costo complessivo di codifica in bit (dati + modello):

$$Cost(M, D) = Cost(D \mid M) + \lambda\, Cost(M)$$

$Cost(D \mid M)$ codifica gli errori di classificazione residui; $Cost(M)$ codifica la struttura del modello (es. numero di figli dei nodi e condizioni di split), pesata dal parametro $\lambda$.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261118163624.png" width="600">
</div>

**Limiti statistici (usati in C4.5):** dato l'errore osservato $\hat{e}$ su $N$ esempi di una foglia, si calcola il limite superiore dell'errore vero $e$ a un livello di confidenza fissato da $z_{\alpha/2}$ (intervallo di Wilson):

$$e' = \frac{\hat{e} + \frac{z_{\alpha/2}^2}{2N} + z_{\alpha/2}\sqrt{\frac{\hat{e}(1-\hat{e})}{N} + \frac{z_{\alpha/2}^2}{4N^2}}}{1 + \frac{z_{\alpha/2}^2}{N}}$$

> [!info] In altre parole:
> $e'$ è un tasso d'errore pessimistico sulla singola foglia. Moltiplicando $e'$ per il numero $N$ di record nella foglia si ottiene il **numero atteso di errori** di quella foglia; sommando sui rami figli si confronta lo split con il nodo padre.

Nell'esempio della slide ($N = 7$ con $5$ positivi e $2$ negativi, parametro $\alpha = 0{,}25$):
- Prima dello split: $\hat{e} = 2/7$, limite $e'(7, 2/7, 0{,}25) = 0{,}503 \implies$ errori stimati $e'(T) = 7 \cdot 0{,}503 = 3{,}521$.
- Dopo lo split in $T_L$ ($N=4$, $3+$ e $1-$) e $T_R$ ($N=3$, $2+$ e $1-$): $e'(4, 1/4, 0{,}25) = 0{,}537$ e $e'(3, 1/3, 0{,}25) = 0{,}650 \implies$ errori stimati $4 \cdot 0{,}537 + 3 \cdot 0{,}650 = 4{,}098$.
Poiché $4{,}098 > 3{,}521$, lo split peggiora la stima e non viene eseguito.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261118163653.png" width="300">
</div>

## Potatura degli alberi

**Pre-pruning (arresto anticipato):** ferma la crescita prima che l'albero diventi completo. Un nodo si arresta quando:
- tutti gli esempi appartengono alla stessa classe;
- tutti gli esempi hanno gli stessi valori per gli attributi;
- il numero di esempi scende sotto una soglia stabilita;
- la distribuzione delle classi è indipendente dagli attributi disponibili (es. test $\chi^2$);
- lo split non migliora una misura di impurità ([[Lezione 9-Misure di impurità e criteri di split negli alberi di decisione|Gini o Information Gain]]);
- l'errore di generalizzazione stimato scende sotto una soglia.

**Post-pruning:** prima si costruisce l'albero completo, poi lo si semplifica dal basso verso l'alto:
- *Sostituzione del sottoalbero:* se sostituire un sottoalbero con una foglia (etichettata con la classe maggioritaria) riduce l'errore stimato, si pota il sottoalbero.
- *Innalzamento del sottoalbero* (*subtree raising*): si sostituisce un sottoalbero con il suo ramo più utilizzato.

> [!example] Post-pruning con stima pessimistica ($\Omega = 0{,}5$)
> Un nodo con 30 record (20 `Yes`, 10 `No`) viene diviso su un attributo $A$ in 4 rami: $A_1(8,4)$, $A_2(3,4)$, $A_3(4,1)$ e $A_4(5,1)$.
> - Prima dello split (1 foglia): errore di training $10/30$, stima pessimistica $(10 + 1 \cdot 0{,}5)/30 = 10{,}5/30$.
> - Dopo lo split (4 foglie): gli errori scendono a $4+3+1+1 = 9/30$, ma la stima pessimistica sale a $(9 + 4 \cdot 0{,}5)/30 = 11/30$.
> Poiché $11/30 > 10{,}5/30$, si pota (*PRUNE!*).
>
> ![[Pasted image 20261118163845.png|550]]

> [!example] Sostituzione e innalzamento di sottoalbero
> Schema delle due operazioni di post-pruning: sostituzione di un sottoalbero con una foglia o innalzamento del ramo principale per semplificare l'albero.
> ![[Pasted image 20261118163904.png|600]]

## Valutazione dei modelli

La valutazione serve a stimare le prestazioni su dati mai visti (test set):
- **Holdout:** si riserva una quota $k\%$ per il training e $(100-k)\%$ per il test. Nel *random subsampling* la divisione casuale viene ripetuta più volte mediando i risultati.
- **Cross-validation:** si divide il dataset in $k$ sottoinsiemi disgiunti (*k-fold cross-validation*). A turno si usa 1 fold come test e i restanti $k-1$ come training, calcolando infine la media delle prestazioni.
- **Leave-one-out:** caso limite della cross-validation con $k = n$ (numero totale di esempi): a ogni iterazione 1 solo esempio funge da test e gli altri $n-1$ da training.

> [!example] Cross-validation a 3 fold
> Il dataset è diviso in $S_1, S_2, S_3$: ciascuna partizione funge una volta da test set mentre le altre due formano il training set.
> ![[Pasted image 20261118163945.png|600]]

## Classi sbilanciate

Il problema delle **classi sbilanciate** si presenta quando una classe (spesso quella di interesse) ha molti meno record dell'altra: ad esempio frodi con carte di credito, intrusioni informatiche, pezzi difettosi o test COVID-19 positivi su un campione casuale. In questi scenari l'accuratezza è fuorviante.

### Matrice di confusione e metriche

Considerando *Yes* come classe positiva, la **matrice di confusione** incrocia classe reale e classe predetta:

| Classe reale | Predetta Yes | Predetta No |
|---|---:|---:|
| Yes | $a = TP$ | $b = FN$ |
| No | $c = FP$ | $d = TN$ |

- $TP$ (*true positive*): positivo predetto correttamente.
- $FN$ (*false negative*): positivo mancato (predetto negativo).
- $FP$ (*false positive*): falso allarme (negativo predetto positivo).
- $TN$ (*true negative*): negativo predetto correttamente.

L'**accuratezza** è la frazione complessiva di predizioni corrette:

$$Accuracy = \frac{a + d}{a + b + c + d} = \frac{TP + TN}{TP + TN + FP + FN}$$

> [!example] Perché l'accuratezza inganna
> Su 990 record negativi e 10 positivi, un classificatore banale che predice sempre *No* ottiene $990/1000 = 99\%$ di accuratezza pur mancando il 100% dei casi positivi.

Le metriche adatte alle classi sbilanciate misurano separatamente errori sui positivi e sui negativi:

| Misura | Formula | Significato |
|---|---|---|
| Precisione (*precision*) $p$ | $\frac{TP}{TP + FP} = \frac{a}{a + c}$ | Tra i predetti positivi, quanti sono davvero positivi. |
| Richiamo (*recall*) $r$, o TPR / *sensitivity* | $\frac{TP}{TP + FN} = \frac{a}{a + b}$ | Tra i positivi reali, quanti vengono rilevati. |
| Specificità (*specificity*, TNR) | $\frac{TN}{TN + FP} = \frac{d}{c + d}$ | Tra i negativi reali, quanti vengono riconosciuti negativi. |
| Tasso di falsi positivi (FPR) | $\frac{FP}{FP + TN} = 1 - \text{Specificity}$ | Tra i negativi reali, quanti generano falsi allarmi. |
| Misura F ($F_1$) | $\frac{2rp}{r + p} = \frac{2TP}{2TP + FP + FN}$ | Media armonica di precisione e richiamo. |

In un test d'ipotesi statistica, $\alpha = \text{FPR}$ è la probabilità di errore di **tipo I** (falso positivo: rifiutare l'ipotesi nulla vera), mentre $\beta = \text{FNR} = 1 - \text{TPR}$ è la probabilità di errore di **tipo II** (falso negativo: accettare l'ipotesi nulla falsa); la potenza statistica è $1 - \beta = \text{TPR}$.

![[Pasted image 20261119225330.png|450]]

**Sensibilità delle metriche ai costi e allo sbilanciamento:**

| Confronto | $TP$ | $FN$ | $FP$ | $TN$ | Precisione | TPR (Richiamo) | FPR | $F_1$ | Accuratezza |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Caso 1 (10 pos, 990 neg) | 10 | 0 | 10 | 980 | 0,50 | 1,00 | 0,01 | 0,67 | 0,990 |
| Caso 2 (10 pos, 990 neg) | 1 | 9 | 0 | 990 | 1,00 | 0,10 | 0,00 | 0,18 | 0,991 |
| Modello A (50 pos, 50 neg) | 40 | 10 | 10 | 40 | 0,80 | 0,80 | 0,20 | 0,80 | 0,800 |
| Modello B (50 pos, 5 000 neg) | 40 | 10 | 1000 | 4000 | 0,038 | 0,80 | 0,20 | 0,073 | 0,800 |

- Nel confronto Caso 1 vs Caso 2, il Caso 2 ha accuratezza maggiore ($0{,}991$), ma trova solo $1$ positivo su $10$ ($F_1 = 0{,}18$ contro $0{,}67$).
- Nel confronto Modello A vs Modello B, entrambi mantengono $TPR = 0{,}80$, $FPR = 0{,}20$ ($TPR/FPR = 4$) e accuratezza $0{,}800$; tuttavia lo sbilanciamento $100:1$ dei negativi nel Modello B genera $1000$ falsi positivi e fa crollare la precisione ($0{,}038$) e $F_1$ ($0{,}073$).

Anche a parità di dataset (50 positivi e 50 negativi, 100 record totali), modelli con la stessa precisione ($0{,}50$) offrono compromessi diversi fra rilevamento e falsi allarmi:

| Modello | $TP$ | $FN$ | $FP$ | $TN$ | Precisione | TPR | FPR | $F_1$ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A | 10 | 40 | 10 | 40 | 0,50 | 0,20 | 0,20 | 0,286 |
| B | 25 | 25 | 25 | 25 | 0,50 | 0,50 | 0,50 | 0,500 |
| C | 40 | 10 | 40 | 10 | 0,50 | 0,80 | 0,80 | 0,615 |

### Curve ROC e AUC

La **curva ROC** (*Receiver Operating Characteristic*), nata negli anni Cinquanta nella teoria del rilevamento dei segnali rumorosi, traccia il compromesso fra **TPR** (asse verticale, tasso di rilevamento) e **FPR** (asse orizzontale, tasso di falso allarme) al variare della soglia decisionale di un classificatore a punteggio continuo.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261118165511.png" width="550">
</div>

Punti notevoli sul piano ROC:
- $(0, 0)$: soglia massima, tutti gli esempi sono predetti negativi.
- $(1, 1)$: soglia minima, tutti gli esempi sono predetti positivi.
- $(0, 1)$: classificatore ideale ($TPR = 1$, $FPR = 0$).
- Diagonale ($TPR = FPR$): classificazione casuale. Punti sotto la diagonale sono peggiori del caso casuale (predizioni invertite).

**Ruolo della soglia (*threshold*):** se il classificatore assegna un punteggio continuo (ad esempio la frazione di positivi nella foglia di un albero, una probabilità bayesiana, l'output di una rete neurale, k-NN o SVM), si predice positivo quando il punteggio supera la soglia $t$. Abbassando $t$, aumentano sia TPR sia FPR; alzando $t$, entrambi diminuiscono.

> [!example] Soglia unidimensionale e punteggi da un albero
> Su dati 1D con regola $x > t \implies +$, alla soglia mostrata si ottiene $TPR=0{,}5$, $FNR=0{,}5$, $FPR=0{,}12$ e $TNR=0{,}88$, che individua un singolo punto sulla curva ROC.
> ![[Pasted image 20261118170714.png|600]]
> Per un albero di decisione, ogni foglia produce la probabilità stimata di classe `+`, permettendo di variare la soglia $\alpha$ (es. $\alpha = 0{,}3$ vs $\alpha = 0{,}7$) e ottenere matrici di confusione diverse dallo stesso albero.
> ![[Pasted image 20261118170617.png|600]]
> ![[Pasted image 20261118170645.png|600]]

**Costruzione passo-passo della curva ROC:**
1. Ordinare le istanze in ordine decrescente di punteggio continuo.
2. Applicare la regola: un'istanza è predetta `+` se $\text{punteggio} \ge \text{soglia}$.
3. Far salire la soglia attraverso tutti i punteggi distinti: a soglia minima tutti i record sono predetti `+` $(1, 1)$; alzando la soglia i record passano progressivamente tra i predetti `-` fino a $(0, 0)$.

| Istanza | Punteggio | Classe reale |
|---:|---:|:---:|
| 1 | 0,95 | + |
| 2 | 0,93 | + |
| 3 | 0,87 | − |
| 4 | 0,85 | − |
| 5 | 0,85 | − |
| 6 | 0,85 | + |
| 7 | 0,76 | − |
| 8 | 0,53 | + |
| 9 | 0,43 | − |
| 10 | 0,25 | + |

Per i tre record a pari merito con punteggio `0,85` (due negativi e un positivo), la tabella seguente riporta anche i passaggi intermedi dentro il gruppo; sulla curva ROC effettiva conta il punto aggiornato dopo aver incluso l'intero gruppo a pari punteggio:

| Soglia $\ge$ | TP | FP | TN | FN | TPR | FPR |
|---|---:|---:|---:|---:|---:|---:|
| 0,25 | 5 | 5 | 0 | 0 | 1,0 | 1,0 |
| 0,43 | 4 | 5 | 0 | 1 | 0,8 | 1,0 |
| 0,53 | 4 | 4 | 1 | 1 | 0,8 | 0,8 |
| 0,76 | 3 | 4 | 1 | 2 | 0,6 | 0,8 |
| 0,85 (dopo 1 negativo) | 3 | 3 | 2 | 2 | 0,6 | 0,6 |
| 0,85 (dopo 2 negativi) | 3 | 2 | 3 | 2 | 0,6 | 0,4 |
| 0,85 (dopo il positivo) | 3 | 1 | 4 | 2 | 0,6 | 0,2 |
| 0,87 | 2 | 1 | 4 | 3 | 0,4 | 0,2 |
| 0,93 | 2 | 0 | 5 | 3 | 0,4 | 0,0 |
| 0,95 | 1 | 0 | 5 | 4 | 0,2 | 0,0 |
| 1,00 | 0 | 0 | 5 | 5 | 0,0 | 0,0 |

**AUC (*Area Under the Curve*):** riassume in un solo numero l'intera curva ROC: vale $1$ per un classificatore ideale e $0{,}5$ per uno casuale. Quando due curve ROC si intersecano ($M_1$ e $M_2$), nessun modello domina sempre l'altro: $M_1$ è preferibile se si richiede un FPR basso, $M_2$ se si tollera un FPR più alto in cambio di un TPR maggiore.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261118170803.png" width="550">
</div>

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261118170822.png" width="550">
</div>

### Confrontare classificatori e riequilibrare i dati

Un classificatore $C_1$ domina strettamente $C_2$ nel piano ROC se ha TPR maggiore e FPR minore (o uno migliore a parità dell'altro). Tuttavia, nessuna metrica da sola basta sempre: la misura $F_1$ può peggiorare al crescere dello sbilanciamento anche quando TPR e FPR restano identici.

Nell'esempio delle slide sui modelli $T_1, T_2, T_3$ valutati con sbilanciamento basso, medio e alto:

| Modello | TPR | FPR | Precisione (bassa / media / alta) | $F_1$ (bassa / media / alta) |
|---|---:|---:|---|---|
| $T_1$ | 0,50 | 0,01 | 0,98 / 0,83 / 0,30 | 0,66 / 0,62 / 0,375 |
| $T_2$ | 0,99 | 0,10 | 0,90 / 0,50 / 0,09 | 0,94 / 0,66 / 0,165 |
| $T_3$ | 0,99 | 0,01 | 0,99 / 0,90 / 0,50 | 0,99 / 0,94 / 0,66 |

Con forte sbilanciamento, anche un FPR dello $0{,}10$ ($T_2$) genera moltissimi falsi positivi rispetto ai positivi reali facendo crollare $F_1$ a $0{,}165$, mentre $T_3$ resta efficace ($F_1 = 0{,}66$) perché combina alto TPR e basso FPR.

Per addestrare meglio un classificatore su dataset sbilanciati si può modificare la distribuzione del training set tramite:
- *undersampling*: ridurre gli esempi della classe maggioritaria;
- *oversampling*: aumentare gli esempi della classe rara.

## Approfondimento dal libro di testo: generalizzazione, test $\chi^2$ e validation set

Il libro (AIMA) precisa che l'obiettivo dell'apprendimento è generalizzare sui dati non osservati: aumentare gli attributi o la dimensione dello spazio delle ipotesi rende più probabile l'overfitting, mentre aumentare gli esempi di training lo rende meno probabile.

**Potatura tramite test $\chi^2$:** per decidere se un nodo con soli discendenti foglia stia testando un attributo irrilevante (che rileva solo rumore), si parte dall'ipotesi nulla che l'attributo sia irrilevante, cioè che divida i $p$ esempi positivi e $n$ negativi mantenendo circa le stesse proporzioni in ogni ramo $k$. Con $p_k + n_k$ record nel sottoinsieme $k$, i conteggi attesi sotto ipotesi nulla sono:

$$\hat{p}_k = p\frac{p_k + n_k}{p + n}, \qquad \hat{n}_k = n\frac{p_k + n_k}{p + n}$$

La deviazione complessiva fra conteggi osservati e attesi è:

$$\Delta = \sum_{k=1}^{d}\left(\frac{(p_k - \hat{p}_k)^2}{\hat{p}_k} + \frac{(n_k - \hat{n}_k)^2}{\hat{n}_k}\right)$$

Sotto l'ipotesi nulla, $\Delta$ segue una distribuzione $\chi^2$ con $d - 1$ gradi di libertà ($d$ = numero di valori dell'attributo). Nell'esempio del ristorante per *Type* ($d = 4 \implies 3$ gradi di libertà), $\Delta \geq 7{,}82$ rifiuta l'ipotesi nulla al $5\%$ e $\Delta \geq 11{,}35$ la rifiuta all'$1\%$; valori inferiori portano a considerare l'attributo irrilevante e a potare il ramo.

**Validation set e curva della complessità:** confrontando modelli a complessità crescente sul validation set, l'errore di training cala continuamente mentre quello di validation di solito scende e poi risale, individuando nel minimo il compromesso fra underfitting e overfitting (anche se in alcune famiglie di modelli può continuare a migliorare con la capacità). Scelti gli iperparametri tramite validation, si può riaddestrare il modello su tutti i dati di training disponibili e valutarlo un'unica volta sul test set tenuto da parte.

## Collegamenti

- [[Lezione 8-Introduzione al Machine Learning|Lezione 8]]: definizione introduttiva di overfitting e underfitting, induzione degli alberi.
- [[Lezione 9-Misure di impurità e criteri di split negli alberi di decisione|Lezione 9]]: misure di impurità (Gini, Entropia, Gain Ratio).
- [[Lezione 11-k-NN|Lezione 11]]: scelta dell'iperparametro $k$ nel k-NN tramite cross-validation.
