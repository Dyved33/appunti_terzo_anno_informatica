// Esercizio di riferimento: fetch dimostrativa (chiama /api/message, che in server.js non esiste).
// Da fare: sostituire con il caricamento del catalogo da GET /api/products.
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
