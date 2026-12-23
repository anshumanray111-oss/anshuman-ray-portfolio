import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { asset } from './asset'
import './film.css'
export default function FilmIntro({onFinish}:{onFinish:()=>void}){
 const host=useRef<HTMLDivElement>(null),progress=useRef(0),[time,setTime]=useState(0),[ready,setReady]=useState(false),[failed,setFailed]=useState(false)
 const done=useRef(onFinish);done.current=onFinish
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==="Tab"){e.preventDefault();document.querySelector<HTMLButtonElement>(".skip-film")?.focus()}if(e.key==="Escape")done.current()};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key)},[])
 useEffect(()=>{
  let stopped=false,frame=0,renderer:THREE.WebGLRenderer|undefined,env:THREE.WebGLRenderTarget|undefined
  const objects:THREE.Object3D[]=[];let resize=()=>{}
  const init=async()=>{try{
   const font=await new FontLoader().loadAsync(asset('cinematic/logo-font.json'))
   const textures=await Promise.all(['media/road-safety.png','media/openaws.png','media/image-enhancer.png','cinematic/github-profile.png'].map(url=>new THREE.TextureLoader().loadAsync(asset(url))))
   const comic=new Image();comic.src=asset('cinematic/comic-sheet.png');await comic.decode()
   if(stopped){textures.forEach(t=>t.dispose());return}
   renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.8;host.current?.appendChild(renderer.domElement)
   const scene=new THREE.Scene();scene.background=new THREE.Color('#180209');scene.fog=new THREE.Fog('#20030a',22,65)
   const camera=new THREE.PerspectiveCamera(48,1,.03,120)
   const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();env=pmrem.fromScene(room,.04);scene.environment=env.texture;room.dispose();pmrem.dispose()
   scene.add(new THREE.AmbientLight('#fff2df',.55))
   const light=new THREE.PointLight('#ffe6be',120,50);light.position.set(-4,7,6);scene.add(light)
   const fill=new THREE.PointLight('#ff3459',65,35);fill.position.set(7,1,6);scene.add(fill)
   const metal=new THREE.MeshStandardMaterial({color:'#ded3c2',metalness:.96,roughness:.27})
   const title=new THREE.Group();scene.add(title)
   const art=new THREE.CanvasTexture(comic);art.colorSpace=THREE.SRGBColorSpace
   const pictureMetal=new THREE.MeshStandardMaterial({map:art,color:'#ffffff',metalness:.35,roughness:.32})
   pictureMetal.onBeforeCompile=shader=>{shader.uniforms.reveal={value:0};pictureMetal.userData.shader=shader;shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float reveal;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.72,0.70,0.67),reveal);')}
   textures.forEach(texture=>{texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer!.capabilities.getMaxAnisotropy())})
   const shapes=font.generateShapes('ANSH',2.3)
   const boundsGeometry=new THREE.ShapeGeometry(shapes);boundsGeometry.computeBoundingBox();const bounds=boundsGeometry.boundingBox!;boundsGeometry.dispose()
   const w=bounds.max.x, h=bounds.max.y
   const slab=new THREE.Shape();slab.moveTo(-.3,-.3);slab.lineTo(w+.3,-.3);slab.lineTo(w+.3,h+.3);slab.lineTo(-.3,h+.3);slab.closePath()
   shapes.forEach(shape=>{slab.holes.push(new THREE.Path(shape.getPoints(18)))})
   const options={depth:1.3,bevelEnabled:true,bevelThickness:.045,bevelSize:.035,bevelSegments:3,curveSegments:12}
   const plate=new THREE.Mesh(new THREE.ExtrudeGeometry(slab,options),[metal,metal]);title.add(plate)
   shapes.forEach(shape=>shape.holes.forEach(hole=>{const island=new THREE.Shape(hole.getPoints(18));title.add(new THREE.Mesh(new THREE.ExtrudeGeometry(island,options),[metal,metal]))}))
   // Each aperture is a recessed display, with real project imagery on its back and side walls.
   const displays:THREE.MeshStandardMaterial[]=[]
   const displayTargets:THREE.Vector3[]=[]
   const letterTextures=[textures[3],textures[0],textures[1],textures[2]]
   shapes.forEach((shape,i)=>{
    const source=letterTextures[Math.min(i,3)];const texture=source.clone();if(i===0){texture.repeat.set(.69,.81);texture.offset.set(.30,.06)}texture.needsUpdate=true
    const geometry=new THREE.ShapeGeometry(shape);geometry.computeBoundingBox();const b=geometry.boundingBox!
    const size=b.getSize(new THREE.Vector3()),center=b.getCenter(new THREE.Vector3())
    const uv=geometry.attributes.uv,pos=geometry.attributes.position
    for(let j=0;j<uv.count;j++)uv.setXY(j,(pos.getX(j)-b.min.x)/Math.max(size.x,.001),(pos.getY(j)-b.min.y)/Math.max(size.y,.001))
    const material=new THREE.MeshStandardMaterial({map:texture,emissiveMap:texture,emissive:'#ffffff',emissiveIntensity:.42,roughness:.65,metalness:.05,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
    displays.push(material);const back=new THREE.Mesh(geometry,material);back.position.z=.04;title.add(back)
    displayTargets.push(new THREE.Vector3(center.x,center.y,.35))
    // Inset image strips follow the actual aperture contour, not a flat rectangular overlay.
    const points=shape.getPoints(18)
    for(let j=0;j<points.length-1;j++){
     const a=points[j],b=points[j+1],length=a.distanceTo(b);if(length<.12)continue
     const strip=new THREE.BufferGeometry();strip.setAttribute('position',new THREE.Float32BufferAttribute([a.x,a.y,.12,b.x,b.y,.12,b.x,b.y,1.12,a.x,a.y,1.12],3));strip.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));strip.setIndex([0,1,2,0,2,3]);strip.computeVertexNormals()
     const mesh=new THREE.Mesh(strip,material);title.add(mesh)
    }
   })
   const vision=new THREE.Mesh(new TextGeometry('VISION',{font,size:2.3,...options}),[pictureMetal,metal]);vision.position.x=w+.65;title.add(vision)
   const box=new THREE.Box3().setFromObject(title),width=box.max.x-box.min.x
   title.position.set(-width/2,-h/2,0)
   title.traverse(o=>{if(o instanceof THREE.Mesh){o.castShadow=true;o.receiveShadow=true;if(o===vision){const uv=o.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.24,uv.getY(i)*.4);uv.needsUpdate=true}}})
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap
   const key=new THREE.DirectionalLight('#fff1dc',1.5);key.position.set(-4,7,12);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-20;key.shadow.camera.right=20;key.shadow.camera.top=10;key.shadow.camera.bottom=-10;key.shadow.bias=-.0005;scene.add(key)
   const wall=new THREE.Mesh(new THREE.PlaneGeometry(150,100),new THREE.MeshStandardMaterial({color:'#790008',roughness:.65}));wall.position.z=-.25;wall.receiveShadow=true;scene.add(wall)
   const finalDistance=()=>Math.max(18,width/(2*Math.tan(THREE.MathUtils.degToRad(24))*Math.min(innerWidth/innerHeight,1.6))*1.18)
   const targets=displayTargets.map(v=>v.add(title.position))
   const first=targets[0],last=targets[targets.length-1]
   // A physical monitor with an open screen: the letter environment is visible through it.
   const monitor=new THREE.Group();monitor.position.copy(first).add(new THREE.Vector3(0,0,3.5));scene.add(monitor)
   const monitorArt=art.clone();monitorArt.repeat.set(1/3,1/2);monitorArt.offset.set(2/3,0);monitorArt.needsUpdate=true
   const monitorMaterial=new THREE.MeshBasicMaterial({map:monitorArt,transparent:true,side:THREE.DoubleSide})
   monitorMaterial.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nvec2 q=(vMapUv-vec2(2.0/3.0,0.0))*vec2(3.0,2.0); if(q.x>0.07 && q.x<0.95 && q.y>0.40 && q.y<0.88 && !(q.x>0.32 && q.x<0.70 && q.y<0.67)) discard;')}
   const monitorPlane=new THREE.Mesh(new THREE.PlaneGeometry(5,3.4),monitorMaterial);monitor.add(monitorPlane)
   const desk=new THREE.Mesh(new THREE.BoxGeometry(5,.1,2),new THREE.MeshStandardMaterial({color:'#230a10',roughness:.36,metalness:.25}));desk.position.set(0,-1.6,.4);monitor.add(desk)
   const path=new THREE.CatmullRomCurve3([first.clone().add(new THREE.Vector3(-.15,.15,1.65)),...targets.map((v,i)=>v.clone().add(new THREE.Vector3(-.15,.15+(i%2)*.2,2.15))),last.clone().add(new THREE.Vector3(.5,1.5,4.5))],false,'centripetal')
   const lookPath=new THREE.CatmullRomCurve3([first.clone(),...targets.map(v=>v.clone()),last.clone()],false,'centripetal')
   resize=()=>{if(!renderer)return;renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()};resize();window.addEventListener('resize',resize)
   renderer.compile(scene,camera);setReady(true)
   const start=performance.now();let previous=0
   const animate=(now:number)=>{if(stopped)return;const t=Math.min(19,(now-start)/1000);progress.current=t;if(t-previous>.035){setTime(t);previous=t}
    const p=THREE.MathUtils.clamp((t-8.8)/8.2,0,1)
    const travel=THREE.MathUtils.clamp((p-.14)/.44,0,1),pull=THREE.MathUtils.smoothstep(p,.58,1)
    camera.position.copy(path.getPoint(travel)).lerp(new THREE.Vector3(0,0,finalDistance()),pull)
    if(p<.14)camera.position.lerp(first.clone().add(new THREE.Vector3(0,.1,7)),1-THREE.MathUtils.smoothstep(p,0,.14));monitor.visible=p<.14;camera.lookAt(lookPath.getPoint(travel).lerp(new THREE.Vector3(0,0,0),pull))
    if(pictureMetal.userData.shader)pictureMetal.userData.shader.uniforms.reveal.value=THREE.MathUtils.smoothstep(p,.65,.95)
    const finish=THREE.MathUtils.smoothstep(p,.72,.96)
    displays.forEach(m=>{m.color.set('#ffffff').lerp(new THREE.Color('#790008'),finish);m.emissiveIntensity=.42*(1-finish);m.transparent=true;m.opacity=1-finish})
    light.position.x=-8+p*17;(scene.background as THREE.Color).set('#b80712');renderer!.render(scene,camera)
    if(t>=19){done.current();return}frame=requestAnimationFrame(animate)
   };frame=requestAnimationFrame(animate);objects.push(scene)
  }catch(error){console.error('Intro unavailable',error);if(!stopped)setFailed(true)}};init()
  return()=>{stopped=true;cancelAnimationFrame(frame);window.removeEventListener('resize',resize);objects.forEach(o=>o.traverse(child=>{if(child instanceof THREE.Mesh){child.geometry.dispose();(Array.isArray(child.material)?child.material:[child.material]).forEach(m=>{for(const value of Object.values(m))if(value instanceof THREE.Texture)value.dispose();m.dispose()})}}));env?.dispose();renderer?.dispose();renderer?.domElement.remove()}
 },[])
 const shots=[0,1,2,3,4,0,5],index=time<7.5?Math.min(5,Math.floor(time/1.25)):6
 const cell=shots[index],zoom=time>8?1+Math.pow(Math.min(1,(time-8)/2.5),2)*6:1.06+(time%1.25)*.045
 return <div className={'film-intro'+(time>17?' film-exit':'')} role="dialog" aria-modal="true" aria-label="Cinematic portfolio introduction">
 <div ref={host} className="film-canvas"/>
 {time<8.8&&<div className="comic-frame" style={{opacity:time>8.2?(8.8-time)/.6:1,transform:`scale(${zoom})`,transformOrigin:index===6?'76% 19%':'50% 50%'}}>{shots.map((n,i)=><div key={i} className="comic-shot" style={{backgroundImage:`url(${asset('cinematic/comic-sheet.png')})`,backgroundPosition:`${n%3*50}% ${Math.floor(n/3)*100}%`,opacity:i===index?1:0}}/>)}</div>}
 {time<7.5&&ready&&<strong className="comic-word" key={index}>{['FOCUS','CLACK!','THUD!','ZAP!','SHIP!',''][index]}</strong>}
 {!ready&&<p className="film-status">{failed?'The intro could not load. Your portfolio is ready below.':'SETTING THE SCENE…'}</p>}
 <div className="film-bars"/><button className="skip-film" autoFocus onClick={()=>done.current()}>Skip intro ↗</button><div className="film-progress" style={{transform:`scaleX(${time/19})`}}/>
 </div>
}



