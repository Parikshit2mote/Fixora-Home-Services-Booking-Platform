// Combine the Vite build into a single file for the classroom demo.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'

const files = readdirSync('dist/assets')
const css = readFileSync(
  'dist/assets/' + files.find((f) => f.endsWith('.css')),
  'utf8',
)
let js = readFileSync(
  'dist/assets/' + files.find((f) => f.endsWith('.js')),
  'utf8',
)
for (const file of readdirSync('dist/images')) {
  const data = readFileSync('dist/images/' + file, 'base64')
  js = js.replaceAll('./images/' + file, 'data:image/webp;base64,' + data)
}
const html = readFileSync('dist/index.html', 'utf8')
  .replace(/<script .*?<\/script>/, '')
  .replace(/<link rel="stylesheet".*?>/, () => '<style>' + css + '</style>')
  .replace(
    '</body>',
    () =>
      '<script>' + js.replaceAll('</script', '<\\/script') + '</script></body>',
  )
writeFileSync('../Fixora-Demo.html', html)
