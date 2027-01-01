// Bundles the action into dist/index.js and collects the licenses of everything bundled
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'

const result = await Bun.build({
  entrypoints: ['src/index.ts'],
  outdir: 'dist',
  target: 'node',
  format: 'esm',
  metafile: true
})

const licenses = new Set()
for (const input of Object.keys(result.metafile.inputs)) {
  const dir = input
    .replaceAll('\\', '/')
    .match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//)?.[1]
  if (!dir || !existsSync(`${dir}/package.json`)) continue

  const { name, license } = JSON.parse(
    readFileSync(`${dir}/package.json`, 'utf8')
  )
  const file = readdirSync(dir).find(f => /^licen[sc]e/i.test(f))
  const text = file ? readFileSync(`${dir}/${file}`, 'utf8') : ''
  licenses.add(`${name}\n${license}\n${text.replaceAll('\r\n', '\n').trim()}\n`)
}
writeFileSync('dist/licenses.txt', [...licenses].sort().join('\n'))
console.log(`Bundled dist/index.js with ${licenses.size} packages`)
