import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1243/chrome-win64/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:390,height:844}})
for(const route of ['refer','thank-you']){
await p.goto('http://localhost:4186/eye-tracker-/'+route)
await p.waitForTimeout(500)
for(const y of [0,300,650]){
await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y)
await p.waitForTimeout(600)
console.log(route,await p.evaluate(()=>{const e=document.querySelector('fieldset,.share-confirm__step-item'),s=getComputedStyle(e,'::before');return [scrollY,document.documentElement.scrollHeight,e.getBoundingClientRect().top,s.animationName,s.transform.slice(-42),e.getAnimations({subtree:true}).map(a=>a.currentTime?.toString()).slice(0,2)]}))
}
}
}finally{await b.close()}
