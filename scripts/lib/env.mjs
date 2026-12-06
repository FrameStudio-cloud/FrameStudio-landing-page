/**
 * Minimal .env reader for the scripts.
 *
 * The app itself goes through Vite; these scripts run before or outside it, and
 * the capture pipeline needs the storage keys. Existing environment variables
 * always win, so a shell export overrides a file.
 */
import fs from 'node:fs'

export function loadEnv(files = ['.env.local', '.env']) {
  for (const file of files) {
    if (!fs.existsSync(file)) continue
    for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
      const match = /^([A-Z0-9_]+)\s*=\s*(.*)$/.exec(line.trim())
      if (!match || match[1] in process.env) continue
      process.env[match[1]] = match[2].trim().replace(/^["']|["']$/g, '')
    }
  }
}
