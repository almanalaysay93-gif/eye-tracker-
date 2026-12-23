import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1243/chrome-win64/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
for(const [width,height] of [[390,844],[1440,900]]){
const p=await b.newPage({viewport:{width,height}})
p.on('pageerror',e=>console.log(e.message))
const url='http://localhost:4186/eye-tracker-/'
for(const [route,selector] of [['','.pc-myth'],['refer','.share-refer__group'],['thank-you','.share-confirm__step-item'],['privacy','.share-privacy__section']]){
await p.goto(url+route,{waitUntil:'domcontentloaded'})
await p.waitForSelector(selector,{timeout:5000})
await p.waitForTimeout(600)
const snap=async name=>p.screenshot({path:'paper-'+width+'-'+name+'.png'})
if(!route){
 await p.locator('.pc-round').nth(1).click()
 await p.waitForTimeout(300)
 await snap('contents')
 await p.keyboard.press('Escape')
 await p.waitForTimeout(300)
}
if(route==='refer')await snap('progress')
const el=p.locator(selector).first()
await el.evaluate(e=>scrollBy(0,e.getBoundingClientRect().top-220))
await p.waitForTimeout(1100)
const check=()=>el.evaluate(e=>[getComputedStyle(e,'::before').transform,getComputedStyle(e,'::after').transform])
const first=await check()
await snap(route||'myth')
await p.evaluate(()=>scrollBy(0,115))
await p.waitForTimeout(550)
const last=await check()
console.log(width,route||'story',await p.locator('[data-paper]').count(),await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),first.map((m,i)=>m!==last[i]),last[0]?.slice(0,18))
if(route==='refer'){
 await p.locator('fieldset input').first().focus()
 console.log('focus',await el.evaluate(e=>getComputedStyle(e,'::before').animationName))
}
await p.emulateMedia({reducedMotion:'reduce'})
await p.waitForTimeout(150)
assert.equal(await el.evaluate(e=>getComputedStyle(e,'::before').animationName),'none')
await p.emulateMedia({reducedMotion:'no-preference'})
}
await p.close()
}
}finally{await b.close()}
