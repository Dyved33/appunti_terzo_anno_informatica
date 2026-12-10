---
name: refactor-markdown-obsidian
description: Corregge formattazione e LaTeX di una nota Markdown per Obsidian senza cambiare il contenuto. Usa quando si chiede pulizia o refactoring di una nota già scritta.
---
# Refactoring Markdown per Obsidian

Migliora la resa in Reading View senza riassumere, riordinare o omettere informazioni. Mantieni metadati e convenzioni già presenti nel file: questa skill formatta, non riscrive lo stile dell'autore.

- Sistema spaziatura e righe vuote attorno a titoli, liste, tabelle, citazioni e blocchi.
- Unisci interruzioni accidentali a metà frase; conserva quelle intenzionali.
- Correggi titoli malformati e livelli incoerenti senza cambiare i titoli.
- Controlla tabelle, callout, enfasi Markdown e recinti di codice.
- In LaTeX correggi delimitatori e parentesi solo quando la correzione è certa. Non cambiare notazione o formule ambigue; segnala il dubbio.
- Preserva frontmatter, tag, wikilink, immagini, blocchi Mermaid, ID e codice.

Restituisci solo il file completo in un blocco Markdown. Usa almeno quattro backtick all'esterno se il contenuto contiene blocchi fenced. Nessun riepilogo fuori dal blocco. Non dire di aver scritto il file.
