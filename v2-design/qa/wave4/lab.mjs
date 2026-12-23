import {chromium} from 'playwright-core'
const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1243/chrome-win64/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
const url='http://localhost:4186/eye-tracker-/'
for(const mode of ['standard','noGL','noJS']){
 const p=await b.newPage({viewport:{width:390,height:844},javaScriptEnabled:mode!=='noJS'})
 await p.addInitScript(mode=>{
 if(mode==='noGL')HTMLCanvasElement.prototype.getContext=()=>null
 window.events=[]
 new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(e.interactionId)events.push(e.duration)})).observe({type:'event',durationThreshold:16})
 },mode)
 await p.goto(url,{waitUntil:'domcontentloaded'})
 await p.waitForTimeout(1200)
 await p.mouse.wheel(0,100)
 await p.waitForTimeout(1400)
 console.log(mode,await p.locator('.pc-scene').count(),await p.locator('[data-eye]').getAttribute('data-eye'))
 if(mode==='standard'){
 console.log('fps',await p.evaluate(async()=>{let start=performance.now();for(let i=0;i<60;i++){await new Promise(requestAnimationFrame);scrollBy(0,5)}return 60000/(performance.now()-start)}))
 await p.locator('.pc-round').nth(1).click()
 await p.waitForSelector('[role=dialog]',{timeout:3000})
 await p.keyboard.press('Escape')
 await p.waitForTimeout(500)
 console.log('interaction ms',await p.evaluate(()=>events))
 }
 await p.close()
}
}finally{await b.close()}
