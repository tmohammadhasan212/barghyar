import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {keys} from './catalog.js'
const V=(...a)=>new T.Vector3(...a), pi=Math.PI, turn=pi*2
const black=0x13181e,dark=0x30363c,iron=0x646c72,steel=0xc4c9ce,bright=0xe3e6e9,orange=0xff4c04,red=0xe7190b,white=0xfafafa,copper=0xc45c21,brass=0xe8a452,blue=0x008cff,yellow=0xffaa00
const group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
const materials=new Map()
function mat(c){
 if(c.isMaterial)return c
 if(!materials.has(c)){
 let metal=[iron,steel,bright,copper,brass].includes(c)
 materials.set(c,new T.MeshStandardMaterial({color:c,roughness:metal?.31:c===orange?.23:c===black?.39:.51,metalness:metal?.8:c===orange?.17:.11}))}
 return materials.get(c)
}
function mesh(g,geo,c,x,y,z){
 let m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);g.add(m);return m}
const box=(g,c,x,y,z,w,h,d,b=.024)=>mesh(g,b?new RoundedBoxGeometry(w,h,d,2,b):new T.BoxGeometry(w,h,d),c,x,y,z)
function axis(m,a){if(a==='z')m.rotation.x=pi/2;if(a==='x')m.rotation.z=pi/2;return m}
function cyl(g,c,x,y,z,r,h,a='y',n=48){return axis(mesh(g,new T.CylinderGeometry(r,r,h,n),c,x,y,z),a)}
function ring(g,c,x,y,z,r,t,a='x',length=turn){
 let o=mesh(g,new T.TorusGeometry(r,t,9,64,length),c,x,y,z)
 if(a==='x')o.rotation.y=pi/2;if(a==='y')o.rotation.x=pi/2;return o}
function tube(g,c,x,y,z,r,inner,h,a='x',length=turn){
 let points=[[inner,-h/2],[r,-h/2],[r,h/2],[inner,h/2],[inner,-h/2]].map(p=>new T.Vector2(...p))
 return axis(mesh(g,new T.LatheGeometry(points,64,0,length),c,x,y,z),a)}
function pipe(g,c,r,pts,closed=false){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p)),closed),Math.min(140,pts.length*10),r,10,closed),c,0,0,0)}
function bolt(g,x,y,z,a='z',size=.05){
 let b=group(g,x,y,z)
 if(a==='z')b.rotation.x=pi/2;if(a==='x')b.rotation.z=-pi/2;if(a==='-x')b.rotation.z=pi/2
 cyl(b,iron,0,0,0,size*1.35,size*.32,'y',18);cyl(b,bright,0,size*.55,0,size,size*.94,'y',6)
 cyl(b,dark,0,size*1.03,0,size*.48,size*.035,'y',6)
 // Bake bolt transforms with other static faces.
 b.updateMatrix()
 for(let m of [...b.children]){m.applyMatrix4(b.matrix);g.add(m)}
 g.remove(b)
}
function decal(g,s,x,y,z,w,h,bg=black,fg=white){
 let a=document.createElement('canvas');a.width=512;a.height=Math.ceil(512*h/w);let ctx=a.getContext('2d')
 ctx.fillStyle='#'+bg.toString(16).padStart(6,'0');ctx.fillRect(0,0,512,a.height);ctx.fillStyle='#'+fg.toString(16).padStart(6,'0');ctx.font='italic 900 '+a.height*.78+'px Arial';ctx.textAlign='center';ctx.fillText(s,256,a.height*.79,490)
 let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)}
function batch(g){
 let bins=new Map()
 for(let m of [...g.children]){
 if(!m.isMesh){batch(m);continue}
 if(m.material.map)continue
 if(!bins.has(m.material))bins.set(m.material,[])
 bins.get(m.material).push(m)}
 for(let [material,objects] of bins){
 if(objects.length<2)continue
 let geometries=objects.map(o=>{o.updateMatrix();g.remove(o);return (o.geometry.index?o.geometry.toNonIndexed():o.geometry).applyMatrix4(o.matrix)})
 mesh(g,mergeGeometries(geometries),material,0,0,0)}
}
export function assembly(base){
const parts=Object.fromEntries(keys.map(k=>[k,group(base)]))
const {tank,cap,gauge,fuel,frame,feet,panel,breaker,meter,switcher,outlets,cover,filter,carb,exhaust,block,oil,barrel,inlet,outlet,head,plug,rod,crank,piston,rings,recoil,flywheel,shell,rotor,stator,avr,end}=parts
// Welded tube cage, mounting rails and isolators
for(let x of [-2.32,2.32]){
 pipe(frame,black,.098,[[x,.22,-1],[x,.22,0],[x,.22,1],[x,.28,1.22],[x,.48,1.31],[x,1.6,1.31],[x,3,1.31],[x,3.23,1.24],[x,3.31,1],[x,3.31,0],[x,3.31,-1],[x,3.23,-1.24],[x,3,-1.31],[x,1.6,-1.31],[x,.48,-1.31],[x,.28,-1.22]],true)
 for(let z of [-.9,.9]){
 cyl(feet,black,x,.075,z,.174,.15);cyl(feet,dark,x,.148,z,.17,.028)
 ring(feet,dark,x,.05,z,.164,.015,'y');bolt(feet,x,.32,z,'y',.061)}
 for(let z of [-1.31,1.31])for(let y of [.5,2.8])ring(frame,dark,x,y,z,.097,.012,'y')
 cyl(frame,dark,x,3.31,0,.117,1.22,'z')
 for(let j=-11;j<=11;j++)ring(frame,black,x,3.31,j*.053,.114,.009,'z')
}
for(let z of [-1.25,1.25]){
 for(let y of [.29,2.79])cyl(frame,black,0,y,z,.089,4.65,'x')
 for(let x of [-2,2]){box(frame,dark,x,2.79,z,.34,.27,.21);bolt(frame,x,2.8,z*1.09,'z',.066)}
}
for(let x of [-1.25,1.25]){
 box(frame,dark,x,.35,0,.46,.095,2.6)
 for(let z of [-.67,.67]){
 cyl(frame,black,x,.454,z,.146,.119);cyl(frame,steel,x,.512,z,.144,.024)
 box(frame,iron,x,.545,z,.42,.056,.53)
 bolt(frame,x,.573,z+Math.sign(z)*.18,'y',.061)}}
// Stamped enamel tank and accessories
box(tank,orange,0,3.08,0,4.4,.74,2.44,.21)
box(tank,orange,0,3.04,0,4.48,.065,2.52)
box(tank,orange,0,3.38,0,3.94,.18,2.01,.09)
for(let i of [-1,1])box(tank,orange,0,3.47,i*.76,3.55,.058,.094)
tube(tank,steel,-.65,3.49,0,.38,.31,.095,'y')
cyl(tank,black,-.65,3.473,0,.31,.009)
cyl(cap,dark,-.65,3.57,0,.346,.126);cyl(cap,black,-.65,3.638,0,.32,.048)
ring(cap,iron,-.65,3.66,0,.23,.012,'y')
for(let i=0;i<32;i++)box(cap,black,-.65+.346*Math.cos(i*pi/16),3.57,.346*Math.sin(i*pi/16),.024,.112,.033,.007).rotation.y=-i*pi/16
ring(cap,black,-.65,3.5,0,.31,.018,'y');cyl(cap,steel,-.65,3.495,0,.244,.09)
decal(cap,'FUEL',-.65,3.663,0,.33,.109).rotation.x=-pi/2
box(gauge,black,.51,3.49,0,.39,.066,.52)
box(gauge,white,.51,3.53,0,.28,.022,.36)
for(let j=0;j<7;j++)box(gauge,j===0?red:dark,.414,3.545,j*.042-.12,.071,.008,.01,0)
for(let z of [-.22,.22])bolt(gauge,.51,3.53,z,'y',.022)
decal(gauge,'E     F',.603,3.547,0,.287,.071,white,black).rotation.set(-pi/2,0,pi/2)
const needle=group(gauge,.57,3.55,0),lever=group(gauge,.51,3.38,0)
box(needle,red,-.065,0,0,.152,.013,.028);cyl(needle,red,0,0,0,.023,.013)
cyl(lever,steel,.26,0,0,.012,.52,'x');cyl(lever,black,.52,0,0,.078,.22,'z')
decal(tank,' B A R G H    / /   3500 ',0,3.217,1.225,2.12,.224)
for(let x of [-1.25,1.25])for(let i=0;i<3;i++)box(tank,black,x+i*.096,3.22,1.224,.052,.21,.012,0).rotation.z=-.42
decal(tank,'⚠   WARNING',1.45,3.472,-.23,.83,.146,0xffbb14,black).rotation.x=-pi/2
for(let i=0;i<3;i++)decal(tank,['GASOLINE ONLY','KEEP AWAY FROM FLAME','READ MANUAL BEFORE USE'][i],1.45,3.472,-.092+i*.119,.83,.12,white,black).rotation.x=-pi/2
cyl(fuel,brass,-.48,2.605,.95,.083,.237,'y',6)
cyl(fuel,iron,-.48,2.505,1.06,.126,.31,'z')
const tap=group(fuel,-.48,2.505,1.24)
cyl(tap,red,0,0,0,.083,.06,'z');box(tap,red,0,-.077,.026,.072,.237,.06)
const fuelPath=[[-.48,2.52,.94],[-.44,2.39,.79],[-.48,2.05,.68],[-.61,1.85,.61],[-.89,1.85,.61]]
pipe(fuel,black,.04,fuelPath)
// Front control panel
box(panel,black,.94,2.11,1.04,2.58,1.13,.53,.084)
box(panel,iron,.94,2.11,1.307,2.48,1.012,.035)
box(panel,0x202832,.94,2.11,1.326,2.455,.985,.017)
for(let x of [-.19,2.07])for(let y of [1.71,2.51])bolt(panel,x,y,1.336,'z',.034)
for(let x of [.615,1.387])box(panel,iron,x,2.128,1.338,.008,.841,.005,0)
for(let x of [1,1.77]){
 box(outlets,black,x,2.082,1.362,.666,.676,.066,.053)
 tube(outlets,black,x,2.082,1.449,.301,.234,.134,'z')
 ring(outlets,iron,x,2.082,1.511,.269,.006,'z')
 cyl(outlets,dark,x,2.082,1.384,.236,.053,'z')
 for(let s of [-1,1]){
 cyl(outlets,black,x+.107*s,2.082,1.414,.043,.018,'z')
 box(outlets,brass,x,2.082+s*.213,1.457,.069,.023,.097)
 for(let j of [-1,1])bolt(outlets,x+.27*s,2.082+j*.265,1.396,'z',.022)}
 decal(outlets,'AC  230V  ~',x,2.493,1.356,.47,.105)
 decal(outlets,'16 A',x,1.682,1.356,.211,.085)}
box(meter,black,.167,2.292,1.362,.68,.407,.102)
box(meter,iron,.167,2.292,1.416,.587,.316,.012)
const screen=decal(meter,'230',.167,2.292,1.425,.56,.297,0x091718,0x63ffe1)
decal(meter,'V ~',.165,2.54,1.351,.145,.071)
box(switcher,black,.024,1.859,1.377,.234,.329,.122)
const rocker=group(switcher,.024,1.859,1.443)
box(rocker,red,0,0,0,.182,.264,.098);decal(rocker,'I',0,.061,.05,.083,.093,red);decal(rocker,'O',0,-.062,.05,.083,.093,red)
cyl(breaker,black,.406,1.872,1.39,.143,.12,'z')
tube(breaker,iron,.406,1.872,1.455,.123,.093,.037,'z')
const trip=group(breaker,.406,1.872,1.46)
cyl(trip,dark,0,0,0,.089,.092,'z');decal(trip,'RESET',0,0,.047,.149,.046,dark)
decal(breaker,'BREAKER',.409,1.674,1.347,.29,.07)
for(let i=0;i<3;i++)pipe(panel,[red,black,0x1558bb][i],.023,[[1.96,2.02+i*.112,.82],[2.074,1.97+i*.09,.53],[2.07,1.61,.39+i*.071]])
// Intake, venturi and muffler
box(cover,black,-1.34,1.98,1.178,1.21,1.25,.214,.088)
for(let i=0;i<6;i++)box(cover,dark,-1.34,1.615+i*.106,1.296,.99,.048,.067,.017).rotation.x=.32
for(let x of [-1.76,-.92])bolt(cover,x,2.411,1.29,'z',.046)
box(cover,iron,-1.34,2.55,1.285,.23,.118,.049)
decal(cover,'AIR FILTER',-1.34,2.373,1.29,.625,.135)
for(let i=0;i<33;i++)box(filter,0xeccba2,-1.831+i*.031,1.982,.943,.021,.877,.231,.004).rotation.y=(i%2?.057:-.057)
for(let s of [-1,1]){
 box(filter,0x2d2626,-1.34,1.982+.478*s,.943,1.103,.091,.279)
 box(filter,0x2d2626,-1.34+.526*s,1.982,.943,.066,1,.279)}
tube(carb,steel,-1.165,2.127,.524,.203,.151,.575,'z')
for(let z of [.286,.744])tube(carb,iron,-1.165,2.127,z,.246,.154,.064,'z')
cyl(carb,steel,-1.165,1.818,.538,.208,.352)
cyl(carb,brass,-1.165,1.628,.538,.072,.077,'y',6)
ring(carb,dark,-1.165,1.855,.538,.21,.019,'y')
cyl(carb,brass,-1.165,1.99,.556,.036,.242)
cyl(carb,brass,-.936,1.85,.61,.038,.209,'x')
const throttle=group(carb,-1.165,2.127,.65)
cyl(throttle,brass,0,0,0,.148,.014,'z');cyl(throttle,iron,0,0,0,.014,.42,'x')
const exhaustPath=[[-.94,2.4,-.33],[-.94,2.365,-.78],[-.648,2.22,-1.039],[.68,2.22,-1.039],[.77,1.997,-1.039],[-.326,1.958,-1.039],[-.425,1.783,-1.039],[1.365,1.783,-1.039]]
pipe(exhaust,iron,.096,exhaustPath.slice(0,4))
pipe(exhaust,dark,.097,exhaustPath.slice(-2))
box(exhaust,black,.23,1.991,-.993,1.888,.969,.527,.095)
for(let i=0;i<17;i++)box(exhaust,dark,-.532+i*.095,2.009,-1.265,.046,.64,.04).rotation.z=.22
tube(exhaust,iron,1.445,1.783,-1.039,.111,.084,.173)
// Crankcase with casting ribs, removable dipstick and cooling jacket
box(block,iron,-.96,1.102,0,1.31,1.128,1.327,.198)
box(block,steel,-.96,1.101,.62,1.25,1.017,.183,.09)
box(block,iron,-.96,1.103,.707,1.104,.856,.051)
cyl(block,steel,-.94,1.147,.747,.312,.083,'z')
ring(block,iron,-.94,1.147,.793,.239,.018,'z')
for(let i=0;i<8;i++){
 let a=i*pi/4
 bolt(block,-.94+.267*Math.cos(a),1.147+.267*Math.sin(a),.789,'z',.033)
 box(block,steel,-.94+.388*Math.cos(a),1.147+.388*Math.sin(a),.748,.223,.041,.067,.006).rotation.z=a}
for(let x of [-1.465,-.456])for(let y of [.733,1.47])bolt(block,x,y,.714,'z',.054)
bolt(block,-.733,.701,.735,'z',.084)
cyl(oil,black,-1.334,.896,.826,.139,.173,'z')
cyl(oil,orange,-1.334,.896,.94,.13,.092,'z',14)
box(oil,orange,-1.334,.896,.995,.243,.058,.098).rotation.z=.76
box(oil,steel,-1.334,.8,.455,.049,.015,.731,0).rotation.x=-.26
for(let i=0;i<9;i++){
 let y=1.583+i*.086
 tube(barrel,steel,-.94,y,0,.57,.352,.039,'y')
 for(let x of [-1.285,-.595])for(let z of [-.326,.326])cyl(barrel,iron,x,y,z,.044,.089)}
tube(barrel,iron,-.94,1.955,0,.407,.346,.815,'y')
box(head,steel,-.94,2.449,0,1.021,.18,.919,.068)
for(let j of [2.364,2.433,2.502])box(head,iron,-.94,j,0,1.109,.031,.984)
box(head,dark,-.94,2.581,0,.973,.148,.853,.057)
decal(head,'OHV',-.94,2.656,0,.49,.204,dark).rotation.x=-pi/2
for(let x of [-1.332,-.548])for(let z of [-.332,.332])bolt(head,x,2.656,z,'y',.032)
const valveSets=[inlet,outlet].map((part,i)=>{
 let z=i?-.151:.151, stem=group(part,-1.007,2.397,z)
 cyl(stem,bright,0,0,0,.117,.026);cyl(stem,steel,0,.129,0,.022,.251)
 cyl(stem,iron,0,.24,0,.077,.022)
 let spring=group(part,-1.007,2.477,z)
 pipe(spring,iron,.009,Array.from({length:85},(_,j)=>[.06*Math.sin(j*pi/7),.155*j/84,.06*Math.cos(j*pi/7)]))
 return {stem,spring}})
const porcelain=group(plug,-.759,2.408,0)
porcelain.rotation.z=-.88
cyl(porcelain,steel,0,.06,0,.052,.125)
for(let j=0;j<10;j++)ring(porcelain,iron,0,j*.011,0,.051,.005,'y')
cyl(porcelain,bright,0,.144,0,.083,.061,'y',6);cyl(porcelain,white,0,.241,0,.044,.138)
for(let j=0;j<5;j++)ring(porcelain,white,0,.209+j*.018,0,.043,.008,'y')
cyl(porcelain,steel,0,.337,0,.024,.061);cyl(porcelain,white,0,-.013,0,.029,.037)
cyl(porcelain,brass,0,-.031,0,.011,.021)
pipe(porcelain,iron,.008,[[.045,.009,0],[.045,-.065,0],[0,-.07,0]])
pipe(head,black,.03,[[-.48,2.626,0],[-.319,2.61,.12],[-.265,2.239,.352],[-.461,1.38,.766],[-.83,1.35,.76]])
// Moving parts. All crank journals share the same X axis.
const center=-.94, axisY=1.222, radius=.204, length=.755
const crankshaft=group(crank,center,axisY,0)
for(let s of [-1,1]){
 cyl(crankshaft,bright,s*.513,0,0,.111,.589,'x')
 box(crankshaft,iron,s*.178,.043,0,.127,.558,.231,.063)
 cyl(crankshaft,iron,s*.178,-.121,0,.179,.124,'x')
 ring(crankshaft,steel,s*.276,0,0,.141,.032)}
cyl(crankshaft,bright,0,radius,0,.082,.268,'x')
const conrod=group(rod,center,axisY,0)
tube(conrod,steel,0,0,0,.137,.084,.163);tube(conrod,steel,0,length,0,.089,.056,.127)
box(conrod,iron,0,length/2,0,.061,length-.103,.121)
for(let s of [-1,1]){
 box(conrod,bright,0,length/2,s*.06,.102,length-.152,.025)
 cyl(conrod,bright,0,0,s*.119,.029,.156,'y',6)}
const plunger=group(piston,center,2,0),bands=group(rings,center,2,0)
tube(plunger,steel,0,.015,0,.336,.286,.319,'y')
cyl(plunger,bright,0,.16,0,.336,.057)
ring(plunger,iron,0,.188,0,.312,.004,'y')
tube(plunger,iron,0,0,0,.066,.029,.672)
for(let j=0;j<3;j++)tube(bands,j===2?brass:dark,0,.124-.039*j,0,.345,.328,.019,'y',turn-.046).rotation.y=j*1.93
// Recoil starter grille and fan
cyl(recoil,orange,-1.786,axisY,0,.854,.365,'x')
ring(recoil,orange,-1.97,axisY,0,.801,.058)
cyl(recoil,black,-2,axisY,0,.716,.137,'x')
ring(recoil,iron,-2.085,axisY,0,.692,.014)
const spool=group(recoil,-2.078,axisY,0), handle=group(recoil,-2.042,1.955,.32)
for(let i=0;i<36;i++){let a=i*pi/18
 box(spool,dark,-.012,Math.cos(a)*.514,Math.sin(a)*.514,.056,.29,.036,.009).rotation.x=a+.38}
for(let d of [.429,.583,.649])ring(spool,dark,-.029,0,0,d,.016)
cyl(spool,orange,-.041,0,0,.349,.052,'x')
cyl(spool,black,-.073,0,0,.314,.021,'x')
decal(spool,'OHV',-.086,0,0,.483,.191).rotation.y=-pi/2
decal(spool,'4 - S T R O K E',-.087,-.138,0,.421,.064,black,orange).rotation.y=-pi/2
for(let i=0;i<6;i++)bolt(recoil,-2.001,axisY+.789*Math.sin(i*pi/3),.789*Math.cos(i*pi/3),'-x',.052)
box(handle,black,0,.141,0,.144,.129,.451,.05)
box(handle,dark,0,.05,0,.128,.174,.144)
const cord=group(recoil,-2.042,1.853,.32);cyl(cord,0xe6d9bb,0,.5,0,.019,1)
const fan=group(flywheel,-1.559,axisY,0)
cyl(fan,iron,0,0,0,.684,.139,'x');cyl(fan,steel,-.078,0,0,.228,.098,'x')
bolt(fan,-.131,0,0,'-x',.099)
for(let j=0;j<24;j++){
 let a=j*pi/12
 box(fan,steel,-.112,.455*Math.cos(a),.455*Math.sin(a),.095,.359,.032,.006).rotation.x=a+.414}
// Alternator, end bearing, windings and AVR board
tube(shell,iron,.863,axisY,0,.794,.718,1.957)
for(let x of [-.104,.047,1.755,1.834])tube(shell,steel,x,axisY,0,.828,.701,.068)
for(let i=0;i<32;i++){
 let a=i*pi/16
 box(shell,steel,.891,axisY+.794*Math.sin(a),.794*Math.cos(a),1.716,.038,.078,.008).rotation.x=-a}
for(let a of [.785,2.356,3.927,5.498]){
 let y=axisY+.759*Math.sin(a),z=.759*Math.cos(a)
 cyl(shell,bright,.883,y,z,.032,2.043,'x');bolt(shell,1.889,y,z,'x',.066)}
decal(shell,'ALTERNATOR   |   AC  ~   50 Hz',.836,axisY,.846,.991,.161)
tube(end,black,2.02,axisY,0,.771,.69,.316)
ring(end,iron,2.171,axisY,0,.705,.013)
for(let i=-6;i<=6;i++)box(end,dark,2.15,axisY+i*.098,0,.084,.051,2*Math.sqrt(.707**2-(i*.098)**2),.016).rotation.z=.28
cyl(end,black,2.188,axisY,0,.183,.051,'x')
bolt(end,2.221,axisY,0,'x',.063)
const shaft=group(rotor,.865,axisY,0)
cyl(shaft,bright,.012,0,0,.109,2.199,'x')
for(let x of [-.911,.906]){
 cyl(shaft,iron,x,0,0,.189,.115,'x');ring(shaft,steel,x,0,0,.17,.036)}
for(let j=0;j<2;j++){
 let pole=group(shaft);pole.rotation.x=j*pi
 box(pole,iron,0,.169,0,1.292,.336,.366,.04)
 for(let i=0;i<12;i++){
 let y=.097+i*.016
 pipe(pole,copper,.012,[[-.653,y,-.211],[0,y,-.211],[.653,y,-.211],[.708,y,0],[.653,y,.211],[0,y,.211],[-.653,y,.211],[-.708,y,0]],true)}
 box(pole,steel,0,.346,0,1.322,.1,.414,.047)}
for(let x of [1.617,1.668])cyl(rotor,brass,x,axisY,0,.134,.038,'x')
tube(stator,iron,.872,axisY,0,.702,.575,1.241)
for(let i=0;i<18;i++){
 let coil=group(stator,.873,axisY,0);coil.rotation.x=i*turn/18
 box(coil,iron,0,.552,0,1.242,.119,.047,.005)
 for(let j=0;j<3;j++){
 let y=.49+j*.025
 pipe(coil,copper,.015,[[-.646,y,.028],[0,y,.028],[.646,y,.028],[.746,y,.112],[.646,y,.196],[0,y,.196],[-.646,y,.196],[-.746,y,.112]],true)}}
box(avr,0x145a42,1.93,axisY+.355,0,.059,.324,.889)
for(let z of [-.29,-.13]){
 cyl(avr,black,2.007,axisY+.359,z,.068,.131,'x')
 cyl(avr,steel,2.077,axisY+.359,z,.063,.013,'x')}
for(let j=0;j<7;j++)box(avr,steel,2.006,axisY+.355,.054+j*.05,.101,.251,.022,.004)
for(let j=0;j<3;j++)pipe(avr,[red,blue,black][j],.016,[[1.921,1.464,-.201+j*.111],[1.935,1.339,-.264+j*.094],[1.741,1.294,-.139]])
for(let g of Object.values(parts))batch(g)
const fx={}
function effect(k){return fx[k]??=group(base)}
const animations=[]
function flow(key,points,color,count=9,r=.025,motion=t=>t*.38){
 const path=new T.CatmullRomCurve3(points.map(p=>V(...p)))
 const dots=Array.from({length:count},()=>mesh(effect(key),new T.SphereGeometry(r,10,7),new T.MeshBasicMaterial({color}),0,0,0))
 animations.push((t,k)=>{if(k===key)dots.forEach((dot,i)=>path.getPointAt((i/count+motion(t)+10)%1,dot.position))})
}
function glow(k,c,x,y,z,r,h){
 const o=cyl(effect(k),new T.MeshStandardMaterial({color:c,transparent:true,opacity:.61,depthWrite:false}),x,y,z,r,h)
 return o}
const gas=glow('cycle',orange,center,2,0,.341,1)
const liquid=box(effect('tank'),new T.MeshStandardMaterial({color:brass,transparent:true,opacity:.8}),0,3.04,0,4.104,.591,2.127,.114)
const spark=group(base)
for(let n=0;n<3;n++)pipe(spark,new T.MeshBasicMaterial({color:n?0x4ea2ff:white}),.003,[[0,-.041,0],[.008*n,-.048,.002],[-.006,-.057,0],[0,-.067,0]])
spark.position.copy(porcelain.position);spark.rotation.copy(porcelain.rotation)
const layer=box(effect('gauge'),new T.MeshStandardMaterial({color:brass,transparent:true,opacity:.38}),.874,3.11,0,1.121,.019,.55)
flow('fuel',fuelPath,yellow,9,.022)
for(let j of [-.3,0,.3]){
 flow('cover',[[-1.34+j,1.48,1.62],[-1.34+j,1.84,1.294],[-1.34+j,1.97,.94]],blue)
 flow('filter',[[-1.34+j,2,1.54],[-1.34+j,2,.61]],blue)
 flow('filter',[[-1.29+j,1.91,1.54],[-1.29+j,1.91,1.08]],0x895329,4,.024)
 flow('head',[[-1.811,2.412,j],[-.94,2.413,j],[-.011,2.412,j]],0xff7200,10,.021)
 flow('end',[[2.695,axisY+j,0],[2.014,axisY+j,0],[1.556,axisY+j,.176]],blue)
 flow('flywheel',[[-2.116,axisY+j,.154],[-1.711,axisY+j,.391],[-1.519,axisY+j,.825]],blue)
}
flow('carb',[[-1.165,2.127,.97],[-1.165,2.127,.6],[-1.165,2.127,.039]],blue,14,.021)
flow('carb',[[-1.165,1.775,.556],[-1.165,2.122,.556],[-1.165,2.151,.081]],yellow,9,.018)
flow('exhaust',exhaustPath,0xf97316,31,.047,t=>.19*t)
flow('inlet',[[-1,2.415,.692],[-1.02,2.363,.257],[-1.143,2.277,.112],[-.981,2.133,.096]],blue,8,.021,t=>t*1.14)
flow('outlet',[[-.981,2.133,-.096],[-1.143,2.277,-.112],[-1.02,2.363,-.257],[-1,2.415,-.692]],0xe36d25,8,.021,t=>t*1.14)
flow('breaker',[[.406,1.872,1.216],[.406,1.872,1.688]],yellow,6,.019)
const plugBody=group(effect('outlets'),1,2.082,1.51)
cyl(plugBody,iron,0,0,.159,.217,.3,'z');cyl(plugBody,black,0,0,.351,.098,.112,'z')
for(let s of [-1,1]){
 cyl(plugBody,brass,.107*s,0,-.059,.028,.162,'z')
 flow('outlets',[[1+s*.107,2.082,1.312],[1+s*.107,2.082,1.811],[1+s*.107,2.082,2.094]],yellow,7,.021,t=>s*.128*Math.sin(t*5))}
const oilLevel=box(effect('oil'),new T.MeshStandardMaterial({color:brass,transparent:true,opacity:.56}),-1.334,.697,.178,.367,.104,.34)
for(let i=0;i<5;i++){
 let x=i*.163-1.27
 flow('block',[[x,.722,.17],[x,1.021,.18],[x,1.478,.41],[x,.722,.572]],yellow,4,.026,t=>t*.51+i*.12)}
for(let j=0;j<4;j++){
 let a=j*pi/2
 let field=group(effect('rotor'),.84,axisY,0)
 field.rotation.y=j<2?0:pi
 pipe(field,new T.MeshBasicMaterial({color:j%2?red:blue}),.011,[[0,.393,0],[.389,.671,0],[.781,0,0],[.389,-.671,0],[0,-.393,0]])
 animations.push(t=>field.rotation.x=t*3+(j%2?pi:0))
 let y=axisY+.594*Math.sin(a),z=.594*Math.cos(a)
 flow('stator',[[.167,y,z],[1.61,y,z]],yellow,13,.026,t=>.132*Math.sin(t*3))
}
const chart=effect('avr')
box(chart,black,1.944,2.152,0,.04,.555,1.203)
const graph=[]
for(let j=0;j<=60;j++)graph.push([1.98,2.176-(j<10?0:.219*Math.cos((j-10)*.213)*Math.exp(-(j-10)/14)),.538-j*.018])
pipe(chart,new T.MeshBasicMaterial({color:0x50e7c4}),.007,graph)
const cursor=mesh(chart,new T.SphereGeometry(.027),new T.MeshBasicMaterial({color:yellow}),0,0,0)
for(let x of [-1.25,1.25])for(let z of [-.756,.756]){
 let a=group(effect('frame'),x,.55,z)
 cyl(a,orange,0,.49,0,.036,.69);mesh(a,new T.ConeGeometry(.107,.21,16),orange,0,.098,0).rotation.x=pi}
function animate(k,time){
 const t=time*3,phase=t%(4*pi),step=Math.floor(phase/pi),wave=(1-Math.cos(time*2))*.5
 const a=radius*Math.sin(t),dy=Math.sqrt(length**2-a*a)
 crankshaft.rotation.x=shaft.rotation.x=fan.rotation.x=t
 plunger.position.y=bands.position.y=axisY+radius*Math.cos(t)+dy
 gas.scale.y=2.396-plunger.position.y-.189;gas.position.y=2.396-gas.scale.y/2
 gas.material.color.setHex([0x46c9ff,0x1265ff,0xff5500,0x57595b][step])
 conrod.position.set(center,plunger.position.y-dy,a);conrod.rotation.x=-Math.asin(a/length)
 valveSets.forEach(({stem,spring},i)=>{
 let open=(step===i*3?Math.sin(phase%pi):0)
 stem.position.y=2.397-.074*open;spring.scale.y=1-.478*open})
 spark.visible=k==='plug'?time%1.32<.22:['cycle','piston','inlet','outlet'].includes(k)&&Math.abs(phase-turn)<.334
 for(let key in fx)fx[key].visible=k===key
 fx.stator.visible=k==='stator'||k==='cycle'
 fx.cycle.visible=['cycle','piston','inlet','outlet','barrel'].includes(k)
 fx.inlet.visible=(k==='cycle'||k==='inlet')&&step===0
 fx.outlet.visible=(k==='cycle'||k==='outlet')&&step===3
 for(let fn of animations){
   fn(time,k==='cycle'?(step===0?'inlet':'outlet'):k)
   if(k==='cycle')fn(time,'stator')
 }
 const amount=k==='gauge'?wave:.56
 needle.rotation.y=1.5-amount*3;lever.rotation.z=-.194-1.13*amount
 layer.position.y=3.38+.52*Math.sin(lever.rotation.z)
 liquid.scale.y=1-.875*wave;liquid.position.y=2.772+.295*liquid.scale.y
 let open=k==='fuel'?Math.min(1,wave*2):1
 tap.rotation.z=(1-open)*pi/2;fx.fuel.visible=k==='fuel'&&open>.8
 throttle.rotation.x=k==='carb'?.09+wave*1.4:1
 let pull=k==='recoil'?wave*.788:0
 handle.position.y=1.955+pull;cord.scale.y=.112+pull;spool.rotation.x=-pull*6
 rocker.rotation.x=k==='switcher'&&Math.sin(t)<0?-.275:.275
 let off=k==='breaker'&&time%3>1.712
 trip.position.z=off?1.54:1.46;fx.breaker.visible=k==='breaker'&&!off
 if(k==='meter'){
 let v=String(230+Math.round(3*Math.sin(time*2.7)))
 if(v!==screen.name){let ctx=screen.material.map.image.getContext('2d')
 ctx.fillStyle='#091718';ctx.fillRect(0,0,512,300);ctx.fillStyle='#63ffe1';ctx.fillText(v,256,ctx.canvas.height*.79,490);screen.material.map.needsUpdate=true;screen.name=v}}
 cursor.position.set(...graph[Math.floor((time%3)*20)])
 const gap=Math.max(0,2*wave-1)*.612
 plugBody.position.z=1.529+gap
 for(let o of fx.outlets.children)if(o!==plugBody)o.visible=gap<.01
 chart.visible=k==='avr';oilLevel.visible=k==='oil'
 fx.frame.position.y=(1-wave)*.448
 return step
}
return {parts,animate}
}
export {V,pi,turn,black,dark,iron,steel,bright,orange,red,white,copper,brass,blue,yellow,group,mesh,box,cyl,ring,tube,pipe,bolt,decal,batch}
