import * as T from 'three'

const {sin,cos,PI}=Math
const {smoothstep}=T.MathUtils

// Move the very same rose from the magician's grip to the audience, then
// restore its exact parent-relative transform for the next deal.
export function magic(scene,host){
 const node=name=>host.root.getObjectByName(name)
 const stem=node('Part_11'),bud=node('Part_12')
 const arm=node('shoulder1'),wrist=node('hand1'),giftArm=node('shoulder0')
 const grip=stem.parent,rest=stem.position.clone(),rotation=stem.quaternion.clone(),size=stem.scale.clone()
 const armRest=giftArm.quaternion.clone()
 const start=new T.Vector3(),initial=new T.Quaternion()
 const spin=new T.Quaternion().setFromEuler(new T.Euler(.12,.75,-.28))
 const spark=new T.Shape()
 for(let i=0;i<8;i++){
  const a=i*PI/4,r=i%2?.25:1
  spark[i?'lineTo':'moveTo'](r*cos(a),r*sin(a))
 }
 const star=new T.ShapeGeometry(spark)
 const stars=Array.from({length:32},(_,i)=>{
  const obj=new T.Mesh(star,new T.MeshBasicMaterial({color:[0xffd262,0xfff5c6,0xffffff][i%3],side:T.DoubleSide}))
  obj.visible=false
  scene.add(obj)
  return obj
 })
 function reset(){
  grip.add(stem)
  stem.position.copy(rest)
  stem.quaternion.copy(rotation)
  stem.scale.copy(size)
  stem.visible=true
  giftArm.quaternion.copy(armRest)
  arm.rotation.set(-1.106,0,.14)
  wrist.rotation.set(.16,0,0)
  stars.forEach(s=>s.visible=false)
 }
 const center=new T.Vector3()
 function update(camera,phase,t,portrait){
  const deal=phase==='deal'
  const gift=phase==='gift'
  const sweep=deal?smoothstep(t,0,.61)-smoothstep(t,.69,1.57):0
  const open=phase==='welcome'?0:deal?smoothstep(t,.7,1.56):1
  arm.rotation.set(-1.106-.53*sweep-.176*open,-.77*sweep+.29*open,.14-.29*sweep+.25*open)
  wrist.rotation.set(.16-.35*sweep,0,sweep*.48)
  host.head.rotation.x+=sweep*.28
  if(!deal&&!gift)return
  if(gift){
   const reach=smoothstep(t,0,.62)-smoothstep(t,1,1.88)
   giftArm.quaternion.copy(armRest)
   giftArm.rotateX(-.58*reach)
   host.head.rotation.z=-.075+.11*reach
   if(t<.46)return
   if(stem.parent===grip){
    scene.attach(stem)
    start.copy(stem.position)
    initial.copy(stem.quaternion)
   }
   const a=smoothstep(t,.46,1.52)
   const pop=smoothstep(t,5.4,5.64)
   const dest=new T.Vector3(-.035,portrait ? .944 : .976,portrait ? .093 : .154)
   stem.position.lerpVectors(start,dest,a)
   stem.position.y+=.13*sin(PI*a)+.012*sin(3*t)*a
   stem.quaternion.slerpQuaternions(initial,spin,a)
   stem.rotateY(.3*sin(t*2)*a)
   stem.scale.setScalar(.511*(1-.19*a))
   bud.getWorldPosition(center)
   stem.visible=pop<.37
  }else{
   wrist.getWorldPosition(center)
  }
  const burst=gift?smoothstep(t,5.4,6.03):0
  stars.forEach((s,i)=>{
   const a=i*2.4+t*.43
   const r=(.08+.072*(i%7)/6+burst*.32)*(deal ? .72 : 1)
   s.position.copy(center)
   s.position.z+=cos(a)*r
   s.position.y+=sin(a)*r
   s.position.x+=.045*sin(i*3.1)
   s.quaternion.copy(camera.quaternion)
   s.rotateZ(.35*sin(a*5))
   const flash=.5+.5*cos(i*8+t*7)
   const k=deal?sweep*.76:smoothstep(t,.46,.89)*(1-burst)
   s.scale.setScalar((.003+.014*flash+.025*sin(burst*PI))*k)
   s.visible=k>.005
  })
 }
 return {reset,update}
}
