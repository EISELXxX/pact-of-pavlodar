const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { PNG } = require('pngjs')

const draft = PNG.sync.read(fs.readFileSync(path.join(__dirname, 'inputs/political-draft.png')))
const atlas = PNG.sync.read(fs.readFileSync(path.join(__dirname, '../Atlas-v1.0/land.png')))
const { width, height } = draft

// Capital locations are in pixels of the annotated original, measured from the top left.
// Colors are for the prototype. Labels follow the handwritten draft where legible.
const countries = [
  { tag: 'QDN', name: 'Данияльская Демократическая Конфедерация', en: 'Daniyalian Democratic Confederation', x: 178, y: 409, color: [111, 143, 212] },
  { tag: 'QZK', name: 'Захарский-новосибирский империал', en: 'Zakhar-Novosibirsk Imperial', x: 558, y: 327, color: [84, 155, 153] },
  { tag: 'QAD', name: 'Четвертый адамский рейх', en: 'Fourth Adamite Reich', x: 397, y: 477, color: [177, 118, 179] },
  { tag: 'QMK', name: 'Максимильянская империя', en: 'Maximilian Empire', x: 481, y: 632, color: [203, 160, 86] },
  { tag: 'QIM', name: 'Орумбаевское Королевство', en: 'Kingdom of Orumbay', x: 299, y: 726, color: [191, 112, 111] },
  { tag: 'QAR', name: 'Арманско-Сериковское шахство', en: 'Arman-Serikov Shahdom', x: 668, y: 827, color: [124, 151, 95] },
  { tag: 'QRS', name: 'Улано-Расульско-Жангирская уния', en: 'Ulan-Rasul-Zhangir Union', x: 615, y: 473, color: [118, 164, 198] },
  { tag: 'QNR', name: 'Нурасыльское ханство', en: 'Nurasyl Khanate', x: 864, y: 594, color: [174, 132, 93] },
  { tag: 'QOT', name: 'Орден тёмных тхэквондистов', en: 'Order of Dark Taekwondo', x: 947, y: 384, color: [132, 100, 169] },
  { tag: 'QAB', name: 'Амбрелла', en: 'Umbrella', x: 1028, y: 418, color: [204, 115, 142] },
  { tag: 'QMD', name: 'Мадьярское государство', en: 'Madyar State', x: 1051, y: 508, color: [183, 125, 75] },
  { tag: 'QTS', name: 'Академический союз № 39', en: 'Academic Union No. 39', x: 1308, y: 318, color: [87, 169, 126] },
  { tag: 'QNS', name: 'Республика Девятой школы', en: 'Republic of the Ninth School', x: 1324, y: 442, color: [101, 130, 191] },
  { tag: 'QLP', name: 'Консорциум «Лидер Плюс»', en: 'Leader Plus Consortium', x: 1508, y: 271, color: [197, 159, 85] },
  { tag: 'QDV', name: 'Корейско-Амбрельная Империя', en: 'Korean-Umbrella Empire', x: 1451, y: 632, color: [74, 146, 176] }
]
const area = width * height
const land = new Uint8Array(area)
const red = new Uint8Array(area)
const wall = new Uint8Array(area)
const zones = new Int32Array(area)
const queue = new Int32Array(area)
for (let i = 0; i < area; i++) {
  const x = i % width
  const y = Math.floor(i / width)
  const ax = Math.floor((x + 0.5) * atlas.width / width)
  const ay = Math.floor((y + 0.5) * atlas.height / height)
  land[i] = atlas.data[(ay * atlas.width + ax) * 4] > 127
  const [r, g, b] = draft.data.subarray(i * 4, i * 4 + 3)
  red[i] = r >= 120 && r > g * 1.5 && r > b * 1.4
}

function neighbours(i, visit) {
  const x = i % width
  if (x !== 0) visit(i - 1)
  if (x !== width - 1) visit(i + 1)
  if (i >= width) visit(i - width)
  if (i < area - width) visit(i + width)
}

for (let first = 0; first < area; first++) {
  if (red[first] !== 1) continue
  let end = 1
  queue[0] = first
  red[first] = 2
  for (let q = 0; q < end; q++) {
    const i = queue[q]
    const x = i % width
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (x + dx < 0 || x + dx >= width) continue
      const next = i + dy * width + dx
      if (red[next] !== 1) continue
      red[next] = 2
      queue[end++] = next
    }
  }
  if (end < 42) continue
  for (let q = 0; q < end; q++) {
    const i = queue[q]
    const x = i % width
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (x + dx < 0 || x + dx >= width) continue
      wall[i + dy * width + dx] = 1
    }
  }
}

// Bridge the hand-drawn gaps at the shores of the central isthmus.
function closeBorder(points) {
  for (let k = 1; k < points.length; k++) {
    const [x0, y0] = points[k - 1]
    const [x1, y1] = points[k]
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))
    for (let t = 0; t <= steps; t++) {
      const x = Math.round(x0 + (x1 - x0) * t / steps)
      const y = Math.round(y0 + (y1 - y0) * t / steps)
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (x + dx >= 0 && x + dx < width && y + dy >= 0 && y + dy < height) wall[(y + dy) * width + x + dx] = 1
      }
    }
  }
}
closeBorder([[984, 260], [988, 278], [990, 297], [984, 309], [977, 319]])
const components = [null]
for (let first = 0; first < area; first++) {
  if (!land[first] || wall[first] || zones[first]) continue
  const region = components.length
  let end = 1
  queue[0] = first
  zones[first] = region
  let sumX = 0, sumY = 0
  for (let q = 0; q < end; q++) {
    const i = queue[q]
    sumX += i % width
    sumY += Math.floor(i / width)
    neighbours(i, next => {
      if (!land[next] || wall[next] || zones[next]) return
      zones[next] = region
      queue[end++] = next
    })
  }
  components.push({ size: end, x: Math.round(sumX / end), y: Math.round(sumY / end), owners: [] })
}

function assign(x, y, countryId) {
  const zone = zones[y * width + x]
  assert(zone > 0, 'Political seed is not on open land: ' + x + ',' + y)
  const owners = components[zone].owners
  assert(!owners.length || owners[0] === countryId, 'Two countries share a region near ' + x + ',' + y)
  if (!owners.length) owners.push(countryId)
}
countries.forEach((country, index) => assign(country.x, country.y, index + 1))

// Offshore outlines are open where the brush stopped in the ocean.
// Use their visible shape to assign intact islands, then attach unmarked islands to their nearest coast.
const daniyalOutline = [
  [0, 314], [47, 242], [160, 160], [252, 99], [360, 73], [420, 70],
  [443, 95], [462, 169], [467, 226], [460, 262], [429, 317], [396, 366],
  [346, 409], [293, 429], [241, 440], [233, 451], [234, 496], [200, 521],
  [160, 530], [109, 531], [76, 519], [55, 482], [42, 450], [50, 410], [0, 399]
]
const abrellaOutline = [
  [1007, 374], [1033, 374], [1059, 390], [1067, 418], [1049, 450],
  [1028, 478], [1025, 509], [1032, 554], [1033, 599], [1014, 626],
  [988, 642], [950, 640], [893, 617], [908, 590], [932, 565], [969, 543],
  [991, 511], [980, 486], [954, 465], [951, 443], [963, 415], [983, 386]
]
function inside(x, y, points) {
  let result = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i]
    const [xj, yj] = points[j]
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) result = !result
  }
  return result
}
for (const component of components.slice(1)) {
  if (component.owners.length) continue
  if (inside(component.x, component.y, daniyalOutline)) component.owners.push(1)
  if (inside(component.x, component.y, abrellaOutline)) component.owners.push(10)
}
assign(540, 746, 6)

const nearby = new Uint8Array(area)
const distance = new Uint16Array(area)
distance.fill(65535)
let end = 0
for (let i = 0; i < area; i++) {
  const country = zones[i] ? components[zones[i]].owners[0] : 0
  if (!country) continue
  nearby[i] = country
  distance[i] = 0
  queue[end++] = i
}
for (let q = 0; q < end; q++) {
  const i = queue[q]
  neighbours(i, next => {
    if (nearby[next]) return
    nearby[next] = nearby[i]
    distance[next] = distance[i] + 1
    queue[end++] = next
  })
}
const inferred = []
const closest = new Uint16Array(components.length)
const islandOwner = new Uint8Array(components.length)
closest.fill(65535)
for (let i = 0; i < area; i++) {
  const zone = zones[i]
  if (!zone || components[zone].owners.length || distance[i] >= closest[zone]) continue
  closest[zone] = distance[i]
  islandOwner[zone] = nearby[i]
}
const owner = new Uint8Array(area)
for (let i = 0; i < area; i++) {
  const zone = zones[i]
  owner[i] = zone ? components[zone].owners[0] || islandOwner[zone] : nearby[i]
}
for (const [index, component] of components.entries()) {
  if (!component || component.owners.length || component.size < 150) continue
  inferred.push({ x: component.x, y: component.y, area: component.size, tag: countries[islandOwner[index] - 1].tag })
}

function countryAt(x, y, targetWidth, targetHeight) {
  const px = Math.min(width - 1, Math.floor((x + 0.5) * width / targetWidth))
  const py = Math.min(height - 1, Math.floor((y + 0.5) * height / targetHeight))
  return owner[py * width + px]
}

if (require.main === module) {
  console.log(JSON.stringify({ countries: countries.length, inferredIslands: inferred }, null, 2))
}
module.exports = { countries, width, height, countryAt, inferred }

