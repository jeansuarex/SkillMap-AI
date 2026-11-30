import { useEffect, useRef, useState } from 'react'
import { descargarPreguntasPDF } from '../lib/pdfPreguntas.js'
import Icon from './Icon.jsx'
import { RECURSOS } from '../data/recursos.js'
import { porId } from '../data/catalogo.js'
import { ENTREVISTA } from '../data/preguntas.js'
import Preguntas from './Preguntas.jsx'

const TABS = [
  { id: 'certificaciones', label: 'Certificaciones', icon: 'award' },
  { id: 'libros', label: 'Libros', icon: 'book' },
  { id: 'practica', label: 'Práctica', icon: 'code' },
  { id: 'entrevista', label: 'Entrevista', icon: 'mic' },
]

const COSTO = { gratis: 'Gratis', freemium: 'Gratis con límites', pago: 'De pago' }

export default function RecursosPanel({ ids }) {
  const [tab, setTab] = useState('certificaciones')
  if (!ids.length) return null

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h3>Recursos recomendados</h3>
          <p className="muted small">Certificaciones, libros, sitios para practicar y preguntas típicas de entrevista.</p>
        </div>
        <div className="tabs" role="tablist">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
              <Icon name={t.icon} size={15} /> {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className={`res-grid cols-${ids.length}`}>
        {ids.map((id) => {
          const p = porId[id]
          const lista = RECURSOS[id]?.[tab] || []
          if (tab === 'entrevista')
            return (
              <div key={id} className="res-col" style={{ '--c': p.color }}>
                <p className="res-pos">
                  <span className="pos-swatch" /> {p.nombre}
                  {ENTREVISTA[id]?.length > 0 && <DescargarPDF puesto={p} preguntas={ENTREVISTA[id]} />}
                </p>
                <Preguntas
                  items={ENTREVISTA[id]}
                  etiqueta={(q) => <span className={`pill qa-tag ${q.tipo === 'conductual' ? 'pill-comp' : ''}`}>{q.tipo === 'conductual' ? 'Conductual' : 'Técnica'}</span>}
                />
              </div>
            )
          return (
            <div key={id} className="res-col" style={{ '--c': p.color }}>
              <p className="res-pos"><span className="pos-swatch" /> {p.nombre}</p>
              <ul className="res-list">
                {lista.map((r) => (
                  <li key={r.nombre || r.titulo}>
                    {tab === 'certificaciones' && (
                      <>
                        <p className="res-title">{r.nombre}</p>
                        <p className="muted small">{r.emisor} · {r.nivel}</p>
                        <span className={`cost cost-${r.costo}`}>{r.precio || COSTO[r.costo]}</span>
                      </>
                    )}
                    {tab === 'libros' && (
                      <>
                        <p className="res-title"><em>{r.titulo}</em></p>
                        <p className="muted small">{r.autor}</p>
                        <p className="small res-note">{r.nota}</p>
                      </>
                    )}
                    {tab === 'practica' && (
                      <>
                        <a className="res-title res-link" href={r.url} target="_blank" rel="noreferrer">
                          {r.nombre} <Icon name="external" size={13} />
                        </a>
                        <p className="muted small">{r.que}</p>
                        <span className={`cost cost-${r.costo}`}>{COSTO[r.costo]}</span>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
      <p className="muted small res-foot">
        Lista curada a mano. Precios en dólares de EE. UU., revisados en noviembre de 2026; cambian según el país y con el tiempo, así que revisa la página oficial antes de pagar.
      </p>
    </section>
  )
}

// Botón mínimo para bajar las preguntas de un puesto en PDF, con o sin respuestas.
function DescargarPDF({ puesto, preguntas }) {
  const [abierto, setAbierto] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!abierto) return
    const fuera = (e) => !ref.current?.contains(e.target) && setAbierto(false)
    const tecla = (e) => e.key === 'Escape' && setAbierto(false)
    document.addEventListener('mousedown', fuera)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('mousedown', fuera)
      document.removeEventListener('keydown', tecla)
    }
  }, [abierto])

  const bajar = (conRespuestas) => {
    setAbierto(false)
    descargarPreguntasPDF(puesto, preguntas, { conRespuestas })
  }

  return (
    <span className="pdf-dl" ref={ref}>
      <button
        className="pdf-btn"
        onClick={() => setAbierto(!abierto)}
        aria-haspopup="menu"
        aria-expanded={abierto}
        title={`Descargar las ${preguntas.length} preguntas de ${puesto.nombre} en PDF`}
      >
        <Icon name="download" size={14} /> PDF
      </button>
      {abierto && (
        <div className="pdf-menu" role="menu">
          <button role="menuitem" onClick={() => bajar(true)}>
            <strong>Con respuestas</strong>
            <span>Respuesta, puntos clave, ejemplos y errores comunes</span>
          </button>
          <button role="menuitem" onClick={() => bajar(false)}>
            <strong>Solo preguntas</strong>
            <span>Para practicar, con espacio para tus notas</span>
          </button>
        </div>
      )}
    </span>
  )
}
