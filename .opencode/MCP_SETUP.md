# Setup server MCP (una volta per PC)

I due server sono già dichiarati in `opencode.json`. Nessuno dei due va avviato manualmente: OpenCode li lancia da solo quando serve.

## 1. Verifica Node.js (richiesto da entrambi, deve essere >= v22)

```bash
node --version   # deve essere v22 o superiore
npm --version
npx --version
```

Se hai una versione inferiore, aggiorna Node.js (es. con `nvm install 22`).

## 2. filesystem — ricerca locale nel vault (sostituisce obsidian-search)

Non richiede installazione globale né avvio manuale. OpenCode lo avvia automaticamente con `npx` al primo utilizzo, puntato al vault:

```bash
npx -y @modelcontextprotocol/server-filesystem /home/david/appunti_terzo_anno_informatica
```

**Gli amici:** sostituiscono `/home/david/appunti_terzo_anno_informatica` con il percorso del vault sul loro PC.

## 3. fetch — server locale

OpenCode avvia il server tramite `npx` al primo utilizzo; non serve un'installazione globale né usare `sudo`:

```bash
npx -y mcp-server-fetch-typescript
```

Il comando è già configurato in `opencode.json`.

## Verifica finale

Riavvia OpenCode. I due server dovrebbero risultare connessi, senza errori di "command not found" né "connection refused". Non devi avviare nulla a mano.
