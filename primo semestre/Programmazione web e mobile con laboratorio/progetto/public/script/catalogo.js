window.onload = function () {

    const form = document.getElementById("filtri");

    
    caricaProdotti("/api/products");// al caricamento mostro tutto il catalogo

    // Intercetta l'invio del form filtri per fare una richiesta AJAX al posto del submit HTML standard
    form.addEventListener("submit", (event) => {
        event.preventDefault(); // impedisce il ricaricamento della pagina

        const categoria = document.getElementById("categoria").value;
        const condizione = document.getElementById("condizione").value;
        const maxPrezzo = document.getElementById("maxPrezzo").value;

        // costruisco l'URL con i filtri compilati
        // i campi vuoti non vengono aggiunti così il server non applica la relativa clausola AND.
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

async function caricaProdotti(url) {
    const catalogo = document.getElementById("catalogo");
    const messaggio = document.getElementById("messaggio");

    try {
        const response = await fetch(url);

        if (!response.ok) {
            // Forza il salto nel catch per risposte HTTP di errore 
            throw new Error("Errore nel recupero dei prodotti");
        }

        const data = await response.json();

        // ripulisce i risultati precedenti
        catalogo.textContent = "";
        messaggio.textContent = "";

        if (data.prodotti.length == 0) {
            messaggio.textContent = "Nessun prodotto trovato.";
            return;
        }

        // Crea e inserisce nel DOM una scheda per ogni prodotto restituito
        data.prodotti.forEach(prodotto => {
            catalogo.appendChild(creaScheda(prodotto));
        });
    }
    catch (error) {
        console.error("Errore:", error);
        messaggio.textContent = "Errore nella comunicazione con il server.";
    }
}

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
