from pathlib import Path
p=Path('src/FilmIntro.tsx');s=p.read_text();s=s.replace('title-font.json','logo-font.json');a=s.index('   const name=new TextGeometry');b=s.index('   resize=',a)
s=s[:a]+'''   const art=new THREE.CanvasTexture(comic);art.colorSpace=THREE.SRGBColorSpace
   const pictureMetal=new THREE.MeshStandardMaterial({map:art,color:'#ffffff',metalness:.35,roughness:.32})
   pictureMetal.onBeforeCompile=shader=>{shader.uniforms.reveal={value:0};pictureMetal.userData.shader=shader;shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\\nuniform float reveal;').replace('#include <map_fragment>','#include <map_fragment>\\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.72,0.70,0.67),reveal);')}
   const shapes=font.generateShapes('ANSH',2.3)
   const bounds=new THREE.Box3().setFromObject(new THREE.Mesh(new THREE.ShapeGeometry(shapes)))
   const w=bounds.max.x, h=bounds.max.y
   const slab=new THREE.Shape();slab.moveTo(-.3,-.3);slab.lineTo(w+.3,-.3);slab.lineTo(w+.3,h+.3);slab.lineTo(-.3,h+.3);slab.closePath()
   shapes.forEach(shape=>{slab.holes.push(new THREE.Path(shape.getPoints(18)))})
   const options={depth:1.3,bevelEnabled:true,bevelThickness:.045,bevelSize:.035,bevelSegments:3,curveSegments:12}
   const plate=new THREE.Mesh(new THREE.ExtrudeGeometry(slab,options),[metal,pictureMetal]);title.add(plate)
   shapes.forEach(shape=>shape.holes.forEach(hole=>{const island=new THREE.Shape(hole.getPoints(18));title.add(new THREE.Mesh(new THREE.ExtrudeGeometry(island,options),[metal,pictureMetal]))}))
   const vision=new THREE.Mesh(new TextGeometry('VISION',{font,size:2.3,...options}),[pictureMetal,metal]);vision.position.x=w+.65;title.add(vision)
   const box=new THREE.Box3().setFromObject(title),width=box.max.x-box.min.x
   title.position.set(-width/2,-h/2,0)
   title.traverse(o=>{if(o instanceof THREE.Mesh){o.castShadow=true;o.receiveShadow=true;const uv=o.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.24,uv.getY(i)*.4);uv.needsUpdate=true}})
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap
   const key=new THREE.DirectionalLight('#fff1dc',3);key.position.set(-4,7,12);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-20;key.shadow.camera.right=20;key.shadow.camera.top=10;key.shadow.camera.bottom=-10;key.shadow.bias=-.0005;scene.add(key)
   const wall=new THREE.Mesh(new THREE.PlaneGeometry(150,100),new THREE.MeshStandardMaterial({color:'#b80712',roughness:.55}));wall.position.z=-.25;wall.receiveShadow=true;scene.add(wall)
   const finalZ=Math.max(24,width/(2*Math.tan(THREE.MathUtils.degToRad(24))*Math.min(innerWidth/innerHeight,1.6))*1.2)
   const path=new THREE.CatmullRomCurve3([new THREE.Vector3(-width/2+1,.4,1.6),new THREE.Vector3(-width/2+2.5,.5,2),new THREE.Vector3(-width/2+4,1,3),new THREE.Vector3(-3,3.5,6),new THREE.Vector3(3,4,13),new THREE.Vector3(0,0,finalZ)],false,'catmullrom',.3)
''' + s[b:]
a=s.index('    const p=THREE.MathUtils.clamp');b=s.index('    if(t>=19)',a)
s=s[:a]+'''    const p=THREE.MathUtils.clamp((t-8.8)/8.2,0,1);camera.position.copy(path.getPointAt(p));const target=new THREE.Vector3(-width/2+3,0,0).lerp(new THREE.Vector3(0,0,0),THREE.MathUtils.smoothstep(p,.15,.85));camera.lookAt(target)
    if(pictureMetal.userData.shader)pictureMetal.userData.shader.uniforms.reveal.value=THREE.MathUtils.smoothstep(p,.65,.95)
    light.position.x=-8+p*17;scene.background=new THREE.Color('#b80712');renderer!.render(scene,camera)
''' +s[b:];p.write_text(s)
