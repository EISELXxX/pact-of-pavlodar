const { noise, WORLD_WIDTH, WORLD_HEIGHT } = require('./world-geography.cjs')
const assert = require('node:assert/strict')
const minerals = ['oil','aluminium','rubber','tungsten','steel','chromium','coal']
const targetByCountry = {
  QIM: 690, QDV: 720, QMD: 220, QZK: 290, QOT: 240, QAD: 210, QDN: 175,
  QMK: 160, QAR: 185, QRS: 100, QNR: 190, QAB: 75, QTS: 125, QNS: 145, QLP: 240
}
const preferred = {
  QIM: { oil:1.66, coal:1.21, chromium:1.25 }, QDV: { steel:1.45, tungsten:1.4, aluminium:1.4, rubber:1.45 },
  QOT: { tungsten:1.38, aluminium:1.48 }, QZK: { coal:1.45, oil:1.25, steel:1.46 },
  QAR: { oil:1.32, chromium:1.42 }, QNR: { chromium:1.35, oil:1.23 },
  QMD: { steel:1.18, aluminium:1.24 }, QLP: { coal:1.4, steel:1.25 },
  QDN: { oil:1.24, aluminium:1.28 }, QAB: { chromium:1.28, tungsten:1.34 }
}
function resources({ states, provinces, ownership, width, height, geo }) {
  const result=states.map((ids,s)=>{
    const owner=ownership[s]
    const area=ids.reduce((sum,id)=>sum+provinces[id].size,0)
    let x=0,y=0,temp=0,wet=0,relief=0
    for(const id of ids){
      const p=provinces[id],i=p.anchor
      x+=p.x*p.size; y+=p.y*p.size
      temp+=geo.temperature[i]*p.size;wet+=geo.moisture[i]*p.size
      relief+=(geo.heightPixels[i]-95)*p.size
    }
    x=x/area*WORLD_WIDTH/width
    y=y/area*WORLD_HEIGHT/height
    temp/=area;wet/=area;relief/=area
    const coast=ids.some(id=>provinces[id].coast)?1:0
    const scores={
      oil: 0.68 + 0.33*coast - Math.min(relief,70)*0.006,
      aluminium: 0.65 + relief*0.008,
      rubber: 0.31+Math.max(0,temp-11)*0.03+Math.max(0,wet-50)*0.014,
      tungsten: 0.49+relief*0.009,
      steel: 0.77+relief*0.004,
      chromium: 0.53+relief*0.007,
      coal: 0.76+Math.max(0,18-temp)*0.009
    }
    const weights=minerals.map((key,k)=>{
      const vein=noise(x,y,70,119+k*11)*0.6+noise(x,y,27,127+k*9)*0.4
      return [key,scores[key]*(0.56+0.96*vein)*(preferred[owner]?.[key]??1)]
    }).sort((a,b)=>b[1]-a[1])
    return { owner, area, x, y, weights: weights.slice(0,area>19000?3:2), allocation:{} }
  })
  for(const [tag,goal] of Object.entries(targetByCountry)){
    const rows=result.filter(r=>r.owner===tag)
    assert(rows.length,'Missing resource territory for '+tag)
    const weights=rows.flatMap((r,i)=>r.weights.map(([key,value])=>{
      const weight=value*Math.pow(Math.max(430,r.area),0.57)
      return {i,key,weight}
    }))
    let available=goal-weights.length
    assert(available>=0,tag+' target must cover at least two resources per state')
    const total=weights.reduce((sum,r)=>sum+r.weight,0)
    for(const entry of weights){
      const quota=available*entry.weight/total
      entry.fraction=quota-Math.floor(quota)
      rows[entry.i].allocation[entry.key]=1+Math.floor(quota)
    }
    const floor=rows.reduce((sum,r)=>sum+Object.values(r.allocation).reduce((a,b)=>a+b,0),0)
    weights.sort((a,b)=>b.fraction-a.fraction)
    for(const e of weights.slice(0,goal-floor))rows[e.i].allocation[e.key]++
  }
  const totals={}
  for(const {owner,allocation} of result){
    const sum=totals[owner]??={ quantity:0, states:0, materials:{} }
    assert(Object.keys(allocation).length>=2)
    sum.states++
    for(const [key,value] of Object.entries(allocation)){
      sum.materials[key]=(sum.materials[key]??0)+value
      sum.quantity+=value
    }
  }
  for(const [tag,goal] of Object.entries(targetByCountry))assert.equal(totals[tag].quantity,goal)
  return { result, totals, minerals }
}
module.exports={ resources }
