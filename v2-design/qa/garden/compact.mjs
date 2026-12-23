import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1243/chrome-win64/chrome.exe',args:['--enable-unsafe-swiftshader']})
try {
const p=await b.newPage({viewport:{width:320,height:520}})
await p.goto('http://localhost:4186/eye-tracker-/')
await p.locator('.pc-round').nth(1).click()
await p.waitForTimeout(450)
const panel=p.locator('.pc-contents')
await panel.hover()
await p.mouse.wheel(0,520)
await p.waitForTimeout(650)
console.log(await panel.evaluate(e=>[e.clientHeight,e.scrollHeight,e.scrollTop,scrollY]))
}finally{await b.close()}
