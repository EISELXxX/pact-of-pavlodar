const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {designs}=require('./nation-design.cjs')
const network=require('./nation-cities.cjs')
const {addSettlements}=require('./nation-settlements.cjs')
const {renderFlags}=require('./nation-flags.cjs')
const {addDetailedMap}=require('./nation-map-detail.cjs')

const source=path.join(__dirname,'refined-user')
const game=process.argv[2]??'D:/SteamLibrary/steamapps/common/Hearts of Iron IV'
const output=process.argv[3]?path.resolve(process.argv[3]):path.join(__dirname,'scenic-user')
const mapSource=path.join(source,'mod/pact_refined')
const mod=path.join(output,'mod/pact_nations')
const map=JSON.parse(fs.readFileSync(path.join(source,'politics.json'),'utf8'))
const geography=JSON.parse(fs.readFileSync(path.join(source,'geography.json'),'utf8'))
const {width,height}=map
const base=fs.readFileSync(path.join(mapSource,'map/provinces.bmp'))
const pixelsStart=base.readUInt32LE(10)
const provinces=new Map()
const stateByProvince=new Map()
const states=new Map()
const provinceByRgb=new Map()
const cfg=fs.readFileSync(path.join(mapSource,'map/definition.csv'),'utf8').trim().split(/\r?\n/)
for(const row of cfg){
  const [id,r,g,b,type,coast,terrain]=row.split(';')
  if(id==='0'||type!=='land')continue
  const province={id:+id,coast:coast==='true',terrain,pixels:0,sx:0,sy:0}
  provinceByRgb.set((+r<<16)+(+g<<8)+ +b,province)
  provinces.set(+id,province)
}
const stateFolder=path.join(mapSource,'history/states')
for(const name of fs.readdirSync(stateFolder)){
  const contents=fs.readFileSync(path.join(stateFolder,name),'utf8')
  const id=+contents.match(/id\s*=\s*(\d+)/)[1]
  const owner=contents.match(/owner\s*=\s*(\w+)/)[1]
  const ids=contents.match(/provinces\s*=\s*\{([^}]+)\}/)[1].trim().split(/\s+/).map(Number)
  states.set(id,{id,owner,name,contents})
  for(const province of ids)stateByProvince.set(province,id)
}
for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=pixelsStart+((height-1-y)*width+x)*3
  const p=provinceByRgb.get(base.readUIntLE(i,3))
  if(!p)continue
  p.pixels++;p.sx+=x;p.sy+=y
}
for(const p of provinces.values()){
  assert(p.pixels)
  p.x=p.sx/p.pixels
  p.y=p.sy/p.pixels
  p.state=states.get(stateByProvince.get(p.id))
  assert(p.state)
  p.navalBase=new RegExp('\\b'+p.id+'\\s*=\\s*\\{\\s*naval_base\\s*=').test(p.state.contents)
}

fs.mkdirSync(path.dirname(mod),{recursive:true})
fs.cpSync(mapSource,mod,{recursive:true})
function save(name,data){
  const dest=path.join(mod,name)
  fs.mkdirSync(path.dirname(dest),{recursive:true})
  fs.writeFileSync(dest,data)
}
function get(file){return fs.readFileSync(path.join(mod,file),'utf8')}
const locations=[]
const used=new Set()
const local={russian:get('localisation/russian/pact_l_russian.yml'),english:get('localisation/english/pact_l_english.yml')}
function localize(key,ru,en){
  for(const [language,value] of [['russian',ru],['english',en]]){
    const str=` ${key}:0 "${value.replaceAll('"','’')}"`
    const match=new RegExp('^ '+key+':[0-9]* .*$', 'm')
    local[language]=match.test(local[language])?local[language].replace(match,str):local[language].trimEnd()+'\n'+str+'\n'
  }
}
const ideas=[]
const ideaSprites=[]
const characters=[]
const rulers={
  QDV:['Давид Пак','David Pak'],QDN:['Даниял','Daniyal'],
  QIM:['Имран','Imran'],QAD:['Адам','Adam'],QMD:['Мадияр','Madiyar'],
  QAR:['Арман Серикович','Arman Serikovich'],QNR:['Нурасыл','Nurasyl'],
  QMK:['Максим','Maksim'],QZK:['Захар','Zakhar'],
}
const ideologyPath='common/ideologies/00_ideologies.txt'
let ideologies=fs.readFileSync(path.join(game,ideologyPath),'utf8')
for(const group of new Set(Object.values(designs).map(d=>d.group))){
  const header=new RegExp('(^\\s*'+group+'\\s*=\\s*\\{\\s*types\\s*=\\s*\\{)','m')
  assert(header.test(ideologies),'Missing ideology group '+group)
  const subtypes=Object.values(designs)
    .filter(d=>d.group===group)
    .map(d=>'\t\t\tpact_government_'+d.tag.toLowerCase()+' = { can_be_randomly_selected = no }')
  ideologies=ideologies.replace(header,(_,block)=>block+'\n'+subtypes.join('\n'))
}
const slots=new Map()
for(const country of map.countries){
  const {tag,capital}=country
  const d=designs[tag]
  assert(d,'No country profile for '+tag)
  assert.equal(provinces.get(capital.province).state.owner,tag)
  const cities=[{tag,province:capital.province,state:capital.state,x:capital.x,y:capital.y,name:d.capital,en:d.enCapital,
    role:'capital',points:12}]
  used.add(capital.province)
  for(const [name,en,px,py,role] of d.cities){
    const targetX=px*width/map.sourceWidth,targetY=py*height/map.sourceHeight
    const candidates=[...provinces.values()].filter(p=>p.state.owner===tag&&p.pixels>=95&&!used.has(p.id)&&
      (!role||p.coast)&&cities.every(c=>Math.hypot(p.x-c.x,p.y-c.y)>36))
    candidates.sort((a,b)=>{
      const cost=p=>Math.hypot(p.x-targetX,p.y-targetY)+(p.terrain==='mountain'?28:0)-(p.pixels>600?7:0)
      return cost(a)-cost(b)
    })
    assert(candidates.length,'No city location for '+tag+' '+name)
    const p=candidates[0]
    used.add(p.id)
    cities.push({tag,province:p.id,state:p.state.id,name,en,x:Math.round(p.x),y:Math.round(p.y),role:role??'city',points:role==='port'?5:4})
  }
  for(const [role,names] of Object.entries({port:network[tag].ports,city:network[tag].cities})){
    for(const fullName of names){
      const [name,en]=fullName.split('|')
      const candidates=[...provinces.values()].filter(p=>p.state.owner===tag&&p.pixels>=55&&!used.has(p.id)&&
        (role!=='port'||p.coast&&p.navalBase))
      const score=p=>Math.min(...cities.map(c=>Math.hypot(c.x-p.x,c.y-p.y)))+
        (cities.some(c=>c.state===p.state.id)?0:42)+(role==='city'&&!p.coast?18:0)-
        (p.terrain==='mountain'?23:0)
      candidates.sort((a,b)=>score(b)-score(a)||a.id-b.id)
      assert(candidates.length,'No province for '+tag+' '+name)
      const p=candidates[0]
      used.add(p.id)
      cities.push({tag,province:p.id,state:p.state.id,x:Math.round(p.x),y:Math.round(p.y),name,en,role,
        points:role==='port'?5:3,addedIn:'0.3'})
    }
  }
  addSettlements(tag,cities,provinces,used)
  for(const city of cities){
    const record=slots.get(city.state)??[]
    record.push(city)
    slots.set(city.state,record)
    localize('VICTORY_POINTS_'+city.province,city.name,city.en)
  }
  locations.push(...cities)

  const id='pact_regime_'+tag.toLowerCase()
  const subtype='pact_government_'+tag.toLowerCase()
  const ruler=tag+'_pact_ruler'
  const historyFile='history/countries/'+tag+' - Test.txt'
  const groups=['democratic','neutrality','fascism','communism']
  const support=groups.map(group=>group+' = '+(group===d.group?70:10)).join(' ')
  const elections=d.group==='democratic'?'yes last_election = "1935.1.1" election_frequency = 48':'no'
  save(historyFile,get(historyFile)
    .replace(/^set_politics[^\n]+/m,`set_politics = { ruling_party = ${d.group} elections_allowed = ${elections} }`)
    .replace(/^set_popularities[^\n]+/m,`set_popularities = { ${support} }`).trimEnd()+
    `\nrecruit_character = ${ruler}\nadd_ideas = ${id}\n`)
  const [rulerName,enRuler]=rulers[tag]??[d.party,d.enParty]
  localize(ruler,rulerName,enRuler)
  localize(subtype,d.regime,d.enRegime)
  localize(subtype+'_desc',d.description,d.enDescription)
  characters.push(`  ${ruler} = {
    name = "${ruler}"
    portraits = { civilian = { large = "GFX_PACT_portrait_${tag}" } }
    country_leader = { ideology = ${subtype} expire = "1965.1.1.1" id = -1 }
  }`)
  localize(id,d.regime,d.enRegime)
  localize(id+'_desc',d.description,d.enDescription)
  localize(tag+'_'+d.group+'_party',d.party,d.enParty)
  localize(tag+'_'+d.group+'_party_long',d.party,d.enParty)
  localize(tag+'_PACT_HISTORY',d.description,d.enDescription)
  ideas.push(`    ${id} = {
      picture = ${id}
      removal_cost = -1
      modifier = { ${Object.entries(d.modifiers).map(([key,n])=>key+' = '+n).join(' ')} }
    }`)
  ideaSprites.push(`  spriteType = {
    name = "GFX_idea_${id}"
    texturefile = "gfx/interface/ideas/${id}.tga"
  }
  spriteType = {
    name = "GFX_PACT_portrait_${tag}"
    texturefile = "gfx/leaders/PACT/${tag}.tga"
  }`)
}
for(const [id,list] of slots){
  const state=states.get(id)
  const content=state.contents.replace(/^[ \t]*victory_points = \{[^}]+\}[\r\n]*/gm,'')
  const victory=list.map(c=>`        victory_points = { ${c.province} ${c.points} }`).join('\n')
  const hasCapital=list.some(c=>c.role==='capital')
  const extraPort=list.find(c=>c.role==='port'&&!content.includes(c.province+' = { naval_base'))
  const buildingAdds=[]
  if(!hasCapital&&list.some(c=>!c.addedIn))buildingAdds.push('industrial_complex = 1')
  if(extraPort)buildingAdds.push(extraPort.province+' = { naval_base = 1 }')
  let updated=content.replace('    history = {','    history = {\n'+victory)
  if(list.some(c=>c.addedIn!=='0.7')){
    updated=updated.replace(/\s+state_category = rural/, '\n    state_category = '+(hasCapital?'city':'town'))
  }
  if(buildingAdds.length)updated=updated.replace('        buildings = {','        buildings = {\n            '+buildingAdds.join('\n            '))
  save('history/states/'+state.name,updated)
}
save('common/ideas/pact_regimes.txt','ideas = {\n  country = {\n'+ideas.join('\n')+'\n  }\n}\n')
save('interface/pact_ideas.gfx','spriteTypes = {\n'+ideaSprites.join('\n')+'\n}\n')
save(ideologyPath,ideologies)
save('common/characters/pact_rulers.txt','characters = {\n'+characters.join('\n')+'\n}\n')
save('common/bookmarks/pact.txt',get('common/bookmarks/pact.txt').replace(
  /"(Q[A-Z]+)" = \{ ideology = neutrality \}/g,
  (_,tag)=>`"${tag}" = { ideology = ${designs[tag].group} history = "${tag}_PACT_HISTORY" }`))
const details=addDetailedMap({mod,locations,provinces,states,width,height,
  read:file=>fs.readFileSync(path.join(mapSource,file)),save,localize})
for(const [language,contents] of Object.entries(local)){
  const entries=contents.match(/^ VICTORY_POINTS_\d+:[0-9]* .*$/gm)??[]
  save(`localisation/${language}/pact_l_${language}.yml`,contents.replace(/^ VICTORY_POINTS_\d+:[0-9]* .*\r?\n/gm,''))
  save(`localisation/${language}/replace/pact_settlements_l_${language}.yml`,
    '\uFEFFl_'+language+':\n'+entries.map(line=>line.trimEnd()).join('\n')+'\n')
}
const descriptor=get('descriptor.mod').replace(/^name=.*$/m,'name="PACT OF PAVLODAR - Nations"').replace(/^version=.*$/m,'version="0.7"')
save('descriptor.mod',descriptor)
const ref='mod/pact_nations.mod'
fs.writeFileSync(path.join(output,ref),descriptor.trimEnd()+'\npath="'+mod.replaceAll('\\','/')+'"\n')
fs.writeFileSync(path.join(output,'dlc_load.json'),JSON.stringify({enabled_mods:[ref],disabled_dlcs:[]}))
renderFlags(save,output,map.countries,designs)
assert.equal(locations.length,used.size)
for(const field of ['name','en']){
  assert.equal(new Set(locations.map(city=>city[field])).size,locations.length,'Duplicate place name ('+field+')')
}
const nationalBook=map.countries.map(c=>({
  ...c,...designs[c.tag],capitalProvince:c.capital.province,
  locations:locations.filter(city=>city.tag===c.tag),resources:geography.resources[c.tag]
}))
fs.writeFileSync(path.join(output,'countries.json'),JSON.stringify({width,height,countries:nationalBook,mapDetail:details},null,2)+'\n')
const lines=['Страна;Форма правления;Столица;Города;Порты']
for(const c of nationalBook)lines.push([c.name,c.regime,c.capital,
  c.locations.filter(city=>city.role==='city').map(city=>city.name).join(', '),
  c.locations.filter(city=>city.role==='port').map(city=>city.name).join(', ')].join(';'))
fs.writeFileSync(path.join(output,'countries.csv'),'\uFEFF'+lines.join('\r\n')+'\r\n')
console.log(JSON.stringify({countries:map.countries.length,flags:map.countries.length*3,capitals:15,
  cities:locations.filter(c=>c.role==='city').length,ports:locations.filter(c=>c.role==='port').length,governments:ideas.length,...details},null,2))
