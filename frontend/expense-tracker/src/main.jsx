import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BASE_URL } from './utils/apiPaths'

// wake the API early (free hosting tiers sleep when idle)
fetch(`${BASE_URL}/api/v1/health`).catch(() => {})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
