import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { Picker } from './apps/Picker'

createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <Picker />
  </React.StrictMode>
)
