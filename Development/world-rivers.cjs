const { noise, WORLD_WIDTH, WORLD_HEIGHT } = require('./world-geography.cjs')

// Names and reference points for rivers. Mouth points are snapped to coastal land.
const riverSpecs = [
  ['Северный Кедр',       [637,335],  [711,247],  8],
  ['Ледяная',             [572,347],  [549,278],  7],
  ['Талый Поток',         [520,257],  [584,283],  5],
  ['Белая Тайга',         [710,363],  [635,412],  7],
  ['Синий Фьорд',         [441,255],  [362,287],  6],
  ['Западная Каменка',    [188,402],  [228,467],  5],
  ['Река Серых Утёсов',   [382,518],  [188,575],  7],
  ['Янтарная',            [320,486],  [279,441],  6],
  ['Медница',             [489,574],  [412,649],  8],
  ['Расульская',         [711,518],  [582,482],  6],
  ['Река Пяти Врат',     [868,391],  [948,490],  7],
  ['Чёрная Вершина',     [875,360],  [909,253],  7],
  ['Река Ветров',        [1091,311], [1002,323], 6],
  ['Тальник',            [1169,216], [1234,166], 7],
  ['Мадьярская Лесная',  [1142,350], [1107,425], 8],
  ['Верхняя Академическая',[1321,273],[1286,195],6],
  ['Девятая',            [1372,420], [1221,525], 8],
  ['Дальняя',            [1513,280], [1606,313], 7],
  ['Приморская',         [1496,430], [1519,501], 7],
  ['Великая Амбрельная', [1323,661], [1126,747], 9],
  ['Серебрянка',         [1375,621], [1460,638], 7],
  ['Южная Жемчужная',    [1260,757], [1266,826], 7],
  ['Долгая Долина',      [1334,741], [1325,806], 8],
  ['Нурасыльская',       [759,673],  [860,632],  7],
  ['Шахская',            [602,751],  [635,817],  7],
  ['Орумбаевская',       [333,788],  [281,701],  9],
  ['Карасу',             [210,781],  [103,757],  7],
  ['Гранатовая',         [426,770],  [506,740],  6],
  ['Островная',          [1019,422], [988,452],  5],
  ['Река Узкой Гавани',  [991,572],  [1004,554], 5]
]
const STEP=3
class MinHeap {
  constructor(){this.data=[]}
  push(id,priority){
    const pair={id,priority};let i=this.data.length;this.data.push(pair)
    while(i){
      const parent=(i-1)>>1
      if(this.data[parent].priority<=priority) break
      this.data[i]=this.data[parent];i=parent
    }
    this.data[i]=pair
  }
  pop(){
    const top=this.data[0], last=this.data.pop()
    if(!this.data.length) return top
    let i=0
    while(i*2+1<this.data.length){
      let child=i*2+1
      if(child+1<this.data.length&&this.data[child+1].priority<this.data[child].priority) child++
      if(this.data[child].priority>=last.priority) break
      this.data[i]=this.data[child];i=child
    }
    this.data[i]=last
    return top
  }
}

function routeRivers(width,height,geo) {
  const z=geo.heightPixels
  const river = new Uint8Array(width*height)
  const reserved = new Uint8Array(width*height)
  const cw=Math.floor(width/STEP),ch=Math.floor(height/STEP),n=cw*ch
  const land = i => z[i]>95
  const gamePixel = g => ((g/cw|0)*STEP+1)*width+(g%cw)*STEP+1
  const mapPoint = ([x,y]) => [Math.round(x*width/WORLD_WIDTH),Math.round(y*height/WORLD_HEIGHT)]
  const coarseDist=new Float32Array(n),parents=new Int32Array(n),visited=new Uint8Array(n)
  const found=[]
  const skipped=[]
  function edgePoints(x,y,nx,ny) {
    const a=x*STEP+1,b=y*STEP+1
    const dx=Math.sign(nx-x),dy=Math.sign(ny-y)
    const points=[]
    for(let k=1;k<=STEP;k++){
      if(dx&&dy) {
        const j=(x+y)%2===0
        points.push((b+(j?k-1:k)*dy)*width+a+(j?k:k-1)*dx)
      }
      points.push((b+k*dy)*width+a+k*dx)
    }
    return points
  }
  function neighbours(i,fn) {
    if(i%width>0)fn(i-1)
    if(i%width<width-1)fn(i+1)
    if(i>=width)fn(i-width)
    if(i<width*(height-1))fn(i+width)
  }
  function snapped(point,mouth) {
    const [targetX,targetY]=mapPoint(point)
    const radius=mouth?37:28
    const cx=Math.floor(targetX/STEP), cy=Math.floor(targetY/STEP)
    const result=[]
    for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){
      const x=cx+dx,y=cy+dy
      if(x<1||x>=cw-1||y<1||y>=ch-1)continue
      const g=y*cw+x,p=gamePixel(g)
      if(!land(p)||reserved[p])continue
      const shore=geo.distance[p]
      if(mouth ? shore>5 : shore<8) continue
      const d=Math.hypot(p%width-targetX,(p/width|0)-targetY)
      result.push([g,d+(mouth?shore*3:-z[p]*0.09)])
    }
    return result.sort((a,b)=>a[1]-b[1])
  }
  function route(start,goal,pass) {
    coarseDist.fill(Infinity); parents.fill(-1); visited.fill(0)
    const sx=start%cw,sy=start/cw|0,gx=goal%cw,gy=goal/cw|0
    const pad=pass?128:70
    const left=Math.max(1,Math.min(gx,sx)-pad),right=Math.min(cw-2,Math.max(gx,sx)+pad)
    const top=Math.max(1,Math.min(gy,sy)-pad),bottom=Math.min(ch-2,Math.max(gy,sy)+pad)
    const heap=new MinHeap()
    const heuristic=(x,y)=>Math.hypot(x-gx,y-gy)
    const length=Math.max(1,Math.hypot(gx-sx,gy-sy))
    const vx=(gx-sx)/length,vy=(gy-sy)/length
    coarseDist[start]=0;heap.push(start,0)
    while(heap.data.length){
      const {id}=heap.pop()
      if(visited[id]) continue
      if(id===goal) {
        const result=[]
        for(let p=goal;p>=0;p=parents[p]) result.push(p)
        return result.reverse()
      }
      visited[id]=1
      const x=id%cw,y=id/cw|0,cur=gamePixel(id)
      for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]]){
        const nx=x+dx,ny=y+dy
        if(nx<left||nx>right||ny<top||ny>bottom)continue
        const next=ny*cw+nx
        if(visited[next])continue
        if(edgePoints(x,y,nx,ny).some(p=>!land(p)||reserved[p]))continue
        const p=gamePixel(next)
        const heightCost=Math.max(0,z[p]-122)*0.034+Math.max(0,z[p]-z[cur])*0.15
        const progress=Math.max(0,Math.min(1,((nx-sx)*vx+(ny-sy)*vy)/length))
        const across=(nx-sx)*(-vy)+(ny-sy)*vx
        const targetWave=Math.sin(progress*Math.PI)*Math.min(9,length*0.11)*
          (Math.sin(progress*length/10+sx)+0.46*Math.sin(progress*length/4+sy))
        const meander=(noise(nx,ny,8,54)*0.56+noise(nx,ny,2.8,55)*0.28)+
          Math.min(0.40,Math.abs(across-targetWave)/(pass?80:26))
        const cost=coarseDist[id]+Math.hypot(dx,dy)+heightCost+meander
        if(cost>=coarseDist[next])continue
        coarseDist[next]=cost;parents[next]=id
        heap.push(next,cost+heuristic(nx,ny)*1.12)
      }
    }
    return null
  }
  function extendToWater(path){
    const endpoint=path.at(-1)
    let p=endpoint
    const visited=new Set(path)
    for(let i=0;i<10&&geo.distance[p]>1;i++){
      let next
      neighbours(p,candidate=>{
        if(reserved[candidate]||visited.has(candidate)||!land(candidate))return
        if(geo.distance[candidate]<geo.distance[p]&&(!next||geo.distance[candidate]<geo.distance[next]))next=candidate
      })
      if(!next) break
      path.push(next);visited.add(next);p=next
    }
    return geo.distance[p]===1
  }
  function simplify(path) {
    const result=[], indices=new Map()
    for(const p of path){
      let connect=result.length
      neighbours(p,next=>{
        if(indices.has(next))connect=Math.min(connect,indices.get(next)+1)
      })
      while(result.length>connect)indices.delete(result.pop())
      indices.set(p,result.length);result.push(p)
    }
    return result
  }
  for(const [name,source,mouth,maxWidth] of riverSpecs){
    const starts=snapped(source,false),ends=snapped(mouth,true)
    let pixels=null
    for(const goal of [ends[0],ends[5],ends[15],ends[30]].filter(Boolean)){
      for(const start of [starts[0],starts[7]].filter(Boolean)){
        const result=route(start[0],goal[0],false)
        if(!result||result.length<10) continue
        const path=[gamePixel(result[0])]
        for(let j=1;j<result.length;j++){
          const previous=result[j-1],next=result[j]
          path.push(...edgePoints(previous%cw,previous/cw|0,next%cw,next/cw|0))
        }
        if(!extendToWater(path))continue
        pixels=simplify(path)
        break
      }
      if(pixels)break
    }
    if(!pixels){skipped.push(name);continue}
    pixels.forEach((p,j)=>{
      river[p]=j===0?1:1+Math.round(3+(maxWidth-3)*Math.sqrt(j/pixels.length))
      reserved[p]=1
      neighbours(p,id=>{ reserved[id]=1 })
    })
    found.push({name,pixels,maxWidth})
  }
  // Record wetter floodplains around the routed river pixels.
  for(const r of found)for(const p of r.pixels){
    const x=p%width,y=p/width|0
    const reach=r.maxWidth>=8?5:3
    for(let dy=-reach;dy<=reach;dy++)for(let dx=-reach;dx<=reach;dx++){
      if(x+dx<0||x+dx>=width||y+dy<0||y+dy>=height||dx*dx+dy*dy>reach*reach)continue
      const i=p+dy*width+dx
      if(!land(i))continue
      geo.moisture[i]=Math.max(geo.moisture[i],66)
    }
  }
  return { river, found, skipped }
}
module.exports={ routeRivers }

