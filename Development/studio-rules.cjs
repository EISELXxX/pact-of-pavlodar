const tags={I:'QIM',M:'QMD',D:'QDN',P:'QDV',A:'QAD',Z:'QZK',N:'QNR',T:'QOT',X:'QMK',H:'QAR',O:'QAB',U:'QRS',B:'QTS',R:'QNS',L:'QLP'}
const regimes={
 I05:['neutrality','Уния двух домов'], I51:['democratic','Орумбаевская Федерация'], I52:['neutrality','Царство Первой Смены'],
 M03:['neutrality','Тренерская гегемония'], M06:['democratic','Свободное Мадьярское государство'],
 M51:['neutrality','Мадиярский Протекторат Зала'], M52:['democratic','Мадиярская Вольная Республика'],
 D41:['democratic','Амбрельная демократия'], D48:['democratic','Алая Амбрельная Конфедерация'],
 D49:['fascism','Орденское адмиралтейство'], D55:['democratic','Парламент двух берегов'],
 P51:['neutrality','Конституционная Империя Чосон'], P52:['neutrality','Директорат Двух Печатей'],
 A38:['fascism','Директория ЧСВ'], A39:['democratic','Парламентская республика'],
 A51:['communism','Адамская Федерация Цехов'], A52:['fascism','Броневая Директория Адама'],
}
const stateTargets={I43:432,I44:432,QAB:228,A40:304,A41:340,D37:267,D44:267,N09:304,N10:149,T05:179,Z41:169,M37:268}
const skip=new Set(['G01','D39','D40','D41','D42','P41','P42','O04','T07','X02','D44','N12','I17'])
const schedules={D08:35,D12:35,P15:4}
const softenEvents={D54:'fascism',P50:'neutrality',I50:'neutrality',M50:'democratic',A50:'communism'}
const rebelStates={D54:149,P50:420,I50:457,M50:170,A50:304}
const eventState={E05:425,E07:268,E11:267,E27:179,E30:329,E31:267,E34:149,E38:420,E42:457,E46:170,E50:304}
const choiceFx={
 E02:['add_political_power = -20','add_stability = 0.04','set_country_flag = pact_gpu_discount'],
 E04:['add_political_power = -50 add_stability = 0.08','add_stability = -0.05'],
 E05:['add_equipment_to_stockpile = { type = infantry_equipment amount = -100 producer = ROOT } set_country_flag = pact_pillow_deployed','add_stability = 0.03'],
 E07:['add_political_power = -75 add_stability = 0.05','add_command_power = 15','add_stability = -0.07 add_army_experience = 15'],
 E10:['add_political_power = -25','add_stability = -0.03','add_army_experience = 10'],
 E11:['set_country_flag = pact_pryadko_regent add_stability = -0.06','set_country_flag = pact_pryadko_dual add_stability = 0.03','add_political_power = -50 clr_country_flag = pact_pryadko_regent'],
 E14:['add_command_power = -30 if = { limit = { QZK = { has_completed_focus = pact_Z07 } } add_army_experience = 15 } else = { random_list = { 50 = { add_army_experience = 15 } 50 = { add_timed_idea = { idea = pact_waiting_misha days = 30 } } } }','add_army_experience = 10','add_political_power = -75','add_timed_idea = { idea = pact_waiting_misha days = 30 }'],
 E16:['add_political_power = -35 add_stability = 0.03','add_political_power = 50','add_political_power = -20 add_stability = 0.04'],
 E26:['add_political_power = 25'],
 E27:['add_command_power = 20','add_political_power = 20','add_army_experience = 15'],
 E28:['set_country_flag = pact_training_yes clr_country_flag = pact_training_no add_army_experience = 10','set_country_flag = pact_training_no clr_country_flag = pact_training_yes add_political_power = 20','set_country_flag = pact_training_no add_command_power = 10'],
 E29:['set_country_flag = pact_meduza_madiyar QMD = { add_command_power = 15 } add_command_power = 15','set_country_flag = pact_meduza_arman QAR = { add_command_power = 15 } add_command_power = 15','add_political_power = 20'],
 E30:['load_oob = "QNR_iv_riders" add_timed_idea = { idea = pact_steppe_banners days = 120 } add_command_power = 20 add_war_support = 0.08 country_event = { id = pact_iv.32 days = 120 }'],
 E32:['remove_ideas = pact_steppe_banners set_country_flag = pact_steppe_done add_army_experience = 15'],
 E35:['set_global_flag = pact_strait_agreed add_navy_experience = 15','set_global_flag = pact_strait_refused add_command_power = 10'],
}
const baseRewards={
 G01:'add_political_power = 15',P01:'add_political_power = 35',D01:'add_stability = 0.05',I01:'add_political_power = 20',A01:'add_political_power = 20',
 M02:'add_army_experience = 20', I10:'add_timed_idea = { idea = pact_new_pc days = 180 }',
 I14:'add_political_power = 15 set_country_flag = pact_imranium_research',
 M15:'add_command_power = 20 add_army_experience = 20',
 Z07:'add_timed_idea = { idea = pact_tower_signal days = 90 } add_political_power = 20',
 A41:'add_navy_experience = 25 add_equipment_to_stockpile = { type = convoy_1 amount = 12 producer = ROOT }',
 N05:'add_manpower = 4000 add_equipment_to_stockpile = { type = infantry_equipment amount = 400 producer = ROOT }',
 N06:'add_political_power = 30 add_stability = 0.05',D60:'QAD = { country_event = { id = pact_iv.35 } }',
}
const ideas={
 pact_waiting_misha:['Миша ещё не проснулся',{planning_speed:-0.15}],
 pact_steppe_banners:['Тридцать знамён',{army_speed_factor:0.08,supply_consumption_factor:-0.10}],
 pact_new_pc:['Собственный компьютер',{research_speed_factor:0.05,production_factory_max_efficiency_factor:0.04}],
 pact_tower_signal:['Вышка Зимограда',{production_factory_max_efficiency_factor:0.05}],
 pact_crisis:['Разделённая страна',{stability_factor:-0.06,political_power_gain:-0.10}],
 pact_charter:['Пакт двух печатей',{navy_org_factor:0.08,stability_factor:0.03}],
 pact_observers:['Обмен наблюдателями',{navy_org_factor:0.05}],
}
module.exports={tags,regimes,stateTargets,skip,schedules,softenEvents,rebelStates,eventState,choiceFx,baseRewards,ideas}
