window.onload = async function () { 

    const messaggio = document.getElementById("messaggio");
    const dettaglio = document.getElementById("dettaglio");

    //URLSearchParams è una classe nativa che scompone la stringa dell'url in coppie chiave = valore 
    //window.location.search legge la query string dell'URL (dal ? in poi)
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");//estrae il valore corrispondente all'id o restituisce nulla se questo manca

    if (id === null) { //se manca l'ID si "aggiunge" la classe nascosto a dettaglio e mostra il messaggio
        dettaglio.classList.add("nascosto");
        messaggio.textContent = "Prodotto non specificato.";
        return;
    }

    try {
        const res = await fetch("/api/products/" + id);//richiesta HTTP al server con costruzione dinamica dell'URL
        const data = await res.json();// prende la risposta e la converte da json 

        if (!res.ok) {// ovvero se il server risponde con 400 (ID non valido) o con 404 (il prodotto non esiste)
            dettaglio.classList.add("nascosto");
            messaggio.textContent = data.message;
            return;
        }

        // popola tutti gli elementi della scheda usando textContent (sicuro contro XSS)
        const prodotto = data.prodotto;

        document.getElementById("immagine").src = prodotto.immagine;
        document.getElementById("immagine").alt = prodotto.titolo;
        document.getElementById("titolo").textContent = prodotto.titolo;
        document.getElementById("categoria").textContent = prodotto.categoria;
        document.getElementById("condizione").textContent = prodotto.condizione;
        document.getElementById("descrizione").textContent = prodotto.descrizione;
        document.getElementById("prezzo").textContent = prodotto.prezzo + " €";

        // se la scorta è 0 il prodotto resta consultabile ma non acquistabile
        const bottone = document.getElementById("aggiungi");

        if (prodotto.scorta > 0) {
            document.getElementById("disponibilita").textContent = "Disponibili: " + prodotto.scorta;
        }
        else {
            document.getElementById("disponibilita").textContent = "Esaurito";
            bottone.classList.add("nascosto"); // nascondendo il pulsante gli articoli esauriti non si possono aggiungere
        }

        // Listener sul pulsante di aggiunta al carrello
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
