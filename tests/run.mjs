import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { once } from 'node:events'

const [suite, ...args] = process.argv.slice(2)
const { QA_DIR, QA_URL, CHROMIUM_PATH } = process.env
const root = QA_DIR || join('test-results', suite + '-' + Date.now())

async function run(command, env) {
  console.log('node', ...command)
  const child = spawn(process.execPath, command, { stdio: 'inherit', env: { ...process.env, ...env } })
  const [code] = await once(child, 'close')
  if (code !== 0) process.exitCode = 1
}

if (suite === 'all') {
  for (const group of ['unit', 'mitra', 'customer', 'integration']) {
    await run([process.env.npm_execpath, 'run', 'test:' + group], { QA_DIR: join(root, group) })
  }
} else {
  const { chromium } = await import('playwright-core')
  const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
  const bundled = chromium.executablePath()
  const browser = CHROMIUM_PATH || (existsSync(bundled) || !existsSync(edge) ? bundled : edge)
  console.log('Bukti:', root)

  if (suite === 'customer') {
    const cases = [
      ['customer-access', '3'], ['customer-access', '4'], ['customer-policy'],
      ['customer-register', '5'], ['customer-dashboard', '2'], ['customer-profile', 'demo'],
    ]
    for (const [script, ...stage] of cases) {
      const dir = join(root, [script, ...stage].join('-'))
      await run(['tests/e2e/' + script + '.mjs', ...stage], {
        CHROMIUM_PATH: browser, QA_DIR: dir, DASHBOARD_EVIDENCE: dir, PROFILE_EVIDENCE: dir,
      })
    }
  } else if (suite === 'mitra' || suite === 'integration') {
    const { createServer } = await import('vite')
    const server = QA_URL ? null : await createServer({ server: { host: '127.0.0.1' } })
    try {
      await server?.listen()
      await run(['tests/e2e/mitra.mjs', ...args], {
        CHROMIUM_PATH: browser, QA_SUITE: suite, QA_DIR: root,
        QA_URL: QA_URL || server.resolvedUrls.local[0],
      })
    } finally {
      await server?.close()
    }
  } else throw Error('Kelompok tidak dikenal: ' + suite)
}
