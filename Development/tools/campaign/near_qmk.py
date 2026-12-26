# Максим: Максимильянская империя. Банк Льва, приёмы послов, санкции сильнейшему, корона или кимоно
from near import *
N=Nation('qmk','QMK'); f=N.f; ev=N.ev; EV=N.EV; TECH=N.TECH; to=N.to; WG=N.WG; use=N.use
CAP=375; PORT=385; ADAM=(279,294,328,344); STEP=(302,318,332,333)
_tt={}
def once(k,v):
    if k not in _tt: _tt[k]=N.TT(k,v)
    return _tt[k]
def SQ(n,state='capital_scope',t='Львиная гвардия',xp=0.5): return f'{once(f"sq_{n}"+("b" if t!="Львиная гвардия" else ""),f"Встанут в строй: §G{n}§! "+("дивизии Чёрных Перчаток" if t!="Львиная гвардия" else "дивизии Львиной гвардии")+".")} hidden_effect = {{ {state} = {{ {unit(t,n,xp)} }} }}'
def GOLD(n): return f'{once(f"gold_{n}".replace("-","m"),f"Казна Банка Льва: §{"G+" if n>0 else "R"}{n}§!.")} hidden_effect = {{ QMK = {{ add_to_variable = {{ pact_bank = {n} }} }} }}'
# ---------- духи ----------
N.idea('empire','Империя в белых перчатках','Объявить войну здесь можно, но сначала надо поклониться. Поклон репетируют неделю.','king_handled','stability_factor = 0.10 army_org_factor = 0.05 political_power_gain = 0.20')
N.idea('coins','Монета с правильным львом','На старой монете лев был похож на кота. Коты подали жалобу и выиграли.','economic_increase','consumer_goods_factor = -0.05 industrial_capacity_factory = 0.06')
N.idea('two','Две валюты, один кассир','Кассир путает крону и рубль, поэтому берёт обе.','foreign_capital','trade_opinion_factor = 0.25 production_speed_buildings_factor = 0.10')
N.idea('vault','Хранилище под троном','Трон стоит на золоте. Стоит ровно, качаются только послы.','economic_increase','industrial_capacity_factory = 0.12 production_speed_buildings_factor = 0.15 consumer_goods_factor = -0.05')
N.idea('table','Стол на трёх послов','Стульев три, послов пять. Лишние стоят и нервничают.','conference','political_power_factor = 0.15 improve_relations_maintain_cost_factor = -0.30 opinion_gain_monthly_factor = 0.25')
N.idea('cloak','Один плащ на два фронта','Плащ режут пополам каждую зиму и каждую весну сшивают обратно.','wall_line','army_core_defence_factor = 0.12 dig_in_speed_factor = 0.20 land_reinforce_rate = 0.03')
N.idea('pay','Жалованье вовремя','Гвардия впервые получила деньги в тот же месяц. Один гвардеец заплакал, второй пересчитал.','morale_bonus','army_morale_factor = 0.10 training_time_army_factor = -0.12 conscription = 0.01')
N.idea('quiet','Марш без музыки','Оркестр остался дома. Враг узнаёт о гвардии по запаху полироли.','infantry_bonus','army_infantry_attack_factor = 0.08 army_org_factor = 0.05 initiative_factor = 0.08')
N.idea('roar','Лев рычит','Раньше он рычал только на гербе. Теперь просят отойти от герба.','victors_of_ww1','army_attack_factor = 0.10 breakthrough_factor = 0.08 planning_speed = 0.15')
N.idea('steel','Сталь под вальс','Плавят на три счёта. На «три» все отходят.','industrial_concern_2','production_factory_max_efficiency_factor = 0.08 production_factory_efficiency_gain_factor = 0.10')
N.idea('opera','Пушки в оперном театре','В первом ряду сидят артиллеристы. Аплодируют залпом.','artillery_manufacturer_1','army_artillery_attack_factor = 0.12 industrial_capacity_factory = 0.05')
N.idea('crown','Корона не снимается','Пробовали снять на ночь. Держава не уснула.','king_handled','stability_factor = 0.10 army_core_defence_factor = 0.10 industrial_capacity_factory = 0.10 political_power_factor = 0.10')
N.idea('emperor','Дважды коронованный','Первая корона была тесная. Вторая тоже, но уже никто не решился сказать.','victors_of_ww1','army_attack_factor = 0.10 army_org_factor = 0.08 industrial_capacity_factory = 0.12 max_surrender_limit_offset = 0.10')
N.idea('seal','Печать на весь материк','Без печати не ходят поезда, письма и коты.','political_support','political_power_gain = 0.30 justify_war_goal_time = -0.25 subjects_autonomy_gain = -0.20')
N.idea('black','Чёрные перчатки','Белые отдали в стирку. Стирка закрыта навсегда.','infantry_bonus','army_attack_factor = 0.12 army_infantry_attack_factor = 0.05 army_org_factor = 0.05')
N.idea('dark','Свет в тронном зале погашен','Послы находят дорогу на ощупь. Обратно не находят.','oppression','war_support_factor = 0.25 army_attack_factor = 0.08 justify_war_goal_time = -0.40 stability_factor = -0.05')
# духи игроков
N.idea('loan','Деньги Короны','Строить легко, когда строишь на чужие. Срок ровно год.','foreign_capital','industrial_capacity_factory = 0.08 production_speed_buildings_factor = 0.15 consumer_goods_factor = -0.03')
N.idea('late','Должник Короны','На бирже твою подпись узнают и смеются. Дух уйдёт, когда закроешь долг.','economic_crisis','industrial_capacity_factory = -0.12 political_power_factor = -0.15 stability_factor = -0.05 trade_opinion_factor = -0.20')
N.idea('creditor','Проценты капают','Сосед должен тебе. Он очень вежливый и очень грустный.','economic_increase','political_power_gain = 0.35 industrial_capacity_factory = 0.04')
N.idea('owes','Проценты вытекают','Каждое утро почтальон приносит счёт и сочувствует.','economic_crisis','political_power_gain = -0.35 industrial_capacity_factory = -0.04')
S=[('sanc_1','Лев недоволен','На приёме тебе не предложили чай. Послы переглянулись.','industrial_capacity_factory = -0.06 consumer_goods_factor = 0.03 trade_opinion_factor = -0.25'),
('sanc_2','Лев очень недоволен','Твоё имя произносят шёпотом, а твой посол пьёт воду из-под крана.','industrial_capacity_factory = -0.12 consumer_goods_factor = 0.05 political_power_factor = -0.10 trade_opinion_factor = -0.50'),
('sanc_3','Лев встал','Когда он встаёт, садятся биржи. Следующий приём будет последним.','industrial_capacity_factory = -0.18 consumer_goods_factor = 0.08 political_power_factor = -0.20 stability_factor = -0.05 trade_opinion_factor = -0.75')]
for k,n,d,m in S: N.idea(k,n,d,'economic_crisis',m)
N.idea('modest','Акт о скромности','Обещал ничего не завоёвывать четыре месяца. Карту повернули лицом к стене.','constitutional_guarantees','stability_factor = 0.05 war_support_factor = -0.10 justify_war_goal_time = 1.00')
N.idea('scholar','Императорская стипендия','Пять учеников уехали учиться. Вернулись шестеро, и у всех прекрасные манеры.','research_bonus','research_speed_factor = 0.06 political_power_factor = 0.05')
# ---------- фокусы ----------
X=22
f('gloves',X,0,4,'Снять белые перчатки','Император снял перчатки. Зал ахнул. Он просто хотел взять пирожное.','focus_HABSBURG_bring_back_royal_and_imperial_hussars',use('empire')+' '+EV(1),ai=100)
# банк
f('silver',8,1,4,'Пересчитать серебро в Порту Короны','Считали трое. Сошлось у того, кто не умеет.','focus_GER_the_swiss_gold',CIV(PORT,2)+' '+GOLD(200),'gloves',ai=100)
f('coins',6,2,5,'Перечеканить монеты','Льва нарисовали заново. Теперь он строгий и смотрит на сдачу.','focus_CHL_strengthen_the_central_bank',use('coins')+' '+GOLD(100),'silver',ai=70)
f('two',10,2,5,'Признать обе валюты','Крона и рубль встретились в кассе и сделали вид, что не знакомы.','focus_generic_british_trade',use('two')+' '+CIV(401,1),'silver',ai=60)
f('bank',8,3,5,'Открыть Банк Льва','Дверь тяжёлая, ручка внутри. Зайти легко.','focus_AFG_afghan_bank',CIV(CAP,2)+' '+N.TT('bank','Пятеро правителей смогут §Yбрать займы§! у Короны. Кто не вернёт за год, пожалеет.')+' '+HID('set_country_flag = pact_qmk_bank '+' '.join(f'{t} = {{ if = {{ limit = {{ exists = yes is_subject = no }} country_event = {{ id = pact_qmk.10 days = {4+6*i} }} }} }}' for i,t in enumerate(('QIM','QDV','QDN','QAD','QMD')))),'coins two',ai=120)
f('percent',6,4,5,'Дописать мелким шрифтом','Шрифт такой мелкий, что юрист читал его с лупой и вышел седым.','focus_generic_money_for_equipment',GOLD(300)+' '+PP(80)+' '+N.TT('percent','Возврат займа подорожает на треть.')+' '+HID('set_country_flag = pact_qmk_small')+' '+MIL(CAP,1),'bank',ai=50)
f('collect',10,4,5,'Нанять вежливых коллекторов','Стучат тихо. Уходят с дверью.','goal_generic_dangerous_deal',SQ(3)+' '+N.TT('collect','Должник, который просрочил заём, увидит на границе гвардию: Максим получит повод к войне.')+' '+HID('set_country_flag = pact_qmk_collect'),'bank',ai=60)
f('vault',8,5,6,'Выкопать хранилище под троном','Копали золотую яму. Нашли старую золотую яму.','goal_generic_construct_civ_factory',use('vault')+' '+CIV(CAP,3)+' '+GOLD(500),'percent collect',N.CT('vault','В казне Банка Льва хотя бы §Y500§!.','check_variable = { pact_bank > 499 }'),ai=80)
# послы
f('ambass',16,1,4,'Накрыть стол на трёх послов','Послов пять. Кому не хватило стула, тот и подорожал.','focus_generic_public_meetings',use('table')+' '+N.TT('ambass','§RНачнутся приёмы.§! Раз в три месяца лев выбирает самого сильного из пятерых и вводит санкции, а самому слабому помогает.')+' '+HID('set_country_flag = pact_qmk_table'),'gloves',ai=110)
f('letters',14,2,5,'Ответить сенату стихами','Сенат спросил про бюджет. Ответ в рифму, и сенат до сих пор ищет в нём цифры.','focus_generic_advisors','add_stability = 0.08 '+EV(4)+' '+TECH('industry',1,1.0,'letters'),'ambass',ai=50)
f('nurik',18,2,5,'Впустить гонца Нурика','Гонец въехал в зал на коне. Конь поклонился лучше гонца.','focus_generic_horse_studs',EV(3)+' '+FORT(302,2)+' '+FORT(318,1),'ambass',ai=60)
f('small',16,3,5,'Взять малых под плащ','Под плащом тесно, зато тепло и не бьют.','focus_generic_little_entente',N.TT('small','Максим гарантирует независимость §Yчетырёх малых стран§!. Тронешь их, и придёт лев.')+' '+HID('every_other_country = { limit = { OR = { tag = QRS tag = QLP tag = QNS tag = QTS } is_subject = no NOT = { has_war_with = ROOT } } ROOT = { give_guarantee = PREV } }')+' '+PP(60),'letters nurik','date > 1936.11.1',ai=80)
f('act',14,4,5,'Написать Акт о скромности','Документ на одной странице. Страница очень большая.','focus_generic_diplomatic_treaty',N.TT('act','Санкции начнут сразу со второй ступени.')+' '+HID('set_country_flag = pact_qmk_hard')+' '+PP(100)+' '+CIV(CAP,1),'small',ai=60)
f('pupil',18,4,5,'Взять ученика ко двору','Ученик спросил, где татами. Ему показали паркет.','focus_generic_education','add_research_slot = 1 '+to('QMD',17,3)+' '+TECH('electronics',1,1.0,'pupil'),'small',ai=60)
f('league',16,5,6,'Собрать Лигу Льва','Вступают добровольно. Лев сидит у входа и смотрит.','goal_generic_alliance',N.TT('league','Малые страны войдут в §YЛигу Льва§!. Если самый сильный из пятерых трижды не послушает льва, §Rвся Лига пойдёт на него войной§!.')+' '+HID('set_country_flag = pact_qmk_league if = { limit = { is_in_faction = no is_subject = no } create_faction = pact_qmk_league_name } if = { limit = { is_faction_leader = yes } every_other_country = { limit = { OR = { tag = QRS tag = QLP tag = QNS tag = QTS } is_ai = yes is_subject = no is_in_faction = no NOT = { has_war_with = ROOT } } ROOT = { add_to_faction = PREV } add_ai_strategy = { type = alliance id = "QMK" value = 400 } } } news_event = { id = pact_qmk.72 }')+' '+SQ(3),'act pupil','is_subject = no date > 1937.3.1',ai=90)
N.loc('pact_qmk_league_name','Лига Льва')
# армия
f('guardp',28,1,4,'Выдать гвардии жалованье','Гвардия решила, что это прощальный подарок, и построилась ровнее.','focus_PER_expand_imperial_guard',use('pay')+' '+MAN(15000)+' '+GOLD(-50),'gloves',ai=90)
f('march',26,2,5,'Маршировать без музыки','Барабан сняли, шаг остался. Скрипач идёт в строю и страдает.','focus_JAP_empower_the_shogun',use('quiet')+' '+TECH('infantry_weapons',2,1.0,'march')+' '+EQ('infantry_equipment',3000),'guardp',ai=70)
f('horse',30,2,5,'Открыть императорский манеж','Лошади танцуют лучше послов. Послам обидно.','goal_generic_cavalry',XP(35)+' '+EQ('support_equipment',250)+' '+TECH('support_tech',2,1.0,'horse')+' '+MIL(408,1),'guardp',ai=50)
f('lionh',28,3,5,'Построить Львиную гвардию','Рост одинаковый, усы одинаковые. Одного нарисовали.','focus_BEL_order_of_the_golden_lion',SQ(6,xp=0.7)+' '+EQ('artillery_equipment',200),'march horse',ai=100)
f('cloak',26,4,5,'Держать два фронта одним плащом','Восток занимает Адам, север занимает степь. Плащ натянулся и трещит.','goal_generic_fortify_city',use('cloak')+' '+' '.join(FORT(s,3) for s in ADAM),'lionh',ai=80)
f('steppe',30,4,5,'Поставить крепости у степи','Кочевники приезжали посмотреть. Спросили, где у крепости педали.','focus_generic_mountain_fortification',' '.join(FORT(s,3) for s in STEP)+' '+TECH('construction_tech',1,1.0,'steppe'),'lionh',ai=70)
f('roar',28,5,5,'Научить льва рычать','Лев на гербе открыл рот. Герольд теперь работает в другом конце зала.','focus_SWE_the_lion_of_the_north',use('roar')+' '+XP(40)+' '+SQ(3),'cloak steppe',ai=80)
f('back',28,6,6,'Посмотреть, куда смотрит лев','Лев на гербе смотрит на Адама. Адам смотрит на Данияла. Очень удобно.','goal_generic_territory_or_war',WG('QAD',[270,301,319],[270,301,319])+' '+N.TT('back','§RКогда Адам уйдёт воевать, лев ударит ему в спину.§!')+' '+HID('set_country_flag = pact_qmk_ready_back')+' '+SQ(4,'294'),'roar','date > 1937.5.1 NOT = { is_in_faction_with = QAD }',ai=90)
# корона или кимоно
f('crown',X-1,7,6,'Оставить корону себе','Коробку с кимоно вернули Ордену. Вместе с коробкой вернули посла.','focus_generic_monarchy_1',use('crown')+' '+SQ(4)+' '+GOLD(300)+' '+HID('news_event = { id = pact_qmk.71 }'),'small|lionh',N.CT('crown','Орден уже прислал коробку.','has_country_flag = pact_qmk_box'),ai=40,ex='kimono',mod='modifier = { factor = 3 has_global_flag = pact_order_broken }')
f('kimono',X+3,7,6,'Примерить чужое кимоно','Сидит как влитое. Снять пока не получается.','focus_JAP_contact_the_masterless_samurai','if = { limit = { QOT = { exists = yes is_subject = no NOT = { has_war_with = ROOT } } } set_cosmetic_tag = PACT_ORDER_CROWN QOT = { puppet = QMK set_cosmetic_tag = PACT_DARK_ORDER QOT_pact_dark_maxim = { add_country_leader_role = { promote_leader = yes country_leader = { ideology = pact_government_qot expire = "1965.1.1.1" } } } } add_ideas = pact_crisis_crown hidden_effect = { pact_restore_ruler = yes every_other_country = { limit = { pact_big = yes } set_variable = { pact_sanc = 0 } pact_qmk_show = yes } } } '+N.TT('kimono','§RИмперия перейдёт под руку Ордена, а Максим станет новым Тёмным лордом.§! Банк закроется, долги потребуют сразу. Адама больше некому сдерживать.')+' '+HID('clr_country_flag = pact_qmk_table clr_country_flag = pact_qmk_bank set_country_flag = pact_qmk_dark news_event = { id = pact_qmk.70 } QAD = { if = { limit = { exists = yes } country_event = { id = pact_crisis.212 days = 4 } } } every_other_country = { limit = { pact_big = yes check_variable = { pact_debt > 0 } } country_event = { id = pact_qmk.21 days = 6 } }'),'small|lionh',N.CT('kimono','Орден уже прислал коробку, и он сам ещё свободен.','has_country_flag = pact_qmk_box QOT = { exists = yes is_subject = no NOT = { has_war_with = QMK } }')+' is_in_faction = no',ai=40,ex='crown',mod='modifier = { factor = 0.2 has_global_flag = pact_order_broken }')
f('sealf',X-3,8,5,'Поставить печать на весь материк','Печать тяжёлая. Чиновник тоже, поэтому справляется.','goal_generic_forceful_treaty',use('seal')+' '+PP(120)+' '+CIV(CAP,1),'crown',ai=40)
f('throne',X+1,8,5,'Расширить тронный зал','Стену сломали. За ней нашёлся ещё один трон, поменьше.','focus_generic_monarchy_2',MIL(CAP,3)+' '+CIV(CAP,2)+' '+GOLD(200),'crown',ai=40)
f('emperor',X-1,9,7,'Короноваться второй раз','Первый раз все хлопали. Второй раз все встали.','focus_ETH_the_lion_stands_firm',use('emperor')+' '+SQ(6,xp=0.7)+' '+XP(50),'sealf throne',N.CT('emperor','Империя свободна, и у неё хотя бы §Y60§! дивизий.','is_subject = no num_divisions > 59'),ai=80)
f('blackg',X+5,8,5,'Выдать чёрные перчатки','Размер один. Кому мал, тот вырастет.','goal_generic_special_forces',use('black')+' '+SQ(5,t='Чёрные Перчатки',xp=0.8),'kimono',ai=60)
f('judge',X+9,8,5,'Вызвать предателя на суд','Повестку Арману вручили через забор. Семь раз.','focus_generic_total_war',WG('QAR',[348,354,367,383],[354,367,383])+' '+HID('set_country_flag = pact_qmk_ready_qar')+' '+SQ(4,'333'),'kimono','date > 1937.10.1',ai=60)
f('darkh',X+7,9,7,'Погасить свет в тронном зале','Свечи задули. Кто остался в зале, тот принят.','focus_generic_the_giant_wakes',use('dark')+' '+SQ(6,t='Чёрные Перчатки',xp=0.8)+' '+N.TT('darkh','§RТёмный лорд сам выберет самого сильного из пятерых и пойдёт на него.§!')+' '+HID('set_country_flag = pact_qmk_ready_dark'),'blackg judge',ai=70)
# заводы
f('sugar',39,1,4,'Построить завод с колоннами','Колонны несущие. Без них завод обиделся бы.','goal_generic_construct_civ_factory',CIV(CAP,1)+' '+CIV(PORT,1)+' '+CIV(416,1),'gloves',ai=100)
f('steelw',37,2,5,'Плавить сталь под вальс','Раз, два, три, искры. Раз, два, три, врача.','focus_generic_military_industry',use('steel')+' '+RES('steel',24,CAP),'sugar',ai=80)
f('port',41,2,5,'Расширить Порт Короны','Корабли кланяются на входе. Один перестарался.','goal_generic_construct_naval_dockyard',DOCK(PORT,3)+' '+DOCK(353,2)+' '+COAST(PORT,2)+' '+TECH('naval_equipment',2,1.0,'port'),'sugar',ai=50)
f('rail',39,3,5,'Проложить рельсы к каждому балу','Раньше на бал опаздывали красиво. Теперь приходится танцевать.','goal_generic_construct_infrastructure',' '.join(INF(s,2) for s in(CAP,PORT,302,294,328))+' '+CIV(390,2),'steelw port',ai=60)
f('opera',37,4,5,'Спрятать пушки в оперном театре','Баритон берёт низкую ноту. С него сбили эту привычку: пушка отвечала.','goal_generic_army_artillery2',use('opera')+' '+MIL(CAP,2)+' '+EQ('artillery_equipment',300)+' '+TECH('artillery',2,1.0,'opera'),'rail',ai=80)
f('airf',41,4,5,'Научить оркестр летать','Трубач жалуется на встречный ветер. Барабанщик выпрыгнул вовремя.','goal_generic_air_fighter',AIR(CAP,3)+' '+MIL(PORT,1)+' '+TECH('light_air',2,1.0,'airf')+' '+TECH('air_equipment',1,1.0,'airf2'),'rail',ai=50)
f('expo',39,5,6,'Открыть выставку чудес','Главное чудо в том, что её успели достроить к открытию.','goal_generic_scientific_exchange',MIL(CAP,3)+' '+CIV(PORT,2)+' '+TECH('industry',3,1.0,'expo')+' '+GOLD(200),'opera airf','num_of_civilian_factories > 24',ai=80)
# ---------- события Максима ----------
ev(1,'Белые перчатки','Император Максимильян снял перчатку на приёме, и зал перестал дышать. По уставу снятая перчатка значит войну. Послы уже бежали к каретам, когда выяснилось, что он тянулся к пирожному.\\n\\nПирожное съели в полной тишине. Канцлер просит решить, что записать в протокол.','royal_palace',[
 ('Записать: император предупреждал.','',12,'add_war_support = 0.08 '+XP(20)),
 ('Записать: пирожное было хорошее.','',9,'add_stability = 0.06 '+GOLD(50))],days=30)
ev(2,'Орден прислал коробку','Мастера Ордена приехали с длинной коробкой. Внутри чёрное кимоно, пояс и записка: «Прежний хозяин ушёл. Мы искали лучшего и нашли».\\n\\nКимоно подходит по размеру. Канцлер клянётся, что мерку никто не снимал.','imperial_conference',[
 ('Поставить коробку к трону. Подумаю.','',12,PP(50)+' '+HID('set_country_flag = pact_qmk_box')),
 ('Поставить в шкаф. И закрыть шкаф.','',8,'add_stability = 0.05 '+HID('set_country_flag = pact_qmk_box'))],days=30)
ev(3,'Гонец Нурика','Гонец хана въехал в тронный зал верхом, съел фрукты из вазы и передал на словах: «Хан спрашивает, где у вас север».\\n\\nКанцлер показал на окно. Гонец поблагодарил, забрал вазу и уехал. Генералы смотрят на север и нервничают.','SOV_mongolia_cavalry',[
 ('Укрепить север.','',13,' '.join(FORT(s,2) for s in STEP)),
 ('Отправить следом счёт за вазу.','',8,GOLD(40)+' '+PP(40))],days=30)
ev(4,'Сенат против вальса','Сенат посчитал, что балы стоят как три дивизии. Император посчитал, что сенат стоит как четыре.\\n\\nОбе стороны правы. Осталось решить, на чём сэкономить.','generic_conference',[
 ('На балах. На один.','',11,CIV(CAP,1)+' add_stability = 0.02'),
 ('На сенате. На первом ряду.','',9,PP(100)+' add_stability = -0.03')],days=30)
# ---------- банк ----------
def LOAN(): return 'add_political_power = 100 '+EQ('infantry_equipment',4000)+' '+EQ('support_equipment',80)+' '+N.use('loan',365)+' custom_effect_tooltip = pact_qmk_loan_tt hidden_effect = { add_to_variable = { pact_debt = 1 } if = { limit = { NOT = { has_active_mission = pact_qmk_debt_m } } activate_mission = pact_qmk_debt_m } QMK = { add_to_variable = { pact_bank = -100 } } }'
N.loc('pact_qmk_loan_tt','Долг вырастет на один заём. §RВернуть нужно за год:§! 130 политвласти и 4500 винтовок за каждый.')
ev(10,'Открылся Банк Льва','Максим открыл банк и прислал приглашение на золотой бумаге. Деньги дают сразу, без вопросов и с улыбкой. Улыбка включена в договор.\\n\\nВнизу страницы есть строчка мелким шрифтом. Прочитать её смог только кот казначея, и теперь он не ест.'+GO+'Заём сразу даёт политвласть, винтовки и заводы работают лучше. Через год долг надо вернуть, иначе Корона придёт за ним сама. Брать и возвращать можно во вкладке «Опасные соседи».','generic_stock_traders',[
 ('Взять первый заём.','',11,LOAN()),
 ('Прочитать мелкий шрифт.','',10,PP(35)+' '+XP(10)),
 ('Вернуть бумагу. Золото оставить.','',8,'add_stability = 0.04 '+PP(15))],days=40)
GUARD='var:pact_gate = { '+unit('Львиная гвардия',9,0.6,'QMK',True)+' }'
FAR='if = { limit = { NOT = { pact_lion_touch = yes } has_variable = pact_gate } custom_effect_tooltip = pact_near_gate_next_tt }'
ev(11,'Срок вышел','Год прошёл. Вежливый человек в белых перчатках сел в твоём кабинете, достал часы и ничего не говорит.\\n\\nЧасы очень громкие. За окном такие же вежливые люди описывают мебель, памятник и твоего коня.'+GO+'Пока долг не закрыт, заводы и власть работают хуже. Вернуть его можно во вкладке «Опасные соседи».','generic_stock_traders',[
 ('Коня не отдам.','',12,N.use('late')+' add_war_support = 0.04 '+'if = { limit = { QMK = { has_country_flag = pact_qmk_collect } } '+once('knock','§RЧерез 60 дней к тебе придёт Львиная гвардия.§! Закроешь долг раньше, и никто не придёт.')+' '+FAR+' } '+HID('set_country_flag = pact_qmk_overdue QMK = { add_to_variable = { pact_bank = 50 } if = { limit = { is_ai = no has_country_flag = pact_qmk_collect NOT = { has_war_with = ROOT } } create_wargoal = { type = annex_everything target = ROOT expire = 400 } } }')),
 ('Отдать завод и закрыть один заём.','any_owned_state = { is_core_of = ROOT industrial_complex > 1 }',11,once('factory','Один гражданский завод уйдёт Короне. Долг станет меньше на один заём.')+' hidden_effect = { random_owned_controlled_state = { limit = { is_core_of = ROOT industrial_complex > 1 } remove_building = { type = industrial_complex level = 1 } } add_to_variable = { pact_debt = -1 } if = { limit = { check_variable = { pact_debt > 0 } } activate_mission = pact_qmk_debt_m } }')],days=30,imm='hidden_effect = { pact_near_pick_gate = yes }')
ev(12,'Помощь под плащом','Лев заметил, что тебе хуже всех. На границе стоит обоз с гербом: винтовки, мука и скрипач.\\n\\nСкрипача просят вернуть. Остальное можно оставить.','generic_handshake',[
 ('Спасибо. Скрипачу тоже.','',14,EQ('infantry_equipment',4000)+' '+PP(60)+' '+MAN(15000)),
 ('Лучше заводами.','',11,'random_owned_controlled_state = { limit = { is_core_of = ROOT } add_extra_state_shared_building_slots = 2 add_building_construction = { type = industrial_complex level = 2 instant_build = yes } }'),
 ('Нам не нужна жалость.','',4,'add_war_support = 0.10 add_stability = 0.05')],days=40)
YIELD=once('yield','Недовольство льва станет меньше на ступень.')+' hidden_effect = { pact_qmk_mercy = yes }'
SANC=once('sanc','Начнут действовать §Rсанкции Короны§!. Снять их можно во вкладке «Опасные соседи».')+' hidden_effect = { pact_qmk_sanction = yes }'
ev(13,'Приём трёх послов','На приёме у Максима три стула. Твоему послу досталась стена. Император обошёл гостей, остановился напротив и сказал: «Вы так выросли. Это видно даже отсюда».\\n\\nЧая не дали. Наутро биржа перестала брать твои деньги.'+GO+'Лев сдерживает самого сильного из пятерых. Можно задобрить его, пообещать не воевать или терпеть. На четвёртый раз он придёт сам.','imperial_conference',[
 ('Терпеть. Мы и правда выросли.','',12,SANC+' add_war_support = 0.05'),
 ('Прислать свой чай. (80 политвласти)','has_political_power > 79',9,PP(-80)+' add_stability = 0.02'),
 ('Подписать Акт о скромности на 4 месяца.','has_war = no',8,N.use('modest',120)+' '+PP(30))],days=40)
ev(14,'Гвардия у порога','Вежливый человек в белых перчатках встал, убрал часы в карман и открыл дверь. За дверью стояла Львиная гвардия. Все вытерли ноги.\\n\\nПамятник уже грузят. Конь идёт сам, он давно собрал вещи.'+GO+'Война идёт за долг. Закроешь все займы во вкладке «Опасные соседи», и гвардия уйдёт в тот же день.','royal_palace',[
 ('Памятник не отдам!','',12,GATE_TT+' add_war_support = 0.12 '+MAN(20000)),
 ('Считать мелочь.','',10,GATE_TT+' '+PP(60)+' add_stability = 0.03')],days=30)
ev(15,'Последний приём','Лев встал. Послы встали тоже, потому что сидеть страшно. Максим положил перед твоим послом белую перчатку и вышел.\\n\\nПирожных в зале не было.'+GO+'Через §R30 дней§! Максим и его Лига объявят войну. Можно отдать дань и подписать Акт о скромности или готовить оборону.','royal_palace',[
 ('Поднять перчатку.','',12,'add_war_support = 0.15 '+N.use('ready',90)+' '+once('come','§RЧерез 30 дней начнётся война с Короной.§!')+' '+FAR+' hidden_effect = { QMK = { set_variable = { pact_top_target = ROOT } set_country_flag = pact_qmk_ready_top } }'),
 ('Вернуть перчатку с поклоном. (150 политвласти, 4000 винтовок)','has_political_power > 149 has_equipment = { infantry_equipment > 3999 }',10,PP(-150)+' add_equipment_to_stockpile = { type = infantry_equipment amount = -4000 } '+N.use('modest',180)+' '+once('reset','Лев сядет обратно. Недовольство снизится до первой ступени.')+' hidden_effect = { set_variable = { pact_sanc = 1 } pact_qmk_show = yes QMK = { add_to_variable = { pact_bank = 200 } } }')],days=30,imm='hidden_effect = { pact_near_pick_gate = yes }')
N.idea('ready','Перчатка на столе','Её никто не трогает. Уборщица протирает вокруг.','war_preparation','army_core_defence_factor = 0.10 mobilization_speed = 0.50 industrial_capacity_factory = 0.05')
ev(16,'Твой долг перекупили','Корона продала твой долг. Новый хозяин: §Y[?pact_creditor.GetNameDef]§!. Он прислал открытку с котом и подписью «Теперь ты должен мне».\\n\\nПроценты он считает сам и, кажется, получает от этого удовольствие.'+GO+'Проценты будут капать ему год. Заодно у него теперь есть повод к войне. Закроешь долг, и капать перестанет.','generic_stock_traders',[
 ('Открытку сохранить. Как улику.','',12,'add_war_support = 0.07'),
 ('Послать открытку в ответ.','',9,PP(25)+' add_stability = 0.02')],days=30)
ev(17,'Императорская стипендия','Максим зовёт к себе лучшего ученика из зала Мадияра. Обещает стол, библиотеку и уроки танцев. Ученик уже собрал вещи и репетирует поклон.\\n\\nМастера ворчат: уедет борец, вернётся придворный.','royal_palace',[
 ('Пусть едет.','',12,N.use('scholar',500)+' add_war_support = -0.02'),
 ('Пусть едет и всё запоминает.','',10,XP(30)+' '+TECH('electronics',1,1.0,'spy')),
 ('У нас свои танцы.','',8,'add_war_support = 0.07 '+MAN(10000))],days=45)
ev(18,'Лев ударил в спину','Пока Адам смотрел на фронт, сзади открылась дверь. Вошла Львиная гвардия в белых перчатках, вытерла ноги и заняла прихожую.\\n\\nНа гербе Максима лев всегда смотрел на Адама. Все думали, что это украшение.','generic_battle',[
 ('Развернуть половину армии.','',13,'add_war_support = 0.12 '+EQ('infantry_equipment',3500)),
 ('Держать прихожую ополчением.','',10,MAN(60000)+' add_stability = -0.04')],days=30)
ev(20,'Лига Льва зовёт','Лев идёт на §Y[?QMK.pact_top_target.GetNameDef]§! и ищет, кто пойдёт рядом. В письме два стула, карта и вопрос: «С нами или мимо?»\\n\\nПосол ждёт ответа и рассматривает твои шторы.','generic_conference',[
 ('С вами. Стул у окна.','is_in_faction = no is_subject = no QMK = { is_faction_leader = yes NOT = { has_war_with = ROOT } }',8,once('league_in','Ты войдёшь в Лигу Льва.')+' hidden_effect = { QMK = { add_to_faction = ROOT } add_ai_strategy = { type = alliance id = "QMK" value = 300 } } '+EQ('infantry_equipment',2500)),
 ('Мимо. Но оружие продам.','',11,PP(80)+' '+'random_owned_controlled_state = { limit = { is_core_of = ROOT } add_extra_state_shared_building_slots = 1 add_building_construction = { type = arms_factory level = 1 instant_build = yes } }'),
 ('Предупредить того, на кого идут.','',7,once('warn','Он узнает о войне заранее и получит 60 политвласти и 2000 винтовок.')+' hidden_effect = { QMK = { var:pact_top_target = { add_political_power = 60 add_equipment_to_stockpile = { type = infantry_equipment amount = 2000 } } } }')],days=30)
ev(21,'Банк закрыт на медитацию','На дверях Банка Льва висит чёрная табличка: «Закрыто. Медитируем». Максим сменил корону на кимоно, и долги теперь собирают мастера Ордена.\\n\\nОни не считают проценты. Они просто смотрят.','generic_stock_traders',[
 ('Вернуть всё сейчас. (120 политвласти)','has_political_power > 119',11,PP(-120)+' '+once('free','Долг будет закрыт полностью.')+' hidden_effect = { set_variable = { pact_debt = 0 } pact_qmk_free = yes }'),
 ('Выдержать взгляд.','',11,'add_war_support = 0.08 add_stability = -0.05 '+once('free2','Долг спишут, но Орден этого не забудет.')+' hidden_effect = { set_variable = { pact_debt = 0 } pact_qmk_free = yes QOT = { add_opinion_modifier = { target = ROOT modifier = pact_qmk_debt } } }')],days=30)
ev(63,'Последний вальс','Музыка кончилась. Максим стоит посреди пустого зала в белых перчатках и ждёт, кто выйдет к нему первым. Вышел ты.\\n\\nПод троном золото, вокруг лучшая гвардия на материке. Лев на гербе впервые смотрит в пол.','GER_bormann',[
 ('Золото.','',13,PP(250)+' random_owned_controlled_state = { limit = { is_core_of = ROOT } add_extra_state_shared_building_slots = 6 add_building_construction = { type = industrial_complex level = 4 instant_build = yes } add_building_construction = { type = arms_factory level = 2 instant_build = yes } } '+HID('set_variable = { pact_debt = 0 } pact_qmk_free = yes')),
 ('Гвардию.','',12,N.TT('take','Пять дивизий §GЛьвиной гвардии§! перейдут к тебе. Долги забудут.')+' hidden_effect = { set_variable = { pact_debt = 0 } pact_qmk_free = yes '+tpl('Львиная гвардия',[('infantry',7),('artillery_brigade',2)],['engineer','artillery','recon'])+' capital_scope = { '+unit('Львиная гвардия',5,0.8)+' } }'),
 ('Последний танец.','',6,'add_stability = 0.15 add_war_support = 0.05 '+HID('set_variable = { pact_debt = 0 } pact_qmk_free = yes'))],days=40)
# ---------- новости ----------
def news(n,t,d,pic,o): ev(n,t,d,pic,[(o,'',10,'custom_effect_tooltip = pact_near_news_tt')],days=30,news=True,major=True)
news(70,'Император надел кимоно','Максимильян снял корону и вышел к народу в чёрном кимоно. Орден нашёл нового Тёмного лорда, а империя нашла себе хозяина.\\n\\nБанк закрыт. Белые перчатки раздают на улицах. Адам впервые за год спит спокойно.','king_speech','Кажется, стало темнее.')
news(71,'Коробку вернули','Орден предложил Максиму кимоно Тёмного лорда. Император вернул коробку, пояс и посла, перевязав всё одной лентой.\\n\\nКорона осталась на месте. Место Тёмного лорда по-прежнему свободно.','royal_visit','Лев остался львом.')
news(72,'Лига Льва','Малые страны собрались под плащом Максима. Устав простой: кто станет слишком большим, на того идут все.\\n\\nБольшие страны срочно втягивают животы.','eng_imperial_conference','Мы совсем не большие.')
news(73,'Лев ударил Адама в спину','Адам ушёл воевать и забыл закрыть заднюю дверь. Львиная гвардия вошла в белых перчатках и не оставила отпечатков.\\n\\nИмператор сказал, что предупреждал. Герб подтверждает.','german_soldiers','Проверить свою заднюю дверь.')
# ---------- решения игроков ----------
CC='pact_near_cat'; ALIVE='QMK = { exists = yes is_subject = no }'
N.dec(CC,'loan_d','Взять заём у Короны','Сразу: 100 политвласти, 4000 винтовок и год хорошей работы заводов. §RЧерез год вернуть 130 политвласти и 4500 винтовок.§! Не больше трёх займов.','generic_fundraising',f'''		allowed = {{ pact_big = yes }}
		visible = {{ {ALIVE} QMK = {{ has_country_flag = pact_qmk_bank }} NOT = {{ has_war_with = QMK }} }}
		available = {{ check_variable = {{ pact_debt < 3 }} NOT = {{ has_idea = pact_qmk_i_late }} QMK = {{ check_variable = {{ pact_bank > 99 }} }} }}
		cost = 0
		days_re_enable = 90
		ai_will_do = {{ factor = 1 }}
		complete_effect = {{ {LOAN()} }}
''')
def repay(k,tr,pp,rifles): N.dec(CC,k,'Вернуть один заём',f'Отдать {rifles} винтовок и {pp} политвласти. Кто закрыл все займы, тот может спать спокойно.','generic_form_nation',f'''		allowed = {{ pact_big = yes }}
		visible = {{ check_variable = {{ pact_debt > 0 }} {tr} }}
		available = {{ has_equipment = {{ infantry_equipment > {rifles-1} }} }}
		cost = {pp}
		days_re_enable = 0
		ai_will_do = {{ factor = 3 }}
		complete_effect = {{ add_equipment_to_stockpile = {{ type = infantry_equipment amount = -{rifles} }} custom_effect_tooltip = pact_qmk_repay_tt hidden_effect = {{ add_to_variable = {{ pact_debt = -1 }} QMK = {{ if = {{ limit = {{ exists = yes }} add_to_variable = {{ pact_bank = 140 }} add_equipment_to_stockpile = {{ type = infantry_equipment amount = {rifles} producer = ROOT }} }} }} if = {{ limit = {{ check_variable = {{ pact_debt < 1 }} }} pact_qmk_free = yes }} }} }}
''')
N.loc('pact_qmk_repay_tt','Долг станет меньше на один заём.')
repay('repay','NOT = { QMK = { has_country_flag = pact_qmk_small } }',130,4500)
repay('repay_big','QMK = { has_country_flag = pact_qmk_small }',170,6000)
N.dec(CC,'debt_m','Вернуть займы: [?pact_debt|R0]','Верни займы до конца срока. Иначе придут вежливые люди, а заводы и власть станут работать хуже.','generic_confiscation','''		allowed = { pact_big = yes }
		activation = { always = no }
		available = { custom_trigger_tooltip = { tooltip = pact_qmk_debt_need OR = { check_variable = { pact_debt < 1 } QMK = { exists = no } } } }
		days_mission_timeout = 365
		is_good = no
		fire_only_once = no
		complete_effect = { hidden_effect = { set_variable = { pact_debt = 0 } pact_qmk_free = yes } }
		timeout_effect = { custom_effect_tooltip = pact_qmk_debt_out_tt hidden_effect = { country_event = pact_qmk.11 } }
''')
N.loc('pact_qmk_debt_need','Все займы возвращены.'); N.loc('pact_qmk_debt_out_tt','К тебе придут из банка.')
N.dec(CC,'buyout','Перекупить долг: [FROM.GetNameDef]','Сосед должен Короне. Заплати за него, и он будет должен тебе: год процентов и повод к войне.','generic_prepare_civil_war',f'''		allowed = {{ pact_big = yes }}
		targets = {{ QIM QDV QDN QAD QMD }}
		target_trigger = {{ FROM = {{ exists = yes is_subject = no NOT = {{ tag = ROOT }} }} }}
		visible = {{ {ALIVE} FROM = {{ check_variable = {{ pact_debt > 0 }} NOT = {{ has_idea = pact_qmk_i_owes }} }} }}
		available = {{ has_equipment = {{ infantry_equipment > 2999 }} NOT = {{ has_war_with = QMK }} NOT = {{ has_idea = pact_qmk_i_creditor }} }}
		cost = 90
		days_re_enable = 200
		ai_will_do = {{ factor = 1 }}
		complete_effect = {{ add_equipment_to_stockpile = {{ type = infantry_equipment amount = -3000 }} {N.use('creditor',365)} create_wargoal = {{ type = annex_everything target = FROM expire = 500 }} hidden_effect = {{ FROM = {{ set_variable = {{ pact_creditor = ROOT }} add_timed_idea = {{ idea = pact_qmk_i_owes days = 365 }} {EV(16,1)} }} QMK = {{ add_to_variable = {{ pact_bank = 100 }} }} }} }}
''')
N.dec(CC,'gift','Подарок ко двору','Картина, где лев стройнее, чем в жизни. Недовольство льва станет меньше на ступень.','generic_form_nation',f'''		allowed = {{ pact_big = yes }}
		visible = {{ {ALIVE} check_variable = {{ pact_sanc > 0 }} NOT = {{ has_war_with = QMK }} }}
		available = {{ QMK = {{ NOT = {{ has_country_flag = pact_qmk_ready_top }} }} }}
		cost = 90
		days_re_enable = 60
		ai_will_do = {{ factor = 3 }}
		complete_effect = {{ {YIELD} }}
''')
N.dec(CC,'complain','Пожаловаться льву: [FROM.GetNameDef]','Лев слушает внимательно, если сосед и правда сильнее тебя. Санкции для него вырастут на ступень. §RСосед узнает, кто жаловался.§!','generic_political_discourse',f'''		allowed = {{ pact_big = yes }}
		targets = {{ QIM QDV QDN QAD QMD }}
		target_trigger = {{ FROM = {{ exists = yes is_subject = no NOT = {{ tag = ROOT }} }} }}
		visible = {{ {ALIVE} QMK = {{ has_country_flag = pact_qmk_table }} }}
		available = {{ custom_trigger_tooltip = {{ tooltip = pact_qmk_complain_need FROM = {{ check_variable = {{ pact_power > ROOT.pact_power }} check_variable = {{ pact_sanc < 3 }} }} }} NOT = {{ has_war_with = QMK }} }}
		cost = 70
		days_re_enable = 240
		ai_will_do = {{ factor = 1 }}
		complete_effect = {{ custom_effect_tooltip = pact_qmk_complain_tt hidden_effect = {{ FROM = {{ set_variable = {{ pact_teller = ROOT }} pact_qmk_sanction = yes {EV(19,2)} }} }} }}
''')
N.loc('pact_qmk_complain_need','Он сильнее тебя, и санкции ещё есть куда поднимать.'); N.loc('pact_qmk_complain_tt','Санкции против [FROM.GetNameDef] вырастут на ступень.')
ev(19,'На тебя пожаловались','У императора лежит жалоба на трёх листах. В ней ты громко ездишь на танках, занимаешь много места на карте и не здороваешься.\\n\\nПодпись разборчивая: §Y[?pact_teller.GetNameDef]§!. Лев прочитал, вздохнул и поставил печать. Санкции стали тяжелее.','generic_read_write',[
 ('Теперь точно не поздороваюсь.','',12,'add_war_support = 0.06 '+PP(20)),
 ('Прислать ему открытку «Привет».','',9,'add_stability = 0.05')],days=30)
# ---------- статус ----------
N.text('GetCrownState',[('exists = no','Империи больше нет, вальс играет соседний двор.'),('has_country_flag = pact_qmk_dark','§RТёмный лорд в кимоно.§! Банк закрыт, приёмы отменены.'),('is_subject = yes','Служит другому: [QMK.OVERLORD.GetNameDef].'),
 ('has_country_flag = pact_qmk_ready_top','§RПерчатка брошена.§! Лев идёт на [?QMK.pact_top_target.GetNameDef].'),
 ('has_country_flag = pact_qmk_table has_variable = pact_first','Самый сильный на приёме: [?QMK.pact_first.GetNameDef].'),
 ('','Танцует вальс и считает серебро.')])
N.text('GetDebtState',[('check_variable = { pact_debt > 0 } check_variable = { pact_sanc > 0 }','Твой долг: §R[?pact_debt|0]§! из 3. Недовольство льва: §R[?pact_sanc|0]§! из 3.'),('check_variable = { pact_debt > 0 }','Твой долг: §R[?pact_debt|0]§! из 3.'),('check_variable = { pact_sanc > 0 }','Недовольство льва: §R[?pact_sanc|0]§! из 3.'),('','Долгов нет, лев спокоен.')])
# ---------- эффекты ----------
def ladder(): return ''.join(f'\tif = {{ limit = {{ check_variable = {{ pact_sanc = {i+1} }} NOT = {{ has_idea = pact_qmk_i_{k[0]} }} }} '+' '.join(f'remove_ideas = pact_qmk_i_{q[0]}' for q in S if q!=k)+f' add_ideas = pact_qmk_i_{k[0]} }}\n' for i,k in enumerate(S))
N.S.append(f'''pact_qmk_start = {{
	set_variable = {{ pact_bank = 500 }}
	{' '.join(RAIL(375,x) for x in(294,328,344,333,302,385))}
	{tpl('Чёрные Перчатки',[('infantry',7),('artillery_brigade',2)],['engineer','artillery','recon'])}
	375 = {{ add_extra_state_shared_building_slots = 5 add_building_construction = {{ type = industrial_complex level = 3 instant_build = yes }} add_building_construction = {{ type = arms_factory level = 2 instant_build = yes }} }}
	385 = {{ add_extra_state_shared_building_slots = 3 add_building_construction = {{ type = industrial_complex level = 2 instant_build = yes }} add_building_construction = {{ type = arms_factory level = 1 instant_build = yes }} }}
	{' '.join(f'{s} = {{ add_building_construction = {{ type = bunker level = 2 instant_build = yes province = {{ all_provinces = yes limit_to_border = yes }} }} }}' for s in ADAM)}
}}
# Скоуп: игрок. Показать нужную ступень санкций
pact_qmk_show = {{
	clamp_variable = {{ var = pact_sanc min = 0 max = 3 }}
	if = {{ limit = {{ check_variable = {{ pact_sanc < 1 }} }} remove_ideas = pact_qmk_i_sanc_1 remove_ideas = pact_qmk_i_sanc_2 remove_ideas = pact_qmk_i_sanc_3 }}
{ladder()}}}
pact_qmk_sanction = {{
	if = {{ limit = {{ check_variable = {{ pact_sanc < 1 }} QMK = {{ has_country_flag = pact_qmk_hard }} }} add_to_variable = {{ pact_sanc = 1 }} }}
	add_to_variable = {{ pact_sanc = 1 }}
	pact_qmk_show = yes
}}
pact_qmk_mercy = {{ add_to_variable = {{ pact_sanc = -1 }} pact_qmk_show = yes }}
# Скоуп: игрок. Долг закрыт
pact_qmk_free = {{
	if = {{ limit = {{ check_variable = {{ pact_debt < 0 }} }} set_variable = {{ pact_debt = 0 }} }}
	if = {{ limit = {{ has_idea = pact_qmk_i_late }} remove_ideas = pact_qmk_i_late }}
	if = {{ limit = {{ has_idea = pact_qmk_i_owes }} remove_ideas = pact_qmk_i_owes }}
	if = {{ limit = {{ has_active_mission = pact_qmk_debt_m }} remove_mission = pact_qmk_debt_m }}
	clr_country_flag = pact_qmk_overdue
	# война шла только за долг: гвардия уходит домой
	if = {{ limit = {{ has_country_flag = pact_qmk_debt_war has_war_with = QMK }} QMK = {{ pact_near_sides = yes }} white_peace = QMK set_truce = {{ target = QMK days = 400 }} }}
	clr_country_flag = pact_qmk_debt_war
}}
# Кто из пятерых сильнее: области, заводы, дивизии
pact_qmk_weigh = {{
	set_temp_variable = {{ pact_top = 0 }} set_temp_variable = {{ pact_low = 100000 }} set_temp_variable = {{ pact_sum = 0 }} set_temp_variable = {{ pact_cnt = 0 }}
	every_other_country = {{
		limit = {{ pact_big = yes is_subject = no }}
		set_variable = {{ pact_power = num_controlled_states }} multiply_variable = {{ pact_power = 0.3 }}
		set_temp_variable = {{ pact_part = num_of_military_factories }} multiply_temp_variable = {{ pact_part = 2 }} add_to_variable = {{ pact_power = pact_part }}
		add_to_variable = {{ pact_power = num_of_civilian_factories }}
		set_temp_variable = {{ pact_part = num_divisions }} multiply_temp_variable = {{ pact_part = 0.5 }} add_to_variable = {{ pact_power = pact_part }}
		add_to_temp_variable = {{ pact_sum = pact_power }} add_to_temp_variable = {{ pact_cnt = 1 }}
		if = {{ limit = {{ check_variable = {{ pact_power > pact_top }} }} set_temp_variable = {{ pact_top = pact_power }} }}
		if = {{ limit = {{ check_variable = {{ pact_power < pact_low }} }} set_temp_variable = {{ pact_low = pact_power }} }}
	}}
	if = {{ limit = {{ check_variable = {{ pact_cnt > 0 }} }} divide_temp_variable = {{ pact_sum = pact_cnt }} }}
	set_temp_variable = {{ pact_edge = pact_sum }} multiply_temp_variable = {{ pact_edge = 1.15 }}
	set_temp_variable = {{ pact_poor = pact_sum }} multiply_temp_variable = {{ pact_poor = 0.85 }}
}}
# Приём трёх послов: раз в три месяца
pact_qmk_reception = {{
	pact_qmk_weigh = yes
	random_other_country = {{ limit = {{ pact_big = yes is_subject = no NOT = {{ check_variable = {{ pact_power < pact_top }} }} }} QMK = {{ set_variable = {{ pact_first = PREV }} }} }}
	# остальным лев понемногу прощает
	every_other_country = {{ limit = {{ pact_big = yes check_variable = {{ pact_sanc > 0 }} check_variable = {{ pact_power < pact_top }} }} pact_qmk_mercy = yes }}
	random_other_country = {{
		limit = {{ pact_big = yes is_subject = no NOT = {{ check_variable = {{ pact_power < pact_top }} }} check_variable = {{ pact_power > pact_edge }} NOT = {{ has_war_with = QMK }} NOT = {{ is_in_faction_with = QMK }} NOT = {{ has_idea = pact_qmk_i_modest }} NOT = {{ has_country_flag = pact_qmk_cookie }} }}
		if = {{ limit = {{ check_variable = {{ pact_sanc > 2 }} QMK = {{ has_country_flag = pact_qmk_league has_war = no is_ai = yes }} }} {EV(15,2)} }}
		else_if = {{ limit = {{ check_variable = {{ pact_sanc < 3 }} }} {EV(13,2)} }}
	}}
	random_other_country = {{
		limit = {{ pact_big = yes is_subject = no NOT = {{ check_variable = {{ pact_power > pact_low }} }} check_variable = {{ pact_power < pact_poor }} NOT = {{ has_war_with = QMK }} NOT = {{ has_country_flag = pact_qmk_helped }} }}
		set_country_flag = {{ flag = pact_qmk_helped value = 1 days = 200 }} {EV(12,5)}
	}}
}}
pact_qmk_week = {{
	if = {{ limit = {{ NOT = {{ has_country_flag = pact_qmk_payday }} is_subject = no }} set_country_flag = {{ flag = pact_qmk_payday value = 1 days = 30 }} add_to_variable = {{ pact_bank = 40 }} }}
	if = {{ limit = {{ has_country_flag = pact_qmk_table is_subject = no date > 1936.7.1 NOT = {{ has_country_flag = pact_qmk_next }} }} set_country_flag = {{ flag = pact_qmk_next value = 1 days = 88 }} pact_qmk_reception = yes }}
	# Орден ищет нового Тёмного лорда
	if = {{ limit = {{ date > 1937.2.10 NOT = {{ has_country_flag = pact_qmk_offered }} is_subject = no }} set_country_flag = pact_qmk_offered {EV(2)} }}
}}
pact_qmk_daily = {{ if = {{ limit = {{ is_ai = yes has_war = no }} pact_qmk_ai_war = yes }} }}
pact_qmk_ai_war = {{
	# удар Адаму в спину
	if = {{
		limit = {{ has_country_flag = {{ flag = pact_qmk_ready_back days > 14 }} is_subject = no QAD = {{ pact_can_hit = yes has_war = yes }} num_divisions > 34 }}
		clr_country_flag = pact_qmk_ready_back
		294 = {{ {unit('Львиная гвардия',5,0.6)} }}
		declare_war_on = {{ target = QAD type = take_claimed_state generator = {{ 270 301 319 }} }}
		QAD = {{ {EV(18)} }}
		news_event = {{ id = pact_qmk.73 }}
	}}
	# война Лиги против самого сильного
	else_if = {{
		limit = {{ has_country_flag = {{ flag = pact_qmk_ready_top days > 30 }} }}
		clr_country_flag = pact_qmk_ready_top
		if = {{ limit = {{ has_variable = pact_top_target is_subject = no var:pact_top_target = {{ pact_can_hit = yes }} }}
			capital_scope = {{ {unit('Львиная гвардия',6,0.6)} }}
			var:pact_top_target = {{ QMK = {{ declare_war_on = {{ target = PREV type = annex_everything }} }} if = {{ limit = {{ NOT = {{ pact_lion_touch = yes }} }} {GATE('QMK',GUARD)} }} }}
		}}
	}}
	# за долгом: 60 дней после просрочки
	else_if = {{
		limit = {{ has_country_flag = pact_qmk_collect is_subject = no num_divisions > 34 any_other_country = {{ pact_big = yes has_country_flag = {{ flag = pact_qmk_overdue days > 60 }} check_variable = {{ pact_debt > 0 }} pact_can_hit = yes }} }}
		random_other_country = {{
			limit = {{ pact_big = yes has_country_flag = {{ flag = pact_qmk_overdue days > 60 }} check_variable = {{ pact_debt > 0 }} pact_can_hit = yes }}
			clr_country_flag = pact_qmk_overdue set_country_flag = pact_qmk_debt_war
			QMK = {{ declare_war_on = {{ target = PREV type = annex_everything }} }}
			if = {{ limit = {{ NOT = {{ pact_lion_touch = yes }} }} {GATE('QMK',GUARD)} }}
			{EV(14)}
		}}
	}}
	# Тёмный лорд судит предателя
	else_if = {{
		limit = {{ has_country_flag = {{ flag = pact_qmk_ready_qar days > 20 }} QAR = {{ pact_can_hit = yes }} num_divisions > 34 }}
		clr_country_flag = pact_qmk_ready_qar
		333 = {{ {unit('Львиная гвардия',4,0.6)} }}
		if = {{ limit = {{ is_subject = yes }} QOT = {{ if = {{ limit = {{ NOT = {{ has_war_with = QAR }} }} declare_war_on = {{ target = QAR type = annex_everything }} }} }} }}
		else = {{ declare_war_on = {{ target = QAR type = take_claimed_state generator = {{ 354 367 383 }} }} }}
	}}
	# Тёмный лорд идёт на самого сильного
	else_if = {{
		limit = {{ has_country_flag = {{ flag = pact_qmk_ready_dark days > 30 }} num_divisions > 45 }}
		clr_country_flag = pact_qmk_ready_dark
		pact_qmk_weigh = yes
		random_other_country = {{ limit = {{ pact_big = yes pact_can_hit = yes NOT = {{ check_variable = {{ pact_power < pact_top }} }} }} if = {{ limit = {{ QMK = {{ is_subject = yes }} }} QOT = {{ declare_war_on = {{ target = PREV type = annex_everything }} }} }} else = {{ QMK = {{ declare_war_on = {{ target = PREV type = annex_everything }} }} }} if = {{ limit = {{ has_war_with = QMK NOT = {{ pact_lion_touch = yes }} }} {GATE('QMK',GUARD)} }} }}
	}}
}}''')
# за десять дней до войны Лига ищет союзников
N.S[0]=N.S[0].replace("pact_qmk_daily = { if","pact_qmk_daily = {\n	if = { limit = { has_country_flag = { flag = pact_qmk_ready_top days > 18 } NOT = { has_country_flag = pact_qmk_called } } set_country_flag = { flag = pact_qmk_called value = 1 days = 200 } every_other_country = { limit = { pact_big = yes is_subject = no NOT = { has_war_with = QMK } NOT = { QMK = { check_variable = { pact_top_target = PREV } } } } country_event = pact_qmk.20 } }\n	if").replace("pact_qmk_ai_war = yes } }\npact_qmk_ai_war","pact_qmk_ai_war = yes }\n}\npact_qmk_ai_war")
N.O=f'''	on_startup = {{ effect = {{ QMK = {{ pact_qmk_start = yes }} }} }}
	on_daily_QMK = {{ effect = {{ pact_qmk_daily = yes }} }}
	on_weekly_QMK = {{ effect = {{ pact_qmk_week = yes }} }}
	on_capitulation = {{ effect = {{ if = {{ limit = {{ ROOT = {{ original_tag = QMK }} FROM = {{ exists = yes }} }} FROM = {{ {EV(63,3)} }} every_country = {{ limit = {{ pact_big = yes }} set_variable = {{ pact_debt = 0 }} pact_qmk_free = yes set_variable = {{ pact_sanc = 0 }} pact_qmk_show = yes }} }} }} }}
'''
# ---------- компьютер ----------
N.A=plan('pact_qmk_army','original_tag = QMK','always = yes',S1('role_ratio','infantry',85)+S1('role_ratio','armor',12)+S1('equipment_production_factor','artillery',60)+S1('build_building','industrial_complex',60)+S1('building_target','arms_factory',45))
N.A+=prep('pact_qmk_to_qad','QMK','QAD','has_country_flag = pact_qmk_ready_back',120)+push('pact_qmk_vs_qad','QMK','QAD','balanced')
N.A+=plan('pact_qmk_wary','original_tag = QMK','has_war = no',S1('front_unit_request',None,60,tag='QAD')+S1('front_unit_request',None,40,tag='QNR')+S1('contain','QAD',100))
N.A+=prep('pact_qmk_to_qar','QMK','QAR','has_country_flag = pact_qmk_ready_qar',80)+push('pact_qmk_vs_qar','QMK','QAR','balanced')
for t in('QIM','QMD','QDN','QDV'): N.A+=push(f'pact_qmk_vs_{t.lower()}','QMK',t,'balanced',v=200,sea=True)
# ---------- порядок фокусов для компьютера ----------
N.order('a','gloves silver ambass sugar coins two bank guardp march horse lionh letters nurik small crown act pupil league cloak steppe roar back collect percent vault steelw port rail opera airf expo sealf throne emperor')
N.order('b','gloves silver ambass sugar coins two bank guardp march horse lionh letters nurik small kimono crown cloak steppe roar blackg judge darkh back act pupil league collect percent vault steelw port rail opera airf expo sealf throne emperor')
if __name__=='__main__': N.write('gloves',[('gloves','К перчаткам'),('crown','Корона или кимоно'),('bank','Банк Льва')])
