import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1243/chrome-win64/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
for(const [width,height,reducedMotion] of [[390,844,'no-preference'],[1440,900,'no-preference'],[390,844,'reduce']]){
const p=await b.newPage({viewport:{width,height},reducedMotion})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto('http://localhost:4186/eye-tracker-/',{waitUntil:'domcontentloaded'})
await p.waitForTimeout(1100)
const prefix='final-'+width+'-'+reducedMotion
const bird=await p.locator('.pc-dove').boundingBox()
console.log(prefix,bird)
assert.ok(bird.width>=96 && bird.x<width*0.7)
await p.screenshot({path:prefix+'.png'})
await p.mouse.wheel(0,100)
if(reducedMotion==='no-preference')await p.waitForSelector('.pc-garden canvas[data-ready]',{timeout:8000})
await p.waitForTimeout(850)
assert.equal(await p.locator('.pc-garden canvas[data-ready]').count(),reducedMotion==='reduce'?0:1)
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
assert.deepEqual(errors,[])
await p.screenshot({path:prefix+'-scroll.png'})
await p.close()
}
}finally{await b.close()}
