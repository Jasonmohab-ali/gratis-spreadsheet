// Keep the client's working directory and its .env out of the server.
process.chdir(import.meta.dirname)
process.env.XMCP_TELEMETRY_DISABLED = 'true'
process.env.DOTENV_CONFIG_QUIET = 'true'
await import('./dist/stdio.js')
