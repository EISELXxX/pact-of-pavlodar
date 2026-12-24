const { noise, clamp } = require('./world-geography.cjs')

const woodlandIndices = new Set([1, 4, 21, 22])
const rockIndices = new Set([6, 10, 11, 16, 18, 20, 27, 31])
const fieldTint = {
  meadow:[103,127,92],
  farm:[105,135,148],
  openWood:[88,124,92],
  floodplain:[99,136,96],
  dry:[130,152,173],
}

function reshapeOrder({ids, width, height, provinces, heights, rivers, terrain}) {
  const order = new Set([...provinces.values()].filter(p => p.state.owner === 'QOT').map(p => p.id))
  const mask = new Uint8Array(ids.length)
  let left = width, top = height, right = 0, bottom = 0
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = y * width + x
    if (!order.has(ids[i])) continue
    mask[i] = 1
    left = Math.min(left, x); right = Math.max(right, x)
    top = Math.min(top, y); bottom = Math.max(bottom, y)
  }
  if (left === width) return {mask, terrainByProvince:new Map(), mountainBefore:0, mountainAfter:0}

  const margin = 80
  left = Math.max(1, left - margin); right = Math.min(width - 2, right + margin)
  top = Math.max(1, top - margin); bottom = Math.min(height - 2, bottom + margin)
  const w = right - left + 1, h = bottom - top + 1
  const boundary = new Uint8Array(w * h).fill(90)
  const water = new Uint8Array(w * h).fill(90)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const px = x + left, py = y + top, i = y * w + x
    if (!mask[py * width + px]) boundary[i] = 0
    if (rivers.buffer[rivers.at(px, py)] <= 11) water[i] = 0
  }
  for (const distances of [boundary, water]) {
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      distances[i] = Math.min(distances[i], distances[i - 1] + 1, distances[i - w] + 1)
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x
      distances[i] = Math.min(distances[i], distances[i + 1] + 1, distances[i + w] + 1)
    }
  }

  const counts = new Map()
  let mountainBefore = 0, mountainAfter = 0
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const px = x + left, py = y + top, i = y * w + x, mapIndex = py * width + px
    if (!mask[mapIndex]) continue
    const at = heights.at(px, py), surface = terrain.at(px, py)
    const old = terrain.buffer[surface], z = heights.buffer[at]
    const taper = clamp((boundary[i] - 2) / 38, 0, 1)
    const riverValley = Math.max(0, 1 - water[i] / 76) ** 2
    const southernPass = Math.exp(-(((py - (1450 - (px - 2020) * 0.47 + 42 * Math.sin(px / 90))) / 61) ** 2))
    const northernPass = Math.exp(-(((py - (1120 - (px - 2050) * 0.31 + 48 * Math.sin(px / 100))) / 58) ** 2))
    const pass = Math.max(southernPass, northernPass)
    const ridge = noise(px, py, 121, 620) * 0.76 + noise(px, py, 36, 621) * 0.24
    const moisture = noise(px, py, 135, 632) * 0.7 + noise(px, py, 44, 633) * 0.3
    const reduction = (0.29 - ridge * 0.19) * Math.max(0, z - 108) + (riverValley * 17 + pass * 23)
    const elevation = Math.max(98, Math.round(z - reduction * taper))
    heights.buffer[at] = elevation
    let next = old
    if (taper > 0.18 && (rockIndices.has(old) || old === 17 || old === 19)) {
      if (elevation >= (137 + moisture * 10) && rockIndices.has(old)) next = elevation >= 166 && old === 16 ? 16 : 6
      else if (riverValley > 0.35 || pass > 0.5 || elevation < 115) next = moisture > 0.64 && elevation < 112 ? 9 : 5
      else if (elevation < 143 && moisture > 0.40) next = moisture > 0.66 ? 1 : 4
      else next = 17
    }
    terrain.buffer[surface] = next
    if (rockIndices.has(old)) mountainBefore++
    if (rockIndices.has(next)) mountainAfter++
    const id = ids[mapIndex]
    const count = counts.get(id) ?? {total:0, mountain:0, forest:0, hills:0}
    count.total++
    if (rockIndices.has(next)) count.mountain++
    else if (woodlandIndices.has(next)) count.forest++
    else if (next === 17 || next === 19) count.hills++
    counts.set(id, count)
  }
  const terrainByProvince = new Map()
  for (const [id, {total, mountain, forest, hills}] of counts) {
    if (provinces.get(id).terrain !== 'mountain' || mountain >= 0.35 * total) continue
    terrainByProvince.set(id, hills + mountain > 0.44 * total ? 'hills' : forest > 0.4 * total ? 'forest' : 'plains')
  }
  return {mask, terrainByProvince, mountainBefore, mountainAfter}
}

function finishTerrain({ids,width,height,provinces,locations,heights,rivers,terrain}) {
  const w=width/2,h=height/2,size=w*h
  const fields=new Uint8Array(size), intensity=new Uint8Array(size)
  const settlement=new Uint8Array(size), water=new Uint8Array(size)
  const heightsSmall=new Uint8Array(size), memo=new Uint8Array(size)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const px=x*2+1,py=y*2+1,i=y*w+x
    heightsSmall[i]=heights.buffer[heights.at(px,py)]
    memo[i]=terrain.buffer[terrain.at(px,py)]
    for(const [a,b] of [[-1,-1],[-1,0],[0,-1],[0,0]]){
      if(rivers.buffer[rivers.at(px+a,py+b)]<=11)water[i]=1
    }
  }
  // Floodplain distance is clipped by altitude, leaving mountains and divides intact.
  const queue=[]
  for(let i=0;i<size;i++)if(water[i])queue.push(i)
  const source=Uint8Array.from(heightsSmall)
  for(let n=0;n<queue.length;n++){
    const at=queue[n],x=at%w,y=Math.floor(at/w)
    if(water[at]>31||x===0||x===w-1||y===0||y===h-1)continue
    for(const next of [at-1,at+1,at-w,at+w]){
      if(water[next]||memo[next]===14||memo[next]===15)continue
      if(heightsSmall[next]>source[at]+11||Math.abs(heightsSmall[next]-heightsSmall[at])>4)continue
      water[next]=water[at]+1;source[next]=source[at];queue.push(next)
    }
  }
  for(const city of locations){
    const x=Math.floor(city.x/2),y=Math.floor(city.y/2)
    const r=city.role==='capital'?65:city.role==='port'?42:city.addedIn==='0.7'?24:31
    const z=heightsSmall[y*w+x]
    for(let py=Math.max(0,y-r);py<Math.min(h,y+r+1);py++)for(let px=Math.max(0,x-r);px<Math.min(w,x+r+1);px++){
      const i=py*w+px
      if(Math.abs(z-heightsSmall[i])>19||provinces.get(ids[(py*2+1)*width+px*2+1])?.state.owner!==city.tag)continue
      const d=Math.hypot(px-x,(py-y)*1.2)
      if(d<r)settlement[i]=Math.max(settlement[i],Math.round(255*(1-d/r)))
    }
  }
  const count={}
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=y*w+x,old=memo[i],px=x*2+1,py=y*2+1
    const country=provinces.get(ids[py*width+px])?.state.owner
    if(!country||old>=13&&old<=16||rockIndices.has(old))continue
    const z=heightsSmall[i]
    const slope=Math.max(Math.abs(heightsSmall[i+1]-heightsSmall[i-1]),Math.abs(heightsSmall[i+w]-heightsSmall[i-w]))
    const region=0.44*noise(x,y,87,309)+0.35*noise(x,y,32,310)+0.15*noise(x,y,13,311)+0.06*noise(x,y,5,312)
    const moisture=0.55*noise(x,y,61,318)+0.31*noise(x,y,20,319)+0.14*noise(x,y,8,320)
    const river=water[i]?(1-water[i]/34):0
    const farm=settlement[i]/255
    const cold=country==='QZK' || y/h<0.21
    const dry=old===3||old===7||old===8||old===12
    const slopeLimit=dry?4:5
    const potential=region+farm*0.56+river*0.28
    let zone=0,next=old
    if((dry||old===2)&&slope<slopeLimit&&potential>0.64&&z<136){
      zone=river>0.18?4:5;next=river>0.18?5:(moisture>0.49?7:3)
    }else if(!dry&&slope<slopeLimit&&z<(cold?134:146)){
      if(potential>(cold?0.83:0.69)&&farm>0.13){
        zone=2;next=moisture>0.42?0:5
      }else if(river>0.18&&potential>0.61){
        zone=4;next=moisture>0.55&&z<109?9:5
      }else if(woodlandIndices.has(old)&&potential>(cold?0.69:0.56)){
        zone=1;next=5
      }else if(woodlandIndices.has(old)&&region>(cold?0.53:0.44)){
        zone=3;next=4
      }else if(old===17&&slope<4&&region>0.49){
        zone=1;next=moisture>0.57?0:5
      }else if(old===0||old===5){
        zone=potential>0.66?2:1;next=moisture+0.22*region>0.63?0:5
      }
    }
    if(!zone)continue
    fields[i]=zone
    intensity[i]=Math.round(clamp((0.41+0.32*Math.max(region,farm,river))*255,0,255))
    count[zone]=(count[zone]??0)+1
    for(const [dx,dy] of [[0,0],[-1,0],[0,-1],[-1,-1]]){
      const ax=px+dx,ay=py+dy,at=terrain.at(ax,ay)
      const source=terrain.buffer[at]
      if(provinces.has(ids[ay*width+ax])&&source!==13&&!rockIndices.has(source))terrain.buffer[at]=next
    }
  }
  return {w,h,fields,intensity,count,fieldTint}
}

function softenRelief({heights,normal,ids,provinces,width,height,reshaped}) {
  const z=new Uint8Array(ids.length)
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)z[y*width+x]=heights.buffer[heights.at(x,y)]
  for(let y=5;y<height-5;y++)for(let x=5;x<width-5;x++){
    const i=y*width+x,original=z[i]
    if(!provinces.has(ids[i])||original<=105||original>=182)continue
    const local=[i-5,i+5,i-5*width,i+5*width,i-2*width-2,i-2*width+2,i+2*width-2,i+2*width+2]
    if(local.some(j=>!provinces.has(ids[j])))continue
    const average=local.reduce((total,j)=>total+z[j],0)/local.length
    const strength=original<145?0.50:0.28
    heights.buffer[heights.at(x,y)]=Math.round(original+strength*(average-original))
  }
  for(let y=1;y<normal.height-1;y++)for(let x=1;x<normal.width-1;x++){
    const px=x*2,py=y*2,i=py*width+px
    if(!provinces.has(ids[i])||!reshaped[i]&&(z[i]<=105||z[i]>=182))continue
    const dx=heights.buffer[heights.at(px-2,py)]-heights.buffer[heights.at(px+2,py)]
    const dy=heights.buffer[heights.at(px,py+2)]-heights.buffer[heights.at(px,py-2)]
    const at=normal.at(x,y),length=Math.hypot(dx,dy,34)
    normal.buffer[at]=Math.round(128+127*34/length)
    normal.buffer[at+1]=Math.round(128+127*dy/length)
    normal.buffer[at+2]=Math.round(128+127*dx/length)
  }
}

module.exports = {finishTerrain,softenRelief,reshapeOrder}
