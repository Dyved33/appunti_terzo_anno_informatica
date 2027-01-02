window.onload = async function () { 

    const messaggio = document.getElementById("messaggio");
    const messaggioAcquisto = document.getElementById("messaggio-acquisto");
    const dettaglio = document.getElementById("dettaglio");
    const disponibilita = document.getElementById("disponibilita");

    //URLSearchParams è una classe nativa che scompone la stringa dell'url in coppie chiave = valore 
    //window.location.search legge la query string dell'URL (dal ? in poi)
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");//estrae il valore corrispondente all'id o restituisce nulla se questo manca

    if (id === null) { //se manca l'ID si "aggiunge" la classe nascosto a dettaglio e mostra il messaggio
        dettaglio.classList.add("nascosto");
        mostraMessaggio(messaggio, "Prodotto non specificato.", "errore");
        return;
    }

    try {
        const res = await fetch("/api/products/" + id);//richiesta HTTP al server con costruzione dinamica dell'URL
        const data = await res.json();// prende la risposta e la converte da json 

        if (!res.ok) {// ovvero se il server risponde con 400 (ID non valido) o con 404 (il prodotto non esiste)
            dettaglio.classList.add("nascosto");
            mostraMessaggio(messaggio, data.message, "errore");
            return;
        }

        // popola tutti gli elementi della scheda usando textContent (sicuro contro XSS)
        const prodotto = data.prodotto;

        const immagine = document.getElementById("immagine");
        // immagine di riserva se il file manca; azzera onerror per evitare cicli infiniti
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

        const linkEsterno = document.getElementById("link-esterno");
        if (prodotto.link && (prodotto.link.startsWith("https://") || prodotto.link.startsWith("http://"))) {
            linkEsterno.href = prodotto.link;
            linkEsterno.classList.remove("nascosto");
        }

        // se la scorta è 0 il prodotto resta consultabile ma non acquistabile
        const bottone = document.getElementById("aggiungi");
        const inputQuantita = document.getElementById("quantita");
        const acquisto = document.getElementById("acquisto");

        function aggiornaDisponibilita() {
            if (prodotto.scorta <= 0) {
                disponibilita.textContent = "Esaurito";
                acquisto.classList.add("nascosto"); // nascondendo l'intero blocco label, input e pulsante gli articoli esauriti non si possono aggiungere
                return;
            }

            const presente = leggiCarrello().find(articolo => articolo.id === prodotto.id);
            const giaNelCarrello = presente ? presente.quantita : 0;
            const rimanenti = Math.max(0, prodotto.scorta - giaNelCarrello);

            if (giaNelCarrello > 0) {
                disponibilita.textContent = "Disponibili: " + rimanenti + " (" + giaNelCarrello + " nel carrello)";
            }
            else {
                disponibilita.textContent = "Disponibili: " + prodotto.scorta;
            }

            if (rimanenti > 0) {
                inputQuantita.max = rimanenti;
                if (Number(inputQuantita.value) > rimanenti) {
                    inputQuantita.value = rimanenti;
                }
            }
            else {
                inputQuantita.max = 1;
                inputQuantita.value = 1;
            }
        }

        aggiornaDisponibilita();

        window.addEventListener("pageshow", aggiornaDisponibilita);
        window.addEventListener("storage", (e) => {
            if (e.key === "carrello" || e.key === null) {
                aggiornaDisponibilita();
            }
        });

        // listener sul pulsante di aggiunta al carrello
        bottone.addEventListener("click", async () => {
            try {
                const userRes = await fetch("/api/userinfo", { credentials: "include" });
                if (!userRes.ok) {
                    mostraInvitoAccesso(messaggioAcquisto);
                    return;
                }
            }
            catch (err) {
                console.error("Errore:", err);
                mostraMessaggio(messaggioAcquisto, "Errore nella comunicazione con il server.", "errore");
                return;
            }

            // controllo lato client sulla quantità 
            const quantita = Number(inputQuantita.value);
            if (!Number.isInteger(quantita) || quantita < 1) {
                mostraMessaggio(messaggioAcquisto, "Inserisci una quantità valida.", "errore");
                return;
            }

            // somma la quantità già presente nel carrello a quella appena richiesta e verifica che non superi la scorta
            const presente = leggiCarrello().find(articolo => articolo.id === prodotto.id);
            const giaNelCarrello = presente ? presente.quantita : 0;
            const rimanenti = prodotto.scorta - giaNelCarrello;

            if (giaNelCarrello + quantita > prodotto.scorta) {
                if (rimanenti <= 0) {
                    mostraMessaggio(messaggioAcquisto, "Hai già raggiunto la disponibilità massima nel carrello.", "errore");
                }
                else {
                    mostraMessaggio(messaggioAcquisto, "Ne puoi aggiungere al massimo " + rimanenti + ".", "errore");
                }
                return;
            }
            
            aggiungiAlCarrello(prodotto.id, quantita);
            aggiornaDisponibilita();
            mostraMessaggio(messaggioAcquisto, "Aggiunto al carrello.", "ok");
        });
    }
    catch (err) {
        console.error("Errore:", err);
        dettaglio.classList.add("nascosto");
        mostraMessaggio(messaggio, "Errore nella richiesta", "errore");
    }

};

function mostraMessaggio(elemento, testo, tipo) {
    elemento.className = tipo === "ok" ? "msg-ok" : "msg-errore";
    elemento.textContent = testo;
}

function mostraInvitoAccesso(messaggio) {
    messaggio.className = "msg-errore";
    messaggio.textContent = "";// toglie un eventuale messaggio precedente

    const link = document.createElement("a");
    link.href = "account.html";
    link.textContent = "Accedi per aggiungere al carrello";

    messaggio.appendChild(link);
}
