const { countries, countryAt } = require('./political-map.cjs')

function hash(x, y, salt) {
  let n = Math.imul(x + salt, 0x27d4eb2d) ^ Math.imul(y + 541, 0x165667b1)
  n = Math.imul(n ^ (n >>> 15), 0x85ebca6b)
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296
}

function sites(width, height, spacing, salt) {
  const columns = Math.ceil(width / spacing) + 5
  const rows = Math.ceil(height / spacing) + 5
  const xs = new Float32Array(rows * columns)
  const ys = new Float32Array(rows * columns)
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const index = row * columns + col
      xs[index] = (col - 2 + 0.13 + hash(col, row, salt) * 0.74) * spacing
      ys[index] = (row - 2 + 0.13 + hash(col, row, salt + 71) * 0.74) * spacing
    }
  }
  return { columns, rows, xs, ys, spacing }
}

function nearest(x, y, grid) {
  const { spacing, columns, xs, ys } = grid
  const col = Math.floor(x / spacing) + 2
  const row = Math.floor(y / spacing) + 2
  let bestDist = Infinity, bestSite = 0
  for (let ry = Math.max(0, row - 2); ry <= Math.min(row + 2, grid.rows - 1); ry++) {
    const start = ry * columns
    for (let cx = Math.max(0, col - 2); cx <= Math.min(col + 2, columns - 1); cx++) {
      const id = start + cx
      const dx = xs[id] - x
      const dy = ys[id] - y
      const distance = dx * dx + dy * dy
      if (distance >= bestDist) continue
      bestDist = distance
      bestSite = id
    }
  }
  return bestSite
}

function warp(size, slow, fast) {
  return Float32Array.from({ length: size }, (_, n) =>
    12 * Math.sin(n / slow) + 5 * Math.sin(n / fast) + 2 * Math.sin(n / 4.8))
}

function tessellate(width, height, land) {
  const landSites = sites(width, height, 43, 17)
  const seaSites = sites(width, height, 123, 53)
  const owner = new Uint8Array(width * height)
  const cells = new Int32Array(width * height)
  const warpHoriz = warp(height, 44, 13)
  const warpVert = warp(width, 52, 17)
  const stride = 100000
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      const type = land[i]
      const country = type === 1 ? countryAt(x, y, width, height) : 0
      owner[i] = country
      const grid = type === 1 ? landSites : seaSites
      const jitter = type === 1 ? 1 : 0.6
      const center = nearest(x + warpHoriz[y] * jitter, y + warpVert[x] * jitter, grid)
      cells[i] = ((countries.length + 1) * type + country) * stride + center
    }
  }
  return { cells, owner }
}

module.exports = { tessellate, sites, nearest }

