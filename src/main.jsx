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
