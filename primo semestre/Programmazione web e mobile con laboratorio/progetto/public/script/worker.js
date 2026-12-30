// [MIO] Web Worker condiviso (lezione 17): gira in un thread separato e non vede il DOM.
// Gestisce due azioni tramite il campo "azione":
// - "calcolaTotale": somma i subtotali del carrello e restituisce il totale formattato (usato da cart.js)
// - "filtraCatalogo" (predefinita): filtra e ordina il catalogo (usato da catalogue.js)
onmessage = function (e) {
    if (e.data.azione === "calcolaTotale") {
        let totale = 0;
        const subtotali = Array.isArray(e.data.subtotali) ? e.data.subtotali : [];
        subtotali.forEach(valore => {
            const numero = parseFloat(valore);
            if (!isNaN(numero)) {
                totale += numero;
            }
        });
        postMessage(totale.toFixed(2));
        return;
    }

    const { prodotti, filtri } = e.data;
    const testo = filtri.ricerca.trim().toLowerCase();
    const maxPrezzo = filtri.maxPrezzo === "" ? null : parseFloat(filtri.maxPrezzo);

    const risultato = prodotti.filter(p =>
        p.titolo.toLowerCase().includes(testo) &&
        (filtri.categoria === "" || p.categoria === filtri.categoria) &&
        (filtri.condizione === "" || p.condizione === filtri.condizione) &&
        (maxPrezzo === null || isNaN(maxPrezzo) || parseFloat(p.prezzo) <= maxPrezzo)
    );

    // ordinamento scelto dall'utente (i prezzi da mysql2 arrivano come stringhe: uso parseFloat)
    if (filtri.ordine === "prezzo-crescente") {
        risultato.sort((a, b) => parseFloat(a.prezzo) - parseFloat(b.prezzo));
    }
    else if (filtri.ordine === "prezzo-decrescente") {
        risultato.sort((a, b) => parseFloat(b.prezzo) - parseFloat(a.prezzo));
    }
    else if (filtri.ordine === "titolo-az") {
        risultato.sort((a, b) => a.titolo.localeCompare(b.titolo, "it"));
    }

    postMessage(risultato);
};