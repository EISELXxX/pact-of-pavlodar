'use strict'

module.exports = function addEditorActions({add, scope, target, area, other, activeCountry, activeState, activePair, main, fs, path, campaign, network}) {
 const country = (tab,id,ru,en,effect,when='always = yes') =>
  add(tab,id,ru,en,scope(target,effect),activeCountry+' '+when)
 const state = (tab,id,ru,en,effect,when='always = yes') =>
  add(tab,id,ru,en,scope(area,effect),activeState+' '+when)
 const drama = (id,ru,en,effect,when) => add('dip',id,ru,en,effect,activePair+' '+when,true)
 const notWar = 'NOT = { has_war_with = '+other+' }'
 const war = 'has_war_with = '+other
 const offWar = scope(target,notWar)
 const atWar = scope(target,war)

 for(const [id,ru,en,change] of [
  ['mp_minus','Резерв −50 000','Manpower −50,000','add_manpower = -50000'],
  ['fuel','Добавить топливо','Add fuel','add_fuel = 100000'],
  ['convoys','Конвои +50','Convoys +50','add_equipment_to_stockpile = { type = convoy amount = 50 }'],
  ['army_xp','Армейский опыт +100','Army XP +100','army_experience = 100'],
  ['navy_xp','Морской опыт +100','Navy XP +100','navy_experience = 100'],
  ['air_xp','Воздушный опыт +100','Air XP +100','air_experience = 100'],
  ['cp_minus','Командный ресурс −50','Command power −50','add_command_power = -50']
 ])country(['mp_minus','cp_minus'].includes(id)?'country':'army',id,ru,en,change)

 for(const [id,ru,en,type] of [
  ['rifle_minus','Винтовки −1 000','Rifles −1,000','infantry_equipment'],
  ['trucks_minus','Грузовики −1 000','Trucks −1,000','motorized_equipment'],
  ['support_minus','Поддержка −1 000','Support gear −1,000','support_equipment']
 ])country('army',id,ru,en,'add_equipment_to_stockpile = { type = '+type+' amount = -1000 }',
   scope(target,'has_equipment = { '+type+' > 999 }'))
 for(const [id,ru,en,type] of [
  ['trains','Поезда +20','Trains +20','train_equipment'],
  ['aa_equipment','ПВО +200','AA guns +200','anti_air_equipment'],
  ['at_equipment','ПТО +200','AT guns +200','anti_tank_equipment']
 ])country('army',id,ru,en,'add_equipment_to_stockpile = { type = '+type+' amount = '+(id==='trucks_plus'?500:id==='trains'?20:200)+' }')

 for (const [id,ru,en,level] of [
  ['dock','Верфь +1','Dockyard +1','dockyard'],
  ['silo','Топливохранилище +1','Fuel silo +1','fuel_silo'],
  ['radar','Радар +1','Radar +1','radar_station'],
  ['anti_air','Стационарная ПВО +1','State AA +1','anti_air_building'],
  ['synthetic','Нефтепереработка +1','Refinery +1','synthetic_refinery']
 ])state('build',id,ru,en,(['dockyard','fuel_silo','synthetic_refinery'].includes(level)?'add_extra_state_shared_building_slots = 1 ':'')+
  'add_building_construction = { type = '+level+' level = 1 instant_build = yes }',
  id==='dock'?scope(area,'is_coastal = yes'):'always = yes')
 for(const [id,ru,en] of [['aluminium','Алюминий +8','Aluminium +8'],['rubber','Резина +8','Rubber +8'],['tungsten','Вольфрам +8','Tungsten +8'],['chromium','Хром +8','Chromium +8']])
  state('build',id,ru,en,'add_resource = { type = '+id+' amount = 8 }')
 for(const [id,ru,en,effect] of [
  ['compliance_plus','Подчинение +20','Compliance +20','add_compliance = 20'],
  ['compliance_minus','Подчинение −20','Compliance −20','add_compliance = -20'],
  ['resistance_plus','Сопротивление +20','Resistance +20','add_resistance = 20'],
  ['resistance_minus','Сопротивление −20','Resistance −20','add_resistance = -20'],
  ['claim','Претензия владельца','Add owner claim','add_claim_by = '+target],
  ['claim_remove','Снять претензию владельца','Remove owner claim','remove_claim_by = '+target]
 ])state('state',id,ru,en,effect)
 add('state','transfer_b','Передать область стране Б','Transfer state to country B',
   scope(other,'transfer_state = '+area)+' clr_global_flag = pact_dev_has_state',
   activeState+' '+activePair+' '+scope(target,'has_war = no')+' '+scope(other,'has_war = no'),true)
 add('state','other_core','Стране Б: национальная область','Add a core for country B',
  scope(area,'add_core_of = '+other),activeState+' '+activePair+' '+scope(area,'NOT = { is_core_of = '+other+' }'),true)
 add('state','remove_core','Убрать национальный статус А','Remove core of country A',
  scope(area,'remove_core_of = '+target),activeState+' '+scope(area,'is_core_of = '+target),true)

 for(const [id,ru,en] of [
  ['democratic','Демократический режим','Democratic government'],
  ['neutrality','Нейтральный режим','Non-aligned government'],
  ['communism','Коммунистический режим','Communist government'],
  ['fascism','Фашистский режим','Fascist government']
 ])add('politics','gov_'+id,ru,en,scope(target,'set_politics = { ruling_party = '+id+' }'),activeCountry+' '+scope(target,'NOT = { has_government = '+id+' }'),true)
 country('politics','elections_yes','Разрешить выборы','Allow elections','set_politics = { elections_allowed = yes }')
 country('politics','elections_no','Отключить выборы','Disable elections','set_politics = { elections_allowed = no }')
 country('politics','volunteers','Разрешить добровольцев','Allow volunteers','set_rule = { can_send_volunteers = yes }')
 country('politics','faction_rule','Разрешить создавать союзы','Allow creating factions','set_rule = { can_create_factions = yes }')
 country('politics','infantry_tech','Исследовать пехотное оружие I','Research Infantry Equipment I','set_technology = { infantry_weapons1 = 1 }',scope(target,'NOT = { has_tech = infantry_weapons1 }'))
 country('politics','industry_tech','Станки и строительство I','Machine tools and Construction I','set_technology = { basic_machine_tools = 1 construction1 = 1 }')
 country('politics','trucks_tech','Исследовать моторизацию','Research motorization','set_technology = { motorised_infantry = 1 }')

 add('dip','guarantee','А гарантирует независимость Б','A guarantees B',scope(target,'give_guarantee = '+other),activePair+' '+offWar+' '+scope(target,'NOT = { has_guaranteed = '+other+' }'))
 add('dip','access','А открывает границу для Б','A grants access to B',scope(target,'give_military_access = '+other),activePair+' '+offWar+' '+scope(other,'NOT = { has_military_access_to = '+target+' }'))
 add('dip','truce','Перемирие на полгода','Six-month truce',scope(target,'set_truce = { target = '+other+' days = 180 }'),activePair+' '+offWar)
 drama('war','А объявляет войну Б','A declares war on B',scope(target,
  'declare_war_on = { target = '+other+' type = annex_everything }'),
  offWar+' '+scope(target,'is_subject = no NOT = { is_in_faction_with = '+other+' }'))
 drama('peace','А заключает белый мир с Б','A makes white peace with B',
  scope(target,'white_peace = '+other+' set_truce = { target = '+other+' days = 180 }'),
  atWar+' '+scope(target,'NOT = { any_enemy_country = { NOT = { tag = '+other+' } } }')+
  ' '+scope(other,'NOT = { any_enemy_country = { NOT = { tag = '+target+' } } }'))
 drama('puppet','Б становится марионеткой А','B becomes A’s puppet',scope(target,'puppet = '+other),
  offWar+' '+scope(target,'is_subject = no')+' '+scope(other,'is_subject = no is_in_faction = no'))
 drama('annex','А аннексирует Б','A annexes B',scope(target,'annex_country = { target = '+other+' transfer_troops = yes }')+
  ' save_global_event_target_as = pact_dev_other clr_global_flag = pact_dev_has_other clr_global_flag = pact_dev_has_state',offWar+' '+scope(other,'has_war = no is_in_faction = no'))
 drama('faction','А и Б вступают в один союз','A and B join one alliance',
  scope(target,'if = { limit = { is_in_faction = no } create_faction = pact_dev_test_alliance } add_to_faction = '+other),
  offWar+' '+scope(target,'is_subject = no OR = { is_in_faction = no is_faction_leader = yes }')+' '+scope(other,'is_subject = no is_in_faction = no'))

 const armyTemplates=new Map(main.map(tag=>{
  const oob=fs.readFileSync(path.join(campaign,'history/units',tag+'_test.txt'),'utf8')
  const templates=[...oob.matchAll(/division_template\s*=\s*\{\s*name\s*=\s*"([^"]+)"/g)].map(match=>match[1])
  if(templates.length<3)throw Error('Missing starting army templates for '+tag)
  return [tag,templates]
 }))
 const spawn=(i,count)=>[...armyTemplates].map(([tag,templates])=>{
  const template=templates[i]
  const division='"name = \\"PACT: Reinforcement\\" division_template = \\"'+template+'\\" start_experience_factor = 0.45"'
  const unit='create_unit = { division = '+division+' owner = '+target+' }'
  return 'if = { limit = { '+scope(target,'tag = '+tag)+' } '+scope(area,Array(count).fill(unit).join(' '))+' }'
 }).join(' ')
 const canSpawn=activeState+' '+scope(area,'is_controlled_by = '+target)+' '+scope(target,'OR = { '+main.map(t=>'tag = '+t).join(' ')+' }')
 add('army','spawn','Дивизия · шаблон 1','Division · template 1',spawn(0,1),canSpawn)
 if(network){
  add('army','spawn_two','Дивизия · шаблон 2','Division · template 2',spawn(1,1),canSpawn)
  add('army','spawn_three','Дивизия · шаблон 3','Division · template 3',spawn(2,1),canSpawn)
  add('army','spawn_corps','Корпус · 3 дивизии шаблона 1','Corps · three template 1 divisions',spawn(0,3),canSpawn,true)
 }
 for(const [tag,focus,ru,en] of [
  ['QAD','pact_qad_our_sea','Адам · Наше море','Adam · Our Sea'],['QIM','pact_qim_second_pc','Имран · Собрать второй компьютер','Imran · Second Computer'],
  ['QNR','pact_qnr_storm','Нурасыл · Степная буря','Nurasyl · Steppe Storm'],['QNR','pact_qnr_horizon','Нурасыл · Великая охота','Nurasyl · The Great Hunt'],
  ['QMD','pact_qmd_pot','Мадияр · Государственная мантоварка','Madiyar · State Manti Lab'],['QDV','P40','Давид · Конгресс Амбреллы','David · Umbrella Congress'],
  ['QOT','T02','Орден · Выдвинуть императора','Order · Nominate the Emperor'],['QZK','pact_qzk_chat','Захар · Большие набеги','Zakhar · Big Raids']
 ]) {
  const id=focus.startsWith('pact_')?focus:'pact_x_'+focus
  const tree=fs.readFileSync(path.join(campaign,'common/national_focus','pact_'+tag.toLowerCase()+'.txt'),'utf8')
  if(!new RegExp('\\bid\\s*=\\s*'+id+'\\b').test(tree))throw Error(focus)
  add('focus','focus_'+focus.toLowerCase(),ru,en,scope(tag,'complete_national_focus = '+id),
   scope(tag,'exists = yes NOT = { has_completed_focus = '+id+' }'))
 }
}
