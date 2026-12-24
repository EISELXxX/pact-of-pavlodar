const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')

const project = path.resolve(__dirname, '..')
const atlas = path.join(project, 'Atlas-v1.0')
const game = process.argv[2]
if (!game) throw new Error('Pass the path to the installed HOI4 game.')
const refined = process.argv.includes('--refined')
const detailed = refined || process.argv.includes('--geography')
const political = detailed || process.argv.includes('--political') ? require('./political-map.cjs') : null
const output = path.join(__dirname, refined ? 'refined-user' : detailed ? 'geography-user' : political ? 'alpha-user' : 'map-test-user')
const modName = refined ? 'pact_refined' : detailed ? 'pact_geography' : political ? 'pact_political_draft' : 'pact_map_test'
const mod = path.join(output, 'mod', modName)
function removeStaleGeneratedFiles(directory, count) {
  const generated = path.join(mod, directory)
  if (!fs.existsSync(generated)) return
  for (const entry of fs.readdirSync(generated, { withFileTypes: true })) {
    const match = /^(\d+)-Test\.txt$/.exec(entry.name)
    if (entry.isFile() && match && Number(match[1]) > count) fs.unlinkSync(path.join(generated, entry.name))
  }
}
const heightmap = fs.readFileSync(path.join(atlas, 'heightmap.bmp'))
const width = heightmap.readInt32LE(18)
const height = heightmap.readInt32LE(22)
const offset = heightmap.readUInt32LE(10)
const pixels = width * height
assert.equal(width % 64, 0)
assert.equal(height % 64, 0)
assert.equal(heightmap.readUInt16LE(28), 8)

function save(name, contents) {
  const file = path.join(mod, name)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, contents)
}

const land = new Uint8Array(pixels)
const queue = new Int32Array(pixels)
const level = (x, y) => heightmap[offset + (height - 1 - y) * width + x]
let geo = null
let water = null
if (detailed) {
  const original = new Uint8Array(pixels)
  for (let y = 0; y < height; y++) {
    original.set(heightmap.subarray(offset + (height - 1 - y) * width, offset + (height-y) * width), y*width)
  }
  geo = require('./world-geography.cjs').shape({ width, height, original, political })
  water = require('./world-rivers.cjs').routeRivers(width,height,geo)
  for (let y = 0; y < height; y++) {
    heightmap.set(geo.heightPixels.subarray(y*width,(y+1)*width),offset + (height-1-y)*width)
  }
}
for (let i = 0; i < pixels; i++) {
  land[i] = level(i % width, Math.floor(i / width)) > 95 ? 1 : 0
}

// Mark the ocean before subdividing it. Unvisited water pixels are inland lakes.
let head = 0
let tail = 1
queue[0] = 0
assert.equal(land[0], 0)
land[0] = 2

function visitNeighbours(i, fn) {
  const x = i % width
  if (x > 0) fn(i - 1)
  if (x < width - 1) fn(i + 1)
  if (i >= width) fn(i - width)
  if (i < pixels - width) fn(i + width)
}

while (head < tail) {
  visitNeighbours(queue[head++], next => {
    if (land[next] !== 0) return
    land[next] = 2
    queue[tail++] = next
  })
}

function testGrid() {
  const cells = new Int32Array(pixels)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      const step = land[i] === 1 ? 155 : 165
      const row = Math.floor((y + 60 + 24 * Math.sin(x / 78)) / step)
      const column = Math.floor((x + 60 + (row % 2) * step / 2 + 28 * Math.sin(y / 94)) / step)
      cells[i] = land[i] * 100000 + row * 100 + column
    }
  }
  return { cells, owner: null }
}
const { cells, owner } = refined ? require('./refine-provinces.cjs').refineProvinces(width,height,land,geo) :
  political ? require('./tessellate.cjs').tessellate(width, height, land) : testGrid()

const labels = new Int32Array(pixels)
const patches = [null]
for (let first = 0; first < pixels; first++) {
  if (labels[first]) continue
  const id = patches.length
  const cell = cells[first]
  queue[0] = first
  head = 0
  tail = 1
  labels[first] = id
  while (head < tail) {
    visitNeighbours(queue[head++], next => {
      if (labels[next] || cells[next] !== cell) return
      labels[next] = id
      queue[tail++] = next
    })
  }
  patches.push({ type: land[first], owner: owner?.[first], size: tail, parent: id, links: new Map() })
}

function link(a, b) {
  if (a === b || patches[a].type !== patches[b].type || patches[a].owner !== patches[b].owner) return
  const aLinks = patches[a].links
  const bLinks = patches[b].links
  aLinks.set(b, (aLinks.get(b) ?? 0) + 1)
  bLinks.set(a, (bLinks.get(a) ?? 0) + 1)
}
for (let i = 0; i < pixels; i++) {
  if (i % width !== width - 1) link(labels[i], labels[i + 1])
  if (i < pixels - width) link(labels[i], labels[i + width])
}

function root(id) {
  while (patches[id].parent !== id) id = patches[id].parent
  return id
}
const minimumPatch = political ? 170 : 450
const small = patches.slice(1).filter(p => p.size < minimumPatch).sort((a, b) => a.size - b.size)
for (const patch of small) {
  const id = patch.parent
  if (patches[id] !== patch || patch.size >= minimumPatch) continue
  const best = [...patch.links].map(([other, border]) => [root(other), border])
    .filter(([other]) => other !== id)
    .sort((a, b) => b[1] - a[1] || patches[b[0]].size - patches[a[0]].size)[0]
  if (!best) continue
  const target = patches[best[0]]
  patch.parent = best[0]
  target.size += patch.size
  for (const [other, border] of patch.links) {
    const neighbour = root(other)
    if (neighbour !== best[0]) target.links.set(neighbour, (target.links.get(neighbour) ?? 0) + border)
  }
}

if (political) {
  // Trim sub-province crumbs left by the rasterized hand-drawn boundary.
  // Shared land/water classification is required even where owners differ.
  const coastFragments = new Map()
  for (let i = 0; i < pixels; i++) {
    const id = root(labels[i])
    if (patches[id].size > 16) continue
    const shared = coastFragments.get(id) ?? new Map()
    visitNeighbours(i, next => {
      const other = root(labels[next])
      if (other === id || land[i] !== land[next]) return
      shared.set(other, (shared.get(other) ?? 0) + 1)
    })
    coastFragments.set(id, shared)
  }
  for (const [id, shared] of coastFragments.entries()) {
    const candidates = [...shared.entries()].map(([other, border]) => [root(other), border])
      .filter(([other]) => other !== id)
      .sort(([a, aBorder], [b, bBorder]) =>
        Number(patches[b].owner === patches[id].owner) - Number(patches[a].owner === patches[id].owner)
        || Number(patches[b].size > 16) - Number(patches[a].size > 16)
        || bBorder - aBorder || patches[b].size - patches[a].size)
    if (!candidates.length) continue
    const [target] = candidates[0]
    patches[id].parent = target
    patches[target].size += patches[id].size
  }
}
for (let i = 0; i < pixels; i++) {
  labels[i] = root(labels[i])
  if (owner) owner[i] = patches[labels[i]].owner
}
let crossings = 0
for (let pass = 0; pass < 8; pass++) {
  crossings = 0
  for (let i = 0; i < pixels - width; i++) {
    if (i % width === width - 1) continue
    const corners = [i, i + 1, i + width, i + width + 1]
    const [a, b, c, d] = corners.map(p => labels[p])
    if (a === b || a === c || a === d || b === c || b === d || c === d) continue
    crossings++
    let change
    for (const corner of corners) {
      const same = []
      const candidates = []
      visitNeighbours(corner, next => {
        if (labels[next] === labels[corner]) same.push(next)
        else if (corners.includes(next) && land[next] === land[corner]) candidates.push(next)
      })
      // Two remaining neighbours still share a route if their common diagonal has this label.
      const connected = same.length === 1 || (same.length === 2 &&
        Math.abs(same[0] - corner) !== Math.abs(same[1] - corner) &&
        labels[same[0] + same[1] - corner] === labels[corner])
      if (!connected) continue
      for (const next of candidates) {
        const cost = owner?.[next] === owner?.[corner] ? 0 : 1
        if ((!political && cost) || (change && change.cost <= cost)) continue
        change = { corner, next, cost }
      }
    }
    if (change) {
      labels[change.corner] = labels[change.next]
      if (owner) owner[change.corner] = owner[change.next]
    }
  }
  if (!crossings) break
}
console.log('Remaining four-province corners:', crossings)

const ids = new Int32Array(patches.length)
const provinces = [null]
for (let i = 0; i < pixels; i++) {
  const component = labels[i]
  if (!ids[component]) {
    ids[component] = provinces.length
    provinces.push({ type: land[i], owner: owner?.[i], size: 0, x: 0, y: 0, links: new Set(), coast: null })
  }
  labels[i] = ids[component]
  const province = provinces[labels[i]]
  assert.equal(province.type, land[i])
  assert.equal(province.owner, owner?.[i])
  province.size++
  province.x += i % width
  province.y += Math.floor(i / width)
}
for (const p of provinces.slice(1)) {
  p.x /= p.size
  p.y /= p.size
  p.best = Infinity
}
for (let i = 0; i < pixels; i++) {
  const id = labels[i]
  const p = provinces[id]
  const x = i % width
  const y = Math.floor(i / width)
  const distance = (p.x - x) ** 2 + (p.y - y) ** 2
  if (distance < p.best) {
    p.best = distance
    p.anchor = i
  }
  visitNeighbours(i, next => {
    const other = labels[next]
    if (other === id) return
    p.links.add(other)
    if (p.type === 1 && provinces[other].type === 2) p.coast = [i, other]
    if (p.type === 2 && provinces[other].type === 1) p.coast = [i, other]
  })
}

// Provinces in the same area are joined by a direct border.
function groups(allowedType, limit) {
  const regions = []
  const visited = new Set()
  for (let id = 1; id < provinces.length; id++) {
    if (visited.has(id) || provinces[id].type !== allowedType) continue
    const list = [id]
    visited.add(id)
    for (let i = 0; i < list.length && list.length < limit; i++) {
      for (const next of provinces[list[i]].links) {
        if (visited.has(next) || provinces[next].type !== allowedType || provinces[next].owner !== provinces[id].owner) continue
        list.push(next)
        visited.add(next)
        if (list.length >= limit) break
      }
    }
    regions.push(list)
  }
  return regions
}

const states = groups(1, political ? 12 : 7)
const landToState = new Map()
states.forEach((state, index) => state.forEach(id => landToState.set(id, index + 1)))
const seas = groups(2, political ? 18 : 14)
const lakes = groups(0, 10000)
// Include a lake in a neighbouring land region without making it a land province.
const lakeByState = new Map()
for (const lake of lakes) {
  const border = [...provinces[lake[0]].links, ...lake.flatMap(p => [...provinces[p].links])]
    .find(id => provinces[id].type === 1)
  const state = landToState.get(border)
  lakeByState.set(state, (lakeByState.get(state) ?? []).concat(lake))
}
const airRegions = []
const assignedStates = new Set()
for (let id = 1; id <= states.length; id++) {
  if (assignedStates.has(id)) continue
  const linkedStates = [id]
  assignedStates.add(id)
  for (let j = 0; political && j < linkedStates.length && linkedStates.length < 5; j++) {
    const adjacent = new Set(states[linkedStates[j] - 1].flatMap(province => [...provinces[province].links])
      .map(province => landToState.get(province)).filter(Boolean))
    for (const next of adjacent) {
      if (assignedStates.has(next)) continue
      assignedStates.add(next)
      linkedStates.push(next)
      if (linkedStates.length === 5) break
    }
  }
  airRegions.push(linkedStates.flatMap(state => [...states[state - 1], ...(lakeByState.get(state) ?? [])]))
}
const regions = airRegions.concat(seas)
assert.equal(new Set(regions.flat()).size, provinces.length - 1)
assert.equal(regions.flat().length, provinces.length - 1)
removeStaleGeneratedFiles('history/states', states.length)
removeStaleGeneratedFiles('map/strategicregions', regions.length)

function bitmap(beforePixels, w, h, bytesPerPixel) {
  const stride = Math.ceil(w * bytesPerPixel / 4) * 4
  const file = Buffer.alloc(beforePixels.length + stride * h)
  beforePixels.copy(file)
  file.writeUInt32LE(file.length, 2)
  file.writeInt32LE(w, 18)
  file.writeInt32LE(h, 22)
  file.writeUInt32LE(stride * h, 34)
  return { file, stride, start: beforePixels.length }
}

function format(name, w, h, bpp) {
  // Keep the target game's palette and header, then generate new pixel data.
  const base = fs.readFileSync(path.join(game, 'map', name))
  assert.equal(base.readUInt16LE(28), bpp * 8)
  return bitmap(base.subarray(0, base.readUInt32LE(10)), w, h, bpp)
}

const provinceMap = format('provinces.bmp', width, height, 3)
const terrain = format('terrain.bmp', width, height, 1)
const rivers = format('rivers.bmp', width, height, 1)
const cities = format('cities.bmp', width, height, 1)
const palette = provinces.map((_, id) => (id * 0x6328e7) & 0xffffff)
const definitions = ['0;0;0;0;land;false;unknown;0']
const stats = { land: 0, lake: 0, sea: 0 }
const terrainVotes = geo ? new Uint32Array(provinces.length * geo.biomes.length) : null
if (geo) for (let i=0; i<pixels; i++) {
  if (land[i] === 1) terrainVotes[labels[i] * geo.biomes.length + geo.surfaces[i]]++
}
for (let id = 1; id < provinces.length; id++) {
  const p = provinces[id]
  const color = palette[id]
  const type = ['lake', 'land', 'sea'][p.type]
  stats[type]++
  p.terrain = ['lakes', 'plains', 'ocean'][p.type]
  if (geo && p.type===1) {
    const sum = new Map()
    for (let k=0; k<geo.biomes.length; k++) {
      const votes=terrainVotes[id*geo.biomes.length+k]
      const {key}=geo.biomes[k]
      sum.set(key,(sum.get(key)??0)+votes)
    }
    p.terrain=[...sum.entries()].sort((a,b)=>b[1]-a[1])[0][0]
  }
  definitions.push([id, color >> 16, color >> 8 & 255, color & 255, type, p.coast ? 'true' : 'false',
    p.terrain, p.type === 2 ? 0 : 1].join(';'))
}
for (let i = 0; i < pixels; i++) {
  const x = i % width
  const y = Math.floor(i / width)
  const row = (height - 1 - y) * terrain.stride
  provinceMap.file.writeUIntLE(palette[labels[i]], provinceMap.start + row * 3 + x * 3, 3)
  terrain.file[terrain.start + row + x] = land[i] === 1 ?
    (geo ? geo.biomes[geo.surfaces[i]].index : level(x,y) > 130 ? 11 : 0) :
    (geo && land[i]===0 ? 14 : 15)
  rivers.file[rivers.start + row + x] = water?.river[i] ? water.river[i]-1 : land[i] === 1 ? 255 : 254
  cities.file[cities.start + row + x] = 254
}
for (const [name, asset] of Object.entries({ provinces: provinceMap, terrain, rivers, cities })) {
  save('map/' + name + '.bmp', asset.file)
}

const normal = format('world_normal.bmp', width / 2, height / 2, 3)
for (let y = 0; y < height / 2; y++) {
  for (let x = 0; x < width / 2; x++) {
    const dx = level(Math.max(0, x * 2 - 2), y * 2) - level(Math.min(width - 1, x * 2 + 2), y * 2)
    const dy = level(x * 2, Math.min(height - 1, y * 2 + 2)) - level(x * 2, Math.max(0, y * 2 - 2))
    const length = Math.hypot(dx, dy, 28)
    const i = normal.start + (height / 2 - 1 - y) * normal.stride + x * 3
    normal.file[i] = 128 + 127 * 28 / length
    normal.file[i + 1] = 128 + 127 * dy / length
    normal.file[i + 2] = 128 + 127 * dx / length
  }
}
const trees = format('trees.bmp', 1500, 750, 1)
if (geo) {
  for (let y=0;y<750;y++) for(let x=0;x<1500;x++){
    const px=Math.floor((x+0.5)*width/1500),py=Math.floor((y+0.5)*height/750)
    const i=py*width+px
    const tree=land[i]===1?geo.biomes[geo.surfaces[i]].tree:0
    if(tree && ((Math.imul(x+11,18253)^Math.imul(y+17,9973))&15)<8) {
      trees.file[trees.start+(749-y)*trees.stride+x]=tree
    }
  }
}
save('map/world_normal.bmp', normal.file)
save('map/trees.bmp', trees.file)
save('map/heightmap.bmp', heightmap)
save('map/definition.csv', definitions.join('\r\n') + '\r\n')

const tags = political ? political.countries.map(country => country.tag) : ['PAV', 'EAS']
const unitStart = []
const capitals = []
const stacks = []
const buildings = []
const hubs = []
const railways = []
const weatherPositions = []
const testLocalization = [
  ' PAV:0 "West Test District"', ' PAV_DEF:0 "the West Test District"', ' PAV_ADJ:0 "Western"',
  ' EAS:0 "East Test District"', ' EAS_DEF:0 "the East Test District"', ' EAS_ADJ:0 "Eastern"',
  ' PACT_TEST_BOOKMARK:0 "PACT OF PAVLODAR"', ' PACT_TEST_DESC:0 "Map v1.0 technical test."'
]
const localization = political ? [
  ' PACT_TEST_BOOKMARK:0 "PACT OF PAVLODAR"',
  ' PACT_TEST_DESC:0 "Political map draft"',
  ' pact_test_focus:0 "Develop the first plans"'
] : testLocalization
const russian = [
  ' PACT_TEST_BOOKMARK:0 "PACT OF PAVLODAR"',
  ' PACT_TEST_DESC:0 "Первая политическая карта"',
  ' pact_test_focus:0 "Подготовить первые планы"'
]
if (political) {
  for (const { tag, name, en } of political.countries) {
    for (const suffix of ['', '_DEF', '_ADJ', '_neutrality', '_neutrality_DEF', '_neutrality_ADJ']) {
      localization.push(` ${tag}${suffix}:0 "${en}"`)
      russian.push(` ${tag}${suffix}:0 "${name}"`)
    }
  }
}
const xy = i => [i % width + 0.5, height - Math.floor(i / width) - 0.5]
function xyz(i) {
  const [x, z] = xy(i)
  return [x, level(Math.floor(x), height - 1 - Math.floor(z)) / 10, z]
}
for (let id = 1; id < provinces.length; id++) {
  const p = provinces[id]
  for (let position = 0; position < (p.type === 1 ? 8 : 2); position++) {
    stacks.push([id, position, ...xyz(p.anchor), 0, 0.5].join(';'))
  }
}
const ownership = states.map(list => political ?
  tags[provinces[list[0]].owner - 1] : tags[+(provinces[list[0]].x > width * 0.72)])
const deposits = geo ? require('./world-resources.cjs').resources({states,provinces,ownership,width,height,geo}) : null
const capitalMarks = []
for (const [index, tag] of tags.entries()) {
  if (political) {
    const { x, y } = political.countries[index]
    const mapX = Math.floor((x + 0.5) * width / political.width)
    const mapY = Math.floor((y + 0.5) * height / political.height)
    const id = labels[mapY * width + mapX]
    const state = landToState.get(id)
    assert.equal(ownership[state - 1], tag, 'Capital must be on land controlled by ' + tag)
    capitalMarks[index] = { x: mapX, y: mapY, province: id, state }
    unitStart[index] = id
    capitals[index] = state
    localization.push(` VICTORY_POINTS_${id}:0 "Capital of ${political.countries[index].en}"`)
    russian.push(` VICTORY_POINTS_${id}:0 "Столица — ${political.countries[index].name}"`)
    continue
  }
  const desiredX = width * (index === 0 ? 0.49 : 0.71)
  const desiredY = height * 0.35
  const ranked = states.flatMap((state, i) => ownership[i] === tag ? state : []).filter(id => provinces[id].size > 4500)
    .sort((a,b) => Math.hypot(provinces[a].x-desiredX, provinces[a].y-desiredY)
      - Math.hypot(provinces[b].x-desiredX, provinces[b].y-desiredY))
  assert(ranked.length)
  unitStart[index] = ranked[0]
  capitals[index] = landToState.get(ranked[0])
}
for (const [index, state] of states.entries()) {
  const id = index + 1
  const tag = ownership[index]
  const capital = capitals.includes(id)
  const town = capital ? unitStart[capitals.indexOf(id)] : state.reduce((a,b) => provinces[a].size >= provinces[b].size ? a : b)
  const point = provinces[town].anchor
  const port = state.find(province => provinces[province].coast && provinces[province].size > 1000)
  const infrastructure = capital ? 3 : geo && state.length >= 7 &&
    state.some(province=>provinces[province].terrain==='plains') ? 2 : 1
  const portData = port ? provinces[port].coast : null
  for (const province of state) {
    const coast = provinces[province].coast
    if (coast) buildings.push([id, 'naval_base_spawn', ...xyz(coast[0]), 0, coast[1]].join(';'))
  }
  const sites = ['air_base', 'rocket_site_spawn', 'mega_gun_emplacement']
  if (capital) sites.push('industrial_complex', 'arms_factory')
  if (capital || portData) sites.push('supply_node')
  for (const type of sites) {
    buildings.push([id, type, ...xyz(point), 0, 0].join(';'))
  }
  if (capital || portData) hubs.push('1 ' + (capital ? town : port))
  save('history/states/' + id + '-Test.txt', `state = {
    id = ${id}
    name = "PACT_STATE_${id}"
    manpower = ${capital ? 320000 : geo ? Math.round(14000+deposits.result[index].area*
      (provinces[town].terrain==='plains'?2.5:0.8)) : 35000}
    state_category = ${capital ? 'city' : 'rural'}
    provinces = { ${state.join(' ')} }
    ${deposits ? 'resources = { ' + Object.entries(deposits.result[index].allocation)
      .map(([key,value])=>key+' = '+value).join(' ') + ' }' : ''}
    history = {
        owner = ${tag}
        add_core_of = ${tag}
        ${capital ? 'victory_points = { ' + town + ' 10 }' : ''}
        buildings = {
            infrastructure = ${infrastructure}
            ${capital ? 'industrial_complex = 2 arms_factory = 1' : ''}
            ${port ? port + ' = { naval_base = 1 }' : ''}
        }
    }
}
`)
  localization.push(` PACT_STATE_${id}:0 "District ${id}"`)
  russian.push(` PACT_STATE_${id}:0 "Область ${id}"`)
}
for (const [index, region] of regions.entries()) {
  const id = index + 1
  const sea = index >= airRegions.length
  const annualTemp = geo ? Math.round(region.reduce((sum,province)=>sum+
    (sea ? 1+26*provinces[province].y/height : geo.temperature[provinces[province].anchor]),0)/region.length) : 14
  const meanWet=geo ? region.reduce((sum,province)=>sum+(sea?57:geo.moisture[provinces[province].anchor]),0)/region.length : 0
  const weather = geo ? Array.from({length:12},(_,month)=>{
    const temperature=annualTemp-Math.round(Math.cos(month*Math.PI/6)*11)
    const precipitation=Math.max(0.07,Math.min(0.35,meanWet/270))
    const frozen=!sea&&temperature<1
    return `period = {
      between = { 0.${month} ${[30,27,30,29,30,29,30,30,29,30,29,30][month]}.${month} }
      temperature = { ${temperature-6}.0 ${temperature+6}.0 }
      no_phenomenon = ${(1-precipitation).toFixed(3)}
      ${frozen ? 'snow' : 'rain_light'} = ${precipitation.toFixed(3)}
    }`
  }).join('\n        ') : 'period = { between = { 0.0 30.11 } temperature = { 7.0 21.0 } no_phenomenon = 1.0 }'
  weatherPositions.push([id, ...xyz(provinces[region[0]].anchor), 'small'].join(';'))
  weatherPositions.push([id, ...xyz(provinces[region[0]].anchor), 'large'].join(';'))
  save('map/strategicregions/' + id + '-Test.txt', `strategic_region = {
    id = ${id}
    name = "PACT_STRATEGICREGION_${id}"
    provinces = { ${region.join(' ')} }
    ${sea ? 'naval_terrain = ocean' : ''}
    weather = {
        ${weather}
    }
}
`)
  localization.push(` PACT_STRATEGICREGION_${id}:0 "${sea ? 'Ocean sector' : 'Air region'} ${id}"`)
  russian.push(` PACT_STRATEGICREGION_${id}:0 "${sea ? 'Морская зона' : 'Воздушная зона'} ${id}"`)
}
save('map/default.map', `definitions = "definition.csv"
provinces = "provinces.bmp"
positions = "positions.txt"
terrain = "terrain.bmp"
rivers = "rivers.bmp"
heightmap = "heightmap.bmp"
tree_definition = "trees.bmp"
continent = "continent.txt"
adjacency_rules = "adjacency_rules.txt"
adjacencies = "adjacencies.csv"
ambient_object = "ambient_object.txt"
seasons = "seasons.txt"
tree = { 3 4 7 10 }
`)
save('map/adjacencies.csv', 'From;To;Type;Through;start_x;start_y;stop_x;stop_y;adjacency_rule_name;Comment\n-1;-1;;-1;-1;-1;-1;-1;-1\n')
// Stock generic portraits and triggers still refer to these continent keys.
save('tutorial/tutorial.txt', 'tutorial = { }\n')
save('map/continent.txt', 'continents = { europe north_america south_america australia africa asia middle_east }\n')
save('map/unitstacks.txt', stacks.join('\n') + '\n')
save('map/weatherpositions.txt', weatherPositions.join('\n') + '\n')

for (const [index, start] of unitStart.entries()) {
  const seen = new Map([[start, null]])
  const pending = [start]
  let destination
  for (let i = 0; i < pending.length && !destination; i++) {
    const id = pending[i]
    if (id !== start && hubs.includes('1 ' + id)) {
      destination = id
      break
    }
    for (const next of provinces[id].links) {
      const state = landToState.get(next)
      if (!state || ownership[state - 1] !== tags[index] || seen.has(next)) continue
      seen.set(next, id)
      pending.push(next)
    }
  }
  if (!destination && political && pending.length > 1) {
    destination = pending.at(Math.min(3, pending.length - 1))
    const state = landToState.get(destination)
    hubs.push('1 ' + destination)
    buildings.push([state, 'supply_node', ...xyz(provinces[destination].anchor), 0, 0].join(';'))
  }
  assert(destination, 'Each capital must connect to a supply hub')
  const route = []
  for (let id = destination; id !== null; id = seen.get(id)) route.push(id)
  railways.push('1 ' + route.length + ' ' + route.reverse().join(' '))
}
save('map/supply_nodes.txt', hubs.join('\r\n') + '\r\n')
save('map/railways.txt', railways.join('\r\n') + '\r\n')
save('map/buildings.txt', buildings.join('\r\n'))
for (const name of ['positions', 'ambient_object', 'adjacency_rules', 'seasons']) save('map/' + name + '.txt', '')
save('common/country_tags/pact.txt', tags.map(tag => tag + ' = "countries/' + tag + '.txt"').join('\n') + '\n')
for (const [index, tag] of tags.entries()) {
  const color = political ? political.countries[index].color.join(' ') : index ? '170 114 75' : '61 132 125'
  save('common/countries/' + tag + '.txt', `graphical_culture = western_european_gfx
graphical_culture_2d = western_european_2d
color = { ${color} }
`)
  save('history/countries/' + tag + ' - Test.txt', `capital = ${capitals[index]}
oob = "${tag}_test"
set_technology = { infantry_weapons = 1 }
set_stability = 0.6
set_war_support = 0.3
set_convoys = 20
set_politics = { ruling_party = neutrality elections_allowed = no }
set_popularities = { neutrality = 100 }
`)
  save('history/units/' + tag + '_test.txt', `division_template = {
    name = "Test Infantry"
    regiments = { infantry = { x = 0 y = 0 } infantry = { x = 0 y = 1 } }
}
units = {
    division = {
        name = "Test Division"
        location = ${unitStart[index]}
        division_template = "Test Infantry"
        start_equipment_factor = 1.0
    }
}
`)
}
save('common/names/pact_test.txt', tags.map(tag => `${tag} = {
    male = { names = { Arlen Darin Ivar Leon Oren Rian } }
    female = { names = { Aira Elin Iona Lina Mira Rina } }
    surnames = { Arden Belar Karden Maren Nord Varen }
}`).join('\n'))
const featured = political ? ['QDV', 'QIM', 'QDN', 'QAD', 'QMD'] : tags
save('common/bookmarks/pact.txt', `bookmarks = {
    bookmark = {
        name = "PACT_TEST_BOOKMARK"
        desc = "PACT_TEST_DESC"
        date = 1936.1.1.12
        picture = "GFX_select_date_1936"
        default_country = "${featured[0]}"
        default = yes
        ${featured.map(tag => '"' + tag + '" = { ideology = neutrality }').join('\n        ')}
        "---" = { history = "OTHER_GATHERING_STORM_DESC" }
    }
}
`)
save('localisation/english/pact_l_english.yml', '\uFEFFl_english:\n' + localization.join('\n') + '\n')
if (political) save('localisation/russian/pact_l_russian.yml', '\uFEFFl_russian:\n' + russian.join('\n') + '\n')
save('common/national_focus/test.txt', 'focus_tree = { id = generic_focus default = yes focus = { id = pact_test_focus icon = GFX_goal_generic_construct_civ_factory x = 0 y = 0 cost = 1 completion_reward = { add_political_power = 10 } } }\n')
const replacements = [
  'history/states', 'history/countries', 'history/units', 'map/strategicregions', 'map/supplyareas',
  'common/bookmarks', 'events', 'common/national_focus', 'common/on_actions',
  'common/decisions', 'common/scripted_diplomatic_actions', 'common/ai_strategy_plans', 'common/ai_strategy'
]
const title = detailed ? 'PACT OF PAVLODAR - World Geography' :
  political ? 'PACT OF PAVLODAR - Political Draft' : 'PACT OF PAVLODAR - Map Test'
const descriptor = 'name="' + title + '"\nversion="0.1"\nsupported_version="1.20.*"\n' +
  replacements.map(key => 'replace_path="' + key + '"').join('\n') + '\n'
save('descriptor.mod', descriptor)
const modRef = 'mod/' + modName + '.mod'
fs.writeFileSync(path.join(output, modRef), descriptor + 'path="' + mod.replaceAll('\\','/') + '"\n')
fs.writeFileSync(path.join(output, 'dlc_load.json'), JSON.stringify({ enabled_mods: [modRef], disabled_dlcs: [] }))
console.log(JSON.stringify({ width, height, provinces: stats, states: states.length, regions: regions.length,
  capitals, unitStart, mod, output }, null, 2))
if (political) require('./render-political-preview.cjs').render({
  output, width, height, level, labels, provinces, landToState, capitalMarks, political
})
if (geo) require('./render-world-geography.cjs').writeGeography({
  output, save, width, height, labels, provinces, land, capitalMarks, political, geo, water, deposits
})





