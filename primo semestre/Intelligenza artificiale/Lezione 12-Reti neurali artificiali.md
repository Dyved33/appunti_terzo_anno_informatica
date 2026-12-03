# Reti neurali artificiali

## Esempio di classificazione con tre ingressi

Le reti neurali artificiali (*Artificial Neural Networks*, ANN) possono essere introdotte come una scatola nera che riceve variabili in ingresso e restituisce una previsione. Nella tabella della slide, gli ingressi binari $X_1,X_2,X_3$ sono associati a un risultato $Y\in\{-1,1\}$: $Y=1$ quando almeno due dei tre ingressi valgono $1$, altrimenti $Y=-1$.

> [!example] Tabella degli ingressi e del risultato
> ![[chap4-slide-02.png|500]]
> 
> La figura mostra tutte le otto combinazioni possibili di tre bit, la scatola nera e la regola di maggioranza: il risultato è positivo se almeno due ingressi sono uguali a $1$.

Una possibile rete realizza questa regola con pesi uguali a $0{,}3$ e soglia $t=0{,}4$:

$$Y=\operatorname{sign}(0{,}3X_1+0{,}3X_2+0{,}3X_3-0{,}4)$$

$$\operatorname{sign}(z)=\begin{cases}1 & z\geq 0\\-1 & z<0\end{cases}$$

Se almeno due ingressi valgono $1$, la somma pesata è almeno $0{,}6$ e, sottraendo la soglia, resta non negativa. Con zero o un solo ingresso attivo il risultato è negativo. La figura schematizza i tre nodi di ingresso, i pesi e il nodo di uscita.

> [!example]
> ![[chap4-slide-03.png|500]]
> 
> I tre collegamenti hanno peso $0{,}3$ e il nodo di uscita applica la soglia $0{,}4$; la tabella affiancata riporta gli esempi classificati.

## Neurone e struttura della rete

Un modello ANN è composto da nodi interconnessi tramite collegamenti pesati. Il nodo di uscita calcola la somma dei valori in ingresso, ciascuno moltiplicato per il peso del collegamento, e la confronta con una soglia. Un singolo neurone con funzione di attivazione segno è detto *perceptron*:

$$Y=\operatorname{sign}\left(\sum_{i=1}^{d}w_iX_i-t\right)$$

La soglia si può incorporare nei pesi aggiungendo un ingresso costante $X_0=1$ e ponendo $w_0=-t$:

$$Y=\operatorname{sign}\left(\sum_{i=0}^{d}w_iX_i\right)$$

> [!example]
> ![[chap4-slide-04.png|500]]
> 
> Il disegno distingue i nodi di ingresso dalla scatola nera e dal nodo di uscita. I collegamenti da $X_1,X_2,X_3$ portano rispettivamente i pesi $w_1,w_2,w_3$; la soglia è $t$.

Una rete è organizzata in livelli: il *livello di input* riceve gli attributi, uno o più *livelli nascosti* elaborano valori intermedi e il *livello di output* produce la previsione. Ogni neurone calcola una combinazione pesata degli ingressi e applica una funzione di attivazione. Addestrare la rete significa apprendere i pesi dei neuroni.

> [!example]
> ![[chap4-slide-05.png|500]]
> 
> La figura mostra gli attributi $x_1,\ldots,x_5$, i tre livelli della rete e il dettaglio di un neurone: ingressi $I_1,I_2,I_3$, pesi $w_{i1},w_{i2},w_{i3}$, somma $S_i$, funzione di attivazione $g(S_i)$ e soglia $t$.

Le topologie considerate nelle slide si distinguono per numero di livelli e direzione dei collegamenti: una rete può essere a singolo livello (*perceptron*) o a più livelli; può essere *feed-forward*, con flusso in avanti dagli ingressi alle uscite, oppure ricorrente, con collegamenti che riportano l'uscita verso nodi precedenti. Si possono usare diverse funzioni di attivazione $f$:

$$Y=f\left(\sum_i w_iX_i\right)$$

> [!example]
> ![[chap4-slide-06.png|500]]
> 
> Nella parte inferiore la slide confronta graficamente quattro funzioni: lineare, sigmoide, tangente iperbolica e segno. La funzione scelta determina come la somma pesata viene trasformata nell'uscita del neurone.

## Perceptron e regola di apprendimento

Il *perceptron* è una rete a singolo livello, con nodi di ingresso e di uscita ma senza livelli nascosti. Usa la funzione di attivazione $f=\operatorname{sign}(w\cdot x)$. Applicare il modello significa moltiplicare gli ingressi per i pesi, sommare i contributi e applicare la funzione segno. Nell'esempio delle slide, con $X_1=1$, $X_2=0$, $X_3=1$:

$$Y=\operatorname{sign}(0{,}3X_1+0{,}3X_2+0{,}3X_3-0{,}4)=\operatorname{sign}(0{,}2)=1$$

La regola di apprendimento del perceptron aggiorna i pesi quando la previsione differisce dall'etichetta corretta. Si inizializzano i pesi $w_0,w_1,\ldots,w_d$ e si ripetono questi passaggi per ogni esempio di addestramento $(x_i,y_i)$:

1. Calcolare la previsione $f(w^{(k)},x_i)$.
2. Aggiornare i pesi:

$$w^{(k+1)}=w^{(k)}+\lambda\,[y_i-f(w^{(k)},x_i)]x_i$$

Si continua finché è soddisfatta una condizione di arresto. Il parametro $\lambda$ è il *learning rate*, cioè il tasso di apprendimento che regola l'ampiezza degli aggiornamenti.

L'errore del singolo esempio è $e=y_i-f(w,x_i)$. Con etichette e uscite pari a $-1$ o $1$, l'errore è zero quando l'esempio è classificato correttamente; vale $2$ quando l'uscita deve aumentare e $-2$ quando deve diminuire. Il fattore $e x_i$ indica come correggere ciascun peso in base al valore della caratteristica corrispondente.

Nell'esempio numerico si usa $Y=\operatorname{sign}(\sum_{i=0}^{d}w_iX_i)$ con $\lambda=0{,}1$. Il training set contiene tutte le combinazioni dei tre ingressi; l'etichetta è $-1$ se è attivo al massimo un ingresso e $1$ se ne sono attivi almeno due. L'ingresso costante $X_0=1$ permette di aggiornare anche il bias $w_0$. Si parte da pesi nulli. Per esempio, un errore pari a $-2$ su un esempio con $X_0=1$ cambia di $-0{,}2$ il peso corrispondente. La tabella riporta i pesi dopo ogni esempio della prima epoca e, separatamente, i pesi alla fine delle epoche successive.

| $X_1$ | $X_2$ | $X_3$ | $Y$ |
|---:|---:|---:|---:|
| 1 | 0 | 0 | -1 |
| 1 | 0 | 1 | 1 |
| 1 | 1 | 0 | 1 |
| 1 | 1 | 1 | 1 |
| 0 | 0 | 1 | -1 |
| 0 | 1 | 0 | -1 |
| 0 | 1 | 1 | 1 |
| 0 | 0 | 0 | -1 |

Pesi iniziali e aggiornamenti durante la prima epoca (la colonna indica il numero dell'aggiornamento):

| Aggiornamento | $w_0$ | $w_1$ | $w_2$ | $w_3$ |
|---:|---:|---:|---:|---:|
| 0 | 0 | 0 | 0 | 0 |
| 1 | -0{,}2 | -0{,}2 | 0 | 0 |
| 2 | 0 | 0 | 0 | 0{,}2 |
| 3 | 0 | 0 | 0 | 0{,}2 |
| 4 | 0 | 0 | 0 | 0{,}2 |
| 5 | -0{,}2 | 0 | 0 | 0 |
| 6 | -0{,}2 | 0 | 0 | 0 |
| 7 | 0 | 0 | 0{,}2 | 0{,}2 |
| 8 | -0{,}2 | 0 | 0{,}2 | 0{,}2 |

Pesi al termine di ciascuna epoca:

| Epoca | $w_0$ | $w_1$ | $w_2$ | $w_3$ |
|---:|---:|---:|---:|---:|
| 0 | 0 | 0 | 0 | 0 |
| 1 | -0{,}2 | 0 | 0{,}2 | 0{,}2 |
| 2 | -0{,}2 | 0 | 0{,}4 | 0{,}2 |
| 3 | -0{,}4 | 0 | 0{,}4 | 0{,}2 |
| 4 | -0{,}4 | 0{,}2 | 0{,}4 | 0{,}4 |
| 5 | -0{,}6 | 0{,}2 | 0{,}4 | 0{,}2 |
| 6 | -0{,}6 | 0{,}4 | 0{,}4 | 0{,}2 |

Poiché l'uscita del perceptron dipende linearmente dagli ingressi prima dell'applicazione della soglia, il suo confine decisionale è lineare (una retta nel piano, un iperpiano in dimensioni maggiori). Se i dati non sono separabili linearmente, nessun iperpiano può separarli perfettamente e l'algoritmo del perceptron non riesce a classificare correttamente tutti gli esempi.

> [!example]
> ![[chap4-slide-11.png|500]]
> 
> La figura mette in evidenza che il confine del perceptron è lineare e che, per dati non separabili linearmente, non esiste un iperpiano capace di dividerli senza errori.

Il problema XOR è un esempio di dati non separabili linearmente: $y=x_1\oplus x_2$ è $-1$ quando i due bit coincidono e $1$ quando sono diversi.

| $x_1$ | $x_2$ | $y$ |
|---:|---:|---:|
| 0 | 0 | -1 |
| 1 | 0 | 1 |
| 0 | 1 | 1 |
| 1 | 1 | -1 |

> [!example]
> ![[chap4-slide-12.png|500]]
> 
> Nel grafico XOR i punti delle due classi occupano vertici alternati del quadrato: una singola retta non può separare i due punti positivi dai due negativi.

## Reti multilivello e discesa del gradiente

Un livello nascosto è un livello intermedio fra input e output. Le reti multilivello possono usare funzioni di attivazione più generali, come sigmoide o lineare. La combinazione di più trasformazioni permette di costruire superfici decisionali non lineari.

Una rete multilivello può affrontare compiti di classificazione con superfici decisionali non lineari. Nel diagramma per XOR, $x_1$ e $x_2$ alimentano i nodi nascosti $n_1,n_2,n_3,n_4$, che a loro volta contribuiscono al nodo di uscita $n_5$; i collegamenti hanno pesi distinti.

Una rete di questo tipo, con più livelli collegati in avanti, è detta *Multi-Layer Perceptron* (MLP). I livelli nascosti trasformano progressivamente gli ingressi in rappresentazioni intermedie: la rete può così combinare le caratteristiche iniziali e descrivere relazioni non lineari che un singolo perceptron non rappresenta. L'uscita può essere usata, per esempio, per classificare un dato o stimare un valore numerico; MLP possono anche comparire come componenti in architetture più ampie, come i Transformer.

> [!example]
> ![[chap4-slide-14.png|500]]
> 
> Il grafo mostra due ingressi, uno strato nascosto con quattro nodi e un nodo di uscita. I percorsi nascosti consentono di combinare gli ingressi in modo da rappresentare il confine XOR che un solo perceptron non può apprendere.

Applicare la regola del perceptron ai nodi nascosti pone un problema: per aggiornare i pesi serve l'errore $e=y-f(w,x)$, ma gli strati nascosti non hanno un valore-obiettivo corretto osservabile direttamente. Approssimare il loro errore con quello dei nodi di uscita non chiarisce come le modifiche ai nodi nascosti influenzino l'errore complessivo e non garantisce la convergenza alla soluzione ottima.

La discesa del gradiente aggiorna i pesi nella direzione che riduce la funzione di errore $E$:

$$w_j^{(k+1)}=w_j^{(k)}-\lambda\frac{\partial E}{\partial w_j}$$

Per $N$ esempi, la slide definisce l'errore quadratico come:

$$E=\frac{1}{2}\sum_{i=1}^{N}\left(t_i-f\left(\sum_j w_jx_{ij}\right)\right)^2$$

La funzione di attivazione deve essere derivabile. Nel caso della sigmoide, l'aggiornamento riportato è:

$$w_j^{(k+1)}=w_j^{(k)}+\lambda\sum_i(t_i-o_i)o_i(1-o_i)x_{ij}$$

Nella discesa stocastica (*stochastic gradient descent*) il peso viene aggiornato immediatamente dopo aver elaborato l'esempio, invece di attendere di accumulare gli aggiornamenti sull'intero insieme.

Per i neuroni di uscita si usa la stessa forma di aggiornamento del perceptron con discesa del gradiente. Per i neuroni nascosti, invece, l'errore deve essere propagato dagli strati successivi. La slide definisce:

$$w_{pi}^{(k+1)}=w_{pi}^{(k)}+\lambda o_i(1-o_i)\sum_{j\in\Phi_i}\delta_jw_{ij}x_{pi}$$

Per un neurone di uscita e per uno nascosto i termini sono:

$$\delta_j=o_j(1-o_j)(t_j-o_j)\qquad\text{(neurone di uscita)}$$

$$\delta_j=o_j(1-o_j)\sum_{k\in\Phi_j}\delta_kw_{jk}\qquad\text{(neurone nascosto)}$$

Qui $\Phi_i$ indica i nodi successivi collegati al nodo considerato. L'errore dei nodi nascosti combina gli errori successivi, pesati dai collegamenti, con la derivata dell'attivazione.

> [!example]
> ![[chap4-slide-17.png|500]]
> 
> Il diagramma mostra due strati nascosti successivi e i collegamenti $w_{pi},w_{qi},w_{ix},w_{iy}$; le formule descrivono come il segnale di errore torna dagli strati più vicini all'uscita verso quelli precedenti.

## Scelte di progetto e caratteristiche

La **dimensionalità** dell'input è il numero di attributi usati per descrivere un esempio; equivale al numero di componenti del vettore di ingresso. Nell'esempio con $X_1,X_2,X_3$ la dimensionalità è $3$. La **cardinalità** di un attributo è il numero dei suoi valori distinti possibili: un attributo binario ha cardinalità $2$, mentre uno categorico con $k$ categorie ha cardinalità $k$. La cardinalità aiuta a scegliere come codificare l'attributo e quindi quanti nodi dedicargli; la dimensionalità complessiva dipende invece da quanti valori di input vengono rappresentati dopo la codifica.

Il progetto della rete comprende la scelta del numero di nodi nei livelli e dei pesi e bias iniziali:

- **Livello di input:** un nodo per ogni attributo binario o continuo; per un attributo categorico con $k$ valori, $k$ oppure $\log_2 k$ nodi.
- **Livello di output:** un'uscita per un problema di classificazione binaria; per $k$ classi, $k$ oppure $\log_2 k$ nodi.
- **Livelli nascosti:** va scelto il numero di nodi.
- **Parametri iniziali:** vanno scelti pesi e bias iniziali.

Le reti multilivello sono approssimatori universali, ma una rete troppo grande può andare in *overfitting*. La discesa del gradiente può convergere a un minimo locale. Costruire il modello può richiedere molto tempo, mentre la fase di test può essere rapida. I pesi appresi automaticamente permettono di gestire attributi ridondanti; la rete è sensibile al rumore nei dati di addestramento e gestisce con difficoltà gli attributi mancanti.

La slide sulle evoluzioni delle reti ANN collega queste tecniche al *deep learning* e all'apprendimento non supervisionato di caratteristiche: l'obiettivo è imparare automaticamente una rappresentazione utile degli ingressi a partire da dati non etichettati. Come esempio storico cita il progetto Google Brain, che apprese il concetto di «gatto» osservando immagini non etichettate provenienti da YouTube, usando una rete con un miliardo di connessioni.

## Approfondimento dal libro: reti neurali e deep learning

Il libro descrive il *deep learning* come una famiglia di metodi in cui le ipotesi sono circuiti algebrici complessi con pesi regolabili. «Profondo» si riferisce ai molti livelli e ai numerosi passaggi computazionali fra ingresso e uscita. Le reti sono chiamate neurali per la loro origine storica nel tentativo di modellare reti di neuroni; la somiglianza con le cellule e le strutture biologiche reali è superficiale.

In una rete *feed-forward* i collegamenti formano un grafo diretto aciclico e l'informazione procede dagli ingressi alle uscite senza cicli. In una rete ricorrente le uscite intermedie o finali rientrano negli ingressi: i valori interni evolvono nel tempo e possono mantenere uno stato o una memoria.

Ogni nodo, detto *unità*, calcola una somma pesata degli output dei nodi precedenti e applica una funzione di attivazione. Se $a_i$ è l'uscita dell'unità $i$, $w_{i,j}$ è il peso del collegamento da $i$ a $j$ e $g_j$ è l'attivazione dell'unità $j$:

$$a_j=g_j\left(\sum_i w_{i,j}a_i\right)=g_j(in_j)$$

Un ingresso costante pari a $+1$, collegato con peso $w_{0,j}$, permette di ottenere una somma non nulla anche quando tutti gli altri ingressi valgono zero: corrisponde al bias. Le reti compongono le funzioni delle singole unità in una funzione complessa parametrizzata dai pesi. La non linearità delle attivazioni è ciò che permette alla composizione di rappresentare funzioni non lineari; senza di essa, anche la composizione resterebbe lineare. Il teorema di approssimazione universale afferma che una rete con due livelli computazionali, il primo non lineare e il secondo lineare, può approssimare qualsiasi funzione continua con precisione arbitraria, se dispone di un numero sufficiente di unità.

Oltre alla sigmoide, il libro descrive ReLU, $\operatorname{ReLU}(x)=\max(0,x)$, *softplus*, $\log(1+e^x)$, e tangente iperbolica, $\tanh(x)=\frac{e^{2x}-1}{e^{2x}+1}$. La derivata della softplus è la sigmoide; la tangente iperbolica ha valori fra $-1$ e $1$ ed è legata alla sigmoide da $\tanh(x)=2\sigma(2x)-1$.

Durante l'apprendimento supervisionato, si confronta l'uscita prevista $\hat y$ con il valore corretto $y$ tramite una funzione di perdita. Il gradiente della perdita rispetto ai pesi indica come modificarli per ridurre l'errore. Per i pesi che arrivano ai nodi di uscita il calcolo è diretto; per i pesi degli strati nascosti si applica la regola della catena. L'errore viene propagato all'indietro attraverso i collegamenti: questo procedimento è la *back-propagation*. Le derivate locali dell'attivazione fanno parte del gradiente; se diventano molto piccole, il segnale può attenuarsi negli strati profondi (*vanishing gradient*). L'autodifferenziazione applica sistematicamente le regole del calcolo per ottenere i gradienti di un grafo computazionale.

La codifica degli ingressi dipende dal tipo di dato: valori booleani possono essere codificati con $0/1$ o $-1/+1$; valori numerici possono essere usati direttamente o riscalati; un attributo categorico con $d$ valori si codifica spesso in *one-hot*, con $d$ bit di cui uno solo attivo. Questa codifica evita di introdurre un ordinamento numerico artificiale fra categorie. Per immagini, trattare i pixel come attributi indipendenti ignora la vicinanza spaziale; per questo le reti per immagini usano strutture interne che tengono conto della disposizione dei pixel.

La profondità consente a ciascun ingresso di interagire con gli altri lungo percorsi computazionali più lunghi. Modelli poco profondi come la regressione lineare hanno percorsi brevi e rappresentano solo funzioni e confini lineari; alberi e liste decisionali possono avere percorsi lunghi, ma spesso solo per una parte ridotta degli ingressi possibili. Le reti profonde possono modellare interazioni complesse, a costo di dover apprendere molti parametri e controllare la generalizzazione.
