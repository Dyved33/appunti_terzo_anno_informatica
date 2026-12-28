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

    // DA FARE: leggere il carrello salvato (localStorage nella proposta, non negli esercizi),
    // riempire #riepilogo con un <li> per articolo e calcolare il totale come in cart.js.
    const carrello = [];

    const confermaBtn = document.getElementById("confermaBtn");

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
                // DA FARE: svuotare il carrello salvato
            }
        }
        catch (error) {
            console.error("Errore:", error);
            esito.textContent = "C'è stato un errore durante l'invio dell'ordine";
        }
    });

};
