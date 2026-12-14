import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {diesel} from './diesel.js'
import {course} from './industry.js'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1390,height:960}})
page.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
page.setDefaultTimeout(7500)
await page.goto(new URL('./BarghYar.html',import.meta.url).href)
const click=q=>page.locator(q).click()
const shot=async n=>{await page.mouse.move(0,0);await page.waitForTimeout(330);await page.locator('#lab').screenshot({path:'/tmp/d-'+n+'.png'})}
await click('#machine button:last-child')
await shot('main')
await click('#explode')
await page.waitForTimeout(1250);await shot('expanded')
await click('#layout');await shot('grid')
await click('#modes button:last-child')
await shot('cycle')
await click('#spray'); await shot('injection'); assert.match(await page.innerText('#angleText'),/۳۶۳/); await click('#pause')
await click('#partsBtn')
await click('[data-key=silencer]')
for(let k of diesel.keys){
 assert.equal(await page.innerText('#info b'),diesel.catalog[k][0])
 if(k==='nozzle4'){await click('#spray');await shot('cut');assert.match(await page.innerText('#angleText'),/۴ · ۳۶۳/)}
 if(['turbo','p3','nozzle4','cam','field','coils','fan','console','axle','link4','battery','reg','valves'].includes(k))await shot(k)
 await click('#nextPart')
}
await click('#detach')
await click('#undo')
await page.evaluate(()=>{while(document.querySelector('#step'))document.querySelector('#step').click()})
await click('#assemble')
await page.setViewportSize({width:390,height:844})
await shot('mobile')
await click('#machine button:first-child')
assert.match(await page.innerText('#partsBtn'),/۳۳/)
await click('#machine button:last-child')
for(let e of course.flatMap(c=>c.entries)){
 assert.equal(await page.innerText('h1'),e.lesson[0])
 if(e.tool==='deal'||e.tool==='sizing')console.log(await page.innerText('.workshop output'))
 if(e.tool==='audit')await page.locator('.workshop input').first().check()
 await click('#test button:nth-of-type('+((e.test[4]+1)%3+1)+')')
 await click('#test button:nth-of-type('+(e.test[4]+1)+')')
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await click('#next')
}
assert.match(await page.innerText('dialog'),/۱۴ از ۲۹/)
console.log('success')
await browser.close()
