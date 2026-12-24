'use strict'
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const sourceRoster = require('./command-roster.cjs')

const mod = path.join(__dirname, 'campaign-user/mod/pact_nations')
const workspace = path.join(__dirname, 'portrait-selection')
const plan = path.join(workspace, 'command-portraits.json')
const archive = 'C:/Users/maris/OneDrive/Desktop/Архив ZIP - WinRAR (2).zip'
const main = ['QDV','QAD','QDN','QIM','QMD']
// Shuffle by rank so every country has a complete command staff.
// A fixed seed keeps the same assignments on rebuild.
let randomState = 72914
function shuffle(items) {
 const shuffled = [...items]
 for (let i=shuffled.length-1;i>0;i--){
  randomState = (Math.imul(randomState,1664525)+1013904223)>>>0
  const j = Math.floor(randomState/0x100000000*(i+1))
  ;[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]
 }
 return shuffled
}
const pool = Object.values(sourceRoster).flat().filter(person=>person[2]!=='advisor')
const roster = Object.fromEntries(main.map(tag=>[tag,[]]))
const extraOfficers = []
for (const [rank,minimum] of [['marshal',2],['general',6]]){
 const members = shuffle(pool.filter(person=>person[2]===rank))
 const destinations = shuffle(main)
 destinations.forEach((tag,i)=>roster[tag].push(...members.slice(i*minimum,(i+1)*minimum)))
 extraOfficers.push(members.slice(destinations.length*minimum))
}
for (const group of extraOfficers){
 const destinations = shuffle(main)
 group.forEach((person,i)=>roster[destinations[i%destinations.length]].push(person))
}
const armyProfiles = {
 staff:    [7, 5,4,8,6, 'thorough_planner','skilled_staffer'],
 mobile:   [7, 8,4,5,6, 'offensive_doctrine','organizer'],
 defence:  [7, 4,8,6,5, 'defensive_doctrine','infantry_leader'],
 coast:    [7, 6,7,6,4, 'defensive_doctrine','naval_invader'],
 sustain:  [7, 4,5,6,8, 'logistics_wizard','organizer'],
 tech:     [6, 5,4,7,4, 'brilliant_strategist','panzer_leader'],
 city:     [5, 6,5,3,3, 'infantry_leader','urban_assault_specialist'],
 raid:     [6, 7,3,6,4, 'commando','trickster'],
 guard:    [5, 3,7,4,3, 'infantry_leader','organizer'],
 supply:   [6, 4,4,5,7, 'organizer','skilled_staffer'],
 landing:  [6, 6,4,7,3, 'naval_invader','commando'],
 armor:    [6, 8,3,5,4, 'panzer_leader','organizer'],
 infantry: [6, 7,6,3,4, 'infantry_leader','fortress_buster'],
 steppe:   [5, 6,2,3,6, 'cavalry_leader','trickster'],
 forest:   [5, 6,5,3,3, 'ranger','infantry_leader'],
 mountain: [6, 5,7,3,5, 'hill_fighter','commando'],
 desert:   [6, 6,3,4,7, 'desert_fox','organizer'],
 winter:   [6, 6,5,3,6, 'winter_specialist','organizer']
}
const roles = { marshal:'фельдмаршал',general:'генерал' }
const alphabet='абвгдеёжзийклмнопрстуфхцчшщъыьэюя'
const roman='a b v g d e yo zh z i y k l m n o p r s t u f kh ts ch sh shch _ y _ e yu ya'.split(' ')
function transliterate(name) {
 return [...name].map(c=>{
  const i=alphabet.indexOf(c.toLowerCase())
  if(i<0)return c
  const s=roman[i]
  return s==='_'?'':c===c.toUpperCase()?s[0].toUpperCase()+s.slice(1):s
 }).join('')
}
function lines(text) { return text.trimEnd() + '\n' }
function checkBlock(text) {
 let depth = 0
 for (const c of text.replace(/"(?:[^"\\]|\\.)*"/g,'""').replace(/#[^\n]*/g,'')) {
  if(c==='{') depth++
  if(c==='}') assert(--depth>=0)
 }
 assert.equal(depth,0)
}
const sprites = [], jobs = [], characters = [], people = []
const histories = new Map()
for (const [tag, rows] of Object.entries(roster)) {
 const recruits = []
 assert(rows.filter(r=>r[2]==='marshal').length>=2,tag)
 assert(rows.filter(r=>r[2]==='general').length>=6,tag)
 for (const [photo,name,rank,profile,crop,alternate] of rows) {
  const id = 'pact_staff_' + tag.toLowerCase() + '_' + String(photo).padStart(2,'0')
  const extra = alternate ? id + '_civilian' : id
  const army = rank==='advisor' ? '' : '    army = { large = "GFX_' + id + '" small = "GFX_' + id + '_small" }\n'
  const civilian = '    civilian = { large = "GFX_' + extra + '" small = "GFX_' + extra + '_small" }\n'
  let commander = ''
  let stats = []
  if(rank!=='advisor'){
   const [skill,attack,defence,planning,logistics,...traits] = armyProfiles[profile]
   assert.equal(attack+defence+planning+logistics,skill*3+2)
   stats=[skill,attack,defence,planning,logistics]
   commander = '  ' + (rank==='marshal'?'field_marshal':'corps_commander') + ' = {\n' +
    '    skill = ' + skill + '\n    attack_skill = ' + attack + '\n    defense_skill = ' + defence +
    '\n    planning_skill = ' + planning + '\n    logistics_skill = ' + logistics +
    '\n    traits = { ' + traits.join(' ') + ' }\n    legacy_id = -1\n  }\n'
  }
  characters.push(' ' + id + ' = {\n  name = ' + id + '\n  portraits = {\n' + army + civilian + '  }\n' + commander +
   ' }')
  recruits.push('recruit_character = ' + id)
  people.push({photo,name,rank,tag,profile,stats,id})
  for(const [image,box,base] of [[photo,crop,id],...(alternate?[[alternate.photo,alternate.crop,extra]]:[])]){
   assert(box[0]>=0&&box[1]>=0&&box[2]<=1&&box[3]<=1&&box[2]>box[0]&&box[3]>box[1],base)
   jobs.push({photo:image,crop:box,base})
   for(const suffix of ['', '_small']){
    sprites.push(' spriteType = { name = "GFX_' + base + suffix + '" texturefile = "gfx/leaders/PACT/staff/' + base + suffix + '.tga" noOfFrames = 1 }')
   }
  }
 }
 const file='history/countries/'+tag+' - Test.txt'
 const previous=withoutStaff(file)
 histories.set(file,previous+'\n\n# BEGIN PACT COMMAND STAFF\n'+recruits.join('\n')+'\n# END PACT COMMAND STAFF\n')
}
function withoutStaff(file){
 return fs.readFileSync(path.join(mod,file),'utf8').trimEnd().replace(/\n# BEGIN PACT COMMAND STAFF[\s\S]*?# END PACT COMMAND STAFF/g,'').trimEnd()
}
for(const tag of Object.keys(sourceRoster).filter(tag=>!main.includes(tag))){
 const file='history/countries/'+tag+' - Test.txt'
 if(fs.readFileSync(path.join(mod,file),'utf8').includes('# BEGIN PACT COMMAND STAFF')){
  histories.set(file,withoutStaff(file)+'\n')
 }
}
assert.equal(people.length,50)
assert.deepEqual(jobs.map(j=>j.photo).sort((a,b)=>a-b),Array.from({length:53},(_,i)=>i+1).filter(i=>i!==17&&i!==52))
fs.writeFileSync(plan,JSON.stringify({archive,jobs},null,2))
if(process.argv.includes('--plan'))process.exit(0)
const stage=path.join(workspace,'game-portraits')
const files = new Map(histories)
files.set('common/characters/pact_command_staff.txt','characters = {\n'+characters.join('\n\n')+'\n}\n')
files.set('interface/pact_command_staff.gfx','spriteTypes = {\n'+sprites.join('\n')+'\n}\n')
for(const lang of ['russian','english']){
 const strings=people.flatMap(({name,id})=>{
  const display = lang==='russian'?name:transliterate(name)
  return [' '+id+':0 "'+display+'"',' '+id+'_desc:0 "'+display+'"']
 })
 files.set('localisation/'+lang+'/pact_command_staff_l_'+lang+'.yml','\ufeffl_'+lang+':\n'+strings.join('\n')+'\n')
}
for(const {base} of jobs)for(const [suffix,width,height] of [['',156,210],['_small',65,67]]){
 const file = base+suffix+'.tga'
 const tga = fs.readFileSync(path.join(stage,file))
 assert.equal(tga.length,18+width*height*4)
 assert.equal(tga[2],2)
 assert.equal(tga.readUInt16LE(12),width)
 assert.equal(tga.readUInt16LE(14),height)
 files.set('gfx/leaders/PACT/staff/'+file,tga)
}
for(const [file,data] of files)if(/\.(txt|gfx)$/.test(file))checkBlock(data)
for(const [file,data] of files){
 const target=path.join(mod,file)
 fs.mkdirSync(path.dirname(target),{recursive:true})
 fs.writeFileSync(target,data)
}
const report=['# Командование PACT OF PAVLODAR','',
 'Характеристики идут в порядке «уровень / атака / оборона / планирование / снабжение».',
 '', '| Тег | Фото | Персонаж | Звание | Характеристики | Должность |','|---|---:|---|---|---|---|',
 ...people.map(({tag,photo,name,rank,stats})=>'| '+[tag,photo,name,roles[rank],stats.join(' / '),'—'].join(' | ')+' |'), '']
fs.writeFileSync(path.join(workspace,'command-roster.md'),lines(report.join('\n')))
const counts = Object.fromEntries(Object.keys(roles).map(rank=>[rank,people.filter(p=>p.rank===rank).length]))
console.log(JSON.stringify({people:people.length,portraits:jobs.length,files:files.size,counts}))
