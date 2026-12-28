
// gestisce sia accesso sia il profilo (rimane nascosto finché la sessione non risulta valida)

window.onload = async function () {

    const message = document.getElementById("message");
    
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
                // ricaricando account.html, il controllo /api/userinfo in onload passa e mostra il profilo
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

            if (data.success) {// svuota i campi solo se la registrazione è andata a buon fine
                registerForm.reset();
            }
        }
        catch (error) {
            console.error("Errore:", error);
            message.textContent = "Errore nella comunicazione con il server.";
        }
    });

    // Chiama POST /api/logout inviando il cookie; il server lo cancella con clearCookie
    // e il client torna alla pagina principale del catalogo.
    const button = document.getElementById("logoutButton");

    button.addEventListener("click", async function logout() {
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

// scambia la classe CSS "nascosto" tra le due sezioni della pagina
function mostraProfilo(nome) {
    document.getElementById("sezione-accesso").classList.add("nascosto");
    document.getElementById("sezione-profilo").classList.remove("nascosto");
    document.getElementById("userName").textContent = nome;
    caricaOrdini();
}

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
