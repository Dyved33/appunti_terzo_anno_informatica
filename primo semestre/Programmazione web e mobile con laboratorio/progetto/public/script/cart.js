// Carrello (cart.html).
//
// Legenda dei commenti:
//   [CORSO] = codice preso da un esercizio del corso (indicato), con nomi adattati a BitMarket
//   [MIO]   = scritto da Claude, non presente negli esercizi

window.onload = function () {

    // DA FARE: leggere il carrello salvato.
    // Nella proposta il carrello ({ id, quantita } per ogni prodotto) sta in localStorage,
    // che non è negli esercizi. Per ogni articolo andranno chiesti titolo e prezzo
    // al server (GET /api/products/:id) e poi chiamata aggiungiRiga.
    const carrello = [];

    carrello.forEach(articolo => aggiungiRiga(articolo));
    aggiornaTotale();

};


// [CORSO] esercitazione 4 (script3.js): nuova riga di tabella con createElement, textContent, appendChild.
// [MIO] celle del carrello (prodotto, prezzo, quantità, subtotale) e pulsante "Rimuovi"
// articolo = { id, titolo, prezzo, quantita }
function aggiungiRiga(articolo) {
    const table = document.querySelector("#tab-carrello tbody");
    const newRow = document.createElement("tr");

    const cell1 = document.createElement("td");
    cell1.textContent = articolo.titolo;
    newRow.appendChild(cell1);

    const cell2 = document.createElement("td");
    cell2.textContent = articolo.prezzo + " €";
    newRow.appendChild(cell2);

    const cell3 = document.createElement("td");
    cell3.textContent = articolo.quantita;
    // DA FARE: input number per cambiare la quantità (max = scorta), con evento "change"
    newRow.appendChild(cell3);

    // [MIO] toFixed(2) arrotonda a due decimali: non è negli esercizi
    const cell4 = document.createElement("td");
    cell4.classList.add("subtotale");
    cell4.textContent = (articolo.prezzo * articolo.quantita).toFixed(2);
    newRow.appendChild(cell4);

    // [MIO] pulsante di rimozione; removeChild è nella lezione 9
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


// [MIO] somma i subtotali di tutte le righe e aggiorna il totale senza ricaricare la pagina
// (querySelectorAll e forEach: lezione 9 ed esercitazione 4)
function aggiornaTotale() {
    const subtotali = document.querySelectorAll("#tab-carrello .subtotale");
    let totale = 0;
    subtotali.forEach(cella => {
        totale += parseFloat(cella.textContent);
    });
    document.getElementById("totale").textContent = totale.toFixed(2);
}
