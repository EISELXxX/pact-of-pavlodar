const assert = require('node:assert/strict')

const WORLD_WIDTH = 1774
const WORLD_HEIGHT = 887
const SEA_LEVEL = 95

const biome = {
  plains:   { key: 'plains',   index: 0,  rgb: [132, 155, 100], tree: 0 },
  forest:   { key: 'forest',   index: 4,  rgb: [74, 121, 84],   tree: 6 },
  taiga:    { key: 'forest',   index: 1,  rgb: [57, 99, 88],    tree: 3 },
  tundra:   { key: 'plains',   index: 19, rgb: [151, 163, 148], tree: 0 },
  hills:    { key: 'hills',    index: 17, rgb: [142, 139, 99],  tree: 0 },
  mountain: { key: 'mountain', index: 6,  rgb: [135, 122, 110], tree: 0 },
  snow:     { key: 'mountain', index: 16, rgb: [227, 230, 226], tree: 0 },
  marsh:    { key: 'marsh',    index: 9,  rgb: [93, 128, 110],  tree: 0 },
  steppe:   { key: 'plains',   index: 5,  rgb: [172, 162, 106], tree: 0 },
  desert:   { key: 'desert',   index: 7,  rgb: [201, 170, 114], tree: 0 },
  tropical: { key: 'jungle',   index: 21, rgb: [67, 118, 72],   tree: 28 }
}
const biomeNames = Object.keys(biome)
const biomes = Object.values(biome)

// Major relief provinces. The values are the width and elevation of each range,
// followed by the places through which its crest passes on the approved atlas.
const ranges = [
  [33, 62, [[740,422],[785,397],[829,366],[876,338],[929,319],[948,306]]],
  [29, 64, [[764,460],[800,462],[828,474],[866,468],[913,452],[940,433]]],
  [22, 42, [[953,353],[943,382],[923,409],[899,426]]],
  [29, 36, [[390,285],[421,251],[441,232],[471,238],[495,255]]],
  [33, 25, [[534,288],[564,313],[586,342],[602,374]]],
  [30, 26, [[686,298],[703,319],[705,365],[726,393]]],
  [30, 42, [[1062,209],[1094,226],[1133,231],[1178,199],[1209,174]]],
  [34, 48, [[1072,345],[1098,374],[1126,403],[1142,422]]],
  [24, 43, [[1076,458],[1091,484],[1111,495]]],
  [34, 46, [[1638,272],[1583,312],[1544,363],[1514,412],[1502,466],[1476,505]]],
  [33, 49, [[1451,590],[1414,615],[1386,654],[1354,691],[1337,742],[1309,778]]],
  [30, 41, [[1219,656],[1229,690],[1251,722],[1263,758]]],
  [27, 27, [[1331,346],[1304,369],[1279,382],[1252,406]]],
  [28, 35, [[322,483],[346,500],[367,521],[393,549],[424,544]]],
  [30, 38, [[468,562],[504,555],[538,567],[574,556],[612,541]]],
  [27, 45, [[103,775],[153,787],[205,771],[251,779],[294,796],[335,799]]],
  [27, 36, [[354,760],[388,771],[426,756],[464,746]]],
  [25, 45, [[578,698],[607,725],[624,772],[651,799],[680,811]]],
  [25, 36, [[698,698],[736,675],[760,647],[789,615],[816,601]]],
  [17, 24, [[972,576],[999,559],[1023,550]]],
  [13, 29, [[982,433],[1004,425],[1028,400]]],
  [13, 31, [[1606,755],[1631,728],[1650,704],[1664,668]]],
  [17, 30, [[137,433],[166,409],[195,395]]],
  [14, 23, [[122,458],[105,475],[96,500]]]
]

const passes = [
  [857, 360, 18, 27], [879, 465, 16, 30], [927, 414, 14, 25],
  [1130, 398, 14, 22], [1367, 674, 17, 23], [623, 763, 12, 19],
  [510, 554, 13, 16], [264, 791, 16, 19]
]

// Distinct warm/dry and cold/maritime regions, with gradual transitions.
const climate = [
  [205,456,100,115, 0.8, 0.21], [362,294,131,115,-1.0,0.20],
  [572,285,172,117,-7.0,0.11], [731,316,137,109,-5.0,0.09],
  [872,391,122,96,-3.0,0.02], [1091,231,138,152,-2.8,0.13],
  [1515,302,149,144,-3.0,0.04], [1601,414,122,150,1.9,0.19],
  [1384,655,172,166,2.0,0.15], [1498,751,143,115,3.0,0.24],
  [554,690,124,158,4.4,-0.30], [747,644,145,111,2.1,-0.24],
  [325,749,170,95,3.0,-0.16], [224,699,133,75,0.2,0.11],
  [457,586,115,86,0.1,-0.03], [278,493,97,86,0.8,0.18],
  [1308,462,126,115,0.9,0.03], [1023,496,76,141,1.0,0.18]
]

const lakeSpecs = [
  { name: 'Озеро Северное', tag: 'QZK', x: 670, y: 313, rx: 21, ry: 10, angle: -0.25 },
  { name: 'Кедровое озеро', tag: 'QZK', x: 599, y: 341, rx: 13, ry: 6, angle: 0.62 },
  { name: 'Озеро Высоких Врат', tag: 'QOT', x: 845, y: 417, rx: 10, ry: 5, angle: -0.38 },
  { name: 'Торфяное озеро', tag: 'QMD', x: 1120, y: 259, rx: 17, ry: 9, angle: -0.46 },
  { name: 'Академическое озеро', tag: 'QNS', x: 1282, y: 461, rx: 12, ry: 6, angle: 0.36 },
  { name: 'Озеро Карасу', tag: 'QIM', x: 324, y: 756, rx: 18, ry: 9, angle: 0.28 },
  { name: 'Солёное озеро', tag: 'QAR', x: 638, y: 695, rx: 12, ry: 6, angle: 0.30 },
  { name: 'Озеро Серебряное', tag: 'QDV', x: 1340, y: 607, rx: 20, ry: 10, angle: -0.17 }
]

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const smooth = t => t * t * (3 - 2 * t)
function hash(x, y, salt = 11) {
  let n = Math.imul(x ^ salt, 0x045d9f3b) ^ Math.imul(y + salt, 0x27d4eb2d)
  n = Math.imul(n ^ (n >>> 16), 0x85ebca6b)
  return ((n ^ (n >>> 13)) >>> 0) / 4294967295
}

function noise(x, y, size, salt) {
  const u = x / size, v = y / size
  const a = Math.floor(u), b = Math.floor(v)
  const t = smooth(u - a), s = smooth(v - b)
  const upper = hash(a,b,salt) * (1-t) + hash(a+1,b,salt) * t
  const lower = hash(a,b+1,salt) * (1-t) + hash(a+1,b+1,salt) * t
  return upper * (1-s) + lower * s
}
function segmentDistanceSquared(x,y, ax,ay,bx,by) {
  const dx=bx-ax, dy=by-ay
  const t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1)
  return (x-ax-dx*t)**2+(y-ay-dy*t)**2
}

function buildGeoFields() {
  const fields = {
    mountain: new Float32Array(WORLD_WIDTH * WORLD_HEIGHT),
    temp: new Float32Array(WORLD_WIDTH * WORLD_HEIGHT),
    wet: new Float32Array(WORLD_WIDTH * WORLD_HEIGHT)
  }
  for (const [width, strength, points] of ranges) {
    const pad = Math.ceil(width * 3)
    const minX = Math.max(0, Math.min(...points.map(p => p[0])) - pad)
    const maxX = Math.min(WORLD_WIDTH - 1, Math.max(...points.map(p => p[0])) + pad)
    const minY = Math.max(0, Math.min(...points.map(p => p[1])) - pad)
    const maxY = Math.min(WORLD_HEIGHT - 1, Math.max(...points.map(p => p[1])) + pad)
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      let d2 = Infinity
      for (let k = 1; k < points.length; k++) d2 = Math.min(d2, segmentDistanceSquared(x, y, ...points[k-1], ...points[k]))
      const index = y*WORLD_WIDTH+x
      const lift = strength * Math.exp(-d2/(2*width**2))
      // Overlapping foothills reinforce a range without creating abrupt peaks at joints.
      fields.mountain[index] = Math.max(fields.mountain[index],lift) + 0.17*Math.min(fields.mountain[index],lift)
    }
  }
  for (let y = 0; y < WORLD_HEIGHT; y++) for (let x = 0; x < WORLD_WIDTH; x++) {
    const i = y*WORLD_WIDTH+x
    for (const [cx,cy,r,drop] of passes) {
      fields.mountain[i] = Math.max(0, fields.mountain[i] - drop*Math.exp(-((x-cx)**2+(y-cy)**2)/(2*r*r)))
    }
    let temperature = -11 + 42 * y / WORLD_HEIGHT
    let moisture = 0.48 + (noise(x,y,135,31)-0.5)*0.35 + (noise(x,y,42,32)-0.5)*0.13
    for (const [cx,cy,rx,ry,dT,dM] of climate) {
      const weight=Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2))
      temperature += dT*weight
      moisture += dM*weight
    }
    fields.temp[i] = temperature - fields.mountain[i] * 0.19
    fields.wet[i] = clamp(moisture,0.05,0.94)
  }
  return fields
}

function interpolate(field, x, y) {
  const u = clamp(x, 0, WORLD_WIDTH-1.001), v = clamp(y, 0, WORLD_HEIGHT-1.001)
  const left = Math.floor(u), top = Math.floor(v)
  const i = top*WORLD_WIDTH+left
  const tx=u-left, ty=v-top
  return (field[i]*(1-tx)+field[i+1]*tx)*(1-ty) +
    (field[i+WORLD_WIDTH]*(1-tx)+field[i+WORLD_WIDTH+1]*tx)*ty
}

function distanceToWater(w,h,mask) {
  const distance = new Uint16Array(w*h)
  for(let i=0;i<distance.length;i++) distance[i]=mask[i]?60000:0
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const i=y*w+x
    if(x>0) distance[i]=Math.min(distance[i],distance[i-1]+1)
    if(y>0) distance[i]=Math.min(distance[i],distance[i-w]+1)
  }
  for(let y=h-1;y>=0;y--) for(let x=w-1;x>=0;x--){
    const i=y*w+x
    if(x<w-1) distance[i]=Math.min(distance[i],distance[i+1]+1)
    if(y<h-1) distance[i]=Math.min(distance[i],distance[i+w]+1)
  }
  return distance
}

function addLakes(width,height,mask,political,originalDistance) {
  const actual = []
  const countries=political.countries.map(c=>c.tag)
  for (const spec of lakeSpecs) {
    const sx=width/WORLD_WIDTH, sy=height/WORLD_HEIGHT
    const country=countries.indexOf(spec.tag)+1
    const cos=Math.cos(spec.angle),sin=Math.sin(spec.angle)
    let choice
    for(let radius=0;radius<=32&&!choice;radius+=4){
      for(let k=0;k<(radius?20:1);k++){
        const x=spec.x+radius*Math.cos(k*Math.PI/10)
        const y=spec.y+radius*Math.sin(k*Math.PI/10)
        if(political.countries.some(capital=>Math.hypot(capital.x-x,capital.y-y)<spec.rx+12)) continue
        const cx=Math.round(x*sx),cy=Math.round(y*sy)
        const samples=[]
        let valid=true
        const bounds=Math.ceil((spec.rx+4)*sx*1.18)
        for(let py=cy-bounds;py<=cy+bounds&&valid;py++) for(let px=cx-bounds;px<=cx+bounds;px++){
          const dx=(px-cx)/sx,dy=(py-cy)/sy
          const u=(dx*cos+dy*sin)/spec.rx,v=(-dx*sin+dy*cos)/spec.ry
          const distance=u*u+v*v
          if(distance>1.31) continue
          const i=py*width+px
          if(!mask[i]||originalDistance[i]<12||political.countryAt(px,py,width,height)!==country){valid=false;break}
          const irregularity=0.13*Math.sin(dx*0.39+dy*0.27)+0.08*Math.sin(dy*0.8-dx*0.11)
          if(distance<1+irregularity) samples.push(i)
        }
        if(valid&&samples.length>150) choice={x,y,samples}
        if(choice) break
      }
    }
    assert(choice,'No inland position for '+spec.name)
    for(const i of choice.samples) mask[i]=0
    const {samples,...position}=choice
    actual.push({...spec,...position,pixels:samples.length})
  }
  return actual
}

function shape({ width, height, original, political }) {
  const pixelCount = width*height
  const mask = Uint8Array.from(original,h=>Number(h>SEA_LEVEL))
  const originalDistance = distanceToWater(width,height,mask)
  const lakes = addLakes(width,height,mask,political,originalDistance)
  const distance = distanceToWater(width,height,mask)
  const field = buildGeoFields()
  const heightPixels = new Uint8Array(pixelCount)
  const surfaces = new Uint8Array(pixelCount)
  const temperature = new Int8Array(pixelCount)
  const moisture = new Uint8Array(pixelCount)
  const sx = WORLD_WIDTH / width, sy = WORLD_HEIGHT / height

  for(let y=0;y<height;y++) for(let x=0;x<width;x++){
    const i=y*width+x
    if(!mask[i]){
      heightPixels[i]=original[i]>SEA_LEVEL?88:original[i]
      continue
    }
    const wx=(x+0.5)*sx, wy=(y+0.5)*sy
    const landDistance=distance[i]*sx
    const age=interpolate(field.mountain,wx,wy)
    const noiseLarge=noise(wx,wy,23,77)
    const noiseFine=noise(wx,wy,7,66)
    const ridges=1-Math.abs(2*noise(wx+wx*0.12,wy,14,19)-1)
    const lapse=interpolate(field.temp,wx,wy)
    const wet=clamp(interpolate(field.wet,wx,wy)+Math.min(0.09,age*0.0017)
      +0.06*Math.exp(-landDistance/18),0,1)
    const coast=0.12+0.88*smooth(Math.min(1,landDistance/20))
    const baseline=Math.max(0,original[i]-100)*0.24
    const relief=coast*(7+baseline+noiseLarge*6+noiseFine*2+age*(0.62+0.63*ridges))
    const value=clamp(Math.round(97+relief),97,235)
    const localC=lapse+1.5*(noiseFine-0.5)
    const lowBasin=landDistance<17&&relief<15&&wet>0.68&&noiseLarge>0.52
    let kind
    if(relief>59||relief>43&&localC<0) kind=localC<-6&&relief>54||relief>99?'snow':'mountain'
    else if(relief>34) kind='hills'
    else if(localC<-4) kind='tundra'
    else if(lowBasin) kind='marsh'
    else if(localC<7&&wet>0.42) kind='taiga'
    else if(localC>22&&wet>0.74) kind='tropical'
    else if(localC>15&&wet<0.30) kind='desert'
    else if(wet<0.47) kind='steppe'
    else if(wet>0.56||(wet>0.49&&noiseLarge>0.60)) kind='forest'
    else kind='plains'
    heightPixels[i]=value
    temperature[i]=Math.round(localC)
    moisture[i]=Math.round(wet*100)
    surfaces[i]=biomeNames.indexOf(kind)
  }
  return { heightPixels, surfaces, temperature, moisture, distance, lakes, biomes, biomeNames }
}
module.exports = { shape, noise, clamp, WORLD_WIDTH, WORLD_HEIGHT }

