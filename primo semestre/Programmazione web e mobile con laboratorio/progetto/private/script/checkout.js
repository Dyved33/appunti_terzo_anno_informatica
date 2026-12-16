// Checkout (private/checkout.html).
//
// Legenda dei commenti:
//   [CORSO] = codice preso da un esercizio del corso (indicato), con nomi adattati a BitMarket
//   [MIO]   = scritto da Claude, non presente negli esercizi
//
// Nota: private_script.js della lezione 16 richiedeva di nuovo la pagina e controllava il 401.
// Qui non serve: se l'utente non è loggato, il server non invia proprio questa pagina
// e rimanda ad account.html (middleware authenticateToken).

window.onload = async function () {

    const esito = document.getElementById("esito");

    // [CORSO] lezione 16 (private_script.js): visualizzo il nome utente
    try {
        const userRes = await fetch("/api/userinfo", {
            credentials: "include"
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

    // [CORSO] esempio_form lezione 14: fetch POST con body JSON e risposta scritta con textContent.
    // [MIO] controllo del carrello vuoto, URL /api/checkout, pulsante nascosto dopo la conferma
    confermaBtn.addEventListener("click", async () => {

        if (carrello.length == 0) {
            esito.textContent = "Il carrello è vuoto.";
            return;
        }

        try {
            // Al server mando solo ID e quantità: prezzi e scorte li legge dal database
            const res = await fetch("/api/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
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
