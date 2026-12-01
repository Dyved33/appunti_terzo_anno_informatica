# Modello Entità-Relazioni Esteso (EER)

## Il modello EER
Il modello EER (*Enhanced-ER*, modello ER esteso) estende il [[Lezione 14-Progettazione concettuale e modello ER|modello ER]] con i concetti di sottoclassi/superclassi, ereditarietà, specializzazione e generalizzazione, permettendo una modellazione semantica dei dati più accurata.

Questi concetti sono stati sviluppati indipendentemente in altre aree dell'informatica, ad esempio la modellazione a oggetti nell'ingegneria del software e la rappresentazione della conoscenza nell'intelligenza artificiale.

<u>L'EER permette di rappresentare vincoli e proprietà che il modello ER base non può esprimere.</u>

## Sottoclassi e superclassi
I tipi di entità sono spesso organizzati in sotto-gruppi rilevanti per l'applicazione modellata. Ad esempio, le entità di tipo IMPIEGATO possono essere ulteriormente organizzate nei sotto-gruppi SEGRETARIO, INGEGNERE, … in base al tipo di lavoro.

*Definizione:* **Sottoclasse:** sotto-gruppo rilevante di un tipo di entità che rappresenta un ruolo specifico delle sue istanze (nel modello EER, ciascuno dei sotto-gruppi di IMPIEGATO).
*Definizione:* **Superclasse:** tipo di entità da cui derivano una o più sottoclassi (nell'esempio precedente, IMPIEGATO).

![[EER-PDF-11.png|800]]

## Associazione classe/sottoclasse
L'associazione tra una superclasse e una qualsiasi delle sue sottoclassi rappresenta un'**associazione classe/sottoclasse**, detta anche *IS-A Relation* (esprime il rapporto "è un tipo di"). Ad esempio, IMPIEGATO/SEGRETARIO e IMPIEGATO/TECNICO sono associazioni classe/sottoclasse.

Un'entità membro di una sottoclasse rappresenta la stessa entità del mondo reale di un certo membro della superclasse, in un ruolo specifico distinto (ad esempio, l'istanza di SEGRETARIO Mario Rossi è l'IMPIEGATO Mario Rossi).

Non vi possono essere entità che sono membri di sole sottoclassi (cioè non membri di alcuna superclasse). Un'istanza di superclasse può essere membro di un numero arbitrario di sottoclassi.

![[EER-PDF-19.png|800]]

## Ereditarietà
**Ereditarietà di attributi:** un'entità che sia membro di una sottoclasse eredita tutti gli attributi dell'istanza di entità corrispondente nella superclasse.

**Ereditarietà di associazioni:** le entità delle sottoclassi ereditano anche tutte le associazioni a cui partecipano le superclassi.

*Esempio:* SEGRETARIO (così come TECNICO ed INGEGNERE) eredita da IMPIEGATO gli attributi Nome, SSN, … Ogni istanza di SEGRETARIO avrà valori sugli attributi Nome, SSN ereditati dai valori dell'istanza corrispondente nella superclasse IMPIEGATO.

## Specializzazione
La **specializzazione** è il processo di definizione di un insieme di sottoclassi di un tipo di entità, detta superclasse, sulla base di una certa caratteristica distintiva delle istanze nella superclasse.

*Esempio:* l'insieme delle sottoclassi SEGRETARIO, INGEGNERE, TECNICO è una specializzazione della superclasse IMPIEGATO in base al tipo di lavoro.

Si possono avere diverse specializzazioni dello stesso tipo di entità in base a diverse caratteristiche distintive. Ad esempio, IMPIEGATO può essere specializzato in:
- SEGRETARIO, INGEGNERE, …, modulo il tipo di lavoro
- MANAGER per i ruoli di manager
- IMPIEGATO STIPENDIATO, IMPIEGATO A ORE in base al tipo di pagamento

## Diagrammi EER
Nei diagrammi EER, le sottoclassi che definiscono una specializzazione sono unite tramite linee rette a un cerchio rappresentante la specializzazione, collegato a sua volta alla superclasse. Il simbolo di sottoinsieme sulle linee da sottoclasse a superclasse indica la direzione dell'associazione classe/sottoclasse. Gli attributi specifici (o locali) di una sottoclasse sono posti in un ovale ed uniti al rettangolo che rappresenta la sottoclasse. Una sottoclasse può partecipare anche a tipi di relazioni specifici.

![[EER-PDF-30.png|800]]

## Generalizzazione
La **generalizzazione** è il processo di astrazione funzionalmente inverso alla specializzazione: partendo da più sottoclassi, definisce una superclasse comune. Non si adottano notazioni diagrammatiche distinte per specializzazione e generalizzazione.

![[EER-PDF-32.png|800]]

## Tipi di specializzazione/generalizzazione
Esistono due tipi di specializzazioni (o generalizzazioni):

1. **Sottoclassi definite tramite un predicato (o condizione):** definite ponendo una condizione sul valore di un certo attributo della superclasse. Esempio: se IMPIEGATO possiede l'attributo tipo lavoro, il predicato di definizione `tipo lavoro = segretario` induce la sottoclasse SEGRETARIO. Nei diagrammi EER, le sottoclassi definite da predicato possono essere rappresentate scrivendo la condizione del predicato sulla linea superclasse/sottoclasse.
2. **Sottoclassi definite dall'utente:** l'appartenenza delle istanze di entità a una sottoclasse specifica è specificata dall'utente e non è valutabile automaticamente.

![[EER-PDF-37.png|800]]

## Vincoli di disgiunzione
I vincoli di disgiunzione specificano se le sottoclassi devono essere disgiunte o possono avere istanze di entità in comune. Due tipi:

1. **Specializzazione disgiunta:** un'istanza di entità può essere membro di al più una delle sottoclassi della specializzazione. Nei diagrammi EER, si rappresenta mediante una `d` nel cerchio che indica la specializzazione.
2. **Specializzazione non disgiunta (sovrapposta / *overlapping*):** un'istanza di entità può essere membro di più sottoclassi della specializzazione. Nei diagrammi EER, si rappresenta mediante una `o` nel cerchio che indica la specializzazione.

## Vincoli di completezza
I vincoli di completezza specificano se ogni istanza della superclasse deve appartenere ad almeno una sottoclasse. Due tipi:

1. **Specializzazione totale:** ogni istanza di entità della superclasse deve essere membro di almeno una sottoclasse della specializzazione. Nei diagrammi EER, la superclasse è collegata al cerchio di specializzazione da linea doppia.
2. **Specializzazione parziale:** un'entità può non appartenere ad alcuna sottoclasse di specializzazione. Nei diagrammi EER, la superclasse è collegata al cerchio di specializzazione da linea singola.

## Combinazione di vincoli di disgiunzione e completezza
I vincoli di disgiunzione e completezza sono indipendenti. Si possono dunque avere 4 possibili vincoli sulla specializzazione:
1. disgiunta, totale
2. disgiunta, parziale
3. sovrapposta, totale
4. sovrapposta, parziale

Esempio di specializzazione parziale disgiunta (Figure 4.4, `Job_type`):

![[EER-PDF-52.png|800]]

Esempio di specializzazione totale non disgiunta (Figure 4.5, `MANUFACTURED_PART` e `PURCHASED_PART`):

![[EER-PDF-53.png|800]]

## Gerarchie e reticoli di specializzazione/generalizzazione
Una sottoclasse può essere a sua volta specializzata. Il processo iterato di specializzazione porta alla generazione di:

1. **Gerarchie di specializzazione (alberi):** ogni sottoclasse ha una ed una sola superclasse (ereditarietà singola).
2. **Reticoli di specializzazione:** una sottoclasse può essere sottoclasse di più di una superclasse (ereditarietà multipla).

Esempio di reticolo di specializzazione con sottoclasse condivisa `ENGINEERING_MANAGER` (Figure 4.6):

![[EER-PDF-58.png|800]]

## Esempio: progettazione concettuale BD UNIVERSITA con diagrammi EER
**Requisiti BD UNIVERSITA:**
- Si tiene traccia di 3 tipologie di persone: impiegati, ex-allievi, studenti.
- Una persona può appartenere a 1, 2, o tutte 3 le categorie sopra, ed è individuata da nome, SSN, sesso, indirizzo e data di nascita.
- Ciascun impiegato ha uno stipendio ed esistono tre tipi di impiegato: corpo docente, personale di supporto e assistente studenti. Ogni impiegato appartiene ad esattamente una di queste categorie.
- Per ogni ex-allievo si tiene traccia di ciascun titolo di studio conseguito (denominazione titolo, anno, disciplina).
- Tutti gli studenti hanno una disciplina di specializzazione.
- Ogni insegnante del corpo docente è caratterizzato da una fascia, mentre ogni membro del personale di supporto è caratterizzato da una posizione.
- Un assistente studenti viene ulteriormente classificato in modo esclusivo come assistente di ricerca oppure come assistente di didattica e la percentuale di tempo dedicata al lavoro viene memorizzata nella BD.
- Per gli assistenti di ricerca (risp. didattica) viene specificato il progetto di ricerca (risp. insegnamento corrente).

![[EER-PDF-67.png|800]]
