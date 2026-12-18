import * as T from 'three'

const {PI,sin}=Math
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
 const room=n?w-102:w-158
 let font=n?92:107, lines
 do{
  g.font='bold '+font+'px Georgia, serif'
  lines=['']
  for(const word of text.split(' ')){
   const add=(lines.at(-1)+' '+word).trim()
   if(lines.at(-1)&&g.measureText(add).width>room)lines.push(word)
   else lines[lines.length-1]=add
  }
  if(lines.length<=(n?2:4)&&lines.every(l=>g.measureText(l).width<=room))break
  font-=3
 }while(font>38)
 g.fillStyle=ink
 g.textAlign=n?'center':'left'
 const spacing=font*(n?1.08:1.21)
 lines.forEach((s,i)=>g.fillText(s,n?w/2:78,(n?220:449)+(i-(lines.length-1)/2)*spacing,room))
 map.needsUpdate=true
}

export function deck(scene,hand,camera){
 // Plane local right = world +Z, top = +X, face = +Y.
 const flat=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(
  new T.Vector3(0,0,1),new T.Vector3(1,0,0),new T.Vector3(0,1,0)))
 const paper=new T.ShapeGeometry(shape,5)
 const uv=paper.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)+.5,uv.getY(i)+.5)
 const cards=Array.from({length:5},(_,i)=>{
  const map=mapCanvas(!i)
  const mesh=new T.Mesh(paper,new T.MeshBasicMaterial({map}))
  mesh.name=i?'choice-'+'ABCD'[i-1]:'question'
  const back=new T.Mesh(paper,new T.MeshBasicMaterial({color:0x812c42,side:T.BackSide}))
  mesh.add(back)
  const shade=new T.Mesh(paper,new T.MeshBasicMaterial({color:0x0b0a15,transparent:true,opacity:.36,depthWrite:false}))
  shade.quaternion.copy(flat)
  mesh.visible=shade.visible=false
  scene.add(mesh,shade)
  return {mesh,shade,map,origin:new T.Vector3(),i}
 })
 let q,counter,hover=-1,active=false
 function prepare(game){
  q=game.current
  counter=String(game.index+1).padStart(2,'0')+'  /  '+game.items.length
  hover=-1
  active=true
  for(const c of cards){
   c.released=false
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
  const small=camera.aspect<.82
  for(const c of cards){
   const {i,mesh,shade}=c
   const delay=i ? .58+(i-1)*.158:.13
   mesh.visible=shade.visible=t>=delay
   if(!mesh.visible)continue
   if(!c.released){
    hand.getWorldPosition(c.origin)
    c.origin.y+=.015
    c.released=true
   }
   const a=smoothstep(t,delay,delay+(i ? .52:.67))
   const lift=sin(a*PI)
   const x=i?(i<3?-.088:-.224):.142
   const w=i?(small ? .197:.239):.596
   const d=i ? .12:.302
   const z=i?(i%2?-1:1)*(w/2+.011):0
   const raised=i&&hover===i-1 ? .012:0
   mesh.position.set(x,.746+raised,z).lerp(c.origin,1-a)
   mesh.position.y+=lift*(i ? .107:.174)
   mesh.quaternion.copy(flat)
   mesh.rotateY((1-a)*PI)
   mesh.rotateZ((1-a)*(.5-i*.22))
   mesh.scale.set(w,d,1).multiplyScalar(.14+.86*Math.sqrt(a))
   shade.position.set(mesh.position.x-.004,.743,mesh.position.z+.004)
   shade.scale.copy(mesh.scale).multiplyScalar(raised?1.045:1.012)
   shade.material.opacity=.34*(1-.82*lift)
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
  cards.forEach(({mesh,shade})=>mesh.visible=shade.visible=false)
 }
 return {prepare,mark,highlight,update,pick,clear}
}
