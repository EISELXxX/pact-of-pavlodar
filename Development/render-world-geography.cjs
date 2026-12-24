const path=require('node:path')
const fs=require('node:fs')
const {PNG}=require('pngjs')
const {clamp, WORLD_WIDTH, WORLD_HEIGHT}=require('./world-geography.cjs')

function shade(rgb,light){return rgb.map(c=>clamp(Math.round(c*light),0,255))}
function mix(a,b,t){return a.map((c,k)=>Math.round(c*(1-t)+b[k]*t))}
function dds(width,height,pixel){
  // 32-bit BGRA with an explicit pitch and channel masks, no mipmaps.
  const bytes=Buffer.alloc(128+width*height*4)
  bytes.write('DDS ',0)
  for(const [offset,value] of [
    [4,124],[8,0x100f],[12,height],[16,width],[20,width*4],[76,32],[80,0x41],[88,32],
    [92,0x00ff0000],[96,0x0000ff00],[100,0x000000ff],[104,0xff000000],[108,0x1000]
  ]) bytes.writeUInt32LE(value,offset)
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const [r,g,b,a]=pixel(x,y)
    const i=128+(y*width+x)*4
    bytes[i]=b;bytes[i+1]=g;bytes[i+2]=r;bytes[i+3]=a
  }
  return bytes
}

function writeGeography({output,save,width,height,labels,provinces,land,capitalMarks,political,geo,water,deposits}){
  const z=geo.heightPixels
  const get=(x,y)=>clamp(y,0,height-1)*width+clamp(x,0,width-1)
  const colorAt=i=>{
    if(land[i]===1)return geo.biomes[geo.surfaces[i]].rgb
    if(land[i]===0)return [75,128,146]
    return mix([19,43,63],[65,126,146],clamp((z[i]-21)/75,0,1))
  }
  const basemap=dds(width/2,height/2,(x,y)=>{
    const i=get(x*2+1,y*2+1)
    // Lighten the diffuse tint so the terrain texture retains detail in game.
    return [...mix(colorAt(i),[169,173,157],land[i]===1?0.34:0),0]
  })
  save('map/terrain/colormap_rgb_cityemissivemask_a.dds',basemap)
  for(let k=0;k<3;k++){
    const step=2**(k+1)
    save('map/terrain/colormap_water_'+k+'.dds',dds(width/step,height/step,(x,y)=>{
      const i=get(x*step+(step>>1),y*step+(step>>1))
      const color=land[i]===1 ? [52,104,126] : colorAt(i)
      return [...color,255]
    }))
  }

  const w=2400,h=1200
  const preview=new PNG({width:w,height:h})
  const pixels=preview.data
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const px=Math.floor((x+0.5)*width/w),py=Math.floor((y+0.5)*height/h)
    const p=get(px,py),altitude=z[p]
    const slope=z[get(px-4,py-4)]-z[get(px+4,py+4)]
    let color=colorAt(p)
    if(land[p]===1){
      const softened=mix(color,mix(colorAt(get(px-3,py)),colorAt(get(px+3,py)),0.5),0.25)
      color=shade(softened,clamp(1.05+slope*0.036+(altitude-105)*0.002,0.57,1.39))
      const above=get(px,py-3),left=get(px-3,py)
      if([above,left].some(q=>land[q]!==1))color=mix(color,[59,54,49],0.37)
      else if([above,left].some(q=>provinces[labels[q]].owner!==provinces[labels[p]].owner)){
        color=mix(color,[42,47,50],0.38)
      }
    }else if(land[p]===2 && altitude>78){
      color=mix(color,[76,147,153],0.15)
    }
    const index=(y*w+x)*4
    pixels[index]=color[0];pixels[index+1]=color[1];pixels[index+2]=color[2];pixels[index+3]=255
  }
  function plot(px,py,radius,color){
    for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){
      if(dx*dx+dy*dy>radius*radius||px+dx<0||px+dx>=w||py+dy<0||py+dy>=h)continue
      const i=((py+dy)*w+px+dx)*4
      pixels[i]=color[0];pixels[i+1]=color[1];pixels[i+2]=color[2]
    }
  }
  for(const line of water.found) for(let i=0;i<line.pixels.length;i++){
    const p=line.pixels[i]
    const x=Math.floor((p%width+0.5)*w/width),y=Math.floor(((p/width|0)+0.5)*h/height)
    plot(x,y,line.maxWidth>=8?1:0,[36,107,139])
    if(line.maxWidth>=8&&i%2===0)plot(x,y,0,[57,147,170])
  }
  for(const {x,y} of capitalMarks){
    const px=Math.floor(x*w/width),py=Math.floor(y*h/height)
    plot(px,py,6,[28,48,58])
    plot(px,py,4,[245,226,164])
    plot(px,py,1,[32,64,78])
  }
  fs.writeFileSync(path.join(output,'physical-base.png'),PNG.sync.write(preview))
  const terrainCounts={}
  for(const p of provinces.slice(1))terrainCounts[p.terrain]=(terrainCounts[p.terrain]??0)+1
  const report={
    terrainCounts,
    lakes:geo.lakes,
    rivers:water.found.map(r=>{
      const xy=p=>[Math.round((p%width)*WORLD_WIDTH/width),Math.round((p/width|0)*WORLD_HEIGHT/height)]
      return{name:r.name,source:xy(r.pixels[0]),mouth:xy(r.pixels.at(-1)),length:r.pixels.length,width:r.maxWidth}
    }),
    discardedRiverCandidates:water.skipped,
    resources:deposits.totals
  }
  fs.writeFileSync(path.join(output,'geography.json'),JSON.stringify(report,null,2)+'\n')
  const names=new Map(political.countries.map(c=>[c.tag,c.name]))
  const table=['Государство;Области;Нефть;Алюминий;Резина;Вольфрам;Сталь;Хром;Уголь;Всего']
  for(const [tag,r] of Object.entries(deposits.totals).sort((a,b)=>b[1].quantity-a[1].quantity)){
    table.push([names.get(tag),r.states,...deposits.minerals.map(key=>r.materials[key]??0),r.quantity].join(';'))
  }
  fs.writeFileSync(path.join(output,'resources.csv'),'\uFEFF'+table.join('\r\n')+'\r\n')
  console.log(JSON.stringify({rivers:report.rivers.length,newLakes:report.lakes.length,
    droppedRiverCandidates:report.discardedRiverCandidates,terrainCounts},null,2))
}
module.exports={writeGeography}
