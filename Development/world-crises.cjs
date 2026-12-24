'use strict'
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')

const mod = path.join(__dirname, 'campaign-user/mod/pact_nations')
const read = file => fs.readFileSync(path.join(mod, file), 'utf8')
const focusFiles = fs.readdirSync(path.join(mod, 'common/national_focus')).filter(name => name.endsWith('.txt'))
const focusOwners = new Map(focusFiles.filter(name => /^pact_q\w+\.txt$/.test(name)).flatMap(name =>
  [...read('common/national_focus/' + name).matchAll(/^\s+id = pact_x_(\w+)/gm)].map(match => [match[1], name.slice(5, 8).toUpperCase()])))
const owners = new Map(fs.readdirSync(path.join(mod, 'history/states')).filter(name => name.endsWith('.txt')).map(name => {
  const state = read('history/states/' + name)
  return [+state.match(/\bid\s*=\s*(\d+)/)[1], state.match(/\bowner\s*=\s*(\w+)/)[1]]
}))
const events = [], decisions = [], ideas = [], local = new Map(), decisionIds = new Set(), eventIds = new Set()
const prefix = 'pact_crisis'
const key = id => prefix + '_' + id
const flag = id => 'has_country_flag = ' + key(id)
const set = id => 'set_country_flag = ' + key(id)
const clear = id => 'clr_country_flag = ' + key(id)
const scope = (country, effects) => country + ' = { ' + effects + ' }'
const no = condition => 'NOT = { ' + condition + ' }'
const either = (...conditions) => 'OR = { ' + conditions.join(' ') + ' }'
const owned = (country, state) => scope(state, 'is_owned_by = ' + country)
const alive = tag => scope(tag, 'exists = yes')
const withPeace = target => no(either('has_war_with = ' + target, 'is_in_faction_with = ' + target, 'has_truce_with = ' + target, 'has_non_aggression_pact_with = ' + target))
const atWar = target => 'has_war_with = ' + target
const call = (tag, id, days = 1) => scope(tag, 'country_event = { id = ' + prefix + '.' + id + ' days = ' + days + ' }')
const timeFlag = (id, days) => 'set_country_flag = { flag = ' + key(id) + ' days = ' + days + ' }'
const spirit = (id, days) => days ? 'add_timed_idea = { idea = ' + key(id) + ' days = ' + days + ' }' : 'add_ideas = ' + key(id)
const stock = (type, amount) => 'add_equipment_to_stockpile = { type = ' + type + ' amount = ' + amount + ' producer = ROOT }'
const guns = amount => stock('infantry_equipment', amount)
const truce = (tag, days) => 'set_truce = { target = ' + tag + ' days = ' + days + ' }'
const bothWar = (a, b) => 'has_war_with = ' + a + ' has_war_with = ' + b
const aloneAgainst = target => atWar(target) + ' NOT = { any_country = { NOT = { tag = ' + target + ' } has_war_with = ROOT } }'
const focus = (tag, id) => {
  assert.equal(focusOwners.get(id), tag, id)
  return 'has_completed_focus = pact_x_' + id
}
function label(id, ru, en) {
  assert(!local.has(id), id)
  local.set(id, [ru, en])
}
function described(id, ru, en, desc, english) {
  label(id, ru, en)
  label(id + '_desc', desc, english)
}
function decision(id, tags, vis, available, cost, effects, title, desc, opts = {}) {
  assert(!decisionIds.has(id), id)
  decisionIds.add(id)
  assert(vis && available && effects, id)
  described(key(id), ...title, ...desc)
  const countries = tags.length === 1 ? 'tag = ' + tags[0] : either(...tags.map(tag => 'tag = ' + tag))
  decisions.push(' ' + key(id) + ' = {\n  icon = ' + (opts.icon || 'generic_prepare_civil_war') +
    '\n  visible = { ' + countries + ' ' + vis + ' }\n  available = { ' + available + ' }\n  cost = ' + cost +
    '\n  fire_only_once = yes\n  ai_will_do = { factor = ' + (opts.ai ?? 4) + ' }\n  complete_effect = { ' + effects + ' }\n }')
}
function option(ru, en, effects, weight = 10, gate = '') {
  return { ru, en, effects, weight, gate }
}
function event(id, title, desc, opts, { trigger = '', hidden = false } = {}) {
  assert(!eventIds.has(id), 'Duplicate event ' + id)
  eventIds.add(id)
  const name = prefix + '.' + id
  label(name + '.t', ...title)
  label(name + '.d', ...desc)
  events.push('country_event = {\n id = ' + name + '\n title = ' + name + '.t\n desc = ' + name + '.d\n is_triggered_only = yes\n' +
    (hidden ? ' hidden = yes\n' : ' fire_only_once = yes\n') + (trigger ? ' trigger = { ' + trigger + ' }\n' : '') +
    opts.map(({ru,en,effects,weight,gate}, i) => {
      const loc = name + '.o' + (i+1)
      label(loc, ru, en)
      return ' option = {\n  name = ' + loc + '\n' + (gate ? '  trigger = { ' + gate + ' }\n' : '') +
        '  ai_chance = { factor = ' + weight + ' }\n  ' + effects + '\n }'
    }).join('\n') + '\n}')
}
function idea(id, title, desc, modifiers) {
  described(key(id), ...title, ...desc)
  ideas.push('  ' + key(id) + ' = { allowed = { always = no } removal_cost = -1 modifier = { ' + modifiers + ' } }')
}
function annex(country, state) {
  return scope(country, 'transfer_state = ' + state + ' add_state_claim = ' + state)
}

// A refused demand only opens a decision. The initiator still chooses whether to fight.
function borderCrisis({id, order, attacker, defender, state, gate, title, demand, peace, refused, bonus, defense, days = 120, cession = true}) {
  const first = 100 + order * 10
  assert.equal(owners.get(state), defender)
  const active = flag(id + '_refused')
  const eligible = alive(defender) + ' ' + withPeace(defender) + ' ' + owned(defender, state) + ' is_subject = no'
  decision(id + '_demand', [attacker], gate, eligible, 25,
    set(id + '_opened') + ' ' + call(defender, first), title, demand)
  event(first, title, demand, [
    option('Отклонить требования', 'Reject the demands',
      scope(attacker, set(id + '_refused')) + ' ' + spirit(defense, 180) + ' ' + call(attacker, first + 1), 65),
    option(peace[0], peace[1], (cession ? annex(attacker, state) : spirit('corridor', 270) + ' ' + scope(attacker, spirit('corridor', 270))) +
      ' ' + scope(attacker, set(id + '_resolved') + ' ' + truce(defender, 300)) + ' ' + call(attacker, first + 2), 35,
      owned(defender, state) + ' ' + withPeace(attacker))
  ], {trigger: alive(attacker) + ' ' + withPeace(attacker)})
  event(first+1, title, refused, [option('Приказ за нами', 'The decision is ours', 'add_war_support = 0.02')])
  event(first+2, title, ['Другая сторона приняла условия. Договор вступил в силу.', 'The other side accepted the terms. The agreement is in force.'], [
    option('Подписано', 'Signed', 'add_stability = 0.02')
  ])
  decision(id + '_war', [attacker], active, eligible, 30,
    set(id + '_started') + ' ' + clear(id + '_refused') + ' ' + timeFlag(id + '_offensive', days) +
    ' ' + spirit(bonus, days) + ' declare_war_on = { target = ' + defender + ' type = take_state_focus generator = { ' + state + ' } }',
    ['Начать войну · ' + title[0], 'Go to war · ' + title[1]],
    ['Война начнётся сразу. Перемирие станет доступно после захвата спорной области или окончания срока наступления.', 'War starts immediately. An armistice becomes available after taking the contested state or when the offensive expires.'])
  const onlyWar = aloneAgainst(defender) + ' ' + scope(defender, aloneAgainst(attacker))
  decision(id + '_treaty', [attacker], flag(id + '_started'), onlyWar + ' ' +
    either('controls_state = ' + state, no(flag(id + '_offensive'))), 0,
    call(defender, first + 3),
    ['Предложить перемирие · ' + title[0], 'Offer an armistice · ' + title[1]],
    ['Если мы удерживаем спорную область, можем закрепить её за собой. Иначе предложим мир по прежней границе.', 'If we hold the contested state, we can secure it in the treaty. Otherwise, we propose peace along the old border.'])
  const peaceEffects = scope(attacker, 'white_peace = ' + defender + ' ' + set(id + '_resolved') + ' ' + truce(defender, 300))
  event(first + 3, title, ['Получено предложение о перемирии. Решение зависит от того, кто держит спорную область.', 'An armistice has been offered. The terms depend on who holds the contested state.'], [
    option('Продолжать войну', 'Keep fighting', 'add_war_support = 0.03', 15),
    option('Согласиться на новые границы', 'Accept the new border', peaceEffects + ' ' + annex(attacker, state), 85,
      scope(attacker, 'controls_state = ' + state) + ' ' + owned(defender, state)),
    option('Вернуться к прежней границе', 'Restore the old border', peaceEffects, 85,
      no(scope(attacker, 'controls_state = ' + state)))
  ], {trigger: aloneAgainst(attacker) + ' ' + scope(attacker, aloneAgainst(defender))})
  decision(id + '_close', [attacker], either(flag(id + '_started'), active) + ' ' + no(flag(id + '_resolved')),
    either(no(alive(defender)), no(owned(defender, state)), 'AND = { ' + flag(id + '_started') + ' ' + no(atWar(defender)) + ' }', 'AND = { ' + active + ' ' + withPeace(defender) + ' }'),
    15, set(id + '_resolved') + ' ' + clear(id + '_refused'),
    ['Закрыть вопрос · ' + title[0], 'Close the dispute · ' + title[1]],
    ['Завершить этот кризис и открыть дальнейшие решения. После отказа это означает отказаться от войны.', 'Close the crisis and unlock the next decisions. After a refusal this means standing down.'], {ai: 0})
}

idea('steppe', ['Степные эскадроны', 'Steppe squadrons'], ['Запасные табуны и подвижные обозы поддерживают наступление.', 'Spare mounts and mobile supply columns sustain the offensive.'],
  'army_speed_factor = 0.10 supply_consumption_factor = -0.08')
idea('watch', ['Приграничный дозор', 'Frontier watch'], ['Подготовленные гарнизоны прикрывают мосты и станции.', 'Prepared garrisons cover bridges and stations.'], 'army_defence_factor = 0.08')
idea('corridor', ['Пакт караванных дорог', 'Caravan road pact'], ['Охраняемые дороги помогают снабжению обеих сторон.', 'Secured roads improve supply on both sides.'], 'supply_consumption_factor = -0.04')
idea('taiga', ['Сибирские колонны', 'Siberian columns'], ['Пехота Захара идёт по подготовленным горным маршрутам.', 'Zakhar’s infantry advances along prepared mountain routes.'], 'army_attack_factor = 0.09 supply_consumption_factor = -0.08')
idea('landing', ['Десантный штаб', 'Landing command'], ['Штаб ускоряет подготовку высадок в спорном море.', 'The staff speeds up landing preparation in the contested sea.'], 'naval_invasion_prep_speed = 0.25 convoy_escort_efficiency = 0.10')
idea('shelter', ['Караваны под охраной', 'Escorted convoys'], ['Сторожевые корабли прикрывают торговое судоходство.', 'Patrol ships protect commercial shipping.'], 'convoy_escort_efficiency = 0.20')
idea('embargo', ['Закрытый фарватер', 'Closed fairway'], ['Спор о море ограничил внешнюю торговлю и поднял цену перевозок.', 'The maritime dispute limits external trade and increases shipping costs.'], 'trade_opinion_factor = -0.20')
borderCrisis({
 id:'sea', order:0, attacker:'QAD', defender:'QDN', state:267, gate:focus('QAD','A43'),
 title:['Наше море', 'Our sea'],
 demand:['Адам требует передать Кошачью Гавань и право досмотра судов. Даниял может уступить порт или прикрыть конвои и готовиться к высадке.', 'Adam demands Cat Haven and the right to inspect shipping. Daniyal can surrender the port or escort convoys and prepare for a landing.'],
 peace:['Передать Кошачью Гавань', 'Cede Cat Haven'],
 refused:['Даниял отказал. Можно оставить гавань Конфедерации или отправить десант.', 'Daniyal refused. We can leave Cat Haven to the Confederation or send in the landing force.'],
 bonus:'landing', defense:'shelter', days:180
})
decision('blockade', ['QAD'], flag('sea_refused'), withPeace('QDN') + ' ' + alive('QDN'), 20,
 'send_embargo = QDN ' + scope('QDN', spirit('embargo', 120) + ' ' + spirit('shelter', 150)),
 ['Закрыть торговлю с Конфедерацией', 'Close trade with the Confederation'],
 ['Вводит торговое эмбарго. Даниял на четыре месяца получит штраф к торговым отношениям и усилит охранение конвоев.', 'Imposes a trade embargo. Daniyal suffers a four-month trade-opinion penalty and strengthens convoy escorts.'])
borderCrisis({
 id:'steppe_one', order:1, attacker:'QNR', defender:'QRS', state:316, gate:focus('QNR','N05'),
 title:['Первый поход · Степная буря', 'First campaign · Steppe Storm'],
 demand:['Нурик требует пограничную область 316 и зимнюю дорогу через неё. Уния может уступить землю или мобилизовать гарнизон.', 'Nurik demands border state 316 and its winter road. The Union can cede the land or mobilise its garrison.'],
 peace:['Уступить пограничную область', 'Cede the border state'],
 refused:['Уния отказалась. Курултай должен решить, стоит ли брать её рубеж силой.', 'The Union refused. The kurultai must decide whether to take the border by force.'],
 bonus:'steppe', defense:'watch'
})
borderCrisis({
 id:'steppe_two', order:2, attacker:'QNR', defender:'QAR', state:413, gate:flag('steppe_one_resolved') + ' ' + flag('steppe_ruse') + ' ' + no(flag('steppe_screen')),
 title:['Второй поход · Ложный след', 'Second campaign · False trail'],
 demand:['Пока послы Нурика отвлекали Мадияра, конница подошла к шахской границе. Нурик требует область 413 и право караванного прохода.', 'While Nurik’s envoys distracted Madiyar, the cavalry reached the Shah’s border. Nurik demands state 413 and caravan passage.'],
 peace:['Уступить шахскую заставу', 'Cede the Shah’s border post'],
 refused:['Шах не уступил. При затяжной войне можно предложить мир по старым границам.', 'The Shah held firm. If the war drags on, we can offer peace on the old border.'],
 bonus:'steppe', defense:'watch'
})
decision('steppe_ruse', ['QNR'], flag('steppe_one_resolved') + ' ' + focus('QNR','N08'), 'always = yes', 15,
 set('steppe_ruse') + ' ' + timeFlag('steppe_screen', 18) + ' if = { limit = { ' + alive('QMD') + ' } ' + call('QMD', 150) + ' }',
 ['Послать гонцов к Мадияру', 'Send envoys to Madiyar'],
 ['Послы создадут впечатление, что следующий поход направлен на Мадияра. Через 18 дней войска выйдут к шахской границе.', 'The envoys make it look as though Madiyar is the next target. After 18 days, the cavalry moves to the Shah’s border.'])
event(150, ['Письмо из степи', 'A letter from the steppe'], ['Нурик оскорбляет послов и велит готовиться к коннице. Военная разведка сомневается, что угроза адресована именно нам.', 'Nurik insults our envoys and warns us to prepare for his cavalry. Intelligence doubts we are his actual target.'], [
 option('Усилить пограничные посты', 'Reinforce the border posts', 'add_command_power = -10 ' + spirit('watch', 75), 45, 'command_power > 9'),
 option('Следить за караванами', 'Track the caravans', 'army_experience = 5', 55)
])
borderCrisis({
 id:'steppe_three', order:3, attacker:'QNR', defender:'QMK', state:302, gate:flag('steppe_two_resolved') + ' ' + flag('steppe_access'),
 title:['Третий поход · Львиная застава', 'Third campaign · The Lion’s Outpost'],
 demand:['Кочевники вышли через Унию к войскам Максима. Они требуют область 302 у львиного рубежа.', 'The nomads crossed the Union to reach Maxim’s border. They demand state 302 on the Lion’s frontier.'],
 peace:['Отдать львиную заставу', 'Cede the Lion’s Outpost'],
 refused:['Максим отказал. Дорога через земли Унии открыта для наступления.', 'Maxim refused. The road through the Union is open to our offensive.'],
 bonus:'steppe', defense:'watch', days:150
})
decision('request_passage', ['QNR'], flag('steppe_two_resolved'), alive('QRS') + ' ' + withPeace('QRS'), 15, call('QRS', 151),
 ['Попросить дорогу через Унию', 'Request passage through the Union'],
 ['Запросить военный доступ. При отказе придётся найти другой путь к границе Максима.', 'Request military access. If refused, find another route to Maxim’s border.'])
event(151, ['Проводники у границы', 'Guides at the border'],
 ['Нурик просит провести войска через Унию к Максимильянской империи. Доступ может открыть путь для войны у нашей границы.', 'Nurik requests military passage to the Maximilian Empire. It may open a war on our frontier.'], [
 option('Закрыть дорогу', 'Close the route', scope('QNR', set('steppe_passage_denied')), 30),
 option('Пропустить конницу', 'Let the cavalry pass', 'give_military_access = QNR ' + scope('QNR', set('steppe_access')), 70)
], {trigger: alive('QNR') + ' ' + withPeace('QNR')})
decision('alternate_passage', ['QNR'], flag('steppe_two_resolved') + ' ' + no(flag('steppe_access')), either('owns_state = 286', 'has_military_access_to = QRS', no(alive('QRS'))),
 15, set('steppe_access'),
 ['Подготовить обходной путь', 'Prepare an alternate route'],
 ['Если доступ уже есть или Уния распалась, штаб может подготовить выход к Максимильянской империи.', 'With existing access or the Union gone, the staff can prepare a route to the Maximilian Empire.'])
borderCrisis({
 id:'taiga_war', order:4, attacker:'QZK', defender:'QOT', state:211, gate:focus('QZK','Z41'),
 title:['Война у Горного зала', 'War of the Mountain Hall'],
 demand:['Захар требует передать перевал 211 и распустить местный караул. Ученики Ордена могут отступить или защищать старую клятву.', 'Zakhar demands Pass 211 and the dissolution of its guard. The Order can retreat or defend its old oath.'],
 peace:['Увести караул с перевала', 'Withdraw the pass guard'],
 refused:['Орден выставил караулы. Сибирские колонны готовы подняться к перевалу.', 'The Order manned the passes. The Siberian columns are ready to advance.'],
 bonus:'taiga', defense:'watch', days:180
})

idea('regency', ['Совет трёх братьев', 'Council of Three Brothers'], ['Братья делят контроль над гарнизонами и казной.', 'The brothers share control of the garrisons and the treasury.'], 'stability_factor = 0.08 political_power_factor = -0.07')
idea('supply_mission', ['Иностранная миссия', 'Foreign mission'], ['Поставки и инструкторы поддерживают избранную сторону конфликта.', 'Supplies and instructors support the chosen side.'], 'army_org_factor = 0.08')
idea('mutants', ['Мантовые батальоны', 'Manti battalions'], ['Мутанты выносливы, но их снабжение и гражданское производство осложнены.', 'Mutants are resilient, but cumbersome to supply and costly to civilian industry.'], 'army_attack_factor = 0.13 army_org_factor = 0.10 supply_consumption_factor = 0.12 production_speed_buildings_factor = -0.08')
idea('quarantine', ['Восстановление столицы', 'Capital recovery'], ['Опасную мастерскую закрыли и направили средства на восстановление.', 'The dangerous workshop was closed and resources diverted to recovery.'], 'industry_repair_factor = 0.20 stability_factor = 0.03')
idea('umbrella', ['Протокол Тинкера', 'Tinker Protocol'], ['Амбрелла открыла Давиду свои вычислительные лаборатории.', 'Umbrella has opened its computing labs to David.'], 'research_speed_factor = 0.12 production_factory_efficiency_gain_factor = 0.10')
idea('resistance', ['Открытые стандарты', 'Open standards'], ['Участники коалиции делятся деталями и развивают свои лаборатории.', 'Coalition members share components and develop their own labs.'], 'research_speed_factor = 0.06 production_speed_arms_factory_factor = 0.08')
idea('dojo', ['Штаб Ордена', 'Order staff'], ['Совместная подготовка повышает организованность частей.', 'Joint training improves unit organisation.'], 'army_org_factor = 0.06 experience_gain_army_factor = 0.10')
idea('crown', ['Тёмный лорд', 'Dark Lord'], ['Максим объединяет горные гарнизоны и имперскую гвардию.', 'Maxim unites the mountain garrisons and the Imperial Guard.'], 'army_org_factor = 0.08 army_defence_factor = 0.07')

assert.equal(owners.get(457),'QIM')
decision('brothers', ['QIM'], either(focus('QIM','I02'), focus('QIM','I49')), 'has_civil_war = no controls_state = 457 ' + owned('QIM',457),
 20, call('QIM', 200), ['Созвать братьев у компьютера', 'Call the brothers to the computer'],
 ['Егор и Руслан требуют долю власти. Сохранить совет или силой лишить соперников доступа к казне.', 'Yegor and Ruslan demand a share of power. Keep the council or forcibly cut rivals out of the treasury.'])
event(200, ['Война за первую смену', 'War for the first shift'], ['Егор привёл гарнизон, Руслан принёс список сторонников. Имран ещё может сохранить мир, если согласится делить решения с братьями.', 'Yegor brought the garrison. Ruslan has a list of supporters. Imran can still keep the peace by sharing decisions with his brothers.'], [
 option('Оставить братьям право голоса', 'Let the brothers vote', spirit('regency', 365), 65),
 option('Отобрать ключи у обоих', 'Take both sets of keys', set('brother_war') +
   ' start_civil_war = { ideology = democratic size = 0.30 states = { 457 } } ' +
   call('QDV', 201, 3) + ' ' + call('QDN', 202, 3),
   35, 'has_civil_war = no controls_state = 457 ' + owned('QIM',457) + ' ' + no('has_government = democratic') + ' ' + no('capital_scope = { state = 457 }'))
])
for (const [tag, id] of [['QDV',201],['QDN',202]]) {
  const rebel = 'original_tag = QIM NOT = { tag = QIM } has_war_with = QIM'
  event(id, ['Война по ту сторону залива', 'War across the bay'], ['Орумбаевские братья раскололись. Можно снабжать Имрана, помочь его противникам или сохранить нейтралитет.', 'The Orumbayev brothers have split. Supply Imran, aid his rivals, or stay neutral.'], [
   option('Сохранить нейтралитет', 'Remain neutral', 'add_stability = 0.01', 30),
   option('Отправить Имрану припасы', 'Send supplies to Imran', guns(-350) + ' ' + scope('QIM',guns(350) + ' ' + spirit('supply_mission',140)), tag==='QDV'?55:20, 'has_equipment = { infantry_equipment > 349 }'),
   option('Поддержать противников Имрана', 'Back Imran’s rivals', guns(-350) + ' random_country = { limit = { ' + rebel +
     ' } ' + guns(350) + ' ' + spirit('supply_mission',140) + ' }', tag==='QDN'?50:15,
     'has_equipment = { infantry_equipment > 349 } any_country = { ' + rebel + ' }')
  ], {trigger:'QIM = { exists = yes has_civil_war = yes }'})
}
decision('crown_offer', ['QOT'], focus('QOT','T02'), 'is_subject = no ' + scope('QMK','exists = yes is_subject = no has_war = no is_in_faction = no') + ' ' + withPeace('QMK'),
 25, call('QMK',210), ['Предложить Максиму пустое кимоно', 'Offer Maxim the vacant kimono'],
 ['За сан Тёмного лорда Максим должен передать свою империю под власть Ордена.', 'To become Dark Lord, Maxim must place his empire under the Order.'])
event(210, ['Кому достанется кимоно?', 'Who inherits the kimono?'], ['Орден признает Максима своим Тёмным лордом, если имперский двор согласится подчиниться Вратам Тени.', 'The Order will recognise Maxim as Dark Lord if his imperial court submits to the Shadow Gate.'], [
 option('Корона не подчиняется залу', 'The Crown bows to no hall', spirit('watch',180) + ' ' + call('QOT',211),65),
 option('Принять кимоно', 'Accept the kimono',
   'set_cosmetic_tag = PACT_ORDER_CROWN ' + scope('QOT',
   'puppet = QMK set_cosmetic_tag = PACT_DARK_ORDER QOT_pact_dark_maxim = { ' +
    'add_country_leader_role = { promote_leader = yes country_leader = { ideology = pact_government_qot expire = "1965.1.1.1" } } } ' + spirit('crown')) +
    ' if = { limit = { ' + alive('QAD') + ' } ' + call('QAD',212) + ' }',
   35, 'is_subject = no has_war = no is_in_faction = no ' + scope('QOT','exists = yes is_subject = no'))
], {trigger: alive('QOT') + ' ' + withPeace('QOT')})
event(211, ['Кимоно остаётся пустым', 'The kimono stays vacant'], ['Максим сохранил независимость. Ордену придётся опираться на собственный сенат и караулы.', 'Maxim kept his independence. The Order must rely on its own senate and guards.'], [
 option('Созвать сенат', 'Convene the senate', spirit('watch',180))
])
event(212, ['Орден за старой границей', 'The Order beyond the old border'], ['Максим стал Тёмным лордом, а его империя подчинилась Ордену. У Адама есть повод расширить влияние или обезопасить собственную границу.', 'Maxim became Dark Lord and his empire submitted to the Order. Adam can expand his influence or secure his own border.'], [
 option('Укрепить границу', 'Secure the frontier', spirit('watch',180), 60),
 option('Потребовать передать Львиный рубеж', 'Press a claim on the Lion’s frontier', 'add_state_claim = 302 add_war_support = 0.05', 40, owned('QMK',302))
])
function join(leader, member, title) {
  return scope(leader, 'if = { limit = { is_in_faction = no } create_faction = ' + title + ' } add_to_faction = ' + member)
}
label(key('new_order_faction'), 'Новый орден тхэквондистов', 'New Taekwondo Order')
decision('swear', ['QMD'], focus('QMD','M02') + ' ' + no(flag('split_started')), alive('QOT') + ' is_subject = no is_in_faction = no ' + withPeace('QOT'), 20,
 set('split_started') + ' ' + call('QOT',220),
 ['Вернуться под старую клятву', 'Return to the old oath'],
 ['Предложить Ордену совместное командование. Старшие ученики могут отказать.', 'Propose a joint command to the Order. Its senior disciples can refuse.'])
event(220, ['Мадияр у дверей', 'Madiyar at the door'], ['Мадияр готов вернуться и делить с Орденом штаб. Его возвращение усилит горные гарнизоны.', 'Madiyar is willing to return and share a staff with the Order. His return will strengthen the mountain garrisons.'], [
 option('Зал закрыт', 'The hall is closed', scope('QMD',set('oath_rejected')), 35),
 option('Принять присягу', 'Accept the oath', join('QOT','QMD','pact_crisis_old_order_faction') + ' ' + spirit('dojo') + ' ' + scope('QMD',spirit('dojo') + ' ' + set('old_order')), 65,
   'is_subject = no ' + scope('QMD','exists = yes is_subject = no is_in_faction = no'))
], {trigger: alive('QMD') + ' ' + withPeace('QMD') + ' ' + either('is_in_faction = no','is_faction_leader = yes')})
label(key('old_order_faction'), 'Старая клятва', 'The Old Oath')
decision('new_order', ['QMD'], either(focus('QMD','M05'),flag('oath_rejected')) + ' ' + no(flag('old_order')),
 'is_subject = no is_in_faction = no ' + scope('QAR','exists = yes is_subject = no is_in_faction = no') + ' ' + withPeace('QAR'), 25,
 call('QAR',221), ['Предложить Арману новый Орден', 'Offer Arman a new Order'],
 ['Предложить Арману совместный штаб. Если он согласится, оба государства войдут в новый альянс.', 'Offer Arman a joint staff. If he accepts, both countries join a new alliance.'])
event(221, ['Клятва без старого сената', 'An oath without the old senate'], ['Мадияр приглашает Армана создать свой Орден. Горы ответят на раскол мобилизацией караулов.', 'Madiyar asks Arman to found a new Order. The mountain halls will answer the split by mobilising their guards.'], [
 option('Сохранить самостоятельность', 'Remain independent', spirit('watch',150), 30),
 option('Открыть новый зал', 'Open the new hall', join('QMD','QAR',key('new_order_faction')) + ' ' + spirit('dojo') + ' ' + scope('QMD',spirit('dojo') + ' ' + set('new_order')) +
 ' if = { limit = { ' + alive('QOT') + ' } ' + call('QOT',222) + ' }',70,
 'is_subject = no is_in_faction = no ' + scope('QMD','exists = yes is_subject = no is_in_faction = no'))
], {trigger: alive('QMD') + ' ' + withPeace('QMD')})
event(222, ['Два ордена', 'Two Orders'], ['Арман и Мадияр открыли новый зал. Совет решает, признавать ли раскол.', 'Arman and Madiyar have opened a new hall. The council must decide whether to recognise the split.'], [
 option('Охранять проходы', 'Guard the passes', spirit('watch',210), 55),
 option('Начать переговоры', 'Open talks', truce('QMD',180) + ' ' + truce('QAR',180), 45, withPeace('QMD') + ' ' + withPeace('QAR'))
])
decision('laboratory', ['QMD'], focus('QMD','M27'), 'has_civil_war = no', 30, call('QMD',230),
 ['Испытать государственную мантоварку', 'Test the State Manti Lab'],
 ['Авария в столичной лаборатории поставит Мадияра перед выбором между карантином и мобилизацией мутантов.', 'An accident at the capital lab will force Madiyar to choose between quarantine and mutant mobilisation.'])
event(230, ['Авария в мантовой лаборатории', 'The Manti Lab accident'], ['Из столицы приходят сообщения о первых мутантах. Мадияр сохранил разум. Военные требуют поставить новые батальоны на довольствие, а городские власти просят закрыть лабораторию.', 'The first mutants have appeared in the capital. Madiyar kept his mind. The army wants to enlist the new battalions while the city wants the lab closed.'], [
 option('Закрыть лабораторию и помочь столице', 'Close the lab and aid the capital', spirit('quarantine',210),60),
 option('Мобилизовать мантовые батальоны', 'Mobilise the Manti Battalions', 'set_cosmetic_tag = PACT_MANTI ' + set('mutant_rule') + ' add_stability = -0.12 ' +
   spirit('mutants') + ' ' + guns(600) + ' add_manpower = 6000 ' + (call('QAD',231)),40)
])
event(231, ['Эхо мантовой аварии', 'Echoes of the Manti accident'], ['Мадияр объявил о создании мантовых батальонов и обращается к войскам на западной границе. Адам может укрепить рубеж или попытаться договориться о ненападении.', 'Madiyar has announced his Manti Battalions and addressed the troops on his western frontier. Adam can prepare defences or offer a truce.'], [
 option('Укрепить рубеж', 'Secure the frontier', spirit('watch',180),65),
 option('Предложить гарантию ненападения', 'Offer a nonaggression guarantee', call('QMD',232),35,withPeace('QMD'))
], {trigger: alive('QMD')})
event(232, ['Гарантия с запада', 'Guarantee from the west'], ['Адам предлагает на полгода заморозить споры после мантовой аварии.', 'Adam offers to freeze disputes for six months after the Manti accident.'], [
 option('Принять', 'Accept', truce('QAD',180),65,withPeace('QAD')),
 option('Сохранить свободу действий', 'Keep our options open', 'add_war_support = 0.02',35)
], {trigger:alive('QAD')})

label(key('league'), 'Коалиция открытых стандартов', 'Open Standards Coalition')
decision('umbrella_contract', ['QDV'], focus('QDV','P40'), alive('QAB') + ' ' + withPeace('QAB') + ' ' + scope('QAB','has_war = no'),
 40, call('QAB',240), ['Запустить протокол Тинкера', 'Launch the Tinker Protocol'],
 ['Запросить доступ к вычислительным центрам Амбреллы. В случае согласия соперники обсудят создание коалиции.', 'Request access to Umbrella’s computing centres. If it agrees, rivals will discuss forming a coalition.'])
event(240, ['Договор под алым зонтом', 'Contract under the scarlet umbrella'], ['Давид предлагает совместные лаборатории и военные гарантии. Дирекция решает, делиться ли своими разработками.', 'David offers joint laboratories and military guarantees. The board decides whether to share its research.'], [
 option('Оставить архив закрытым', 'Keep the archive sealed', spirit('watch',180),25),
 option('Открыть вычислительные центры', 'Open the computing centres',
   'give_guarantee = QDV ' + scope('QDV',set('umbrella_rise') + ' give_guarantee = QAB ' + spirit('umbrella',730)) +
   ' ' + spirit('umbrella',365) + ' if = { limit = { ' + alive('QDN') + ' } ' + call('QDN',241,5) + ' }',75)
], {trigger: alive('QDV') + ' ' + withPeace('QDV')})
event(241, ['Ответ на протокол Тинкера', 'The reply to the Tinker Protocol'], ['Амбрелла передала Давиду доступ к своим технологиям. Даниял может учредить коалицию и пригласить Имрана, Мадияра и Захара.', 'Umbrella gave David access to its technology. Daniyal can found a coalition and invite Imran, Madiyar and Zakhar.'], [
 option('Сохранить нейтралитет', 'Remain neutral', spirit('watch',180),30),
 option('Организовать коалицию', 'Organise the coalition',
   set('league_leader') + ' if = { limit = { is_in_faction = no } create_faction = ' + key('league') + ' } ' + spirit('resistance',365) +
   ' ' + [['QIM',242],['QMD',243],['QZK',244]].map(([tag,id]) => 'if = { limit = { ' + alive(tag) + ' } ' + call(tag,id,3) + ' }').join(' '),70,
   'is_subject = no ' + either('is_in_faction = no','is_faction_leader = yes'))
], {trigger: alive('QDV')})
for(const [tag,id] of [['QIM',242],['QMD',243],['QZK',244]]) {
 event(id, ['Приглашение к открытым стандартам', 'Invitation to Open Standards'], ['Даниял предлагает взаимную оборону и обмен промышленными разработками. Страны, у которых уже есть союз, могут выбрать научное сотрудничество.', 'Daniyal proposes mutual defence and shared industrial research. Countries already in an alliance can choose scientific cooperation.'], [
  option('Остаться в стороне', 'Stay out', 'add_stability = 0.01',25),
  option('Вступить в оборонительный альянс', 'Join the defensive alliance', join('QDN',tag,key('league')) + ' ' + spirit('resistance',365),65,
    'is_subject = no is_in_faction = no ' + withPeace('QDN') + ' ' + scope('QDN','is_faction_leader = yes')),
  option('Подписать научное соглашение', 'Sign a research agreement', spirit('resistance',180) + ' ' + scope('QDN',stock('support_equipment',30)),35,
    withPeace('QDN'))
 ], {trigger: scope('QDN','exists = yes ' + flag('league_leader'))})
}

function verifyScript(file, text) {
  let depth = 0
  for (const ch of text.replace(/"(?:[^"\\]|\\.)*"/g, '""').replace(/#[^\n]*/g, '')) {
    if (ch === '{') depth++
    if (ch === '}') assert(--depth >= 0, file)
  }
  assert.equal(depth, 0, file)
  for (const match of text.matchAll(/country_event\s*=\s*\{\s*id\s*=\s*pact_crisis\.(\d+)/g)) {
    assert(eventIds.has(Number(match[1])), match[0])
  }
}
const files = new Map([
 ['events/pact_crises.txt', 'add_namespace = ' + prefix + '\n\n' + events.join('\n\n') + '\n'],
 ['common/decisions/pact_crises.txt', key('category') + ' = {\n' + decisions.join('\n\n') + '\n}\n'],
 ['common/decisions/categories/pact_crises.txt', key('category') + ' = {\n icon = generic_political_actions\n priority = 80\n visible = { OR = { ' +
    ['QAD','QDN','QIM','QNR','QZK','QOT','QMD','QDV'].map(tag => 'tag = ' + tag).join(' ') + ' } }\n}\n'],
 ['common/ideas/pact_crises.txt', 'ideas = {\n country = {\n' + ideas.join('\n') + '\n }\n}\n'],
 ['common/characters/pact_crises.txt', 'characters = {\n QOT_pact_dark_maxim = {\n  name = QOT_pact_dark_maxim\n  portraits = { civilian = { large = "GFX_PACT_portrait_QMK" } }\n }\n}\n']
])
const orderHistory = fs.readdirSync(path.join(mod,'history/countries')).find(file => /^QOT .*\.txt$/.test(file))
assert(orderHistory, 'Order country history')
const historyFile = 'history/countries/' + orderHistory
const history = read(historyFile)
const recruit = 'recruit_character = QOT_pact_dark_maxim'
if (!history.includes(recruit)) files.set(historyFile, history.trimEnd() + '\n' + recruit + '\n')
described(key('category'), 'Мировые кризисы', 'World Crises',
 'Межгосударственные требования, гражданские войны и союзы. Новые решения открываются после соответствующих фокусов.', 'International demands, civil wars and alliances. Decisions unlock after the relevant focuses.')
label('QOT_pact_dark_maxim','Максим, Тёмный лорд','Maxim, Dark Lord')
for (const [tag,ru,en,ruAdj,enAdj] of [
 ['PACT_DARK_ORDER','Орден Тёмного лорда','Order of the Dark Lord','Орденск.','Order'],
 ['PACT_ORDER_CROWN','Империя под клятвой','Empire Under Oath','Имперск.','Imperial'],
 ['PACT_MANTI','Мантовое Государство Мадияра','Madiyar’s Manti State','Мантов.','Manti']
]) {
 for (const suffix of ['', '_def', ...['neutrality','communism','fascism','democratic'].flatMap(ideology=>['_'+ideology,'_'+ideology+'_DEF'])]) label(tag+suffix,ru,en)
 for (const suffix of ['_adj', ...['neutrality','communism','fascism','democratic'].map(ideology=>'_'+ideology+'_ADJ')]) label(tag+suffix,ruAdj,enAdj)
}
for (const [i, lang] of ['russian','english'].entries()) {
 const l = ['\ufeffl_' + lang + ':', ...Array.from(local, ([id,pair]) => ' ' + id + ':0 "' + pair[i].replace(/"/g, "'") + '"'), '']
 const file = 'localisation/' + lang + '/pact_crises_l_' + lang + '.yml'
 files.set(file, l.join('\n'))
}
function flagArt(width,height,design) {
  const b = Buffer.alloc(18 + width * height * 3)
  b[2] = 2
  b.writeUInt16LE(width,12)
  b.writeUInt16LE(height,14)
  b[16] = 24
  for (let row=0; row<height; row++) for (let col=0; col<width; col++) {
    const x=(col+.5)/width, y=1-(row+.5)/height, dx=x-.5, dy=y-.5
    const dark=design===0?[27,24,38]:design===1?[31,45,71]:[40,63,44]
    const light=design===0?[197,159,86]:design===1?[221,180,97]:[249,215,127]
    const bright=design===2?[82,118,53]:[113,36,56]
    let rgb = Math.abs(dy)>.34 ? dark : bright
    if(Math.abs(Math.abs(dy)-.34)<.026)rgb=light
    if(Math.abs(dx)*1.35+Math.abs(dy)<.29)rgb=dark
    if(Math.abs(dx)*1.35+Math.abs(dy)<.245&&Math.abs(dx)*1.35+Math.abs(dy)>.194)rgb=light
    if(design===2 ? Math.hypot(dx*1.35,dy+.025)<.102 : (Math.abs(dx)<.03||Math.abs(dy+.016)<.027)&&Math.abs(dx)*1.35+Math.abs(dy)<.17)rgb=light
    const i=18+3*(row*width+col)
    b[i]=rgb[2]; b[i+1]=rgb[1]; b[i+2]=rgb[0]
  }
  return b
}
for(const [design,tag] of ['PACT_DARK_ORDER','PACT_ORDER_CROWN','PACT_MANTI'].entries()){
 for(const [folder,width,height] of [['',82,52],['medium/',41,26],['small/',10,7]]) {
  files.set('gfx/flags/'+folder+tag+'.tga', flagArt(width,height,design))
 }
}
for (const [file, text] of files) if (file.endsWith('.txt')) verifyScript(file,text)
for (const [file, data] of files) {
  const dest = path.join(mod,file)
  fs.mkdirSync(path.dirname(dest),{recursive:true})
  fs.writeFileSync(dest,data)
}
console.log(JSON.stringify({decisions:decisions.length,events:events.length,ideas:ideas.length,files:files.size}))
