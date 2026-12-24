'use strict'
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {encodeDds, run} = require('./menu-texture.cjs')

const mod = path.join(__dirname, 'campaign-user/mod/pact_nations')
const sourceDirectory = process.argv[2] || 'E:/Downloads'
const game = process.argv[3] || 'D:/SteamLibrary/steamapps/common/Hearts of Iron IV'
const frames = [
 ['Five men stride toward a vintage plane-1.png', 'airfield'],
 ['Fateful Call in a Noir Office-2.png', 'telephone'],
 ['Rainy night, sealed envelope-3.png', 'courier'],
 ['Desert charro and black horse-4.png', 'horseman'],
 ['Noir Dawn at the Fogbound Harbor-5.png', 'harbor'],
 ['Blond gambler sliding a poker chip-6.png', 'wager']
]

const stages = {
 LOAD_INIT: ['Открываем архив Пакта...', 'Opening the Pact archives...'],
 LOADING_GUI: ['Готовим штабной интерфейс...', 'Preparing the command interface...'],
 LOADING_HISTORY: ['Сверяем хроники государств...', 'Consulting the national chronicles...'],
 LOADING_SAVEGAME: ['Возвращаемся к партии «$NAME$»...', 'Returning to “$NAME$”...'],
 LOADING_SAVEGAME_NO_NAME: ['Восстанавливаем последнюю сводку...', 'Restoring the last dispatch...'],
 LOADING_DATABASES: ['Собираем штабные досье...', 'Gathering the staff dossiers...'],
 LOADING_MAP_SPRITES: ['Расставляем значки на карте...', 'Placing the map markers...'],
 LOAD_GFX_PDXMAP_SHADERS: ['Настраиваем освещение карты...', 'Setting the map lighting...'],
 LOAD_GFX_PDXMAP_TERRAIN: ['Поднимаем рельеф Павлодара...', 'Building Pavlodar’s terrain...'],
 LOAD_GFX_PDXMAP_BORDERS: ['Наносим границы государств...', 'Tracing the national borders...'],
 LOAD_GFX_PDXMAP_TEXTURES: ['Проявляем детали карты...', 'Bringing out the map detail...'],
 LOAD_GFX_PDXMAP_TREES: ['Наносим леса и рощи...', 'Filling in woods and groves...'],
 LOAD_GFX_PDXMAP_RIVERS: ['Наносим реки и переправы...', 'Tracing rivers and crossings...'],
 LOAD_GFX_PDXMAP_STATIC_OBJECTS: ['Расставляем города и станции...', 'Placing towns and stations...'],
 LOAD_EVENTS: ['Готовим сводки о событиях...', 'Preparing the news dispatches...'],
 LOAD_GFX: ['Проявляем кадры из архива...', 'Developing the archive photographs...'],
 LOAD_FLAGS: ['Поднимаем флаги государств...', 'Raising the national flags...'],
 LOADING_MAIN_MENU: ['Включаем свет в штабе...', 'Turning on the lights at headquarters...']
}

const tips = [
 ['Самолёт ждал пятерых. На посадку оформили четверых.\n— Журнал аэродрома', 'The plane was waiting for five. Four were cleared to board.\n— Airfield log'],
 ['В штабе Адама на третий звонок отвечают. Первые два записывают.\n— Дежурный телефонист', 'At Adam’s headquarters they answer on the third ring. The first two go on tape.\n— Switchboard operator'],
 ['Если гонец выехал в дождь, ищите письмо под подкладкой.\n— Инструкция курьерам Пакта', 'If the courier left in the rain, check beneath the lining for the letter.\n— Pact courier instructions'],
 ['Мы поставили часовых на дороге. Нурасыл был уже за перевалом.\n— Донесение пограничников Унии', 'We posted sentries on the road. Nurasyl was already beyond the pass.\n— Union border report'],
 ['Даниял потребовал список судов Адама. К вечеру принесли список их страховщиков.\n— Протокол Конфедерации', 'Daniyal asked for Adam’s ships. By evening he had a list of their insurers.\n— Confederation minutes'],
 ['Он поставил одну фишку. Банкир записал в книгу целую верфь.\n— Ведомость закрытого клуба', 'He put down a single chip. The banker entered an entire shipyard in the ledger.\n— Private club ledger'],
 ['Имран велел накрыть на троих. Егор и Руслан привели по караулу.\n— Запись дворцового распорядителя', 'Imran ordered three places set. Yegor and Ruslan each brought a guard detail.\n— Palace steward’s journal'],
 ['Кимоно Армана по-прежнему висит у двери. Крючок никому не отдают.\n— Опись Ордена', 'Arman’s uniform still hangs by the door. Nobody else gets that hook.\n— Order inventory'],
 ['В лаборатории мант велели сменить замок. Старый открывался изнутри.\n— Хозяйственный журнал Мадияра', 'The dumpling lab ordered a new lock. The old one could be opened from the inside.\n— Madiyar’s maintenance log'],
 ['У Давида запросили срок расчётов. Он прислал результаты и счёт за бумагу.\n— Переписка Амбреллы', 'They asked David when the calculations would be done. He sent the results and a bill for paper.\n— Umbrella correspondence'],
 ['В приглашении Максиму была одна подпись и два места для печатей.\n— Дело о новом Тёмном лорде', 'Maxim’s invitation bore one signature and space for two seals.\n— The file on the new Dark Lord'],
 ['Захар просил показать дорогу к Ордену. Картограф принёс две карты.\n— Записка из Новосибирского империала', 'Zakhar asked for the road to the Order. The cartographer brought two maps.\n— Note from the Novosibirsk Imperial'],
 ['В тумане гавань узнают по гудку. По второму понимают, кто вошёл.\n— Лоцманский журнал', 'The first horn tells you where the harbor is. The second tells you who came in.\n— Harbor pilot’s log'],
 ['На старой карте станция обозначена точкой. На новой от неё проведены три границы.\n— Архив картографов Пакта', 'The old map marks the station with a dot. The new one draws three borders from it.\n— Pact cartographic archive'],
 ['Письмо запечатали в полночь. Утром адресат уже спорил с черновиком.\n— Архив ночной почты', 'The letter was sealed at midnight. By morning the recipient was already arguing with the draft.\n— Night mail archive'],
 ['Посол попросил разбудить его у границы. Проводник спросил, у какой из трёх.\n— Журнал пограничного экспресса', 'The ambassador asked to be woken at the border. The conductor asked which of the three.\n— Border express log']
]

function writeLocalization(relativePath, language, entries) {
 const destination = path.join(mod, 'localisation', language, relativePath)
 fs.mkdirSync(path.dirname(destination), {recursive: true})
 const lines = entries.map(([key, value]) => ` ${key}:0 ${JSON.stringify(value)}`)
 fs.writeFileSync(destination, `\ufeffl_${language}:\n${lines.join('\n')}\n`)
}

const textures = frames.map(([filename, scene]) => ({
 destination: path.join(mod, 'gfx/loadingscreens', `load_pact_${scene}.dds`),
 bytes: encodeDds(path.join(sourceDirectory, filename), 2048, 1536)
}))
for (const {destination, bytes} of textures) {
 fs.mkdirSync(path.dirname(destination), {recursive: true})
 fs.writeFileSync(destination, bytes)
 run(['-i', destination, '-frames:v', '1', '-f', 'null', '-'])
}

for (const [index, language] of ['russian', 'english'].entries()) {
 const tipsFile = `loading_tips_l_${language}.yml`
 const original = fs.readFileSync(path.join(game, 'localisation', language, tipsFile), 'utf8')
 const keys = [...original.matchAll(/^\s*(LOADING_TIP_\d+):/gm)].map(match => match[1])
 assert(keys.length >= tips.length && new Set(keys).size === keys.length)
 writeLocalization(tipsFile, language, keys.map((key, i) => [key, tips[i % tips.length][index]]))
 writeLocalization(`replace/pact_loading_stages_l_${language}.yml`, language,
  Object.entries(stages).map(([key, values]) => [key, values[index]]))
}

const replacement = 'replace_path="gfx/loadingscreens"'
for (const descriptor of [path.join(mod, 'descriptor.mod'), mod + '.mod']) {
 const contents = fs.readFileSync(descriptor, 'utf8')
 if (!contents.split(/\r?\n/).includes(replacement)) {
  fs.writeFileSync(descriptor, contents.trimEnd() + '\n' + replacement + '\n')
 }
}
console.log(`Verified ${textures.length} loading textures, ${tips.length} quotes and ${Object.keys(stages).length} stages in Russian and English.`)
