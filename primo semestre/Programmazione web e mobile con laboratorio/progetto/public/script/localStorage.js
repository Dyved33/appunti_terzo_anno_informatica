// con localStorage il carrello resta passando da una pagina all'altra (e dopo la chiusura del browser) senza salvarlo sul server finché l'ordine non è confermato.
// N.B. Il token JWT invece NON sta nel localStorage perché un attacco XSS lo ruberebbe
// N.B. salvo solo id e quantità chiedendo il resto al server

function leggiCarrello() {
    const salvato = localStorage.getItem("carrello");// null se la chiave non esiste ancora
    
    if (salvato === null) {
        return [];
    }

    try {
        const carrello = JSON.parse(salvato);// conversione ad array
        if (Array.isArray(carrello)) {
            return carrello;
        }
        return [];
    }
    catch (err) {
        return [];
    }
}

function salvaCarrello(carrello) {
    localStorage.setItem("carrello", JSON.stringify(carrello));
}

function svuotaCarrello() { // dopo un ordine confermato e al logout
    localStorage.removeItem("carrello");
}

// se il prodotto è già nel carrello somma la quantità, altrimenti aggiunge un nuovo elemento
function aggiungiAlCarrello(id, quantita) {
    const carrello = leggiCarrello();

    // find restituisce il primo elemento che soddisfa la condizione, oppure undefined
    const presente = carrello.find(articolo => articolo.id === id);

    if (presente) {
        presente.quantita += quantita;// presente è un riferimento all'oggetto dentro l'array
    }
    else {
        carrello.push({ id: id, quantita: quantita });
    }

    salvaCarrello(carrello);
}

// filter crea un nuovo array  contenente solo gli elementi che rispettano la condizione
function rimuoviDalCarrello(id) {
    const carrello = leggiCarrello().filter(articolo => articolo.id !== id);
    salvaCarrello(carrello);
}

// aggiorna la quantità di un articolo già presente nel carrello
function aggiornaQuantitaCarrello(id, nuovaQuantita) {
    const carrello = leggiCarrello();
    const presente = carrello.find(articolo => articolo.id === id);
    if (presente) {
        presente.quantita = nuovaQuantita;
        salvaCarrello(carrello);
    }
}
