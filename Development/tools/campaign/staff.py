# Генералы: слабые, средние, сильные. У каждого плюс и минус.
import re,os,glob
M='D:/Work/HOI4 MODS/PACT OF PAVLODAR/Development/campaign-user/mod/pact_nations/'
L=[]
# ключ: (имя, описание, иконка, плюсы и минусы)
T={
'weak':('Слабый','Командовать пока не умеет, зато учится быстрее всех и новые погоны стоят дёшево.','personal/trait_recently_promoted','experience_gain_factor = 0.35 promote_cost_factor = -0.5 max_planning = -0.05 land_reinforce_rate = -0.01'),
'mid':('Средний','Дело знает. Чудес не обещает, зато и с глупостями не приходит.','personal/trait_career_officer','land_reinforce_rate = 0.02 supply_consumption_factor = 0.05'),
'strong':('Сильный','Большое имя. Уже всё умеет, учиться не хочет, а заменить его дорого.','personal/trait_war_hero','offence = 0.04 defence = 0.04 experience_gain_factor = -0.4 promote_cost_factor = 0.5 reassignment_duration_factor = 1.0'),
'ram':('Таран','Вперёд умеет. Назад не проверяли.','trait_aggressive_assaulter','offence = 0.10 defence = -0.10'),
'wall':('Стена','С места не сдвинешь. Своих тоже не сдвинешь.','trait_unyielding_defender','defence = 0.10 max_dig_in = 2 offence = -0.08 army_speed_factor = -0.05'),
'planner':('Человек с картой','Пока все стрелки не раскрашены, никто никуда не идёт.','trait_thorough_planner','max_planning = 0.10 planning_speed = 0.10 army_speed_factor = -0.10'),
'rush':('Быстрее, потом разберёмся','Приезжает раньше обоза. Иногда раньше приказа.','trait_fast_planner','army_speed_factor = 0.12 breakthrough_factor = 0.05 supply_consumption_factor = 0.15'),
'store':('Завскладом','У него всё посчитано до последней ложки. Поэтому в атаку он идёт неохотно.','trait_logistics_wizard','supply_consumption_factor = -0.20 out_of_supply_factor = -0.15 offence = -0.07'),
'loud':('Громкий приказ','Его слышно на соседнем фронте. Солдаты бегут быстрее, но спят хуже.','personal/trait_harsh_leader','land_reinforce_rate = 0.04 offence = 0.04 army_morale_factor = -0.12'),
'loved':('Свой парень','Солдаты за ним пойдут. Осталось решить куда.','trait_inspirational_leader','army_morale_factor = 0.15 planning_speed = -0.20'),
'gambler':('Азартный','Ставит всё на одну атаку. Дома просили его так не делать.','personal/trait_reckless','breakthrough_factor = 0.15 wounded_chance_factor = 0.5 defence = -0.05'),
'tank':('Живёт в танке','Ужинает на броне. Пехоту считает теми, кто ещё не доехал.','trait_panzer_expert','army_armor_attack_factor = 0.15 army_infantry_attack_factor = -0.08'),
'gun':('Любит погромче','Сначала стреляет час, потом спрашивает, кто там был.','trait_bearer_of_artillery','army_artillery_attack_factor = 0.15 army_speed_factor = -0.08'),
'scout':('Всё видел','Знает, где стоит враг и что у него на обед. Свои обеды забывает.','trait_scavenger','recon_factor = 0.30 org_loss_when_moving = -0.10 supply_consumption_factor = 0.08'),
'night':('Ночная смена','Просыпается к вечеру. Врагу от этого не легче, своим тоже.','trait_ambusher','land_night_attack = 0.15 dig_in_speed_factor = 0.15 army_morale_factor = -0.08'),
'sea':('Морской человек','На воде как дома. На суше ищет, где тут море.','trait_naval_invader','amphibious_invasion = 0.20 invasion_preparation = -0.20 supply_consumption_factor = 0.10'),
'star':('Звезда','Сначала фотография, потом сражение. Менять его дорого, слушать долго.','personal/trait_media_personality','offence = 0.05 army_morale_factor = 0.05 promote_cost_factor = 1.0 planning_speed = -0.15'),
'quiet':('Тихий','Говорит два слова в день. Второе слово: «окопались».','personal/trait_cautious','wounded_chance_factor = -0.5 dig_in_speed_factor = 0.30 breakthrough_factor = -0.08'),
'student':('Записывает за всеми','Ходит с тетрадкой. Через год по ней будут учить остальных.','trait_organisational_leader','experience_gain_factor = 0.25 offence = -0.04 defence = -0.04'),
'frost':('Морозов не признаёт','Зимой ходит в тельняшке. Летом ворчит и просит остановить войну.','trait_winter_expert','winter_attrition_factor = -0.40 defence = 0.05 army_speed_factor = -0.06'),
'loot':('Пригодится','Вернулся с поля боя с чужой пушкой, чужим сапогом и чужим самоваром.','trait_scavenger','equipment_capture = 0.05 supply_consumption_factor = -0.05 army_org_factor = -0.05'),
}
# код: (уровень, фельдмаршал?, атака, защита, план, снабжение, характер, умение)
G={
'qdv_45':('strong',1,2,3,5,3,'planner','thorough_planner'),'qdv_19':('mid',1,4,2,2,2,'loot',''),'qdv_11':('mid',0,4,3,1,2,'ram','infantry_leader'),
'qdv_20':('strong',0,5,2,3,3,'tank','panzer_leader'),'qdv_43':('weak',0,1,1,2,1,'student',''),'qdv_03':('mid',0,2,2,3,3,'loved','organizer'),
'qdv_24':('mid',0,2,4,2,2,'wall','hill_fighter'),'qdv_08':('weak',0,2,1,1,1,'loud',''),'qdv_48':('weak',0,1,2,1,1,'scout',''),'qdv_09':('weak',0,1,2,1,1,'quiet','ranger'),
'qad_51':('strong',1,3,2,5,3,'planner','thorough_planner'),'qad_46':('mid',1,4,2,2,2,'gambler',''),'qad_32':('weak',1,1,2,2,2,'sea',''),
'qad_40':('weak',0,1,2,1,1,'student',''),'qad_30':('weak',0,2,1,1,1,'loud',''),'qad_14':('mid',0,2,3,3,2,'gun','trait_engineer'),
'qad_02':('weak',0,2,1,1,1,'rush',''),'qad_42':('mid',0,4,2,2,2,'tank','panzer_leader'),'qad_47':('mid',0,3,2,3,2,'night','trickster'),
'qad_41':('mid',0,2,3,2,3,'store','infantry_leader'),'qad_38':('strong',0,4,4,2,3,'ram','panzer_leader'),
'qdn_31':('mid',1,3,3,2,2,'loud',''),'qdn_05':('strong',1,2,2,5,4,'planner','logistics_wizard'),'qdn_27':('strong',0,5,2,4,2,'rush','cavalry_leader'),
'qdn_16':('mid',0,2,4,2,2,'wall','infantry_leader'),'qdn_39':('weak',0,2,1,1,1,'gambler',''),'qdn_29':('mid',0,1,5,2,2,'wall','trait_mountaineer'),
'qdn_28':('mid',0,3,2,2,3,'rush','cavalry_leader'),'qdn_04':('mid',0,2,2,2,4,'store','skilled_staffer'),'qdn_10':('weak',0,2,1,1,1,'gun',''),'qdn_01':('weak',0,1,1,1,2,'student',''),
'qim_07':('mid',1,3,2,3,2,'loud',''),'qim_18':('strong',1,3,5,3,2,'night','defensive_doctrine'),'qim_25':('weak',0,2,1,1,1,'rush',''),
'qim_36':('weak',0,1,2,1,1,'student',''),'qim_53':('mid',0,1,4,3,2,'planner','infantry_leader'),'qim_50':('strong',0,4,2,4,3,'sea','naval_invader'),
'qim_22':('mid',0,2,2,2,4,'scout','ranger'),'qim_21':('mid',0,5,2,1,2,'ram','infantry_leader'),'qim_49':('weak',0,1,1,1,2,'loved',''),
'qmd_33':('strong',1,2,4,3,4,'quiet','logistics_wizard'),'qmd_37':('mid',1,2,4,2,2,'wall',''),'qmd_44':('strong',0,3,2,5,3,'planner','organizer'),
'qmd_35':('mid',0,4,3,1,2,'ram','infantry_leader'),'qmd_06':('mid',0,2,2,4,2,'night','trickster'),'qmd_12':('mid',0,3,3,1,3,'frost','winter_specialist'),
'qmd_23':('mid',0,5,2,1,2,'star','urban_assault_specialist'),'qmd_15':('weak',0,1,1,1,2,'scout','commando'),'qmd_26':('weak',0,2,1,1,1,'loud',''),'qmd_13':('weak',0,1,2,1,1,'student',''),
}
AS='gfx/leaders/Asia/Portrait_Asia_Generic_'; EU='gfx/leaders/Europe/Portrait_Europe_Generic_'
# соседи: код: (имя, портрет) + те же числа
N={
'qnr_1':('Беркут-баши',AS+'warlord1.dds','strong',1,5,2,3,3,'rush','offensive_doctrine'),
'qnr_2':('Тысячник Джигит',AS+'warlord2.dds','strong',0,5,2,3,3,'gambler','cavalry_leader'),
'qnr_3':('Сотник Аркан',AS+'land_2.dds','mid',0,4,2,2,2,'loot','cavalry_leader'),
'qnr_4':('Хозяин табуна Кумар',AS+'land_4.dds','mid',0,2,2,2,4,'store','desert_fox'),
'qnr_5':('Младший брат Ветра',AS+'land_5.dds','weak',0,2,1,1,1,'student','cavalry_leader'),
'qzk_1':('Дед Кедр',EU+'land_1.dds','strong',1,4,5,1,3,'frost','defensive_doctrine'),
'qzk_2':('Медведь Гриша',EU+'land_4.dds','strong',0,6,3,1,3,'ram','infantry_leader'),
'qzk_3':('Модератор Толян',EU+'land_2.dds','mid',0,2,4,2,2,'wall','ranger'),
'qzk_4':('Лёха Донат',EU+'land_3.dds','mid',0,4,2,1,3,'loot','naval_invader'),
'qzk_5':('Подписчик Номер Один',EU+'land_5.dds','weak',0,2,1,1,1,'loved',''),
'qar_1':('Пятый Мастер',AS+'land_1.dds','strong',1,2,6,3,2,'wall','defensive_doctrine'),
'qar_2':('Хранитель Каратау',AS+'land_3.dds','strong',0,3,5,2,3,'quiet','trait_mountaineer'),
'qar_3':('Привратник Седьмых Ворот',AS+'land_5.dds','mid',0,1,5,2,2,'wall','infantry_leader'),
'qar_4':('Караванщик Юсуп',AS+'land_2.dds','mid',0,2,2,2,4,'store','desert_fox'),
'qar_5':('Ученик без имени',AS+'land_4.dds','weak',0,2,2,1,1,'student','hill_fighter'),
'qmk_1':('Маршал Львиный Гребень',EU+'land_5.dds','strong',1,3,3,5,3,'planner','thorough_planner'),
'qmk_2':('Граф Аренберг',EU+'land_1.dds','strong',0,4,3,4,2,'tank','panzer_leader'),
'qmk_3':('Полковник Золотой Погон',EU+'land_3.dds','mid',0,3,3,2,2,'star','infantry_leader'),
'qmk_4':('Мастер крепостей Рихтер',EU+'land_2.dds','mid',0,1,4,3,2,'gun','trait_engineer'),
'qmk_5':('Капитан Два Плаща',EU+'land_4.dds','mid',0,3,2,3,2,'scout','trickster'),
'qmk_6':('Племянник Императора',EU+'land_3.dds','weak',0,1,1,1,2,'star',''),
'qot_1':('Магистр Пустого Рукава',AS+'land_3.dds','strong',1,4,4,3,2,'quiet','inspirational_leader'),
'qot_2':('Страж Перевала',AS+'land_1.dds','strong',0,3,6,2,2,'wall','trait_mountaineer'),
'qot_3':('Вербовщик Белых Поясов',AS+'land_5.dds','mid',0,3,2,3,2,'loved','infantry_leader'),
}
SK={'weak':1,'mid':3,'strong':4}
def char(c,name,port,v):
    lv,fm,a,d,p,l,tr,sp=v; sk=SK[lv]+(1 if lv=='weak' and fm else 0)
    return f''' {c} = {{
  name = {name}
  portraits = {{
{port}
  }}
  {'field_marshal' if fm else 'corps_commander'} = {{
    skill = {sk}
    attack_skill = {a}
    defense_skill = {d}
    planning_skill = {p}
    logistics_skill = {l}
    traits = {{ pact_g_{lv} pact_g_{tr}{' '+sp if sp else ''} }}
    legacy_id = -1
  }}
 }}
'''
def main():
    s='characters = {\n'
    for k,v in G.items():
        c='pact_staff_'+k; g=f'large = "GFX_{c}" small = "GFX_{c}_small"'
        s+=char(c,c,f'    army = {{ {g} }}\n    civilian = {{ {g} }}',v)+'\n'
    wr('common/characters/pact_command_staff.txt',s+'}\n')
    s='# Генералы соседей. Собирает Development/tools/campaign/staff.py\ncharacters = {\n'
    for k,v in N.items():
        c='pact_staff_'+k; L.append(f' {c}:0 "{v[0]}"'); s+=char(c,c,f'    army = {{ large = "{v[1]}" }}',v[2:])+'\n'
    wr('common/characters/pact_neighbour_staff.txt',s+'}\n')
    s='# Уровни и характеры генералов. Собирает Development/tools/campaign/staff.py\nleader_traits = {\n'; g='spriteTypes = {\n'
    for k,(n,d,ic,m) in T.items():
        s+=f'\tpact_g_{k} = {{\n\t\ttype = land\n\t\ttrait_type = personality_trait\n\t\tmodifier = {{ {" ".join(x for x in re.findall(r"[a-z_]+ = [-0-9.]+",m) if x.split()[0] not in OWN)} }}\n'
        own=' '.join(x for x in re.findall(r'[a-z_]+ = [-0-9.]+',m) if x.split()[0] in OWN)
        if own: s+=f'\t\tnon_shared_modifier = {{ {own} }}\n'
        s+='\t\tnew_commander_weight = { factor = 0 }\n\t}\n'
        g+=f'\tspriteType = {{ name = "GFX_trait_pact_g_{k}" texturefile = "gfx/interface/traits/{ic}.dds" }}\n'
        L.append(f' pact_g_{k}:0 "{n}"'); L.append(f' pact_g_{k}_desc:0 "{d}"')
    wr('common/unit_leader/pact_traits.txt',s+'}\n'); wr('interface/pact_general_traits.gfx',g+'}\n')
    for lang in('russian','english'): wr(f'localisation/{lang}/pact_general_traits_l_{lang}.yml',f'\ufeffl_{lang}:\n'+'\n'.join(L)+'\n')
    # список штаба в истории соседей
    for tag in sorted({k[:3].upper() for k in N}):
        f=glob.glob(M+f'history/countries/{tag} - *.txt')[0]; t=open(f,encoding='utf-8-sig').read()
        t=re.sub(r'recruit_character = pact_staff_\w+\n','',t); r=f'recruit_character = {tag}_pact_ruler\n'; assert r in t,tag
        t=t.replace(r,r+''.join(f'recruit_character = pact_staff_{k}\n' for k in N if k[:3].upper()==tag),1); open(f,'w',encoding='utf-8',newline='\n').write(t)
    from collections import Counter
    print(len(G),len(N),Counter((k[:3],v[0]) for k,v in G.items()))
OWN={'experience_gain_factor','promote_cost_factor','reassignment_duration_factor','wounded_chance_factor'}
def wr(p,t):
    os.makedirs(os.path.dirname(M+p),exist_ok=True); open(M+p,'w',encoding='utf-8',newline='\n').write(t)
if __name__=='__main__': main()
