import { randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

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
