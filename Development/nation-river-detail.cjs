function polishRivers({rivers,ids,type,width,height}) {
  const cells=new Map()
  const riverAt=id=>rivers.at(id%width,Math.floor(id/width))
  const around=id=>[id%width?id-1:-1,id%width===width-1?-1:id+1,id-width,id+width]
  const isLand=id=>id>=0&&id<ids.length&&type[ids[id]]===1
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const index=rivers.buffer[rivers.at(x,y)]
    if(index<=11)cells.set(y*width+x,index)
  }
  const allPaths=[], ownership=new Map()
  for(const [start,v] of cells){
    if(v!==0)continue
    const route=[start]
    let prior=-1,at=start
    while(true){
      ownership.set(at,start)
      const next=around(at).filter(p=>p!==prior&&cells.has(p)&&!ownership.has(p))
      if(next.length!==1)break
      prior=at;at=next[0];route.push(at)
    }
    if(route.length>24)allPaths.push(route)
  }
  let softened=0, narrowed=0
  for(const route of allPaths){
    const start=route[0],end=route.at(-1),limit=route.length-1
    const own=p=>!cells.has(p)||ownership.get(p)===start
    const good=p=>isLand(p)&&own(p)&&around(p).every(own)
    function smooth(amplitude){
      const dense=[start], visited=new Map([[start,0]])
      function append(p){
      if(visited.has(p))return
      const contacts=around(p).filter(q=>visited.has(q))
      if(contacts.length){
        const keep=Math.min(...contacts.map(q=>visited.get(q)))+1
        while(dense.length>keep)visited.delete(dense.pop())
      }
      visited.set(p,dense.length);dense.push(p)
      }
      for(let i=1;i<=limit;i++){
      let sumX=0,sumY=0,weights=0
      const reach=Math.min(10,i,limit-i)
      for(let j=-reach;j<=reach;j++){
        const p=route[i+j],w=reach+1-Math.abs(j)
        sumX+=(p%width)*w;sumY+=Math.floor(p/width)*w;weights+=w
      }
      const a=route[Math.max(0,i-21)],b=route[Math.min(limit,i+21)]
      const dx=b%width-a%width,dy=Math.floor(b/width)-Math.floor(a/width)
      const length=Math.hypot(dx,dy)||1
      // Shift gently across the current course, tapering at source and mouth.
      const bend=amplitude*Math.min(1,i/40,(limit-i)/43)*
        (0.72*Math.sin(i/22+start%7)+0.28*Math.sin(i/10+start%11))
      let toX=Math.round(sumX/weights-dy/length*bend),toY=Math.round(sumY/weights+dx/length*bend)
      if(!good(toY*width+toX)){toX=Math.round(sumX/weights);toY=Math.round(sumY/weights)}
      const from=dense.at(-1)
      let x=from%width,y=Math.floor(from/width)
      while(x!==toX||y!==toY){
        if(Math.abs(x-toX)>=Math.abs(y-toY))x+=Math.sign(toX-x)
        else y+=Math.sign(toY-y)
        append(y*width+x)
      }
      }
      return dense[0]===start&&dense.at(-1)===end&&dense.length>=route.length*0.80&&dense.every(good)?dense:null
    }
    const full=smooth(11)??smooth(6)??smooth(0)??route
    if(full!==route&&full.some((p,i)=>p!==route[i]))softened++
    const max=route.reduce((n,p)=>Math.max(n,cells.get(p)??0),0)
    for(const p of route){
      rivers.buffer[riverAt(p)]=255
      cells.delete(p);ownership.delete(p)
    }
    const targetWidth=Math.max(3,max-2)
    if(targetWidth<max)narrowed++
    for(const [i,p] of full.entries()){
      const ratio=i/(full.length-1), color=i===0?0:Math.round(targetWidth*(0.60+0.40*Math.sqrt(ratio)))
      rivers.buffer[riverAt(p)]=color
      cells.set(p,color);ownership.set(p,start)
    }
  }
  return {riverCourses:allPaths.length,softenedRivers:softened,narrowedRivers:narrowed}
}

module.exports={polishRivers}
