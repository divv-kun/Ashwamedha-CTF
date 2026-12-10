import { createRoot } from 'react-dom/client'
import './styles/index.css'
import About from './components/about/About'
import PalaceEnvironment from './components/shared/PalaceEnvironment'
import { RegisterProvider } from './components/register/RegisterContext'
const params = new URLSearchParams(location.search)
const pad = +(params.get('pad') || 0)
createRoot(document.getElementById('root')).render(
  <RegisterProvider>
    <PalaceEnvironment />
    <main className="relative z-2" style={{ marginTop: -pad }}><About /></main>
  </RegisterProvider>,
)
