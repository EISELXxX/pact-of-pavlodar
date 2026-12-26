import os; HERE=globals().get('HERE') or os.path.dirname(os.path.abspath(__file__))+'/'
# Адам: духи и дерево
import os,re
SP=HERE
_src=open(SP+'mad_a.py',encoding='utf-8').read()
exec(_src[:_src.index('CAP,LIST,PORT')].replace("'pact_qmd_'+k+'_tt'","'pact_qad_'+k+'_tt'"))
CAP,YARD,SPIRE,PIER,RAID,DOCK,BRON,FOURTH,IRONW,COAL,KOG,NEWA=261,204,304,340,244,299,254,301,319,402,359,225
WHITE,BAY,CATS=205,213,267
I=[]
def idea(k,name,desc,pic,mod,extra=''):
    k='pact_qad_i_'+k; loc(k,name); loc(k+'_desc',desc)
    I.append(f'\t\t{k} = {{ allowed_civil_war = {{ is_dynamic_country = no }} picture = generic_{pic} allowed = {{ always = no }} removal_cost = -1{extra} modifier = {{ {mod} }} }}')
ad='add_ideas = pact_qad_i_'
def tk(n): return f'{TT(f"tanks_{n}",f"В гараже появятся §Y{n} лёгких танков§!. Их сразу посчитают.")} hidden_effect = {{ set_temp_variable = {{ pact_new_tanks = {n} }} pact_qad_add_tanks = yes }}'
def TECH(cat,uses,bonus=1.0,name=None): return f'add_tech_bonus = {{ name = pact_qad_{name or cat} bonus = {bonus} uses = {uses} category = {cat} }}'
# ---------- гараж ----------
G0='army_armor_attack_factor = 0.03'
idea('garage_0','Два танка и триста на фото','Газета показала триста танков. Сторож показал ключи от гаража и два танка. Делай танки: на отметках 30, 100, 300, 700 и 1500 этот дух станет сильнее.','army_problems',G0)
idea('garage_1','Тридцать на ходу','Они заводятся. Не все сразу, но каждый по очереди.','armor','army_armor_attack_factor = 0.05 army_armor_speed_factor = 0.03')
idea('garage_2','Сотня в гараже','Сторож попросил второй журнал: в первом кончились строчки.','armor','army_armor_attack_factor = 0.08 army_armor_speed_factor = 0.05 breakthrough_factor = 0.03')
idea('garage_3','Триста. Без запятой','Газета впервые написала правду и сама этому не поверила.','armor','army_armor_attack_factor = 0.10 army_armor_speed_factor = 0.07 breakthrough_factor = 0.06')
idea('garage_4','Семьсот, и ворота не закрываются','Последнюю машину держат на улице под чехлом от рояля.','armor','army_armor_attack_factor = 0.14 army_armor_speed_factor = 0.10 breakthrough_factor = 0.08 war_support_factor = 0.05')
idea('garage_5','Гараж закончился, танки нет','Гаражом теперь считается вся страна.','armor','army_armor_attack_factor = 0.18 army_armor_speed_factor = 0.12 breakthrough_factor = 0.10 war_support_factor = 0.10 supply_consumption_factor = -0.08')
idea('rival','Главный соперник','Адам играет сам и очень хочет в Уайтхолм. Этот дух есть только тогда, когда за Адама играет компьютер.','war_preparation','industrial_capacity_factory = 0.15 production_speed_buildings_factor = 0.15 political_power_factor = 0.20 conscription = 0.015 army_attack_factor = 0.12 breakthrough_factor = 0.12 research_speed_factor = 0.07 supply_consumption_factor = -0.15')
# ---------- танки ----------
idea('honest','Честная ведомость','В графе «танки» впервые стоит настоящее число. Завод перестал искать пропавшие.','production_bonus','production_factory_max_efficiency_factor = 0.05 stability_factor = 0.03')
idea('paper','Триста на первой полосе','Соседи читают газету и на всякий случай не спорят.','war_preparation','war_support_factor = 0.07 justify_war_goal_time = -0.15')
idea('mechanic','Механик у микрофона','Каждое утро он читает по радио номера машин, которые сегодня завелись.','tank_manufacturer_1','production_factory_efficiency_gain_factor = 0.10 industry_repair_factor = 0.10')
idea('copies','Одна колонна, десять кругов','Колонна проехала через город десять раз. Экипаж научился менять номер на ходу.','war_preparation','army_armor_speed_factor = 0.05 planning_speed = 0.15')
idea('oven','Самая дорогая печка в мире','Танк греет казарму, казарма охраняет танк. Мороз больше никого не пугает.','stockpile_fuel','winter_attrition_factor = -0.20 army_org_factor = 0.03')
idea('repair','Считать то, что вернулось','Подбитый танк теперь не потеря, а запчасть.','tank_manufacturer_2','equipment_capture_factor = 0.10 land_reinforce_rate = 0.02 industry_repair_factor = 0.10')
idea('flow','Встречные потоки','Школьный коридор на перемене научил армию главному: идти навстречу и не останавливаться.','army_war_college','planning_speed = 0.20 breakthrough_factor = 0.05 army_speed_factor = 0.05')
idea('column','Первая колонна','Вторая колонна тоже существует, но первая едет громче.','armor','army_armor_attack_factor = 0.08 breakthrough_factor = 0.07 army_org_factor = 0.03')
idea('cohorts','Трудовые когорты','Утром на завод, вечером на плац. Обед в строю.','manpower_bonus','conscription = 0.015 training_time_army_factor = -0.10')
idea('stairs','Оборона третьего этажа','Военрук нарисовал границу мелом. Через неё пока никто не перешёл.','wall_line','army_defence_factor = 0.08 max_dig_in = 3')
# ---------- заводы ----------
idea('friday','Сделать к пятнице','Пятница теперь наступает, когда всё готово. Поэтому она длится трое суток.','industrial_concern_1','production_speed_buildings_factor = 0.10')
idea('shift_home','Первая смена ушла домой','Люди выспались. Станки удивились, но подтянулись.','improved_industries','stability_factor = 0.05 production_factory_max_efficiency_factor = 0.05')
idea('shift_late','Сверхурочно','Мастер попросил домой. Ему принесли раскладушку.','fascist_workers','industrial_capacity_factory = 0.07')
idea('buffet','Государственный буфет','Касса столовой работала при всех режимах. Теперь она и есть режим.','goods_red_bonus','consumer_goods_factor = -0.08 stability_factor = 0.03')
idea('three','Три смены без пересменки','Сменщика встречают на ходу, как эстафету.','production_bonus','production_factory_efficiency_gain_factor = 0.10 production_factory_max_efficiency_factor = 0.08')
idea('time','Министр времени','Отвечает за то, чтобы сутки были длиннее. Пока справляется.','central_management','production_speed_buildings_factor = 0.10 research_speed_factor = 0.03')
idea('arsenal','Город, где живут заводы','Жителей предупредили: ночью тишины не будет, зато будут танки.','industrial_concern_2','industrial_capacity_factory = 0.10 line_change_production_efficiency_factor = 0.15')
idea('linked','Это связано','Двадцать сообщений за ночь. Учёные нашли в них три открытия и рецепт.','research_bonus','research_speed_factor = 0.05')
idea('is_map','Это карта','Географ угадал. Теперь у штаба есть карта, где подписаны даже кусты.','intel_bonus','planning_speed = 0.10 land_reinforce_rate = 0.02')
idea('is_book','Это книга','Книгу никто не читал, но обложка подняла дух на двух заводах.','morale_bonus','political_power_factor = 0.08 stability_factor = 0.03')
# ---------- политика ----------
idea('opposition','Глава оппозиции самому себе','Адам критикует правительство и сам же отвечает. Споры стали короче.','democratic_opposition','political_power_factor = 0.10')
idea('councils','Заводские советы','Цех голосует руками. В руках обычно ключ на двадцать четыре.','syndicalism','industrial_capacity_factory = 0.07 stability_factor = 0.05')
idea('flats','Сначала квартиры','Танк подождёт, а дети ночной смены нет. Танк согласился.','agrarian_reform','stability_factor = 0.07 consumer_goods_factor = -0.05')
idea('masters','Директора выбирает смена','Старый директор теперь стоит у станка и делает вдвое больше.','local_self_management','production_factory_max_efficiency_factor = 0.10')
idea('workers_army','Рабочие полки','Солдат знает, на каком станке сделан его танк, и ругает мастера по имени.','communist_army','army_morale_factor = 0.10 conscription = 0.01 army_org_factor = 0.03')
idea('red_phone','Красный телефон','Соседние заводы звонят и спрашивают, как избавиться от директора.','communism_drift_bonus','communism_drift = 0.05 justify_war_goal_time = -0.20 resistance_target_on_our_occupied_states = -0.05')
idea('federation','Федерация цехов','Каждая земля получила станок, место в совете и право спорить.','morale_bonus','industrial_capacity_factory = 0.08 local_resources_factor = 0.10 army_core_attack_factor = 0.05')
idea('directory','Железная Директория','В Директории пять кресел. Адам сидит сразу во всех.','fascism_drift_bonus','army_attack_factor = 0.05 war_support_factor = 0.10')
idea('one_sign','Одна табличка на двери','Пять министров, пять печатей и ни одного решения. Оставили одну дверь.','central_management','political_power_factor = 0.15')
idea('no_page_two','Приказ без второй страницы','На второй странице обычно было «если получится». Её больше не печатают.','war_preparation','army_attack_factor = 0.05 planning_speed = 0.15 training_time_army_factor = -0.10')
idea('drum','Барабан вместо будильника','Вся страна просыпается одновременно. Соседняя тоже.','fascist_workers','conscription = 0.02 industrial_capacity_factory = 0.05')
idea('fourth','Четвёртый рейх','Первые три не сдали проект вовремя.','morale_bonus','army_attack_factor = 0.05 breakthrough_factor = 0.08 justify_war_goal_time = -0.40 annex_cost_factor = -0.25')
idea('party','Партия «И не позвали»','В неё вступают все, кого куда-нибудь не позвали. Это самая большая партия в мире.','political_support','stability_factor = 0.07 political_power_factor = 0.10')
idea('everyone','Теперь зовут всех','Собрание переносили пять раз. На шестой пришли даже те, кого не приглашали.','conference','stability_factor = 0.05 war_support_factor = 0.05')
idea('headline','Первый честный заголовок','«Танков двести сорок один. Один не заводится». Тираж кончился к обеду.','radio_concern','research_speed_factor = 0.05 encryption_factor = 0.10')
idea('voters','Доброволец тоже голосует','Кто проголосовал за войну, тот и едет первым. Явка всё равно полная.','volunteer_expedition_bonus','conscription = 0.01 army_morale_factor = 0.10 army_core_attack_factor = 0.05')
idea('everywhere','Оппозиция у власти','Адам победил Адама с перевесом в один голос.','constitutional_guarantees','political_power_factor = 0.10 industrial_capacity_factory = 0.07 research_speed_factor = 0.05')
idea('centre','Павлодар в центре мира','Учитель обвёл точку красным. Остальные страны нарисовали вокруг.','morale_bonus','political_power_factor = 0.10 stability_factor = 0.05 war_support_factor = 0.05 army_org_factor = 0.05')
# ---------- море и воздух ----------
idea('raft','Деревянный плот','Даниял сказал, что дальше плота дело не пойдёт. Верфь приняла это лично.','naval_manufacturer_1','industrial_capacity_dockyard = 0.10 war_support_factor = 0.05')
idea('under','Под плотом есть место','Чужая разведка снимает плот. Под плотом в это время едут три лодки.','navy_submarines','navy_submarine_attack_factor = 0.10 navy_submarine_defence_factor = 0.10')
idea('deeper','Глубже, чем его радар','Лодка погрузилась ещё на десять метров. Мадияр всё равно слышит, но не расскажет.','navy_submarines','convoy_raiding_efficiency_factor = 0.15 navy_submarine_defence_factor = 0.10')
idea('towers','Башни без шасси','Башню без танка поставили у моря. Утопить её пока не смогли.','coastal_navy','amphibious_invasion_defence = 0.10 army_core_defence_factor = 0.05')
idea('swim','Танк умеет плавать','Недолго и в одну сторону, но этого хватает.','naval_invasion','amphibious_invasion = 0.15 invasion_preparation = 0.25 naval_invasion_capacity = 20')
idea('our_sea','Наше море','Табличку приколотили к волнорезу. Море не возражало.','navy_bonus','navy_screen_attack_factor = 0.10 naval_speed_factor = 0.05 industrial_capacity_dockyard = 0.10')
idea('club','Авиакружок','Модель сделали в масштабе один к одному. Она полетела вместе с кружком.','air_bonus','air_attack_factor = 0.05 air_superiority_detect_factor = 0.05 training_time_factor = -0.05')
idea('above','Карту сняли сверху','Половину карты раньше закрывала рука учителя. Руку убрали.','aircraft_support','air_cas_present_factor = 0.15 recon_factor = 0.05')
# ---------- война ----------
idea('binocular','Бинокль на Железной Пристани','Видно всё: корабли, белый флаг и что у Данияла на ужин.','spy_intel','army_intel_factor = 0.10 decryption_factor = 0.10')
idea('answer','Ответ за плот','На каждом танке белой краской написано: «Это плот».','war_preparation','war_support_factor = 0.07 army_attack_factor = 0.05')
idea('parking','Парковка у Уайтхолма','Место подписано. Штрафы выписывает Адам.','morale_bonus','army_morale_factor = 0.10 resistance_target_on_our_occupied_states = -0.10')
idea('steel_deal','Сталь по договору','Максим шлёт сталь, Адам шлёт фотографии того, что из неё вышло.','licence','industrial_capacity_factory = 0.05 local_resources_factor = 0.10'.replace('licence',''))
idea('axis','Союз обиженных','Все, кого не позвали, сели за один стол. Стол нашёл Адам.','flexible_foreign_policy','political_power_factor = 0.05 army_org_factor = 0.03 land_reinforce_rate = 0.02')
I[:]=[x.replace('generic_licence ','generic_license_production ') for x in I]
# ---------- дерево ----------
F=[]
def f(k,x,y,cost,name,desc,ic,ef,pre=None,av='',ai=5,ex='',mod=''):
    k='pact_qad_'+k; loc(k,name); loc(k+'_desc',desc); s=f'\n\tfocus = {{\n\t\tid = {k}\n\t\ticon = GFX_{ic}\n\t\tx = {x}\n\t\ty = {y}\n\t\tcost = {cost}\n'
    for p in(pre or []):
        s+='\t\tprerequisite = { '+' '.join(f'focus = pact_qad_{q}' for q in(p if isinstance(p,(list,tuple)) else [p]))+' }\n'
    if ex: s+='\t\tmutually_exclusive = { '+' '.join(f'focus = pact_qad_{q}' for q in ex.split())+' }\n'
    if av: s+=f'\t\tavailable = {{ {av} }}\n\t\tcancel_if_invalid = no\n'
    s+=f'\t\tai_will_do = {{ factor = {ai}{" "+mod if mod else ""} }}\n\t\tcompletion_reward = {{ {ef} }}\n\t}}\n'; F.append(s)
def EV(n,d=0): return f'country_event = {{ id = pact_qad.{n} days = {d} }}' if d else f'country_event = pact_qad.{n}'
def GAR(n):   # условие «в гараже не меньше отметки n»
    m=[0,30,100,300,700,1500][n]; loc(f'pact_qad_need_{m}',f'В гараже хотя бы §Y{m} танков§!. Сейчас: [?ROOT.pact_tanks|Y0]'); return f'custom_trigger_tooltip = {{ tooltip = pact_qad_need_{m} check_variable = {{ pact_tanks > {m-1} }} }}'
def WG(tag,claims,gen,typ='take_claimed_state'):
    c=' '.join(f'add_state_claim = {s}' for s in claims); g=f' generator = {{ {" ".join(map(str,gen))} }}' if gen else ''
    return f'if = {{ limit = {{ {tag} = {{ exists = yes }} }} {c} create_wargoal = {{ type = {typ} target = {tag}{g} }} }}'
X=30
f('garage',X,0,3,'Пересчитать гараж','В газете триста танков. Сторож просит приехать со своим фонариком.','goal_generic_army_tanks',tk(10)+' '+EV(1),ai=100)
# --- танки (центр)
f('real',X,1,4,'Танки существуют','Мастер обвёл на схеме первый ряд, а остальные девять оторвал.','focus_generic_tank_production',tk(20)+' '+B(SPIRE,'arms_factory',1,1)+' '+EV(2),['garage'],ai=60)
f('mechanic',X-3,2,4,'Дать механику микрофон','Он читает номера машин. Через четыре минуты эфир идёт в полной тишине.','goal_generic_propaganda',ad+'mechanic '+EV(27),['real'],ai=20)
f('spire',X+1,2,5,'Цеха Красного Шпиля','Завод обещал тридцать машин, если ему вернут крышу. Крышу вернули.','goal_generic_construct_mil_factory',B(SPIRE,'arms_factory',2,2)+' '+B(SPIRE,'infrastructure',1),['real'],ai=120)
f('copies',X-4,3,4,'Проехать десять раз','Одна колонна, десять камер и очень длинная площадь.','focus_generic_tank_assault',ad+'copies '+EV(28),['mechanic'],GAR(1),ai=12)
f('light',X-2,3,4,'Танк с багажником','Багажник попросили снабженцы. Конструктор согласился, если в нём не будут спать.','focus_generic_tankette',TECH('armor',2,name='light')+' '+tk(15),['mechanic','spire'],ai=30)
f('trucks',X+2,3,4,'Грузовик тоже почти танк','Если громко гудеть, разницу заметят не сразу.','focus_generic_motor_cycle',EQ('motorized_equipment',250)+' '+TECH('motorized_equipment',1,name='trucks'),['spire'],ai=15)
f('medium',X-1,4,5,'Башня нашлась','Башню искали полгода. Она стояла в кабинете у директора вместо люстры.','focus_generic_tank_assembly',TECH('armor',2,1.0,'medium')+' '+B(FOURTH,'arms_factory',2,2),['light'],GAR(1)+' num_of_military_factories > 7',ai=40)
f('guns',X+3,4,4,'Пушка смотрит на запад','Раньше она смотрела в стену. Развернули, и сразу всем стало спокойнее.','goal_generic_army_artillery',EQ('artillery_equipment',150)+' '+TECH('artillery',2),['trucks'],ai=20)
f('oven',X-4,5,4,'Самая дорогая печка в мире','Адам велел согреть Бронеград любой ценой. Ночью во дворе завелись все танки.','goal_generic_oil_refinery',ad+'oven '+EV(25),['copies'],'controls_state = 254 date > 1936.9.30',ai=10)
f('heavy',X-2,5,5,'Танк, который не влез в ворота','Ворота расширили. Потом расширили улицу.','focus_generic_heavy_tank',TECH('armor',2,1.0,'heavy')+' '+B(BRON,'arms_factory',2,2),['medium'],GAR(2),ai=20)
f('repair',X,5,4,'Считать то, что вернулось','Офицер зачеркнул три победы и написал три фамилии. Все трое нашлись в мастерской.','focus_generic_license_production',ad+'repair',['medium'],ai=15)
f('flow',X+2,5,5,'Доктрина встречных потоков','Каждые сорок пять минут по этому коридору проходят сотни человек. Никто не погиб.','focus_generic_army_doctrines_2',ad+'flow army_experience = 25',['guns','medium'],'num_divisions > 34',ai=30)
f('cohorts',X+4,5,4,'Трудовые когорты','Построились по росту, по цеху и по алфавиту. Получилось три разных армии.','goal_generic_allies_build_infantry',ad+'cohorts '+EQ('infantry_equipment',2000),['guns'],ai=30)
f('bronegrad',X-2,6,5,'Парад в Бронеграде','Танки наконец проехали по родному городу. Город узнал своих.','focus_generic_tank_assembly',B(BRON,'arms_factory',2,2)+' '+tk(40),['heavy','repair'],'controls_state = 254 num_of_military_factories > 13',ai=20)
f('column',X,7,5,'Триста без запятой','Вот они. Можно трогать руками, только не спереди.','focus_generic_army_tanks2',ad+'column '+EV(29),['bronegrad','flow'],GAR(3),ai=60)
f('guard',X+3,6,5,'Гвардия последнего звонка','Звонок дали с заводской проходной. Гвардия решила, что это начало смены.','goal_generic_major_war',TT('guard_div','В Адамштадте появятся §Yтри моторизованные дивизии с танками§! и опытом.')+' hidden_effect = { pact_qad_guard = yes }',['flow','cohorts'],GAR(2),ai=40)
f('stairs',X+5,6,4,'Оборона третьего этажа','Дежурный стёр меловую границу. Военрук обвёл её вместе с дежурным.','focus_generic_mountain_fortification',ad+'stairs '+B(PIER,'coastal_bunker',2)+' '+B(RAID,'bunker',2),['cohorts'],'controls_state = 340',ai=6)
# --- заводы (слева)
f('workshops',14,1,4,'Открыть мастерские','Из шкафа достали станок и инструкцию к нему. Инструкция оказалась новее директора.','goal_generic_construct_civ_factory',B(IRONW,'industrial_complex',3,3),['garage'],ai=200)
f('friday',12,2,4,'Сделать к пятнице','Пятницу запретили заканчивать, пока не сдадут проект.','focus_generic_reorient_production',ad+'friday '+EV(3),['workshops'],ai=80)
f('buffet',16,2,4,'Национализировать буфет','Котлету признали стратегической.','goal_generic_consumer_goods',ad+'buffet',['workshops'],ai=15)
f('coal',10,3,4,'Угольный Двор','Уголь чёрный, рабочие чёрные, отчёт наконец-то белый.','focus_generic_steel',RES('steel',40,COAL)+' '+RES('coal',40,COAL)+' '+B(COAL,'infrastructure',2),['friday'],'controls_state = 402',ai=20)
f('second',13,3,5,'Вторая труба','Первая труба дымила для красоты. Эта работает.','goal_generic_construct_civ_factory',B(CAP,'industrial_complex',2,2)+' '+B(NEWA,'industrial_complex',2,2),['friday'],ai=120)
f('rails',16,3,4,'Рельсы до моря','По ним удобно возить танки. По расписанию написано «дачники».','focus_generic_railroad','build_railway = { level = 2 path = { 2487 6331 6268 2399 6269 2293 2313 6248 2369 6315 2469 2519 6353 6367 2542 2577 6436 2659 2605 2589 2752 6561 2844 2874 2859 6570 2794 } } '+B(RAID,'infrastructure',2)+' '+B(PIER,'infrastructure',2)+' '+B(YARD,'infrastructure',1)+' '+RES('aluminium',20,NEWA),['buffet'],ai=110)
f('time',10,4,4,'Министр времени','Он перевёл часы на заводе и забыл предупредить солнце.','goal_generic_demand_territory',ad+'time '+EV(26),['coal'],'num_of_factories > 19',ai=12)
f('fourth_shop',13,4,5,'Четвёртый Цех','Первые три цеха оказались одним и тем же, снятым с разных сторон.','goal_generic_construct_mil_factory',B(FOURTH,'arms_factory',2,2)+' '+B(KOG,'arms_factory',1,1),['second'],'num_of_factories > 17',ai=120)
f('fuel',16,4,4,'Солярка для плота','Плот возит бочки. Бочек больше, чем плота.','focus_generic_offshore_oil_rig',RES('oil',30,PIER)+' '+B(CAP,'fuel_silo',2,1)+' add_fuel = 20000',['rails'],ai=15)
f('three',12,5,5,'Три смены без пересменки','Ночью завод видно из Уайтхолма. Там думают, что это праздник.','focus_generic_mass_production',ad+'three',['time','fourth_shop'],'num_of_military_factories > 9',ai=40)
f('steelworks',15,5,4,'Сталь не из газеты','Предыдущую сталь отлили в типографии. Она мялась.','focus_generic_steel_mill',RES('steel',50,IRONW)+' '+RES('chromium',15,IRONW)+' '+B(IRONW,'arms_factory',1,1),['fourth_shop','fuel'],ai=25)
f('arsenal',13,6,8,'Город, где живут заводы','Последний жилой дом попросил оформить его как цех. Просьбу удовлетворили.','goal_generic_construct_mil_factory',ad+'arsenal '+B(CAP,'arms_factory',3,4)+' '+B(YARD,'arms_factory',1,1),['three','steelworks'],'num_of_military_factories > 15',ai=45)
# --- проект (крайний слева)
f('linked',5,1,4,'Это связано','За ночь Адам прислал двадцать сообщений о проекте. Пока известно, что проект есть.','focus_generic_secret_service_agency',ad+'linked '+EV(23),['garage'],ai=30)
f('riddle',3,2,4,'Вторая загадка','Географ сказал «карта». Министр образования сказал «книга». Кто-то сказал «пицца», его не слушают.','goal_generic_scientific_exchange',TECH('electronics',2,name='riddle')+' '+EV(22),['linked'],ai=15)
f('atlas',7,2,4,'Карта из кабинета географии','Прежде чем делить мир, его решили измерить линейкой.','goal_generic_territory_or_war',TT('atlas','Решение §Y«Сегодня тестовую карту скину»§! снова доступно сразу.')+' clr_country_flag = pact_used_4 add_political_power = 75',['linked'],ai=10)
f('slot',5,3,5,'Диплом с западной печатью','Две школы, одно свидетельство. Адам уступил оригинал и подписывает копии.','focus_generic_air_research_boost','add_research_slot = 1',['riddle','atlas'],'num_of_factories > 21',ai=60)
f('class',3,4,4,'Второй кабинет информатики','Поставили двадцать компьютеров. Имран попросил экскурсию и ночлег.','goal_generic_radar',TECH('electronics',2,name='class')+' '+B(CAP,'radar_station',2),['slot'],ai=12)
f('labour',7,4,4,'Инженеры из кабинета труда','Учитель труда попросил списать напильник. Ему принесли на подпись мост.','goal_generic_construct_infrastructure',TECH('industry',2,name='labour')+' '+TECH('construction_tech',1,name='labour2'),['slot'],ai=30)
f('beta',5,5,5,'Закрытая бета для своих','Позвали троих. К утру на карте было четыре курсора.','goal_generic_secret_weapon',TECH('land_doctrine',1,1.0,'beta')+' '+TECH('armor',1,1.0,'beta2')+' add_political_power = 100',['class','labour'],'date > 1937.2.28 num_of_factories > 29',ai=15)
# --- политика
f('meeting',41,1,3,'Собрание, куда меня позвали','Заседание переносили пять раз. На шестой позвали даже Адама.','focus_generic_diplomatic_treaty','add_political_power = 100 '+EV(24),['garage'],ai=40)
f('opposition',41,2,4,'А я оппозицию возглавлю','Не позвали в правительство, и Адам разослал повестки сам. На заседание оппозиции.','focus_generic_election',ad+'opposition '+EV(4),['meeting'],ai=40)
def REG(k,party,elect): return f'set_politics = {{ ruling_party = {party} elections_allowed = {elect} }} promote_character = {{ character = pact_vi_leader_{k} ideology = pact_vi_regime_{k} }} set_cosmetic_tag = pact_vi_{k} pact_new_order = yes'
f('councils',37,3,5,'Заводские советы','Рабочие попросили пересчитать не танки, а квартиры. Директор смеялся, пока не увидел, сколько их пришло.','focus_generic_communist',REG('a51','communism','no')+' '+ad+'councils '+EV(5),['opposition'],'date > 1936.4.30',ai=12,ex='directory party')
f('directory',41,3,5,'Железная Директория','Колонну с парада подчинили напрямую Адаму. Впервые все пять министров согласны, потому что молчат.','focus_generic_fascist_troops',REG('a52','fascism','no')+' '+ad+'directory '+EV(6),['opposition'],'date > 1936.4.30',ai=60,ex='councils party')
f('party',45,3,5,'Партия «И не позвали»','Устав короткий: «Если вас не позвали, вы уже член партии».','focus_generic_social_democracy',REG('a39','democratic','yes')+' '+ad+'party '+EV(7),['opposition'],'date > 1936.4.30',ai=8,ex='councils directory')
f('flats',36,4,4,'Сначала квартиры','В новом доме двенадцать этажей. Лифт пока ездит только на собрания.','goal_generic_construct_civ_factory',ad+'flats '+B(KOG,'industrial_complex',2,2),['councils'],ai=20)
f('masters',38,4,4,'Директора выбирает смена','Выбрали того, кто умеет чинить кран. Остальные кандидаты умели говорить.','focus_generic_communist_industry',ad+'masters',['councils'],ai=20)
f('workers_army',36,5,4,'Рабочие полки','Танк ведёт тот, кто его собрал. Жаловаться не на кого.','goal_generic_allies_build_infantry',ad+'workers_army '+EQ('infantry_equipment',2000),['flats'],'num_divisions > 29',ai=20)
f('red_phone',38,5,4,'Красный телефон','Звонят с чужих заводов. Спрашивают, больно ли директору.','focus_generic_spur_communist_revolutions',ad+'red_phone '+EV(8),['masters'],ai=15)
f('federation',37,6,8,'Федерация цехов','Гудок дают один на всю страну. Страна каждый раз оказывается больше.','focus_generic_communism_anti_fascism',ad+'federation '+B(CAP,'industrial_complex',2,2),['workers_army','red_phone'],'has_government = communism num_of_factories > 34',ai=30)
f('one_sign',40,4,4,'Одна табличка на двери','Было пять табличек и ни одной ручки.','goal_generic_political_pressure',ad+'one_sign',['directory'],ai=30)
f('no_page_two',42,4,4,'Приказ без второй страницы','На первой странице написано «вперёд». Больше ничего не печатали.','focus_generic_total_war',ad+'no_page_two',['directory'],ai=30)
f('drum',40,5,4,'Барабан вместо будильника','В шесть утра бьёт барабан. В пять пятьдесят девять вся страна уже ненавидит барабанщика.','focus_generic_fascist_propaganda',ad+'drum',['one_sign'],ai=30)
f('salute',42,5,4,'Сомнение в числе танков','Кто сомневается, того зовут пересчитать лично. Вслух и под дождём.','goal_generic_secret_weapon','add_war_support = 0.10 '+tk(40)+' '+EV(9),['no_page_two'],GAR(1),ai=30)
f('fourth',41,6,8,'Четвёртый рейх','Адам попросил не спрашивать, что случилось с первыми тремя.','focus_generic_strike_at_democracy1',ad+'fourth '+B(CAP,'arms_factory',2,2),['drum','salute'],'has_government = fascism num_divisions > 44',ai=60)
f('everyone',44,4,4,'Теперь зовут всех','Приглашения разослали каждому. Пришли каждый и его брат.','focus_generic_support_the_left_right',ad+'everyone '+EV(10),['party'],ai=20)
f('headline',46,4,4,'Первый честный заголовок','Редактор дрожащей рукой убрал лишний ноль.','goal_generic_propaganda',ad+'headline',['party'],ai=20)
f('voters',44,5,4,'Доброволец тоже голосует','Бюллетень выдают вместе с каской.','goal_generic_national_unity',ad+'voters',['everyone'],'has_war_support > 0.49',ai=20)
f('coalition',46,5,4,'Министр от каждой двери','В здании сорок дверей. Министров пришлось занимать у соседей.','focus_generic_democratic_europe',B(CAP,'industrial_complex',2,2)+' '+TECH('industry',1,1.0,'coalition'),['headline'],ai=20)
f('everywhere',45,6,8,'Оппозиция у власти','Проиграл Адам. Выиграл тоже Адам. Стороны пожали руку.','focus_generic_strike_at_democracy2',ad+'everywhere add_research_slot = 1',['voters','coalition'],'has_government = democratic has_stability > 0.49',ai=30)
f('centre',41,8,8,'Павлодар в центре мира','Глобус пришлось заказывать новый. Старый не проворачивается.','goal_generic_national_unity',ad+'centre '+B(CAP,'arms_factory',2,3)+' '+B(CAP,'industrial_complex',1),[('federation','fourth','everywhere')],'num_of_controlled_states > 59',ai=40)
# --- море и воздух
f('raft',22,1,4,'Деревянный плот','Даниял объяснил друзьям, что дальше плота у Адама дело не пойдёт. Слышно было на обоих берегах.','goal_generic_construct_naval_dockyard',ad+'raft '+B(DOCK,'dockyard',2,2)+' '+EV(11,2),['garage'],ai=30)
f('under',20,2,4,'Под плотом есть место','Фотографу приказали снимать только дерево.','goal_generic_navy_submarine',ad+'under hidden_effect = { pact_qad_add_subs = yes } '+TT('subs','Флот получит §Yчетыре подводные лодки§!.'),['raft'],ai=20)
f('funnel',23,2,4,'Плот с трубой','Приделали трубу, потом мотор, потом выбросили плот.','goal_generic_navy_cruiser',TT('destroyers','Флот получит §Yпять эсминцев§!.')+' hidden_effect = { pact_qad_add_destroyers = yes } '+B(YARD,'dockyard',1,1),['raft'],ai=30)
f('deeper',19,3,4,'Глубже, чем его радар','Командир велел погрузиться ещё на десять метров. Повар попросил предупреждать.','focus_generic_cruiser_submarines',ad+'deeper '+TECH('naval_equipment',1,name='deeper'),['under'],ai=10)
f('towers',21,3,4,'Башни без шасси','Танк уехал, башня осталась. Поставили у моря, чтобы не пропадала.','focus_generic_coastal_fort',ad+'towers '+B(DOCK,'coastal_bunker',2)+' '+B(PIER,'coastal_bunker',2),['under'],ai=5)
f('swim',24,3,5,'Танк умеет плавать','Проверили на пруду стратегического значения. Два раза из трёх он всплывает.','focus_generic_naval_invasion_tank',ad+'swim '+EQ('convoy',60)+' hidden_effect = { pact_qad_transports = yes } '+TT('transports','Откроется технология §Yдесантных транспортов§!, если её ещё нет.'),['funnel'],ai=40)
f('our_sea',22,4,5,'Наше море','Табличку с этой надписью видно из Кошачьей Гавани. Для этого её и повесили.','focus_generic_large_navy',ad+'our_sea '+B(DOCK,'dockyard',2,2),[('deeper','towers'),'swim'],'num_of_naval_factories > 6',ai=20)
f('club',25,4,4,'Авиакружок','Руководитель кружка просил только клей и фанеру. Ему дали завод.','focus_generic_aircraft_production',ad+'club '+TECH('air_equipment',2,name='club')+' '+B(PIER,'air_base',2),['swim'],ai=20)
f('above',23,5,4,'Снять карту сверху','На снимках видно, где у Данияла кончаются пушки.','focus_generic_cas_aircraft',ad+'above '+TECH('cas_bomber',2,name='above'),['club'],'controls_state = 340',ai=15)
# --- Даниял
f('binocular',54,1,3,'Бинокль на Железной Пристани','В бинокль видно Кошачью Гавань. Из Кошачьей Гавани видно бинокль.','focus_generic_secret_agent_operative',ad+'binocular if = { limit = { QDN = { exists = yes } } add_state_claim = 213 add_state_claim = 267 }',['garage'],ai=100)
f('answer',52,2,4,'Ответить за плот','Письмо Даниялу писали всем штабом. Из приличного осталась только марка.','goal_generic_dangerous_deal',ad+'answer '+EV(12),['binocular'],'QDN = { exists = yes }',ai=150)
NW='NOT = { is_in_faction_with = ROOT }'
f('drive',52,3,5,'До Уайтхолма можно доехать','Адмирал считал транспорты. Танкист положил на стол обычную карту дорог.','focus_generic_tank_assault',WG('QDN',(BAY,CATS,WHITE),(BAY,CATS,WHITE))+' '+'build_railway = { level = 3 path = { 2487 6331 6268 2399 6269 2293 2313 6248 2369 6315 2469 2519 6353 6367 2542 2577 6436 2659 2605 2589 2752 6561 2844 2874 2859 6570 2794 } } '+B(RAID,'infrastructure',1)+f' {TT("drive","Даниял узнает о подготовке заранее. Если за тебя играет компьютер, он нападёт сам.")} hidden_effect = {{ set_country_flag = {{ flag = pact_qad_ready value = 1 days = 900 }} QDN = {{ if = {{ limit = {{ exists = yes }} country_event = {{ id = pact_qad.14 days = 2 }} }} }} }}',['answer'],f'date > 1936.10.31 num_divisions > 34 {GAR(1)} QDN = {{ exists = yes {NW} }}',ai=300)
f('white_bay',50,4,4,'Бухта сдаётся по названию','На флагштоке уже всё висело. Осталось расписаться.','focus_generic_attack_nordic_territory',B(BAY,'infrastructure',2)+' '+B(BAY,'naval_base',2)+' '+EQ('convoy',40)+' army_experience = 25',['drive'],'controls_state = 213',ai=60)
f('cats',52,4,4,'Кошачья Гавань','Коты остались при новой власти. Старую они тоже не заметили.','goal_generic_position_armies',B(CATS,'dockyard',2,2)+' 267 = { add_core_of = ROOT } add_war_support = 0.05',['drive'],'controls_state = 267',ai=60)
f('parking',51,5,5,'Парковка у Уайтхолма','Первый танк встал ровно между двух линий. Даже Даниял признал, что красиво.','focus_generic_strike_at_democracy3',ad+'parking '+B(WHITE,'arms_factory',2,2)+' 205 = { add_core_of = ROOT } 213 = { add_core_of = ROOT }',[('white_bay','cats')],'controls_state = 205',ai=80)
f('two_coasts',51,6,8,'Один рейх, два берега','Пролив оставили посередине, чтобы было куда ходить на плоту.','goal_generic_occupy_states_ongoing_war','every_owned_state = { limit = { is_core_of = QDN } add_core_of = ROOT } '+TT('two_coasts','Все земли Данияла, которые уже принадлежат тебе, станут §Yнациональными§!.')+' add_political_power = 150',['parking'],'has_war_with = QDN' if False else 'owns_state = 205',ai=80)
# --- Максим и юг
f('ledger',57,2,3,'Счёт от Максима','Максим просит ровно тридцать танков и подпись. Подпись Адам дал сразу.','goal_generic_trade','add_political_power = 50 '+RES('steel',15,IRONW)+' '+EV(16),['binocular'],ai=40)
f('steel_deal',55,3,4,'Сталь по договору','Договор в одну страницу: сталь туда, танки обратно, вопросы никому.','focus_generic_treaty',TT('steel_deal','Максим получит предложение §Yсоюза и стали§!. Согласится, и оба получат постоянный дух, а он войдёт в твой союз.')+' hidden_effect = { QMK = { country_event = pact_qad.17 } }',['ledger'],'QMK = { exists = yes is_in_faction = no NOT = { has_war_with = ROOT } }',ai=15,ex='take_maxim',mod='modifier = { factor = 0 date < 1936.8.1 }')
f('take_maxim',58,3,5,'Зачем покупать, если рядом','До завода Максима ближе, чем до своего. Адам измерил линейкой.','focus_generic_total_war',WG('QMK',(397,375),None,'annex_everything')+' hidden_effect = { set_country_flag = pact_qad_ready_qmk }',['ledger'],f'date > 1936.7.31 num_divisions > 29 QMK = {{ exists = yes {NW} }}',ai=120,ex='steel_deal',mod='modifier = { factor = 0 QMK = { is_in_faction = yes } }')
f('machines',58,4,4,'Перевезти станки','Станки ехали три дня и всю дорогу спрашивали, где Максим.','goal_generic_construct_mil_factory',B(375,'arms_factory',2,2)+' '+B(CAP,'arms_factory',2,2)+' 375 = { add_core_of = ROOT } 397 = { add_core_of = ROOT }',['take_maxim'],'controls_state = 375',ai=80)
f('axis',55,4,5,'Союз обиженных','Позвали Орден, Нурасыла и всех, кого не позвали в прошлый раз.','goal_generic_alliance',ad+'axis '+TT('axis','Тёмный орден получит §Yприглашение в союз§!. Нурасыл приедет поесть и вступать не станет, но §Gгод не тронет тебя§!.')+' hidden_effect = { QOT = { if = { limit = { exists = yes } country_event = { id = pact_qad.20 days = 1 } } } QNR = { if = { limit = { exists = yes } add_to_variable = { pact_hunger = -15 } clamp_variable = { var = pact_hunger min = 0 max = 100 } } } set_country_flag = { flag = pact_qnr_paid value = 1 days = 365 } clr_country_flag = pact_qnr_marked }',[('steel_deal','take_maxim','answer')],'OR = { is_in_faction = no is_faction_leader = yes }',ai=40)
f('zahar',57,5,4,'Нейтралитет с Захаром','Захар обещал не вмешиваться, если ему вернут чайник. Чайник вернули с запиской.','goal_generic_neutrality_focus','if = { limit = { QZK = { exists = yes } } diplomatic_relation = { country = QZK relation = non_aggression_pact active = yes } } add_political_power = 75 '+B(YARD,'infrastructure',2)+' '+EQ('support_equipment',150),['axis'],'QZK = { exists = yes NOT = { has_war_with = ROOT } }',ai=15)
f('tea',59,5,5,'Чай у Армана','Арман налил чаю и спросил, надолго ли танки. Адам попросил сахар.','focus_generic_attack_communist_poland' if False else 'focus_generic_army_attack',WG('QAR',(481,),None,'annex_everything'),[('machines','axis')],f'date > 1937.3.31 num_divisions > 39 QAR = {{ exists = yes {NW} }}',ai=20)
f('white_spot',56,7,8,'Огромная страна посередине','На карте осталось белое пятно. Его подписали «общая проблема».','goal_generic_major_war',EV(33)+' army_experience = 50',['parking',('tea','zahar')],GAR(4)+' date > 1937.11.30',ai=40)
