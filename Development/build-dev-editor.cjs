'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const network=process.argv.includes('--network')
const dev=path.join(__dirname,network?'network-editor-overlay':'dev-editor')
const campaign=path.join(__dirname,'campaign-user/mod/pact_nations')
const write=(file,body)=>{
 const dest=path.join(dev,file)
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.writeFileSync(dest,body)
}
const states=fs.readdirSync(path.join(campaign,'history/states')).map(file=>+file.split('-')[0]).filter(Number.isInteger).sort((a,b)=>a-b)
assert.equal(states.length,496)
const tags='QDV QAD QDN QIM QMD QZK QNR QOT QMK QAR QRS QAB QTS QNS QLP'
const gate=network?'pact_director_can_use = yes':'is_debug = yes is_ai = no'
const open=gate+' has_country_flag = pact_dev_open'
const target='event_target:pact_dev_country'
const area='event_target:pact_dev_state'
const other='event_target:pact_dev_other'
const selectedCountry='has_global_flag = pact_dev_has_country'
const selectedState='has_global_flag = pact_dev_has_state'
const activeCountry='AND = { '+selectedCountry+' '+target+' = { exists = yes } }'
const activeState=activeCountry+' '+selectedState+' '+area+' = { is_owned_by = '+target+' }'
const activePair=activeCountry+' has_global_flag = pact_dev_has_other '+other+' = { exists = yes NOT = { tag = '+target+' } }'
const name='name = "PACT OF PAVLODAR - Dev Editor"\nversion = "0.2"\nsupported_version = "1.20.*"\ndependencies = { "PACT OF PAVLODAR - Nations" }\n'
if(!network) write('descriptor.mod',name)
const local={};const categories={};const decisions={}
if(network){
 write('common/scripted_triggers/pact_director_access.txt',
  'pact_director_can_use = {\n tag = QDV\n is_ai = no\n has_game_rule = { rule = pact_director_access option = PACT_DIRECTOR_QDV }\n}\n')
 write('common/game_rules/pact_director_access.txt',[
  'pact_director_access = {',
  ' name = PACT_DIRECTOR_RULE_NAME',
  ' group = PACT_DIRECTOR_GROUP',
  ' default = { name = PACT_DIRECTOR_OFF text = PACT_DIRECTOR_OFF_TEXT desc = PACT_DIRECTOR_OFF_DESC }',
  ' option = { name = PACT_DIRECTOR_QDV text = PACT_DIRECTOR_QDV_TEXT desc = PACT_DIRECTOR_QDV_DESC allow_achievements = no }',
  '}',''
 ].join('\n'))
 Object.assign(local,{
  PACT_DIRECTOR_RULE_NAME:['PACT · Редактор матча','PACT · Match Director'],
  PACT_DIRECTOR_GROUP:['PACT OF PAVLODAR','PACT OF PAVLODAR'],
  PACT_DIRECTOR_OFF_TEXT:['Выключен','Disabled'],
  PACT_DIRECTOR_OFF_DESC:['У игроков нет панели редактора.','The director controls are unavailable.'],
  PACT_DIRECTOR_QDV_TEXT:['Доступ игроку за Давида','Allow the David player'],
  PACT_DIRECTOR_QDV_DESC:['Игрок за Корейско-Амбрельскую империю получает инструменты редактирования матча. Изменения применяются у всех.','The Korean-Umbrella Empire player can edit the match. Changes apply to every player.']
 })
}
const actions=[]
function add(tab,id,ru,en,effect,when,major=false) {
 assert(!actions.some(action=>action.id===id),id)
 actions.push({tab,id,ru,en,effect,when,major})
}
const scope=(key,effect)=>key+' = { '+effect+' }'
function category(id,ru,en,visible){
 categories[id]='pact_dev_'+id+' = { icon = generic_political_actions visible = { '+visible+' } }'
 local['pact_dev_'+id]=[ru,en]
}
function decision(group,id,ru,en,visible,available,effect,extra='',description){
 const key='pact_dev_'+id
 ;(decisions[group]??=[]).push(' '+key+' = {\n  icon = generic_prepare_civil_war\n  cost = 0\n  ai_will_do = { factor = 0 }\n  visible = { '+gate+' '+visible+' }\n  available = { '+gate+' '+available+' }\n  '+extra+'\n  complete_effect = { if = { limit = { '+gate+' '+available+' } '+effect+' } }\n }')
 local[key]=[ru,en]
 if(description)local[key+'_desc']=description
}
category('panel','Редактор PACT · Управление','PACT Editor · Controls',gate)
category('country','Редактор PACT · Выбранная страна','PACT Editor · Selected country',open+' '+activeCountry)
category('state','Редактор PACT · Выбранная область','PACT Editor · Selected state',open+' '+activeCountry+' '+selectedState)
category('story','Редактор PACT · Сценарии','PACT Editor · Scenarios',open)
const shut='clr_country_flag = pact_dev_open clr_country_flag = pact_dev_select_state clr_global_flag = pact_dev_has_state clr_global_flag = pact_dev_has_country'
decision('panel','enable','Открыть редактор','Open editor','NOT = { has_country_flag = pact_dev_open }','always = yes',
 'set_country_flag = pact_dev_open save_global_event_target_as = pact_dev_country save_global_event_target_as = pact_dev_other capital_scope = { save_global_event_target_as = pact_dev_state } set_global_flag = pact_dev_has_country clr_global_flag = pact_dev_has_other')
decision('panel','disable','Закрыть редактор','Close editor',open,'always = yes',shut)
decision('panel','pick_country','Выбрать страну · [FROM.GetName]','Select country · [FROM.GetName]',open,'FROM = { exists = yes }',
 'FROM = { save_global_event_target_as = pact_dev_country } set_global_flag = pact_dev_has_country clr_global_flag = pact_dev_has_state clr_country_flag = pact_dev_select_state',
 'targets = { '+tags+' }\n  target_trigger = { FROM = { exists = yes } }')
decision('panel','pick_self','Выбрать свою страну','Select your country',open,'always = yes',
 'save_global_event_target_as = pact_dev_country set_global_flag = pact_dev_has_country clr_global_flag = pact_dev_has_state clr_country_flag = pact_dev_select_state')
decision('panel','pick_state_mode','Показать выбор области на карте','Show state picker on the map',open+' NOT = { has_country_flag = pact_dev_select_state }',activeCountry,'set_country_flag = pact_dev_select_state')
decision('panel','abort_state_mode','Скрыть выбор области','Hide state picker',open+' has_country_flag = pact_dev_select_state','always = yes','clr_country_flag = pact_dev_select_state')
decision('panel','pick_state','Выбрать область · [FROM.GetName]','Select state · [FROM.GetName]',
 open+' has_country_flag = pact_dev_select_state',activeCountry+' FROM = { is_owned_by = '+target+' }',
 'FROM = { save_global_event_target_as = pact_dev_state } set_global_flag = pact_dev_has_state clr_country_flag = pact_dev_select_state',
 'state_target = yes\n  targets = { '+states.join(' ')+' }\n  target_trigger = { FROM = { is_owned_by = '+target+' } }\n  on_map_mode = map_and_decisions_view')
const adjust=[
 ['pp','Политическая власть +100','Political power +100','add_political_power = 100'],
 ['pp_minus','Политическая власть −100','Political power −100','add_political_power = -100'],
 ['xp','Опыт армии, флота и авиации +50','Army, navy and air experience +50','army_experience = 50 navy_experience = 50 air_experience = 50'],
 ['cp','Командный ресурс +50','Command power +50','add_command_power = 50'],
 ['mp','Людские ресурсы +50 000','Manpower +50,000','add_manpower = 50000'],
 ['stab_plus','Стабильность +10 п. п.','Stability +10 pp','add_stability = 0.10'],
 ['stab_minus','Стабильность −10 п. п.','Stability −10 pp','add_stability = -0.10'],
 ['war_plus','Поддержка войны +10 п. п.','War support +10 pp','add_war_support = 0.10'],
 ['war_minus','Поддержка войны −10 п. п.','War support −10 pp','add_war_support = -0.10'],
 ['rifles','Винтовки +5 000','Infantry equipment +5,000','add_equipment_to_stockpile = { type = infantry_equipment amount = 5000 }'],
 ['trucks','Грузовики +500','Trucks +500','add_equipment_to_stockpile = { type = motorized_equipment amount = 500 }'],
 ['support','Снаряжение поддержки +500','Support equipment +500','add_equipment_to_stockpile = { type = support_equipment amount = 500 }'],
 ['arty','Артиллерия +500','Artillery +500','add_equipment_to_stockpile = { type = artillery_equipment amount = 500 }'],
 ['research','Исследовательская ячейка +1','Research slot +1','add_research_slot = 1']
]
for(const [id,ru,en,effect] of adjust){
 decision('country',id,ru+' · [pact_dev_country.GetName]',en+' · [pact_dev_country.GetName]',open,activeCountry,scope(target,effect))
 const tab=['xp','rifles','trucks','support','arty'].includes(id)?'army':id==='research'?'politics':'country'
 add(tab,id,ru,en,scope(target,effect),activeCountry)
}
const projects=[
 ['civ','Построить гражданскую фабрику','Build a civilian factory','add_extra_state_shared_building_slots = 1 add_building_construction = { type = industrial_complex level = 1 instant_build = yes }'],
 ['mil','Построить военный завод','Build a military factory','add_extra_state_shared_building_slots = 1 add_building_construction = { type = arms_factory level = 1 instant_build = yes }'],
 ['infra','Инфраструктура +1','Infrastructure +1','add_building_construction = { type = infrastructure level = 1 instant_build = yes }'],
 ['air','Аэродром +1','Air base +1','add_building_construction = { type = air_base level = 1 instant_build = yes }'],
 ['oil','Добавить 8 нефти','Add 8 oil','add_resource = { type = oil amount = 8 }'],
 ['steel','Добавить 8 стали','Add 8 steel','add_resource = { type = steel amount = 8 }'],
 ['core','Добавить национальную область владельцу','Add a core for the owner','add_core_of = '+target],
 ['population','Население области +50 000','State population +50,000','add_manpower = 50000']
]
for(const [id,ru,en,effect] of projects){
 decision('state',id,ru+' · [pact_dev_state.GetName]',en+' · [pact_dev_state.GetName]',open,activeState,scope(area,effect))
 const tab=['core','population'].includes(id)?'state':'build'
 add(tab,id,id==='core'?'Ядро для страны А':ru,id==='core'?'Add a core for country A':en,scope(area,effect),activeState)
}
decision('state','transfer','Передать выбранную область своей стране','Transfer selected state to your country',open,
 activeCountry+' '+selectedState+' '+area+' = { NOT = { is_owned_by = ROOT } } has_war = no',
 'transfer_state = '+area,'',['Передача сразу меняет границу. Выбранная область остаётся отмеченной, но для строительства заново выбери её владельца.','Transfer changes the border immediately. Reselect its new owner before building.'])
const scenarios=[
 ['brothers','Война братьев','War of the brothers','QIM',200],
 ['sea','Требование Адама к Даниялу','Adam’s demand to Daniyal','QDN',100],
 ['steppe','Первый поход Нурика','Nurik’s first campaign','QRS',110],
 ['taiga','Требование Захара к Ордену','Zakhar’s demand to the Order','QOT',140],
 ['crown','Предложение Максиму','The offer to Maxim','QMK',210],
 ['manti','Мантовая авария','Manti lab accident','QMD',230],
 ['umbrella','Договор Амбреллы','Umbrella contract','QAB',240],
 ['second','Второй поход Нурика','Nurik’s second campaign','QAR',120],
 ['third','Третий поход Нурика','Nurik’s third campaign','QMK',130],
 ['oath','Мадияр предлагает присягу','Madiyar offers the oath','QOT',220],
 ['split','Арман получает предложение','Arman receives the offer','QAR',221]
]
const events=fs.readFileSync(path.join(campaign,'events/pact_crises.txt'),'utf8')
for(const [id,ru,en,tag,event] of scenarios){
 assert(new RegExp('id = pact_crisis\\.'+event+'\\b').test(events),id)
 const effect=scope(tag,'country_event = { id = pact_crisis.'+event+' hours = 1 }')
 add('story','test_'+id,ru,en,effect,scope(tag,'exists = yes'))
 decision('story','test_'+id,'Проверить · '+ru,'Test · '+en,open,tag+' = { exists = yes }',
 effect,'',
 ['Вызывает исходное событие у этой страны. Сохраняются внутренние условия события и правила однократного запуска.','Calls the original event for this country, with its own conditions and one-time restrictions.'])
}
require('./dev-editor-actions.cjs')({add,scope,target,area,other,activeCountry,activeState,activePair,
 main:tags.split(' '),fs,path,campaign,network})
if(network) require('./network-editor-actions.cjs')({add,scope,target,area,other,activeCountry,activeState,activePair})
require('./dev-editor-interface.cjs')({write,local,tags,gate,open,target,area,other,activeCountry,activeState,activePair,actions,shut,network})
write('common/decisions/categories/pact_dev_editor.txt',Object.values(categories).join('\n\n')+'\n')
write('common/decisions/pact_dev_editor.txt',Object.entries(decisions).map(([group,list])=>'pact_dev_'+group+' = {\n'+list.join('\n\n')+'\n}').join('\n\n')+'\n')
for(const [i,lang] of ['russian','english'].entries())write('localisation/'+lang+'/pact_dev_editor_l_'+lang+'.yml',
 '\ufeffl_'+lang+':\n'+Object.entries(local).map(([id,text])=>' '+id+':0 "'+text[i]+'"').join('\n')+'\n')
console.log('Editor actions:',Object.values(decisions).reduce((n,d)=>n+d.length,0))
