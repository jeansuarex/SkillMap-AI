import { useState } from 'react'
import Icon from './Icon.jsx'
import PreguntaModal, { NIVELES } from './PreguntaModal.jsx'

// Lista de preguntas.
// - Formato simple { p, r }: al hacer clic se abre la respuesta debajo.
// - Formato completo { p, respuesta, puntos, ... }: filtro por nivel y la respuesta se abre en un modal.
export default function Preguntas({ items, etiqueta }) {
  if (!items?.length) return <p className="muted small">Las preguntas de esta sección están en proceso.</p>
  return items[0].respuesta ? <PreguntasCompletas items={items} /> : <PreguntasSimples items={items} etiqueta={etiqueta} />
}

function PreguntasSimples({ items, etiqueta }) {
  const [abiertas, setAbiertas] = useState({})
  const [todas, setTodas] = useState(false)
  const estaAbierta = (i) => todas || abiertas[i]

  return (
    <div className="qa">
      <div className="qa-bar">
        <span className="muted small">{items.length} preguntas · haz clic para ver la respuesta</span>
        <button className="link-btn small qa-toggle" onClick={() => { setTodas(!todas); setAbiertas({}) }}>
          {todas ? 'Ocultar respuestas' : 'Mostrar todas'}
        </button>
      </div>
      <ol className="qa-list">
        {items.map((q, i) => {
          const open = estaAbierta(i)
          return (
            <li key={q.p} className={open ? 'open' : ''}>
              <button className="qa-q" onClick={() => setAbiertas((a) => ({ ...a, [i]: !a[i] }))} aria-expanded={!!open}>
                <span className="qa-n">{i + 1}</span>
                <span className="qa-text">{q.p}</span>
                {etiqueta?.(q)}
                <Icon name="chevron" size={15} className="chev" />
              </button>
              {open && <p className="qa-a">{q.r}</p>}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

const ORDEN_NIVEL = { basica: 0, intermedia: 1, avanzada: 2 }

function PreguntasCompletas({ items }) {
  const [area, setArea] = useState('todas')
  const [nivel, setNivel] = useState('todas')
  const [abierta, setAbierta] = useState(null)

  // Áreas en el orden en que aparecen; dentro de cada área, de básica a avanzada.
  const areas = [...new Set(items.map((q) => q.area).filter(Boolean))]
  const ordenadas = [...items].sort(
    (a, b) => areas.indexOf(a.area) - areas.indexOf(b.area) || ORDEN_NIVEL[a.nivel] - ORDEN_NIVEL[b.nivel],
  )
  const enArea = area === 'todas' ? ordenadas : ordenadas.filter((q) => q.area === area)
  const lista = nivel === 'todas' ? enArea : enArea.filter((q) => q.nivel === nivel)
  const cuenta = (n) => enArea.filter((q) => q.nivel === n).length
  const cambiar = (fn) => (v) => { fn(v); setAbierta(null) }

  // Bloques consecutivos por área y, dentro de cada área, por nivel: los títulos sustituyen a las etiquetas por fila.
  const grupos = []
  lista.forEach((q, i) => {
    let g = grupos[grupos.length - 1]
    if (!g || g.area !== q.area) grupos.push((g = { area: q.area, niveles: [] }))
    const n = g.niveles[g.niveles.length - 1]
    if (n && n.nivel === q.nivel) n.filas.push(i)
    else g.niveles.push({ nivel: q.nivel, filas: [i] })
  })

  return (
    <div className="qa">
      <div className="qa-selects">
        {areas.length > 1 && (
          <label>
            <select aria-label="Área" value={area} onChange={(e) => cambiar(setArea)(e.target.value)}>
              <option value="todas">Todas las áreas ({items.length})</option>
              {areas.map((a) => (
                <option key={a} value={a}>{a} ({items.filter((q) => q.area === a).length})</option>
              ))}
            </select>
          </label>
        )}
        <label>
          <select aria-label="Nivel" value={nivel} onChange={(e) => cambiar(setNivel)(e.target.value)}>
            {['todas', 'basica', 'intermedia', 'avanzada'].map((n) => (
              <option key={n} value={n}>
                {n === 'todas' ? `Todos los niveles (${enArea.length})` : `${NIVELES[n]} (${cuenta(n)})`}
              </option>
            ))}
          </select>
        </label>
      </div>
      {lista.length === 0 && <p className="muted small">No hay preguntas de este nivel en esta área.</p>}
      {grupos.map((g) => (
        <div key={g.area || 'sin-area'} className="qa-grupo">
          {g.area && area === 'todas' && <p className="qa-grupo-tit">{g.area}</p>}
          {g.niveles.map((n) => (
            <div key={n.nivel} className="qa-nivel">
              {nivel === 'todas' && <p className={`qa-nivel-tit nivel-txt-${n.nivel}`}>{NIVELES[n.nivel]}</p>}
              <ol className="qa-list">
                {n.filas.map((i) => {
                  const q = lista[i]
                  return (
                    <li key={q.p}>
                      <button className="qa-q" onClick={() => setAbierta(i)}>
                        <span className="qa-n">{i + 1}</span>
                        <span className="qa-text">{q.p}</span>
                        <Icon name="chevron" size={15} className="chev" />
                      </button>
                    </li>
                  )
                })}
              </ol>
            </div>
          ))}
        </div>
      ))}
      {abierta !== null && (
        <PreguntaModal lista={lista} indice={abierta} onIndice={setAbierta} onClose={() => setAbierta(null)} />
      )}
    </div>
  )
}
