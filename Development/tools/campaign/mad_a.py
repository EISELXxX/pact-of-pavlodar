# Мадияр: духи и дерево
import os,re
M='D:/Work/HOI4 MODS/PACT OF PAVLODAR/Development/campaign-user/mod/pact_nations/'
def wr(p,t):
    os.makedirs(os.path.dirname(M+p),exist_ok=True); open(M+p,'w',encoding='utf-8',newline='\n').write(t)
L=[]
def loc(k,v): L.append(f' {k}:0 "{v}"')
def B(s,t,n,slots=0):
    prov={'coastal_bunker':' province = { all_provinces = yes limit_to_coastal = yes }','naval_base':' province = { all_provinces = yes limit_to_naval_base = yes }','bunker':' province = { all_provinces = yes limit_to_border = yes }'}.get(t,'')
    sl=f'add_extra_state_shared_building_slots = {slots} ' if slots else ''
    return f'{s} = {{ if = {{ limit = {{ is_controlled_by = ROOT }} {sl}add_building_construction = {{ type = {t} level = {n} instant_build = yes{prov} }} }} }}'
def TT(k,v): k='pact_qmd_'+k+'_tt'; loc(k,v); return f'custom_effect_tooltip = {k}'
def EQ(t,n): return f'add_equipment_to_stockpile = {{ type = {t} amount = {n} producer = ROOT }}'
def RES(t,n,s): return f'add_resource = {{ type = {t} amount = {n} state = {s} }}'
def DIV(name,regs,sup,state,count,xp=0.3):
    r=[];c=0
    for u,n in regs:
        for _ in range(n): r.append(f'{u} = {{ x = {c//3} y = {c%3} }}'); c+=1
    s=' '.join(f'{u} = {{ x = 0 y = {i} }}' for i,u in enumerate(sup))
    return f'hidden_effect = {{ division_template = {{ name = "{name}" regiments = {{ {" ".join(r)} }} support = {{ {s} }} }} {state} = {{ create_unit = {{ division = "name = \\"{name}\\" division_template = \\"{name}\\" start_experience_factor = {xp} start_equipment_factor = 1.0" owner = ROOT count = {count} }} }} }}'
CAP,LIST,PORT,PIER,NORTH,LIGHT,SEA,TOWN,TULK,NEWD,BELT,AIRB,HALLN,KOTL,KYZ=143,187,110,77,37,88,147,104,112,162,158,133,232,169,106
I=[]
def idea(k,name,desc,pic,mod,extra=''):
    k='pact_qmd_i_'+k; loc(k,name); loc(k+'_desc',desc)
    I.append(f'\t\t{k} = {{ allowed_civil_war = {{ is_dynamic_country = no }} picture = generic_{pic} allowed = {{ always = no }} removal_cost = -1{extra} modifier = {{ {mod} }} }}')
ad='add_ideas = pact_qmd_i_'
# ---------- пояса и защита новичка ----------
idea('newbie','Новичка не бьют','Старое правило зала. Действует до сентября 1937 года или пока ты сам не объявишь войну. На тебя дольше готовят повод для войны, а твоя армия дома крепче.','shield_against_communism','enemy_justify_war_goal_time = 1.0 army_core_defence_factor = 0.15 political_power_factor = 0.10 training_time_army_factor = -0.10 experience_gain_army_factor = 0.10')
idea('belt_0','Белый пояс','Пока завязывать пояс помогает тренер. Сдай первый экзамен в решениях, и этот минус исчезнет.','army_problems','army_org_factor = -0.05')
idea('belt_1','Жёлтый пояс','Узел держится сам. Новые дивизии учатся быстрее.','infantry_bonus','training_time_army_factor = -0.10 army_org_factor = 0.03')
idea('belt_2','Оранжевый пояс','Зал сам починил крышу и построил вторую. Стройки идут быстрее.','infantry_bonus','training_time_army_factor = -0.10 army_org_factor = 0.03 production_speed_buildings_factor = 0.10')
idea('belt_3','Зелёный пояс','На складе всё лежит парами. Армия крепче стоит дома и меньше ест.','infantry_bonus','training_time_army_factor = -0.10 army_org_factor = 0.05 production_speed_buildings_factor = 0.10 army_core_defence_factor = 0.08 supply_consumption_factor = -0.08')
idea('belt_4','Синий пояс','Тебе уже не подсказывают шёпотом. Штаб планирует быстрее.','infantry_bonus','training_time_army_factor = -0.10 army_org_factor = 0.08 production_speed_buildings_factor = 0.10 army_core_defence_factor = 0.08 supply_consumption_factor = -0.08 planning_speed = 0.20')
idea('belt_5','Красный пояс','Спарринг закончился, соперник до сих пор кланяется.','infantry_bonus','training_time_army_factor = -0.10 army_org_factor = 0.08 production_speed_buildings_factor = 0.10 army_core_defence_factor = 0.08 supply_consumption_factor = -0.08 planning_speed = 0.20 army_attack_factor = 0.07')
idea('belt_6','Чёрный пояс','Новичок остался последним в зале и забрал пояс. Список состава теперь стоит двух частей лобби.','infantry_bonus','training_time_army_factor = -0.15 army_org_factor = 0.10 production_speed_buildings_factor = 0.10 army_core_defence_factor = 0.10 supply_consumption_factor = -0.10 planning_speed = 0.25 army_attack_factor = 0.10 army_morale_factor = 0.10')
# ---------- уши ----------
idea('ears','У Мадика везде уши','Соседний штаб перешёл на шёпот. Его тоже слышно.','radar','decryption_factor = 0.15 enemy_justify_war_goal_time = 0.15')
idea('bike','Гонец на велосипеде','Приказ приходит раньше, чем его придумали. Цепь смазана.','logistics','land_reinforce_rate = 0.03 command_power_gain_mult = 0.15')
idea('stereo','Стереослух','Левое ухо слушает север, правое слушает кухню.','spy_intel','decryption_factor = 0.15 encryption_factor = 0.15')
idea('seller','Слухи на развес','Сто грамм сплетен, двести грамм правды. Берут охотно.','foreign_capital','political_power_factor = 0.10')
idea('silent','Рот на замке','Мадияр всё слышал и никому не сказал. Врага это нервирует.','secret_police','encryption_factor = 0.25 army_attack_factor = 0.03')
idea('clones','Дело клонов','У троих шпионов оказался один паспорт на всех. Допросили сразу, в один стул.','spy_political','stability_factor = 0.05 encryption_factor = 0.10')
idea('cloned_lab','Клоны в лаборатории','Троих шпионов посадили за пробирки. Работают в три смены.','research_bonus','research_speed_factor = 0.05')
# ---------- армия ----------
idea('corner','Меня в уголок, пожалуйста','Один спокойный участок границы. С бетоном.','fortify_the_borders','army_core_defence_factor = 0.07 dig_in_speed_factor = 0.25')
idea('w_only','Только вперёд','Кнопку «назад» с карты сняли, чтобы не отвлекала.','war_preparation','army_attack_factor = 0.07 planning_speed = 0.15')
idea('w_wall','Лево тоже не работает','Раз влево нельзя и вправо нельзя, стоим на месте. Очень крепко.','wall_line','army_defence_factor = 0.10 max_dig_in = 3')
idea('spare','Запасные в раздевалке','Сидят тихо, форма уже надета.','reserve_divisions','conscription = 0.01 land_reinforce_rate = 0.02')
idea('mountain','Перевальная бригада','Поднимаются пешком и ещё спорят, кто первый.','mountain_warfare','special_forces_cap = 0.05 special_forces_attack_factor = 0.10 special_forces_defence_factor = 0.10')
idea('karate','Каратисты в строю','Стойка другая, противник тот же.','volunteer_expedition_bonus','breakthrough_factor = 0.08 army_attack_factor = 0.03')
idea('karate_teach','Каратисты учат','Они показали удар, которого в уставе нет. Теперь есть.','army_war_college','experience_gain_army_factor = 0.15 training_time_army_factor = -0.10')
idea('bus','Автобус до Тулькента','Ходит по расписанию. Расписание составлял водитель.','supply_lines','supply_consumption_factor = -0.08 army_speed_factor = 0.05')
idea('coaches','Школа младших тренеров','Выпускник умеет свистеть, считать и смотреть с укором.','army_war_college','army_leader_start_level = 1 experience_gain_army_factor = 0.10')
idea('team','Армия кивает первой','Кивок принят. Кивок «нет» отменён приказом.','morale_bonus','army_org_factor = 0.05 army_attack_factor = 0.05 army_morale_factor = 0.10')
# ---------- манты ----------
idea('manty','Царские манты','Рецепт простой: много и вовремя.','goods_red_bonus','stability_factor = 0.05 supply_consumption_factor = -0.05')
idea('first_people','Сначала людям','Очередь короткая, настроение хорошее, фабрики не отвлекаются.','economic_increase','consumer_goods_factor = -0.05 stability_factor = 0.03')
idea('first_army','Сначала смене','Кто поел, тот делает на одну винтовку больше.','production_bonus','industrial_capacity_factory = 0.10')
idea('evening','Вечерние занятия','После тренировки все остаются на час. Учебник один, вслух читает Адлет.','research_bonus','research_speed_factor = 0.06')
idea('adlet','Адлет у котла','Он стоит у котла, у двери и у телефона. Говорят, их трое.','local_self_management','production_speed_buildings_factor = 0.10 political_power_factor = 0.05')
idea('line','Конвейер, который не ломается','Его боятся остановить: никто не помнит, где кнопка.','industrial_concern_1','production_factory_max_efficiency_factor = 0.10 production_factory_start_efficiency_factor = 0.10')
# ---------- порт и небо ----------
idea('whistle','Береговой свисток','Один свисток значит «чужой корабль». Два свистка значат «обед».','coastal_defense_ships','convoy_escort_efficiency = 0.15 navy_org_factor = 0.05')
idea('air_belt','Воздушный туль','Лётчики кланяются перед взлётом. Самолёт кланяется после посадки.','air_fighter','air_attack_factor = 0.10 air_ace_generation_chance_factor = 0.15')
idea('air_ground','Пояс с доставкой','Заказ приходит сверху и без звонка.','aircraft_support','air_cas_efficiency = 0.10 army_attack_factor = 0.03')
idea('air_team','Сборная без посадки','Садятся только за стол.','air_bonus','air_mission_efficiency = 0.10 air_accidents_factor = -0.25')
# ---------- дорога 1: единый зал ----------
idea('hall','Абонемент продлён','Тренер сделал вид, что не заметил двух лет прогулов.','neutrality_drift_bonus','training_time_army_factor = -0.05 stability_factor = 0.05')
idea('united','Единый зал','Один свисток на всех. Кто его потеряет, тот моет пол.','king_handled','army_org_factor = 0.05 political_power_factor = 0.10 stability_factor = 0.05')
idea('three_halls','Общий план трёх залов','План нарисован одной рукой, поэтому стрелки не пересекаются.','conference','planning_speed = 0.15 army_attack_factor = 0.05')
idea('judge','Судейский стол','Счёт объявляют громко и сразу в свою пользу.','political_support','political_power_factor = 0.10 industrial_capacity_factory = 0.05')
# ---------- дорога 2: вольная республика ----------
idea('free','Личное время','Вечер объявлен свободным. В зал всё равно пришли, просто сами.','democratic_drift_bonus','political_power_factor = 0.10 stability_factor = 0.05')
idea('min_adlet','Министр Адлет','Он и раньше всем управлял, теперь это записали.','convoys','industrial_capacity_dockyard = 0.15 trade_opinion_factor = 0.15')
idea('min_cook','Министр-повар','Заседания проходят на кухне и поэтому быстро заканчиваются.','agrarian_reform','consumer_goods_factor = -0.05 stability_factor = 0.03')
idea('min_book','Министр-библиотекарь','Просит вернуть книги и дать денег на новые.','research_bonus','research_speed_factor = 0.06')
idea('squad','Дружина добрых соседей','Придут, помогут и ещё посуду помоют.','constitutional_guarantees','army_core_defence_factor = 0.10 conscription = 0.01')
idea('no_tax','Порт без пошлин','Таможенник скучает и научился играть на гитаре.','foreign_capital','consumer_goods_factor = -0.04 trade_opinion_factor = 0.20')
idea('friends','Круг друзей','Стулья поставили кругом, чтобы никто не сидел во главе.','pp_unity_bonus','stability_factor = 0.05 research_speed_factor = 0.04 political_power_factor = 0.05')
# ---------- дорога 3: общий котёл ----------
idea('pot','Один котёл на всех','Ложек хватает. Котёл размером с бассейн.','communism_drift_bonus','conscription = 0.01 supply_consumption_factor = -0.05')
idea('ration','Равная порция','Порции взвешивают. Весы тоже получают порцию.','syndicalism','stability_factor = 0.08 training_time_army_factor = -0.05')
idea('commune','Тульская Коммуна','Пояса одного цвета, зато у каждого.','communist_army','industrial_capacity_factory = 0.10 stability_factor = 0.05')
idea('joint','Общий цех с Адамом','Адам делает броню, Мадияр делает обед. Обеим сменам нравится.','license_production','industrial_capacity_factory = 0.07 production_factory_max_efficiency_factor = 0.05')
idea('field_kitchen','Кухня едет на фронт','Противник сдаётся ближе к обеду.','supply_depot','supply_consumption_factor = -0.10 army_morale_factor = 0.15')
idea('common_table','Общий стол','Стол один, гостей много, доски ещё есть.','manpower_bonus','conscription = 0.01 industrial_capacity_factory = 0.05 army_org_factor = 0.03')
# ---------- дорога 4: протекторат ----------
idea('seniors','Старшие взяли ключи','Свет в зале гасят по команде. Включают тоже.','fascism_drift_bonus','war_support_factor = 0.10 conscription = 0.01')
idea('oath','Присяга на татами','Повторяли хором, пока не выучил даже сторож.','infantry_bonus','army_attack_factor = 0.05 training_time_army_factor = -0.10')
idea('protect','Протекторат Зала','Соседям предложена защита. От кого, пока не уточняется.','fascism_rising','justify_war_goal_time = -0.25 war_support_factor = 0.10')
idea('kimono','Кимоно на троне','Размер подошёл не всем, но возражать никто не стал.','victors_of_ww1','special_forces_attack_factor = 0.10 army_org_factor = 0.03')
idea('march','Строем и в ногу','Нога левая. Правую пока не утвердили.','war_preparation','army_speed_factor = 0.05 breakthrough_factor = 0.10')
idea('all_belts','Все пояса мои','Вешалка не выдержала. Повесили вторую.','victors_of_ww1','required_garrison_factor = -0.25 army_attack_factor = 0.05')
# ---------- война ----------
idea('grid','Турнирная сетка','Соперники вписаны карандашом. Ластик у Мадияра.','war_preparation','justify_war_goal_time = -0.20')
idea('loot','Разбор полётов','После каждого боя садятся в круг и честно говорят, кто споткнулся.','army_war_college','experience_gain_army_factor = 0.15 army_morale_factor = 0.05')
idea('champion','Чемпион района','Кубок не влез в дверь, поэтому дверь сняли.','victors_of_ww1','stability_factor = 0.05 required_garrison_factor = -0.25 industrial_capacity_factory = 0.05')
wr('common/ideas/pact_story_qmd.txt','ideas = {\n\tcountry = {\n'+'\n'.join(I)+'\n\t}\n}\n')
# ---------- дерево ----------
F=[]
AIW={'start':50,'lesson':50,'question':30,'hall':20,'republic':20,'kettle':12,'protectorate':14,'unite':60,'constitution':60,'commune':60,'protect':60,'manty':30,'pot':20,'forge':20,'spare':15,'champion':20,'arman':15,'oath':20,'forms':20,'last_tul':30,'circle':30,'table':30,'empire':30,'five':15,'alibi':1}
def foc(k,name,desc,icon,x,y,cost,rw,pre='',av='',mx='',ai=6):
    f='pact_qmd_'+k; loc(f,name); loc(f+'_desc',desc)
    s=f'\tfocus = {{\n\t\tid = {f}\n\t\ticon = GFX_{icon}\n\t\tx = {x}\n\t\ty = {y}\n\t\tcost = {cost}\n'
    for g in pre.split('&'):
        if g.strip(): s+='\t\tprerequisite = { '+' '.join('focus = pact_qmd_'+q for q in g.split())+' }\n'
    if mx: s+='\t\tmutually_exclusive = { '+' '.join('focus = pact_qmd_'+q for q in mx.split())+' }\n'
    if av: s+=f'\t\tavailable = {{ {av} }}\n\t\tcancel_if_invalid = no\n'
    F.append(s+f'\t\tai_will_do = {{ factor = {AIW.get(k,ai)} }}\n\t\tcompletion_reward = {{ {rw} }}\n\t}}\n')
BN={1:'жёлтый',2:'оранжевый',3:'зелёный',4:'синий',5:'красный',6:'чёрный'}
for n,c in BN.items(): loc(f'pact_qmd_belt_{n}_need',f'У тебя §Y{c} пояс§! или выше. Экзамены лежат в решениях, раздел «Пояса»')
def NB(n): return f'custom_trigger_tooltip = {{ tooltip = pact_qmd_belt_{n}_need check_variable = {{ pact_belt > {n-1} }} }}'
def goal(tag,states): return f'if = {{ limit = {{ {tag} = {{ exists = yes }} }} '+' '.join(f'add_state_claim = {s}' for s in states)+f' create_wargoal = {{ type = take_claimed_state target = {tag} generator = {{ {" ".join(map(str,states))} }} }} }}'
def foe(tag): return f'{tag} = {{ exists = yes NOT = {{ is_in_faction_with = ROOT }} }}'
# начало
foc('start','Остаться в зале','Все ушли домой. Мадияр остался, потому что ключи у него.','goal_generic_national_unity',38,0,3,'country_event = pact_qmd.1 '+TT('start','Тренер спросит, с чего начать. §GПлохих ответов нет.§!'))
foc('lesson','Первое занятие','Тренер достал шесть поясов и повесил на стену. Белый протянул сразу.','focus_generic_military_academy',38,1,3,'set_country_flag = pact_qmd_belts country_event = pact_qmd.2 '+TT('lesson','В решениях откроется раздел §Y«Пояса»§!. Каждый пояс сдают один раз, и он усиливает армию навсегда.'),'start')
foc('question','Кто теперь тренер?','Свисток лежит на столе. Четыре руки тянутся к нему одновременно.','goal_generic_political_pressure',38,2,3,'country_event = pact_qmd.3 '+TT('question','Откроются §Yчетыре дороги§!. Выбрать можно одну, проиграть выбором нельзя.'),'lesson')
# уши
foc('ears','У Мадика везде уши','Заговорщики перешли на шёпот. Мадияр попросил говорить по одному.','goal_generic_radar',5,1,5,ad+'ears '+B(LIST,'radar_station',2)+' '+B(KYZ,'radar_station',2),'start',f'controls_state = {LIST}')
foc('bike','Гонец на велосипеде','Почта идёт три дня. Гонец едет два часа и ещё успевает поесть.','focus_generic_motor_cycle',3,2,4,ad+'bike add_command_power = 30','ears')
foc('peek','Чужая страница','Страница лежала на столе лицом вниз. Мадияр просто вытирал пыль.','goal_generic_intelligence_exchange',7,2,5,'set_country_flag = pact_can_peek add_tech_bonus = { name = pact_qmd_peek bonus = 1.0 uses = 1 category = electronics } custom_effect_tooltip = pact_peek_unlock_tt','ears','date > 1936.8.31')
foc('stereo','Стереослух','Второе ухо подключили к северному проводу.','focus_generic_radio_communication',3,3,5,ad+'stereo '+B(NEWD,'radar_station',2)+' '+B(NORTH,'radar_station',2),'bike',f'controls_state = {NEWD}')
foc('alibi','Я был на тренировке','Свидетелей двенадцать, и все в одинаковой форме.','goal_generic_propaganda',7,3,4,'set_country_flag = pact_page_public custom_effect_tooltip = pact_page_public_tt hidden_effect = { set_variable = { global.pact_public_page = pact_page } every_other_country = { limit = { pact_big = yes } country_event = pact_lobby.23 } }','peek','has_global_flag = pact_pages_done NOT = { has_global_flag = pact_umbrella_guilty }')
foc('mic','Выключенный микрофон','Захар клянётся, что микрофон был выключен. Мадияр слышал, как его выключали.','focus_generic_whispers',3,4,5,'country_event = pact_qmd.4 '+TT('mic','Решаешь, продавать чужие секреты или молчать.'),'stereo',f'controls_state = {NORTH}')
foc('clones','Дело клонов','Три шпиона, один паспорт. Фотография не похожа ни на кого.','focus_generic_secret_agent_operative',5,4,5,'country_event = pact_qmd.5 '+TT('clones','Решаешь, куда деть троих одинаковых шпионов.'),'stereo peek','num_of_factories > 19')
# армия
foc('corner','Меня в уголок, пожалуйста','Один спокойный участок. Остальные пусть берут героев.','goal_generic_defence',15,1,4,ad+'corner '+B(KYZ,'bunker',2)+' '+B(NEWD,'bunker',2)+' '+B(KOTL,'bunker',1),'start',ai=12)
foc('plan_w','Только вперёд','На карте одна стрелка. Вторую стёрли, чтобы не путаться.','goal_generic_position_armies',13,2,4,'country_event = pact_qmd.6 '+TT('plan_w','Решаешь, чему учить армию: §Yнаступать§! или §Yстоять насмерть§!.'),'corner')
foc('spare','Запасные в раздевалке','Сидели тихо с прошлого года. Оказалось, их двадцать семь тысяч.','goal_generic_allies_build_infantry',17,2,5,ad+'spare '+TT('spare','В Мадьярграде сразу появятся §Yтри обученные дивизии§!.')+' '+DIV('Запасные из раздевалки',[('infantry',9)],['engineer','artillery'],CAP,3),'corner',f'controls_state = {CAP}')
foc('guns','Пушка вместо макивары','Удар поставлен. Макивару больше не нашли.','goal_generic_army_artillery',11,3,5,EQ('artillery_equipment',200)+' '+B(LIST,'arms_factory',2,2)+' add_tech_bonus = { name = pact_qmd_guns bonus = 1.0 uses = 2 category = artillery }','plan_w',f'controls_state = {LIST}')
foc('karate','Судьба каратистов','Они стоят у двери и просят войти. Обувь уже сняли.','focus_generic_soldier_salute',13,3,4,'country_event = pact_qmd.7 '+TT('karate','Решаешь, взять каратистов в строй или в учителя.'),'plan_w')
foc('bus','Автобус до Тулькента','Водитель сказал: «Через десять буду». Прошло уже три раза по десять.','focus_generic_truck',15,3,5,ad+'bus '+EQ('motorized_equipment',250)+' '+B(TULK,'infrastructure',1)+' '+B(BELT,'infrastructure',2),'plan_w spare',f'controls_state = {TULK}')
foc('mountain','Перевальная бригада','Наверху холодно, зато видно, кто опаздывает.','focus_generic_mountain_troops',17,3,5,ad+'mountain '+TT('mountain','В Новом Доджане появятся §Yтри горные дивизии§!.')+' '+DIV('Перевальная бригада',[('mountaineers',9)],['engineer','recon'],NEWD,3,0.4),'spare',f'controls_state = {NEWD}')
foc('tanks','Кимоно из брони','Портной отказался, взялся кузнец.','goal_generic_army_tanks',11,4,5,'add_tech_bonus = { name = pact_qmd_tanks bonus = 1.0 uses = 3 category = armor } '+B(PIER,'arms_factory',2,2),'guns',f'num_of_military_factories > 7 controls_state = {PIER}')
foc('coaches','Школа младших тренеров','Первый урок: свисток держат зубами, а не всей рукой.','goal_generic_army_doctrines',15,4,5,ad+'coaches add_doctrine_cost_reduction = { name = pact_qmd_coaches cost_reduction = 0.5 uses = 2 category = land_doctrine }','karate & bus',NB(1))
foc('team','Сборная страны','Отбор прошли те, кто дочитал правила до конца.','goal_generic_special_forces',15,5,7,TT('team','В Мадьярграде появятся §Yчетыре отборные дивизии§! с пушками и сапёрами.')+' '+DIV('Сборная страны',[('infantry',9),('artillery_brigade',2)],['engineer','recon','artillery'],CAP,4,0.6)+' '+B(CAP,'arms_factory',2,2),'coaches',NB(3)+f' controls_state = {CAP}')
foc('nod','Армия кивает первой','Кивнула вся шеренга. Противник кивнул в ответ и сдался.','focus_generic_army_attack',15,6,7,ad+'team add_doctrine_cost_reduction = { name = pact_qmd_nod cost_reduction = 0.5 uses = 2 category = land_doctrine }','team & tanks mountain',NB(4))
# манты и заводы
foc('manty','Манты для царя Мадика','Государственный запас: сорок тысяч порций. К вечеру осталось тридцать девять.','goal_generic_construct_civ_factory',60,1,4,ad+'manty '+B(NEWD,'industrial_complex',2,2),'start',f'controls_state = {NEWD}')
foc('pot','Государственная мантоварка','Котёл везли по частям. Крышку везли отдельно, с охраной.','goal_generic_production2',57,2,5,B(BELT,'industrial_complex',2,2),'manty',f'controls_state = {BELT}')
foc('ore','Рудники Белого Пояса','Искали глину для печи, нашли сталь.','focus_generic_mineral_prospecting',60,2,4,RES('steel',20,BELT)+' '+RES('aluminium',14,134)+' '+RES('chromium',8,BELT),'manty',f'controls_state = {BELT} controls_state = 134')
foc('forge','Цех железных скамеек','Скамейки получились с прицелом. Отдел качества доволен.','goal_generic_construct_mil_factory',63,2,5,B(CAP,'arms_factory',2,2),'manty',f'controls_state = {CAP}')
foc('road','Дорога без ям','Ямы не засыпали, а вывезли.','goal_generic_construct_infrastructure',57,3,4,' '.join(B(s,'infrastructure',1) for s in (CAP,TOWN,PORT,BELT,NEWD,KYZ))+' add_tech_bonus = { name = pact_qmd_road bonus = 1.0 uses = 2 category = construction_tech }','pot',f'controls_state = {PORT}')
foc('portion','Кому первая порция?','Очередь одна, котёл один, мнений два.','focus_generic_commission',60,3,4,'country_event = pact_qmd.8 '+TT('portion','Решаешь, кому первая порция: §Yлюдям§! или §Yзаводам§!.'),'pot ore forge')
foc('evening','Вечерние занятия','Сначала туль, потом физика. Физика болит меньше.','focus_research2',63,3,5,ad+'evening add_tech_bonus = { name = pact_qmd_evening bonus = 1.0 uses = 2 category = industry }','forge ore','num_of_factories > 19')
foc('adlet_pot','Адлет у котла','Помешивает и одновременно ведёт переговоры.','focus_generic_worker_administration',57,4,5,ad+'adlet '+B(TOWN,'industrial_complex',2,2),'road',f'controls_state = {TOWN}')
foc('fat','Топливо из остатков','Повар вылил масло в бак. Грузовик поехал и пахнет обедом.','goal_generic_oil_refinery',60,4,5,RES('oil',16,CAP)+' '+RES('rubber',12,CAP)+' add_tech_bonus = { name = pact_qmd_fat bonus = 1.0 uses = 2 category = synth_resources }','portion',f'controls_state = {CAP}')
foc('line','Конвейер, который не ломается','Инженер похлопал по корпусу и сказал: «Туль в металле».','focus_generic_mass_production',63,4,5,ad+'line '+B(CAP,'arms_factory',1,1),'evening','num_of_military_factories > 8')
foc('five','Пятилетка мантов','План выполнили за три года, порции за три минуты.','goal_generic_construction2',60,5,7,B(NEWD,'industrial_complex',1,1)+' '+B(PORT,'industrial_complex',1,1)+' '+B(BELT,'arms_factory',2,2),'adlet_pot fat line','num_of_factories > 29')
# порт и небо
foc('port','Адлет открывает порт','Ленту резали ножом для теста.','goal_generic_construct_naval_dockyard',70,1,4,B(PORT,'dockyard',2,2)+' '+EQ('convoy',20),'start',f'controls_state = {PORT}')
foc('boats','Три лодки и одно весло','Весло поделили по-братски. Моторы оказались не нужны, но их поставили.','goal_generic_build_navy',68,2,4,'pact_qmd_add_destroyers = yes navy_experience = 15','port','num_of_naval_factories > 2')
foc('fly','На тренчу улетел','Он обещал прийти пешком. Прилетел.','goal_generic_build_airforce',72,2,4,B(CAP,'air_base',2)+' '+B(LIST,'air_base',2)+' '+TT('fly','На склад придут §Y80 истребителей§!. Создай авиакрыло в Мадьярграде и отправь его в свой район.')+' hidden_effect = { pact_qmd_add_fighters = yes }','port',f'controls_state = {CAP}')
foc('whistle','Береговой свисток','Свистят по очереди. Рыба уже привыкла.','focus_generic_coastal_fort',68,3,4,ad+'whistle '+B(LIST,'coastal_bunker',2)+' '+B(PORT,'coastal_bunker',2)+' '+B(LIST,'naval_base',2),'boats',f'controls_state = {LIST}')
foc('air_tul','Воздушный туль','Первое упражнение: взлететь. Второе: вспомнить зачем.','goal_generic_air_doctrine',72,3,4,'country_event = pact_qmd.9 '+TT('air_tul','Решаешь, чем займётся авиация: §Yчужими самолётами§! или §Yпомощью пехоте§!.'),'fly')
foc('repair','Ремонт после спарринга','Крыло приклеили. Второе на всякий случай тоже.','focus_generic_aircraft_production',74,4,5,B(PIER,'arms_factory',1,1)+' add_tech_bonus = { name = pact_qmd_repair bonus = 1.0 uses = 2 category = air_equipment } air_experience = 25','air_tul',f'controls_state = {PIER}')
foc('wings','Сборная без посадки','Топливо кончилось в среду. Летают до сих пор.','goal_generic_air_fighter',72,5,5,ad+'air_team '+B(AIRB,'air_base',3)+' '+B(NORTH,'air_base',2),'repair','num_of_military_factories > 9')
# дорога 1: единый зал
WAYS='hall republic kettle protectorate'
mx=lambda k:' '.join(w for w in WAYS.split() if w!=k)
foc('hall','Вернуться к тренеру','Тренер поднял трубку на первом гудке и сделал вид, что был занят.','goal_generic_neutrality_focus',25,3,4,ad+'hall add_popularity = { ideology = neutrality popularity = 0.15 } '+EQ('infantry_equipment',1000),'question',mx=mx('hall'))
foc('arman','Арман снова свистит','Свисток слышно в трёх странах. В четвёртой просто встали ровно.','goal_generic_alliance',25,4,4,'if = { limit = { is_in_faction = no } create_faction = pact_qmd_hall_name } set_country_flag = pact_qmd_faction hidden_effect = { if = { limit = { QAR = { exists = yes is_in_faction = no is_subject = no NOT = { has_war_with = ROOT } } } QAR = { country_event = pact_qmd.10 } } } '+TT('arman','Ты создаёшь альянс §Y«Единый зал»§!. Арман сразу получит приглашение. Остальных зови через решения.'),'hall','is_subject = no OR = { is_in_faction = no is_faction_leader = yes }')
loc('pact_qmd_hall_name','Единый зал')
foc('kimono','Кимоно для Ордена','Пустое кимоно постирали, погладили и отправили посылкой.','goal_generic_improve_relations',23,5,4,TT('kimono','Орден получит 300 винтовок и приглашение в твой альянс.')+' '+EQ('infantry_equipment',700)+' hidden_effect = { if = { limit = { QOT = { exists = yes is_in_faction = no is_subject = no NOT = { has_war_with = ROOT } } } QOT = { add_equipment_to_stockpile = { type = infantry_equipment amount = 300 producer = QMD } country_event = pact_qmd.10 } } } '+B(NEWD,'infrastructure',2),'arman','NOT = { has_war_with = QOT }')
foc('maxim','Максим приносит печенье','Император пришёл без охраны. Печенье охраняло себя само.','goal_generic_allies_build_infantry',27,5,4,TT('maxim','Максим получит приглашение в твой альянс.')+' '+B(HALLN,'industrial_complex',2,2)+' hidden_effect = { if = { limit = { QMK = { exists = yes is_in_faction = no is_subject = no NOT = { has_war_with = ROOT } } } QMK = { country_event = pact_qmd.10 } } }','arman','NOT = { has_war_with = QMK }')
foc('unite','Единый зал','Три зала, один журнал посещений. Прогуливать стало негде.','goal_generic_major_alliance',25,6,7,'set_politics = { ruling_party = neutrality elections_allowed = no } promote_character = { character = pact_qmd_leader_hall ideology = pact_qmd_regime_hall } set_cosmetic_tag = pact_qmd_flag_hall '+ad+'united country_event = pact_qmd.11','kimono maxim','date > 1937.2.28')
foc('three_halls','Общий план трёх залов','Стрелки рисовали по линейке. Линейка была Армана.','focus_generic_combined_arms',23,7,5,ad+'three_halls '+TT('three_halls','Все твои союзники получат тот же дух.')+' hidden_effect = { every_other_country = { limit = { is_in_faction_with = ROOT } add_ideas = pact_qmd_i_three_halls } }','unite')
foc('judge','Судейский стол','За столом трое. Табличка «10 баллов» одна, и её не выпускают из рук.','focus_generic_court',27,7,5,ad+'judge '+B(HALLN,'arms_factory',2,2),'unite',f'controls_state = {HALLN}')
foc('last_tul','Последний туль сезона','Свет погасили, а они всё ещё повторяют.','focus_generic_happy_cheer',25,8,7,TT('last_tul','В Старом Доджане появятся §Yпять отборных дивизий§! сборной трёх залов.')+' '+DIV('Сборная трёх залов',[('infantry',9),('artillery_brigade',3)],['engineer','recon','artillery'],LIST,5,0.7)+' add_war_support = 0.10','three_halls & judge',NB(3)+f' controls_state = {LIST}')
# дорога 2: вольная республика
foc('republic','Тренер, можно пораньше?','Тишина длилась минуту. Потом тренер сказал: «Можно».','goal_support_democracy',33,3,4,ad+'free add_popularity = { ideology = democratic popularity = 0.25 } add_political_power = 75','question',mx=mx('republic'))
foc('captain','Выборы капитана','Кандидатов трое. Двое агитируют за третьего.','focus_generic_vote',31,4,4,'country_event = pact_qmd.12 '+TT('captain','Выбираешь министра: §Yпорт§!, §Yкухня§! или §Yнаука§!.'),'republic')
foc('doors','Открытые двери','Дверь сняли с петель. Сквозняк назначили министром воздуха.','focus_generic_immigration',35,4,4,'add_manpower = 60000 '+B(TOWN,'industrial_complex',2,2),'republic',f'controls_state = {TOWN}')
foc('constitution','Вольная Республика','Первый указ: вечер принадлежит людям. Второй указ: кроме четверга.','focus_generic_universal_suffrage',33,5,7,'set_politics = { ruling_party = democratic elections_allowed = yes } promote_character = { character = pact_vi_leader_m52 ideology = pact_vi_regime_m52 } set_cosmetic_tag = pact_vi_m52 add_stability = 0.10 add_research_slot = 1 country_event = pact_qmd.13','captain doors','date > 1937.2.28')
foc('imran','Я Имрану говорил','Говорил дважды. Во второй раз Имран даже записал.','goal_generic_positive_trade_relations',31,6,4,TT('imran','Имран получит от тебя письмо и может подключить тебя к своему серверу: §Gисследования быстрее на 6%§!.')+' '+B(LIST,'industrial_complex',1,1)+' hidden_effect = { if = { limit = { QIM = { exists = yes NOT = { has_war_with = ROOT } } } QIM = { country_event = pact_qmd.14 } } }','constitution',f'controls_state = {LIST}')
foc('squad','Дружина добрых соседей','Пришли помочь с забором. Забор теперь в три ряда.','focus_generic_home_defense',35,6,5,ad+'squad '+B(KYZ,'bunker',2)+' '+B(KOTL,'bunker',2)+' '+EQ('infantry_equipment',1500),'constitution')
foc('no_tax','Порт без пошлин','Корабли стоят в очереди добровольно.','goal_generic_trade',33,7,5,ad+'no_tax '+B(PORT,'dockyard',2,2)+' '+B(PORT,'industrial_complex',1,1),'imran squad',f'controls_state = {PORT}')
foc('circle','Круг друзей','Последний стул поставили для того, кто опоздает.','focus_generic_the_council_of_europe',33,8,7,'if = { limit = { is_in_faction = no } create_faction = pact_qmd_circle_name } set_country_flag = pact_qmd_faction '+ad+'friends '+TT('circle','Появится альянс §Y«Круг друзей»§!. Уния и Арман сразу получат приглашения, остальных зови через решения.')+' hidden_effect = { every_other_country = { limit = { OR = { tag = QRS tag = QAR } is_in_faction = no is_subject = no NOT = { has_war_with = ROOT } } country_event = pact_qmd.10 } }','no_tax','is_subject = no OR = { is_in_faction = no is_faction_leader = yes }')
loc('pact_qmd_circle_name','Круг друзей')
# дорога 3: общий котёл
foc('kettle','Один котёл на всех','Крышку сняли все вместе. Обожглись тоже все вместе.','goal_support_communism',41,3,4,ad+'pot add_popularity = { ideology = communism popularity = 0.25 } '+B(BELT,'industrial_complex',1,1),'question',mx=mx('kettle'))
foc('cooks','Совет поваров','Заседание длилось, пока не закипело.','focus_generic_workers_and_farmers_rise',39,4,4,B(BELT,'industrial_complex',2,2)+' '+B(TULK,'industrial_complex',1,1),'kettle',f'controls_state = {TULK}')
foc('ration','Равная порция','Мадияр попросил добавки. Добавку дали всем.','focus_generic_welfare',43,4,4,ad+'ration add_manpower = 30000','kettle')
foc('commune','Тульская Коммуна','Пояса сложили в одну корзину и раздали заново. Всем достались красные.','focus_generic_communist',41,5,7,'set_politics = { ruling_party = communism elections_allowed = no } promote_character = { character = pact_qmd_leader_kettle ideology = pact_qmd_regime_kettle } set_cosmetic_tag = pact_qmd_flag_kettle '+ad+'commune country_event = pact_qmd.15','cooks ration','date > 1937.2.28')
foc('adam','Письмо в рейх','Адаму предложили обмен: его чертежи на наш обед. Чертежи пришли в тот же день.','goal_generic_scientific_exchange',39,6,4,TT('adam','Адам получит предложение об §Yобщем цехе§!. Согласится, и дух получат обе страны.')+' '+B(PIER,'arms_factory',1,1)+' hidden_effect = { if = { limit = { QAD = { exists = yes NOT = { has_war_with = ROOT } } } QAD = { country_event = pact_qmd.16 } } }','commune',f'controls_state = {PIER}')
foc('field_kitchen','Кухня едет на фронт','Кухня приехала первой. Фронт подвинули к ней.','focus_generic_reinforcing_the_supply_network',43,6,5,ad+'field_kitchen '+EQ('motorized_equipment',150)+' '+EQ('support_equipment',150),'commune')
foc('steel','Сталевары у плиты','Плиту прибавили до максимума. Получилась броня.','focus_generic_steel_mill',41,7,5,B(BELT,'arms_factory',2,2)+' '+RES('steel',20,TULK),'adam field_kitchen',f'controls_state = {BELT} controls_state = {TULK}')
foc('table','Общий стол','Стол накрыли на всех, кто есть на карте. На всякий случай.','focus_generic_spur_communist_revolutions',41,8,7,'if = { limit = { is_in_faction = no } create_faction = pact_qmd_table_name } set_country_flag = pact_qmd_faction '+ad+'common_table '+TT('table','Появится альянс §Y«Общий стол»§!. Уния сразу получит приглашение. Нурасыл сядет за стол, всё съест и уедет, но §Gгод не тронет тебя§!. Остальных зови через решения.')+' hidden_effect = { QNR = { if = { limit = { exists = yes } add_to_variable = { pact_hunger = -15 } clamp_variable = { var = pact_hunger min = 0 max = 100 } } } set_country_flag = { flag = pact_qnr_paid value = 1 days = 365 } clr_country_flag = pact_qnr_marked every_other_country = { limit = { tag = QRS is_in_faction = no is_subject = no NOT = { has_war_with = ROOT } } country_event = pact_qmd.10 } }','steel','is_subject = no OR = { is_in_faction = no is_faction_leader = yes }')
loc('pact_qmd_table_name','Общий стол')
# дорога 4: протекторат
foc('protectorate','Старшие взяли ключи','Дверь заперли изнутри. Потом вспомнили, что Мадияр тоже внутри.','goal_support_fascism',49,3,4,ad+'seniors add_popularity = { ideology = fascism popularity = 0.30 }','question',mx=mx('protectorate'))
foc('oath','Присяга на татами','Клялись стоя. Кто сел, тот клялся второй раз.','focus_generic_fascist_troops',47,4,4,ad+'oath '+TT('oath','В Мадьярграде появятся §Yдве дивизии§! старших учеников.')+' '+DIV('Старшие ученики',[('infantry',9)],['engineer','artillery'],CAP,2,0.5),'protectorate',f'controls_state = {CAP}')
foc('forms','Форма одного цвета','Чёрная краска кончилась, поэтому обувь осталась разной.','goal_generic_axis_build_infantry',51,4,4,EQ('infantry_equipment',2500)+' '+B(CAP,'arms_factory',2,2),'protectorate',f'controls_state = {CAP}')
foc('protect','Протекторат Зала','Послы преклонили колено. Один просто искал ручку, но засчитали.','focus_generic_military_dictatorship',49,5,7,'set_politics = { ruling_party = fascism elections_allowed = no } promote_character = { character = pact_qmd_leader_protect ideology = pact_qmd_regime_protect } set_cosmetic_tag = pact_vi_m51 '+ad+'protect country_event = pact_qmd.17','oath forms','date > 1937.2.28')
foc('take_kimono','Забрать кимоно силой','Кимоно никто не отдаёт. Кимоно и не спрашивают.','goal_generic_demand_territory',47,6,5,ad+'kimono '+goal('QOT',(109,150,179)),'protect',foe('QOT'))
foc('in_step','Строем и в ногу','Мост обошли, чтобы не рухнул.','goal_generic_military_sphere',51,6,5,ad+'march '+EQ('motorized_equipment',200),'protect')
foc('all_belts','Все пояса мои','Соседям предложили сдать пояса добровольно. Срок вчера.','goal_generic_forceful_treaty',49,7,5,ad+'all_belts set_country_flag = pact_qmd_challenge unlock_decision_tooltip = pact_qmd_challenge','take_kimono in_step',NB(2))
foc('empire','Единая Тренчовская империя','На карту дорисовали рамку. Рамка больше карты.','focus_generic_subjugation',49,8,7,TT('empire','Все захваченные области станут §Yнациональными§!, и в них будет проще строить.')+' hidden_effect = { every_owned_state = { limit = { NOT = { is_core_of = ROOT } } add_core_of = ROOT add_extra_state_shared_building_slots = 1 } } add_war_support = 0.10 '+B(CAP,'arms_factory',2,2),'all_belts','any_owned_state = { NOT = { is_core_of = ROOT } }')
# война
foc('grid','Турнирная сетка','Все соперники вписаны. Напротив своей фамилии Мадияр нарисовал кубок.','goal_generic_major_war',81,1,4,ad+'grid country_event = pact_qmd.18 '+TT('grid','Тренер покажет, §Yкак объявить войну§! и что проверить перед ней.')+' '+EQ('infantry_equipment',500),'start')
foc('order_hall','Ключ от запасного зала','Ключ у Ордена. Дверь у нас. Дальше дело техники.','goal_generic_territory_or_war',77,2,5,goal('QOT',(211,179,236)),'grid',foe('QOT')+' num_divisions > 29')
foc('ice','Матч на льду','Даниял обещал прийти к девяти. Каток занят с восьми.','goal_generic_occupy_start_war',81,2,5,goal('QDN',(80,118,89)),'grid',foe('QDN')+' date > 1936.8.31 num_divisions > 34')
foc('union','Уния на растяжке','Три руля, одна дорога. Мадияр предложил четвёртый руль, свой.','goal_generic_more_territorial_claims',85,2,5,goal('QRS',(259,255)),'grid',foe('QRS')+' num_divisions > 29')
foc('loot','Разбор полётов','Каждый рассказал, где ошибся. Список повесили на холодильник.','focus_generic_field_hostpital',79,3,4,ad+'loot add_tech_bonus = { name = pact_qmd_loot bonus = 1.0 uses = 2 category = support_tech }','order_hall ice union')
foc('away','Выезд к Адаму','Автобус подан к причалу. Водитель уточнил, что автобус не плавает.','goal_generic_occupy_states_coastal',83,3,5,goal('QAD',(244,340))+' '+EQ('convoy',25),'ice union',foe('QAD')+' date > 1936.8.31 num_divisions > 39')
foc('old_address','Вернуть старый адрес','Захар живёт теперь там, где Мадияр забыл тапочки.','goal_generic_navy_battleship',81,4,5,goal('QZK',(268,170))+' '+EQ('convoy',25),'away loot',foe('QZK')+' num_divisions > 39')
foc('champion','Чемпион района','Кубок вручили на чужом поле. Так даже приятнее.','focus_generic_total_war',81,5,7,ad+'champion '+TT('champion','Все завоёванные области станут §Yнациональными§!, и в них будет проще строить.')+' hidden_effect = { every_owned_state = { limit = { NOT = { is_core_of = ROOT } } add_core_of = ROOT add_extra_state_shared_building_slots = 1 } } '+B(CAP,'industrial_complex',2,2),'old_address loot','any_owned_state = { NOT = { is_core_of = ROOT } } has_war = no')
J=[('paths','republic','Дороги'),('economy','portion','Манты'),('army','coaches','Армия'),('air','fly','Порт и небо'),('war','ice','Матчи'),('lobby','stereo','Уши')]
h='''# Мадияр. «Пояса». Новичок: короткие фокусы, понятные события, ни одного наказания за выбор
focus_tree = {
	id = pact_tree_qmd
	country = { factor = 0 modifier = { add = 100 original_tag = QMD } }
	initial_show_position = { focus = pact_qmd_start }
	continuous_focus_position = { x = 6500 y = 1000 }
	inlay_window = { id = pact_qmd_belts_panel position = { x = 2620 y = 8 } }
'''
for k,f,n in J: loc('pact_qmd_jump_'+k,n); h+=f'\tshortcut = {{ name = pact_qmd_jump_{k} target = pact_qmd_{f} trigger = {{ always = yes }} }}\n'
T=h+'\n'+'\n'.join(F)+'}\n'
wr('common/national_focus/pact_qmd.txt',T)
