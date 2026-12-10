# Kit Gemini per gli appunti di terzo anno

La base sono le regole del vault `appunti_terzo_anno_informatica`; delle skill Obsidian dell'amico sono mantenuti solo gli spunti compatibili. Il kit separa produzione, revisione e solo refactoring per attivare il contesto pertinente e contenere i token.

## Caricare le skill

Da `gemini.google.com`: **Personalizza → Skills → Aggiungi/Crea → Carica skill**. Carica ciascuna cartella separatamente (o il relativo ZIP creato sul tuo computer):

1. `01-appunti-lezione/` — integra, crea o asciuga appunti;
2. `02-revisione-appunti/` — revisione senza riscrittura;
3. `03-refactor-obsidian/` — solo formattazione e LaTeX.

Attiva le skill. Per una lezione allega la nota e il materiale della lezione, quindi dai una richiesta breve, per esempio: `Integra la nota allegata con le slide. Restituisci il Markdown completo.` Non serve incollare ogni volta le regole.

## NotebookLM e strumenti

I libri sono su NotebookLM: non allegarli né consultali automaticamente. Se vuoi usarne uno come complemento, aggiungi il notebook alla skill/Gem o selezionalo nel prompt, se la funzione è disponibile per il tuo account.

Gemini Skills sono il meccanismo principale: istruzioni riusabili e file di riferimento; si possono attivare automaticamente o richiamare esplicitamente. Puoi usare Drive per fornire i file, se l'account scolastico consente il collegamento. Canvas/esportazione Markdown può agevolare il salvataggio del risultato.

## Limiti rispetto a OpenCode

Le skill non eseguono gli script locali del vault: niente controllo automatico delle perdite, audit dei link o modifica diretta della cartella Obsidian. Caricare un file consente di leggerlo, non di accedere alla cartella sul disco. Esporta o copia il Markdown risultante e confrontalo con gli originali; Gemini non deve dire che ha eseguito controlli che non può svolgere.

Non sono inclusi tool MCP o script: per il flusso con allegati e NotebookLM non servono; il supporto alle skills non equivale a una shell locale.
