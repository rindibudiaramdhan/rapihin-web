import { randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { localCode } from '../server/auth/local-code.mjs'

const keyFile = new URL('../.local-db/otp.key', import.meta.url)

export function localOtpKey() {
  try {
    writeFileSync(keyFile, randomBytes(32).toString('hex'), { flag: 'wx', mode: 0o600 })
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
  }
  const key = readFileSync(keyFile, 'utf8')
  if (!/^[a-f0-9]{64}$/.test(key)) throw new Error('Invalid local OTP key')
  return key
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const id = process.argv[2]
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id)) throw new Error('Expected challengeId')
  console.log(localCode(readFileSync(keyFile, 'utf8'), id))
}
