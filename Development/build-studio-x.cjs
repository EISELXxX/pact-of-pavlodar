const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const atlas = require('./inputs/studio-x/atlas.json')
const fx = require('./studio-x-effects.cjs')
const vi = require('./studio-vi-rules.cjs')
const {compileStories,compileSupport,compileProjects} = require('./studio-x-events.cjs')
const balance = require('./studio-x-balance.cjs')
const {balanceEvents} = require('./studio-x-balance-events.cjs')
const {applyCountryStarts} = require('./nation-start.cjs')
const {renderFlags,renderCosmeticFlags} = require('./nation-flags.cjs')
const {renderCampaignPortraits} = require('./campaign-portraits.cjs')
const {designs} = require('./nation-design.cjs')
const {countries} = require('./scenic-user/countries.json')

const dev = __dirname
const base = path.resolve(process.argv[2]??path.join(dev,'campaign-user'))
const output = path.resolve(process.argv[3]??path.join(dev,'studio-x-stage'))
assert.notEqual(base,output)
const source = path.join(base,'mod/pact_nations')
const mod = path.join(output,'mod/pact_nations')
fs.mkdirSync(output,{recursive:true})
fs.cpSync(source,mod,{recursive:true})

const text = new Map()
const loc = (key,value) => text.set(key,value)
function save(file,data) {
  if (/\.(txt|gfx)$/.test(file)) {
    let depth = 0
    for(const ch of data.replace(/"(?:\\.|[^"\\])*"|#[^\r\n]*/g,'').match(/[{}]/g)??[]) {
      depth += ch==='{'?1:-1
      assert(depth>=0,file)
    }
    assert.equal(depth,0,file)
  }
  const destination=path.join(mod,file)
  fs.mkdirSync(path.dirname(destination),{recursive:true})
  fs.writeFileSync(destination,data)
}
const tagMap=Object.fromEntries(Object.entries(atlas.N).filter(([prefix])=>prefix!=='G').map(([prefix,nation])=>[prefix,nation.tag]))
const focuses=Object.values(atlas.F)
const keys=new Set(focuses.map(f=>f.id))
assert.equal(keys.size,704)
assert.equal(Object.keys(tagMap).length,15)
const idFor=id=>'pact_x_'+id.replaceAll('.','_')
const events=new Map()
function register(id,parameters) {
  assert(!events.has(id),'Duplicate story event '+id)
  assert(parameters.hidden||parameters.options?.length,'No choices for event '+id)
  events.set(id,parameters)
}
const sceneOpens=compileStories(atlas,tagMap,loc,register)
const {direct,crisisByRoot,eligibility}=compileSupport(atlas,tagMap,register)
const projects=compileProjects(atlas,tagMap,register)
balanceEvents(register)
const iconNames = 'crown hall sword clock flag pc chip saw book flask pillow atom shell radio key shield gear map wave anchor wing medal belt radar arrow food lock eye cat umbrella chess bell star oil rail crane'.split(' ')
const iconFor=f=>{
  const icon=f.icon??atlas.F[f.art]?.icon
  const title=f.name.toLowerCase()
  if(/нефтян|нефть|скважин/.test(title))return 'oil'
  if(/поезд|станция|рельс|разъезд/.test(title))return 'rail'
  if(/док|причал|терминал|верф/.test(title))return 'crane'
  return iconNames.includes(icon)?icon:'star'
}
const groups=Object.entries(atlas.G).filter(([,g])=>g.t==='base'||g.t==='exp')
const coords={}
const layers=new Map()
const resolving=new Set()
const review=[]
function row(id) {
  if(layers.has(id))return layers.get(id)
  assert(!resolving.has(id),'Cycle at '+id)
  resolving.add(id)
  const deps=atlas.F[id].needs.flat()
  const depth=deps.length?Math.max(...deps.map(dep=>1+row(dep))):0
  layers.set(id,depth)
  resolving.delete(id)
  return depth
}

let sharedColumn=0
for (const prefix of atlas.order) {
  let column=0
  const occupied=new Set()
  for (const [key,g] of groups.filter(([,group])=>group.c===prefix)) {
    for (const id of g.keys) {
      assert(keys.has(id)&&!coords[id],key+' '+id)
      assert.equal(id[0],prefix)
      const px=g.pos[id][0]
      const y=row(id)
      let x=column+Math.round(px/186)*2
      while(occupied.has(x+','+y))x+=2
      occupied.add(x+','+y)
      coords[id]={x,y}
    }
    column=Math.max(column+Math.ceil(g.w/93)+3,...g.keys.map(id=>coords[id].x+3))
  }
  if(prefix!=='G')sharedColumn=Math.max(sharedColumn,column)
}
assert.equal(Object.keys(coords).length,keys.size)

function additionalGuards(f) {
  const result=[]
  const scripted=balance.extraGuards[f.id]??fx.forGuard(f)
  const crisis=eligibility[f.id]
  if(scripted&&crisis)result.push(fx.either(scripted,'AND = { '+crisis+' }'))
  else if(scripted||crisis)result.push(scripted||crisis)
  const pureCost=f.condition.match(/^(\d+) ПВ\.?$/)
  if(pureCost&&!scripted)result.push(fx.cost(+pureCost[1]))
  return result.join(' ')
}
function focusBlock(f) {
  const kind=f.id[0]==='G'?'shared_focus':'focus'
  const display=f.name
  const icon=iconFor(f)
  const assessment=balance.evaluate(f,icon)
  review.push({id:f.id,name:f.name,minimumDays:f.min,kind:assessment.kind})
  const description=f.story+(sceneOpens.has(f.id)?'\n\nОткрывает эпизод с несколькими решениями.':f.group.includes('-')?'':'\n\nГлава «'+atlas.G[f.group].title+'».')+
    (assessment.description?'\n\n'+assessment.description:'')
  loc(idFor(f.id),display)
  loc(idFor(f.id)+'_desc',description)
  const reward=assessment.reward
  const gate=additionalGuards(f)
  const hooks=f.events.filter(id=>direct.has(id)&&!(f.id==='G01'&&id==='E01')).map(id=>direct.get(id))
  const script=(f.id==='N04'?fx.timed('reserve',90)+' '+fx.flag('steppe_mobilized'):reward)+' '+
    (sceneOpens.get(f.id)??[]).join(' ')+' '+hooks.join(' ')+' '+(crisisByRoot[f.id]??'')+' '+(projects.get(f.id)??'')+
    (f.id==='G07'?' '+fx.event(31,90):'')
  assert(script.trim(),f.id)
  assert(!/^add_political_power = -?\d+$/.test(script.trim()),f.id)
  return [
    kind+' = {',' id = '+idFor(f.id),' icon = GFX_pact_x_'+icon,
    ' x = '+(coords[f.id].x+(kind==='shared_focus'?sharedColumn+3:0)), ' y = '+coords[f.id].y,
    ' cost = '+(f.days/7).toFixed(5),
    ...f.needs.map(group=>{
      assert(group.every(id=>keys.has(id)),f.id)
      return ' prerequisite = { '+group.map(id=>'focus = '+idFor(id)).join(' ')+' }'
    }),
    ...(f.ex.length?[' mutually_exclusive = { '+f.ex.map(id=>{assert(keys.has(id)&&atlas.F[id].ex.includes(f.id),f.id);return 'focus = '+idFor(id)}).join(' ')+' }']:[]),
    ...(gate?[' available = { '+gate+' }',' cancel_if_invalid = no']:[]),
    ' ai_will_do = { factor = '+(coords[f.id].y===0?4:atlas.G[f.group].t==='exp'?2:3)+' }',
    ' completion_reward = { '+script.trim()+' }','}',
  ].join('\n')
}

const directory='common/national_focus'
const shared=focuses.filter(f=>f.id.startsWith('G'))
const sharedRoots=shared.filter(f=>!f.needs.length).map(f=>' shared_focus = '+idFor(f.id)).join('\n')
save(directory+'/pact_alliance.txt',shared.map(focusBlock).join('\n\n')+'\n')
// The engine places the panel in unscaled GUI pixels (96 × 130 per focus
// step). Give the panel a dedicated area below the deepest visible row,
// including shared focuses. Three empty rows cover icons and long titles.
function panelPosition(list){
  const last=Math.max(...list.map(f=>coords[f.id].y))
  return ' continuous_focus_position = { x = 50 y = '+((last+3)*130)+' }\n'
}
for (const [prefix,tag] of Object.entries(tagMap)){
  const tree='pact_tree_'+tag.toLowerCase()
  loc(tree,atlas.N[prefix].title)
  const list=focuses.filter(f=>f.id[0]===prefix)
  const first=list.find(f=>f.needs.length===0)
  const expansion=list.find(f=>atlas.G[f.group].t==='exp')
  const narrative=list.find(f=>sceneOpens.has(f.id))
  const shortcuts=[
    ['pact_x_jump_home','Начало страны',first],
    ['pact_x_jump_narrative','Сюжет',narrative],
    ['pact_x_jump_projects','Новые проекты',expansion],
    ['pact_x_jump_alliance','Мясорубка',shared[0]],
  ].filter(([, ,f])=>f).map(([key,label,f])=>{
    loc(key,label)
    return ' shortcut = { name = '+key+' target = '+idFor(f.id)+' trigger = { always = yes } }'
  }).join('\n')
  save(directory+'/pact_'+tag.toLowerCase()+'.txt','focus_tree = {\n id = '+tree+
    '\n country = { factor = 0 modifier = { add = 100 original_tag = '+tag+' } }\n initial_show_position = { focus = '+idFor(first.id)+' }\n'+
    panelPosition([...list,...shared])+shortcuts+'\n'+sharedRoots+'\n\n'+list.map(focusBlock).join('\n\n')+'\n}\n')
}
save(directory+'/pact_fallback.txt','focus_tree = {\n id = pact_fallback\n default = yes\n'+panelPosition(shared)+sharedRoots+'\n}\n')
save('events/pact_iv.txt','add_namespace = pact_iv\n')
save('common/decisions/pact_iv_decisions.txt','# Replaced by the Atlas X decisions.\n')
save('common/decisions/categories/pact_iv_categories.txt','# Replaced by the Atlas X decisions.\n')

function eventBlock(id,e) {
  const key='pact_x.'+id
  if(!e.hidden){
    loc(key+'.t',e.title);loc(key+'.d',e.description)
  }
  return ['country_event = {',' id = '+key,' is_triggered_only = yes',
    ...(e.hidden?[' hidden = yes']:[' title = '+key+'.t',' desc = '+key+'.d']),
    ...(e.trigger?[' trigger = { '+e.trigger+' }']:[]),
    ...(e.immediate?[' immediate = { '+e.immediate+' }']:[]),
    ...(e.options??[]).map((option,i)=>{
      loc(key+'.'+i,option.label)
      return ' option = { name = '+key+'.'+i+(option.trigger?' trigger = { '+option.trigger+' }':'')+
        ' '+option.effect+' ai_chance = { factor = '+option.ai+' } }'
    }),'}'].join('\n')
}
save('events/pact_x.txt','add_namespace = pact_x\n\n'+[...events].sort(([a],[b])=>a-b).map(([id,e])=>eventBlock(id,e)).join('\n\n')+'\n')
save('common/ideas/pact_x_ideas.txt','ideas = { country = {\n'+Object.entries({...fx.policy,...balance.ideas}).map(([id,[name,mods]])=>{
  const key=fx.ideaKey(id)
  loc(key,name)
  return ' '+key+' = { removal_cost = -1 modifier = { '+Object.entries(mods).map(([k,v])=>k+' = '+v).join(' ')+' } }'
}).join('\n')+'\n} }\n')

loc('pact_x_cabinet','Сенат трёх домов')
loc('pact_x_pillow','Испытать подушечный залп')
loc('pact_x_pillow_desc','Потратить три заряда и 100 единиц пехотного снаряжения на учебные стрельбы. Расчёты получают опыт, а приграничные части временно улучшают оборону.')
loc('pact_x_chair_change','Созвать внеочередную смену')
loc('pact_x_chair_change_desc','Перевести председательство к Имрану за 20 политической власти. Регулярная ротация продолжится.')
loc('pact_x_tournament','Академия камбэка')
loc('pact_x_tournament_drills','Созвать повторные сборы')
loc('pact_x_tournament_drills_desc','Выбрать домашние штабные учения или пригласить инструкторов Мадияра. Приглашение можно отклонить.')
save('common/decisions/categories/pact_x_categories.txt',
  'pact_x_cabinet = { visible = { tag = QIM has_country_flag = pact_x_senate } }\n'+
  'pact_x_tournament = { visible = { tag = QDN has_completed_focus = pact_x_D23 } }\n')
save('common/decisions/pact_x_decisions.txt',`pact_x_cabinet = {
 pact_x_chair_change = {
  cost = 20 days_re_enable = 21
  complete_effect = { ${fx.chair(2)} }
  ai_will_do = { factor = 0 }
 }
 pact_x_pillow = {
  cost = 0 days_re_enable = 28
  visible = { has_country_flag = pact_x_pillow_ready }
  available = { check_variable = { pact_x_imranium > 2 } ${fx.has('infantry_equipment',100)} }
  complete_effect = { subtract_from_variable = { pact_x_imranium = 3 } ${fx.eq('infantry_equipment',-100)} ${fx.xp('army',20)} ${fx.timed('defence',90)} }
  ai_will_do = { factor = 1 }
 }
}
pact_x_tournament = {
 pact_x_tournament_drills = {
  cost = 25 days_re_enable = 180
  complete_effect = { ${fx.event(180)} }
  ai_will_do = { factor = 1 }
 }
}
`)
for(const unit of balance.divisions){
  const regiments=Array.from({length:unit.battalions},(_,i)=>'infantry = { x = '+Math.floor(i/3)+' y = '+i%3+' }').join(' ')
  const template='division_template = { name = "'+unit.name+'" regiments = { '+regiments+' }'+
    (unit.support?' support = { engineer = { x = 0 y = 0 } }':'')+' }'
  const deployed=Array.from({length:unit.count},(_,i)=>' division = { name = "'+unit.name+' '+(i+1)+'" location = '+unit.province+
    ' division_template = "'+unit.name+'" start_experience_factor = 0.15 start_equipment_factor = 1.0 }').join('\n')
  save('history/units/'+unit.file+'.txt',template+'\nunits = {\n'+deployed+'\n}\n')
}
save('interface/pact_x_goals.gfx','spriteTypes = {\n'+iconNames.map(name=>{
  const resource='gfx/interface/goals/studio_x/'+name+'.dds'
  return ' spriteType = { name = "GFX_pact_x_'+name+'" texturefile = "'+resource+'" }\n'+
    ' spriteType = { name = "GFX_pact_x_'+name+'_shine" texturefile = "'+resource+'" }'
}).join('\n')+'\n}\n')

for(const language of ['russian','english']){
  const quoted=value=>'"'+value.replace(/"/g,'”').replace(/\\/g,'/').replace(/\r?\n/g,'\\n')+'"'
  // Use a separate replace file for the tree labels inherited from Studio IV.
  const entries=[...text].filter(([id])=>!id.startsWith('pact_tree_'))
  for(const [id,value] of entries)assert.equal(typeof value,'string',id)
  save('localisation/'+language+'/pact_x_l_'+language+'.yml','\uFEFFl_'+language+':\n'+
    entries.map(([id,v])=>' '+id+':0 '+quoted(v)).join('\n')+'\n')
  save('localisation/'+language+'/replace/pact_x_trees_l_'+language+'.yml','\uFEFFl_'+language+':\n'+
    [...text].filter(([id])=>id.startsWith('pact_tree_')).map(([id,v])=>' '+id+':0 '+quoted(v)).join('\n')+'\n')
}
const checks=[...Object.values(tagMap).map(tag=>directory+'/pact_'+tag.toLowerCase()+'.txt'),directory+'/pact_alliance.txt','events/pact_x.txt']
for(const file of checks){
  const content=fs.readFileSync(path.join(mod,file),'utf8')
  for(const [,id] of content.matchAll(/\bid\s*=\s*pact_x\.(\d+)/g))assert(events.has(+id),file+': '+id)
}
applyCountryStarts(mod,save)
renderFlags(save,output,countries,designs,{placeholderPortraits:false,flagGallery:false})
renderCosmeticFlags(save)
renderCampaignPortraits(save)
const cartography=fs.existsSync(path.join(source,'localisation/russian/replace/pact_living_l_russian.yml'))
const descriptor=fs.readFileSync(path.join(source,'descriptor.mod'),'utf8').replace(/^version=.*$/m,cartography?'version="0.12.0"':'version="0.11.0"')
save('descriptor.mod',descriptor)
fs.writeFileSync(path.join(output,'mod/pact_nations.mod'),descriptor.trimEnd()+'\npath="'+mod.replaceAll('\\','/')+'"\n')
fs.writeFileSync(path.join(output,'dlc_load.json'),JSON.stringify({enabled_mods:['mod/pact_nations.mod'],disabled_dlcs:[]}))
fs.writeFileSync(path.join(output,'studio-x.json'),JSON.stringify({
  focuses:keys.size,countries:Object.keys(tagMap).length,stories:Object.keys(atlas.ix).length,
  choices:Object.keys(atlas.C).length,expandedChapters:Object.keys(atlas.S).length,eventScripts:events.size,
  focusIconSprites:iconNames.length,
  balance:Object.fromEntries(['reviewed','tailored','finale','milestone'].map(kind=>[kind,review.filter(row=>row.kind===kind).length])),
  reworkedFocuses:review.filter(row=>row.kind!=='reviewed'),
},null,2)+'\n')
console.log('Built '+keys.size+' focuses and '+events.size+' events. Rewards changed in '+review.filter(row=>row.kind!=='reviewed').length+' focuses.')
