// popola il <tbody> della tabella #tab-carrello, gestisce la rimozione delle singole righe e ricalcola il totale complessivo (#totale) senza ricaricare la pagina.

window.onload = function () {

    // DA FARE: leggere il carrello salvato.
    // Nella proposta il carrello ({ id, quantita } per ogni prodotto) sta in localStorage,
    // che non è negli esercizi. Per ogni articolo andranno chiesti titolo e prezzo
    // al server (GET /api/products/:id) e poi chiamata aggiungiRiga.
    const carrello = [];

    // Genera una riga <tr> per ciascun articolo presente e calcola il totale iniziale
    carrello.forEach(articolo => aggiungiRiga(articolo));
    aggiornaTotale();

};


// [CORSO] esercitazione 4 (script3.js): nuova riga di tabella con createElement, textContent, appendChild.
// [MIO] celle del carrello (prodotto, prezzo, quantità, subtotale) e pulsante "Rimuovi"
// articolo = { id, titolo, prezzo, quantita }
// Costruisce una riga di 5 celle dentro #tab-carrello tbody e aggancia il pulsante di rimozione.
function aggiungiRiga(articolo) {
    const table = document.querySelector("#tab-carrello tbody");
    const newRow = document.createElement("tr");

    // Cella 1: nome del prodotto
    const cell1 = document.createElement("td");
    cell1.textContent = articolo.titolo;
    newRow.appendChild(cell1);

    // Cella 2: prezzo unitario
    const cell2 = document.createElement("td");
    cell2.textContent = articolo.prezzo + " €";
    newRow.appendChild(cell2);

    // Cella 3: quantità selezionata
    const cell3 = document.createElement("td");
    cell3.textContent = articolo.quantita;
    // DA FARE: input number per cambiare la quantità (max = scorta), con evento "change"
    newRow.appendChild(cell3);

    // Cella 4: subtotale della riga; la classe "subtotale" permette a aggiornaTotale() di raccoglierlo
    const cell4 = document.createElement("td");
    cell4.classList.add("subtotale");
    cell4.textContent = (articolo.prezzo * articolo.quantita).toFixed(2);// per mantenere fisso il numero di cifre decimali
    newRow.appendChild(cell4);

    // Cella 5: al click rimuove subito il <tr> dalla tabella e aggiorna il totale
    const cell5 = document.createElement("td");
    const rimuovi = document.createElement("button");
    rimuovi.textContent = "Rimuovi";
    rimuovi.addEventListener("click", () => {
        table.removeChild(newRow);
        // DA FARE: togliere l'articolo anche dal carrello salvato
        aggiornaTotale();
    });
    cell5.appendChild(rimuovi);
    newRow.appendChild(cell5);

    table.appendChild(newRow);
}

// legge direttamente dal DOM tutte le celle .subtotale rimaste
function aggiornaTotale() {
    const subtotali = document.querySelectorAll("#tab-carrello .subtotale");
    let totale = 0;
    subtotali.forEach(cella => {
        totale += parseFloat(cella.textContent);// converte stringa in numero decimale
    });
    document.getElementById("totale").textContent = totale.toFixed(2);
}
