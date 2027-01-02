// area admin gestione prodotti (modifica prezzo/scorta, aggiunta ed eliminazione prodotto), cambio stato ordini e grafici Google Charts.

const PALETTE = ["#1D4ED8", "#1E3A8A", "#D97706", "#15803D", "#475569"];
const STATI_ORDINE = ["In lavorazione", "Spedito", "Consegnato"];
let statsAdmin = null;// salvate per ridisegnare i grafici su resize senza rifare la fetch

window.onload = async function () {
    const formProdotto = document.getElementById("form-prodotto");
    const msgAggiungi = document.getElementById("msg-aggiungi-prodotto");

    await caricaProdottiAdmin();
    await caricaOrdiniAdmin();
    await caricaUtentiAdmin();

    // carica Google Charts dopo il DOM (corechart per barre/torta, gauge per l'indicatore di disponibilità)
    google.charts.load("current", { packages: ["corechart", "gauge"] });
    google.charts.setOnLoadCallback(caricaStatisticheAdmin);

    window.addEventListener("resize", ridisegnaGraficiAdmin);

    const logoutButton = document.getElementById("logoutButton");
    logoutButton.addEventListener("click", async () => {
        try {
            const res = await fetch("/api/logout", {
                method: "POST",
                credentials: "include"
            });

            if (res.ok || res.status === 401) {
                svuotaCarrello();
                window.location.href = "/index.html";
            } else {
                console.error("Errore nel logout");
            }
        } catch (err) {
            console.error("Errore nella richiesta di logout:", err);
        }
    });

    formProdotto.addEventListener("submit", async (event) => {
        event.preventDefault();

        const nuovoProdotto = {
            titolo: document.getElementById("prod-titolo").value,
            categoria: document.getElementById("prod-categoria").value,
            condizione: document.getElementById("prod-condizione").value,
            descrizione: document.getElementById("prod-descrizione").value,
            prezzo: Number(document.getElementById("prod-prezzo").value),
            immagine: document.getElementById("prod-immagine").value,
            scorta: Number(document.getElementById("prod-scorta").value),
            link: document.getElementById("prod-link").value
        };

        try {
            const res = await fetch("/api/admin/products", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(nuovoProdotto)
            });
            const data = await res.json();

            if (res.ok && data.success) {
                mostraMessaggio(msgAggiungi, "Prodotto \"" + nuovoProdotto.titolo.trim() + "\" aggiunto.", "ok");
                formProdotto.reset();
                await caricaProdottiAdmin();
                await caricaStatisticheAdmin();
            }
            else {
                mostraMessaggio(msgAggiungi, data.message || "Errore nell'inserimento del prodotto.", "errore");
            }
        }
        catch (err) {
            console.error("Errore aggiunta prodotto:", err);
            mostraMessaggio(msgAggiungi, "Errore nella comunicazione con il server.", "errore");
        }
    });
};

function mostraMessaggio(elemento, testo, tipo) {
    elemento.className = tipo === "ok" ? "msg-ok" : "msg-errore";
    elemento.textContent = testo;
}

async function caricaProdottiAdmin() {
    const tbody = document.querySelector("#tab-prodotti tbody");
    const msgProdotti = document.getElementById("msg-prodotti");

    try {
        const res = await fetch("/api/admin/products", { credentials: "include" });
        const data = await res.json();

        if (!res.ok || !data.success) {
            mostraMessaggio(msgProdotti, data.message || "Errore nel recupero dei prodotti.", "errore");
            return;
        }

        tbody.textContent = "";

        if (data.prodotti.length == 0) {
            const tr = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = 7;
            td.textContent = "Nessun prodotto presente.";
            tr.appendChild(td);
            tbody.appendChild(tr);
            return;
        }

        data.prodotti.forEach(p => {
            const tr = document.createElement("tr");

            const tdId = document.createElement("td");
            tdId.textContent = p.id;
            tr.appendChild(tdId);

            const tdTitolo = document.createElement("td");
            tdTitolo.textContent = p.titolo;
            tr.appendChild(tdTitolo);

            const tdCat = document.createElement("td");
            tdCat.textContent = p.categoria;
            tr.appendChild(tdCat);

            const tdPrezzo = document.createElement("td");
            const inputPrezzo = document.createElement("input");
            inputPrezzo.type = "number";
            inputPrezzo.step = "0.01";
            inputPrezzo.min = "0";
            inputPrezzo.value = p.prezzo;
            inputPrezzo.setAttribute("aria-label", "Prezzo per " + p.titolo);
            tdPrezzo.appendChild(inputPrezzo);
            tr.appendChild(tdPrezzo);

            const tdScorta = document.createElement("td");
            const inputScorta = document.createElement("input");
            inputScorta.type = "number";
            inputScorta.min = "0";
            inputScorta.value = p.scorta;
            inputScorta.setAttribute("aria-label", "Scorta per " + p.titolo);
            tdScorta.appendChild(inputScorta);
            tr.appendChild(tdScorta);

            const tdLink = document.createElement("td");
            const inputLink = document.createElement("input");
            inputLink.type = "url";
            inputLink.value = p.link || "";
            inputLink.placeholder = "https://...";
            inputLink.maxLength = 255;
            inputLink.setAttribute("aria-label", "Link esterno per " + p.titolo);
            tdLink.appendChild(inputLink);
            tr.appendChild(tdLink);

            const tdAzione = document.createElement("td");
            const azioniDiv = document.createElement("div");
            azioniDiv.classList.add("azioni-tabella");

            const salva = document.createElement("button");
            salva.type = "button";
            salva.classList.add("bottone");
            salva.textContent = "Salva";
            salva.addEventListener("click", async () => {
                try {
                    const putRes = await fetch("/api/admin/products/" + p.id, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        credentials: "include",
                        body: JSON.stringify({
                            prezzo: Number(inputPrezzo.value),
                            scorta: Number(inputScorta.value),
                            link: inputLink.value
                        })
                    });
                    const putData = await putRes.json();

                    if (putRes.ok && putData.success) {
                        mostraMessaggio(msgProdotti, "Prodotto \"" + p.titolo + "\" aggiornato (prezzo: " + Number(inputPrezzo.value).toFixed(2) + " €, scorta: " + Number(inputScorta.value) + ").", "ok");
                        await caricaStatisticheAdmin();
                    }
                    else {
                        mostraMessaggio(msgProdotti, putData.message || "Errore nell'aggiornamento del prodotto.", "errore");
                    }
                }
                catch (err) {
                    console.error("Errore salvataggio prodotto:", err);
                    mostraMessaggio(msgProdotti, "Errore nella comunicazione con il server.", "errore");
                }
            });
            azioniDiv.appendChild(salva);

            const elimina = document.createElement("button");
            elimina.type = "button";
            elimina.classList.add("bottone");
            elimina.textContent = "Elimina";
            elimina.addEventListener("click", async () => {
                if (!confirm("Eliminare il prodotto \"" + p.titolo + "\"?")) {
                    return;
                }
                try {
                    const delRes = await fetch("/api/admin/products/" + p.id, {
                        method: "DELETE",
                        credentials: "include"
                    });
                    const delData = await delRes.json();

                    if (delRes.ok && delData.success) {
                        await caricaProdottiAdmin();
                        await caricaStatisticheAdmin();
                        mostraMessaggio(msgProdotti, "Prodotto \"" + p.titolo + "\" eliminato.", "ok");
                    }
                    else {
                        mostraMessaggio(msgProdotti, delData.message || "Errore nell'eliminazione del prodotto.", "errore");
                    }
                }
                catch (err) {
                    console.error("Errore eliminazione prodotto:", err);
                    mostraMessaggio(msgProdotti, "Errore nella comunicazione con il server.", "errore");
                }
            });
            azioniDiv.appendChild(elimina);

            tdAzione.appendChild(azioniDiv);
            tr.appendChild(tdAzione);

            tbody.appendChild(tr);
        });
    }
    catch (err) {
        console.error("Errore prodotti admin:", err);
        mostraMessaggio(msgProdotti, "Errore nel recupero dei prodotti.", "errore");
    }
}

async function caricaOrdiniAdmin() {
    const tbody = document.querySelector("#tab-ordini tbody");
    const msgOrdini = document.getElementById("msg-ordini");

    try {
        const res = await fetch("/api/admin/orders", { credentials: "include" });
        const data = await res.json();

        if (!res.ok || !data.success) {
            mostraMessaggio(msgOrdini, data.message || "Errore nel recupero degli ordini.", "errore");
            return;
        }

        tbody.textContent = "";

        if (data.ordini.length == 0) {
            const tr = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = 5;
            td.textContent = "Nessun ordine registrato.";
            tr.appendChild(td);
            tbody.appendChild(tr);
            return;
        }

        data.ordini.forEach(o => {
            const tr = document.createElement("tr");

            const tdId = document.createElement("td");
            tdId.textContent = o.id;
            tr.appendChild(tdId);

            const tdUtente = document.createElement("td");
            tdUtente.textContent = o.nome_utente;
            tr.appendChild(tdUtente);

            const tdData = document.createElement("td");
            tdData.textContent = new Date(o.data_ordine).toLocaleDateString("it-IT");
            tr.appendChild(tdData);

            const tdTotale = document.createElement("td");
            tdTotale.textContent = parseFloat(o.totale).toFixed(2) + " €";
            tr.appendChild(tdTotale);

            const tdStato = document.createElement("td");
            const select = document.createElement("select");
            select.setAttribute("aria-label", "Stato ordine " + o.id);
            STATI_ORDINE.forEach(stato => {
                const opt = document.createElement("option");
                opt.value = stato;
                opt.textContent = stato;
                if (stato === o.stato) {
                    opt.selected = true;
                }
                select.appendChild(opt);
            });

            select.addEventListener("change", async () => {
                try {
                    const putRes = await fetch("/api/admin/orders/" + o.id, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        credentials: "include",
                        body: JSON.stringify({ stato: select.value })
                    });
                    const putData = await putRes.json();
                    if (putRes.ok && putData.success) {
                        mostraMessaggio(msgOrdini, "Ordine #" + o.id + " aggiornato a \"" + select.value + "\".", "ok");
                    }
                    else {
                        mostraMessaggio(msgOrdini, putData.message || "Errore nell'aggiornamento dell'ordine.", "errore");
                    }
                }
                catch (err) {
                    console.error("Errore cambio stato ordine:", err);
                    mostraMessaggio(msgOrdini, "Errore nella comunicazione con il server.", "errore");
                }
            });

            tdStato.appendChild(select);
            tr.appendChild(tdStato);

            tbody.appendChild(tr);
        });
    }
    catch (err) {
        console.error("Errore ordini admin:", err);
        mostraMessaggio(msgOrdini, "Errore nel recupero degli ordini.", "errore");
    }
}

async function caricaUtentiAdmin() {
    const tbody = document.querySelector("#tab-utenti tbody");
    const msgUtenti = document.getElementById("msg-utenti");

    try {
        const res = await fetch("/api/admin/users", { credentials: "include" });
        const data = await res.json();

        if (!res.ok || !data.success) {
            mostraMessaggio(msgUtenti, data.message || "Errore nel recupero degli utenti.", "errore");
            return;
        }

        tbody.textContent = "";

        if (data.utenti.length == 0) {
            const tr = document.createElement("tr");
            const td = document.createElement("td");
            td.colSpan = 6;
            td.textContent = "Nessun utente registrato.";
            tr.appendChild(td);
            tbody.appendChild(tr);
            return;
        }

        data.utenti.forEach(u => {
            const tr = document.createElement("tr");

            const tdId = document.createElement("td");
            tdId.textContent = u.id;
            tr.appendChild(tdId);

            const tdNome = document.createElement("td");
            tdNome.textContent = u.nome_utente;
            tr.appendChild(tdNome);

            const tdEmail = document.createElement("td");
            tdEmail.textContent = u.email;
            tr.appendChild(tdEmail);

            const tdRuolo = document.createElement("td");
            tdRuolo.textContent = u.ruolo;
            tr.appendChild(tdRuolo);

            const tdData = document.createElement("td");
            tdData.textContent = new Date(u.data_registrazione).toLocaleDateString("it-IT");
            tr.appendChild(tdData);

            const tdAzione = document.createElement("td");
            if (u.ruolo === "admin") {
                tdAzione.textContent = "—";
            }
            else {
                const elimina = document.createElement("button");
                elimina.classList.add("bottone");
                elimina.textContent = "Elimina";
                elimina.addEventListener("click", async () => {
                    if (!confirm("Eliminare l'utente " + u.nome_utente + "?")) {
                        return;
                    }
                    try {
                        const delRes = await fetch("/api/admin/users/" + u.id, {
                            method: "DELETE",
                            credentials: "include"
                        });
                        const delData = await delRes.json();

                        if (delRes.ok && delData.success) {
                            await caricaUtentiAdmin();
                            mostraMessaggio(msgUtenti, "Utente \"" + u.nome_utente + "\" eliminato.", "ok");
                        }
                        else {
                            mostraMessaggio(msgUtenti, delData.message || "Errore nell'eliminazione dell'utente.", "errore");
                        }
                    }
                    catch (err) {
                        console.error("Errore eliminazione utente:", err);
                        mostraMessaggio(msgUtenti, "Errore nella comunicazione con il server.", "errore");
                    }
                });
                tdAzione.appendChild(elimina);
            }
            tr.appendChild(tdAzione);

            tbody.appendChild(tr);
        });
    }
    catch (err) {
        console.error("Errore utenti admin:", err);
        mostraMessaggio(msgUtenti, "Errore nel recupero degli utenti.", "errore");
    }
}

async function caricaStatisticheAdmin() {
    try {
        const res = await fetch("/api/stats/admin", { credentials: "include" });
        if (!res.ok) {
            return;
        }
        statsAdmin = await res.json();
        ridisegnaGraficiAdmin();
    }
    catch (err) {
        console.error("Errore statistiche admin:", err);
    }
}

function ridisegnaGraficiAdmin() {
    if (!statsAdmin) {
        return;
    }

    // 1. ColumnChart: scorte per prodotto (ambra per scorte basse <= 2)
    const divScorte = document.getElementById("grafico-scorte");
    if (statsAdmin.scorte.length == 0) {
        divScorte.textContent = "Nessun prodotto presente.";
    }
    else {
        const dataScorte = new google.visualization.DataTable();
        dataScorte.addColumn("string", "Prodotto");
        dataScorte.addColumn("number", "Scorta");
        dataScorte.addColumn({ type: "string", role: "style" });
        statsAdmin.scorte.forEach(p => {
            const colore = p.scorta <= 2 ? "#D97706" : "#1D4ED8";
            dataScorte.addRow([p.titolo, p.scorta, colore]);
        });

        const col = new google.visualization.ColumnChart(divScorte);
        col.draw(dataScorte, {
            title: "Scorte per prodotto (ambra = bassa)",
            legend: { position: "none" }
        });
    }

    // 2. PieChart: vendite per categoria su tutti gli ordini
    const divVendite = document.getElementById("grafico-vendite");
    if (statsAdmin.venditePerCategoria.length == 0) {
        divVendite.textContent = "Nessun ordine registrato.";
    }
    else {
        const dataVendite = new google.visualization.DataTable();
        dataVendite.addColumn("string", "Categoria");
        dataVendite.addColumn("number", "Vendite (€)");
        statsAdmin.venditePerCategoria.forEach(r => {
            dataVendite.addRow([r.categoria, parseFloat(r.totale)]);
        });

        const pie = new google.visualization.PieChart(divVendite);
        pie.draw(dataVendite, {
            title: "Vendite per categoria",
            colors: PALETTE
        });
    }

    // 3. Gauge: percentuale di prodotti disponibili (scorta > 0)
    const divGauge = document.getElementById("grafico-disponibilita");
    if (statsAdmin.scorte.length == 0) {
        divGauge.textContent = "Nessun prodotto presente.";
    }
    else {
        const disponibili = statsAdmin.scorte.filter(p => p.scorta > 0).length;
        const percentuale = Math.round((disponibili / statsAdmin.scorte.length) * 100);

        const dataGauge = google.visualization.arrayToDataTable([
            ["Label", "Value"],
            ["Disponibili %", percentuale]
        ]);

        const gauge = new google.visualization.Gauge(divGauge);
        gauge.draw(dataGauge, {
            width: 260,
            height: 220,
            redFrom: 0,
            redTo: 40,
            yellowFrom: 40,
            yellowTo: 75,
            greenFrom: 75,
            greenTo: 100,
            minorTicks: 5
        });
    }
}
