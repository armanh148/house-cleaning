import './styles.css'
import { initInteractiveUI } from './ui-controls.js'
import { initAnimations } from './animations.js'

window.addEventListener('DOMContentLoaded', async () => {
  await initInteractiveUI()
  initAnimations()
})
