import { useEffect, useRef } from 'react'
import Icon from './Icon.jsx'

export const NIVELES = { basica: 'Básica', intermedia: 'Intermedia', avanzada: 'Avanzada' }
const TIPOS = { tecnica: 'Técnica', caso: 'Caso práctico', codigo: 'Código', conductual: 'Conductual' }

// Modal de una pregunta de entrevista con respuesta completa y navegación anterior/siguiente.
export default function PreguntaModal({ lista, indice, onIndice, onClose }) {
  const q = lista[indice]
  const cerrarRef = useRef(null)

  useEffect(() => {
    const tecla = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight' && indice < lista.length - 1) onIndice(indice + 1)
      if (e.key === 'ArrowLeft' && indice > 0) onIndice(indice - 1)
    }
    document.addEventListener('keydown', tecla)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', tecla)
      document.body.style.overflow = ''
    }
  }, [indice, lista.length, onClose, onIndice])

  useEffect(() => cerrarRef.current?.focus(), [])
  if (!q) return null

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="pq-title">
        <header className="modal-head">
          <div>
            <div className="pq-tags">
              <span className={`nivel nivel-${q.nivel}`}>{NIVELES[q.nivel]}</span>
              {q.tema && <span className="pill">{q.tema}</span>}
              {q.tipo && <span className="pill">{TIPOS[q.tipo] || q.tipo}</span>}
              <span className="muted small">{indice + 1} de {lista.length}</span>
            </div>
            <h2 id="pq-title" className="pq-title">{q.p}</h2>
          </div>
          <button ref={cerrarRef} className="icon-btn" onClick={onClose} aria-label="Cerrar">
            <Icon name="x" />
          </button>
        </header>

        <div className="modal-body pq-body">
          <section>
            <p className="meta-title">Respuesta</p>
            <p className="pq-resp">{q.respuesta}</p>
          </section>

          {q.puntos?.length > 0 && (
            <section>
              <p className="meta-title">Lo que el entrevistador espera oír</p>
              <ul className="pq-list">
                {q.puntos.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </section>
          )}

          {q.ejemplo && (
            <section>
              <p className="meta-title">Ejemplo</p>
              <pre className="pq-code">{q.ejemplo}</pre>
            </section>
          )}

          {q.errores?.length > 0 && (
            <section className="pq-warn">
              <p className="meta-title">Errores comunes</p>
              <ul className="pq-list">
                {q.errores.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </section>
          )}

          {q.seguimiento?.length > 0 && (
            <section>
              <p className="meta-title">Preguntas de seguimiento</p>
              <ul className="pq-list pq-follow">
                {q.seguimiento.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </section>
          )}
        </div>

        <footer className="modal-foot">
          <button className="btn" onClick={() => onIndice(indice - 1)} disabled={indice === 0}>
            <Icon name="chevron" size={15} className="flip" /> Anterior
          </button>
          <span className="muted small">Usa ← → para moverte</span>
          <button className="btn btn-primary" onClick={() => onIndice(indice + 1)} disabled={indice === lista.length - 1}>
            Siguiente <Icon name="chevron" size={15} />
          </button>
        </footer>
      </div>
    </div>
  )
}
