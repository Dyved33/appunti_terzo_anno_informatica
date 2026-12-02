# Misure di impurità e criteri di split negli alberi di decisione

## Misure di impurità di un nodo

Un nodo $t$ di un albero di decisione contiene un insieme di record appartenenti a $n_c$ classi possibili. Una **misura di impurità** quantifica quanto le classi nel nodo siano mescolate:
- è minima ($0$) quando il nodo è **puro** (tutti i record appartengono a una sola classe);
- è massima quando i record sono distribuiti in modo uniforme tra tutte le classi.

Le tre misure più usate sono l'indice Gini, l'entropia e l'errore di misclassificazione.

*Definizione:* l'**indice Gini** di un nodo $t$ è:

$$GINI(t) = 1 - \sum_{j=1}^{n_c} [p(j \mid t)]^2$$

dove $p(j \mid t)$ è la frequenza relativa della classe $j$ al nodo $t$ = quota di record di classe $j$ tra quelli che raggiungono $t$.
- **Massimo:** $1 - 1/n_c$ (distribuzione uniforme tra le classi, minima informazione).
- **Minimo:** $0$ (tutti i record in una sola classe, massima informazione).
- Per 2 classi $(p, 1-p)$ si semplifica in $GINI = 1 - p^2 - (1-p)^2 = 2p(1-p)$.

> [!info] In altre parole:
> $\sum_j p(j \mid t)^2$ è la probabilità che due record estratti a caso dal nodo appartengano alla stessa classe; sottraendola da $1$ si ottiene la probabilità di errore assegnando le etichette a caso secondo le proporzioni del nodo. <u>Più il nodo è puro, più basso è il suo indice Gini.</u>

*Esempi su un nodo con 6 record:*
- $C_1 = 0, C_2 = 6 \implies P(C_1) = 0, P(C_2) = 1 \implies GINI = 1 - 0^2 - 1^2 = 0$
- $C_1 = 1, C_2 = 5 \implies P(C_1) = 1/6, P(C_2) = 5/6 \implies GINI = 1 - (1/6)^2 - (5/6)^2 = 0{,}278$
- $C_1 = 2, C_2 = 4 \implies P(C_1) = 2/6, P(C_2) = 4/6 \implies GINI = 1 - (2/6)^2 - (4/6)^2 = 0{,}444$
- $C_1 = 3, C_2 = 3 \implies P(C_1) = 3/6, P(C_2) = 3/6 \implies GINI = 1 - (3/6)^2 - (3/6)^2 = 0{,}500$

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261112172320.png" width="500">
</div>

*Definizione:* l'**entropia** di un nodo $t$ è (con convenzione $0 \log_2 0 = 0$):

$$Entropy(t) = -\sum_{j=1}^{n_c} p(j \mid t) \log_2 p(j \mid t)$$

- **Massimo:** $\log_2 n_c$ (distribuzione uniforme tra tutte le classi; per 2 classi vale $1$ bit).
- **Minimo:** $0$ (tutti i record in una sola classe).
- L'andamento è molto simile a quello dell'indice Gini: su 6 record vale $0$ per $(0, 6)$, circa $0{,}65$ per $(1, 5)$, circa $0{,}92$ per $(2, 4)$ e $1{,}00$ per $(3, 3)$.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261112174910.png" width="500">
</div>

*Definizione:* l'**errore di misclassificazione** di un nodo $t$ misura la frazione di record che verrebbero sbagliati etichettando il nodo con la classe maggioritaria:

$$Error(t) = 1 - \max_i P(i \mid t)$$

- **Massimo:** $1 - 1/n_c$ (classi equamente distribuite).
- **Minimo:** $0$ (nodo puro).
- Su 6 record vale $0$ per $(0, 6)$, $1/6 \approx 0{,}167$ per $(1, 5)$, $2/6 \approx 0{,}333$ per $(2, 4)$ e $0{,}5$ per $(3, 3)$. È la misura meno sensibile ai cambiamenti nella distribuzione delle classi.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261112175151.png" width="500">
</div>

## Come valutare e scegliere il miglior split

Quando un nodo padre $p$ con $n$ record viene diviso in $k$ partizioni figlie (ciascuna con $n_i$ record):
1. Si calcola l'impurità $P$ del nodo padre prima dello split.
2. Si calcola l'impurità media pesata dei figli dopo lo split: $M = \sum_{i=1}^k \frac{n_i}{n} I(i)$.
3. Si sceglie la condizione di test che massimizza il guadagno $\text{Gain} = P - M$ (equivalente a minimizzare $M$, poiché $P$ è fisso per quel nodo).

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261112172217.png" width="500">
</div>

## Indice Gini per i diversi tipi di attributo

Per valutare uno split su $k$ partizioni figlie con l'indice Gini (usato in CART, SLIQ, SPRINT) si minimizza la media pesata:

$$GINI_{split} = \sum_{i=1}^k \frac{n_i}{n} GINI(i)$$

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261112172338.png" width="500">
</div>

**Attributi binari:** lo split genera due partizioni; la ponderazione per $\frac{n_i}{n}$ favorisce partizioni contemporaneamente grandi e pure.

> [!example] Calcolo di $GINI_{split}$ su attributo binario
> - Nodo padre: $C_1 = 7, C_2 = 5 \implies GINI(p) = 1 - (7/12)^2 - (5/12)^2 = 0{,}486$
> - Figlio $N_1$ (6 record): $C_1 = 5, C_2 = 1 \implies GINI(N_1) = 1 - (5/6)^2 - (1/6)^2 = 0{,}278$
> - Figlio $N_2$ (6 record): $C_1 = 2, C_2 = 4 \implies GINI(N_2) = 1 - (2/6)^2 - (4/6)^2 = 0{,}444$
> - Media pesata: $GINI_{split} = \frac{6}{12} \cdot 0{,}278 + \frac{6}{12} \cdot 0{,}444 = 0{,}361$
> - Guadagno: $Gain = 0{,}486 - 0{,}361 = 0{,}125$

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261112172430.png" width="500">
</div>

**Attributi categorici:** per ogni valore distinto si raccolgono i conteggi delle classi nella matrice di conteggi e si confrontano:
- *Multi-way split:* un ramo per ogni valore distinto dell'attributo.
- *Two-way split:* si raggruppano i valori in due sottoinsiemi.

Nell'esempio sull'attributo *CarType* (`Family`, `Sports`, `Luxury`, su 20 record con 10 $C_1$ e 10 $C_2$), l'indice Gini più basso ($0{,}163$) è ottenuto dal *multi-way split*:

| Split su *CarType* | $C_1$ nei figli | $C_2$ nei figli | $GINI_{split}$ |
|---|---|---|---:|
| Multi-way (`Family`, `Sports`, `Luxury`) | 1, 8, 1 | 3, 0, 7 | 0,163 |
| Two-way `{Sports, Luxury}` / `{Family}` | 9, 1 | 7, 3 | 0,468 |
| Two-way `{Sports}` / `{Family, Luxury}` | 8, 2 | 0, 10 | 0,167 |

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261112172502.png" width="500">
</div>

**Attributi continui:** si usano split binari $(A \le v)$ / $(A > v)$ (o $(A < v)$ / $(A \ge v)$). Ogni possibile punto di taglio $v$ produce una matrice di conteggi $2 \times n_c$ sulle due partizioni.

- *Metodo semplice (inefficiente):* per ogni candidato $v$, riscansionare l'intero dataset per costruire la matrice di conteggi e calcolare $GINI_{split}$ (lavoro ripetuto).
- *Metodo efficiente:*
  1. Ordinare i record in base ai valori dell'attributo.
  2. Usare come posizioni di split i punti medi tra valori ordinati adiacenti (più gli estremi).
  3. Scansionare linearmente i valori aggiornando in modo incrementale la matrice di conteggi e calcolando $GINI_{split}$ a ogni passo.
  4. Scegliere il valore di split con indice Gini minimo.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261112172530.png" width="500">
</div>

Nell'esempio su *Annual Income* (valori ordinati da 60 a 220, posizioni di split candidate da 55 a 230), i valori di Gini risultanti sono `0.420, 0.400, 0.375, 0.343, 0.417, 0.400, 0.300, 0.343, 0.375, 0.400, 0.420`: il minimo si raggiunge alla soglia **97** ($GINI = 0{,}300$, con partizioni `<= 97`: Yes=3, No=3 e `> 97`: Yes=0, No=4).

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261112174833.png" width="500">
</div>

*Discretizzazione degli attributi continui:* in alternativa agli split binari, un attributo continuo può essere trasformato in categorico ordinale tramite intervalli. La discretizzazione *statica* fissa gli intervalli prima di costruire l'albero (uguale ampiezza, uguale frequenza o tramite clustering); la discretizzazione *dinamica* sceglie i tagli durante la crescita dell'albero in base all'impurità delle partizioni.

## Information gain e Gain ratio

*Definizione:* l'**Information Gain** (usato in ID3 e C4.5) misura la riduzione di entropia ottenuta dividendo il nodo padre $p$ in $k$ partizioni:

$$GAIN = Entropy(p) - \sum_{i=1}^k \frac{n_i}{n} Entropy(i)$$

Si sceglie lo split che massimizza `GAIN`.

**Il problema delle molte partizioni:** sia l'entropia sia Gini tendono a preferire attributi con moltissimi valori distinti, perché generano molte partizioni piccole ma pure. Ad esempio, `Customer ID` ottiene il `GAIN` massimo possibile perché ogni figlio contiene un solo record ed è quindi puro per definizione ($Entropy(i) = 0$), pur essendo inutile per generalizzare su nuovi dati.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261112175042.png" width="500">
</div>

*Definizione:* il **Gain Ratio** (usato in C4.5) corregge questo difetto normalizzando il guadagno informativo rispetto all'entropia della partizione stessa (*SplitINFO*):

$$GainRATIO = \frac{GAIN}{SplitINFO} \qquad \text{dove} \qquad SplitINFO = -\sum_{i=1}^k \frac{n_i}{n} \log_2 \frac{n_i}{n}$$

> [!info] In altre parole:
> `SplitINFO` ignora le etichette di classe e misura quanto lo split frammenta i record in molti gruppi. Dividere per `SplitINFO` penalizza gli split con tante partizioni piccole (come `Customer ID` o un multi-way molto ramificato).

Nell'esempio su *CarType*, il multi-way split ha il `GAIN` leggermente più alto ($0{,}620$ contro $0{,}610$), ma il suo `SplitINFO` ($1{,}52$) lo penalizza rispetto al two-way split `{Sports} / {Family, Luxury}` (`SplitINFO` $= 0{,}97$), che vince per `GainRATIO`:

| Split su *CarType* | $GINI_{split}$ | $GAIN$ | $SplitINFO$ | $GainRATIO$ |
|---|---:|---:|---:|---:|
| Multi-way (`Family`, `Sports`, `Luxury`) | 0,163 | 0,620 | 1,52 | 0,408 |
| Two-way `{Sports, Luxury}` / `{Family}` | 0,468 | 0,047 | 0,72 | 0,065 |
| Two-way `{Sports}` / `{Family, Luxury}` | 0,167 | 0,610 | 0,97 | **0,628** |

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261112175114.png" width="500">
</div>

## Confronto tra le misure di impurità

Per un problema a 2 classi $(p, 1-p)$, le curve delle tre misure hanno forma simile ma sensibilità diversa: l'errore di misclassificazione è la meno sensibile ai cambiamenti nella distribuzione delle classi, mentre Gini ed Entropia reagiscono anche quando la classe maggioritaria non cambia.

<div style="display: flex; justify-content: center;">
  <img src="Screenshot From 2026-11-12 17-52-03.png" width="500">
</div>

> [!example] Perché Gini migliora mentre l'errore di misclassificazione resta fermo
> Nodo padre: $C_1 = 7, C_2 = 3 \implies GINI = 0{,}42$, $Error = 0{,}3$.
> - **Caso 1:** $N_1 = (3, 0)$ ($GINI = 0$) e $N_2 = (4, 3)$ ($GINI = 1 - (4/7)^2 - (3/7)^2 = 0{,}489$). Il Gini scende a $\frac{3}{10}\cdot 0 + \frac{7}{10}\cdot 0{,}489 = 0{,}342$, ma in entrambi i figli $C_1$ resta maggioritaria e la somma degli errori nei figli è $(0 + 3)/10 = 0{,}3$.
> - **Caso 2:** $N_1 = (3, 1)$ e $N_2 = (4, 2)$. Il Gini scende a $0{,}416$, mentre l'errore di misclassificazione resta ancora $(1 + 2)/10 = 0{,}3$.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261112175442.png" width="500">
</div>

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261112175455.png" width="500">
</div>

## Pregi e limiti degli alberi di decisione

*Vantaggi:*
- Economici da costruire.
- Estremamente veloci nel classificare nuovi record (un percorso radice-foglia).
- Facili da interpretare se l'albero è di dimensioni ridotte.
- Robusti al rumore (specie con tecniche anti-overfitting).
- Gestiscono facilmente attributi ridondanti o irrilevanti (purché non ci siano interazioni tra attributi).

*Svantaggi:*
- Lo spazio degli alberi possibili è esponenzialmente grande: un approccio *greedy* spesso non trova l'albero ottimo globale.
- Ogni test coinvolge un solo attributo alla volta: non catturano direttamente le interazioni tra più attributi.
- Producono solo confini decisionali *axis-aligned* (rettangolari e paralleli agli assi).

**Interazioni tra attributi (esempio XOR):** quando la classe dipende dalla combinazione simultanea di $X$ e $Y$ (4 cluster disposti a scacchiera, 1000 `+` e 1000 `o`), né $X$ né $Y$ presi singolarmente riducono l'impurità ($Entropy(X) = 0{,}99$, $Entropy(Y) = 0{,}99$). Se si aggiunge un attributo puramente rumoroso $Z$ da distribuzione uniforme, può capitare per caso che abbia entropia leggermente minore ($Entropy(Z) = 0{,}98$) e venga scelto al posto di $X$ e $Y$.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261112175520.png" width="500">
</div>

**Confini obliqui:** con due classi generate da gaussiane inclinate centrate in $(8, 8)$ e $(12, 12)$, il confine ottimale è una retta diagonale. Un albero di decisione standard, testando un solo attributo per nodo, può solo approssimarlo a gradini rettangolari.

<div style="display: flex; justify-content: center;">
  <img src="Pasted image 20261112175535.png" width="500">
</div>

## Approfondimento dal libro di testo: notazione AIMA ed esempio del ristorante

Nel libro (*Artificial Intelligence: A Modern Approach*, Cap. 19.3), oltre alla formalizzazione DNF, ai limiti su *majority*/*parity* e ai 4 casi di `LEARN-DECISION-TREE` già visti nella [[Lezione 8-Introduzione al Machine Learning|Lezione 8]], l'Information Gain nel caso binario viene espresso con la funzione di entropia booleana $B(q)$:

- Sia $B(q) = -\bigl(q \log_2 q + (1-q) \log_2(1-q)\bigr)$ l'entropia di una variabile booleana vera con probabilità $q$.
- Se il nodo ha $p$ esempi positivi e $n$ negativi, l'entropia iniziale è $H(\text{Output}) = B\left(\frac{p}{p+n}\right)$.
- Un attributo $A$ con $d$ valori distinti divide l'insieme di addestramento $E$ in $E_1, \dots, E_d$ (ciascuno con $p_k$ positivi e $n_k$ negativi). L'entropia residua attesa dopo aver testato $A$ è:

$$\text{Remainder}(A) = \sum_{k=1}^d \frac{p_k + n_k}{p + n}\, B\!\left(\frac{p_k}{p_k + n_k}\right)$$

- L'Information Gain è la riduzione attesa di entropia:

$$\text{Gain}(A) = H(\text{Output}) - \text{Remainder}(A)$$

> [!example] Dominio del ristorante (AIMA)
> Sull'insieme di addestramento del ristorante, l'attributo *Patrons* ottiene $\text{Gain}(\text{Patrons}) \approx 0{,}541$ bit, mentre *Type* ha $\text{Gain}(\text{Type}) = 0$ bit: per questo *Patrons* viene scelto come radice al posto di *Type*.

Per attributi a valori reali, AIMA osserva inoltre che una relazione lineare come $y > A x + B$ definisce un confine diagonale difficile da esprimere con un albero: servirebbe impilare molti rettangoli allineati agli assi per approssimarla. Per la gestione dell'overfitting tramite *pruning* e test $\chi^2$ vedi la [[Lezione 10-Overfitting, valutazione dei classificatori e classi sbilanciate|Lezione 10]].

## Collegamenti

- [[Lezione 8-Introduzione al Machine Learning|Lezione 8]]: introduzione agli alberi di decisione, procedura di Hunt, DNF e algoritmo `LEARN-DECISION-TREE`.
- [[Lezione 10-Overfitting, valutazione dei classificatori e classi sbilanciate|Lezione 10]]: overfitting, potatura (*pruning*) e test $\chi^2$.
