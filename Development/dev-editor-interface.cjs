'use strict'

module.exports=function buildEditorInterface({write,local,tags,gate,open,target,area,other,activeCountry,activeState,activePair,actions,shut,network=false}) {
 const pages=[
  ['pick','Цели','Targets'],['country','Страна','Country'],['army','Армия','Army'],['state','Область','State'],
  ['build','Стройки','Construction'],['politics','Политика','Politics'],['dip','Дипломатия','Diplomacy'],
  ['story','Кризисы','Crises'],['focus','Фокусы','Focuses']
 ]
 if(network) pages.push(['kits','Наборы','Presets'])
 const roster={
  QDV:['Давид','David'],QAD:['Адам','Adam'],QDN:['Даниял','Daniyal'],QIM:['Имран','Imran'],
  QMD:['Мадияр','Madiyar'],QZK:['Захар','Zakhar'],QNR:['Нурик','Nurik'],QOT:['Орден','Order'],
  QMK:['Максим','Maxim'],QAR:['Шахство','Shahdom'],QRS:['Уния','Union'],QAB:['Амбрелла','Umbrella'],
  QTS:['Школа 39','School 39'],QNS:['Школа 9','School 9'],QLP:['Лидер+','Leader+']
 }
 const width=953
 const height=574
 const armed='has_country_flag = pact_dev_armed'
 const picking='has_country_flag = pact_dev_select_state'
 const panelOpen=open+' NOT = { '+picking+' }'
 const resetArm='clr_country_flag = pact_dev_armed'
 const mapMode='set_country_flag = pact_dev_select_state '+resetArm
 const bump='add_to_variable = { pact_dev_operations = 1 }'
 const confirmPages=network?[2,3,5,6]:[3,5,6]
 const policy='OR = { '+confirmPages.map(page=>'check_variable = { pact_dev_page = '+page+' }').join(' ')+' }'
 const loc=(id,ru,en)=>{
  const key='pact_dev_ui_'+id
  if(local[key])throw Error('Duplicate text '+key)
  local[key]=[ru,en]
  return key
 }
 for(const [id,ru,en] of [
  ['title',network?'PACT · Редактор матча':'Редактор кампании PACT',network?'PACT · Match Director':'PACT Campaign Editor'],
  ['launch','Редактор PACT','PACT Editor'],['close','Закрыть','Close'],
  ['scope_a','А  ·  [pact_dev_country.GetName]','A  ·  [pact_dev_country.GetName]'],
  ['scope_b','Б  ·  [pact_dev_other.GetName]','B  ·  [pact_dev_other.GetName]'],
  ['scope_state','Область  ·  [pact_dev_state.GetName]','State  ·  [pact_dev_state.GetName]'],
  ['missing_b','Б  ·  выбери во вкладке «Цели»','B  ·  select in Targets'],
  ['missing_state','Область  ·  выбери на карте','State  ·  select on map'],
  ['map','Выбрать область на карте','Select a state on the map'],
  ['map_hint','Щёлкни по области на карте','Click a state on the map'],
  ['map_ok','Взять выбранную область','Use the selected state'],
  ['map_cancel','Отмена','Cancel'],
  ['a_help','Страна А — основной объект изменений','Country A is the main editing target'],
  ['b_help','Страна Б — вторая сторона или получатель области','Country B is the other party or recipient'],
  ['count','Команд: [?pact_dev_operations|0]','Actions: [?pact_dev_operations|0]'],
  ['arm','Разрешить крупную правку','Arm one major change'],
  ['armed','Подтверждение активно для одной команды','One major action is armed'],
  ['save_hint','Перед сменой границ и режима сделай отдельное сохранение.','Make a separate save before changing borders or governments.'],
  ['test_hint','Сними игру с паузы и пропусти час, чтобы получить событие.','Unpause and let one game hour pass for the event to fire.'],
  ['select_home','Моя страна → А','My country → A'],
  ['select_capital','Выбрать столицу А','Select A’s capital'],
  ['swap','Поменять А и Б','Swap A and B'],
  ['safe_help','Доступ закреплён за Корейско-Амбрельской империей.','Access belongs to the Korean-Umbrella Empire.'],
  ['local_help','Изменения применяются к текущей кампании.','Changes apply to the current campaign.'],
  ['last_label','Последняя команда','Latest action'],
  ['none','Пока без изменений','No edits yet']
 ])loc(id,ru,en)

 const size=(w,h)=>'size = { width = '+w+' height = '+h+' }'
 const pos=(x,y)=>'position = { x = '+x+' y = '+y+' }'
 const sprite=(name)=>'GFX_pact_dev_'+name
 const box=(id,x,y,w,text)=>' instantTextBoxType = { name = "'+id+'" '+pos(x,y)+
  ' font = "hoi_16mbs" text = "'+text+'" maxWidth = '+w+' maxHeight = 26 format = left }'
 const button=(id,x,y,texture,text)=>' buttonType = { name = "'+id+'" '+pos(x,y)+
  ' quadTextureSprite = "'+sprite(texture)+'" buttonText = "'+text+'" buttonFont = "hoi_16mbs" }'
 const window=(id,x,y,w,h,body,background)=>' containerWindowType = {\n name = "'+id+'"\n '+pos(x,y)+'\n '+size(w,h)+
  ' \n orientation = upper_left\n'+(background?' moveable = yes\n background = { name = "pact_dev_background" quadTextureSprite = "'+sprite(background)+'" }\n':'')+
  body.join('\n')+'\n }'
 const windows=[], scripted=[]
 function controller(id,context,visible,items) {
  const effects=[],triggers=[]
  for(const [element,data] of Object.entries(items)){
   if(data.show)triggers.push('   '+element+'_visible = { '+data.show+' }')
   if(data.enable)triggers.push('   '+element+'_click_enabled = { '+data.enable+' }')
   if(data.effect)effects.push('   '+element+'_click = { if = { limit = { '+visible+' '+(data.enable||'always = yes')+
    ' '+(data.show||'always = yes')+' } '+data.effect+' } }')
  }
  scripted.push(' '+id+' = {\n  context_type = '+context+'\n  window_name = "'+id+'_window"\n  ai_enabled = { always = no }\n'+
   '  visible = { '+visible+' }\n  effects = {\n'+effects.join('\n')+'\n  }\n  triggers = {\n'+triggers.join('\n')+'\n  }\n }')
 }
 const launcher=[button('launch',0,0,'launch','pact_dev_ui_launch')]
 windows.push(window('pact_dev_launcher_window',568,122,152,34,launcher))
 controller('pact_dev_launcher','player_context',gate+' NOT = { has_country_flag = pact_dev_open }',{
  launch:{effect:shut+' '+resetArm+' set_country_flag = pact_dev_open save_global_event_target_as = pact_dev_country save_global_event_target_as = pact_dev_other capital_scope = { save_global_event_target_as = pact_dev_state } set_global_flag = pact_dev_has_country clr_global_flag = pact_dev_has_other set_variable = { pact_dev_page = 0 } if = { limit = { NOT = { has_variable = pact_dev_operations } } set_variable = { pact_dev_operations = 0 } set_variable = { pact_dev_last = 0 } }'}
 })
 windows.push(window('pact_dev_map_prompt_window',500,121,410,60,
  [box('hint',0,1,240,'pact_dev_ui_map_hint'),button('cancel',240,0,'short','pact_dev_ui_map_cancel')]))
 controller('pact_dev_map_prompt','player_context',open+' '+picking,{cancel:{effect:'clr_country_flag = pact_dev_select_state'}})
 windows.push(window('pact_dev_map_picker_window',500,165,256,34,[button('select',0,0,'action','pact_dev_ui_map_ok')]))
 controller('pact_dev_map_picker','selected_state_context','ROOT = { '+open+' '+picking+' }',{
  select:{enable:'owner = { exists = yes }',effect:'save_global_event_target_as = pact_dev_state owner = { save_global_event_target_as = pact_dev_country } ROOT = { set_global_flag = pact_dev_has_state set_global_flag = pact_dev_has_country clr_country_flag = pact_dev_select_state set_variable = { pact_dev_page = 3 } '+resetArm+' }'}
 })

 const items={
  close:{effect:shut+' '+resetArm+' clr_global_flag = pact_dev_has_other'},
  arm:{effect:'set_country_flag = pact_dev_armed',show:policy},
  armed_status:{show:armed},
  b_text:{show:'has_global_flag = pact_dev_has_other'},b_missing:{show:'NOT = { has_global_flag = pact_dev_has_other }'},
  state_text:{show:'has_global_flag = pact_dev_has_state'},state_missing:{show:'NOT = { has_global_flag = pact_dev_has_state }'},
  pick_map:{effect:mapMode}
 }
 const body=[
  box('title',17,13,385,'pact_dev_ui_title'),box('operations',661,15,120,'pact_dev_ui_count'),
  button('close',818,6,'short','pact_dev_ui_close'),
  box('a_text',18,56,440,'pact_dev_ui_scope_a'),box('b_text',483,56,441,'pact_dev_ui_scope_b'),
  box('b_missing',483,56,441,'pact_dev_ui_missing_b'),box('state_text',18,86,640,'pact_dev_ui_scope_state'),
  box('state_missing',18,86,640,'pact_dev_ui_missing_state'),button('pick_map',696,77,'action','pact_dev_ui_map')
 ]
 pages.forEach(([tab,ru,en],i)=>{
  const key=loc('tab_'+tab,ru,en)
  const selected='check_variable = { pact_dev_page = '+i+' }'
  const click='set_variable = { pact_dev_page = '+i+' } '+resetArm
  body.push(button('tab_'+tab,12,127+40*i,'tab',key),button('tab_on_'+tab,12,127+40*i,'tab_on',key))
  items['tab_'+tab]={show:'NOT = { '+selected+' }',effect:click}
  items['tab_on_'+tab]={show:selected}
 })
 const choose='check_variable = { pact_dev_page = 0 }'
 body.push(box('a_help',170,136,750,'pact_dev_ui_a_help'),box('b_help',170,274,750,'pact_dev_ui_b_help'))
 items.a_help={show:choose};items.b_help={show:choose}
 tags.split(' ').forEach((tag,i)=>{
  const label=loc('tag_'+tag.toLowerCase(),...roster[tag])
  const x=170+153*(i%5),y=162+34*Math.floor(i/5)
  for(const [side,offset,variable] of [['a',0,'pact_dev_country'],['b',138,'pact_dev_other']]){
   const id=side+'_'+tag
   const effect=tag+' = { save_global_event_target_as = '+variable+' } '+resetArm+
    (side==='a'?' set_global_flag = pact_dev_has_country clr_global_flag = pact_dev_has_state':' set_global_flag = pact_dev_has_other')
   const flag=side==='a'?'pact_dev_has_country':'pact_dev_has_other'
   const selected='AND = { has_global_flag = '+flag+' '+tag+' = { tag = event_target:'+variable+' } }'
   body.push(button(id,x,y+offset,'tag',label),button(id+'_on',x,y+offset,'tag_on',label))
   items[id]={show:choose+' NOT = { '+selected+' }',enable:tag+' = { exists = yes }',effect}
   items[id+'_on']={show:choose+' '+selected}
  }
 })
 body.push(button('pick_home',170,412,'action','pact_dev_ui_select_home'),
  button('pick_capital',430,412,'action','pact_dev_ui_select_capital'),button('swap_targets',690,412,'action','pact_dev_ui_swap'))
 items.pick_home={show:choose,effect:'save_global_event_target_as = pact_dev_country set_global_flag = pact_dev_has_country clr_global_flag = pact_dev_has_state '+resetArm}
 items.pick_capital={show:choose,enable:activeCountry,effect:target+' = { capital_scope = { save_global_event_target_as = pact_dev_state } } set_global_flag = pact_dev_has_state set_variable = { pact_dev_page = 3 } '+resetArm}
 items.swap_targets={show:choose,enable:activePair,
  effect:target+' = { save_global_event_target_as = pact_dev_swap } '+other+' = { save_global_event_target_as = pact_dev_country } event_target:pact_dev_swap = { save_global_event_target_as = pact_dev_other } clr_global_flag = pact_dev_has_state '+resetArm}
 body.push(box('entry_note',170,464,720,network?'pact_dev_ui_safe_help':'pact_dev_ui_local_help'))
 items.entry_note={show:choose}
 body.push(button('arm',170,466,'action','pact_dev_ui_arm'),box('armed_status',435,474,503,'pact_dev_ui_armed'),
  box('save_hint',170,509,775,'pact_dev_ui_save_hint'),box('test_hint',170,509,775,'pact_dev_ui_test_hint'),
  box('last_label',170,544,166,'pact_dev_ui_last_label'),box('no_last',365,544,530,'pact_dev_ui_none'))
 items.save_hint={show:policy};items.test_hint={show:'check_variable = { pact_dev_page = 7 }'}
 items.no_last={show:'OR = { NOT = { has_variable = pact_dev_last } check_variable = { pact_dev_last = 0 } }'}
 let serial=0
 pages.forEach(([tab],page)=>{
  const group=actions.filter(action=>action.tab===tab)
  if(group.length>21)throw Error('Too many actions for '+tab+': '+group.length)
  group.forEach(({id,ru,en,effect,when,major},i)=>{
   const key=loc('action_'+id,ru,en)
   serial++
   body.push(button(id,170+(i%3)*260,138+41*Math.floor(i/3),major?'danger':'action',key),
    box('last_'+id,365,544,530,key))
   items['last_'+id]={show:'check_variable = { pact_dev_last = '+serial+' }'}
   items[id]={
    show:'check_variable = { pact_dev_page = '+page+' }',enable:(major?armed+' ':'')+when,
    effect:'log = "[GetDateText] PACT editor · '+id+' · A=[pact_dev_country.GetName] · B=[pact_dev_other.GetName]" '+effect+' '+bump+
     ' set_variable = { pact_dev_last = '+serial+' }'+(major?' '+resetArm:'')
   }
  })
 })
 windows.push(window('pact_dev_workspace_window',133,138,width,height,body,'workspace'))
 controller('pact_dev_workspace','player_context',panelOpen,items)
 write('interface/pact_dev_workspace.gui','guiTypes = {\n'+windows.join('\n\n')+'\n}\n')
 write('common/scripted_guis/pact_dev_workspace.txt','scripted_gui = {\n'+scripted.join('\n\n')+'\n}\n')

 const textures=[
  ['workspace',width,height,[21,34,44],[111,136,143],true],
  ['launch',150,32,[36,78,85],[107,178,168]],['short',120,32,[44,65,81],[87,120,141]],
  ['action',250,33,[37,63,79],[80,116,133]],['danger',250,33,[88,51,51],[163,96,83]],
  ['tab',145,31,[33,51,65],[81,106,126]],['tab_on',145,31,[46,103,88],[146,209,174]],
  ['tag',145,29,[40,65,83],[83,119,138]],['tag_on',145,29,[46,103,88],[146,209,174]]
 ]
 function texture(name,w,h,fill,border,large){
  const buf=Buffer.alloc(18+4*w*h)
  buf[2]=2;buf.writeUInt16LE(w,12);buf.writeUInt16LE(h,14);buf[16]=32;buf[17]=8
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const fromTop=h-1-y,edge=Math.min(x,y,w-1-x,h-1-y),i=18+(y*w+x)*4
   const color=edge<1||(large&&(fromTop===40||fromTop===115||fromTop===535||x===159&&fromTop>115))?border:fill
   const grade=large?(fromTop<40?11:fromTop<115||fromTop>535?5:x<159?3:0):Math.round(6-y/h*6)
   buf[i]=color[2]+grade;buf[i+1]=color[1]+grade;buf[i+2]=color[0]+grade;buf[i+3]=255
  }
  write('gfx/interface/pact_dev/'+name+'.tga',buf)
 }
 for (const entry of textures)texture(...entry)
 write('interface/pact_dev_workspace.gfx','spriteTypes = {\n'+textures.map(([k])=>
  ' spriteType = { name = "'+sprite(k)+'" texturefile = "gfx/interface/pact_dev/'+k+'.tga" noOfFrames = 1 }').join('\n')+'\n}\n')
 const preview=actions.reduce((counts,{tab})=>({...counts,[tab]:1+(counts[tab]||0)}),{})
 console.log('Campaign editor GUI actions:',JSON.stringify(preview))
}
