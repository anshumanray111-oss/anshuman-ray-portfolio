from pathlib import Path
p=Path('src/FilmIntro.tsx');s=p.read_text().replace("['/media/road-safety.png','/media/openaws.png','/media/image-enhancer.png']","['/media/road-safety.png','/media/openaws.png','/media/image-enhancer.png','/cinematic/github-profile.png']").replace('const letterTextures=[textures[0],textures[0],textures[1],textures[2]]','const letterTextures=[textures[3],textures[0],textures[1],textures[2]]')
s=s.replace("const texture=letterTextures[Math.min(i,3)]","const source=letterTextures[Math.min(i,3)];const texture=source.clone();if(i===0){texture.repeat.set(.69,.81);texture.offset.set(.30,.06)}texture.needsUpdate=true")
# Keep image-to-metal fading continuous without swapping shader variants at the end.
s=s.replace("if(finish>.99&&!m.userData.final){m.map=null;m.needsUpdate=true;m.userData.final=true}","m.transparent=true;m.opacity=1-finish")
needle="   const path=new THREE.CatmullRomCurve3"
a=s.index(needle)
s=s[:a]+'''   // A physical monitor with an open screen: the letter environment is visible through it.
   const monitor=new THREE.Group();monitor.position.copy(first).add(new THREE.Vector3(0,0,3.5));scene.add(monitor)
   const monitorArt=art.clone();monitorArt.repeat.set(1/3,1/2);monitorArt.offset.set(2/3,0);monitorArt.needsUpdate=true
   const monitorMaterial=new THREE.MeshBasicMaterial({map:monitorArt,transparent:true,side:THREE.DoubleSide})
   monitorMaterial.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\\nvec2 q=(vMapUv-vec2(2.0/3.0,0.0))*vec2(3.0,2.0); if(q.x>0.07 && q.x<0.95 && q.y>0.40 && q.y<0.88 && !(q.x>0.32 && q.x<0.70 && q.y<0.67)) discard;')}
   const monitorPlane=new THREE.Mesh(new THREE.PlaneGeometry(5,3.4),monitorMaterial);monitor.add(monitorPlane)
   const desk=new THREE.Mesh(new THREE.BoxGeometry(5,.1,2),new THREE.MeshStandardMaterial({color:'#230a10',roughness:.36,metalness:.25}));desk.position.set(0,-1.6,.4);monitor.add(desk)
''' +s[a:]
s=s.replace("const travel=THREE.MathUtils.clamp(p/.58,0,1),pull", "const travel=THREE.MathUtils.clamp((p-.14)/.44,0,1),pull")
s=s.replace("camera.lookAt(lookPath.getPoint(travel).lerp(new THREE.Vector3(0,0,0),pull))", "if(p<.14)camera.position.lerp(first.clone().add(new THREE.Vector3(0,.1,7)),1-THREE.MathUtils.smoothstep(p,0,.14));monitor.visible=p<.14;camera.lookAt(lookPath.getPoint(travel).lerp(new THREE.Vector3(0,0,0),pull))")
s=s.replace("time<10.5&&", "time<8.8&&").replace("opacity:time>10?(10.5-time)*2:1", "opacity:time>8.2?(8.8-time)/.6:1")
p.write_text(s)
