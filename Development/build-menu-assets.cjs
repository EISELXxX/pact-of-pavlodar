'use strict'
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {encodeDds, run} = require('./menu-texture.cjs')

const mod = path.join(__dirname,'campaign-user/mod/pact_nations')
const sourceImage = 'C:/Users/maris/Downloads/Mobile Devices/file_000000002244921092c56852c2a52bbe.png'
const sourceMusic = 'C:/Users/maris/OneDrive/Desktop/123.mp3'
const replacements = 'replace_path="common/frontend/backgrounds"'

function write(file, data) {
 const full = path.join(mod,file)
 fs.mkdirSync(path.dirname(full),{recursive:true})
 fs.writeFileSync(full,data)
}
// The frontend scales a 4:3 canvas to the window and crops it on widescreens.
const main=encodeDds(sourceImage,2048,1536)
const preview=encodeDds(sourceImage,384,216)
const track=run(['-i',sourceMusic,'-map','0:a:0','-map_metadata','-1','-c:a','libvorbis','-q:a','6','-f','ogg','pipe:1'])
assert(track.subarray(0,4).equals(Buffer.from('OggS')))
write('gfx/loadingscreens/load_pact_menu.dds',main)
write('gfx/loadingscreens/load_pact_menu_small.dds',preview)
write('common/frontend/backgrounds/pact_backgrounds.txt','load_pact_menu = {}\n')
write('interface/pact_menu_background.gfx',[
 'spriteTypes = {',
 ' corneredTileSpriteType = {',
 '  name = "GFX_load_pact_menu_small"',
 '  texturefile = "gfx/loadingscreens/load_pact_menu_small.dds"',
 '  borderSize = { x=0 y=0 }',
 '  size = { x=192 y=108 }',
 '  tilingCenter = no',
 '  effectFile = "gfx/FX/buttonstate.shader"',
 ' }',
 '}',''
].join('\n'))
write('music/hoi4mainthemeallies.ogg',track)
for(const lang of ['russian','english'])write('localisation/'+lang+'/replace/pact_menu_l_'+lang+'.yml',
 '\ufeffl_'+lang+':\n maintheme:0 "PACT OF PAVLODAR"\n')
for(const descriptor of [path.join(mod,'descriptor.mod'),mod+'.mod']){
 const text=fs.readFileSync(descriptor,'utf8').trimEnd()
 if(!text.includes(replacements)) fs.writeFileSync(descriptor,text+'\n'+replacements+'\n')
}
for(const [file,args] of [
 ['gfx/loadingscreens/load_pact_menu.dds',['-frames:v','1']],
 ['music/hoi4mainthemeallies.ogg',[]]
 ])run(['-i',path.join(mod,file),...args,'-f','null','-'])
console.log('Decoded and verified 2048×1536 DDS (2048×1152 picture) and Ogg Vorbis menu theme.')
