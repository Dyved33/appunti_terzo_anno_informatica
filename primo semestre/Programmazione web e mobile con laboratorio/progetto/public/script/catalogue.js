// [MIO] Carica i prodotti una sola volta dal server e affida ricerca, filtri e ordinamento
// al Web Worker (script/worker.js, lezione 17) così l'interfaccia resta fluida anche con un catalogo grande.
// I filtri lato server in GET /api/products (categoria, condizione, maxPrezzo) restano comunque attivi
// in server.js come esempio di query parametrizzate con "?".

window.onload = async function () {

    const form = document.getElementById("filtri");
    const ricerca = document.getElementById("ricerca");
    const categoria = document.getElementById("categoria");
    const condizione = document.getElementById("condizione");
    const maxPrezzo = document.getElementById("maxPrezzo");
    const ordine = document.getElementById("ordine");
    const messaggio = document.getElementById("messaggio");

    let prodottiCatalogo = [];

    // il worker gira in un thread separato e non vede il DOM: comunica solo con postMessage / onmessage
    const worker = new Worker("script/worker.js");

    worker.onmessage = function (e) {
        mostraProdotti(e.data);
    };

    worker.onerror = function (err) {
        console.error("Errore nel Web Worker:", err);
        messaggio.textContent = "Errore durante il filtraggio dei prodotti.";
    };

    // legge i filtri correnti e li manda al worker insieme ai prodotti già scaricati
    function applicaFiltri() {
        const filtri = {
            ricerca: ricerca.value,
            categoria: categoria.value,
            condizione: condizione.value,
            maxPrezzo: maxPrezzo.value,
            ordine: ordine.value
        };
        worker.postMessage({ azione: "filtraCatalogo", prodotti: prodottiCatalogo, filtri });
    }

    // filtri live: i risultati si aggiornano mentre si scrive o si cambia una selezione
    ricerca.addEventListener("input", applicaFiltri);
    maxPrezzo.addEventListener("input", applicaFiltri);
    categoria.addEventListener("change", applicaFiltri);
    condizione.addEventListener("change", applicaFiltri);
    ordine.addEventListener("change", applicaFiltri);

    // impedisce il ricaricamento della pagina se l'utente preme Invio dentro il form
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        applicaFiltri();
    });

    try {
        const response = await fetch("/api/products");

        if (!response.ok) {
            // Forza il salto nel catch per risposte HTTP di errore
            throw new Error("Errore nel recupero dei prodotti");
        }

        const data = await response.json();
        prodottiCatalogo = data.prodotti;

        // mostra subito il catalogo (rispettando anche eventuali filtri rimasti compilati dopo un refresh)
        applicaFiltri();
    }
    catch (error) {
        console.error("Errore:", error);
        messaggio.textContent = "Errore nella comunicazione con il server.";
    }

};

// Svuota la griglia e inserisce una scheda per ogni prodotto restituito dal worker
function mostraProdotti(prodotti) {
    const catalogo = document.getElementById("catalogo");
    const messaggio = document.getElementById("messaggio");

    catalogo.textContent = "";
    messaggio.textContent = "";

    if (prodotti.length == 0) {
        messaggio.textContent = "Nessun prodotto trovato.";
        return;
    }

    prodotti.forEach(prodotto => {
        catalogo.appendChild(creaScheda(prodotto));
    });
}

function creaScheda(prodotto) {
    const scheda = document.createElement("article");
    scheda.classList.add("scheda");

    const img = document.createElement("img");
    // [MIO] immagine di riserva se il file manca; azzera onerror per evitare cicli infiniti
    img.onerror = () => {
        img.onerror = null;
        img.src = "/images/placeholder.png";
    };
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
