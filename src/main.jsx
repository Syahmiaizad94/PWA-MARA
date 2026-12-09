import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './lib/auth.jsx'
import InstallPrompt from './components/InstallPrompt.jsx'
import { installRipple } from './lib/ripple.js'

installRipple()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <InstallPrompt />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
