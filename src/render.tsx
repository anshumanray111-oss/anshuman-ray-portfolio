import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { App, pageTitle } from './App'
import { sections } from './sections'

export const paths = ['/', ...sections.map(section => section.path), '/my-universe']
export function render(path: string) {
  const base = import.meta.env.BASE_URL
  const location = base.replace(/\/$/, '') + path
  return { title: pageTitle(path), html: renderToString(<StaticRouter basename={base} location={location}><App /></StaticRouter>) }
}
