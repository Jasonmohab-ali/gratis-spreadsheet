import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('./node_modules/xmcp/dist/cli.js', import.meta.url))
const result = spawnSync(process.execPath, [cli, 'build'], {
  cwd: import.meta.dirname,
  stdio: 'inherit',
  env: { ...process.env, XMCP_TELEMETRY_DISABLED: 'true', DOTENV_CONFIG_QUIET: 'true' },
})
if (result.error) throw result.error
process.exitCode = result.status ?? 1
