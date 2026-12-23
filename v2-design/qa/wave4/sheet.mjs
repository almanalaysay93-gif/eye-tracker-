import {chromium} from 'playwright-core'
import fs from 'node:fs'
const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1243/chrome-win64/chrome.exe'})
const p=await b.newPage({viewport:{width:1050,height:720}})
await p.setContent('<style>body{margin:0}img{vertical-align:top}</style>'+[...Array.from({length:7},(_,i)=>['390-no-preference-'+(i+1),150]),...Array.from({length:7},(_,i)=>['1440-no-preference-'+(i+1),262]),['comparison',520]].map(([f,w])=>'<img width="'+w+'" src="data:image/png;base64,'+fs.readFileSync(f+'.png').toString('base64')+'">').join(''))
await p.screenshot({path:'sheet.png',fullPage:true});await b.close()
