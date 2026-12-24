const atlas=require('./inputs/studio-x/atlas.json')
const effects=require('./studio-x-effects.cjs')
const {scope,when,timed,event,eq,has,pp,cp,stab,xp,cost,flag,test,not,either}=effects

const done=id=>'has_completed_focus = pact_x_'+id.replaceAll('.','_')
const permanent=id=>'add_ideas = pact_x_'+id
const remove=id=>'remove_ideas = pact_x_'+id
const research=(category,value=.50,uses=1)=>
  'add_tech_bonus = { bonus = '+value+' uses = '+uses+' category = '+category+' }'
const build=(type,n=1,state='capital_scope',province)=>
  scope(state,when('is_controlled_by = ROOT',
    'add_building_construction = { type = '+type+' level = '+n+' instant_build = yes'+
    (province?' province = '+province:'')+' }'))
const slots=(n,state='capital_scope')=>
  scope(state,when('is_controlled_by = ROOT','add_extra_state_shared_building_slots = '+n))
const factory=(type='industrial_complex',n=1,state='capital_scope')=>slots(n,state)+' '+build(type,n,state)
const title=id=>'set_cosmetic_tag = pact_vi_'+id.toLowerCase()
const mobilise=(oob,province,requirements,changes,fallback)=>
  when('controls_province = '+province+' '+requirements,changes+' load_oob = "'+oob+'"',fallback)

const ideas={
  tournament_academy:['Академия камбэка в Уайтхолме',{max_planning:.10,army_org_regain:.08,training_time_army_factor:-.10}],
  united_docks:['Единый заказ Конфедерации',{industrial_capacity_dockyard:.12,repair_speed_factor:.10}],
  forecast_archive:['Архив проверенных прогнозов',{research_speed_factor:.06,naval_detection:.08}],
  second_seal_staff:['Штаб Двух Печатей',{industrial_capacity_factory:.12,planning_speed:.08}],
  dual_assembly:['Федерация двух столов',{stability_factor:.06,production_speed_buildings_factor:.07}],
  home_workstations:['Орумградские рабочие станции',{research_speed_factor:.05,production_factory_efficiency_gain_factor:.08}],
  port_watch:['Королевская береговая служба',{army_core_defence_factor:.08,naval_detection:.10}],
  joint_instructors:['Ротация инструкторов',{training_time_army_factor:-.12,army_org_regain:.06}],
  field_school:['Школа полевого командования',{army_core_defence_factor:.08,max_planning:.08}],
  yakut_signal:['Сибирский радиоузел',{production_speed_radar_station_factor:.10,naval_detection:.08}],
  taiga_mainline:['Сибирская магистраль',{supply_node_range:.10,supply_consumption_factor:-.05}],
  union_terminal:['Терминал трёх дорог',{supply_node_range:.12,production_speed_buildings_factor:.06}],
  decentralized_archive:['Распределённый Архив-09',{research_speed_factor:.05,stability_factor:.05}],
  precision_works:['Точные производственные линии',{production_factory_max_efficiency_factor:.06,production_factory_efficiency_gain_factor:.07}],
  winter_escorts:['Постоянная зимняя служба',{navy_org_factor:.08,repair_speed_factor:.08}],
  rail_bureau:['Магистральное управление',{supply_consumption_factor:-.07,supply_node_range:.08}],
  territorial_command:['Территориальные штабы',{army_core_defence_factor:.09,recruitable_population_factor:.04}],
  procurement_board:['Единое управление снабжения',{industrial_capacity_factory:.08,supply_consumption_factor:-.04}],
  military_research:['Испытательные полигоны',{research_speed_factor:.04,experience_gain_army_factor:.08}],
  air_service:['Постоянная сеть аэродромов',{air_mission_efficiency:.06,air_accidents_factor:-.10}],
  industrial_consortium:['Сеть гражданских мастерских',{production_speed_buildings_factor:.08,consumer_goods_factor:-.025}],
  charter_courts:['Арбитраж и местное самоуправление',{stability_factor:.05,political_power_gain:.05}],
  communications_network:['Сеть связи и наблюдения',{naval_detection:.09,planning_speed:.06}],
}

// Restore the authored reward where the previous compiler reduced a whole
// branch to a timed generic idea. An explicit rule owns the outcome so a
// terminal package cannot issue the same research slot, regiment or factory.
const authored = {
  D21:['Забронировать сибирскую частоту. Действующая вышка Захара гарантирует дозвон. Согласованная частота повышает шансы и без вышки.',
    event(32)+' '+timed('screens',90)],
  D22:['Снять штраф за опоздание и перевести разовый турнир в штабные учения.',
    remove('poor')+' '+xp('army',15)+' '+timed('doctrine',90)],
  D23:['Открыть Академию камбэка. +35 опыта армии и 100 единиц вспомогательного снаряжения. Постоянно +10% к максимальному планированию, +8% к восстановлению организации и −10% ко времени подготовки дивизий. Если играли с заменой, её волонтёры дополнительно поставят 35 грузовиков и 250 винтовок. Академия открывает повторные сборы.',
    permanent('tournament_academy')+' '+xp('army',35)+' '+eq('support_equipment',100)+' '+
    when(test('tournament_substitute'),eq('motorized_equipment',35)+' '+eq('infantry_equipment',250),timed('reserve',120))],
  D31:['Построить военный завод в столице и верфь в Вельдфьорде. Единый заказ навсегда ускоряет выпуск и ремонт кораблей.',
    factory('arms_factory')+' '+factory('dockyard',1,149)+' '+permanent('united_docks')],
  D36:['Получить два ускорения авиационных исследований на 50%. Академия камбэка добавляет полевой аэродром и 20 опыта авиации.',
    research('air_equipment',.5,2)+' '+when(done('D23'),build('air_base')+' '+xp('air',20),timed('air',120))],
  D44:['Развести варианты западного спора. Если Адам закрыл требование, север восстанавливает доки. Если отказ зафиксирован, Кошачья Гавань получает береговые укрепления и дозор.',
    when('QAD = { has_country_flag = pact_vi_west_refused }',build('coastal_bunker',2,267,2430)+' '+timed('screens',120),
      factory('dockyard',1,149)+' '+eq('convoy_1',15))],
  D51:['Самостоятельная судостроительная программа. По верфи в Кошачьей Гавани и Вельдфьорде. Одну гражданскую фабрику займут на 90 дней.',
    factory('dockyard',1,267)+' '+factory('dockyard',1,149)+' '+timed('lease',90)],
  D54:['После разбора приказа сформировать штаб выхода эскадры. Добровольческий состав получит конвои и план высадки. После раскола средства идут на ремонт северной базы.',
    'set_country_flag = pact_vi_expedition_vote '+when('has_country_flag = pact_vi_north_volunteers',
      eq('convoy_1',18)+' '+timed('landing',120),build('naval_base',1,149,1357)+' '+timed('ships',120))],
  D60:['Направить общий протокол Адаму. Принятие прекращает неначатый спор на 180 дней. Явный отказ записывается для последующих решений.',
    event(34)+' '+timed('screens',90)],
  D64:['Подключить Уайтхолм к сети Оракулов. Построить радар в столице, получить бонус к радиолокации и улучшить морское наблюдение двух подписантов.',
    build('radar_station')+' '+research('radar_tech')+' '+timed('screens',180)+' '+scope('QDV',timed('screens',90))],
  P21:['Открыть исследовательскую ячейку и финансировать инженерную программу двора.',
    'add_research_slot = 1 '+research('electronics',.5)+' '+timed('civil',120)],
  P24:['Выбрать авиационные или стрелковые производственные линии. Тип поставки и отраслевой бонус зависят от решения.',
    event(35)],
  P29:['Улучшить ночные вылеты и снабжение Кёнгидо. В столице появятся аэродром и радар.',
    build('air_base')+' '+build('radar_station')+' '+xp('air',20)+' '+permanent('air_service')],
  P33:['Оформить результаты морской программы. Торговая линия даст фабрику и конвои. Военная линия даст военный завод и артиллерию.',
    when(done('P31'),factory()+' '+eq('convoy_1',20),factory('arms_factory')+' '+eq('artillery_equipment',40))],
  P44:['Получить предупреждение о степном походе. Опубликовать предупреждение для восточных столиц или оставить сеть в распоряжении штаба.',
    event(36)+' '+build('radar_station')],
  P49:['Вернуть доступ к архиву и выдать два ускорения исследований электроники. Подготовка прогнозов переходит на постоянный научный режим.',
    research('electronics',.5,2)+' '+permanent('forecast_archive')],
  P51:['Подтвердить конституционное правление. Стабильность +10 п. п., гражданская фабрика и контракт научного двора.',
    'set_politics = { ruling_party = neutrality elections_allowed = no } promote_character = { character = pact_vi_leader_p50 ideology = pact_vi_regime_p50 } '+
    title('P50')+' '+stab(.10)+' '+factory()+' '+permanent('charter_courts')],
  P52:['Передать производство штабу Двух Печатей. Военный выпуск +12%, планирование +8%, один военный завод. Штаб расходует гражданскую фабрику на 90 дней.',
    factory('arms_factory')+' '+permanent('second_seal_staff')+' '+timed('lease',90)],
  P54:['Предложить Имрану общий заказ на станки. Это тот же контракт, который открывается из Орумбаева, поэтому подписать его дважды невозможно.',
    event(37)+' '+research('industry')],
  P55:['Подготовить воздушный оборонный сектор. Аэродром, радиолокационная станция и 25 опыта авиации. Постоянные командные учения ускоряют развёртывание звена.',
    build('air_base')+' '+build('radar_station')+' '+xp('air',25)+' '+permanent('air_service')],
  P58:['Выслать Даниялу и Мадияру предложения об оборонной координации. Каждый отвечает сам. Соглашение не втягивает их в наступательные войны.',
    event(39)],
  P59:['Ратифицировать принятые договоры. Одной подписи достаточно для гарантии, две открывают парную программу снабжения.',
    when(test('east_sign_qdn'),'give_guarantee = QDN '+scope('QDN',timed('defence',180)))+' '+
    when(test('east_sign_qmd'),'give_guarantee = QMD '+scope('QMD',timed('defence',180)))+' '+
    when(test('east_sign_qdn')+' '+test('east_sign_qmd'),permanent('procurement_board'),timed('supply',120))],
  P64:['Выбрать гражданскую исследовательскую программу или оставить Оракулов под командованием штаба.',
    event(51)],
  M06:['Снять штраф конфликта с залом. Два ускорения промышленного исследования и своя постоянная сеть инструкторов.',
    remove('poor')+' '+research('industry',.5,2)+' '+permanent('joint_instructors')],
  M20:['Развернуть постоянную школу полевого командования и подготовить второй эшелон снабжения.',
    permanent('field_school')+' '+xp('army',25)+' '+eq('support_equipment',80)],
  M26:['Восстановить закрытый канал связи. Радар в столице, ускорение радиолокации и длительный обмен сводками с Даниялом.',
    build('radar_station')+' '+research('radar_tech')+' '+timed('screens',150)+' '+scope('QDN',timed('screens',60))],
  M30:['Выбрать после полевых испытаний ускорение маршевых колонн либо более дешёвое снабжение в обороне.',
    event(52)+' '+eq('motorized_equipment',45)],
  M36:['Создать постоянную службу воздушной эвакуации и запас транспорта для зала.',
    permanent('air_service')+' '+build('air_base')+' '+eq('motorized_equipment',35)+' '+flag('air_evacuation')],
  M44:['Устойчивость правительства +8 п. п. Перестроить столичный тыл и создать убежища для курсантов.',
    stab(.08)+' '+build('infrastructure')+' '+eq('support_equipment',100)+' '+timed('defence',150)],
  M46:['Старшие дают дополнительные кадры для гарнизонов. +25 опыта армии, +1500 резерва и повышенная боеготовность в переговорах с залом.',
    flag('senior_instructors')+' '+xp('army',25)+' add_manpower = 1500 '+timed('defence',150)],
  M47:['Адлет создаёт портовый конвойный резерв. +20 конвоев, +30 грузовиков, плюс к готовности гарнизона в кризисе.',
    flag('adlet_cabinet')+' '+eq('convoy_1',20)+' '+eq('motorized_equipment',30)+' '+timed('supply',120)],
  M49:['Сформировать учебный полк в Мадьярграде. После примирения рост стабильности и подготовки командиров.',
    stab(.08)+' '+xp('army',15)+' '+mobilise('pact_x_qmd_hall',2683,'has_manpower > 3999',
      'add_manpower = -4000',eq('infantry_equipment',400))],
  M56:['При наличии 800 винтовок и 8000 резерва развернуть два учебных полка. Если склады пусты, оставить набор на будущее и подготовить резерв снаряжения.',
    mobilise('pact_x_qmd_training',2683,has('infantry_equipment',800)+' has_manpower > 7999',
      eq('infantry_equipment',-800)+' add_manpower = -8000',eq('infantry_equipment',500)+' '+cp(15))+' '+timed('doctrine',150)],
  M64:['Решить, где будут готовиться инструкторы. Своя школа даёт ячейку исследований, ротация даёт совместные учения и постоянный штаб.',
    event(53)],
  I07:['Закрепить гражданскую автономию Трёх Башен. Построить там фабрику и улучшить снабжение, оставив область в королевстве.',
    flag('three_towers_autonomous')+' '+factory('industrial_complex',1,457)+' '+build('infrastructure',1,457)+' '+stab(.08)],
  I10:['Собрать компьютер и запустить серийную мастерскую. Гражданская фабрика и постоянный бонус исследованиям и производству.',
    flag('finished_pc')+' '+factory()+' '+permanent('home_workstations')],
  I20:['Егор получает право на одну военную стройку в Трёх Башнях. На время работ занята гражданская фабрика.',
    factory('arms_factory',1,457)+' '+timed('lease',70)+' '+flag('yegor_builder')],
  I23:['Федерация получает отдельный исследовательский центр. +1 ячейка исследований и постоянный бонус к строительству и устойчивости правительства.',
    'add_research_slot = 1 '+permanent('dual_assembly')],
  I26:['Открыть военный завод подушечного комбината. Испытательная ветка определяет, улучшится ли снабжение или выпуск вооружений.',
    factory('arms_factory')+' '+when(done('I24'),timed('supply',180),timed('industry',180))],
  I31:['При наличии 1200 винтовок, 60 единиц вспомогательного оснащения и 12000 резерва развернуть два лесных полка. При нехватке открыть учебный склад вместо развёртывания.',
    mobilise('pact_x_qim_forest',4194,has('infantry_equipment',1200)+' '+has('support_equipment',60)+' has_manpower > 11999',
      eq('infantry_equipment',-1200)+' '+eq('support_equipment',-60)+' add_manpower = -12000',
      eq('support_equipment',60)+' '+timed('reserve',120))+' '+permanent('territorial_command')],
  I36:['Аварийная вахта превращается в постоянную программу снабжения портов. Резерв грузовиков, узел инфраструктуры и штаб логистики.',
    build('infrastructure',1,425)+' '+eq('motorized_equipment',45)+' '+permanent('rail_bureau')],
  I42:['Открыть военный завод и береговую батарею. Если комбинат работает, вернуть один заряд испытаний, максимум до трёх.',
    factory('arms_factory',1,425)+' '+build('coastal_bunker',1,432,4351)+' '+
    when(test('imranium')+' check_variable = { pact_x_imranium < 3 }','add_to_variable = { pact_x_imranium = 1 }')],
  I56:['Обновить тарифы и оборудовать пристань. +35 опыта флота, морская база в Бухте и постоянное береговое наблюдение.',
    xp('navy',35)+' '+build('naval_base',1,432,4351)+' '+permanent('port_watch')],
  I57:['Утвердить общий заказ с Ханбёлем. Один контракт на оба дерева, локальная мастерская при отказе партнёра.',
    event(37)+' '+research('industry')],
  I60:['Береговая служба получает две батареи и +20 опыта флота. Порт остаётся у королевства при любом действующем контракте.',
    build('coastal_bunker',2,432,4351)+' '+xp('navy',20)+' '+permanent('port_watch')],
  A09:['Предложить совместную демонстрацию вычислительных машин. Обе стороны получат ускорение электроники при согласии Давида.',
    event(54)+' '+timed('tooling',120)],
  A15:['Открыть ячейку исследований. Инженеры проверят собственное производство по стандарту школы № 39.',
    'add_research_slot = 1 '+research('industry')+' '+permanent('military_research')],
  A22:['Развернуть гвардейский полк из своего резерва и винтовок. Если запаса нет, заводы получают временный производственный контракт.',
    mobilise('pact_x_qad_guard',2487,has('infantry_equipment',400)+' has_manpower > 3999',
      eq('infantry_equipment',-400)+' add_manpower = -4000',timed('industry',150))+' '+permanent('territorial_command')],
  A28:['Запустить военный цех. Проверка мастерских даёт место под второй проект и ускорение технологии станков.',
    factory('arms_factory')+' '+when(done('A12'),slots(1)+' '+research('industry'),timed('tooling',120))],
  A36:['Перенести картографию на постоянную основу. В столице появятся фабрика, радар и командный пункт гражданской обороны.',
    factory()+' '+build('radar_station')+' '+build('anti_air_building',2)+' '+permanent('communications_network')],
  A44:['Переоборудовать Железную Пристань. При контроле Кошачьей Гавани открыть две верфи, при договоре открыть фабрику. Иначе одна собственная верфь за временную загрузку верфей.',
    when('controls_state = 267',factory('dockyard',2,340),
      when('has_country_flag = pact_vi_adam_trade_active',factory(),factory('dockyard',1,340)+' '+timed('lease',90)))],
  A56:['Подготовить отдельную службу ремонта и противолодочного дозора. Она обеспечивает конвои и постоянный бонус исправности кораблей.',
    eq('convoy_1',22)+' '+permanent('winter_escorts')+' '+xp('navy',20)],
  A60:['Направить общий протокол Даниялу. Совпадающий запрос с его стороны не запускает переговоры заново.',
    event(34)+' '+timed('ships',90)],
  A62:['Выдать цель только за Кошачью Гавань после явного отказа и при отсутствии войны, перемирия или действующего договора. Уже выданная цель сохраняет срок. Начало войны остаётся решением игрока.',
    when('has_country_flag = pact_vi_west_refused NOT = { has_wargoal_against = QDN } NOT = { has_war_with = QDN } NOT = { has_truce_with = QDN } NOT = { has_non_aggression_pact_with = QDN } NOT = { is_in_faction_with = QDN } NOT = { has_country_flag = pact_vi_adam_trade_active }',
      'create_wargoal = { type = take_state_focus target = QDN generator = { 267 } expire = 90 }')+' '+timed('landing',150)+' '+eq('convoy_1',20)],
  A64:['Выбрать независимый надзор заводских советов или ускоренный военный заказ с занятыми гражданскими мощностями.',
    event(55)],
  Z01:['Открыть северный эфир. Пригласить три страны и получить по одному зрителю за добровольный ответ каждой.',
    'set_variable = { pact_x_viewers = 1 } '+event(182)+' '+timed('screens',90)],
  Z13:['Совместная премьера приводит одного постоянного зрителя к северному эфиру. Сибирские мастерские получают производственный заказ.',
    'add_to_variable = { pact_x_viewers = 1 } '+timed('industry',120)+' '+scope('QAD',timed('tooling',90))],
  Z14:['Вещать самостоятельно. Собственная мастерская повышает выпуск, а страна больше не зависит от иностранной редакции.',
    factory('arms_factory')+' '+timed('tooling',120)],
  Z15:['Создать постоянный канал связи Сибири. Радар, усиление радиосети и запас техники для дальних станций.',
    permanent('yakut_signal')+' '+build('radar_station',1,143)+' '+eq('support_equipment',70)],
  Z16:['Поддержать экспресс в Барнаул. При незавершённом турнире подключить Уайтхолм к северной частоте и вернуть ему часть командного бюджета.',
    scope('QDN',when(not(test('tournament_closed')),flag('barnaul_channel')+' '+cp(15),timed('screens',90)))+' '+xp('air',15)+' '+timed('screens',120)],
  Z17:['Открыть исследовательскую ячейку через северный эфир. При слабой аудитории открытая трансляция стоит 80 ПВ.',
    when('check_variable = { pact_x_viewers > 3 }','add_research_slot = 1',
      pp(-80)+' add_research_slot = 1')+' '+research('electronics')],
  Z36:['Построить гражданский и военный заводы. Окупить проект прибывшими поездами либо новым аэродромом. Программа стоит 50 ПВ.',
    pp(-50)+' '+factory()+' '+factory('arms_factory')+' '+when(done('Z34'),eq('train_equipment',5),build('air_base'))+' '+permanent('taiga_mainline')],
  Z44:['Развязка у перевала строит фабрику в мирное время или укрепляет границу во время войны. Тыл снабжает постоянная северная магистраль.',
    when('has_war_with = QOT',build('bunker',2),factory())+' '+permanent('taiga_mainline')],
  N12:['Завершить поход или караван строительством сухопутного рынка и постоянной степной магистрали.',
    factory()+' '+permanent('rail_bureau')+' '+when(test('steppe_ended'),stab(.08),xp('army',20))],
  T08:['Выдать дипломы бывшим ученикам. Предложить Мадияру и Даниялу возобновить совместную подготовку с Орденом.',
    permanent('joint_instructors')+' '+event(56)],
  X08:['Открыть школу инструкторов Максима. Появится постоянный учебный центр. Если Орден принял Максима, обе страны получат по военному заводу.',
    permanent('field_school')+' '+when('QOT = { has_idea = pact_vi_order_defence }',
      factory('arms_factory')+' '+scope('QOT',factory('arms_factory')),research('land_doctrine',.5))],
  H08:['Шахство оборудует гражданскую школу. При согласованном взаимодействии с Орденом сторонам открываются торговые мастерские.',
    factory()+' '+permanent('charter_courts')+' '+when('QOT = { '+done('T08')+' }',scope('QOT',timed('workshop',120)),stab(.05))],
  O08:['Подготовить запасной архив в Рифовом Порту. Радар, гражданское производство и постоянный научный бонус остаются у независимой Амбреллы.',
    build('radar_station',1,228)+' '+factory('industrial_complex',1,228)+' '+permanent('decentralized_archive')],
  U08:['Профинансировать регион, поддержавший решение Совета. Транзит даёт гражданскую фабрику, нейтралитет военный завод. Обе ветки создают терминал снабжения.',
    when(done('U05'),factory(),factory('arms_factory'))+' '+build('infrastructure')+' '+permanent('union_terminal')],
  B08:['Открыть исследовательскую ячейку, архивный фонд и постоянную службу арбитража.',
    'add_research_slot = 1 '+research('industry')+' '+permanent('charter_courts')],
  R08:['Построить учебную фабрику, вернуть 8 п. п. стабильности и наладить постоянное эфирное расписание.',
    factory()+' '+stab(.08)+' '+permanent('communications_network')],
  L08:['Раздать выпускникам исследовательские гранты. Два ускорения электроники и постоянная лаборатория при школе.',
    research('electronics',.5,2)+' '+permanent('military_research')+' '+factory()],
  G12:['Закрыть спор за право созыва. Организаторы получают постоянный гражданский фонд, а игроки решают, нужен ли реванш.',
    permanent('industrial_consortium')],
}

const packageByTopic={
  civil:['industrial_consortium',()=>factory()],
  industry:['precision_works',()=>factory('arms_factory')],
  tooling:['precision_works',()=>research('industry',.5)],
  senate:['charter_courts',()=>stab(.06)+' '+build('infrastructure')],
  coalition:['charter_courts',()=>factory()+' '+cp(20)],
  labs:['military_research',()=>research('electronics',.5)+ ' '+build('radar_station')],
  doctrine:['field_school',()=>xp('army',30)+' '+eq('support_equipment',65)],
  assault:['procurement_board',()=>xp('army',25)+' '+eq('artillery_equipment',50)],
  defence:['territorial_command',()=>build('bunker',2)+' '+eq('infantry_equipment',250)],
  security:['communications_network',()=>build('radar_station')+' '+cp(25)],
  reserve:['territorial_command',()=> 'add_manpower = 2400 '+eq('infantry_equipment',300)],
  supply:['rail_bureau',()=>build('infrastructure')+' '+eq('motorized_equipment',40)],
  engines:['rail_bureau',()=>eq('motorized_equipment',70)+' '+eq('train_equipment',5)],
  ships:['winter_escorts',()=>eq('convoy_1',20)+' '+xp('navy',25)],
  screens:['communications_network',()=>build('radar_station')+' '+research('radar_tech',.5)],
  landing:['winter_escorts',()=>eq('convoy_1',24)+' '+xp('navy',25)],
  air:['air_service',()=>build('air_base')+' '+xp('air',25)],
  special:['field_school',()=>xp('army',30)+' '+eq('support_equipment',70)],
  relief:['procurement_board',()=>build('infrastructure')+' '+eq('motorized_equipment',35)],
}
const projectThemes={
  P4:'tooling',D4:'industry',I4:'supply',M4:'defence',A4:'tooling',B2:'coalition',L2:'civil',
  P5:'senate',D5:'senate',I5:'senate',M5:'doctrine',A5:'senate',X2:'reserve',H2:'coalition',
  P6:'air',D6:'engines',I6:'landing',M6:'security',A6:'assault',Z2:'screens',T2:'defence',
  P7:'supply',D7:'ships',I7:'relief',M7:'supply',A7:'industry',N2:'reserve',U2:'engines',
  P8:'labs',D8:'screens',I8:'screens',M8:'air',A8:'engines',O2:'security',R2:'labs',G2:'coalition',
}
const specialMilestones=new Set(['D53','D62','D63','P40','P41','P42','P56','P60','P62','P63','I38','I41','I43','I44','I50','I51','I52','M42','M43','M51','M52','M57','M61','M62','A38','A39','A40','A41','A43','A49','A50','A51','A52','A58','A61','G06'])
const shortAmount = {
  civil:()=>slots(1),industry:()=>eq('infantry_equipment',220),tooling:()=>research('industry',.35),
  senate:()=>stab(.035),coalition:()=>cp(18),labs:()=>research('electronics',.35),
  doctrine:()=>xp('army',18),assault:()=>eq('artillery_equipment',32),defence:()=>build('bunker',1),
  security:()=>cp(18),reserve:()=> 'add_manpower = 1300',supply:()=>eq('motorized_equipment',25),
  engines:()=>eq('motorized_equipment',35),ships:()=>eq('convoy_1',15),screens:()=>research('radar_tech',.35),
  landing:()=>eq('convoy_1',15),air:()=>xp('air',18),special:()=>eq('support_equipment',55),
  relief:()=>build('infrastructure'),
}
const domainOfReward = (f,icon)=>projectThemes[f.group]??effects.mechanics(f.effect+' '+f.name,{id:f.id,icon}).chosen
const substantive = reward=>/add_(?:building_construction|extra_state_shared_building_slots|equipment_to_stockpile|tech_bonus|research_slot|ideas)|start_civil_war|set_politics|load_oob|create_wargoal|diplomatic_relation/.test(reward)
const labels={
  civil:'гражданскую экономику',industry:'военное производство',tooling:'станки и производственные линии',
  senate:'устойчивость правительства',coalition:'совместное финансирование',labs:'исследовательскую программу',
  doctrine:'штабную подготовку',assault:'боевую готовность',defence:'оборону ключевых районов',
  security:'связь и проверку донесений',reserve:'мобилизационный резерв',supply:'снабжение',engines:'транспорт',
  ships:'ремонт и работу флота',screens:'морское обнаружение',landing:'транспортный флот',
  air:'боеготовность авиации',special:'подготовку инструкторов',relief:'работу гражданского тыла',
}

function evaluate(f,icon) {
  const previous=effects.forFocus(f,icon)
  if(authored[f.id])return {kind:'tailored',description:authored[f.id][0],reward:authored[f.id][1]}
  const category=domainOfReward(f,icon)
  const group=atlas.G[f.group]
  const pathDays=f.min??(f.path?.length??1)*14
  const endsGroup=!f.next.some(next=>atlas.F[next]?.group===f.group)
  const costly=pathDays>=100&&(f.path?.length??0)>=5
  if(endsGroup&&(costly||group.t==='exp')&&!specialMilestones.has(f.id)&&!substantive(previous)){
    const [programme,concrete]=packageByTopic[category]
    return {kind:'finale',description:'Итог главы. Постоянная программа усиливает '+labels[category]+
      '. Завершение также даёт разовую отраслевую награду, указанную в эффектах фокуса.',
      reward:concrete()+' '+remove(category)+' '+permanent(programme)}
  }
  if(costly&&pathDays>=140&&!substantive(previous)&&!specialMilestones.has(f.id)){
    return {kind:'milestone',description:'Этап программы. Помимо текущего эффекта даёт разовое вложение в '+labels[category]+'.',
      reward:previous+' '+shortAmount[category]()}
  }
  return {kind:'reviewed',description:'',reward:previous}
}

const extraGuards={
  Z17:either('check_variable = { pact_x_viewers > 3 }',cost(80)),
  Z36:cost(50),
  P59:test('east_council_closed'),
  A58:either('QMK = { has_war = yes }','QNR = { has_country_flag = pact_x_steppe_raised }'),
  A62:'has_country_flag = pact_vi_west_refused has_civil_war = no',
}

const divisions=[
  {file:'pact_x_qmd_hall',name:'Учебный полк Адлета',province:2683,battalions:4,count:1},
  {file:'pact_x_qmd_training',name:'Резервный полк Мадьярграда',province:2683,battalions:4,count:2},
  {file:'pact_x_qim_forest',name:'Лесной полк Тимберской Гавани',province:4194,battalions:6,count:2,support:true},
  {file:'pact_x_qad_guard',name:'Гвардия последнего звонка',province:2487,battalions:4,count:1},
]

module.exports={evaluate,ideas,extraGuards,divisions,build,factory,permanent,research}
