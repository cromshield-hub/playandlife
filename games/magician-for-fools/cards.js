import * as T from 'three'
import { questionAt, answersAt, cardLayout } from './reveal.js'

const {PI}=Math
const {smoothstep}=T.MathUtils
const shape=new T.Shape()
const radius=.038
shape.moveTo(-.5+radius,-.5)
for(const [x,y,a] of [[1,-1,-PI/2],[1,1,0],[-1,1,PI/2],[-1,-1,PI]]){
 shape.absarc(x*(.5-radius),y*(.5-radius),radius,a,a+PI/2)
}
shape.closePath()

function mapCanvas(big){
 const c=document.createElement('canvas')
 c.width=big?1536:768
 c.height=c.width/2
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=8
 return map
}
function print(map,n,text,status='',counter=''){
 const c=map.image,g=c.getContext('2d')
 const w=c.width,h=c.height
 const ink=status==='good'?'#126248':status==='bad'?'#933243':'#282337'
 const bg=g.createLinearGradient(0,0,w,h)
 bg.addColorStop(0,status==='good'?'#c2ffdc':status==='bad'?'#ffdddb':'#fffcf2')
 bg.addColorStop(1,status==='hover'?'#ffd58a':'#fce8c4')
 g.fillStyle=bg
 g.fillRect(0,0,w,h)
 g.strokeStyle=status?ink:'#af8547'
 for(const pad of [14,25]){
  g.lineWidth=pad===14?6:2
  g.beginPath()
  g.roundRect(pad,pad,w-pad*2,h-pad*2,24)
  g.stroke()
 }
 g.textBaseline='middle'
 const accent='#9b3247'
 if(n===0){
  g.fillStyle=accent
  g.font='bold 48px Georgia'
  g.textAlign='left'
  g.fillText('♠   TOEIC    /    PART 5',75,94)
  g.textAlign='right'
  g.fillText(counter,w-75,94)
  g.fillRect(75,144,w-150,2)
 }else{
  g.fillStyle=ink
  g.textAlign='center'
  g.font='bold 73px Georgia'
  g.fillText('ABCD'[n-1],91,88)
  g.fillStyle=accent
  g.font='52px serif'
  g.fillText(['♠','♥','♦','♣'][n-1],w-89,85)
 }
 const room=n?w-90:w-158
 let font=n?111:107, lines
 do{
  g.font='bold '+font+'px Georgia, serif'
  lines=['']
  for(const word of text.split(' ')){
   const add=(lines.at(-1)+' '+word).trim()
   if(lines.at(-1)&&g.measureText(add).width>room)lines.push(word)
   else lines[lines.length-1]=add
  }
  const fits=lines.every(l=>g.measureText(l).width<=room)
  if(!n&&lines.length<=4&&fits)break
  if(n&&fits&&(lines.length===1||(lines.length===2&&font<=95)))break
  font-=3
 }while(font>38)
 g.fillStyle=ink
 g.textAlign=n?'center':'left'
 const spacing=font*(n?1.08:1.21)
 lines.forEach((s,i)=>g.fillText(s,n?w/2:78,(n?231:449)+(i-(lines.length-1)/2)*spacing,room))
 map.needsUpdate=true
}

// A single transparent flash shared by all cards. Its centre clears before
// the gold flecks at the edge fade, keeping the text legible as it appears.
function flashTexture(){
 const c=document.createElement('canvas')
 c.width=512
 c.height=256
 const g=c.getContext('2d')
 g.translate(256,128)
 g.scale(1,.5)
 const glow=g.createRadialGradient(0,0,0,0,0,250)
 glow.addColorStop(0,'#ffffff00')
 glow.addColorStop(.48,'#fff2ae24')
 glow.addColorStop(.67,'#ffe08aab')
 glow.addColorStop(1,'#ffcc6200')
 g.fillStyle=glow
 g.fillRect(-256,-256,512,512)
 for(let j=0;j<24;j++){
  g.save()
  g.rotate(2*PI*j/24)
  g.translate(157+((j*19)%61),0)
  g.fillStyle=['#fff4b8','#fffdf7','#ffcb64'][j%3]
  const r=11+((j*13)%18)
  g.beginPath()
  for(let k=0;k<8;k++){
   const a=k*PI/4,d=k%2?r*.23:r
   g.lineTo(Math.cos(a)*d,Math.sin(a)*d)
  }
  g.closePath()
  g.fill()
  g.restore()
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 return map
}

export function deck(scene,camera){
 // Plane local right = world +Z, top = +X, face = +Y.
 const flat=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(
  new T.Vector3(0,0,1),new T.Vector3(1,0,0),new T.Vector3(0,1,0)))
 const paper=new T.ShapeGeometry(shape,5)
 const uv=paper.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)+.5,uv.getY(i)+.5)
 const glint=flashTexture()
 const cards=Array.from({length:5},(_,i)=>{
  const map=mapCanvas(!i)
  const mesh=new T.Mesh(paper,new T.MeshBasicMaterial({map}))
  mesh.name=i?'choice-'+'ABCD'[i-1]:'question'
  const flash=new T.Mesh(paper,new T.MeshBasicMaterial({map:glint,transparent:true,depthWrite:false}))
  for(const part of [mesh,flash])part.quaternion.copy(flat)
  const shade=new T.Mesh(paper,new T.MeshBasicMaterial({color:0x0b0a15,transparent:true,opacity:.36,depthWrite:false}))
  shade.quaternion.copy(flat)
  mesh.visible=shade.visible=flash.visible=false
  scene.add(mesh,shade,flash)
  return {mesh,shade,map,flash,i}
 })
 let q,counter,hover=-1,active=false,longAnswers=false
 function prepare(game){
  q=game.current
  counter=String(game.index+1).padStart(2,'0')+'  /  '+game.items.length
  hover=-1
  active=true
  const g=cards[1].map.image.getContext('2d')
  g.font='bold 110px Georgia, serif'
  longAnswers=q.choices.some(word=>g.measureText(word).width>g.canvas.width-90)
  for(const c of cards){
   c.mesh.visible=c.shade.visible=c.flash.visible=false
   print(c.map,c.i,c.i?q.choices[c.i-1]:q.sentence,'',counter)
  }
 }
 function mark(answer){
  hover=-1
  for(const {map,i} of cards){
   const word=q.choices[i-1]
   print(map,i,i?word:q.sentence.replace('______',q.key),word===q.key?'good':word===answer?'bad':'',counter)
  }
 }
 function highlight(next){
  if(hover===next||!q)return
  const old=hover
  hover=next
  for(const j of [old,next])if(j>=0)print(cards[j+1].map,j+1,q.choices[j],j===hover?'hover':'')
 }
 function update(t){
  if(!active)return
  const twoRows=longAnswers||camera.aspect<.93||innerWidth<620
  for(const {i,mesh,shade,flash} of cards){
   const elapsed=t-(i?answersAt:questionAt)
   mesh.visible=shade.visible=elapsed>=0
   flash.visible=elapsed>=0&&elapsed<.42
   if(!mesh.visible)continue
   const {x,z,width,depth}=cardLayout(i,twoRows)
   // The card never travels or flips. It pops out of the felt at its final spot.
   const pop=.35+.70*smoothstep(elapsed,0,.115)-.05*smoothstep(elapsed,.115,.245)
   const raised=i&&hover===i-1 ? .006:0
   mesh.position.set(x,.746+raised,z)
   mesh.scale.set(width*pop,depth*pop,1)
   shade.position.set(x-.003,.743,z+.003)
   shade.scale.copy(mesh.scale).multiplyScalar(raised?1.045:1.012)
   if(flash.visible){
    const spread=.65+1.36*smoothstep(elapsed,0,.38)
    flash.position.set(x,.757,z)
    flash.scale.set(width*spread,depth*spread,1)
    flash.material.opacity=1-smoothstep(elapsed,.11,.42)
   }
  }
 }
 const ray=new T.Raycaster()
 function pick(e){
  ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
  const hit=ray.intersectObjects(cards.map(c=>c.mesh),false)[0]
  return hit?cards.findIndex(c=>c.mesh===hit.object)-1:-1
 }
 function clear(){
  active=false
  cards.forEach(({mesh,shade,flash})=>mesh.visible=shade.visible=flash.visible=false)
 }
 return {prepare,mark,highlight,update,pick,clear}
}
