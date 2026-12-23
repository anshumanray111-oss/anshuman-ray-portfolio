import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import { CinematicHome } from './CinematicHome'
import { SectionContent } from './SectionContent'
import { sections, type Section } from './sections'
import styles from './layout.module.css'

const Universe = lazy(() => import('./universe/Universe'))

function UniverseEntry() {
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const loading = <p role="status">Opening My Universe…</p>
  return <>
    <h1 tabIndex={-1}>My Universe</h1>
    <Link className={styles.homeLink} to="/">← Return to portfolio</Link>
    {ready ? <Suspense fallback={loading}><Universe /></Suspense> : loading}
  </>
}

export function pageTitle(path: string) {
  const route = path.replace(/\/$/, '') || '/'
  if (route === '/') return 'Anshuman Ray · Portfolio'
  if (route === '/my-universe') return 'My Universe'
  return (sections.find(section => section.path === route)?.name ?? 'Page not found') + ' · Anshuman Ray'
}

function Navigation() {
  return <nav aria-label="Professional sections" className={styles.links}>
    {sections.map(section => <NavLink key={section.path} to={section.path}>{section.name}<span aria-hidden="true"> ↗</span></NavLink>)}
  </nav>
}

function Professional({ section }: { section: Section }) {
  const index=sections.indexOf(section)
  const next=sections[(index+1)%sections.length]
  return <>
    <div className={styles.sectionMeta}><Link to="/">← BACK TO PORTFOLIO</Link><span>0{index+1} / 07 — {section.name.toUpperCase()}</span></div>
    <h1 tabIndex={-1}>{section.name}</h1>
    <p className={styles.sectionIntro}>{section.description}</p>
    <SectionContent section={section} /><div className={styles.sectionFooter}><Link to="/">← Portfolio hub</Link><Link to={next.path}>Next destination: {next.name} ↗</Link></div><Navigation />
  </>
}

export function App() {
  const { pathname, key } = useLocation()
  const action = useNavigationType()
  const portalEntries = useRef(new Map<string, string>())
  const previous = useRef(pathname)
  useEffect(() => {
    document.title = pageTitle(pathname)
    if (previous.current !== pathname) {
      window.scrollTo({top:0,behavior:'instant'})
      const origin = action === 'POP' && pathname === '/' && portalEntries.current.get(key)
      const target = origin ? document.getElementById(origin) : document.querySelector<HTMLElement>('main h1')
      target?.focus()
    }
    previous.current = pathname
  }, [pathname, key, action])
  const universe = pathname.replace(/\/$/, '') === '/my-universe'
  return <div className={universe ? styles.universe : styles.portfolio}>
    <a className={styles.skip} href="#main">Skip to content</a>
    {pathname !== '/' && <header><Link to="/">Anshuman Ray</Link><NavLink to="/my-universe">My Universe</NavLink></header>}
    <main id="main" tabIndex={-1} className={pathname === '/' ? styles.hubMain : sections.some(s=>s.path===pathname)?styles.exhibit:undefined}><Routes>
      <Route path="/" element={<CinematicHome />} />
      {sections.map(section => <Route key={section.path} path={section.path} element={<Professional section={section} />} />)}
      <Route path="/my-universe" element={<UniverseEntry />} />
      <Route path="*" element={<><h1 tabIndex={-1}>Page not found</h1><Link to="/">Return to portfolio</Link></>} />
    </Routes></main>
  </div>
}
