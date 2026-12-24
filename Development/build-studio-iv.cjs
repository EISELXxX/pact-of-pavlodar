const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {tags,regimes,stateTargets,skip,schedules,softenEvents,rebelStates,eventState,choiceFx,baseRewards,ideas}=require('./studio-rules.cjs')
const input=path.join(__dirname,'inputs/studio-iv')
const base=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,'scenic-user')
const output=process.argv[3]?path.resolve(process.argv[3]):path.join(__dirname,'campaign-user')
const mod=path.join(output,'mod/pact_nations')
const studio=require(path.join(input,'tree.json'))
const prior=require('./Focus-Draft/campaign-draft.json')
const nations=require(path.join(base,'countries.json'))
const focus=studio.focus
const entries=Object.entries(focus)
const locale={russian:{},english:{}}
const loc=(id,ru,en=ru)=>{locale.russian[id]=ru;locale.english[id]=en}
const ids=new Set(entries.map(([id])=>id))
const fi=id=>'pact_'+id
const clean=text=>(text??'').replace(/\*\*/g,'').replace(/^\s*>\s?/gm,'').trim()
function save(name,content){
  if(typeof content==='string'&&/\.(txt|gfx)$/.test(name)&&!name.startsWith('localisation/')){
    const braces=content.replace(/"(?:\\.|[^"\\])*"|#[^\r\n]*/g,'').match(/[{}]/g)??[]
    let depth=0
    for(const brace of braces){depth+=brace==='{'?1:-1;assert(depth>=0,'Unexpected } in '+name)}
    assert.equal(depth,0,'Unclosed block in '+name)
  }
  const to=path.join(mod,name)
  fs.mkdirSync(path.dirname(to),{recursive:true});fs.writeFileSync(to,content)
}
const groups={democratic:'democratic',communism:'communism',fascism:'fascism',neutrality:'neutrality'}
const capit=Object.fromEntries(nations.countries.map(c=>[c.tag,c.locations[0].state]))
const effects=(title,opts=[])=>{
  const out=[]
  for(const [match,effect,kind] of [
    [/([+−–-])\s*(\d+)\s*ПВ(?![а-я])/giu,'add_political_power','raw'],
    [/([+−–-])\s*(\d+)\s*КП(?![а-я])/giu,'add_command_power','raw'],
    [/([+−–-])\s*(\d+)\s*(?:п\.п\.|%)\s*(?:к\s+)?стабильност[ьи]/giu,'add_stability','percent'],
    [/([+−–-])\s*(\d+)\s*(?:п\.п\.|%)\s*(?:к\s+)?поддержк[еиу] войны/giu,'add_war_support','percent'],
    [/([+−–-])\s*(\d+)\s*опыта армии/giu,'add_army_experience','raw'],
    [/([+−–-])\s*(\d+)\s*опыта флота/giu,'add_navy_experience','raw'],
    [/([+−–-])\s*(\d+)\s*опыта авиации/giu,'add_air_experience','raw'],
  ]){
    const m=[...title.matchAll(match)][0]
    if(m)out.push(effect+' = '+(Number(m[2])*(m[1]==='+'?1:-1)/(kind==='percent'?100:1)))
  }
  const [tag,state]=opts
  const target=state??capit[tag]
  if(target){
    for(const [pattern,kind] of [
      [/\+\s*(\d+)\s*(?:гражданск[а-я]+\s+)?фабрик/iu,'industrial_complex'],
      [/\+\s*(\d+)\s*военн[а-я]+\s+завод/iu,'arms_factory'],
      [/(?:\+\s*(\d+)\s*инфраструктур|инфраструктура\s*\+\s*(\d+))/iu,'infrastructure'],
      [/(?:\+\s*(\d+)\s*(?:уров[а-я]+\s+)?радара?|радар\s*\+\s*(\d+))/iu,'radar_station'],
      [/\+\s*(\d+)\s*авиабаз/iu,'air_base'],
      [/(?:\+\s*(\d+)\s*(?:уров[а-я]+\s+)?укреплен|укрепление?\s*\+\s*(\d+))/iu,'bunker'],
    ]){
      const m=title.match(pattern)
      if(m)out.push(target+' = { if = { limit = { is_controlled_by = ROOT } add_building_construction = { type = '+kind+' level = '+Math.min(3,Number(m[1]??m[2]))+' instant_build = yes } } }')
    }
    const m=title.match(/\+\s*(\d+)\s*(?:строительн[а-я]+\s+)?ячейк[а-я]+\s+(?:строительств|в столиц)/iu)
    if(m)out.push(target+' = { if = { limit = { is_controlled_by = ROOT } add_extra_state_shared_building_slots = '+Math.min(+m[1],4)+' } }')
  }
  for(const [pattern,kind] of [[/\+\s*(\d+)\s*конво/iu,'convoy_1'],[/\+\s*(\d+)\s*грузовик/iu,'motorized_equipment'],[/\+\s*(\d+)\s*винтов/iu,'infantry_equipment'],[/\+\s*(\d+)\s*поезд/iu,'train_equipment']]){
    const m=title.match(pattern)
    if(m)out.push('add_equipment_to_stockpile = { type = '+kind+' amount = '+m[1]+' producer = ROOT }')
  }
  if(/\+\s*1\s+(?:исследовательск[а-я]+\s+ячейк|ячейк[а-я]+\s+исследований)/iu.test(title))out.push('add_research_slot = 1')
  return out
}
const eventCall=(number,delay=0)=>'country_event = { id = pact_iv.'+number+(delay?' days = '+delay:'')+' }'
const groupChoice=(g,subtype,leader,name)=>'if = { limit = { NOT = { has_country_flag = pact_regime_active_'+leader+' } } add_popularity = { ideology = '+g+' popularity = 0.28 } set_country_flag = pact_regime_active_'+leader+' } set_politics = { ruling_party = '+g+' elections_allowed = '+(g==='democratic'?'yes':'no')+' } promote_character = { character = '+leader+' ideology = '+subtype+' } set_party_name = { ideology = '+g+' name = '+name+' long_name = '+name+' }'
const existingIdeology=fs.readFileSync(path.join(base,'mod/pact_nations/common/ideologies/00_ideologies.txt'),'utf8')
const characters=[], subtypeByGroup={}
const cabinets={}
const turn={}
for(const [id,[group,name]] of Object.entries(regimes)){
  const tag=tags[id[0]], subtype='pact_iv_regime_'+id.toLowerCase(),leader='pact_iv_leader_'+id.toLowerCase()
  ;(subtypeByGroup[group]??=[]).push(subtype)
  loc(subtype,name);loc(subtype+'_desc',clean(focus[id].story))
  const ruler={I:'Имран',M:'Мадияр',D:'Даниял',P:'Давид Пак',A:'Адам'}
  loc(leader,id==='D49'?'Совет адмиралов':id==='I51'?'Федеральный совет':ruler[id[0]])
  characters.push(leader+' = { name = '+leader+' portraits = { civilian = { large = "GFX_PACT_portrait_'+tag+'" } } country_leader = { ideology = '+subtype+' expire = "1965.1.1.1" id = -1 } }')
  ;(cabinets[tag]??=[]).push(leader)
  turn[id]=groupChoice(group,subtype,leader,subtype)+' remove_ideas = pact_regime_'+tag.toLowerCase()
}
const anchors={}
for(const [prefix,cr] of Object.entries(studio.crises)){
  anchors[cr.root]=cr
  anchors[cr.yes]=cr
  anchors[cr.no]=cr
}
const afterCrisis={D55:'D',P51:'P',P52:'P',I51:'I',I52:'I',M51:'M',M52:'M',A51:'A',A52:'A'}
const gating={
 D41:'has_global_flag = pact_congress_charter',
 D42:'has_global_flag = pact_congress_done NOT = { has_global_flag = pact_congress_charter }',
 D45:'has_global_flag = pact_congress_done',P45:'has_global_flag = pact_congress_done',
 D46:'has_global_flag = pact_congress_signed',D47:'has_global_flag = pact_congress_closed',
 D48:'has_global_flag = pact_congress_charter',D49:'has_global_flag = pact_congress_oath',
 P41:'has_global_flag = pact_congress_signed',P42:'has_global_flag = pact_congress_closed',
 M39:'has_country_flag = pact_training_yes',M40:'has_country_flag = pact_training_no',
 D61:'has_global_flag = pact_strait_agreed',D62:'has_global_flag = pact_strait_refused',
 A62:'has_completed_focus = pact_A52 has_global_flag = pact_strait_refused QDN = { exists = yes } NOT = { has_non_aggression_pact_with = QDN }',
 N12:'OR = { has_completed_focus = pact_N06 has_country_flag = pact_steppe_done }',
 M58:'has_global_flag = pact_maxim_accepts',M59:'NOT = { has_global_flag = pact_maxim_accepts }',
}
const congressCheck='if = { limit = { QDV = { has_country_flag = pact_congress_david_ready } QDN = { has_country_flag = pact_congress_daniyal_ready } NOT = { has_global_flag = pact_congress_pending } NOT = { has_global_flag = pact_congress_done } } set_global_flag = pact_congress_pending QDN = { '+eventCall(23)+' } }'
const resolved={P40:'set_country_flag = pact_congress_david_ready '+congressCheck,D40:'set_country_flag = pact_congress_daniyal_ready '+congressCheck,X02:'set_global_flag = pact_maxim_accepts',
 T03:'clr_global_flag = pact_maxim_accepts',
 Z39:'QOT = { '+eventCall(27)+' }',
 A43:'QDN = { '+eventCall(31)+' }',
 A62:'create_wargoal = { type = take_state_focus target = QDN generator = { 267 } expire = 90 }',
 N09:'if = { limit = { has_war_together_with = QMK QAD = { exists = yes } } create_wargoal = { type = take_state_focus target = QAD generator = { 304 } expire = 90 } } else = { add_command_power = 20 }',
 N10:'add_command_power = 20',
 D02:'add_army_experience = 15 add_political_power = -25',
 I12:'set_country_flag = pact_college',I13:'set_country_flag = pact_school',
}
const choicesWithEffects=new Set()
function node(id,f,offset=0){
  const stem=id[0],tag=tags[stem],cr=anchors[id]
  const prev=prior.focus[id]
  const prose=clean(prev?.adapted?prev.effect:f.effect)
  loc(fi(id),f.name)
  loc(fi(id)+'_desc',clean(f.story))
  let script=baseRewards[id]?[baseRewards[id]]:effects(prose,[tag,stateTargets[id]??stateTargets[tag]])
  if(resolved[id])script.push(resolved[id])
  if(turn[id])script.push(turn[id])
  if(cr?.root===id){
    const flag='pact_crisis_'+stem.toLowerCase()
    script.push('set_variable = { '+flag+'_trust = 2 } set_variable = { '+flag+'_readiness = 2 }')
  }
  if(cr?.no===id){
    const [r,alt]=[softenEvents[id],softenEvents[id]==='democratic'?'neutrality':'democratic']
    script.push('if = { limit = { has_civil_war = no controls_state = '+rebelStates[id]+' NOT = { capital_scope = { state = '+rebelStates[id]+' } } } '+
      'if = { limit = { has_government = '+r+' } start_civil_war = { ideology = '+alt+' size = 0.18 states = { '+rebelStates[id]+' } } } '+
      'else = { start_civil_war = { ideology = '+r+' size = 0.18 states = { '+rebelStates[id]+' } } } }')
  }
  if(afterCrisis[id])script.push('remove_ideas = pact_crisis')
  if(f.event&&!skip.has(id)&&!['P40','Z39','A43','D60'].includes(id))script.push(eventCall(+f.event.slice(1),schedules[id]??0))
  if(id==='I17')script.push('set_country_flag = pact_pillow_stock')
  const locks=[gating[id]]
  if(cr?.yes===id)locks.push('has_country_flag = pact_crisis_settled')
  if(cr?.no===id)locks.push('has_country_flag = pact_crisis_failed has_civil_war = no')
  if(afterCrisis[id])locks.push('has_civil_war = no')
  if(script.length===0){
    script.push('add_political_power = '+(f.days>=28?20:12))
    choicesWithEffects.add(id)
  }
  const prereq=f.needs.map(group=>'prerequisite = { '+group.map(p=>'focus = '+fi(p)).join(' ')+' }')
  return [
    (stem==='G'?'shared_focus':'focus')+' = {',' id = '+fi(id),' icon = GFX_pact_iv_'+id,
    ' x = '+(Math.round(f.x*2)+offset),' y = '+f.y,' cost = '+f.days/7,
    ...prereq.map(s=>' '+s),
    ...(f.ex.length?[' mutually_exclusive = { '+f.ex.map(e=>'focus = '+fi(e)).join(' ')+' }']:[]),
    ...(locks.filter(Boolean).length?[' available = { '+locks.filter(Boolean).join(' ')+' }',' cancel_if_invalid = no']:[]),
    ' ai_will_do = { factor = '+(f.y===0?3:1)+' }',
    ' completion_reward = { '+script.join(' ').replace(/\badd_(army|navy|air)_experience\b/g,'$1_experience')+' }','}',
  ].join('\n')
}
fs.mkdirSync(output,{recursive:true})
fs.cpSync(path.join(base,'mod/pact_nations'),mod,{recursive:true})
for(const [tag,leaders] of Object.entries(cabinets)){
  const name='history/countries/'+tag+' - Test.txt'
  const contents=fs.readFileSync(path.join(mod,name),'utf8')
  save(name,contents.replace('recruit_character = '+tag+'_pact_ruler',
    leaders.map(id=>'recruit_character = '+id).join('\n')+'\nrecruit_character = '+tag+'_pact_ruler'))
}
save('history/units/QNR_iv_riders.txt','division_template = { name = "Steppe Cavalry" regiments = { cavalry = { x = 0 y = 0 } cavalry = { x = 0 y = 1 } cavalry = { x = 1 y = 0 } cavalry = { x = 1 y = 1 } } }\nunits = {\n'+
  [1,2,3,4].map(i=>' division = { name = "Steppe Cavalry '+i+'" location = 3382 division_template = "Steppe Cavalry" start_equipment_factor = 0.8 }').join('\n')+'\n}\n')
const generic=path.join(mod,'common/national_focus/test.txt')
if(fs.existsSync(generic))fs.unlinkSync(generic)
const shared=entries.filter(([id])=>id[0]==='G')
save('common/national_focus/pact_alliance.txt',shared.map(([id,f])=>node(id,f,39)).join('\n\n'))
for(const [prefix,tag] of Object.entries(tags)){
  const tree=entries.filter(([id])=>id[0]===prefix)
  save('common/national_focus/pact_'+tag.toLowerCase()+'.txt',
    'focus_tree = {\n id = pact_tree_'+tag.toLowerCase()+'\n country = { factor = 0 modifier = { add = 100 original_tag = '+tag+' } }\n shared_focus = pact_G01\n'+
    tree.map(([id,f])=>node(id,f)).join('\n\n')+'\n}\n')
  loc('pact_tree_'+tag.toLowerCase(),studio.nations[prefix].title)
}
save('common/national_focus/pact_fallback.txt','focus_tree = { id = pact_fallback default = yes shared_focus = pact_G01 }\n')
const fixedIdeology=Object.entries(subtypeByGroup).reduce((s,[group,types])=>{
  const re=new RegExp('(^\\s*'+groups[group]+'\\s*=\\s*\\{\\s*types\\s*=\\s*\\{)','m')
  assert(re.test(s),group)
  return s.replace(re,'$1\n'+types.map(t=>' '+t+' = { can_be_randomly_selected = no }').join('\n'))
},existingIdeology)
save('common/ideologies/00_ideologies.txt',fixedIdeology)
save('common/characters/pact_iv_cabinets.txt','characters = {\n'+characters.join('\n')+'\n}\n')
save('common/ideas/pact_iv_ideas.txt','ideas = { country = {\n'+Object.entries(ideas).map(([id,[name,mods]])=>{
  loc(id,name)
  return id+' = { removal_cost = -1 modifier = { '+Object.entries(mods).map(([key,v])=>key+' = '+v).join(' ')+' } }'
}).join('\n')+'\n} }\n')
const events=[]
function event(id,title,body,options){
  const key='pact_iv.'+id
  loc(key+'.t',clean(title));loc(key+'.d',clean(body))
  events.push('country_event = {\n id = '+key+'\n title = '+key+'.t\n desc = '+key+'.d\n is_triggered_only = yes\n'+
    options.map((op,i)=>{
      loc(key+'.'+i,op[0])
      return ' option = { name = '+key+'.'+i+' '+(op[2]?'trigger = { '+op[2]+' } ':'')+
        op[1].replace(/\badd_(army|navy|air)_experience\b/g,'$1_experience')+' ai_chance = { factor = '+(i===0?65:35)+' } }'
    }).join('\n')+'\n}')
}
const chooseLines=body=>[...body.matchAll(/^-\s+\*\*(.+?)\*\*\s*(.*)$/gm)].map(m=>[m[1].replace(/[.:]$/,''),m[2]])
function adaptation(id,e){
  const prev=prior.events[id]
  const text=prev?.adapted?prev.body:e.body
  const lines=clean(text).split(/\r?\n/).filter(s=>s&&!/^-\s/.test(s))
  const body=lines.slice(0,3).join('\n\n')
  const num=+id.slice(1)
  const parse=chooseLines(e.body)
  const custom=choiceFx[id]
  const labels={
    E05:['Подушечный залп','Открыть окна'],E11:['Присягнуть Прядко','Проверить второй аккаунт','Вернуть власть парламенту'],
    E27:['Укрепить перевал','Спрятать архив','Вызвать на поединок'],
    E28:['Кивок','Кивок нет','Пусть Адлет объяснит'],E29:['Позвать Мадияра','Позвать Армана','Закрыть переговоры'],
    E30:['Поднять знамёна'],E32:['Отправить всадников домой'],E35:['Принять договор','Отклонить договор'],
  }
  const options=custom?custom.map((x,i)=>[labels[id]?.[i]??parse[i]?.[0]??'Утвердить',x,
    id==='E11'&&i===1?'has_completed_focus = pact_D09':'']):parse.length?
      parse.map(([name,desc],i)=>[name,effects(clean(desc)).join(' ')|| (i===0?'add_political_power = 12':'add_command_power = 10')]):
      [['Принять решение','add_political_power = 12'],['Действовать осторожно','add_stability = 0.02']]
  if(num===31){
    const q='if = { limit = { QAD = { has_completed_focus = pact_A38 } } QAD = { create_wargoal = { type = take_state_focus target = QDN generator = { 267 } expire = 90 } } }'
    return event(num,e.name,body,[['Подписать портовый договор','set_global_flag = pact_strait_agreed add_equipment_to_stockpile = { type = convoy_1 amount = 15 producer = ROOT }'],['Закрыть гавань','set_global_flag = pact_strait_refused '+q],['Развернуть противолодочный дозор','add_command_power = -25 add_navy_experience = 20 set_global_flag = pact_strait_refused '+q]])
  }
  if(Object.values(studio.crises).some(cr=>cr.civil===id)){
    options[0]=['Собрать гарнизон','add_ideas = pact_crisis add_command_power = 12']
  }
  event(num,e.name,body,options)
}
const crisisEventIds=new Set(Object.values(studio.crises).map(cr=>cr.ev))
for(const [id,e] of Object.entries(studio.events))if(!crisisEventIds.has(id)&&!['E23','E24','E25'].includes(id))adaptation(id,e)
const congressBody=clean(studio.events.E23.body).split('\n')[0]
event(23,'Конгресс высшей элиты',congressBody,[
 ['Предложить открытую хартию','set_global_flag = pact_congress_offer_charter QDV = { '+eventCall(90)+' }','has_government = democratic'],
 ['Предложить личную присягу','set_global_flag = pact_congress_offer_oath QDV = { '+eventCall(90)+' }'],
 ['Попросить обмен наблюдателями','set_global_flag = pact_congress_observer_offered QDV = { '+eventCall(90)+' }'],
 ['Вернуться в Уайтхолм','set_global_flag = pact_congress_done set_global_flag = pact_congress_closed '+eventCall(25)+' QDV = { '+eventCall(25)+' }'],
])
const accept='set_global_flag = pact_congress_done set_global_flag = pact_congress_signed '+
  'if = { limit = { has_global_flag = pact_congress_offer_charter } set_global_flag = pact_congress_charter } else = { set_global_flag = pact_congress_oath } '+
  'if = { limit = { is_in_faction = no QDN = { is_in_faction = no } NOT = { has_war_with = QDN } } create_faction = "Пакт двух печатей" add_to_faction = QDN } '+
  eventCall(24)+' QDN = { '+eventCall(24)+' }'
event(90,'Ответ Ханбёля','На столе лежит предложение Данияла. Для договора нужна и твоя подпись.',[
 ['Подписать',accept,'NOT = { has_global_flag = pact_congress_observer_offered }'],
 ['Обменяться наблюдателями','set_global_flag = pact_congress_done set_global_flag = pact_congress_closed set_global_flag = pact_congress_observers '+eventCall(25)+' QDN = { '+eventCall(25)+' }'],
 ['Закрыть заседание','set_global_flag = pact_congress_done set_global_flag = pact_congress_closed '+eventCall(25)+' QDN = { '+eventCall(25)+' }'],
])
event(24,studio.events.E24.name,clean(studio.events.E24.body).split('\n')[0],[['Ехала','add_ideas = pact_charter add_command_power = 25']])
event(25,studio.events.E25.name,clean(studio.events.E25.body).split('\n')[0],[['Закрыть протокол','if = { limit = { has_global_flag = pact_congress_observers } add_timed_idea = { idea = pact_observers days = 90 } } else = { add_political_power = 15 }']])
loc('pact_imranium_decisions','Имранские подушечные разработки')
loc('pact_pillow_test','Подготовить подушечный залп')
loc('pact_pillow_test_desc','Испытать подушечные гаубицы. Подготовка расходует политическую власть, выстрел — складское снаряжение.')
save('common/decisions/categories/pact_iv_categories.txt','pact_imranium_decisions = { visible = { tag = QIM has_country_flag = pact_pillow_stock } }\n')
save('common/decisions/pact_iv_decisions.txt','pact_imranium_decisions = { pact_pillow_test = { cost = 25 days_re_enable = 60 visible = { has_country_flag = pact_pillow_stock } complete_effect = { '+eventCall(5)+' } ai_will_do = { factor = 0 } } }\n')
for(const [i,[prefix,cr]] of Object.entries(Object.entries(studio.crises))){
  const flag='pact_crisis_'+prefix.toLowerCase()
  const [trust,readiness]=[flag+'_trust',flag+'_readiness']
  const [root,n1,n2]=[+cr.ev.slice(1),101+Number(i)*2,102+Number(i)*2]
  const sequence=[root,n1,n2]
  loc(flag+'_trust',cr.labels[0]);loc(flag+'_readiness',cr.labels[1])
  for(const [step,[question,answers]] of cr.questions.entries()){
    const result=step<2?eventCall(sequence[step+1],7):
      'if = { limit = { check_variable = { '+trust+' > 2 } check_variable = { '+readiness+' > 2 } } set_country_flag = pact_crisis_settled add_stability = 0.05 } else = { set_country_flag = pact_crisis_failed add_timed_idea = { idea = pact_crisis days = 120 } }'
    event(sequence[step],cr.head+' · '+(step+1)+'/3',(step===0?clean(cr.intro)+'\n\n':'')+question,
      answers.map(([label,t,r])=>[label,'add_to_variable = { '+trust+' = '+t+' } add_to_variable = { '+readiness+' = '+r+' } clamp_variable = { var = '+trust+' min = 0 max = 6 } clamp_variable = { var = '+readiness+' min = 0 max = 6 } '+result]))
  }
}
save('events/pact_iv.txt','add_namespace = pact_iv\n\n'+events.join('\n\n')+'\n')
const sprites=[]
for(const [id] of entries){
  const resource='gfx/interface/goals/myas_'+id+'.dds'
  const data=fs.readFileSync(path.join(input,resource))
  assert.equal(data.toString('ascii',0,4),'DDS ',id)
  save(resource,data)
  sprites.push('spriteType = { name = "GFX_pact_iv_'+id+'" texturefile = "'+resource+'" }')
}
save('interface/pact_iv_goals.gfx','spriteTypes = {\n'+sprites.join('\n')+'\n}\n')
for(const [lang,phrases] of Object.entries(locale)){
  const escape=s=>clean(s).replace(/\\/g,'/').replaceAll('"','”').replace(/\r?\n/g,'\\n')
  save('localisation/'+lang+'/pact_iv_l_'+lang+'.yml','\uFEFFl_'+lang+':\n'+Object.entries(phrases).map(([id,text])=>' '+id+':0 "'+escape(text)+'"').join('\n')+'\n')
}
const descriptor=fs.readFileSync(path.join(mod,'descriptor.mod'),'utf8')
save('descriptor.mod',descriptor)
const registration='mod/pact_nations.mod'
fs.writeFileSync(path.join(output,registration),descriptor.trimEnd()+'\npath="'+mod.replaceAll('\\','/')+'"\n')
fs.writeFileSync(path.join(output,'dlc_load.json'),JSON.stringify({enabled_mods:[registration],disabled_dlcs:[]}))
fs.writeFileSync(path.join(output,'implementation.json'),JSON.stringify({
  focuses:entries.length,trees:Object.keys(tags).length,sourceEvents:Object.keys(studio.events).length,
  eventScripts:events.length,regimes:Object.keys(regimes).length,interimFocusRewards:[...choicesWithEffects],
},null,2)+'\n')
assert.equal(ids.size,452)
console.log(fs.readFileSync(path.join(output,'implementation.json'),'utf8'))
