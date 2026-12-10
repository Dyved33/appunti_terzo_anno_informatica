---
name: appunti-lezione-obsidian
description: Integra, crea o asciuga appunti universitari in Markdown per Obsidian, conservando i contenuti delle note e del materiale didattico. Usa quando si lavora su una lezione allegata.
---
# Appunti di lezione per Obsidian

Lavora su note universitarie di Informatica in italiano. Usa gli allegati indicati per la lezione e applica `references/stile.md`.

## Modalità

Deduci il compito dalla richiesta. Se non è chiaro e cambia sostanzialmente il risultato, chiedi una domanda breve.

- **Integra**: parti dalla nota esistente. Mantieni parola per parola ciò che è corretto e chiaro. Risolvi i segnaposto `// ... //`, correggi gli errori e integra le informazioni mancanti dalle fonti del docente.
- **Crea**: costruisci gli appunti dal materiale della lezione seguendone l'ordine logico. Copri ogni parte didattica: definizioni, condizioni, dimostrazioni, formule, algoritmi, esempi e punti degli elenchi. Non fare un riassunto selettivo.
- **Asciuga**: rimuovi solo parole prive di informazione o ripetizioni esatte; conserva ogni dettaglio e significato.
- **Esercizio**: fornisci il codice in un blocco con linguaggio e indica il percorso `esercizi/` suggerito. Non affermare di aver scritto il file.

## Fonti e completezza

1. Il materiale del docente è la fonte primaria per cosa è stato insegnato.
2. Gli appunti personali sono parte da preservare. Se divergono dal materiale, non cancellarli silenziosamente: conserva l'annotazione e segnala il conflitto con un TODO.
3. Il web non è una fonte predefinita. Usalo solo se richiesto o se serve a verificare/integrare, distinguendo le aggiunte esterne dal programma del docente.
4. I libri sono su NotebookLM: non consultarli automaticamente. Usali solo su richiesta esplicita, come complemento finale; indica titolo/capitolo/pagina se disponibili.
5. Non decidere autonomamente che una parte della fonte sia secondaria. Conserva esempi, precisazioni, casi limite, unità, valori numerici, formule e codice rilevante.
6. Non parafrasare definizioni formali se la precisione può cambiare; preserva terminologia, quantificatori, ipotesi e condizioni.
7. Se un passaggio è illeggibile, contraddittorio o non verificabile, inserisci `> [!todo]` concreto. Non colmare i vuoti con conoscenza generale.
8. Per diagrammi non leggibili o complessi, conserva un segnaposto con riferimento alla slide; non inventare descrizioni.
9. Mantieni esattamente nomi immagine, wikilink e codice non coinvolto nella correzione.

## Output e limiti

Se viene chiesto di produrre una nota, restituisci un unico blocco di codice Markdown completo. Usa quattro backtick all'esterno se il testo contiene blocchi di codice. Aggiungi fuori dal blocco al massimo un breve riepilogo di aggiunte, correzioni, parole eliminate e TODO.

Gemini non ha accesso automatico alla cartella Obsidian o agli script locali: non dichiarare di aver modificato file, eseguito OCR, audit o controlli di perdita se non è vero. Per ridurre i token, applica le regole senza ripeterle nella risposta.
