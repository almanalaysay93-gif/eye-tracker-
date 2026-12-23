import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1243/chrome-win64/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
for(const [width,height] of [[1440,900],[390,844]]){
const p=await b.newPage({viewport:{width,height},reducedMotion:width>500?'reduce':'no-preference'})
await p.addInitScript(()=>localStorage.setItem('share_eye_lang','fil'))
await p.goto('http://localhost:4186/eye-tracker-/')
await p.waitForSelector('.pc-folio__stock',{timeout:5000})
await p.evaluate(()=>document.fonts.ready)
for(const i of [2,5,7]){
const target=p.locator('.pc-s'+i+'__text')
await target.evaluate(e=>{const r=e.getBoundingClientRect();scrollBy(0,r.top-Math.max(110,(innerHeight-r.height)/2))})
await p.waitForTimeout(width>500?300:1350)
console.log(width,i,await target.evaluate(e=>[e.getBoundingClientRect().top, e.clientHeight,getComputedStyle(e.firstElementChild).filter,document.documentElement.scrollWidth-innerWidth]))
await p.screenshot({path:'folio-'+width+'-'+i+'.png'})
}
await p.close()
}
}finally{await b.close()}
