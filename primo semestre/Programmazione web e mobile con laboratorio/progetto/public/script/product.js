// Dettaglio prodotto (product.html).
//
// Legenda dei commenti:
//   [CORSO] = codice preso da un esercizio del corso (indicato), con nomi adattati a BitMarket
//   [MIO]   = scritto da Claude, non presente negli esercizi
//
// [CORSO] esempio_fetch lezione 14: fetch, res.json(), scrittura con textContent, try/catch.
// [MIO] tutto il resto del file: lettura dei campi del prodotto, gestione di 400/404, esaurito.

window.onload = async function () {

    const messaggio = document.getElementById("messaggio");
    const dettaglio = document.getElementById("dettaglio");

    // DA FARE: leggere l'ID dall'URL (product.html?id=3).
    // Nella proposta si usa URLSearchParams, che non è negli esercizi.
    const id = null;

    if (id === null) {
        dettaglio.classList.add("nascosto");
        messaggio.textContent = "Prodotto non specificato.";
        return;
    }

    try {
        const res = await fetch("/api/products/" + id);
        const data = await res.json();

        // Il server risponde 400 se l'ID non è valido e 404 se il prodotto non esiste
        if (!res.ok) {
            dettaglio.classList.add("nascosto");
            messaggio.textContent = data.message;
            return;
        }

        const prodotto = data.prodotto;
        document.getElementById("immagine").src = prodotto.immagine;
        document.getElementById("immagine").alt = prodotto.titolo;
        document.getElementById("titolo").textContent = prodotto.titolo;
        document.getElementById("categoria").textContent = prodotto.categoria;
        document.getElementById("condizione").textContent = prodotto.condizione;
        document.getElementById("descrizione").textContent = prodotto.descrizione;
        document.getElementById("prezzo").textContent = prodotto.prezzo + " €";

        const bottone = document.getElementById("aggiungi");
        if (prodotto.scorta > 0) {
            document.getElementById("disponibilita").textContent = "Disponibili: " + prodotto.scorta;
        }
        else {
            document.getElementById("disponibilita").textContent = "Esaurito";
            // Nascondo il pulsante: gli articoli esauriti non si possono aggiungere
            bottone.classList.add("nascosto");
        }

        bottone.addEventListener("click", () => {
            // DA FARE: salvare { id, quantita } nel carrello.
            // Nella proposta il carrello sta in localStorage, che non è negli esercizi.
            messaggio.textContent = "Aggiunto al carrello.";
        });
    }
    catch (err) {
        console.error("Errore:", err);
        messaggio.textContent = "Errore nella richiesta";
    }

};
