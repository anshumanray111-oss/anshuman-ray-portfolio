import { lazy, Suspense, useEffect, useState, type CSSProperties } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { characters } from './characters'
import styles from './dimensions.module.css'
const Environment=lazy(()=>import('./CharacterScene'))
export default function Universe(){
 const [params]=useSearchParams(),[filter,setFilter]=useState('All worlds'),[motion,setMotion]=useState(false),[webgl,setWebgl]=useState(false)
 const character=characters.find(c=>c.id===params.get('world'))??characters[0],index=characters.indexOf(character)
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setMotion(!media.matches);change();media.addEventListener('change',change);const c=document.createElement('canvas').getContext('webgl2');setWebgl(!!c);c?.getExtension('WEBGL_lose_context')?.loseContext();return()=>media.removeEventListener('change',change)},[])
 const palette={'--world':character.palette[0],'--secondary':character.palette[1],'--accent':character.palette[2]} as CSSProperties
 return <div className={styles.universe} style={palette}>
   <div className={styles.heading}><span>ANOTHER SIDE OF ME</span><span>17 CHARACTERS / 06 WORLDS</span></div>
   <nav className={styles.franchises} aria-label="Anime franchises">{['All worlds',...new Set(characters.map(c=>c.franchise))].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</nav>
   <nav className={styles.characters} aria-label="Anime characters">{characters.filter(c=>filter==='All worlds'||c.franchise===filter).map(c=><Link key={c.id} to={'?world='+c.id} preventScrollReset aria-current={c.id===character.id?'page':undefined}>{c.name}</Link>)}</nav>
   <article className={styles.dimension}>
     <div className={styles.environment} aria-hidden="true">{webgl&&<Suspense fallback={null}><Environment character={character} motion={motion}/></Suspense>}</div>
     <div className={styles.profile}>
       <p className={styles.eyebrow}>{character.franchise} / DIMENSION {String(index+1).padStart(2,'0')}</p>
       <h2>{character.name}</h2><p className={styles.place}>{character.place}</p>
       <p className={styles.theme}>{character.theme}</p>
       <div className={styles.artPending}>CHARACTER ARTWORK PENDING<span>Reserved for authorized artwork of {character.name}.</span></div>
     </div>
     <button className={styles.motion} onClick={()=>setMotion(!motion)} aria-pressed={!motion}>{motion?'Pause environment':'Resume environment'}</button>
   </article>
   <section className={styles.voices} aria-labelledby="voices-title">
     <div><span className={styles.eyebrow}>THE IDEAS THAT STAY WITH US</span><h3 id="voices-title">Voices of<br/>My Universe<span>.</span></h3></div>
     <div className={styles.reflection}><p className={styles.eyebrow}>AN ORIGINAL REFLECTION · {character.theme.toUpperCase()}</p><p>{character.reflection}</p><p className={styles.pending}>Authentic dialogue and episode or chapter references are pending verification. This reflection is original portfolio commentary, not an anime quote.</p></div>
   </section>
   <nav className={styles.next} aria-label="Character dimensions"><Link to={'?world='+characters[(index+16)%17].id} preventScrollReset>← {characters[(index+16)%17].name}</Link><Link to={'?world='+characters[(index+1)%17].id} preventScrollReset>{characters[(index+1)%17].name} →</Link></nav>
 </div>
}
