window.onload = function () {

    const form = document.getElementById("color-form");
    const input = document.getElementById("color");
    const bottone = document.getElementById("color-button");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const colore = input.value;
        try {
            const res = await fetch("/write-color", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ colore })
            });
            const testo = await res.text();
            alert(testo);
        }
        catch (err) {
            alert("Errore durante l\'invio del colore");
        }
    });

    bottone.addEventListener("click", async () => {
        try {
            const res = await fetch("/read-color");
            const data = await res.json();
            document.body.style.background = data.colore;
        }
        catch (err) {
            alert("Errore durante il recupero del colore");
        }
    });

};