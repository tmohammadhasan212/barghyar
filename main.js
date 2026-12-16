import './style.css'
import {reading} from './lesson-reading'
import {brandLessons,brandTests,showBrands} from './brands'
import '@fontsource/vazirmatn/400.css'
import '@fontsource/vazirmatn/700.css'
import '@fontsource/vazirmatn/900.css'
import {createIcons, Zap,Bookmark,BookOpen,Calculator,BookOpenText,ChevronDown,ChevronLeft,Check,Box,Boxes,Play,Pause,Maximize,RotateCcw,Plus,Minus,MousePointer2,X,Menu,Trash2,ArrowLeft,GraduationCap} from 'lucide'
import * as petrol from './catalog'
import {diesel} from './diesel'
import {course,addIndustry} from './industry'
let {catalog,keys}=petrol,industrial=false
import {setup} from './model'
import {lessons,chapters,parts} from './lessons'
const $=q=>document.querySelector(q),fa=n=>n.toLocaleString('fa-IR',{maximumFractionDigits:2}),icon=n=>'<i data-lucide="'+n+'"></i>',icons=()=>createIcons({icons:{Zap,Bookmark,BookOpen,Calculator,BookOpenText,ChevronDown,ChevronLeft,Check,Box,Boxes,Play,Pause,Maximize,RotateCcw,Plus,Minus,MousePointer2,X,Menu,Trash2,ArrowLeft,GraduationCap}})
const brandStart=lessons.length
chapters.push('برندهای جهانی و چینی')
lessons.push(...brandLessons)
const stage=$('#stage'),dialog=$('dialog'),info=$('#info'),starts=[0,3,5,7,9,11,brandStart,lessons.length]
const industrialStart=lessons.length,extra=course.flatMap(c=>c.entries)
for(let c of course){
 chapters.push(c.title)
 lessons.push(...c.entries.map(e=>e.lesson))
 starts.push(lessons.length)
}
let {id=0,done=[],marks=[]}=JSON.parse(localStorage.bargh||'{}'),chapter=()=>starts.findLastIndex(x=>x<=id),opened=chapter(),mode=0
function buttons(q,items,fn,active=-1){
$(q).innerHTML=items.map(([i,s,title],k)=>`<button title="${title||s}" class="${active===k?'active':''}">${icon(i)}${s}</button>`).join('')
;[...$(q).children].forEach((b,k)=>b.onclick=()=>fn(k))}
$('#labels').innerHTML=parts.map(([p])=>'<button><em></em><span>'+p+'</span></button>').join('')
const lab=$('#lab')
let focus='',removed=[],rate=1
const model=setup(stage,select)
const gasKeys=['tank','recoil','shell','panel','frame','cover']
;[...$('#labels').children].forEach((b,i)=>b.onclick=()=>select(industrial?Object.keys(diesel.anchors)[i]:gasKeys[i]))
$('#machine button').onclick=()=>go(0)
$('#machine button:last-child').onclick=()=>go(industrialStart)
function machine(big){
 industrial=big
 ;({catalog,keys}=big?diesel:petrol)
 model.activate(big)
 lab.classList.toggle('industrial',big)
 $('#machine button').classList.toggle('chosen',!big)
 $('#machine button:last-child').classList.toggle('chosen',big)
 document.querySelectorAll('#labels span').forEach((l,i)=>l.textContent=big?catalog[Object.keys(diesel.anchors)[i]][0]:parts[i][0])
}
function select(k){focus=k;paint()}
function view(i){mode=i;focus='';if(!i)removed=[];paint()}
function detach(key,restore=false){
 if(restore)removed=removed.filter(k=>k!==key)
 else if(!removed.includes(key))removed.push(key)
 focus='';mode=0;paint({key,restore})
}
function picker(){
 modal(industrial?'قطعات دیزل‌ژنراتور':'قطعات موتور برق',`<input type="search" placeholder="نام قطعه را بنویس…" aria-label="جست‌وجوی قطعات"><div id="partList"></div>`)
 function showList(q){
   const list=keys.filter(k=>catalog[k][0].replaceAll('‌','').includes(q.replaceAll('‌','')))
   $('#partList').innerHTML=list.map(k=>`<div><button data-key="${k}"><small>${fa(keys.indexOf(k)+1)}</small>${catalog[k][0]}${icon('play')}</button><button data-move="${k}">${removed.includes(k)?'نصب':'جدا کن'}</button></div>`).join('')||'قطعه‌ای پیدا نشد.'
   icons()
 }
 showList('')
 $('dialog input').oninput=e=>showList(e.target.value.trim())
 $('#partList').onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   dialog.close()
   const k=b.dataset.move
   if(k)detach(k,removed.includes(k));else select(b.dataset.key)
 }
}
function paint(move){
 const isRunning=!!focus||mode===2
 const next=keys.find(k=>!removed.includes(k)),last=removed.at(-1)
 model.show(mode,focus,removed,move)
 stage.classList.toggle('running',isRunning)
 buttons('#modes',[['box','مدل کامل'],['boxes','قطعات مجزا'],['play','نحوهٔ کار']],view,focus?-1:mode===3?1:mode)
 const phase=industrial?/^(p[1-6]|link[1-6]|nozzle[1-6]|valves|axle|)$/.test(focus):['inlet','outlet','piston','rod','crank','barrel',''].includes(focus)
 const hint=$('#hint')
 $('#scrub')?.remove()
 if(isRunning){
   hint.innerHTML=`<button id="pause">${icon('pause')} توقف</button><button id="replay" title="پخش از ابتدا">${icon('rotate-ccw')}</button><button id="rate" title="سرعت پخش">${fa(rate)}×</button>${phase?'<b id="phase"></b>':''}`
   function playback(on){$('#pause').innerHTML=on?icon('pause')+' توقف':icon('play')+' پخش';icons()}
   if(industrial&&phase){
     info.insertAdjacentHTML('beforebegin','<div id="scrub"><b id="angleText"></b><input dir="ltr" id="angle" aria-label="زاویهٔ چرخهٔ سیلندر به درجه" type="range" min="0" max="719" value="0"><button id="spray">لحظهٔ پاشش</button></div>')
     function seek(deg){model.seek(deg);playback(false)}
     $('#angle').oninput=e=>seek(e.target.valueAsNumber)
     $('#spray').onclick=()=>seek(363)
   }
   $('#pause').onclick=()=>playback(model.pause())
   $('#replay').onclick=()=>{model.replay();playback(true)}
   $('#rate').onclick=e=>{rate=rate===1?.5:rate===.5?.25:rate===.25?2:1;model.rate(rate);e.currentTarget.textContent=fa(rate)+'×'}
 }else hint.innerHTML=icon('mouse-pointer-2')+(next?'برای چرخش بکش و برای دیدن عملکرد روی قطعه بزن.':'همهٔ قطعات جدا شدند. برای مونتاژ، «نصب قبلی» را بزن.')
 if(!focus&&(mode===1||mode===3)){
   hint.innerHTML='<button id="layout">'+icon('boxes')+(mode===1?'نمای بازشدهٔ مجموعه‌ها':'چیدمان تک‌تک قطعات')+'</button> روی قطعه بزن'
   $('#layout').onclick=()=>view(mode===1?3:1)
 }
 info.innerHTML=''
 if(focus){
   const [title,desc]=catalog[focus],i=keys.indexOf(focus)
   info.innerHTML=`<div><button id="back">${icon('x')} بازگشت</button><b>${title}</b><small>${fa(i+1)} از ${fa(keys.length)}</small></div><p>${desc}</p><div><button id="detach" class="primary">${removed.includes(focus)?'نصب روی مدل':'جدا کردن قطعه'}</button><button id="prevPart">قبلی</button><button id="nextPart">بعدی ${icon('chevron-left')}</button></div>`
   $('#back').onclick=()=>select('')
   $('#detach').onclick=()=>detach(focus,removed.includes(focus))
   $('#prevPart').onclick=()=>select(keys.at(i-1))
   $('#nextPart').onclick=()=>select(keys[(i+1)%keys.length])
 }else if(mode===2){
   info.innerHTML=industrial?'<b>چرخهٔ دیزل شش‌سیلندر</b><p>مرحلهٔ نمایش‌داده‌شده مربوط به سیلندر ۱ در سمت رادیاتور است. آبی مکش، زرد تراکم، نارنجی توان و خاکستری تخلیه را نشان می‌دهد. برای بررسی دقیق، پیستون یا انژکتور را انتخاب کن.</p>':'<b>از احتراق تا تولید برق</b><p>حرکت پیستون به کمک شاتون، میل‌لنگ و روتور را می‌چرخاند. سیم‌پیچ مسی ثابت می‌ماند. روی هر قطعه بزن تا عملکردش را جدا ببینی.</p>'
 }
 $('#bench').innerHTML=`<button id="partsBtn">${icon('menu')} فهرست ${fa(keys.length)} قطعه</button>
 ${next?`<button id="step" class="primary">${icon('minus')} جداسازی ${catalog[next][0]}</button>`:''}
 ${last?`<button id="undo" title="${catalog[last][0]}">${icon('rotate-ccw')} نصب قبلی</button><button id="assemble">نصب همه</button><small>${fa(removed.length)} قطعه جدا</small>`:''}`
 $('#partsBtn').onclick=picker
 if(next)$('#step').onclick=()=>detach(next)
 if(last){$('#undo').onclick=()=>detach(last,true);$('#assemble').onclick=()=>view(0)}
 if(focus||mode===2)$('#step')?.remove()
 if(!focus&&mode===0&&!last){
   $('#bench').insertAdjacentHTML('beforeend','<button id="explode">'+icon('boxes')+' نمای بازشده</button>')
   $('#explode').onclick=()=>view(3)
 }
 icons()
}
buttons('#controls',[['maximize','','تمام صفحه'],['rotate-ccw','','بازنشانی نما'],['plus','','بزرگ‌نمایی'],['minus','','کوچک‌نمایی']],k=>[()=>lab.classList.toggle('full'),model.reset,()=>model.zoom(1.15),()=>model.zoom(.87)][k]())
document.onkeydown=e=>{
 if(e.key==='Escape'&&!dialog.open){
   if(focus)select('');else lab.classList.remove('full')
 }}
function save(){
localStorage.bargh=JSON.stringify({id,done,marks})
let p=Math.round(done.length/lessons.length*100)
$('#progress').innerHTML='<div style="--pct:'+p+'%"></div> پیشرفت من <b>'+fa(p)+'٪</b>'
$('#mark').classList.toggle('marked',marks.includes(id))}
function sidebar(){
$('aside').innerHTML='<h3>'+icon('graduation-cap')+' سرفصل‌های دوره<small>'+fa(lessons.length)+' درس</small></h3>'+chapters.map((c,k)=>
`<div class="chapter ${opened===k?'open':''}"><button data-c="${k}"><b>${fa(k+1)}</b>${c}${icon(opened===k?'chevron-down':'chevron-left')}</button>`+(opened===k?lessons.slice(starts[k],starts[k+1]).map(([s],n)=>{
let j=starts[k]+n;return `<button data-l="${j}" class="lesson ${id===j?'active':''}"><u>${done.includes(j)?icon('check'):''}</u>${s}</button>`}).join(''):'')+'</div>').join('')
$('aside').onclick=e=>{let b=e.target.closest('button');if(!b)return
if(b.dataset.c!=null){let k=+b.dataset.c;opened=k===opened?-1:k;sidebar()}else go(+b.dataset.l)}
icons()}
function go(j){id=j;opened=chapter();dialog.close();document.body.classList.remove('menu');render();scrollTo(0,0)}
const tests=[
['بهترین مبنای انتخاب برای بار مداوم چیست؟','عدد روی قاب','توان نامی پلاک','اسب بخار موتور',1],
['کدام قطعه ولتاژ القا می‌کند؟','آلترناتور','شاسی','هندل',0],
['یک چرخهٔ چهارزمانه چند دور میل‌لنگ است؟','یک','چهار','دو',2],
['برای مدل دوگانه‌سوز چه چیزی مهم است؟','فقط حجم باک','توان روی هر سوخت','رنگ بدنه',1],
['برای بررسی اعوجاج شکل موج کدام مشخصه را می‌خواهی؟','THD','حجم موتور','ATS',0],
['۲۳۰۰ ولت‌آمپر با ضریب توان ۰٫۸ چند وات است؟','۲۳۰۰','۲۸۷۵','۱۸۴۰',2],
['۲۰۰ وات چراغ و یخچال با شروع ۱۲۰۰ و کار ۳۰۰ وات، هنگام شروع چند وات می‌خواهند؟','۱۷۰۰','۱۴۰۰','۵۰۰',1],
['برای تأیید اصالت چه می‌کنی؟','استعلام سریال و تطبیق مدارک','بررسی رنگ','مقایسهٔ وزن',0],
['کدام شاهد بهتری برای سلامت دستگاه است؟','روشن شدن','ساعت کم','آزمون مستند زیر بار',2],
['هزینه ۱۸ و فروش ۲۰ میلیون، حاشیهٔ سود چقدر است؟','۱۰٪','۱۱٫۱٪','۲۰٪',0],
['قبل از پیشنهاد برای پمپ چه می‌خواهی؟','فقط بودجه','فاز و جریان راه‌اندازی','فقط برند',1],
['کدام محل برای دستگاه سوختی مناسب است؟','پارکینگ با در باز','زیرزمین','فضای باز با فاصلهٔ ایمن و اگزوز دور از ساختمان',2]]
tests.push(...brandTests,...extra.map(e=>e.test))
function render(){
sidebar()
let [name,desc,...body]=lessons[id]
$('#title').innerHTML=`<button id="mark" title="ذخیره درس">${icon('bookmark')}</button><button id="menu">${icon('menu')} سرفصل‌ها</button><b>فصل ${fa(chapter()+1)}<span>/</span>درس ${fa(id-starts[chapter()]+1)} از ${fa(starts[chapter()+1]-starts[chapter()])}</b><h1>${name}</h1>${desc}`
document.onclick=e=>{if(!e.target.closest('aside,#menu'))document.body.classList.remove('menu')}
$('#menu').onclick=()=>document.body.classList.toggle('menu')
$('#mark').onclick=()=>{marks=marks.includes(id)?marks.filter(x=>x!==id):[...marks,id];save()}
const entry=extra[id-industrialStart]
lab.hidden=id>2&&!['model','cycle'].includes(entry?.tool);removed=[]
if(!lab.hidden){
 machine(!!entry)
 view(entry?entry.tool==='cycle'?2:0:id)
}
const sections = [...reading[id], ...body.map(section => section.split('|'))]
$('article').innerHTML=sections.map(([heading, paragraph]) =>
  '<h2>'+heading+'</h2><p>'+paragraph+'</p>'
).join('')+
([5,6,9].includes(id)?'<button id="tools">باز کردن ابزار فروش</button>':'')+
'<div id="test"><b>تمرین درس</b><h3>'+tests[id][0]+'</h3>'+tests[id].slice(1,4).map(s=>'<button>'+s+'</button>').join('')+'<p></p></div><button id="next">'+(id===lessons.length-1?'گزارش دوره':'درس بعدی')+icon('arrow-left')+'</button>'
if(entry)addIndustry($('article'),entry)
else if(id>=brandStart)showBrands($('article'),id-brandStart)
if(id===11)$('#test').insertAdjacentHTML('beforebegin','<p>منابع ایمنی · <a href="https://www.cpsc.gov/Newsroom/News-Releases/2026/Keep-Warm-and-Safe-This-Winter-Tips-for-Using-Generators-Furnaces-and-Space-Heaters">راهنمای CPSC</a> و <a href="https://www.osha.gov/sites/default/files/publications/GROUNDING_PORT_GENERATOR.pdf">راهنمای OSHA</a></p>')
if(id===6)$('#test').insertAdjacentHTML('beforebegin','<p><a href="https://powerequipment.honda.com/generators/generator-wattage-estimation-guide">جدول نمونهٔ توان راه‌اندازی و کارکرد هوندا</a></p>')
if($('#tools'))$('#tools').onclick=tools
;[...document.querySelectorAll('#test button')].forEach((b,k)=>b.onclick=()=>{
if(k===tests[id][4]){if(!done.includes(id))done.push(id);save();sidebar();$('#test p').textContent='درست است! این درس در پیشرفتت ثبت شد.'}
else $('#test p').textContent='دوباره تلاش کن. '+body[Math.min(body.length-1,[2,2,1,2,1,1,1,0,1,1,1,0,1,1,0][id]??[0,0,2,1,0,2,1,2,0,0,0,1,1,1][id-industrialStart])].split('|')[1]})
$('#next').onclick=()=>id<lessons.length-1?go(id+1):list(fa(done.length)+' از '+fa(lessons.length)+' تمرین درست · درس‌های باقی‌مانده',lessons.map((_,k)=>k).filter(k=>!done.includes(k)),'همهٔ تمرین‌ها را درست پاسخ دادی!')
save();icons()}
function modal(title,html){
dialog.oninput=null;dialog.innerHTML='<button id="close" title="بستن">'+icon('x')+'</button><h2>'+title+'</h2>'+html
$('#close').onclick=()=>dialog.close();dialog.showModal();dialog.scrollTop=0;icons()}
function list(title,ids,empty){
modal(title,ids.map(k=>'<button class="link">'+lessons[k][0]+icon('chevron-left')+'</button>').join('')||empty)
dialog.querySelectorAll('.link').forEach((b,k)=>b.onclick=()=>go(ids[k]))}
$('#saved').onclick=()=>list('درس‌های ذخیره‌شده',marks,'برای ذخیره، نشانک کنار عنوان درس را بزن.')
function glossary(){
const words=[...parts,...Object.values(diesel.catalog),['ESP','رتبهٔ برق اضطراری'],['PRP','رتبهٔ توان اصلی با بار متغیر'],['COP','توان پیوسته با بار ثابت'],['kWm','توان مکانیکی روی محور به کیلووات'],['kWe','توان الکتریکی به کیلووات'],['PMG','ژنراتور آهنربای دائم برای تأمین تحریک'],['FAT','آزمون پذیرش در کارخانه'],['SAT','آزمون پذیرش در محل نصب'],['AVR','تنظیم‌کنندهٔ خودکار ولتاژ خروجی'],['ATS','کلید انتقال خودکار بین منابع برق'],['kW','کیلووات، معادل هزار وات توان واقعی'],['kVA','کیلوولت‌آمپر، واحد توان ظاهری'],['PF','ضریب توان، نسبت توان واقعی به ظاهری'],['Hz','هرتز، تعداد چرخه در ثانیه'],['THD','اعوجاج هارمونیکی کل شکل موج'],['گاورنر','کنترل‌کنندهٔ دور موتور'],['روتور','قسمت چرخان ژنراتور'],['استاتور','بخش ثابت ژنراتور'],['توان نامی','توان قابل ارائه در شرایط کاری مشخص‌شده توسط سازنده'],['اینورتر','مداری برای تبدیل جریان مستقیم به متناوب']]
modal('واژه‌نامه','<input placeholder="جست‌وجوی واژه…" type="search">'+words.map(([s,p])=>'<p><b>'+s+'</b> · '+p+'</p>').join(''))
$('dialog input').oninput=e=>dialog.querySelectorAll('p').forEach(p=>p.hidden=!p.textContent.toLowerCase().includes(e.target.value.toLowerCase()))}
function tools(){
modal('ابزار فروش',`<div id="industrialLinks"><button>بار سه‌فاز</button><button>کارشناسی</button><button>سود پروژه</button></div><h3>محاسبهٔ توان (وات)</h3>اعداد نمونه‌اند. از مقادیر واقعی وسیله استفاده کن.
<div class="row"><b>وسیله</b><b>کار عادی</b><b>کل شروع</b></div><div id="rows"></div><button id="add">+ افزودن وسیله</button><label><input id="same" type="checkbox"> راه‌اندازی هم‌زمان همه</label><output></output>
<p>برای شروع جداگانه، بزرگ‌ترین افزایش را به جمع عادی اضافه می‌کنیم. این برآورد اولیه است. جریان، ضریب توان و مدت اوج را با مشخصات سازنده تطبیق بده.</p>
<h3>سود معامله (تومان)</h3><div id="cost">${['قیمت خرید','هزینه‌های دیگر','قیمت فروش','حاشیهٔ هدف (درصد)'].map((s,i)=>'<label>'+s+'<input type="number" min="0" value="'+[17000000,1000000,20000000,10][i]+'"></label>').join('')}</div><output id="profit"></output>`)
document.querySelectorAll('#industrialLinks button').forEach((b,i)=>b.onclick=()=>{
 go(industrialStart+extra.findIndex(e=>e.tool===['sizing','audit','deal'][i]))
 $('.workshop').scrollIntoView({block:'center'})
})
function calc(){
let total=0,max=0,sum=0,bad=false
document.querySelectorAll('#rows .row').forEach(r=>{let [,a,b]=r.children,w=a.valueAsNumber,s=b.valueAsNumber
if(!(s>=w&&w>=0))bad=true
total+=w;max=Math.max(max,s-w);sum+=s})
$('output').textContent=bad?'توان‌ها باید مثبت یا صفر و شروع حداقل برابر کار عادی باشد.':'کار عادی '+fa(total)+' وات  ·  اوج '+fa($('#same').checked?sum:total+max)+' وات'
let [a,b,c,d]=[...document.querySelectorAll('#cost input')].map(e=>e.valueAsNumber)
$('#profit').textContent=a>=0&&b>=0&&c>0&&d>=0&&d<100?'سود '+fa(c-a-b)+' تومان · حاشیه '+fa(100*(c-a-b)/c)+'٪ · فروش هدف '+fa(Math.ceil((a+b)/(1-d/100)))+' تومان':'مبلغ معتبر و حاشیه بین صفر و کمتر از صد وارد کن.'}
function row(name='',w=0,s=0){
let div=document.createElement('div');div.className='row';div.innerHTML=`<input aria-label="وسیله" value="${name}"><input aria-label="کار" type="number" value="${w}"><input aria-label="شروع" type="number" value="${s}"><button title="حذف">${icon('trash-2')}</button>`
$('#rows').append(div);div.lastChild.onclick=()=>{div.remove();calc()};icons();calc()}
row('روشنایی',200,200);row('یخچال',300,1200);$('#add').onclick=()=>row();dialog.oninput=calc}
buttons('nav',[['book-open','مسیر یادگیری'],['calculator','ابزار فروش'],['book-open-text','واژه‌نامه']],k=>[()=>go(id),tools,glossary][k](),0)
render()
