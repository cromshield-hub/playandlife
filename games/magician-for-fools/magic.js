import * as T from 'three'
import { questionAt, answersAt } from './reveal.js'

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
  // Sweep across the felt and back. Each wrist flick ends on a reveal.
  const stroke=at=>smoothstep(t,at-.27,at)-smoothstep(t,at,at+.2)
  const first=deal?stroke(questionAt):0, second=deal?stroke(answersAt):0
  const sweep=first+second
  const cross=deal?smoothstep(t,questionAt-.31,questionAt+.055)
   -smoothstep(t,answersAt-.31,answersAt+.055):0
  const open=phase==='welcome'?0:deal?smoothstep(t,0,.2):1
  arm.rotation.set(-1.106-.176*open-.16*sweep,-.38*cross+.29*open,.14+.25*open-.88*cross)
  wrist.rotation.set(.16-.28*sweep,.14*cross,.58*(first-second))
  host.head.rotation.x+=.21*cross+.09*sweep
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
