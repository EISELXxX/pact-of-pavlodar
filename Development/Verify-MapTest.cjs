const fs = require('node:fs')
const assert = require('node:assert/strict')
const path = require('node:path')
const refined = process.argv.includes('--refined')
const isGeography = refined || process.argv.includes('--geography')
const isPolitical = isGeography || process.argv.includes('--political')
const build = refined ? 'refined-user' : isGeography ? 'geography-user' : isPolitical ? 'alpha-user' : 'map-test-user'
const modName = refined ? 'pact_refined' : isGeography ? 'pact_geography' : isPolitical ? 'pact_political_draft' : 'pact_map_test'
const mod = path.join(__dirname, build, 'mod', modName)
const map = fs.readFileSync(path.join(mod, 'map/provinces.bmp'))
const atlas = fs.readFileSync(path.join(__dirname, '../Atlas-v1.0/heightmap.bmp'))
const heightmap = fs.readFileSync(path.join(mod, 'map/heightmap.bmp'))
if (!isGeography) assert(heightmap.equals(atlas), 'The approved heightmap was changed')
const w = map.readInt32LE(18), h = map.readInt32LE(22)
const mapStart = map.readUInt32LE(10), heightStart = heightmap.readUInt32LE(10)
const definitions = fs.readFileSync(path.join(mod,'map/definition.csv'),'utf8').trim().split(/\r?\n/)
const provinces = new Map()
for (const row of definitions) {
  const [id,r,g,b,type] = row.split(';')
  const color = +r * 65536 + +g * 256 + +b
  assert(!provinces.has(color), 'Duplicate province color')
  provinces.set(color, { id: +id, type })
}
const colorAt = (x,y) => map.readUIntLE(mapStart + ((h - 1 - y) * w + x) * 3, 3)
const all = new Set([0])
const sizes = new Map()
const bounds = new Map()
for (let i=0; i<w*h; i++) {
  const color = map.readUIntLE(mapStart + i*3, 3)
  const province = provinces.get(color)
  assert(province && province.id !== 0, 'Undefined province color on map')
  assert.equal(province.type === 'land', heightmap[heightStart + i] > 95)
  if (isGeography) {
    if (atlas[heightStart+i]<=95) assert.equal(heightmap[heightStart+i],atlas[heightStart+i],'Original water shifted')
    if (atlas[heightStart+i]>95 && heightmap[heightStart+i]<=95) assert.equal(province.type,'lake','New water must be inland')
  }
  all.add(province.id)
  sizes.set(province.id, (sizes.get(province.id) ?? 0) + 1)
  if (isPolitical) {
    const x = i % w
    const y = Math.floor(i / w)
    const box = bounds.get(province.id) ?? [x, x, y, y]
    if (x < box[0]) box[0] = x
    if (x > box[1]) box[1] = x
    if (y < box[2]) box[2] = y
    if (y > box[3]) box[3] = y
    bounds.set(province.id, box)
  }
}
assert.equal(all.size, provinces.size)
const left = [2450, 850]
const right = [3150, 850]
const region = { minX: 2400, maxX: 3200, minY: 690, maxY: 1050 }
const visited = new Map()
const pending = [left]
const index = (x,y) => y*w+x
assert.equal(provinces.get(colorAt(...left)).type, 'land')
assert.equal(provinces.get(colorAt(...right)).type, 'land')
const east = index(...right)
visited.set(index(...left), null)
for (let i=0; i<pending.length && !visited.has(east); i++) {
  const [x,y] = pending[i]
  for (const [nx,ny] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) {
    if (nx < region.minX || nx > region.maxX || ny < region.minY || ny > region.maxY) continue
    const key = index(nx,ny)
    if (visited.has(key) || provinces.get(colorAt(nx,ny)).type !== 'land') continue
    visited.set(key,index(x,y))
    pending.push([nx,ny])
  }
}
assert(visited.has(east), 'No continuous land route through the northern isthmus')
let provincePath = []
for (let i=east; i!==null; i=visited.get(i)) {
  const id = provinces.get(colorAt(i%w,Math.floor(i/w))).id
  if (provincePath.at(-1) !== id) provincePath.push(id)
}
console.log(JSON.stringify({ provinces: all.size-1, landRoute: provincePath.reverse() }, null, 2))
if (isPolitical) {
  const countries = JSON.parse(fs.readFileSync(path.join(__dirname, build, 'politics.json'), 'utf8')).countries
  const typesById = new Map([...provinces.values()].map(p => [p.id, p.type]))
  const stateByProvince = new Map()
  const stateOwners = new Map()
  const statesFolder = path.join(mod, 'history/states')
  for (const file of fs.readdirSync(statesFolder)) {
    const state = fs.readFileSync(path.join(statesFolder, file), 'utf8')
    const id = Number(state.match(/id\s*=\s*(\d+)/)[1])
    const owner = state.match(/owner\s*=\s*(\w+)/)[1]
    if (isGeography) assert((state.match(/resources\s*=\s*\{([^}]+)\}/)?.[1].match(/\w+\s*=\s*[1-9]\d*/g)??[]).length>=2,
      'Each state must have at least two nonzero resources')
    stateOwners.set(id, owner)
    for (const province of state.match(/provinces\s*=\s*\{([^}]+)\}/)[1].trim().split(/\s+/).map(Number)) {
      assert.equal(typesById.get(province), 'land', 'States can contain only land provinces')
      assert(!stateByProvince.has(province), 'Province appears in more than one state')
      stateByProvince.set(province, id)
    }
  }
  assert.equal(stateByProvince.size, [...typesById].filter(([i,t]) => i > 0 && t === 'land').length)
  assert.equal(new Set(stateOwners.values()).size, 15)
  for (const { tag, capital, landProvinces } of countries) {
    const province = provinces.get(colorAt(capital.x, capital.y))
    assert.equal(province.id, capital.province)
    assert.equal(stateByProvince.get(province.id), capital.state)
    assert.equal(stateOwners.get(capital.state), tag)
    assert(landProvinces > 0)
  }
  const large = [...bounds.entries()].filter(([,b]) => b[1] - b[0] + 1 > w / 8 || b[3] - b[2] + 1 > h / 8)
  assert.equal(large.length, 0, 'Province bounding box exceeds 1/8 of map dimensions')
  const small = [...sizes.entries()].filter(([, count]) => count <= 8)
  console.log(JSON.stringify({ countries: countries.length, states: stateOwners.size, small: small.length,
    smallestProvinceIds: small.slice(0, 10).map(([id]) => id) }, null, 2))
}
if (isGeography) {
  const report = JSON.parse(fs.readFileSync(path.join(__dirname,build,'geography.json'),'utf8'))
  const river=fs.readFileSync(path.join(mod,'map/rivers.bmp'))
  const start=river.readUInt32LE(10)
  const visited=new Uint8Array(w*h)
  const queue=new Int32Array(w*h)
  let count=0
  function across(p,visit){
    if(p%w)visit(p-1)
    if(p%w<w-1)visit(p+1)
    if(p>=w)visit(p-w)
    if(p<w*(h-1))visit(p+w)
  }
  for(let i=0;i<w*h;i++){
    if(visited[i]||river[start+i]>11)continue
    let tail=1,sources=0,endpoints=0,outlets=0
    visited[i]=1
    queue[0]=i
    for(let j=0;j<tail;j++){
      const p=queue[j],type=river[start+p]
      assert(heightmap[heightStart+p]>95,'River flows outside land')
      if(type===0)sources++
      let degree=0,water=false
      across(p,next=>{
        if(heightmap[heightStart+next]<=95)water=true
        if(river[start+next]>11)return
        degree++
        if(!visited[next]){visited[next]=1;queue[tail++]=next}
      })
      assert(degree>=1&&degree<=2,'River branches or overlaps itself')
      if(degree===1){
        endpoints++
        if(type!==0&&water)outlets++
      }
    }
    assert.equal(sources,1)
    assert.equal(endpoints,2)
    assert.equal(outlets,1)
    count++
  }
  assert.equal(count,report.rivers.length)
  const ranked=Object.entries(report.resources).sort((a,b)=>b[1].quantity-a[1].quantity)
  assert.deepEqual(ranked.slice(0,2).map(([tag])=>tag),['QDV','QIM'])
  console.log(JSON.stringify({rivers:count,newLakes:report.lakes.length,
    richest:ranked.slice(0,2).map(([country,records])=>[country,records.quantity])},null,2))
}

