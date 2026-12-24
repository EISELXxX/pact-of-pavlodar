const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { Resvg } = require('@resvg/resvg-js')
const { PNG } = require('pngjs')

const W=410,H=260
const ref=path.join(__dirname,'inputs/nation-references')
const cream='#f2ede1', ink='#17232c', gold='#e5b869', red='#b92f41', navy='#1a3553'
const svg = (w,h,body) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`
const rect = (x,y,w,h,fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
const dot = (x,y,r,fill,stroke='none',width=0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const shape = (d,fill,stroke='none',w=1) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const shift = (x,y,body,s=1) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`
const rotate = (a,body) => `<g transform="rotate(${a})">${body}</g>`
const xml = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const label = (x,y,size,fill,txt,anchor='middle',weight=700) => `<text x="${x}" y="${y}" fill="${fill}" font-family="Segoe UI" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${xml(txt)}</text>`
function raster(name,x,y,w,h){
  const f=path.join(ref,name)
  if(!fs.existsSync(f))return ''
  const mime=f.endsWith('.png')?'png':'jpeg'
  return `<image x="${x}" y="${y}" width="${w}" height="${h}" xlink:href="data:image/${mime};base64,${fs.readFileSync(f).toString('base64')}"/>`
}
function star(x,y,r,color,n=5){
  const points=[]
  for(let i=0;i<2*n;i++){
    const a=i*Math.PI/n-Math.PI/2,len=i%2?r*0.42:r
    points.push(`${x+len*Math.cos(a)},${y+len*Math.sin(a)}`)
  }
  return `<polygon points="${points.join(' ')}" fill="${color}"/>`
}
function bars(y,color,broken){
  return broken?rect(-25,y,21,7,color)+rect(4,y,21,7,color):rect(-25,y,50,7,color)
}
function canopy(left,right,stroke){
  return shape('M-56 8 Q-50 -48 0 -51 Q50 -48 56 8 Q34 -4 19 8 Q0 -5 -19 8 Q-34 -4 -56 8Z',left)+
    shape('M0 -51 Q50 -48 56 8 Q34 -4 19 8 Q8 0 0 2Z',right)+
    shape('M0 -52 C-18 -29 -22 -13 -19 8 M0 -52 C18 -29 22 -13 19 8 M0 3V40Q0 55 14 49', 'none',stroke,6)
}
function gear(color,center){
  const teeth=[]
  for(let i=0;i<12;i++)teeth.push(rotate(i*30,rect(-9,-54,18,22,color)))
  return teeth.join('')+dot(0,0,44,color)+dot(0,0,27,center)
}
function belt(fill,stitch){
  return shape('M-62 -10H62V9H13L30 37 16 44 0 22 -19 46 -33 38 -13 9H-62Z',fill)+
    shape('M-9 -8L12 -8 15 9 -12 9Z',stitch)+shape('M-55 4H-21 M22 4H55','none',stitch,2)
}
function book(color,fold){
  return shape('M0 -26Q-20 -46 -62 -38V28Q-19 19 0 40Q19 19 62 28V-38Q20 -46 0 -26Z',color)+
    shape('M0 -21V32 M-49 -18Q-23 -20 -11 -9 M49 -18Q23 -20 11 -9','none',fold,5)
}
function lion(color){
  return shape('M-29 28 -46 31 -46 18 -26 13 -21 -7 -4 -18 -14 -34 -8 -43 6 -39 15 -49 28 -39 42 -37 37 -26 24 -23 23 -14 13 -9 31 -5 49 -20 57 -12 49 3 31 10 19 17 33 29 31 41 9 41 9 32 17 28 2 20 -5 31 -18 42 -38 42 -37 30Z',color)+
    shape('M-24 11Q-57 7 -52 -12Q-47 -28 -36 -18','none',color,7)+dot(26,-34,2.5,'#342238')
}
function shield(color,rim,body){
  return shape('M-71 -81H71V14Q67 69 0 90Q-67 69 -71 14Z',color,rim,6)+body
}
function mountain(color,light){
  return shape('M-82 33 -35 -42 -11 -13 18 -63 83 33Z',color)+shape('M-35 -42 -54 -11 -37 -17 -24 -5 -11 -13Z M18 -63 -8 -22 18 -32 43 -24Z',light)
}
function ornament(x,color){
  return shift(x,130,Array.from({length:6},(_,i)=>shift(0,(i-2.5)*40,
    shape('M-10 0 0 -11 10 0 0 11Z','none',color,3)+dot(0,0,2,color))).join(''))
}

const burgundy = '#742939'
const unionBlue = '#24445f'
const fir = '#265047'
const cobalt = '#234c7f'

function fess(top,middle,bottom){
  return rect(0,0,W,H,top)+rect(0,65,W,130,middle)+rect(0,195,W,65,bottom)
}

function umbrellaRoundel(paper,vermilion){
  const spokes=Array.from({length:6},(_,i)=>rotate(i*60,shape('M0 0L-27 -45Q0 -60 27 -45Z',i%2?paper:vermilion)))
  return dot(0,0,61,paper)+dot(0,0,54,ink)+spokes.join('')
}

function flag(tag) {
  switch(tag){
    case 'QDV': {
      const seal=dot(0,0,60,cobalt)+shape('M-60 0A60 60 0 0 1 60 0C30 34 18 33 0 0C-18 -33 -30 -34 -60 0Z',red)
      const trigrams=[[70,56,-33],[340,56,33],[70,204,33],[340,204,-33]]
      return rect(0,0,W,H,cream)+shift(205,130,seal+canopy(cream,cream,'#354859'),.90)+
        trigrams.map(([x,y,a],i)=>shift(x,y,rotate(a,bars(-14,ink,i===1||i===3)+bars(-4,ink,i===3)+bars(6,ink,i>1)),.78)).join('')
    }
    case 'QAB':
      return rect(0,0,W,H,ink)+rect(0,58,W,144,'#9c2837')+shift(205,130,umbrellaRoundel(cream,'#c9464b'),1.40)
    case 'QDN':
      return fess('#28313c','#152430','#28313c')+rect(0,62,W,5,'#aebec5')+rect(0,193,W,5,'#aebec5')+
        shift(205,131,shape('M-59 -57 -23 -38H23L59 -57 53 5 35 35 0 51 -35 35 -53 5Z',cream)+
          shape('M-37 -14 -12 -4 -31 2Z M37 -14 12 -4 31 2Z M-9 17H9L0 26Z',ink))
    case 'QMD':
      return fess(cream,navy,burgundy)+shift(205,130,belt(cream,gold),1.22)
    case 'QIM':
      return rect(0,0,W,H,burgundy)+rect(0,19,W,8,gold)+rect(0,233,W,8,gold)+
        shift(205,123,shape('M-81 -49H81V44H-81Z',ink,gold,7)+
          shape('M-15 45H15V63H55V71H-55V63H-15Z',gold)+[-46,0,46].map(x=>star(x,-3,18,gold)).join(''))
    case 'QAD':
      return rect(0,0,W,H,'#922f39')+rect(0,0,105,H,'#202630')+shift(241,130,gear(cream,'#922f39')+star(0,0,19,gold),1.20)
    case 'QRS':
      return fess(unionBlue,'#ddd7bc',fir)+shift(205,130,dot(0,0,49,unionBlue)+
        [-24,0,24].map((x,i)=>shape('M'+x+' '+(i===1?-27:-18)+'l11 18 -11 18 -11 -18Z',gold)).join(''))
    case 'QAR':
      return rect(0,0,W,H,'#472f56')+rect(0,113,W,34,'#b98951')+shift(205,130,dot(0,0,59,'#472f56',gold,4)+
        shape('M0 -46 C18 -18 45 -15 48 0 C26 10 15 27 0 46 C-18 20 -30 14 -48 0 C-23 -12 -13 -24 0 -46Z',gold)+dot(0,0,12,'#472f56'))
    case 'QNR':
      return rect(0,0,W,H,'#1a676a')+rect(0,0,53,H,'#235557')+ornament(26,gold)+
        shift(220,123,star(0,-15,49,gold,12)+dot(0,-15,30,gold)+shape('M-64 29Q-20 45 0 36 20 45 64 29L13 67 0 60 -13 67Z',cream))
    case 'QOT':
      return rect(0,0,W,H,'#221f2a')+shape('M0 258L410 0H368L0 231Z','#715a85')+
        shift(205,128,dot(0,0,63,'#221f2a','#c1acc7',5)+belt('#c1acc7','#221f2a'),.98)
    case 'QMK':
      return rect(0,0,W,H,'#53253d')+rect(0,17,W,8,'#c69e58')+rect(0,235,W,8,'#c69e58')+
        shift(205,137,shield('#53253d',gold,lion(gold)),.83)
    case 'QZK':
      return rect(0,0,W,H,fir)+rect(0,180,W,80,'#193541')+
        shift(205,122,mountain(cream,'#a5c1b6')+shape('M76 27H-76L-27 4 -46 4 -11 -22 -27 -22 0 -60 27 -22 11 -22 46 4 27 4Z',fir)+
          shape('M10 45Q32 57 65 47 M-50 55Q-23 64 1 54','none',cream,4))
    case 'QTS':
      return rect(0,0,W,H,cobalt)+rect(0,182,W,78,'#e0ba5d')+
        shift(205,108,book(cream,cobalt)+star(0,-52,19,'#e0ba5d'),1.05)
    case 'QNS':
      return fess('#364e78',cream,'#364e78')+
        shift(205,130,book('#364e78',cream)+shape('M-22 24Q10 32 27 6','none',cream,3),1.20)
    case 'QLP':
      return rect(0,0,W,H,'#243e38')+shape('M0 0H106L151 130 106 260H0Z','#c59b59')+
        shift(260,130,shape('M-16 -52H16V-16H52V16H16V52H-16V16H-52V-16H-16Z',cream))
    default: throw Error('Flag is missing for '+tag)
  }
}

const cosmeticFields = {
  a38:['#812e3b','#2a2830',gear], a39:['#8d3139','#d6bd8e',gear],
  a51:['#882a35','#242630',gear], a52:['#263744','#852e39',gear],
  d48:['#882f40','#d2b6a0',umbrellaRoundel], d49:['#21435b','#e8e0c8',book],
  i51:['#67253b','#bd9a57',star], i52:['#324a57','#bd9a57',star],
  m51:['#274468','#f2e8d5',belt], m52:['#673044','#f2e8d5',belt],
  p50:['#20375b','#f1ded0',umbrellaRoundel],
}

function renderCosmeticFlags(save){
  for(const [tag,[field,charge,draw]] of Object.entries(cosmeticFields)){
    const device=draw===star?star(0,0,53,charge,8):draw(charge,field)
    const body=rect(0,0,W,H,field)+rect(0,0,75,H,ink)+
      rect(73,0,6,H,charge)+shift(239,130,device,1.10)
    saveFlag(save,'pact_vi_'+tag,body)
  }
}

function saveFlag(save,tag,body){
  for(const [sub,w,h] of [['',82,52],['medium/',41,26],['small/',10,7]]){
    const scaled='<g transform="scale('+(w/W)+' '+(h/H)+')">'+body+'</g>'
    save('gfx/flags/'+sub+tag+'.tga',tga(png(w,h,scaled)))
  }
}

function png(w,h,body) {
  return Buffer.from(new Resvg(svg(w,h,body),{font:{defaultFontFamily:'Segoe UI'}}).render().asPng())
}
function tga(image){
  const {width,height,data}=PNG.sync.read(image)
  const file=Buffer.alloc(18+width*height*4)
  file[2]=2
  file.writeUInt16LE(width,12)
  file.writeUInt16LE(height,14)
  file[16]=32;file[17]=8
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const source=(y*width+x)*4
    const dest=18+((height-1-y)*width+x)*4
    file[dest]=data[source+2];file[dest+1]=data[source+1];file[dest+2]=data[source];file[dest+3]=data[source+3]
  }
  return file
}
function renderFlags(save,output,countries,designs,{placeholderPortraits=true,flagGallery=true}={}){
  const gallery=path.join(output,'flags')
  if(flagGallery)fs.mkdirSync(gallery,{recursive:true})
  const cards=[]
  for(const [i,{tag,name}] of countries.entries()){
    const body=flag(tag)
    if(flagGallery)fs.writeFileSync(path.join(gallery,tag+'.png'),png(W,H,body))
    saveFlag(save,tag,body)
    const icon=png(74,74,`<defs><clipPath id="icon"><path d="M6 9H68V36Q68 53 37 67Q6 53 6 36Z"/></clipPath></defs>
      <g clip-path="url(#icon)"><g transform="translate(-5 9) scale(0.205 0.225)">${flag(tag)}</g></g>
      <path d="M6 9H68V36Q68 53 37 67Q6 53 6 36Z" fill="none" stroke="#eee0b7" stroke-width="3"/>`)
    save('gfx/interface/ideas/pact_regime_'+tag.toLowerCase()+'.tga',tga(icon))
    if (placeholderPortraits) {
      const portraitBadge={QAR:'arman-badge.png',QNR:'nurik-badge.png'}[tag]
      const card=rect(0,0,156,210,'#17212d')+
        shape('M0 164L156 73V210H0Z','#273948')+
        rect(6,6,144,198,'none','#bfae88',2)+
        shape('M15 26V15H27 M129 15H141V26 M15 184V195H27 M129 195H141V184','none','#bfae88',2)+
        (portraitBadge
          ? dot(78,93,56,'#14232d','#bfae88',2)+raster(portraitBadge,24,36,108,108)+shift(48,161,`<g transform="scale(0.14634)">${body}</g>`)
          : shift(18,64,`<g transform="scale(0.29268)">${body}</g>`)+shape('M43 165H113 M56 172H100','none','#bfae88',2))
      save('gfx/leaders/PACT/'+tag+'.tga',tga(png(156,210,card)))
    }
    const x=32+(i%3)*480,y=108+Math.floor(i/3)*292
    const d=designs[tag]
    const names=name.length>32?name.replace(/ (?=\S+$)/,'\n').split('\n'):[name]
    cards.push(shift(x,y,rect(0,0,458,272,'#202c39')+
      shift(83,16,`<rect x="-1" y="-1" width="294" height="187" fill="#809198" />`+
        `<g transform="scale(0.712)">${body}</g>`)+
      names.map((n,k)=>label(23,222+k*18,16,'#f1eee7',n,'start')).join('')+
      label(23,259,15,'#a7c1c8',d.capital+'  ·  '+d.regime,'start',400)))
  }
  assert.equal(cards.length,15)
  const header=rect(0,0,1488,1588,'#111d28')+
    label(34,52,32,'#f6f0e4','PACT OF PAVLODAR','start')+
    label(35,81,17,'#aeccd0','Государственные флаги · столицы · формы правления','start',400)
  fs.writeFileSync(path.join(output,'flags-atlas.png'),png(1488,1588,header+cards.join('')))
}
module.exports={renderFlags,renderCosmeticFlags,png,tga}
