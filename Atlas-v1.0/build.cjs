const fs=require('fs'),{PNG}=require('pngjs'),assert=require('assert')
const src=PNG.sync.read(fs.readFileSync('concept.png')),w=5120,h=2560,n=w*h
const m=new Uint8Array(n),d=new Float32Array(n),q=new Int32Array(n),seen=new Uint8Array(n)
let seed=1357
const grid=Float32Array.from({length:1024*1024},()=> (seed=seed*16807%2147483647)/1073741824-1)
function noise(x,y,s){
 x=x/s+100;y=y/s+100
 let u=Math.floor(x),v=Math.floor(y),i=(u+1024*v)&1048575
 x-=u;y-=v;x*=x*(3-2*x);y*=y*(3-2*y)
 return (grid[i]*(1-x)+grid[i+1]*x)*(1-y)+(grid[i+1024]*(1-x)+grid[i+1025]*x)*y
}
for(let i=0;i<n;i++){
 let x=(i%w+.5)*src.width/w-.5,y=((i/w|0)+.5)*src.height/h-.5
 if(x<1||y<1||x>=src.width-1||y>=src.height-1)continue
 let a=(x|0)+(y|0)*src.width
 x%=1;y%=1
 let val=j=>src.data[4*j]*(1-x)+src.data[4*j+4]*x
 m[i]=val(a)*(1-y)+val(a+src.width)*y>=128
}
function components(){
 seen.fill(0);let sizes=[[],[]]
 for(let i=0;i<n;i++)if(!seen[i]){
 let k=m[i],end=1;seen[i]=1;q[0]=i
 for(let j=0;j<end;j++){
 let a=q[j]
 for(let b of [a-1,a+1,a-w,a+w])if(m[b]===k&&!seen[b]){q[end++]=b;seen[b]=1}
 }
 if(end<160){for(let j=0;j<end;j++)m[q[j]]=1-k}
 else sizes[k].push(end)
 }
 return sizes.map(a=>a.sort((a,b)=>b-a))
}
const base=PNG.sync.read(fs.readFileSync("base.png"))
for(let i=0;i<n;i++){let x=i%w,y=i/w|0;m[i]=(base.data[i*4]>0 || (x>2520&&x<2980&&y>685&&y<933&&m[i]))?1:0}
components()
let sizes=components()
console.log(sizes.map(a=>[a.length,a.slice(0,6)]))
for(let i=0;i<n;i++){
 if(i<w||i>=n-w||i%w===0||i%w===w-1)assert(!m[i])
 d[i]=m[i]!=m[i+1]&&i<n-1||i&&m[i]!=m[i-1]||i>=w&&m[i]!=m[i-w]||i<n-w&&m[i]!=m[i+w]?0:9999
}
for(let s of [1,-1])for(let i=s>0?w+1:n-w-2;i>w&&i<n-w-1;i+=s)
 d[i]=Math.min(d[i],1+d[i-s],1+d[i-s*w],1.414+d[i-s*w-1],1.414+d[i-s*w+1])
let bmp=Buffer.alloc(n+1078);bmp.write('BM')
for(let [a,b] of [[2,bmp.length],[10,1078],[14,40],[18,w],[22,h],[26,524289],[34,n],[46,256]])bmp.writeUInt32LE(b,a)
for(let i=0;i<256;i++)bmp.writeUInt32LE(i*65793,54+i*4)
let mask=new PNG({width:w,height:h}),z=new Uint8Array(n)
for(let i=0;i<n;i++){
 mask.data.writeUInt32BE(m[i]?0xffffffff:255,i*4)
 let x=i%w,y=i/w|0,t=d[i],a=noise(x,y,220),b=noise(x,y,70),c=noise(x,y,23),e=noise(x,y,8)
 let ridge=Math.max(0,1-Math.abs(a+.32*b+.13*c+.05*e)*3)**3
 z[i]=m[i]?97+Math.min(1,t/65)*(9+6*b+3*c+e+ridge*(54+34*noise(x+480,y,340)+10*c)):92-70*(1-Math.exp(-t/110))
 bmp[1078+(h-1-y)*w+x]=z[i]
}
fs.writeFileSync('heightmap.bmp',bmp)
fs.writeFileSync('land.png',PNG.sync.write(mask,{colorType:0}))
let p=new PNG({width:w/2,height:h/2})
for(let i=0;i<n;i++){
 let x=i%w,y=i/w|0
 assert((bmp[1078+(h-1-y)*w+x]>95)==!!m[i])
 if(x%2||y%2)continue
 let a=z[i],v=m[i]?Math.min(1,(a-97)/60):Math.min(1,d[i]/180)
 let col=m[i]?[[111,151,120],[201,186,137],[249,245,229]]:[[87,165,176],[32,99,133],[15,49,78]]
 let k=+(v>=.5),f=v*2-k,l=m[i]?Math.max(.52,Math.min(1.38,1+(z[i-2*w-2]-z[i+2*w+2])*.032)):1
 let j=y*w+x*2
 for(let r=0;r<3;r++)p.data[j+r]=Math.min(255,l*(col[k][r]*(1-f)+col[k+1][r]*f))
 p.data[j+3]=255
}
fs.writeFileSync('relief.png',PNG.sync.write(p))

