import { Reflector } from 'three/addons/objects/Reflector.js'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as T from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

export interface GalleryItem { id:string; title:string; eyebrow:string; subtitle:string; color:string; image?:string; tags?:string[] }
interface GalleryProps {items:GalleryItem[];progress:{current:number};still:boolean;onSelect:(index:number)=>void;onFailure:()=>void}
const panelSize=[7.8,4.9] as const
const shots=[
 {eye:[-3,3.3,12],look:[.6,2.2,0],panel:[.5,2,4.7],rotation:-.12},
 {eye:[-13,6,15],look:[0,3,0],panel:[-4,3,3],rotation:-.5},
 {eye:[7,5,13],look:[0,3,0],panel:[4,2,4],rotation:.4},
 {eye:[3,1.2,10],look:[0,2.5,0],panel:[2,.7,4],rotation:.2},
 {eye:[12,8,10],look:[0,3,0],panel:[5,4,3],rotation:.65},
 {eye:[-2,6,15],look:[0,3,0],panel:[-1,3,5],rotation:-.1},
 {eye:[-7,3,17],look:[0,2,0],panel:[-2,1.5,5],rotation:-.3}
]
const details=[
 {eye:[-12,7,21],look:[0,3,0]},
 {eye:[2,7,8],look:[0,4,0]},
 {eye:[6,-.3,8],look:[0,2,0]},
 {eye:[10,4,4],look:[0,3,0]},
 {eye:[0,10,12],look:[0,3,0]},
 {eye:[-10,2,12],look:[0,2,0]}
]
const station=(i:number)=>new T.Vector3(...shots[i].panel as [number,number,number])
function rounded(w:number,h:number,r:number){const s=new T.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);return s}
function captionTexture(item:GalleryItem){
 const canvas=document.createElement('canvas')
 canvas.width=1600;canvas.height=1000
 const context=canvas.getContext('2d')!
 const shade=context.createLinearGradient(0,0,1300,0)
 shade.addColorStop(0,'rgba(9,19,38,.62)')
 shade.addColorStop(.75,'rgba(9,19,38,.03)')
 context.fillStyle=shade;context.fillRect(0,0,1600,1000)
 context.fillStyle='#dbf4ee';context.font='22px monospace'
 context.fillText(item.eyebrow,110,150)
 context.fillStyle='#ffffff';context.font='300 132px sans-serif'
 const words=item.title.toUpperCase().split(' ')
 words.forEach((word,i)=>context.fillText(word,100,430+i*145,1380))
 context.font='24px monospace';context.fillStyle='#d3e9e7'
 context.fillText((item.tags??[]).join('  /  '),110,880,1300)
 context.font='50px sans-serif';context.fillText('↗',1410,880)
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
 return texture
}
function surfaceNormals(){
 const size=256,data=new Uint8Array(size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size*Math.PI*2,v=y/size*Math.PI*2
  const nx=.28*Math.cos(u*3+Math.sin(v*4))+.13*Math.sin(v*9+u*7)
  const ny=.28*Math.sin(v*4+Math.sin(u*3))+.13*Math.cos(u*8-v*5)
  const normal=new T.Vector3(nx,ny,1).normalize(),offset=(y*size+x)*4
  data.set([(normal.x*.5+.5)*255,(normal.y*.5+.5)*255,(normal.z*.5+.5)*255,255],offset)
 }
 const texture=new T.DataTexture(data,size,size)
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(.13,.2);texture.minFilter=T.LinearFilter;texture.magFilter=T.LinearFilter;texture.needsUpdate=true
 return texture
}
function Panel({item,index,props}:{item:GalleryItem;index:number;props:GalleryProps}){
 const group=useRef<T.Group>(null),elapsed=useRef(0)
 const shape=useMemo(()=>rounded(...panelSize,.28),[])
 const texture=useMemo(()=>captionTexture(item),[item])
 const normal=useMemo(surfaceNormals,[])
 useEffect(()=>()=>{texture.dispose();normal.dispose()},[texture,normal])
 useFrame(({pointer,size},dt)=>{
  if(!group.current)return
  if(!props.still)elapsed.current+=Math.min(dt,.1)
  const distance=Math.abs(index-props.progress.current*6)
  const reveal=1-T.MathUtils.smoothstep(distance,.16,.46)
  group.current.visible=reveal>.001
  group.current.position.y=shots[index].panel[1]+Math.sin(elapsed.current*.22+index)*.07+(1-reveal)*4
  group.current.rotation.set(.025*Math.sin(elapsed.current*.15),shots[index].rotation+(1-reveal)*.3+pointer.x*.016,.015*Math.sin(index))
  group.current.scale.setScalar((size.width<700?.62:1)*(.9+.1*reveal))
 })
 return <group ref={group} position={station(index)} onClick={e=>{e.stopPropagation();props.onSelect(index)}} onPointerOver={()=>{document.body.style.cursor='pointer'}} onPointerOut={()=>{document.body.style.cursor=''}}>
 <mesh><extrudeGeometry args={[shape,{depth:.12,bevelEnabled:true,bevelThickness:.06,bevelSize:.045,bevelSegments:4,steps:1}]}/>
 <meshPhysicalMaterial color={index%2?'#c6d7e9':'#b5e4da'} metalness={.08} roughness={.27} transmission={.86} thickness={.5} ior={1.36} normalMap={normal} normalScale={new T.Vector2(.12,.12)} iridescence={.55} iridescenceIOR={1.25} envMapIntensity={1.5} clearcoat={1}/>
 </mesh>
 <mesh position={[0,0,.2]}><planeGeometry args={[7.68,4.78]}/><meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false}/></mesh>
 </group>
}
function RibbonParticles({still,mobile,warm,progress}:{still:boolean;mobile:boolean;warm:boolean;progress:{current:number}}){
 const material=useRef<T.ShaderMaterial>(null),t=useRef(0)
 const positions=useMemo(()=>{
  const count=mobile?14000:48000,points=new Float32Array(count*3)
  let seed=47831
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  for(let i=0;i<count;i++){
   const v=random(),angle=v*10.5+(i%3)*2.094,y=v*11-2
   const radius=2.0+.55*Math.sin(v*23)+.25*Math.cos(v*51)
   const cluster=Math.pow(random(),.65)*(.3+.6*Math.sin(v*18)**2)
   const spread=random()*Math.PI*2
   points.set([Math.cos(angle)*radius+Math.cos(spread)*cluster,y+(random()-.5)*.6,Math.sin(angle)*radius+Math.sin(spread)*cluster],i*3)
  }
  return points
 },[mobile])
 useFrame((_,delta)=>{if(!still)t.current+=Math.min(delta,.05);if(material.current)material.current.uniforms.time.value=t.current+progress.current*14})
 const uniforms=useMemo(()=>({time:{value:0},warm:{value:warm?1:0},scale:{value:mobile?26:38}}),[mobile,warm])
 return <points position={[0,0,0]} frustumCulled={false}><bufferGeometry><bufferAttribute attach="attributes-position" args={[positions,3]}/></bufferGeometry><shaderMaterial ref={material} uniforms={uniforms} transparent depthWrite={false} blending={T.NormalBlending} vertexShader={`uniform float time;uniform float scale;varying vec3 vColor;void main(){vec3 p=position;float a=time*.018;mat2 rot=mat2(cos(a),-sin(a),sin(a),cos(a));p.xz=rot*p.xz;p.x+=sin(p.y*.52+time*.1)*.8;p.z+=cos(p.y*.4+time*.08)*1.3;p.y+=sin(time*.18+position.x)*.17;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(scale*(.4+fract(position.x*72.3+position.y*13.7))/-mv.z,1.,5.);float c=.5+.5*sin(p.y*.6);vColor=mix(vec3(.065,.5,.65),vec3(.58,.16,.68),c);vColor=mix(vColor,vec3(.9,.66,.18),pow(.5+.5*sin(p.y*2.4+position.x),12.)*.6);}`} fragmentShader={`varying vec3 vColor;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=(1.-smoothstep(.05,.5,d));gl_FragColor=vec4(vColor*(.65+.7*sqrt(max(0.,1.-4.*d*d))),a*.9);}`}/></points>
}
function Suspension(){
 const cables=useMemo(()=>Array.from({length:23},(_,i)=>{
  const a=i*2.39996,r=1.6+(i%5)*.72
  return new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(Math.sin(a)*r,9.7,Math.cos(a)*r),new T.Vector3(Math.sin(a)*r+.2,7,Math.cos(a)*r),new T.Vector3(Math.sin(a)*r*.7,4.8+Math.cos(a)*2,Math.cos(a)*r*.7)),20,.014,4,false)
 }),[])
 useEffect(()=>()=>cables.forEach(c=>c.dispose()),[cables])
 return <><mesh position={[0,9.7,0]} rotation={[0,.35,.035]}><boxGeometry args={[9,.05,5]}/><meshPhysicalMaterial color="#627a99" metalness={.92} roughness={.2}/></mesh>{[-1,1].map(side=><mesh key={side} position={[side*6,2.5,-5]} rotation={[0,side*.4,side*.07]}><boxGeometry args={[.09,11,2.5]}/><meshStandardMaterial color="#35485a" metalness={.85} roughness={.23}/></mesh>)}{cables.map((g,i)=><mesh key={i} geometry={g}><meshStandardMaterial color="#bad1de" metalness={.85} roughness={.18}/></mesh>)}
 </>
}
function Water(){
 const reflector=useMemo(()=>{
  const mirror=new Reflector(new T.PlaneGeometry(70,70),{textureWidth:512,textureHeight:512,color:0x65778e,clipBias:.004,multisample:0})
  const material=mirror.material as T.ShaderMaterial
  material.fragmentShader=material.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`vec4 rippleUv=vUv; rippleUv.x+=sin(vUv.y*31.)*.0018*vUv.w; rippleUv.y+=sin(vUv.x*23.)*.0012*vUv.w; vec4 base=texture2DProj(tDiffuse,rippleUv);`)
  return mirror
 },[])
 useEffect(()=>()=>{reflector.geometry.dispose();reflector.dispose()},[reflector])
 return <primitive object={reflector} rotation={[-Math.PI/2,0,0]} position={[0,-2.8,0]}/>
}
function Pavilion() {
 const shell = useMemo(() => {
  // A pleated sheet curls around a hollow spine. Open edges reveal its interior.
  const rows = 160, columns = 64
  const vertices: number[] = [], indices: number[] = []
  for (let row = 0; row <= rows; row++) {
   const height = row / rows
   const twist = height * 9 + .6 * Math.sin(height * 8)
   const envelope = .48 + 1.25 * Math.sin(Math.PI * height) ** .8
   for (let col = 0; col <= columns; col++) {
    const u = col / columns
    const angle = twist + u * 4.85
    const pleat = Math.cos(height * 42 + u * 5 + Math.sin(angle))
    const radius = envelope * (.92 + .22 * pleat + .19 * Math.sin(3 * angle))
    vertices.push(radius * Math.cos(angle) + .48 * Math.sin(height * 6),
     -1.9 + height * 10 + .34 * Math.sin(angle * 2),
     radius * Math.sin(angle) + .32 * Math.cos(height * 7))
    if (row < rows && col < columns) {
     const a = row * (columns + 1) + col, b = a + columns + 1
     indices.push(a, b, a + 1, a + 1, b, b + 1)
    }
   }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
 }, [])
 useEffect(() => () => shell.dispose(), [shell])
 return <mesh geometry={shell}><meshPhysicalMaterial side={T.DoubleSide} color="#d1ceda" metalness={.89} roughness={.2} clearcoat={1} iridescence={.86} iridescenceIOR={1.42} envMapIntensity={1.4}/></mesh>
}
function Studio(){
 const {gl,scene}=useThree()
 useEffect(()=>{
  const c=document.createElement('canvas');c.width=1024;c.height=512;const ctx=c.getContext('2d')!;ctx.fillStyle='#111624';ctx.fillRect(0,0,1024,512)
  for(const [x,color] of [[100,'#65d9d6'],[430,'#8f9fff'],[730,'#d383dd']] as const){const g=ctx.createRadialGradient(x,180,5,x,180,200);g.addColorStop(0,color);g.addColorStop(1,'#111624');ctx.fillStyle=g;ctx.fillRect(x-200,0,400,500)}
  ctx.fillStyle='#fff4f0';ctx.fillRect(50,40,80,240);ctx.fillRect(630,60,30,300)
  const tex=new T.CanvasTexture(c);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;const pmrem=new T.PMREMGenerator(gl),env=pmrem.fromEquirectangular(tex);scene.environment=env.texture
  return()=>{scene.environment=null;env.dispose();tex.dispose();pmrem.dispose()}
 },[gl,scene])
 return null
}
function Bloom(){
 const {gl,scene,camera,size}=useThree()
 const composer=useMemo(()=>{const c=new EffectComposer(gl);c.addPass(new RenderPass(scene,camera));c.addPass(new UnrealBloomPass(new T.Vector2(1,1),.36,.7,1));c.addPass(new OutputPass());return c},[gl,scene,camera])
 useEffect(()=>{composer.setPixelRatio(1);composer.setSize(size.width,size.height)},[composer,size.width,size.height])
 useEffect(()=>()=>{composer.passes.forEach(p=>p.dispose());composer.dispose()},[composer])
 useFrame(()=>composer.render(),1);return null
}
function World(props:GalleryProps){
 const {camera,size,gl}=useThree(),mobile=size.width<700
 const smooth=useRef(props.progress.current*6),visualProgress=useRef(props.progress.current),light=useRef<T.PointLight>(null)
 const target=useMemo(()=>new T.Vector3(),[])
 useEffect(()=>{const canvas=gl.domElement;const lost=(event:Event)=>{event.preventDefault();props.onFailure()};canvas.addEventListener('webglcontextlost',lost);return()=>{canvas.removeEventListener('webglcontextlost',lost);document.body.style.cursor=''}},[gl,props.onFailure])
 useFrame(({pointer},dt)=>{
  const step=smooth.current=T.MathUtils.damp(smooth.current,props.progress.current*6,8,Math.min(dt,.18))
  visualProgress.current=step/6
  const index=Math.min(5,Math.floor(step)),fraction=step-index
  const first=fraction<.5?shots[index]:details[index]
  const second=fraction<.5?details[index]:shots[index+1]
  const local=fraction<.5?fraction*2:(fraction-.5)*2
  const blend=local*local*(3-2*local)
  const coordinates=first.eye.map((value,i)=>T.MathUtils.lerp(value,second.eye[i],blend))
  const focus=first.look.map((value,i)=>T.MathUtils.lerp(value,second.look[i],blend))
  const [x,height,z]=coordinates
  const mobileDistance=mobile?1.55:1
  camera.position.set(x*mobileDistance+pointer.x*.18,height+pointer.y*.15,z*mobileDistance)
  camera.lookAt(target.set(...focus as [number,number,number]))
  if(light.current){light.current.position.set(x-3,height+4,z+2);light.current.color.setHSL(.5+.35*(.5+.5*Math.sin(step*1.4)),.76,.7)}
 })
 return <><color attach="background" args={['#101727']}/><fog attach="fog" args={['#121b30',24,65]}/><ambientLight intensity={.35}/><Studio/><Suspension/><Pavilion/><Water/>
 <pointLight ref={light} intensity={75}/><pointLight position={[4,6,-3]} intensity={85} color="#f66be2"/><pointLight position={[-4,2,1]} intensity={65} color="#40ebdf"/><directionalLight position={[3,8,5]} intensity={2} color="#bda4eb"/>
 <RibbonParticles still={props.still} mobile={mobile} warm={false} progress={visualProgress}/>
 {props.items.map((item,i)=><Panel key={item.id} item={item} index={i} props={{...props,progress:visualProgress}}/>)}{!mobile&&<Bloom/>}</>
}
export default function GalleryScene(props:GalleryProps){return <Canvas frameloop={props.still?'demand':'always'} dpr={[1,1.25]} camera={{fov:48,near:.12,far:100}} gl={{antialias:true,powerPreference:'high-performance'}}><World {...props}/></Canvas>}
