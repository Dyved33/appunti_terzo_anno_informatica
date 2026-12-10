# Reti neurali: deconstruzione matematica e deep learning

## Il percettrone come blocco fondamentale

Un percettrone è l'unità elementare di una rete neurale artificiale. Riceve un vettore di ingresso e produce un'uscita attraverso una trasformazione affine seguita da una funzione di attivazione non lineare $\phi$.

*Definizione:* la trasformazione affine calcola una combinazione lineare degli ingressi più un termine di bias:
$$z=\mathbf{w}^T\mathbf{x}+b=\sum_{i=1}^{n}w_i x_i+b$$
dove $\mathbf{w}\in\mathbb{R}^n$ è il vettore dei pesi (orienta l'iperpiano di separazione) e $b\in\mathbb{R}$ è il bias (distanza dell'iperpiano dall'origine).

L'uscita del neurone si ottiene applicando una funzione di attivazione non lineare $\phi$ a $z$:
$$h(\mathbf{x};\mathbf{w},b)=\phi(z)=\phi(\mathbf{w}^T\mathbf{x}+b)$$

Il risultato rappresenta un confine di decisione che separa lo spazio degli ingressi attraverso un iperpiano. Il vettore $\mathbf{w}$ determina l'orientamento dell'iperpiano, mentre lo spostamento $b$ ne fissa la posizione rispetto all'origine.

> [!example]
> ![[lezione13_p02.png|500]]
> 
> La figura mostra il blocco base del percettrone: ingressi $x_1, x_2, \dots, x_n$ pesati da $w_1, w_2, \dots, w_n$, termine di bias $b$, nodo di somma $\Sigma$ che calcola $z$ e funzione di attivazione non lineare $\phi$ che produce l'uscita $h(x)$.

L'iperpiano di decisione è l'insieme dei punti per cui $z=0$, cioè $\mathbf{w}^T\mathbf{x}+b=0$. Tutti i punti da un lato sono classificati come una classe, quelli dall'altro lato come l'altra.

## La rete come funzione composita

Una rete neurale non è un singolo neurone ma la composizione di molti neuroni organizzati in strati. Ogni strato trasforma il vettore di ingresso in una rappresentazione più astratta, e l'uscita di uno strato diventa l'ingresso del successivo.

*Definizione:* una rete profonda è definita ricorsivamente per strati. Per il primo strato e per un generico strato $\ell$:
$$h^{(1)}=\phi\!\left(\mathbf{W}^{(1)T}\mathbf{x}+\mathbf{b}^{(1)}\right), \qquad h^{(\ell)}=\phi\!\left(\mathbf{W}^{(\ell)T}h^{(\ell-1)}+\mathbf{b}^{(\ell)}\right)$$
dove $h^{(\ell-1)}$ è l'attivazione dello strato precedente, $\mathbf{W}^{(\ell)}$ la matrice dei pesi e $\mathbf{b}^{(\ell)}$ il vettore dei bias.

La rete intera è quindi la funzione composita:
$$F(\mathbf{x})=f_L\bigl(\dots f_2(f_1(\mathbf{x}))\dots\bigr)$$

*Osservazione:* le architetture profonde impiegano una gerarchia compositiva di strati che estraggono caratteristiche via via più astratte a partire dai dati di ingresso, consentendo di modellare relazioni fortemente non lineari con un numero totale di neuroni inferiore rispetto a una rete altrettanto performante ma poco profonda (*shallow*).

> [!example]
> ![[lezione13_p03.png|500]]
> 
> La figura confronta una rete profonda (in alto, con due strati nascosti da tre neuroni ciascuno e un percorso evidenziato in rosso verso l'uscita $h(\theta,x)$) e una rete *shallow* (in basso, con un singolo strato largo rappresentato dai puntini), illustrando la gerarchia compositiva rispetto alla larghezza.

## Espressività: teorema di approssimazione universale

Il teorema di approssimazione universale afferma che una rete neurale feedforward, con un numero sufficiente di unità, può approssimare qualunque funzione continua su un sottoinsieme compatto di $\mathbb{R}^n$ con errore arbitrariamente piccolo.

*Teorema 1 (Cybenko):* sia $C([0,1]^n)$ l'insieme di tutte le funzioni continue $[0,1]^n\to\mathbb{R}$, e sia $\sigma$ qualsiasi funzione di attivazione sigmoidale. Allora le somme finite della forma
$$f(\mathbf{x})=\sum_{i=1}^{N}\alpha_i\,\sigma(\mathbf{w}_i^T\mathbf{x}+b_i)$$
sono dense in $C([0,1]^n)$. Cioè, per ogni funzione continua su $[0,1]^n$ e ogni $\varepsilon>0$ esiste una scelta di $N$, $\alpha_i$, $\mathbf{w}_i$ e $b_i$ che approssima la funzione con errore minore di $\varepsilon$.

*Teorema 3 (Approssimazione universale per reti ReLU a larghezza limitata):* per ogni funzione integrabile secondo Lebesgue $f:\mathbb{R}^n\to\mathbb{R}$ e ogni $\varepsilon>0$, esiste una rete ReLU *fully connected* $A$ di larghezza $d_m\le n+4$ tale che la funzione $F_A$ rappresentata dalla rete soddisfi:
$$\int_{\mathbb{R}^n}|f(\mathbf{x})-F_A(\mathbf{x})|\,d\mathbf{x}<\varepsilon$$

*Concetto chiave:* una rete feedforward con sufficiente larghezza può approssimare qualunque funzione continua su un sottoinsieme compatto di $\mathbb{R}^n$.

> [!example]
> ![[lezione13_p04.png|500]]
> 
> Il grafico confronta la funzione target continua $f(x)$ (curva nera) con l'approssimazione a gradini $F_A(x)$ prodotta dalla rete (curva rossa), evidenziando l'errore $\varepsilon$ tra le due curve.

## Necessità della non-linearità

Se la funzione di attivazione fosse lineare (funzione identità $\phi(z)=z$), ogni strato applicherebbe solo una trasformazione affine, e la composizione di strati affini rimane affine. Una rete profonda collasserebbe quindi in un unico strato lineare.

Dimostrazione per due strati:
- Strato 1: $h^{(1)}=\phi(\mathbf{W}_1\mathbf{x}+\mathbf{b}_1)=\mathbf{W}_1\mathbf{x}+\mathbf{b}_1$
- Strato 2: $h^{(2)}=\phi(\mathbf{W}_2 h^{(1)}+\mathbf{b}_2)=\mathbf{W}_2 h^{(1)}+\mathbf{b}_2$

Sostituendo:
$$h^{(2)}=\mathbf{W}_2(\mathbf{W}_1\mathbf{x}+\mathbf{b}_1)+\mathbf{b}_2=(\mathbf{W}_2\mathbf{W}_1)\mathbf{x}+(\mathbf{W}_2\mathbf{b}_1+\mathbf{b}_2)=\mathbf{W}'\mathbf{x}+\mathbf{b}'$$

Il prodotto $\mathbf{W}_2\mathbf{W}_1$ è una matrice e $(\mathbf{W}_2\mathbf{b}_1+\mathbf{b}_2)$ un vettore: il risultato è ancora una singola trasformazione affine. Senza non-linearità, aggiungere strati non aumenta la capacità espressiva della rete.

> [!example]
> ![[lezione13_p05.png|500]]
> 
> A sinistra la dimostrazione algebrica del collasso di due strati lineari in uno solo; a destra il confronto grafico su punti blu e rossi disposti lungo le diagonali: una retta (*Linear Decision Boundary*) non li separa, mentre un confine curvo (*Non-Linear Decision Boundary*) riesce a classificarli.

Per questo motivo le funzioni di attivazione devono essere non lineari: è la non-linearità a permettere alla composizione di strati di rappresentare funzioni e superfici decisionali non lineari.

## Analisi delle funzioni di attivazione

La scelta della funzione di attivazione determina il range dell'uscita di un neurone, il comportamento del gradiente e l'efficienza computazionale. Le principali sono:

- **Sigmoide** $\sigma(z)=\frac{1}{1+e^{-z}}$: range $(0,1)$, monotona, derivata che satura (svanisce) alle code per valori molto grandi o molto piccoli di $z$.
- **Tangente iperbolica** $\tanh(z)$: range $(-1,1)$, uscite centrate sullo zero.
- **ReLU** $g(z)=\max(0,z)$: gradiente non saturante per $z>0$, computazionalmente efficiente.

> [!example]
> ![[lezione13_p06.png|500]]
> 
> La tabella confronta sigmoide, tangente iperbolica e ReLU riportando grafico, equazione e proprietà. Per la sigmoide è mostrato anche il grafico a campana della derivata $g'(z)$ con massimo in $z=0$ e valori tendenti a zero alle code.

Le funzioni che saturano (sigmoide, tanh) producono gradienti molto piccoli per input estremi, rallentando o bloccando l'apprendimento negli strati profondi. ReLU, non saturando per valori positivi, preserva il gradiente ed è più efficiente da calcolare.

## Il problema dell'apprendimento come ottimizzazione

Addestrare una rete neurale significa trovare i parametri $\theta=\{\mathbf{W},\mathbf{b}\}$ che minimizzano una funzione di costo (loss) $J(\theta)$, misurando la distanza tra le previsioni della rete e i valori target.

Le principali funzioni di perdita:

- **Errore quadratico medio (Mean Squared Error)** per problemi di regressione:
  $$J(\theta)=\frac{1}{n}\sum_{i=1}^{n}\left(\hat y^{(i)}-y^{(i)}\right)^2$$

- **Entropia incrociata (Cross-Entropy)** per problemi di classificazione:
  $$J(\theta)=-\sum y\log(\hat y)$$
  Nel caso binario su $N$ esempi assume la forma $J(\theta)=-\frac{1}{N}\sum_{i=1}^{N}\left[y_i\log(\hat y_i)+(1-y_i)\log(1-\hat y_i)\right]$.

L'ottimizzazione modifica $\theta$ nella direzione che riduce $J(\theta)$ fino a raggiungere un minimo della funzione di costo.

> [!example]
> ![[lezione13_p07.png|500]]
> 
> La figura mostra le formule di MSE e cross-entropy sovrapposte alla superficie tridimensionale della funzione di costo $J(\theta)$ rispetto ai parametri $\theta_1$ e $\theta_2$, evidenziando picchi e valli (minimi locali e globale) del paesaggio di ottimizzazione.

## Discesa del gradiente (il solver)

La discesa del gradiente è l'algoritmo che aggiorna i parametri nella direzione di discesa più ripida della funzione di costo.

*Definizione:* regola di aggiornamento in forma vettoriale e per singolo peso:
$$w_{t+1}=w_t-\eta\,\nabla J(w_t), \qquad w_i\leftarrow w_i-\eta\,\frac{\partial J}{\partial w_i}$$

dove $\eta$ è il *learning rate* (dimensione del passo) e $\nabla J$ è il gradiente, cioè la direzione di salita più ripida (si sottrae per scendere verso il minimo).

Il learning rate controlla quanto ci si sposta ad ogni iterazione: troppo grande può far divergere l'ottimizzazione, troppo piccolo la rende lentissima.

> [!example]
> ![[lezione13_p08.png|500]]
> 
> A sinistra le curve di livello della funzione di costo $J(w)$ con la freccia rossa $-\nabla J(w)$ puntata perpendicolarmente alle curve verso il minimo centrale; a destra la regola di aggiornamento $w_{t+1}=w_t-\eta\nabla J(w_t)$.

La discesa del gradiente naviga il "paesaggio" della funzione di costo cercando il minimo globale (o un buon minimo locale). Nei problemi reali questo paesaggio è ad alta dimensione e non convesso, quindi il risultato dipende dall'inizializzazione e dalla strategia di ottimizzazione.

## Backpropagation: la regola della catena in azione

La backpropagation è il procedimento che calcola il gradiente della funzione di costo rispetto a tutti i pesi della rete, propagando l'errore dall'uscita verso l'ingresso attraverso gli strati.

Si articola in due passaggi:

- **Forward pass** ($\mathbf{x}\to h\to y$): l'ingresso attraversa la rete strato per strato producendo l'uscita prevista.
- **Backward pass** (errori $\delta$ che tornano indietro): l'errore tra uscita prevista e target viene propagato all'indietro per attribuire a ciascun peso la propria responsabilità nell'errore.

La base è la *regola della catena* del calcolo:
$$\frac{\partial J}{\partial w}=\frac{\partial J}{\partial y}\cdot\frac{\partial y}{\partial z}\cdot\frac{\partial z}{\partial w}$$

Il calcolo ricorsivo dell'errore per lo strato di uscita $L$ e gli strati nascosti $l$ è:

- Strato di uscita: $\delta^{(L)}=(h^{(L)}-y)\odot\phi'(z^{(L)})$
- Strati nascosti: $\delta^{(l)}=\left(\mathbf{W}^{(l)T}\delta^{(l+1)}\right)\odot\phi'(z^{(l)})$

dove $\odot$ indica il prodotto elemento-per-elemento. Il termine $\phi'(z)$ è la derivata locale della funzione di attivazione: se è molto piccola, il segnale di errore si attenua passando attraverso gli strati.

> [!example]
> ![[lezione13_p09.png|500]]
> 
> Lo schema mostra il *Forward Pass* in blu (da `Layer L-1` a `Layer L` fino a `Loss J`) e il *Backward Pass* in rosso con la propagazione all'indietro degli errori $\delta$, insieme alla formula dell'errore quadratico medio, alla regola della catena e alle equazioni ricorsive di $\delta^{(L)}$ e $\delta^{(l)}$.

## Il problema del gradiente svanente

Nelle reti profonde, il gradiente che raggiunge gli strati iniziali dipende dal prodotto delle derivate locali di attivazione di tutti gli strati:
$$\nabla w^{(1)} \propto \prod_{l=1}^{L}\phi'(z^{(l)})$$

Se ogni $\phi'$ è piccolo (per esempio minore di $0{,}25$), il prodotto tende a zero esponenzialmente con la profondità. Di conseguenza i pesi degli strati iniziali quasi non vengono aggiornati e la rete non impara.

*Evidenza:* la derivata della sigmoide ha massimo $\max\phi'(z)=0{,}25$ in $z=0$, quindi sigmoidi in cascata attenuano rapidamente il gradiente. Al contrario, la derivata di ReLU vale $\phi'(z)=1$ per $z>0$, preservando il gradiente attraverso gli strati profondi.

> [!example]
> ![[lezione13_p10.png|500]]
> 
> La figura affianca il grafico della derivata della sigmoide (picco a $0{,}25$ in $z=0$ e code prossime a zero) a quello della derivata di ReLU (costante a $1$ per $z>0$ e nulla per $z<0$), illustrando perché la sigmoide attenua il gradiente mentre ReLU lo preserva.

## Generalizzazione e overfitting

Una rete impara dai dati di addestramento, ma l'obiettivo è generalizzare bene su dati mai visti. L'overfitting si verifica quando il modello impara il rumore dell'insieme di addestramento invece della distribuzione sottostante.

*Sintomo dell'overfitting:* l'errore su train tende a zero ($J_{train}\to 0$) mentre l'errore su test diverge (cresce).

Il *tradeoff bias-varianza* descrive la tensione tra un modello troppo semplice (alto bias, sotto-addestramento) e uno troppo complesso (alta varianza, overfitting). Una rete troppo grande o addestrata troppo a lungo rischia di memorizzare gli esempi invece di imparare la regola generale.

> [!example]
> ![[lezione13_p11.png|500]]
> 
> Il grafico mostra i punti rumorosi di training (pallini grigi) interpolati in modo irregolare dalla curva blu (*Overfitting / High Variance*) rispetto alla curva nera liscia (*Generalization*) che cattura l'andamento reale dei dati.

## Regolarizzazione tramite penalità sulle norme

Per contrastare l'overfitting si modifica la funzione obiettivo aggiungendo un termine di penalità L2 sulla norma al quadrato dei pesi:
$$J_{\text{reg}}(\theta)=J(\theta)+\lambda\|\theta\|_2^2$$

dove $\lambda$ è il coefficiente di regolarizzazione. Questo schema è noto come *weight decay*.

L'aggiornamento dei pesi con regolarizzazione diventa:
$$w\leftarrow w(1-\eta\lambda)-\eta\nabla J$$

Il fattore $(1-\eta\lambda)$ contrae i pesi verso zero ad ogni passo, impedendo che crescano eccessivamente e riducendo la complessità effettiva del modello. Ciò vincola lo spazio delle soluzioni e migliora la generalizzazione.

> [!example]
> ![[lezione13_p12.png|500]]
> 
> Sul piano $(w_1,w_2)$, le ellissi blu rappresentano le curve di livello della loss non regolarizzata $J$, mentre il cerchio rosso centrato nell'origine indica il vincolo di norma $\|\theta\|_2^2\le C$. Il punto rosso segna la soluzione regolarizzata ottimale, nel punto di tangenza tra vincolo e curve di livello.

## Regolarizzazione stocastica: Dropout

Il *dropout* è una tecnica di regolarizzazione stocastica che, durante l'addestramento, "maschera" casualmente le attivazioni di alcuni neuroni, obbligando la rete a imparare rappresentazioni ridondanti e robuste.

*Meccanismo:*
- **Training:** le attivazioni vengono moltiplicate per una variabile di Bernoulli (con probabilità $p$, tipicamente $p=0{,}5$):
  $$h^{(l)}=h^{(l)}\odot\operatorname{Bernoulli}(p)$$
  Alcuni neuroni vengono temporaneamente "spenti" a ogni passaggio.
- **Testing:** si usano tutti i neuroni, scalando i pesi per compensare l'attivazione media:
  $$W_{test}=p\,W_{train}$$

*Interpretazione:* il dropout addestra efficientmente un insieme esponenziale di sotto-reti ($2^N$ configurazioni possibili), forzando rappresentazioni ridondanti e impedendo che singoli neuroni si specializzino troppo su particolari esempi di training.

> [!example]
> ![[lezione13_p13.png|500]]
> 
> La figura mostra una rete durante il training con dropout ($p=0{,}5$): i neuroni grigi contrassegnati da una $\times$ negli strati nascosti vengono disattivati insieme ai loro collegamenti, lasciando attiva una sotto-rete.

## Sintesi: la sintesi matematica del deep learning

Il deep learning è l'applicazione dell'algebra lineare, del calcolo e della teoria dell'ottimizzazione all'approssimazione di funzioni, basata sull'interazione tra tre componenti (più il ruolo essenziale della non-linearità):

- **Architettura:** definisce lo spazio delle funzioni rappresentabili (teorema di approssimazione universale).
- **Ottimizzazione:** naviga il paesaggio della funzione di costo (discesa del gradiente, backpropagation).
- **Regolarizzazione:** costringe la soluzione per migliorare la generalizzazione (penalità sulle norme, dropout).
- **Non-linearità:** senza di essa, una rete profonda collassa in uno strato lineare; con essa, la composizione di strati rappresenta funzioni arbitrarie.

> [!example]
> ![[lezione13_p14.png|500]]
> 
> Il diagramma collega in un ciclo i tre pilastri attorno al *Deep Learning*: *Architecture* (spazio delle funzioni), *Optimization* (navigazione tramite backpropagation) e *Regularization* (vincolo della soluzione per la generalizzazione).

> [!info] In altre parole:
> Una rete neurale è una funzione composita parametrizzata; addestrarla significa trovare i parametri che minimizzano una funzione di perdita, propagando l'errore all'indietro con la regola della catena e regolarizzando per non memorizzare i dati di addestramento.


## Reti neurali convoluzionali (CNN)

Le reti neurali convoluzionali (*Convolutional Neural Networks*, CNN) sono architetture di deep learning progettate per dati con una struttura spaziale, in particolare immagini rappresentate come tensori $\mathbf{X} \in \mathbb{R}^{H \times W \times C}$ (altezza, larghezza e canali). A differenza di una rete fully connected, che tratta ogni pixel come un input indipendente, una CNN sfrutta la vicinanza spaziale dei pixel attraverso connessioni locali, condivisione dei pesi e campionamento gerarchico.

### Ispirazione biologica: la corteccia visiva

Le CNN nascono dall'osservazione della visione biologica. Nel 1962 Hubel e Wiesel scoprirono che le cellule della corteccia visiva mammifera rispondono a stimoli localizzati (*campi recettivi*): le *cellule semplici* (nella corteccia V1) rilevano bordi e linee con orientamenti specifici, le *cellule complesse* rilevano incroci, movimento e schemi più astratti con invarianza spaziale. Le CNN emulano questo principio per sostituire i rilevatori progettati manualmente della computer vision tradizionale: i primi strati rilevano caratteristiche locali semplici (bordi, texture), mentre gli strati più profondi le compongono in concetti globali (oggetti, volti, scene) interamente attraverso ottimizzazione guidata dai dati.

> [!example]
> ![[lezione13_cnn_p02.png|500]]
> 
> A sinistra il sistema visivo biologico (un gatto osserva stimoli orientati e la corteccia V1 attiva cellule semplici per linee/orientamenti e cellule complesse per incroci e invarianza); a destra il sistema visivo artificiale corrispondente, dove l'immagine in ingresso attraversa strati gerarchici di convoluzione e max pooling fino ai layer fully connected per classificare l'oggetto.

### Anatomia di una CNN standard

Un'architettura tipica alterna strati convoluzionali, funzioni di attivazione e strati di pooling, seguiti da appiattimento e strati fully connected:

- **Convolutional layer (strato convoluzionale):** estrattore di caratteristiche. Un filtro imparato (kernel) scorre sull'input calcolando somme pesate su vicinanze locali, producendo delle *feature map*.
- **Activation function (funzione di attivazione):** introduce non-linearità applicando tipicamente $\text{ReLU}(x) = \max(0, x)$ alle *feature map* prima del pooling.
- **Pooling layer (strato di pooling):** compressore spaziale. Esegue il *downsampling* dei dati per ridurre il carico computazionale e introdurre una certa invarianza alla traslazione grossolana.
- **Flattening:** appiattisce le feature map spaziali finali in un vettore 1D.
- **Fully connected layer:** prende le caratteristiche profonde e le riassume in una distribuzione di probabilità sulle classi (es. output Softmax su 10 classi).

Un esempio completo nelle slide mostra anche l'evoluzione delle dimensioni del tensore:
`RAW INPUT → CONV1 (32×32×32) → POOL1 (16×16×32) → CONV2 (16×16×64) → POOL2 (8×8×64) → CONV3 (8×8×128) → POOL3 (4×4×128) → FLATTEN (1×2048) → FC1 (4096 nodi) → FC2 (1024 nodi) → OUTPUT (Softmax, 10 classi: es. CAR 95%, TRUCK 3%, BUS 2%)`

> [!example]
> ![[lezione13_cnn_p03.png|500]]
> 
> La figura mostra l'intera pipeline di una CNN standard su un'immagine di ingresso, evidenziando il dimezzamento progressivo delle dimensioni spaziali tramite pooling (`32×32` $\to$ `16×16` $\to$ `8×8` $\to$ `4×4`), l'aumento dei canali di profondità (`32` $\to$ `64` $\to$ `128`), il *flattening* nel vettore `1×2048` e la classificazione finale nei layer *fully connected*.

### L'operatore convoluzionale: il cuore della CNN

Il nucleo di una CNN è la convoluzione (più precisamente, in termini di elaborazione del segnale, una *cross-correlation*). Un piccolo filtro appreso (*kernel*) scorre sistematicamente sulla griglia di input calcolando somme pesate per rilevare pattern specifici. Nell'esempio della slide, un kernel $2\times 2$ con pesi $\begin{pmatrix} w & x \\ y & z \end{pmatrix}$ scorre su una matrice di input $3\times 4$ $(a\dots l)$ calcolando $aw+bx+ey+fz$ nella prima posizione, $bw+cx+fy+gz$ nella seconda e così via.

*Vantaggi principali:*
- **Connettività sparsa:** a differenza di uno strato fully connected (complessità $O(m \times n)$), la convoluzione collega solo vicinanze locali, riducendo la complessità a $O(k \times n)$ con $k$ dimensione del kernel.
- **Condivisione dei pesi:** gli stessi parametri del kernel $3\times 3$ vengono riutilizzati su tutta l'immagine, riducendo drasticamente i requisiti di memoria.
- **Invarianza alla traslazione:** una caratteristica appresa nell'angolo in alto a sinistra si riconosce anche in basso a destra.

> [!example]
> ![[lezione13_cnn_p04.png|500]]
> 
> In alto il calcolo esplicito della cross-correlazione con un kernel $2\times 2$ che scorre sull'input; in basso il confronto tra le connessioni dense di un *Fully Connected Layer* e le connessioni locali sparse di un *Convolutional Layer*.

### Dimensione del kernel e passo (stride)

- **Dimensione del kernel ($k\times k$):** definisce il campo visivo. Un kernel $3\times 3$ cattura dettagli fini e localizzati; un $5\times 5$ o $7\times 7$ cattura contesti più ampi a costo computazionale maggiore.
- **Stride ($s$):** definisce la dimensione del passo della finestra scorrevole.
  - Stride = 1: finestre fortemente sovrapposte, preserva la risoluzione spaziale.
  - Stride > 1: salta pixel, funge da downsampling spaziale apprendibile (può sostituire il pooling).

> [!example]
> ![[lezione13_cnn_p05.png|500]]
> 
> Confronto su un input $5\times 5$ con kernel $3\times 3$: a sinistra con `Stride = 1` (*Standard Stepping*) la finestra scorre di un pixel alla volta producendo una feature map di uscita $3\times 3$; a destra con `Stride = 2` salta due pixel riducendo l'uscita a $2\times 2$.

### Controllo dei bordi: padding

Le convoluzioni senza padding erodono naturalmente i bordi dell'immagine; applicando ripetutamente un filtro $3\times 3$, una rete profonda collasserebbe l'immagine in un singolo pixel. Il padding ($p$) aggiunge pixel artificiali attorno ai bordi per preservare le dimensioni spaziali e far sì che i pixel di bordo siano valutati al pari degli altri.

La dimensione spaziale di uscita si calcola con:
$$\text{Output Size} = \frac{W_{\text{in}} - k + 2p}{s} + 1$$

Strategie comuni:
- **Zero padding:** aggiunge pixel a valore zero attorno ai bordi (la più comune).
- **Same padding:** calcola il padding $p$ in modo che le dimensioni di output corrispondano esattamente a quelle di input.

> [!example]
> ![[lezione13_cnn_p06.png|500]]
> 
> La figura mostra un volume di ingresso $7\times 7$ esteso a $9\times 9$ tramite una cornice di zero padding ($p=1$): applicando un filtro $3\times 3$ con passo $s=1$ si ottiene un volume di uscita ancora $7\times 7$, come confermato dalla formula $\frac{7 - 3 + 2(1)}{1} + 1 = 7$.

### Cosa "vedono" le prime feature map

Nei primi strati di una CNN, i kernel agiscono come rilevatori primitivi di geometria di basso livello. Un'attivazione elevata (punto luminoso) in una feature map significa che lo schema specifico del kernel è stato trovato in quella posizione esatta. I primi strati rilevano:
- bordi orientati (orizzontali, verticali, diagonali),
- macchie scure e chiare,
- contrasti di colore e transizioni nette.

Le mappe di attivazione dei primi strati sono dunque *heatmap* di geometria elementare, non una comprensione del contesto dell'immagine.

> [!example]
> ![[lezione13_cnn_p07.png|500]]
> 
> Un'immagine di ingresso (bicicletta) viene scomposta in sei *feature map* dei primi strati, ciascuna delle quali si attiva selettivamente su bordi orizzontali, verticali, diagonali, macchie o contrasti netti.

### Mappe profonde e campo recettivo

Le CNN costruiscono una comprensione complessa da componenti semplici per composizione gerarchica: gli strati intermedi compongono bordi in texture e parti, gli strati più profondi combinano le parti in intere categorie di oggetti.

*Campo recettivo effettivo:* impilare più convoluzioni piccole espande matematicamente il campo visivo della rete. Esempio: tre strati $3\times 3$ impilati producono un campo recettivo teorico di $7\times 7$, catturando il contesto globale dell'immagine senza il costo computazionale di un singolo kernel $7\times 7$.

> [!example]
> ![[lezione13_cnn_p08.png|500]]
> 
> A sinistra lo schema di espansione del campo recettivo dall'`Input Layer` attraverso l'`Intermediate Layer` fino al singolo neurone dell'`Output Layer`; a destra la composizione gerarchica da semplici segmenti a una parte riconoscibile (ruota) fino all'oggetto completo (automobile).

### Pooling e classificazione

Gli strati di pooling (max o average) sostituiscono l'uscita con una statistica di sintesi dei pixel vicini:
- riducono drasticamente le dimensioni spaziali (es. pooling $2\times 2$ dimezza altezza e larghezza),
- offrono un notevole risparmio computazionale,
- impongono una certa invarianza alla traslazione grossolana (piccoli spostamenti dell'input non cambiano l'output del pooling).

Gli strati fully connected rappresentano lo stadio finale: eliminano il posizionamento spaziale, prendono le feature map profonde e ricche e le riassumono in una distribuzione globale di probabilità per la classificazione.

> [!example]
> ![[lezione13_cnn_p09.png|500]]
> 
> A sinistra il pooling comprime altezza e larghezza del tensore lasciando invariata la profondità; a destra le feature map vengono appiattite e collegate agli strati fully connected finali per la classificazione.

### Operatori avanzati: convoluzioni dilatate (atrose)

Il pooling standard espande il campo recettivo ma distrugge i dettagli spaziali ad alta risoluzione, inaccettabile per task come la *semantic segmentation*. Le convoluzioni dilatate (dal francese *à trous*, "con buchi") inseriscono uno spazio $d$ tra gli elementi del kernel.

*Effetto:* un kernel $3\times 3$ standard copre 9 pixel. A frequenza di dilatazione $d=8$, gli stessi 9 parametri coprono un'area effettiva $17\times 17$.

$$\text{Dimensione efficace} = k + (k-1)(d-1)$$

Così si ottiene una portata esponenziale a costo zero in termini di parametri aggiuntivi.

> [!example]
> ![[lezione13_cnn_p10.png|500]]
> 
> La griglia confronta un kernel standard $3\times 3$ (compatto) con un kernel dilatato a $d=2$ e uno a $d=4$: gli stessi 9 pesi coprono una regione progressivamente più ampia senza aumentare i parametri, seguendo la formula $k+(k-1)(d-1)$.

### Problema del gridding e soluzioni multiscala

Quando la frequenza di dilatazione supera la dimensione del kernel, la rete sviluppa "punti ciechi": viene campionato solo un sottoinsieme sparso di pixel, con un pattern a scacchiera (*gridding artifact*) in cui caratteristiche critiche locali vengono semplicemente perse.

Correzioni architetturali:
- **HDC (Hybrid Dilated Convolution):** usa frequenze di dilatazione cicliche e non uniformi (es. $1, 2, 5$) su strati sequenziali in modo che ogni posizione di input venga eventualmente campionata.
- **ASPP (Atrous Spatial Pyramid Pooling):** esegue più convoluzioni dilatate in parallelo (es. $d=1, 6, 12, 18$) e le concatena in un unico blocco di uscita, catturando contesto denso a multiple scale simultaneamente.

> [!example]
> ![[lezione13_cnn_p11.png|500]]
> 
> A sinistra l'artefatto di *gridding* a scacchiera che lascia pixel mai campionati; a destra l'architettura ASPP che applica in parallelo quattro convoluzioni dilatate ($d=1, 6, 12, 18$) alla feature map di ingresso per poi concatenarle.

### Convoluzioni separabili in profondità (depthwise separable)

L'obiettivo è l'efficienza computazionale drastica per il deployment su dispositivi mobili (es. MobileNet). Una convoluzione standard mescola dati spaziali e cross-channel simultaneamente, operazione matematicamente costosa.

La convoluzione separabile in profondità la scompone in due passi:
1. **Depthwise convolution:** applica un singolo filtro spaziale per ogni canale di input individualmente, senza mescolare tra canali.
2. **Pointwise convolution:** applica una convoluzione $1\times 1$ per combinare linearmente gli output del passo depthwise su tutti i canali.

Il risultato trasforma un problema di moltiplicazione in un problema di addizione, riducendo parametri e FLOPs di un ordine di grandezza con minima perdita di accuratezza.

> [!example]
> ![[lezione13_cnn_p12.png|500]]
> 
> La figura illustra la fattorizzazione di una convoluzione standard in due passaggi: filtri spaziali separati per ciascun canale (*Depthwise Convolution*) seguiti da un filtro $1\times 1$ trasversale a tutti i canali (*Pointwise Convolution*).

### Convoluzioni trasposte

Spesso chiamate impropriamente "deconvoluzioni", le convoluzioni trasposte non invertono l'operazione matematica; invertono le dimensioni spaziali. Invece di affidarsi ad algoritmi statici come l'interpolazione bilineare per ingrandire un'immagine, imparano pesi ottimali per ricostruire dettagli ad alta risoluzione da rappresentazioni latenti compresse, tramite un processo di *upsampling* con inserimento di zeri (*zero insertion*).

*Usi:* reti generatrici avversarie (GAN, es. DCGAN) e percorsi decoder espansivi in architetture U-Net per imaging medico.

> [!example]
> ![[lezione13_cnn_p13.png|500]]
> 
> Lo schema mostra l'upsampling spaziale per inserimento di zeri: una feature map di ingresso $2\times 2$ viene espansa inserendo zeri fino a formare una griglia $4\times 4$, sulla quale scorre il kernel della convoluzione trasposta per produrre una mappa più grande.

### Kervolution (convoluzione con il kernel trick)

Le convoluzioni standard sono strettamente lineari (prodotto scalare $f(\mathbf{x})=\langle \mathbf{x}, \mathbf{w}\rangle$). La visione biologica si affida a "cellule complesse" altamente non lineari. Le *kervolutional neural networks* (KNN) generalizzano il prodotto scalare usando funzioni kernel a livello di patch (es. kernel polinomiale o RBF gaussiano):
$$g(\mathbf{x})=\langle \phi(\mathbf{x}), \phi(\mathbf{w})\rangle$$

*Vantaggio:* cattura interazioni di caratteristiche di ordine superiore direttamente all'interno del layer convoluzionale, senza aumentare il numero di parametri addestrabili, migliorando capacità del modello e velocità di convergenza.

> [!example]
> ![[lezione13_cnn_p14.png|500]]
> 
> A sinistra il passaggio dal prodotto scalare lineare $f(\mathbf{x})=\langle \mathbf{x},\mathbf{w}\rangle$ alla funzione kernel non lineare $g(\mathbf{x})=\langle \phi(\mathbf{x}),\phi(\mathbf{w})\rangle$; a destra il confronto tra il confine di separazione lineare delle *simple cells* e quello curvo non lineare della *kervolution* (*complex cells*).

### Ecosistema e prospettive future

L'evoluzione delle CNN si definisce nella messa a punto della finestra scorrevole: alterare lo spazio (dilatazione), fattorizzare la matematica (separabile) o invertire il flusso (trasposto) ha permesso prestazioni superiori all'uomo in industrie disparate.

*Trend futuri:*
- **Edge AI e mobile:** convoluzioni efficienti (separabili) per dispositivi con risorse limitate.
- **Imaging medico e segmentazione:** convoluzioni dilatate e ASPP per preservare il contesto ad alta risoluzione.
- **Generazione e GenAI:** convoluzioni trasposte e sintesi tramite GAN.
- **Architetture ibride:** fusione dell'efficienza spaziale locale delle CNN con i meccanismi di attenzione globale dei Vision Transformer (es. ConvNeXt).
- **Apprendimento auto-supervisato:** ridurre la dipendenza da grandi set di dati etichettati insegnando alle CNN a imparare rappresentazioni da dati visivi grezzi non etichettati.

> [!example]
> ![[lezione13_cnn_p15.png|500]]
> 
> La mappa riassume le tre direttrici evolutive a partire dalla convoluzione standard: *Efficiency* $\to$ convoluzioni separabili $\to$ *Edge AI & Mobile*; *Context* $\to$ convoluzioni dilatate $\to$ *Medical & Segmentation*; *Generation* $\to$ convoluzioni trasposte $\to$ *GenAI & Synthesis*.

## Collegamenti

- [[Lezione 12-Reti neurali artificiali|Lezione 12 - Reti neurali artificiali]]: introduce il perceptron, la regola di apprendimento, le reti MLP e la discesa del gradiente.
- [[Lezione 11-k-NN|Lezione 11 - k-NN, Naive Bayes e Reti Bayesiane]]: modelli di classificazione alternativi alle reti neurali.

## Capitolo finale dal libro: reti neurali convoluzionali e deep learning

Il libro di testo per il corso (*Artificial Intelligence: A Modern Approach*) tratta le CNN nella Sezione 21.3 (*Convolutional Networks*) del Capitolo 21 (*Deep Learning*), collegandole al contesto più ampio delle reti neurali profonde.

*Definizione (dal libro):* una rete neurale convoluzionale è una rete che contiene connessioni spazialmente locali; l'operazione che aggrega i valori delle unità di un layer organizzate in un layer successivo si chiama convoluzione (in terminologia di elaborazione del segnale, tecnicamente è una *cross-correlation*).

Il libro sottolinea che le reti neurali, sebbene chiamate così per la loro origine storica nel tentativo di modellare reti di neuroni reali, presentano solo una somiglianza superficiale con le strutture biologiche. In una rete *feed-forward* i collegamenti formano un grafo diretto aciclico e l'informazione procede dagli input agli output senza cicli; in una rete ricorrente le uscite rientrano negli input.

Ogni unità calcola una somma pesata degli output delle unità precedenti e applica una funzione di attivazione. La non-linearità delle attivazioni è ciò che permette alla composizione di strati di rappresentare funzioni non lineari; senza di essa, anche la composizione resterebbe lineare. Il teorema di approssimazione universale afferma che una rete con due livelli computazionali (il primo non lineare, il secondo lineare) può approssimare qualsiasi funzione continua con precisione arbitraria, dato un numero sufficiente di unità.

Durante l'apprendimento supervisato si confronta l'uscita prevista $\hat y$ con il valore corretto $y$ tramite una funzione di perdita, e il gradiente indica come modificare i pesi per ridurre l'errore. La propagazione dell'errore all'indietro attraverso i collegamenti è la *backpropagation*. Nel caso delle reti convoluzionali, la *condivisione dei pesi* (lo stesso kernel riutilizzato su tutta l'immagine) è ciò che rende l'architettura efficiente e capace di generalizzare bene, poiché codifica l'assunto che lo stesso estrattore di caratteristiche sia utile in posizioni diverse dell'input.

Le reti convoluzionali sono particolarmente adatte all'elaborazione di immagini e altre attività dove i dati adiacenti sono correlati. Hanno avuto il loro maggiore impatto con la vittoria di AlexNet (architettura con cinque strati convoluzionali e tre strati fully connected, intervallati da max-pooling (undici strati contando anche i pooling)) alla competizione ImageNet nel 2012, seguita da evoluzioni che hanno portato le reti convoluzionali a superare le prestazioni umane su alcune attività visive.

> [!info] In altre parole:
> Una CNN è una rete neurale profonda che, invece di trattare l'immagine come un vettore piatto di pixel indipendenti, scorre filtri locali sull'immagine sfruttando la struttura spaziale: rileva bordi nei primi strati, texture e parti negli strati intermedi, e oggetti interi negli strati profondi, il tutto imparato automaticamente dai dati.

