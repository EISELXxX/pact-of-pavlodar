const fs = require('node:fs')
const path = require('node:path')
const { PNG } = require('pngjs')

function render({ output, width, height, level, labels, provinces, landToState, capitalMarks, political }) {
  const pictureWidth = 2048
  const pictureHeight = 1024
  const politicalPreview = new PNG({ width: pictureWidth, height: pictureHeight })
  const provincePreview = new PNG({ width: pictureWidth, height: pictureHeight })
  const at = (x, y) => labels[Math.floor((y + 0.5) * height / pictureHeight) * width +
    Math.floor((x + 0.5) * width / pictureWidth)]
  function shade(rgb, factor) {
    return rgb.map(value => Math.max(0, Math.min(255, Math.round(value * factor))))
  }
  for (let y = 0; y < pictureHeight; y++) {
    for (let x = 0; x < pictureWidth; x++) {
      const id = at(x, y)
      const province = provinces[id]
      const sx = Math.floor((x + 0.5) * width / pictureWidth)
      const sy = Math.floor((y + 0.5) * height / pictureHeight)
      const elevation = level(sx, sy)
      let color, fine
      if (province.type === 1) {
        const rgb = political.countries[province.owner - 1].color
        const slope = level(Math.max(0, sx - 3), Math.max(0, sy - 3)) -
          level(Math.min(width - 1, sx + 3), Math.min(height - 1, sy + 3))
        color = shade(rgb, 1.05 + (elevation - 100) * 0.003 + slope * 0.016)
        fine = color
      } else {
        color = shade([41, 80, 107], 0.76 + elevation * 0.0035)
        fine = color
      }

      if (x > 0 && y > 0) {
        const previous = [at(x - 1, y), at(x, y - 1)]
        if (previous.some(p => provinces[p].type !== province.type)) {
          color = shade(color, 0.65)
          fine = color
        } else if (province.type === 1) {
          if (previous.some(p => provinces[p].owner !== province.owner)) {
            color = shade(color, 0.43)
            fine = color
          } else if (previous.some(p => landToState.get(p) !== landToState.get(id))) {
            fine = shade(color, 0.68)
          } else if (previous.some(p => p !== id)) {
            fine = shade(color, 0.84)
          }
        } else if (previous.some(p => p !== id)) {
          fine = shade(color, 0.89)
        }
      }

      const index = (y * pictureWidth + x) * 4
      politicalPreview.data.set([...color, 255], index)
      provincePreview.data.set([...fine, 255], index)
    }
  }
  fs.writeFileSync(path.join(output, 'politics-base.png'), PNG.sync.write(politicalPreview))
  fs.writeFileSync(path.join(output, 'provinces-base.png'), PNG.sync.write(provincePreview))
  const countries = political.countries.map((country, index) => {
    const owned = provinces.slice(1).filter(p => p.owner === index + 1)
    return { ...country, capital: capitalMarks[index], landProvinces: owned.length,
      landPixels: owned.reduce((pixels, p) => pixels + p.size, 0) }
  })
  fs.writeFileSync(path.join(output, 'politics.json'), JSON.stringify({
    sourceWidth: political.width, sourceHeight: political.height,
    width, height, countries, inferredIslands: political.inferred
  }, null, 2) + '\n')
}
module.exports = { render }
