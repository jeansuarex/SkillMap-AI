import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AppStateProvider } from './lib/state.jsx'
import { SkillModalProvider } from './lib/modal.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppStateProvider>
        <SkillModalProvider>
          <App />
        </SkillModalProvider>
      </AppStateProvider>
    </BrowserRouter>
  </StrictMode>,
)
