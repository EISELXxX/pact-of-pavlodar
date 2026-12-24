const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { PNG } = require('pngjs')
const { png, tga } = require('./nation-flags.cjs')

const source = path.join(__dirname, 'inputs/studio-x/portrait-styles')
const sheets = [
  ['portrait-main', 4, 2, ['QDV', 'QDN', 'QMD', 'QIM', 'QAD', 'QNR', 'QAR']],
  ['portrait-north', 3, 1, ['QMK', 'QZK', 'QRS']],
  ['portrait-institutions', 3, 2, ['QOT', 'QAB', 'QTS', 'QNS', 'QLP']],
]
const width = 156
const height = 210

function renderCampaignPortraits(save) {
  const tags = new Set()
  for (const [sheet, columns, rows, people] of sheets) {
    const data = fs.readFileSync(path.join(source, sheet + '.png'))
    const dimensions = PNG.sync.read(data)
    const embedded = '<image width="' + dimensions.width + '" height="' + dimensions.height +
      '" xlink:href="data:image/png;base64,' + data.toString('base64') + '"/>'
    const cellWidth = dimensions.width / columns
    const cellHeight = dimensions.height / rows
    people.forEach((tag, index) => {
      assert(!tags.has(tag), tag)
      const x = Math.round(index % columns * cellWidth)
      const y = Math.round(Math.floor(index / columns) * cellHeight)
      const viewBox = [x, y, Math.round(cellWidth), Math.round(cellHeight)].join(' ')
      const body = '<svg width="' + width + '" height="' + height + '" viewBox="' + viewBox +
        '" preserveAspectRatio="xMidYMid slice">' + embedded + '</svg>'
      save('gfx/leaders/PACT/' + tag + '.tga', tga(png(width, height, body)))
      tags.add(tag)
    })
  }
  assert.equal(tags.size, 15)
}

module.exports = { renderCampaignPortraits }
