# Normalizzazione - Introduzione e Dipendenze Funzionali

## Introduzione e obiettivi
La normalizzazione sviluppa una metodologia che permette di:
1. Decidere se uno schema di relazione è uno schema di relazione ben definito.
2. Qualora uno schema di relazione $R$ non soddisfi i criteri di bontà, decomporlo in $\{R_1, \dots, R_n\}$, dove:
   - ogni $R_i$ sia uno schema di relazione ben definito;
   - non vi sia perdita di informazione.

L'approccio è basato sui concetti di dipendenze funzionali.

## Dipendenze funzionali
Le dipendenze funzionali sono una generalizzazione del concetto di chiave. Esprimono vincoli sull'ammissibilità delle istanze di relazione e stabiliscono vincoli di dipendenza tra attributi: i valori di alcuni attributi determinano i valori di altri attributi nelle tuple.

*Definizione:* **Dipendenza funzionale:** dato lo schema di relazione $R$ sull'insieme di attributi $X$, si considerino $\alpha \subseteq X$ e $\beta \subseteq X$. La dipendenza funzionale $\alpha \to \beta$ vale su $R$ se, per ogni istanza $r$ di $R$, ogni coppia di tuple $t_1, t_2$ di $r$ avente gli stessi valori per gli attributi in $\alpha$ ha gli stessi valori per gli attributi in $\beta$:

$$ \alpha \to \beta \text{ vale su } R \iff \forall r \text{ istanza di } R,\; \forall t_1, t_2 \in r:\; t_1[\alpha] = t_2[\alpha] \Rightarrow t_1[\beta] = t_2[\beta] $$

*Esempio:* si consideri l'istanza di $r$ dello schema $R(A, B)$:

| A | B |
|---|---|
| 3 | 4 |
| 1 | 5 |
| 3 | 7 |

Si osserva che $A \to B$ non vale (le due tuple con $A = 3$ hanno valori diversi di $B$).

### Dipendenze funzionali e chiavi
- $K$ è superchiave per $R(X)$ sse $K \to X$.
- $K$ è chiave candidata per $R(X)$ sse:
  - $K \to X$;
  - non esiste $K' \subset K$ tale che $K' \to X$.

Le dipendenze funzionali permettono di esprimere vincoli non esprimibili tramite la nozione di chiave.

*Esempio:* dato lo schema `Vendita(nomeCliente, codiceMerce, nomeProduttore, costo)`, si desidera che valgano le dipendenze:
- `codiceMerce` $\to$ `costo`
- `codiceMerce` $\to$ `nomeProduttore`

ma non si desidera che valga:
- `codiceMerce` $\to$ `nomeCliente`

> [!info] In altre parole:
> Una dipendenza funzionale $\alpha \to \beta$ dice che, conoscendo i valori degli attributi in $\alpha$, si conosce univocamente il valore degli attributi in $\beta$: estende il concetto di chiave a sottoinsiemi di attributi che determinano altri attributi senza dover determinare l'intero schema.

## Chiusura di un insieme di dipendenze funzionali
Dato un insieme $F$ di dipendenze funzionali, vi possono essere altre dipendenze funzionali logicamente implicate da $F$ (ad esempio, se valgono $A \to B$ e $B \to C$, possiamo inferire che vale $A \to C$). L'insieme di dipendenze funzionali logicamente implicate da $F$, denotato $F^+$, è detto **chiusura** di $F$. Si può determinare $F^+$ applicando gli assiomi di Armstrong, che sono un insieme di regole di inferenza corretto (generano solo DF valide) e completo (generano tutte le DF in $F^+$).

**Assiomi di Armstrong:**
1. **Riflessività:** se $\beta \subseteq \alpha$, allora $\alpha \to \beta$
2. **Arricchimento:** se $\alpha \to \beta$, allora $\gamma\alpha \to \gamma\beta$
3. **Transitività:** se $\alpha \to \beta$ e $\beta \to \gamma$, allora $\alpha \to \gamma$

*Esempio:* $R = (A, B, C, G, H, I)$, $F = \{A \to B,\; A \to C,\; CG \to H,\; CG \to I,\; B \to H\}$. Alcuni membri di $F^+$ sono:
- $A \to H$, per transitività da $A \to B$ e $B \to H$
- $AG \to I$, arricchendo $A \to C$ con $G$ e poi utilizzando la transitività con $CG \to I$
- $CG \to HI$, per arricchimento di $CG \to I$ con $CG$ per ottenere $CG \to CGI$, arricchimento di $CG \to H$ con $I$ per ottenere $CGI \to HI$, ed infine applicazione della transitività.

### Calcolo di F⁺
Algoritmo per il calcolo della chiusura di un insieme di dipendenze funzionali $F$:

```
F⁺ ← F
repeat
   for each dipendenza funzionale f ∈ F⁺ do
       applica riflessività ed arricchimento ad f
       aggiungi ad F⁺ le dipendenze ottenute
   end for
   for each coppia di dipendenze funzionali f₁, f₂ ∈ F⁺ do
       if f₁ ed f₂ possono essere combinate usando la transitività then
           aggiungi ad F⁺ le dipendenze ottenute
       end if
   end for
until F⁺ non cambia
```

Si può velocizzare/semplificare il calcolo della chiusura di $F^+$ utilizzando ulteriori regole di inferenza:

- **Unione:** se valgono $\alpha \to \beta$ e $\alpha \to \gamma$, allora vale $\alpha \to \beta\gamma$
- **Decomposizione:** se vale $\alpha \to \beta\gamma$, allora valgono $\alpha \to \beta$ ed $\alpha \to \gamma$
- **Pseudotransitività:** se valgono $\alpha \to \gamma$ e $\gamma\beta \to \delta$, allora vale anche $\alpha\beta \to \delta$

*Esercizio:* ricavare le precedenti regole a partire dagli assiomi di Armstrong.

## Chiusura di un insieme di attributi
Dato un insieme di attributi $\alpha$, la **chiusura** di $\alpha$ rispetto ad $F$ (denotata $\alpha^+$) è l'insieme di attributi determinati funzionalmente da attributi in $\alpha$ utilizzando le dipendenze in $F$. Avremo che:

$$ \alpha \to \beta \in F^+ \iff \beta \subseteq \alpha^+ $$

**Calcolo di $\alpha^+$ rispetto ad $F$:**

```
α⁺ ← α
while ci sono cambiamenti in α⁺ do
   for each β → γ ∈ F do
       if β ⊆ α⁺ then
           α⁺ ← α⁺ ∪ γ
       end if
   end for
end while
```

*Esempio:* $R(X) = (A, B, C, G, H, I)$, ovvero $X = ABCGHI$, con $F = \{A \to B,\; A \to C,\; CG \to H,\; CG \to I,\; B \to H\}$. Calcolo di $AG^+$ rispetto ad $F$:
1. $AG^+ \leftarrow AG$
2. $AG^+ \leftarrow ABCG$ (da $A \to C$ e $A \to B$)
3. $AG^+ \leftarrow ABCGH$ (da $CG \to H$ e $CG \subseteq ABCG$)
4. $AG^+ \leftarrow ABCGHI$ (da $CG \to I$ e $CG \subseteq ABCGH$)

> [!warning] Refuso nelle slide del docente (slide 13/37):
> La slide intitola "Calcolo di $CG^+$" e omette $CG \to I$ dall'elenco di $F$, ma i 4 passi svolgono $AG^+$ usando anche $CG \to I$ (presente nella slide 9/37). Calcolando invece $CG^+$ con gli stessi assiomi si otterrebbe $CGHI$.

## Usare la chiusura di attributi
La chiusura di attributi viene sfruttata in diversi contesti:

1. Per verificare se un insieme di attributi è una superchiave: $\alpha \subseteq X$ è superchiave per $R$ sse $\alpha^+$ contiene tutti gli attributi di $R(X)$.
2. Per verificare se vale una dipendenza funzionale: per verificare se vale $\alpha \to \beta$ (ovvero se $\alpha \to \beta$ appartiene ad $F^+$) basta verificare se $\beta \subseteq \alpha^+$.
3. Calcolo della chiusura di $F$: per ogni $\gamma \subseteq X$, si calcola la chiusura $\gamma^+$ e per ogni $Y \subseteq \gamma^+$ si genera la DF $\gamma \to Y$.

> [!important] La cosa che all'esame non si può sbagliare:
> Per verificare se una dipendenza funzionale $\alpha \to \beta$ è logicamente implicata da $F$ (cioè se $\alpha \to \beta \in F^+$), basta calcolare la chiusura $\alpha^+$ rispetto ad $F$ e verificare che $\beta \subseteq \alpha^+$.
