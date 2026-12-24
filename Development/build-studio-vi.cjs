const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const chapter = require('./inputs/studio-vi/VI.json')
const {tags,ideas,effects,guards,events,regimes,daily,decisions} = require('./studio-vi-rules.cjs')

const source = path.resolve(process.argv[2] ?? path.join(__dirname,'campaign-user'))
const destination = path.resolve(process.argv[3] ?? path.join(__dirname,'studio-vi-stage'))
assert.notEqual(source,destination)
const sourceMod = path.join(source,'mod/pact_nations')
const mod = path.join(destination,'mod/pact_nations')
const data = Object.values(chapter.focus)
const focusKey = id => 'pact_vi_'+id
const legacy = id => Object.hasOwn(tags,id[0]) && Number(id.slice(1)) >= 37
const localization = new Map()
const loc = (key,value) => localization.set(key,value)
const write = (file,content) => {
  if (file.endsWith('.txt')) {
    let depth = 0
    for (const char of content.replace(/"(?:\\.|[^"\\])*"|#[^\r\n]*/g,'').match(/[{}]/g) ?? []) {
      depth += char==='{' ? 1 : -1
      assert(depth >= 0,file)
    }
    assert.equal(depth,0,file)
  }
  const dest = path.join(mod,file)
  fs.mkdirSync(path.dirname(dest),{recursive:true})
  fs.writeFileSync(dest,content)
}
const read = file => fs.readFileSync(path.join(sourceMod,file),'utf8')
const stateMap = require('./scenic-user/countries.json')
for (const [tag,state,province] of [['QDN',267,2430],['QDN',149,1357],['QAD',340,3394],['QAD',304,3015],
  ['QIM',432,4351],['QIM',425,4194],['QIM',457,4500],['QMD',1,77]]) {
  assert(stateMap.countries.find(c=>c.tag===tag).locations.some(p=>p.state===state&&p.province===province),tag+' '+state)
}
const eventIds = new Set(events.map(e=>e.id))
assert.equal(eventIds.size,events.length,'Duplicate event')
assert.equal(data.length,56)
assert.equal(Object.keys(effects).length,data.length)
const names = new Set(data.map(f=>f.id))
for (const f of data) {
  assert(effects[f.id],f.id)
  assert.equal(chapter.focus[f.id],f)
  assert(f.days>0)
  assert(f.requiresAny.every(id=>names.has(id)&&id[0]===f.id[0]),f.id)
  assert(f.excludes.every(id=>names.has(id)&&id[0]===f.id[0]),f.id)
  assert(f.events.every(id=>chapter.events[id]),f.id)
  const icon = 'gfx/interface/goals/myas_'+f.id+'.dds'
  assert.equal(fs.readFileSync(path.join(sourceMod,icon)).toString('ascii',0,4),'DDS ',f.id)
}
assert.deepEqual(new Set(events.map(e=>e.source).filter(Boolean)),new Set(Object.keys(chapter.events)))

const changing = new Set()
const depths = new Map()
function depth(id) {
  if (depths.has(id)) return depths.get(id)
  assert(!changing.has(id),'Circular focus graph '+id)
  changing.add(id)
  const dependencies = chapter.focus[id].requiresAny
  const y = dependencies.length?Math.max(...dependencies.map(depth))+1:0
  changing.delete(id)
  depths.set(id,y)
  return y
}

const oldIds = new Set()
const focusDirectory = 'common/national_focus'
for (const [prefix,tag] of Object.entries(tags)) {
  const file = focusDirectory+'/pact_'+tag.toLowerCase()+'.txt'
  const old = read(file)
  const first = old.indexOf('\nfocus = {')
  assert(first>0,file)
  const header = old.slice(0,first)
  const blocks = old.slice(first).trimEnd().replace(/\n\}$/, '').trim().split(/\n\n(?=focus = \{)/)
  const retained = []
  let lastColumn = 0
  for (const block of blocks) {
    if (/^ id = pact_vi_/m.test(block)) continue
    const id = block.match(/\bid = pact_([A-Z]\d+)/)?.[1]
    assert(id,block.slice(0,100))
    if (legacy(id)) { oldIds.add(id); continue }
    assert(![...block.matchAll(/\bfocus = pact_([A-Z]\d+)/g)].some(m=>legacy(m[1])),id)
    lastColumn = Math.max(lastColumn,Number(block.match(/\bx = (-?\d+)/)[1]))
    retained.push(block)
  }
  const rows = new Map()
  const fresh = data.filter(f=>f.id[0]===prefix).map(f=>{
    const y = depth(f.id)
    const col = rows.get(y)??0
    rows.set(y,col+1)
    const excludes = data.filter(e=>f.excludes.includes(e.id)||e.excludes.includes(f.id)).map(e=>e.id)
    assert(!excludes.includes(f.id),f.id)
    assert(!f.requiresAny.length||f.requiresAny.some(p=>!excludes.includes(p)),f.id)
    loc(focusKey(f.id),f.title)
    loc(focusKey(f.id)+'_desc',f.story+'\n\n'+f.action+'\n\n'+f.consequence)
    const prerequisite = f.requiresAny.length?'\n prerequisite = { '+f.requiresAny.map(p=>'focus = '+focusKey(p)).join(' ')+' }':''
    const exclusion = excludes.length?'\n mutually_exclusive = { '+excludes.map(e=>'focus = '+focusKey(e)).join(' ')+' }':''
    const available = guards[f.id]?'\n available = { '+guards[f.id]+' }\n cancel_if_invalid = no':''
    return 'focus = {\n id = '+focusKey(f.id)+'\n icon = GFX_pact_iv_'+f.id+'\n x = '+(lastColumn+6+col*3)+
      '\n y = '+y+'\n cost = '+(f.days/7).toFixed(5)+'\n search_filters = { FOCUS_FILTER_POLITICAL }'+prerequisite+exclusion+available+
      '\n ai_will_do = { factor = '+(y===0?8:3)+' }\n completion_reward = { '+effects[f.id]+' }\n}'
  })
  write(file,header+'\n'+[...fresh,...retained].join('\n\n')+'\n}\n')
  loc('pact_tree_'+tag.toLowerCase(),chapter.countries[prefix].name+' · Studio VI')
}
assert(oldIds.size===140||oldIds.size===0,'Unexpected legacy chapter size')

const appendEvents = text => {
  for (const [,id] of text.matchAll(/\bid\s*=\s*pact_vi\.(\d+)/g))assert(eventIds.has(Number(id)),id)
  return text
}
const allEvents = 'add_namespace = pact_vi\n\n'+events.map(e=>{
  const ref = 'pact_vi.'+e.id
  const original = chapter.events[e.source]
  if (!e.hidden) {
    loc(ref+'.t',e.title??original?.title)
    loc(ref+'.d',e.story??original?.story)
  }
  const body = e.options.map((option,i)=>{
    const key = ref+'.'+i
    loc(key,option.label)
    return ' option = { name = '+key+(option.trigger?' trigger = { '+option.trigger+' }':'')+' '+option.effect+
      ' ai_chance = { factor = '+option.ai+' } }'
  })
  return ['country_event = {',' id = '+ref,' is_triggered_only = yes',
    ...(e.hidden?[' hidden = yes',' immediate = { '+e.effect+' }']:[' title = '+ref+'.t',' desc = '+ref+'.d']),
    ...(e.trigger?[' trigger = { '+e.trigger+' }']:[]),
    ...(e.immediate?[' immediate = { '+e.immediate+' }']:[]),...body,'}'].join('\n')
}).join('\n\n')+'\n'
write('events/pact_vi.txt',appendEvents(allEvents))
appendEvents(Object.values(effects).join('\n'))
write('common/on_actions/pact_vi_daily.txt','on_actions = {\n'+Object.entries(daily).map(([tag,script])=>
  ' on_daily_'+tag+' = { effect = { '+appendEvents(script)+' } }').join('\n')+'\n}\n')
write('common/decisions/categories/pact_vi_categories.txt',Object.entries(decisions).map(([id,[title]])=>{
  loc(id,title)
  return id+' = { visible = { OR = { tag = QDV tag = QAD } } }'
}).join('\n')+'\n')
write('common/decisions/pact_vi_decisions.txt',Object.entries(decisions).map(([id,[,items]])=>id+' = {\n'+
  Object.entries(items).map(([key,item])=>{
    loc(key,item.title)
    return ' '+key+' = { visible = { tag = '+item.tag+' } available = { '+item.available+
      ' } fire_only_once = yes cost = 0 complete_effect = { '+appendEvents(item.effect)+' } ai_will_do = { factor = 1 } }'
  }).join('\n')+'\n}').join('\n')+'\n')
write('common/ideas/pact_vi_ideas.txt','ideas = { country = {\n'+Object.entries(ideas).map(([id,[label,mods]])=>{
  loc('pact_vi_'+id,label)
  return ' pact_vi_'+id+' = { removal_cost = -1 modifier = { '+Object.entries(mods).map(([key,value])=>key+' = '+value).join(' ')+' } }'
}).join('\n')+'\n} }\n')

let ideologies = read('common/ideologies/00_ideologies.txt')
const rulers = {I:'Имран', M:'Мадияр', D:'Даниял', P:'Давид Пак', A:'Адам'}
const leaders = []
const byTag = {}
for (const [id,[group,label]] of Object.entries(regimes)) {
  const prefix = id[0], tag = tags[prefix]
  const leader = 'pact_vi_leader_'+id.toLowerCase(), subtype = 'pact_vi_regime_'+id.toLowerCase()
  const re = new RegExp('(^\\s*'+group+'\\s*=\\s*\\{\\s*types\\s*=\\s*\\{)','m')
  assert(re.test(ideologies),group)
  if(!ideologies.includes(subtype+' ='))ideologies = ideologies.replace(re,'$1\n '+subtype+' = { can_be_randomly_selected = no }')
  leaders.push(leader+' = { name = '+leader+' portraits = { civilian = { large = "GFX_PACT_portrait_'+tag+
    '" } } country_leader = { ideology = '+subtype+' expire = "1965.1.1.1" id = -1 } }')
  ;(byTag[tag]??=[]).push(leader)
  loc(leader,rulers[prefix])
  loc(subtype,label)
  loc(subtype+'_desc',chapter.focus[id].story)
}
write('common/ideologies/00_ideologies.txt',ideologies)
write('common/characters/pact_vi_leaders.txt','characters = {\n'+leaders.join('\n')+'\n}\n')
for (const [tag,characters] of Object.entries(byTag)) {
  const file = 'history/countries/'+tag+' - Test.txt'
  const content = read(file)
  const previous = content.replace(/^recruit_character = pact_vi_leader_\w+\r?\n/gm,'')
  write(file,previous.trimEnd()+'\n'+characters.map(id=>'recruit_character = '+id).join('\n')+'\n')
}
for (const [id,label] of [...Object.entries(regimes).map(([id,[,label]])=>[id,label]),['D48','Алая Амбрельная Конфедерация']]) {
  const tag = tags[id[0]]
  const cosmetic = 'pact_vi_'+id.toLowerCase()
  for (const suffix of ['', '_democratic','_fascism','_communism','_neutrality']) {
    loc(cosmetic+suffix,label)
    loc(cosmetic+suffix+'_DEF',label)
    loc(cosmetic+suffix+'_ADJ',chapter.countries[id[0]].name)
  }
  for (const folder of ['', 'medium/', 'small/']) {
    const flag = 'gfx/flags/'+folder
    const dest = path.join(mod,flag+cosmetic+'.tga')
    fs.mkdirSync(path.dirname(dest),{recursive:true})
    fs.copyFileSync(path.join(sourceMod,flag+tag+'.tga'),dest)
  }
}

const oldEvents = read('events/pact_iv.txt')
const disabled = new Set([23,24,25,27,31,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,90,101,102,103,104,105,106,107,108,109,110])
write('events/pact_iv.txt',oldEvents.replace(/country_event = \{\n id = pact_iv\.(\d+)\n([\s\S]*?)\n\}/g,(whole,id)=>{
  if(!disabled.has(Number(id)))return whole
  return 'country_event = {\n id = pact_iv.'+id+'\n hidden = yes\n is_triggered_only = yes\n trigger = { always = no }\n}\n'
}))
const zakhar = 'common/national_focus/pact_qzk.txt'
const oldPass = 'QOT = { country_event = { id = pact_iv.27 } }'
assert(read(zakhar).includes(oldPass)||read(zakhar).includes('id = pact_vi.7'))
write(zakhar,read(zakhar).replace(oldPass,'QMD = { country_event = { id = pact_vi.7 } }'))

for (const language of ['russian','english']) {
  const quote = text => '"'+text.replace(/"/g,'”').replace(/\\/g,'/').replace(/\r?\n/g,'\\n')+'"'
  for(const [id,value] of localization)assert.equal(typeof value,'string',id)
  write('localisation/'+language+'/pact_vi_l_'+language+'.yml','\uFEFFl_'+language+':\n'+
    [...localization].map(([id,value])=>' '+id+':0 '+quote(value)).join('\n')+'\n')
}
const descriptor = read('descriptor.mod').replace(/^version=.*$/m,'version="0.8"')
write('descriptor.mod',descriptor)
fs.writeFileSync(path.join(destination,'studio-vi.json'),JSON.stringify({
  replacedLegacyFocuses:140, importedFocuses:data.length,
  sourceEvents:Object.keys(chapter.events).length, scriptedEvents:events.length,
  disabledLegacyEvents:[...disabled],
},null,2)+'\n')
console.log(data.length+' Studio VI focuses, '+events.length+' scripted events')
