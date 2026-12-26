# Захар: варвары в прямом эфире. Зрители, набеги, война с Орденом
from near import *
N=Nation('qzk','QZK'); f=N.f; ev=N.ev; EV=N.EV; TECH=N.TECH; to=N.to; WG=N.WG; use=N.use
CAP=268; NOV=27; BAR=74
_tt={}
def once(k,v):
    if k not in _tt: _tt[k]=N.TT(k,v)
    return _tt[k]
def view(m):
    k=str(m).replace('.','_')
    g=f'set_temp_variable = {{ pact_grow = {m} }} pact_qzk_grow = yes' if m>1 else f'multiply_variable = {{ pact_viewers = {m} }} pact_qzk_level = yes'
    return f'{once("view_"+k,f"Зрителей станет больше: до §Gx{m}§!. Чем больше чат, тем сильнее пехота и тем медленнее он растёт." if m>1 else f"Зрителей останется меньше: §Rx{m}§!.")} hidden_effect = {{ QZK = {{ {g} }} }}'
def SQ(n,state='capital_scope',t='Дружина Кедра',xp=0.5): return f'{once(f"sq_{n}"+("f" if t!="Дружина Кедра" else ""),f"Встанут в строй §Gдружины: {n}§!"+(" (Фанатские, злые и громкие)" if t!="Дружина Кедра" else "")+".")} hidden_effect = {{ {state} = {{ {unit(t,n,xp)} }} }}'
# ---------- духи ----------
W=[('crowd_1','Четыре человека смотрят','Мама, сосед, кот соседа и Даниял. На ста, тысяче, десяти тысячах, ста тысячах и миллионе зрителей пехота станет сильнее.','supply_consumption_factor = -0.20 attrition = -0.15 army_infantry_attack_factor = 0.04 army_infantry_defence_factor = 0.04'),
('crowd_2','Больше ста зрителей','Чат научился писать хором. Дружина научилась его слушать.','supply_consumption_factor = -0.20 attrition = -0.15 army_infantry_attack_factor = 0.08 army_infantry_defence_factor = 0.07 army_org_factor = 0.03'),
('crowd_3','Больше тысячи зрителей','Донаты пошли патронами. Почта возмущается, но возит.','supply_consumption_factor = -0.20 attrition = -0.15 army_infantry_attack_factor = 0.13 army_infantry_defence_factor = 0.10 army_org_factor = 0.05 conscription_factor = 0.05'),
('crowd_4','Больше десяти тысяч зрителей','Призывники приходят сами и просят место поближе к камере.','supply_consumption_factor = -0.20 attrition = -0.15 army_infantry_attack_factor = 0.18 army_infantry_defence_factor = 0.13 army_org_factor = 0.08 conscription_factor = 0.10 breakthrough_factor = 0.05'),
('crowd_5','Больше ста тысяч зрителей','Соседи смотрят тоже: хотят знать, к кому поедут завтра.','supply_consumption_factor = -0.20 attrition = -0.15 army_infantry_attack_factor = 0.25 army_infantry_defence_factor = 0.17 army_org_factor = 0.10 conscription_factor = 0.15 breakthrough_factor = 0.10'),
('crowd_6','Миллион у костра','Костёр один, а смотрит весь материк. Кедр уже просит процент.','supply_consumption_factor = -0.20 attrition = -0.15 army_infantry_attack_factor = 0.33 army_infantry_defence_factor = 0.22 army_org_factor = 0.14 conscription_factor = 0.20 breakthrough_factor = 0.15 army_speed_factor = 0.05')]
for k,n,d,m in W: N.idea(k,n,d,'morale_bonus',m)
N.idea('council','Совет варваров','Голосуют дубиной по столу. Стол меняют раз в неделю.','political_support','political_power_gain = 0.20 war_support_factor = 0.10 land_reinforce_rate = 0.03')
N.idea('tower','Вышка Пилик','Главная вышка страны. Когда она говорит «пилик», на границе вздрагивают даже ёлки.','radio_concern','coordination_bonus = 0.10 land_reinforce_rate = 0.03 army_org_factor = 0.04 decryption_factor = 0.10')
N.idea('bear','Медведь в штате','Должность: замполит. Жалоб на него нет. На бумаге.','manpower_bonus','army_infantry_attack_factor = 0.06 breakthrough_factor = 0.05 war_support_factor = 0.05')
N.idea('felt','Валенки по уставу','Генерал проверяет валенки лично. На себе.','supply_lines','winter_attrition_factor = -0.40 acclimatization_cold_climate_gain_factor = 0.50 supply_consumption_factor = -0.08')
N.idea('frost','Мороз за нас','Градусник показывает минус сорок и вежливо просит закрыть дверь.','fortify_the_borders','army_core_defence_factor = 0.12 enemy_attrition = 0.15 enemy_army_speed_factor = -0.08')
N.idea('doors','Щиты из дверей','Двери берут чужие. Свои нужны, чтобы хлопать.','infantry_bonus','army_infantry_defence_factor = 0.08 army_org_factor = 0.04 dig_in_speed_factor = 0.10')
N.idea('fog','Туман, вёсла, тишина','Гребут шёпотом. Кто чихнул, тот плывёт отдельно.','naval_invasion','invasion_preparation = -0.30 naval_invasion_capacity = 20 amphibious_invasion = 0.15 amphibious_invasion_defence = 0.15')
N.idea('map','Карта с крестиками','Крестиком отмечено, где вкусно. Двумя крестиками, где ещё и тепло.','spy_intel','equipment_capture_factor = 0.10 army_infantry_attack_factor = 0.03')
N.idea('bath','Баня вместо отпуска','Больничный отменили. Веник один на роту, но проверенный.','morale_bonus','stability_factor = 0.08 army_morale_factor = 0.10 consumer_goods_factor = -0.03')
N.idea('fans','Колонна подписчиков','Подписались все. Отписаться можно только на том берегу реки.','manpower_bonus','conscription = 0.015 training_time_army_factor = -0.12')
N.idea('forever','Вечный стрим','Эфир не выключают даже ночью. Ночью смотрят, как спит медведь.','radio_concern','war_support_factor = 0.15 political_power_factor = 0.15 army_infantry_attack_factor = 0.05 stability_factor = -0.05')
N.idea('tsar','Царь тайги','Шапка из соболя, трон из кедра. Соболь пока сопротивляется.','king_handled','stability_factor = 0.10 army_attack_factor = 0.08 industrial_capacity_factory = 0.10 max_surrender_limit_offset = 0.10')
N.idea('raid','Набег','Пришли, увидели, унесли холодильник.','volunteer_expedition_bonus','army_speed_factor = 0.15 army_infantry_attack_factor = 0.12 out_of_supply_factor = -0.40 breakthrough_factor = 0.10')
N.idea('land','Чужие холодильники','Кухню с собой не брали. Зачем, если в гостях всё есть.','volunteer_expedition_bonus','no_supply_grace = 1200 army_morale_factor = 0.10 equipment_capture_factor = 0.10')
N.idea('quiet','Тишина в эфире','Экран чёрный. Дружина три дня смотрела на своё отражение и загрустила.','army_problems','army_org_factor = -0.10 army_infantry_attack_factor = -0.08 political_power_factor = -0.25')
N.idea('fight','Подрались из-за голосового','Никто не помнит, кто начал. Зато все помнят, кто не остановился.','army_problems','army_org_factor = -0.12 army_attack_factor = -0.08 industrial_capacity_factory = -0.10')
N.idea('broken','Ворота Врат Тени сняты с петель','Додзё стоит без дверей. Сквозняк, ученики в шарфах.','disjointed_gov','army_org_factor = -0.08 stability_factor = -0.10 conscription_factor = -0.10')
N.idea('bikes','Велосипеды стреляют','Завод не стал менять станки. Поменяли только цель.','industrial_concern_1','industrial_capacity_factory = 0.12 production_factory_max_efficiency_factor = 0.05')
# ---------- фокусы ----------
X=26
f('air',X,0,4,'Включить прямой эфир','Первый эфир из тайги. Полчаса показывали кедр, потом кедр чихнул.','focus_generic_radio_communication',view(10)+' '+PP(50)+' '+EV(1),ai=100)
# эфир
f('four',10,1,4,'Познакомиться со зрителями','Их четверо. Один вышел за чаем, но обещал вернуться.','focus_generic_public_meetings',view(3)+' '+use('council'),'air',ai=80)
f('debts',8,2,5,'Закрыть долги','Банк приехал за долгом. Уехал без машины и подписался.','focus_generic_money_for_equipment',CIV(CAP,2)+' '+PP(100)+' '+EV(2),'four',ai=60)
f('fan',12,2,4,'Написать главному фанату','Даниял смотрит все эфиры. Говорит, что случайно. Каждый раз.','goal_generic_alliance',N.TT('fan','§YДаниялу§! и §YИмрану§! придёт письмо: Захар собирает старую банду.')+' '+to('QDN',20,3)+' '+to('QIM',21,12)+' '+view(2),'four',ai=90)
f('tower',10,3,5,'Поставить вышку в Новосибе','Монтажники думали, что шутка. Теперь она говорит «пилик» и видна из космоса.','goal_generic_radar',f'{NOV} = {{ if = {{ limit = {{ is_controlled_by = ROOT }} add_building_construction = {{ type = radar_station level = 3 instant_build = yes }} }} }} '+use('tower')+' '+TECH('electronics',2,1.0,'tower')+' '+view(2),'debts fan',ai=70)
f('ban',8,4,5,'Пережить первый банворд','Эфир закрыли за слово, которого нет в словаре. Словарь извинился.','goal_generic_propaganda',view(3)+' add_war_support = 0.10 '+TECH('encryption_tech',1,1.0,'ban'),'tower',ai=50)
f('fans',12,4,5,'Построить подписчиков в колонну','Просили поставить колокольчик. Поставили на башню, звонит к обеду.','goal_generic_national_unity',use('fans')+' '+SQ(4,t='Фанатская дружина')+' '+view(1.5),'tower',ai=80)
f('dual',10,5,5,'Вести эфир на два фронта','Слева атака, справа чай. Зрители просят побольше чая.','goal_generic_construct_mil_factory',view(3)+' '+MIL(NOV,2)+' '+XP(30)+' '+use('doors'),'ban fans',ai=60)
# набеги
f('boats',18,1,4,'Сколотить ладьи','Делали лодку, вышел забор. Забор тоже поплыл.','focus_generic_naval_invasion',DOCK(24,2)+' '+DOCK(39,1)+' add_equipment_to_stockpile = { type = convoy amount = 60 producer = ROOT }','air',ai=90)
f('look',18,2,5,'Съездить просто посмотреть','Посмотрели. Понравилось. Забрали.','focus_ICE_the_viking_spirit',N.TT('look','§RНачнутся набеги.§! Раз в полтора месяца варвары поедут в гости к одному из пятерых правителей. Кто не поставит гарнизон, тот останется без складов.')+' '+HID('set_country_flag = pact_qzk_raids_on')+' '+XP(20)+' '+view(1.5),'boats',ai=130)
f('saw',16,3,5,'Поставить пилораму у моря','Заходит бревно, выходит флот. Опилки обижаются.','goal_generic_construct_naval_dockyard',DOCK(24,2)+' '+DOCK(67,2)+' '+TECH('naval_equipment',2,1.0,'saw')+' '+COAST(24,2),'look',ai=40)
f('map',20,3,5,'Нарисовать карту с крестиками','Крестик значит склад. Два крестика значит склад и пирожки.','focus_generic_piracy',use('map')+' '+N.TT('map','С каждого набега будут увозить в полтора раза больше.')+' '+HID('set_country_flag = pact_qzk_maps'),'look',ai=70)
f('fog',18,4,5,'Плыть в тумане','Туман сдали в аренду. Возвращать никто не собирается.','goal_generic_navy_submarine',use('fog')+' '+TECH('marine_tech',1,1.0,'fog')+' '+N.TT('fog','Чтобы отбить набег, понадобится на дивизию больше.')+' '+HID('set_country_flag = pact_qzk_fog'),'saw map',ai=60)
f('chat',18,5,6,'Поехать всем чатом','Приглашали десятерых. Приехал чат.','goal_generic_war_with_comintern',N.TT('chat','§RНачнутся большие набеги.§! Раз в восемь месяцев варвары высадятся у одного из пятерых по-настоящему, с войной. Не сбросит он их в море, лишится заводов.')+' '+HID('set_country_flag = pact_qzk_bigs_on')+' '+SQ(4,t='Фанатская дружина')+' '+view(2),'fog','date > 1937.5.1',ai=90)
# Орден
f('council',X,1,5,'Созвать совет варваров','Повестка из одного пункта: «Ну чё». Приняли единогласно.','focus_generic_advisors',XP(30)+' '+SQ(2)+' add_war_support = 0.10','air',ai=120)
f('ex',X,2,5,'Вспомнить, что бывших не бывает','Когда-то Захар ходил в зал тхэквондо. Выгнали за борщ на татами.','focus_JAP_contact_the_masterless_samurai',WG('QOT',[137,179,150,211],[137,179,150,211])+' '+SQ(2,'102')+' '+EV(3),'council',ai=140)
f('dojo',X,3,6,'Закрыть додзё на уборку','Табличку повесили снаружи. Внутри ещё не знают.','focus_generic_total_war',SQ(4,'139')+' '+HID('set_country_flag = pact_qzk_ready_dojo')+' '+EQ('infantry_equipment',4000)+' '+N.TT('dojo','§RЧерез две недели начнётся война с Орденом.§!'),'ex',N.CT('dojo','У Захара хотя бы §Y40§! дивизий.','num_divisions > 39')+' date > 1936.8.1',ai=300)
f('pass',X,4,5,'Занять перевал бывших учеников','На перевале стоял знак «разуйтесь». Теперь там стоит обувь на всю дружину.','focus_generic_mountain_fortification',FORT(137,3)+' '+INF(137,2)+' '+INF(139,2)+' '+TECH('mountaineers_tech',1,1.0,'pass')+' '+view(3),'dojo',N.CT('pass','Чёрная Седловина под твоим контролем.','controls_state = 137'),ai=100)
f('nurik',X,5,6,'Позвать Нурика на улицу','Нурик ответил, что выйдет, когда доест. Прошло четыре дня.','focus_generic_attack_mongolia','if = { limit = { is_ai = no QNR = { exists = yes } } create_wargoal = { type = annex_everything target = QNR } } '+SQ(4)+' '+view(2)+' '+HID('set_country_flag = pact_qzk_ready_nurik'),'pass','date > 1938.1.1',ai=60)
# вечный стрим или царь тайги
f('forever',22,6,6,'Не выключать эфир никогда','Кнопку «стоп» заклеили изолентой. Потом потеряли кнопку.','focus_generic_the_giant_wakes',use('forever')+' '+view(3)+' '+N.TT('forever','Набеги станут чаще: раз в месяц.')+' '+HID('set_country_flag = pact_qzk_often'),'chat|pass',ai=30,ex='tsar')
f('nonstop',20,7,5,'Работать без перерыва на обед','Обед теперь идёт в эфире. Зрители просят рецепт, соседи просят вернуть кастрюлю.','goal_generic_construct_mil_factory',MIL(CAP,3)+' '+MIL(NOV,2)+' '+view(2),'forever',ai=30)
f('sea',24,7,5,'Вырыть порт в Новосибирске','Моря там нет. Экскаваторщику забыли сказать.','focus_generic_large_navy',DOCK(67,3)+' '+DOCK(24,2)+' '+TECH('ss_tech',2,1.0,'sea')+' '+SQ(3,t='Фанатская дружина'),'forever',ai=30)
f('million',22,8,7,'Собрать миллион у костра','Костёр один, места всем хватит. Садиться по одному, желательно с дровами.','focus_generic_happy_cheer',view(6)+' '+SQ(6,t='Фанатская дружина')+' '+XP(50),'nonstop sea',N.CT('million','Зрителей больше §Y100 тысяч§!. Сейчас: [?QZK.pact_viewers|Y0].','check_variable = { pact_viewers > 100000 }'),ai=100)
f('tsar',30,6,6,'Надеть соболью шапку','Соболь был против. Записали как воздержался.','focus_generic_monarchy_1',use('tsar')+' '+SQ(4)+' '+view(1.5),'pass',ai=22,ex='forever')
f('school',28,7,6,'Сдать девятую школу на металлолом','План по металлолому горит. Школа большая, парты железные.','focus_generic_expropriate_industrialist',WG('QNS',[206,226,250,282],[],'annex_everything')+' '+SQ(3)+' '+HID('set_country_flag = pact_qzk_ready_school'),'tsar','date > 1937.6.1',ai=80)
f('lab',32,7,6,'Проверить тридцать девятый кабинет','Табличка «не входить». Вошли, чтобы прочитать поближе.','goal_generic_secret_weapon',WG('QTS',[],[],'annex_everything')+' '+SQ(3)+' '+HID('set_country_flag = pact_qzk_ready_lab'),'tsar','date > 1938.1.1',ai=50)
f('math',30,8,7,'Постучать к математику','Давид сказал, что вероятность гостей ноль. Гости считать не умеют.','goal_generic_territory_or_war',N.TT('math','§YДавид§! получит письмо. Если не откупится, через полтора месяца будет война.')+' '+HID('set_country_flag = pact_qzk_ready_math')+' '+to('QDV',40)+' '+SQ(5)+' '+EQ('infantry_equipment',5000),'school|lab',N.CT('math','Дружина стоит на границе Давида.','QDV = { exists = yes is_neighbor_of = QZK }'),ai=80)
f('crown',30,9,7,'Повесить шапку на корону','Корону сняли с гвоздя, гвоздь оставили. Гвоздь пригодится.','focus_generic_monarchy_2',MIL(CAP,4)+' '+CIV(CAP,3)+' '+SQ(6)+' '+view(3),'math|lab',N.CT('crown','Под Захаром хотя бы §Y60§! областей.','num_of_controlled_states > 59'),ai=80)
# пехота
f('axe',36,1,4,'Признать топор надёжным','Осечек не бывает. Бывает, что топор улетел.','goal_generic_small_arms',TECH('infantry_weapons',2,1.0,'axe')+' '+EQ('infantry_equipment',4000),'air',ai=80)
f('bear',34,2,5,'Взять медведя в штат','На собеседовании он молчал. Взяли как самого умного.','goal_generic_special_forces',use('bear')+' '+EV(4),'axe',ai=60)
f('felt',38,2,5,'Записать валенки в устав','Левый валенок и правый валенок одинаковы. На это ушла неделя заседаний.','focus_generic_supply_line',use('felt')+' '+TECH('support_tech',1,1.0,'felt'),'axe',ai=50)
f('squad',36,3,5,'Собрать Дружину Кедра','Клянутся на кедре. Кедр посещаемость не ведёт.','focus_generic_manpower',SQ(5,xp=0.7)+' '+MAN(30000),'bear felt',ai=90)
f('pilik',34,4,5,'Отлить тяжёлый Пилик','Пушка говорит «пилик», а потом говорит гора напротив.','goal_generic_army_artillery2',TECH('artillery',2,1.0,'pilik')+' add_equipment_to_stockpile = { type = artillery_equipment amount = 400 producer = ROOT } '+MIL(BAR,2),'squad',ai=70)
f('frost',38,4,5,'Договориться с морозом','Мороз поставил одно условие: не закрывать дверь.','focus_generic_little_entente',use('frost')+' '+FORT(206,2)+' '+FORT(265,2),'squad',ai=50)
f('grandpa',36,5,5,'Спросить у деда, как надо','Дед показал. Полигон закрыли на ремонт.','goal_generic_army_doctrines',XP(60)+' add_doctrine_cost_reduction = { name = pact_qzk_grandpa cost_reduction = 0.5 uses = 2 category = land_doctrine }','pilik frost',ai=60)
# хозяйство
f('sawmill',47,1,4,'Пустить пилорамы в три смены','Лес спросил, за что. Ему показали план.','goal_generic_construct_civ_factory',CIV(CAP,1)+' '+CIV(BAR,1)+' '+RES('steel',12,BAR),'air',ai=70)
f('novosib',45,2,5,'Включить промзону Новосиба','Завод делал велосипеды. Теперь велосипеды стреляют.','goal_generic_construct_mil_factory',MIL(NOV,3)+' '+use('bikes'),'sawmill',ai=90)
f('barnaul',49,2,5,'Вызвать Барнаул на связь','Барнаул ответил: «Приём». Больше он ничего не умеет.','goal_generic_construct_infrastructure',INF(BAR,2)+' '+INF(CAP,2)+' '+INF(175,2)+' '+CIV(BAR,1)+' '+view(1.5),'sawmill',ai=40)
f('river',47,3,5,'Сплавить лес от Иртыша до Оби','Брёвна плывут сами. Сплавщик машет им с берега и плачет.','focus_generic_improve_roads',CIV(CAP,2)+' '+CIV(170,1)+' '+RES('steel',18,CAP),'novosib barnaul',ai=60)
f('bath',45,4,5,'Заменить отпуск баней','Министр зашёл на пять минут. Министра ищут третий день.','focus_generic_modernize_agriculture_2',use('bath')+' '+MAN(20000),'river',ai=40)
f('express',49,4,5,'Запустить экспресс до Павлодара','Поезд идёт без остановок. Тормоза продали.','goal_generic_construct_infrastructure',INF(102,2)+' '+INF(139,2)+' '+INF(163,2)+' '+MIL(CAP,2)+' '+EQ('support_equipment',200),'river',ai=50)
f('dreams',47,5,6,'Воплотить мечты','Мечтал о трёх вещах. Две уже угнали, третью строят.','goal_generic_scientific_exchange','add_research_slot = 1 '+TECH('industry',2,1.0,'dreams')+' '+MIL(NOV,2),'bath express',ai=80)
# ---------- события Захара ----------
ev(1,'Четыре человека смотрят','Первый эфир начался с того, что Захар полчаса искал кнопку. Кнопку нашёл кедр: упала шишка.\\n\\nТеперь в прямом эфире видны штаб, карта и обед. Обед обсуждают активнее.','generic_read_write',[
 ('Карту не убирать, пусть смотрят.','',12,view(2)+' add_war_support = 0.05'),
 ('Карту убрать, обед оставить.','',8,XP(20)+' add_stability = 0.04')],days=30)
ev(2,'Банк пришёл за долгом','Два человека в пальто приехали из банка с бумагами. Чат увидел их раньше, чем охрана, и дал имена: Пальто-один и Пальто-два.\\n\\nТеперь за них голосуют. Пальто-два лидирует.','generic_stock_traders',[
 ('Вернуть долг. Честно.','',10,PP(-30)+' '+CIV(CAP,1)+' add_stability = 0.05'),
 ('Взять обоих ведущими.','',12,view(2)+' '+PP(40))],days=30)
ev(3,'Борщ на татами','Захар нашёл старую форму. На спине пятно от того самого борща, из-за которого его выгнали из зала.\\n\\nСовет варваров увидел пятно и встал молча. Кто-то заплакал, кто-то спросил, остался ли борщ.','generic_conference',[
 ('Этого я им не прощу.','',14,'add_war_support = 0.10 '+SQ(2)),
 ('Форму постирать. Обиду оставить.','',8,'add_stability = 0.05 '+XP(25))],days=30)
ev(4,'Медведь вышел в эфир','Замполит-медведь сел перед камерой и сорок минут молчал. Это самый популярный выпуск за год.\\n\\nСовет просит решить, повысить медведя или спрятать, пока он не стал популярнее Захара.','finnish_soldiers_snow',[
 ('Повысить. Дать погоны.','',12,view(2)+' '+XP(15)),
 ('Спрятать. Дать мёд.','',7,'add_stability = 0.05 '+MAN(10000))],days=30)
# ---------- старая банда ----------
N.loc('pact_qzk_friend_tt','§GНабеги обойдут тебя стороной.§! С каждого удачного набега ты получишь 400 винтовок и 15 политвласти.')
N.loc('pact_qzk_first_tt','§RСледующий набег будет к тебе.§!')
FR='custom_effect_tooltip = pact_qzk_friend_tt hidden_effect = { set_country_flag = pact_qzk_friend }'
FIRST='custom_effect_tooltip = pact_qzk_first_tt hidden_effect = { QZK = { set_variable = { pact_qzk_order = ROOT } } }'
def gang(n,t,d):
    ev(n,t,d+GO+'Согласишься, и набеги обойдут тебя, а часть добычи придёт к тебе. Но у Захара станет больше зрителей, а Орден и Максим запомнят, с кем ты дружишь.','generic_read_write',[
     ('Вспомним молодость.','',10,FR+' '+view(2)+' hidden_effect = { QOT = { add_opinion_modifier = { target = ROOT modifier = pact_qzk_gang } } QMK = { add_opinion_modifier = { target = ROOT modifier = pact_qzk_gang } } }'),
     ('Мы уже взрослые.','',10,'add_stability = 0.05 '+PP(40)),
     ('Подсказать, где вкуснее. (25 политвласти)','has_political_power > 24',6,PP(-25)+' '+once('tip','Следующий набег поедет к другому из пятерых. §RАдрес прочитают вслух.§!')+' hidden_effect = { random_other_country = { limit = { pact_big = yes is_subject = no NOT = { has_country_flag = pact_qzk_friend } } QZK = { set_variable = { pact_qzk_order = PREV } } } }')],days=45)
N.loc('pact_qzk_gang','Дружит с варварами')
gang(20,'Письмо главному фанату','Захар пишет Даниялу прямо в эфире и читает вслух: «Ты смотришь каждый вечер, я вижу. Помнишь, как мы втроём ходили? Я, ты и Орумбаев. Собираю банду. Приезжай».\\n\\nЧат уже поставил сердечки. Отвечать придётся при всех.')
gang(21,'Старая банда зовёт Имрана','Захар прислал Имрану чучело лося и записку: «Помнишь, как мы втроём ходили? Давай ещё раз. Лось согласен».\\n\\nПридворные спорят, куда поставить лося. Лось пока стоит в тронном зале и всем нравится.')
# ---------- набеги ----------
NEED='[?pact_raid_need|Y0]'; ST='[?pact_raid_state.GetName]'
ev(10,'Едем в гости',f'Захар объявил в эфире следующий адрес. Чат выбирал полчаса и выбрал тебя.\\n\\nАдрес: §Y{ST}§!. Варвары обещали приехать через три недели, привезти баян и увезти всё остальное.'+GO+f'Поставь туда хотя бы {NEED} дивизии и держи до конца срока. Отобьёшь набег, возьмёшь трофеи. Не успеешь, останешься без складов.','generic_battle',[
 ('Встретим.','',14,'custom_effect_tooltip = pact_qzk_wait_tt hidden_effect = { activate_mission = pact_qzk_raid_m }'),
 ('Отправить подарки вперёд. (45 политвласти, 1500 винтовок)','has_political_power > 44 has_equipment = { infantry_equipment > 1499 }',7,PP(-45)+' add_equipment_to_stockpile = { type = infantry_equipment amount = -1500 } '+once('gift','Варвары заберут подарки и никуда не поедут.')+' hidden_effect = { QZK = { add_equipment_to_stockpile = { type = infantry_equipment amount = 1500 producer = ROOT } } }')],days=30)
N.loc('pact_qzk_wait_tt','Во вкладке «Опасные соседи» появится задание на §Y21 день§!. Область подсвечена на карте.')
ev(11,'Гости уехали без обуви',f'Варвары приехали с баяном и увидели гарнизон. Баян замолчал первым.\\n\\nУехали они быстро и налегке. На дороге остались сапоги, винтовки и один очень растерянный подписчик.','generic_soldiers_surrendering',[
 ('Винтовки на склад, сапоги тоже.','',12,EQ('infantry_equipment',2000)+' '+XP(25)),
 ('Повторить бой для кино.','',10,'add_war_support = 0.08 '+PP(60)+' '+XP(10)),
 ('Подписчика накормить и отпустить.','',7,'add_stability = 0.06 '+view(0.8))],days=30)
ev(12,'Гости уже уехали',f'Область: §Y{ST}§!. Варвары приехали, посмотрели, загрузились и уехали. В эфире это заняло четыре минуты вместе с рекламой.\\n\\nСклады пусты, завод без крыши. На стене мелом написано: «Спасибо, очень вкусно».','generic_ruins',[
 ('Чинить. Быстро. (40 политвласти)','has_political_power > 39',11,PP(-40)+' random_owned_controlled_state = { limit = { is_core_of = ROOT } add_extra_state_shared_building_slots = 1 add_building_construction = { type = arms_factory level = 1 instant_build = yes } }'),
 ('Этого я ему не забуду.','',10,'add_war_support = 0.08 create_wargoal = { type = take_state_focus target = QZK generator = { 39 67 } expire = 500 }'),
 ('Смыть надпись и забыть.','',7,'add_stability = -0.03 '+PP(30))],days=30)
PORT='if = { limit = { has_country_flag = pact_qzk_port_held } custom_effect_tooltip = pact_qzk_port_ok_tt } else = { custom_effect_tooltip = pact_qzk_port_bad_tt }'
N.loc('pact_qzk_port_ok_tt','§GГарнизон устоял: порт и город твои, варвары мокнут на пляже.§!')
N.loc('pact_qzk_port_bad_tt','§RГарнизона не хватило: порт и город взяли в первую же ночь. По морю поедут новые дружины.§!')
BYE='hidden_effect = { QZK = { pact_near_sides = yes } white_peace = QZK set_truce = { target = QZK days = 420 } }'
ev(30,'Едем всем чатом',f'Захар пообещал зрителям спецвыпуск. Чат голосовал всю ночь и единогласно выбрал твою страну: тут красиво и есть холодильники.\\n\\nНа берегу уже стучат топоры. Ладей столько, что рыба попросила убежища.'+GO+f'Через §R3 недели§! начнётся война. Высадка будет здесь: §Y{ST}§!. Держи там не меньше {NEED} дивизий, и порт устоит в первую ночь. Рядом держи резерв.','military_planning',[
 ('Ждём на берегу.','',13,'add_war_support = 0.10 every_owned_state = { limit = { is_core_of = ROOT is_coastal = yes } add_building_construction = { type = coastal_bunker level = 1 instant_build = yes province = { all_provinces = yes limit_to_coastal = yes } } }'),
 ('Прислать свои холодильники. (150 политвласти, 5000 винтовок)','has_political_power > 149 has_equipment = { infantry_equipment > 4999 }',8,PP(-150)+' add_equipment_to_stockpile = { type = infantry_equipment amount = -5000 } '+once('fridge','Большого набега на тебя не будет год.')+' hidden_effect = { set_country_flag = { flag = pact_qzk_bigwas value = 1 days = 365 } QZK = { add_equipment_to_stockpile = { type = infantry_equipment amount = 5000 producer = ROOT } clr_country_flag = pact_qzk_bigcoming } }'),
 ('Позвать баян против баяна.','',7,'add_stability = 0.06 '+XP(25))],days=30)
ev(31,'Баян на берегу',f'Область: §Y{ST}§!. Ночью вдоль берега зажглись костры. Утром выяснилось, что это не рыбаки.\\n\\nФанатские дружины уже на твоей земле, играет баян, идёт прямой эфир. Едят они из твоих холодильников, так что голод им не грозит.'+GO+'Окружи их и отрежь от моря. Просидят на берегу §R25 дней§!, и приплывёт вторая смена. Через два с половиной месяца Захар соберётся домой и увезёт всё, до чего дотянулся.','generic_battle',[
 ('Сбросить их обратно.','',13,PORT+' '+XP(20)+' '+N.idea('shore','Все на берег','Булочники, трактористы и один баянист. Свой.','coastal_navy','army_core_attack_factor = 0.10 army_core_defence_factor = 0.08 army_speed_factor = 0.05').replace('add_ideas = pact_qzk_i_shore','add_timed_idea = { idea = pact_qzk_i_shore days = 75 }')),
 ('Поднять ополчение.','',10,PORT+' '+MAN(50000)+' '+EQ('infantry_equipment',2500)+' add_stability = -0.03')],days=30)
ev(32,'Спецвыпуск закончился','Захар устал, баян порвался, чат просит титры. Из тайги пришло письмо: «Было круто. Давай мир, а то суп стынет».\\n\\nПодписи две: Захар и медведь. На твоём берегу остались только сапоги.'+GO+'Ты отбился. Мир вернёт старые границы, трофеи останутся тебе. Можно и отказаться, но тайга большая и холодная.','generic_sign_treaty3',[
 ('Титры.','',14,N.TT('peace','Мир по старым границам.')+' '+BYE+' '+EQ('infantry_equipment',4000)+' '+XP(40)+' add_war_support = 0.08 '+view(0.6)),
 ('Вернуть холодильники! (Мир и плата)','QZK = { surrender_progress > 0.1 }',14,N.TT('pay','Мир и 9000 винтовок в подарок.')+' '+EQ('infantry_equipment',9000)+' '+XP(40)+' '+view(0.4)+' '+BYE),
 ('Теперь мы едем к вам.','',4,'add_war_support = 0.08 '+XP(25))],days=30)
ev(33,'Ладьи сидят низко в воде','Захар снял последний выпуск и собирается домой. Собирается он с твоими станками, твоими холодильниками и одним твоим роялем.\\n\\nДружины всё ещё ходят по твоей земле. Чат спрашивает, когда второй сезон.'+GO+'Можно отпустить их с добычей или заплатить, чтобы уехали налегке. Можно никого не отпускать: тогда война пойдёт дальше, и станки придётся отбивать.','generic_ruins',[
 ('Пусть увозят. Мир.','',14,N.TT('loot','Мир по старым границам. §RИз каждой занятой ими области увезут по заводу, но не больше четырёх. Со складов уйдут 5000 винтовок и 200 снаряжения поддержки, стабильность упадёт на 5%.§!')+' hidden_effect = { pact_qzk_loot = yes } '+BYE),
 ('Заплатить, и пусть едут налегке. (200 политвласти, 4000 винтовок)','has_political_power > 199 has_equipment = { infantry_equipment > 3999 }',7,PP(-200)+' add_equipment_to_stockpile = { type = infantry_equipment amount = -4000 } '+N.TT('light','Мир по старым границам, заводы останутся на месте.')+' '+view(1.2)+' '+BYE),
 ('Никто никуда не едет.','',3,'add_war_support = 0.10 '+XP(25))],days=30)
# ---------- математик ----------
ev(40,'Вероятность гостей: ноль','Захар постучал в границу и крикнул, что пришёл проверить теорему. Какую, он забыл, но дружина уже построена.\\n\\nРасчёты показывали, что варвары сюда не дойдут. Варвары расчётов не читали.'+GO+'Через §R45 дней§! начнётся война. Можно откупиться или успеть построить укрепления.','bunker_01',[
 ('Пересчитать. И копать.','',13,'every_owned_state = { limit = { is_core_of = ROOT any_neighbor_state = { is_controlled_by = QZK } } add_building_construction = { type = bunker level = 3 instant_build = yes province = { all_provinces = yes limit_to_border = yes } } } add_war_support = 0.08'),
 ('Подарить ему калькулятор. (130 политвласти, 4000 винтовок)','has_political_power > 129 has_equipment = { infantry_equipment > 3999 }',9,PP(-130)+' add_equipment_to_stockpile = { type = infantry_equipment amount = -4000 } '+once('calc','Войны не будет. По крайней мере пока он считает.')+' hidden_effect = { QZK = { clr_country_flag = pact_qzk_ready_math } set_truce = { target = QZK days = 400 } }')],days=40)
# ---------- разоблачения ----------
ev(50,'Кто выдернул шнур','Вторая тишина в эфире за год. Захар прошёл по кабелю пешком и в конце нашёл твоего электрика с кусачками.\\n\\nЭлектрик сказал, что он тут живёт. Кусачки сказали обратное.','generic_read_write',[
 ('Электрик не наш.','',10,FIRST),
 ('Извиниться и вернуть шнур. (70 политвласти)','has_political_power > 69',10,PP(-70)+' '+view(1.5))],days=30)
ev(51,'Донат с сообщением','Захар прочитал в эфире донат: «Сгоняй к соседу, у него вкусно». Прочитал вместе с подписью, потому что читает всё подряд.\\n\\nСосед это ты. Подпись: §Y[?QZK.pact_qzk_donor.GetNameDef]§!.','generic_stock_traders',[
 ('Запомнить подпись.','',12,'add_war_support = 0.05 '+PP(30)),
 ('Отправить донат побольше. (60 политвласти)','has_political_power > 59',8,PP(-60)+' '+once('back','Следующий набег поедет не к тебе, а к тому, кто заплатил первым.')+' hidden_effect = { QZK = { set_variable = { pact_qzk_order = pact_qzk_donor } } }')],days=30)
ev(52,'Голосовое переслали','Захар и Нурасыл всё-таки встретились и подрались. Когда устали, сели разбираться, кто прислал то самое голосовое.\\n\\nСледы ведут к тебе: в записи слышно, как ты просишь передать соль.','generic_read_write',[
 ('Соль просили все.','',11,'custom_effect_tooltip = pact_qzk_salt_tt hidden_effect = { set_country_flag = pact_qnr_marked } '+PP(20)),
 ('Послать обоим по мешку соли. (60 политвласти)','has_political_power > 59',10,PP(-60)+' add_stability = 0.03')],days=30)
N.loc('pact_qzk_salt_tt','§RНурасыл запомнит твоё имя.§!')
ev(63,'Последний эфир','Кедр срублен, вышка молчит. Захар сидит перед камерой и смотрит в чат. В чате четыре человека, как в начале.\\n\\nВокруг стоят дружины и ждут, что скажешь ты. Они не умеют ничего, кроме набегов, зато это умеют лучше всех.','GER_bormann',[
 ('Дружины ко мне.','',14,N.TT('take','Пять §GФанатских дружин§! перейдут на твою сторону.')+' hidden_effect = { '+tpl('Фанатская дружина',[('infantry',9),('artillery_brigade',1)],['engineer','artillery','recon'])+' capital_scope = { '+unit('Фанатская дружина',5,0.7)+' } }'),
 ('Пилорамы ко мне.','',11,'random_owned_controlled_state = { limit = { is_core_of = ROOT } add_extra_state_shared_building_slots = 5 add_building_construction = { type = arms_factory level = 2 instant_build = yes } add_building_construction = { type = industrial_complex level = 3 instant_build = yes } }'),
 ('Подписаться пятым.','',7,PP(250)+' add_stability = 0.10')],days=40)
# ---------- новости ----------
def news(n,t,d,pic,o): ev(n,t,d,pic,[(o,'',10,'custom_effect_tooltip = pact_near_news_tt')],days=30,news=True,major=True)
news(70,'Додзё закрыто на уборку','Захар пошёл войной на Орден тхэквондо и повесил на Чёрной Седловине табличку «Закрыто на уборку». Когда-то его выгнали оттуда за борщ на татами.\\n\\nМастера приняли стойку. Варвары приняли это за приглашение.','FIN_karelian_forest_guerillas','Интересно, чья возьмёт.')
news(71,'Орден лишился ворот','Варвары Захара сняли ворота Ордена с петель и увезли на дрова. Северные земли Ордена теперь под тайгой, а ученики тренируются на сквозняке.\\n\\nСледующий адрес чат выберет завтра.','FIN_heimosodat_volunteers','Проверить свои ворота.')
news(72,'Татами устояло','Мастера Ордена выдержали. Захар вернулся в тайгу и сказал, что просто показывал дружине горы.\\n\\nЗрителей стало меньше, синяков больше.','generic_ruins','Уважаем.')
news(73,'Миллион у костра','У Захара миллион зрителей. Подписались все, кто умеет держать топор, и многие, кто не умеет.\\n\\nСоседи просят своих детей не смотреть. Дети уже в дружине.','generic_rally2','Спрятать холодильники.')
news(74,'Варвары против кочевников','Захар позвал Нурасыла на улицу, и тот вышел. Вместе со всей ордой.\\n\\nТайга и степь сошлись посередине. Остальные правители впервые за год выспались.','CZE_militia_soldiers_waiting_with_guns','Пусть подольше.')
# ---------- решения игроков ----------
CC='pact_near_cat'; ALIVE='QZK = { exists = yes is_subject = no }'
HELD='pact_qzk_held = yes'
N.dec(CC,'raid_m','Набег: держать область '+ST,f'Поставь в эту область дивизий не меньше чем {NEED} и держи до конца срока. Проверка будет в последний день.','border_war',f'''		allowed = {{ pact_big = yes }}
		activation = {{ always = no }}
		available = {{ hidden_trigger = {{ always = no }} }}
		highlight_states = {{ highlight_state_targets = {{ state = var:pact_raid_state }} }}
		days_mission_timeout = 21
		is_good = no
		fire_only_once = no
		timeout_effect = {{ custom_effect_tooltip = pact_qzk_raid_out_tt hidden_effect = {{ pact_qzk_raid_end = yes }} }}
''')
N.loc('pact_qzk_raid_out_tt','Если дивизий хватит, будут трофеи. Если нет, варвары разграбят область.')
N.dec(CC,'jam','Выключить Захару интернет','Половина зрителей разойдётся, дружина загрустит, а набегов не будет два месяца. §RЗа второй раз в год приедут именно к тебе.§!','generic_wreckers',f'''		allowed = {{ pact_big = yes }}
		visible = {{ {ALIVE} QZK = {{ has_completed_focus = pact_qzk_air }} }}
		available = {{ QZK = {{ NOT = {{ has_idea = pact_qzk_i_quiet }} }} }}
		cost = 60
		days_re_enable = 90
		ai_will_do = {{ factor = 1 modifier = {{ factor = 0 has_country_flag = pact_qzk_jammed }} }}
		complete_effect = {{ {view(0.5)} custom_effect_tooltip = pact_qzk_jam_tt hidden_effect = {{ QZK = {{ add_timed_idea = {{ idea = pact_qzk_i_quiet days = 90 }} set_country_flag = {{ flag = pact_qzk_rest value = 1 days = 60 }} }} if = {{ limit = {{ has_country_flag = pact_qzk_jammed }} {EV(50,8)} }} else = {{ set_country_flag = {{ flag = pact_qzk_jammed value = 1 days = 365 }} }} }} }}
''')
N.loc('pact_qzk_jam_tt','Захар получит дух «Тишина в эфире» на §Y90 дней§!: слабее пехота и хуже строй.')
N.dec(CC,'donate','Донат Захару: [FROM.GetNameDef]','Следующий набег поедет туда, куда попросишь. §RЗахар читает донаты вслух, вместе с подписью.§!','generic_prepare_civil_war',f'''		allowed = {{ pact_big = yes }}
		targets = {{ QIM QDV QDN QAD QMD }}
		target_trigger = {{ FROM = {{ exists = yes is_subject = no NOT = {{ tag = ROOT }} }} }}
		visible = {{ {ALIVE} QZK = {{ has_country_flag = pact_qzk_raids_on }} NOT = {{ is_in_faction_with = FROM }} }}
		available = {{ has_equipment = {{ infantry_equipment > 1499 }} NOT = {{ has_war_with = QZK }} QZK = {{ NOT = {{ has_variable = pact_qzk_order }} }} }}
		cost = 50
		days_re_enable = 180
		ai_will_do = {{ factor = 0 }}
		complete_effect = {{ add_equipment_to_stockpile = {{ type = infantry_equipment amount = -1500 }} custom_effect_tooltip = pact_qzk_donate_tt hidden_effect = {{ QZK = {{ add_equipment_to_stockpile = {{ type = infantry_equipment amount = 1500 producer = ROOT }} set_variable = {{ pact_qzk_order = FROM }} set_variable = {{ pact_qzk_donor = ROOT }} }} FROM = {{ {EV(51,6)} }} }} {view(1.5)} }}
''')
N.loc('pact_qzk_donate_tt','Следующий набег приедет к [FROM.GetNameDef].')
N.dec(CC,'guard','Береговая стража','Сторожа с фонарём, собакой и списком тех, кто умеет играть на баяне. Полгода для отпора хватит на дивизию меньше.','border_war',f'''		allowed = {{ pact_big = yes }}
		visible = {{ {ALIVE} QZK = {{ has_country_flag = pact_qzk_raids_on }} }}
		available = {{ has_equipment = {{ infantry_equipment > 999 }} NOT = {{ has_country_flag = pact_qzk_guard }} }}
		cost = 40
		days_re_enable = 200
		ai_will_do = {{ factor = 2 }}
		complete_effect = {{ add_equipment_to_stockpile = {{ type = infantry_equipment amount = -1000 }} custom_effect_tooltip = pact_qzk_guard_tt hidden_effect = {{ set_country_flag = {{ flag = pact_qzk_guard value = 1 days = 200 }} }} }}
''')
N.loc('pact_qzk_guard_tt','§Y200 дней§! набег отбивается на дивизию меньшим гарнизоном.')
N.dec(CC,'voice','Переслать чужое голосовое','Захар ненавидит Нурасыла, Нурасыл не помнит, кто такой Захар. Поможем им познакомиться. Оба потеряют людей и полгода будут зализывать синяки.','generic_political_discourse',f'''		allowed = {{ pact_big = yes }}
		visible = {{ {ALIVE} QNR = {{ exists = yes is_subject = no }} }}
		available = {{ date > 1936.6.1 NOT = {{ has_global_flag = pact_qzk_voiced }} NOT = {{ QZK = {{ has_war_with = QNR }} }} }}
		cost = 80
		days_re_enable = 400
		ai_will_do = {{ factor = 1 }}
		complete_effect = {{ custom_effect_tooltip = pact_qzk_voice_tt hidden_effect = {{ set_global_flag = {{ flag = pact_qzk_voiced value = 1 days = 365 }} QZK = {{ multiply_variable = {{ pact_viewers = 0.7 }} pact_qzk_level = yes add_timed_idea = {{ idea = pact_qzk_i_fight days = 180 }} add_manpower = -25000 add_equipment_to_stockpile = {{ type = infantry_equipment amount = -4000 }} }} QNR = {{ add_to_variable = {{ pact_banners = -3 }} pact_qnr_level = yes add_timed_idea = {{ idea = pact_qzk_i_fight days = 180 }} add_manpower = -25000 add_equipment_to_stockpile = {{ type = infantry_equipment amount = -4000 }} }} random_list = {{ 50 = {{ {EV(52,20)} }} 50 = {{ }} }} }} }}
''')
N.loc('pact_qzk_voice_tt','Захар и Нурасыл получат дух «Подрались из-за голосового» на §Y180 дней§!. Орда потеряет 3 знамени, Захар треть зрителей. §RПоловина шансов, что узнают, кто переслал.§! Не чаще раза в год на всех.')
# ---------- статус ----------
N.text('GetStreamState',[('exists = no','Эфир окончен. В тайге тихо.'),('is_subject = yes','Стримит под присмотром: [QZK.OVERLORD.GetNameDef].'),
 ('has_idea = pact_qzk_i_quiet','Интернета нет. Зрителей: [?QZK.pact_viewers|0].'),
 ('has_country_flag = pact_qzk_bigcoming','§RЛадьи грузятся.§! Большой набег: [?QZK.pact_big_target.GetNameDef]. Зрителей: [?QZK.pact_viewers|0].'),
 ('has_variable = pact_qzk_order','Следующий набег: §R[?QZK.pact_qzk_order.GetNameDef]§!. Зрителей: [?QZK.pact_viewers|0].'),
 ('has_country_flag = pact_qzk_raids_on','Выбирает, к кому ехать. Зрителей: [?QZK.pact_viewers|0].'),
 ('','Пока только стримит. Зрителей: [?QZK.pact_viewers|0].')])
# ---------- условия ----------
rows=' '.join(f'AND = {{ check_variable = {{ pact_raid_need < {n+1} }} check_variable = {{ pact_raid_need > {n-1} }} var:pact_raid_state = {{ is_controlled_by = PREV PREV = {{ divisions_in_state = {{ state = PREV size > {n-1} }} }} }} }}' for n in range(1,7))
N.T=f'''# Хватает ли гарнизона против набега. Скоуп: игрок
pact_qzk_held = {{ OR = {{ {rows} }} }}
# Стоят ли варвары на его земле. Скоуп: игрок
pact_qzk_on_land = {{ any_owned_state = {{ OR = {{ is_controlled_by = QZK QZK = {{ divisions_in_state = {{ state = PREV size > 0 }} }} }} }} }}
# К кому можно ехать. Скоуп: игрок
pact_qzk_prey = {{ pact_big = yes pact_mail_ok = yes NOT = {{ has_war_with = QZK }} NOT = {{ is_in_faction_with = QZK }} NOT = {{ has_country_flag = pact_qzk_friend }} NOT = {{ has_active_mission = pact_qzk_raid_m }} }}
'''
# ---------- эффекты ----------
names=[w[0] for w in W]; th=[0,100,1000,10000,100000,1000000]; lv=''
for i,k in enumerate(names):
    lo=f'check_variable = {{ pact_viewers > {th[i]-1} }}' if i else ''; hi=f' check_variable = {{ pact_viewers < {th[i+1]} }}' if i<5 else ''
    first=f' if = {{ limit = {{ NOT = {{ has_country_flag = pact_qzk_was_{i} }} }} set_country_flag = pact_qzk_was_{i} capital_scope = {{ {unit("Фанатская дружина",1+i//2+i%2,0.4)} }}'+(' news_event = { id = pact_qzk.73 }' if i==5 else '')+' }' if i else ''
    lv+=f'\tif = {{ limit = {{ {lo}{hi} NOT = {{ has_idea = pact_qzk_i_{k} }} }} '+' '.join(f'remove_ideas = pact_qzk_i_{q}' for q in names if q!=k)+f' add_ideas = pact_qzk_i_{k}{first} }}\n'
PICK=lambda who:f'{who} = {{ pact_qzk_pick_state = yes pact_qzk_count_need = yes pact_mail = yes set_country_flag = {{ flag = pact_qzk_was value = 1 days = 100 }} {EV(10)} }}'
N.S.append(f'''pact_qzk_start = {{
	set_variable = {{ pact_viewers = 4 }}
	set_variable = {{ pact_raids = 0 }}
	add_ideas = pact_qzk_i_crowd_1
	{' '.join(RAIL(268,x) for x in(139,163,199,51))}
	{tpl('Фанатская дружина',[('infantry',9),('artillery_brigade',1)],['engineer','artillery','recon'])}
}}
# Большой чат растёт медленнее: иначе миллион набирался к середине 1937
pact_qzk_grow = {{
	if = {{ limit = {{ check_variable = {{ pact_viewers > 999 }} }} subtract_from_temp_variable = {{ pact_grow = 1 }} multiply_temp_variable = {{ pact_grow = 0.6 }} add_to_temp_variable = {{ pact_grow = 1 }} }}
	if = {{ limit = {{ check_variable = {{ pact_viewers > 9999 }} }} subtract_from_temp_variable = {{ pact_grow = 1 }} multiply_temp_variable = {{ pact_grow = 0.6 }} add_to_temp_variable = {{ pact_grow = 1 }} }}
	if = {{ limit = {{ check_variable = {{ pact_viewers > 99999 }} }} subtract_from_temp_variable = {{ pact_grow = 1 }} multiply_temp_variable = {{ pact_grow = 0.6 }} add_to_temp_variable = {{ pact_grow = 1 }} }}
	multiply_variable = {{ pact_viewers = pact_grow }}
	pact_qzk_level = yes
}}
# Дух зависит от числа зрителей
pact_qzk_level = {{
	clamp_variable = {{ var = pact_viewers min = 1 max = 2000000 }}
	round_variable = pact_viewers
{lv}}}
# Скоуп: игрок. Куда едут: сначала берег и граница с заводами, потом просто берег, потом что найдут
pact_qzk_pick_state = {{
	clear_variable = pact_raid_state
	random_owned_controlled_state = {{ limit = {{ is_core_of = PREV is_capital = no OR = {{ is_coastal = yes any_neighbor_state = {{ is_controlled_by = QZK }} }} OR = {{ arms_factory > 0 industrial_complex > 0 dockyard > 0 }} }} PREV = {{ set_variable = {{ pact_raid_state = PREV }} }} }}
	if = {{ limit = {{ NOT = {{ has_variable = pact_raid_state }} }} random_owned_controlled_state = {{ limit = {{ is_core_of = PREV is_capital = no OR = {{ is_coastal = yes any_neighbor_state = {{ is_controlled_by = QZK }} }} }} PREV = {{ set_variable = {{ pact_raid_state = PREV }} }} }} }}
	if = {{ limit = {{ NOT = {{ has_variable = pact_raid_state }} }} random_owned_controlled_state = {{ PREV = {{ set_variable = {{ pact_raid_state = PREV }} }} }} }}
}}
# Скоуп: игрок. Сколько дивизий нужно для отпора
pact_qzk_count_need = {{
	set_variable = {{ pact_raid_need = 2 }}
	if = {{ limit = {{ QZK = {{ check_variable = {{ pact_viewers > 999 }} }} }} add_to_variable = {{ pact_raid_need = 1 }} }}
	if = {{ limit = {{ QZK = {{ check_variable = {{ pact_viewers > 99999 }} }} }} add_to_variable = {{ pact_raid_need = 1 }} }}
	if = {{ limit = {{ QZK = {{ has_country_flag = pact_qzk_fog }} }} add_to_variable = {{ pact_raid_need = 1 }} }}
	if = {{ limit = {{ has_country_flag = pact_qzk_guard }} add_to_variable = {{ pact_raid_need = -1 }} }}
}}
# Скоуп: игрок. Последний день задания
pact_qzk_raid_end = {{
	QZK = {{ add_to_variable = {{ pact_raids = 1 }} }}
	if = {{
		limit = {{ NOT = {{ QZK = {{ exists = yes is_subject = no }} }} }}
	}}
	else_if = {{
		limit = {{ pact_qzk_held = yes }}
		QZK = {{ multiply_variable = {{ pact_viewers = 0.6 }} pact_qzk_level = yes add_manpower = -5000 add_equipment_to_stockpile = {{ type = infantry_equipment amount = -1500 }} }}
		{EV(11)}
	}}
	else = {{
		var:pact_raid_state = {{
			damage_building = {{ type = arms_factory damage = 2 }}
			damage_building = {{ type = industrial_complex damage = 2 }}
			damage_building = {{ type = dockyard damage = 1 }}
			damage_building = {{ type = infrastructure damage = 2 }}
		}}
		add_equipment_to_stockpile = {{ type = infantry_equipment amount = -2000 }}
		add_equipment_to_stockpile = {{ type = support_equipment amount = -100 }}
		if = {{ limit = {{ QZK = {{ has_country_flag = pact_qzk_maps }} }} add_equipment_to_stockpile = {{ type = infantry_equipment amount = -1500 }} add_equipment_to_stockpile = {{ type = artillery_equipment amount = -60 }} }}
		add_war_support = -0.03
		QZK = {{ set_temp_variable = {{ pact_grow = 2 }} pact_qzk_grow = yes add_equipment_to_stockpile = {{ type = infantry_equipment amount = 2500 producer = ROOT }} army_experience = 10 }}
		every_other_country = {{ limit = {{ has_country_flag = pact_qzk_friend }} add_equipment_to_stockpile = {{ type = infantry_equipment amount = 400 }} add_political_power = 15 }}
		{EV(12)}
	}}
}}
# Раз в неделю: скука, набеги, большой набег
pact_qzk_week = {{
	if = {{ limit = {{ NOT = {{ has_country_flag = pact_qzk_moon }} }} set_country_flag = {{ flag = pact_qzk_moon value = 1 days = 30 }}
		if = {{ limit = {{ OR = {{ has_war = yes has_completed_focus = pact_qzk_forever }} }} set_temp_variable = {{ pact_grow = 1.12 }} pact_qzk_grow = yes }}
		else = {{ multiply_variable = {{ pact_viewers = 0.95 }} }}
		pact_qzk_level = yes
	}}
	if = {{
		limit = {{ has_country_flag = pact_qzk_raids_on is_subject = no NOT = {{ has_country_flag = pact_qzk_rest }} }}
		set_country_flag = {{ flag = pact_qzk_rest value = 1 days = 45 }}
		if = {{ limit = {{ has_country_flag = pact_qzk_often }} set_country_flag = {{ flag = pact_qzk_rest value = 1 days = 30 }} }}
		if = {{ limit = {{ has_variable = pact_qzk_order var:pact_qzk_order = {{ pact_qzk_prey = yes }} }} {PICK('var:pact_qzk_order')} clear_variable = pact_qzk_order }}
		else_if = {{ limit = {{ any_other_country = {{ pact_qzk_prey = yes NOT = {{ has_country_flag = pact_qzk_was }} }} }} {PICK('random_other_country').replace('random_other_country = { ','random_other_country = { limit = { pact_qzk_prey = yes NOT = { has_country_flag = pact_qzk_was } } ',1)} }}
		else = {{ {PICK('random_other_country').replace('random_other_country = { ','random_other_country = { limit = { pact_qzk_prey = yes } ',1)} }}
	}}
	if = {{ limit = {{ has_variable = pact_qzk_order NOT = {{ var:pact_qzk_order = {{ exists = yes is_subject = no NOT = {{ has_war_with = QZK }} }} }} }} clear_variable = pact_qzk_order }}
	# большой набег
	if = {{
		limit = {{ has_country_flag = pact_qzk_bigs_on is_ai = yes has_war = no is_subject = no num_divisions > 45 check_variable = {{ pact_viewers > 4999 }} NOT = {{ has_country_flag = pact_qzk_bigrest }} NOT = {{ has_country_flag = pact_qzk_bigcoming }} NOT = {{ has_country_flag = pact_qzk_ready_school }} NOT = {{ has_country_flag = pact_qzk_ready_lab }} NOT = {{ has_country_flag = pact_qzk_ready_math }} }}
		if = {{ limit = {{ any_other_country = {{ pact_qzk_prey = yes pact_can_hit = yes has_war = yes NOT = {{ has_country_flag = pact_qzk_bigwas }} }} }} random_other_country = {{ limit = {{ pact_qzk_prey = yes pact_can_hit = yes has_war = yes NOT = {{ has_country_flag = pact_qzk_bigwas }} }} pact_qzk_big_call = yes }} }}
		else_if = {{ limit = {{ any_other_country = {{ pact_qzk_prey = yes pact_can_hit = yes NOT = {{ has_country_flag = pact_qzk_bigwas }} }} }} random_other_country = {{ limit = {{ pact_qzk_prey = yes pact_can_hit = yes NOT = {{ has_country_flag = pact_qzk_bigwas }} }} pact_qzk_big_call = yes }} }}
	}}
	# большой набег: вторая смена, развязка, уборка
	if = {{
		limit = {{ has_country_flag = pact_qzk_bigwar has_variable = pact_big_target }}
		if = {{
			limit = {{ NOT = {{ var:pact_big_target = {{ has_war_with = QZK }} }} }}
			clr_country_flag = pact_qzk_bigwar clr_country_flag = pact_qzk_second clr_country_flag = pact_qzk_bigask clear_variable = pact_big_target
			if = {{ limit = {{ has_idea = pact_qzk_i_land }} remove_ideas = pact_qzk_i_land }}
		}}
		else_if = {{
			limit = {{ NOT = {{ has_country_flag = pact_qzk_bigask }} OR = {{ has_country_flag = {{ flag = pact_qzk_bigwar days > 74 }} AND = {{ has_country_flag = {{ flag = pact_qzk_bigwar days > 20 }} var:pact_big_target = {{ surrender_progress > 0.35 }} }} }} }}
			set_country_flag = {{ flag = pact_qzk_bigask value = 1 days = 75 }}
			var:pact_big_target = {{ if = {{ limit = {{ pact_qzk_on_land = yes }} {EV(33)} }} else = {{ {EV(32)} }} }}
		}}
		else_if = {{
			limit = {{ has_country_flag = {{ flag = pact_qzk_bigwar days > 24 }} NOT = {{ has_country_flag = pact_qzk_second }} var:pact_big_target = {{ pact_qzk_on_land = yes }} }}
			set_country_flag = pact_qzk_second
			var:pact_big_target = {{
				if = {{ limit = {{ any_owned_state = {{ is_controlled_by = QZK is_coastal = yes }} }} random_owned_state = {{ limit = {{ is_controlled_by = QZK is_coastal = yes }} {unit('Фанатская дружина',4,0.6,'QZK',True)} }} }}
				else = {{ var:pact_raid_state = {{ {unit('Фанатская дружина',4,0.6,'QZK',True)} }} }}
			}}
		}}
	}}
}}
# Скоуп: цель большого набега
pact_qzk_big_call = {{
	pact_mail = yes pact_qzk_pick_state = yes pact_qzk_count_need = yes
	add_to_variable = {{ pact_raid_need = 2 }} clamp_variable = {{ var = pact_raid_need min = 1 max = 6 }}
	set_country_flag = {{ flag = pact_qzk_bigwas value = 1 days = 700 }}
	QZK = {{ set_variable = {{ pact_big_target = PREV }} set_country_flag = pact_qzk_bigcoming set_country_flag = {{ flag = pact_qzk_bigrest value = 1 days = 230 }} }}
	{EV(30)}
}}
pact_qzk_daily = {{
	if = {{ limit = {{ is_ai = yes has_war = no is_subject = no }} pact_qzk_ai_war = yes }}
	if = {{ limit = {{ has_country_flag = {{ flag = pact_qzk_bigcoming days > 21 }} }} pact_qzk_big_go = yes }}
	if = {{ limit = {{ has_war_with = QOT has_country_flag = pact_qzk_dojo }} pact_qzk_dojo_end = yes }}
}}
pact_qzk_big_go = {{
	clr_country_flag = pact_qzk_bigcoming
	if = {{
		limit = {{ var:pact_big_target = {{ pact_can_hit = yes }} }}
		set_country_flag = pact_qzk_bigwar
		add_timed_idea = {{ idea = pact_qzk_i_raid days = 75 }}
		add_timed_idea = {{ idea = pact_qzk_i_land days = 75 }}
		var:pact_big_target = {{
			if = {{ limit = {{ pact_qzk_held = yes }} set_country_flag = {{ flag = pact_qzk_port_held value = 1 days = 60 }} }}
			else = {{ clr_country_flag = pact_qzk_port_held }}
			QZK = {{ declare_war_on = {{ target = PREV type = annex_everything }} }}
			if = {{ limit = {{ NOT = {{ has_country_flag = pact_qzk_port_held }} }} var:pact_raid_state = {{ set_state_controller_to = QZK }} }}
			# чем больше чат, тем больше ладей
			if = {{ limit = {{ QZK = {{ check_variable = {{ pact_viewers > 99999 }} }} }} var:pact_raid_state = {{ {unit('Фанатская дружина',11,0.6,'QZK',True)} }} }}
			else_if = {{ limit = {{ QZK = {{ check_variable = {{ pact_viewers > 9999 }} }} }} var:pact_raid_state = {{ {unit('Фанатская дружина',9,0.6,'QZK',True)} }} }}
			else = {{ var:pact_raid_state = {{ {unit('Фанатская дружина',7,0.6,'QZK',True)} }} }}
			{EV(31)}
		}}
		set_temp_variable = {{ pact_grow = 1.5 }} pact_qzk_grow = yes
	}}
}}
# Скоуп: игрок. Что варвары увозят, если их не сбросили
pact_qzk_loot = {{
	set_temp_variable = {{ pact_took = 0 }}
	every_owned_state = {{
		limit = {{ OR = {{ is_controlled_by = QZK QZK = {{ divisions_in_state = {{ state = PREV size > 0 }} }} }} OR = {{ arms_factory > 0 industrial_complex > 0 }} }}
		if = {{ limit = {{ check_variable = {{ pact_took < 4 }} arms_factory > 0 }} remove_building = {{ type = arms_factory level = 1 }} add_to_temp_variable = {{ pact_took = 1 }} }}
		else_if = {{ limit = {{ check_variable = {{ pact_took < 4 }} }} remove_building = {{ type = industrial_complex level = 1 }} add_to_temp_variable = {{ pact_took = 1 }} }}
	}}
	add_equipment_to_stockpile = {{ type = infantry_equipment amount = -5000 }}
	add_equipment_to_stockpile = {{ type = support_equipment amount = -200 }}
	add_stability = -0.05
	QZK = {{
		add_equipment_to_stockpile = {{ type = infantry_equipment amount = 5000 producer = ROOT }}
		set_temp_variable = {{ pact_grow = 1.6 }} pact_qzk_grow = yes
		random_owned_controlled_state = {{ limit = {{ is_core_of = PREV }} add_extra_state_shared_building_slots = 2 add_building_construction = {{ type = arms_factory level = 2 instant_build = yes }} }}
	}}
}}
# ===== Войны по плану =====
pact_qzk_ai_war = {{
	if = {{
		limit = {{ has_country_flag = {{ flag = pact_qzk_ready_dojo days > 14 }} QOT = {{ pact_can_hit = yes }} }}
		clr_country_flag = pact_qzk_ready_dojo set_country_flag = pact_qzk_dojo
		add_timed_idea = {{ idea = pact_qzk_i_raid days = 100 }}
		139 = {{ {unit('Дружина Кедра',3,0.6)} }}
		declare_war_on = {{ target = QOT type = take_claimed_state generator = {{ 137 179 150 211 }} }}
		179 = {{ if = {{ limit = {{ is_owned_by = QOT }} {unit('Дружина Кедра',3,0.6,'QZK',True)} }} }}
		news_event = {{ id = pact_qzk.70 }}
	}}
	else_if = {{
		limit = {{ has_country_flag = {{ flag = pact_qzk_ready_school days > 20 }} QNS = {{ pact_can_hit = yes }} num_divisions > 45 }}
		clr_country_flag = pact_qzk_ready_school
		add_timed_idea = {{ idea = pact_qzk_i_raid days = 100 }}
		206 = {{ {unit('Дружина Кедра',4,0.6)} }}
		declare_war_on = {{ target = QNS type = annex_everything }}
	}}
	else_if = {{
		limit = {{ has_country_flag = {{ flag = pact_qzk_ready_lab days > 20 }} QTS = {{ pact_can_hit = yes }} num_divisions > 45 }}
		clr_country_flag = pact_qzk_ready_lab
		add_timed_idea = {{ idea = pact_qzk_i_raid days = 100 }}
		declare_war_on = {{ target = QTS type = annex_everything }}
	}}
	else_if = {{
		limit = {{ has_country_flag = {{ flag = pact_qzk_ready_math days > 45 }} QDV = {{ pact_can_hit = yes is_neighbor_of = QZK }} }}
		clr_country_flag = pact_qzk_ready_math
		add_timed_idea = {{ idea = pact_qzk_i_raid days = 100 }}
		declare_war_on = {{ target = QDV type = annex_everything }}
	}}
	else_if = {{
		limit = {{ has_country_flag = {{ flag = pact_qzk_ready_nurik days > 20 }} QNR = {{ pact_can_hit = yes is_neighbor_of = QZK }} }}
		clr_country_flag = pact_qzk_ready_nurik
		declare_war_on = {{ target = QNR type = annex_everything }}
		news_event = {{ id = pact_qzk.74 }}
	}}
}}
# Чем кончается война с Орденом: четыре любые области Ордена, и он сломан
pact_qzk_dojo_end = {{
	set_temp_variable = {{ pact_took = 0 }}
	every_controlled_state = {{ limit = {{ is_owned_by = QOT }} add_to_temp_variable = {{ pact_took = 1 }} }}
	if = {{
		limit = {{ has_country_flag = {{ flag = pact_qzk_dojo days > 45 }} OR = {{ check_variable = {{ pact_took > 3 }} QOT = {{ surrender_progress > 0.45 }} }} }}
		clr_country_flag = pact_qzk_dojo set_country_flag = pact_qzk_dojo_won set_global_flag = pact_order_broken
		every_controlled_state = {{ limit = {{ is_owned_by = QOT is_capital = no }} ROOT = {{ transfer_state = PREV }} }}
		if = {{ limit = {{ 137 = {{ is_owned_by = QOT }} }} transfer_state = 137 }}
		{WP('QOT',700)}
		QOT = {{ add_ideas = pact_qzk_i_broken }}
		remove_ideas = pact_qzk_i_raid
		set_temp_variable = {{ pact_grow = 3 }} pact_qzk_grow = yes
		news_event = {{ id = pact_qzk.71 }}
	}}
	else_if = {{
		limit = {{ has_country_flag = {{ flag = pact_qzk_dojo days > 260 }} }}
		clr_country_flag = pact_qzk_dojo set_country_flag = pact_qzk_dojo_lost
		if = {{ limit = {{ controls_state = 137 137 = {{ is_owned_by = QOT }} }} transfer_state = 137 }}
		{WP('QOT',600)}
		multiply_variable = {{ pact_viewers = 0.5 }} pact_qzk_level = yes
		news_event = {{ id = pact_qzk.72 }}
	}}
}}''')
N.O=f'''	on_startup = {{ effect = {{ QZK = {{ pact_qzk_start = yes }} }} }}
	# если война началась не по сюжету (её объявил живой игрок или сам компьютер), развязка всё равно должна работать
	on_declare_war = {{ effect = {{ if = {{ limit = {{ ROOT = {{ original_tag = QZK NOT = {{ has_country_flag = pact_qzk_dojo }} NOT = {{ has_country_flag = pact_qzk_dojo_won }} NOT = {{ has_country_flag = pact_qzk_dojo_lost }} }} FROM = {{ original_tag = QOT }} }} ROOT = {{ clr_country_flag = pact_qzk_ready_dojo set_country_flag = pact_qzk_dojo  }} }} }} }}
	on_daily_QZK = {{ effect = {{ pact_qzk_daily = yes }} }}
	on_weekly_QZK = {{ effect = {{ pact_qzk_week = yes }} }}
	on_capitulation = {{ effect = {{ if = {{ limit = {{ ROOT = {{ original_tag = QZK }} FROM = {{ exists = yes }} }} FROM = {{ {EV(63,3)} }} }} }} }}
'''
# ---------- компьютер ----------
N.A=plan('pact_qzk_army','original_tag = QZK','always = yes',S1('role_ratio','infantry',95)+S1('equipment_production_factor','infantry',80)+S1('ignore_army_incompetence',None,100))
N.A+=prep('pact_qzk_to_qot','QZK','QOT','has_completed_focus = pact_qzk_council NOT = { has_country_flag = pact_qzk_dojo_won } NOT = { has_country_flag = pact_qzk_dojo_lost }',120)+push('pact_qzk_vs_qot','QZK','QOT',v=300)
N.A+=prep('pact_qzk_to_qns','QZK','QNS','has_country_flag = pact_qzk_ready_school')+push('pact_qzk_vs_qns','QZK','QNS')
N.A+=prep('pact_qzk_to_qts','QZK','QTS','has_country_flag = pact_qzk_ready_lab')+push('pact_qzk_vs_qts','QZK','QTS')
N.A+=prep('pact_qzk_to_qnr','QZK','QNR','has_country_flag = pact_qzk_ready_nurik')+push('pact_qzk_vs_qnr','QZK','QNR')
for t in('QIM','QMD','QAD','QDN','QDV'): N.A+=push(f'pact_qzk_vs_{t.lower()}','QZK',t,v=250,sea=True)
# ---------- порядок фокусов для компьютера ----------
N.order('a','air boats look council ex four fan dojo saw map fog axe pass chat bear felt squad sawmill novosib barnaul river pilik frost grandpa forever nonstop sea debts tower fans ban dual bath express dreams nurik million')
N.order('b','air boats look council ex four fan dojo saw map fog axe pass chat bear felt squad sawmill novosib barnaul river pilik frost grandpa tsar school lab math debts tower fans ban dual bath express dreams nurik crown')
if __name__=='__main__': N.write('air',[('air','К эфиру'),('forever','Стрим или шапка'),('sawmill','Хозяйство')])
