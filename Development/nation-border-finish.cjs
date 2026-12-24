const { noise } = require('./world-geography.cjs')

// Smooth only existing international fronts. Preserve the province graph and shore.
function finishFrontiers({ids,width,height,provinces,anchors,rivers}) {
  const owners = new Uint8Array(65536)
  const ownerNumbers = new Map()
  for (const [id, {state}] of provinces) {
    if (!ownerNumbers.has(state.owner)) ownerNumbers.set(state.owner, ownerNumbers.size + 1)
    owners[id] = ownerNumbers.get(state.owner)
  }
  const sides = [-1, 1, -width, width]
  const ring = [-width-1,-width,-width+1,1,width+1,width,width-1,-1]
  const edgeKey = (a,b) => Math.min(a,b)*65536 + Math.max(a,b)
  const lengths = new Map(), exposed = []
  for (let y=0; y<height; y++) for (let x=0; x<width; x++) {
    const i=y*width+x, id=ids[i]
    for(const to of [x+1<width?i+1:-1,y+1<height?i+width:-1]){
      if(to<0||ids[to]===id)continue
      const key=edgeKey(id,ids[to])
      lengths.set(key,(lengths.get(key)??0)+1)
      if(owners[id]&&owners[ids[to]]&&owners[id]!==owners[ids[to]])exposed.push(i,to)
    }
  }
  const near=new Uint8Array(ids.length), queue=[]
  for(const i of new Set(exposed)){near[i]=1;queue.push(i)}
  for(let n=0;n<queue.length;n++){
    const i=queue[n]
    if(near[i]>=18||i%width<28||i%width>=width-28||i<width*28||i>=width*(height-28))continue
    for(const d of sides)if(!near[i+d]&&owners[ids[i+d]]){
      near[i+d]=near[i]+1;queue.push(i+d)
    }
  }
  const protectedPixels=new Set()
  for(const [id,{x,y}] of anchors)if(provinces.has(id)){
    for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++)protectedPixels.add((y+dy)*width+x+dx)
  }
  const weights=[]
  for(let dy=-24;dy<=24;dy+=4)for(let dx=-24;dx<=24;dx+=4){
    const s=dx*dx+dy*dy
    if(s<=576)weights.push([dy*width+dx,Math.exp(-s/276)])
  }
  const votes=new Float32Array(ownerNumbers.size+1)
  const desired=new Uint8Array(ids.length)
  for(const i of queue){
    const x=i%width,y=Math.floor(i/width)
    if(x<28||x>=width-28||y<28||y>=height-28||protectedPixels.has(i))continue
    if(rivers.buffer[rivers.at(x,y)]<=11)continue
    if(sides.some(d=>!owners[ids[i+d*4]]||!owners[ids[i+d]]))continue
    votes.fill(0)
    for(const [d,weight] of weights)votes[owners[ids[i+d]]]+=weight
    const current=owners[ids[i]]
    for(let owner=1;owner<votes.length;owner++){
      if(votes[owner]>2) votes[owner]+=12*(noise(x,y,38,180+owner*17)-0.5)
    }
    const pick=votes.reduce((best,v,owner)=>owner&&v>votes[best]?owner:best,current)
    if(pick!==current&&votes[pick]>votes[current]+0.4)desired[i]=pick
  }
  function removable(i,id){
    const same=ring.map(d=>ids[i+d]===id)
    let start=-1,total=0
    for(const j of [1,3,5,7])if(same[j]){start=j;total++}
    if(total===0)return false
    let count=1
    for(const d of [-1,1]){
      let j=(start+d+8)%8
      while(j!==start&&same[j]){
        if(j%2===1)count++
        j=(j+d+8)%8
      }
      if(j===start)return true
    }
    return count===total
  }
  const changed=[]
  for(let pass=0;pass<18;pass++){
    let edits=0
    for(const i of queue){
      const owner=desired[i],old=ids[i]
      if(!owner||owners[old]===owner||!removable(i,old))continue
      const neighbours=sides.map(d=>ids[i+d])
      const to=neighbours.find(id=>owners[id]===owner)
      if(!to||neighbours.some(id=>!owners[id]||id!==to&&!lengths.has(edgeKey(id,to))))continue
      const lost=new Map()
      for(const id of neighbours)if(id!==old){
        const key=edgeKey(id,old)
        lost.set(key,(lost.get(key)??0)+1)
      }
      if([...lost].some(([key,count])=>lengths.get(key)<=count))continue
      for(const [key,count] of lost)lengths.set(key,lengths.get(key)-count)
      for(const id of neighbours)if(id!==to){
        const key=edgeKey(id,to)
        lengths.set(key,lengths.get(key)+1)
      }
      ids[i]=to
      changed.push(i);edits++
    }
    if(!edits)break
  }
  return changed
}

module.exports={finishFrontiers}
