import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { sections } from './sections'
import { useScenePreferences } from './motion'
import { SceneBoundary } from './SceneBoundary'
import type { GalleryItem } from './GalleryScene'
import styles from './portal.module.css'
const Scene=lazy(()=>import('./ProjectsScene'))
const details=[['THE PERSON','Curiosity, perspective & a love for technology.','#a5ddd8',['COMPUTER SCIENCE','DATA ANALYTICS']],['THE FOUNDATION','Computer Science & Engineering · GIET Baniatangi','#e5be91',['B.TECH','CSE']],['THE TOOLKIT','From Python & SQL to clearer visual stories.','#b8a1e8',['PYTHON','SQL','POWER BI']],['SELECTED WORK','Bengaluru Road Safety Intelligence · OpenAWS · AI Image Enhancer','#b9e6df',['ANALYTICS','WEB','AI']],['THE PRACTICE','Data Analyst Intern · PAARSH Infotech Pvt. Ltd','#e9ac91',['EXPLORATION','ANALYSIS','REPORTING']],['THE LEARNING','Core Java · Data Science','#d4b4e9',['LIT','CODEWITHHARRY']],['SAY HELLO','A conversation is a good place to begin.','#a2d9c4',['EMAIL','LINKEDIN','GITHUB']]] as const
export function ProfessionalHub({onEnter,detail}:{detail:number;onEnter:(id:string)=>void}){
 const {reduced,still,webgl}=useScenePreferences(),[failed,setFailed]=useState(false),[active,setActive]=useState(0)
 const track=useRef<HTMLDivElement>(null),progress=useRef(0)
 const fail=useCallback(()=>setFailed(true),[])
 const fallback=reduced||!webgl||failed
 useEffect(()=>{
  const update=()=>{
   if(detail>=0){progress.current=detail/6;return}
   const node=track.current
   if(!node)return
   const range=node.offsetHeight-(node.firstElementChild as HTMLElement).offsetHeight
   progress.current=range>0?Math.min(1,Math.max(0,-node.getBoundingClientRect().top/range)):0
   setActive(Math.round(progress.current*6))
  }
  update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update)
  return()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update)}
 },[fallback,detail])
 const items=useMemo<GalleryItem[]>(()=>sections.map((s,i)=>({id:s.path.slice(1),title:s.name,eyebrow:details[i][0],subtitle:details[i][1],color:details[i][2],tags:[...details[i][3]]})),[])
 return <div ref={track} className={detail>=0?styles.backdrop:fallback?undefined:styles.track}><section className={styles.stage} aria-label="Professional portfolio">
 <div className={styles.spatial}>{!fallback&&<SceneBoundary onError={fail}><Suspense fallback={null}><Scene items={items} progress={progress} still={still} onFailure={fail} onSelect={i=>document.getElementById(items[i].id+'-portal')?.click()}/></Suspense></SceneBoundary>}</div>
 {detail<0&&<><div className={styles.identity}><h1>Anshuman Ray<span>.</span></h1><p className={styles.intro}>Computer Science Graduate | Aspiring Data Analyst<br/>AI &amp; Technology Enthusiast</p></div>
 <div className={styles.featured}><div className={styles.caption}><p className={styles.kicker}>{fallback?'Professional sections':'Scroll to explore'}</p><Link to={sections[active].path} onClick={()=>onEnter(items[active].id+'-portal')}>Enter {sections[active].name} &#8599;</Link></div></div>
 <nav className={styles.directory} aria-label="Professional sections">{sections.map((s,i)=><Link id={items[i].id+'-portal'} key={s.path} to={s.path} aria-current={active===i?'true':undefined} onClick={()=>onEnter(items[i].id+'-portal')}>{s.name}</Link>)}</nav></>}
 </section></div>
}
