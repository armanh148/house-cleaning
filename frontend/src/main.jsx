import React, { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import homeMarkup from './content-home.html?raw'
import { initInteractiveUI } from './ui-controls.js'
import { initAnimations } from './animations.js'

function HomeApp() {
  useEffect(() => {
    let cancelled = false
    let ctx
    ;(async () => {
      await initInteractiveUI()
      if (cancelled) return
      ctx = initAnimations()
    })()
    return () => {
      cancelled = true
      if (ctx && typeof ctx.revert === 'function') ctx.revert()
    }
  }, [])

  return <div dangerouslySetInnerHTML={{ __html: homeMarkup }} />
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HomeApp />
  </React.StrictMode>,
)
