import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1243/chrome-win64/chrome.exe',args:['--enable-unsafe-swiftshader']})
try {
for(const [width,height,lang] of [[390,844,'en'],[1440,900,'en'],[390,844,'fil'],[1440,900,'fil']]){
const p=await b.newPage({viewport:{width,height},reducedMotion:lang==='fil'?'reduce':'no-preference'})
await p.addInitScript(lang=>localStorage.setItem('share_eye_lang',lang),lang)
await p.goto('http://localhost:4186/eye-tracker-/',{waitUntil:'domcontentloaded'})
await p.waitForTimeout(950)
await p.evaluate(()=>scrollTo(0,document.querySelector('.pc-myth').getBoundingClientRect().top+scrollY-170))
await p.waitForTimeout(1150)
const info=await p.evaluate(()=>{
 const rect=s=>document.querySelector(s).getBoundingClientRect()
 const order=[2,3,4,5,6,7].map(i=>{
 const a=rect('.pc-s'+i+'__art'),t=rect(i===6?'.pc-s6__card':'.pc-s'+i+'__text')
 return innerWidth<768?a.top<t.top:a.left<t.left})
 return {order,overflow:document.documentElement.scrollWidth-innerWidth,label:document.querySelector('.pc-myth__fact strong')?.textContent,count:[...document.querySelectorAll('.pc-myth')].filter(e=>e.querySelector('.pc-myth__fact p')?.innerText.length>10&&e.querySelector('.pc-myth__claim p')?.innerText.length>5).length}
})
console.log(width,lang,info)
await p.screenshot({path:'layout-'+width+'-'+lang+'.png'})
assert.equal(info.count,10);assert.equal(info.label,lang==='fil'?'Katotohanan':'Fact');assert.equal(info.overflow,0)
assert.deepEqual(info.order,[true,false,true,false,true,false])
await p.close()
}
}finally{await b.close()}
