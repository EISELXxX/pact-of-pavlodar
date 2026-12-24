const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const rosters = require('./pact-start-rosters.cjs')
const { countries } = require('./scenic-user/countries.json')

const industryTypes = ['industrial_complex', 'arms_factory', 'dockyard']
const industrialPorts = {
  QDN: 'Кантонские Верфи', QAD: 'Верфи Четвёртого Флота', QIM: 'Порт Трёх Братьев',
  QMK: 'Львиные Верфи', QAR: 'Шахская Гавань', QZK: 'Ледяные Верфи', QMD: 'Морской Доджан',
  QDV: 'Восточные Стапели', QAB: 'Белый Док', QTS: 'Пристань Академии', QLP: 'Грантовые Верфи',
}
const technologyByUnit = {
  engineer: 'tech_engineers', recon: 'tech_recon', artillery: 'gw_artillery',
  motorized: 'motorised_infantry', marine: 'marines', mountaineers: 'tech_mountaineers',
}
const relations = [
  ['adam_maxim_treaty', 45, 'Максимильянский договор', 'Maximilian Treaty', [['QAD', 'QMK']]],
  ['naval_rivalry', -55, 'Соперничество за море', 'Naval rivalry', [['QAD', 'QDN']]],
  ['three_houses_dispute', -30, 'Спор о портах Трёх домов', 'Dispute over the Three Houses ports', [['QDN', 'QIM']]],
  ['order_break', -65, 'Нарушенные клятвы Ордена', 'Broken vows of the Order', [['QAR', 'QOT']]],
  ['strained_border', -28, 'Напряжение на границе', 'Border tensions', [['QAR', 'QMK'], ['QNR', 'QRS'], ['QZK', 'QNR']]],
  ['old_grievances', -42, 'Старые обиды', 'Old grievances', [['QAR', 'QIM'], ['QAR', 'QMD'], ['QDN', 'QAR']]],
  ['refused_the_order', -50, 'Отказ служить Ордену', 'Refusal to serve the Order', [['QDN', 'QOT']]],
  ['order_candidates', 25, 'Кандидат на Пустой Престол', 'Candidate for the Empty Throne', [['QOT', 'QMK']]],
  ['contested_legacy', -24, 'Спорное наследие доджанов', 'Disputed legacy of the dojangs', [['QMD', 'QOT']]],
  ['taiga_order_conflict', -62, 'Таёжный конфликт с Орденом', 'Taiga conflict with the Order', [['QZK', 'QOT']]],
  ['former_partners', 12, 'Память о старом союзе', 'Memory of the old alliance', [['QZK', 'QDN'], ['QZK', 'QIM']]],
  ['umbrella_pact', 55, 'Протокол взаимной защиты', 'Mutual protection protocol', [['QDV', 'QAB']]],
  ['umbrella_caution', -12, 'Осторожность перед Амбреллой', 'Caution towards Umbrella', [['QDN', 'QAB']]],
]
const guarantees = { QMK: 'QAD', QDV: 'QAB' }
const ships = {
  destroyer: {
    mtg: 'ship_hull_light_1', legacy: 'destroyer_1',
    mtgTech: 'early_ship_hull_light', legacyTech: 'early_destroyer',
    modules: {
      fixed_ship_battery_slot: 'ship_light_battery_1',
      fixed_ship_engine_slot: 'light_ship_engine_1',
      fixed_ship_torpedo_slot: 'ship_torpedo_1',
      rear_1_custom_slot: 'ship_depth_charge_1',
    },
  },
  submarine: {
    mtg: 'ship_hull_submarine_1', legacy: 'submarine_1',
    mtgTech: 'early_ship_hull_submarine', legacyTech: 'early_submarine',
    modules: {
      fixed_ship_torpedo_slot: 'ship_torpedo_sub_1',
      fixed_ship_engine_slot: 'sub_ship_engine_1',
    },
  },
}

function readStates(mod) {
  const dir = path.join(mod, 'history/states')
  return fs.readdirSync(dir).filter(file => /\.txt$/.test(file)).map(file => {
    const text = fs.readFileSync(path.join(dir, file), 'utf8')
    const id = Number(text.match(/\bid = (\d+)/)?.[1])
    const owner = text.match(/\bowner = (\w+)/)?.[1]
    const provinces = text.match(/\bprovinces = \{([^}]+)}/)?.[1].trim().split(/\s+/).map(Number)
    const ports = new Map([...text.matchAll(/(\d+)\s*=\s*\{\s*naval_base\s*=\s*(\d+)/g)]
      .map(([, province, level]) => [+province, +level]))
    assert(id && rosters[owner] && provinces?.length, file)
    return { id, owner, provinces, ports, file, text, locations: [] }
  })
}

function settlementWeight(location) {
  if (location.role === 'capital') return 55
  return 3 + (location.role === 'port' ? 4 : 0) + location.points * 1.3
}

function populate(states, total) {
  const weights = states.map(state => {
    const rural = Math.pow(state.provinces.length, 0.75) * 1.8
    return rural + state.locations.reduce((sum, city) => sum + settlementWeight(city), 0)
  })
  const sum = weights.reduce((totalWeight, weight) => totalWeight + weight, 0)
  const quotas = states.map((state, index) => {
    const exact = (total / 100 - states.length * 30) * weights[index] / sum + 30
    return { state, population: Math.floor(exact), remainder: exact % 1 }
  })
  const remaining = total / 100 - quotas.reduce((subtotal, quota) => subtotal + quota.population, 0)
  quotas.sort((left, right) => right.remainder - left.remainder || left.state.id - right.state.id)
  quotas.forEach(({ state, population }, index) => { state.population = (population + Number(index < remaining)) * 100 })
  assert.equal(states.reduce((subtotal, state) => subtotal + state.population, 0), total)
}

function placeIndustry(states, country, roster) {
  const capital = states.find(state => state.id === country.locations[0].state)
  assert.equal(country.locations[0].role, 'capital', country.tag)
  const urban = states.filter(state => state.locations.length && state !== capital)
    .sort((left, right) => right.population - left.population || left.id - right.id)
  const naval = country.locations.find(city => city.name === industrialPorts[country.tag])
  const port = states.find(state => state.id === naval?.state)
  assert(!roster.industry[2] || port?.ports.has(naval.province), 'Dockyard must have its own port for ' + country.tag)
  for (const state of states) state.industry = [0, 0, 0]

  capital.industry[0] = 2
  capital.industry[1] = 1
  for (let index = 0; index < roster.industry[0] - 2; index++) {
    urban[index % (country.tag === 'QAB' ? 3 : 5)].industry[0]++
  }
  for (let index = 0; index < roster.industry[1] - 1; index++) {
    urban[(index + 1) % 4].industry[1]++
  }
  if (port) {
    port.industry[2] = Math.min(2, roster.industry[2])
    if (roster.industry[2] > 2) {
      const secondary = [capital, ...urban].find(state => state !== port && state.ports.size)
      assert(secondary, 'Second naval yard for ' + country.tag)
      secondary.industry[2] = roster.industry[2] - port.industry[2]
    }
  }
  assert.deepEqual(industryTypes.map((_, index) =>
    states.reduce((sum, state) => sum + state.industry[index], 0)), roster.industry)
}

function stateFile(state) {
  const newIndustry = industryTypes.flatMap((key, index) =>
    state.industry[index] ? [key + ' = ' + state.industry[index]] : [])
  const slots = state.industry.reduce((sum, factories) => sum + factories, 0)
  const category = state.text.match(/state_category = (\w+)/)?.[1]
  assert(['rural', 'town', 'city', 'large_town', 'large_city'].includes(category), state.file)
  const nextCategory = category === 'city' || slots > 5 || state.population >= 2_700_000 ? 'city' :
    slots > 4 || state.population >= 1_600_000 ? 'large_town' :
    category === 'town' || slots > 2 || state.population >= 750_000 ? 'town' : category
  let content = state.text.replace(/\bmanpower = \d+/, 'manpower = ' + state.population)
    .replace(/\bstate_category = \w+/, 'state_category = ' + nextCategory)
    .replace(/^ +(?:industrial_complex|arms_factory|dockyard) = \d+(?: arms_factory = \d+)?\r?\n/gm, '')
    .replace(/^ +buildings = \{ (?:(?:industrial_complex|arms_factory|dockyard) = \d+ )+}\r?\n/gm, '')
  assert(!industryTypes.some(type => new RegExp('\\b' + type + '\\s*=').test(content)), state.file)
  if (newIndustry.length) {
    if (/\bbuildings = \{/.test(content)) {
      content = content.replace(/\bbuildings = \{/, 'buildings = {\n            ' + newIndustry.join('\n            '))
    } else {
      assert(content.includes('history = {'), state.file)
      content = content.replace('history = {', 'history = {\n        buildings = { ' + newIndustry.join(' ') + ' }')
    }
  }
  return content
}

function battalionRows(template) {
  return Array.from({ length: template.battalions }, (_, index) =>
    template.type + ' = { x = ' + Math.floor(index / 3) + ' y = ' + index % 3 + ' }')
}

const quoted = value => JSON.stringify(value)

function landOob(country, roster, nameGroups, russian, english) {
  const { tag, locations } = country
  const capital = locations[0]
  const inland = locations.filter(city => city.role !== 'capital' && city.role !== 'port')
  const ports = locations.filter(city => city.role === 'port')
  const armyCentres = [capital, ...inland, ...ports]
  const coastalCentres = [...ports, capital, ...inland]
  const marineCount = roster.divisions.filter(template => template.type === 'marine')
    .reduce((count, template) => count + template.deployed, 0)
  const marinePorts = new Set(ports.slice(0, marineCount).map(city => city.province))
  const occupied = new Set()
  const templates = []
  const units = []
  roster.divisions.forEach((template, index) => {
    const group = tag + '_PACT_START_' + (index + 1)
    const locKey = group.toLowerCase() + '_names'
    russian[locKey] = template.name
    english[locKey] = template.name
    nameGroups.push(group + ' = {\n name = ' + quoted(locKey) +
      '\n for_countries = { ' + tag + ' }\n can_use = { always = yes }' +
      '\n division_types = { ' + quoted(template.type) + ' }' +
      '\n fallback_name = ' + quoted('%d-я · ' + template.name) + '\n ordered = {\n' +
      Array.from({ length: template.deployed }, (_, i) =>
        '  ' + (i + 1) + ' = { ' + quoted('%d-я · ' + template.name) + ' }').join('\n') + '\n }\n}')
    templates.push('division_template = {\n name = ' + quoted(template.name) +
      '\n division_names_group = ' + group + '\n regiments = {\n  ' + battalionRows(template).join('\n  ') + '\n }' +
      (template.support.length ? '\n support = { ' + template.support.map((company, slot) =>
        company + ' = { x = 0 y = ' + slot + ' }').join(' ') + ' }' : '') + '\n}')
    for (let i = 0; i < template.deployed; i++) {
      const centres = template.type === 'marine' || (index === 2 && template.type === 'infantry') ?
        coastalCentres : armyCentres
      const location = centres.find(city => !occupied.has(city.province) &&
        (template.type === 'marine' || !marinePorts.has(city.province)))
      assert(location, tag + ' has no free deployment location for ' + template.name)
      occupied.add(location.province)
      const training = tag === 'QZK' && index === 0 || tag === 'QNR' && index === 0 ||
        tag === 'QOT' && index === 1 ? 0.30 : index === 1 ? 0.22 : 0.15
      units.push(' division = {\n  division_name = { is_name_ordered = yes name_order = ' + (i + 1) + ' }' +
        '\n  location = ' + location.province + '\n  division_template = ' + quoted(template.name) +
        '\n  start_experience_factor = ' + training + '\n  start_equipment_factor = 1.0\n }')
    }
  })
  const production = ['infantry_equipment_0']
  const technologies = new Set(roster.divisions.flatMap(template => [template.type, ...template.support]))
  if (roster.industry[1] >= 3 && technologies.has('artillery')) production.push('artillery_equipment_1')
  if (roster.industry[1] >= 5 && technologies.has('motorized')) production.push('motorized_equipment_1')
  if (roster.industry[1] >= 5) production.push('support_equipment_1')
  const lines = production.map((type, index) =>
    ' add_equipment_production = { equipment = { type = ' + type + ' creator = ' + tag + ' }' +
    ' requested_factories = ' + (index === 0 ? roster.industry[1] - production.length + 1 : 1) +
    ' progress = 0.20 efficiency = 40 }')
  return templates.join('\n\n') + '\n\nunits = {\n' + units.join('\n') +
    '\n}\n\ninstant_effect = {\n' + lines.join('\n') + '\n}\n'
}

function navy(country, roster, states, save) {
  const { tag } = country
  const { name, ports, destroyers, submarines } = roster.fleet
  const bases = ports.map(port => {
    const location = country.locations.find(city => city.role === 'port' && city.name === port)
    assert(location && states.get(location.state).ports.has(location.province), tag + ' naval base: ' + port)
    return location.province
  })
  const groups = [{ type: 'destroyer', names: destroyers }]
  if (submarines.length) groups.push({ type: 'submarine', names: submarines })

  const className = names => 'Тип «' + names[0] + '»'
  for (const version of ['mtg', 'legacy']) {
    const fleets = new Map()
    groups.forEach(({ type, names }, index) => {
      const base = bases[index % bases.length]
      const task = type === 'submarine' ? 'Подводный дивизион' : 'Дозорная эскадра'
      const oob = names.map(ship => '   ship = { name = ' + quoted(ship) + ' definition = ' + type +
        ' equipment = { ' + ships[type][version] + ' = { amount = 1 owner = ' + tag +
        (version === 'mtg' ? ' version_name = ' + quoted(className(names)) : '') + ' } } }')
      const tasks = fleets.get(base) ?? []
      tasks.push('  task_force = {\n   name = ' + quoted(task + ' «' + names[0] + '»') +
        '\n   location = ' + base + '\n' + oob.join('\n') + '\n  }')
      fleets.set(base, tasks)
    })
    const content = [...fleets].map(([base, tasks], index) => ' fleet = {\n  name = ' +
      quoted(index === 0 ? name : name + ' · подводные силы') + '\n  naval_base = ' + base + '\n' +
      tasks.join('\n') + '\n }')
    save('history/units/' + tag + '_pact_navy_' + version + '.txt', 'units = {\n' + content.join('\n') + '\n}\n')
  }
  const setup = version => ' set_technology = { ' + groups.map(({ type }) => ships[type][version + 'Tech'] + ' = 1').join(' ') + ' }'
  const variants = groups.map(({ type, names }) => ' create_equipment_variant = {\n  name = ' +
    quoted(className(names)) + '\n  type = ' + ships[type].mtg + '\n  parent_version = 0\n  modules = { ' +
    Object.entries(ships[type].modules).map(([slot, item]) => slot + ' = ' + item).join(' ') + ' }\n }')
  return ['if = {', ' limit = { has_dlc = "Man the Guns" }', setup('mtg'), ...variants,
    ' set_naval_oob = "' + tag + '_pact_navy_mtg"', ' else = {', setup('legacy'),
    '  set_naval_oob = "' + tag + '_pact_navy_legacy"', ' }', '}'].join('\n')
}

function campaignHistory(content, tag, roster, navalSetup) {
  const between = (key, value) => {
    const line = new RegExp('^' + key + ' = .*$', 'm')
    assert(line.test(content), tag + ' missing ' + key)
    content = content.replace(line, () => key + ' = ' + value)
  }
  const keys = roster.divisions.flatMap(({ type, support }) => [type, ...support])
  const technology = new Set(['infantry_weapons', 'tech_support', 'electronic_mechanical_engineering',
    ...keys.map(key => technologyByUnit[key]).filter(Boolean)])
  if (tag === 'QDV') ['mechanical_computing', 'construction1', 'basic_machine_tools'].forEach(key => technology.add(key))
  if (tag === 'QZK' || tag === 'QMD') technology.add('basic_machine_tools')
  if (tag === 'QIM' || tag === 'QTS' || tag === 'QAB') technology.add('mechanical_computing')
  between('oob', quoted(tag + '_test'))
  between('set_technology', '{ ' + [...technology].map(key => key + ' = 1').join(' ') + ' }')
  between('set_stability', roster.stability)
  between('set_war_support', roster.warSupport)
  between('set_convoys', roster.convoys)
  // Replace a previously compiled block when rebuilding the active campaign.
  content = content.replace(/\r?\n# BEGIN PACT CAMPAIGN START[\s\S]*?# END PACT CAMPAIGN START\r?\n/, '\n')
  assert(!/^set_research_slots\s*=/m.test(content), tag + ' already specifies research slots')
  const reserves = [['infantry_equipment', roster.divisions.reduce((total, unit) => total + unit.deployed, 0) * 105],
    ['support_equipment', 75 + roster.industry[1] * 15]]
  if (technology.has('gw_artillery')) reserves.push(['artillery_equipment', 40 + roster.industry[1] * 8])
  if (technology.has('motorised_infantry')) reserves.push(['motorized_equipment', 65 + roster.industry[1] * 12])
  const diplomacy = []
  for (const [key, , , , pairs] of relations) {
    for (const [a, b] of pairs) {
      const target = tag === a ? b : tag === b ? a : null
      if (target) diplomacy.push('add_opinion_modifier = { target = ' + target + ' modifier = pact_start_' + key + ' }')
    }
  }
  return content.trimEnd() + '\n\n# BEGIN PACT CAMPAIGN START\n' + [
    'set_research_slots = ' + roster.research,
    ...reserves.map(([type, amount]) =>
      'add_equipment_to_stockpile = { type = ' + type + ' amount = ' + amount + ' producer = ' + tag + ' }'),
    ...diplomacy,
    ...(guarantees[tag] ? ['give_guarantee = ' + guarantees[tag]] : []),
    ...(navalSetup ? [navalSetup] : []),
  ].join('\n') + '\n# END PACT CAMPAIGN START\n'
}

function mapBuildings(mod, states) {
  const read = file => fs.readFileSync(path.join(mod, 'map', file), 'utf8')
  const existing = read('buildings.txt').trimEnd().split(/\r?\n/)
  const sites = new Map()
  const counts = new Map()
  for (const line of existing) {
    const [state, type] = line.split(';')
    const key = state + '/' + type
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  for (const line of read('unitstacks.txt').split(/\r?\n/)) {
    const [province, slot, x, height, z] = line.split(';')
    if (slot === '0') sites.set(+province, [+x, +height, +z])
  }
  for (const state of states) {
    const preferred = [...state.locations].sort((a, b) => settlementWeight(b) - settlementWeight(a))
    const anchors = [...new Set([...preferred.map(city => city.province), ...state.provinces])]
      .map(province => sites.get(province)).filter(Boolean)
    const dockAnchor = [...state.ports.keys()].map(province => sites.get(province)).find(Boolean)
    let nextAnchor = counts.get(state.id + '/industrial_complex') ?? 0
    state.industry.forEach((count, index) => {
      const type = industryTypes[index]
      const old = counts.get(state.id + '/' + type) ?? 0
      for (let i = old; i < count; i++) {
        const dockyard = type === 'dockyard'
        const anchor = dockyard ? dockAnchor : anchors[nextAnchor++ % anchors.length]
        assert(anchor, 'No position for ' + type + ' in ' + state.id)
        const [x, height, z] = anchor
        existing.push([state.id, type, x + 0.7 + index + i, height, z - 0.5 - index, 0, 0].join(';'))
      }
    })
  }
  return existing.join('\n')
}

function applyCountryStarts(mod, save) {
  const states = readStates(mod)
  const statesById = new Map(states.map(state => [state.id, state]))
  assert.equal(statesById.size, states.length)
  const russian = {}
  const english = {}
  const nameGroups = []
  const totals = []
  assert.equal(Object.keys(rosters).length, countries.length)
  for (const country of countries) {
    const { tag } = country
    const roster = rosters[tag]
    const home = states.filter(state => state.owner === tag)
    for (const city of country.locations) {
      const state = statesById.get(city.state)
      assert(state?.owner === tag && state.provinces.includes(city.province), tag + ' location ' + city.name)
      state.locations.push(city)
    }
    populate(home, roster.population)
    placeIndustry(home, country, roster)
    const countryFile = 'history/countries/' + tag + ' - Test.txt'
    const content = fs.readFileSync(path.join(mod, countryFile), 'utf8')
    assert.equal(+content.match(/\bcapital = (\d+)/)[1], country.locations[0].state, countryFile)
    const navalSetup = roster.fleet ? navy(country, roster, statesById, save) : ''
    save(countryFile, campaignHistory(content, tag, roster, navalSetup))
    save('history/units/' + tag + '_test.txt', landOob(country, roster, nameGroups, russian, english))
    home.forEach(state => save('history/states/' + state.file, stateFile(state)))
    totals.push({ tag, population: roster.population, research: roster.research, industry: roster.industry,
      divisions: roster.divisions.reduce((total, division) => total + division.deployed, 0),
      ships: roster.fleet ? roster.fleet.destroyers.length + roster.fleet.submarines.length : 0 })
  }
  save('common/units/names_divisions/pact_start_divisions.txt', nameGroups.join('\n\n') + '\n')
  save('common/opinion_modifiers/pact_start_relations.txt', 'opinion_modifiers = {\n' +
    relations.map(([key, value]) => ' pact_start_' + key + ' = { value = ' + value + ' }').join('\n') + '\n}\n')
  for (const [key, , ru, en] of relations) {
    russian['pact_start_' + key] = ru
    english['pact_start_' + key] = en
  }
  for (const [language, entries] of Object.entries({ russian, english })) {
    save('localisation/' + language + '/pact_start_l_' + language + '.yml', '\uFEFFl_' + language + ':\n' +
      Object.entries(entries).map(([key, name]) => ' ' + key + ':0 ' + quoted(name)).join('\n') + '\n')
  }
  save('map/buildings.txt', mapBuildings(mod, states))
  console.table(totals)
}

module.exports = { applyCountryStarts }
