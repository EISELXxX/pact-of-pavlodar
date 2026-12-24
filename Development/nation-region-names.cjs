const fs = require('node:fs')
const path = require('node:path')

const direction = [
  ['восток','East'],['юго-восток','Southeast'],['юг','South'],['юго-запад','Southwest'],
  ['запад','West'],['северо-запад','Northwest'],['север','North'],['северо-восток','Northeast'],
]
const landforms = {
  forest:['лесной округ','woodland'],mountain:['горный округ','highlands'],
  hills:['предгорья','foothills'],marsh:['пойма','wetlands'],desert:['сухая степь','drylands'],
  jungle:['лесная долина','forest valley'],plains:['равнина','plain'],
}
const seas=[
  [0.15,0.30,'Уайтхолмское море','Whiteholm Sea'],
  [0.37,0.11,'Северное Кедровое море','Cedar Sea'],
  [0.69,0.10,'Море Белого Пояса','White Belt Sea'],
  [0.92,0.25,'Океан Двух Печатей','Ocean of the Two Seals'],
  [0.57,0.54,'Амбрельский залив','Umbrella Gulf'],
  [0.23,0.65,'Залив Трёх Корон','Gulf of the Three Crowns'],
  [0.06,0.83,'Западный океан','Western Ocean'],
  [0.45,0.91,'Южное море','Southern Sea'],
  [0.79,0.78,'Ханбёльский бассейн','Hanbyeol Basin'],
]
const labels = [
  ['внешний сектор','outer sector'],['открытые воды','open waters'],['дальний рейд','outer roads'],
  ['прибрежный сектор','coastal sector'],['банки','banks'],['шельф','shelf'],['проход','passage'],
]
const radiusBand = [['ближний','inner'],['средний','middle'],['дальний','outer'],['пограничный','frontier']]
const sector = (x,y) => (Math.round(Math.atan2(y,x)*4/Math.PI)+8)%8

function provinceList(text){
  return text.match(/\bprovinces\s*=\s*\{([^}]+)\}/)[1].trim().split(/\s+/).map(Number)
}
function center(ids,anchors){
  const points=ids.map(id=>anchors.get(id)).filter(Boolean)
  return {
    x:points.reduce((a,p)=>a+p.x,0)/points.length,
    y:points.reduce((a,p)=>a+p.y,0)/points.length,
  }
}
function closest(items,point,position=id=>id){
  return items.reduce((best,item)=>{
    const p=position(item),a=position(best)
    return Math.hypot(p.x-point.x,p.y-point.y)<Math.hypot(a.x-point.x,a.y-point.y)?item:best
  })
}
function nameRegions({mod,locations,states,provinces,anchors,type,localize,width,height}) {
  const used=new Set()
  const names=[]
  const districts=[...states.values()].sort((a,b)=>a.id-b.id)
  function unique(ru,en,alts){
    const all=[[ru,en],...alts]
    const found=all.find(([name])=>!used.has(name))
    if(!found)throw new Error('Repeated map name '+ru)
    used.add(found[0])
    return found
  }
  for(const state of districts){
    const cities=locations.filter(c=>c.tag===state.owner)
    const main=cities.filter(c=>c.state===state.id).sort((a,b)=>b.points-a.points)[0]
    const ids=provinceList(state.contents), point=center(ids,anchors)
    const near=main??closest(cities,point)
    const [ruDir,enDir]=direction[sector(point.x-near.x,point.y-near.y)]
    const [ruLand,enLand]=landforms[provinces.get(ids[0]).terrain]??landforms.plains
    const alternatives=[
      [near.name+' — '+ruDir+' / '+ruLand,near.en+' '+enDir+' '+enLand],
      ...radiusBand.map(([ru,en])=>[near.name+' — '+ru+' '+ruDir,near.en+' '+en+' '+enDir]),
      ...Object.values(landforms).map(([ru,en])=>[near.name+' — '+ru+' ('+ruDir+')',near.en+' '+en+' ('+enDir+')']),
    ]
    const [ru,en]=unique(main?near.name:near.name+' — '+ruDir,main?near.en:near.en+' '+enDir,alternatives)
    localize('PACT_STATE_'+state.id,ru,en)
    names.push({id:state.id,tag:state.owner,ru,en})
  }
  const folder=path.join(mod,'map/strategicregions')
  const regions=fs.readdirSync(folder).filter(n=>n.endsWith('.txt')).map(name=>{
    const text=fs.readFileSync(path.join(folder,name),'utf8')
    return {id:+text.match(/\bid\s*=\s*(\d+)/)[1],ids:provinceList(text)}
  }).sort((a,b)=>a.id-b.id)
  let navalRegions=0
  for(const {id,ids} of regions){
    const point=center(ids,anchors)
    const sea=ids.filter(id=>type[id]===2).length>ids.length/2
    let name
    if(sea){
      navalRegions++
      const [x,y,ru,en]=closest(seas,point,entry=>({x:entry[0]*width,y:entry[1]*height}))
      const dir=sector(point.x-x*width,point.y-y*height)
      const [ruDir,enDir]=direction[dir]
      const alternatives=labels.map(([r,e])=>[ru+' — '+ruDir+', '+r,en+' '+enDir+' '+e])
      name=unique(ru+' — '+ruDir,en+' '+enDir,alternatives)
    }else{
      const candidates=ids.map(x=>provinces.get(x)).filter(Boolean)
      const tag=candidates.length?closest(candidates,point,p=>anchors.get(p.id)).state.owner:null
      const local=locations.filter(l=>l.tag===tag)
      const land=closest(local.length?local:locations,point)
      const d=sector(point.x-land.x,point.y-land.y)
      const [ru,en]=direction[d]
      const alternatives=direction.map(([r,e])=>['Воздушный округ '+land.name+' — '+r,land.en+' '+e+' Air District'])
      name=unique('Воздушный округ '+land.name,land.en+' Air District',
        [alternatives[d],...alternatives,...radiusBand.map(([r,e])=>['Воздушный округ '+land.name+' — '+r+' '+ru,land.en+' '+e+' '+en+' Air District'])])
    }
    localize('PACT_STRATEGICREGION_'+id,...name)
  }
  return {namedDistricts:names.length,namedStrategicRegions:regions.length,navalRegions}
}

module.exports={nameRegions}
