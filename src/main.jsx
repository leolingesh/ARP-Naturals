import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Avoid blocking the storefront when the external font service is slow.
const fonts = document.getElementById("store-fonts")
if (fonts) fonts.media = "all"

const root = document.getElementById('root')
const launch = document.getElementById('arp-launch')

// Mount the storefront only after the reveal, so home animations start in view.
function showStore() {
  launch?.remove()
  root.inert = false
  createRoot(root).render(<StrictMode><App /></StrictMode>)
}

function start() {
  if (!launch) return showStore()
  if (!['/', '/gallery', '/shop'].includes(location.pathname) || location.hash) return showStore()
  const button = launch.querySelector('button')
  try {
    if (sessionStorage.getItem('arp-intro-v2') === '1') return showStore()
    sessionStorage.setItem('arp-intro-v2', '1')
    if (localStorage.getItem('arp-tamil') === 'true') {
      document.documentElement.lang = 'ta'
      button.textContent = 'தவிர் →'
    }
  } catch { /* Storage may be disabled. */ }

  root.inert = true
  launch.classList.add('opening')
  button.focus({preventScroll:true})
  const dismiss = () => {
    if (!launch.isConnected) return
    clearTimeout(timeout)
    showStore()
  }
  const timeout = setTimeout(dismiss, 3300)
  launch.addEventListener('animationend', e => {
    if (e.target === launch && e.animationName === 'arp-exit') dismiss()
  })
  launch.addEventListener('keydown', e => {
    if (e.key === 'Escape') dismiss()
  })
  launch.addEventListener('click', dismiss)
}

start()
