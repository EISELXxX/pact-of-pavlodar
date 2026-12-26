import os; HERE=globals().get('HERE') or os.path.dirname(os.path.abspath(__file__))+'/'
# Адам: эффекты, решения, панель, ИИ, уборка старого. Можно запускать повторно.
import subprocess,glob
exec(open(HERE+'adam_b.py',encoding='utf-8').read())
rd=lambda p:open(M+p,encoding='utf-8-sig').read()
MARK=[0,30,100,300,700,1500]
# ---------- эффекты ----------
eff='''# ===== Танки. В свежем деревянном гараже сначала нужны технология и чертёж =====
pact_qad_first_tank = {
	if = {
		limit = { has_dlc = "No Step Back" }
		if = {
			limit = { NOT = { has_country_flag = pact_qad_blueprint } }
			set_country_flag = pact_qad_blueprint
			set_technology = { gwtank_chassis = 1 popup = no }
			create_equipment_variant = {
				name = "Адам-1"
				type = light_tank_chassis_0
				modules = {
					main_armament_slot = tank_small_cannon
					turret_type_slot = tank_light_one_man_tank_turret
					suspension_type_slot = tank_bogie_suspension
					armor_type_slot = tank_riveted_armor
					engine_type_slot = tank_gasoline_engine
				}
			}
		}
	}
	else = { set_technology = { gwtank = 1 popup = no } }
}
'''
def tanks(n): return f'''pact_qad_add_tanks_{n} = {{
	pact_qad_first_tank = yes
	if = {{ limit = {{ has_dlc = "No Step Back" }} add_equipment_to_stockpile = {{ type = light_tank_chassis_0 amount = {n} producer = QAD variant_name = "Адам-1" }} }}
	else = {{ add_equipment_to_stockpile = {{ type = gw_tank_equipment amount = {n} producer = QAD }} }}
}}
'''
NS=set()
def fixt(s):
    def r(m): NS.add(int(m[1])); return f'pact_qad_add_tanks_{m[1]} = yes'
    return re.sub(r'set_temp_variable = \{ pact_new_tanks = (\d+) \} pact_qad_add_tanks = yes',r,s)
F[:]=[fixt(x) for x in F]; E[:]=[fixt(x) for x in E]
NS|={2,12}
eff+=''.join(tanks(n) for n in sorted(NS))
def story(n,date,cond=''): return f'\tif = {{ limit = {{ date > {date} NOT = {{ has_country_flag = pact_qad_story_{n} }} {cond}}} set_country_flag = pact_qad_story_{n} country_event = {{ id = pact_qad.{n} }} }}\n'
def alive(t): return f'{t} = {{ exists = yes NOT = {{ has_war_with = ROOT }} }} '
PEACE='NOT = { has_war_with = %s } NOT = { is_in_faction_with = %s } NOT = { has_non_aggression_pact_with = %s }'
eff+='''# ===== Каждый день Адама =====
pact_qad_daily = {
	# Настоящие танки: склад плюс дивизии. Без дополнения про танки игра может вести их под другим именем
	set_variable = { pact_tanks = num_equipment@light_tank_chassis }
	add_to_variable = { pact_tanks = num_equipment@medium_tank_chassis }
	add_to_variable = { pact_tanks = num_equipment@heavy_tank_chassis }
	add_to_variable = { pact_tanks = num_equipment_in_armies@light_tank_chassis }
	add_to_variable = { pact_tanks = num_equipment_in_armies@medium_tank_chassis }
	add_to_variable = { pact_tanks = num_equipment_in_armies@heavy_tank_chassis }
	if = {
		limit = { check_variable = { pact_tanks < 1 } }
		set_variable = { pact_tanks = num_equipment@light_tank_equipment }
		add_to_variable = { pact_tanks = num_equipment@medium_tank_equipment }
		add_to_variable = { pact_tanks = num_equipment@heavy_tank_equipment }
		add_to_variable = { pact_tanks = num_equipment_in_armies@light_tank_equipment }
		add_to_variable = { pact_tanks = num_equipment_in_armies@medium_tank_equipment }
		add_to_variable = { pact_tanks = num_equipment_in_armies@heavy_tank_equipment }
	}
	pact_qad_check_garage = yes
	# Соперник-компьютер получает помощь, живой игрок нет
	if = { limit = { is_ai = yes NOT = { has_idea = pact_qad_i_rival } } add_ideas = pact_qad_i_rival }
	if = { limit = { is_ai = no has_idea = pact_qad_i_rival } remove_ideas = pact_qad_i_rival }
	if = { limit = { is_ai = yes } pact_qad_ai_war = yes }
	if = { limit = { has_war_with = QDN NOT = { has_country_flag = pact_qad_war_30 } has_offensive_war = yes } set_country_flag = pact_qad_war_30 country_event = pact_qad.30 }
	if = { limit = { has_war_with = QDN controls_state = 288 NOT = { has_country_flag = pact_qad_war_36 } } set_country_flag = pact_qad_war_36 country_event = pact_qad.36 }
	if = { limit = { has_defensive_war = yes NOT = { has_country_flag = pact_qad_war_31 } } set_country_flag = pact_qad_war_31 country_event = pact_qad.31 }
	if = { limit = { has_war = yes surrender_progress > 0.25 NOT = { has_country_flag = pact_qad_war_32 } } set_country_flag = pact_qad_war_32 country_event = pact_qad.32 }
'''+story(51,'1936.5.10')+story(52,'1936.7.15',alive('QIM'))+story(53,'1936.9.1')+story(54,'1936.12.20',alive('QZK'))+story(55,'1937.3.20',alive('QDV'))+story(56,'1937.6.10')+'''}
pact_qad_check_garage = {
'''+''.join(f'\t{"if" if n==1 else "else_if"} = {{ limit = {{ check_variable = {{ pact_garage = {n-1} }} check_variable = {{ pact_tanks > {MARK[n]-1} }} }} set_variable = {{ pact_garage = {n} }} swap_ideas = {{ remove_idea = pact_qad_i_garage_{n-1} add_idea = pact_qad_i_garage_{n} }} country_event = pact_qad.{40+n} }}\n' for n in range(1,6))+'''}
# ===== Компьютер сам начинает войны, к которым готовился =====
pact_qad_ai_war = {
	# Максим: через три недели после требования
	if = {
		limit = { has_country_flag = { flag = pact_qad_ready_qmk days > 20 } QMK = { exists = yes is_in_faction = no } '''+PEACE.replace('%s','QMK')+''' has_war = no num_divisions > 24 }
		clr_country_flag = pact_qad_ready_qmk
		declare_war_on = { target = QMK type = annex_everything }
	}
	# Даниял: не раньше чем через полтора месяца после предупреждения
	if = {
		limit = { has_country_flag = { flag = pact_qad_ready days > 45 } QDN = { exists = yes } '''+PEACE.replace('%s','QDN')+''' NOT = { has_country_flag = pact_qad_sorry } has_war = no num_divisions > 34 }
		declare_war_on = { target = QDN type = annex_everything }
	}
'''+''.join(f'''	if = {{
		limit = {{ has_country_flag = {{ flag = pact_qad_ready_{t.lower()} days > 60 }} {t} = {{ exists = yes }} {PEACE.replace('%s',t)} has_war = no num_divisions > 44 }}
		clr_country_flag = pact_qad_ready_{t.lower()}
		declare_war_on = {{ target = {t} type = annex_everything }}
	}}
''' for t in('QIM','QDV','QMD'))+'''}
# ===== Гвардия =====
pact_qad_guard = {
	pact_qad_first_tank = yes
	if = { limit = { NOT = { has_country_flag = pact_qad_guard_tpl } } set_country_flag = pact_qad_guard_tpl division_template = {
		name = "Танковая гвардия"
		regiments = { light_armor = { x = 0 y = 0 } motorized = { x = 1 y = 0 } motorized = { x = 1 y = 1 } motorized = { x = 1 y = 2 } motorized = { x = 2 y = 0 } motorized = { x = 2 y = 1 } motorized = { x = 2 y = 2 } }
		support = { engineer = { x = 0 y = 0 } artillery = { x = 0 y = 1 } }
	} }
	capital_scope = { create_unit = { division = "name = \\"Танковая гвардия\\" division_template = \\"Танковая гвардия\\" start_experience_factor = 0.5 start_equipment_factor = 1.0" owner = PREV count = 3 } }
}
# ===== Флот =====
pact_qad_add_destroyers = { if = { limit = { has_dlc = "Man the Guns" } create_ship = { type = ship_hull_light_1 equipment_variant = "Тип «Красный Шпиль»" creator = QAD amount = 5 } } else = { create_ship = { type = destroyer_1 creator = QAD amount = 5 } } }
pact_qad_add_subs = { if = { limit = { has_dlc = "Man the Guns" } create_ship = { type = ship_hull_submarine_1 equipment_variant = "Тип «Тень Адмирала»" creator = QAD amount = 4 } } else = { create_ship = { type = submarine_1 creator = QAD amount = 4 } } }
pact_qad_transports = { if = { limit = { has_dlc = "Man the Guns" } set_technology = { mtg_transport = 1 popup = no } } else = { set_technology = { transport = 1 popup = no } } }
# ===== Начало партии: Адам уже не отстаёт от соперника =====
pact_qad_start = {
	add_ideas = pact_qad_i_garage_0
	set_variable = { pact_garage = 0 }
	set_variable = { pact_tanks = 2 }
	pact_qad_add_tanks_2 = yes
	304 = { add_extra_state_shared_building_slots = 2 add_building_construction = { type = arms_factory level = 2 instant_build = yes } }
	204 = { add_extra_state_shared_building_slots = 1 add_building_construction = { type = arms_factory level = 1 instant_build = yes } }
	261 = { add_extra_state_shared_building_slots = 2 add_building_construction = { type = industrial_complex level = 2 instant_build = yes } }
	division_template = {
		name = "Гаражная бригада"
		regiments = { light_armor = { x = 0 y = 0 } light_armor = { x = 0 y = 1 } light_armor = { x = 0 y = 2 } motorized = { x = 1 y = 0 } motorized = { x = 1 y = 1 } motorized = { x = 1 y = 2 } }
		support = { engineer = { x = 0 y = 0 } }
	}
}
'''
wr('common/scripted_effects/pact_story_qad.txt',eff)
wr('common/on_actions/pact_story_qad.txt','on_actions = {\n\ton_startup = { effect = { QAD = { pact_qad_start = yes } } }\n\ton_daily_QAD = { effect = { pact_qad_daily = yes } }\n}\n')
# ---------- решения ----------
wr('common/decisions/categories/pact_story_qad.txt','pact_qad_garage_cat = { icon = generic_industry priority = 295 visible = { tag = QAD has_completed_focus = pact_qad_garage } }\n')
loc('pact_qad_garage_cat','Гараж'); loc('pact_qad_garage_cat_desc','Сейчас в гараже §Y[?ROOT.pact_tanks|0]§! танков. На отметках 30, 100, 300, 700 и 1500 армия Адама становится сильнее навсегда.')
D='pact_qad_garage_cat = {\n'
def dec(k,name,desc,body):
    global D
    k='pact_qad_'+k; loc(k,name); loc(k+'_desc',desc); D+=f'\t{k} = {{\n'+'\n'.join('\t\t'+l for l in body.strip().split('\n'))+'\n\t}\n'
dec('scrap','Сварить из металлолома','Двенадцать лёгких танков из трёх ворот, рельсов и одного памятника. Памятник был не нужен.','''icon = generic_construction
allowed = { tag = QAD }
cost = 40
days_re_enable = 60
ai_will_do = { factor = 40 }
complete_effect = { '''+fixt(tk(12))+''' }''')
dec('convoys','Собрать всё, что плавает','Паром, баржа, плот и ванна из гостиницы. Ванна идёт быстрее всех.',f'''icon = generic_naval
allowed = {{ tag = QAD }}
visible = {{ has_completed_focus = pact_qad_raft }}
cost = 35
days_re_enable = 90
ai_will_do = {{ factor = 10 modifier = {{ factor = 0 has_equipment = {{ convoy > 120 }} }} }}
complete_effect = {{ {EQ('convoy',30)} }}''')
dec('photo','Фото для соседа: [From.GetName]','Одна колонна, десять кругов, один конверт без обратного адреса. Сосед плохо спит.',f'''icon = generic_political_rally
targets = {{ QIM QDV QDN QMD QMK QAR }}
target_trigger = {{ FROM = {{ exists = yes }} }}
allowed = {{ tag = QAD }}
visible = {{ has_completed_focus = pact_qad_copies NOT = {{ is_in_faction_with = FROM }} }}
available = {{ NOT = {{ has_country_flag = pact_qad_photo_wait }} }}
cost = 25
ai_will_do = {{ factor = 2 modifier = {{ factor = 6 FROM = {{ tag = QDN }} }} }}
complete_effect = {{ set_country_flag = {{ flag = pact_qad_photo_wait value = 1 days = 90 }} FROM = {{ add_war_support = -0.04 }} add_war_support = 0.02 }}''')
dec('column_visit','Колонна у ворот: [From.GetName]','Триста танков приехали в гости и спрашивают, где у вас тут столица.',f'''icon = generic_prepare_civil_war
targets = {{ QMK QAR QNR QRS QAB QTS QNS QLP QOT QZK }}
target_trigger = {{ FROM = {{ exists = yes is_subject = no }} }}
allowed = {{ tag = QAD }}
visible = {{ check_variable = {{ pact_garage > 2 }} FROM = {{ is_subject = no }} NOT = {{ is_in_faction_with = FROM }} }}
available = {{ NOT = {{ has_war_with = FROM }} NOT = {{ has_non_aggression_pact_with = FROM }} NOT = {{ has_country_flag = pact_qad_column_wait }} }}
cost = 75
ai_will_do = {{ factor = 10 modifier = {{ factor = 0 OR = {{ has_war = yes QDN = {{ exists = yes }} }} }} }}
complete_effect = {{ set_country_flag = {{ flag = pact_qad_column_wait value = 1 days = 180 }} create_wargoal = {{ type = annex_everything target = FROM }} }}''')
wr('common/decisions/pact_story_qad.txt',D+'}\n')
# ---------- подсказки панели ----------
def dt(name,rows): return f'defined_text = {{\n\tname = {name}\n'+''.join(f'\ttext = {{ trigger = {{ {t} }} localization_key = {k} }}\n' for t,k in rows)+'}\n'
GAIN=['','атака танков 5%, скорость 3%','атака танков 8%, скорость 5%, прорыв 3%','атака танков 10%, скорость 7%, прорыв 6%','атака танков 14%, скорость 10%, прорыв 8% и поддержка войны','атака танков 18%, скорость 12%, прорыв 10%, меньше расход снабжения']
loc('pact_qad_status_off','Сторож ждёт со вторым фонариком. Возьми первый фокус «Пересчитать гараж».')
loc('pact_qad_status_5','§GГараж пройден до конца.§! Танков: §Y[?pact_tanks|0]§!. Теперь гаражом считается вся страна.')
for n in range(5): loc(f'pact_qad_status_{n}',f'В газете триста танков. В гараже §Y[?pact_tanks|0]§!. Следующие ворота откроются на §Y{MARK[n+1]}§!.\\nСчитаются танки на складе и в дивизиях.')
wr('common/scripted_localisation/pact_story_qad.txt',dt('GetQadGarage',[('NOT = { has_completed_focus = pact_qad_garage }','pact_qad_status_off')]+[(f'check_variable = {{ pact_garage = {n} }}',f'pact_qad_status_{n}') for n in range(5)]+[('always = yes','pact_qad_status_5')]))
loc('pact_qad_garage_title','Гараж Адама')
for n in range(1,6): loc(f'pact_garage_name_{n}',str(MARK[n])); loc(f'pact_garage_{n}_tip',f'§Y{MARK[n]} танков§!\\nДаёт навсегда: {GAIN[n]}.')
p='common/focus_inlay_windows/pact_panels.txt'; t=rd(p)
if 'pact_qad_garage_panel' not in t: wr(p,t.rstrip()+'\npact_qad_garage_panel = {\n\twindow_name = pact_qad_garage_window\n\tinternal = yes\n\tvisible = { tag = QAD }\n\tscripted_images = {\n'+''.join(f'\t\tpact_garage_icon_{n} = {{ GFX_pact_garage_{n} = {{ check_variable = {{ pact_garage > {n-1} }} }} GFX_pact_garage_{n}_next = {{ has_completed_focus = pact_qad_garage check_variable = {{ pact_garage = {n-1} }} }} GFX_pact_garage_{n}_off = yes }}\n' for n in range(1,6))+'\t}\n}\n')
p='interface/pact_story.gui'; t=rd(p)
if 'pact_qad_garage_window' not in t:
    g='\t# Гараж Адама в дереве фокусов\n\tcontainerWindowType = {\n\t\tname = "pact_qad_garage_window"\n\t\tposition = { x = 0 y = 0 }\n\t\tsize = { width = 700 height = 236 }\n\t\tclipping = no\n\t\tbackground = { name = "Background" quadTextureSprite = "GFX_tiled_plain_bg" }\n\t\tinstantTextBoxType = { name = "pact_garage_title" position = { x = 20 y = 8 } font = "hoi_24header" text = "pact_qad_garage_title" maxWidth = 660 maxHeight = 30 format = center }\n'
    for n in range(1,6):
        x0=26+132*(n-1); g+=f'\t\ticonType = {{ name = "pact_garage_icon_{n}" spriteType = "GFX_pact_garage_{n}_off" position = {{ x = {x0} y = 42 }} pdx_tooltip = "pact_garage_{n}_tip" }}\n\t\tinstantTextBoxType = {{ name = "pact_garage_name_{n}" position = {{ x = {x0} y = 126 }} font = "hoi_18mbs" text = "pact_garage_name_{n}" maxWidth = 120 maxHeight = 24 format = center }}\n'
    g+='\t\tinstantTextBoxType = { name = "pact_garage_status" position = { x = 24 y = 156 } font = "hoi_18mbs" context_aware_text = [GetQadGarage] maxWidth = 652 maxHeight = 74 format = center }\n\t}\n'
    t=t.rstrip(); wr(p,t[:-1]+g+'}\n')
p='interface/pact_story.gfx'; t=rd(p)
if 'GFX_pact_garage_1' not in t: t=t.rstrip(); wr(p,t[:-1]+''.join(f'\tspriteType = {{ name = "GFX_pact_garage_{n}{k}" texturefile = "gfx/interface/pact/garage_{n}{k}.dds" }}\n' for n in range(1,6) for k in('','_next','_off'))+'}\n')
# ---------- ИИ ----------
def S1(t,i=None,v=None,**k): return '\tai_strategy = { type = '+t+(f' id = {i}' if i else '')+''.join(f' {a} = {b}' for a,b in k.items())+(f' value = {v}' if v is not None else '')+' }\n'
def plan(name,en,body): return f'{name} = {{\n\tallowed = {{ original_tag = QAD }}\n\tenable = {{ {en} }}\n\tabort_when_not_enabled = yes\n{body}}}\n'
def war(tag,cond,states):
    a=plan(f'pact_qad_prepare_{tag.lower()}',f'{cond} {tag} = {{ exists = yes }} NOT = {{ has_war_with = {tag} }} NOT = {{ is_in_faction_with = {tag} }}',S1('antagonize',tag,200)+S1('conquer',tag,200)+S1('prepare_for_war',tag,300)+S1('consider_weak',tag,100)+S1('alliance',tag,-500)+S1('front_unit_request',v=60,tag=tag))
    return a+plan(f'pact_qad_fight_{tag.lower()}',f'has_war_with = {tag}',S1('conquer',tag,300)+S1('invade',tag,200)+S1('front_unit_request',v=200 if not states else 60,tag=tag)+''.join(S1('front_unit_request',v=300,state=s) for s in states)+(S1('theatre_distribution_demand_increase',288,14)+S1('theatre_distribution_demand_increase',299,8) if states else '')+S1('invasion_unit_request',v=150,tag=tag)+f'\tai_strategy = {{ type = front_control tag = {tag} ratio = 0.0 priority = 100 ordertype = front execution_type = balanced execute_order = yes manual_attack = yes }}\n\tai_strategy = {{ type = front_control tag = {tag} ratio = 0.0 priority = 100 ordertype = invasion execute_order = yes }}\n')
ai='# Планы компьютера за Адама. У остальных стран мода планов пока нет.\n'
ai+=plan('pact_qad_army','always = yes',S1('role_ratio','infantry',65)+S1('role_ratio','armor',25)+S1('role_ratio','mobile',8)+S1('role_ratio','garrison',2)+S1('force_build_armies',v=60)
 +S1('unit_ratio','fighter',50)+S1('unit_ratio','cas',30)+S1('unit_ratio','naval_bomber',10)+S1('unit_ratio','screen_ship',60)+S1('unit_ratio','submarine',30)+S1('unit_ratio','capital_ship',5)+S1('unit_ratio','convoy',25)
 +S1('equipment_production_factor','infantry',40)+S1('equipment_production_factor','armor',80)+S1('equipment_production_factor','artillery',20)+S1('equipment_production_factor','motorized',20)+S1('equipment_production_factor','fighter',15)
 +S1('added_military_to_civilian_factory_ratio',v=60)+S1('building_target','industrial_complex',22)+S1('building_target','arms_factory',40)+S1('build_building','arms_factory',60)+S1('build_building','industrial_complex',30))
ai+=war('QMK','has_country_flag = pact_qad_ready_qmk',())
ai+=war('QDN','has_completed_focus = pact_qad_binocular',(288,266,303,275,267,235,205))
for t in('QIM','QDV','QMD'): ai+=war(t,f'has_country_flag = pact_qad_ready_{t.lower()}',())
wr('common/ai_strategy/pact_story_qad.txt',ai)
# Танковые шаблоны: без этих файлов технология танка в моде не давала ни одной танковой дивизии
def tpl(second): return 'division_template = {\n\tname = "Танковая дивизия"\n\tregiments = {\n'+''.join(f'\t\tlight_armor = {{ x = 0 y = {i} }}\n' for i in range(3))+''.join(f'\t\t{second} = {{ x = 1 y = {i} }}\n' for i in range(3))+'\t}\n\tsupport = { engineer = { x = 0 y = 0 } }\n}\n'
wr('history/units/unlock_tanks.txt',tpl('infantry')); wr('history/units/unlock_tanks_mot.txt',tpl('motorized'))
# ---------- дерево: все ряды ниже корня сдвинуты под панель ----------
F[:]=[re.sub(r'\ty = (\d+)\n',lambda m:f'\ty = {int(m[1])+(1 if int(m[1]) else 0)}\n',x,count=1) for x in F]
JUMP=[('paths','opposition','К правлению'),('tanks','light','К танкам'),('economy','fourth_shop','К заводам'),('navy','swim','К флоту'),('war','drive','К войне')]
tree='# Адам. «Триста танков». Соперник Данияла\nfocus_tree = {\n\tid = pact_tree_qad\n\tcountry = { factor = 0 modifier = { add = 100 original_tag = QAD } }\n\tinitial_show_position = { focus = pact_qad_garage }\n\tcontinuous_focus_position = { x = 300 y = 1250 }\n\tinlay_window = { id = pact_qad_garage_panel position = { x = 3060 y = 8 } }\n'
for k,t_,n in JUMP: loc(f'pact_qad_jump_{k}',n); tree+=f'\tshortcut = {{ name = pact_qad_jump_{k} target = pact_qad_{t_} trigger = {{ always = yes }} }}\n'
wr('common/national_focus/pact_qad.txt',tree+''.join(F)+'}\n')
wr('common/ideas/pact_story_qad.txt','ideas = {\n\tcountry = {\n'+'\n'.join(I).replace('generic_victors_of_ww','generic_victors_of_ww')+'\n\t}\n}\n')
wr('events/pact_story_qad.txt','add_namespace = pact_qad\n'+''.join(E))
# ---------- уборка старого ----------
p='common/decisions/pact_crises.txt'; t=rd(p).replace('visible = { tag = QAD has_completed_focus = pact_x_A43 }','visible = { always = no tag = QAD }'); wr(p,t)
p='common/decisions/pact_vi_decisions.txt'; t=rd(p); wr(p,'\n'.join(l for l in t.split('\n') if 'pact_vi_offer_early_steel' not in l))
p='common/on_actions/pact_vi_daily.txt'; t=rd(p); wr(p,'\n'.join(l for l in t.split('\n') if 'on_daily_QAD' not in l))
# ---------- тексты ----------
L[:]=list(dict.fromkeys(L))
for l in('russian','english'):
    wr(f'localisation/{l}/pact_story_qad_l_{l}.yml',f'\ufeffl_{l}:\n'+'\n'.join(L)+'\n')
    q=f'localisation/{l}/replace/pact_x_trees_l_{l}.yml'; t=open(M+q,encoding='utf-8').read(); wr(q,re.sub(r'( pact_tree_qad:0 )".*?"',r'\1"Четвёртый рейх Адама"',t))
p=M+'../../../tools/pact_check.py'; t=open(p,encoding='utf-8').read()
if "'pact_qad.txt'" not in t: open(p,'w',encoding='utf-8',newline='\n').write(t.replace("'pact_qmd.txt']","'pact_qmd.txt','pact_qad.txt']"))
ks=[l.split(':')[0].strip() for l in L]; print(len(F),'фокусов',len(E),'событий',len(I),'духов',len(L),'строк; дубли:',sorted({k for k in ks if ks.count(k)>1}))
