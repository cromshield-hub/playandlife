import * as THREE from 'three'
import { load } from 'game-assets'

const status = document.querySelector('output')
async function start() {
  const canvas = document.querySelector('canvas')
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  const camera = new THREE.PerspectiveCamera(34, 1, 0.02, 300)
  camera.position.set(-0.49, 1.43, 1.91)
  camera.lookAt(-0.12, 1.38, 0.08)
  const scene = new THREE.Scene()
  const [stage, hero] = await Promise.all([load('anam-2003'), load('rose-v1-lee')])
  const key = new THREE.DirectionalLight(0xffe2c3, 1.5)
  key.position.set(-2, 4, 4)
  scene.add(stage.root, hero.root, key, new THREE.HemisphereLight(0xfff3e3, 0x95889c, 1))
  const mixer = new THREE.AnimationMixer(hero.root)
  const draw = () => renderer.render(scene, camera)
  new ResizeObserver(() => {
    camera.aspect = canvas.clientWidth / canvas.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    draw()
  }).observe(canvas)

  const idle = () => { status.value = '동작을 골라 보세요' }
  idle()
  mixer.addEventListener('finished', () => {
    renderer.setAnimationLoop(null)
    idle()
  })
  for (const button of document.querySelectorAll('[data-clip]')) {
    const clip = THREE.AnimationClip.findByName(hero.animations, button.dataset.clip)
    if (!clip) throw Error('Missing clip ' + button.dataset.clip)
    button.disabled = false
    button.onclick = () => {
      mixer.stopAllAction()
      mixer.clipAction(clip).reset().setLoop(THREE.LoopOnce, 1).play()
      status.value = button.textContent + ' 재생 중'
      let last = performance.now()
      renderer.setAnimationLoop(now => {
        mixer.update(Math.max(0, now - last) / 1000)
        last = now
        draw()
      })
    }
  }
}
start().catch(error => {
  status.value = error.message
  console.error(error)
})
