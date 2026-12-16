// Area personale (account.html).
//
// Legenda dei commenti:
//   [CORSO] = codice preso da un esercizio del corso (indicato), con nomi adattati a BitMarket
//   [MIO]   = scritto da Claude, non presente negli esercizi

window.onload = async function () {

    const message = document.getElementById("message");

    // [CORSO] lezione 16 (private_script.js): richiesta a /api/userinfo e nome utente.
    // [MIO] se l'utente è loggato chiamo mostraProfilo invece di scrivere solo il nome
    try {
        const userRes = await fetch("/api/userinfo", {
            credentials: "include"
        });
        const userData = await userRes.json();
        if (userData.success) {
            mostraProfilo(userData.nome);
        }
    }
    catch (err) {
        console.error("Errore nel controllo del login:", err);
    }


    // [CORSO] lezione 16 (public/script/script.js): login.
    // [MIO] dopo il login ricarico account.html invece di andare a restricted.html
    const loginForm = document.getElementById("loginForm");

    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        try {
            const response = await fetch("/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (data.success) {
                message.textContent = "Login effettuato con successo!";
                window.location.href = "/account.html";
            }
            else {
                message.textContent = "Errore: " + data.message;
            }
        }
        catch (error) {
            message.textContent = "Errore di rete.";
        }
    });


    // [CORSO] lezione 15, esercizio 1 (script.js, form "Aggiungi utente"): invio con fetch POST e reset del form.
    // [MIO] campi della registrazione, URL /api/register, messaggio nella pagina invece di alert
    const registerForm = document.getElementById("registerForm");

    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const userData = {
            nome_utente: document.getElementById("reg-nome").value,
            email: document.getElementById("reg-email").value,
            password: document.getElementById("reg-password").value
        };

        try {
            const response = await fetch("/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(userData)
            });
            const data = await response.json();
            message.textContent = data.message;
            if (data.success) {
                registerForm.reset();
            }
        }
        catch (error) {
            console.error("Errore:", error);
            message.textContent = "Errore nella comunicazione con il server.";
        }
    });


    // [CORSO] lezione 16 (private_script.js): logout
    const btn = document.getElementById("logoutBtn");

    btn.addEventListener("click", async function logout() {
        try {
            const res = await fetch("/api/logout", {
                method: "POST",
                credentials: "include"
            });

            if (res.ok) {
                window.location.href = "/index.html";
            } else {
                console.error("Errore nel logout");
            }
        } catch (err) {
            console.error("Errore nella richiesta di logout:", err);
        }
    });

};


// [MIO] nasconde i form, mostra il profilo e carica lo storico ordini
// (classList.add come in esercitazione 4, script1.js)
function mostraProfilo(nome) {
    document.getElementById("sezione-accesso").classList.add("nascosto");
    document.getElementById("sezione-profilo").classList.remove("nascosto");
    document.getElementById("userName").textContent = nome;
    caricaOrdini();
}


// [CORSO] lezione 15, esercizio 1 (bottone "Lista utenti"): fetch e lista con createElement("li").
// [MIO] URL /api/orders, testo di ogni ordine, messaggio se non ci sono ordini
async function caricaOrdini() {
    const lista = document.getElementById("lista-ordini");

    try {
        const response = await fetch("/api/orders", {
            credentials: "include"
        });
        if (!response.ok) {
            throw new Error("Errore nel recupero degli ordini");
        }
        const data = await response.json();
        lista.textContent = "";

        if (data.ordini.length == 0) {
            lista.textContent = "Non hai ancora effettuato ordini.";
            return;
        }

        data.ordini.forEach(ordine => {
            const li = document.createElement("li");
            li.textContent = "Ordine n. " + ordine.id + " del " + ordine.data_ordine + " - totale " + ordine.totale + " €";
            // DA FARE: mostrare anche gli articoli di ogni ordine (tabella righe_ordine)
            lista.appendChild(li);
        });
    }
    catch (error) {
        console.error("Errore:", error);
    }
}
