# Setup server MCP (una volta per PC)

I due server sono già dichiarati in `opencode.json`. Nessuno dei due va avviato manualmente: OpenCode li lancia da solo quando serve.

## 1. Verifica Node.js (richiesto da filesystem, deve essere >= v22)

```bash
node --version   # deve essere v22 o superiore
npm --version
npx --version
```

Se hai una versione inferiore, aggiorna Node.js (es. con `nvm install 22`).

## 2. filesystem — ricerca locale nel vault

Non richiede installazione globale né avvio manuale. OpenCode lo avvia automaticamente con `npx` al primo utilizzo, puntato al vault:

```bash
npx -y @modelcontextprotocol/server-filesystem /home/david/appunti_terzo_anno_informatica
```

**Gli amici:** sostituiscono `/home/david/appunti_terzo_anno_informatica` con il percorso del vault sul loro PC.

## 3. fetch — lettura pagine web (Python, non npm)

Il server fetch **non è un pacchetto npm**: è `mcp-server-fetch` su PyPI (Python). È già installato in `~/.local/bin/mcp-server-fetch` e il percorso è nella tua `PATH`. La configurazione in `opencode.json` punta già a quel percorso.

Verifica:
```bash
which mcp-server-fetch   # deve restituire /home/david/.local/bin/mcp-server-fetch
mcp-server-fetch --help
```

Se manca, reinstallalo:
```bash
python3 -m pip install --user --break-system-packages mcp-server-fetch
```

## Verifica finale

Riavvia OpenCode. I due server dovrebbero risultare connessi, senza errori di "command not found" né "connection refused". Non devi avviare nulla a mano.
