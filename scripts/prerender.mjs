import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { paths, render } from '../node_modules/.portfolio-render/render.js'

const template = await readFile('dist/index.html', 'utf8')
for (const path of paths) {
  const { title, html } = render(path)
  const directory = join('dist', path)
  await mkdir(directory, { recursive: true })
  const document = template.replace('<title>Portfolio</title>', () => '<title>' + title + '</title>').replace('<!--app-->', () => html)
  await writeFile(join(directory, 'index.html'), document)
  if (path !== '/') await writeFile(join('dist', path + '.html'), document)
}
