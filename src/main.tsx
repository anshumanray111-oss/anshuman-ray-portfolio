import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'

const container = document.getElementById('root')!
const app = <BrowserRouter><App /></BrowserRouter>
if (container.childElementCount) hydrateRoot(container, app)
else createRoot(container).render(app)
