import { quiz } from './quiz.js'
import * as T from 'three'
import { load } from 'game-assets'
import { seat } from './cast.js'

const canvas=document.querySelector('canvas'), note=document.querySelector('output')
const action=document.querySelector('#action'), room=document.querySelector('#room')
const {sin,cos,PI}=Math, {clamp,smoothstep,lerp}=T.MathUtils
function slide(screen){
 const c=document.createElement('canvas')
 c.width=1536
 c.height=864
 const g=c.getContext('2d')
 const bg=g.createRadialGradient(768,430,0,768,430,890)
 bg.addColorStop(0,'#30434c')
 bg.addColorStop(1,'#131e2a')
 g.fillStyle=bg
 g.fillRect(0,0,1536,864)
 g.strokeStyle='#debb76'
 g.lineWidth=2
 for(const i of [36,47])g.strokeRect(i,i,1536-i*2,864-i*2)
 g.textAlign='center'
 g.fillStyle='#edce91'
 g.font='52px Georgia'
 g.fillText('✦   ♠   ✦',768,298)
 g.font='bold 112px Batang, serif'
 g.fillStyle='#fff0d3'
 g.fillText('당신을 위한 마술',768,468)
 g.font='48px serif'
 g.fillStyle='#e6c38a'
 g.fillText('―　토익 챕터 5　―',768,594)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 screen.material.map=map
}

async function start(){
 const renderer=new T.WebGLRenderer({canvas,antialias:true})
 const camera=new T.PerspectiveCamera(50,1,.018,50)
 const scene=new T.Scene()
 scene.background=new T.Color(0xf7dfbc)
 const [stage,table,na,lee]=await Promise.all(['woojung-205','magic-table-v1','na-radio-v1','rose-v1-lee'].map(load))
 slide(stage.screen)
 const player=seat(na,-1), host=seat(lee,1)
 scene.add(stage.root,table.root,player.root,host.root)
 const sun=new T.DirectionalLight(0xffdfac,2.06)
 sun.position.set(-5,3.24,2.15)
 sun.target.position.set(0,.58,0)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:14})
 sun.shadow.mapSize.set(1536,1536)
 sun.shadow.normalBias=.007
 sun.shadow.bias=-.00025
 sun.shadow.radius=3
 scene.add(sun,sun.target,new T.HemisphereLight(0xfff6e9,0xe2c7c0,1.54))
 const spot=new T.PointLight(0xffe7c8,3,4)
 spot.position.set(0,2.25,.42)
 scene.add(spot)
 function resize(){
  renderer.setPixelRatio(Math.min(1.65,devicePixelRatio))
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
  camera.aspect=canvas.clientWidth/canvas.clientHeight
  camera.updateProjectionMatrix()
 }
 resize()
 window.addEventListener('resize',resize)

 const restPitch=-.205
 let mode,begin,yaw,pitch,h=0,v=0,last
 const eye=player.eyes()
 const game=quiz(scene,host,player,camera,canvas,angle=>{h=0;v=angle})
 function change(next){
  mode=next
  canvas.dataset.view=mode
  game.welcome(mode==='eyes')
  begin=performance.now()
  yaw=h=0
  pitch=v=restPitch
  player.head.visible=mode!=='eyes'
  room.hidden=mode==='intro'
  action.hidden=false
  room.textContent=mode==='wide'?'내 시점으로':'강의실 보기'
  action.textContent=mode==='intro'?'건너뛰기':'다시 보기'
  note.value=mode==='intro'?'당신을 위한 마술  ·  토익 챕터 5':mode==='wide'?'우정정보관 205호　/　강의실 전경':
   matchMedia('(pointer:coarse)').matches?'화면을 쓸어 시선을 움직이세요':'마우스를 위로 움직여 장미 신사를 바라보세요'
 }
 action.onclick=()=>change(mode==='intro'?'eyes':'intro')
 room.onclick=()=>change(mode==='wide'?'eyes':'wide')
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  last=e
 }
 canvas.onpointermove=e=>{
  if(mode!=='eyes'||game.dealing)return
  // Keep the card targets still as the cursor moves between answers.
  if(game.question&&e.pointerType==='mouse'){
   const look=smoothstep(e.clientY/canvas.clientHeight,0,.145)
   h=0
   v=lerp(.025,-.775,look)
   return
  }
  if(e.pointerType==='mouse'){
   h=(e.clientX/canvas.clientWidth-.5)*1.52
   const y=e.clientY/canvas.clientHeight
   v=y<.5 ? lerp(.195,restPitch,y*2) : lerp(restPitch,-1.32,y*2-1)
  }else if(last&&canvas.hasPointerCapture(e.pointerId)){
   h=clamp(h+(e.clientX-last.clientX)*.005,-.83,.83)
   v=clamp(v-(e.clientY-last.clientY)*.005,-1.32,.26)
  }
  last=e
  note.value=''
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let prev=0
 function draw(now){
  if(!prev)begin=now
  const dt=clamp((now-prev)/1000,0,.45)
  prev=now
  const t=Math.max(0,(now-begin)/1000)
  player.animate(now/1000)
  host.animate(now/1000)
  if(mode==='intro'&&t>=9)change('eyes')
  const portrait=clamp(1-camera.aspect,0,.6)
  let fov=61+portrait*34
  if(mode==='intro'){
   const arc=smoothstep(t,0,8.2),drop=smoothstep(t,7,9)
   const angle=lerp(1.49,PI*3,arc)
   const radius=1.94+portrait*1.35+.42*sin(arc*PI)
   camera.position.set(radius*cos(angle),1.42+.51*sin(arc*PI)+.65*arc,radius*sin(angle))
   // Clear the crown before descending into the optical centre.
   const overhead=smoothstep(t,7.04,8.24)
   camera.position.x=lerp(camera.position.x,eye.x,overhead)
   camera.position.z=lerp(camera.position.z,eye.z,overhead)
   camera.position.y=lerp(camera.position.y,eye.y,drop)
   camera.position.y+=.29*sin(drop*PI)
   player.head.visible=camera.position.distanceTo(eye)>.29
   const focus=lerp(0,.54,overhead)
   camera.lookAt(focus,lerp(.915,eye.y+(.54-eye.x)*Math.tan(restPitch),overhead),0)
   fov=lerp(47+portrait*34,fov,smoothstep(t,6.85,8.76))
  }else if(mode==='wide'){
   camera.position.set(-2.39,2.38,11.77)
   camera.lookAt(.5,1.18,1.93)
   fov=54+portrait*55
  }else{
   const a=1-Math.exp(-dt*14)
   yaw=lerp(yaw,h,a)
   pitch=lerp(pitch,v,a)
   camera.position.copy(player.eyes())
   const {x,y,z}=camera.position
   camera.lookAt(x+cos(yaw),y+Math.tan(pitch),z+sin(yaw))
  }
  camera.fov=game.fieldOfView(fov,pitch)
  camera.updateProjectionMatrix()
  game.update(dt)
  renderer.render(scene,camera)
 }
 renderer.compile(scene,camera)
 change(reduced?'eyes':'intro')
 renderer.setAnimationLoop(draw)
}
start().catch(e=>{note.value=e.message;console.error(e)})
