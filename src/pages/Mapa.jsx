import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { Pendiente } from '../components/EnProceso.jsx'
import { useAppState } from '../lib/state.jsx'
import { calcularMapa } from '../lib/skills.js'
import { HABILIDADES, porId } from '../data/catalogo.js'
import { useAbrirHabilidad } from '../lib/modal.jsx'

export function SinPosiciones() {
  return (
    <div className="card empty">
      <Icon name="briefcase" size={28} />
      <h3>Aún no elegiste posiciones</h3>
      <p className="muted">Elige una o varias para ver tus habilidades.</p>
      <Link to="/posiciones" className="btn btn-primary">Elegir posiciones</Link>
    </div>
  )
}

function Skill({ id, extra }) {
  const h = HABILIDADES[id]
  const abrir = useAbrirHabilidad()
  return (
    <button className="skill skill-btn" onClick={() => abrir(id)}>
      <span className={`lvl lvl-${h.nivel}`} title={['', 'Fundamentos', 'Intermedio', 'Avanzado'][h.nivel]} />
      <div>
        <p className="skill-name">{h.nombre}</p>
        <p className="muted small">{h.cat} · {h.horas} h</p>
      </div>
      {extra}
    </button>
  )
}

export default function Mapa() {
  const { plan } = useAppState()
  if (plan.length === 0) return <SinPosiciones />

  const { posiciones, base, compartidas, complementarias, total } = calcularMapa(plan)
  const unaSola = posiciones.length === 1

  return (
    <div className="stack">
      <div className="card summary">
        <div className="chips">
          {posiciones.map((p) => (
            <span className="chip chip-pos" key={p.id} style={{ '--c': p.color }}>{p.nombre}</span>
          ))}
        </div>
        <div className="bar-split">
          <div className="seg seg-base" style={{ flex: base.length }} title="Base" />
          <div className="seg seg-comp" style={{ flex: compartidas.length }} title="Compartidas" />
          <div className="seg seg-spec" style={{ flex: total - base.length - compartidas.length }} title="Complementarias" />
        </div>
        <div className="legend">
          <span><i className="seg-base" /> Base ({base.length})</span>
          {!unaSola && compartidas.length > 0 && <span><i className="seg-comp" /> Compartidas ({compartidas.length})</span>}
          {!unaSola && <span><i className="seg-spec" /> Complementarias ({total - base.length - compartidas.length})</span>}
          <span className="ml-auto lvl-legend">
            <i className="lvl lvl-1" /> Fundamentos <i className="lvl lvl-2" /> Intermedio <i className="lvl lvl-3" /> Avanzado
          </span>
        </div>
      </div>

      <section className="card">
        <div className="card-head">
          <h3>{unaSola ? 'Habilidades del puesto' : 'Habilidades base'}</h3>
          <span className="pill pill-base">{base.length}</span>
        </div>
        <p className="muted small">
          {unaSola
            ? 'Elige otra posición para ver qué habilidades comparten.'
            : 'Las piden todas tus posiciones: aprenderlas te acerca a todas a la vez.'}
        </p>
        <div className="skills-grid">
          {base.map((h) => <Skill key={h} id={h} />)}
        </div>
      </section>

      {compartidas.length > 0 && (
        <section className="card">
          <div className="card-head">
            <h3>Compartidas</h3>
            <span className="pill pill-comp">{compartidas.length}</span>
          </div>
          <p className="muted small">Las piden algunas de tus posiciones, no todas.</p>
          <div className="skills-grid">
            {compartidas.map((c) => (
              <Skill
                key={c.id}
                id={c.id}
                extra={
                  <span className="dots ml-auto">
                    {c.posiciones.map((p) => (
                      <i key={p} style={{ background: porId[p].color }} title={porId[p].nombre} />
                    ))}
                  </span>
                }
              />
            ))}
          </div>
        </section>
      )}

      {!unaSola && (
        <div className="grid-2">
          {posiciones.map((p) => (
            <section className="card spec" key={p.id} style={{ '--c': p.color }}>
              <div className="card-head">
                <h3>Complementan: {p.nombre}</h3>
                <span className="pill">{complementarias[p.id].length}</span>
              </div>
              {complementarias[p.id].length === 0 ? (
                <p className="muted small">Todas sus habilidades ya están en la base o compartidas.</p>
              ) : (
                <div className="skills-grid one">
                  {complementarias[p.id].map((h) => <Skill key={h} id={h} />)}
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      <div className="card ai-card">
        <div className="soon-icon"><Icon name="clock" size={20} /></div>
        <div>
          <h3>Explicación del Agente de Habilidades <Pendiente /></h3>
          <p className="muted">
            El mapa ya se calcula con el catálogo. Falta que el agente explique cada habilidad y la ajuste
            con ofertas reales (RAG + servidor MCP).
          </p>
        </div>
      </div>
    </div>
  )
}
