# Desktop import guide

This guide covers ChatWise and Cherry Studio, which require manual JSON import.

```bash
npx -y superpowers-mcp setup --print-config
```

Install Node.js with npm first and restart the desktop app after saving its configuration. On Windows, use the generated `cmd.exe` wrapper: `npx.cmd` cannot be spawned directly by MCP clients that use `shell: false`. If the GUI still cannot find `npx`, add the Node.js installation directory to the user's PATH and restart the desktop app. This installs the Superpowers MCP connection, not the desktop application. Tool execution also depends on the model and the client's available capabilities.

## ChatWise and Cherry Studio

Copy this complete JSON, or generate it with `npx -y superpowers-mcp setup --print-config` (`--bun` selects `bunx`).

macOS / Linux:

```json
{
  "mcpServers": {
    "superpowers": {
      "command": "npx",
      "args": ["-y", "--prefer-offline", "superpowers-mcp@7.1.2"]
    }
  }
}
```

Windows:

```json
{
  "mcpServers": {
    "superpowers": {
      "command": "cmd.exe",
      "args": ["/d", "/s", "/c", "npx", "-y", "--prefer-offline", "superpowers-mcp@7.1.2"]
    }
  }
}
```

On Windows, `--bun` emits the same wrapper with `bunx superpowers-mcp@7.1.2` as the inner command.

### ChatWise

[Add Superpowers to ChatWise](https://chatwise.app/mcp-add?json=eyJtY3BTZXJ2ZXJzIjp7InN1cGVycG93ZXJzIjp7ImNvbW1hbmQiOiJucHgiLCJhcmdzIjpbIi15IiwiLS1wcmVmZXItb2ZmbGluZSIsInN1cGVycG93ZXJzLW1jcEA3LjEuMSJdfX19)

ChatWise must already be installed. The linked JSON uses the macOS/Linux `npx` form; on Windows, generate fresh JSON with `setup --print-config` and import that instead. Alternatively, copy the JSON, open **Settings → Tools → + → Import JSON from Clipboard**, then enable tools for the chat. Use the MCP Tools chat workflow: ChatWise's current Agent preview documents MCP as disabled in that mode.

### Cherry Studio

Open **Settings → MCP → MCP Servers → Add → Import from JSON**, paste the JSON, save and enable the server. If using manual creation, choose **stdio**, name `superpowers`, and use either the macOS/Linux `npx` form or the Windows `cmd.exe` form shown above. Then open **Work → Agent menu → Edit → MCP** and enable this server for the intended Agent.

## Verify the connection

Ask the assistant: **Use `list_skills`, then use `read_skill` with `section="outline"` for `brainstorming`.** Confirm that actual tool results appear, then load one returned section. Prompts and resources vary by client; the tool-based path is the common verification route.

## References

- [ChatWise JSON import and install links](https://docs.chatwise.app/tools)
- [ChatWise Agent preview limitations](https://docs.chatwise.app/agent)
- [Cherry Studio MCP setup and Agent binding](https://docs.cherryai.com.cn/advanced-basic/extensions/mcp)

Import formats were checked against these sources on 2026-09-13. Automated checks exercise configuration generation, preservation and removal, including direct Windows spawning through `cmd.exe`; desktop GUI connections have not been tested on physical Windows/Linux installations.
