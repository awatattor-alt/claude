import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import './i18n'
import i18n from 'i18next'

function HtmlDirController() {
  useEffect(() => {
    const html = document.documentElement
    const lng = i18n.language || 'en'
    const dir = lng === 'ar' ? 'rtl' : 'ltr'
    html.setAttribute('lang', lng)
    html.setAttribute('dir', dir)
  }, [])
  return null
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HtmlDirController />
    <App />
  </StrictMode>,
)
