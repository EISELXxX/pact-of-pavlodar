// Ворота гаража: открытые с танками, следующие (приоткрыты), закрытые
const fs=require('fs'),path=require('path');
const root='D:/Work/HOI4 MODS/PACT OF PAVLODAR';
const sharp=require(root+'/promo/node_modules/sharp');
const out=root+'/Development/campaign-user/mod/pact_nations/gfx/interface/pact/';
const W=120,H=80,K=4;
const tank=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><rect x="0" y="12" width="34" height="9" rx="4.5"/><path d="M4 12 L8 7 H27 L31 12 Z"/><path d="M11 7 L13 2 H22 L24 7 Z"/><rect x="22" y="3.2" width="15" height="2"/><g fill="#0009"><circle cx="6" cy="16.5" r="2.4"/><circle cx="13" cy="16.5" r="2.4"/><circle cx="20.5" cy="16.5" r="2.4"/><circle cx="28" cy="16.5" r="2.4"/></g></g>`;
const POS={1:[[38,44,1.2]],2:[[17,47,1.05],[62,47,1.05]],3:[[41,34,.95],[17,50,1],[62,50,1]],4:[[20,32,.95],[62,32,.95],[17,51,1],[62,51,1]],5:[[16,31,.78],[46,31,.78],[76,31,.78],[17,51,1],[62,51,1]]};
const boards=(y0,y1,c,l)=>{let s=`<rect x="12" y="${y0}" width="96" height="${y1-y0}" fill="${c}"/>`;for(let y=y0+8;y<y1;y+=8)s+=`<rect x="12" y="${y}" width="96" height="1.4" fill="${l}"/>`;return s};
function svg(n,k){
  const off=k==='_off',next=k==='_next',wall=off?'#3b3d40':'#5d3a30',roof=off?'#55585c':'#8c2f2a',edge=off?'#6b6e72':'#d6aa46';
  let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W*K}" height="${H*K}" viewBox="0 0 ${W} ${H}"><defs><radialGradient id="g" cx=".5" cy=".25" r=".9"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".55" stop-color="#c98f35"/><stop offset="1" stop-color="#5a3a17"/></radialGradient></defs>`;
  s+=`<rect x="1" y="1" width="${W-2}" height="${H-2}" rx="4" fill="${off?'#22252a':'#1b232c'}" stroke="${edge}" stroke-width="2"/><rect x="7" y="20" width="106" height="55" fill="${wall}"/><path d="M4 22 L60 5 L116 22 Z" fill="${roof}"/>`;
  if(k==='') s+=`<rect x="12" y="26" width="96" height="49" fill="url(#g)"/>`+POS[n].map(p=>tank(p[0],p[1],p[2],'#26331f')).join('')+boards(26,31,'#7a5a3a','#4c3622');
  else if(next) s+=`<rect x="12" y="26" width="96" height="49" fill="#2a1f12"/><rect x="12" y="62" width="96" height="13" fill="url(#g)"/>`+[20,64].map(x=>`<rect x="${x}" y="66" width="34" height="9" rx="4.5" fill="#1a2215"/>`).join('')+boards(26,62,'#80613f','#4c3622');
  else s+=boards(26,75,'#4b4e52','#35373a')+`<rect x="54" y="50" width="12" height="10" rx="1.5" fill="#777a7e"/><path d="M56.5 50 v-3 a3.5 3.5 0 0 1 7 0 v3" fill="none" stroke="#777a7e" stroke-width="1.8"/>`;
  return s+'</svg>';
}
(async()=>{const sheet=[];
for(let n=1;n<=5;n++)for(const [i,k] of ['','_next','_off'].entries()){
  const im=sharp(Buffer.from(svg(n,k))).resize(W,H,{kernel:'lanczos3'}).ensureAlpha();
  const d=await im.raw().toBuffer(),h=Buffer.alloc(128);h.write('DDS ',0,'latin1');
  [124,0x100F,H,W,W*4,0,0].forEach((v,j)=>h.writeUInt32LE(v,4+4*j));[32,0x41,0,32].forEach((v,j)=>h.writeUInt32LE(v,76+4*j));[0xFF0000,0xFF00,0xFF,0xFF000000].forEach((v,j)=>h.writeUInt32LE(v,92+4*j));h.writeUInt32LE(0x1000,108);
  for(let p=0;p<d.length;p+=4){const r=d[p];d[p]=d[p+2];d[p+2]=r}
  fs.writeFileSync(out+`garage_${n}${k}.dds`,Buffer.concat([h,d]));
  sheet.push({input:await sharp(Buffer.from(svg(n,k))).resize(W*2,H*2).png().toBuffer(),left:(n-1)*250,top:i*170});}
await sharp({create:{width:1240,height:510,channels:3,background:'#333'}}).composite(sheet).png().toFile(path.join(__dirname,'garage.png'))})();
