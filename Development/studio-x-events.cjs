const fx = require('./studio-x-effects.cjs')
const {flag,test,global,globalTest,not,scope,when,timed,event,eq,has,pp,cp,stab,cost,xp,mechanics}=fx

const players = {
  'Давид':'QDV','Даниял':'QDN','Мадияр':'QMD','Имран':'QIM','Адам':'QAD',
  'Арман':'QAR','Максим':'QMK','Нурик':'QNR','Захар':'QZK','Совет острова':'QAB',
}
const overrides = {
  E02:[
    ['Будить сенат',when(cost(20),pp(-20)+' '+fx.chair(2)) ,cost(20)],
    ['Спать до восьми',timed('senate',45)],
    ['Открыть интернет-магазин',flag('cheap_gpu')+' '+timed('tooling',45)],
  ],
  E06:[
    ['Позвать старших в зал','add_to_variable = { pact_x_discipline = 1 } '+timed('special',90)],
    ['Открыть гражданские курсы','add_to_variable = { pact_x_discipline = 1 } '+timed('supply',90)],
  ],
  E07:[
    ['Признать автономию секции',pp(-75)+' '+flag('hall_settled')+' '+timed('special',120),cost(75)],
    ['Ключи на стол',timed('poor',30)+' '+event(28,35)],
  ],
  E11:[
    ['Присягнуть Валерии',flag('regency_closed')+' '+flag('regency_cabinet')+' '+timed('reserve',120)+' '+stab(-.05)],
    ['Согласовать двоевластие',flag('regency_closed')+' '+timed('senate',120)+' add_manpower = 1000',test('second_account_checked')],
    ['Оставить власть парламенту',flag('regency_closed')+' '+pp(-50)+' '+timed('coalition',90),cost(50)],
    ['Отложить спор в комитет',flag('regency_closed')+' '+timed('poor',30)],
  ],
  E14:[
    ['Едь в Барнаул',cp(-30)+' '+flag('tournament_closed')+' '+
      when(scope('QZK',test('northern_transmitter')),timed('doctrine',120),
        when(test('barnaul_channel'),'random_list = { 80 = { '+timed('doctrine',120)+' } 20 = { '+timed('poor',30)+' } }',
          'random_list = { 50 = { '+timed('doctrine',120)+' } 50 = { '+timed('poor',30)+' } }')),'command_power > 29'],
    ['Мадик, ты 5. Временно',flag('tournament_closed')+' '+scope('QMD',event(26))],
    ['Го Топсона позовём',pp(-75)+' '+flag('tournament_closed')+' '+flag('tournament_substitute')+' '+timed('doctrine',90),cost(75)],
    ['Он же утром писал',flag('tournament_closed')+' '+timed('poor',30)],
  ],
  E24:[['Сохранить протокол',timed('coalition',120)+' '+timed('screens',90)]],
  E25:[['Открыть посольство',timed('screens',90)]],
  E30:[
    ['Поднять знамёна',flag('steppe_raised')+' '+fx.when(has('motorized_equipment',30),
      eq('motorized_equipment',-30)+' load_oob = "QNR_iv_riders" '+timed('reserve',120),
      timed('engines',90))+' '+event(27,120),not(test('steppe_raised'))],
    ['Оставить всадников дома',timed('supply',120)],
  ],
  E32:[['Вернуть обоза в тыл',flag('steppe_ended')+' '+timed('supply',90)]],
}
const crisisStates = {D:149,P:420,I:457,M:170,A:304}
const crisisIdeologies = {D:'democratic',P:'democratic',I:'democratic',M:'democratic',A:'communism'}
const branchCraft = {
  'P1.A':stab(-.08)+' '+global('oath_offered')+' '+timed('screens',90),
  'P1.B':global('charter_offered')+' '+timed('senate',120),
  'P1.AA':global('congress_signed')+' '+global('congress_personal')+
    ' '+scope('QDN','set_country_flag = pact_vi_oath_agreed')+' set_country_flag = pact_vi_oath_agreed '+timed('coalition',120),
  'P1.BA':global('congress_signed')+' '+global('congress_charter')+
    ' '+scope('QDN','set_country_flag = pact_vi_charter_agreed')+' set_country_flag = pact_vi_charter_agreed '+timed('coalition',120),
  'P1.AB':global('congress_observers')+' '+timed('screens',90),
  'P1.BB':global('congress_observers')+' '+timed('screens',90),
  'P1.AAA':timed('lease',180)+' '+timed('ships',120)+' '+scope('QIM',timed('workshop',180)),
  'P1.AAB':scope('QIM',timed('defence',120))+' '+timed('poor',60),
  'D9.A':flag('second_account_checked')+' '+timed('security',120),
}
const neutralChapters = new Set(['G1'])

function compileStories(atlas, tags, loc, addEvent) {
  const openings = new Map()
  const assigned = new Map()
  const pairs = new Map()
  const initial = 300
  const available = tag => scope(tag,'exists = yes')
  for (const [i,[name,story]] of Object.entries(atlas.ix).entries()) {
    const group=atlas.G[name]
    const owner=tags[name[0]]
    const nodes=Object.values(atlas.C).filter(c=>c.group===name)
    const running='story_'+name.toLowerCase()
    const pool=neutralChapters.has(name)
    assertStory(nodes.length===14,name)
    const isActive=globalTest(running)
    function route(actor,id,days=0){
      return actor?when(available(actor),scope(actor,event(id,days)),owner?scope(owner,event(id,days)):event(id,days)):event(id,days)
    }
    const pairMap = new Map()
    for(const c of nodes){
      const path=c.id.split('.')[1].slice(0,-1)
      const list=pairMap.get(path)??[]
      list.push(c);pairMap.set(path,list)
    }
    for(const [j,[path,list]] of [...pairMap.entries()].entries()){
      assertStory(list.length===2,name+path)
      assigned.set(name+'.'+path,initial+i*8+j)
      pairs.set(name+'.'+path,list)
    }
    const first=pairs.get(name+'.')[0]
    const firstId=assigned.get(name+'.')
    const actor=players[first.actor]??owner
    const start=isActive+' '+not(globalTest(running+'_complete'))
    const startCondition=name==='P1'?
      not(isActive)+' '+scope('QDN','exists = yes '+test('daniyal_congress_ready')+' '+not('has_war_with = QDV'))+' '+
        scope('QDV',test('congress_convened')):
      not(isActive)
    const code=when(startCondition,global(running)+' '+route(actor,firstId,1))
    const signup=openings.get(group.root)??[]
    signup.push(code)
    openings.set(group.root,signup)
    if(name==='P1')openings.set('D40',[code])
    for(const path of pairMap.keys()){
      const scene=pairs.get(name+'.'+path)
      const id=assigned.get(name+'.'+path)
      const checkpoint=running+'_'+(path||'start')
      const options=[]
      let firstTopic
      for(const [index,choice] of scene.entries()){
        const read=choice.effect+' '+choice.result+' '+(choice.end?.fx??'')
        const icon=atlas.F[choice.art]?.icon
        const model=mechanics(read,{icon,days:choice.end?150:90})
        let result=branchCraft[choice.id]??model.code
        if(index===0)firstTopic=model.chosen
        else if(!branchCraft[choice.id]&&!model.substantial&&firstTopic===model.chosen){
          result=timed(model.chosen,45)+' '+timed(pool?'reserve':'security',90)
        }
        const nextPath=choice.id.split('.')[1]
        let tail=''
        if(choice.end){
          const ending=initial+i*8+7
          const saved=running+'_ending_'+nextPath.toLowerCase()
          tail=global(running+'_complete')+' '+global(saved)+' '+route(players[choice.actor]??owner,ending,1)
          loc('pact_x_story_'+name.toLowerCase()+'_'+nextPath.toLowerCase(),
            choice.end.name+'\n\n'+choice.end.text)
        }else{
          const next=pairs.get(name+'.'+nextPath)?.[0]
          assertStory(Boolean(next),choice.id)
          tail=route(players[next.actor]??owner,assigned.get(name+'.'+nextPath),3)
        }
        options.push({label:choice.name,effect:global(checkpoint)+' '+result+' '+tail,ai:index===0?60:40,
          trigger:not(globalTest(checkpoint))})
      }
      addEvent(id,{title:story.title,description:scene[0].story+(path?'':'\n\n'+story.hook),
        trigger:start+' '+not(globalTest(checkpoint)), options})
    }
    const endings=nodes.filter(c=>c.end)
    const endingId=initial+i*8+7
    // One hidden dispatcher per episode keeps the alternate endings isolated
    // while the selected route is stored in a serialisable global flag.
    addEvent(endingId,{hidden:true,immediate:endings.map(c=>{
      const path=c.id.split('.')[1].toLowerCase()
      const exact=1000+i*8+endings.indexOf(c)
      addEvent(exact,{title:c.end.name,description:c.end.text,options:[{label:'Закрыть протокол',effect:'',ai:100}]})
      return when(globalTest(running+'_ending_'+path),event(exact))
    }).join(' ')})
  }
  return openings
}

function assertStory(condition,id) { if(!condition)throw new Error('Invalid story graph: '+id) }

function compileSupport(atlas,tags,addEvent) {
  const direct=new Map()
  const suppressed=new Set(['E05','E23','E27','E31','E35'])
  const crisisEvents=new Set(Object.values(atlas.cr).flatMap(c=>[c.ev,c.civil]))
  for(const [id,e] of Object.entries(atlas.E)){
    const number=100+Number(id.slice(1))
    if(suppressed.has(id)||crisisEvents.has(id))continue
    const picks=[...e.body.matchAll(/^\s*-\s*\*\*(.+?)\*\*\s*(.*)$/gm)]
    const choices=overrides[id]??(picks.length>=2?picks.slice(0,4).map(([,label,body])=>
      [label.replace(/[.·:]$/,''),mechanics(body,{days:90}).code]):
      [['Утвердить доклад',mechanics(e.body,{days:90}).code],['Отправить на проверку',timed('security',45)]])
    const short=e.body.split(/\r?\n/).filter(l=>!/^\s*-\s/.test(l)).join('\n').slice(0,1550)
    addEvent(number,{title:e.name,description:short,options:choices.map(([label,effect,trigger],i)=>
      ({label,effect,trigger,ai:i===0?65:35}))})
    const seen='played_'+id.toLowerCase()
    const opening=when(not(test(seen)),flag(seen)+' '+event(number,id==='E11'||id==='E14'?35:0))
    direct.set(id,opening)
  }
  const crisisByRoot={}
  const eligibility={}
  for(const [i,[prefix,crisis]] of Object.entries(atlas.cr).entries()){
    const key='crisis_'+prefix.toLowerCase()
    const amount1=fx.ideaKey(key+'_trust'),amount2=fx.ideaKey(key+'_readiness')
    const route=60+i*5
    const peaceful=key+'_settled',bad=key+'_rupture',resolved=key+'_resolved'
    crisisByRoot[crisis.root]='set_variable = { '+amount1+' = 2 } set_variable = { '+amount2+' = 2 } '+event(route)
    eligibility[crisis.yes]=test(peaceful)
    eligibility[crisis.no]=test(bad)+' has_civil_war = no'
    for(const [step,[question,answers]] of crisis.questions.entries()){
      addEvent(route+step,{title:crisis.head+' · '+(step+1)+'/3',description:(step===0?crisis.intro+'\n\n':'')+question,
        options:answers.map(([label,trust,ready])=>({label,ai:50,effect:
          'add_to_variable = { '+amount1+' = '+trust+' } add_to_variable = { '+amount2+' = '+ready+' } '+event(route+step+1,7)}))})
    }
    const area=crisisStates[prefix]
    addEvent(route+3,{hidden:true,immediate:when(not(test(resolved)),flag(resolved)+' '+
      when('check_variable = { '+amount1+' > 2 } check_variable = { '+amount2+' > 2 }',
        flag(peaceful)+' '+timed('coalition',120)+' '+event(route+4),
        flag(bad)+' '+timed('poor',90)+' '+when('controls_state = '+area+' has_civil_war = no '+not('capital_scope = { state = '+area+' }')+
          ' '+not('has_government = '+crisisIdeologies[prefix]),
          'start_civil_war = { ideology = '+crisisIdeologies[prefix]+' size = 0.18 states = { '+area+' } }')))})
    addEvent(route+4,{title:'Соглашение подписано',description:crisis.peace,options:[{label:'Снять чрезвычайные меры',effect:stab(.04),ai:100}]})
  }
  for(const [i,name] of ['Егор у руля','Руслан у руля','Имран у руля'].entries()){
    addEvent(20+i,{hidden:true,trigger:test('senate')+' NOT = { has_country_flag = pact_vi_sole_rule }',
      immediate:fx.chair(i)+' '+fx.rotation((i+1)%3)})
  }
  const recharge=when('check_variable = { pact_x_imranium < 3 }','add_to_variable = { pact_x_imranium = 1 }')
  addEvent(24,{hidden:true,trigger:test('imranium'),
    immediate:when(test('school'),recharge+' '+event(24,14),event(25,14))})
  addEvent(25,{hidden:true,trigger:test('imranium'),immediate:recharge+' '+event(24,14)})
  addEvent(26,{title:'Мадик, ты 5. Временно',description:'Сборная Данияла ждёт ответ. До начала встречи осталось несколько часов.',
    options:[
      {label:'Подменить Мишу',effect:xp('army',15)+' '+scope('QDN',flag('tournament_substitute')+' '+timed('doctrine',90)),ai:65},
      {label:'Остаться с командой',effect:scope('QDN',timed('poor',30)),ai:35},
    ]})
  addEvent(27,{hidden:true,immediate:flag('steppe_ended')+' '+timed('supply',60)})
  addEvent(28,{hidden:true,immediate:flag('hall_settled')+' '+timed('doctrine',90)})
  addEvent(29,{title:'Три порции',description:'Адлет предлагает использовать резерв кухни для полевого снабжения или отвлечь им чужую разведку.',
    options:[
      {label:'Развернуть полевую кухню',effect:flag('field_kitchen')+' '+timed('supply',90),ai:65},
      {label:'Сыграть ложный сбор',effect:flag('field_feint')+' '+timed('security',90)+' '+timed('screens',45),ai:35},
    ]})
  addEvent(30,{title:'Поехать на выступление',description:'Мадияр приглашает Данияла на публичное исполнение туля.',
    options:[
      {label:'Приехать и договориться о манёврах',effect:cp(15)+' '+scope('QMD',cp(15)+' '+timed('doctrine',120)),ai:65},
      {label:'Остаться в Уайтхолме',effect:scope('QMD','add_war_support = 0.08'),ai:35},
    ]})
  addEvent(31,{hidden:true,immediate:flag('alliance_claim')+' '+timed('doctrine',120)})
  return {direct,crisisByRoot,eligibility}
}

const chapterPartners = {
  P4:'QDN',D4:'QDV',I4:'QAR',M4:'QOT',A4:'QMK',B2:'QLP',L2:'QTS',
  P5:'QAB',D5:'QIM',I5:'QAR',M5:'QDN',A5:'QMK',X2:'QOT',H2:'QMD',
  P6:'QDN',D6:'QZK',I6:'QMD',M6:'QIM',A6:'QMK',Z2:'QOT',T2:'QMD',
  P7:'QIM',D7:'QAD',I7:'QAR',M7:'QNS',A7:'QDN',N2:'QAR',U2:'QNR',
  P8:'QAB',D8:'QNS',I8:'QDV',M8:'QLP',A8:'QTS',O2:'QDV',R2:'QDN',
}
function compileProjects(atlas,tags,register) {
  const hooks=new Map()
  for(const [i,[id,chapter]] of Object.entries(atlas.S).entries()) {
    if(id==='G2')continue
    const group=atlas.G[id]
    const owner=tags[id[0]]
    const customer=chapterPartners[id]
    assertStory(Boolean(customer)&&customer!==owner,id)
    const theme=mechanics(chapter.title+' '+chapter.hook+' '+chapter.steps.map(row=>row.join(' ')).join(' ')).chosen
    const project='project_'+id.toLowerCase()
    const key='pact_x_progress_'+id.toLowerCase()
    const progress=n=>'add_to_variable = { '+key+' = '+n+' }'
    const inTime='check_variable = { '+key+' > 3 }'
    const expire=4990+i
    const offer=4900+i
    const stage=group.keys
    assertStory(stage.length===7,id)
    hooks.set(stage[0],'set_variable = { '+key+' = 1 } '+flag(project)+' '+timed('tooling',90))
    hooks.set(stage[1],progress(1)+' '+flag(project+'_domestic'))
    hooks.set(stage[2],progress(1)+' '+flag(project+'_open'))
    hooks.set(stage[3],progress(1)+' '+when(scope(customer,'exists = yes '+not('has_war_with = '+owner)),
      scope(customer,flag(project+'_pending')+' '+event(offer)+' '+event(expire,14))))
    hooks.set(stage[4],progress(1)+' '+when(test(project+'_signed'),timed('workshop',90),timed(theme,60)))
    hooks.set(stage[5],progress(1)+' '+timed(theme,120))
    hooks.set(stage[6],when(inTime,timed(theme,180)+' '+when(test(project+'_signed'),timed('workshop',120)),timed(theme,60))+' '+flag(project+'_closed'))
    const pending=test(project+'_pending')
    const close='clr_country_flag = pact_x_'+project+'_pending'
    register(offer,{title:chapter.title,description:chapter.hook+'\n\nПартнёр предлагает совместный проект. Принятие связывает одну гражданскую фабрику на 90 дней и даёт вашей стране профильный бонус. Отказ оставляет проект внутренним делом инициатора.',
      trigger:pending,options:[
        {label:'Подписать и выделить фабрику',trigger:pending+' '+not('has_war_with = '+owner),effect:close+' '+
          timed('lease',90)+' '+timed(theme,120)+' '+scope(owner,flag(project+'_signed')+' '+progress(2)),ai:55},
        {label:'Отказаться от обязательств',trigger:pending,effect:close+' '+scope(owner,flag(project+'_refused')),ai:45},
        {label:'Срок предложения истёк',trigger:not(pending),effect:'',ai:1},
      ]})
    register(expire,{hidden:true,trigger:pending,immediate:close+' '+scope(owner,flag(project+'_expired'))})
  }
  const countries=['QDV','QDN','QMD','QIM','QAD']
  const yes='add_to_variable = { global.pact_x_join_votes = 1 }'
  const open=globalTest('alliance_vote_pending')
  hooks.set('G06',when(not(open)+' '+not(globalTest('alliance_vote_finished')),global('alliance_vote_pending')+
    ' set_variable = { global.pact_x_join_votes = 0 } '+countries.map(tag=>scope(tag,event(4980))).join(' ')+' '+event(4981,14)))
  register(4980,{title:'Мясорубка Прайм',description:'Каждая из пяти стран решает сама. Четыре согласия открывают совместный штаб. Участники выделят часть гражданской промышленности и получат поддержку снабжения.',
    trigger:open+' '+not(test('alliance_voted')),options:[
      {label:'Подписать соглашение',trigger:open+' '+not(test('alliance_voted')),effect:flag('alliance_voted')+' '+flag('alliance_signed')+' '+yes,ai:65},
      {label:'Сохранить самостоятельность',trigger:open+' '+not(test('alliance_voted')),effect:flag('alliance_voted'),ai:35},
      {label:'Голосование окончено',trigger:not(open),effect:'',ai:1},
    ]})
  register(4981,{hidden:true,trigger:open,immediate:'clr_global_flag = pact_x_alliance_vote_pending '+global('alliance_vote_finished')+' '+
    when('check_variable = { global.pact_x_join_votes > 3 }',global('alliance_rebuilt')+' '+countries.map(tag=>
      scope(tag,when(test('alliance_signed'),timed('lease',90)+' '+timed('supply',180)+' '+timed('coalition',180)))).join(' '),timed('security',90))})
  return hooks
}

module.exports={compileStories,compileSupport,compileProjects}
