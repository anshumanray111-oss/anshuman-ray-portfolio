import { useEffect, useState } from 'react'
export function useScenePreferences(){
 const [reduced,setReduced]=useState(true),[hidden,setHidden]=useState(false),[webgl,setWebgl]=useState(false)
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setReduced(media.matches),visibility=()=>setHidden(document.hidden)
  change();visibility();media.addEventListener('change',change);document.addEventListener('visibilitychange',visibility)
  const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2');setWebgl(!!context);context?.getExtension('WEBGL_lose_context')?.loseContext()
  return()=>{media.removeEventListener('change',change);document.removeEventListener('visibilitychange',visibility)}
 },[])
 return {reduced,still:reduced||hidden,webgl}
}
