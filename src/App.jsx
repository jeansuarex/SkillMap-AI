import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar.jsx'
import Topbar from './components/Topbar.jsx'
import Inicio from './pages/Inicio.jsx'
import Posiciones from './pages/Posiciones.jsx'
import Mapa from './pages/Mapa.jsx'
import Ruta from './pages/Ruta.jsx'
import Entrevistas from './pages/Entrevistas.jsx'
import Progreso from './pages/Progreso.jsx'
import Ajustes from './pages/Ajustes.jsx'
import Recursos from './pages/Recursos.jsx'
import Pareo from './pages/Pareo.jsx'
import Ofertas from './pages/Ofertas.jsx'
import Asistente from './pages/Asistente.jsx'
import { useAppState } from './lib/state.jsx'
import Onboarding from './pages/Onboarding.jsx'
import EstadoServidor from './components/EstadoServidor.jsx'

export default function App() {
  const { barraOculta, actualizar, registrado } = useAppState()
  const [mobileOpen, setMobileOpen] = useState(false)

  const alternar = () => {
    if (window.innerWidth < 900) setMobileOpen((v) => !v)
    else actualizar({ barraOculta: !barraOculta })
  }

  // Ctrl+B (como en VS Code) muestra u oculta la barra lateral.
  useEffect(() => {
    const tecla = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault()
        alternar()
      }
    }
    document.addEventListener('keydown', tecla)
    return () => document.removeEventListener('keydown', tecla)
  })

  if (!registrado) return (
    <>
      <Onboarding />
      <EstadoServidor />
    </>
  )

  return (
    <div className={`layout ${barraOculta ? 'sin-barra' : ''}`}>
      <EstadoServidor />
      <Sidebar mobileOpen={mobileOpen} onNavigate={() => setMobileOpen(false)} />
      {mobileOpen && <div className="backdrop" onClick={() => setMobileOpen(false)} />}
      <div className="main">
        <Topbar onToggle={alternar} barraOculta={barraOculta} />
        <main className="content">
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/posiciones" element={<Posiciones />} />
            <Route path="/mapa" element={<Mapa />} />
            <Route path="/ruta" element={<Ruta />} />
            <Route path="/recursos" element={<Recursos />} />
            <Route path="/ofertas" element={<Ofertas />} />
            <Route path="/asistente" element={<Asistente />} />
            <Route path="/entrevistas" element={<Entrevistas />} />
            <Route path="/progreso" element={<Progreso />} />
            <Route path="/pareo" element={<Pareo />} />
            <Route path="/ajustes" element={<Ajustes />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
