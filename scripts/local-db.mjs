import { randomBytes } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'

// Keep credentials stable across restarts. Never load the Neon environment.
for (const target of ['dev', 'test']) {
  const dir = new URL(`../.local-db/${target}/`, import.meta.url)
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  for (const role of ['admin', 'migrator', 'app']) {
    try {
      writeFileSync(new URL(role, dir), randomBytes(32).toString('hex'), {
        flag: 'wx', mode: 0o600,
      })
    } catch (error) {
      if (error.code !== 'EEXIST') throw error
    }
  }
}
