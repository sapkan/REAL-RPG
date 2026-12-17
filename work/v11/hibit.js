// Bake each pose to a fixed sprite grid and group nearby paint shades into
// solid pixel clusters. Close-ups enlarge these texels at display time.
const HiBit=(()=>{
 function bake(source,width,height=width){
  const tile=document.createElement('canvas')
  tile.width=width
  tile.height=height
  const ctx=tile.getContext('2d',{willReadFrequently:true})
  ctx.imageSmoothingQuality='medium'
  ctx.drawImage(source,0,0,width,height)
  const pixels=ctx.getImageData(0,0,width,height)
  const rgba=pixels.data
  for(let i=0;i<rgba.length;i+=4){
   const alpha=rgba[i+3]
   if(!alpha)continue
   if(alpha<96){rgba[i+3]=0;continue}
   rgba[i+3]=alpha<150?112:255
   // Snap light and chroma separately so adjoining areas share a shade
   // without changing a red robe into brown or flattening skin tones.
   const light=rgba[i]*.2126+rgba[i+1]*.7152+rgba[i+2]*.0722
   const shade=18*Math.round((light+(light-115)*.075)/18)
   for(let channel=0;channel<3;channel++){
    const color=rgba[i+channel]-light
    rgba[i+channel]=shade+9*Math.round(color/9)
   }
  }
  ctx.putImageData(pixels,0,0)
  return tile
 }
 return {bake}
})()
