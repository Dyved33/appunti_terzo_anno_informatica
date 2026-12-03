# OpenCode `fetch` MCP Fix

## 1. Installed `mcp-server-fetch`
- Created a Python virtual environment at `~/.local/share/mcp-server-fetch/venv`
- Installed `mcp-server-fetch` (`2026.11.27`) inside that virtual environment
- Symlinked `~/.local/share/mcp-server-fetch/venv/bin/mcp-server-fetch` to `~/.local/bin/mcp-server-fetch` (which is in `$PATH`)

## 2. Fixed `notes_firenze/opencode.json`
Removed the extra `"servers"` wrapper under `"mcp"` (lines 50–55) so `filesystem` and `fetch` are defined directly under `"mcp"`:

**Before:**
```json
  "mcp": {
    "servers": {
      "filesystem": { "type": "local", "command": ["npx", "-y", "@modelcontextprotocol/server-filesystem", "."], "disabled": false },
      "fetch": { "type": "local", "command": ["mcp-server-fetch"], "disabled": false }
    }
  },
```

**After:**
```json
  "mcp": {
    "filesystem": { "type": "local", "command": ["npx", "-y", "@modelcontextprotocol/server-filesystem", "."], "disabled": false },
    "fetch": { "type": "local", "command": ["/home/davide/.local/share/mcp-server-fetch/venv/bin/mcp-server-fetch"], "disabled": false }
  },
```
