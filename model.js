import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {catalog,keys} from './catalog'
import {diesel} from './diesel'
import {assembly} from './assembly'

const V=(...a)=>new T.Vector3(...a)
const explosion=[
 ['tank',0,1.63,0],['gauge cap',0,2.1,0],['fuel',0,.75,.22],
 ['cover',-1.42,.51,2.53],['filter',-1.42,.51,1.65],['carb',-1.42,.51,.972],
 ['panel meter switcher outlets breaker',1.332,.583,2.21],
 ['block oil barrel crank piston rod rings inlet outlet',-1.388,.48,0],
 ['exhaust',-.32,.38,-1.62],['head plug',-1.388,1,0],
 ['flywheel',-1.86,.48,0],['recoil',-2.25,.48,0],
 ['rotor',.554,.451,0],['stator',2.021,.451,0],
 ['shell',3.832,.451,0],['end avr',4.314,.451,0],
 ['frame feet',0,-1.435,0]
]
const drive='piston rings rod crank'
const context={
 cap:'tank',panel:'meter switcher breaker outlets',shell:'stator rotor',
 piston:'rings rod crank',rings:'piston',rod:'crank piston rings',crank:'piston rings rod',
 inlet:'piston rings outlet',outlet:'piston rings inlet',barrel:'piston rings rod crank',
 stator:'rotor',block:drive,cycle:drive+' plug inlet outlet rotor stator flywheel'
}
const ghost={tank:.24,fuel:.28,carb:.47,exhaust:.28,barrel:.23,block:.18,stator:.52,shell:.39,head:.74,breaker:.4}
const cameraSide={
 cap:[-1,2.4,1],gauge:[-.22,1.75,1],recoil:[-1,.17,.33],flywheel:[-1,.24,.47],
 rotor:[.45,.42,1],shell:[.87,.4,1],end:[1,.34,.48],avr:[1,.18,.26],
 plug:[0,.23,1],crank:[-1,.31,.39],inlet:[-1,.18,.62],outlet:[-1,.18,-.62],
 rod:[-.94,.18,.57],barrel:[-1,.26,.56],outlets:[-.84,.41,1],exhaust:[.44,.34,-1],oil:[1,.41,.44],cycle:[-.52,.46,1]
}
const anchors={tank:[0,3.43,.57],recoil:[-2.15,1.22,0],shell:[1,.85,.77],panel:[1.37,2.1,1.47],frame:[2.32,3.23,-1],cover:[-1.35,2,1.24]}
const small={catalog,keys,context,ghost,anchors,explosion,cameraSide,build:assembly}
export function setup(el,select){
 let {catalog,keys,context,ghost,anchors,explosion,cameraSide}=small
 let industrial=false,base,parts,animate,specs
 const cache=new Map()
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,4,-4,.1,100)
 const r=new T.WebGLRenderer({antialias:true,alpha:true})
 r.setPixelRatio(Math.min(2,devicePixelRatio))
 el.prepend(r.domElement)
 const env=new RoomEnvironment(),pm=new T.PMREMGenerator(r)
 scene.environment=pm.fromScene(env).texture
 pm.dispose();env.dispose()
 scene.environmentIntensity=.69
 let light=new T.DirectionalLight(0xfff8ee,2.32)
 light.position.set(-4,8,4);scene.add(light)
 const rim=new T.DirectionalLight(0xcfe4ff,1.46);rim.position.set(4,4,-4);scene.add(rim)
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
 light.castShadow=true;light.shadow.mapSize.set(1536,1536)
 Object.assign(light.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:25})
 light.shadow.normalBias=.008;light.shadow.bias=-.00015;light.shadow.radius=3
 const orbit=new OrbitControls(camera,r.domElement)
 orbit.enablePan=false;orbit.minZoom=.51;orbit.maxZoom=6
 function activate(big){
 industrial=big
 const data=big?diesel:small
 ;({catalog,keys,context,ghost,anchors,explosion,cameraSide}=data)
 if(base)scene.remove(base)
 floor.scale.x=big?1.52:1
 if(cache.has(big)){
   ;({base,parts,animate,specs}=cache.get(big))
   scene.add(base);return
 }
 base=new T.Group();scene.add(base)
 ;({parts,animate}=data.build(base))
 animate('',0)
 specs={}
 for(let [k,g] of Object.entries(parts)){
   let bounds=new T.Box3().setFromObject(g,true)
   specs[k]={center:bounds.getCenter(V()),size:bounds.getSize(V()),bounds}
   g.traverse(o=>{if(o.isMesh){
     o.userData.original=o.material
     o.castShadow=!o.material.map;o.receiveShadow=true
   }})
 }
 cache.set(big,{base,parts,animate,specs})
 }
 function opacity(k,n){
   parts[k].traverse(o=>{
     if(!o.isMesh)return
     if(n===1)o.material=o.userData.original
     else{
       if(!o.userData.translucent){
         let m=o.userData.original.clone()
         m.transparent=true;m.depthWrite=false;o.userData.translucent=m
       }
       o.material=o.userData.translucent;o.material.opacity=n
     }
     o.castShadow=n===1&&!o.material.map
   })
 }
 const shadow=document.createElement('canvas');shadow.width=shadow.height=256
 const ctx=shadow.getContext('2d'),grad=ctx.createRadialGradient(128,128,0,128,128,128)
 grad.addColorStop(0,'#142131b0');grad.addColorStop(.64,'#14213147');grad.addColorStop(1,'#14213100')
 ctx.fillStyle=grad;ctx.fillRect(0,0,256,256)
 const floor=new T.Mesh(new T.PlaneGeometry(8,5),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}))
 floor.rotation.x=-Math.PI/2;scene.add(floor)
 let expansion=0,mode=0,focus='',removed=[],playing=true,time=0,speed=1,flight=null,dirty=true,previous=0
 const labels=[...el.querySelectorAll('#labels button')]
 const bubble=el.querySelector('#hover')
 const cycle=()=>focus|| (mode===2?'cycle':'')
 const exploded=()=>mode===3&&!focus
 const grid=()=>mode===1&&!focus
 const shown=()=>cycle()?[cycle(),...(context[cycle()]||'').split(' ')].filter(k=>parts[k]):keys.filter(k=>!removed.includes(k))
 function placeGrid(){
   const w=el.clientWidth,h=el.clientHeight
   const cols=industrial?Math.min(14,Math.max(6,Math.round(Math.sqrt(keys.length*w/(h-90))))):w/h>1.55?7:w/h>1.1?6:5,rows=Math.ceil(keys.length/cols)
   const gap=Math.min(w/(cols+.15),(h-92)/rows)
   const factor=gap*camera.top*2/h
   camera.updateMatrixWorld()
   keys.forEach((k,i)=>{
     let {center,size}=specs[k],p=parts[k]
     const s=.83*factor/size.length()
     p.scale.setScalar(s)
     p.position.set(((cols-1)/2-i%cols)*factor,((rows-1)/2-Math.floor(i/cols))*factor-12*factor/gap,0)
       .applyQuaternion(camera.quaternion).addScaledVector(center,-s)
   })
 }
 function resize(){
   let w=el.clientWidth,h=el.clientHeight;if(!w||!h)return
   if(r.domElement.clientWidth!==w||r.domElement.clientHeight!==h)r.setSize(w,h)
   let s=industrial?Math.max(3.72,4.76*h/w):Math.max(3.43,3.55*h/w)
   if(exploded())s=industrial?Math.max(6.7,8.35*h/w):Math.max(5.39,6.17*h/w)
   if(cycle()){
     const k=cycle(),bounds=new T.Box3()
     for(let id of shown())bounds.union(specs[id].bounds)
     let size=bounds.getSize(V()),center=bounds.getCenter(V())
     if(industrial){
       if(/^p[1-6]|^link|^nozzle/.test(k)){size.y+=.41;center.y=2.04}
       if(k.startsWith('nozzle')){size.y=1.07;center.y=2.21}
       if(k==='reg'){size.y+=.38;center.y+=.18}
       if(k==='skid'){size.y+=1.34;center.y+=.67}
       if(['fan','guard','pump','turbo','air','battery'].includes(k))size.multiplyScalar(1.23)
     }else if(k==='cycle'){size.set(4.4,2.45,1.5);center.set(-.05,1.63,0)}
     if(k==='recoil'){size.y+=.688;center.y+=.344}
     if(k==='shell'){size.x+=2;center.x+=1}
     if(k==='avr'){size.y+=.648;center.y+=.324}
     if(k==='outlets')size.z+=.88
     if(k==='cap'){size.set(1.34,.9,1.34);center.set(-.65,3.63,0)}
     if(k==='plug')size.multiplyScalar(1.24)
     if(k==='piston'||k==='crank'||k==='rod')size.y+=.38
     if(k==='inlet'||k==='outlet'||k==='rings')size.y+=.52
     if(k==='rotor')size.y+=.63
     if(k==='oil'||k==='fuel'||k==='filter')size.multiplyScalar(1.32)
     const aspect=w/h
     let height=Math.max(size.y+.32*Math.hypot(size.x,size.z),size.length()*.64)
     s=Math.max(height*1.65*h/Math.max(1,h-90),Math.hypot(size.x,size.z)*1.28/aspect,size.length()*.69/aspect)*.5
     const framing={cycle:.59,rod:.55,crank:.55,piston:.55,plug:.6,rings:.63,outlet:.59,inlet:.59,
       flywheel:.69,barrel:.64,filter:.66,recoil:.69,rotor:.57,stator:.71,oil:.78,
       shell:.76,cap:.73,carb:.67,exhaust:.62,gauge:.79,frame:.71,tank:.78,block:.66}
     s*=industrial?({cycle:.54,turbo:.59,fan:.59,axle:.59,cam:.59,guard:.62,console:.62}[k]||.68):framing[k]||.69
     s=Math.max(s,Math.hypot(size.x,size.z)*.58/aspect,size.y*.33/aspect)
     if(k==='cycle'&&!industrial)center.y-=.103
     if(['rings','inlet','outlet'].includes(k))center.y-=.156
     if(k==='oil')center.z+=.171
     orbit.target.copy(center)
   }
   Object.assign(camera,{top:s,bottom:-s,right:s*w/h,left:-s*w/h})
   camera.updateProjectionMatrix();if(grid())placeGrid();dirty=true
 }
 function reset(){
   orbit.target.set(0,industrial?1.835:1.706,0)
   if(exploded())orbit.target.set(.64,industrial?1.55:1.92,0)
   if(grid())orbit.target.set(0,0,0)
   camera.zoom=1;resize()
   camera.position.copy(orbit.target).add(V(...(exploded()?[-.47,.47,1]:cameraSide[cycle()]||[-.628,.412,1])).normalize().multiplyScalar(15))
   orbit.update();if(grid())placeGrid()
 }
 new ResizeObserver(resize).observe(el)
 orbit.addEventListener('change',()=>{dirty=true;if(grid())placeGrid()})
 function show(m,key,hidden,move){
   const keepView=move&&!focus&&mode===0;mode=m;focus=key;expansion=0;removed=hidden.slice();time=0;playing=true;flight=move?{...move,t:0}:null
   bubble.hidden=true
   const visible=shown()
   for(let k of keys){
     let g=parts[k];g.position.set(0,0,0);g.scale.setScalar(1);g.rotation.set(0,0,0)
     g.visible=visible.includes(k)||flight?.key===k
     let n=1
     if(cycle()){
       if(k===focus)n=ghost[k]||1
       else if(focus==='cap'||focus==='shell')n=k==='tank'?.22:1
       else if(focus==='rings')n=.31
       else if(focus==='rod'||focus==='crank')n=k==='piston'?.59:.84
       else if(k==='stator'||k==='coils')n=.63
     }
     opacity(k,n)
   }
   floor.visible=!cycle()&&!grid()&&!exploded()&&removed.length<keys.length
   light.castShadow=!grid()
   labels.forEach((l,i)=>l.hidden=!!cycle()||grid()||exploded()||removed.length>0)
   animate(cycle(),0);if(!keepView)reset();dirty=true
 }
 function demo(k,dt){
   if(playing)time+=dt*speed
   const step=animate(k,time)
   const phase=el.querySelector('#phase')
   const timeline=industrial&&document.getElementById('angle')
   if(timeline){
     const n=Number(k.match(/\d$/)?.[0]||1)
     const angle=(time*540/Math.PI+1440-diesel.order.indexOf(n)*120)%720
     const rounded=Math.floor(angle)
     timeline.value=rounded
     const title=document.getElementById('angleText')
     title.textContent='سیلندر '+n.toLocaleString('fa-IR')+' · '+rounded.toLocaleString('fa-IR')+'°'
   }
   if(phase){
     const name=['۱ · مکش','۲ · تراکم','۳ · توان','۴ · تخلیه'][step]
     if(phase.textContent!==name)phase.textContent=name
   }
   if(industrial)return
   let u=(1-Math.cos(2*time))*.5
   if(k==='cap'){let p=parts.cap;p.rotation.y=u*4;p.position.set(-.65+.65*Math.cos(u*4),u*.299,-.65*Math.sin(u*4))}
   if(k==='feet'){let p=parts.feet;p.scale.y=1-u*.21;p.position.x=.019*Math.sin(time*8)}
   if(k==='oil')parts.oil.position.set(0,.115*u,.437*u)
   if(k==='panel')for(let [i,s] of ['switcher','breaker','meter','outlets'].entries())parts[s].position.z=Math.max(0,Math.sin(time*1.93-i*.623))*.523
   if(k==='shell'){parts.stator.position.x=1.22*u;parts.rotor.position.x=2.076*u}
 }
 function movePart(dt){
   const f=flight,g=parts[f.key]
   f.t=Math.min(1,f.t+dt*1.36)
   let u=(1-Math.cos(f.t*Math.PI))*.5
   if(f.restore)u=1-u
   let d=specs[f.key].center.clone().sub(V(0,1.65,0)).normalize()
   if(['piston','rod','rings','inlet','outlet','gauge','cap','tank','head'].includes(f.key))d.set(0,1,0)
   if(['rotor','stator','end','shell','avr'].includes(f.key))d.set(1,0,0)
   if(industrial){let offset=explosion.find(e=>e[0]===f.key);if(offset.slice(1).some(Boolean))d.set(...offset.slice(1)).normalize();else d.set(0,0,1)}
   g.position.copy(d).multiplyScalar((industrial?3:2.21)*u)
   opacity(f.key,Math.min(1,(1-u)*2))
   if(f.t===1){g.visible=!!f.restore;g.position.set(0,0,0);opacity(f.key,1);flight=null}
 }
 function draw(now){
   requestAnimationFrame(draw)
   if(!base||!el.clientWidth||now-previous<25||(!dirty&&!flight&&!(playing&&cycle())))return
   let dt=Math.min(.09,(now-previous)/1000);previous=now;dirty=false
   if(cycle())demo(cycle(),dt)
   if(exploded()&&expansion<1){
     expansion=Math.min(1,expansion+dt*1.35)
     for(const [items,x,y,z] of explosion){
       for(const name of items.split(' '))parts[name].position.set(x,y,z).multiplyScalar((1-Math.cos(expansion*Math.PI))/2)
     }
     dirty=true
   }
   if(flight)movePart(dt)
   r.render(scene,camera)
   labels.forEach((l,i)=>{
     if(l.hidden)return
     const v=V(...Object.values(anchors)[i]).project(camera)
     let x=(v.x+1)*el.clientWidth/2-l.offsetLeft-l.offsetWidth/2,y=(1-v.y)*el.clientHeight/2-l.offsetTop-l.offsetHeight/2
     let line=l.firstElementChild;line.style.width=Math.hypot(x,y)+'px';line.style.transform='rotate('+Math.atan2(y,x)+'rad)'
   })
 }
 let start
 const ray=new T.Raycaster()
 function pick(e){
   const b=r.domElement.getBoundingClientRect()
   ray.setFromCamera({x:(e.clientX-b.x)/b.width*2-1,y:1-(e.clientY-b.y)/b.height*2},camera)
   let hit=ray.intersectObjects(Object.values(parts).filter(g=>g.visible)).find(h=>{
     for(let p=h.object;p;p=p.parent)if(!p.visible)return false
     return h.object.material.opacity>.15
   })
   if(hit){let p=hit.object;while(p.parent!==base)p=p.parent;return keys.find(k=>parts[k]===p)}
 }
 r.domElement.onpointerdown=e=>{start=[e.clientX,e.clientY];bubble.hidden=true}
 r.domElement.onpointerup=e=>{
   if(!start||Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>5)return
   start=null
   const k=pick(e);if(k)select(k)
 }
 r.domElement.onpointerleave=()=>bubble.hidden=true
 r.domElement.onpointermove=e=>{
   if(e.buttons||e.pointerType!=='mouse')return
   let k=pick(e)
   r.domElement.style.cursor=k?'pointer':'grab'
   bubble.hidden=!k
   if(k){bubble.textContent=catalog[k][0];bubble.style.left=Math.max(76,Math.min(el.clientWidth-76,e.offsetX))+'px';bubble.style.top=(e.offsetY-46)+'px'}
 }
 requestAnimationFrame(draw)
 return {activate,show,reset,seek:degrees=>{
   const n=Number(focus.match(/\d$/)?.[0]||1)
   time=(degrees+.01+diesel.order.indexOf(n)*120)*Math.PI/540
   playing=false;dirty=true
 },zoom:k=>{camera.zoom=T.MathUtils.clamp(camera.zoom*k,.51,6);camera.updateProjectionMatrix();dirty=true},
   pause:()=>{dirty=true;return playing=!playing},rate:v=>speed=v,replay:()=>{playing=true;time=0;dirty=true}}
}
