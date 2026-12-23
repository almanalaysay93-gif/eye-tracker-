import { chromium } from 'playwright-core'
process.chdir(import.meta.dirname)
const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1243/chrome-win64/chrome.exe'})
try {
const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2})
await p.goto('http://localhost:4186/eye-tracker-/',{waitUntil:'domcontentloaded'})
await p.waitForSelector('#dove-grain',{state:'attached',timeout:5000})
await p.waitForTimeout(650)
const bird=p.locator('.pc-dove')
await bird.screenshot({path:'dove.png'})
await p.evaluate(()=>{document.querySelector('[data-dove-part="near-wing"]').style.transform='rotate(-35deg) scaleY(.54)';document.querySelector('[data-dove-part="far-wing"]').style.transform='rotate(20deg)'})
await bird.screenshot({path:'flap.png'})
}finally{await b.close()}
