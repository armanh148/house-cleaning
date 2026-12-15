import React, { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './admin.css'
import adminMarkup from './content-admin.html?raw'
import { initAdmin } from './admin.js'

window.__ADMIN_REACT_MOUNT__ = true

function AdminApp() {
  useEffect(() => {
    initAdmin()
  }, [])

  return <div dangerouslySetInnerHTML={{ __html: adminMarkup }} />
}

createRoot(document.getElementById('admin-root')).render(
  <React.StrictMode>
    <AdminApp />
  </React.StrictMode>,
)
