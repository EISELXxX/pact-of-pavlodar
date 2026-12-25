// Картинки мода (DDS, TGA) переводим в JPG и PNG для ролика и патчноута
import fs from 'fs'; import path from 'path'; import sharp from 'sharp';
const M='../Development/campaign-user/mod/pact_nations/gfx/', P='public/';
const dds=f=>{const b=fs.readFileSync(f),h=b.readUInt32LE(12),w=b.readUInt32LE(16);return{w,h,d:swap(b.subarray(128,128+w*h*4))}};
const swap=s=>{const o=Buffer.from(s);for(let i=0;i<o.length;i+=4){const t=o[i];o[i]=o[i+2];o[i+2]=t}return o};
const tga=f=>{const b=fs.readFileSync(f),w=b.readUInt16LE(12),h=b.readUInt16LE(14),n=b[16]/8,top=b[17]&32,o=18+b[0],d=Buffer.alloc(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const s=o+((top?y:h-1-y)*w+x)*n,t=(y*w+x)*4;d[t]=b[s+2];d[t+1]=b[s+1];d[t+2]=b[s];d[t+3]=n===4?b[s+3]:255}return{w,h,d}};
const img=r=>sharp(r.d,{raw:{width:r.w,height:r.h,channels:4}});
for(const n of['menu','airfield','courier','harbor','horseman','telephone','wager'])await img(dds(M+`loadingscreens/load_pact_${n}.dds`)).removeAlpha().extract({left:0,top:192,width:2048,height:1152}).jpeg({quality:90}).toFile(P+`bg_${n}.jpg`);
for(const n of['QIM','QDV','QDN','QAD','QMD'])await img(tga(M+`leaders/PACT/${n}.tga`)).png().toFile(P+`p_${n}.png`);
for(const n of['egor','ruslan'])await img(tga(M+`leaders/PACT/story/pact_qim_${n}.tga`)).png().toFile(P+`p_${n}.png`);
for(const n of['QIM','QDV','QDN','QAD','QMD','pact_qdn_order_flag','pact_vi_d48','pact_qmd_flag_hall','pact_vi_m52','pact_qmd_flag_kettle','pact_vi_m51'])await img(tga(M+`flags/${n}.tga`)).png().toFile(P+`f_${n}.png`);
for(const f of fs.readdirSync(M+'interface/pact'))if(/canton|shift|belt_\d(_off)?\.dds/.test(f))await img(dds(M+'interface/pact/'+f)).png().toFile(P+f.replace('.dds','.png'));
console.log(fs.readdirSync(P).join(' '));
// Настоящие деревья фокусов из мода: место, название и связи каждого
const N=M+'../',tree=k=>{const t=fs.readFileSync(N+`common/national_focus/pact_${k}.txt`,'utf8'),l=fs.readFileSync(N+`localisation/russian/pact_story_${k}_l_russian.yml`,'utf8');
 return[...t.matchAll(/\tfocus = \{\r?\n([\s\S]*?)\r?\n\t\}/g)].map(([,b])=>{const g=r=>(b.match(r)||[])[1],id=g(/^\t\tid = (\S+)/m);return{id,x:+g(/^\t\tx = (-?\d+)/m),y:+g(/^\t\ty = (-?\d+)/m),rel:g(/relative_position_id = (\S+)/),n:(l.match(new RegExp(`^ ${id}:\\d* "(.*)"`,'m'))||[])[1],pre:[...b.matchAll(/prerequisite = \{([^}]*)\}/g)].flatMap(m=>[...m[1].matchAll(/focus = (\S+)/g)].map(q=>q[1]))}})};
fs.mkdirSync('src',{recursive:true});fs.writeFileSync('src/trees.json',JSON.stringify({qdn:tree('qdn'),qim:tree('qim'),qmd:tree('qmd')}));
