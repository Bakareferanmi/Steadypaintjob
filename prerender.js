// Writes each page's HTML into the built files so crawlers can read the text
import { readFileSync, writeFileSync, rmSync } from 'node:fs'
import { render } from './dist-server/entry-server.js'

for (const [file, path] of [['index', ''], ['privacy', '/privacy'], ['terms', '/terms']]) {
  const out = `dist/${file}.html`
  writeFileSync(out, readFileSync(out, 'utf8').replace('<!--app-->', () => render(path)))
}
rmSync('dist-server', { recursive: true })
