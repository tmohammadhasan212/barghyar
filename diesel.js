import * as T from 'three'
import {V,pi,turn,black,dark,iron,steel,bright,orange,red,white,copper,brass,blue,yellow,group,mesh,box,cyl,ring,tube,pipe,bolt,decal,batch} from './assembly.js'

const green=0x00887a,deep=0x006159,gray=0xadb6bc
const fa=n=>n.toLocaleString('fa-IR')
const six=[1,2,3,4,5,6]
const position=i=>-2.03+(i-1)*.54
const order=[1,5,3,6,2,4]
const catalog={},context={},ghost={},explosion=[]
function item(k,title,desc,offset,related='',alpha=1){
 catalog[k]=[title,desc];context[k]=related;ghost[k]=alpha;explosion.push([k,...offset])
}
item('silencer','صداخفه‌کن','گازهای خروجی با عبور از مسیر داخلی صداخفه‌کن بخشی از انرژی صوتی خود را از دست می‌دهند. گاز همچنان خطرناک است.',[0,2.1,-.8],'',.32)
item('stack','لولهٔ اگزوز','دود بعد از توربین از لوله و اتصال انعطاف‌پذیر به صداخفه‌کن می‌رسد. اتصال، انتقال لرزش را کم می‌کند.',[1,1.4,-1],'',.37)
item('air','فیلتر هوای ورودی','هوا از سطح فیلتر عبور می‌کند و پیش از کمپرسور از گرد و خاک پاک می‌شود. آبی مسیر هوا و قهوه‌ای ذرات است.',[-1.3,1.46,1.32],'',.47)
item('turbo','توربوشارژر','انرژی گاز خروجی توربین را می‌چرخاند. کمپرسور روی همان شفت، هوای تازه را فشرده می‌کند. مسیر دود و هوای ورودی جداست.',[0,1.23,-1.62],'',.55)
item('cooler','اینترکولر','هوای فشرده در خنک‌کن هوای ورودی گرما از دست می‌دهد و چگالی آن بیشتر می‌شود. نارنجی ورودی گرم و آبی خروجی خنک‌تر است.',[-1.72,.1,1.08],'',.42)
item('intake','منیفولد هوا','هوای خنک‌شده بین مجراهای ورودی شش سیلندر توزیع می‌شود.',[0,.87,1.8],'',.37)
item('manifold','منیفولد دود','شش شاخه، پالس‌های دود سیلندرها را به ورودی توربین می‌رسانند.',[0,.63,-2.14],'',.35)
item('hoses','شلنگ‌های آب','مایع داغ به رادیاتور می‌رود و مایع خنک‌تر به سمت پمپ برمی‌گردد.',[-.94,1.05,.35],'',.43)
item('guard','شبکهٔ محافظ فن','میله‌ها دسترسی مستقیم به پره‌ها را محدود می‌کنند و عبور هوا را ممکن می‌سازند.',[-2.65,0,0])
item('radiator','رادیاتور','مایع گرم از مجراهای باریک عبور می‌کند و پره‌ها گرما را به جریان هوا می‌دهند.',[-2.15,0,0],'',.42)
item('fan','پروانهٔ خنک‌کن','پره‌های زاویه‌دار با دوران خود هوا را از شبکهٔ رادیاتور عبور می‌دهند.',[-1.54,0,0])
item('belt','تسمه و پولی‌ها','پولی میل‌لنگ از طریق تسمه حرکت را به محور بالایی منتقل می‌کند. نسبت قطر پولی‌ها روی سرعت اثر دارد.',[-1.19,0,0])
item('pump','واترپمپ','چرخش پروانه، مایع خنک‌کننده را در مدار موتور به گردش درمی‌آورد.',[-.8,0,0],'',.62)
item('battery','باتری استارت','باتری در زمان استارت انرژی الکتریکی را برای راه‌اندازی موتور تأمین می‌کند. مسیر جریان به‌صورت نمادین نمایش داده می‌شود.',[-.86,-.56,1.81])
item('starter','استارتر برقی','دندهٔ کوچک استارت درگیر می‌شود، فلایویل را می‌گرداند و پس از روشن شدن موتور عقب می‌رود.',[0,-.55,1.92])
item('separator','آبگیر سوخت','آب جداشده در بخش پایینی محفظه جمع می‌شود و گازوئیل مسیر خروجی را ادامه می‌دهد.',[-.65,-.31,1.96],'',.37)
item('fuelFilter','فیلتر گازوئیل','المنت، ذرات معلق را پیش از رسیدن سوخت به سامانهٔ پرفشار می‌گیرد.',[-.22,-.31,2],'',.39)
item('supply','پمپ فشار بالا','حرکت رفت و برگشتی عنصر پمپاژ، سوخت را تحت فشار به ریل مشترک می‌رساند.',[-.73,.14,1.54],'',.42)
item('rail','ریل مشترک','ریل سوخت پرفشار را بین انژکتورها توزیع می‌کند. زمان و مقدار پاشش هر سیلندر با فرمان کنترلر موتور تعیین می‌شود.',[0,1.19,1.12],'',.49)
item('lid','درب سوپاپ','درب و واشر، روغن پاشیده‌شده روی سازوکار سوپاپ‌ها را در موتور نگه می‌دارند.',[0,1.91,0],'',.38)
for(let i of six)item('nozzle'+i,'انژکتور '+fa(i),'نزدیک پایان تراکم، انژکتور گازوئیل را به صورت قطرات ریز در هوای داغ می‌پاشد. در این برش آموزشی از تاج پیستون، روی «لحظهٔ پاشش» بزن و مسیر قطرات را ببین.',[0,1.59,.48],'p'+i)
item('cam','میل‌سوپاپ','برجستگی‌های بادامک با نصف سرعت میل‌لنگ می‌چرخند. هر سوپاپ در دو دور میل‌لنگ یک بار باز می‌شود.',[0,1.48,-.41],'valves')
item('headD','سرسیلندر','سرسیلندر بالای محفظهٔ احتراق را می‌بندد و مجاری ورود هوا و خروج دود را در خود دارد.',[0,1.08,0],'valves',.34)
item('valves','سوپاپ‌ها و فنرها','هنگام مکش سوپاپ ورودی و هنگام تخلیه سوپاپ خروجی باز می‌شود. در مدل، فنر هم‌زمان با پایین آمدن سوپاپ فشرده می‌شود.',[0,1.25,0],'p1 p2 p3 p4 p5 p6')
item('oilFilter','فیلتر روغن','روغن در گردش از میان صافی می‌گذرد و ذرات جدا می‌شوند.',[.4,-.23,1.6],'',.37)
item('sump','کارتل روغن','روغن برگشتی در بخش پایین موتور جمع می‌شود و از صافی مکش به پمپ می‌رسد.',[0,-1.31,0],'',.38)
item('lube','پمپ روغن','چرخ‌دنده‌ها روغن را از سمت مکش در اطراف پوسته به خروجی می‌برند و به مدار روغن‌کاری می‌رسانند.',[-.87,-.57,.82])
item('casting','بلوک سیلندر','بلوک، بوش‌ها و تکیه‌گاه‌های میل‌لنگ را هم‌راستا نگه می‌دارد. مسیرهای اطراف بوش‌ها به انتقال گرما کمک می‌کنند.',[-.46,0,-1.6],'p1 p2 p3 p4 p5 p6',.21)
item('liners','بوش‌های سیلندر','سطح داخلی بوش‌ها مسیر حرکت پیستون و سطح تماس رینگ‌ها را تشکیل می‌دهد.',[0,.34,-.81],'p1 p2 p3 p4 p5 p6',.27)
for(let i of six){
 item('p'+i,'پیستون و رینگ '+fa(i),'فشار گاز روی تاج پیستون نیرو ایجاد می‌کند. رینگ‌ها آب‌بندی را بهبود می‌دهند و گژن‌پین نیرو را به شاتون منتقل می‌کند.',[0,.76,.76],'link'+i+' nozzle'+i)
 item('link'+i,'شاتون '+fa(i),'سر کوچک به گژن‌پین وصل است و سر بزرگ دور محور اصلی می‌گردد. تغییر زاویهٔ شاتون را در رفت و برگشت پیستون ببین.',[0,.34,.54],'p'+i+' axle')
}
const pistons=six.map(i=>'p'+i+' link'+i).join(' ')
item('axle','میل‌لنگ شش‌سیلندر','فاصلهٔ مرکز لنگ تا محور اصلی، بازوی تبدیل نیرو به گشتاور است. ترتیب احتراق این نمونه ۱، ۵، ۳، ۶، ۲، ۴ است.',[0,0,0],pistons)
item('wheel','فلایویل','جرم دوار، انرژی را میان ضربه‌های توان ذخیره و آزاد می‌کند. حلقهٔ دندانه‌دار بیرونی با استارتر درگیر می‌شود.',[.43,0,0])
item('coupler','دیسک کوپلینگ','اتصال دیسکی، گشتاور فلایویل را به محور روتور انتقال می‌دهد. دو سمت اتصال با سرعت برابر می‌چرخند.',[.64,0,0],'wheel')
item('console','کنترلر دیزل‌ژنراتور','کنترلر، دور و فرکانس و ولتاژ را پایش می‌کند. بالا رفتن اعداد در شروع به کار این دستگاه چهارقطب، نمونهٔ آموزشی است.',[2.26,1.59,1.17])
item('stop','شستی توقف اضطراری','فشردن شستی به مدار فرمان، درخواست توقف می‌دهد. این شستی جایگزین جداسازی ایمن انرژی نیست.',[2.74,1.59,1.31])
item('boxD','جعبهٔ ترمینال','سرسیم‌های استاتور به ترمینال‌ها می‌رسند. سه رنگ، خروجی سه فاز را به صورت شماتیک نشان می‌دهند.',[1.93,1.25,0],'',.27)
item('reg','تنظیم ولتاژ AVR','کنترلر ولتاژ با تغییر تحریک به جبران افت ولتاژ کمک می‌کند. خط روی نمودار یک پاسخ فرضی را نشان می‌دهد.',[3.39,.62,1.16])
item('capD','درپوش و یاتاقان','حلقهٔ بیرونی یاتاقان در نشیمن قرار دارد و محور درون آن می‌چرخد.',[4.11,0,0])
item('exciter','تحریک بدون جاروبک','در تحریک‌کننده، آرمیچر چرخان برق متناوب تولید می‌کند. یکسوساز گردان آن را برای تغذیهٔ میدان روتور اصلی یکسو می‌کند.',[3.65,0,0])
item('housing','پوستهٔ آلترناتور','پوسته، هستهٔ استاتور را نگه می‌دارد. پره‌ها و گردش هوا به دفع گرما کمک می‌کنند.',[3.21,0,0],'',.64)
item('coils','استاتور سه‌فاز','سه دسته سیم‌پیچ ثابت با تغییر میدان روتور ولتاژهای متناوب با اختلاف فاز الکتریکی ۱۲۰ درجه تولید می‌کنند. نقاط، تغییر جهت جریان زیر بار را نشان می‌دهند.',[2,0,0],'field',.66)
item('field','روتور چهارقطب','میدان چهارقطب همراه شفت می‌چرخد. در دور نامی ۱۵۰۰ دور بر دقیقه این نمونه، فرکانس خروجی ۵۰ هرتز است.',[.87,0,0])
item('pads','لرزه‌گیرها','فشرده شدن بخش لاستیکی، انتقال ارتعاش به شاسی را کم می‌کند. دامنهٔ نمایش بزرگ شده است.',[0,-1.92,0])
item('dieselTank','مخزن زیر شاسی','گازوئیل در مخزن پایه ذخیره و از لولهٔ برداشت وارد مسیر تغذیه می‌شود. افت سطح به شکل سریع‌شده نمایش داده می‌شود.',[0,-2.58,0],'',.31)
item('skid','شاسی صنعتی','ریل‌ها وزن موتور و آلترناتور را از محل تکیه‌گاه‌ها به پایه منتقل می‌کنند. پیکان‌ها جهت بار را نشان می‌دهند.',[0,-2.11,0])
context.cycle=pistons+' axle wheel coupler field coils valves '+six.map(i=>'nozzle'+i).join(' ')
export const diesel={order,catalog,keys:Object.keys(catalog),context,ghost,explosion,build,
 anchors:{air:[-1.42,3.33,.47],radiator:[-3.42,1.65,.23],skid:[1.12,.28,1.12],housing:[2.15,1.51,.91],console:[2.64,2.91,1],rail:[-.62,2.45,.7]},
 cameraSide:{...Object.fromEntries(six.map(i=>['nozzle'+i,[.08,.12,1]])),guard:[-1,.12,.19],fan:[-1,.25,.35],pump:[-1,.32,.53],capD:[1,.34,.41],belt:[-1,.18,.36],cycle:[-.27,.34,1],exciter:[1,.28,.46],manifold:[.45,.47,-1],turbo:[.41,.4,-1]}}
function build(base){
 const P=Object.fromEntries(diesel.keys.map(k=>[k,group(base)]))
 const {guard,radiator,fan,belt,pump,hoses,skid,pads,dieselTank,battery,air,stack,silencer,intake,manifold,turbo,cooler,casting,cam,lid,headD,liners,valves,axle,wheel,coupler,starter,separator,fuelFilter,supply,oilFilter,rail,sump,lube,console:panel,stop,housing,coils,field,exciter,capD,boxD,reg}=P
 const motions=[],effects={},fx=k=>effects[k]??=group(base)
 function flow(k,path,c=blue,n=10,r=.026,move=t=>t*.41){
  const curve=new T.CatmullRomCurve3(path.map(p=>V(...p)))
  const dots=new T.InstancedMesh(new T.SphereGeometry(r,8,6),new T.MeshBasicMaterial({color:c}),n)
  dots.frustumCulled=false;fx(k).add(dots)
  const matrix=new T.Matrix4()
  motions.push((t,key)=>{if(key!==k&&!(key==='cycle'&&k==='coils'))return
   for(let j=0;j<n;j++)dots.setMatrixAt(j,matrix.makeTranslation(curve.getPointAt((j/n+move(t)+10)%1)))
   dots.instanceMatrix.needsUpdate=true})
 }
 function path(k,pts,c,r,color){pipe(P[k],c,r,pts);flow(k,pts,color,14,r*.39)}
 const y=1.53
 // Bedplate, sub-base fuel cell and vibration mounts
 box(dieselTank,0x26303a,0,.343,0,6.91,.427,2.06,.051)
 for(let s of [-1,1]){
  box(skid,black,0,.349,s*1.065,7.23,.547,.121)
  for(let h of [.089,.62])box(skid,dark,0,h,s*1.038,7.28,.083,.237)
  for(let x of [-3.32,-2.79,-.67,1.34,2.79,3.32])bolt(skid,x,.404,s*1.127,'z',.049)
  for(let x of [-1.76,1.76]){
   box(skid,iron,x,.334,s*1.133,.584,.237,.03)
   box(skid,0x070b0e,x,.334,s*1.157,.517,.181,.036)
  }
  for(let x of [-1.91,.43,2.38]){
   box(skid,dark,x,.61,0,.36,.19,2.094)
   cyl(pads,black,x,.771,s*.638,.173,.178)
   for(let h of [.702,.858])cyl(pads,steel,x,h,s*.638,.179,.033)
   box(pads,deep,x,.912,s*.638,.412,.092,.567)
   bolt(pads,x,.967,s*.801,'y',.061)
   const arrow=group(fx('skid'),x,.68,s*.638)
   cyl(arrow,orange,0,.427,0,.041,.533);mesh(arrow,new T.ConeGeometry(.107,.2,16),orange,0,.112,0)
  }
 }
 for(let x of [-3.51,3.51])box(skid,black,x,.36,0,.14,.56,2.124)
 decal(skid,'INDUSTRIAL    /    D6',0,.353,1.132,1.483,.18,black)
 cyl(dieselTank,steel,-3.117,.642,.821,.17,.182);cyl(dieselTank,red,-3.117,.752,.821,.153,.083,'y',12)
 const level=box(fx('dieselTank'),brass,0,.331,0,6.66,.35,1.9)
 // Radiator with deep fins, protecting grille, impeller and belt drive
 box(radiator,dark,-3.157,1.94,0,.393,2.56,2.194,.056)
 box(radiator,black,-3.363,1.939,0,.042,2.167,1.947)
 for(let j=-33;j<=33;j++)box(radiator,iron,-3.39,1.922,j*.028,.013,2.096,.008,0)
 for(let j=-21;j<=21;j++)box(guard,dark,-3.431,1.92+j*.049,0,.029,.018,1.946,0)
 for(let j=-3;j<=3;j++)box(guard,black,-3.452,1.922,.304*j,.044,2.127,.029,0)
 for(let s of [-1,1]){
  box(guard,black,-3.398,1.94,s*.998,.114,2.458,.098)
  for(let h of [1,1.94,2.89])bolt(guard,-3.459,h,s*.998,'-x',.042)
  for(let h of [.956,2.971])bolt(radiator,-3.159,h,s*1.101,'z',.048)
  box(radiator,deep,-3.15,1.937,s*1.106,.394,2.516,.044)
 }
 cyl(radiator,steel,-3.133,3.243,.432,.135,.087)
 cyl(radiator,black,-3.133,3.309,.432,.149,.061,'y',12)
 decal(radiator,'HIGH TEMP',-3.365,3.118,0,.831,.12,yellow,black).rotation.y=-pi/2
 decal(radiator,'CAUTION',-3.14,2.512,1.132,.321,.112,yellow,black)
 for(let i=-1;i<=1;i++){
  flow('guard',[[-2.858,1.97,i*.557],[-3.87,1.97,i*.557]])
  flow('radiator',[[-3.14,3.086,i*.637],[-3.14,1.903,i*.637],[-3.14,.757,i*.637]],i===0?orange:blue)
  flow('fan',[[-2.225,1.935,i*.435],[-3.222,1.935,i*.435]])
 }
 const blades=group(fan,-2.798,1.935,0)
 cyl(blades,iron,0,0,0,.214,.19,'x')
 for(let i=0;i<9;i++){
   let blade=group(blades);blade.rotation.x=i*turn/9
   box(blade,yellow,0,.55,0,.041,.709,.212,.018).rotation.y=.52
   bolt(blade,-.095,.138,0,'-x',.033)
 }
 ring(fan,black,-2.797,1.935,0,.943,.037)
 const pulley=[]
 for(let h of [y,1.935]){
  let w=group(belt,-2.59,h,0);pulley.push(w)
  cyl(w,black,0,0,0,.18,.122,'x');bolt(w,-.072,0,0,'-x',.063)
  box(w,steel,-.067,.121,0,.021,.063,.029)
  ring(w,iron,-.055,0,0,.173,.013)
 }
 const beltLine=[[-2.59,y,.18],[-2.59,1.935,.18],[-2.59,2.115,0],[-2.59,1.935,-.18],[-2.59,y,-.18],[-2.59,y-.18,0]]
 pipe(belt,black,.038,beltLine,true);flow('belt',[...beltLine,beltLine[0]],yellow,12,.042)
 const water=group(pump,-2.448,1.935,0)
 cyl(water,deep,0,0,0,.216,.139,'x')
 for(let i=0;i<8;i++){let b=group(water);b.rotation.x=i*pi/4;box(b,steel,-.101,.113,0,.075,.149,.028).rotation.x=.32}
 flow('pump',[[-2.801,1.935,0],[-2.497,1.935,0],[-2.447,2.221,0]])
 path('hoses',[[-3.07,2.964,.7],[-2.811,2.942,.714],[-2.407,2.701,.754],[-2.128,2.677,.536]],black,.094,orange)
 path('hoses',[[-3.083,1.114,-.725],[-2.66,1.158,-.829],[-2.456,1.733,-.594],[-2.433,1.935,0]],black,.085,blue)
 for(let x of [-2.919,-2.768])ring(hoses,steel,x,2.927,.716,.097,.012)
 // Castings and inline six, slider-crank geometry in the YZ plane
 box(casting,green,-.672,1.733,0,3.292,1.355,1.231,.112)
 for(let i=0;i<7;i++){
  let x=-2.277+i*.535
  box(casting,deep,x,1.665,0,.072,1.129,1.298)
  for(let h of [1.207,2.137])bolt(casting,x,h,.663,'z',.041)
 }
 box(headD,deep,-.681,2.536,0,3.339,.285,1.241)
 box(headD,green,-.681,2.405,0,3.362,.045,1.29)
 box(lid,green,-.681,2.759,0,3.3,.205,1.163,.086)
 box(lid,black,-.681,2.654,0,3.346,.036,1.176)
 cyl(lid,black,.558,2.894,.312,.126,.092,'y',16)
 decal(lid,'D6    TURBO DIESEL',-.672,2.766,.59,1.616,.139,deep)
 box(sump,deep,-.647,.951,0,3.196,.29,1.077,.058)
 box(sump,iron,-.657,1.064,0,3.283,.072,1.207)
 for(let i=0;i<14;i++)bolt(sump,-2.133+i*.23,1.065,.611,'z',.027)
 for(let x of [.053,.991]){
   box(silencer,iron,x,3.126,-.594,.066,.671,.076)
   box(silencer,deep,x,2.822,-.542,.137,.074,.266)
   ring(silencer,steel,x,3.669,-.594,.238,.012)
 }
 const timing=group(cam,-.686,2.712,0)
 cyl(timing,iron,0,0,0,.049,3.212,'x')
 const cylinders=[]
 const line=group(axle,0,y,0)
 for(let i of six){
  let x=position(i),offset=-order.indexOf(i)*turn/3
  const throwGroup=group(line,x);throwGroup.rotation.x=offset
  cyl(throwGroup,bright,0,.18,0,.057,.206,'x')
  for(let s of [-1,1]){
   box(throwGroup,iron,s*.123,.02,0,.076,.528,.133,.037)
   cyl(throwGroup,iron,s*.123,-.12,0,.14,.083,'x')
   cyl(throwGroup,steel,s*.215,0,0,.092,.117,'x')
   bolt(lid,x,2.856,s*.401,'y',.042)
   bolt(headD,x,2.485,s*.632,'z',.037)
   const lobe=cyl(timing,steel,x+.686+.118*s,.033,0,.075,.081,'x')
   lobe.position.z=.031*Math.sin(offset/2+s*pi/4);lobe.position.y=.031*Math.cos(offset/2+s*pi/4)
  }
  tube(liners,iron,x,2.057,0,.244,.21,.671,'y')
  let piston=group(P['p'+i],x,2,0)
  const crown=group(piston)
  tube(crown,steel,0,0,0,.201,.106,.232,'y')
  cyl(piston,iron,0,.05,0,.118,.043)
  tube(crown,bright,0,.127,0,.202,.101,.029,'y')
  for(let j=0;j<3;j++)ring(crown,j===2?brass:dark,0,.094-j*.03,0,.201,.008,'y')
  const cut=group(piston)
  const half=(c,h,r,b,d)=>{
    const surface=new T.MeshStandardMaterial({color:c,side:T.DoubleSide,metalness:.65,roughness:.36})
    tube(cut,surface,0,h,0,r,b,d,'y',pi).rotation.y=pi/2
  }
  half(steel,0,.201,.106,.232)
  half(bright,.127,.202,.101,.029)
  for(let j=0;j<3;j++)half(j===2?brass:dark,.094-j*.03,.208,.201,.016)
  for(let s of [-1,1])box(cut,iron,s*.153,0,0,.095,.232,.003,0)
  tube(piston,iron,0,-.021,0,.047,.021,.407)
  let rod=group(P['link'+i],x,y,0)
  tube(rod,steel,0,0,0,.094,.058,.127)
  tube(rod,steel,0,.51,0,.059,.03,.096)
  box(rod,iron,0,.261,0,.061,.4,.077)
  for(let s of [-1,1])box(rod,bright,0,.254,.038*s,.081,.376,.014,.006)
  const stems=[]
  for(let s of [-1,1]){
   const stem=group(valves,x,2.399,.117*s)
   cyl(stem,bright,0,.132,0,.016,.269);cyl(stem,steel,0,0,0,.069,.016)
   cyl(stem,iron,0,.266,0,.044,.019)
   let spring=group(valves,x,2.505,.117*s)
   pipe(spring,steel,.006,Array.from({length:51},(_,j)=>[.034*Math.cos(j*pi/5),.155*j/50,.034*Math.sin(j*pi/5)]))
   stems.push({stem,spring})
  }
  let nozzle=P['nozzle'+i]
  cyl(nozzle,steel,x,2.499,0,.036,.223);cyl(nozzle,brass,x,2.602,0,.063,.098,'y',6)
  cyl(nozzle,black,x,2.674,0,.058,.079);cyl(nozzle,iron,x,2.386,0,.017,.041)
  const chamber=group(base,x,2.388,0)
  const gas=cyl(chamber,new T.MeshBasicMaterial({color:orange,transparent:true,opacity:.57,depthWrite:false}),0,-.5,0,.199,1)
  const spray=group(base,x,2.37,0)
  const droplets=new T.InstancedMesh(new T.SphereGeometry(.005,6,5),new T.MeshBasicMaterial({color:0xff5d00}),32)
  droplets.frustumCulled=false;spray.add(droplets)
  for(let a=0;a<6;a++)pipe(spray,new T.MeshBasicMaterial({color:0xffaa00}),.004,[[0,0,0],[.082*Math.cos(a*1.047),-.05,.082*Math.sin(a*1.047)]])
  cylinders.push({i,offset,piston,rod,stems,chamber,gas,spray,droplets,crown,cut})
  flow('casting',[[x,1.086,.452],[x,2.21,.335],[x,2.42,-.141]],blue,6)
  flow('headD',[[x,2.507,.761],[x,2.42,.131],[x,2.317,.076]],blue,6)
  flow('lid',[[x,2.627,.093],[x,2.831,.36],[x,2.579,.524]],brass,5)
  flow('sump',[[x,1.16,.145],[x,.885,.234],[-1.84,.875,.161]],yellow,7)
 }
 cyl(line,steel,-2.43,0,0,.083,.31,'x')
 const disk=group(wheel,1.08,y,0),joint=group(coupler,1.289,y,0)
 cyl(disk,iron,0,0,0,.649,.21,'x')
 for(let i=0;i<64;i++)box(disk,steel,0,.664*Math.cos(i*pi/32),.664*Math.sin(i*pi/32),.117,.057,.028,0).rotation.x=i*pi/32
 cyl(joint,iron,0,0,0,.434,.19,'x')
 for(let x of [-.088,-.052,.052,.088])cyl(joint,steel,x,0,0,.476,.016,'x')
 for(let i=0;i<10;i++){
  let a=i*pi/5;bolt(disk,-.106,.497*Math.cos(a),.497*Math.sin(a),'-x',.045);bolt(joint,.095,.361*Math.cos(a),.361*Math.sin(a),'x',.042)}
 // Exhaust, charge air, fuel and lubrication paths
 cyl(silencer,iron,.575,3.669,-.594,.231,2.38,'x')
 for(let x of [-.61,-.526,.029,1.128,1.681,1.757])ring(silencer,steel,x,3.669,-.594,.23,.015)
 tube(silencer,black,1.936,3.669,-.594,.093,.074,.393)
 flow('silencer',[[-.71,3.669,-.594],[1.318,3.776,-.594],[1.334,3.611,-.591],[.211,3.56,-.594],[.081,3.661,-.593],[2.217,3.669,-.594]],orange,26,.043)
 path('stack',[[-.12,2.888,-.857],[-.422,3.071,-.859],[-.862,3.318,-.694],[-.86,3.626,-.594],[-.597,3.669,-.594]],iron,.102,orange)
 for(let j=0;j<7;j++)ring(stack,steel,-.885,3.342+j*.034,-.65,.104,.015,'y')
 for(let i of six){
  let x=position(i)
  path('manifold',[[x,2.475,-.56],[x,2.449,-.838],[-.108,2.53,-.882],[-.11,2.832,-.868]],iron,.068,orange)
  path('intake',[[x,2.193,.71],[x,2.39,.735],[x,2.497,.562]],deep,.08,blue)
  path('rail',[[x,2.56,.792],[x,2.607,.593],[x,2.608,0]],steel,.018,yellow)
  cyl(rail,brass,x,2.56,.792,.051,.081,'z',6)
 }
 cyl(intake,green,-.672,2.196,.721,.123,3.198,'x')
 cyl(rail,iron,-.672,2.56,.792,.037,3.198,'x')
 path('rail',[[-1.761,1.871,.822],[-1.777,2.052,.912],[-1.665,2.543,.843],[-1.564,2.56,.792]],brass,.021,yellow)
 cyl(air,black,-1.512,3.268,.265,.321,1.596,'x')
 for(let x of [-2.292,-2.201,-1.964,-1.079,-.823,-.737])ring(air,x===-1.964||x===-1.079?steel:dark,x,3.268,.265,.323,.023)
 for(let x of [-1.964,-1.079])box(air,deep,x,2.942,.265,.137,.239,.296)
 decal(air,'AIR    |    D6',-1.52,3.269,.59,.595,.132)
 tube(air,iron,-2.363,3.268,.265,.176,.144,.172)
 path('air',[[-.74,3.268,.265],[-.549,3.216,.181],[-.463,3.078,-.393],[-.46,2.932,-.861]],black,.104,blue)
 flow('air',[[-2.668,3.266,.263],[-.718,3.266,.263]],blue,16,.037)
 flow('air',[[-2.607,3.308,.29],[-2.156,3.299,.29]],0x77411d,6,.034)
 let turbines=[]
 for(let x of [-.46,-.108]){
  ring(turbo,x<-.2?steel:iron,x,2.887,-.866,.229,.082)
  tube(turbo,iron,x,2.887,-.866,.184,.146,.204)
  let t=group(turbo,x,2.887,-.866);turbines.push(t)
  cyl(t,brass,0,0,0,.048,.224,'x')
  for(let j=0;j<12;j++){let g=group(t);g.rotation.x=j*pi/6;box(g,bright,0,.093,0,.134,.109,.016,.004).rotation.y=.52}
 }
 cyl(turbo,steel,-.286,2.887,-.866,.039,.41,'x')
 flow('turbo',[[.238,2.887,-.866],[-.105,2.887,-.866],[-.105,3.243,-.866]],orange)
 flow('turbo',[[-.881,2.887,-.866],[-.46,2.887,-.866],[-.46,2.887,-1.243]],blue)
 box(cooler,iron,-2.881,2.21,-.062,.096,1.856,1.911)
 for(let i=0;i<33;i++)box(cooler,steel,-2.826,1.34+.054*i,-.063,.028,.023,1.854,0)
 path('cooler',[[-.46,2.887,-1.109],[-1.899,2.875,-1.082],[-2.827,2.94,-.949]],steel,.083,orange)
 path('cooler',[[-2.83,1.48,.906],[-2.499,1.685,.962],[-2.328,2.194,.744],[-2.182,2.18,.722]],black,.097,blue)
 flow('cooler',[[-2.83,2.94,-.949],[-2.83,1.48,.906]],blue)
 for(let [k,x,h,c] of [['separator',-1.436,1.619,white],['fuelFilter',-1.059,1.619,white],['oilFilter',-.387,1.453,orange]]){
  let g=P[k]
  cyl(g,c,x,h,.85,.153,.477)
  for(let hh of [h-.22,h+.22])ring(g,iron,x,hh,.85,.151,.012,'y')
  cyl(g,deep,x,h+.268,.85,.177,.117)
  box(g,deep,x,h+.264,.717,.22,.094,.344)
  decal(g,k==='oilFilter'?'OIL':'DIESEL',x,h+.07,1.006,.222,.073)
  for(let j=0;j<3;j++)box(g,dark,x,h-.025*j,1.005,.183,.012,.006,0)
  flow(k,[[x-.073,h+.32,.861],[x-.063,h-.17,.887],[x+.07,h-.168,.87],[x+.07,h+.324,.871]],yellow)
 }
 cyl(separator,brass,-1.436,1.331,.85,.123,.119)
 flow('separator',[[-1.43,1.656,.882],[-1.43,1.289,.892]],blue,5)
 pipe(separator,black,.026,[[-1.446,1.889,.772],[-1.722,1.768,.647],[-2.119,1.317,.684],[-2.392,.681,.851]])
 box(supply,iron,-1.826,1.696,.754,.324,.351,.287)
 const pin=group(supply,-1.826,1.813,.791);cyl(pin,brass,0,0,0,.083,.231)
 flow('supply',[[-1.993,1.72,.752],[-1.829,1.711,.791],[-1.823,2.044,.79]],yellow)
 const gears=[]
 for(let x of [-2.019,-1.79]){
  let g=group(lube,x,1.24,.592);gears.push(g)
  cyl(g,iron,0,0,0,.106,.133,'z')
  for(let j=0;j<12;j++)box(g,steel,.108*Math.cos(j*pi/6),.108*Math.sin(j*pi/6),0,.033,.025,.13,0).rotation.z=j*pi/6
 }
 flow('lube',[[-1.898,1.007,.589],[-2.151,1.239,.592],[-1.898,1.471,.588]],yellow)
 box(battery,black,-2.58,.958,.882,.671,.539,.436)
 box(battery,dark,-2.58,1.216,.882,.698,.085,.455)
 decal(battery,'D6   /   DC',-2.58,.962,1.106,.506,.177,0x10657a)
 for(let s of [-1,1]){
  let c=s===1?red:dark,x=-2.58+s*.221
  cyl(battery,c,x,1.274,.882,.06,.076)
  let line=[[x,1.31,.882],[x+.092,1.352,.98],[x+.111,.751,1.012],[x+.247,.688,.821]]
  pipe(battery,c,.025,line);flow('battery',line,yellow,7,.035,t=>s*.43*t)
 }
 cyl(starter,dark,.539,1.471,.786,.156,.674,'x')
 cyl(starter,iron,.597,1.671,.786,.078,.427,'x')
 for(let x of [.223,.774])ring(starter,steel,x,1.471,.786,.154,.018)
 let pinion=group(starter,.904,1.471,.786)
 cyl(pinion,steel,0,0,0,.099,.156,'x')
 for(let j=0;j<12;j++)box(pinion,iron,0,.103*Math.cos(j*pi/6),.103*Math.sin(j*pi/6),.137,.029,.035,0).rotation.x=j*pi/6
 // Four-pole brushless alternator
 tube(housing,gray,2.207,y,0,.91,.809,1.942)
 for(let x of [1.209,1.345,2.927,3.155])tube(housing,iron,x,y,0,.964,.801,.076)
 for(let j=0;j<52;j++){
  const a=j*turn/52
  box(housing,gray,2.134,y+.923*Math.cos(a),.923*Math.sin(a),1.481,.067,.034,.007).rotation.x=a
  if(j%4===0)bolt(housing,3.201,y+.882*Math.cos(a),.882*Math.sin(a),'x',.044)
 }
 box(housing,black,2.174,y,.971,1.146,.318,.028)
 decal(housing,'AC   /   3 PHASE',2.174,y+.047,.987,1.009,.12)
 decal(housing,'BRUSHLESS     50 Hz',2.174,y-.076,.987,.87,.073,black,yellow)
 for(let i=-1;i<=1;i++)flow('housing',[[3.47,y+.36*i,.736],[2.142,y+.38*i,.811],[.961,y+.36*i,.661]],blue)
 const rotor=group(field,2.176,y,0)
 cyl(rotor,bright,.14,0,0,.106,2.24,'x')
 for(let i=0;i<4;i++){
  const pole=group(rotor);pole.rotation.x=i*pi/2
  box(pole,iron,0,.271,0,1.104,.391,.261)
  box(pole,steel,0,.449,0,1.128,.093,.411)
  for(let j=0;j<7;j++){
   let h=.177+j*.033
   pipe(pole,copper,.017,[[-.55,h,-.153],[0,h,-.153],[.55,h,-.153],[.615,h,0],[.55,h,.153],[0,h,.153],[-.55,h,.153],[-.615,h,0]],true)
  }
  box(pole,i%2?blue:red,0,.5,0,.161,.014,.206)
 }
 tube(coils,iron,2.177,y,0,.8,.666,1.095)
 for(let i=0;i<18;i++){
  let a=i*turn/18,c=group(coils,2.177,y,0);c.rotation.x=a
  box(c,iron,0,.612,0,1.096,.148,.056,.007)
  for(let h of [.554,.585,.616])pipe(c,copper,.017,[[-.568,h,.039],[0,h,.039],[.568,h,.039],[.687,h,.124],[.568,h,.215],[0,h,.215],[-.568,h,.215],[-.687,h,.124]],true)
  if(i%3===0)flow('coils',[[1.506,y+.706*Math.cos(a),.706*Math.sin(a)],[2.85,y+.706*Math.cos(a),.706*Math.sin(a)]],[orange,blue,0x06c785][i/3%3],11,.031,t=>.181*Math.sin(6*t+i/3*turn/3))
 }
 let armature=group(exciter,3.01,y,0)
 tube(exciter,deep,3.013,y,0,.626,.524,.227)
 cyl(armature,iron,0,0,0,.419,.247,'x')
 for(let j=0;j<12;j++){
  let a=j*pi/6
  box(armature,copper,0,.423*Math.cos(a),.423*Math.sin(a),.242,.108,.107).rotation.x=a
  if(j%2===0)bolt(armature,.129,.332*Math.cos(a),.332*Math.sin(a),'x',.049)
 }
 tube(capD,dark,3.282,y,0,.888,.753,.176)
 let bearing=group(capD,3.383,y,0)
 tube(capD,iron,3.334,y,0,.263,.173,.211)
 for(let j=0;j<12;j++){
  let a=j*pi/6
  box(capD,iron,3.346,y+.507*Math.cos(a),.507*Math.sin(a),.086,.558,.073).rotation.x=a
  mesh(bearing,new T.SphereGeometry(.037,12,8),steel,0,.136*Math.cos(a),.136*Math.sin(a))
 }
 cyl(bearing,dark,0,0,0,.105,.148,'x')
 box(boxD,gray,2.267,2.362,0,1.659,.521,1.46,.059)
 for(let j=-1;j<=1;j++){
  let x=2.267+.38*j
  cyl(boxD,brass,x,2.652,-.17,.094,.152,'y',6)
  const pts=[[x,2.199,0],[x,2.537,-.17],[x,2.759,-.17],[x,2.771,-.773]]
  pipe(boxD,[red,blue,black][j+1],.031,pts)
  flow('boxD',pts,[red,blue,yellow][j+1],10,.045,t=>.172*Math.cos(t*6+j*turn/3))
 }
 box(reg,deep,3.228,2.321,.412,.608,.369,.064)
 for(let j=0;j<6;j++)box(reg,steel,3.041+.03*j,2.324,.478,.02,.22,.096,.003)
 for(let x of [3.311,3.428])cyl(reg,black,x,2.317,.498,.054,.107,'z')
 const curve=Array.from({length:48},(_,i)=>[2.938+i*.012,2.651-(i<9?0:.126*Math.cos((i-9)*.35)*Math.exp(-(i-9)/10)),.461])
 pipe(fx('reg'),green,.007,curve)
 const cursor=mesh(fx('reg'),new T.SphereGeometry(.019),orange,0,0,0)
 box(panel,deep,2.481,2.965,.552,1.556,1.023,.733,.071)
 box(panel,green,2.481,2.965,.924,1.55,1.007,.067)
 box(panel,black,2.341,2.978,.963,1.038,.745,.059)
 for(let x of [1.774,3.172])for(let h of [2.529,3.393])bolt(panel,x,h,.966,'z',.028)
 const lcd=decal(panel,'1500   RPM',2.267,3.076,1,.704,.226,0x97e2ca,black)
 decal(panel,'GENSET    CONTROL',2.342,3.264,1,.756,.072)
 for(let j=0;j<5;j++)cyl(panel,[red,green,yellow,iron,iron][j],1.979+j*.178,2.77,1,.052,.041,'z')
 for(let j=0;j<4;j++)cyl(panel,j===0?0x51fa72:iron,2.729,2.955+j*.072,1,.021,.022,'z')
 cyl(stop,yellow,3.029,3.024,.977,.144,.048,'z')
 const button=group(stop,3.029,3.024,1.031)
 cyl(button,red,0,0,0,.091,.11,'z');cyl(button,red,0,0,.067,.115,.049,'z')
 decal(stop,'STOP',3.031,2.817,.967,.245,.079)
 for(let j=0;j<3;j++)pipe(panel,black,.033,[[1.951+j*.151,2.534,.882],[1.777+j*.154,2.356,.821],[1.399,2.21,.677+j*.062],[1.182,1.448,.828+j*.064]])
 Object.values(P).forEach(batch)
 function animate(key,t){
  const u=(1-Math.cos(t*2))*.5,a=t*3
  for(let k in effects)effects[k].visible=k===key||(key==='cycle'&&k==='coils')
  motions.forEach(fn=>fn(t,key))
  line.rotation.x=disk.rotation.x=joint.rotation.x=rotor.rotation.x=armature.rotation.x=bearing.rotation.x=a
  timing.rotation.x=a/2
  blades.rotation.x=water.rotation.x=a
  pulley.forEach(p=>p.rotation.x=a)
  turbines.forEach(g=>g.rotation.x=a*3)
  gears[0].rotation.z=a;gears[1].rotation.z=-a+pi/12
  pin.position.y=1.813+.068*Math.sin(a)
  pinion.position.x=.904+Math.min(1,2*u)*.18;pinion.rotation.x=6*a
  cursor.position.set(...curve[Math.floor(t%3/3*48)])
  button.position.z=1.031-.049*u
  level.scale.y=1-.81*u;level.position.y=.163+.175*level.scale.y
  fx('skid').position.y=.47*u
  if(key==='pads'){pads.scale.y=1-.129*u;pads.position.y=.087*u}
  if(key==='console'){
   let rpm=Math.round(Math.min(1,t%5)*1500),ctx=lcd.material.map.image.getContext('2d')
   ctx.fillStyle='#97e2ca';ctx.fillRect(0,0,512,256);ctx.fillStyle='#101820';ctx.font='bold 64px Arial';ctx.fillText(rpm+' RPM',256,73);ctx.fillText((rpm/30).toFixed(1)+' Hz',256,142);lcd.material.map.needsUpdate=true
  }
  let stage=0
  for(let {i,offset,piston,rod,stems,chamber,gas,spray,droplets,crown,cut} of cylinders){
   let phase=(a+offset+4*pi)%(4*pi),z=.18*Math.sin(phase),dy=Math.sqrt(.51**2-z**2)
   let step=Math.floor(phase/pi)
   cut.visible=key==='nozzle'+i
   crown.visible=!cut.visible
   if(cut.visible)gas.material.opacity=.16
   else gas.material.opacity=.57
   const active=['p'+i,'link'+i,'nozzle'+i].includes(key)
   if(i===1||active)stage=step
   piston.position.y=y+.18*Math.cos(phase)+dy+.021
   rod.position.set(position(i),y+.18*Math.cos(phase),z);rod.rotation.x=-Math.asin(z/.51)
   stems.forEach(({stem,spring},j)=>{
    let lift=step===3*(1-j)?.054*Math.sin(phase%pi):0
    stem.position.y=2.399-lift;spring.scale.y=1-lift/.155})
   chamber.visible=active||['cycle','valves'].includes(key)
   chamber.scale.y=2.388-piston.position.y-.141
   gas.material.color.setHex([0x38bfff,0xf4af42,0xff5500,0x566272][step])
   spray.visible=chamber.visible&&phase>turn-.26&&phase<turn+.59
   if(spray.visible){
    const duration=(phase-turn+.26)/.85
    spray.scale.setScalar(Math.min(1,duration*5))
    const matrix=new T.Matrix4()
    for(let d=0;d<32;d++){
     const radius=.093*((duration*3+d/32)%1)
     droplets.setMatrixAt(d,matrix.makeTranslation(radius*Math.cos(d*2.39),-radius*.65,radius*Math.sin(d*2.39)))
    }
    droplets.instanceMatrix.needsUpdate=true
   }
  }
  return stage
 }
 return {parts:P,animate}
}
