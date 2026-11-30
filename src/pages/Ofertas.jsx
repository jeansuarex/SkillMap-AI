import { useEffect, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { useAppState } from '../lib/state.jsx'
import { api } from '../lib/api.js'
import { HABILIDADES, POSICIONES, porId } from '../data/catalogo.js'
import { useAbrirHabilidad } from '../lib/modal.jsx'

// Ofertas reales de Panamá (Google Jobs vía SerpApi). Las trae el backend cada semana con n8n.
export default function Ofertas() {
  const { plan, completadas, saberes } = useAppState()
  const [puesto, setPuesto] = useState(plan[0] || POSICIONES[0].id)
  const [fuente, setFuente] = useState('')
  const [datos, setDatos] = useState({ estado: 'cargando' })

  useEffect(() => {
    let vivo = true
    Promise.all([
      api('/ofertas/demanda', { params: { puesto } }),
      api('/ofertas/fuentes', { params: { puesto } }),
      api('/ofertas', { params: { puesto, limite: 200 } }),
    ])
      .then(([demanda, fuentes, ofertas]) => vivo && setDatos({ estado: 'ok', demanda, fuentes, ofertas }))
      .catch((e) => vivo && setDatos({ estado: 'error', mensaje: e.message }))
    return () => { vivo = false }
  }, [puesto])

  const elegir = (id) => {
    if (id === puesto) return
    setPuesto(id)
    setFuente('')
    setDatos({ estado: 'cargando' })
  }
  const otros = POSICIONES.filter((p) => !plan.includes(p.id))

  return (
    <div className="stack">
      <div className="toolbar">
        <div className="of-puestos" role="tablist" aria-label="Puesto">
          {plan.map((id) => (
            <button key={id} role="tab" aria-selected={puesto === id} className={`of-puesto ${puesto === id ? 'on' : ''}`}
              style={{ '--c': porId[id].color }} onClick={() => elegir(id)}>
              <span className="pos-swatch" /> {porId[id].nombre}
            </button>
          ))}
          <select className="of-otros" value={plan.includes(puesto) ? '' : puesto} onChange={(e) => e.target.value && elegir(e.target.value)}
            aria-label="Ver otro puesto">
            <option value="">Otros puestos…</option>
            {otros.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </div>
        <span className="muted small"><Icon name="calendar" size={13} /> Se actualizan cada lunes · Google Jobs</span>
      </div>

      {datos.estado === 'cargando' && <div className="card empty"><p>Cargando ofertas…</p></div>}
      {datos.estado === 'error' && <SinBackend mensaje={datos.mensaje} />}
      {datos.estado === 'ok' && datos.demanda.totalOfertas === 0 && (
        <div className="card empty">
          <Icon name="briefcase" size={28} />
          <p><strong>Todavía no hay ofertas de {porId[puesto].nombre.toLowerCase()} en Panamá.</strong></p>
          <p className="small">Google Jobs no devolvió ofertas esta semana. Prueba con otro puesto o espera a la próxima actualización.</p>
        </div>
      )}
      {datos.estado === 'ok' && datos.demanda.totalOfertas > 0 && (
        <>
          <Demanda demanda={datos.demanda} completadas={completadas} saberes={saberes} />
          <Lista ofertas={datos.ofertas} fuentes={datos.fuentes} fuente={fuente} setFuente={setFuente} completadas={completadas} />
        </>
      )}
    </div>
  )
}

function Demanda({ demanda, completadas, saberes }) {
  const abrir = useAbrirHabilidad()
  const top = demanda.habilidades.filter((h) => HABILIDADES[h.habilidad]).slice(0, 12)
  const fuera = top.filter((h) => !h.enElPlan && h.pct >= 30)
  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h3>Qué piden las empresas en Panamá</h3>
          <p className="muted small">De {demanda.totalOfertas} ofertas de {porId[demanda.puesto].nombre.toLowerCase()}: % de ofertas que mencionan cada habilidad.</p>
        </div>
      </div>
      <div className="bars">
        {top.map((h) => {
          const s = completadas.includes(h.habilidad) ? 'domino' : saberes[h.habilidad] === 'basico' ? 'basico' : null
          return (
            <div key={h.habilidad} className="bar-row of-bar">
              <button className="link-btn of-hab" onClick={() => abrir(h.habilidad)}>{HABILIDADES[h.habilidad].nombre}</button>
              <div className="progress"><div style={{ width: `${h.pct}%` }} /></div>
              <strong>{h.pct}%</strong>
              <span className={`pill of-tag ${s === 'domino' ? 'pill-ok' : h.enElPlan ? 'pill-base' : 'pill-soon'}`}>
                {s === 'domino' ? 'Ya la sabes' : s === 'basico' ? 'Sabes lo básico' : h.enElPlan ? 'En tu ruta' : 'No está en la ruta'}
              </span>
            </div>
          )
        })}
      </div>
      {fuera.length > 0 && (
        <p className="small of-nota">
          <Icon name="sparkles" size={14} /> El mercado también pide <strong>{fuera.map((h) => HABILIDADES[h.habilidad].nombre).join(', ')}</strong>, que no está en la ruta de este puesto.
        </p>
      )}
    </section>
  )
}

function Lista({ ofertas, fuentes, fuente, setFuente, completadas }) {
  const visibles = fuente ? ofertas.filter((o) => o.fuente === fuente) : ofertas
  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h3>Ofertas</h3>
          <p className="muted small">{visibles.length} de {ofertas.length} · el enlace abre la oferta original</p>
        </div>
        <div className="tabs of-fuentes" role="tablist" aria-label="Fuente">
          <button role="tab" aria-selected={!fuente} className={!fuente ? 'on' : ''} onClick={() => setFuente('')}>Todas <span className="of-n">{ofertas.length}</span></button>
          {fuentes.map((f) => (
            <button key={f.fuente} role="tab" aria-selected={fuente === f.fuente} className={fuente === f.fuente ? 'on' : ''} onClick={() => setFuente(f.fuente)}>
              {f.etiqueta} <span className="of-n">{f.ofertas}</span>
            </button>
          ))}
        </div>
      </div>
      <ul className="of-lista">
        {visibles.map((o) => (
          <li key={o.id} className="of-item">
            <div className="of-top">
              <div>
                <a className="res-title res-link" href={o.url} target="_blank" rel="noreferrer">{o.titulo} <Icon name="external" size={13} /></a>
                <p className="muted small">{[o.empresa, o.ubicacion, o.publicada].filter(Boolean).join(' · ')}</p>
              </div>
              <span className={`pill of-fuente of-${o.fuente}`}>{o.via || o.fuente}</span>
            </div>
            {o.habilidades.length > 0 && (
              <div className="chips">
                {o.habilidades.filter((h) => HABILIDADES[h]).map((h) => (
                  <span key={h} className={`chip ${completadas.includes(h) ? 'of-sabe' : ''}`} title={completadas.includes(h) ? 'Ya la sabes' : ''}>
                    {completadas.includes(h) && <Icon name="check" size={11} />} {HABILIDADES[h].nombre}
                  </span>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

function SinBackend({ mensaje }) {
  return (
    <div className="card empty">
      <Icon name="refresh" size={28} />
      <p><strong>{mensaje}</strong></p>
      <p className="small">Las ofertas vienen del backend. Arráncalo en otra terminal:</p>
      <pre className="of-cmd">cd backend{'\n'}uv run python -m uvicorn app.main:app --port 8000</pre>
    </div>
  )
}
