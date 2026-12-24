// Engine implementation of the Studio VI chapter. All contracts are bilateral
// and use one pending flag that is cleared on acceptance, refusal or expiry.
const tags = {I:'QIM', D:'QDN', P:'QDV', M:'QMD', A:'QAD'}
const flag = key => 'pact_vi_'+key
const set = key => 'set_country_flag = '+flag(key)
const clear = key => 'clr_country_flag = '+flag(key)
const has = key => 'has_country_flag = '+flag(key)
const not = code => 'NOT = { '+code+' }'
const scope = (tag, code) => tag+' = { '+code+' }'
const when = (condition, reward, otherwise = '') =>
  'if = { limit = { '+condition+' } '+reward+' }'+(otherwise?' else = { '+otherwise+' }':'')
const evt = (id, days = 0) => 'country_event = { id = pact_vi.'+id+(days?' days = '+days:'')+' }'
const timed = (id, days) => 'add_timed_idea = { idea = '+flag(id)+' days = '+days+' }'
const idea = id => 'add_ideas = '+flag(id)
const remove = id => 'remove_ideas = '+flag(id)
const or = (...conditions) => 'OR = { '+conditions.join(' ')+' }'
const pp = points => 'add_political_power = '+points
const cp = points => 'add_command_power = '+points
const stability = amount => 'add_stability = '+amount
const power = n => 'has_political_power > '+(n - 1)
const stock = (item, count) => 'has_equipment = { '+item+' > '+(count - 1)+' }'
const equipment = (type, amount) => 'add_equipment_to_stockpile = { type = '+type+' amount = '+amount+' producer = ROOT }'
const transfer = (tag, item, n) => equipment(item,-n)+' '+scope(tag,equipment(item,n))
const structure = (id, type, level, province) =>
  scope(id,when('is_controlled_by = ROOT','add_building_construction = { type = '+type+' level = '+level+' instant_build = yes'+
    (province?' province = '+province:'')+' }'))
const slots = (id,n) => scope(id, when('is_controlled_by = ROOT','add_extra_state_shared_building_slots = '+n))
const title = id => 'set_cosmetic_tag = '+flag(id.toLowerCase())
const regime = (id, government) => 'set_politics = { ruling_party = '+government+' elections_allowed = '+(government==='democratic'?'yes':'no')+
  ' } promote_character = { character = pact_vi_leader_'+id.toLowerCase()+' ideology = pact_vi_regime_'+id.toLowerCase()+' } '+title(id)
const demand = (tag, state, days) => 'create_wargoal = { type = take_state_focus target = '+tag+' generator = { '+state+' } expire = '+days+' }'
const canFight = tag => 'has_civil_war = no '+scope(tag,'exists = yes')+' '+not('has_non_aggression_pact_with = '+tag)+' '+
  not('has_truce_with = '+tag)+' '+not('has_war_with = '+tag)+' '+not('is_in_faction_with = '+tag)
const pending = key => has(key+'_pending')
const close = (key, result) => clear(key+'_pending')+' '+set(key+'_'+result)
const proposals = {}
const events = []

function event(id, source, options, overrides = {}) {
  events.push({id,source,options,...overrides})
}

function contract(key, source, recipient, id, options, days = 14, overrides = {}) {
  const expiry = id + 100
  const open = pending(key)
  const done = or(has(key+'_accepted'),has(key+'_refused'),has(key+'_expired'))
  const offer = when(scope(recipient,'exists = yes '+not(open)+' '+not(done)),
    scope(recipient,set(key+'_pending')+' '+evt(id)+' '+evt(expiry,days)))
  const answers = options.map(({label,reward,result='accepted',limit='',ai=60})=>
    ({label, trigger:open+' '+limit, effect:close(key,result)+' '+reward, ai}))
  answers.push({label:'Предложение уже закрыто',trigger:not(open),effect:'',ai:1})
  event(id,source,answers,overrides)
  event(expiry,null,[],{hidden:true,trigger:open,effect:close(key,'expired')+
    ' '+(overrides.onExpiry??'')})
  proposals[key] = offer
  return offer
}

const ideas = {
  repair_debt:['Просроченный ремонт флота',{repair_speed_factor:-0.25}],
  north_workshop:['Северная ремонтная мастерская',{repair_speed_factor:0.15}],
  dock_repair:['Контракт на ремонт флота',{repair_speed_factor:0.20}],
  help_repair:['Мастерские Адлета',{repair_speed_factor:0.15}],
  two_yards:['Реконструкция мастерских',{civilian_factory_use:2}],
  one_yard:['Оплаченный промышленный заказ',{civilian_factory_use:1}],
  paid_order:['Доход от промышленного заказа',{civilian_factory_use:-1}],
  observers:['Обмен морскими сводками',{spotting_chance:0.10}],
  charter:['Хартия двух печатей',{spotting_chance:0.15}],
  admiral:['Орденское адмиралтейство',{industrial_capacity_dockyard:0.15}],
  volunteer:['Добровольческие экипажи',{industrial_capacity_dockyard:-0.15}],
  escort:['Противолодочное охранение',{naval_detection:0.20}],
  closed_staff:['Закрытый штаб',{invasion_preparation:-0.20}],
  delivery:['Инженеры экспедиции',{invasion_preparation:-0.20}],
  tin_work:['Переплавка для Арсенала',{repair_speed_factor:-0.20}],
  sole_research:['Наука Первой Смены',{research_speed_factor:0.05}],
  port_disruption:['Срыв нефтяного экспорта',{civilian_factory_use:2}],
  militia:['Протекторат Зала',{army_org_factor:0.07}],
  republic_m:['Оборонительные стройки',{production_speed_bunker_factor:0.15}],
  order_defence:['Сенат и командование Ордена',{army_org_factor:0.12,army_core_defence_factor:0.10}],
  pass_defence:['Запас обороны перевала',{army_core_defence_factor:0.12}],
  tank_push:['Броневой штаб',{breakthrough_factor:0.10}],
  strike:['Забастовка рабочих',{industrial_capacity_factory:-0.15}],
  shop_councils:['Заводские советы',{production_factory_max_efficiency_factor:0.05}],
}

const repaired = set('repair_paid')+' '+remove('repair_debt')
const readySteel = 'check_variable = { pact_vi_steel > 0 }'
const roundSteel = scope('QDV','subtract_from_variable = { pact_vi_steel = 1 }')
const imranPort = 'controls_state = 432'
const safeDock = imranPort+' '+not('has_war_with = QDN')
const dockDeal = scope('QDN',set('south_deal')+' '+clear('south_refused')+' '+timed('one_yard',180)+' '+timed('dock_repair',180))+
  ' '+scope('QIM',set('south_deal')+' '+timed('paid_order',180))
const northVote = 'controls_state = 149 has_civil_war = no '+not('capital_scope = { state = 149 }')
const westSafe = canFight('QDN')+' '+scope('QDN','controls_state = 267')+' '+not(has('adam_trade_active'))
const southSafe = canFight('QIM')+' '+scope('QIM',imranPort)+' '+not(has('south_deal'))
const adamModel = or('has_tech = gwtank','has_tech = gwtank_chassis')
const tankModels = ['light_tank_chassis_0','light_tank_chassis_1','gw_tank_equipment','light_tank_equipment_1','medium_tank_chassis_1','medium_tank_equipment_1']
const tankStock = or(...tankModels.map(model=>stock(model,30)))
const useTanks = (reward, fallback = '') => tankModels.reduceRight((next,model)=>when(stock(model,30),reward(model),next),fallback)
const ship = (type, name, variant = '') => 'create_ship = { type = '+type+' creator = ROOT name = "'+name+'" '+variant+' }'
const subNames = ['Деревянный плот','Железный поплавок']
const submarines = when('has_dlc = "Man the Guns"',
  'create_equipment_variant = { name = "Деревянный плот" type = ship_hull_submarine_1 parent_version = 0 '+
  'modules = { fixed_ship_torpedo_slot = ship_torpedo_sub_1 fixed_ship_engine_slot = sub_ship_engine_1 } } '+
  subNames.map(name=>ship('ship_hull_submarine_1',name,'equipment_variant = "Деревянный плот"')).join(' '),
  subNames.map(name=>ship('submarine_1',name)).join(' '))
const rifles = 'infantry_equipment'
const trucks = 'motorized_equipment'

const north = contract('north','north','QDN',6,[
  {label:'Отозвать приказ до рассвета',reward:set('north_recalled')+' '+clear('south_refused')+' '+evt(22,14)},
  {label:'Спросить, кто пойдёт добровольно',limit:has('repair_paid')+' '+power(50),reward:pp(-50)+' '+set('north_volunteers')+' '+timed('volunteer',90),ai:25},
  {label:'Снять командующего с должности',limit:northVote,reward:set('north_split')+
    ' start_civil_war = { ideology = democratic size = 0.22 states = { 149 } }',ai:8},
],7)

const dockCounter = contract('dock_counter',null,'QDN',19,[
  {label:'Подписать гражданские условия',limit:not('has_war_with = QIM')+' '+scope('QIM',imranPort),reward:dockDeal},
  {label:'Отозвать запрос',result:'refused',reward:clear('south_refused'),ai:30},
],7,{title:'Местный гарнизон',story:'Имран оставит док открытым, если охрана останется местной.'})
const brotherDispute = evt(43)+' '+evt(23,7)
const south = contract('south','south','QIM',5,[
  {label:'Выйдешь как обычно. Пусть чинят корабли',limit:safeDock,reward:dockCounter},
  {label:'На вышку встанут люди Данияла',limit:safeDock+' '+has('sole_rule')+' '+scope('QDN',has('south_ultimatum')),reward:set('brother_order')+' '+brotherDispute,ai:4},
  {label:'Закрывай ворота',result:'refused',reward:scope('QDN',when(has('south_ultimatum'),set('south_refused')+' '+north)),ai:45},
])

const steelNorth = contract('steel_north',null,'QDN',11,[
  {label:'Подтвердить заказ на сталь',limit:not(has('repair_paid'))+' '+scope('QDV',readySteel),reward:repaired+' '+roundSteel},
  {label:'Обойтись своими силами',result:'refused',reward:'',ai:20},
],7,{title:'Сталь для Вельдфьорда',story:'Арсенал готов выделить северному флоту одну партию металла.'})
const steelSouth = contract('steel_south',null,'QIM',12,[
  {label:'Начать работы в Порту Трёх Братьев',limit:'controls_state = 457 '+scope('QDV',readySteel),reward:roundSteel+' '+evt(24,35)},
  {label:'Снять заказ',result:'refused',reward:'',ai:20},
],14,{title:'Запасной нефтяной терминал',story:'Давид предлагает металл для резервного причала.'})
const dispatchSteel = when(readySteel+' '+or(scope('QDN',has('north_request')+' '+not(has('repair_paid'))),scope('QIM',has('oil_request')))+
  ' '+not(scope('QDN',pending('steel_north')))+' '+not(scope('QIM',pending('steel_south')))+' '+not(has('steel_panel')),set('steel_panel')+' '+evt(1))
event(1,'steel',[
  {label:'Сначала отремонтируем флот',trigger:scope('QDN',has('north_request')+' '+not(has('repair_paid'))+' '+not(or(has('steel_north_accepted'),has('steel_north_refused'),has('steel_north_expired')))),effect:steelNorth,ai:75},
  {label:'Отправить металл Имрану',trigger:scope('QIM',has('oil_request')+' '+not(or(has('steel_south_accepted'),has('steel_south_refused'),has('steel_south_expired')))),effect:steelSouth,ai:65},
  {label:'Оставить для Тинкера',effect:'',ai:15},
],{immediate:clear('steel_panel')+' '+set('steel_discussed'),trigger:readySteel})

const oathAnswer = contract('oath_reply',null,'QDV',13,[
  {label:'Принять предложенные условия',limit:not('has_war_with = QDN'),reward:
    when(scope('QDN',has('oath_charter')),set('charter_agreed')+' '+scope('QDN',set('charter_agreed')),
      when(scope('QDN',has('oath_personal')),set('oath_agreed')+' '+scope('QDN',set('oath_agreed')),
        set('observer_agreed')+' '+scope('QDN',set('observer_agreed'))))},
  {label:'Предложить обмен наблюдателями',reward:set('observer_agreed')+' '+scope('QDN',set('observer_agreed')),ai:25},
  {label:'Отклонить протокол',result:'refused',reward:scope('QDN',set('oath_failed')),ai:15},
],14,{title:'Ответ Ханбёля',story:'Даниял прислал свой вариант протокола. Соглашение требует подписи обеих сторон.',onExpiry:scope('QDN',set('oath_failed'))})
const oath = contract('oath','oath','QDN',2,[
  {label:'Собрание узнает, куда отправятся корабли',limit:'has_government = democratic',reward:set('oath_charter')+' '+oathAnswer,ai:75},
  {label:'Я лично отвечу перед наставником',reward:set('oath_personal')+' '+oathAnswer,ai:25},
  {label:'Оставим только наблюдателей',reward:set('oath_observer')+' '+oathAnswer,ai:20},
],14,{onExpiry:set('oath_failed')})
const congress = when(scope('QDN',has('oath_letter'))+' '+scope('QDV',has('congress_ready')),oath)
const scopeVote = contract('scope','scope','QDV',3,[
  {label:'Принять оборонительную статью',reward:set('defensive_scope')+' '+scope('QDN',set('defensive_scope'))+
    ' '+when('is_in_faction = no '+scope('QDN','is_in_faction = no')+' '+not('has_war_with = QDN'),
      'create_faction = "Пакт двух печатей" add_to_faction = QDN')},
  {label:'Возражаю против военного союза',result:'refused',reward:timed('observers',90),ai:30},
])

const corridor = contract('transit',null,'QAR',14,[
  {label:'Открыть гражданский коридор',limit:scope('QIM',stock(trucks,30))+' '+not('has_war_with = QIM'),reward:
    scope('QIM',transfer('QAR',trucks,30)+' set_country_flag = { flag = pact_vi_oil_corridor days = 180 }')},
  {label:'Отказаться от транзита',result:'refused',reward:scope('QIM','set_country_flag = { flag = pact_vi_local_stores days = 30 }'),ai:25},
],14,{title:'Транзит через шахство',story:'Имран просит гражданский маршрут для вывоза нефти. Военный проход в договор не входит.',
  onExpiry:scope('QIM','set_country_flag = { flag = pact_vi_local_stores days = 30 }')})
const optics = contract('optics',null,'QDV',15,[
  {label:'Выполнить заказ на оптику',reward:timed('one_yard',35)+' '+evt(25,35)+' '+scope('QIM',evt(26,35))},
  {label:'Оставить заказ местным',result:'refused',reward:scope('QIM',evt(27)),ai:30},
],14,{title:'Оптика для Бухты',story:'Мастерские Имрана заказывают станки для местного радара.',onExpiry:scope('QIM',evt(27))})

const madHelp = contract('mad_help',null,'QIM',16,[
  {label:'Принять резерв береговой охраны',reward:set('mad_help_ready')},
  {label:'Оставить груз Адлету',result:'refused',reward:scope('QMD',clear('reserved_for_imran')),ai:20},
],14,{title:'Резерв Мадияра',story:'Адлет держит оружие на складе до начала спора. Резерв не означает вступления в войну.'})
const madDock = contract('mad_dock',null,'QDN',17,[
  {label:'Отремонтировать флот у Адлета',limit:not(has('repair_paid')),reward:repaired+' '+timed('help_repair',120)+
    ' '+scope('QMD',clear('mobile_reserve')+' '+structure(1,'naval_base',1,77))},
  {label:'Отказаться от ремонта',result:'refused',reward:'',ai:20},
],14,{title:'Ремонт в Адлетовом порту',story:'Мадияр готов открыть мастерские для северной эскадры.'})

const steelTrade = contract('adam_steel',null,'QDN',18,[
  {label:'Заключить договор о стали',limit:not('has_war_with = QAD'),reward:repaired+' '+timed('one_yard',180)+' '+
    scope('QAD',timed('paid_order',180)+' set_country_flag = { flag = pact_vi_adam_trade_active days = 180 }')},
  {label:'Отказаться от сделки',result:'refused',reward:'',ai:25},
],14,{title:'Сталь за причал',story:'Адам предлагает оплатить ремонт северной эскадры договором о поставках.'})
const west = contract('west','west','QDN',9,[
  {label:'Согласиться на полгода',limit:'controls_state = 267',reward:scope('QAD',timed('dock_repair',180)+' '+clear('west_refused'))},
  {label:'Вызвать посредника из школы № 39',result:'mediation',reward:scope('QAD',steelTrade),ai:55},
  {label:'Отказать и передать сигнал Давиду',result:'refused',reward:scope('QAD',set('west_refused'))+
    ' '+scope('QDV',set('western_warning'))+' '+timed('escort',90),ai:45},
])

const maxim = contract('maxim',null,'QMK',20,[
  {label:'Представлять сенат Ордена',reward:scope('QMD',set('maxim_public'))+' '+scope('QOT',idea('order_defence'))},
  {label:'Сохранить самостоятельность',result:'refused',reward:scope('QMD',set('maxim_declined')),ai:25},
],14,{title:'Кому Арман оставил кимоно?',story:'Сенат просит Максима выступить от имени Ордена.'})
const aid = contract('imran_aid',null,'QIM',21,[
  {label:'Принять инженеров и возможную поставку',limit:imranPort,reward:evt(28,35)+
    ' '+scope('QDV',when(stock(rifles,500),transfer('QIM',rifles,500)))},
  {label:'Оставить помощь за пределами Бухты',result:'refused',reward:'',ai:25},
],14,{title:'Давид это не допустит',story:'Ханбёль предлагает инженеров и оружие из своего фактического запаса.'})

event(4,'who',[
  {label:'Имрану. Я его одного там не оставлю',effect:set('promise_imran'),ai:60},
  {label:'Даниялу. Но только ремонт',effect:set('promise_daniyal'),ai:45},
  {label:'Я вообще про Захара говорил',effect:set('promise_home'),ai:30},
])
event(7,'pass',[
  {label:'Пусть Максим выступит от имени Ордена',trigger:has('maxim_public'),effect:set('pass_mediation')+' '+scope('QZK',evt(29)),ai:70},
  {label:'Держать перевал',effect:set('pass_ready')+' '+scope('QOT',timed('pass_defence',45)),ai:60},
  {label:'Вывести людей, пока есть дорога',effect:set('evacuation_requested'),ai:45},
])
event(8,'tanks',[
  {label:'У него сейчас хуже. Отправляйте всё',trigger:tankStock,effect:scope('QMK',evt(30)),ai:35},
  {label:'Мне самому ещё с Даниялом разбираться',effect:'army_experience = 15',ai:70},
  {label:'Сказать Максиму, сколько есть на самом деле',trigger:stock(trucks,40)+' '+has('public_report'),
    effect:scope('QMK',evt(31)),ai:50},
])
event(10,'tape',[
  {label:'Передать плёнку министрам',effect:scope('QDV',set('cargo_frozen')+' '+set('cargo_hearing')+' '+evt(32)),ai:70},
  {label:'Сначала позвонить Давиду',effect:scope('QDV',evt(32)),ai:55},
  {label:'Сохранить запись',effect:scope('QDV',set('cargo_recorded')),ai:35},
],{trigger:scope('QDV',has('cargo_sailing'))})

const hidden = (id, effect, trigger) => event(id,null,[],{hidden:true,effect,trigger})
hidden(22,stability(.06))
hidden(23,clear('brother_order')+' '+when(has('brother_recall'),set('brothers_restored'),
  when(has('brother_order_confirmed')+' has_civil_war = no controls_state = 457 '+not('capital_scope = { state = 457 }'),
    set('brother_split')+' start_civil_war = { ideology = democratic size = 0.18 states = { 457 } }',
    timed('strike',21)+' '+evt(33,21))),has('brother_order'))
hidden(24,when('controls_state = 457',set('second_terminal')+' '+structure(457,'naval_base',1)+' '+scope('QDV',timed('paid_order',90))))
hidden(25,'add_tech_bonus = { bonus = 1 uses = 1 category = radar_tech }')
hidden(26,structure(432,'radar_station',1))
event(27,null,[
  {label:'Оплатить местную линию',trigger:power(35),effect:pp(-35)+' '+evt(26,60),ai:55},
  {label:'Отказаться от радара',effect:'',ai:35},
],{title:'Своя оптика',story:'Импортный заказ закрыт. Мастерские могут поставить собственную линию.'})
hidden(28,structure(432,'coastal_bunker',2,4351))
event(29,null,[
  {label:'Согласиться на поединок',effect:'army_experience = -15 '+scope('QMK','army_experience = -15')+' '+scope('QMD',set('pass_peace')),ai:65},
  {label:'Отклонить предложение',effect:scope('QMD',set('pass_ready')),ai:35},
],{title:'Поединок чемпионов',story:'Максим предлагает разрешить спор за перевал без вторжения.'})
event(30,null,[
  {label:'Принять танковый заказ',trigger:scope('QAD',tankStock),effect:scope('QAD',useTanks(model=>transfer('QMK',model,30))),ai:65},
  {label:'Отказаться от помощи',effect:'',ai:35},
],{title:'Партия из Красного Шпиля',story:'Адам может передать тридцать танков со своего склада.'})
event(31,null,[
  {label:'Принять грузовики',trigger:scope('QAD',stock(trucks,40)),effect:scope('QAD',transfer('QMK',trucks,40)),ai:60},
  {label:'Отказаться от помощи',effect:'',ai:40},
],{title:'Машины для восточной границы',story:'Адам предлагает грузовики вместо танков.'})
event(32,null,[
  {label:'Публично вернуть транспорт',trigger:power(40),effect:pp(-40)+' '+set('cargo_recalled')+' '+set('cargo_hearing'),ai:60},
  {label:'Вернуть транспорт без заявления',effect:set('cargo_recalled'),ai:35},
  {label:'Оставить приказ в силе',effect:set('cargo_hearing'),ai:20},
],{title:'Плёнка из порта',story:'Адлет предупредил Давида до разгрузки транспорта.',trigger:has('cargo_sailing')})
hidden(33,set('brothers_restored')+' '+clear('sole_rule'))
hidden(34,when(not(has('repair_paid')),idea('repair_debt')))
hidden(35,structure(149,'dockyard',1)+' '+idea('north_workshop'))
hidden(36,'add_to_variable = { pact_vi_steel = 1 } '+timed('tin_work',35)+' '+dispatchSteel)
hidden(37,clear('cargo_sailing')+' '+when(or(has('cargo_recalled'),has('cargo_frozen'),not(scope('QDN','exists = yes'))),
  equipment(rifles,500)+' '+equipment(trucks,20),scope('QDN',equipment(rifles,500)+' '+equipment(trucks,20)+' '+timed('delivery',45))+' '+set('cargo_delivered')+' '+evt(38,14)))
hidden(38,set('cargo_hearing'))
hidden(39,when('controls_state = 304',when('has_tech = gwtank_chassis',equipment('light_tank_chassis_0',30),equipment('gw_tank_equipment',30))+' '+set('tank_order_delivered'),
  clear('tank_order_started')))
hidden(40,tankModels.map((model,i)=>when(has('garrison_model_'+i),equipment(model,30)+' '+clear('garrison_model_'+i))).join(' ')+' '+set('guard_finished'))
hidden(41,useTanks(model=>equipment(model,-30)+' '+set('garrison_model_'+tankModels.indexOf(model))+' '+set('guard_ready')+' '+evt(40,60),
  when('controls_state = 304 has_civil_war = no '+not('capital_scope = { state = 304 }'),
    set('adam_split')+' start_civil_war = { ideology = communism size = 0.18 states = { 304 } }',
    timed('strike',21)+' '+set('public_report'))),not(has('public_report')))
hidden(42,clear('oil_guarantee')+' diplomatic_relation = { country = QIM relation = guarantee active = no }',has('oil_guarantee'))
event(43,null,[
  {label:'Отозвать приказ и вернуть голос братьям',effect:set('brother_recall')+' '+clear('sole_rule')+' '+remove('sole_research')+' '+
    when(power(50),pp(-50),timed('one_yard',90)),ai:65},
  {label:'Передать распоряжение в порт',effect:set('brother_order_confirmed'),ai:35},
],{title:'На вышке встанут люди Данияла',story:'Приказ уже в порту. У короля есть семь дней, чтобы его отозвать.',trigger:has('brother_order')})

const guards = {
 I44:safeDock, I50:has('brother_recall'), I51:'has_civil_war = no '+or(has('brothers_vote'),has('brothers_restored'),has('brother_split')+' has_government = democratic'),
 I52:'has_civil_war = no '+has('sole_rule')+' '+not(has('brothers_restored')),
 D47:or(not(has('oath_letter')),has('oath_failed'),has('observer_agreed'),not(has('oath_window'))),
 D48:has('charter_agreed')+' has_government = democratic', D49:has('oath_agreed'),
 D62:'has_government = fascism '+southSafe+' '+not(scope('QDV',has('oil_guarantee'))),
 D53:or(has('south_deal'),has('north_recalled'),scope('QIM',has('south_expired')),'AND = { '+not(scope('QIM',pending('south')))+' '+not(has('south_refused'))+' }'),
 D54:or(has('north_volunteers'),has('north_split')), D63:southSafe+' has_government = fascism '+has('south_refused')+' '+or(has('north_volunteers'),has('north_split')),
 P41:or(has('charter_agreed'),has('oath_agreed'))+' '+not('has_war_with = QDN'),
 P42:not(or(has('charter_agreed'),has('oath_agreed')))+' '+not(pending('oath_reply'))+' '+not(scope('QDN',pending('oath'))),
 P62:not(has('cargo_sailing'))+' '+scope('QIM','exists = yes')+' '+not('has_war_with = QIM'),
 P63:or(has('charter_agreed'),has('oath_agreed'))+' '+scope('QDN',has('south_ultimatum'))+' '+not(has('oil_guarantee'))+' '+
  stock(rifles,500)+' '+stock(trucks,20),
 P50:or(has('cargo_hearing'),has('cargo_delivered')), P60:scope('QDN',has('south_ultimatum'))+' '+not(has('cargo_sailing')),
 M61:scope('QOT','controls_state = 179')+' '+or(has('training_cache'),stock(rifles,200)),
 M62:or(has('bus_reserve'),has('mobile_reserve'),stock(trucks,30),power(35)),
 A41:'controls_state = 340 '+power(25), A58:or(scope('QMK','has_war = yes'),scope('QNR','has_idea = pact_steppe_banners')),
 A43:westSafe+' has_government = fascism '+has('tank_order_delivered'),
 A51:'has_civil_war = no '+or(has('public_report'),has('adam_trade_active'),has('adam_split')+' has_government = communism'),
 A52:'has_civil_war = no has_government = fascism '+not(has('public_report'))+' '+or(has('guard_ready'),has('adam_split')),
}
const effects = {
 I37:slots(432,1)+' '+structure(432,'naval_base',1,4351)+' '+set('oil_request')+' '+scope('QDV',dispatchSteel),
 I38:structure(432,'industrial_complex',1)+' '+optics,
 I41:structure(457,'infrastructure',1)+' '+corridor,
 I46:set('brothers_vote'), I47:set('sole_rule')+' '+pp(70)+' '+idea('sole_research'),
 I44:when(not(pending('south')),dockCounter),
 I43:structure(432,'coastal_bunker',2,4351)+' '+when(has('mad_help_ready')+' '+scope('QMD',has('mobile_reserve')),
   scope('QMD',clear('mobile_reserve'))+' '+equipment(rifles,300)+' '+equipment(trucks,30)),
 I50:set('brothers_restored'),
 I51:regime('I51','democratic')+' '+remove('sole_research')+' '+structure(457,'industrial_complex',1),
 I52:regime('I52','neutrality')+' '+structure(425,'arms_factory',1),
 D37:structure(149,'dockyard',1)+' '+equipment('convoy_1',12)+' '+set('north_request')+' '+evt(34,90)+' '+scope('QDV',dispatchSteel),
 D39:set('oath_letter')+' set_country_flag = { flag = pact_vi_oath_window days = 90 } '+congress,
 D47:repaired+' '+timed('two_yards',60)+' '+evt(35,60),
 D48:title('D48')+' '+timed('charter',180), D49:regime('D49','fascism')+' '+idea('admiral')+' '+stability(-.10),
 D61:south, D62:set('south_ultimatum')+' '+south+' '+scope('QDV',set('south_warning')),
 D53:clear('south_refused')+' '+stability(.06), D54:set('expedition_vote'),
 D63:when(southSafe+' '+has('south_refused'),demand('QIM',432,60)),
 P37:'add_to_variable = { pact_vi_steel = 1 } '+dispatchSteel,
 P38:set('oracles')+' '+timed('observers',180), P56:timed('two_yards',70)+' '+evt(36,35),
 P40:set('congress_ready')+' '+congress,
 P41:cp(25)+' '+scope('QDN',cp(25))+' '+scopeVote,
 P42:when(has('observer_agreed'),timed('observers',90)+' '+scope('QDN',timed('observers',90)),pp(30)),
 P46:stability(.10)+' '+set('cabinet_control'), P47:idea('closed_staff')+' '+stability(-.06),
 P62:when(not('has_guaranteed = QIM'),'give_guarantee = QIM '+set('oil_guarantee')+' '+evt(42,180))+' '+aid,
 P63:equipment(rifles,-500)+' '+equipment(trucks,-20)+' '+set('cargo_sailing')+' '+evt(37,21)+
   ' '+when(scope('QMD',or(has('promise_daniyal'),has('promise_home'))),scope('QMD',evt(10))),
 P50:regime('P50','neutrality')+' '+remove('closed_staff')+' add_research_slot = 1 '+set('cabinet_control'),
 P60:when(power(40),pp(-40)+' '+dockCounter),
 M37:structure(268,'bunker',1)+' '+set('mobile_reserve')+' '+evt(4),
 M39:'army_experience = 20 '+set('training_cache'),
 M40:scope('capital_scope','add_building_construction = { type = industrial_complex level = 1 instant_build = yes }')+' '+set('bus_reserve'),
 M42:set('reserved_for_imran')+' '+madHelp, M43:madDock, M41:cp(25)+' '+clear('reserved_for_imran'),
 M57:maxim, M61:when(has('training_cache'),clear('training_cache')+' '+scope('QOT',equipment(rifles,200)),
   transfer('QOT',rifles,200))+' '+when(scope('QOT','has_war = yes'),scope('QOT',timed('pass_defence',45)),scope('QOT',structure(179,'bunker',2))),
 M62:when(not(has('bus_reserve')),when(has('mobile_reserve'),clear('mobile_reserve'),when(stock(trucks,30),equipment(trucks,-30),pp(-35))))+' '+set('evacuation_ready'),
 M51:regime('M51','neutrality')+' '+idea('militia'),
 M52:regime('M52','democratic')+' '+idea('republic_m')+' '+scope('capital_scope','add_building_construction = { type = industrial_complex level = 1 instant_build = yes }'),
 A37:set('audit_open'),
 A39:regime('A39','democratic')+' '+set('public_report')+' add_war_support = -0.05 '+structure(304,'industrial_complex',1),
 A38:regime('A38','fascism')+' add_war_support = 0.10',
 A40:structure(304,'arms_factory',1)+' '+set('tank_order')+' '+when(adamModel,set('tank_order_started')+' '+evt(39,35),
   'add_tech_bonus = { bonus = 0.5 uses = 1 category = armor }'),
 A41:pp(-25)+' '+submarines+' navy_experience = 15',
 A42:equipment(trucks,40)+' '+structure(340,'infrastructure',1)+' '+timed('tank_push',120),
 A58:evt(8), A61:steelTrade,
 A43:west+' '+scope('QDV',set('western_warning')),
 A49:set('public_report')+' '+clear('west_refused')+' add_war_support = -0.08 '+structure(304,'arms_factory',1),
 A50:evt(41,14),
 A51:regime('A51','communism')+' '+stability(.08)+' '+idea('shop_councils')+' '+clear('west_refused'),
 A52:regime('A52','fascism')+' '+idea('tank_push')+' '+stability(-.08)+' '+when(westSafe+' '+has('west_refused'),demand('QDN',267,90)),
}
const regimes = {
 I51:['democratic','Орумбаевская Федерация'],I52:['neutrality','Царство Первой Смены'],
 D49:['fascism','Орденское адмиралтейство'],P50:['neutrality','Конституционная Империя Чосон'],
 M51:['neutrality','Мадиярский Протекторат Зала'],M52:['democratic','Мадиярская Вольная Республика'],
 A38:['fascism','Директория ЧСВ'],A39:['democratic','Парламентская республика'],
 A51:['communism','Адамская Федерация Цехов'],A52:['fascism','Броневая Директория Адама'],
}
const daily = {
 QAD:when(has('tank_order')+' '+not(has('tank_order_started'))+' '+adamModel+' controls_state = 304',
   set('tank_order_started')+' '+evt(39,35)),
 QIM:when(not(imranPort)+' '+not(or(has('oil_corridor'),has('second_terminal'),has('local_stores')))+' '+not('has_idea = pact_vi_port_disruption'),
   idea('port_disruption'),when(or(imranPort,has('oil_corridor'),has('second_terminal'),has('local_stores'))+' has_idea = pact_vi_port_disruption',remove('port_disruption'))),
}
const decisions = {
 pact_vi_studio: ['Кампания «Ты мне?»', {
   pact_vi_reopen_steel: {title:'Вернуться к распределению стали',tag:'QDV', available:readySteel+' '+has('steel_discussed')+' '+not(has('steel_reopened')),
     effect:set('steel_reopened')+' '+dispatchSteel},
   pact_vi_offer_early_steel: {title:'Предложить Даниялу сталь',tag:'QAD',
     available:has('audit_open')+' '+scope('QDN',not(or(pending('adam_steel'),has('adam_steel_accepted'),has('adam_steel_refused'),has('adam_steel_expired')))),
     effect:steelTrade},
 }]
}
module.exports = {tags, ideas, effects, guards, events, regimes, daily, decisions}
