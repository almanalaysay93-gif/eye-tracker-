import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
process.chdir(import.meta.dirname)
const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1243/chrome-win64/chrome.exe',args:['--enable-unsafe-swiftshader']})
try {
for(const [width,height,reducedMotion] of [[390,844,'no-preference'],[1440,900,'no-preference'],[390,844,'reduce']]){
 const p=await b.newPage({viewport:{width,height},reducedMotion})
 const id=width+'-'+reducedMotion
 p.on('pageerror',e=>console.log(e.message))
 await p.addInitScript(()=>{
 window.metrics={cls:0}
 new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)metrics.cls+=e.value}).observe({type:'layout-shift',buffered:true})
 new PerformanceObserver(l=>metrics.lcp=l.getEntries().at(-1).startTime).observe({type:'largest-contentful-paint',buffered:true})
 })
 await p.goto('http://localhost:4186/eye-tracker-/',{waitUntil:'domcontentloaded'})
 await p.waitForTimeout(2100)
 const data=await p.evaluate(()=>({...metrics,eye:document.querySelector('[data-eye]').dataset.eye,js:performance.getEntriesByType('resource').filter(e=>e.name.endsWith('.js')).map(e=>e.name.split('/').pop()),overflow:document.documentElement.scrollWidth-innerWidth}))
 data.gzip=data.js.reduce((s,f)=>s+gzipSync(fs.readFileSync('../../../dist/assets/'+f)).length,0)
 console.log(id,data)
 await p.screenshot({path:id+'-top.png'})
 await p.mouse.wheel(0,90);await p.waitForTimeout(1100);await p.screenshot({path:id+'-branches.png'});for(let i=1;i<=7;i++){
 await p.evaluate(i=>{const r=document.querySelector('.pc-s'+i).getBoundingClientRect();window.scrollTo(0,scrollY+r.top+Math.max(0,(r.height-innerHeight)/2)+(innerWidth>768?innerHeight*0.48:0))},i)
 await p.waitForTimeout(1250)
 console.log(i,await p.locator('.pc-progress').innerText(),await p.locator('.pc-dove').isVisible())
 await p.screenshot({path:id+'-'+i+'.png'})
 if(width>768&&i===1){
 const eye=p.locator('.pc-s1__eye')
 await eye.evaluate(el=>{const copy=el.querySelector('img').cloneNode();copy.style.cssText='display:block;visibility:visible;opacity:1;position:static;width:100%;height:100%;object-fit:contain';const box=document.createElement('div');box.id='pair';box.style.cssText='display:grid;grid-template-columns:1fr 1fr;position:fixed;inset:100px 100px auto;height:450px;background:white;z-index:99999';document.body.append(box);box.append(copy,el);el.style.cssText='width:100%;height:450px;position:relative;transform:none;opacity:1';})
 await p.locator('#pair').screenshot({path:'comparison.png'})
 await p.reload();await p.waitForTimeout(1600)
 }
 }
 await p.close()
}
}finally{await b.close()}
