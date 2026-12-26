# Общее для десяти соседей: рост армий, поведение компьютера, страх, окно «Опасные соседи».
from near import *
N=Nation('near'); NEAR='QMK QNR QZK QAR QOT QRS QAB QTS QNS QLP'.split(); BIG='QIM QDV QDN QAD QMD'.split()
# тег: (дивизий на старте, прибавка в месяц, потолок, образец)
ARMY={'QNR':(26,1.7,85,'Тумен'),'QZK':(37,1.3,85,'Дружина Кедра'),'QAR':(20,1.3,60,'Стража Ворот'),'QMK':(24,1.6,75,'Львиная гвардия'),'QOT':(23,1.0,55,'Чёрный Караул'),
 'QRS':(13,0.4,24,'Сторожевая дивизия'),'QLP':(12,0.8,35,'Сторожевая дивизия'),'QNS':(11,0.7,30,'Сторожевая дивизия'),'QTS':(10,0.7,30,'Сторожевая дивизия'),'QAB':(9,0.5,22,'Сторожевая дивизия')}
TPL={'Тумен':([('cavalry',9)],['recon','engineer','artillery']),'Дружина Кедра':([('infantry',9),('artillery_brigade',1)],['engineer','artillery','recon']),
 'Стража Ворот':([('infantry',8)],['engineer','artillery']),'Львиная гвардия':([('infantry',7),('artillery_brigade',2)],['engineer','artillery','recon']),
 'Чёрный Караул':([('infantry',9)],['engineer','artillery']),'Сторожевая дивизия':([('infantry',8)],['engineer','artillery'])}
ANY='OR = { '+' '.join(f'original_tag = {t}' for t in NEAR)+' }'
N.T=f'''# Десять соседей, за которых играет компьютер
pact_near = {{ {ANY} }}
# Эти четверо под чужой флаг не встают: у каждого своя дорога. Свои союзы у Армана и Максима есть
pact_loner = {{ OR = {{ original_tag = QNR original_tag = QZK original_tag = QAR original_tag = QMK }} }}
# Устояла ли пограничная область: в ней шесть дивизий. Скоуп: игрок
pact_near_gate_held = {{ has_variable = pact_gate var:pact_gate = {{ is_controlled_by = PREV PREV = {{ divisions_in_state = {{ state = PREV size > 5 }} }} }} }}
# Есть ли у Максима или его Лиги граница с игроком. Скоуп: игрок
pact_lion_touch = {{ any_neighbor_country = {{ OR = {{ tag = QMK is_in_faction_with = QMK }} }} }}
# С двумя соседями из пяти игрок уже воюет: третий подождёт. Скоуп: игрок
pact_near_two = {{ pact_big = yes OR = {{ AND = {{ has_war_with = QMK has_war_with = QNR }} AND = {{ has_war_with = QMK has_war_with = QZK }} AND = {{ has_war_with = QMK has_war_with = QAR }} AND = {{ has_war_with = QMK has_war_with = QOT }} AND = {{ has_war_with = QNR has_war_with = QZK }} AND = {{ has_war_with = QNR has_war_with = QAR }} AND = {{ has_war_with = QNR has_war_with = QOT }} AND = {{ has_war_with = QZK has_war_with = QAR }} AND = {{ has_war_with = QZK has_war_with = QOT }} AND = {{ has_war_with = QAR has_war_with = QOT }} }} }}
# Можно ли напасть. Скоуп: жертва, PREV: тот, кто нападает
pact_can_hit = {{ exists = yes is_subject = no NOT = {{ has_war_with = PREV }} NOT = {{ is_in_faction_with = PREV }} NOT = {{ has_truce_with = PREV }} NOT = {{ has_non_aggression_pact_with = PREV }} NOT = {{ pact_near_two = yes }} }}
# Не больше одного письма от соседей за 24 дня
pact_mail_ok = {{ exists = yes is_subject = no NOT = {{ has_country_flag = pact_near_mail }} }}
'''
st='';mu=''
for t in NEAR:
    b,r,c,n=ARMY[t]; st+=f'\tif = {{ limit = {{ original_tag = {t} }} set_variable = {{ pact_base = {b} }} set_variable = {{ pact_rate = {r} }} set_variable = {{ pact_cap = {c} }} {tpl(n,*TPL[n])} }}\n'
    mu+=f'\tif = {{ limit = {{ original_tag = {t} }} capital_scope = {{ {unit(n,2)} }} }}\n'
N.S.append(f'''pact_near_start = {{
	set_variable = {{ pact_month = 0 }}
	set_technology = {{ gw_artillery = 1 popup = no }}
	# путь сюжета выпадает один раз, в начале партии
	random_list = {{ 50 = {{ set_country_flag = pact_path_a }} 50 = {{ set_country_flag = pact_path_b }} }}
	if = {{ limit = {{ original_tag = QOT }} {' '.join(RAIL(191,x) for x in(211,236,260))} }}
{st}}}
# Дороги через границы: без них армия за чужим столбом голодает и встаёт
pact_near_roads = {{
	{HUB(131,211,236,276,139,291,323,310,302,318,333,294,328,344,413,354,383,193,80,320,252,257)}
	{' '.join(RAIL(a,b,2,False) for a,b in((193,220),(80,89),(320,312),(252,222),(257,219)))}
	{' '.join(RAIL(a,b,2,False) for a,b in((139,137),(137,191),(323,296),(296,259),(389,383),(383,481),(294,270),(302,310),(333,354),(291,276)))}
}}
# Раз в неделю: военные дороги. Компьютер тянет рельсы к занятым областям, иначе армия голодает на чужой земле.
# Скоуп: сосед под компьютером, который воюет
pact_near_war_roads = {{
	every_controlled_state = {{
		limit = {{ NOT = {{ is_owned_by = ROOT }} NOT = {{ has_state_flag = pact_war_road }} ROOT = {{ can_build_railway = {{ build_only_on_allied = yes start_state = ROOT.capital target_state = PREV }} }} }}
		set_state_flag = {{ flag = pact_war_road value = 1 days = 40 }}
		ROOT = {{ build_railway = {{ level = 4 build_only_on_allied = yes start_state = ROOT.capital target_state = PREV }} }}
	}}
}}
# Две обученные дивизии у столицы
pact_near_muster = {{
{mu}}}
pact_mail = {{ set_country_flag = {{ flag = pact_near_mail value = 1 days = 24 }} }}
# Раз в месяц: склад, заводы и новые дивизии. Только для компьютера
pact_near_month = {{
	add_to_variable = {{ pact_month = 1 }}
	if = {{ limit = {{ is_ai = no has_idea = pact_near_i_ai }} remove_ideas = pact_near_i_ai }}
	if = {{
		limit = {{ is_ai = yes }}
		if = {{ limit = {{ NOT = {{ has_idea = pact_near_i_ai }} }} add_ideas = pact_near_i_ai }}
		add_equipment_to_stockpile = {{ type = infantry_equipment amount = 450 producer = ROOT }}
		add_equipment_to_stockpile = {{ type = support_equipment amount = 30 producer = ROOT }}
		if = {{ limit = {{ has_tech = gw_artillery }} add_equipment_to_stockpile = {{ type = artillery_equipment amount = 45 producer = ROOT }} }}
		if = {{ limit = {{ has_war = yes }} add_equipment_to_stockpile = {{ type = infantry_equipment amount = 900 producer = ROOT }} add_manpower = 8000 }}
		if = {{ limit = {{ is_subject = no }} pact_near_grow = yes }}
		pact_near_build = yes
	}}
}}
pact_near_grow = {{
	set_temp_variable = {{ pact_want = pact_month }}
	multiply_temp_variable = {{ pact_want = pact_rate }}
	add_to_temp_variable = {{ pact_want = pact_base }}
	if = {{ limit = {{ check_variable = {{ pact_want > pact_cap }} }} set_temp_variable = {{ pact_want = pact_cap }} }}
	if = {{ limit = {{ check_variable = {{ pact_want > num_divisions }} }} pact_near_muster = yes }}
}}
# Каждый второй месяц военный завод, каждый третий гражданский
pact_near_build = {{
	set_temp_variable = {{ pact_two = pact_month }} modulo_temp_variable = {{ pact_two = 2 }}
	set_temp_variable = {{ pact_three = pact_month }} modulo_temp_variable = {{ pact_three = 3 }}
	if = {{ limit = {{ check_variable = {{ pact_two = 0 }} num_of_military_factories < 45 }} random_owned_controlled_state = {{ limit = {{ is_core_of = ROOT NOT = {{ has_state_flag = pact_near_full }} }} add_extra_state_shared_building_slots = 1 add_building_construction = {{ type = arms_factory level = 1 instant_build = yes }} }} }}
	if = {{ limit = {{ check_variable = {{ pact_three = 0 }} num_of_civilian_factories < 35 }} random_owned_controlled_state = {{ limit = {{ is_core_of = ROOT }} add_extra_state_shared_building_slots = 1 add_building_construction = {{ type = industrial_complex level = 1 instant_build = yes }} }} }}
}}
# Страх: игрок кого-то сломал, остальные собирают людей. ROOT сломан, FROM победил
pact_near_scare = {{
	add_to_variable = {{ global.pact_fear = 1 }}
	every_country = {{
		limit = {{ pact_near = yes is_subject = no NOT = {{ tag = ROOT }} NOT = {{ is_in_faction_with = FROM }} }}
		pact_near_muster = yes
		if = {{ limit = {{ is_ai = yes check_variable = {{ global.pact_fear < 2 }} NOT = {{ has_idea = pact_near_i_fear_1 }} }} add_ideas = pact_near_i_fear_1 }}
		if = {{ limit = {{ is_ai = yes check_variable = {{ global.pact_fear > 1 }} check_variable = {{ global.pact_fear < 4 }} has_idea = pact_near_i_fear_1 }} swap_ideas = {{ remove_idea = pact_near_i_fear_1 add_idea = pact_near_i_fear_2 }} }}
		if = {{ limit = {{ is_ai = yes check_variable = {{ global.pact_fear > 3 }} has_idea = pact_near_i_fear_2 }} swap_ideas = {{ remove_idea = pact_near_i_fear_2 add_idea = pact_near_i_fear_3 }} }}
	}}
	if = {{ limit = {{ check_variable = {{ global.pact_fear = 1 }} }} FROM = {{ {N.EV(2,4)} }} }}
	if = {{ limit = {{ check_variable = {{ global.pact_fear > 2 }} NOT = {{ has_global_flag = pact_near_union }} }} set_global_flag = pact_near_union pact_near_make_union = yes every_country = {{ limit = {{ pact_big = yes }} {N.EV(3,5)} }} }}
}}
# Союз оставшихся: глава тот, кто ещё стоит
pact_near_make_union = {{
''' + ''.join(f'''	{"if" if i==0 else "else_if"} = {{ limit = {{ {t} = {{ exists = yes is_subject = no is_in_faction = no is_ai = yes }} }} {t} = {{ create_faction = pact_near_union_name set_country_flag = pact_near_union_head every_other_country = {{ limit = {{ OR = {{ tag = QMK tag = QAR tag = QRS tag = QLP tag = QNS tag = QTS }} is_ai = yes is_subject = no is_in_faction = no NOT = {{ has_war_with = PREV }} }} PREV = {{ add_to_faction = PREV }} add_ai_strategy = {{ type = alliance id = "{t}" value = 400 }} }} }} }}
''' for i,t in enumerate(('QMK','QAR','QLP')))+'}')
N.idea('guest','Едят в гостях','Кухню с собой не взяли. Зачем, если в гостях всё есть.','volunteer_expedition_bonus','no_supply_grace = 1000 army_morale_factor = 0.10')
N.loc('pact_near_gate_ok_tt','§GОбласть [?pact_gate.GetName] устояла: враг застрял у самой границы.§!')
N.loc('pact_near_gate_bad_tt','§RОбласть [?pact_gate.GetName] взяли за одну ночь: там было меньше шести дивизий.§!')
N.loc('pact_near_gate_next_tt','§RВойдут они здесь: [?pact_gate.GetName].§! Держи там не меньше §Y6§! дивизий, и область устоит.')
N.S.append('''# ===== Через какую область войдёт дальний враг. Скоуп: игрок =====
pact_near_pick_gate = {
	clear_variable = pact_gate
	random_controlled_state = {
		prioritize = { 439 133 232 201 230 184 336 319 301 270 286 213 288 80 118 308 312 314 343 }
		limit = { is_core_of = PREV is_capital = no any_neighbor_state = { NOT = { is_controlled_by = PREV.PREV } } }
		PREV = { set_variable = { pact_gate = PREV } }
	}
	if = { limit = { NOT = { has_variable = pact_gate } } random_controlled_state = { limit = { is_capital = no } PREV = { set_variable = { pact_gate = PREV } } } }
}''')
N.S.append('''# ===== Мир заключают стороны, а не двое. Скоуп: сосед, ROOT: игрок. Кто держит чужие области, воюет дальше =====
pact_near_sides = {
	every_enemy_country = {
		limit = { NOT = { tag = ROOT } OR = { is_in_faction_with = ROOT is_subject_of = ROOT } NOT = { any_controlled_state = { is_owned_by = PREV.PREV } } }
		PREV = { white_peace = PREV set_truce = { target = PREV days = 400 } }
	}
	every_other_country = {
		limit = { is_ai = yes has_war_with = ROOT OR = { is_in_faction_with = PREV is_subject_of = PREV } NOT = { any_controlled_state = { is_owned_by = ROOT } } }
		white_peace = ROOT set_truce = { target = ROOT days = 400 }
	}
}''')
N.S.append(f'''# ===== Переговоры: сосед воюет с одним из пятерых. Скоуп: сосед, раз в неделю =====
pact_near_talks = {{
	every_other_country = {{
		limit = {{ pact_big = yes has_war_with = PREV }}
		if = {{ limit = {{ NOT = {{ has_country_flag = pact_nw_@PREV }} }} set_country_flag = pact_nw_@PREV }}
		else_if = {{
			limit = {{ has_country_flag = {{ flag = pact_nw_@PREV days > 80 }} NOT = {{ has_country_flag = pact_nt_@PREV }} }}
			set_temp_variable = {{ pact_lost = 0 }} set_temp_variable = {{ pact_gone = 0 }}
			every_owned_state = {{ limit = {{ is_controlled_by = PREV.PREV }} add_to_temp_variable = {{ pact_lost = 1 }} }}
			PREV = {{ every_owned_state = {{ limit = {{ is_controlled_by = PREV.PREV }} add_to_temp_variable = {{ pact_gone = 1 }} }} }}
			if = {{ limit = {{ PREV = {{ surrender_progress > 0.35 }} }} set_country_flag = {{ flag = pact_nt_@PREV value = 1 days = 90 }} PREV = {{ PREV = {{ {N.EV(11)} }} }} }}
			else_if = {{ limit = {{ check_variable = {{ pact_lost > 2 }} check_variable = {{ pact_lost > pact_gone }} }} set_country_flag = {{ flag = pact_nt_@PREV value = 1 days = 90 }} PREV = {{ PREV = {{ {N.EV(10)} }} }} }}
			else_if = {{ limit = {{ OR = {{ has_country_flag = {{ flag = pact_nw_@PREV days > 220 }} AND = {{ has_country_flag = {{ flag = pact_nw_@PREV days > 130 }} check_variable = {{ pact_lost = 0 }} check_variable = {{ pact_gone = 0 }} }} }} }} set_country_flag = {{ flag = pact_nt_@PREV value = 1 days = 90 }} PREV = {{ PREV = {{ {N.EV(12)} }} }} }}
		}}
	}}
	every_other_country = {{ limit = {{ pact_big = yes has_country_flag = pact_nw_@PREV NOT = {{ has_war_with = PREV }} }} clr_country_flag = pact_nw_@PREV }}
}}
# ===== Соседи не воюют между собой вечно: через девять месяцев каждый забирает занятое =====
pact_near_ai_talks = {{
	every_other_country = {{
		limit = {{ pact_near = yes is_ai = yes has_war_with = ROOT }}
		if = {{ limit = {{ NOT = {{ has_country_flag = pact_ww_@ROOT }} }} set_country_flag = pact_ww_@ROOT }}
		else_if = {{
			limit = {{ has_country_flag = {{ flag = pact_ww_@ROOT days > 270 }} }}
			clr_country_flag = pact_ww_@ROOT
			every_owned_state = {{ limit = {{ is_controlled_by = ROOT is_capital = no }} ROOT = {{ transfer_state = PREV }} }}
			ROOT = {{
				clr_country_flag = pact_ww_@PREV
				every_owned_state = {{ limit = {{ is_controlled_by = PREV.PREV is_capital = no }} PREV.PREV = {{ transfer_state = PREV }} }}
				white_peace = PREV
				set_truce = {{ target = PREV days = 500 }}
			}}
		}}
	}}
	every_other_country = {{ limit = {{ pact_near = yes has_country_flag = pact_ww_@ROOT NOT = {{ has_war_with = ROOT }} }} clr_country_flag = pact_ww_@ROOT }}
}}
# ===== Толстая карта: чем больше чужих областей у игрока, тем труднее ими править =====
pact_near_fat = {{
	set_temp_variable = {{ pact_alien = 0 }}
	every_controlled_state = {{ limit = {{ NOT = {{ is_core_of = PREV }} }} add_to_temp_variable = {{ pact_alien = 1 }} }}
	if = {{ limit = {{ check_variable = {{ pact_alien < 16 }} OR = {{ has_idea = pact_near_i_fat_1 has_idea = pact_near_i_fat_2 has_idea = pact_near_i_fat_3 }} }} remove_ideas = pact_near_i_fat_1 remove_ideas = pact_near_i_fat_2 remove_ideas = pact_near_i_fat_3 }}
	else_if = {{ limit = {{ check_variable = {{ pact_alien > 15 }} check_variable = {{ pact_alien < 36 }} NOT = {{ has_idea = pact_near_i_fat_1 }} }} remove_ideas = pact_near_i_fat_2 remove_ideas = pact_near_i_fat_3 add_ideas = pact_near_i_fat_1 if = {{ limit = {{ NOT = {{ has_country_flag = pact_near_fat_seen }} }} set_country_flag = pact_near_fat_seen {N.EV(13,2)} }} }}
	else_if = {{ limit = {{ check_variable = {{ pact_alien > 35 }} check_variable = {{ pact_alien < 66 }} NOT = {{ has_idea = pact_near_i_fat_2 }} }} remove_ideas = pact_near_i_fat_1 remove_ideas = pact_near_i_fat_3 add_ideas = pact_near_i_fat_2 }}
	else_if = {{ limit = {{ check_variable = {{ pact_alien > 65 }} NOT = {{ has_idea = pact_near_i_fat_3 }} }} remove_ideas = pact_near_i_fat_1 remove_ideas = pact_near_i_fat_2 add_ideas = pact_near_i_fat_3 }}
}}''')
N.idea('fat_1','Карта не помещается на стол','Чужих областей больше пятнадцати. В каждой свой базар, свой язык и своё мнение о налогах.','disjointed_gov','consumer_goods_factor = 0.05 political_power_factor = -0.10 resistance_growth = 0.10 industrial_capacity_factory = -0.05')
N.idea('fat_2','Карту держат вдвоём','Чужих областей больше тридцати пяти. Чиновники уезжают на проверку и возвращаются с бородой.','disjointed_gov','consumer_goods_factor = 0.10 political_power_factor = -0.20 resistance_growth = 0.20 industrial_capacity_factory = -0.10 stability_factor = -0.05')
N.idea('fat_3','Карту уже никто не читает','Чужих областей больше шестидесяти пяти. Где-то на краю до сих пор празднуют прошлый Новый год.','disjointed_gov','consumer_goods_factor = 0.15 political_power_factor = -0.30 resistance_growth = 0.30 industrial_capacity_factory = -0.15 stability_factor = -0.10 army_org_factor = -0.05')
CEDE=N.TT('cede','Занятые врагом области, кроме столицы, отойдут ему. Мир на полтора года.')
END='FROM = { pact_near_sides = yes } white_peace = FROM set_truce = { target = FROM days = 500 }'
N.ev(10,'Предложение с позиции силы','[FROM.GetNameDef] прислала бумагу и ручку. В бумаге перечислены твои области, которые уже заняты. Внизу место для подписи.\\n\\nПосол добавил, что ручку можно оставить себе.'+GO+'Подпишешь, и война кончится, но занятое уйдёт врагу. Откажешься, и он пойдёт дальше.','generic_soldiers_surrendering',[
 ('Подписать. Ручку оставить.','',11,CEDE+' hidden_effect = { every_owned_state = { limit = { is_controlled_by = FROM is_capital = no } FROM = { transfer_state = PREV } } '+END+' }'),
 ('Выкупить мир. (150 политвласти и 6000 винтовок)','has_political_power > 149 has_equipment = { infantry_equipment > 5999 }',10,PP(-150)+' add_equipment_to_stockpile = { type = infantry_equipment amount = -6000 } '+N.TT('buy','Война кончится, все области вернутся домой.')+' '+HID(END)),
 ('Вернуть бумагу самолётиком.','',11,'add_war_support = 0.08 '+XP(20))],days=30)
N.ev(11,'Враг просит мира','[FROM.GetNameDef] больше не наступает. Послы приехали без оружия, зато с подарками, и три раза назвали тебя мудрым.\\n\\nГенералы просят ещё месяц и обещают закончить всё до обеда.'+GO+'Можно взять выкуп и мир. Можно идти до конца, но остальные соседи это запомнят и соберут войска.','generic_sign_treaty2',[
 ('Взять выкуп и мир.','',9,EQ('infantry_equipment',6000)+' '+EQ('support_equipment',300)+' '+PP(150)+' '+HID(END)),
 ('Забрать занятое и на этом закончить.','',11,N.TT('take','Занятые тобой области отойдут тебе. Мир на полтора года.')+' hidden_effect = { FROM = { every_owned_state = { limit = { is_controlled_by = ROOT is_capital = no } ROOT = { transfer_state = PREV } } } '+END+' }'),
 ('Идём до столицы.','',12,'add_war_support = 0.05 '+XP(25))],days=30)
N.ev(12,'Война без новостей','Фронт стоит так давно, что солдаты обменялись адресами. [FROM.GetNameDef] предлагает разойтись и сделать вид, что ничего не было.','generic_sign_treaty3',[
 ('Разойтись.','',13,N.TT('white','Мир по старым границам.')+' '+HID(END)),
 ('Нет. Адреса пригодятся.','',8,'add_war_support = 0.05 '+XP(15))],days=30)
N.ev(13,'Карта больше стола','Новая карта не влезла на стол. Её развернули на полу, и генералы ходят по ней в носках.\\n\\nЧиновник, посланный на окраину, до сих пор едет. Окраина успела сменить флаг дважды.'+GO+'Чужие области тянут вниз власть, заводы и порядок. Пороги: больше 15, 35 и 65 чужих областей. Лишнее можно отдать союзникам или сделать зависимой страной.','generic_conference',[
 ('Набрать чиновников.','',12,PP(-60)+' add_stability = 0.06'),
 ('Набрать гарнизоны.','',10,MAN(30000)+' '+EQ('infantry_equipment',2000)),
 ('Купить стол побольше.','',6,'random_owned_controlled_state = { limit = { is_core_of = ROOT } add_extra_state_shared_building_slots = 1 add_building_construction = { type = industrial_complex level = 1 instant_build = yes } }')],days=40)
N.loc('pact_near_union_name','Союз тех, кто остался')
N.idea('ai','Живёт своей жизнью','Пока ты пьёшь чай, они тренируются. Этот дух есть только у стран под управлением компьютера.','manpower_bonus','conscription = 0.03 industrial_capacity_factory = 0.35 production_speed_buildings_factor = 0.20 research_speed_factor = 0.15 political_power_factor = 0.25 ai_desired_divisions_factor = 0.4 training_time_army_factor = -0.10 supply_consumption_factor = -0.25')
N.idea('fear_1','Соседа уже съели','На границе прибавилось часовых. Часовые смотрят в сторону последнего победителя.','war_preparation','army_core_defence_factor = 0.08 war_support_factor = 0.10 industrial_capacity_factory = 0.05')
N.idea('fear_2','Кто следующий?','Списки призывников теперь читают вслух на каждом рынке.','war_preparation','army_core_defence_factor = 0.14 army_attack_factor = 0.05 war_support_factor = 0.20 industrial_capacity_factory = 0.12 conscription = 0.01')
N.idea('fear_3','Последние ворота','Терять почти нечего, и поэтому страшно уже не им.','war_preparation','army_core_defence_factor = 0.20 army_attack_factor = 0.10 army_org_factor = 0.08 war_support_factor = 0.30 industrial_capacity_factory = 0.20 conscription = 0.02')
N.O=f'''	on_startup = {{ effect = {{ QOT = {{ pact_near_roads = yes }} {' '.join(f'{t} = {{ pact_near_start = yes }}' for t in NEAR)} set_variable = {{ global.pact_fear = 0 }} {' '.join(f'{t} = {{ {N.EV(1,12)} }}' for t in BIG)} }} }}
	on_monthly = {{ effect = {{ if = {{ limit = {{ pact_near = yes }} pact_near_month = yes }} if = {{ limit = {{ pact_big = yes }} pact_near_fat = yes }} }} }}
	on_weekly = {{ effect = {{ if = {{ limit = {{ pact_near = yes is_ai = yes has_war = yes is_subject = no NOT = {{ has_country_flag = pact_qnr_prey_war }} }} pact_near_talks = yes }} if = {{ limit = {{ pact_near = yes is_ai = yes has_war = yes }} pact_near_ai_talks = yes pact_near_war_roads = yes }} }} }}
	# ROOT сломан, FROM победитель
	on_capitulation = {{ effect = {{ if = {{ limit = {{ FROM = {{ pact_big = yes }} OR = {{ pact_near = yes pact_big = yes }} }} pact_near_scare = yes }} }} }}
'''
# ---------- события ----------
N.ev(1,'Соседи не спят','Разведка принесла четыре папки и попросила читать сидя.\\n\\n§RНурасыл§! собирает орду. Голодная орда идёт в поход и не предупреждает.\\n§RЗахар§! ведёт трансляцию набегов. Чем больше зрителей, тем сильнее его пехота.\\n§RАрман§! сидит за семью воротами. Взять его трудно, обидеть опасно.\\n§RМаксим§! даёт деньги в долг и не любит тех, кто вырвался вперёд.'+GO+'Открой решения, вкладка «Опасные соседи». Там видно, кто голоден, кого ограбят и сколько ты должен. А пока реши, что проверить первым.','military_planning',[
 ('Посты на границе.','',10,'every_owned_state = { limit = { is_core_of = ROOT any_neighbor_state = { NOT = { is_owned_by = ROOT } } } add_building_construction = { type = bunker level = 1 instant_build = yes province = { all_provinces = yes limit_to_border = yes } } }'),
 ('Склад с винтовками.','',12,EQ('infantry_equipment',2500)+' '+EQ('support_equipment',60)),
 ('Казну. Вдруг придётся платить.','',8,PP(100))],days=40)
N.ev(2,'Кто следующий?','Соседи узнали о твоей победе раньше, чем солдаты дошли до столицы. На рынках раскупили соль, спички и карты.\\n\\nПослы пришли поздравить и заодно посчитали твои дивизии.'+GO+'Каждая побеждённая страна пугает остальных: они набирают людей и крепче держат оборону. После третьей победы напуганные §Rобъединятся в союз§!.','generic_defensive_preparations',[
 ('Пусть боятся.','',12,'add_war_support = 0.05 '+XP(20)),
 ('Передайте, что мы наелись.','',8,'add_stability = 0.05 '+PP(80)),
 ('Нужны ещё дивизии.','',10,MAN(40000)+' '+EQ('infantry_equipment',2500))])
N.ev(3,'Союз тех, кто остался','Они терпеть друг друга не могли. Потом посмотрели на карту и подписали одну бумагу на всех.\\n\\nТеперь война с одним из них станет войной с каждым.'+GO+'Копи силы и бей быстро. Орда Нурасыла и варвары Захара в союз не вошли: им и порознь весело.','generic_sign_treaty2',[
 ('Тем короче будет список.','',12,'add_war_support = 0.08 '+XP(30)),
 ('Укрепить границу.','',10,'every_owned_state = { limit = { is_core_of = ROOT any_neighbor_state = { NOT = { is_owned_by = ROOT } } } add_building_construction = { type = bunker level = 2 instant_build = yes province = { all_provinces = yes limit_to_border = yes } } }'),
 ('Отправить послов каждому.','',8,PP(150))])
# ---------- окно игроков ----------
N.cat('pact_near_cat','Опасные соседи','§YНурасыл.§! [QNR.GetHordeState]\\n§YЗахар.§! [QZK.GetStreamState]\\n§YАрман.§! [QAR.GetGateState]\\n§YМаксим.§! [QMK.GetCrownState] [GetDebtState]\\nПод чужой флаг эти четверо не встают: с каждым свой разговор.','border_war','pact_big = yes',285)
# ---------- компьютер ----------
al=ANY
N.A='# Планы компьютера за соседей. Страны с отдельным характером дополняют их в своих файлах.\n'
N.A+=plan('pact_near_army',al,'NOT = { original_tag = QNR }',S1('role_ratio','infantry',90)+S1('role_ratio','garrison',2))
N.A+=plan('pact_near_make',al,'always = yes',S1('force_build_armies',None,40)+S1('equipment_production_factor','infantry',60)+S1('equipment_production_factor','artillery',50)+S1('unit_ratio','fighter',15)+S1('unit_ratio','cas',5)+S1('unit_ratio','submarine',15)+S1('added_military_to_civilian_factory_ratio',None,40)+S1('building_target','arms_factory',35)+S1('building_target','industrial_complex',20)+S1('build_building','arms_factory',60)+S1('build_building','industrial_complex',30))
N.A+=plan('pact_near_calm',al,'has_war = no OR = { original_tag = QRS original_tag = QTS original_tag = QNS original_tag = QLP original_tag = QAB }',S1('avoid_starting_wars',None,-200))
OP={'pact_qzk_gang':-40,'pact_qar_lesson_op':-30,'pact_qar_balm':60,'pact_qmk_debt':-60,'pact_qmk_paid':50}
# Четверо воюют только по сюжету, иначе компьютер начинает войну раньше времени
N.A+=''.join(plan(f'pact_near_proud_{m.lower()}',f'original_tag = {m}','is_in_faction = no',''.join(S1('alliance',t,-500) for t in BIG+NEAR if t!=m)) for m in('QNR','QZK','QAR','QMK'))
N.A+=plan('pact_near_by_story','OR = { original_tag = QNR original_tag = QZK original_tag = QAR original_tag = QMK }','always = yes',S1('avoid_starting_wars',None,-300))
if __name__=='__main__':
    N.write()
    wr('common/opinion_modifiers/pact_story_near.txt','# Собирает Development/tools/campaign/near_core.py\nopinion_modifiers = {\n'+''.join(f'\t{k} = {{ value = {v} days = 700 }}\n' for k,v in OP.items())+'}\n')
