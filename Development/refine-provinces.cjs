const {sites,nearest}=require('./tessellate.cjs')
const {countries,countryAt}=require('./political-map.cjs')
const {noise}=require('./world-geography.cjs')

function refineProvinces(width,height,land,geo) {
  const spacing=37, columns=Math.ceil(width/spacing)+6, rows=Math.ceil(height/spacing)+6
  const seaSites=sites(width,height,132,53)
  const capitals=countries.map(c=>[c.x*width/1774,c.y*height/887])
  const points=[]
  for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
    const sx=(col-3+0.13+0.74*noise(col*9,row*9,6,41))*spacing
    const sy=(row-3+0.13+0.74*noise(col*9,row*9,6,71))*spacing
    const x=Math.max(0,Math.min(width-1,Math.round(sx)))
    const y=Math.max(0,Math.min(height-1,Math.round(sy)))
    const i=y*width+x
    const nearCapital=capitals.some(([cx,cy])=>(cx-x)**2+(cy-y)**2<98**2)
    const isthmus=x>width*0.526&&x<width*0.594&&y>height*0.29&&y<height*0.365
    const coastal=land[i]===1&&geo.distance[i]<64
    const terrain=geo.biomes[geo.surfaces[i]].key
    const keep=nearCapital||isthmus||coastal?1:terrain==='mountain'||terrain==='desert'?0.49:0.71
    const angle=noise(x,y,240,37)*Math.PI
    points.push({sx,sy,active:noise(col*13,row*13,8,91)<keep,
      cos:Math.cos(angle),sin:Math.sin(angle),stretch:terrain==='mountain'?1.38:1.12})
  }
  // Low-frequency displacement gives boundaries curved segments without pixel noise.
  const hWarp = (x,y,k) => 17*(noise(x,y,80,k)-0.5)+6*(noise(x,y,26,k+1)-0.5)
  const cells=new Int32Array(width*height),owner=new Uint8Array(width*height)
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const i=y*width+x,type=land[i]
    const country=type===1?countryAt(x,y,width,height):0
    owner[i]=country
    let center
    if(type!==1){
      center=nearest(x+11*Math.sin(y/73),y+12*Math.sin(x/92),seaSites)
    }else{
      const wx=x+hWarp(x,y,102),wy=y+hWarp(x,y,121)
      const cx=Math.floor(wx/spacing)+3,cy=Math.floor(wy/spacing)+3
      let best=Infinity
      center=Math.max(0,Math.min(points.length-1,cy*columns+cx))
      for(let r=Math.max(0,cy-3);r<=Math.min(rows-1,cy+3);r++)for(let c=Math.max(0,cx-3);c<=Math.min(columns-1,cx+3);c++){
        const id=r*columns+c,p=points[id]
        if(!p.active)continue
        const dx=wx-p.sx,dy=wy-p.sy
        const a=(dx*p.cos+dy*p.sin)/p.stretch
        const b=dy*p.cos-dx*p.sin
        const d=a*a+b*b
        if(d<best){best=d;center=id}
      }
    }
    cells[i]=((countries.length+1)*type+country)*100000+center
  }
  return {cells,owner}
}
module.exports={refineProvinces}

