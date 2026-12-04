# Normalizzazione - Qualita' della Progettazione e BCNF

## Parte 1 - Qualita' della progettazione di schemi relazionali

A partire da questa lezione si sviluppano opportune misure di adeguatezza o "bonta'" per valutare la qualita' della progettazione di schemi relazionali. La qualita' di una BD relazionale si puo' esaminare rispetto a due livelli:

1. livello logico (o concettuale)
2. livello d'implementazione (o fisico)

Si vedono prima alcune misure informali di qualita' degli schemi relazionali, poi si introducono concetti formali e una teoria per definire piu' precisamente i concetti di buona/cattiva qualita' di un singolo schema di relazione.

### Misure informali di qualita'

Si analizzano quattro misure informali di qualita' per la progettazione di uno schema di relazione:

1. semantica degli attributi
2. riduzione dei valori ridondanti nelle tuple
3. riduzione del numero di valori nulli nelle tuple
4. impossibilita' di generare tuple spurie

**Semantica degli attributi:**

Il progetto di uno schema di relazione e' tanto migliore quanto piu' facile e' spiegare la semantica della relazione. La facilita' con cui si puo' spiegare il significato degli attributi di una relazione e' una misura informale di buona progettazione.

Si progetta lo schema di relazione in modo che sia semplice spiegarne il significato. Non si uniscono attributi provenienti da piu' tipi di entita' o tipi di associazione in un'unica relazione, cioe' genera solitamente ambigita' semantiche.

> [!example]
> Schemi di relazione buoni rispetto alla semantica chiara sono ad esempio EMPLOYEE e DEPARTMENT, tenuti separati.
>
> ![[chap10-slide-28|500]]

> [!example]
> Uno schema mediocre, che viola la linea guida mischiando attributi provenienti da entita' distinte del mondo reale, e' ad esempio EMP_DEPT (impiegato e dipartimento nella stessa relazione).
>
> ![[chap10-slide-29|500]]

**Riduzione dei valori ridondanti nelle tuple:**

Oltre ad introdurre ambigita' semantiche, raggruppare attributi legati ad entita'/associazioni distinte del mondo reale causa i seguenti problemi:

- informazione memorizzata in modo ridondante
- spreco di spazio
- anomalie di aggiornamento

Le anomalie di aggiornamento si declinano in:

- anomalie di inserimento
- anomalie di cancellazione
- anomalie di modifica

**Esempio (ridondanze ed anomalie).** Nella relazione EMP_DEPT, i valori degli attributi che riguardano uno specifico dipartimento sono ripetuti per ogni impiegato che lavora in quel dipartimento.

> [!example] EMP_DEPT con valori del dipartimento ripetuti per ogni impiegato:
> ![[chap10-slide-29|500]]

**Anomalia di inserimento.** Per inserire una nuova tupla di impiegato afferente al dipartimento 5 in EMP_DEPT bisogna inserire valori degli attributi del dipartimento 5 consistenti con i valori del dipartimento 5 nelle altre tuple. In caso contrario si genera un'anomalia di inserimento. Come si inserisce un nuovo dipartimento senza impiegati? Il solo modo e' porre valori nulli negli attributi relativi all'impiegato. Problema: SSN e' la chiave primaria di EMP_DEPT (ogni tupla rappresenta un impiegato, non un dipartimento); quando viene assegnato il primo impiegato al dipartimento, non si ha piu' bisogno della tupla con valori nulli.

**Anomalia di cancellazione.** Se si cancella una tupla da EMP_DEPT che e' l'ultimo impiegato di un dipartimento, l'informazione riguardante quel dipartimento non e' piu' presente nella BD.

**Anomalia di modifica.** Se si cambia il valore di un attributo di un particolare dipartimento (ad esempio il direttore del dipartimento 5), occorre aggiornare le tuple di tutti gli impiegati afferenti a tale dipartimento.

> [!info] In altre parole:
> Gli schemi di relazione si progettano in modo che non siano presenti anomalie di inserimento, cancellazione o modifica. Se sono presenti, si rilevano chiaramente e ci si assicura che i programmi che aggiornano la BD operino correttamente.

**Riduzione dei valori nulli nelle tuple:**

I valori nulli causano:

- spreco di spazio
- problemi di comprensione del significato degli attributi e di specificazione delle operazioni di JOIN e di aggregazione
- valori nulli con piu' interpretazioni (attributo non pertinente / sconosciuto / noto ma assente)
- join interno ed esterno che danno risultati diversi quando sono coinvolti valori nulli

Esistono criteri contrapposti: utilizzo efficiente dello spazio vs volonta' di evitare operazioni di join.

**Esempio.** Se solo il 10% degli impiegati ha un ufficio personale, non c'e' ragione di includere un attributo NUMERO_UFFICIO nella relazione IMPIEGATO.

> [!info] Criteri:
> Per quanto possibile, si evita di porre in una relazione attributi i cui valori possono essere frequentemente nulli. Se i valori nulli sono inevitabili, ci si assicura che si presentino solo in casi eccezionali e non riguardino la maggioranza delle tuple.

**Impossibilita' di generare tuple spurie:**

La decomposizione di EMP_PROJ in EMP_LOCS e EMP_PROJ1 produce effetti indesiderati perché, quando si uniscono le due relazioni usando il JOIN NATURALE, non si ottiene l'informazione originale corretta. Il natural join produce molte piu' tuple rispetto alla popolazione originale di EMP_PROJ. Le tuple aggiuntive, non presenti in EMP_PROJ, sono dette **tuple spurie**.

Cioe' si verifica perché l'attributo che collega EMP_LOCS e EMP_PROJ1 non e' ne' una chiave primaria ne' una chiave esterna in nessuna delle due relazioni.

> [!example] Decomposizione EMP_PROJ in EMP_LOCS e EMP_PROJ1 e risultato del natural join con tuple spurie:
> ![[chap10-slide-51|500]]
> ![[chap10-slide-57|500]]

> [!warning] Attenzione:
> Si progettino schemi di relazione in modo che possano essere riuniti tramite JOIN con condizioni di uguaglianza su attributi che sono chiavi primarie o chiavi esterne, garantendo che non vengano generate tuple spurie. Si evitino relazioni che contengono attributi corrispondenti che non siano combinazioni (chiave esterna, chiave primaria), perché l'esecuzione di join su questi attributi puo' generare tuple spurie.

### Sommario Parte 1

Si sono esaminate informalmente situazioni che portano a schemi di relazione problematici, proponendo quattro linee di guida per un buon progetto relazionale. I problemi evidenziati sono:

- anomalie che richiedono lavoro aggiuntivo durante l'inserimento o la modifica di una relazione, e che determinano una perdita accidentale di informazione durante una cancellazione;
- perdita di spazio di memoria a causa di valori nulli e difficolta' di eseguire operazioni di aggregazione e join;
- generazione di dati non validi e spuri durante i join su relazioni unite in modo improprio.

Nelle prossime puntate si presentano concetti formali e una teoria per definire piu' precisamente i concetti di buona/cattiva qualita' degli schemi relazionali: il concetto di dipendenza funzionale, le tre forme normali e la forma normale di Boyce e Codd (BCNF), e ulteriori forme normali basate su dipendenze multivalore e dipendenze di join.

---

## Parte 2 - Forme normali e BCNF

### Forme normali basate sulle dipendenze funzionali

La normalizzazione introduce le **forme normali**, proprieta' di uno schema di relazione che escludono certe anomalie (ridondanza, anomalie di inserimento, cancellazione e aggiornamento). Le forme normali basate sulle dipendenze funzionali si fondano sull'idea che gli attributi di una relazione debbano dipendere *tutta* dalla chiave, *niente* dalla chiave e *solo* dalla chiave.

La prima forma normale in questa famiglia, piu' restrittiva della 3FN, e' la **Boyce-Codd Normal Form (BCNF)**.

*Definizione:* **Boyce-Codd Normal Form (BCNF):** uno schema di relazione $R(X)$ e' in BCNF rispetto a un insieme $F$ di dipendenze funzionali se, per ogni dipendenza in $F^+$ della forma $\alpha \to \beta$ con $\alpha \subseteq X$ e $\beta \subseteq X$, vale almeno una delle due condizioni seguenti:

1. $\alpha \to \beta$ e' banale (ovvero $\beta \subseteq \alpha$);
2. $\alpha$ e' superchiave di $R(X)$.

$$ \forall \alpha \to \beta \in F^+:\quad (\beta \subseteq \alpha) \lor (\alpha \text{ e' superchiave di } R) $$

In altre parole: l'unico modo lecito perche' un insieme di attributi determini un altro insieme e' che il primo sia una superchiave (salvo i casi banali in cui il determinato e' gia' contenuto nel determinante).

### Esempio

Si consideri lo schema $R(A, B, C)$ con l'insieme di dipendenze funzionali $F = \{A \to B,\; B \to C\}$.

- $A \to B$ e $B \to C$ implicano, per transitività, $A \to C$.
- Quindi $A^+ = ABC$, cioè $A$ determina tutti gli attributi: **$A$ è chiave** (ed è superchiave).
- La DF $B \to C$ è non banale ($C \not\subseteq B$), ma **$B$ non è superchiave** (da $B$ si ottiene solo $C$, non $A$).

Quindi $R$ **non è in BCNF**, a causa della DF $B \to C$.

**Decomposizione:**

Si decompone $R$ in:

- $R_1(A, B)$ con le DF che vi ricadono
- $R_2(B, C)$ con le DF che vi ricadono

Entrambe le relazioni sono in BCNF, la decomposizione è **senza perdite di informazione** e **preserva le dipendenze funzionali**.

> [!example]
> | A | B | C |
> |---|---|---|
> | a1 | b1 | c1 |
> | a2 | b1 | c1 |
>
> L'istanza rispetta entrambe le dipendenze: ogni valore di $A$ determina un solo $B$ e ogni valore di $B$ determina un solo $C$. Poiché $B$ non è chiave, la coppia $B,C$ si ripete quando più valori di $A$ sono associati allo stesso $B$.

### Algoritmo di decomposizione in BCNF

Si parte dal risultato contenente l'unica relazione $R$ e si ripete finché tutte le relazioni sono in BCNF.

```
result ← {R};
done ← false
while not done do
   se esiste S ∈ result non in BCNF then
      si determini una DF α → β su S che violi la BCNF
      result ← (result \ S) ∪ {(S − β)} ∪ {(αβ)}
   else
      done ← true
   end if
end while
```

> [!example] Algoritmo di decomposizione in BCNF:

A ogni passo, una relazione $S$ che viola la BCNF viene spezzettata in:

- $S - \beta$ (gli attributi di $S$ tolti quelli determinati da $\alpha$);
- $\alpha\beta$ (il determinante più ciò che determina).

Il ciclo termina quando ogni relazione nel risultato è in BCNF.

> [!info] In altre parole:
> L'algoritmo individua la DF "colpevole" (un determinante che non è superchiave) e usa quel determinante come chiave di una nuova relazione, separando ciò che è determinato da ciò che determina. Si ripete finché non restano relazioni in violazione.

### Test per BCNF

Per verificare se una DF non banale $\alpha \to \beta$ causa una violazione della BCNF su uno schema $R$, si calcola la chiusura $\alpha^+$ e si verifica se include tutti gli attributi di $R$, ovvero se $\alpha$ è superchiave di $R$.

**Test semplificato (sull'insieme originale $F$):**

Per verificare se uno schema $R(F)$ è in BCNF, è sufficiente controllare solo le dipendenze in $F$, non tutte quelle di $F^+$: se nessuna DF in $F$ causa una violazione della BCNF, allora nessuna delle dipendenze in $F^+$ la causa.

> [!warning] Attenzione:
> Usare solo $F$ è **scorretto** quando si testa una relazione $R_j$ che fa parte di una decomposizione di $R$. Alcune dipendenze di $F^+$ potrebbero avere attributi tutti in $R_j$ anche se nessuna DF in $F$ li ha tutti in $R_j$.

**Esempio del problema sulle decomposizioni:**

Si consideri $R(A, B, C, D)$ con $F = \{A \to B,\; B \to C\}$, decomposta in $R_1(A, B)$ e $R_2(A, C, D)$.

Nessuna DF in $F$ contiene solo attributi di $R_2 = (A, C, D)$, eppure la DF $A \to C$ appartiene a $F^+$ (per transitività da $A \to B$ e $B \to C$) e mostra che $R_2$ non è in BCNF.

**Test sulle relazioni di una decomposizione:**

Per verificare se uno schema $R_j$ di una decomposizione di $R$ è in BCNF si può procedere in uno di questi due modi:

1. Verificare se $R_j$ è in BCNF rispetto alla **restrizione di $F^+$ su $R_j$**, cioè considerando tutte le dipendenze funzionali di $F^+$ che contengono solo attributi di $R_j$.

2. Oppure effettuare sull'insieme $F$ il seguente test: per ogni insieme di attributi $\alpha \subseteq R_j$, verificare che $\alpha^+$ non includa attributi di $R_j \setminus \alpha$, oppure includa tutti gli attributi di $R_j$.

Se la condizione è violata da qualche $\alpha \to \beta \in F$, si dimostra che la DF $\alpha \to (\alpha^+ \setminus \alpha)$ certifica che $R_j$ viola la BCNF. Dipendenze di questo tipo verranno poi usate per decomporre ulteriormente $R_j$.
