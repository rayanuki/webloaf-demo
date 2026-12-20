import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './style.css'

// Test aid: ?insets=top,right,bottom,left (px) fakes safe-area insets on a desktop browser.
const q = new URLSearchParams(location.search).get('insets')
if (q) {
  const [t, r, b, l] = q.split(',').map((n) => `${parseInt(n) || 0}px`)
  const st = document.documentElement.style
  st.setProperty('--sa-t', t); st.setProperty('--sa-r', r || '0px'); st.setProperty('--sa-b', b || '0px'); st.setProperty('--sa-l', l || '0px')
}

createRoot(document.getElementById('root')).render(<App />)
