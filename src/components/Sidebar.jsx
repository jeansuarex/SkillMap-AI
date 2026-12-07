import { NavLink } from 'react-router-dom'
import Icon from './Icon.jsx'
import { useAppState } from '../lib/state.jsx'
import { porId } from '../data/catalogo.js'

const SECCIONES = [
  {
    titulo: 'General',
    items: [{ to: '/', icon: 'home', label: 'Inicio' }],
  },
  {
    titulo: 'Mi plan',
    items: [
      { to: '/ruta', icon: 'route', label: 'Ruta de estudio' },
      { to: '/mapa', icon: 'map', label: 'Mapa de habilidades' },
      { to: '/recursos', icon: 'book', label: 'Recursos' },
      { to: '/ofertas', icon: 'briefcase', label: 'Ofertas en Panamá' },
    ],
  },
  {
    titulo: 'Descubrir',
    items: [{ to: '/posiciones', icon: 'briefcase', label: 'Explorar puestos' }],
  },
  {
    titulo: 'Práctica',
    items: [
      { to: '/asistente', icon: 'sparkles', label: 'Asistente IA' },
      { to: '/entrevistas', icon: 'mic', label: 'Entrevistas' },
      { to: '/pareo', icon: 'shuffle', label: 'Pareo' },
      { to: '/progreso', icon: 'chart', label: 'Progreso' },
    ],
  },
]

export default function Sidebar({ mobileOpen, onNavigate }) {
  const collapsed = false
  const { objetivos } = useAppState()
  const metas = objetivos.map((id) => porId[id]).filter(Boolean)

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'open' : ''}`}>
      <div className="brand">
        <div className="brand-logo">
          <Icon name="layers" size={20} />
        </div>
        <div className="brand-text">
          <strong>SkillMap AI</strong>
          <span>Tu ruta hacia el puesto</span>
        </div>
      </div>

      {metas.length > 0 && (
        <NavLink
          to="/"
          className="goal-card"
          style={{ '--c': metas[0].color }}
          onClick={onNavigate}
          title={`${metas.length > 1 ? 'Tus objetivos' : 'Tu objetivo'}: ${metas.map((m) => m.nombre).join(', ')}`}
        >
          <span className="nav-label">
            <span className="goal-k">{metas.length > 1 ? `Tus objetivos · ${metas.length}` : 'Tu objetivo'}</span>
            {metas.map((m) => (
              <span key={m.id} className="goal-row" style={{ '--c': m.color }}>
                <span className="pos-swatch" />
                <strong>{m.nombre}</strong>
              </span>
            ))}
          </span>
        </NavLink>
      )}

      <nav className="nav">
        {SECCIONES.map((sec) => (
          <div className="nav-section" key={sec.titulo}>
            <p className="nav-title">{sec.titulo}</p>
            {sec.items.map((it) => (
              <NavLink
                key={it.to}
                to={it.to}
                end={it.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={onNavigate}
                title={collapsed ? it.label : undefined}
              >
                <Icon name={it.icon} />
                <span className="nav-label">{it.label}</span>
                {it.enProceso && <span className="nav-soon">pronto</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <NavLink
          to="/ajustes"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          onClick={onNavigate}
          title={collapsed ? 'Ajustes' : undefined}
        >
          <Icon name="settings" />
          <span className="nav-label">Ajustes</span>
        </NavLink>
      </div>
    </aside>
  )
}
