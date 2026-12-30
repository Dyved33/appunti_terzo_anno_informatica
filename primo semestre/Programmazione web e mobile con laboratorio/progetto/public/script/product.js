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

        const immagine = document.getElementById("immagine");
        // [MIO] immagine di riserva se il file manca; azzera onerror per evitare cicli infiniti
        immagine.onerror = () => {
            immagine.onerror = null;
            immagine.src = "/images/placeholder.png";
        };
        immagine.src = prodotto.immagine;
        immagine.alt = prodotto.titolo;
        document.getElementById("titolo").textContent = prodotto.titolo;
        document.getElementById("categoria").textContent = prodotto.categoria;
        document.getElementById("condizione").textContent = prodotto.condizione;
        document.getElementById("descrizione").textContent = prodotto.descrizione;
        document.getElementById("prezzo").textContent = prodotto.prezzo + " €";

        // se la scorta è 0 il prodotto resta consultabile ma non acquistabile
        const bottone = document.getElementById("aggiungi");
        const inputQuantita = document.getElementById("quantita");
        const acquisto = document.getElementById("acquisto");

        if (prodotto.scorta > 0) {
            document.getElementById("disponibilita").textContent = "Disponibili: " + prodotto.scorta;
            inputQuantita.max = prodotto.scorta;
        }
        else {
            document.getElementById("disponibilita").textContent = "Esaurito";
            acquisto.classList.add("nascosto"); // nascondendo l'intero blocco label, input e pulsante gli articoli esauriti non si possono aggiungere
        }

        // Listener sul pulsante di aggiunta al carrello
        bottone.addEventListener("click", async () => {

            // [MIO] il carrello è riservato agli utenti loggati: chiedo al server se il cookie è valido.
            // /api/userinfo passa da authenticateApi, che risponde 401 se il token manca o è scaduto
            try {
                const userRes = await fetch("/api/userinfo", { credentials: "include" });
                if (!userRes.ok) {
                    mostraInvitoAccesso(messaggio);
                    return;
                }
            }
            catch (err) {
                console.error("Errore:", err);
                messaggio.textContent = "Errore nella comunicazione con il server.";
                return;
            }

            // [MIO] controllo lato client sulla quantità (quello definitivo resta sul server nella transazione di /api/checkout,
            // perché l'attributo max e localStorage si aggirano facilmente)
            const quantita = Number(inputQuantita.value);
            if (!Number.isInteger(quantita) || quantita < 1) {
                messaggio.textContent = "Inserisci una quantità valida.";
                return;
            }

            // somma la quantità già presente nel carrello a quella appena richiesta e verifica che non superi la scorta
            const presente = leggiCarrello().find(articolo => articolo.id === prodotto.id);
            const giaNelCarrello = presente ? presente.quantita : 0;
            const rimanenti = prodotto.scorta - giaNelCarrello;

            if (giaNelCarrello + quantita > prodotto.scorta) {
                if (rimanenti <= 0) {
                    messaggio.textContent = "Hai già raggiunto la disponibilità massima nel carrello.";
                }
                else {
                    messaggio.textContent = "Ne puoi aggiungere al massimo " + rimanenti + ".";
                }
                return;
            }

            // prodotto.id arriva dal server già come numero: il checkout accetta solo id interi
            // (params.get("id") invece sarebbe una stringa)
            aggiungiAlCarrello(prodotto.id, quantita);
            messaggio.textContent = "Aggiunto al carrello.";
        });
    }
    catch (err) {
        console.error("Errore:", err);
        messaggio.textContent = "Errore nella richiesta";
    }

};


// [MIO] messaggio con link alla pagina di accesso, creato con createElement e textContent (niente innerHTML)
function mostraInvitoAccesso(messaggio) {
    messaggio.textContent = "";// toglie un eventuale messaggio precedente

    const link = document.createElement("a");
    link.href = "account.html";
    link.textContent = "Accedi";

    messaggio.appendChild(link);
    messaggio.appendChild(document.createTextNode(" per aggiungere al carrello."));// testo semplice dopo il link
}
