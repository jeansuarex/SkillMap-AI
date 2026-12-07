import { useLocation, Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import Avatar from './Avatar.jsx'
import { useAppState } from '../lib/state.jsx'

const TITULOS = {
  '/': ['Inicio', 'Resumen de tu plan de estudio'],
  '/posiciones': ['Explorar puestos', 'Compara puestos y agrégalos a tus objetivos'],
  '/mapa': ['Mapa de habilidades', 'Qué comparten tus posiciones y qué las complementa'],
  '/ruta': ['Ruta de estudio', 'El orden recomendado para aprender'],
  '/recursos': ['Recursos', 'Certificaciones, libros y sitios para practicar'],
  '/ofertas': ['Ofertas en Panamá', 'Puestos reales publicados esta semana y qué habilidades piden'],
  '/asistente': ['Asistente IA', 'Analiza cualquier puesto y arma tu plan semanal con agentes de IA'],
  '/entrevistas': ['Entrevistas simuladas', 'Practica con preguntas y recibe feedback'],
  '/progreso': ['Progreso', 'Lo que ya aprendiste y lo que falta'],
  '/pareo': ['Pareo', 'Une cada definición con su término'],
  '/ajustes': ['Ajustes', 'Tu perfil y preferencias'],
}

export default function Topbar({ onToggle, barraOculta }) {
  const { pathname } = useLocation()
  const [titulo, sub] = TITULOS[pathname] || TITULOS['/']
  const { temaResuelto, actualizar, foto, nombre } = useAppState()
  const oscuro = temaResuelto === 'oscuro'

  return (
    <header className="topbar">
      <button
        className="icon-btn"
        onClick={onToggle}
        aria-label={barraOculta ? 'Mostrar barra lateral' : 'Ocultar barra lateral'}
        title={`${barraOculta ? 'Mostrar' : 'Ocultar'} barra lateral (Ctrl+B)`}
      >
        <Icon name={barraOculta ? 'panelOpen' : 'panelClose'} />
      </button>

      <div className="topbar-title">
        <h1>{titulo}</h1>
        <p>{sub}</p>
      </div>

      <div className="topbar-actions">
        <button
          className="icon-btn theme-btn"
          onClick={() => actualizar({ tema: oscuro ? 'claro' : 'oscuro' })}
          title={oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          aria-label={oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          <Icon name={oscuro ? 'sun' : 'moon'} />
        </button>
        <button className="icon-btn" title="Notificaciones: en proceso (se conectarán con n8n)">
          <Icon name="bell" />
          <span className="badge-dot" />
        </button>
        <Link to="/ajustes" className="perfil-btn" title="Mi perfil">
          <Avatar foto={foto} nombre={nombre} size={34} />
          {nombre && <span className="perfil-nombre">{nombre.trim().split(/\s+/)[0]}</span>}
        </Link>
      </div>
    </header>
  )
}
