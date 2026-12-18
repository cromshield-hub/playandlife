import * as T from 'three'
import { questions } from './questions.js'
import { round } from './round.js'
import { deck } from './cards.js'
import { questionAt, answersAt, settledAt } from './reveal.js'
import { magic } from './magic.js'

export function quiz(scene,host,player,camera,canvas,aim){
 const $=s=>document.querySelector(s)
 const ui=$('#tabletop'),bubble=$('#speech'),line=$('#leader path'),guide=$('#leader line')
 const tray=$('#sheet'),choices=$('#choices'),actions=$('#advance')
 const effects=magic(scene,host)
 const cards=deck(scene,camera)
 const arms=[0,1].map(i=>player.root.getObjectByName('shoulder'+i))
 let press,reading=0
 canvas.addEventListener('pointerdown',e=>{press=[e.clientX,e.clientY]})
 canvas.addEventListener('pointerup',e=>{
  if(phase!=='question'||!press||Math.hypot(press[0]-e.clientX,press[1]-e.clientY)>12)return
  const index=cards.pick(e)
  if(index>=0)choose(index)
 })
 canvas.addEventListener('pointermove',e=>{
  if(phase!=='question'||e.pointerType!=='mouse')return
  const index=cards.pick(e)
  cards.highlight(index)
  canvas.style.cursor=index>=0?'pointer':''
 })
 let game,phase='welcome',time=0,started=false,firstMiss=true
 function step(next){
  phase=next
  ui.dataset.phase=next
  time=0
  actions.replaceChildren()
 }
 function say(title,why=''){
  bubble.hidden=!title
  $('#leader').style.display=title?'':'none'
  $('#speech p').textContent=title
  $('#speech span').textContent=why
 }
 function button(label,fn,style='gold'){
  const b=document.createElement('button')
  b.className=style
  b.textContent=label
  b.onclick=fn
  actions.append(b)
 }
 function welcome(visible){
  if(started)return
  ui.hidden=!visible
  if(!visible)return
  step('welcome')
  say('기다렸어요. 오늘은 딱 열 번만, 제 마술을 봐 주시겠어요?')
  button('첫 문제 받기',()=>begin(questions))
 }
 function begin(items){
  started=true
  document.body.classList.add('playing')
  game=round(items)
  firstMiss=true
  deal()
 }
 function deal(){
  effects.reset()
  step('deal')
  cards.prepare(game)
  say('')
  aim(-.29)
  choices.replaceChildren()
  tray.hidden=true
 }
 function meta(){
  $('#meta span').textContent='PART 5　·　'+String(game.index+1).padStart(2,'0')+' / '+game.items.length
  $('#meta span:last-child').textContent='정답 '+game.score+'개'
 }
 function show(){
  step('question')
  aim(-.775)
  meta()
  const q=game.current
  $('#sentence').textContent=q.sentence
  tray.hidden=false
  tray.className='on-table'
  q.choices.forEach((item,i)=>{
   const b=document.createElement('button')
   b.onfocus=()=>cards.highlight(i)
   const letter=document.createElement('i')
   letter.textContent='ABCD'[i]
   b.append(letter,item)
   b.onclick=()=>choose(i)
   choices.append(b)
  })
 }
 function choose(index){
  if(phase!=='question')return
  const q=game.current,answer=q.choices[index]
  if(!game.choose(answer))return
  const hit=answer===q.key
  cards.mark(answer)
  canvas.style.cursor=''
  step(hit?'gift':'miss')
  aim(camera.aspect<1 ? -.038 : -.145)
  meta()
  const key=q.choices.indexOf(q.key)
  const label='ABCD'[key]
  for(const [i,b] of Array.from(choices.children).entries()){
   b.disabled=true
   if(i===key)b.className='good'
   else if(i===index)b.className='bad'
  }
  $('#sentence').textContent=q.sentence.replace('______',q.key)
  const opener=firstMiss?'커피 드실래요? 아직 졸리신가 봐요.':q.wrong
  say(hit?q.right:opener,(hit?'정답 ':'오답이에요. 정답은 ')+label+'번 '+q.key+'. '+q.why)
  if(!hit){
   firstMiss=false
   button(game.index+1===game.items.length?'결과 보기':'다음 문제',advance)
  }else{
   button('해설 더 읽기',()=>{
    step('paused')
    button(game.index+1===game.items.length?'결과 보기':'다음 문제',()=>{step('gift');time=5.39})
   },'pause')
  }
 }
 function advance(){
  if(!game.next())return
  if(!game.done)return deal()
  effects.reset()
  step('result')
  cards.clear()
  tray.className=''
  aim(-.08)
  choices.replaceChildren()
  const missed=game.missed
  say(missed.length?'한 잔 더 하시겠어요? 놓친 카드만 따로 모아 뒀답니다.':'전부 맞히셨네요. 아무래도 마술사는 당신인가 봅니다.')
  $('#meta span').textContent='PART 5　·　수업 종료'
  $('#meta span:last-child').textContent='장미 '+game.score+'송이'
  $('#sentence').textContent=game.score+' / '+game.items.length+' 정답'
  if(missed.length)button('오답 '+missed.length+'개 다시 풀기',()=>begin(missed))
  button('열 문제 다시 풀기',()=>begin(questions))
 }
 window.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||phase!=='question')return
  const letter=e.key.toUpperCase()
  if(/^[A-D1-4]$/.test(letter))choose('ABCD1234'.indexOf(letter)%4)
 })
 const mouth=new T.Vector3()
 function point(){
  if(bubble.hidden||ui.hidden)return
  camera.updateMatrixWorld()
  host.head.localToWorld(mouth.set(0,-.118,.299)).project(camera)
  const x=T.MathUtils.clamp((mouth.x+1)*innerWidth/2,3,innerWidth-3)
  const y=T.MathUtils.clamp((1-mouth.y)*innerHeight/2,3,innerHeight-3)
  // Move above his face when the player looks up. Use separate thresholds
  // so a slight motion at the boundary never makes the bubble flicker.
  const above=bubble.classList.contains('above')
  const flip=y>innerHeight*(above ? .54 : .59)
  if(above!==flip)bubble.classList.toggle('above',flip)
  const r=bubble.getBoundingClientRect()
  // The outline and curved tail form one closed path, with no seam at the base.
  const {left:L,right:R,top:U,bottom:B,width:w,height:h}=r
  const rx=Math.min(.16*w,.83*h),bend=h*.48
  const base=L+w*.355
  const half=Math.min(19,w*.04)
  const edge=flip?B:U
  const distance=Math.max(1,Math.hypot(x-base,y-edge))
  const offscreen=Math.abs(mouth.x)>1||Math.abs(mouth.y)>1
  const inset=offscreen?0:Math.min(innerHeight*.079,distance*.48)
  const length=Math.min(distance-inset,innerHeight*.21)
  const tipX=base+(x-base)*length/distance
  const tipY=edge+(y-edge)*length/distance
  const curve=base+(tipX-base)*.22
  const mid=edge+(tipY-edge)*.59
  const side=flip?-half:half
  const tail=`L${base-side} ${edge} Q${curve} ${mid} ${tipX} ${tipY} Q${curve+side} ${mid} ${base+side} ${edge}`
  guide.style.display=offscreen?'':'none'
  if(offscreen){
   guide.setAttribute('x1',tipX)
   guide.setAttribute('y1',tipY)
   guide.setAttribute('x2',x)
   guide.setAttribute('y2',y)
  }
  line.setAttribute('d',`M${L+rx} ${U} ${flip?'':tail} L${R-rx} ${U}
   C${R-rx*.26} ${U} ${R} ${U+bend*.31} ${R} ${U+bend}
   C${R} ${B-bend*.34} ${R-rx*.28} ${B} ${R-rx} ${B}
   ${flip?tail:''} L${L+rx} ${B} C${L+rx*.26} ${B} ${L} ${B-bend*.31} ${L} ${B-bend}
   C${L} ${U+bend*.34} ${L+rx*.28} ${U} ${L+rx} ${U} Z`)
 }
 function update(dt){
  if(ui.hidden)return
  time+=dt
  const target=phase==='question'?1:phase==='deal'?T.MathUtils.smoothstep(time,answersAt-.06,settledAt):0
  reading=T.MathUtils.lerp(reading,target,1-Math.exp(-dt*7))
  const spread=phase==='welcome'?0:phase==='deal'?T.MathUtils.smoothstep(time,0,.55):1
  arms.forEach((arm,i)=>{
   const k=i*2-1
   arm.rotation.set(-1.106-.144*spread,k*.24*spread,k*(.14+.2*spread))
  })
  if(phase==='deal'&&time>=settledAt)show()
  if(phase==='gift'&&time>=5.4)actions.replaceChildren()
  if(phase==='gift'&&time>=6.1)advance()
  if(phase==='deal'){
   // Keep the hand in frame through the second flick, then focus on the choices.
   const follow=T.MathUtils.smoothstep(time,.14,questionAt)
   const settle=T.MathUtils.smoothstep(time,answersAt,settledAt-.05)
   aim(-.29-.27*follow-.215*settle)
  }
  effects.update(camera,phase==='paused'?'gift':phase,phase==='paused'?2:time,camera.aspect<1)
  cards.update(phase==='deal'?time:settledAt)
  point()
 }
 return {welcome,update,get dealing(){return phase==='deal'},
  get question(){return phase==='question'},
  fieldOfView(base,pitch){
   const fit=2*Math.atan(Math.max(.426,.455/camera.aspect))*180/Math.PI
   return T.MathUtils.lerp(base,fit,reading*T.MathUtils.smoothstep(-pitch,.25,.72))
  }
 }
}
