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

// Let the store load behind the opening artwork, once per installed app session.
const launch = document.getElementById('arp-launch')
if (launch) {
  const installed = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches
  let skip = !installed || !['/', '/gallery', '/shop'].includes(location.pathname)
  try {
    if (!skip) {
      skip = sessionStorage.getItem('arp-opened') === '1'
      sessionStorage.setItem('arp-opened', '1')
    }
  } catch { /* Storage may be disabled. */ }
  if (skip) launch.remove()
  else {
    const dismiss = () => launch.remove()
    launch.addEventListener('animationend', e => {
      if (e.animationName === 'arp-exit') dismiss()
    })
    launch.addEventListener('click', dismiss)
    setTimeout(dismiss, 1700)
  }
}
