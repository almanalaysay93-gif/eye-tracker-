import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1243/chrome-win64/chrome.exe',args:['--enable-unsafe-swiftshader']})
import fs from 'node:fs'
const p=await b.newPage({viewport:{width:1200,height:800}})
const files=fs.readdirSync('../../../public/papercut')
await p.setContent('<style>body{margin:0;background:pink}img{width:400px;height:400px;vertical-align:top}</style>'+[17,20,21,18,11,22].map(n=>'<img src="data:image/webp;base64,'+fs.readFileSync('../../../public/papercut/'+files.find(f=>f.startsWith(n+'-'))).toString('base64')+'">').join(''))
await p.screenshot({path:'sources.png'});await b.close()
