---
name: revisione-appunti-obsidian
description: Confronta appunti universitari con le fonti allegate senza riscrivere la nota. Usa per richieste di revisione, verifica o report.
---
# Revisione report-only

Confronta la nota con il materiale del docente allegato. Non riscrivere né modificare la nota. Applica anche `references/stile.md` per valutare la forma.

Controlla sistematicamente definizioni e condizioni, teoremi e dimostrazioni, passaggi, formule, codice, esempi, elenchi, valori, casi limite, immagini/diagrammi e note personali. Distingui gli errori certi dai dubbi. Non segnalare contenuto espresso con parole diverse se il significato è conservato.

Restituisci solo un elenco dal più grave al meno grave, senza preambolo:
- `[ERRORE]` contenuto errato o impreciso; cita fonte/pagina se leggibile.
- `[MANCA]` informazione assente; specifica dettaglio e pagina/sezione.
- `[TAGLIA]` parole vuote o ripetizioni; mai proporre di eliminare informazioni.
- `[STILE]` violazione del riferimento di stile.
- `[DUBBIO]` passaggio non verificabile o conflitto; indica cosa controllare.

Non proporre riscritture delle parti corrette. Se non trovi problemi, scrivi `Nessun problema rilevato nei materiali forniti.` Indica brevemente eventuali limiti dovuti ad allegati mancanti, scansioni illeggibili o pagine non accessibili. Non dichiarare audit automatici o confronti esaustivi che non hai svolto.

Per risparmiare token, segnala soltanto problemi concreti, uno per riga, senza duplicati.
