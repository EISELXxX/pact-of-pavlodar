import sharp from 'sharp';import fs from 'fs';
const [,,out,w,h,cols,...f]=process.argv;const W=+w,H=+h,C=+cols;
const c=await Promise.all(f.map(async(x,i)=>({input:await sharp(x).resize(W,H,{fit:'contain',background:'#333'}).composite([{input:Buffer.from(`<svg width="${W}" height="22"><rect width="${W}" height="22" fill="#000"/><text x="4" y="16" font-size="14" fill="#fff">${i} ${x.split(/[\\/]/).pop().slice(-28)}</text></svg>`),left:0,top:0}]).png().toBuffer(),left:(i%C)*W,top:Math.floor(i/C)*H})));
await sharp({create:{width:W*C,height:H*Math.ceil(f.length/C),channels:3,background:'#333'}}).composite(c).jpeg({quality:80}).toFile(out);
