const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { polishRivers } = require('./nation-river-detail.cjs')
const { nameRegions } = require('./nation-region-names.cjs')
const { finishFrontiers } = require('./nation-border-finish.cjs')
const { finishTerrain, softenRelief, reshapeOrder } = require('./nation-terrain-finish.cjs')

const colors = {
  QDV:[84,117,103], QDN:[88,144,151], QIM:[102,109,158], QAD:[133,77,76],
  QMD:[83,110,132], QAR:[160,126,79], QNR:[137,148,102], QAB:[156,76,90],
  QOT:[104,85,126], QZK:[84,107,96], QRS:[122,140,169], QMK:[158,109,78],
  QTS:[141,133,90], QNS:[101,126,155], QLP:[130,116,104],
}
const majorCities = new Set(['Новосиб','Барнаул','Алматы','Астана','Шымкент','Красный Шпиль','Новый Пусан','Тинкерград',
  'Караганда','Томск','Экибастуз','Три Башни','Кедровск','Тараз','Жезказган','Костанай'])
const clamp = (n,min,max) => Math.max(min,Math.min(n,max))
const hash = (x,y) => ((Math.imul(x+919,374761393)^Math.imul(y-221,668265263))>>>0)%997/997

function raster(buffer) {
  const width=buffer.readInt32LE(18), height=buffer.readInt32LE(22)
  const offset=buffer.readUInt32LE(10), bytes=buffer.readUInt16LE(28)/8
  const stride=Math.ceil(width*bytes/4)*4
  return {buffer,width,height,bytes,at:(x,y)=>offset+(height-1-y)*stride+x*bytes}
}

function constructRailways({ids,width,height,provinces,locations,anchors,read,save,terrainByProvince}) {
  const adjacent=new Map([...provinces.keys()].map(id=>[id,new Set()]))
  function edge(a,b) {
    if(a===b||!adjacent.has(a)||!adjacent.has(b))return
    if(provinces.get(a).state.owner!==provinces.get(b).state.owner)return
    adjacent.get(a).add(b);adjacent.get(b).add(a)
  }
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const i=y*width+x, id=ids[i]
    if(x)edge(id,ids[i-1])
    if(y)edge(id,ids[i-width])
  }
  const tracks=new Map([...adjacent.keys()].map(id=>[id,new Map()]))
  function track(a,b,level) {
    assert(adjacent.get(a)?.has(b),'Invalid railway adjacency '+a+' '+b)
    const tier=Math.max(tracks.get(a).get(b)??0,level)
    tracks.get(a).set(b,tier);tracks.get(b).set(a,tier)
  }
  const oldHubs=new Set(read('map/supply_nodes.txt').toString().trim().split(/\r?\n/).map(l=>Number(l.trim().split(/\s+/).at(-1))))
  const originalRail=read('map/railways.txt').toString().trim().split(/\r?\n/)
  for(const row of originalRail){
    const [level,,...route]=row.trim().split(/\s+/).map(Number)
    for(let i=1;i<route.length;i++)track(route[i-1],route[i],level)
  }
  const locationById=new Map(locations.map(l=>[l.province,l]))
  // Connect each settled island and mainland cluster within its own land graph.
  for(const tag of new Set(locations.map(l=>l.tag))){
    const targets=new Set(locations.filter(l=>l.tag===tag).map(l=>l.province))
    const hubs=[...oldHubs].filter(id=>provinces.get(id)?.state.owner===tag)
    const source=locations.find(l=>l.tag===tag&&l.role==='capital').province
    const connected=new Set([source])
    for(const [id,links] of tracks)if(links.size&&provinces.get(id).state.owner===tag)connected.add(id)
    while(targets.size){
      for(const id of connected)targets.delete(id)
      if(!targets.size)break
      const candidates=new Set([...adjacent.keys()].filter(id=>provinces.get(id).state.owner===tag))
      const cost=new Map([...connected].map(id=>[id,0])), previous=new Map()
      let target
      while(candidates.size){
        let here,best=Infinity
        for(const id of candidates)if((cost.get(id)??Infinity)<best){here=id;best=cost.get(id)}
        if(here===undefined)break
        if(targets.has(here)){target=here;break}
        candidates.delete(here)
        for(const next of adjacent.get(here)){
          if(!candidates.has(next))continue
          const p=anchors.get(here),q=anchors.get(next)
          const terrain=terrainByProvince.get(next)??provinces.get(next).terrain
          const grade=terrain==='mountain'?2.1:terrain==='marsh'?1.6:terrain==='hills'?1.22:1
          const length=Math.max(9,Math.hypot(p.x-q.x,p.y-q.y))
          const proposed=best+length*grade+(oldHubs.has(next)?0:2)
          if(proposed<(cost.get(next)??Infinity)){cost.set(next,proposed);previous.set(next,here)}
        }
      }
      if(target===undefined){connected.add(targets.values().next().value);continue}
      const place=locationById.get(target)
      const level=(place.role==='port'&&!place.addedIn)||majorCities.has(place.name)?2:1
      for(let at=target;previous.has(at);at=previous.get(at)){
        track(at,previous.get(at),level)
        connected.add(at)
      }
      connected.add(target)
    }
    // Bring existing hubs next to a built line onto the network using a local spur.
    for(const id of hubs){
      if(tracks.get(id).size)continue
      const to=[...adjacent.get(id)].find(v=>tracks.get(v).size)
      if(to)track(id,to,1)
    }
  }
  const visited=new Set(), rows=[]
  const key=(a,b)=>Math.min(a,b)+'/'+Math.max(a,b)
  const regular=(id,level)=>tracks.get(id).size===2&&[...tracks.get(id).values()].every(n=>n===level)
  function walk(start,first,level) {
    if(visited.has(key(start,first)))return
    const route=[start,first]
    visited.add(key(start,first))
    let previous=start,at=first
    while(regular(at,level)){
      const next=[...tracks.get(at).keys()].find(id=>id!==previous)
      if(visited.has(key(at,next)))break
      visited.add(key(at,next));route.push(next);previous=at;at=next
    }
    rows.push([level,route.length,...route].join(' '))
  }
  for(const [id,links] of tracks)for(const [next,level] of links)if(!regular(id,level))walk(id,next,level)
  for(const [id,links] of tracks)for(const [next,level] of links)walk(id,next,level)
  save('map/railways.txt',rows.join('\r\n')+'\r\n')
  return {tracks, railSegments:rows.length, railEdges:visited.size, railSettlements:locations.filter(l=>tracks.get(l.province).size).length}
}

function addDetailedMap({mod,locations,provinces,states,width,height,read,save,localize}) {
  const definition=read('map/definition.csv').toString().trim().split(/\r?\n/)
  const colorsById=new Map()
  const rgbById=[]
  const type=new Uint8Array(definition.length)
  for(const line of definition){
    const [id,r,g,b,kind]=line.split(';')
    colorsById.set((+r<<16)|(+g<<8)|+b,+id)
    rgbById[+id]=(+r<<16)|(+g<<8)|+b
    type[+id]=kind==='sea'?2:kind==='lake'?3:+id?1:0
  }
  const bitmap=raster(read('map/provinces.bmp'))
  const ids=new Uint16Array(width*height)
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)ids[y*width+x]=colorsById.get(bitmap.buffer.readUIntLE(bitmap.at(x,y),3))
  const heights=raster(read('map/heightmap.bmp'))
  const originalHeights = raster(Buffer.from(heights.buffer))
  const terrain=raster(read('map/terrain.bmp'))
  const built=raster(read('map/cities.bmp'))
  const woodland=raster(read('map/trees.bmp'))
  const normal=raster(read('map/world_normal.bmp'))
  const rivers=raster(read('map/rivers.bmp'))
  const riverStats=polishRivers({rivers,ids,type,width,height})
  save('map/rivers.bmp',rivers.buffer)
  const anchors=new Map()
  for(const line of read('map/unitstacks.txt').toString().trim().split(/\r?\n/)){
    const [id,slot,x,,z]=line.split(';').map(Number)
    if(slot===0)anchors.set(id,{x:Math.floor(x),y:height-1-Math.floor(z)})
  }
  const edits=finishFrontiers({ids,width,height,provinces,anchors,rivers})
  for(const i of edits)bitmap.buffer.writeUIntLE(rgbById[ids[i]],bitmap.at(i%width,Math.floor(i/width)),3)
  save('map/provinces.bmp',bitmap.buffer)
  const order = reshapeOrder({ids,width,height,provinces,heights,rivers,terrain})
  const landscape=finishTerrain({ids,width,height,provinces,locations,heights,rivers,terrain})
  softenRelief({heights,normal,ids,provinces,width,height,reshaped:order.mask})
  for (const [id, kind] of order.terrainByProvince) {
    const row = definition[id].split(';')
    assert.equal(Number(row[0]), id)
    row[6] = kind
    definition[id] = row.join(';')
  }
  save('map/definition.csv',definition.join('\r\n')+'\r\n')
  save('map/heightmap.bmp',heights.buffer)
  save('map/world_normal.bmp',normal.buffer)
  const cityStyles=[
    {index:15,density:0.66,meshes:['westerngfx_house_1_1','westerngfx_house_1_2','westerngfx_house_1_3','westerngfx_house_1_4']},
    {index:0,density:0.57,meshes:['asia_city_01_entity','asia_city_02_entity','asia_city_03_entity','asia_city_04_entity']},
    {index:1,density:0.51,meshes:['french_city_4_04_entity','french_city_4_03_entity','french_city_4_02_entity','french_city_4_01_entity']},
  ]
  save('map/cities.txt','types_source = "map/cities.bmp"\npixel_step_x = 2\npixel_step_y = 2\n'+cityStyles.map(s=>
    'city_group = {\n color_index = '+s.index+'\n density = '+s.density+'\n'+s.meshes.map((mesh,i)=>
      ' building = { distance = '+(i+1)+' mesh = { "'+mesh+'" } }').join('\n')+'\n}').join('\n')+'\n')
  const buildings=read('map/buildings.txt').toString().trim().split(/\r?\n/).map(l=>l.split(';'))
  const ports=new Map()
  for(const row of buildings){
    if(row[1]!=='naval_base_spawn')continue
    const x=Math.floor(+row[2]),y=height-1-Math.floor(+row[4]),id=ids[y*width+x]
    if(type[id]===1&&type[+row[6]]===2&&!ports.has(id))ports.set(id,row)
  }
  const urban=new Uint8Array(width*height)
  let urbanPixels=0
  for(const city of locations){
    const anchor=anchors.get(city.province)
    assert(anchor&&ids[anchor.y*width+anchor.x]===city.province,'Invalid urban anchor '+city.name)
    const port=city.role==='port'?ports.get(city.province):null
    const px=port?Math.floor(+port[2]):anchor.x,py=port?height-1-Math.floor(+port[4]):anchor.y
    const center=port?{x:Math.round(px*0.72+anchor.x*0.28),y:Math.round(py*0.72+anchor.y*0.28)}:anchor
    city.x=px;city.y=py
    const major=majorCities.has(city.name)
    const radius=city.role==='capital'?29:major?19:city.role==='port'?14:city.addedIn==='0.7'?7:9
    const stretch=port?1.2:1.32
    const angle=hash(city.province,7)*Math.PI
    const cos=Math.cos(angle),sin=Math.sin(angle)
    const index=['QDV','QAB','QNR','QAR','QIM','QMD'].includes(city.tag)?0:['QDN','QMK','QRS'].includes(city.tag)?1:15
    const capHeight=heights.buffer[heights.at(anchor.x,anchor.y)]
    for(let y=Math.max(0,center.y-radius*2);y<=Math.min(height-1,center.y+radius*2);y++){
      for(let x=Math.max(0,center.x-radius*2);x<=Math.min(width-1,center.x+radius*2);x++){
        const i=y*width+x,dx=x-center.x,dy=y-center.y
        if(provinces.get(ids[i])?.state.owner!==city.tag||rivers.buffer[rivers.at(x,y)]<=11)continue
        if(city.role!=='capital'&&Math.abs(heights.buffer[heights.at(x,y)]-capHeight)>22)continue
        const a=(dx*cos+dy*sin)/stretch,b=(-dx*sin+dy*cos)/0.8
        const form=Math.abs(a)*0.30+Math.hypot(a*0.64,b) + (hash(x>>3,y>>3)-0.5)*radius*0.43
        if(form>radius)continue
        if(!urban[i])urbanPixels++
        urban[i]=Math.max(urban[i],Math.round(clamp((1-form/(radius*1.12))*200,30,220)))
        built.buffer[built.at(x,y)]=index
        terrain.buffer[terrain.at(x,y)]=13
      }
    }
  }
  for(let y=0;y<woodland.height;y++)for(let x=0;x<woodland.width;x++){
    const at=woodland.at(x,y)
    const px=Math.floor((x+0.5)*width/woodland.width),py=Math.floor((y+0.5)*height/woodland.height)
    const i=py*width+px
    if(!woodland.buffer[at]&&!order.mask[i])continue
    const clear=urban[i]||urban[i-3]||urban[i+3]||urban[i-width*3]||urban[i+width*3]
    const landcover=landscape.fields[(py>>1)*landscape.w+(px>>1)]
    const glade = landcover===2||landcover===4&&hash(x,y)<0.93||landcover===1&&hash(x,y)<0.94||
      landcover===3&&hash(x,y)<0.54||hash(x>>3,y>>3)<0.21&&hash(x,y)<0.63
    if(clear||glade||rivers.buffer[rivers.at(px,py)]<=11)woodland.buffer[at]=0
    else if(order.mask[i]){
      const surface=terrain.buffer[terrain.at(px,py)]
      woodland.buffer[at]=hash(x,y)<0.44?(surface===1?3:surface===4?6:0):0
    }
  }
  const colormapPath='map/terrain/colormap_rgb_cityemissivemask_a.dds'
  const original=read(colormapPath),base=Buffer.from(original)
  const w=base.readUInt32LE(16),h=base.readUInt32LE(12)
  const tints=Object.values(landscape.fieldTint)
  assert.equal(base.length,128+w*h*4)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4+128,px=x*2+1,py=y*2+1,p=py*width+px
    if(type[ids[p]]!==1)continue
    let samples=0,b=0,g=0,r=0
    for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2]]){
      if(x+dx<0||y+dy<0||x+dx>=w||y+dy>=h||type[ids[p+dy*width*2+dx*2]]!==1)continue
      const j=i+4*(dy*w+dx)
      samples++;b+=original[j];g+=original[j+1];r+=original[j+2]
    }
    if(samples){
      const grain=(hash(x>>2,y>>2)-0.5)*3
      const blend=0.25
      for(const [k,channel] of [b,g,r].entries())base[i+k]=clamp(Math.round(original[i+k]*(1-blend)+channel/samples*blend+grain),0,255)
    }
    const group=landscape.fields[y*w+x]
    const surface=terrain.buffer[terrain.at(px,py)]
    const mountainCleared=order.mask[p]&&originalHeights.buffer[originalHeights.at(px,py)]>=137&&
      (surface===4||surface===5||surface===17||surface===1||surface===9)
    const tint=tints[group-1]??(mountainCleared?(surface===17?[107,126,123]:[93,124,98]):undefined)
    if(tint){
      const weight=Math.max(landscape.intensity[y*w+x]/255,mountainCleared?0.48:0)
      for(let k=0;k<3;k++)base[i+k]=Math.round(base[i+k]*(1-weight)+tint[k]*weight)
    }
    if(urban[p]){
      for(let k=0;k<3;k++)base[i+k]=Math.round(base[i+k]*0.52+[111,121,129][k]*0.48)
      base[i+3]=Math.min(153,urban[p])
    }
  }
  save(colormapPath,base)
  for(let layer=0;layer<3;layer++){
    const file='map/terrain/colormap_water_'+layer+'.dds',coast=read(file)
    const step=2**(layer+1),w=coast.readUInt32LE(16),h=coast.readUInt32LE(12)
    assert.equal(coast.length,128+w*h*4)
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const px=x*step+(step>>1),py=y*step+(step>>1),p=py*width+px
      if(type[ids[p]]!==2||px<14||py<14||px>=width-14||py>=height-14)continue
      const landNear=[-5,5,-5*width,5*width].some(d=>type[ids[p+d]]===1)
      const shelf=landNear||[-13,13,-13*width,13*width].some(d=>type[ids[p+d]]===1)
      if(!shelf)continue
      const at=128+(y*w+x)*4, strength=landNear?0.43:0.20
      for(const [k,c] of [123,114,58].entries())coast[at+k]=Math.round(coast[at+k]*(1-strength)+c*strength)
    }
    save(file,coast)
  }
  save('map/cities.bmp',built.buffer)
  save('map/terrain.bmp',terrain.buffer)
  save('map/trees.bmp',woodland.buffer)
  function refreshAltitude(row) {
    const x=Math.floor(Number(row[2])), y=height-1-Math.floor(Number(row[4]))
    if(x<0||x>=width||y<0||y>=height||!Number.isFinite(x+y))return
    const before=originalHeights.buffer[originalHeights.at(x,y)]
    const after=heights.buffer[heights.at(x,y)]
    if(before!==after)row[3]=String(Number((Number(row[3])+(after-before)/10).toFixed(2)))
  }
  for(const row of buildings)refreshAltitude(row)
  const stacks=read('map/unitstacks.txt').toString().trim().split(/\r?\n/).map(line=>line.split(';'))
  for(const row of stacks)refreshAltitude(row)
  save('map/unitstacks.txt',stacks.map(row=>row.join(';')).join('\r\n')+'\r\n')
  for(const [tag,color] of Object.entries(colors)){
    const file='common/countries/'+tag+'.txt', current=read(file).toString()
    save(file,current.replace(/^color = .*$/m,'color = rgb { '+color.join(' ')+' }'))
  }
  save('common/countries/colors.txt',Object.entries(colors).map(([tag,color])=>
    tag+' = { color = rgb { '+color.join(' ')+' } color_ui = rgb { '+color.map(c=>Math.min(255,c+20)).join(' ')+' } }').join('\n')+'\n')
  save('common/defines/pact_map_graphics.lua',
    'NDefines.NGraphics.VICTORY_POINT_MAP_ICON_TEXT_CUTOFF = { 195, 300, 560 }\n'+
    'NDefines.NGraphics.DRAW_COUNTRY_NAMES_CUTOFF = 330\n'+
    'NDefines.NGraphics.GRADIENT_BORDERS_THICKNESS_COUNTRY_LOW = 3.0\n'+
    'NDefines.NGraphics.GRADIENT_BORDERS_THICKNESS_COUNTRY_HIGH = 8.0\n'+
    'NDefines.NGraphics.GRADIENT_BORDERS_COUNTRY_CENTER_THICKNESS = 1.1\n'+
    'NDefines.NGraphics.GRADIENT_BORDERS_THICKNESS_DIPLOMACY = 6.0\n')
  const established=locations.filter(city=>city.addedIn!=='0.7')
  const {tracks,...railStats}=constructRailways({ids,width,height,provinces,locations,anchors,read,save,terrainByProvince:order.terrainByProvince})
  const hubs=new Set(read('map/supply_nodes.txt').toString().trim().split(/\r?\n/).map(l=>Number(l.trim().split(/\s+/).at(-1))))
  let newHubs=0, industrialSites=0, capitalAirfields=0
  for(const state of states.values()){
    const cities=locations.filter(l=>l.state===state.id).sort((a,b)=>b.points-a.points)
    if(!cities.length)continue
    const history=path.join(mod,'history/states',state.name)
    let contents=fs.readFileSync(history,'utf8')
    const largest=cities[0]
    const anchor=anchors.get(largest.province)
    const plot=(kind,dx,dy)=>{
      const candidates=[[dx,dy],[dx,-dy],[-dx,dy],[-dx,-dy],[0,0]]
      const [ox,oy]=candidates.find(([a,b])=>{
        const x=anchor.x+a,y=anchor.y+b
        return x>=0&&x<width&&y>=0&&y<height&&ids[y*width+x]===largest.province&&rivers.buffer[rivers.at(x,y)]>11
      })??[0,0]
      const x=anchor.x+ox,y=anchor.y+oy
      const altitude=heights.buffer[heights.at(x,y)]
      return [state.id,kind,x+0.5,altitude/10,height-y-0.5,0,0].map(String)
    }
    // Give the existing factories a model near the settlement instead of stacking them at one point.
    for(const [kind,dx,dy] of [['industrial_complex',10,4],['arms_factory',-10,6]]){
      const count=Number(contents.match(new RegExp('\\b'+kind+'\\s*=\\s*(\\d+)'))?.[1]??0)
      if(!count)continue
      const before=buildings.findIndex(row=>+row[0]===state.id&&row[1]===kind)
      const model=plot(kind,dx,dy)
      if(before>=0)buildings[before]=model
      else buildings.push(model)
      if(count>=2)buildings.push(plot(kind,8,-8))
      industrialSites++
    }
    const mainCountry=['QDV','QDN','QIM','QAD','QMD'].includes(state.owner)
    if(mainCountry&&largest.role==='capital'&&!/\bair_base\s*=\s*[1-9]/.test(contents)){
      const before=buildings.findIndex(row=>+row[0]===state.id&&row[1]==='air_base')
      const model=plot('air_base',0,-17)
      if(before>=0)buildings[before]=model
      else buildings.push(model)
      contents=contents.replace('        buildings = {','        buildings = {\n            air_base = 1')
      fs.writeFileSync(history,contents)
      capitalAirfields++
    }
    const hubCity=cities.find(l=>l===largest&&tracks.get(l.province).size&&
      (majorCities.has(l.name)||l.role==='port'&&!l.addedIn))
    const alreadyHasHub=buildings.some(row=>+row[0]===state.id&&row[1]==='supply_node')
    if(hubCity&&!alreadyHasHub&&!hubs.has(hubCity.province)){
      hubs.add(hubCity.province);buildings.push(plot('supply_node',5,3));newHubs++
    }
  }
  save('map/buildings.txt',buildings.map(row=>row.join(';')).join('\r\n'))
  save('map/supply_nodes.txt',[...hubs].map(id=>'1 '+id).join('\r\n')+'\r\n')
  const regionStats=nameRegions({mod,locations:established,states,provinces,anchors,type,localize,width,height})
  const regionDirectory=path.join(mod,'map/strategicregions')
  const lastDays=[30,27,30,29,30,29,30,30,29,30,29,30]
  for(const file of fs.readdirSync(regionDirectory)){
    if(!file.endsWith('.txt'))continue
    const region=fs.readFileSync(path.join(regionDirectory,file),'utf8')
    const weather=region.replace(/\blight_rain(?=\s*=)/g,'rain_light')
      .replace(/(between\s*=\s*\{\s*0\.(\d+)\s+)30\.\2(?=\s*\})/g,
        (_,start,month)=>start+lastDays[Number(month)]+'.'+month)
    if(weather!==region)save('map/strategicregions/'+file,weather)
  }
  return {...railStats,...riverStats,...regionStats,borderRefinements:new Set(edits).size,
    landscape:landscape.count,urbanPixels,newHubs,industrialSites,capitalAirfields,
    orderRelief:{mountainPixelsBefore:order.mountainBefore,mountainPixelsAfter:order.mountainAfter,
      changedProvinces:order.terrainByProvince.size},
    namedPortsAtBerth:locations.filter(l=>l.role==='port'&&ports.has(l.province)).length}
}

module.exports={addDetailedMap}
