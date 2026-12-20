import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Avoid blocking the storefront when the external font service is slow.
const fonts = document.getElementById("store-fonts")
if (fonts) fonts.media = "all"

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)


// One intro per tab or installed app session, never during checkout or admin work.
const launch = document.getElementById('arp-launch')
if (launch) {
  let skip = !['/', '/gallery', '/shop'].includes(location.pathname) || !!location.hash
  const button = launch.querySelector('button')
  try {
    if (!skip) {
      skip = sessionStorage.getItem('arp-intro-v2') === '1'
      sessionStorage.setItem('arp-intro-v2', '1')
      if (localStorage.getItem('arp-tamil') === 'true') button.textContent = 'தவிர் →'
    }
  } catch { /* Storage may be disabled. */ }
  if (skip) launch.remove()
  else {
    const root = document.getElementById('root')
    root.inert = true
    launch.classList.add('opening')
    button.focus({preventScroll:true})
    const dismiss = () => {
      clearTimeout(timeout)
      root.inert = false
      launch.remove()
    }
    const timeout = setTimeout(dismiss, 6800)
    launch.addEventListener('animationend', e => {
      if (e.animationName === 'arp-exit') dismiss()
    })
    launch.addEventListener('keydown', e => {
      if (e.key === 'Escape') dismiss()
    })
    launch.addEventListener('click', dismiss)
  }
}
