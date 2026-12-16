// Catalogo (index.html).
//
// Legenda dei commenti:
//   [CORSO] = codice preso da un esercizio del corso (indicato), con nomi adattati a BitMarket
//   [MIO]   = scritto da Claude, non presente negli esercizi

// [CORSO] esempio_form lezione 14: window.onload, submit del form con preventDefault
window.onload = function () {

    const form = document.getElementById("filtri");

    // [MIO] al caricamento mostro tutto il catalogo
    caricaProdotti("/api/products");

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const categoria = document.getElementById("categoria").value;
        const condizione = document.getElementById("condizione").value;
        const maxPrezzo = document.getElementById("maxPrezzo").value;

        // [MIO] costruisco l'URL con i soli filtri compilati
        // (il server li legge con req.query, come nell'esercizio 2 della lezione 15)
        let url = "/api/products?";
        if (categoria !== "") {
            url += "categoria=" + categoria + "&";
        }
        if (condizione !== "") {
            url += "condizione=" + condizione + "&";
        }
        if (maxPrezzo !== "") {
            url += "maxPrezzo=" + maxPrezzo;
        }

        // DA FARE: la ricerca testuale (campo #ricerca) e l'ordinamento, che nella proposta
        // sono fatti dal Web Worker (lezione 17, non presente negli esercizi)
        caricaProdotti(url);
    });

};


// [CORSO] lezione 15, esercizio 1 (bottone "Lista utenti"): fetch, controllo response.ok,
//         svuotamento della lista e forEach con createElement/appendChild.
// [MIO] messaggi per catalogo vuoto ed errore, uso di creaScheda
async function caricaProdotti(url) {
    const catalogo = document.getElementById("catalogo");
    const messaggio = document.getElementById("messaggio");

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("Errore nel recupero dei prodotti");
        }
        const data = await response.json();

        catalogo.textContent = "";
        messaggio.textContent = "";

        if (data.prodotti.length == 0) {
            messaggio.textContent = "Nessun prodotto trovato.";
            return;
        }

        data.prodotti.forEach(prodotto => {
            catalogo.appendChild(creaScheda(prodotto));
        });
    }
    catch (error) {
        console.error("Errore:", error);
        messaggio.textContent = "Errore nella comunicazione con il server.";
    }
}


// [MIO] crea la scheda di un prodotto.
// Stesso metodo di script3.js dell'esercitazione 4 (createElement, textContent, appendChild);
// textContent e non innerHTML per evitare XSS (lezione 9). classList.add: esercitazione 4 (script1.js)
function creaScheda(prodotto) {
    const scheda = document.createElement("article");
    scheda.classList.add("scheda");

    const img = document.createElement("img");
    img.src = prodotto.immagine;
    img.alt = prodotto.titolo;
    scheda.appendChild(img);

    const titolo = document.createElement("h3");
    titolo.textContent = prodotto.titolo;
    scheda.appendChild(titolo);

    const info = document.createElement("p");
    info.textContent = prodotto.categoria + " · " + prodotto.condizione;
    scheda.appendChild(info);

    const prezzo = document.createElement("p");
    prezzo.classList.add("prezzo");
    prezzo.textContent = prodotto.prezzo + " €";
    scheda.appendChild(prezzo);

    const disponibilita = document.createElement("p");
    disponibilita.textContent = "Disponibili: " + prodotto.scorta;
    scheda.appendChild(disponibilita);

    const link = document.createElement("a");
    link.href = "product.html?id=" + prodotto.id;
    link.textContent = "Vedi dettaglio";
    scheda.appendChild(link);

    return scheda;
}
