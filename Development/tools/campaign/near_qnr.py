# Нурасыл: орда, голод, тридцать знамён и походы
from near import *
N=Nation('qnr','QNR'); f=N.f; ev=N.ev; EV=N.EV; TECH=N.TECH; to=N.to; WG=N.WG; use=N.use
CAP=329
_tt={}
def once(k,v):
    if k not in _tt: _tt[k]=N.TT(k,v)
    return _tt[k]
def ban(n): return f'{once(f"ban_{n}".replace("-","m"),f"К орде придут новые знамёна: §G{n}§!. Чем их больше, тем сильнее конница." if n>0 else f"Орда потеряет знамёна: §R{-n}§!.")} hidden_effect = {{ QNR = {{ add_to_variable = {{ pact_banners = {n} }} pact_qnr_level = yes }} }}'
def hun(n): return f'{once(f"hun_{n}".replace("-","m"),f"Голод орды вырастет на §R{n}§!. На сотне начнётся поход." if n>0 else f"Голод орды упадёт на §G{-n}§!.")} hidden_effect = {{ QNR = {{ add_to_variable = {{ pact_hunger = {n} }} clamp_variable = {{ var = pact_hunger min = 0 max = 100 }} }} }}'
def TUM(n,state='capital_scope',t='Тумен',xp=0.5):
    black=t!='Тумен'
    return f'{once(f"tum_{n}"+("b" if black else ""),f"Встанут в строй §Gтумены: {n}§!"+(" (Чёрные, лучшие в степи)" if black else "")+".")} hidden_effect = {{ {state} = {{ {unit(t,n,xp)} }} }}'
# ---------- духи ----------
H=[('horde_1','Знамёна у юрты','Восемь родов приехали сразу. Остальные ждут, чем закончится первый поход. На 15, 20, 25 и 30 знамёнах орда станет сильнее.','cavalry_attack_factor = 0.05 army_speed_factor = 0.03'),
('horde_2','Пятнадцать знамён','Пыль от конницы видно раньше, чем саму конницу. Повара просят предупреждать заранее.','cavalry_attack_factor = 0.12 cavalry_defence_factor = 0.05 army_speed_factor = 0.05 conscription_factor = 0.05'),
('horde_3','Двадцать знамён','Соседние хозяйки перестали вывешивать бельё: степь далеко, а пыль уже здесь.','cavalry_attack_factor = 0.18 cavalry_defence_factor = 0.10 army_speed_factor = 0.08 conscription_factor = 0.10 breakthrough_factor = 0.05'),
('horde_4','Двадцать пять знамён','Послы научились кланяться не слезая с коня.','cavalry_attack_factor = 0.25 cavalry_defence_factor = 0.14 army_speed_factor = 0.10 conscription_factor = 0.15 breakthrough_factor = 0.10 army_org_factor = 0.05'),
('horde_5','Тридцать знамён','Все роды под одной рукой. Последний раз такое видели только на ковре.','cavalry_attack_factor = 0.35 cavalry_defence_factor = 0.20 army_speed_factor = 0.12 conscription_factor = 0.20 breakthrough_factor = 0.15 army_org_factor = 0.10 army_attack_factor = 0.08')]
for k,n,d,m in H: N.idea(k,n,d,'manpower_bonus',m+' supply_consumption_factor = -0.20 attrition = -0.10')
N.idea('charge','Степная буря','Первые недели похода. Никто не проснулся, а конница уже во дворе.','volunteer_expedition_bonus','army_speed_factor = 0.18 breakthrough_factor = 0.15 cavalry_attack_factor = 0.15 org_loss_when_moving = -0.30 out_of_supply_factor = -0.40')
N.idea('tired','Кони устали','Хан просит подождать, пока лошади поедят. Потом пока поест хан.','army_problems','army_org_factor = -0.08 army_speed_factor = -0.08 planning_speed = -0.15')
N.idea('hangover','Орда объелась','Кто-то прислал в ставку обоз пирогов. Приказы отдают лёжа, выполняют сидя.','army_problems','army_org_factor = -0.15 cavalry_attack_factor = -0.15 political_power_factor = -0.30')
N.idea('dan','Дань степи','Каждую осень в степь уходит обоз. Возвращаются только телеги.','economic_crisis','industrial_capacity_factory = -0.10 political_power_factor = -0.15 stability_factor = 0.03')
N.idea('votes','Три совета голосуют','На повестке один вопрос: считать ли это нападением. Голоса разделились.','disjointed_gov','army_org_factor = -0.20 army_core_defence_factor = -0.20 army_speed_factor = -0.15 dig_in_speed_factor = -0.30')
N.idea('law','Закон большой степи','Закон короткий: хан прав, коня накорми, чужое верни. Последний пункт пока обсуждают.','manpower_bonus','conscription = 0.015 training_time_army_factor = -0.12')
N.idea('saddle','Спят в седле','Лошади тоже научились спать на ходу. Иногда просыпаются в другом ауле.','morale_bonus','org_loss_when_moving = -0.15 army_morale_factor = 0.10')
N.idea('wolves','Волчья облава','Показать спину, дать погнаться и встретить за холмом. Работает уже тысячу лет.','guerilla_warfare','breakthrough_factor = 0.08 cavalry_attack_factor = 0.08 army_infantry_attack_factor = 0.04')
N.idea('night','Ночной переход','Копыта обматывают войлоком. Больше всего это нравится часовым: выспались.','logistics','land_night_attack = 0.20 army_speed_factor = 0.05 out_of_supply_factor = -0.15')
N.idea('loot','Пушки по дороге','Своих пушек мало. Зато у соседей их полно, и стоят они прямо у дороги.','artillery_regiments','equipment_capture = 0.08 army_artillery_attack_factor = 0.08')
N.idea('tables','Казан на тысячу человек','Поваров в орде больше, чем писарей. Поэтому никто никуда не опаздывает.','supply_lines','consumer_goods_factor = -0.05 supply_consumption_factor = -0.08 stability_factor = 0.04')
N.idea('price','Цена тишины','Тишина в степи подорожала. Спрос растёт, жалоб нет: жаловаться некому.','economic_increase','political_power_gain = 0.25 industrial_capacity_factory = 0.05')
N.idea('rumor','Страх едет впереди коня','Конницы ещё нет, а ворота уже открыты и хлеб нарезан.','morale_bonus','army_attack_factor = 0.05 enemy_army_speed_factor = -0.05 justify_war_goal_time = -0.30')
N.idea('eternal','Вечный поход','Ставку продали, седло купили. Дом теперь там, где распрягли. Голод орды растёт быстрее.','volunteer_expedition_bonus','army_attack_factor = 0.08 conscription = 0.01 stability_factor = -0.06 army_speed_factor = 0.05 training_time_army_factor = -0.10')
N.idea('golden','Золотая ставка','Юрту поставили на фундамент. Старики плакали, бухгалтер танцевал. Голод орды растёт медленнее.','economic_increase','stability_factor = 0.10 industrial_capacity_factory = 0.10 production_speed_buildings_factor = 0.10 army_core_defence_factor = 0.08')
N.idea('toll','Плата за проезд','Через степь можно ехать. Обратно тоже можно, но это другой билет.','economic_increase','political_power_gain = 0.20 trade_opinion_factor = 0.15 production_speed_buildings_factor = 0.08')
N.idea('wind','Орда быстрее слухов','Гонец с плохой новостью обычно приезжает вторым.','volunteer_expedition_bonus','army_speed_factor = 0.08 cavalry_attack_factor = 0.06 initiative_factor = 0.10')
N.idea('last','Последнее знамя поднято','Ковёр с пророчеством повесили на стену. Он оказался картой.','manpower_bonus','army_attack_factor = 0.10 army_org_factor = 0.08 war_support_factor = 0.15 max_surrender_limit_offset = 0.10')
# ---------- фокусы ----------
X=20
f('kurultai',X,0,4,'Собрать курултай','Позвали вождей тридцати родов. Приехали восемь, остальные прислали лошадей извиниться.','focus_generic_public_meetings',ban(2)+' '+EV(1),ai=100)
# поход за походом
f('storm',X,1,4,'Степная буря','Унию предупреждать не стали. Погоду тоже никто не предупреждает.','focus_generic_attack_mongolia',WG('QRS',[316,310,296,269],[316,310,296,269])+' '+TUM(2)+' '+HID('set_country_flag = pact_qnr_ready_1'),'kurultai',ai=300)
f('road',X,2,5,'Дорога через Унию','Раньше тут была граница. Теперь тут самый короткий путь, и на нём уже торгуют пирожками.','focus_generic_improve_roads',INF(316,2)+' '+INF(310,2)+' '+INF(323,1)+' '+ban(1)+' '+XP(20),'storm',N.CT('road','Перекрёсток Трёх Дорог под твоим контролем.','controls_state = 316'),ai=90)
f('envoys',X,4,4,'Послы без подарков','Мадияру везут пустую пиалу и письмо на четырёх страницах. Читать он будет долго, а собрались мы совсем не к нему.','focus_generic_whispers',N.TT('envoys','Послы нагрубят §YМадияру§!, и он будет ждать орду у себя. Готовить войну с §YАрманом§! станет проще.')+' '+HID('set_country_flag = pact_qnr_ruse')+' '+to('QMD',10)+' '+XP(15),'road','date > 1936.9.15',ai=120)
f('false',X,5,5,'Ложный след','Следы ведут к Мадияру. Их рисовали всей сотней, старались.','focus_generic_infiltration',WG('QAR',[413,383,365,354],[413,383,365,354])+' '+TUM(2)+' '+HID('set_country_flag = pact_qnr_ready_2'),'envoys','date > 1936.10.1',ai=200)
f('draw',X,6,5,'Ничья на двоих','Арман сказал, что победил он. Хан сказал то же самое. Писарь записал обоих и попросил отпуск.','goal_generic_forceful_treaty',ban(2)+' '+TECH('mountaineers_tech',1,1.0,'draw')+' '+FORT(389,3)+' '+XP(25),'false',N.CT('draw','Второй поход закончен.','has_country_flag = pact_qnr_two_done'),ai=90)
f('lion',X,7,5,'Ко льву со спины','Лев на гербе смотрит на Адама. Хан обошёл герб и посмотрел сзади.','focus_generic_total_war',WG('QMK',[302,318,332,333],[302,318,332,333])+' '+TUM(3,'310')+' '+HID('set_country_flag = pact_qnr_ready_3'),'draw',N.CT('lion','Сарыарка под твоим контролем: через неё выходят к Максиму.','controls_state = 310')+' date > 1937.9.1',ai=200)
f('horizon',X,8,5,'Дальше только горизонт','Карта кончилась. Хан перевернул её и велел ехать дальше.','focus_generic_the_giant_wakes',N.TT('horizon','§RВеликая охота.§! Когда голод дойдёт до сотни, орда сама выберет, на кого идти. Кто не платит, тот первый.')+' '+HID('set_country_flag = pact_qnr_hunting')+' '+ban(2)+' '+hun(60),'false','OR = { has_country_flag = pact_qnr_two_done date > 1937.6.1 }',ai=120)
f('thirty',X,10,6,'Тридцатое знамя','Последний род приехал и спросил, не опоздал ли. Ему показали на горизонт.','focus_generic_red_flags',ban(6)+' '+use('last')+' '+TUM(4,t='Чёрный Тумен',xp=0.7),'horizon pasture|silk',N.CT('thirty','Знамён хотя бы §Y20§!. Сейчас: [?QNR.pact_banners|Y0].','check_variable = { pact_banners > 19 }'),ai=100)
# вечный поход или золотая ставка
f('eternal',X-4,3,5,'Вечный поход','Хан продал ставку и купил седло. Дом теперь там, где распрягли.','focus_generic_expropriate_industrialist',use('eternal')+' '+TUM(2)+' '+hun(10),'road',ai=22,ex='golden')
f('walls',X-5,4,5,'Стены для тех, кто боится','Крепости разобрали на печки. Зимой это оценили даже часовые.','focus_generic_crush_the_military',EQ('infantry_equipment',4000)+' '+EQ('artillery_equipment',150)+' '+MIL(CAP,2)+' '+ban(1),'eternal',ai=20)
f('tenk',X-3,4,5,'Тьма значит десять тысяч','Писарь считал до десяти тысяч и заснул на девятой. Записал «тьма».','focus_generic_manpower',MAN(80000)+' '+N.TT('tenk','Орда сможет держать на §Y12 дивизий§! больше.')+' '+HID('add_to_variable = { pact_cap = 12 } add_to_variable = { pact_base = 6 }')+' '+EQ('infantry_equipment',5000),'eternal',ai=25)
f('pasture',X-4,5,6,'Весь мир пастбище','Ученики Ордена сеют рис. Лошади оценили.','focus_generic_subjugation',WG('QOT',[276,260,305],[276,260,305])+' add_war_support = 0.10 '+ban(3)+' '+HID('set_country_flag = pact_qnr_ready_4'),'walls tenk','date > 1937.6.1',ai=30)
f('golden',X+4,3,5,'Золотая ставка','Первый дом без колёс. Соседи приходили потрогать стену.','focus_generic_monarchy_2',use('golden')+' '+CIV(CAP,2)+' '+hun(-20),'road',ai=12,ex='eternal')
f('toll',X+3,4,5,'Плата за проезд','Шлагбаум сделали из копья. Платят охотно: рядом стоит тот, чьё это копьё.','focus_generic_price_controls',use('toll')+' '+CIV(326,1)+' '+PP(80),'golden',ai=20)
f('vassal',X+5,4,5,'Уния кланяется вовремя','Три совета спорили, кто поклонится первым. Хан сказал: вместе.','focus_generic_reinforcing_the_supply_network',N.TT('vassal','Уния станет §Yзависимой от хана§! и отдаст ему своих солдат.')+' '+HID('if = { limit = { QRS = { exists = yes is_subject = no NOT = { has_war_with = ROOT } is_in_faction = no } } puppet = QRS }')+' '+ban(2),'golden',N.CT('vassal','Первый поход закончен, а Уния ещё жива и ни с кем не в союзе.','has_country_flag = pact_qnr_one_done QRS = { exists = yes is_subject = no is_in_faction = no }'),ai=25)
f('silk',X+4,5,6,'Караван длиннее дороги','Первый верблюд уже продал шёлк, а последний ещё не вышел.','focus_RAJ_the_silk_road',CIV(CAP,2)+' '+MIL(289,2)+' '+PP(150)+' '+TECH('industry',2,1.0,'silk')+' '+ban(3),'toll vassal|toll',ai=30)
# войско
f('rifles',X-9,1,4,'Лук, винтовка и упрямство','Спорили, что надёжнее. Винтовка выиграла, лук обиделся и попал в спорившего.','goal_generic_small_arms',TECH('infantry_weapons',2,1.0,'rifles')+' '+EQ('infantry_equipment',3000),'kurultai',ai=70)
f('saddle',X-11,2,4,'Спать в седле','Конь идёт, всадник спит. Главное не перепутать.','goal_generic_cavalry',use('saddle')+' '+XP(15),'rifles',ai=40)
f('wolves',X-7,2,5,'Волчья облава','Отступаем красиво, громко и ровно до того холма.','goal_generic_wolf_pack',use('wolves')+' '+XP(25),'rifles',ai=60)
f('bunchuk',X-9,3,5,'Чёрный бунчук','Конский хвост на древке. Врагу хватает хвоста, дальше можно не ехать.','focus_generic_horse_studs',TUM(3,t='Чёрный Тумен',xp=0.7)+' '+ban(1),'saddle wolves',ai=70)
f('night',X-11,4,5,'Ночной переход','Копыта обмотали войлоком. Храпит только хан, но его боятся разбудить.','focus_SIA_night_time_training',use('night')+' '+TECH('support_tech',1,1.0,'night'),'bunchuk',ai=35)
f('cannons',X-7,4,5,'Пушки возьмём по дороге','Свои пушки тяжёлые. Чужие почему-то всегда стоят по пути.','goal_generic_army_artillery2',use('loot')+' '+EQ('artillery_equipment',250)+' '+TECH('artillery',2,1.0,'cannons'),'bunchuk',ai=50)
f('iron',X-9,5,5,'Железные кони едят керосин','Табунщик час искал у грузовика уши. Потом погладил фару.','focus_generic_truck','if = { limit = { has_tech = motorised_infantry } '+EQ('motorized_equipment',500)+' } else = { '+EQ('support_equipment',300)+' } '+TECH('motorized_equipment',1,1.0,'iron')+' '+RES('oil',12,CAP),'night cannons',ai=30)
f('smith',X-11,6,5,'Кузница в обозе','Подкову куют на ходу. Лошадь терпит, кузнец ругается.','focus_generic_military_industry',MIL(CAP,1)+' '+MIL(289,1)+' '+MIL(326,1)+' '+EQ('infantry_equipment',3000),'iron',ai=60)
f('wind',X-7,6,5,'Орда быстрее слухов','Плохая новость доехала до столицы второй. Первой доехала орда.','focus_ITA_cavalry_charge',use('wind')+' '+TUM(3),'iron',ai=60)
# аулы и пир
f('feast',X-16,1,4,'Пир на три дня','Обед начался в понедельник. К четвергу выяснилось, что это был завтрак.','focus_generic_happy_cheer','add_stability = 0.08 '+ban(1)+' '+hun(8)+' '+EV(2),'kurultai',ai=60)
f('cauldron',X-18,2,5,'Казан на тысячу человек','Перевернули старый купол и поставили на огонь. Архитектор ушёл пешком.','focus_generic_modernize_agriculture_2',use('tables')+' '+CIV(CAP,1)+' '+MAN(15000),'feast',ai=60)
f('oil',X-14,2,5,'Чёрная вода под юртой','Копали колодец. Лошади пить отказались, зато трактор повеселел.','goal_generic_oil_refinery',RES('oil',24,477)+' '+RES('oil',12,CAP)+' '+CIV(477,1),'feast',ai=40)
f('circle',X-16,3,4,'Круг Пяти Пиал','Пять самых близких людей хана. Они его любят, но ужинать просят отдельно.','focus_generic_advisors',EV(3)+' '+use('law'),'cauldron oil',ai=60)
f('smoke',X-18,4,5,'Дым над степью','Раньше по дыму находили аул. Теперь по дыму находят смену.','goal_generic_construct_mil_factory',MIL(289,2)+' '+MIL(326,1),'circle',ai=70)
f('mail',X-14,4,5,'Конная почта','Письмо доходит за два дня. Ответ за один: обратно под гору.','goal_generic_construct_infrastructure',' '.join(INF(s,2) for s in(CAP,325,323,389,291))+' '+TECH('electronics',1,1.0,'mail'),'circle',ai=35)
f('herdschool',X-16,5,5,'Школа при табуне','Уроки идут, пока идёт табун. Кто отстал, тот остался на второй год.','focus_generic_education','add_research_slot = 1 '+TECH('industry',2,1.0,'school'),'smoke mail',ai=60)
f('barge',X-18,6,5,'Кони на барже','Тумен посадили на баржу. Баржа легла на бок, тумен тоже.','focus_generic_naval_invasion',DOCK(CAP,2)+' add_equipment_to_stockpile = { type = convoy amount = 60 producer = ROOT } '+TECH('naval_equipment',1,1.0,'barge')+' '+COAST(CAP,2),'herdschool',ai=20)
f('store',X-14,6,5,'Запас на один пир','Кладовая на полгода похода. Или на один ужин, если приедет хан.','focus_generic_supply_line',MIL(326,2)+' '+CIV(325,2)+' '+EQ('support_equipment',300),'herdschool',ai=45)
# дань
f('bowl',X+10,1,4,'Пустая пиала','Послам дали пустую пиалу и велели возвращаться с полной.','focus_generic_diplomatic_treaty',N.TT('bowl','Послы начнут объезжать §Yпятерых правителей§! и просить дань. Кто платит, того орда обходит. Кто грубит, того запоминает.')+' '+PP(60)+' '+ban(1),'kurultai',ai=90)
f('price',X+8,2,5,'Цена тишины','В прошлом году тишина стоила дешевле. Зато и степь тогда шумела меньше.','focus_generic_money_for_equipment',use('price')+' '+N.TT('price','Дань вырастет почти вдвое.'),'bowl',ai=50)
f('hire',X+12,2,4,'Конница в аренду','Сёдла наши, ссоры ваши.','goal_generic_dangerous_deal',N.TT('hire','Любой из пятерых сможет §Rнанять орду§! и направить её на соседа. Решение лежит во вкладке «Опасные соседи».')+' '+PP(60)+' '+EQ('infantry_equipment',1500),'bowl',ai=70)
f('guests',X+10,3,5,'Сыновья в гости','Хан зовёт чужих сыновей погостить. Кормят хорошо, домой не отпускают.','focus_generic_smugglers',N.TT('guests','Два правителя получат приглашение, от которого неловко отказаться.')+' '+HID(f'random_other_country = {{ limit = {{ pact_big = yes pact_mail_ok = yes NOT = {{ has_war_with = ROOT }} }} pact_mail = yes set_country_flag = pact_qnr_guest {EV(44,1)} }} random_other_country = {{ limit = {{ pact_big = yes pact_mail_ok = yes NOT = {{ has_war_with = ROOT }} NOT = {{ has_country_flag = pact_qnr_guest }} }} pact_mail = yes {EV(44,2)} }}')+' '+PP(50),'price hire',ai=35)
f('scales',X+8,4,5,'Весы на базаре','Весы честные. Гиря своя.','focus_generic_british_trade',CIV(323,1)+' '+CIV(CAP,1)+' '+CIV(291,1),'guests',ai=40)
f('rumor',X+12,4,5,'Страх едет впереди коня','Город сдался почтальону. Почтальон до сих пор не знает, что с ним делать.','focus_SIA_the_thunder_at_the_gates',use('rumor')+' '+N.TT('rumor','Натиск в начале похода продлится §Y90 дней§! вместо 60.'),'guests',ai=50)
f('names',X+10,5,6,'Должников помнят по именам','Список короткий. Хан выучил его наизусть, хотя уроки не учил никогда.','focus_generic_the_giant_wakes',N.TT('names','Повод к войне против каждого, кто вернул пиалу пустой.')+' '+HID('if = { limit = { is_ai = no } every_other_country = { limit = { has_country_flag = pact_qnr_marked is_subject = no } ROOT = { create_wargoal = { type = annex_everything target = PREV } } } } else = { add_to_variable = { pact_hunger = 15 } }')+' '+ban(2)+' add_war_support = 0.05','scales rumor','date > 1937.4.1',ai=40)
# ---------- события хана ----------
ev(1,'Первое слово','Восемь вождей сидят у огня и молчат. По обычаю первым говорит самый старый. По новому обычаю первым говорит хан, но у него занят рот.\\n\\nСтарейшина уже встал. Самый младший вождь встал тоже и смотрит так, будто приехал не за разговором.','PRC_generals_flock',[
 ('Пусть скажет старший.','',10,'add_stability = 0.06 '+PP(60)),
 ('Пусть скажет младший.','',14,ban(2)+' '+hun(6))],days=30)
ev(2,'Завтрак продолжается','Пошёл третий день пира. Барашки закончились, начались долги. Соседние роды едут на запах и по дороге записываются в войско.\\n\\nКруг Пяти Пиал просит определиться: либо это праздник, либо уже призыв.','generic_dancing',[
 ('Это призыв. Просто с пловом.','',14,MAN(25000)+' '+hun(5)),
 ('Это праздник. Расходимся.','',8,'add_stability = 0.04 '+hun(-8))],days=30)
ev(3,'Кто сидит справа от хана','Место справа от хана освободилось: прежний советник ушёл кушать домой. Впервые за годы у него получилось поужинать одному.\\n\\nХотят сесть трое. Бабушка-казначей помнит все долги. Старый тысячник помнит все дороги. Повар ничего не помнит, но его слушаются все.','generic_conference',[
 ('Бабушка-казначей.','',10,CIV(CAP,1)+' '+PP(60)),
 ('Старый тысячник.','',14,XP(35)+' '+TECH('support_tech',1,1.0,'elder')),
 ('Повар.','',6,'add_stability = 0.10 '+hun(-10))],days=30)
ev(4,'Конь против карты','Штаб нарисовал поход на карте: прямая линия, стрелка, крестик. Конь хана посмотрел на болото, которое на карте забыли, и сел.\\n\\nШтаб настаивает на линии. Конь настаивает на своём.','SOV_mongolia_cavalry',[
 ('Верить коню.','',12,XP(20)+' '+MAN(8000)),
 ('Верить карте. Коню купить очки.','',10,TECH('electronics',1,1.0,'map')+' '+INF(323,1))],days=30)
ev(5,'Кони у реки','Поход закончился, и орда встала на том берегу. Тысячники делят добычу, а хан делит обед. Обед вышло разделить быстрее.\\n\\nОсталось решить, что делать с новой землёй.','generic_troops_at_rivier_in_iraq',[
 ('Поставить кузницы.','',10,MIL(CAP,1)+' '+MIL(289,1)),
 ('Раздать родам под табуны.','',10,ban(2)),
 ('Оставить как есть и ехать дальше.','',8,hun(15)+' '+XP(25))],days=30)
# ---------- Мадияр: послы ----------
ev(10,'Пустая пиала и очень длинное письмо','Послы хана приехали верхом прямо в зал и не сняли сапоги. Подарок: пустая пиала. Письмо: четыре страницы про то, что пояс у Мадияра белый, а тапочки одинаковые.\\n\\nВ конце приписка: «Скоро приедем смотреть, где у вас тут север».'+GO+'Разведка сомневается. Конница собирается, но следы какие-то слишком ровные.','generic_read_write',[
 ('Всех на границу!','',12,'add_war_support = 0.06 '+PP(-40)+' '+HID('set_country_flag = pact_qnr_fooled')+' every_owned_state = { limit = { is_core_of = ROOT any_neighbor_state = { is_owned_by = QOT } } add_building_construction = { type = bunker level = 1 instant_build = yes province = { all_provinces = yes limit_to_border = yes } } }'),
 ('Вернуть письмо с исправленными ошибками.','',10,PP(50)+' '+hun(6)),
 ('Ничего не делать. Следы нарисованы.','',8,XP(20)+' add_stability = 0.02')],days=30)
ev(11,'Он ушёл к Арману','Орда развернулась за одну ночь и ушла на юг. Письмо, пиала и обещание приехать оказались для отвода глаз.\\n\\nТвои часовые ещё неделю смотрели на пустую степь. Один написал про это стихи.','SOV_mongolia_cavalry',[
 ('Зато граница теперь крепкая.','has_country_flag = pact_qnr_fooled',10,'add_war_support = 0.04 '+EQ('infantry_equipment',1500)),
 ('Я же говорил, что нарисованы.','NOT = { has_country_flag = pact_qnr_fooled }',10,PP(100)+' add_stability = 0.04')],days=30)
# ---------- новости ----------
def news(n,t,d,pic,o): ev(n,t,d,pic,[(o,'',10,'custom_effect_tooltip = pact_near_news_tt')],days=30,news=True,major=True)
news(20,'Степная буря над Унией','Ночью в Унии залаяли собаки. Утром на Перекрёстке Трёх Дорог уже стояли юрты, кипел казан и сидел хан Нурасыл.\\n\\nТри совета Унии собрались голосовать, можно ли это считать войной. Пока голосовали, конница доехала до Сарыарки.','generic_arab_revolt','До нас им далеко. Пока.')
news(21,'Уния заплатила землёй','Поход закончился быстрее, чем совет Унии успел подобрать слово «нападение». Орда забрала восточные земли, а остальным велела каждую осень слать обоз.\\n\\nХан доволен. Говорят, хватит его довольства ненадолго.','generic_sign_treaty1','Пересчитать своих лошадей.')
news(22,'Ложный след','Все ждали орду у Мадияра. Орда пришла к Арману. Шах увидел пыль, закрыл ворота и велел подать чай: осада будет долгой.\\n\\nКочевники впервые встретили тех, кто не собирается убегать.','generic_anglo_iraqi_war_1','Интересно, кто кого.')
news(23,'Ничья у ворот Армана','Полгода орда ходила вокруг стен, а стены смотрели на орду. Обе стороны объявили о победе и разъехались.\\n\\nШах чинит ворота. Хан ищет, у кого стен нет.','generic_sign_treaty3','Проверить свои стены.')
news(24,'Хан зашёл ко льву со спины','Император Максимильян ждал удара с востока, от Адама. Удар пришёл с севера, через Унию, которую никто не спросил.\\n\\nЛев на гербе повернул голову. Художник клянётся, что не трогал его.','soldiers_marching','Это уже серьёзно.')
N.loc('pact_near_news_tt','Соседи воюют. Посмотри на карте, кому это выгодно.')
# ---------- игроки ----------
ev(25,'Беженцы из Унии','На границе стоят телеги. На телегах шкафы, козы и трое чиновников, которые до сих пор голосуют.\\n\\nОни бегут от орды. Просят пустить их и обещают работать. Козы ничего не обещают.','CZE_exiles_flag_army_soldiers_and_officers',[
 ('Пустить всех. И коз.','',12,MAN(35000)+' add_stability = -0.04 random_owned_controlled_state = { limit = { is_core_of = ROOT } add_extra_state_shared_building_slots = 1 add_building_construction = { type = industrial_complex level = 1 instant_build = yes } }'),
 ('Пустить солдат.','',10,MAN(15000)+' '+EQ('infantry_equipment',1200)),
 ('Закрыть ворота.','',8,'add_stability = 0.03 add_war_support = -0.03 '+PP(25))],days=45)
pay=lambda pp,h,d,extra='':f'add_political_power = -{pp} set_country_flag = {{ flag = pact_qnr_paid value = 1 days = {d} }} clr_country_flag = pact_qnr_marked {hun(-h)} {extra}'
RICH='QNR = { has_completed_focus = pact_qnr_price }'
MARK='custom_effect_tooltip = pact_qnr_mark_tt hidden_effect = { set_country_flag = pact_qnr_marked }'
N.loc('pact_qnr_mark_tt','§RХан запомнит твоё имя.§! Когда орда проголодается, ты будешь первым в списке.')
N.loc('pact_qnr_safe_tt','§GПолгода орда будет обходить тебя стороной.§!'); N.loc('pact_qnr_safe_year_tt','§GЦелый год орда будет обходить тебя стороной.§!')
SAFE='custom_effect_tooltip = pact_qnr_safe_tt '
ev(40,'Послы с пустой пиалой','Послы хана поставили перед тобой пустую пиалу и замолчали. Молчат они уже час. Один достал бутерброд.\\n\\nПо степному обычаю полная пиала значит дружбу. Пустая значит, что орда заедет сама и посмотрит, что у вас на кухне.'+GO+'Заплатишь, и орда обойдёт тебя стороной. Откажешь, и хан запомнит твоё имя.','asian_politicians',[
 ('Налить доверху. (70 политвласти)',f'has_political_power > 69 NOT = {{ {RICH} }}',14,SAFE+pay(70,15,180)),
 ('Налить доверху. Подорожало. (120 политвласти)',f'has_political_power > 119 {RICH}',12,SAFE+pay(120,20,180)),
 ('Насыпать патронов. (3500 винтовок)','has_equipment = { infantry_equipment > 3499 }',10,SAFE+'add_equipment_to_stockpile = { type = infantry_equipment amount = -3500 } set_country_flag = { flag = pact_qnr_paid value = 1 days = 180 } hidden_effect = { QNR = { add_equipment_to_stockpile = { type = infantry_equipment amount = 3500 producer = ROOT } } } '+hun(-10)),
 ('Вернуть пустой. И вымыть.','',9,'add_war_support = 0.05 add_stability = 0.03 '+MARK)],days=40)
ev(44,'Приглашение для сына','Хан зовёт твоего старшего офицера погостить. Обещает коня, шубу и беседы о жизни. Срок поездки в письме не указан.\\n\\nВсе понимают, что это заложник. Офицер тоже понимает, но шуба ему понравилась.','chinese_japanese_handshake',[
 ('Пусть едет. Год тишины.','',12,'custom_effect_tooltip = pact_qnr_safe_year_tt '+PP(-25)+' '+XP(-15)+' set_country_flag = { flag = pact_qnr_paid value = 1 days = 365 } clr_country_flag = pact_qnr_marked '+hun(-10)),
 ('Отправить вместо него коня.','has_political_power > 39',10,PP(-40)+' set_country_flag = { flag = pact_qnr_paid value = 1 days = 120 }'),
 ('Офицеры нам самим нужны.','',9,XP(15)+' '+MARK)],days=40)
WARN=f'Орда выступит через §R30 дней§! и войдёт сюда: §Y{GATE_N}§!. Держи там не меньше шести дивизий, и область устоит. Можно заплатить или показать хану дорогу к соседу.'
def warn(n,t,d):
    ev(n,t,d+GO+WARN,'SOV_mongolia_cavalry',[
     ('Заплатить. (150 политвласти и 4000 винтовок)','has_political_power > 149 has_equipment = { infantry_equipment > 3999 }',12,SAFE+'add_equipment_to_stockpile = { type = infantry_equipment amount = -4000 } hidden_effect = { QNR = { add_equipment_to_stockpile = { type = infantry_equipment amount = 4000 producer = ROOT } pact_qnr_unsaddle = yes } } '+pay(150,60,180)),
     ('Разбить пиалу. Ждём.','',12,'add_war_support = 0.10 '+use('ready',75)+' '+MARK),
     ('Показать хану, где живёт сосед. (60 политвласти)','has_political_power > 59 NOT = { has_country_flag = pact_qnr_pointed }',8,PP(-60)+' '+once('point','Орда поедет к другому из пятерых. §RТот узнает, кто показал дорогу.§!')+' hidden_effect = { set_country_flag = { flag = pact_qnr_pointed value = 1 days = 500 } set_country_flag = { flag = pact_qnr_paid value = 1 days = 120 } QNR = { set_variable = { pact_payer = PREV } pact_qnr_other_prey = yes } }')],days=30)
N.idea('ready','Окопы вокруг кухни','Все знают, что орда едет. Копают даже те, кто не умеет.','wall_line','army_core_defence_factor = 0.12 dig_in_speed_factor = 0.25 mobilization_speed = 0.50')
warn(50,'Пыль на горизонте','Сначала ушли птицы. Потом замолчали собаки. Потом разведка сказала, что облако на горизонте идёт против ветра.\\n\\nЭто орда. Хан Нурасыл проголодался, а твоя страна стоит удачно: близко и пахнет хлебом.')
warn(52,'Кто-то показал дорогу','Орда развернулась к тебе. Сотник у костра проговорился: дорогу показали добрые люди. Имя он назвал без пытки, за одну лепёшку.\\n\\nЭто [?QNR.pact_payer.GetNameDef]. Хан проголодался, а твоя страна стоит удачно.')
ev(51,'Они уже внутри','Граница стояла на месте, и часовые стояли. Орда проехала ночью мимо них и поздоровалась.\\n\\nПока штаб ищет её на карте, тысячники обедают в ресторане напротив штаба.'+GO+'Два месяца кони будут кормиться с твоих амбаров. Если через месяц орда ещё стоит на твоей земле, подойдёт вторая волна. Бей раньше.','generic_battle',[
 ('Всех к стенам!','',12,GATE_TT+' add_timed_idea = { idea = pact_qnr_i_ready days = 90 } '+XP(15)),
 ('Сжечь амбары. Пусть голодают.','',9,GATE_TT+' '+PP(-30)+' add_stability = -0.05 custom_effect_tooltip = pact_qnr_burn_tt hidden_effect = { QNR = { remove_ideas = pact_qnr_i_charge if = { limit = { has_idea = pact_near_i_guest } remove_ideas = pact_near_i_guest } add_timed_idea = { idea = pact_qnr_i_tired days = 75 } } }'),
 ('Поднять ополчение.','',10,GATE_TT+' '+MAN(60000)+' '+EQ('infantry_equipment',3000)+' add_stability = -0.03')],days=30)
N.loc('pact_qnr_burn_tt','Натиск орды кончится сегодня же, а кони будут голодать §G75 дней§!.')
PEACE=lambda d=500:f'QNR = {{ pact_near_sides = yes white_peace = ROOT set_truce = {{ target = ROOT days = {d} }} pact_qnr_home = yes }}'
ev(60,'Хан предлагает остановиться','Хан сидит в твоём доме, на твоём стуле и ест твой обед. Обед ему нравится, а стул он хочет забрать.\\n\\nПредложение простое: что занято, то его. Остальное пока твоё.'+GO+'Согласишься, и война кончится, но занятые области уйдут к орде. Откажешься, и она пойдёт дальше.','generic_soldiers_surrendering',[
 ('Забирайте и уезжайте.','',12,N.TT('cede','Занятые ордой области, кроме столицы, перейдут к хану. Полтора года мира.')+' hidden_effect = { every_owned_state = { limit = { is_controlled_by = QNR is_capital = no } QNR = { transfer_state = PREV } } '+PEACE()+' QNR = { add_to_variable = { pact_banners = 4 } pact_qnr_level = yes } }'),
 ('Выкупить мир. (150 политвласти и 6000 винтовок)','has_political_power > 149 has_equipment = { infantry_equipment > 5999 }',10,PP(-150)+' add_equipment_to_stockpile = { type = infantry_equipment amount = -6000 } '+N.TT('buy','Война кончится, все области вернутся домой.')+' hidden_effect = { '+PEACE()+' }'),
 ('Стул не отдам.','',10,'add_war_support = 0.08 '+XP(20))],days=30)
ev(61,'Хан меряет дорогу домой','Орда откатилась. Кони худые, тысячники злые, повар ушёл первым. Хан прислал послов, и на этот раз пиала полная.\\n\\nОн предлагает мир и платит сам. Говорят, такое в степи видели один раз, и то во сне.'+GO+'Можно взять плату и мир. Можно дойти до его юрты и забрать всё.','generic_sign_treaty2',[
 ('Взять плату и мир.','',10,EQ('infantry_equipment',7000)+' '+EQ('artillery_equipment',200)+' '+PP(150)+' '+ban(-6)+' hidden_effect = { '+PEACE()+' }'),
 ('Нет. Мы посмотрим, как ты живёшь.','',14,'add_war_support = 0.08 '+XP(30)+' '+ban(-3))],days=30)
ev(62,'Обе стороны устали','Война идёт так долго, что в окопах завели огороды. Орда выменивает у твоих солдат помидоры на подковы.\\n\\nХан предлагает разойтись. Он говорит, что ничего не хотел, просто проезжал.','generic_sign_treaty3',[
 ('Разойтись.','',14,N.TT('white','Мир по старым границам.')+' hidden_effect = { '+PEACE()+' }'),
 ('Проезжал он. Полгода.','',7,'add_war_support = 0.05 '+XP(15))],days=30)
ev(63,'Седло без всадника','Орда кончилась. Хан сидит на ковре, подперев щёку, и спрашивает, что на ужин. Тридцать родов ждут, что ты скажешь.\\n\\nЛучшая конница мира осталась без работы. Лошади тоже.','GER_bormann',[
 ('Конницу в мою армию.','',14,N.TT('take','Четыре §GЧёрных Тумена§! перейдут на твою сторону.')+' hidden_effect = { '+tpl('Чёрный Тумен',[('cavalry',10)],['engineer','artillery','recon'])+' capital_scope = { '+unit('Чёрный Тумен',4,0.8)+' } }'),
 ('Коней к плугу, всадников к станку.','',10,'random_owned_controlled_state = { limit = { is_core_of = ROOT } add_extra_state_shared_building_slots = 4 add_building_construction = { type = arms_factory level = 2 instant_build = yes } add_building_construction = { type = industrial_complex level = 2 instant_build = yes } }'),
 ('Отпустить всех по домам.','',7,PP(250)+' add_stability = 0.10')],days=40)
ev(64,'Обратный адрес на мешке','Кто-то второй раз за год прислал в ставку обоз пирогов, после которых никто не может встать. На мешке забыли стереть обратный адрес. Адрес твой.\\n\\nХан не сердится. Он просто хочет приехать за добавкой.','generic_read_write',[
 ('Скажите, что это соседские пироги.','',10,MARK+' '+hun(15)),
 ('Извиниться. (80 политвласти)','has_political_power > 79',10,PP(-80)+' '+hun(-5))],days=30)
# ---------- решения игроков ----------
CC='pact_near_cat'
ALIVE='QNR = { exists = yes is_subject = no }'
N.dec(CC,'tribute','Послать дань в степь','Обоз с винтовками и вежливым письмом: 3000 винтовок. Орда полгода не тронет тебя, а голод у неё уменьшится.','generic_form_nation',f'''		allowed = {{ pact_big = yes }}
		visible = {{ {ALIVE} NOT = {{ has_war_with = QNR }} NOT = {{ has_country_flag = pact_qnr_paid }} }}
		available = {{ has_equipment = {{ infantry_equipment > 2999 }} }}
		cost = 60
		days_re_enable = 60
		ai_will_do = {{ factor = 1 modifier = {{ factor = 6 has_country_flag = pact_qnr_marked }} }}
		complete_effect = {{ add_equipment_to_stockpile = {{ type = infantry_equipment amount = -3000 }} custom_effect_tooltip = pact_qnr_safe_tt hidden_effect = {{ set_country_flag = {{ flag = pact_qnr_paid value = 1 days = 180 }} clr_country_flag = pact_qnr_marked QNR = {{ add_equipment_to_stockpile = {{ type = infantry_equipment amount = 3000 producer = ROOT }} if = {{ limit = {{ has_country_flag = pact_qnr_rides check_variable = {{ pact_prey = PREV }} }} pact_qnr_unsaddle = yes }} }} }} {hun(-25)} }}
''')
N.dec(CC,'hire_out','Нанять орду: [FROM.GetNameDef]','Хан возьмёт плату и поедет, куда покажешь. §RХан болтлив: цель узнает, кто платил.§!','generic_prepare_civil_war',f'''		allowed = {{ pact_big = yes }}
		targets = {{ QIM QMD QAD QMK QAR QRS QOT }}
		target_trigger = {{ FROM = {{ exists = yes is_subject = no NOT = {{ tag = ROOT }} }} }}
		visible = {{ {ALIVE} QNR = {{ has_completed_focus = pact_qnr_hire }} NOT = {{ is_in_faction_with = FROM }} }}
		available = {{ has_equipment = {{ infantry_equipment > 2999 }} NOT = {{ has_war_with = QNR }} NOT = {{ has_global_flag = pact_qnr_hired }} QNR = {{ has_war = no NOT = {{ has_country_flag = pact_qnr_rides }} }} FROM = {{ pact_qnr_reach = yes NOT = {{ has_truce_with = QNR }} NOT = {{ is_in_faction_with = QNR }} }} }}
		cost = 100
		days_re_enable = 365
		ai_will_do = {{ factor = 0 }}
		complete_effect = {{ add_equipment_to_stockpile = {{ type = infantry_equipment amount = -3000 }} custom_effect_tooltip = pact_qnr_hired_tt hidden_effect = {{ set_global_flag = {{ flag = pact_qnr_hired value = 1 days = 270 }} set_country_flag = {{ flag = pact_qnr_paid value = 1 days = 300 }} FROM = {{ clr_country_flag = pact_qnr_paid }} QNR = {{ add_equipment_to_stockpile = {{ type = infantry_equipment amount = 3000 producer = ROOT }} set_variable = {{ pact_payer = PREV }} set_variable = {{ pact_prey = FROM }} set_country_flag = pact_qnr_rides }} FROM = {{ {EV(52,1)} }} }} }}
''')
N.loc('pact_qnr_hired_tt','Через §Y30 дней§! орда выступит против [FROM.GetNameDef]. Следующий найм возможен через 9 месяцев.')
N.dec(CC,'pour','Прислать в ставку обоз пирогов','Хан никогда не отказывается от еды, и орда берёт с него пример. Четыре месяца она будет слабее. §RВторой раз за год тебя вычислят.§!','generic_wreckers',f'''		allowed = {{ pact_big = yes }}
		visible = {{ {ALIVE} }}
		available = {{ QNR = {{ NOT = {{ has_idea = pact_qnr_i_hangover }} }} }}
		cost = 60
		days_re_enable = 90
		ai_will_do = {{ factor = 1 modifier = {{ factor = 0 has_country_flag = pact_qnr_poured }} }}
		complete_effect = {{ custom_effect_tooltip = pact_qnr_pour_tt hidden_effect = {{ QNR = {{ add_timed_idea = {{ idea = pact_qnr_i_hangover days = 120 }} }} if = {{ limit = {{ has_country_flag = pact_qnr_poured }} {EV(64,10)} }} else = {{ set_country_flag = {{ flag = pact_qnr_poured value = 1 days = 365 }} }} }} }}
''')
N.loc('pact_qnr_pour_tt','Орда получит дух «Орда объелась» на §Y120 дней§!: хуже держит строй и слабее атакует.')
# ---------- статус ----------
N.text('GetHordeState',[('exists = no','Орды больше нет. Лошади довольны.'),('is_subject = yes','Орда теперь служит [QNR.OVERLORD.GetNameDef].'),
 ('has_war = yes','§RОрда в походе.§! Знамён: [?QNR.pact_banners|0] из 30.'),
 ('has_country_flag = pact_qnr_rides','§RКони осёдланы.§! Цель: [?QNR.pact_prey.GetNameDef]. Знамён: [?QNR.pact_banners|0] из 30.'),
 ('check_variable = { pact_hunger > 69 }','Орда §Rголодна§!: [?QNR.pact_hunger|0] из 100. Скоро поход. Знамён: [?QNR.pact_banners|0] из 30.'),
 ('','Голод орды: [?QNR.pact_hunger|0] из 100. Знамён: [?QNR.pact_banners|0] из 30.')])
# ---------- условия ----------
N.T='''# Дотянется ли орда. Скоуп: жертва
pact_qnr_reach = { OR = {
	is_neighbor_of = QNR
	AND = { tag = QIM QAR = { exists = yes is_neighbor_of = QNR NOT = { has_war_with = QNR } } }
	AND = { tag = QMD QOT = { exists = yes is_neighbor_of = QNR NOT = { has_war_with = QNR } } }
	AND = { tag = QAD QMK = { exists = yes is_neighbor_of = QNR NOT = { has_war_with = QNR } } }
} }
'''
# ---------- эффекты ----------
lv='';names=['horde_1','horde_2','horde_3','horde_4','horde_5']; th=[0,15,20,25,30]
for i,k in enumerate(names):
    hi=f' check_variable = {{ pact_banners < {th[i+1]} }}' if i<4 else ''; lo=f'check_variable = {{ pact_banners > {th[i]-1} }}' if i else ''
    lv+=f'\tif = {{ limit = {{ {lo}{hi} NOT = {{ has_idea = pact_qnr_i_{k} }} }} '+' '.join(f'remove_ideas = pact_qnr_i_{q}' for q in names if q!=k)+f' add_ideas = pact_qnr_i_{k} }}\n'
TUM_N=lambda k:f'var:pact_gate = {{ {unit("Тумен",k,0.6,"QNR",True)} }}'
# чем больше знамён, тем больше туменов приходит на охоту
WAVE=''.join(f'{"if" if n==0 else "else_if"} = {{ limit = {{ QNR = {{ check_variable = {{ pact_banners > {b} }} }} }} {TUM_N(k)} }} ' for n,(b,k) in enumerate(((29,15),(24,13),(19,11),(14,9))))+f'else = {{ {TUM_N(7)} }}'
N.S.append(f'''pact_qnr_start = {{
	set_variable = {{ pact_banners = 8 }}
	set_variable = {{ pact_hunger = 35 }}
	add_ideas = pact_qnr_i_horde_1
	{' '.join(RAIL(329,x) for x in(323,389,291,289))}
	{tpl('Чёрный Тумен',[('cavalry',10)],['engineer','artillery','recon'])}
}}
# Дух зависит от числа знамён
pact_qnr_level = {{
	clamp_variable = {{ var = pact_banners min = 0 max = 30 }}
{lv}}}
pact_qnr_unsaddle = {{ clr_country_flag = pact_qnr_rides clear_variable = pact_prey set_variable = {{ pact_hunger = 30 }} }}
# Поход закончен
pact_qnr_home = {{ clr_country_flag = pact_qnr_prey_war clr_country_flag = pact_qnr_wave clr_country_flag = pact_qnr_rides if = {{ limit = {{ has_idea = pact_near_i_guest }} remove_ideas = pact_near_i_guest }} set_variable = {{ pact_hunger = 15 }} remove_ideas = pact_qnr_i_charge add_timed_idea = {{ idea = pact_qnr_i_tired days = 60 }} country_event = {{ id = pact_qnr.5 days = 3 }} }}
pact_qnr_charge = {{
	if = {{ limit = {{ has_completed_focus = pact_qnr_rumor }} add_timed_idea = {{ idea = pact_qnr_i_charge days = 90 }} }}
	else = {{ add_timed_idea = {{ idea = pact_qnr_i_charge days = 60 }} }}
	remove_ideas = pact_qnr_i_tired
}}
pact_qnr_daily = {{
	if = {{ limit = {{ is_ai = yes has_war = no is_subject = no }} pact_qnr_ai_war = yes }}
	if = {{ limit = {{ has_war = yes }} pact_qnr_treaties = yes }}
	if = {{ limit = {{ has_country_flag = {{ flag = pact_qnr_rides days > 29 }} has_war = no }} pact_qnr_strike = yes }}
}}
# ===== Три похода по плану =====
pact_qnr_ai_war = {{
	if = {{
		limit = {{ has_country_flag = {{ flag = pact_qnr_ready_1 days > 14 }} QRS = {{ pact_can_hit = yes }} num_divisions > 22 }}
		clr_country_flag = pact_qnr_ready_1 set_country_flag = pact_qnr_one
		pact_qnr_charge = yes
		323 = {{ {unit('Тумен',6,0.6)} }}
		QRS = {{ add_timed_idea = {{ idea = pact_qnr_i_votes days = 100 }} }}
		declare_war_on = {{ target = QRS type = take_claimed_state generator = {{ 316 310 296 269 }} }}
		310 = {{ if = {{ limit = {{ is_owned_by = QRS }} {unit('Тумен',4,0.6,'QNR',True)} }} }}
		269 = {{ if = {{ limit = {{ is_owned_by = QRS }} {unit('Тумен',3,0.6,'QNR',True)} }} }}
		news_event = {{ id = pact_qnr.20 }}
		random_other_country = {{ limit = {{ pact_big = yes pact_mail_ok = yes }} pact_mail = yes {EV(25,25)} }}
		random_other_country = {{ limit = {{ pact_big = yes pact_mail_ok = yes }} pact_mail = yes {EV(25,32)} }}
	}}
	else_if = {{
		limit = {{ has_country_flag = {{ flag = pact_qnr_ready_2 days > 14 }} QAR = {{ pact_can_hit = yes }} num_divisions > 28 }}
		clr_country_flag = pact_qnr_ready_2 set_country_flag = pact_qnr_two
		pact_qnr_charge = yes
		389 = {{ {unit('Тумен',4,0.6)} }}
		declare_war_on = {{ target = QAR type = take_claimed_state generator = {{ 413 383 365 354 }} }}
		news_event = {{ id = pact_qnr.22 }}
		QMD = {{ if = {{ limit = {{ exists = yes }} {EV(11,5)} }} }}
	}}
	else_if = {{
		limit = {{ has_country_flag = {{ flag = pact_qnr_ready_3 days > 14 }} QMK = {{ pact_can_hit = yes }} controls_state = 310 num_divisions > 34 }}
		clr_country_flag = pact_qnr_ready_3 set_country_flag = pact_qnr_three
		pact_qnr_charge = yes
		{RAIL(329,310)}
		310 = {{ {unit('Тумен',5,0.6)} }}
		declare_war_on = {{ target = QMK type = take_claimed_state generator = {{ 302 318 332 333 }} }}
		news_event = {{ id = pact_qnr.24 }}
	}}
	else_if = {{
		limit = {{ has_country_flag = {{ flag = pact_qnr_ready_4 days > 30 }} NOT = {{ has_country_flag = pact_qnr_ready_3 }} QOT = {{ pact_can_hit = yes }} num_divisions > 40 }}
		clr_country_flag = pact_qnr_ready_4 set_country_flag = pact_qnr_prey_war
		pact_qnr_charge = yes
		291 = {{ {unit('Тумен',4,0.6)} }}
		set_variable = {{ pact_prey = QOT }}
		declare_war_on = {{ target = QOT type = take_claimed_state generator = {{ 276 260 305 }} }}
	}}
}}
# ===== Чем кончается поход =====
pact_qnr_treaties = {{
	# Уния отдаёт восток и платит дань
	if = {{
		limit = {{ has_country_flag = {{ flag = pact_qnr_one days > 20 }} has_war_with = QRS OR = {{ AND = {{ controls_state = 316 controls_state = 310 controls_state = 296 controls_state = 269 }} QRS = {{ surrender_progress > 0.60 }} }} }}
		clr_country_flag = pact_qnr_one set_country_flag = pact_qnr_one_done
		{' '.join(f'if = {{ limit = {{ {s} = {{ is_owned_by = QRS }} }} transfer_state = {s} }}' for s in(316,310,296,269))}
		{WP('QRS',600)}
		QRS = {{ add_ideas = pact_qnr_i_dan }}
		add_to_variable = {{ pact_banners = 4 }} pact_qnr_level = yes pact_qnr_home = yes
		news_event = {{ id = pact_qnr.21 }}
	}}
	else_if = {{
		limit = {{ has_country_flag = {{ flag = pact_qnr_one days > 220 }} has_war_with = QRS }}
		clr_country_flag = pact_qnr_one set_country_flag = pact_qnr_one_done
		if = {{ limit = {{ controls_state = 316 316 = {{ is_owned_by = QRS }} }} transfer_state = 316 }}
		{WP('QRS',600)} pact_qnr_home = yes
		news_event = {{ id = pact_qnr.21 }}
	}}
	# Арман: ничья через четыре месяца
	if = {{
		limit = {{ has_country_flag = {{ flag = pact_qnr_two days > 130 }} has_war_with = QAR }}
		clr_country_flag = pact_qnr_two set_country_flag = pact_qnr_two_done
		if = {{ limit = {{ controls_state = 413 413 = {{ is_owned_by = QAR }} }} transfer_state = 413 }}
		{WP('QAR',500)}
		pact_qnr_home = yes
		news_event = {{ id = pact_qnr.23 }}
	}}
	# Максим: три месяца и четыре области либо семь месяцев и по домам
	if = {{
		limit = {{ has_country_flag = {{ flag = pact_qnr_three days > 100 }} has_war_with = QMK num_of_controlled_states > 32 QMK = {{ any_owned_state = {{ is_controlled_by = QNR }} }} }}
		clr_country_flag = pact_qnr_three set_country_flag = pact_qnr_three_done
		QMK = {{ every_owned_state = {{ limit = {{ is_controlled_by = QNR is_capital = no }} QNR = {{ transfer_state = PREV }} }} }}
		{WP('QMK',600)}
		add_to_variable = {{ pact_banners = 4 }} pact_qnr_level = yes pact_qnr_home = yes
	}}
	else_if = {{
		limit = {{ has_country_flag = {{ flag = pact_qnr_three days > 210 }} has_war_with = QMK }}
		clr_country_flag = pact_qnr_three set_country_flag = pact_qnr_three_done
		{WP('QMK',500)}
		add_to_variable = {{ pact_banners = -2 }} pact_qnr_level = yes pact_qnr_home = yes
	}}
}}
# ===== Великая охота =====
pact_qnr_hunt = {{
	if = {{
		limit = {{ has_country_flag = pact_qnr_hunting has_war = no is_subject = no is_ai = yes NOT = {{ has_country_flag = pact_qnr_rides }} NOT = {{ has_country_flag = pact_qnr_ready_3 }} num_divisions > 30 OR = {{ check_variable = {{ pact_hunger > 99 }} AND = {{ check_variable = {{ pact_hunger > 45 }} any_other_country = {{ pact_big = yes pact_can_hit = yes pact_qnr_reach = yes surrender_progress > 0.15 }} }} }} }}
		if = {{ limit = {{ any_other_country = {{ pact_big = yes pact_can_hit = yes pact_qnr_reach = yes surrender_progress > 0.15 NOT = {{ has_country_flag = pact_qnr_paid }} }} }}
			random_other_country = {{ limit = {{ pact_big = yes pact_can_hit = yes pact_qnr_reach = yes surrender_progress > 0.15 NOT = {{ has_country_flag = pact_qnr_paid }} }} pact_qnr_become_prey = yes }}
		}}
		else_if = {{ limit = {{ any_other_country = {{ pact_big = yes pact_can_hit = yes pact_qnr_reach = yes has_country_flag = pact_qnr_marked NOT = {{ has_country_flag = pact_qnr_paid }} }} }}
			random_other_country = {{ limit = {{ pact_big = yes pact_can_hit = yes pact_qnr_reach = yes has_country_flag = pact_qnr_marked NOT = {{ has_country_flag = pact_qnr_paid }} }} pact_qnr_become_prey = yes }}
		}}
		else_if = {{ limit = {{ any_other_country = {{ pact_big = yes pact_can_hit = yes pact_qnr_reach = yes NOT = {{ has_country_flag = pact_qnr_paid }} }} }}
			random_other_country = {{ limit = {{ pact_big = yes pact_can_hit = yes pact_qnr_reach = yes NOT = {{ has_country_flag = pact_qnr_paid }} }} pact_qnr_become_prey = yes }}
		}}
		else = {{ random_other_country = {{ limit = {{ pact_near = yes is_neighbor_of = ROOT pact_can_hit = yes }} pact_qnr_become_prey = yes }} }}
	}}
}}
# Скоуп: жертва
pact_qnr_become_prey = {{ QNR = {{ set_variable = {{ pact_prey = PREV }} set_country_flag = pact_qnr_rides }} if = {{ limit = {{ pact_big = yes }} pact_near_pick_gate = yes {EV(50)} }} }}
pact_qnr_other_prey = {{
	clr_country_flag = pact_qnr_rides
	random_other_country = {{ limit = {{ pact_big = yes pact_can_hit = yes pact_qnr_reach = yes NOT = {{ has_country_flag = pact_qnr_paid }} NOT = {{ has_country_flag = pact_qnr_pointed }} }} QNR = {{ set_variable = {{ pact_prey = PREV }} set_country_flag = pact_qnr_rides }} pact_near_pick_gate = yes {EV(52,1)} }}
}}
pact_qnr_strike = {{
	clr_country_flag = pact_qnr_rides
	if = {{
		limit = {{ has_variable = pact_prey var:pact_prey = {{ pact_can_hit = yes }} }}
		pact_qnr_charge = yes
		set_country_flag = pact_qnr_prey_war
		clr_country_flag = pact_qnr_wave
		# дорога к дальней цели: проход в обе стороны
		if = {{ limit = {{ var:pact_prey = {{ tag = QIM NOT = {{ is_neighbor_of = QNR }} }} QAR = {{ exists = yes }} }} QAR = {{ diplomatic_relation = {{ country = QNR relation = military_access active = yes }} }} diplomatic_relation = {{ country = QAR relation = military_access active = yes }} }}
		if = {{ limit = {{ var:pact_prey = {{ tag = QMD NOT = {{ is_neighbor_of = QNR }} }} QOT = {{ exists = yes }} }} QOT = {{ diplomatic_relation = {{ country = QNR relation = military_access active = yes }} }} diplomatic_relation = {{ country = QOT relation = military_access active = yes }} }}
		if = {{ limit = {{ var:pact_prey = {{ tag = QAD NOT = {{ is_neighbor_of = QNR }} }} QMK = {{ exists = yes }} }} QMK = {{ diplomatic_relation = {{ country = QNR relation = military_access active = yes }} }} diplomatic_relation = {{ country = QMK relation = military_access active = yes }} }}
		var:pact_prey = {{
			QNR = {{ declare_war_on = {{ target = PREV type = annex_everything }} }}
			if = {{ limit = {{ pact_big = yes NOT = {{ is_neighbor_of = QNR }} }} {GATE('QNR',WAVE)} }}
			else_if = {{ limit = {{ pact_big = yes }} {GATE('QNR',TUM_N(5))} }}
			if = {{ limit = {{ pact_big = yes }} {EV(51)} }}
		}}
		set_variable = {{ pact_hunger = 40 }}
	}}
}}
# Раз в неделю: голод, послы и переговоры
pact_qnr_week = {{
	if = {{ limit = {{ has_war = no }}
		add_to_variable = {{ pact_hunger = 3 }}
		if = {{ limit = {{ has_completed_focus = pact_qnr_eternal }} add_to_variable = {{ pact_hunger = 1 }} }}
		if = {{ limit = {{ has_completed_focus = pact_qnr_golden }} add_to_variable = {{ pact_hunger = -1 }} }}
	}}
	else = {{ add_to_variable = {{ pact_hunger = -2 }} }}
	clamp_variable = {{ var = pact_hunger min = 0 max = 100 }}
	# поход закончился без договора
	if = {{ limit = {{ has_country_flag = pact_qnr_one NOT = {{ has_war_with = QRS }} }} clr_country_flag = pact_qnr_one set_country_flag = pact_qnr_one_done }}
	if = {{ limit = {{ has_country_flag = pact_qnr_two NOT = {{ has_war_with = QAR }} }} clr_country_flag = pact_qnr_two set_country_flag = pact_qnr_two_done }}
	if = {{ limit = {{ has_country_flag = pact_qnr_three NOT = {{ has_war_with = QMK }} }} clr_country_flag = pact_qnr_three set_country_flag = pact_qnr_three_done }}
	# послы
	if = {{
		limit = {{ has_completed_focus = pact_qnr_bowl is_subject = no NOT = {{ has_country_flag = pact_qnr_envoy }} }}
		random_other_country = {{ limit = {{ pact_big = yes pact_mail_ok = yes NOT = {{ has_country_flag = pact_qnr_paid }} NOT = {{ has_country_flag = pact_qnr_asked }} NOT = {{ has_war_with = QNR }} NOT = {{ is_in_faction_with = QNR }} }} set_country_flag = {{ flag = pact_qnr_asked value = 1 days = 240 }} pact_mail = yes {EV(40)} QNR = {{ set_country_flag = {{ flag = pact_qnr_envoy value = 1 days = 45 }} }} }}
	}}
	if = {{ limit = {{ date > 1936.8.1 NOT = {{ has_country_flag = pact_qnr_horse }} }} set_country_flag = pact_qnr_horse {EV(4)} }}
	pact_qnr_hunt = yes
	# вторая волна
	if = {{
		limit = {{ has_country_flag = {{ flag = pact_qnr_prey_war days > 27 }} NOT = {{ has_country_flag = pact_qnr_wave }} has_variable = pact_prey var:pact_prey = {{ pact_big = yes has_war_with = QNR any_owned_state = {{ is_controlled_by = QNR }} }} }}
		set_country_flag = pact_qnr_wave
		var:pact_prey = {{ random_owned_state = {{ limit = {{ is_controlled_by = QNR }} {unit('Тумен',6,0.6,'QNR',True)} }} }}
	}}
	# переговоры с жертвой
	if = {{
		limit = {{ has_country_flag = {{ flag = pact_qnr_prey_war days > 75 }} has_variable = pact_prey var:pact_prey = {{ has_war_with = QNR }} NOT = {{ has_country_flag = pact_qnr_talk }} }}
		set_temp_variable = {{ pact_lost = 0 }} set_temp_variable = {{ pact_gone = 0 }}
		var:pact_prey = {{ every_owned_state = {{ limit = {{ is_controlled_by = QNR }} add_to_temp_variable = {{ pact_lost = 1 }} }} }}
		every_owned_state = {{ limit = {{ NOT = {{ is_controlled_by = QNR }} }} add_to_temp_variable = {{ pact_gone = 1 }} }}
		if = {{ limit = {{ check_variable = {{ pact_gone > 2 }} check_variable = {{ pact_gone > pact_lost }} }} set_country_flag = {{ flag = pact_qnr_talk value = 1 days = 75 }} var:pact_prey = {{ {EV(61)} }} }}
		else_if = {{ limit = {{ check_variable = {{ pact_lost > 0 }} }} set_country_flag = {{ flag = pact_qnr_talk value = 1 days = 75 }} var:pact_prey = {{ {EV(60)} }} }}
		else_if = {{ limit = {{ has_country_flag = {{ flag = pact_qnr_prey_war days > 95 }} }} set_country_flag = {{ flag = pact_qnr_talk value = 1 days = 60 }} var:pact_prey = {{ {EV(62)} }} }}
	}}
	if = {{ limit = {{ has_country_flag = pact_qnr_prey_war has_war = no }} clr_country_flag = pact_qnr_prey_war }}
}}''')
N.O=f'''	on_startup = {{ effect = {{ QNR = {{ pact_qnr_start = yes }} }} }}
	# если война началась не по сюжету (её объявил живой игрок или сам компьютер), развязка всё равно должна работать
	on_declare_war = {{ effect = {{ if = {{ limit = {{ ROOT = {{ original_tag = QNR NOT = {{ has_country_flag = pact_qnr_one }} NOT = {{ has_country_flag = pact_qnr_one_done }} }} FROM = {{ original_tag = QRS }} }} ROOT = {{ clr_country_flag = pact_qnr_ready_1 set_country_flag = pact_qnr_one pact_qnr_charge = yes }} }} if = {{ limit = {{ ROOT = {{ original_tag = QNR NOT = {{ has_country_flag = pact_qnr_two }} NOT = {{ has_country_flag = pact_qnr_two_done }} }} FROM = {{ original_tag = QAR }} }} ROOT = {{ clr_country_flag = pact_qnr_ready_2 set_country_flag = pact_qnr_two pact_qnr_charge = yes }} }} if = {{ limit = {{ ROOT = {{ original_tag = QNR NOT = {{ has_country_flag = pact_qnr_three }} NOT = {{ has_country_flag = pact_qnr_three_done }} }} FROM = {{ original_tag = QMK }} }} ROOT = {{ clr_country_flag = pact_qnr_ready_3 set_country_flag = pact_qnr_three pact_qnr_charge = yes }} }} }} }}
	on_daily_QNR = {{ effect = {{ pact_qnr_daily = yes }} }}
	on_weekly_QNR = {{ effect = {{ pact_qnr_week = yes }} }}
	on_capitulation = {{ effect = {{ if = {{ limit = {{ ROOT = {{ original_tag = QNR }} FROM = {{ exists = yes }} }} FROM = {{ {EV(63,3)} }} }} }} }}
'''
# ---------- компьютер ----------
N.A=plan('pact_qnr_army','original_tag = QNR','always = yes',S1('role_ratio','mobile',70)+S1('role_ratio','infantry',28)+S1('role_ratio','garrison',2)+S1('ignore_army_incompetence',None,100))
N.A+=prep('pact_qnr_to_qrs','QNR','QRS','OR = { has_country_flag = pact_qnr_ready_1 date < 1936.6.1 }')+push('pact_qnr_vs_qrs','QNR','QRS',v=450)
N.A+=prep('pact_qnr_to_qar','QNR','QAR','has_country_flag = pact_qnr_one_done NOT = { has_country_flag = pact_qnr_two_done }')+push('pact_qnr_vs_qar','QNR','QAR','balanced')
N.A+=prep('pact_qnr_to_qmk','QNR','QMK','has_country_flag = pact_qnr_two_done NOT = { has_country_flag = pact_qnr_three_done }')+push('pact_qnr_vs_qmk','QNR','QMK')
N.A+=prep('pact_qnr_to_qot','QNR','QOT','has_country_flag = pact_qnr_ready_4')+push('pact_qnr_vs_qot','QNR','QOT')
for t in('QIM','QMD','QAD','QDN','QDV'): N.A+=push(f'pact_qnr_vs_{t.lower()}','QNR',t,v=250)
# ---------- порядок фокусов для компьютера ----------
N.order('a','kurultai storm bowl hire road rifles wolves saddle envoys false eternal bunchuk draw horizon walls lion feast cauldron oil circle smoke cannons night iron smith price guests rumor mail herdschool store tenk pasture thirty wind scales names barge')
N.order('b','kurultai storm bowl hire road rifles wolves saddle envoys false golden bunchuk draw horizon vassal lion feast cauldron oil circle smoke cannons night iron smith price guests rumor mail herdschool store toll silk thirty wind scales names barge')
if __name__=='__main__': N.write('kurultai',[('kurultai','К курултаю'),('eternal','Поход или ставка'),('bowl','Дань')])
