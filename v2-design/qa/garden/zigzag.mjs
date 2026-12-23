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
 for(const [progress,x,y] of [[0,0,0],[.25,1,0],[.375,.5,.5],[.5,0,1],[.75,1,1],[1,1,0],[1.25,0,0],[1.375,.5,.5],[1.5,1,1],[1.75,0,1],[2,0,0],[1.75,0,1]]){
 const i=Math.min(1,Math.floor(progress))
 await p.evaluate(y=>scrollTo(0,y),stops[i]+(progress-i)*(stops[i+1]-stops[i]))
 await p.waitForTimeout(1050)
 const r=await bird.boundingBox()
 const top=width<768?68:76
 console.log(progress,Math.round(r.x),Math.round(r.y))
 assert.ok(Math.abs(r.x-(width*.025+x*(width*.95-r.width)))<35)
 assert.ok(Math.abs(r.y-(top+y*(height-top-r.height-92)))<35)
 }
 await p.close()
}
}finally{await b.close()}
