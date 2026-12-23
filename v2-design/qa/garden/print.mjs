import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1243/chrome-win64/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
for(const [width,height,reducedMotion] of [[1440,900,'reduce'],[390,844,'no-preference']]){
const p=await b.newPage({viewport:{width,height},reducedMotion})
p.on('pageerror',e=>console.log(e.message))
p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
await p.goto('http://localhost:4186/eye-tracker-/',{waitUntil:'domcontentloaded'})
await p.waitForTimeout(850)
console.log(width,await p.locator('.pc-print').count(),await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth))
for(const i of [2,3,4,5,6,7]){
const art=p.locator('.pc-s'+i+' .pc-print')
await art.evaluate(el=>scrollBy(0,el.getBoundingClientRect().top+el.getBoundingClientRect().height/2-innerHeight/2))
await p.waitForTimeout(width>500?230:1100)
await p.screenshot({path:'news-'+width+'-'+i+'.png'})
}
await p.close()
}
}finally{await b.close()}
