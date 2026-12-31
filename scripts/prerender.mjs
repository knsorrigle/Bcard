// Writes the rendered page into dist/index.html, so the content is there before any script runs.
import { readFile, rm, writeFile } from 'node:fs/promises'

const { render } = await import('../.ssr/entry-server.js')
const file = new URL('../dist/index.html', import.meta.url)
const html = await readFile(file, 'utf8')
if (!html.includes('<!--app-->')) throw new Error('dist/index.html has no <!--app--> slot')
await writeFile(
  file,
  html.replace('<!--app-->', () => render()),
)
await rm(new URL('../.ssr', import.meta.url), { recursive: true })
console.log('prerendered dist/index.html')
