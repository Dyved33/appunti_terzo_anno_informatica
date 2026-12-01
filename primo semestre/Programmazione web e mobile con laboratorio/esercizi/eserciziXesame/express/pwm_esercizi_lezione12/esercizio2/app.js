// Genera un numero casuale tra 1 e 10
const randomNumber = Math.floor(Math.random() * 10) + 1;

console.log("Indovina il numero tra 1 e 10.");

// Processa l'input dell'utente da stdin
process.stdin.on("data", function (input) {
    const guess = parseInt(input);
    // Controlla se il numero indovinato è corretto
    if (guess === randomNumber) {
        console.log("Complimenti! Hai indovinato il numero!");
        process.exit();  // Termina il processo
    } else if (guess < randomNumber) {
        console.log("Troppo basso! Prova ancora.");
    } else if (guess > randomNumber) {
        console.log("Troppo alto! Prova ancora.");
    } else {
        console.log("Per favore inserisci un numero valido.");
    }
});
