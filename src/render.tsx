import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { App, pageTitle } from './App'
import { sections } from './sections'

export const paths = ['/', ...sections.map(section => section.path), '/my-universe']
export function render(path: string) {
  return { title: pageTitle(path), html: renderToString(<StaticRouter location={path}><App /></StaticRouter>) }
}
