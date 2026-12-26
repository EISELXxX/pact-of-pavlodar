# Арман: шахство семи ворот. Крепость, экзамены, беглецы и счёт за смех
from near import *
N=Nation('qar','QAR'); f=N.f; ev=N.ev; EV=N.EV; TECH=N.TECH; to=N.to; WG=N.WG; use=N.use
CAP=481; GATES=(354,383,365,367,440,422,481); OUT=(354,383,365); IN=(440,422,481)
_tt={}
def once(k,v):
    if k not in _tt: _tt[k]=N.TT(k,v)
    return _tt[k]
def SQ(n,state='capital_scope',t='Стража Ворот',xp=0.5): return f'{once(f"sq_{n}"+("b" if t!="Стража Ворот" else ""),f"Встанут в строй: §G{n}§! "+("дивизии Чёрного Кимоно" if t!="Стража Ворот" else "дивизии Стражи Ворот")+".")} hidden_effect = {{ {state} = {{ {unit(t,n,xp)} }} }}'
def ALLFORT(n): return f'{once(f"fort_{n}",f"Укрепления у всех семи ворот вырастут на §G{n}§!.")} hidden_effect = {{ '+' '.join(f'{s} = {{ if = {{ limit = {{ is_controlled_by = QAR }} add_building_construction = {{ type = bunker level = {n} instant_build = yes province = {{ all_provinces = yes{" limit_to_border = yes" if s in OUT else ""} }} }} }} }}' for s in GATES)+' }'
# ---------- духи ----------
W=[('gates_7','Семь ворот закрыты','За каждыми воротами стоят ещё одни. Почтальон работает здесь девятый год и до столицы пока не дошёл.','army_core_defence_factor = 0.18 enemy_attrition = 0.15 enemy_army_speed_factor = -0.10 max_surrender_limit_offset = 0.10'),
('gates_5','Первые ворота пали','Стража отошла к следующим и заперла их на два оборота вместо одного.','army_core_defence_factor = 0.22 army_core_attack_factor = 0.05 enemy_attrition = 0.18 enemy_army_speed_factor = -0.12 max_surrender_limit_offset = 0.15 war_support_factor = 0.10'),
('gates_3','Половины ворот нет','Чем меньше ворот, тем злее стража. Повара уже выдали поварёшки.','army_core_defence_factor = 0.27 army_core_attack_factor = 0.10 enemy_attrition = 0.22 enemy_army_speed_factor = -0.15 max_surrender_limit_offset = 0.22 war_support_factor = 0.20 army_org_factor = 0.05'),
('gates_1','Последние ворота','Арман вышел к воротам сам. На нём чёрный пояс, и он очень вежливый. Это плохой знак.','army_core_defence_factor = 0.35 army_core_attack_factor = 0.20 enemy_attrition = 0.25 enemy_army_speed_factor = -0.18 max_surrender_limit_offset = 0.30 war_support_factor = 0.30 army_org_factor = 0.10 land_reinforce_rate = 0.05')]
for k,n,d,m in W: N.idea(k,n,d,'fortify_the_borders',m)
N.idea('shah','Шах, который не вспоминает','Про кимоно во дворце не говорят. Кто заговорил, тот моет ворота. Все семь.','king_handled','stability_factor = 0.10 political_power_gain = 0.15 foreign_subversive_activites = -0.25')
N.idea('echo','Ворота с эхом','Крикнешь «сдавайтесь», и горы ответят тем же. Три раза и громче.','mountain_defensive_training','army_core_defence_factor = 0.08 enemy_army_speed_factor = -0.06 planning_speed = 0.10')
N.idea('moat','Ров с карпами','Карпы сытые, ленивые и смотрят с осуждением. Вброд никто не решается.','wall_line','dig_in_speed_factor = 0.25 max_dig_in = 8 enemy_attrition = 0.08')
N.idea('coach','Чужой тренер','В каждой соседней армии есть человек, который до сих пор держит спину, когда слышит его имя.','army_war_college','experience_gain_army_factor = 0.15 army_org_factor = 0.05 army_leader_start_level = 1')
N.idea('door','Открытая дверь','Ворота закрыты для армий. Для тех, у кого больше нет дома, калитка всегда открыта.','immigration','conscription_factor = 0.20 stability_factor = 0.05 monthly_population = 0.15')
N.idea('noone','Никого из зала не выдаём','Просили выдать по списку. Вернули список с исправленными ошибками.','political_support','war_support_factor = 0.15 army_core_defence_factor = 0.05 foreign_subversive_activites = -0.30')
N.idea('throne','Шах на троне','Кимоно в сундуке, сундук под троном, на троне шах. Так надёжнее всего.','king_handled','stability_factor = 0.12 industrial_capacity_factory = 0.12 production_speed_bunker_factor = 0.40 army_core_defence_factor = 0.10')
N.idea('law','Один закон для всех','Шах сам заплатил штраф за коня не в том месте. Коня оштрафовали отдельно.','political_support','political_power_factor = 0.15 consumer_goods_factor = -0.04 stability_factor = 0.05')
N.idea('lord','Тёмный лорд вернулся','Сундук открыт. Кимоно село как раньше, а соседи встали как раньше.','military_theorist_asian_2d','army_attack_factor = 0.12 army_org_factor = 0.08 planning_speed = 0.20 breakthrough_factor = 0.08 stability_factor = -0.05')
N.idea('belt','Чёрный пояс на всю роту','Пояс один. Носят по очереди, но боятся сразу всех.','infantry_bonus','army_infantry_attack_factor = 0.10 army_infantry_defence_factor = 0.05 special_forces_attack_factor = 0.10')
N.idea('silent','Он больше не шутит','Последнюю шутку записали в журнал и закрыли журнал на ключ.','oppression','war_support_factor = 0.10 justify_war_goal_time = -0.30 army_attack_factor = 0.04')
N.idea('caravan','Караван, пересчитай верблюдов','Входит сорок, выходит сорок один. Лишний оформлен таможней.','economic_increase','political_power_gain = 0.20 consumer_goods_factor = -0.04 trade_opinion_factor = 0.15')
N.idea('cadets','Шахские кадеты','Подъём в пять. Отбой не предусмотрен.','military_theorist_middle_eastern_2d','training_time_army_factor = -0.15 army_org_factor = 0.05 experience_gain_army_unit_factor = 0.10')
N.idea('breath','Горный воздух','Воздуха мало, поэтому дышат по приказу.','mountain_warfare','special_forces_attack_factor = 0.12 special_forces_defence_factor = 0.12 heat_attrition_factor = -0.20 supply_consumption_factor = -0.08')
N.idea('trap','Тропы с сюрпризом','На развилке три тропы. Две ведут в пропасть, третья ведёт к двум другим.','guerilla_warfare','enemy_attrition = 0.12 enemy_local_supplies = -0.12 army_core_defence_factor = 0.04')
N.idea('kick','Один удар','Тысячу ударов по разу знают многие. Здесь тысячу раз били один.','infantry_bonus','breakthrough_factor = 0.10 army_infantry_attack_factor = 0.08')
N.idea('last60','Лорд вышел сам','Два месяца он держит строй сам. Врачи просят его присесть, он просит врачей отойти.','morale_bonus','army_attack_factor = 0.20 army_core_attack_factor = 0.15 army_org_factor = 0.15 land_reinforce_rate = 0.10')
# духи игроков
N.idea('behind','За воротами ещё ворота','Взяли ворота, открыли, а там ворота. Рота села и смотрит на них.','army_problems','army_org_factor = -0.06 planning_speed = -0.20 supply_consumption_factor = 0.10 army_morale_factor = -0.05')
N.idea('passed','Экзамен сдан','Арман кивнул. Очевидцы говорят, что это был второй кивок за всю его жизнь.','army_war_college','army_attack_factor = 0.05 army_defence_factor = 0.05 planning_speed = 0.10')
N.idea('failed','Синяк под глазом','Официально это тень от фуражки.','army_problems','army_org_factor = -0.05 political_power_factor = -0.10')
N.idea('letters','Беглецы пишут домой','Письма приходят через горы. Полиция читает первой и начинает задумываться.','communist_revolutionary_middle_eastern_2d','resistance_target_on_our_occupied_states = 0.10 compliance_growth = -0.15 resistance_growth_on_our_occupied_states = 0.10')
N.idea('homesick','Генерал думает о тренере','На совещании он машинально сел на шпагат.','army_problems','planning_speed = -0.12 army_leader_cost_factor = 0.15 max_planning_factor = -0.06')
N.idea('lesson','Урок у бывшего лорда','Три часа стояли на одной ноге. Теперь обе ноги знают дисциплину.','army_war_college','army_infantry_defence_factor = 0.05 army_org_factor = 0.03 training_time_army_factor = -0.08')
# ---------- фокусы ----------
X=22
f('chest',X,0,4,'Запереть кимоно в сундук','Замок повесили большой, ключ выбросили в реку. Река принесла его обратно к обеду.','focus_generic_monarchy_1',use('shah')+' '+EV(1),ai=100)
# ворота
f('seven',X,1,4,'Пересчитать ворота','Получилось семь. Считали трижды: один раз забыли те, через которые вошли.','focus_BEL_belgian_gates',ALLFORT(1)+' '+XP(15),'chest',ai=120)
f('keys',X-2,2,5,'Раздать семь ключей','Каждый командир получил ключ и приказ его потерять, если придёт враг.','goal_generic_fortify_city',SQ(4)+' '+FORT(383,2)+' '+FORT(365,2),'seven',ai=80)
f('moat',X+2,2,5,'Выкопать ров и пустить карпов','Карпам объяснили задачу. Карпы кивнули, но они всегда кивают.','focus_generic_modernizing_agriculture',use('moat')+' '+COAST(367,3),'seven',ai=70)
f('echo',X,3,5,'Научить горы отвечать','Гору просили повторять за часовым. Теперь она поправляет ему произношение.','focus_generic_mountain_fortification',use('echo')+' '+TECH('construction_tech',1,1.0,'echo'),'keys moat',ai=70)
f('mirror',X,4,5,'Поставить ворота за воротами','Архитектор спросил, зачем. Ему открыли, показали вторые и закрыли.','focus_BEL_eben_emael_fortress',ALLFORT(2)+' '+N.TT('mirror','Когда падают ворота, к следующим придут §Y3§! дивизии вместо 2.')+' '+HID('set_country_flag = pact_qar_mirror'),'echo',ai=60)
f('eighth',X,5,6,'Построить восьмые ворота и промолчать','О них знают только строитель и шах. Строитель уже забыл, у него хорошая премия.','focus_SIA_the_thunder_at_the_gates',FORT(CAP,4)+' '+SQ(4)+' '+N.TT('eighth','Когда падёт столица, у восьмых ворот встанут ещё §Y6§! дивизий.')+' '+HID('set_country_flag = pact_qar_eighth'),'mirror',N.CT('eighth','Столица и хотя бы четверо ворот целы. Сейчас целых: [?QAR.pact_gates|Y0].','check_variable = { pact_gates > 3 } controls_state = 481'),ai=60)
# прошлое
f('coach',12,1,4,'Больше не быть их тренером','Заявление писал коротко: «Ухожу. Коврики верните».','focus_JAP_empower_the_shogun',use('coach')+' '+XP(25)+' '+N.TT('coach','Генералы соседей начнут писать своему старому тренеру.')+' '+HID('set_country_flag = pact_qar_letters'),'chest',ai=90)
f('first',10,2,5,'Вспомнить, кто ушёл первым','Первым ушёл Даниял. Арман помнит дату, погоду и цвет его носков.','goal_generic_dangerous_deal',to('QDN',20,3)+' '+PP(60)+' '+use('silent'),'coach',ai=60)
f('madi',14,2,5,'Ответить Мадияру','Мадияр пишет каждый месяц. Начинает с «ненавижу», заканчивает «как здоровье».','goal_generic_forceful_treaty',to('QMD',21,3)+' '+PP(40)+' add_stability = 0.05','coach',ai=60)
f('exam',12,3,5,'Открыть экзамен у ворот','Приходи любой. Уходят тоже почти все.','focus_generic_military_mission',N.TT('exam','Правители будут получать приглашения на §Yэкзамен§!. Ответ спрятан в тексте письма. Сдавшим сила, остальным синяк.')+' '+HID('set_country_flag = pact_qar_exams')+' '+XP(25),'first madi','date > 1936.6.1',ai=90)
f('door',10,4,5,'Оставить калитку открытой','Ворота закрыты. Калитка скрипит, но пускает.','goal_generic_demand_territory',use('door')+' '+N.TT('door','Каждая страна, которая где-нибудь падёт, пришлёт Арману §Y3 дивизии§! беглецов. У победителя вырастет сопротивление.')+' '+HID('set_country_flag = pact_qar_door'),'exam',ai=90)
f('noone',14,4,5,'Никого из зала не выдавать','Охотники Ордена пришли со списком. Ушли без списка и без обуви.','goal_generic_defence',use('noone')+' '+EV(3),'exam',ai=60)
f('pupil',12,5,6,'Принять бывшего ученика','Он стоял у ворот три дня. На четвёртый ему вынесли чай и форму.','focus_generic_education','add_research_slot = 1 '+SQ(3)+' '+TECH('support_tech',2,1.0,'pupil'),'door noone',ai=80)
# трон или кимоно
f('throne',X-4,6,6,'Сесть на трон и не вставать','Трон удобный. Под ним сундук, и сундук иногда стучит.','focus_generic_monarchy_2',use('throne')+' '+ALLFORT(2)+' '+CIV(CAP,2),'mirror|exam',N.CT('throne','Прошёл хотя бы год.','date > 1937.1.1'),ai=30,ex='lord')
f('law',X-6,7,5,'Оштрафовать самого себя','Шах заплатил, взял квитанцию и поставил себя в пример.','focus_generic_strike_at_democracy1',use('law')+' '+PP(120),'throne',ai=30)
f('oasis',X-2,7,5,'Защитить райский оазис','В оазисе три пальмы и двенадцать пулемётов. Пальмы замаскированы.','goal_generic_construct_civ_factory',CIV(447,2)+' '+CIV(464,2)+' '+RES('oil',18,447)+' '+COAST(464,3),'throne',ai=30)
f('tea',X-4,8,6,'Подать чай на сто персон','Чай пьют молча. Кто заговорил о войне, тому не долили.','goal_generic_alliance',N.TT('tea','Арман будет присылать §Y4 дивизии§! тому из пятерых, кого загнали в угол.')+' '+HID('set_country_flag = pact_qar_helps')+' '+MAN(40000)+' '+EQ('infantry_equipment',6000),'law oasis',ai=60)
f('lord',X+4,6,6,'Открыть сундук','Кимоно лежало сверху. Глаженое. Кто его гладил, выясняют до сих пор.','focus_JAP_contact_the_masterless_samurai',use('lord')+' '+SQ(4,t='Чёрное Кимоно',xp=0.8)+' '+HID('news_event = { id = pact_qar.70 }'),'mirror|exam',N.CT('lord','Прошёл хотя бы год.','date > 1937.1.1'),ai=26,ex='throne')
f('belt',X+2,7,5,'Завязать чёрный пояс','Узел завязал сам. Развязать его не может никто, включая его самого.','goal_generic_special_forces',use('belt')+' '+TECH('mountaineers_tech',1,1.0,'belt')+' '+XP(35),'lord',ai=50)
f('fifth',X+6,7,5,'Вернуть Пятого Мастера','Он ушёл молчать в горы. Вернулся и продолжил молчать, но уже на службе.','focus_generic_advisors',SQ(3,t='Чёрное Кимоно',xp=0.8)+' '+TECH('support_tech',2,1.0,'fifth')+' '+PP(60),'lord',ai=50)
f('order',X+4,8,6,'Открыть новый Орден','Устав на одной странице: «Не предавать». Внизу приписка: «Второй раз».','focus_generic_little_entente',N.TT('order','§YМадияру§! придёт приглашение в новый Орден. Старый Орден потеряет учеников.')+' '+HID('if = { limit = { is_in_faction = no } create_faction = pact_qar_faction } QOT = { if = { limit = { exists = yes } add_manpower = -40000 add_stability = -0.10 } }')+' '+to('QMD',22,3)+' '+SQ(4,t='Чёрное Кимоно',xp=0.8),'belt fifth','is_subject = no date > 1937.6.1',ai=80)
f('lion',X+4,9,7,'Снять со льва лишнее','Максим примерил то, что ему велико. Арман поможет снять.','focus_generic_total_war',WG('QMK',[318,332,333,358],[318,332,333,358])+' '+HID('set_country_flag = pact_qar_ready_qmk')+' '+SQ(4,'354')+' '+EQ('infantry_equipment',5000),'order','date > 1938.2.1',ai=70)
N.loc('pact_qar_faction','Новый Орден')
# счёт за смех
f('laugh',32,1,4,'Записать, кто смеялся','Список короткий: Имран. Напротив имени сорок семь палочек.','focus_generic_the_giant_wakes',to('QIM',30,4)+' '+PP(40)+' '+N.TT('laugh','§YИмрану§! придёт счёт за сорок семь шуток.')+' add_war_support = 0.05','chest','date > 1936.7.1',ai=90)
f('percent',30,2,5,'Посчитать проценты','За год сорок семь шуток выросли до пятидесяти двух. Математик клянётся, что всё честно.','focus_generic_money_for_equipment',MIL(CAP,1)+' '+MIL(440,1)+' '+EQ('infantry_equipment',2000),'laugh',ai=50)
f('south',34,2,5,'Закрыть южную дорогу','Повесили знак «Объезд». Объезд ведёт к тому же знаку.','goal_generic_fortify_city',FORT(429,4)+' '+COAST(468,3)+' '+COAST(464,2)+' '+INF(429,1),'laugh',ai=70)
f('visit',32,3,6,'Зайти к Имрану без шуток','Арман постучал вежливо. Дверь упала сама.','goal_generic_territory_or_war',WG('QIM',[439,457],[439,457])+' '+SQ(4,'429')+' '+HID('set_country_flag = pact_qar_ready_qim'),'percent south',N.CT('visit','Имран не заплатил по счёту.','NOT = { has_country_flag = pact_qar_paid } QIM = { exists = yes }')+' date > 1937.2.1',ai=60)
# хозяйство
f('carpets',41,1,4,'Соткать ковёр с печатью','Печать вышла больше ковра. Ковёр пришили к печати.','goal_generic_construct_civ_factory',CIV(CAP,1)+' '+CIV(447,1)+' '+PP(40),'chest',ai=70)
f('caravan',39,2,5,'Пропустить караван и пересчитать','Верблюда-41 оформили как подарок. Он не возражал.','focus_RAJ_the_silk_road',use('caravan')+' '+CIV(383,1)+' '+INF(383,1),'carpets',ai=60)
f('cadets',43,2,5,'Набрать шахских кадетов','Конкурс сорок человек на место. Место одно, на скамейке у ворот.','focus_generic_manpower',use('cadets')+' '+SQ(2)+' '+MAN(15000),'carpets',ai=70)
f('forge',41,3,5,'Ковать ключи и пушки','Ключ получился большой. Решили, что это пушка.','goal_generic_construct_mil_factory',MIL(CAP,2)+' '+MIL(422,1)+' '+TECH('artillery',1,1.0,'forge'),'caravan cadets',ai=80)
f('silk',39,4,5,'Поменять шёлк на сталь','Шёлк красивый, сталь прочная. Поменялись, и обе стороны думают, что обманули.','goal_generic_construct_infrastructure',RES('steel',24,CAP)+' '+RES('tungsten',12,440)+' '+CIV(440,1),'forge',ai=50)
f('harbor',43,4,5,'Открыть Шахскую Гавань','Флот пока из одного корабля. Зато вид на него со всех сторон.','goal_generic_construct_naval_dockyard',DOCK(464,3)+' '+COAST(464,2)+' '+COAST(468,2)+' '+TECH('naval_equipment',1,1.0,'harbor'),'forge',ai=30)
f('house',41,5,6,'Построить дом права или школу','Спорили год. Построили дом с двумя дверями, и обе ведут на экзамен.','goal_generic_scientific_exchange',TECH('industry',2,1.0,'house')+' '+MIL(CAP,2)+' '+MIL(447,1)+' '+CIV(422,1),'silk harbor',ai=70)
# войско
f('rocks',49,1,4,'Тренироваться на скале','Скала отвесная. Опоздавшие тоже.','goal_generic_special_forces',TECH('mountaineers_tech',1,1.0,'rocks')+' '+XP(20),'chest',ai=60)
f('stick',47,2,5,'Выдать палки, потом винтовки','Через месяц винтовки предложили вернуть. Палка надёжнее.','goal_generic_small_arms',TECH('infantry_weapons',2,1.0,'stick')+' '+EQ('infantry_equipment',4000),'rocks',ai=80)
f('breath',51,2,5,'Дышать горным воздухом','Вдох утром, выдох вечером. Между ними марш.','goal_generic_army_doctrines',use('breath')+' '+XP(20),'rocks',ai=50)
f('guard',49,3,5,'Построить Стражу Ворот','Их учили стоять. Стоят так хорошо, что на двоих свили гнёзда.','focus_PER_expand_imperial_guard',SQ(5,xp=0.7)+' '+EQ('support_equipment',200),'stick breath','num_divisions > 21',ai=90)
f('trap',47,4,5,'Поставить ловушки на тропах','Карту ловушек составили. Карта в ловушке.','focus_generic_desert_training',use('trap'),'guard',ai=60)
f('kick',51,4,5,'Отработать один удар','Тысяча повторений в день. Груша написала заявление.','goal_generic_national_unity',use('kick')+' '+TECH('support_tech',1,1.0,'kick'),'guard',ai=60)
# ---------- события Армана ----------
ev(1,'Сундук под троном','Во дворец внесли сундук. Внутри чёрное кимоно, пояс и клятва, которую Арман дал Ордену и не сдержал.\\n\\nСлуга спрашивает, куда поставить. Сундук тяжёлый, хотя в нём почти ничего нет.','PER_shah_inspection',[
 ('Под трон. И не открывать.','',12,'add_stability = 0.06 '+PP(50)),
 ('К седьмым воротам. Пусть помнят.','',9,FORT(CAP,2)+' '+XP(25))],days=30)
ev(2,'Верблюд номер сорок один','Таможня пересчитала караван и нашла лишнего верблюда. Верблюд смотрел честно, но в тюках у него были винтовки без адреса.\\n\\nКараванщик клянётся, что верблюд прибился по дороге и вообще философ.','generic_stock_traders',[
 ('Винтовки в арсенал, верблюда на службу.','',12,EQ('infantry_equipment',2500)),
 ('Отпустить обоих. С квитанцией.','',8,PP(70)+' add_stability = 0.03')],days=30)
ev(3,'Охотники Ордена','Ночью к воротам пришли люди в белом. Они ищут бывшего лорда и держат список тех, кто ему помог. Список длинный, в конце дописано «и повар».\\n\\nСтража спрашивает, открывать ли. Повар просит не открывать.','bunker_01',[
 ('Открыть. Я сам их встречу.','',12,XP(35)+' '+SQ(2)),
 ('Накормить и отправить домой.','',9,'add_stability = 0.06 '+PP(60))],days=30)
# ---------- игроки: прошлое ----------
ev(20,'Письмо тому, кто ушёл первым','Арман прислал Даниялу старое белое кимоно, постиранное и сложенное. К нему приколота записка: «Ты ушёл первым. Я помню. Приходи на экзамен или пришли кого-нибудь посмелее».\\n\\nКимоно до сих пор впору, и это обиднее всего.','generic_read_write',[
 ('Прийти самому.','',12,XP(35)+' '+PP(-25)+' add_stability = 0.03'),
 ('Отправить обратно. Непоглаженным.','',10,'add_war_support = 0.07 '+N.TT('mark','§RАрман запомнит ответ.§! Письма от его учеников придут к тебе первому.')+' '+HID('set_country_flag = pact_qar_marked')),
 ('Повесить в тронном зале.','',7,PP(60)+' add_war_support = -0.03')],days=45)
ev(21,'Как здоровье','Арман ответил. Мадияр писал ему каждый месяц: начинал с «ненавижу», заканчивал «как здоровье». Ответ пришёл через год и занял одну строку: «Здоровье хорошее. Спина болит. Орден тебя обманет».\\n\\nМастера в зале молчат и смотрят, что сделает Мадияр с письмом.','generic_read_write',[
 ('Сжечь при всех.','',10,'add_war_support = 0.08 add_stability = 0.02'),
 ('Прочитать ещё раз. Ночью.','',11,XP(30)+' '+PP(30)),
 ('Послать мазь для спины.','',8,'QAR = { add_opinion_modifier = { target = ROOT modifier = pact_qar_balm } } '+EQ('infantry_equipment',2000)+' '+PP(-20))],days=45)
N.loc('pact_qar_balm','Мазь для спины помогла')
ev(22,'Новый Орден','Бывший лорд снова в кимоно. Арман открыл новый Орден и первым зовёт Мадияра. В письме нет угроз, и от этого страшнее.\\n\\nУстав короткий: «Не предавать. Второй раз». Место справа от него пока пустует.'+GO+'Согласишься, и вы станете союзниками, но старый Орден увидит в тебе врага.','imperial_conference',[
 ('Занять место справа.','is_in_faction = no QAR = { exists = yes is_faction_leader = yes NOT = { has_war_with = ROOT } }',9,'hidden_effect = { QAR = { add_to_faction = ROOT } add_ai_strategy = { type = alliance id = "QAR" value = 300 } QOT = { add_opinion_modifier = { target = ROOT modifier = pact_qzk_gang } } } '+once('join','Ты войдёшь в Новый Орден.')+' '+XP(20)),
 ('Я его ненавижу. И боюсь.','',10,'add_war_support = 0.06 every_owned_state = { limit = { is_core_of = ROOT is_capital = yes } add_building_construction = { type = bunker level = 2 instant_build = yes province = { all_provinces = yes } } }'),
 ('Передайте, что я занят. Год.','',9,PP(70))],days=45)
# ---------- счёт за смех ----------
ev(30,'Счёт за смех','Арман прислал Имрану счёт. Сорок семь шуток с датами, местом и оценкой по десятибалльной шкале. Шутка про кимоно оценена в ноль и подчёркнута дважды.\\n\\nВнизу: «Оплатить до конца месяца. Смех не принимаем».'+GO+'Заплатишь, и Арман успокоится. Засмеёшься громче, и он придёт, когда ты будешь занят другой войной.','generic_stock_traders',[
 ('Оплатить. Без сдачи. (70 политвласти, 2000 винтовок)','has_political_power > 69 has_equipment = { infantry_equipment > 1999 }',9,PP(-70)+' add_equipment_to_stockpile = { type = infantry_equipment amount = -2000 } '+N.TT('paid','Арман спрячет счёт в стол. Нападать из-за шуток он не станет.')+' '+HID('QAR = { set_country_flag = pact_qar_paid add_equipment_to_stockpile = { type = infantry_equipment amount = 2000 producer = ROOT } }')),
 ('Извиниться при всех.','',7,'add_stability = -0.06 add_war_support = -0.06 '+N.TT('sorry','Арман спрячет счёт в стол.')+' '+HID('QAR = { set_country_flag = pact_qar_paid }')),
 ('Сорок восьмая!','',12,'add_stability = 0.06 add_war_support = 0.06 '+N.TT('laughed','§RАрман придёт, когда ты будешь занят другой войной.§!')+' '+HID('QAR = { set_country_flag = pact_qar_insulted }'))],days=45)
ev(31,'Он пришёл без шуток','Арман перешёл границу. Молча. Имран ждал речь, угрозы, хотя бы поднятую бровь, но получил только Стражу Ворот у себя на кухне.\\n\\nВ руках у бывшего лорда тот самый счёт. Все сорок восемь строк.','generic_battle',[
 ('Ладно. Теперь не смешно.','',12,'add_war_support = 0.12 '+EQ('infantry_equipment',3000)),
 ('Сорок девятая.','',10,'add_stability = 0.08 '+XP(30)),
 ('Поднять ополчение.','',9,MAN(50000)+' add_stability = -0.03')],days=30)
# ---------- экзамены ----------
OK=N.use('passed',240)+' '+XP(35)+' '+N.TT('right','Арман кивнул.')
BAD=N.use('failed',120)+' add_stability = -0.03 '+N.TT('wrong','Арман не кивнул.')
SKIP=('Не прийти. Сослаться на погоду.','',3,'add_war_support = -0.04 '+PP(-15))
HINT=GO+'Верный ответ один, и он есть в письме. Сдашь, и армия станет сильнее. Ошибёшься, и будешь ходить с синяком.'
ev(40,'Экзамен у ворот: старик','Арман зовёт на экзамен. В круге стоит старик на одной ноге, глаза закрыты. Ветер ему не мешает. Песок вокруг него ровный: все, кто подбегал, лежат за кругом.\\n\\nАрман налил чай и сказал: «Кто спешит, тот уже упал».'+HINT,'chinese_soldiers_mountain',[
 ('Ударить первым, пока он не смотрит.','',5,BAD),('Стоять и ждать.','',10,OK),('Обойти и толкнуть сзади.','',4,BAD),SKIP],days=40)
ev(41,'Экзамен у ворот: мальчик','Арман зовёт на экзамен. В круг вышел мальчик с палкой выше себя. Он поклонился раньше, чем ты вошёл, и так и стоит. Палку он держит двумя пальцами, как карандаш.\\n\\nАрман смотрит не на мальчика, а на твою спину: согнётся или нет.'+HINT,'chinese_soldiers_mountain',[
 ('Поклониться в ответ.','',10,OK),('Выбить палку.','',5,BAD),('Засмеяться и предложить конфету.','',5,BAD),SKIP],days=40)
ev(42,'Экзамен у ворот: дверь','Арман зовёт на экзамен. В круге никого. Стоит одна дверь без стен, на ней табличка: «Закрыто изнутри». За дверью тихо, но пахнет свежим хлебом.\\n\\nАрман сидит к двери спиной и говорит: «Вежливые обедают».'+HINT,'chinese_soldiers_mountain',[
 ('Выбить дверь ногой.','',5,BAD),('Обойти: стен-то нет.','',6,BAD),('Постучать.','',10,OK),SKIP],days=40)
ev(43,'Твой генерал учился у меня','Контрразведка перехватила письмо. Твой генерал каждый вечер пишет Арману: сколько отжался, что ел, куда поедет дивизия. Генерал не видит в этом ничего плохого: «Это же тренер».\\n\\nНа последнем письме стоит оценка. Четыре с минусом.','generic_read_write',[
 ('Забрать бумагу и карандаш. (30 политвласти)','has_political_power > 29',11,PP(-30)+' '+XP(10)),
 ('Пусть пишет. Оценку подтянет.','',9,N.use('homesick',150)+' '+XP(35)),
 ('Диктовать ему ложные письма.','',8,PP(-15)+' '+N.TT('fake','Арман полгода будет готовиться не к тому. Его армия потеряет в планировании.')+' '+HID('QAR = { add_timed_idea = { idea = pact_qar_i_homesick days = 180 } }'))],days=40)
ev(45,'Они ушли к Арману','Ты взял столицу, но в казармах нашлась только записка: «Ушли в горы. Ключ под ковриком». Коврик тоже ушёл.\\n\\nТри дивизии беглецов прошли через калитку Армана. Теперь они пишут домой письма, и дома их читают вслух.','CZE_exiles_flag_army_soldiers_and_officers',[
 ('Проверять почту.','',12,PP(-30)+' '+N.use('letters',150)),
 ('Объявить прощение тем, кто вернётся.','',9,MAN(15000)+' add_stability = -0.04 '+N.use('letters',90)),
 ('Больше заставы, меньше писем.','',9,EQ('infantry_equipment',-1500).replace(' producer = ROOT','')+' add_war_support = 0.04 '+N.use('letters',120))],days=30)
ev(46,'Стража у твоих ворот','К столице подошли четыре дивизии в чёрном. Часовые уже прощались с жизнью, когда те построились спиной к городу, а лицом к врагу.\\n\\nКомандир передал записку от Армана: «Ворота держат вместе. Чай вернёшь потом».','generic_handshake',[
 ('Поставить их у самых важных ворот.','',14,N.TT('help','Четыре дивизии §GСтражи Ворот§! встанут под твою руку.')+' hidden_effect = { '+tpl('Стража Ворот',[('infantry',8)],['engineer','artillery'])+' capital_scope = { '+unit('Стража Ворот',4,0.7)+' } } '+EQ('infantry_equipment',2500)),
 ('Вежливо отказаться. Сами.','',4,'add_war_support = 0.15 '+PP(100))],days=30)
ev(50,'За воротами ворота','Ворота взяты. Рота радовалась минуту, потом их открыли и увидели следующие. Точно такие же, только злее.\\n\\nСапёр спросил, сколько их всего. Пленный честно ответил: «Мы сами каждый раз удивляемся».'+GO+'С каждыми воротами защитники становятся упорнее. Дай войскам отдохнуть и копи снабжение. Во вкладке «Опасные соседи» можно подкупить привратника.','generic_ruins',[
 ('Отдых. Потом следующие.','',12,XP(20)+' add_stability = 0.02'),
 ('Не останавливаться!','',10,'add_war_support = 0.06 '+PP(-20)),
 ('Прислать ещё сапёров.','',9,EQ('support_equipment',250))],days=30)
ev(51,'Лорд вышел сам','Седьмые ворота упали, и из пыли вышел Арман. Без охраны, в чёрном кимоно, с чашкой чая. Чай он допил.\\n\\nСледующие два месяца он держит строй сам. Дивизия, стоявшая напротив, попросила перевод в другую дивизию.'+GO+'Два месяца не лезь в лоб: окружай и режь снабжение. Потом он устанет.','generic_battle',[
 ('Окружать.','',13,XP(30)),
 ('Предложить ему чаю.','',7,'add_stability = 0.05 '+PP(40))],days=30)
ev(63,'Последний ключ','Арман отдал последний ключ. Замок к нему открыли неделю назад, но никто не решался об этом сказать.\\n\\nБывший Тёмный лорд сидит на ковре и ждёт, что решишь ты. Спина прямая. Сундук рядом.','GER_bormann',[
 ('Будешь учить моих.','',14,XP(60)+' '+N.TT('take','Четыре дивизии §GСтражи Ворот§! перейдут к тебе.')+' hidden_effect = { '+tpl('Стража Ворот',[('infantry',8)],['engineer','artillery'])+' capital_scope = { '+unit('Стража Ворот',4,0.8)+' } }'),
 ('Семь ворот перевезти ко мне.','',10,'every_owned_state = { limit = { is_core_of = ROOT any_neighbor_state = { NOT = { is_owned_by = ROOT } } } add_building_construction = { type = bunker level = 3 instant_build = yes province = { all_provinces = yes limit_to_border = yes } } }'),
 ('Сундук отдать Ордену.','',7,PP(250)+' add_stability = 0.08')],days=40)
# ---------- новости ----------
def news(n,t,d,pic,o): ev(n,t,d,pic,[(o,'',10,'custom_effect_tooltip = pact_near_news_tt')],days=30,news=True,major=True)
news(70,'Сундук открыт','Арман достал чёрное кимоно. Бывший Тёмный лорд, который ушёл из Ордена и поклялся не возвращаться, снова завязал пояс.\\n\\nВ старом Ордене погас свет. Говорят, просто перегорела лампочка, но проверять никто не пошёл.','king_speech','Не шутить при нём.')
news(71,'Семь ворот открылись изнутри','Все привыкли, что Арман сидит за воротами. Сегодня ворота открылись изнутри, и Стража вышла к Имрану. Со счётом за сорок восемь шуток.\\n\\nСоседи срочно вспоминают, кто из них когда смеялся.','generic_anglo_iraqi_war_2','Я не смеялся.')
news(72,'Лев и бывший лорд','Арман пошёл на императора Максимильяна. Один потерял кимоно, другой примерил чужое, и двоим в горах стало тесно.\\n\\nЛев на гербе просит оставить его в покое.','generic_army','Поставим чай и посмотрим.')
# ---------- решения игроков ----------
CC='pact_near_cat'; ALIVE='QAR = { exists = yes is_subject = no }'
N.dec(CC,'hire','Нанять Стражу Ворот','Три дивизии в чёрном. Не шутят, не опаздывают, чай приносят с собой.','generic_military',f'''		allowed = {{ pact_big = yes }}
		visible = {{ {ALIVE} NOT = {{ has_war_with = QAR }} QAR = {{ has_completed_focus = pact_qar_guard }} }}
		available = {{ has_equipment = {{ infantry_equipment > 2499 }} QAR = {{ has_war = no num_divisions > 24 }} NOT = {{ has_country_flag = pact_qar_marked }} }}
		cost = 90
		days_re_enable = 365
		ai_will_do = {{ factor = 1 modifier = {{ factor = 5 has_war = yes }} }}
		complete_effect = {{ add_equipment_to_stockpile = {{ type = infantry_equipment amount = -2500 }} custom_effect_tooltip = pact_qar_hire_tt hidden_effect = {{ {tpl('Стража Ворот',[('infantry',8)],['engineer','artillery'])} capital_scope = {{ {unit('Стража Ворот',3,0.7)} }} QAR = {{ add_equipment_to_stockpile = {{ type = infantry_equipment amount = 2500 producer = ROOT }} }} }} }}
''')
N.loc('pact_qar_hire_tt','К столице придут §G3 дивизии§! Стражи Ворот под твоей рукой.')
N.dec(CC,'lesson_d','Взять урок у бывшего лорда','Три часа на одной ноге. Армия станет крепче на полгода, но Ордену это не понравится.','generic_army_support',f'''		allowed = {{ pact_big = yes }}
		visible = {{ {ALIVE} NOT = {{ has_war_with = QAR }} }}
		available = {{ NOT = {{ has_idea = pact_qar_i_failed }} NOT = {{ has_idea = pact_qar_i_lesson }} }}
		cost = 45
		days_re_enable = 250
		ai_will_do = {{ factor = 1 }}
		complete_effect = {{ {N.use('lesson',200)} {XP(20)} hidden_effect = {{ QOT = {{ if = {{ limit = {{ exists = yes }} add_opinion_modifier = {{ target = ROOT modifier = pact_qar_lesson_op }} }} }} }} }}
''')
N.loc('pact_qar_lesson_op','Учится у предателя')
N.dec(CC,'bribe','Подкупить привратника','Привратник берёт недорого и открывает быстро. Укрепления у всех ворот на время развалятся.','generic_wreckers',f'''		allowed = {{ pact_big = yes }}
		visible = {{ {ALIVE} }}
		available = {{ OR = {{ has_war_with = QAR has_wargoal_against = QAR }} }}
		cost = 75
		days_re_enable = 150
		ai_will_do = {{ factor = 4 }}
		complete_effect = {{ custom_effect_tooltip = pact_qar_bribe_tt hidden_effect = {{ {' '.join(f'{s} = {{ if = {{ limit = {{ is_controlled_by = QAR }} damage_building = {{ type = bunker damage = 6 }} damage_building = {{ type = coastal_bunker damage = 4 }} }} }}' for s in GATES)} }} }}
''')
N.loc('pact_qar_bribe_tt','Укрепления у всех ворот Армана получат большой урон. Их починят, если не спешить.')
# ---------- статус ----------
N.text('GetGateState',[('exists = no','Ворота открыты, хозяина нет.'),('is_subject = yes','Ключи от ворот у другого: [QAR.OVERLORD.GetNameDef].'),
 ('has_war = yes check_variable = { pact_gates < 7 }','§RОсада.§! Целых ворот: [?QAR.pact_gates|0] из 7. Чем их меньше, тем злее стража.'),
 ('has_idea = pact_qar_i_lord','§RСнова в кимоно.§! Целых ворот: [?QAR.pact_gates|0] из 7.'),
 ('has_country_flag = pact_qar_insulted NOT = { has_country_flag = pact_qar_paid }','Ждёт, когда Имран отвернётся. Целых ворот: [?QAR.pact_gates|0] из 7.'),
 ('','Целых ворот: [?QAR.pact_gates|0] из 7. Сидит и пьёт чай.')])
N.T='''pact_qar_gate = { OR = { '''+' '.join(f'state = {s}' for s in GATES)+''' } }
pact_qar_guest = { pact_big = yes pact_mail_ok = yes NOT = { has_war_with = QAR } }
'''
# ---------- эффекты ----------
nm=[w[0] for w in W]; rng={'gates_7':'check_variable = { pact_gates > 6 }','gates_5':'check_variable = { pact_gates > 4 } check_variable = { pact_gates < 7 }','gates_3':'check_variable = { pact_gates > 2 } check_variable = { pact_gates < 5 }','gates_1':'check_variable = { pact_gates < 3 }'}
lv=''.join(f'\tif = {{ limit = {{ {rng[k]} NOT = {{ has_idea = pact_qar_i_{k} }} }} '+' '.join(f'remove_ideas = pact_qar_i_{q}' for q in nm if q!=k)+f' add_ideas = pact_qar_i_{k} }}\n' for k in nm)
N.S.append(f'''pact_qar_start = {{
	set_variable = {{ pact_gates = 7 }}
	add_ideas = pact_qar_i_gates_7
	{' '.join(RAIL(481,x) for x in(413,348,383,354,367))}
	{tpl('Чёрное Кимоно',[('mountaineers',8)],['engineer','artillery','recon'])}
	{' '.join(f'{s} = {{ add_building_construction = {{ type = bunker level = 3 instant_build = yes province = {{ all_provinces = yes limit_to_border = yes }} }} }}' for s in OUT)}
	{' '.join(f'{s} = {{ add_building_construction = {{ type = bunker level = 2 instant_build = yes province = {{ all_provinces = yes }} }} }}' for s in IN)}
	367 = {{ add_building_construction = {{ type = coastal_bunker level = 3 instant_build = yes province = {{ all_provinces = yes limit_to_coastal = yes }} }} }}
}}
# Скоуп: Арман. Считаем целые ворота
pact_qar_count = {{
	set_variable = {{ pact_gates = 0 }}
{''.join(f'	if = {{ limit = {{ {s} = {{ is_controlled_by = QAR }} }} add_to_variable = {{ pact_gates = 1 }} }}{chr(10)}' for s in GATES)}{lv}}}
# Скоуп: тот, кто взял ворота. Каждые ворота срабатывают один раз
pact_qar_gate_fell = {{
	add_timed_idea = {{ idea = pact_qar_i_behind days = 35 }}
	if = {{ limit = {{ pact_big = yes NOT = {{ has_country_flag = pact_qar_saw }} }} set_country_flag = pact_qar_saw {EV(50,1)} }}
	QAR = {{
		pact_qar_count = yes
		if = {{ limit = {{ has_country_flag = pact_qar_mirror }} random_owned_controlled_state = {{ limit = {{ pact_qar_gate = yes }} {unit('Стража Ворот',3,0.7)} }} }}
		else = {{ random_owned_controlled_state = {{ limit = {{ pact_qar_gate = yes }} {unit('Стража Ворот',2,0.6)} }} }}
	}}
	if = {{
		limit = {{ NOT = {{ 481 = {{ is_controlled_by = QAR }} }} NOT = {{ has_global_flag = pact_qar_stand }} }}
		set_global_flag = pact_qar_stand
		QAR = {{ add_timed_idea = {{ idea = pact_qar_i_last60 days = 60 }} if = {{ limit = {{ has_country_flag = pact_qar_eighth }} random_owned_controlled_state = {{ limit = {{ is_core_of = QAR }} {unit('Чёрное Кимоно',6,0.8)} }} }} }}
		if = {{ limit = {{ pact_big = yes }} {EV(51,1)} }}
	}}
}}
pact_qar_week = {{
	pact_qar_count = yes
	# письма генералов и экзамены
	if = {{
		limit = {{ has_country_flag = pact_qar_exams has_war = no is_subject = no NOT = {{ has_country_flag = pact_qar_rest }} any_other_country = {{ pact_qar_guest = yes NOT = {{ has_country_flag = pact_qar_seen }} }} }}
		set_country_flag = {{ flag = pact_qar_rest value = 1 days = 60 }}
		random_other_country = {{
			limit = {{ pact_qar_guest = yes NOT = {{ has_country_flag = pact_qar_seen }} }}
			pact_mail = yes set_country_flag = {{ flag = pact_qar_seen value = 1 days = 330 }}
			random_list = {{ 1 = {{ {EV(40)} }} 1 = {{ {EV(41)} }} 1 = {{ {EV(42)} }} }}
		}}
	}}
	else_if = {{
		limit = {{ has_country_flag = pact_qar_letters is_subject = no NOT = {{ has_country_flag = pact_qar_post }} any_other_country = {{ pact_qar_guest = yes NOT = {{ has_country_flag = pact_qar_wrote }} }} }}
		set_country_flag = {{ flag = pact_qar_post value = 1 days = 100 }}
		if = {{ limit = {{ any_other_country = {{ pact_qar_guest = yes has_country_flag = pact_qar_marked NOT = {{ has_country_flag = pact_qar_wrote }} }} }} random_other_country = {{ limit = {{ pact_qar_guest = yes has_country_flag = pact_qar_marked NOT = {{ has_country_flag = pact_qar_wrote }} }} pact_mail = yes set_country_flag = {{ flag = pact_qar_wrote value = 1 days = 500 }} {EV(43)} }} }}
		else = {{ random_other_country = {{ limit = {{ pact_qar_guest = yes NOT = {{ has_country_flag = pact_qar_wrote }} }} pact_mail = yes set_country_flag = {{ flag = pact_qar_wrote value = 1 days = 500 }} {EV(43)} }} }}
	}}
	if = {{ limit = {{ date > 1936.10.1 NOT = {{ has_country_flag = pact_qar_camel }} }} set_country_flag = pact_qar_camel {EV(2)} }}
	# помощь тому, кого загнали в угол
	if = {{
		limit = {{ has_country_flag = pact_qar_helps has_war = no is_subject = no num_divisions > 25 NOT = {{ has_country_flag = pact_qar_sent }} any_other_country = {{ pact_big = yes is_subject = no surrender_progress > 0.15 }} }}
		set_country_flag = {{ flag = pact_qar_sent value = 1 days = 240 }}
		random_other_country = {{ limit = {{ pact_big = yes is_subject = no surrender_progress > 0.15 }} {EV(46,1)} }}
	}}
}}
pact_qar_daily = {{
	if = {{ limit = {{ is_ai = yes has_war = no is_subject = no }} pact_qar_ai_war = yes }}
}}
pact_qar_ai_war = {{
	# к Имрану, когда тот занят или когда всё готово
	if = {{
		limit = {{ NOT = {{ has_country_flag = pact_qar_paid }} OR = {{ AND = {{ has_country_flag = {{ flag = pact_qar_insulted days > 30 }} QIM = {{ has_war = yes }} }} has_country_flag = {{ flag = pact_qar_insulted days > 300 }} has_country_flag = {{ flag = pact_qar_ready_qim days > 20 }} }} QIM = {{ pact_can_hit = yes is_neighbor_of = QAR }} num_divisions > 26 }}
		set_country_flag = pact_qar_paid clr_country_flag = pact_qar_insulted clr_country_flag = pact_qar_ready_qim set_country_flag = pact_qar_out
		429 = {{ {unit('Стража Ворот',5,0.6)} }}
		declare_war_on = {{ target = QIM type = take_state_focus generator = {{ 439 457 }} }}
		QIM = {{ {EV(31)} }}
		news_event = {{ id = pact_qar.71 }}
	}}
	else_if = {{
		limit = {{ has_country_flag = {{ flag = pact_qar_ready_qmk days > 20 }} QMK = {{ pact_can_hit = yes }} num_divisions > 32 }}
		clr_country_flag = pact_qar_ready_qmk set_country_flag = pact_qar_out
		354 = {{ {unit('Чёрное Кимоно',4,0.7)} }}
		declare_war_on = {{ target = QMK type = take_claimed_state generator = {{ 318 332 333 358 }} }}
		news_event = {{ id = pact_qar.72 }}
	}}
}}''')
N.O=f'''	on_startup = {{ effect = {{ QAR = {{ pact_qar_start = yes }} }} }}
	on_daily_QAR = {{ effect = {{ pact_qar_daily = yes }} }}
	on_weekly_QAR = {{ effect = {{ pact_qar_week = yes }} }}
	# ROOT новый хозяин, FROM старый, FROM.FROM область
	on_state_control_changed = {{ effect = {{ if = {{ limit = {{ FROM = {{ tag = QAR has_war = yes }} NOT = {{ tag = QAR }} has_war_with = QAR FROM.FROM = {{ pact_qar_gate = yes NOT = {{ has_state_flag = pact_qar_fell }} }} }} FROM.FROM = {{ set_state_flag = pact_qar_fell }} pact_qar_gate_fell = yes }} }} }}
	# ROOT сломан, FROM победитель: беглецы идут к Арману
	on_capitulation = {{ effect = {{
		if = {{ limit = {{ ROOT = {{ original_tag = QAR }} FROM = {{ exists = yes }} }} FROM = {{ {EV(63,3)} }} }}
		else_if = {{ limit = {{ QAR = {{ exists = yes is_subject = no has_country_flag = pact_qar_door NOT = {{ has_war_with = ROOT }} NOT = {{ is_in_faction_with = FROM }} }} }} QAR = {{ capital_scope = {{ {unit('Стража Ворот',3,0.5)} }} add_manpower = 20000 }} if = {{ limit = {{ FROM = {{ pact_big = yes }} }} FROM = {{ {EV(45,8)} }} }} }}
	}} }}
'''
# ---------- компьютер ----------
N.A=plan('pact_qar_army','original_tag = QAR','always = yes',S1('role_ratio','mountaineers',25)+S1('role_ratio','infantry',70)+S1('building_target','bunker',20)+S1('build_building','bunker',10))
N.A+=plan('pact_qar_hold','original_tag = QAR','has_war = yes NOT = { has_country_flag = pact_qar_out }','\tai_strategy = { type = front_control country_trigger = { has_war_with = FROM } ratio = 0.0 priority = 90 ordertype = front execution_type = careful execute_order = yes manual_attack = no }\n')
N.A+=prep('pact_qar_to_qim','QAR','QIM','OR = { has_country_flag = pact_qar_insulted has_country_flag = pact_qar_ready_qim }',80)+plan('pact_qar_vs_qim','original_tag = QAR','has_war_with = QIM has_country_flag = pact_qar_out',S1('conquer','QIM',200)+S1('front_unit_request',None,150,tag='QIM')+S1('front_control',None,None,tag='QIM',ratio='0.0',priority=100,ordertype='front',execution_type='balanced',execute_order='yes',manual_attack='yes'))
N.A+=prep('pact_qar_to_qmk','QAR','QMK','has_country_flag = pact_qar_ready_qmk',100)+push('pact_qar_vs_qmk','QAR','QMK','balanced')
# ---------- порядок фокусов для компьютера ----------
N.order('a','chest coach first madi exam seven laugh percent south visit keys moat echo throne law oasis tea rocks stick breath guard trap kick carpets caravan cadets forge mirror door noone pupil silk harbor house eighth')
N.order('b','chest coach first madi exam seven laugh percent south visit keys moat echo lord belt fifth order rocks stick breath guard trap kick carpets caravan cadets forge mirror lion door noone pupil silk harbor house eighth')
if __name__=='__main__': N.write('chest',[('chest','К сундуку'),('throne','Трон или кимоно'),('carpets','Хозяйство')])
