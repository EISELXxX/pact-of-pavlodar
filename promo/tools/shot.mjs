// Снимок патчноута целиком: node tools/shot.mjs <chrome> <ширина> <куда>
import {spawn} from 'child_process';import fs from 'fs';
const [,,exe,w,out]=process.argv,port=9300+(+w%97);
const c=spawn(exe,[`--remote-debugging-port=${port}`,'--hide-scrollbars','--force-device-scale-factor=1','about:blank'],{stdio:'ignore'});
let t;for(let i=0;i<50&&!t;i++){await new Promise(r=>setTimeout(r,200));try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page')}catch{}}
const s=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>s.onopen=r);let n=0;const q={};s.onmessage=e=>{const d=JSON.parse(e.data);q[d.id]?.(d.result)};const go=(m,p={})=>new Promise(r=>{q[++n]=r;s.send(JSON.stringify({id:n,method:m,params:p}))});
await go('Emulation.setDeviceMetricsOverride',{width:+w,height:900,deviceScaleFactor:1,mobile:false});await go('Page.navigate',{url:new URL('../../docs/lobby-closed/index.html',import.meta.url).href});await new Promise(r=>setTimeout(r,3500));
const v=async e=>(await go('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true})).result.value;
console.log(w,await v(`document.fonts.ready.then(()=>JSON.stringify({h:document.documentElement.scrollHeight,sw:document.documentElement.scrollWidth,шрифт:document.fonts.check('800 40px "Fira Sans Extra Condensed"'),шире:[...document.querySelectorAll('body *')].filter(e=>!e.closest('nav')&&!e.closest('svg')&&e.getBoundingClientRect().right>innerWidth+1).slice(0,5).map(e=>e.tagName+'.'+e.className)}))`));
const h=await v('document.documentElement.scrollHeight');await go('Emulation.setDeviceMetricsOverride',{width:+w,height:h,deviceScaleFactor:1,mobile:false});await new Promise(r=>setTimeout(r,800));
fs.writeFileSync(out,Buffer.from((await go('Page.captureScreenshot',{format:'png',captureBeyondViewport:true})).data,'base64'));s.close();c.kill();process.exit(0);
