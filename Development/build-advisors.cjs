'use strict'
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const base = path.join(__dirname,'campaign-user/mod/pact_nations')
const work = path.join(__dirname,'portrait-selection')
const archive = 'C:/Users/maris/OneDrive/Desktop/Архив ZIP - WinRAR (3).zip'
const duties = {
 industry:['political_advisor','captain_of_industry','Гражданская промышленность'],
 minister:['political_advisor','silent_workhorse','Политическое управление'],
 arms:['political_advisor','war_industrialist','Военная промышленность'],
 diplomacy:['political_advisor','compassionate_gentleman','Гражданская администрация'],
 logistics:['high_command','army_logistics_2','Армейское снабжение'],
 armor:['high_command','army_armored_2','Бронетанковые войска'],
 infantry:['high_command','army_infantry_2','Пехотное командование'],
 special:['high_command','army_commando_2','Войска специального назначения'],
 attack:['army_chief','army_chief_offensive_2','Главнокомандующий сухопутными силами'],
 defense:['army_chief','army_chief_defensive_2','Главнокомандующий сухопутными силами'],
 navy:['navy_chief','navy_chief_maneuver_2','Командующий флотом'],
 air:['air_chief','air_chief_reform_2','Командующий авиацией']
}
const roster = {
 QDV:[
  [1,'Чан Мин','Jang Min','minister',[.10,.06,.93,.98]],
  [7,'Ким Ёнхо','Kim Yeong-ho','attack',[.25,.01,.81,1]],
  [24,'Оракул','Oracle','air',[.02,.02,.98,.98]],
  [22,'Кан Хёну','Kang Hyeon-u','armor',[.03,.03,.98,.94]],
  [13,'Ко Чонсу','Ko Jeong-su','industry',[.18,.03,.81,.96]]
 ],
 QAD:[
  [9,'Эрик Фальк','Erik Falk','minister',[.07,.02,.96,.75]],
  [23,'Карл Вебер','Karl Weber','arms',[.01,.02,.96,.98]],
  [26,'Густав Рот','Gustav Roth','defense',[.09,.02,.93,.91]],
  [16,'Эмиль Хольц','Emil Holz','infantry',[.19,.18,.78,.57]],
  [29,'Феликс Бауэр','Felix Bauer','logistics',[.04,.02,.98,.98]]
 ],
 QDN:[
  [4,'Робин Хейл','Robin Hale','diplomacy',[.04,.17,.97,.93]],
  [11,'Барон Бананов','Baron Bananov','industry',[.02,.03,.98,.98]],
  [3,'Элиас Норт','Elias North','navy',[.02,.43,.99,1]],
  [12,'Алекс Рид','Alex Reed','special',[.05,.04,.48,.89],90],
  [20,'Мира Вейл','Mira Vale','minister',[.04,.16,.99,.77]]
 ],
 QIM:[
  [21,'Нияз Беков','Niyaz Bekov','minister',[.04,.03,.97,.98]],
  [27,'Дамир Кулов','Damir Kulov','industry',[.03,.02,.99,.98]],
  [25,'Хома Кладовщик','Khoma the Quartermaster','logistics',[.02,.05,.98,.97]],
  [2,'Омар Саинов','Omar Sainov','attack',[.40,.02,.99,.70]]
 ],
 QMD:[
  [18,'Ренат Садыков','Renat Sadykov','diplomacy',[.01,.08,.99,.83]],
  [14,'Ерлан Сарин','Yerlan Sarin','industry',[.04,.14,.71,.79],90],
  [17,'Мирас Тулеген','Miras Tulegen','special',[.49,.20,.96,.56]],
  [15,'Совет тренеров','Council of Coaches','defense',[.03,.10,.97,.91]]
 ]
}
const jobs=[], entries=[], recruits=new Map(), sprites=[]
const seen=new Set()
for (const [tag,list] of Object.entries(roster)) for(const [photo,ru,en,post,crop,rotation=0] of list) {
 assert(!seen.has(photo),'Duplicate advisor photo '+photo)
 seen.add(photo)
 const id='pact_advisor_'+tag.toLowerCase()+'_'+String(photo).padStart(2,'0')
 const [slot,trait,duty]=duties[post]
 entries.push({id,tag,photo,ru,en,slot,trait,duty})
 jobs.push({photo,crop,rotation,base:id})
 if(!recruits.has(tag))recruits.set(tag,[])
 recruits.get(tag).push('recruit_character = '+id)
 for(const suffix of ['', '_small'])sprites.push(' spriteType = { name = "GFX_'+id+suffix+'" texturefile = "gfx/leaders/PACT/advisors/'+id+suffix+'.tga" noOfFrames = 1 }')
}
assert.equal(entries.length,23)
fs.writeFileSync(path.join(work,'advisor-portraits.json'),JSON.stringify({archive,jobs},null,2))
if(process.argv.includes('--plan'))process.exit(0)
const output=new Map()
for(const {base:id} of jobs)for(const [suffix,w,h] of [['',156,210],['_small',65,67]]) {
 const file=id+suffix+'.tga'
 const image=fs.readFileSync(path.join(work,'game-advisors',file))
 assert(image[2]===2&&image.readUInt16LE(12)===w&&image.readUInt16LE(14)===h&&image.length===18+4*w*h,file)
 output.set('gfx/leaders/PACT/advisors/'+file,image)
}
output.set('common/characters/pact_advisors.txt','characters = {\n'+entries.map(({id,tag,slot,trait})=>[
 ' '+id+' = {',
 '  name = '+id,
 '  portraits = { civilian = { large = "GFX_'+id+'" small = "GFX_'+id+'_small" } }',
 '  advisor = {',
 '   slot = '+slot,
 '   idea_token = '+id,
 '   allowed = { original_tag = '+tag+' }',
 '   traits = { '+trait+' }',
 '   cost = '+(slot==='political_advisor'?125:100),
 '   ai_will_do = { factor = 1 }',
 '  }',
 ' }'
].join('\n')).join('\n\n')+'\n}\n')
output.set('interface/pact_advisors.gfx','spriteTypes = {\n'+sprites.join('\n')+'\n}\n')
for(const lang of ['russian','english']){
 output.set('localisation/'+lang+'/pact_advisors_l_'+lang+'.yml','\ufeffl_'+lang+':\n'+entries.map(p=>' '+p.id+':0 "'+(lang==='russian'?p.ru:p.en)+'"').join('\n')+'\n')
}
for(const [tag,list] of recruits){
 const file='history/countries/'+tag+' - Test.txt'
 const content=fs.readFileSync(path.join(base,file),'utf8')
  .replace(/\r?\n# BEGIN PACT INDEPENDENT ADVISORS[\s\S]*?# END PACT INDEPENDENT ADVISORS/g,'').trimEnd()
 output.set(file,content+'\n\n# BEGIN PACT INDEPENDENT ADVISORS\n'+list.join('\n')+'\n# END PACT INDEPENDENT ADVISORS\n')
}
for(const [file,data] of output){
 const dest=path.join(base,file)
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.writeFileSync(dest,data)
}
fs.writeFileSync(path.join(work,'advisor-roster.md'),[
 '# Советники PACT OF PAVLODAR','',
 '| Страна | Фото в архиве № 3 | Советник | Должность |','|---|---:|---|---|',
 ...entries.map(p=>'| '+[p.tag,p.photo,p.ru,p.duty].join(' | ')+' |'),''
].join('\n'))
console.log(JSON.stringify({advisors:entries.length,countries:recruits.size,files:output.size}))
