// siccome si trova dentro /private/ il server lo serve solo dopo la verifica del cookie JWT tramite il middleware authenticateToken.

window.onload = async function () {

    const esito = document.getElementById("esito");

    try {
        const userRes = await fetch("/api/userinfo", {
            credentials: "include" // dice al browser di includere nella richiesta i coockie (anche HttpOnly) per riconoscere l'utente autenticato
        });
        const userData = await userRes.json();
        if (userData.success) {
            document.getElementById("userName").textContent = userData.nome;
        }
    }
    catch (err) {
        console.error("Errore nel recupero dell'utente:", err);
    }

    // [MIO] carrello salvato in localStorage (leggiCarrello è in /script/localStorage.js).
    // Al server mando solo { id, quantita }: prezzi e scorte li rilegge lui dal DB nella transazione
    const carrello = leggiCarrello();

    const confermaBtn = document.getElementById("confermaBtn");

    if (carrello.length == 0) {
        esito.textContent = "Il carrello è vuoto.";
        confermaBtn.classList.add("nascosto");
        return;
    }

    await mostraRiepilogo(carrello);

    confermaBtn.addEventListener("click", async () => {

        // controllo lato client per evitare una chiamata inutile al server se il carrello è vuoto
        if (carrello.length == 0) {
            esito.textContent = "Il carrello è vuoto.";
            return;
        }

        try {
            const res = await fetch("/api/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },// Ricorda: specifica il formato dei dati inviati (json)
                credentials: "include",
                body: JSON.stringify({ articoli: carrello })
            });
            const data = await res.json();

            esito.textContent = data.message;

            if (data.success) {
                // Nascondo il pulsante per non inviare lo stesso ordine due volte
                confermaBtn.classList.add("nascosto");
                // l'ordine è salvato nel DB: il carrello nel browser non serve più
                svuotaCarrello();
            }
        }
        catch (error) {
            console.error("Errore:", error);
            esito.textContent = "C'è stato un errore durante l'invio dell'ordine";
        }
    });

};

// [MIO] un <li> per articolo con titolo, quantità e subtotale, poi il totale.
// Il totale mostrato qui è solo indicativo: quello vero lo calcola il server con i prezzi del DB
async function mostraRiepilogo(carrello) {
    const riepilogo = document.getElementById("riepilogo");
    let totale = 0;

    for (let i = 0; i < carrello.length; i++) {
        try {
            const res = await fetch("/api/products/" + carrello[i].id);
            const data = await res.json();

            const li = document.createElement("li");

            if (!res.ok) {// prodotto non più esistente: il server rifiuterà l'ordine con 409
                li.textContent = "Prodotto non più disponibile (torna al carrello per toglierlo)";
            }
            else {
                const prezzo = parseFloat(data.prodotto.prezzo);// DECIMAL arriva come stringa
                const subtotale = prezzo * carrello[i].quantita;
                totale += subtotale;
                li.textContent = data.prodotto.titolo + " × " + carrello[i].quantita + " - " + subtotale.toFixed(2) + " €";
            }

            riepilogo.appendChild(li);
        }
        catch (err) {
            console.error("Errore:", err);
        }
    }

    document.getElementById("totale").textContent = totale.toFixed(2);
}
