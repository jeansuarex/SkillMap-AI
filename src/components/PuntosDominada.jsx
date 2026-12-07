import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from './Icon.jsx'
import { api } from '../lib/api.js'
import { useAppState } from '../lib/state.jsx'
import { FUENTES, META, puntosDe } from '../lib/puntos.js'

// Puntos para ganar «Dominada» y el botón «Practicar con Explícamelo».
export default function PuntosDominada({ id, onClose }) {
  const app = useAppState()
  const navigate = useNavigate()
  const [hayPreguntas, setHayPreguntas] = useState(null) // null = no se sabe (backend apagado)
  useEffect(() => {
    api(`/habilidades/${id}/practica`).then((r) => setHayPreguntas(r.preguntas > 0)).catch(() => setHayPreguntas(null))
  }, [id])

  const { detalle, total } = puntosDe(id, app)
  const dominada = app.completadas.includes(id)
  const practicar = () => { onClose(); navigate(`/entrevistas?explicame=${id}`) }

  return (
    <section className="modal-qa puntos">
      <div className="puntos-head">
        <h3><Icon name="award" size={16} /> {dominada ? 'Dominada' : 'Para dominarla'}</h3>
        <span className={`pill ${dominada ? 'pill-ok' : ''}`}>{total}/100 · meta {META}</span>
      </div>
      <div className="progress puntos-barra"><div style={{ width: `${total}%` }} /><span style={{ left: `${META}%` }} /></div>
      {dominada && total < META && <p className="small muted">La marcaste como «Lo domino» al registrarte. Los puntos muestran lo que llevas demostrado.</p>}
      <ul className="puntos-lista">
        {Object.entries(FUENTES).map(([k, f]) => (
          <li key={k} className="small" title={f.como}>
            <span>{f.nombre}</span>
            <span className="muted">{f.como}</span>
            <strong>{detalle[k]}/{f.max}</strong>
          </li>
        ))}
      </ul>
      <p className="small muted">Los temas y el pareo suman hasta 40: el resto se demuestra respondiendo con la IA.</p>
      <div className="puntos-acciones">
        <button className="btn btn-primary" onClick={practicar} disabled={hayPreguntas === false}
          title={hayPreguntas === false ? 'Todavía no hay preguntas de esta habilidad' : 'Una pregunta de esta habilidad, varios intentos'}>
          <Icon name="refresh" size={16} /> Practicar con Explícamelo
        </button>
        {hayPreguntas === false && <span className="small muted">Todavía no hay preguntas de esta habilidad.</span>}
      </div>
    </section>
  )
}
