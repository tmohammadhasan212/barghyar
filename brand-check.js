import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage()
page.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
page.setDefaultTimeout(5000)
await page.goto(new URL('./BarghYar.html',import.meta.url).href)
await page.click('[data-c="6"]')
await page.click('[data-l="12"]')
for(let i=0;i<3;i++){
 console.log(await page.innerText('h1'))
 if(i<2)assert.equal(await page.locator('.brands a').count(),i?4:6)
 else{
 await page.setViewportSize({width:375,height:812})
 await page.selectOption('select:first-child','6')
 await page.selectOption('select:last-child','7')
 assert.match(await page.innerText('.comparison'),/SC8000i/)
 assert.match(await page.innerText('.comparison'),/LC6500/)
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await page.click('#test button:nth-of-type('+(i===1?2:1)+')')
 await page.click('#test button:nth-of-type('+(i===1?1:2)+')')
 await page.click('#next')
}
assert.match(await page.innerText('h1'),/دیزل/);assert.match(await page.innerText('#progress'),/۱۰/)
console.log('passed')
await browser.close()
