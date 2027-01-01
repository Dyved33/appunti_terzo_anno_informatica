// gestisce login e registrazione; se la sessione è già valida reindirizza al profilo o all'area admin

window.onload = async function () {

    const message = document.getElementById("message");

    try {
        const userRes = await fetch("/api/userinfo", {
            credentials: "include"
        });

        const userData = await userRes.json();

        if (userData.success) {
            window.location.href = userData.ruolo === "admin" ? "/admin/admin.html" : "/private/profile.html";
            return;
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
                window.location.href = data.ruolo === "admin" ? "/admin/admin.html" : "/private/profile.html";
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
                window.location.href = "/private/profile.html";
            }
        }
        catch (error) {
            console.error("Errore:", error);
            message.textContent = "Errore nella comunicazione con il server.";
        }
    });

};
