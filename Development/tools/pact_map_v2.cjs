'use strict'
// Карта 0.15: порты и ресурсы островов, проливы, города четырёх размеров, мелкие провинции.
// node pact_map_v2.cjs <замороженный мод из коммита ccd56d0> <мод, куда писать>
// Берега, границы областей, владельцы и старые номера провинций не меняются.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {noise,clamp}=require('../world-geography.cjs')
const [,,IN,OUT]=process.argv;assert(IN&&OUT&&path.resolve(IN)!==path.resolve(OUT))
const t0=Date.now(),step=s=>console.error(((Date.now()-t0)/1000).toFixed(1)+' с',s)
const read=f=>fs.readFileSync(path.join(IN,f)),txt=f=>read(f).toString('utf8')
const save=(f,b)=>{const p=path.join(OUT,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,b)}
const crlf=a=>a.join('\r\n')+'\r\n',rows=f=>txt('map/'+f).trim().split(/\r?\n/)
const FRIENDS=['QIM','QDV','QDN','QAD','QMD'],LOBBY=[432,308,267,340,187],TARGET=7000
function raster(n){const f='map/'+n+'.bmp',b=read(f),w=b.readInt32LE(18),h=b.readInt32LE(22),k=b.readUInt16LE(28)/8,o=b.readUInt32LE(10),s=(w*k+3)&~3,d=Buffer.alloc(w*h*k)
  for(let y=0;y<h;y++)b.copy(d,y*w*k,o+(h-1-y)*s,o+(h-1-y)*s+w*k)
  return {w,h,d,flush(){for(let y=0;y<h;y++)d.copy(b,o+(h-1-y)*s,y*w*k,(y+1)*w*k);save(f,b)}}}
const pv=raster('provinces'),W=pv.w,H=pv.h,N=W*H,hm=raster('heightmap').d,rv=raster('rivers').d,ct=raster('cities'),tr=raster('terrain')
const X=p=>p%W,Y=p=>(p/W)|0,I=(x,y)=>y*W+x
const P=[],byColor=new Map()
for(const l of rows('definition.csv')){const a=l.split(';');P[+a[0]]={id:+a[0],rgb:a.slice(1,4),type:a[4],coast:a[5],kind:a[6],cont:a[7],n:0};byColor.set(+a[1]*65536+ +a[2]*256+ +a[3],+a[0])}
const old=new Uint16Array(N);for(let p=0;p<N;p++){const i=byColor.get(pv.d.readUIntLE(p*3,3));assert(i!==undefined);old[p]=i;P[i].n++}
const isLand=p=>P[old[p]].type==='land',at=(x,z)=>I(Math.floor(+x),H-1-Math.floor(+z))
const stacks=rows('unitstacks.txt').map(l=>l.split(';')),builds=rows('buildings.txt').map(l=>l.split(';'))
for(const a of stacks)if(a[1]==='0')P[+a[0]].at=at(a[2],a[4])
const S=new Map(),vp=new Map(),ports=new Map()
for(const f of fs.readdirSync(path.join(IN,'history/states'))){const s=txt('history/states/'+f),id=+s.match(/\bid\s*=\s*(\d+)/)[1],st={id,f,s,tag:s.match(/\bowner\s*=\s*(\w+)/)[1],pr:s.match(/provinces\s*=\s*\{([^}]*)/)[1].trim().split(/\s+/).map(Number),cat:s.match(/state_category\s*=\s*(\w+)/)[1],
    res:Object.fromEntries([...(s.match(/resources\s*=\s*\{([^}]*)/)?.[1]??'').matchAll(/(\w+)\s*=\s*(\d+)/g)].map(m=>[m[1],+m[2]])),add:[]}
  S.set(id,st);for(const p of st.pr)P[p].st=st
  for(const m of s.matchAll(/victory_points\s*=\s*\{\s*(\d+)\s+(\d+)/g))vp.set(+m[1],+m[2])
  for(const m of s.matchAll(/(\d+)\s*=\s*\{[^{}]*naval_base\s*=\s*(\d+)/g))ports.set(+m[1],+m[2])}
const units=new Map();for(const f of fs.readdirSync(path.join(IN,'history/units')))for(const m of txt('history/units/'+f).matchAll(/\blocation\s*=\s*(\d+)/g))units.set(+m[1],(units.get(+m[1])??0)+1)
function graph(ids,size){const g=Array.from({length:size},()=>new Map()),e=(a,b)=>{if(a!==b){g[a].set(b,(g[a].get(b)??0)+1);g[b].set(a,(g[b].get(a)??0)+1)}}
  for(let p=0;p<N;p++){if((p+1)%W)e(ids[p],ids[p+1]);if(p+W<N)e(ids[p],ids[p+W])}return g}
const G0=graph(old,P.length),land0=P.filter(v=>v.type==='land'&&v.n&&v.st)
const comp=new Map(),comps=[];for(const v of land0)if(!comp.has(v.id)){const c=[v.id];comp.set(v.id,comps.length);for(const a of c)for(const b of G0[a].keys())if(P[b].st&&!comp.has(b)){comp.set(b,comps.length);c.push(b)}comps.push(c)}
comps.forEach((c,i)=>c.forEach(p=>P[p].size=c.length));const seaOf=(g,p)=>[...g[p]].filter(([b])=>P[b].type==='sea').sort((a,b)=>b[1]-a[1])

step('прочитано')
// 1. Порты: по одному на каждый кусок суши
const hubs=new Set(rows('supply_nodes.txt').map(l=>+l.split(/\s+/)[1])),newPorts=[],newHubs=[]
for(const c of comps)if(!c.some(p=>ports.has(p))){
  const p=c.filter(p=>seaOf(G0,p).length).sort((a,b)=>(vp.get(b)??0)-(vp.get(a)??0)||P[b].n-P[a].n)[0];assert(p,'остров без моря')
  const troops=c.reduce((s,q)=>s+(units.get(q)??0),0),lvl=troops?2:1
  ports.set(p,lvl);P[p].st.add.push(`${p} = { naval_base = ${lvl} }`);newPorts.push(p)
  if(troops&&!c.some(q=>hubs.has(q))){hubs.add(p);newHubs.push(p)}}
// ресурсы: минимум 6 на острове, 13 богатых островов, у пятерых друзей ровно по +60
const RICH={371:['rubber',18],479:['tungsten',16],469:['chromium',20],433:['oil',18],32:['chromium',18],165:['rubber',20],400:['tungsten',20],225:['rubber',18],9:['rubber',20],101:['tungsten',18],324:['rubber',18],52:['chromium',18],63:['oil',18]}
const sum=s=>Object.values(s.res).reduce((a,b)=>a+b,0),total=t=>[...S.values()].filter(s=>s.tag===t).reduce((a,s)=>a+sum(s),0),was=Object.fromEntries([...new Set([...S.values()].map(s=>s.tag))].map(t=>[t,total(t)]))
const onIsle=new Set()
comps.forEach(c=>{const st=[...new Set(c.map(p=>P[p].st))];if(c.length>60)return;if(c.length<=10)st.forEach(s=>onIsle.add(s.id))
  const r=st.find(s=>RICH[s.id]);if(r){const [k,v]=RICH[r.id];r.res[k]=(r.res[k]??0)+v}
  const lack=6-st.reduce((a,s)=>a+sum(s),0);if(lack>0){const s=st.sort((a,b)=>sum(b)-sum(a))[0],k=Object.entries(s.res).sort((a,b)=>b[1]-a[1])[0]?.[0]??'steel';s.res[k]=(s.res[k]??0)+lack}})
for(const t of Object.keys(was)){const goal=FRIENDS.includes(t)?was[t]+60:Math.min(total(t),Math.floor(was[t]*1.25)),main=[...S.values()].filter(s=>s.tag===t&&!onIsle.has(s.id)&&!LOBBY.includes(s.id))
  while(total(t)>goal){let b=null;for(const s of main)for(const k in s.res)if(!b||s.res[k]>b[0].res[b[1]])b=[s,k];assert(b&&b[0].res[b[1]]>1,t+' нечего перенести');b[0].res[b[1]]--}
  const shore=main.filter(s=>s.pr.some(p=>seaOf(G0,p).length)).sort((a,b)=>sum(b)-sum(a)).slice(0,6);let i=0
  while(total(t)<goal){const s=shore[i++%shore.length],k=Object.entries(s.res).sort((a,b)=>b[1]-a[1])[0][0];s.res[k]++}}

step('порты и ресурсы')
// 2. Города четырёх размеров
const rails=rows('railways.txt').map(l=>l.trim().split(/\s+/).map(Number))
const road=new Uint8Array(N);for(const r of rails)for(let i=2;i<r.length-1;i++){const a=P[r[i]].at,b=P[r[i+1]].at,n=Math.ceil(Math.hypot(X(a)-X(b),Y(a)-Y(b)));if(n<200)for(let k=0;k<=n;k++)road[I(Math.round(X(a)+(X(b)-X(a))*k/n),Math.round(Y(a)+(Y(b)-Y(a))*k/n))]=1}
function dist(mask){const d=new Uint16Array(N).fill(30000)
  for(let p=W+1;p<N-W-1;p++)d[p]=mask(p)?0:Math.min(d[p-1]+3,d[p-W]+3,d[p-W-1]+4,d[p-W+1]+4)
  for(let p=N-W-2;p>W;p--)d[p]=Math.min(d[p],d[p+1]+3,d[p+W]+3,d[p+W+1]+4,d[p+W-1]+4);return d}
const dRoad=dist(p=>road[p]),dRiver=dist(p=>rv[p]<=11),dSea=dist(p=>!isLand(p))
const C=ct.d,T=tr.d,C0=Buffer.from(C),T0=Buffer.from(T)
const styleOf=t=>['QNR','QAR'].includes(t)?2:['QDV','QAB','QIM','QMD'].includes(t)?0:['QDN','QMK','QRS'].includes(t)?1:15
class Heap{constructor(){this.k=[];this.v=[]}get size(){return this.k.length}
  push(k,v){const K=this.k,V=this.v;let i=K.length;K.push(k);V.push(v);while(i){const j=(i-1)>>1;if(K[j]<=k)break;K[i]=K[j];V[i]=V[j];i=j}K[i]=k;V[i]=v}
  pop(){const K=this.k,V=this.v,r=V[0];this.top=K[0];const k=K.pop(),v=V.pop(),n=K.length;if(n){let i=0;for(;;){let j=2*i+1;if(j>=n)break;if(j+1<n&&K[j+1]<K[j])j++;if(K[j]>=k)break;K[i]=K[j];V[i]=V[j];i=j}K[i]=k;V[i]=v}return r}}
const D8=[[-1,1],[1,1],[-W,1],[W,1],[-W-1,1.42],[-W+1,1.42],[W-1,1.42],[W+1,1.42]],D4=[-1,1,-W,W]
const tier=v=>v>=12?0:v>=4?1:v===3?2:3,SIZE=[[4600,5600],[1350,1750],[600,800],[150,230]],towns=[...vp].sort((a,b)=>b[1]-a[1]||a[0]-b[0])
for(const [id,v] of towns){const R=[78,46,40,36][tier(v)],a=P[id].at,q=[],seen=new Set()   // снять старое пятно
  for(let j=-14;j<=14;j++)for(let i=-14;i<=14;i++){const p=a+j*W+i;if(C0[p]!==254&&!seen.has(p)){seen.add(p);q.push(p)}}
  for(const p of q){C[p]=254;for(const [d] of D8){const n=p+d;if(C0[n]!==254&&!seen.has(n)&&Math.hypot(X(n)-X(a),Y(n)-Y(a))<R){seen.add(n);q.push(n)}}}}
for(let p=0;p<N;p++)if(C[p]!==254)C[p]=styleOf(P[old[p]].st.tag)
const DOWNTOWN={0:15,1:15,2:0,15:1},m2=(z,k)=>((z%k)+k)%k,used=new Set()
const grown=new Map(),core=new Map()
for(const [id,v] of towns){const a=P[id].at,t=tier(v),st=P[id].st,h=noise(id*7,id*3,1,55),[lo,hi]=SIZE[t],isle=comps[comp.get(id)].reduce((s,q)=>s+P[q].n,0),want=Math.round(Math.min(isle*.3,(lo+(hi-lo)*h)*(LOBBY.includes(st.id)&&t===1?1.25:1))),best=new Map([[a,0]]),q=new Heap(),type=styleOf(st.tag);let got=0;q.push(0,a);core.set(id,[])
  const lim=[125,74,46,26][t]
  // ось города: вдоль ближайшей дороги, берега или реки
  let xx=0,yy=0,xy=0;for(let j=-30;j<=30;j++)for(let i=-30;i<=30;i++){const n=a+j*W+i,m=Math.hypot(i,j);if(m<4||m>30||n<W||n>=N-W)continue;const k=road[n]?3:rv[n]<=11?2:isLand(n)&&dSea[n]<9?1:0;if(k){xx+=k*i*i/m/m;yy+=k*j*j/m/m;xy+=k*i*j/m/m}}
  const ang=xx+yy>6?Math.atan2(2*xy,xx-yy)/2:h*Math.PI*3,co=Math.cos(ang),si=Math.sin(ang),str=1.25+.75*noise(id*5,id*11,1,8)
  while(q.size&&got<want){const p=q.pop(),c=q.top;if(c>best.get(p))continue
    if(rv[p]>11&&dRiver[p]>4&&(C[p]===254||p===a)&&!used.has(p)){used.add(p);got++;const f=got/want,u=(X(p)-X(a))*co+(Y(p)-Y(a))*si,w=(Y(p)-Y(a))*co-(X(p)-X(a))*si
      // улицы, парки и редкие окраины; в центре другие здания
      const street=t<2&&(m2(u+2.5*noise(X(p),Y(p),30,5),15)<2.2||m2(w+2.5*noise(X(p),Y(p),30,6),13)<2.2)||t===2&&m2(w,14)<2,park=noise(X(p),Y(p),7,33)>(f<.4?.82:.72),thin=f>.5&&noise(X(p),Y(p),3,61)<(f-.5)*.95
      if(p===a||!street&&!park&&!thin)C[p]=t<2&&f<.3?DOWNTOWN[type]:type;if(f<.5)core.get(id).push(p)}
    for(const [d,l] of D8){const n=p+d;if(!isLand(n)||P[old[n]].st?.tag!==st.tag||comp.get(old[n])!==comp.get(id)||Math.abs(hm[n]-hm[a])>16||Math.hypot(X(n)-X(a),Y(n)-Y(a))>lim)continue
      const ux=X(n)-X(p),uy=Y(n)-Y(p),al=Math.hypot((ux*co+uy*si)/str,(uy*co-ux*si)*str)
      const w=al*(.28+2.6*noise(X(n),Y(n),[13,10,8,5][t],331)**2+.7*noise(X(n),Y(n),4,77)+(dRoad[n]<15?-.28:0)+(dSea[n]<24||dRiver[n]<30?-.16:0)+(rv[n]<=11?2.5:0)),k=c+Math.max(.15,w);if(k<(best.get(n)??1e9)){best.set(n,k);q.push(k,n)}}}
  grown.set(id,got)}
step('города выросли')
// земля под снятыми домами берётся у ближайшего незастроенного места
{const near=new Int32Array(N).fill(-1),q=[];for(let p=W+1;p<N-W-1;p++)if(isLand(p)&&T0[p]!==13&&C[p]===254){let b=0;for(const d of D4)if(C[p+d]!==254||T0[p+d]===13)b=1;if(b){near[p]=p;q.push(p)}}
 for(let i=0;i<q.length;i++){const p=q[i];for(const d of D4){const n=p+d;if(near[n]<0&&isLand(n)&&(T0[n]===13||C[n]!==254)){near[n]=near[p];q.push(n)}}}
 const f='map/terrain/colormap_rgb_cityemissivemask_a.dds',b=read(f),c=Buffer.from(b);assert.equal(b.length,128+N);const at2=p=>128+4*((Y(p)>>1)*(W>>1)+(X(p)>>1)),inCore=new Set();for(const [id,a] of core)if(tier(vp.get(id))<3)a.forEach(p=>inCore.add(p))
 for(let p=0;p<N;p++){if(!isLand(p))continue
   if(C[p]!==254)T[p]=13;else if(T0[p]===13)T[p]=near[p]>=0?T0[near[p]]:0
   if(!(X(p)&1)||!(Y(p)&1))continue;const i=at2(p)
   if(C[p]===254&&C0[p]!==254&&near[p]>=0){const j=at2(near[p]);for(let k=0;k<3;k++)c[i+k]=b[j+k];c[i+3]=0}
   else if(C[p]!==254){const s=near[p]>=0?at2(near[p]):i,g=noise(X(p),Y(p),3,96),m=.62;for(let k=0;k<3;k++)c[i+k]=clamp(Math.round(b[s+k]*(1-m)+[121,128,133][k]*m+(g-.5)*22),0,255)
     c[i+3]=Math.round((inCore.has(p)?165:88)+70*g)}}
 save(f,c)}
ct.flush();tr.flush()
for(const [id,v] of towns)if(tier(v)===1&&P[id].st.cat==='town')P[id].st.cat='large_town'
save('common/state_category/large_town.txt',crlf(['state_categories = {',' large_town = {','  local_building_slots = 24','  color = { 110 200 0 }',' }','}']))
save('map/cities.txt',txt('map/cities.txt').trimEnd()+'\r\n'+crlf(['city_group = {',' color_index = 2',' density = 0.52',...[1,2,3,4].map(i=>` building = { distance = ${i} mesh = { "unciv_city_0${i}_entity" } }`),'}']))

step('города записаны')
// 3. Мелкие провинции
const border=new Set();for(const v of land0)for(const b of G0[v.id].keys())if(P[b].st&&P[b].st.tag!==v.st.tag)border.add(v.id)
const goal=v=>{const hot=border.has(v.id)||LOBBY.includes(v.st.id)||v.size<=60||(vp.get(v.id)??0)>=4||[...G0[v.id].keys()].some(b=>(vp.get(b)??0)>=4)
  return hot?500:v.kind==='desert'||(Y(v.at)<640&&!vp.has(v.id))?1120:v.kind==='mountain'||v.kind==='hills'?690:800}
const parts=(v,s)=>clamp(Math.round(v.n/(goal(v)*s)),1,Math.max(1,Math.floor(v.n/210)))
let lo=.4,hi=2.5;for(let i=0;i<30;i++){const m=(lo+hi)/2;land0.reduce((a,v)=>a+parts(v,m),0)>TARGET?lo=m:hi=m}
const pix=new Map(land0.map(v=>[v.id,[]]));for(let p=0;p<N;p++)pix.get(old[p])?.push(p)
const ids=Uint16Array.from(old),lab=new Int16Array(N).fill(-1),cost=new Float32Array(N),kids=new Map();let next=P.length
const keepAt=new Map();const pin=(id,p)=>{if(old[p]===id)(keepAt.get(id)??keepAt.set(id,[]).get(id)).push(p)}
for(const a of builds){const p=at(a[2],a[4]),id=old[p];if(a[1]==='naval_base_spawn'&&ports.has(id)||a[1]==='supply_node'&&hubs.has(id))pin(id,p)}
function within(id,from,to){const prev=new Map([[from,from]]),q=[from];for(const p of q){if(p===to){const r=[];let c=to;while(c!==from){r.push(c);c=prev.get(c)}return r}for(const d of D4){const n=p+d;if(old[n]===id&&!prev.has(n)){prev.set(n,p);q.push(n)}}}return []}
const maxDepth=(cells,mine)=>{const d=new Map(),q=[];for(const p of cells)if(D4.some(e=>!mine(p+e))){d.set(p,0);q.push(p)}for(const p of q)for(const e of D4)if(mine(p+e)&&!d.has(p+e)){d.set(p+e,d.get(p)+1);q.push(p+e)}return q.at(-1)}
let retry=0
for(const v of land0){const A=pix.get(v.id),mine=p=>old[p]===v.id;let k=parts(v,hi);const root=[v.at,...(keepAt.get(v.id)??[]).flatMap(p=>[p,...within(v.id,v.at,p)])]
  assert(mine(v.at),'точка вне провинции '+v.id)
  for(;k>1;k--){
    const sx=[X(v.at)],sy=[Y(v.at)];while(sx.length<k){let b=A[0],m=-1;for(let i=0;i<A.length;i+=5){const p=A[i];let d=1e9;for(let j=0;j<sx.length;j++)d=Math.min(d,(X(p)-sx[j])**2+(Y(p)-sy[j])**2);d*=.7+.6*noise(X(p),Y(p),7,19);if(d>m){m=d;b=p}}sx.push(X(b));sy.push(Y(b))}
    for(let it=0;it<9;it++){const c=sx.map(()=>[0,0,0]);for(let i=0;i<A.length;i+=3){const p=A[i];let b=0,m=1e9;for(let j=0;j<k;j++){const d=(X(p)-sx[j])**2+(Y(p)-sy[j])**2;if(d<m){m=d;b=j}}c[b][0]+=X(p);c[b][1]+=Y(p);c[b][2]++}
      for(let j=1;j<k;j++)if(c[j][2]){sx[j]=c[j][0]/c[j][2];sy[j]=c[j][1]/c[j][2]}}
    for(const p of A){lab[p]=-1;cost[p]=1e9}const q=new Heap();for(const p of root){cost[p]=0;lab[p]=0;q.push(0,p)}
    for(let j=1;j<k;j++){let b=-1,m=1e9;for(const p of A){const d=(X(p)-sx[j])**2+(Y(p)-sy[j])**2;if(d<m&&lab[p]<0){m=d;b=p}}cost[b]=0;lab[b]=j;q.push(0,b)}
    while(q.size){const p=q.pop(),c=q.top;if(c>cost[p]+1e-3)continue;for(const [d,l] of D8){const n=p+d;if(!mine(n))continue
      const w=c+l*(.7+.75*noise(X(n),Y(n),11,204)+(rv[n]<=11?9:0)+Math.abs(hm[n]-hm[p])*.5);if(w<cost[n]-1e-3){cost[n]=w;lab[n]=lab[p];q.push(w,n)}}}
    const fixed=new Set(root)
    for(let it=0;it<3;it++){const ch=[];for(const p of A){if(lab[p]<0||fixed.has(p))continue;const c={};for(const [d] of D8)if(mine(p+d)&&lab[p+d]>=0)c[lab[p+d]]=(c[lab[p+d]]??0)+1;const b=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];if(b&&b[1]>=5&&+b[0]!==lab[p])ch.push([p,+b[0]])}for(const [p,l] of ch)lab[p]=l}
    // каждый кусок цельный: отрезанные точки отдаются соседу
    for(let round=0;round<4;round++){const seen=new Set(),big=[];for(const p0 of A){if(seen.has(p0)||lab[p0]<0)continue;const l=lab[p0],c=[p0];seen.add(p0);for(const p of c)for(const d of D4)if(mine(p+d)&&lab[p+d]===l&&!seen.has(p+d)){seen.add(p+d);c.push(p+d)}(big[l]??=[]).push(c)}
      let moved=0;for(const a of big){if(!a)continue;a.sort((x,y)=>(y.includes(v.at)-x.includes(v.at))||y.length-x.length);for(const c of a.slice(1)){let to=-1;for(const p of c)for(const d of D4)if(mine(p+d)&&lab[p+d]>=0&&lab[p+d]!==lab[c[0]])to=lab[p+d];if(to>=0){c.forEach(p=>lab[p]=to);moved++}}}if(!moved)break}
    const n=Array(k).fill(0);for(const p of A)n[Math.max(0,lab[p])]++
    const tight=n.some((c,j)=>{if(c<150)return 1;let e=0;for(const p of A)if(Math.max(0,lab[p])===j)for(const d of D4)if(!mine(p+d)||Math.max(0,lab[p+d])!==j)e++;return j&&e*e/c>62})
    if(!tight)break;retry++}
  if(k<2)continue
  const nid=[v.id];for(let j=1;j<k;j++){nid.push(next);P[next]={id:next,type:'land',kind:v.kind,cont:v.cont,st:v.st,parent:v.id,n:0,size:v.size};next++}
  for(const p of A)ids[p]=nid[Math.max(0,lab[p])];kids.set(v.id,nid)}
step('провинции поделены')
// четыре провинции не должны сходиться в одной точке
let cross=0;for(let pass=0;pass<6;pass++){cross=0;for(let p=0;p<N-W;p++){if(!((p+1)%W))continue;const q=[p,p+1,p+W,p+W+1];if(new Set(q.map(a=>ids[a])).size<4)continue;cross++
  L:for(const a of q)for(const b of q)if(a!==b&&old[a]===old[b]&&a!==P[old[a]].at&&!(keepAt.get(old[a])??[]).includes(a)){ids[a]=ids[b];break L}}if(!cross)break}
assert(next<65536);for(const v of P)v.n=0;for(let p=0;p<N;p++)P[ids[p]].n++
const G=graph(ids,P.length),cells=new Map();for(let p=0;p<N;p++)if(P[ids[p]].parent)(cells.get(ids[p])??cells.set(ids[p],[]).get(ids[p])).push(p)
for(const v of P)if(v.parent)v.at=maxDepth(cells.get(v.id),p=>ids[p]===v.id)
{let seed=77;const rnd=()=>(seed=(Math.imul(seed,1103515245)+12345)&0x7fffffff)>>16&255;for(const v of P)if(!v.rgb){let r;do r=[rnd(),rnd(),rnd()];while(byColor.has(r[0]*65536+r[1]*256+r[2])||r[0]+r[1]+r[2]<60);byColor.set(r[0]*65536+r[1]*256+r[2],v.id);v.rgb=r}
 for(let p=0;p<N;p++)if(ids[p]!==old[p]){const r=P[ids[p]].rgb;pv.d[p*3]=r[2];pv.d[p*3+1]=r[1];pv.d[p*3+2]=r[0]}pv.flush()}
for(const v of land0.concat(P.filter(v=>v.parent)))if(v.parent||kids.has(v.id))v.coast=String(seaOf(G,v.id).length>0)
save('map/definition.csv',crlf(P.map(v=>[v.id,...v.rgb,v.type,v.coast,v.kind,v.cont].join(';'))))
const pos=p=>[X(p)+.5,(hm[p]/10).toFixed(1),H-Y(p)-.5]
for(const v of P)if(v.parent)for(let i=0;i<8;i++)stacks.push([v.id,i,...pos(v.at),0,0.5]);save('map/unitstacks.txt',crlf(stacks.map(a=>a.join(';'))))
step('цвета и точки')
// места портов: у каждой прибрежной провинции своё
const has=new Set(builds.filter(a=>a[1]==='naval_base_spawn').map(a=>ids[at(a[2],a[4])])),shore=new Map()
for(let p=W;p<N-W;p++){const v=P[ids[p]];if(!v.st||has.has(v.id))continue;for(const d of D4)if(P[ids[p+d]].type==='sea'){(shore.get(v.id)??shore.set(v.id,[]).get(v.id)).push([p,ids[p+d]]);break}}
for(const [id,a] of shore){const sea=seaOf(G,id)[0][0],c=a.filter(q=>q[1]===sea),m=P[id].at,b=c.sort((q,s)=>Math.hypot(X(q[0])-X(m),Y(q[0])-Y(m))-Math.hypot(X(s[0])-X(m),Y(s[0])-Y(m)))[0];builds.push([P[id].st.id,'naval_base_spawn',...pos(b[0]),0,sea])}
for(const id of newHubs)builds.push([P[id].st.id,'supply_node',...pos(P[id].at),0,0]);save('map/buildings.txt',builds.map(a=>a.join(';')).join('\r\n'))
save('map/supply_nodes.txt',crlf([...hubs].map(p=>'1 '+p)))
step('здания')
// железные дороги идут через новые провинции без прыжков
function route(a,b,ok){const prev=new Map([[a,a]]),dd=new Map([[a,0]]),q=new Heap();q.push(0,a);while(q.size){const c=q.pop(),k=q.top;if(c===b){const r=[b];while(r[0]!==a)r.unshift(prev.get(r[0]));return r}if(k>dd.get(c))continue
  for(const [n,e] of G[c])if(P[n].st&&e>1&&ok(n)){const w=k+Math.hypot(X(P[n].at)-X(P[c].at),Y(P[n].at)-Y(P[c].at));if(w<(dd.get(n)??1e9)){dd.set(n,w);prev.set(n,c);q.push(w,n)}}}}
let jump=0;const outRails=rails.map(r=>{let o=[r[2]];for(let i=3;i<r.length;i++){const a=r[i-1],b=r[i],fam=new Set([a,b].flatMap(x=>kids.get(x)??[x])),t=P[a].st.tag,s=route(a,b,n=>fam.has(n))??route(a,b,n=>P[n].st.tag===t||P[n].st===P[b].st)??route(a,b,()=>true);if(!s){jump++;o.push(b);continue}o.push(...s.slice(1))}
  const u=[];for(const p of o){const i=u.indexOf(p);if(i>=0)u.length=i+1;else u.push(p)}return [r[0],u.length,...u]}).filter(r=>r[1]>1);save('map/railways.txt',crlf(outRails.map(r=>r.join(' '))))
for(const f of fs.readdirSync(path.join(IN,'map/strategicregions')))save('map/strategicregions/'+f,txt('map/strategicregions/'+f).replace(/(provinces\s*=\s*\{)([^}]*)/,(m,a,b)=>a+' '+b.trim().split(/\s+/).flatMap(p=>kids.get(+p)??[p]).join(' ')+' '))
for(const s of S.values()){let t=s.s.replace(/(provinces\s*=\s*\{)[^}]*/,(m,a)=>a+' '+s.pr.flatMap(p=>kids.get(p)??[p]).join(' ')+' ').replace(/(state_category\s*=\s*)\w+/,'$1'+s.cat).replace(/(resources\s*=\s*\{)[^}]*/,(m,a)=>a+' '+Object.entries(s.res).filter(e=>e[1]).map(([k,v])=>k+' = '+v).join(' ')+' ')
  if(s.add.length)t=t.replace(/(\n\s*buildings\s*=\s*\{)/,(m)=>m+s.add.map(a=>'\r\n            '+a).join(''));assert(s.add.every(a=>t.includes(a)));save('history/states/'+s.f,t)}

step('дороги и области')
// 4. Проливы: пеший переход там, где берега совсем рядом
const lb=new Int32Array(N).fill(0),ds=new Uint8Array(N),fr=[];for(let p=W;p<N-W;p++)if(P[ids[p]].st&&D4.some(d=>P[ids[p+d]].type==='sea')){lb[p]=ids[p];fr.push(p)}
for(let i=0;i<fr.length;i++){const p=fr[i];if(ds[p]>16)continue;for(const d of D4){const n=p+d;if(n>=0&&n<N&&P[ids[n]].type==='sea'&&!lb[n]){lb[n]=lb[p];ds[n]=ds[p]+1;fr.push(n)}}}
const root=id=>comp.get(P[id].parent??id),pairs=new Map()
for(let p=W;p<N-W;p++)if(lb[p]&&P[ids[p]].type==='sea')for(const n of [p+1,p+W])if(lb[n]&&P[ids[n]].type==='sea'&&root(lb[p])!==root(lb[n])){const a=lb[p],b=lb[n],s=ids[p];if(!G[a].has(s)||!G[b].has(s))continue;const key=[root(a),root(b)].sort((x,y)=>x-y).join(),d=ds[p]+ds[n];if(d<(pairs.get(key)?.d??99))pairs.set(key,{a,b,s,d})}
const straits=[...pairs.values()].sort((a,b)=>a.d-b.d).slice(0,15)
save('map/adjacencies.csv',crlf(['From;To;Type;Through;start_x;start_y;stop_x;stop_y;adjacency_rule_name;Comment',...straits.map((s,i)=>[s.a,s.b,'sea',s.s,-1,-1,-1,-1,'','PACT '+(i+1)].join(';')),'-1;-1;;-1;-1;-1;-1;-1;-1']))
const med=a=>a.sort((x,y)=>x-y)[a.length>>1],nl=P.filter(v=>v.st)
console.log(JSON.stringify({ports:newPorts.length,hubs:newHubs.length,land:nl.length,scale:+hi.toFixed(2),retry,cross,jump,smallest:nl.map(v=>v.n).sort((a,b)=>a-b).slice(0,8),newSmall:nl.filter(v=>v.parent&&v.n<150).length,median:med(nl.map(v=>v.n)),
  towns:[0,1,2,3].map(t=>med(towns.filter(e=>tier(e[1])===t).map(e=>grown.get(e[0])))),res:Object.fromEntries(Object.keys(was).map(t=>[t,was[t]+'>'+total(t)])),straits:straits.map(s=>`${P[s.a].st.id}(${P[s.a].st.tag})-${P[s.b].st.id}(${P[s.b].st.tag}) ${s.d}`)},null,1))
