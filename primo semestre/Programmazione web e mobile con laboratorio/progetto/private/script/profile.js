const PALETTE = ["#1D4ED8", "#1E3A8A", "#D97706", "#15803D", "#475569"];
let statsSalvate = null;// salvate per ridisegnare i grafici su resize senza rifare la fetch

window.onload = async function () {
    await caricaProfilo();
    await caricaOrdini();

    // carica Google Charts dopo il DOM, così i contenitori esistono quando parte il callback
    google.charts.load("current", { packages: ["corechart"] });
    google.charts.setOnLoadCallback(caricaStatistiche);

    window.addEventListener("resize", ridisegnaGrafici);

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
};

async function caricaProfilo() {
    const messaggio = document.getElementById("messaggio");

    try {
        const res = await fetch("/api/profilo", { credentials: "include" });
        const data = await res.json();

        if (!res.ok || !data.success) {
            messaggio.textContent = data.message || "Errore nel recupero del profilo.";
            return;
        }

        const p = data.profilo;
        document.getElementById("nome-utente").textContent = p.nome_utente;
        document.getElementById("email-utente").textContent = p.email;
        document.getElementById("data-registrazione").textContent = new Date(p.data_registrazione).toLocaleDateString("it-IT");
        document.getElementById("num-ordini").textContent = p.num_ordini;
        document.getElementById("totale-speso").textContent = parseFloat(p.totale_speso).toFixed(2);

        if (p.ruolo === "admin") {
            document.getElementById("link-admin").classList.remove("nascosto");
        }
    }
    catch (err) {
        console.error("Errore profilo:", err);
        messaggio.textContent = "Errore nella comunicazione con il server.";
    }
}

async function caricaOrdini() {
    const lista = document.getElementById("lista-ordini");

    try {
        const res = await fetch("/api/orders", { credentials: "include" });
        if (!res.ok) {
            throw new Error("Errore nel recupero degli ordini");
        }

        const data = await res.json();
        lista.textContent = "";

        if (data.righe.length == 0) {
            lista.textContent = "Non hai ancora effettuato ordini.";
            return;
        }

        // raggruppa le righe piatte della JOIN mantenendo l'ordine DESC restituito da MySQL
        const ordini = [];
        const perId = {};

        data.righe.forEach(riga => {
            if (!perId[riga.ordine_id]) {
                perId[riga.ordine_id] = {
                    id: riga.ordine_id,
                    data: new Date(riga.data_ordine).toLocaleDateString("it-IT"),
                    totale: parseFloat(riga.totale).toFixed(2),
                    stato: riga.stato,
                    articoli: []
                };
                ordini.push(perId[riga.ordine_id]);
            }
            perId[riga.ordine_id].articoli.push(riga);
        });

        ordini.forEach(ordine => {
            const article = document.createElement("article");
            article.classList.add("ordine");

            const titolo = document.createElement("h3");
            titolo.textContent = "Ordine n. " + ordine.id + " del " + ordine.data + " — " + ordine.stato + " — Totale " + ordine.totale + " €";
            article.appendChild(titolo);

            const ul = document.createElement("ul");
            ordine.articoli.forEach(a => {
                const li = document.createElement("li");
                li.textContent = a.titolo + " × " + a.quantita + " (" + parseFloat(a.prezzo_unitario).toFixed(2) + " € cad.)";
                ul.appendChild(li);
            });
            article.appendChild(ul);

            lista.appendChild(article);
        });
    }
    catch (err) {
        console.error("Errore ordini:", err);
        lista.textContent = "Errore nel recupero degli ordini.";
    }
}

async function caricaStatistiche() {
    try {
        const res = await fetch("/api/stats/utente", { credentials: "include" });
        if (!res.ok) {
            return;
        }
        statsSalvate = await res.json();
        ridisegnaGrafici();
    }
    catch (err) {
        console.error("Errore statistiche:", err);
    }
}

function ridisegnaGrafici() {
    if (!statsSalvate) {
        return;
    }

    // 1. PieChart: spesa per categoria
    const divCat = document.getElementById("grafico-categorie");
    if (statsSalvate.perCategoria.length == 0) {
        divCat.textContent = "Nessun ordine ancora presente.";
    }
    else {
        const dataCat = new google.visualization.DataTable();
        dataCat.addColumn("string", "Categoria");
        dataCat.addColumn("number", "Spesa (€)");
        // mysql2 restituisce SUM/DECIMAL come stringhe: parseFloat prima di aggiungerli alla DataTable
        statsSalvate.perCategoria.forEach(r => {
            dataCat.addRow([r.categoria, parseFloat(r.totale)]);
        });

        const pie = new google.visualization.PieChart(divCat);
        pie.draw(dataCat, {
            title: "Spesa per categoria",
            colors: PALETTE
        });
    }

    // 2. ColumnChart: spesa per mese
    const divMesi = document.getElementById("grafico-mesi");
    if (statsSalvate.perMese.length == 0) {
        divMesi.textContent = "Nessun ordine ancora presente.";
    }
    else {
        const dataMesi = new google.visualization.DataTable();
        dataMesi.addColumn("string", "Mese");
        dataMesi.addColumn("number", "Spesa (€)");
        statsSalvate.perMese.forEach(r => {
            dataMesi.addRow([r.mese, parseFloat(r.totale)]);
        });

        const col = new google.visualization.ColumnChart(divMesi);
        col.draw(dataMesi, {
            title: "Spesa per mese",
            colors: [PALETTE[0]],
            legend: { position: "none" }
        });
    }
}
