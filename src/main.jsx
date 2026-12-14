import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App'
import { initTelemetry } from './utils/telemetry'

// Chandransh : React render hone se pehle hi global error, Web Vitals aur trace system chalu kar dete hain.
initTelemetry()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
