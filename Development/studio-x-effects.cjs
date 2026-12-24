const vi = require('./studio-vi-rules.cjs')

const ideaKey = key => 'pact_x_'+key
const flag = key => 'set_country_flag = '+ideaKey(key)
const test = key => 'has_country_flag = '+ideaKey(key)
const global = key => 'set_global_flag = '+ideaKey(key)
const globalTest = key => 'has_global_flag = '+ideaKey(key)
const not = expression => 'NOT = { '+expression+' }'
const either = (...expressions) => 'OR = { '+expressions.join(' ')+' }'
const scope = (name,code) => name+' = { '+code+' }'
const when = (condition,reward,otherwise='') => 'if = { limit = { '+condition+' } '+reward+' }'+
  (otherwise?' else = { '+otherwise+' }':'')
const timed = (id,days) => 'add_timed_idea = { idea = '+ideaKey(id)+' days = '+days+' }'
const event = (id,days=0) => 'country_event = { id = pact_x.'+id+(days?' days = '+days:'')+' }'
const eq = (type,n) => 'add_equipment_to_stockpile = { type = '+type+' amount = '+n+' producer = ROOT }'
const has = (type,n) => 'has_equipment = { '+type+' > '+(n-1)+' }'
const pp = n => 'add_political_power = '+n
const cp = n => 'add_command_power = '+n
const stab = n => 'add_stability = '+n
const xp = (branch,n) => branch+'_experience = '+n
const cost = n => 'has_political_power > '+(n-1)

const policy = {
  civil: ['Гражданские подряды',{production_speed_buildings_factor:.08}],
  industry: ['Перестройка производства',{industrial_capacity_factory:.10}],
  tooling: ['Единый стандарт деталей',{production_factory_max_efficiency_factor:.08}],
  senate: ['Рабочее правительство',{stability_factor:.05,political_power_gain:.08}],
  coalition: ['Обязательства коалиции',{war_support_factor:.06,stability_factor:.04}],
  labs: ['Опытные мастерские',{research_speed_factor:.06}],
  doctrine: ['Учения штабов',{land_doctrine_cost_factor:-.10,max_planning:.08}],
  assault: ['Подготовка ударной группы',{army_attack_factor:.07,planning_speed:.10}],
  defence: ['Территориальная оборона',{army_core_defence_factor:.12,production_speed_bunker_factor:.10}],
  security: ['Служба внутренней безопасности',{foreign_subversive_activites:-.15,stability_factor:.04}],
  reserve: ['Мобилизация резерва',{recruitable_population_factor:.08,mobilization_speed:.10}],
  supply: ['Снабжение тыла',{supply_consumption_factor:-.08,attrition:-.07}],
  engines: ['Моторизация штабов',{army_speed_factor:.06,production_factory_efficiency_gain_factor:.05}],
  ships: ['Верфи и доки',{industrial_capacity_dockyard:.12,repair_speed_factor:.12}],
  screens: ['Морское наблюдение',{naval_detection:.15,spotting_chance:.10}],
  landing: ['Подготовка транспортов',{invasion_preparation:-.18,naval_invasion_capacity:5}],
  air: ['Служба воздушной связи',{air_mission_efficiency:.08,air_accidents_factor:-.08}],
  special: ['Специальная подготовка',{special_forces_cap:.03,special_forces_attack_factor:.08}],
  relief: ['Гражданская помощь',{local_resources_factor:.08,consumer_goods_factor:-.03}],
  poor: ['Задержка мобилизации',{planning_speed:-.15,industrial_capacity_factory:-.08}],
  workshop: ['Работа временной мастерской',{civilian_factory_use:-1}],
  lease: ['Фабрика занята контрактом',{civilian_factory_use:1}],
  chair_y: ['Егор председательствует',{production_speed_buildings_factor:.08}],
  chair_r: ['Руслан председательствует',{supply_consumption_factor:-.08}],
  chair_i: ['Имран председательствует',{research_speed_factor:.05}],
}
const fields = {
  civil:/строитель|слот|ячейк|гражданск|подряд|фабрик|павильон/i,
  industry:/военн.{0,14}завод|стал[ьи]|руж|винтов|фабрик|промышлен|цех|литейн|шахт/i,
  tooling:/станок|станк|детал|чертеж|чертёж|производств|конвейер|лицензи|патент/i,
  senate:/парламент|голосован|избират|сенат|кантон|совет|мандат|кабинет|кандидат/i,
  coalition:/согласи|соглашен|союз|пакт|харти|гарант|делегат|договор|обещан/i,
  labs:/исследован|наук|электроник|компьютер|процессор|лаборатор|эксперимент|снимок|негатив/i,
  doctrine:/штаб|доктрин|учени|тренер|учебн|планирован|трениров|спорт|манеж/i,
  assault:/наступлен|танк|брон|штурм|прорыв|атака|поедин/i,
  defence:/укреплен|форт|гарнизон|берегов|защит|оборон|караул|перевал/i,
  security:/развед|секрет|отче[тё]|пл[её]нк|шифр|запис|архив|охран|провер/i,
  reserve:/дивизи|мобилизац|пехот|конн|резерв|ветеран|ополчен|людск/i,
  supply:/снабжен|припас|обоз|логист|груз|склад|транзит|железнодорож|эвакуац/i,
  engines:/мотор|грузов|машин|автобус|поезд|локомотив/i,
  ships:/верф|корабл|флот|ремонт|гаван|причал|док|порт/i,
  screens:/радар|сонар|эфир|разведдан|подлод|морск.{0,12}развед/i,
  landing:/десант|высадк|морпех|экспедици|эскадр/i,
  air:/самол[её]т|л[её]тчик|авиа|воздуш|истребител|аэродром/i,
  special:/мастер|тхэквондо|спецназ|специальн|инструктор|карат|кикбокс/i,
  relief:/ед[аыу]|обед|кухн|пищ|жител|нефт|угл[ея]|каучук|сырь|запчаст/i,
}
const motifs = {
  crown:'senate',hall:'senate',sword:'assault',clock:'tooling',flag:'coalition',pc:'labs',dove:'coalition',
  chip:'labs',saw:'industry',book:'labs',flask:'labs',pillow:'defence',atom:'labs',shell:'assault',
  radio:'screens',key:'security',shield:'defence',gear:'tooling',map:'supply',wave:'landing',anchor:'ships',
  wing:'air',medal:'doctrine',belt:'special',radar:'screens',arrow:'engines',food:'relief',lock:'security',
  eye:'security',cat:'senate',umbrella:'coalition',chess:'doctrine',bell:'reserve',star:'coalition',
}
const uniquePolicy = {
  I01:'senate',I04:'senate',M01:'doctrine',D01:'senate',P01:'security',A01:'tooling',G01:'coalition',T01:'special',
}
const durations = [30,45,60,70,75,90,120,150,180,210,240,270,300,365]
const duration = (text,defaultDays) => {
  const requested = Number(text.match(/(?:на|вs+течение)\s+(\d{2,3})\s*(?:дн|сут)/i)?.[1])
  return durations.includes(requested)?requested:defaultDays
}

function topic(text, icon, id) {
  if(uniquePolicy[id])return uniquePolicy[id]
  const parts = Object.entries(fields)
    .map(([key,pattern])=>[key,(text.match(new RegExp(pattern.source,'gi'))??[]).length+(motifs[icon]===key ? .8 : 0)])
    .sort((a,b)=>b[1]-a[1])
  return parts[0][1]>0?parts[0][0]:'coalition'
}
function chanceNumber(raw, max) { return Math.min(Number(raw.replace(/\s/g,'')),max) }
const number = '(\\d[\\d ]*)'
const bonuses = [
  [new RegExp('\\+\\s*'+number+'\\s*(?:п(?:п|\\.|ункт(?:а|ов)?)?\\s*(?:пункта?\\s*)?(?:к\\s*)?|%\\s*)стабильност','iu'), n=>stab(Math.min(n,12)/100)],
  [new RegExp('\\+\\s*'+number+'\\s*(?:п(?:п|\\.|ункт(?:а|ов)?)?\\s*|%\\s*)поддержк','iu'), n=>'add_war_support = '+Math.min(n,12)/100],
  [new RegExp('\\+\\s*'+number+'\\s*опыта армии','iu'),n=>xp('army',Math.min(n,45))],
  [new RegExp('\\+\\s*'+number+'\\s*опыта флота','iu'),n=>xp('navy',Math.min(n,45))],
  [new RegExp('\\+\\s*'+number+'\\s*опыта авиации','iu'),n=>xp('air',Math.min(n,45))],
  [new RegExp('\\+\\s*'+number+'\\s*КП','u'),n=>cp(Math.min(n,30))],
  [new RegExp('\\+\\s*'+number+'\\s*ПВ(?![а-яё\\w])','u'),n=>pp(Math.min(n,35))],
]
const buildTokens = [
  ['industrial_complex',/(?:\+\s*(\d+)\s*(?:постоянн\w*\s+|гражданск[а-яё]+\s+)?фабрик[а-яё]*|(?:построить|открыть|добавить)\s+одн[уа]\s+гражданскую фабрику)/iu],
  ['arms_factory',/(?:\+\s*(\d+)\s*военн[а-яё]+\s*(?:завод|фабрик)|(?:построить|открыть|добавить)\s+один\s+военный завод)/iu],
  ['dockyard',/\+\s*(\d+)\s*верф/iu],
  ['air_base',/(?:\+\s*(\d+)\s*(?:уров[а-яё]+\s+)?авиабаз|авиабаза\s*\+\s*(\d+))/iu],
  ['radar_station',/(?:\+\s*(\d+)\s*(?:уров[а-яё]+\s+)?радар|радар\s*\+\s*(\d+))/iu],
  ['infrastructure',/(?:\+\s*(\d+)\s*(?:уров[а-яё]+\s+)?инфраструктур|инфраструктур[а-яё]*\s*\+\s*(\d+))/iu],
]
const itemTokens = [
  ['convoy_1','конво'],['infantry_equipment','винтов'],['motorized_equipment','грузовик'],['support_equipment','вспомогательн[а-яё]+\s+(?:оснащ|снаряж)'],
  ['train_equipment','поезд'],
]
const stateTargets = {
  I21:457,I27:425,I35:432,P09:381,P14:381,P56:381,A40:304,A41:340,A42:340,A49:304,
  D23:149,D37:149,D47:149,D48:267,I37:432,I38:432,I41:457,I43:432,I51:457
}
const structure = (state,type,n) => scope(state??'capital_scope',
  when('is_controlled_by = ROOT','add_building_construction = { type = '+type+' level = '+n+' instant_build = yes }'))

// Literal amounts are recognised only for unambiguous grants. Negotiated or
// contingent prose passes through an event or a bounded operational modifier.
function mechanics(text,{id='',icon='',state,strict=false,days=90}={}) {
  const script = []
  const chosen = topic(text,icon,id)
  const contested = /\bесли |либо |отказ|выбрать|взамен|при согласи|в обмен|за \d|кажд[а-яё]+ \d/i.test(text)
  let substantial = false
  if(!contested||strict) {
    for(const [re,write] of bonuses){
      const match = text.match(re)
      if(!match)continue
      script.push(write(chanceNumber(match[1],1500)))
      if(!['add_political_power','add_command_power'].some(k=>script.at(-1).startsWith(k))&&chosen!=='senate')substantial=true
    }
    const temporary = /временн[а-яё]* фабрик|(?:на|до)\s+(?:\d+\s*дн|мира|конца)/i.test(text)
    for(const [type,re] of buildTokens){
      const m = text.match(re)
      if(!m)continue
      if(temporary&&type==='industrial_complex')script.push(timed('workshop',duration(text,days)))
      else {
        const n = Math.min(Number(m[1]??m[2]??1),2)
        if(['industrial_complex','arms_factory','dockyard'].includes(type)){
          script.push(scope(stateTargets[id]??state??'capital_scope',when('is_controlled_by = ROOT','add_extra_state_shared_building_slots = '+n)))
        }
        script.push(structure(stateTargets[id]??state,type,n))
      }
      substantial = true
    }
    for(const [type,word] of itemTokens){
      const m=text.match(new RegExp('(?:\\+|получить|подготовить|выпустить)\\s*'+number+'\\s*'+word,'iu'))
      if(m){script.push(eq(type,chanceNumber(m[1],type==='infantry_equipment'?600:type==='motorized_equipment'?90:60)));substantial=true}
    }
    const construction=text.match(/(?:\+\s*|появится\s+)(\d+)\s*(?:свободн[а-яё]+\s*)?(?:мест[ао]?|слот[а-яё]*|яче[её]к|ячейк[а-яё]*)\s*(?:для\s*)?строительств/iu)
    if(construction){script.push(scope(stateTargets[id]??state??'capital_scope',when('is_controlled_by = ROOT','add_extra_state_shared_building_slots = '+Math.min(+construction[1],2))));substantial=true}
    const research=text.match(/\+\s*(\d+)\s*%\s*(?:к\s*)?(?:исследован|изучен)[а-яё]+\s+(электроник|радар|промышлен|брон)/iu)
    if(research){
      const category={электроник:'electronics',радар:'radar_tech',промышлен:'industry',брон:'armor'}[research[2].toLowerCase()]
      if(category){script.push('add_tech_bonus = { bonus = '+Math.min(+research[1],100)/100+' uses = 1 category = '+category+' }');substantial=true}
    }
  }
  const charge = text.match(/(?:^|[.\s])(?:−|-)\s*(\d+)\s*ПВ(?:[.,\s]|$)/u)
  if(charge&&!contested)script.push(pp(-Math.min(+charge[1],60)))
  if(!substantial)script.push(timed(chosen,duration(text,days)))
  return {code:script.join(' '),chosen,substantial}
}

const chairs = ['chair_y','chair_r','chair_i']
const chair = index => chairs.filter((_,i)=>i!==index).map(k=>'remove_ideas = '+ideaKey(k)).join(' ')+
  ' '+timed(chairs[index],22)+' set_variable = { pact_x_chair = '+index+' }'
const rotation = i => event(20+i,21)
const custom = {
  I01:flag('senate')+' remove_ideas = pact_regime_qim '+chair(0)+' '+rotation(1),
  I02:timed('senate',120)+' '+flag('rotation_decree'),
  I09:when(test('cheap_gpu'),pp(-20),pp(-40))+' '+flag('gpu')+' '+timed('tooling',120),
  I10:flag('finished_pc')+' '+timed('labs',180)+' '+timed('tooling',180),
  I18:pp(-35)+' '+flag('processor')+' add_tech_bonus = { bonus = 0.5 uses = 1 category = electronics }',
  I19:pp(-25)+' '+flag('headset')+' '+timed('screens',120)+' '+cp(10),
  I12:structure(null,'industrial_complex',1)+' '+flag('college'),
  I13:flag('school')+' '+timed('reserve',120),
  I14:'set_variable = { pact_x_imranium = 1 } '+flag('imranium')+' '+event(24,14)+' '+timed('labs',90),
  I15:structure(null,'arms_factory',1)+' '+timed('industry',120),
  I16:flag('warning')+' '+timed('defence',120),
  I17:flag('pillow_ready')+' '+timed('supply',120),
  D01:flag('parliament')+' '+timed('senate',180)+' '+timed('screens',90),
  D09:flag('second_account_checked')+' '+timed('security',120),
  D40:flag('daniyal_congress_ready')+' '+timed('screens',90),
  P01:flag('civil_seal')+' '+timed('labs',120)+' '+timed('security',90),
  P40:flag('congress_convened')+' '+timed('coalition',90),
  P41:timed('screens',180)+' '+scope('QDN',timed('screens',180)),
  P42:timed('observers',90),
  M01:flag('training_hall')+' '+timed('doctrine',120)+' '+xp('army',12),
  M02:'add_to_variable = { pact_x_discipline = 1 } '+timed('special',90),
  M03:'add_to_variable = { pact_x_discipline = 1 } '+timed('doctrine',120),
  M04:scope('QDN',event(30))+' '+timed('special',90),
  M11:event(29)+' '+timed('supply',45),
  A01:flag('foundries')+' '+timed('tooling',120),
  N04:flag('steppe_mobilized')+' '+when(has('motorized_equipment',30),eq('motorized_equipment',-30)+' load_oob = "QNR_iv_riders" '+timed('reserve',120),timed('engines',90)),
  Z07:flag('northern_transmitter')+' '+structure(null,'radar_station',1)+' '+timed('screens',180),
  Z39:scope('QMD','country_event = { id = pact_vi.7 }')+' '+timed('assault',90),
  G01:flag('alliance_account')+' set_variable = { pact_x_trust = 2 } '+timed('coalition',120),
  G05:pp(-100)+' '+timed('workshop',180)+' '+scope('QIM',timed('tooling',180)),
}
const blocked = new Set(['D39','D47','D48','D49','P40','P41','P42'])
const derivedGuards = {
  I09:either('AND = { '+test('cheap_gpu')+' '+cost(20)+' }',cost(40)),
  I10:test('gpu')+' '+test('processor')+' '+test('headset'),
  I18:cost(35),I19:cost(25),
  M03:'check_variable = { pact_x_discipline > 1 }',
  M04:'check_variable = { pact_x_discipline > 2 }',
  M06:test('hall_settled'),M17:test('hall_settled'),M27:test('field_kitchen'),M28:test('field_feint'),
  D10:test('regency_closed'),
  D22:test('tournament_closed'),
  P41:globalTest('congress_signed'),
  P42:globalTest('congress_observers'),
  D48:globalTest('congress_charter'),
  D49:globalTest('congress_personal'),
  D41:globalTest('congress_charter'),
  D42:either(globalTest('congress_personal'),globalTest('congress_observers')),
  G08:either(globalTest('alliance_rebuilt'),test('alliance_claim')),
}

function forFocus(f,icon) {
  const prepared=custom[f.id]??(!blocked.has(f.id)?vi.effects[f.id]:undefined)
  if(f.id==='P42')return timed('screens',90)+' '+scope('QDN',timed('screens',90))
  if(f.id==='D39')return timed('screens',90)+' '+flag('letter_sent')
  if(f.id==='D47')return vi.effects.D47
  if(f.id==='D48'||f.id==='D49')return vi.effects[f.id]
  return prepared??mechanics(f.effect+' '+f.name,{id:f.id,icon,days:f.next.length?90:150}).code
}
function forGuard(f) {
  return derivedGuards[f.id]??(!blocked.has(f.id)?vi.guards[f.id]:undefined)??''
}
module.exports={policy,mechanics,forFocus,forGuard,chairs,chair,rotation,ideaKey,flag,test,global,globalTest,not,either,scope,when,timed,event,eq,has,pp,cp,stab,xp,cost}
