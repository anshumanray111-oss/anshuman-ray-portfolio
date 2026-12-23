import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as T from 'three'
import type { Character } from './characters'
function World({character,motion}:{character:Character;motion:boolean}){
 const group=useRef<T.Group>(null),t=useRef(0)
 useFrame(({camera,pointer},d)=>{if(!motion)return;t.current+=d;if(group.current)group.current.rotation.y=Math.sin(t.current*.12)*.12;camera.position.x=T.MathUtils.damp(camera.position.x,pointer.x*.5,2,d);camera.lookAt(0,0,-3)})
 const [base,secondary,accent]=character.palette
 return <><color attach="background" args={['#090b13']}/><fog attach="fog" args={['#11141e',12,35]}/><ambientLight intensity={1.1}/><pointLight position={[4,4,4]} color={base} intensity={250}/><pointLight position={[-4,1,-3]} color={secondary} intensity={160}/>
 <group ref={group} position={[2,0,-3]}>
 <mesh position={[0,1,-4]}><sphereGeometry args={[2,32,24]}/><meshStandardMaterial color={base} emissive={base} emissiveIntensity={.8} roughness={.2}/></mesh>
 {[0,1,2].map(i=><mesh key={i} position={[0,1,-3]} rotation={[.4+i*.35,.3,i*.4]}><torusGeometry args={[2.6+i*.4,.012,6,100]}/><meshBasicMaterial color={i===1?accent:base}/></mesh>)}
 {Array.from({length:18},(_,i)=>{const x=Math.sin(i*3.7)*8,z=-i*.9,y=character.environment==='portal'?Math.cos(i*2)*4:-2;return <mesh key={i} position={[x,y,z]} rotation={[0,i*.7,character.environment==='portal'?.3:0]}>
 {character.environment==='mountain'?<coneGeometry args={[1.2+(i%3)*.5,3+(i%4),5]}/>:character.environment==='forest'?<coneGeometry args={[.9,5,7]}/>:character.environment==='portal'?<boxGeometry args={[1.5,2,.08]}/>:character.environment==='ocean'?<dodecahedronGeometry args={[.6+(i%3)*.3]}/>:<boxGeometry args={[.8,3+(i%4),.8]}/>}
 <meshStandardMaterial color={i%3===0?secondary:base} metalness={.65} roughness={.28} transparent opacity={character.environment==='portal'?.45:1}/></mesh>})}
 <mesh position={[0,-3,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color={character.environment==='ocean'?base:'#141622'} metalness={.8} roughness={.25}/></mesh>
 </group></>
}
export default function CharacterScene({character,motion}:{character:Character;motion:boolean}){
 const [visible,setVisible]=useState(true)
 useEffect(()=>{const update=()=>setVisible(!document.hidden);document.addEventListener('visibilitychange',update);return()=>document.removeEventListener('visibilitychange',update)},[])
 return <Canvas key={character.id} frameloop={motion&&visible?'always':'demand'} dpr={[1,1.25]} camera={{position:[0,1,12],fov:48}}><World character={character} motion={motion}/></Canvas>
}
