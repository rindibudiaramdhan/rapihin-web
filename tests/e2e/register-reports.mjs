import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const root = 'docs/testing/register-customer'
const index = readFileSync('docs/testing/README.md', 'utf8')
const plan = readFileSync('docs/analisis-register-customer.md', 'utf8')
let cases = 0, images = 0, links = 0
for (const [,path] of plan.matchAll(/\]\(([^)]+)\)/g)) assert.ok(statSync(resolve('docs', path)).isFile())
for (const [i, count] of [5,7,6,6,8].entries()) {
  const n = i + 1
  const path = root + '/tahap-' + n + '.md'
  const md = readFileSync(path, 'utf8')
  assert.ok(index.includes('register-customer/tahap-' + n + '.md'))
  const rows = md.split(/\r?\n/).filter(line => line.startsWith('| T'))
  assert.equal(rows.length, count)
  for (const [j,line] of rows.entries()) {
    const id = 'T' + n + '-0' + (j+1)
    assert.ok(line.startsWith('| ' + id + ' |') && plan.includes('| ' + id + ' |'), id)
    if (id !== 'T5-08') assert.ok(line.includes('| Lulus |'), id)
    cases++
  }
  for (const [,target] of md.matchAll(/\]\(([^)]+)\)/g)) {
    if (target.startsWith('#')) {
      const headings = md.match(/^### .+$/gm) || []
      assert.ok(headings.some(h => h.slice(4).toLowerCase().replaceAll(' ', '-') === target.slice(1)), target)
    } else {
      const file = resolve(dirname(path), target)
      assert.ok(statSync(file).size > 0, target)
      if (target.endsWith('.png')) {
        const png = readFileSync(file)
        assert.equal(png.readUInt32BE(0), 0x89504e47)
        assert.equal(png.toString('ascii', -8 + png.length, png.length - 4), 'IEND')
        images++
      }
      if (target.endsWith('.json')) JSON.parse(readFileSync(file, 'utf8'))
    }
    links++
  }
}
console.log({ reports: 5, cases, links, images })
