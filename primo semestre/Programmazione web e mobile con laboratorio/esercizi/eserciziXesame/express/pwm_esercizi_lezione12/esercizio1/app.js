// Funzione per generare un numero casuale tra 1 e 10
function generateRandomNumber() {
    return Math.floor(Math.random() * 10) + 1;
}

// Chiama la funzione e stampa il risultato
let randomNumber = generateRandomNumber();
console.log("Il numero casuale generato è: " + randomNumber);
