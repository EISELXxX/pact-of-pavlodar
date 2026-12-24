'use strict'
// Campaign cartography. Work from a frozen input, publish only verified layers.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict')
const {noise,clamp}=require('./world-geography.cjs')
const {PNG}=require('pngjs')
const dir=path.join(__dirname,'campaign-user/mod/pact_nations')
const root=path.join(__dirname,'living-atlas'), input=path.join(root,'original'), out=path.join(root,'release')
const read=f=>fs.readFileSync(path.join(input,f)), txt=f=>read(f).toString('utf8')
const write=(base,f,b)=>{const file=path.join(base,f);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,b)}
const files=new Map(), save=(f,b)=>files.set(f,Buffer.from(b))
const list=f=>fs.readdirSync(path.join(input,f)).filter(x=>x.endsWith('.txt')).sort()
const report={}
if(!fs.existsSync(path.join(input,'ready'))){
  for(const f of ['map','history/states','localisation','descriptor.mod'])
    fs.cpSync(path.join(dir,f),path.join(input,f),{recursive:true})
  fs.copyFileSync(dir+'.mod',path.join(input,'outer.mod'))
  fs.copyFileSync(path.join(__dirname,'scenic-user/countries.json'),path.join(input,'countries.json'))
  write(input,'ready','Original campaign before cartography update\n')
}
const {width:W,height:H,countries}=JSON.parse(txt('countries.json').replace(/^\uFEFF/,''))
const N=W*H, original=countries.flatMap(c=>c.locations), index=(x,y)=>y*W+x
function raster(name){
 const file='map/'+name+'.bmp',b=read(file),w=b.readInt32LE(18),h=b.readInt32LE(22),k=b.readUInt16LE(28)/8,o=b.readUInt32LE(10),stride=(w*k+3)&~3
 const data=Buffer.alloc(w*h*k)
 for(let y=0;y<h;y++)b.copy(data,y*w*k,o+(h-1-y)*stride,o+(h-1-y)*stride+w*k)
 return {w,h,k,data,flush(){for(let y=0;y<h;y++)data.copy(b,o+(h-1-y)*stride,y*w*k,(y+1)*w*k);save(file,b)}}
}
const bm=Object.fromEntries(['heightmap','cities','rivers','terrain','trees','world_normal'].map(n=>[n,raster(n)]))
const {heightmap:{data:z},cities:{data:city},rivers:{data:r},terrain:{data:t},trees,world_normal:normal}=bm
for(const a of [z,city,r,t])assert.equal(a.length,N)
const z0=Buffer.from(z),t0=Buffer.from(t),r0=Buffer.from(r)
const ids=new Uint16Array(N),land=Buffer.alloc(N),P=[],colors=new Map()
const lines=f=>txt('map/'+f+'.txt').trim().split(/\r?\n/).map(l=>l.split(';'))
const stacks=lines('unitstacks'),buildings=lines('buildings')
for(const row of txt('map/definition.csv').trim().split(/\r?\n/)){
 const [n,R,G,B,type,coast,kind]=row.split(';'),id=+n
 P[id]={id,type,kind,coast:coast==='true',edges:new Map(),rail:new Set()}
 colors.set(R*65536+G*256+(+B),id)
}
const pix=raster('provinces').data
for(let p=0;p<N;p++){
 const id=colors.get(pix.readUIntLE(p*3,3))
 assert.ok(id!==undefined)
 ids[p]=id;land[p]=+(P[id].type==='land')
}
const atRow=a=>index(Math.floor(+a[2]),H-1-Math.floor(+a[4]))
for(const a of stacks)if(+a[1]===0){
 const p=atRow(a),v=P[+a[0]]
 Object.assign(v,{p,x:p%W,y:Math.floor(p/W)})
}
const states=[],vps=new Set()
for(const f of list('history/states')){
 const file='history/states/'+f, s=txt(file), tag=s.match(/\bowner\s*=\s*(\w+)/)[1], id=+s.match(/\bid\s*=\s*(\d+)/)[1]
 const group=s.match(/\bprovinces\s*=\s*\{([^}]+)\}/)[1].trim().split(/\s+/).map(n=>P[+n])
 const state={file,s,id,tag,group,count:0}
 states.push(state)
 for(const v of group){v.state=state;v.tag=tag;assert.equal(ids[v.p],v.id)}
 for(const m of s.matchAll(/victory_points\s*=\s*\{\s*(\d+)\s+(\d+)/g)){vps.add(+m[1]);state.count++}
}
const L=P.filter(v=>v?.state)
function edge(a,b){
 if(a===b||!P[b]?.state)return
 for(const [i,j] of [[a,b],[b,a]])P[i].edges.set(j,(P[i].edges.get(j)||0)+1)
}
for(let p=W;p<N;p++)if(land[p]){
 if(p%W)edge(ids[p],ids[p-1])
 edge(ids[p],ids[p-W])
}
function distance(mask){
 // 8-way chamfer, capped so far-off areas don't overflow.
 const d=new Uint16Array(N).fill(30000)
 for(let p=W+1;p<N-W-1;p++)d[p]=mask(p)?0:Math.min(d[p-1]+3,d[p-W]+3,d[p-W-1]+4,d[p-W+1]+4)
 for(let p=N-W-2;p>W;p--)d[p]=Math.min(d[p],d[p+1]+3,d[p+W]+3,d[p+W+1]+4,d[p+W-1]+4)
 return d
}
const coast=distance(p=>!land[p]),shelf=distance(p=>land[p])
const D=[1,-1,W,-W]
function drainage(){
 // Multi-source least-cost drainage. Follow shallow ravines towards open water.
 const prev=new Int32Array(N).fill(-1),score=new Uint32Array(N).fill(0xffffffff)
 const weight=Buffer.alloc(N), blocks=Buffer.alloc(N)
 const buckets=[],sources=[]
 function push(p,c,a){prev[p]=a;score[p]=c;(buckets[c]??=[]).push(p)}
 for(let p=0;p<N;p++)if(r[p]<=11){
   if(r[p]===2)r[p]=3
   blocks[p]=1;for(const d of D)blocks[p+d]=1
 }
 for(let p=W;p<N-W;p++)if(land[p]&&!blocks[p]){
   const x=p%W,y=p/W|0
   weight[p]=4+Math.floor(noise(x,y,16,829)*16+noise(x,y,6,30)*9)+(city[p]!==254?60:0)
   if(coast[p]===3)push(p,0,0)
   if(coast[p]>174&&x%9===0&&y%9===0&&city[p]===254)
    sources.push({p,k:Math.min(270,coast[p]/3)+Math.min(55,z[p]-97)*2+noise(x,y,21,58)*60})
 }
 for(let i=0;i<buckets.length;i++){
   if(!buckets[i])continue
   for(const p of buckets[i])if(score[p]===i)for(const d of D){
     const q=p+d
     if(!weight[q])continue
     const cost=i+weight[p]+weight[q]+Math.max(0,z[p]-z[q])*32
     if(cost<score[q])push(q,cost,p)
   }
   buckets[i]=null
 }
 const channels=[]
 for(const {p} of sources.sort((a,b)=>b.k-a.k)){
   if(channels.length>=115)break
   if(blocks[p]||prev[p]<0)continue
   const path=[]
   let a=p
   while(a>0&&!blocks[a]){path.push(a);a=prev[a]}
   if(a!==0||path.length<82)continue
   // Remove shortcuts round bends to keep a simple 4-connected 1px course.
   const pos=new Map(path.map((p,i)=>[p,i])),course=[]
   for(let i=0;i<path.length;){
     const q=path[i];course.push(q)
     i=Math.max(i+1,...D.map(d=>pos.get(q+d)??0))
   }
   if(course.length<80)continue
   channels.push(course)
   for(const [i,q] of course.entries()){
     r[q]=i?3+Math.floor(Math.min(4,course.length/68)*i/course.length):0
     if(i%5===0||i===course.length-1)for(let dy=-29;dy<=29;dy++){
       const w=Math.floor(Math.sqrt(841-dy*dy))
       blocks.fill(1,Math.max(0,q+dy*W-w),Math.min(N,q+dy*W+w+1))
     }
   }
 }
 for(const c of channels)for(const [i,p] of c.entries()){
   assert.equal(D.filter(d=>r[p+d]<=11).length,i===0||i===c.length-1?1:2)
   assert(land[p]&&r0[p]>11)
 }
 report.newRivers=channels.length
 report.riverSources=[r0,r].map(a=>a.reduce((s,n)=>s+(n===0),0))
 console.log('Реки',report.riverSources)
}
drainage()
// Give long runs broad bends, keeping source and mouth fixed.
// The existing tracing helper reads a row-major array through this adapter.
const types=P.map(v=>v?.state?1:0)
const winding=require('./nation-river-detail.cjs').polishRivers
const riverBuffer=Buffer.from(r)
const bends=winding({rivers:{buffer:riverBuffer,at:index},ids,type:types,width:W,height:H})
// Reuse only the new path geometry. Recompute widths monotonically and
// keep the previous channel if smoothing introduced a branch or loop.
function restoreWidths(){
 const seen=new Set()
 for(let p=0;p<N;p++)if(riverBuffer[p]===0){
   const path=[p];seen.add(p)
   for(;;){
     const current=path.at(-1),next=D.map(d=>current+d).filter(a=>riverBuffer[a]<=11&&!seen.has(a))
     if(next.length>1)return false
     if(!next.length)break
     path.push(next[0]);seen.add(next[0])
   }
   if(path.length<3)return false
   for(let j=1;j<path.length;j++)riverBuffer[path[j]]=3+Math.floor(Math.min(5,path.length/63)*j/path.length)
 }
 for(let p=0;p<N;p++)if(riverBuffer[p]<=11&&(!seen.has(p)||!land[p]))return false
 return true
}
report.bends=restoreWidths()?bends.softenedRivers:0
if(report.bends)riverBuffer.copy(r)
const river=distance(p=>r[p]<=11)
const apart=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const rails=txt('map/railways.txt').trim().split(/\r?\n/).map(l=>l.trim().split(/\s+/).map(Number))
const railCount=rails.length,segments=[],links=new Set()
const key=(a,b)=>Math.min(a,b)*65536+Math.max(a,b)
function register(line,added){
 const [lv,len,...nodes]=line
 assert.equal(nodes.length,len)
 assert(lv>=1&&lv<=5&&len>=2)
 for(let j=1;j<len;j++){
   const a=P[nodes[j-1]],b=P[nodes[j]]
   if(added){assert(a.edges.has(b.id));assert(!links.has(key(a.id,b.id)))}
   links.add(key(a.id,b.id));a.rail.add(b.id);b.rail.add(a.id)
   segments.push({a,b,lv,added})
 }
}
for(const row of rails)register(row,false)
report.oldEdges=links.size
const hubs=new Set(txt('map/supply_nodes.txt').trim().split(/\r?\n/).map(l=>+l.trim().split(/\s+/).at(-1)))
const oldHubs=hubs.size
const locations=original.map(c=>({...c})),used=new Set(locations.map(c=>c.name))
for(const v of L)v.near=Infinity
function mark(v){for(const a of L)a.near=Math.min(a.near,apart(a,v))}
for(const id of vps)mark(P[id])
const names=require('./living-towns.cjs')
const abc='абвгдеёжзийклмнопрстуфхцчшщъыьэюя',latin="a b v g d e yo zh z i y k l m n o p r s t u f kh ts ch sh shch _ y _ e yu ya".split(' ')
function translit(s){return [...s].map(c=>{let k=abc.indexOf(c.toLowerCase());if(k<0)return c;const l=latin[k];return l==='_'?'':c===c.toUpperCase()?l[0].toUpperCase()+l.slice(1):l}).join('')}
const added=[]
for(const {tag} of countries){
 const own=L.filter(a=>a.tag===tag)
 for(const name of names[tag].split('|')){
   if(used.has(name))continue
   let best=-Infinity,v
   for(const a of own){
     if(a.near<42||vps.has(a.id)||river[a.p]<9||coast[a.p]<12)continue
     const k=Math.min(175,a.near)+(a.state.count===0?125:0)+Math.min(33,1850/(river[a.p]+20))+(a.rail.size?17:0)-(a.kind==='mountain'?36:0)
     if(k>best){v=a;best=k}
   }
   if(!v)break
   const c={province:v.id,x:v.x,y:v.y,state:v.state.id,tag,name,en:translit(name),role:'town',points:v.rail.size>=3?2:1}
   added.push(c);locations.push(c);vps.add(v.id);used.add(name);mark(v)
   v.state.count++
   v.state.s=v.state.s.replace(/\bhistory\s*=\s*\{/,m=>m+'\n        victory_points = { '+v.id+' '+c.points+' }')
 }
}
report.places=[original.length,locations.length]
report.namedStates=states.filter(s=>s.count).length
for(const lang of ['russian','english']){
 const strings=added.map(c=>' VICTORY_POINTS_'+c.province+':0 "'+(lang==='russian'?c.name:c.en)+'"')
 save('localisation/'+lang+'/replace/pact_living_l_'+lang+'.yml','\ufeffl_'+lang+':\r\n'+strings.join('\r\n')+'\r\n')
}
// Freight feeders, alternate routes into large cities, customs crossings.
function route(start,goal,allow,limit=14){
 const queue=[{v:start,path:[start.id],cost:0}],seen=new Set()
 while(queue.length){
   queue.sort((a,b)=>b.cost-a.cost)
   const {v,path,cost}=queue.pop()
   if(seen.has(v.id))continue
   seen.add(v.id)
   if(goal(v)&&path.length>1)return path
   if(path.length>limit)continue
   for(const [id,w] of v.edges){
     const a=P[id]
     if(w<3||seen.has(id)||!allow(a)||v.rail.has(id))continue
     const steep=a.kind==='mountain'?1.9:a.kind==='hills'?1.26:1
     queue.push({v:a,path:[...path,id],cost:cost+8+apart(v,a)*steep*(w<9?1.5:1)})
   }
 }
}
function rail(nodes,lv){
 const row=[lv,nodes.length,...nodes];register(row,true);rails.push(row)
}
const linked=a=>a.rail.size>0
for(const id of new Set([...hubs,...locations.map(c=>c.province)])){
 const v=P[id]
 if(!v?.state||linked(v))continue
 const path=route(v,linked,a=>a.tag===v.tag)
 if(path)rail(path,hubs.has(id)?2:1)
}
for(const c of locations.filter(c=>c.role!=='town').sort((a,b)=>b.points-a.points)){
 const v=P[c.province]
 if(!linked(v)||v.rail.size>=(c.role==='capital'?4:2))continue
 const targets=L.filter(a=>a.tag===v.tag&&a!==v&&linked(a)&&apart(a,v)>79&&apart(a,v)<225)
 const dest=new Set(targets.map(a=>a.id))
 const path=route(v,a=>dest.has(a.id),a=>a.tag===v.tag&&(!linked(a)||dest.has(a.id)),5)
 if(path)rail(path,c.role==='capital'?3:1)
}
const borders=new Map()
for(const v of L)for(const [id,w] of v.edges){
 const a=P[id]
 if(w<5||v.tag>=a.tag)continue
 const k=v.tag+'-'+a.tag
 if(!borders.has(k))borders.set(k,[])
 const branch=b=>linked(b)?[b.id]:route(b,linked,n=>n.tag===b.tag,8)
 const l=branch(v),right=branch(a)
 if(!l||!right)continue
 borders.get(k).push({v,a,n:l.length+right.length+4/Math.sqrt(w)+(v.kind==='mountain'||a.kind==='mountain'?3:0)})
}
const crossings=[]
for(const [pair,opts] of borders){
 const chosen=[]
 for(const {v,a} of opts.sort((a,b)=>a.n-b.n)){
   if(chosen.some(b=>apart(v,b)<195)||chosen.length>=3)continue
   const branch=b=>linked(b)?[b.id]:route(b,linked,n=>n.tag===b.tag,8)
   const l=branch(v),right=branch(a)
   if(!l||!right||v.rail.has(a.id))continue
   rail([...l.reverse(),...right],chosen.length?1:2)
   chosen.push(v);crossings.push({pair,from:v.id,to:a.id})
 }
}
report.crossings=crossings.length
report.edges=links.size
report.lines=[railCount,rails.length]
report.railCities=locations.filter(c=>linked(P[c.province])).length
save('map/railways.txt',rails.map(l=>l.join(' ')).join('\r\n')+'\r\n')
const air=s=>/\bair_base\s*=\s*[1-9]/.test(s.s)
report.oldAirfields=states.filter(air).length
const airfields=states.filter(air).map(s=>s.group[0])
const hasHub=new Set(buildings.filter(a=>a[1]==='supply_node').map(a=>+a[0]))
function point(v,kind,dx,dy){
 for(const [x,y] of [[v.x+dx,v.y+dy],[v.x-dx,v.y-dy],[v.x+dy,v.y-dx],[v.x,v.y]]){
   const p=index(x,y)
   if(ids[p]===v.id&&r[p]>11)return [v.state.id,kind,x+.5,z[p]/10,H-y-.5,0,0].map(String)
 }
}
for(const c of countries){
 const opts=locations.filter(a=>a.tag===c.tag).map(a=>P[a.province]).filter(linked)
 let n=0,m=0
 for(const v of opts.sort((a,b)=>b.rail.size-a.rail.size)){
   const s=v.state
   if(n<3&&!air(s)&&airfields.every(a=>apart(a,v)>132)&&v.kind!=='mountain'){
     const i=buildings.findIndex(a=>a[1]==='air_base'&&+a[0]===s.id)
     const row=point(v,'air_base',14,-11)
     if(i>=0&&row&&/\bbuildings\s*=\s*\{/.test(s.s)){
       s.s=s.s.replace(/\bbuildings\s*=\s*\{/,a=>a+'\n            air_base = 1')
       buildings[i]=row;airfields.push(v);n++
     }
   }
   if(m<3&&v.rail.size>=2&&!hasHub.has(s.id)&&[...hubs].every(id=>apart(P[id],v)>100)){
     const row=point(v,'supply_node',-6,4)
     if(row){buildings.push(row);hasHub.add(s.id);hubs.add(v.id);m++}
   }
 }
}
report.airfields=states.filter(air).length
report.hubs=[oldHubs,hubs.size]
save('map/supply_nodes.txt',[...hubs].map(n=>'1 '+n).join('\r\n')+'\r\n')
for(const s of states)if(s.s!==txt(s.file))save(s.file,s.s)
// Climate follows coast, altitude and season. Keep calendar and temperature ranges.
let periods=0
for(const f of list('map/strategicregions')){
 const file='map/strategicregions/'+f,src=txt(file)
 const units=src.match(/\bprovinces\s*=\s*\{([^}]+)\}/)[1].trim().split(/\s+/).map(n=>P[+n]).filter(v=>v?.state)
 if(!units.length)continue
 const dry=units.filter(a=>a.kind==='desert').length/units.length
 const wet=units.filter(a=>coast[a.p]<180||river[a.p]<90).length/units.length
 const s=src.replace(/(between\s*=\s*\{\s*0\.(\d+)[^}]+\}\s*temperature\s*=\s*\{\s*(-?[\d.]+)\s+(-?[\d.]+)\s*\})\s*no_phenomenon\s*=[^}]+(?=\})/g,(all,head,m,a,b)=>{
   const mean=(+a+ +b)/2, change=Math.sin(+m*Math.PI/6)**2
   const total=Math.round(110+90*wet+65*change-55*dry)
   const severe=Math.round(total*(mean< -8?.20:mean>20?.26:.14))
   const props=mean<=0?{snow:total-severe,blizzard:severe}:dry>.5&&mean>16?{rain_light:total-severe,sandstorm:severe}:{rain_light:total-severe,rain_heavy:severe}
   periods++
   return head+'\n'+Object.entries({no_phenomenon:1000-total,...props}).map(([k,v])=>'      '+k+' = '+(v/1000).toFixed(3)).join('\n')+'\n    '
 })
 if(s!==src)save(file,s)
}
report.periods=periods
console.log(report)

// Index country-specific architecture, cut access lanes, then grow suburbs along the tracks.
const road=Buffer.alloc(N),lights=Buffer.alloc(N),sites=Buffer.alloc(N),city0=Buffer.from(city)
const style=tag=>['QDV','QAB','QNR','QAR','QIM','QMD'].includes(tag)?0:['QDN','QMK','QRS'].includes(tag)?1:15
function trace(a,b,level){
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1
 for(let i=0;i<=Math.ceil(1.8*len);i++){
   const f=i/Math.ceil(1.8*len)
   const bend=Math.sin(f*Math.PI)*(noise(a.x+f*dx,a.y+f*dy,26,72)-.5)*Math.min(14,len*.24)
   const p=index(Math.round(a.x+dx*f-dy/len*bend),Math.round(a.y+dy*f+dx/len*bend))
   if(land[p])road[p]=Math.max(road[p],level)
 }
}
for(const {a,b} of segments)trace(a,b,2)
const rural=[]
for(const v of L){
 if(vps.has(v.id)||v.near<30||coast[v.p]<10||r[v.p]<=11||z[v.p]>150)continue
 if(linked(v)||river[v.p]<72||v.coast||noise(v.x,v.y,27,31)>.68){
   rural.push({province:v.id,tag:v.tag,x:v.x,y:v.y,role:linked(v)?'station':'village'})
 }
}
for(const a of L){
 const choices=[...a.edges].map(([id,w])=>({v:P[id],w})).filter(({v,w})=>v.tag===a.tag&&w>=6&&!a.rail.has(v.id)&&v.id>a.id)
 choices.sort((q,s)=>apart(a,q.v)-apart(a,s.v))
 for(const {v} of choices.slice(0,vps.has(a.id)?3:linked(a)?2:1))trace(a,v,1)
}
const corridors=distance(p=>road[p]!==0)
const rows=[...locations,...rural]
for(const c of rows){
 const a=P[c.province],ctr=c.role==='port'?c:a
 const radius={capital:32,port:14,city:c.points>=5?16:10,town:8,station:5,village:3.6}[c.role]
 const neighbor=P[[...a.rail][0]]??P[[...a.edges.keys()][0]]
 const angle=neighbor?Math.atan2(neighbor.y-ctr.y,neighbor.x-ctr.x):a.id
 const co=Math.cos(angle),si=Math.sin(angle)
 if(c.role==='port')trace(a,ctr,2)
 const reach=Math.ceil(radius*2.1),type=style(a.tag)
 if(land[index(ctr.x,ctr.y)])sites[index(ctr.x,ctr.y)]=1
 for(let j=-reach;j<=reach;j++)for(let i=-reach;i<=reach;i++){
   const x=ctr.x+i,y=ctr.y+j,p=index(x,y)
   if(!land[p]||P[ids[p]].tag!==a.tag||river[p]<5||Math.abs(z[p]-z[a.p])>14)continue
   const u=i*co+j*si,v=j*co-i*si
   const dist=Math.hypot(u*.77,v*1.26)
   const lot=noise(x,y,4,33),block=noise(x,y,9,331)
   const belt=Math.min(1,corridors[p]/19)
   const extent=radius*(.68+.52*block+.22*lot+.38*(1-belt))
   if(dist>extent)continue
   const avenue=(radius>=10&&Math.abs(v)<1.35)||(radius>=15&&Math.abs(u-5)<1.22)
   if(avenue||(block<.19&&dist>radius*.44)){
      if(t[p]===13){city[p]=254;t[p]=0}
      continue
   }
   if(dist>extent*.67&&lot<.35)continue
   city[p]=type;t[p]=13
   lights[p]=Math.round((.42+.58*lot)*(radius>=14?220:radius>=7?162:89))
 }
}
const town=distance(p=>sites[p]!==0)
report.hamlets=rural.length
report.urban=[city0,city].map(a=>a.reduce((s,n)=>s+(n!==254),0))
const forest=new Set([1,4,21]),rock=new Set([6,16])
const palette={
 0:[138,154,99],1:[63,101,90],3:[124,140,96],4:[73,115,79],5:[180,161,104],
 6:[129,122,114],7:[203,174,122],9:[98,131,114],13:[133,128,121],16:[214,221,221],
 17:[134,137,98],19:[145,159,146],21:[70,122,76]
}
const shade=new Float32Array(N),cult=Buffer.alloc(N)
let changed=0
for(let p=W*2;p<N-2*W;p++){
 if(!land[p])continue
 const x=p%W,y=p/W|0,base=t0[p],cold=y<820
 const bank=clamp(1-river[p]/65,0,1),pass=clamp(1-corridors[p]/36,0,1)
 const proximity=clamp(1-town[p]/164,0,1),beach=clamp(1-coast[p]/42,0,1)
 const small=noise(x,y,6,311),warp=25*(noise(x,y,38,50)-.5)
 const mid=noise(x+warp,y-warp,23,23),large=noise(x+warp,y,68,12)
 const patch=.47*mid+.34*large+.19*small
 const arid=base===7||base===5
 const farm=clamp(.8*proximity+.57*bank+.37*pass+patch*.47-.20,0,1)
 const high=rock.has(base),ridge=base===17
 const slope=clamp((z0[p]-116)/41,0,1)
 const near=river[p]/3
 if(t[p]!==13){
   if(high){
     if(base===6&&z0[p]>161+mid*19)t[p]=16
     if(bank>.45||pass>.69)t[p]=17
   }else if(near<5+mid*6){
     t[p]=base===9&&patch>.53?9:patch>.59&&pass<.4?(cold?1:4):0
   }else if(base===9){
     if(patch<.34||farm>.71)t[p]=0
   }else if(forest.has(base)){
     if(patch<.38+.28*farm+.08*pass)t[p]=ridge?17:cold&&y<620?19:0
   }else if(ridge){
     if(patch>.59+.13*pass)t[p]=cold?1:4
     else if(patch<.35+.28*farm)t[p]=y>1660&&bank<.3?5:0
   }else if(arid){
     if(base===7&&patch>.52-farm*.24)t[p]=5
     if(farm>.50||patch>.67)t[p]=patch>.72&&base!==7?4:0
     if(patch<.28&&farm<.23&&base===5)t[p]=17
   }else if(patch>.615+farm*.13)t[p]=cold?1:4
   else if(base===0&&patch<.29&&farm<.32)t[p]=17
   if(pass>.8&&forest.has(t[p]))t[p]=0
   if((t[p]===0||t[p]===5)&&base!==19&&farm>.2) cult[p]=Math.round(255*farm)
 }
 if(r[p]<=11){city[p]=254;lights[p]=0;t[p]=base===9?9:0}
 if(t[p]!==base)changed++
 // Relief follows the mountains and is pinched down to valleys and rail passes.
 const crest=1-Math.abs(2*noise(.55*x+warp,1.25*y+.44*x,20,408)-1)
 const magnitude=high?14:ridge?7:base===7?2:3
 const relief=(crest-.48)*magnitude+(small-.5)*magnitude*.42+(large-.5)*4
 const cut=Math.max(bank*bank*.62,pass*pass*.21)
 const dz=relief*(1-proximity*.73)*(1-bank)*(1-beach)-Math.max(0,z0[p]-102)*cut
 z[p]=Math.round(clamp(z0[p]+dz,Math.min(z0[p],98),241))
 shade[p]=(small-.5)*8+(mid-.5)*12+(large-.5)*14+(crest-.5)*(ridge||high?12:3)-bank*5+beach*9
}
report.surfaceChanges=changed
for(let y=0;y<trees.h;y++)for(let x=0;x<trees.w;x++){
 const p=index(Math.floor((x+.5)*W/trees.w),Math.floor((y+.5)*H/trees.h)),i=y*trees.w+x
 const cluster=noise(x,y,4,28)*.68+noise(x,y,1,107)*.32
 const edge=t[p]===0&&cluster>.71&&!cult[p]&&town[p]>30
 trees.data[i]=(!land[p]||river[p]<6||corridors[p]<7||t[p]===13)?0:
  forest.has(t[p])&&cluster>.19||edge?(t[p]===21?28:t[p]===1||p/W<730?3:6):0
}
for(let y=1;y<normal.h-1;y++)for(let x=1;x<normal.w-1;x++){
 const p=index(2*x+1,2*y+1),i=3*(y*normal.w+x)
 if(!land[p])continue
 const dx=z[p-2]-z[p+2],dy=z[p-2*W]-z[p+2*W],inv=127/Math.sqrt(dx*dx+dy*dy+34*34)
 normal.data[i]=Math.round(128+34*inv);normal.data[i+1]=Math.round(128+dy*inv);normal.data[i+2]=Math.round(128+dx*inv)
}
for(const [k,arr] of [['buildings',buildings],['unitstacks',stacks]]){
 for(const a of arr){
   const p=atRow(a)
   if(z[p]!==z0[p])a[3]=((+a[3])+(z[p]-z0[p])/10).toFixed(1)
 }
 save('map/'+k+'.txt',arr.map(a=>a.join(';')).join('\r\n'))
}
for(const b of Object.values(bm))b.flush()
const weather=lines('weatherpositions')
for(const a of weather){
 const p=index(Math.floor(+a[1]),H-1-Math.floor(+a[3]))
 if(land[p]&&z[p]!==z0[p])a[2]=((+a[2])+(z[p]-z0[p])/10).toFixed(1)
}
save('map/weatherpositions.txt',weather.map(a=>a.join(';')).join('\r\n')+'\r\n')

// Half-resolution colour maps use BGRA, with city emission in the fourth channel.
const file='map/terrain/colormap_rgb_cityemissivemask_a.dds',base=read(file),color=Buffer.from(base)
const byte=v=>Math.round(clamp(v,0,255))
assert.equal(base.length,128+N)
for(let y=1;y<H;y+=2)for(let x=1;x<W;x+=2){
 const p=index(x,y),i=128+4*((y>>1)*(W>>1)+(x>>1))
 if(!land[p])continue
 const terrain=t[p],bank=clamp(1-river[p]/86,0,1),near=clamp(1-coast[p]/32,0,1)
 const light=lights[p],lane=corridors[p],grain=noise(x,y,2,96)
 const field=cult[p]/255,texture=palette[terrain]||palette[0]
 // Narrow tilled strips turn with the grain of neighbouring valleys.
 const wa=noise(x,y,92,44)*1.65-.83
 const u=(x+wa*24+y*.42)/8,v=(y-x*.42+wa*11)/13
 const plot=noise(Math.floor(u),Math.floor(v),1,285)
 const hedgerow=u-Math.floor(u)<.11||v-Math.floor(v)<.07
 const tint=plot<.33?[166,148,90]:plot<.63?[128,149,88]:[191,170,114]
 const blend=clamp(.57*field,0,.68)
 const wood=forest.has(terrain)
 const sun=shade[p]+(grain-.5)*7-(hedgerow?field*18:0)
 const access=lane<=4&&river[p]>4&&!wood&&!rock.has(terrain)&&terrain!==13?(lane===0?.42:.19):0
 for(let j=0;j<3;j++){
   const k=i+2-j
   let val=texture[j]*(1-blend)+tint[j]*blend
   if(!rock.has(terrain)&&terrain!==13&&!wood){
     val+=bank*([96,142,99][j]-val)*.69
     val+=near*([181,169,128][j]-val)*.60
   }
   if(terrain===13)val+=20*(plot-.5)
   const mix=terrain!==t0[p]?.85:.64
   const ground=base[k]*(1-mix)+val*mix+sun
   color[k]=byte(ground*(1-access)+[182,164,127][j]*access)
 }
 color[i+3]=terrain===13?Math.max(base[i+3],light,65):0
}
save(file,color)
const water=[]
for(let layer=0;layer<3;layer++){
 const f='map/terrain/colormap_water_'+layer+'.dds',b=read(f),step=2**(layer+1)
 const w=b.readUInt32LE(16),h=b.readUInt32LE(12)
 assert.equal(w*h*4+128,b.length)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const X=x*step+(step>>1),Y=y*step+(step>>1),p=index(X,Y),i=128+4*(y*w+x)
   if(land[p])continue
   const shoal=clamp(1-shelf[p]/(160+noise(X,Y,50,23)*158),0,1)
   const foam=clamp(1-shelf[p]/26,0,1),silt=clamp(1-river[p]/72,0,1)
   const cold=clamp((990-Y)/840,0,1),lake=P[ids[p]].type==='lake'
   const weight=clamp(.78*shoal*shoal+(lake?.19:0),0,.95)
   const target=[129+foam*14,122+foam*21-cold*14,46+cold*30+foam*28+silt*40]
   for(let k=0;k<3;k++)b[i+k]=byte(b[i+k]*(1-weight)+weight*target[k])
 }
 if(layer===0)water.push(read(f),b)
 save(f,b)
}
console.log('География',report)

// Draw a static inspection sheet from the same raster data, without changing the game UI.
function atlas(){
 const {Resvg}=require('@resvg/resvg-js')
 const map=(X,Y,w,h,scale,after)=>{
   const png=new PNG({width:w,height:h}),b=after?color:base,alt=after?z:z0,stream=after?r:r0,house=after?city:city0
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     const x=Math.floor(X+i/scale),y=Math.floor(Y+j/scale),p=index(x,y)
     if(x<0||y<0||x>=W||y>=H)continue
     const k=128+4*((y>>1)*(W>>1)+(x>>1)),dst=4*(j*w+i)
     const buf=land[p]?b:water[+after]
     const hill=land[p]?clamp(((alt[p-2]-alt[p+2])*.7+(alt[p-2*W]-alt[p+2*W])*.55)*3.7,-46,47):0
     for(let n=0;n<3;n++){
       let v=buf[k+2-n]+hill
       if(land[p]&&house[p]!==254)v=.65*v+.35*[212,191,161][n]
       if(stream[p]<=11||stream[p+1]<=11||stream[p+W]<=11)v=[61,129,162][n]
       if(land[p]&&land[p+1]&&P[ids[p]].tag!==P[ids[p+1]].tag)v=[239,218,160][n]
       png.data[dst+n]=byte(v)
     }
     png.data[dst+3]=255
   }
   const x=a=>Math.round((a.x-X)*scale),y=a=>Math.round((a.y-Y)*scale)
   const inside=a=>x(a)>=0&&x(a)<w&&y(a)>=0&&y(a)<h
   let svg='<image width="'+w+'" height="'+h+'" href="data:image/png;base64,'+PNG.sync.write(png).toString('base64')+'"/>'
   let lines=''
   for(const {a,b,added} of segments)if((!added||after)&&(inside(a)||inside(b)))lines+='M'+x(a)+' '+y(a)+'L'+x(b)+' '+y(b)
   svg+='<path d="'+lines+'" fill="none" stroke="#27251e" stroke-opacity=".85" stroke-width="'+(scale<1?1.1:2.6)+'"/><path d="'+lines+'" fill="none" stroke="#f1d7a0" stroke-width="'+(scale<1?.5:1.1)+'" stroke-dasharray="3 3"/>'
   const boxes=[]
   for(const a of (after?locations:original).slice().sort((a,b)=>b.points-a.points))if(inside(a)){
     const big=a.role==='capital',sz=(big?6:a.role==='town'?2.7:4)*(scale<1?.65:1)
     svg+='<circle cx="'+x(a)+'" cy="'+y(a)+'" r="'+sz+'" stroke="#1a2825" stroke-width="1.4" fill="'+(big?'#ffcb5a':a.role==='port'?'#8ce7ff':'#fffbdd')+'"/>'
     if(scale<1&&!big)continue
     const l=x(a)+7,top=y(a)+4,right=l+8*a.name.length
     if(right>w||boxes.some(([left,end,bottom])=>l<end&&right>left&&Math.abs(bottom-top)<18))continue
     boxes.push([l,right,top])
     svg+='<text x="'+l+'" y="'+top+'" font-weight="bold" font-size="'+(big?16:13)+'" paint-order="stroke" stroke="#142527" stroke-width="3" fill="#fff6db">'+a.name+'</text>'
   }
   return svg
 }
 function canvas(name,w,h,body){
   const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" font-family="Arial"><rect width="100%" height="100%" fill="#111e24"/>'+body+'</svg>'
   const image=new Resvg(svg).render().asPng()
   write(root,name+'.png',image)
 }
 const label=(x,y,s,size=17,c='#ffefcf')=>'<text fill="'+c+'" x="'+x+'" y="'+y+'" font-size="'+size+'">'+s+'</text>'
 let body=label(26,39,'PACT OF PAVLODAR   /   РЕЧНЫЕ ДОЛИНЫ И МАГИСТРАЛИ',23)+label(26,71,'01    До обновления',16)+label(734,71,'02    После обновления',16,'#8dd8c4')
 const locs=['Красный Шпиль','Ханбёль','Зимоград'].map((name,i)=>original.find(c=>c.name===name)??original.filter(c=>c.role==='capital')[i])
 for(const [i,a] of locs.entries())for(let j=0;j<2;j++){
   const X=clamp(a.x-198,0,W-395),Y=clamp(a.y-99,0,H-197)
   body+='<svg x="'+(26+j*708)+'" y="'+(86+i*356)+'" width="690" height="344" overflow="hidden">'+map(X,Y,690,344,1.75,!!j)+'</svg>'
 }
 body+=label(26,1183,'Схема по данным мода   /   Пунктир — железные дороги, голубые точки — порты, золотые — столицы. Маршруты показаны условно.',15)
 canvas('compare',1450,1208,body)
 canvas('world',2560,1280,map(0,0,2560,1280,.5,true))
}
function validate(){
 const all=new Set()
 for(const s of states){
   assert.equal((s.s.match(/\{/g)||[]).length,(s.s.match(/\}/g)||[]).length,s.file)
   for(const m of s.s.matchAll(/victory_points\s*=\s*\{\s*(\d+)\s+(\d+)/g)){
     const id=+m[1]
     assert(P[id].state===s&&!all.has(id),'Duplicate or misplaced VP '+id)
     all.add(id)
   }
 }
 assert.equal(all.size,locations.length)
 for(const c of locations)assert(all.has(c.province)&&P[c.province].tag===c.tag,c.name)
 for(const c of added)assert.equal(t[P[c.province].p],13,c.name)
 for(const a of L)for(const b of a.rail)assert(a.edges.has(b),'Invalid track '+a.id+'-'+b)
 for(const id of hubs)assert(P[id].state)
 for(const [f,b] of files){
   if(f.includes('/strategicregions/')){
     for(const m of b.toString().matchAll(/no_phenomenon\s*=[^}]+/g)){
       const sum=Array.from(m[0].matchAll(/=\s*([\d.]+)/g),m=>+m[1]).reduce((a,b)=>a+b,0)
       assert(Math.abs(sum-1)<.0001,f)
     }
   }
   if(/\.(bmp|dds)$/.test(f))assert.equal(b.length,read(f).length)
 }
 for(let p=0;p<N;p++){
   if(city[p]!==254)assert(land[p]&&r[p]>11,'City in water '+p)
   if(land[p])assert(z[p]>95,'Flooded land '+p)
   else assert.equal(z[p],z0[p])
 }
 for(const f of ['map/provinces.bmp','map/definition.csv','map/adjacencies.csv'])
   assert(read(f).equals(fs.readFileSync(path.join(dir,f))),'Base changed '+f)
 assert(report.edges>report.oldEdges&&report.places[1]>report.places[0])
}
validate()
atlas()
for(const f of ['descriptor.mod','outer.mod']){
 const old=txt(f)
 assert(old.includes('version="0.11.0"'))
 save(f,old.replace('version="0.11.0"','version="0.12.0"'))
}
for(const [f,b] of files)write(out,f,b)
write(root,'campaign.json',JSON.stringify({report,locations,crossings,hamlets:rural},null,2))
write(root,'manifest.json',JSON.stringify([...files.keys()],null,2))
if(process.argv.includes('--install')){
 const live=f=>f==='outer.mod'?dir+'.mod':path.join(dir,f)
 const backup=f=>path.join(input,f)
 for(const [f,b] of files){
   if(!fs.existsSync(live(f))){assert(!fs.existsSync(backup(f)),f);continue}
   const old=fs.readFileSync(live(f))
   assert(old.equals(b)||fs.existsSync(backup(f))&&old.equals(read(f)),'Refuse to overwrite local edits to '+f)
 }
 for(const [f,b] of files){
   fs.mkdirSync(path.dirname(live(f)),{recursive:true})
   fs.copyFileSync(path.join(out,f),live(f))
   assert(fs.readFileSync(live(f)).equals(b))
 }
 console.log('Installed and verified',files.size,'files at',dir)
}else console.log('Checked',files.size,'files. Use --install to publish.')
