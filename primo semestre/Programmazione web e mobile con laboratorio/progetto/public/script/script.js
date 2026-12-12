// Esercizio di riferimento: fetch dimostrativa.
// Da fare: collegare la pagina alle API del catalogo e del carrello.
window.onload = function () {
    const btn = document.getElementById("sendBtn");
    const responseP = document.getElementById("response");

    btn.addEventListener("click", async () => {
        try {
            const res = await fetch("/api/message");
            if (!res.ok) {
                throw new Error("Errore nella risposta");
            }
            const data = await res.json();
            responseP.textContent = data.message;
        }
        catch (err) {
            console.error("Errore:", err);
            responseP.textContent = "Errore nella richiesta";
        }
    });

};
// Esercizio di riferimento: chiamata fetch dimostrativa.
// Da integrare nel progetto: caricamento del catalogo e invio dell'ordine.
