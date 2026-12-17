// Writes dist/sw.js after a build, listing everything the game needs to run offline.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const out = 'dist'
const hash = createHash('sha256')
const files = readdirSync(out, { recursive: true, withFileTypes: true })
  // Every browser with workers reads woff2, so the older font copies stay online only.
  .filter((f) => f.isFile() && !f.name.endsWith('.woff') && f.name !== 'sw.js')
  .map((f) => join(f.parentPath, f.name))
  .sort()
  .map((path) => {
    hash.update(readFileSync(path))
    const url = '/' + relative(out, path).replaceAll('\\', '/')
    return url === '/index.html' ? '/' : url
  })
const version = hash.digest('hex').slice(0, 10)
const code = readFileSync('scripts/worker.js', 'utf8')
  .replace('__FILES__', () => JSON.stringify(files))
  .replace('__VERSION__', version)
writeFileSync(join(out, 'sw.js'), code)
console.log(`offline copy ${version}, ${files.length} files`)
