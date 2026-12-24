const fx=require('./studio-x-effects.cjs')
const {build,factory,permanent,research}=require('./studio-x-balance.cjs')
const {scope,when,timed,event,eq,pp,cp,xp,stab,test,flag,not,global,globalTest}=fx

function balanceEvents(register) {
  const pending=key=>globalTest(key+'_pending')
  const close=(key,outcome)=>'clr_global_flag = pact_x_'+key+'_pending '+global(key+'_closed')+' '+global(key+'_'+outcome)
  const open=(key,recipient,id,expiry)=>{
    const gate=not(pending(key))+' '+not(globalTest(key+'_closed'))
    const recipientScope=tag=>scope(tag,'exists = yes')
    return when(gate+' '+recipientScope(recipient),global(key+'_pending')+
      ' '+scope(recipient,event(id)+' '+event(expiry,14)))
  }
  const openBetween=(key,from,to,id,expiry)=>when('tag = '+from,open(key,to,id,expiry),open(key,from,id,expiry))
  const endChoice=key=>({label:'Предложение закрыто',effect:'',trigger:not(pending(key)),ai:1})
  const expiry=(key,id,additional='')=>register(id,{hidden:true,trigger:pending(key),
    immediate:close(key,'expired')+' '+additional})
  const noWar=(a,b)=>when('NOT = { has_war_with = '+b+' }',
    'diplomatic_relation = { country = '+b+' relation = non_aggression_pact active = yes }',
    scope(a,timed('screens',90)))

  register(32,{hidden:true,trigger:not(test('tournament_closed')),
    immediate:open('barnaul_channel','QZK',33,172)})
  register(33,{title:'Частота для экспресса',description:'Уайтхолм просит Захара дать сборной выделенную частоту до начала турнира. Согласие повышает шанс дозвона и даёт северу опыт координации.',
    trigger:pending('barnaul_channel'),options:[
      {label:'Дать частоту',trigger:pending('barnaul_channel')+' QDN = { command_power > 9 }',
        effect:close('barnaul_channel','accepted')+' '+scope('QDN',cp(-10)+' '+flag('barnaul_channel'))+' '+cp(15)+' '+timed('screens',90),ai:65},
      {label:'Оставить эфир сибирским станциям',trigger:pending('barnaul_channel'),
        effect:close('barnaul_channel','refused'),ai:35},
      endChoice('barnaul_channel'),
    ]})
  expiry('barnaul_channel',172)

  register(34,{hidden:true,immediate:openBetween('strait_protocol','QAD','QDN',171,173)})
  register(171,{title:'Цена одного пролива',description:'Протокол о судоходстве лежит у второго правительства. Подпись подтверждает мирный ремонт и приостанавливает неначатый спор. Истечение срока не считается отказом.',
    trigger:pending('strait_protocol'),options:[
      {label:'Подписать протокол',trigger:pending('strait_protocol'),
        effect:close('strait_protocol','accepted')+' '+scope('QAD',
          'clr_country_flag = pact_vi_west_refused set_country_flag = { flag = pact_vi_adam_trade_active days = 180 } '+timed('ships',180)+' '+noWar('QAD','QDN'))+
          ' '+scope('QDN',timed('ships',180)+' set_country_flag = pact_vi_repair_paid remove_ideas = pact_vi_repair_debt'),ai:70},
      {label:'Официально отказать',trigger:pending('strait_protocol'),
        effect:close('strait_protocol','refused')+' '+when('tag = QDN',scope('QAD','set_country_flag = pact_vi_west_refused'))+' '+timed('screens',90),ai:30},
      endChoice('strait_protocol'),
    ]})
  expiry('strait_protocol',173)

  register(35,{title:'Перезарядить страну',description:'Два гражданских предприятия переоборудуют выбранное производство на 70 дней. Двор выбирает направление до начала работ.',
    options:[
      {label:'Авиационные линии',effect:'add_timed_idea = { idea = pact_vi_two_yards days = 70 } '+build('air_base')+' '+research('air_equipment',.65,2)+' '+timed('air',120),ai:55},
      {label:'Стрелковый заказ',effect:'add_timed_idea = { idea = pact_vi_two_yards days = 70 } '+factory('arms_factory')+' '+eq('infantry_equipment',450)+' '+timed('industry',120),ai:45},
    ]})
  register(36,{title:'Прогноз, которого не было',description:'Положить донесение о степной мобилизации на общий стол или сохранить его в закрытом архиве.',
    options:[
      {label:'Предупредить восточные столицы',effect:scope('QMK',timed('defence',90)+' '+cp(15))+
        ' '+scope('QAD',timed('screens',90)+' '+cp(15))+' '+timed('coalition',120),ai:65},
      {label:'Оставить копию у Оракулов',effect:cp(30)+' '+permanent('forecast_archive'),ai:35},
    ]})
  register(37,{hidden:true,immediate:openBetween('orum_order','QIM','QDV',38,174)})
  register(38,{title:'Сделано в Орумбаево',description:'Стороны предлагают обмен оснасткой для станков и нефтяных насосов. Подписанный договор запускает по одной временной мастерской в обеих странах.',
    trigger:pending('orum_order'),options:[
      {label:'Заключить общий заказ',trigger:pending('orum_order'),
        effect:close('orum_order','accepted')+' '+scope('QDV',timed('workshop',180)+' '+research('industry'))+
          ' '+scope('QIM',timed('workshop',180)+' '+research('radar_tech')),ai:70},
      {label:'Оставить производство местным',trigger:pending('orum_order'),
        effect:close('orum_order','refused')+' '+scope('QDV',timed('tooling',90))+' '+scope('QIM',timed('tooling',90)),ai:30},
      endChoice('orum_order'),
    ]})
  expiry('orum_order',174,scope('QDV',timed('tooling',60))+' '+scope('QIM',timed('tooling',60)))

  register(39,{hidden:true,immediate:flag('east_council_pending')+' '+scope('QDN',event(175))+' '+scope('QMD',event(175))+' '+event(176,21)})
  register(175,{title:'Право на последнее слово',description:'Давид предлагает договор о защите своей земли, обмен разведданными и ремонтную помощь. Подпись не обязывает участвовать в наступлении.',
    trigger:'QDV = { has_country_flag = pact_x_east_council_pending } '+not(test('east_council_voted')),
    options:[
      {label:'Подписать оборонную статью',trigger:'QDV = { has_country_flag = pact_x_east_council_pending } '+not(test('east_council_voted')),
        effect:flag('east_council_voted')+' '+when('tag = QDN',scope('QDV',flag('east_sign_qdn')),scope('QDV',flag('east_sign_qmd')))+' '+timed('defence',120),ai:65},
      {label:'Оставить договор в архиве',effect:flag('east_council_voted'),ai:35},
    ]})
  register(176,{hidden:true,immediate:'clr_country_flag = pact_x_east_council_pending '+flag('east_council_closed')})

  register(51,{title:'День без предсказания',description:'Оракулы отдают архив. Кабинет может передать аппаратуру университетам или сохранить штаб прогнозов.',
    options:[
      {label:'Открыть гражданские лаборатории',effect:'add_research_slot = 1 '+stab(.08)+' '+removeForecastAuthority(),ai:65},
      {label:'Оставить последнее предсказание',effect:permanent('forecast_archive')+' '+permanent('communications_network')+' '+cp(30),ai:35},
    ]})
  register(52,{title:'Право заработало',description:'После учений Адлет может взять на вооружение мобильную схему или сохранить оборонительные склады.',
    options:[
      {label:'Подготовить быстрые колонны',effect:timed('engines',180)+' '+eq('motorized_equipment',35),ai:55},
      {label:'Сохранить запас припасов',effect:permanent('rail_bureau')+' '+eq('support_equipment',60),ai:45},
    ]})
  register(53,{title:'Новая строка в журнале',description:'Последний приказ о подчинении залу потерял силу. Теперь Мадияр решает, кто будет готовить его командиров.',
    options:[
      {label:'Открыть собственную школу',effect:'remove_ideas = pact_vi_militia add_research_slot = 1 '+permanent('field_school')+' '+timed('lease',120),ai:60},
      {label:'Возобновить ротацию инструкторов',effect:'remove_ideas = pact_vi_militia '+permanent('joint_instructors')+' '+scope('QDN',event(177)),ai:40},
    ]})
  register(54,{hidden:true,immediate:open('test_map','QDV',178,179)})
  register(55,{title:'Сфотографировать всех шестерых',description:'Цехам предлагают право независимой проверки или срочный заказ с жёстким сроком.',
    options:[
      {label:'Передать ведомость цехам',effect:stab(.08)+' '+permanent('precision_works')+' '+research('armor'),ai:55},
      {label:'Открыть срочный выпуск',effect:factory('arms_factory')+' '+timed('industry',120)+' '+timed('lease',120)+' '+timed('ships',120),ai:45},
    ]})
  register(56,{hidden:true,immediate:scope('QDN',event(177))+' '+scope('QMD',event(177))})
  register(177,{title:'Договор инструкторов',description:'Партнёр предлагает провести совместные сборы. Вступать в чужую войну или менять правительство не требуется.',
    options:[
      {label:'Отправить инструкторов',effect:cp(-15)+' '+xp('army',25)+' '+timed('special',120),trigger:'command_power > 14',ai:60},
      {label:'Оставить группу дома',effect:timed('doctrine',60),ai:40},
    ]})
  register(178,{title:'Сегодня тестовую карту скину',description:'Адам предлагает показать карту и провести совместный эксперимент с вычислительными станциями.',
    trigger:pending('test_map'),options:[
      {label:'Подтвердить демонстрацию',trigger:pending('test_map'),effect:close('test_map','accepted')+' '+research('electronics',.75)+' '+scope('QAD',research('electronics',.75)),ai:65},
      {label:'Сохранить независимые проекты',trigger:pending('test_map'),effect:close('test_map','refused')+' '+scope('QAD',timed('labs',90)),ai:35},
      endChoice('test_map'),
    ]})
  expiry('test_map',179)
  register(180,{title:'Повторные сборы Академии камбэка',description:'Уайтхолм открывает два места для инструкторов. Кантональные штабы могут провести домашние сборы или пригласить Мадияра.',
    options:[
      {label:'Провести штабные учения дома',effect:xp('army',18)+' '+timed('doctrine',90),ai:55},
      {label:'Пригласить Мадияра',effect:scope('QMD',event(181)),trigger:'QMD = { exists = yes }',ai:45},
    ]})
  register(181,{title:'Снова собрать состав',description:'Даниял готов обменяться инструкторами. Отказ оставит учения внутри Конфедерации.',
    options:[
      {label:'Устроить совместные манёвры',effect:xp('army',16)+' '+timed('doctrine',90)+' '+scope('QDN',xp('army',20)+' '+timed('doctrine',90)),ai:60},
      {label:'Оставить свой состав дома',effect:scope('QDN',xp('army',12)+' '+timed('doctrine',60)),ai:40},
    ]})
  register(182,{hidden:true,immediate:flag('broadcast_open')+' '+
    ['QDN','QAD','QMD'].map(tag=>scope(tag,event(183))).join(' ')+' '+event(184,14)})
  register(183,{title:'Захар запускает стрим',description:'Сибирский эфир ищет аудиторию для первой передачи. Можно дать частоту связи и получить полезные сводки.',
    trigger:'QZK = { has_country_flag = pact_x_broadcast_open } '+not(test('watched_zakhar')),
    options:[
      {label:'Подключиться к эфиру',trigger:'QZK = { has_country_flag = pact_x_broadcast_open } '+not(test('watched_zakhar')),
        effect:flag('watched_zakhar')+' '+timed('screens',60)+' '+scope('QZK','add_to_variable = { pact_x_viewers = 1 }'),ai:75},
      {label:'Оставить эфир свободным',effect:flag('watched_zakhar'),ai:25},
    ]})
  register(184,{hidden:true,immediate:'clr_country_flag = pact_x_broadcast_open'})
}

function removeForecastAuthority(){
  return 'remove_ideas = pact_vi_closed_staff '+flag('cabinet_control')+' '+permanent('charter_courts')
}
module.exports={balanceEvents}
