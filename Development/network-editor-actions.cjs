'use strict'

module.exports=function addNetworkActions({add,scope,target,area,other,activeCountry,activeState,activePair,selectedStateFlag='has_global_flag = pact_dev_has_state'}){
 const unlocked=(id,effect,condition,tab,ru,en,major=false)=>add(tab,id,ru,en,effect,condition,major)
 const country=(tab,id,ru,en,effect,check='always = yes',major=false)=>
  unlocked(id,scope(target,effect),activeCountry+' '+scope(target,check),tab,ru,en,major)
 const state=(tab,id,ru,en,effect,check='always = yes',major=false)=>
  unlocked(id,scope(area,effect),activeState+' '+scope(area,check),tab,ru,en,major)
 const bilateral=(id,ru,en,effect,check,major=false)=>
  unlocked(id,scope(target,effect),activePair+' '+scope(target,check),'dip',ru,en,major)
 const stock=(type,n)=>'add_equipment_to_stockpile = { type = '+type+' amount = '+n+' }'
 const building=(type,n)=>'add_building_construction = { type = '+type+' level = '+n+' instant_build = yes }'
 const logEquipment=[
  ['aa_more','ПВО +1 000','AA guns +1,000','anti_air_equipment',1000],
  ['at_more','ПТО +1 000','AT guns +1,000','anti_tank_equipment',1000],
  ['trains_more','Поезда +100','Trains +100','train_equipment',100],
  ['trucks_more','Грузовики +2 000','Trucks +2,000','motorized_equipment',2000],
  ['rifles_big','Винтовки +20 000','Rifles +20,000','infantry_equipment',20000]
 ]
 // Extra inventory batches get their own tab space in Presets to keep Army compact.
 for(const [id,ru,en,kind,n] of logEquipment)country('kits',id,ru,en,stock(kind,n))
 for(const [id,ru,en,idea] of [
  ['partial','Частичная мобилизация','Partial mobilization','partial_economic_mobilisation'],
  ['economy_war','Военная экономика','War economy','war_economy'],
  ['conscription','Расширенный призыв','Extensive conscription','extensive_conscription']
 ])country('politics',id,ru,en,'add_ideas = '+idea,'NOT = { has_idea = '+idea+' }',true)
 country('politics','tech_four','Установить 4 ячейки','Set 4 research slots','set_research_slots = 4','always = yes',true)
 country('politics','tech_six','Установить 6 ячеек','Set 6 research slots','set_research_slots = 6','always = yes',true)
 country('politics','tech_eight','Установить 8 ячеек','Set 8 research slots','set_research_slots = 8','always = yes',true)
 country('politics','tech_radio','Радио и сапёры','Radio and engineers','set_technology = { electronic_mechanical_engineering = 1 radio = 1 tech_engineers = 1 }')
 country('politics','tech_arty','Артиллерия и ПВО','Artillery and AA','set_technology = { gw_artillery = 1 interwar_antiair = 1 }')
 country('politics','tech_factory','Промышленная база','Industrial base','set_technology = { basic_machine_tools = 1 construction1 = 1 construction2 = 1 }')
 country('country','mobilize_reserves','Резерв +250 000','Manpower +250,000','add_manpower = 250000')
 country('country','pp_big','Политическая власть +500','Political power +500','add_political_power = 500')
 country('country','cohesion','Поддержка и стабильность +20','War support and stability +20','add_stability = 0.20 add_war_support = 0.20')
 country('country','pressure','Поддержка и стабильность −20','War support and stability −20','add_stability = -0.20 add_war_support = -0.20')

 for(const [id,ru,en,type] of [
  ['oil_down','Нефть −8','Oil −8','oil'],['steel_down','Сталь −8','Steel −8','steel'],
  ['aluminium_down','Алюминий −8','Aluminium −8','aluminium']
 ])state('build',id,ru,en,'add_resource = { type = '+type+' amount = -8 }')
 state('build','industry_park','Промпарк · 3 фабрики и 2 завода','Industrial park · 3 civs and 2 mils',
  'add_extra_state_shared_building_slots = 5 '+building('industrial_complex',3)+' '+building('arms_factory',2))
 state('build','airfield_package','Авиабаза · аэродром, радар, ПВО','Air base · airfield, radar and AA',
  building('air_base',2)+' '+building('radar_station',1)+' '+building('anti_air_building',1))
 state('state','urbanize','Категория · город','State category · city','set_state_category = city','always = yes',true)
 state('state','ruralize','Категория · сельская','State category · rural','set_state_category = rural','always = yes',true)
 state('state','dmz_add','Демилитаризовать область','Demilitarize state','set_demilitarized_zone = yes','always = yes',true)
 state('state','dmz_remove','Снять демилитаризацию','Remove demilitarization','set_demilitarized_zone = no','always = yes',true)
 state('state','population_big','Население +250 000','Population +250,000','add_manpower = 250000')
 unlocked('move_capital',scope(target,'set_capital = { state = '+area+' remember_old_capital = yes }'),
  activeState+' '+scope(area,'is_controlled_by = '+target),'state','Сделать область столицей А','Make this the capital of A',true)
 state('state','return_core','Ядро и подчинение +30','Core and compliance +30',
  'add_compliance = 30 add_core_of = '+target,'always = yes',true)

 bilateral('send_rifles','А передаёт Б 1 000 винтовок','A sends B 1,000 rifles',
  'send_equipment = { target = '+other+' equipment = infantry_equipment amount = 1000 }',
  'has_equipment = { infantry_equipment > 999 }')
 bilateral('send_trucks','А передаёт Б 250 грузовиков','A sends B 250 trucks',
  'send_equipment = { target = '+other+' equipment = motorized_equipment amount = 250 }',
  'has_equipment = { motorized_equipment > 249 }')
 bilateral('lend_support','А передаёт Б 250 комплектов','A sends B 250 support gear',
  'send_equipment = { target = '+other+' equipment = support_equipment amount = 250 }',
  'has_equipment = { support_equipment > 249 }')
 bilateral('release_puppet','А признаёт независимость Б','A releases B as independent',
  'end_puppet = '+other,scope(other,'is_subject_of = '+target),true)
 country('dip','quit_faction','А покидает альянс','A leaves its alliance','leave_faction = yes',
  'is_in_faction = yes is_faction_leader = no has_war = no',true)
 country('dip','disband_faction','А распускает свой альянс','A dissolves its alliance','dismantle_faction = yes',
  'is_faction_leader = yes has_war = no',true)
 bilateral('embargo','А вводит эмбарго против Б','A embargoes B','send_embargo = '+other,
  'NOT = { is_in_faction_with = '+other+' }',true)
 bilateral('intelligence','А получает разведданные о Б','A gains intelligence on B',
  'add_intel = { target = '+other+' civilian_intel = 25 army_intel = 25 navy_intel = 25 airforce_intel = 25 }','always = yes')

 for(const [id,ru,en,effect] of [
  ['kit_defence','Оборона · резерв и винтовки','Defence · reserves and rifles',
   'add_manpower = 75000 '+stock('infantry_equipment',6000)+' '+stock('support_equipment',500)],
  ['kit_mobile','Мобильный корпус · транспорт','Mobile corps · transport',
   stock('motorized_equipment',1600)+' '+stock('train_equipment',60)+' add_fuel = 60000'],
  ['kit_fire','Артиллерийский резерв','Artillery reserve',
   stock('artillery_equipment',1500)+' '+stock('anti_air_equipment',450)+' '+stock('anti_tank_equipment',450)],
  ['kit_fleet','Морское снабжение · конвои','Naval logistics · convoys',
   stock('convoy',150)+' add_fuel = 120000 navy_experience = 60'],
  ['kit_recover','Восстановление после кризиса','Crisis recovery',
   'add_political_power = 150 add_stability = 0.12 add_war_support = -0.08'],
  ['kit_emergency','Экстренная мобилизация','Emergency mobilization',
   'add_manpower = 150000 add_war_support = 0.15 '+stock('infantry_equipment',8500)]
 ])country('kits',id,ru,en,effect)
}
