// popola il <tbody> della tabella #tab-carrello, gestisce la rimozione delle singole righe e ricalcola il totale complessivo (#totale) senza ricaricare la pagina.
// Sta in /private/: il server la serve solo dopo la verifica del cookie JWT (authenticateToken), altrimenti rimanda ad account.html.
// leggiCarrello, rimuoviDalCarrello, aggiornaQuantitaCarrello e salvaCarrello sono in /script/localStorage.js, incluso prima di questo file.

// [MIO] stesso Web Worker del catalogo, caricato con percorso assoluto perché la pagina è in /private/
let worker;

window.onload = async function () {

    // [MIO] localStorage contiene solo { id, quantita }: titolo, prezzo e scorta li chiedo al server
    const carrello = leggiCarrello();

    if (carrello.length == 0) {
        mostraCarrelloVuoto();
        return;
    }

    // [MIO] percorso assoluto: la pagina è in /private/, quindi "script/worker.js" cercherebbe in /private/script/
    worker = new Worker("/script/worker.js");
    worker.onmessage = function (e) {
        document.getElementById("totale").textContent = e.data;
    };
    worker.onerror = function (err) {
        console.error("Errore nel Web Worker:", err);
    };

    const messaggio = document.getElementById("messaggio");
    let rimossi = false;// diventa true se un prodotto del carrello non esiste più nel DB
    let ridotti = false;// diventa true se la scorta è scesa sotto la quantità salvata nel carrello

    // ciclo for con await (e non forEach) così le righe arrivano nello stesso ordine del carrello
    for (let i = 0; i < carrello.length; i++) {
        try {
            const res = await fetch("/api/products/" + carrello[i].id);
            const data = await res.json();

            if (!res.ok) {// 400 o 404: il prodotto non esiste più, lo tolgo anche da localStorage
                rimuoviDalCarrello(carrello[i].id);
                rimossi = true;
                continue;// passa all'articolo successivo
            }

            let quantita = carrello[i].quantita;
            if (data.prodotto.scorta > 0 && quantita > data.prodotto.scorta) {
                quantita = data.prodotto.scorta;
                aggiornaQuantitaCarrello(carrello[i].id, quantita);
                ridotti = true;
            }

            aggiungiRiga({
                id: carrello[i].id,
                titolo: data.prodotto.titolo,
                prezzo: parseFloat(data.prodotto.prezzo),// mysql2 restituisce i DECIMAL come stringhe
                quantita: quantita,
                scorta: data.prodotto.scorta
            });
        }
        catch (err) {
            console.error("Errore:", err);
            messaggio.textContent = "Errore nella comunicazione con il server.";
        }
    }

    if (rimossi && ridotti) {
        messaggio.textContent = "Alcuni prodotti sono stati tolti dal carrello e alcune quantità sono state ridotte alla disponibilità attuale.";
    }
    else if (rimossi) {
        messaggio.textContent = "Alcuni prodotti non sono più disponibili e sono stati tolti dal carrello.";
    }
    else if (ridotti) {
        messaggio.textContent = "Alcune quantità sono state ridotte alla disponibilità attuale.";
    }

    // se tutti i prodotti sono stati tolti, la tabella è rimasta vuota
    if (document.querySelectorAll("#tab-carrello tbody tr").length == 0) {
        mostraCarrelloVuoto();
        return;
    }

    aggiornaTotale();
};

// [MIO] carrello vuoto: messaggio al posto di tabella, totale e pulsante del checkout
// (la classe "nascosto" ha display: none in style.css)
function mostraCarrelloVuoto() {
    document.getElementById("messaggio").textContent = "Il carrello è vuoto.";
    document.getElementById("tab-carrello").classList.add("nascosto");
    document.getElementById("riga-totale").classList.add("nascosto");
    document.getElementById("vai-checkout").classList.add("nascosto");
}

// Costruisce una riga di 5 celle dentro #tab-carrello tbody e aggancia il pulsante di rimozione.
// articolo = { id, titolo, prezzo, quantita, scorta }
function aggiungiRiga(articolo) {
    const table = document.querySelector("#tab-carrello tbody");
    const newRow = document.createElement("tr");

    // Cella 1: nome del prodotto
    const cell1 = document.createElement("td");
    cell1.textContent = articolo.titolo;
    newRow.appendChild(cell1);

    // Cella 2: prezzo unitario
    const cell2 = document.createElement("td");
    cell2.textContent = articolo.prezzo.toFixed(2) + " €";
    newRow.appendChild(cell2);

    // Cella 3: input per cambiare la quantità (max = scorta), oppure "Esaurito" se la scorta è scesa a 0
    const cell3 = document.createElement("td");

    // Cella 4: subtotale della riga; la classe "subtotale" permette a aggiornaTotale() di raccoglierlo
    // (creata prima del listener change così può essere aggiornata al cambio di quantità)
    const cell4 = document.createElement("td");
    cell4.classList.add("subtotale");
    cell4.textContent = (articolo.prezzo * articolo.quantita).toFixed(2);// per mantenere fisso il numero di cifre decimali

    if (articolo.scorta <= 0) {
        // evita un <input min="1" max="0"> non valido se il prodotto si è esaurito dopo l'aggiunta
        cell3.textContent = "Esaurito";
    }
    else {
        const inputQuantita = document.createElement("input");
        inputQuantita.type = "number";
        inputQuantita.min = 1;
        inputQuantita.max = articolo.scorta;
        inputQuantita.value = articolo.quantita;
        inputQuantita.setAttribute("aria-label", "Quantità per " + articolo.titolo);

        // [MIO] al cambio aggiorna subtotale, totale complessivo e localStorage
        inputQuantita.addEventListener("change", () => {
            let nuovaQuantita = Number(inputQuantita.value);
            const messaggio = document.getElementById("messaggio");

            if (!Number.isInteger(nuovaQuantita) || nuovaQuantita < 1) {
                nuovaQuantita = 1;
                inputQuantita.value = 1;
                messaggio.textContent = "Quantità minima consentita: 1.";
            }
            else if (nuovaQuantita > articolo.scorta) {
                nuovaQuantita = articolo.scorta;
                inputQuantita.value = articolo.scorta;
                messaggio.textContent = "Disponibilità massima per " + articolo.titolo + ": " + articolo.scorta + ".";
            }
            else {
                messaggio.textContent = "";
            }

            cell4.textContent = (articolo.prezzo * nuovaQuantita).toFixed(2);
            aggiornaQuantitaCarrello(articolo.id, nuovaQuantita);
            aggiornaTotale();
        });

        cell3.appendChild(inputQuantita);
    }

    newRow.appendChild(cell3);
    newRow.appendChild(cell4);

    // Cella 5: al click rimuove la riga dalla tabella e l'articolo da localStorage, poi aggiorna il totale
    const cell5 = document.createElement("td");
    const rimuovi = document.createElement("button");
    rimuovi.textContent = "Rimuovi";
    rimuovi.addEventListener("click", () => {
        table.removeChild(newRow);
        rimuoviDalCarrello(articolo.id);// senza questo l'articolo ricomparirebbe al prossimo caricamento
        aggiornaTotale();

        if (table.children.length == 0) {// era l'ultima riga
            mostraCarrelloVuoto();
        }
    });
    cell5.appendChild(rimuovi);
    newRow.appendChild(cell5);

    table.appendChild(newRow);
}

// [MIO] legge dal DOM i valori delle celle .subtotale rimaste e invia l'array al Web Worker:
// il worker non vede il DOM, quindi la somma viene fatta lì e poi scritta in #totale da worker.onmessage
function aggiornaTotale() {
    const celle = document.querySelectorAll("#tab-carrello .subtotale");
    const subtotali = [];
    celle.forEach(cella => {
        subtotali.push(parseFloat(cella.textContent));// converte stringa in numero decimale
    });
    worker.postMessage({ azione: "calcolaTotale", subtotali });
}
