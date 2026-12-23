import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1243/chrome-win64/chrome.exe',args:['--enable-unsafe-swiftshader']})
try {
const p=await b.newPage({reducedMotion:'reduce'})
for(const route of ['','refer','thank-you','privacy']){
await p.goto('http://localhost:4186/eye-tracker-/'+route)
await p.waitForSelector('.share-topbar')
await p.waitForSelector(route==='refer'?'.share-refer-sheet':route==='thank-you'?'.share-confirm-sheet':route==='privacy'?'.share-privacy':'.pc-print')
await p.evaluate(()=>document.fonts.ready)
for(const width of (route?[320,390,1440]:[320,390,500,767,768,961,1440,1905])){
await p.setViewportSize({width,height:900})
await p.waitForTimeout(130)
const result=await p.evaluate(()=>{
 const seals=Array.from(document.querySelectorAll('.share-seal'))
 const bar=document.querySelector('.share-topbar')
 const brand=document.querySelector('.share-topbar__brand').getBoundingClientRect()
 const nav=[...document.querySelectorAll('.share-topbar__actions,.share-topbar__menu-trigger')].find(e=>e.offsetWidth).getBoundingClientRect()
 return [document.documentElement.scrollWidth-innerWidth,bar.offsetHeight,Math.round(nav.left-brand.right),seals.length,seals.every(e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)'&&e.querySelector('img').naturalWidth>0)]
})
console.log(route,width,...result)
if(!route)await p.screenshot({path:'head'+width+'.png',clip:{x:0,y:0,width,height:120}})
if(route==='refer'&&width===320)await p.screenshot({path:'small-ref.png'})
}
}
}finally{await b.close()}
