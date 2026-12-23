import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1243/chrome-win64/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:320,height:640},reducedMotion:'reduce'})
await p.addInitScript(()=>localStorage.setItem('share_eye_lang','fil'))
for(const [route,sel] of [['','.pc-myth'],['refer','fieldset'],['thank-you','.share-confirm__steps'],['privacy','.share-privacy']]){
await p.goto('http://localhost:4186/eye-tracker-/'+route)
await p.waitForSelector(sel)
await p.evaluate(()=>document.fonts.ready)
const errors=await p.evaluate(()=>Array.from(document.querySelectorAll('[data-paper],input,.share-refer__group-title')).filter(e=>e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left< -1).map(e=>[e.className,e.parentElement.className,e.scrollWidth,e.clientWidth]))
console.log(route,errors)
await p.locator(sel).first().evaluate(e=>scrollBy(0,e.getBoundingClientRect().top-108))
await p.screenshot({path:'narrow-'+(route||'home')+'.png'})
}
}finally{await b.close()}
