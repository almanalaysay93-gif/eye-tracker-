import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1243/chrome-win64/chrome.exe',args:['--enable-unsafe-swiftshader']})
try {
for(const [width,height] of [[390,844],[1440,900]]){
 const p=await b.newPage({viewport:{width,height}})
 await p.goto('http://localhost:4186/eye-tracker-/',{waitUntil:'domcontentloaded'})
 await p.waitForTimeout(1300)
 const stops=await p.evaluate(()=>[0,...[2,3].map(i=>{const e=document.querySelector('.pc-s'+i);return (e.closest('.pin-spacer')??e).getBoundingClientRect().top+scrollY})])
 console.log(width,stops)
 const bird=p.locator('.pc-dove')
 for(const i of [0,1,2,1]){
 await p.evaluate(y=>scrollTo(0,y),stops[i])
 await p.waitForTimeout(i===1?1800:1200)
 const r=await bird.boundingBox()
 console.log(i,r.x,r.width,await bird.evaluate(e=>[e.style.opacity,e.style.transform]))
 await p.screenshot({path:'flight-'+width+'-'+i+'.png'})
 assert.ok(r.width>=144)
 assert.ok(i===1?r.x>width*0.45:r.x<width*0.2)
 }
 await p.close()
}
}finally{await b.close()}
