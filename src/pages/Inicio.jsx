import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { Pendiente } from '../components/EnProceso.jsx'
import Roadmap from '../components/Roadmap.jsx'
import ConceptoDelDia from '../components/ConceptoDelDia.jsx'
import { useAppState } from '../lib/state.jsx'
import { calcularRuta, avance, horasPendientes } from '../lib/skills.js'
import { HABILIDADES, POSICIONES, porId } from '../data/catalogo.js'

export default function Inicio() {
  const { plan, completadas, saberes, horasSemana, nombre, fechaInicio, plazoMeses, compararCon, actualizar } = useAppState()
  const [ahora] = useState(() => Date.now()) // la hora se lee una vez, no en cada render
  // "Comparar con" es solo una vista previa: se puede mientras tengas menos de 3 objetivos.
  const puedeComparar = plan.length < 3
  const otra = puedeComparar && compararCon && !plan.includes(compararCon) && porId[compararCon] ? compararCon : null
  const { fases, horas, mapa } = calcularRuta(plan)
  const todas = fases.flatMap((f) => f.habilidades)
  // Avance pesado por horas: lo que dominas cuenta completo y lo básico, la mitad.
  const a = avance(todas, completadas, saberes)
  const pct = a.pct
  const horasRest = a.horasRest
  const semanas = Math.ceil(horasRest / Math.max(horasSemana, 1))
  const siguientes = todas.filter((h) => !completadas.includes(h)).slice(0, 4)

  if (plan.length === 0) return null
  const metas = mapa.posiciones
  const semanaActual = fechaInicio ? Math.max(1, Math.ceil((ahora - new Date(fechaInicio)) / (7 * 864e5))) : 1
  const semanasPlazo = Math.round(plazoMeses * 4.33)
  const vasBien = semanaActual + semanas <= semanasPlazo

  return (
    <div className="stack">
      <ConceptoDelDia plan={plan} />

      <div className="grid-4">
        <Stat icon="calendar" label="Semana" value={semanaActual} hint={`de ~${semanasPlazo} (plazo de ${plazoMeses} meses)`} />
        <Stat icon="layers" label="Habilidades" value={todas.length} hint={`${horas} h en total`} />
        <Stat icon="check" label="Avance" value={`${pct}%`} hint={`${a.hechas} de ${todas.length} dominadas${a.basicas ? ` · ${a.basicas} a medias` : ''}`} />
        <Stat icon="clock" label="Tiempo estimado" value={`${semanas} sem`} hint={`${horasRest} h · ${horasSemana} h/sem`} />
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-head">
            <h3>{nombre ? `Hola, ${nombre.split(' ')[0]}` : metas.length > 1 ? 'Tus objetivos' : 'Tu objetivo'}</h3>
            <Link to="/posiciones" className="link">{metas.length < 3 ? 'Agregar o explorar puestos' : 'Explorar otros puestos'}</Link>
          </div>
          {metas.length === 1 ? (
            <>
              <p className="muted small">Tu objetivo</p>
              <p className="goal-big pos-text" style={{ '--c': metas[0].color }}>{metas[0].nombre}</p>
            </>
          ) : (
            <ul className="goal-rows">
              {metas.map((m, i) => {
                const am = avance(m.habilidades, completadas, saberes)
                return (
                  <li key={m.id} style={{ '--c': m.color }}>
                    <span className="goal-rows-name pos-text">{m.nombre}</span>
                    {i === 0 && <span className="pill pill-ok goal-pill">Principal</span>}
                    <div className="progress goal-rows-bar"><div style={{ width: `${am.pct}%` }} /></div>
                    <strong className="goal-rows-pct">{am.pct}%</strong>
                  </li>
                )
              })}
            </ul>
          )}
          <p className={`small goal-pace ${vasBien ? 'ok' : 'warn'}`}>
            {vasBien
              ? `Vas a tiempo: te quedan unas ${semanas} semanas de estudio.`
              : `A este ritmo no llegas al plazo: te faltan unas ${semanas} semanas y quedan ${Math.max(0, semanasPlazo - semanaActual)}.`}
          </p>
          <div className="progress big">
            <div style={{ width: `${pct}%` }} />
          </div>
          <p className="muted small">
            {pct}% de tu ruta completada · total del plan {horas} h{a.horasAhorradas > 0 ? ` · ${a.horasAhorradas} h ya las tenías` : ''}
          </p>
        </div>

        <div className="card">
          <div className="card-head">
            <h3>Siguientes pasos</h3>
            <Link to="/ruta" className="link">Ver ruta</Link>
          </div>
          {siguientes.length === 0 ? (
            <p className="muted">Completaste toda la ruta.</p>
          ) : (
            <ul className="list">
              {siguientes.map((h) => (
                <li key={h}>
                  <span className={`lvl lvl-${HABILIDADES[h].nivel}`} />
                  <span>{HABILIDADES[h].nombre}</span>
                  {saberes[h] === 'basico' && <span className="pill qs-pill">Lo básico</span>}
                  <span className="muted small ml-auto">{horasPendientes(h, completadas, saberes)} h</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h3>Tu roadmap</h3>
            <p className="muted small">
              {otra || plan.length > 1
                ? 'Arriba lo que comparten; abajo, la rama de cada puesto · clic en una habilidad para ver sus temas'
                : 'De fundamentos a avanzado · clic en una habilidad para ver sus temas'}
            </p>
          </div>
          <div className="rm-comparar">
            {puedeComparar && (
              <select aria-label="Comparar con otro puesto" value={otra || ''} onChange={(e) => actualizar({ compararCon: e.target.value || null })}>
                <option value="">Comparar con…</option>
                {POSICIONES.filter((p) => !plan.includes(p.id)).map((p) => (
                  <option key={p.id} value={p.id}>{p.nombre}</option>
                ))}
              </select>
            )}
            <Link to="/ruta" className="link">Ver ruta</Link>
          </div>
        </div>
        <div className="rm-legend">
          <span><i className="lvl lvl-1" /> Fundamentos</span>
          <span><i className="lvl lvl-2" /> Intermedio</span>
          <span><i className="lvl lvl-3" /> Avanzado</span>
          {(otra || plan.length > 1) && <span><i className="sw sw-base" /> Tronco común</span>}
          {[...plan, ...(otra ? [otra] : [])].length > 2 && <span><i className="sw sw-comp" /> Compartidas</span>}
        </div>
        <Roadmap ids={otra ? [...plan, otra] : plan} />
      </div>

      <div className="card ai-card">
        <div className="soon-icon"><Icon name="clock" size={20} /></div>
        <div>
          <h3>Recomendaciones personalizadas <Pendiente /></h3>
          <p className="muted">
            Aquí el orquestador multiagente explicará por qué te conviene cada paso según tu nivel. Por ahora
            la ruta se calcula con reglas fijas a partir del catálogo de habilidades.
          </p>
        </div>
      </div>
    </div>
  )
}

function Stat({ icon, label, value, hint }) {
  return (
    <div className="card stat">
      <div className="stat-icon"><Icon name={icon} /></div>
      <div>
        <p className="muted small">{label}</p>
        <p className="stat-value">{value}</p>
        {hint && <p className="muted small">{hint}</p>}
      </div>
    </div>
  )
}
