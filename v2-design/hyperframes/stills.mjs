import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {createServer} from 'node:http'
import path from 'node:path'
process.chdir(import.meta.dirname)
const server=createServer((req,res)=>{
 const file=path.basename(req.url)||'index.html'
 if(!fs.existsSync(file)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html')
 res.end(fs.readFileSync(file))
})
server.listen(0,'127.0.0.1')
const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1243/chrome-win64/chrome.exe',args:['--enable-unsafe-swiftshader']})
try {
 const p=await b.newPage()
 p.on('pageerror',e=>console.error(e.message))
 await p.goto('http://127.0.0.1:'+server.address().port+'/index.html')
 await p.waitForFunction(()=>window.gardenRig!==undefined)
 for(const [w,h] of [[1440,900],[390,844]]){
 const data=await p.evaluate(([w,h])=>{
 const c=document.querySelector('canvas')
 c.style.width=w+'px';c.style.height=h+'px'
 function frame(t){window.__timelines.garden.seek(t,false);window.gardenRig.draw(t*Math.PI*2/3);return c.toDataURL('image/webp',0.94)}
 const start=frame(0)
 if(start===frame(1)||start!==frame(0))throw Error('Timeline seek mismatch')
 return start.split(',')[1]
 },[w,h])
 fs.writeFileSync('../../public/papercut/jasmine-'+w+'.webp',Buffer.from(data,'base64'))
 }
}finally{await b.close();server.close()}
