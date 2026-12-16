window.onload = function () {
    const form = document.getElementById("form");
    const risposta = document.getElementById("risposta");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        // Preleva i dati dalla form e crea un oggetto con i valori
        const data = {
            nome: document.getElementById("nome").value,
            email: document.getElementById("email").value,
            eta: document.getElementById("eta").value,
            citta: document.getElementById("citta").value,
            messaggio: document.getElementById("messaggio").value
        };

        try {
            const res = await fetch("/api/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            risposta.textContent = result.messaggio;
        }
        catch (error) {
            console.error("Errore:", error);
            risposta.textContent = "C'è stato un errore durante l'invio";
        }
    });
};
