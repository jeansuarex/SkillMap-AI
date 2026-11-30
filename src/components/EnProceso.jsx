import Icon from './Icon.jsx'

// Etiqueta pequeña para marcar funciones que todavía no existen.
export function Pendiente({ children = 'En proceso' }) {
  return (
    <span className="pill pill-soon">
      <Icon name="clock" size={12} /> {children}
    </span>
  )
}

// Tarjeta que explica qué falta y por qué.
export default function EnProceso({ titulo, razon, requiere = [], children }) {
  return (
    <div className="card soon-card">
      <div className="soon-head">
        <div className="soon-icon">
          <Icon name="clock" size={20} />
        </div>
        <div>
          <h3>{titulo}</h3>
          <Pendiente />
        </div>
      </div>
      <p className="muted">{razon}</p>
      {requiere.length > 0 && (
        <div className="soon-req">
          <span>Requiere:</span>
          {requiere.map((r) => (
            <span className="chip" key={r}>{r}</span>
          ))}
        </div>
      )}
      {children}
    </div>
  )
}
