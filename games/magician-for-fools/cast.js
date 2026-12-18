import * as T from 'three'

const v=(...args)=>new T.Vector3(...args)
const up=v(0,1,0)
function link(node,start,end){
 const dir=end.clone().sub(start)
 node.position.lerpVectors(start,end,.5)
 node.scale.y=dir.length()
 node.quaternion.setFromUnitVectors(up,dir.normalize())
}

// Both performers use the same joint names but have different bind positions.
export function seat({root,actor,animations},side){
 const get=name=>root.getObjectByName(name)
 const hips=get('hips'), body=hips.parent, head=get('head')
 const rose=side===1
 root.updateMatrixWorld(true)
 const unit=body.getWorldScale(v()).x
 hips.position.set(0,.526/unit,0)
 hips.rotation.set(0,0,0)
 get('spine').rotation.set(.05,0,0)
 get('chest').rotation.set(0,0,0)
 get('neck').rotation.set(-.05,0,0)
 head.rotation.set(rose ? -.01 : -.04,0,rose ? -.075 : 0)
 for(const i of [0,1]){
  const k=i*2-1
  const hip=hips.position.clone().add(v(k*.163,0,0))
  const knee=v(k*.19,.465/unit,.375/unit)
  const foot=v(k*.207,0,(.296-.013*k)/unit)
  link(get('thigh'+i),knee,hip)
  link(get('calf'+i),foot.clone().add(v(0,.155,0)),knee)
  const ankle=get('ankle'+i)
  ankle.position.copy(foot)
  ankle.rotation.set(0,k*.12,0)
  get('toe'+i).rotation.set(0,0,0)
  const shoulder=get('shoulder'+i),elbow=get('elbow'+i),hand=get('hand'+i)
  if(rose&&!i) continue // Keep the rose and its original wrist grip together.
  // A bent elbow beside the rim, wrist just above the felt.
  shoulder.rotation.set(-1.106,0,k*.14)
  elbow.rotation.set(rose ? -.458 : -.532,k*.17,0)
  hand.rotation.set(rose ? .16 : .30,0,0)
 }
 root.rotation.y=-side*Math.PI/2
 root.updateMatrixWorld(true)
 root.position.copy(v(side*.704,.526,0).sub(hips.getWorldPosition(v())))
 root.updateMatrixWorld(true)
 root.traverse(n=>{if(n.isMesh)n.castShadow=true})
 const mixer=rose ? new T.AnimationMixer(root) : null
 const blinkClip=animations?.find(clip=>clip.name==='blink')
 if(mixer) mixer.clipAction(blinkClip).play()
 const left=get('eyeLeft'),right=get('eyeRight')
 const eyes=()=>left.getWorldPosition(v()).lerp(right.getWorldPosition(v()),.5)
 return {root,head,eyes,animate(t){
  const phase=t+(rose?1.9:0)
  const blink=1-.94*Math.max(0,Math.cos(phase*1.65))**550
  if(rose){
   head.rotation.x=-.01+.031*Math.sin(phase*1.74)
   head.rotation.y=.033*Math.sin(phase*1.25)
   mixer.setTime(Math.min(t%4.1,blinkClip.duration))
  }else{
   actor.eyes.scale.y=blink
   actor.react({time:t,sway:0,listen:0})
  }
 }}
}
