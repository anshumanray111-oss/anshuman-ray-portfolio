import { useEffect, useRef, useState, lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { sections } from './sections'
import { asset } from './asset'
import './cinematic.css'
const Intro = lazy(() => import('./FilmIntro'))
const resume=asset('cinematic/Anshuman-Ray-Resume.pdf')
export function CinematicHome(){
 const [intro,setIntro]=useState(false),[closing,setClosing]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLElement|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null)
 useEffect(()=>{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem('ar-film-seen'))setIntro(true)},[])
 const finish=()=>{setIntro(false);sessionStorage.setItem('ar-film-seen','1');requestAnimationFrame(()=>document.querySelector<HTMLElement>('.hero-copy h1')?.focus({preventScroll:true}))}
 const replay=()=>{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){window.scrollTo(0,0);setIntro(true)}}
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key.toLowerCase()==='r'&&!e.ctrlKey&&!e.metaKey&&!dialog.current?.open&&!['INPUT','TEXTAREA'].includes((e.target as HTMLElement).tagName))replay()};window.addEventListener('keydown',key);return()=>{window.removeEventListener('keydown',key);if(timer.current)clearTimeout(timer.current)}},[])
 useEffect(()=>{if(!intro)return;const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=old}},[intro])
 const hire=()=>{trigger.current=document.activeElement as HTMLElement;setClosing(false);dialog.current?.showModal();document.body.style.overflow='hidden'}
 const close=()=>{if(closing)return;setClosing(true);timer.current=setTimeout(()=>{dialog.current?.close();document.body.style.overflow='';setClosing(false);trigger.current?.focus()},matchMedia('(prefers-reduced-motion: reduce)').matches?0:260)}
 useEffect(()=>()=>{document.body.style.overflow=''},[])
 return <div className="cinema-home">
 <nav className="cinema-nav" aria-label="Main navigation"><Link className="wordmark" to="/" aria-label="Anshuman Ray home">AR</Link><span className="nav-rule"/><div><Link to="/about">About</Link><a href="#services">Services</a><a href="#work">Work</a><button onClick={hire}>Contact</button><Link to="/my-universe">My Universe</Link></div></nav>
 <section className="cinema-hero" onPointerMove={e=>{e.currentTarget.style.setProperty('--shine',`${20+e.clientX/window.innerWidth*65}%`)}}>
 <img key={intro ? "intro" : "revealed"} className="hero-portrait" src={asset('cinematic/portrait.png')} alt="Anshuman Ray wearing sunglasses and a white shirt with blue trim" fetchPriority="high"/>
 <div className="hero-copy"><p className="hero-label">DEVELOPMENT / DATA / AUTOMATION</p><h1 tabIndex={-1}>ANSHUMAN<br/>RAY</h1><h2>Independent Developer &amp; Data Analyst</h2><p className="specialties">Python Development · Data Analytics · Automation</p><p className="statement">Building practical, intelligent and data-driven digital solutions.</p><div className="hero-actions"><a className="silver-button" href="#work">Explore My Work <span>↗</span></a><a href={resume} target="_blank" rel="noreferrer">View Résumé <span>↗</span></a><button onClick={hire}>Hire Me <span>↗</span></button></div><a className="download-resume" href={resume} download>Download résumé PDF ↓</a></div>
 <div className="hero-bottom"><button onClick={replay}>↶ Replay intro</button><a href="#work">SCROLL TO EXPLORE ↓</a></div>
 </section>
 <section className="cinema-services" id="services"><p className="eyebrow">01 / HOW I CAN HELP</p><h2>Ideas into<br/><em>working solutions.</em></h2><div className="service-list">{[['Python Development','Practical scripts and applications built around the problem you need to solve.'],['Data Analytics','Clean data, meaningful analysis and clear dashboards that support decisions.'],['Automation','Connect repetitive steps into reliable workflows and make everyday work simpler.']].map(([name,body],i)=><article key={name}><span>0{i+1}</span><h3>{name}</h3><p>{body}</p></article>)}</div></section>
 <section className="cinema-work" id="work"><p className="eyebrow">02 / SELECTED WORK</p><h2>Built with purpose.</h2>{[['Bengaluru Road Safety Intelligence','Python · SQL · Power BI','road-safety.png','Analysis of crash patterns across Bengaluru, with dashboards for exploring road safety data.'],['OpenAWS Study Hub','Web Development · Automation','openaws.png','A structured platform for learning, tracking progress and organizing technical resources.'],['AI Image Enhancer','JavaScript · API Integration','image-enhancer.png','An image processing interface with enhancement, comparison and download workflows.']].map(([title,tags,img,desc],i)=><Link className="work-item" to="/projects" key={title}><div><small>0{i+1} / {tags}</small><h3>{title}</h3><p>{desc}</p><span>Explore project ↗</span></div><img src={asset('media/'+img)} alt={title+' project preview'} loading="lazy"/></Link>)}</section>
 <footer className="cinema-footer"><p>HAVE SOMETHING IN MIND?</p><button onClick={hire}>Let’s work together <span>↗</span></button><nav aria-label="Professional background">{sections.map(s=><Link key={s.path} to={s.path}>{s.name}</Link>)}<Link to="/my-universe">My Universe</Link></nav><small>ANSHUMAN RAY · INDEPENDENT DEVELOPER &amp; DATA ANALYST</small></footer>
 <dialog ref={dialog} className={'hire-dialog'+(closing?' closing':'')} aria-labelledby="hire-title" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}><div className="hire-inner"><button className="close-dialog" onClick={close} aria-label="Close contact panel">×</button><p className="eyebrow">START A CONVERSATION</p><h2 id="hire-title">Let's Work Together</h2><p>Have a project or professional opportunity in mind? Let's connect.</p><div className="contact-options"><a href="https://www.fiverr.com/anshumand10" target="_blank" rel="noreferrer">Fiverr <span>↗</span><small>Explore my freelance services</small></a><a href="mailto:jibanray404@gmail.com">Email <span>↗</span><small>jibanray404@gmail.com</small></a><a href="https://www.linkedin.com/in/anshuman-ray-24a3b2254/" target="_blank" rel="noreferrer">LinkedIn <span>↗</span><small>Professional profile</small></a></div></div></dialog>
 {intro&&<Suspense fallback={<div className="film-loader"><p>SETTING THE SCENE</p><button onClick={finish}>Skip intro</button></div>}><Intro onFinish={finish}/></Suspense>}
 </div>
}


