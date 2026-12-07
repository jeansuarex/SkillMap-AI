import { useEffect, useRef } from 'react'
import Icon from './Icon.jsx'
import { HABILIDADES, POSICIONES } from '../data/catalogo.js'
import { TEMAS } from '../data/temas.js'
import { TARJETAS } from '../data/preguntas.js'
import Preguntas from './Preguntas.jsx'
import { useAppState } from '../lib/state.jsx'
import AgenteHabilidad from './AgenteHabilidad.jsx'
import PuntosDominada from './PuntosDominada.jsx'

const NIVEL = ['', 'Fundamentos', 'Intermedio', 'Avanzado']

export default function SkillModal({ id, onClose, onOpen }) {
  const { completadas, temasHechos, toggleTema } = useAppState()
  const cerrarRef = useRef(null)
  const h = HABILIDADES[id]
  const info = TEMAS[id]

  useEffect(() => {
    const tecla = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', tecla)
    document.body.style.overflow = 'hidden'
    cerrarRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', tecla)
      document.body.style.overflow = ''
    }
  }, [onClose])

  if (!h) return null
  const hecho = completadas.includes(id)
  const quienes = POSICIONES.filter((p) => p.habilidades.includes(id))
  const despues = Object.entries(HABILIDADES).filter(([, x]) => x.req.includes(id))

  const clave = (r, t) => `${id}|${r}|${t}`
  const totalTemas = info ? info.ramas.reduce((s, r) => s + r.temas.length, 0) : 0
  const temasOk = info ? info.ramas.reduce((s, r, ri) => s + r.temas.filter((_, ti) => temasHechos[clave(ri, ti)]).length, 0) : 0

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <header className="modal-head">
          <div>
            <p className="muted small">{h.cat} · {NIVEL[h.nivel]} · {h.horas} h</p>
            <h2 id="modal-title">{h.nombre}</h2>
          </div>
          <button ref={cerrarRef} className="icon-btn" onClick={onClose} aria-label="Cerrar">
            <Icon name="x" />
          </button>
        </header>

        <div className="modal-body">
          {info ? (
            <>
              <p className="modal-resumen">{info.resumen}</p>

              <div className="tree">
                <div className="tree-root">
                  <span className={`lvl lvl-${h.nivel}`} />
                  <strong>{h.nombre}</strong>
                  <span className="muted small ml-auto">{temasOk}/{totalTemas} temas</span>
                </div>
                <div className="tree-ramas">
                  {info.ramas.map((r, ri) => {
                    const ok = r.temas.filter((_, ti) => temasHechos[clave(ri, ti)]).length
                    return (
                      <section className="rama" key={r.nombre}>
                        <div className="rama-head">
                          <span className="rama-n">{ri + 1}</span>
                          <h3>{r.nombre}</h3>
                          <span className={`pill ml-auto ${ok === r.temas.length ? 'pill-ok' : ''}`}>{ok}/{r.temas.length}</span>
                        </div>
                        <ul className="rama-temas">
                          {r.temas.map((t, ti) => {
                            const k = clave(ri, ti)
                            return (
                              <li key={t}>
                                <label className={temasHechos[k] ? 'done' : ''}>
                                  <input type="checkbox" checked={!!temasHechos[k]} onChange={() => toggleTema(k)} />
                                  <span>{t}</span>
                                </label>
                              </li>
                            )
                          })}
                        </ul>
                      </section>
                    )
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="card soon-card">
              <p className="muted">Los temas de esta habilidad están en proceso.</p>
            </div>
          )}

          <PuntosDominada id={id} onClose={onClose} />

          <AgenteHabilidad key={id} id={id} />

          <section className="modal-qa">
            <h3>Preguntas de repaso</h3>
            <Preguntas items={TARJETAS[id]} etiqueta={(q) => q.rama && <span className="pill qa-tag">{q.rama}</span>} />
          </section>

          <div className="modal-meta">
            {h.req.length > 0 && (
              <div>
                <p className="meta-title">Antes conviene saber</p>
                <div className="chips">
                  {h.req.map((r) => (
                    <button key={r} className="chip chip-btn" onClick={() => onOpen(r)}>{HABILIDADES[r].nombre}</button>
                  ))}
                </div>
              </div>
            )}
            {despues.length > 0 && (
              <div>
                <p className="meta-title">Te abre la puerta a</p>
                <div className="chips">
                  {despues.map(([k, x]) => (
                    <button key={k} className="chip chip-btn" onClick={() => onOpen(k)}>{x.nombre}</button>
                  ))}
                </div>
              </div>
            )}
            <div>
              <p className="meta-title">La piden</p>
              <div className="chips">
                {quienes.map((p) => (
                  <span key={p.id} className="chip chip-pos" style={{ '--c': p.color }}>{p.nombre}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <footer className="modal-foot">
          <span className="muted small">Marca los temas a medida que los estudias: suman puntos para «Dominada».</span>
          {hecho && <span className="pill pill-ok"><Icon name="check" size={14} /> Dominada</span>}
        </footer>
      </div>
    </div>
  )
}
