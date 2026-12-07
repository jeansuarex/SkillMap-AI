import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { api } from '../lib/api.js'
import { useAppState } from '../lib/state.jsx'
import { useAbrirHabilidad } from '../lib/modal.jsx'
import { porId } from '../data/catalogo.js'

// Asistente IA: el Coordinador decide qué agentes usar (Analista, Planificador, Habilidades) y muestra la traza.
// Los agentes consultan el catálogo por MCP y buscan en el contenido con RAG.

const MODOS = [[null, 'Automático'], ['analizar_puesto', 'Analizar un puesto'], ['plan', 'Plan semanal']]
const EJEMPLOS = [
  'Quiero ser ingeniero de MLOps, tengo 10 horas a la semana',
  'Hazme un plan para mis objetivos',
  'No entiendo qué es Docker',
  'Quiero practicar una entrevista',
]
const AGENTES = { coordinador: 'Coordinador', analista: 'Analista', planificador: 'Planificador', habilidades: 'Habilidades', sistema: 'Sistema' }
const IMPORTANCIA = { alta: 'pill-ok', media: 'pill-brand', baja: '' }

export default function Asistente() {
  const { plan, completadas, saberes, horasSemana, plazoMeses, nivel } = useAppState()
  const [mensaje, setMensaje] = useState('')
  const [modo, setModo] = useState(null)
  const [res, setRes] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const enviar = async (texto = mensaje) => {
    if (texto.trim().length < 2 || cargando) return
    setMensaje(texto); setCargando(true); setError('')
    const contexto = {
      objetivos: plan, dominadas: completadas, horasSemana: horasSemana || 8, plazoMeses: plazoMeses || null, nivel: nivel || 'principiante',
      basicas: Object.entries(saberes).filter(([, v]) => v === 'basico').map(([k]) => k),
    }
    try {
      setRes(await api('/agentes/coordinar', { method: 'POST', body: JSON.stringify({ mensaje: texto, contexto, intencion: modo }) }))
    } catch (e) { setError(e.message) }
    setCargando(false)
  }

  return (
    <div className="stack">
      <div className="card asis-entrada">
        <div className="toolbar">
          <div className="segmented" role="radiogroup" aria-label="Qué hacer">
            {MODOS.map(([k, l]) => (
              <button key={l} role="radio" aria-checked={modo === k} className={modo === k ? 'on' : ''} onClick={() => setModo(k)}>{l}</button>
            ))}
          </div>
          <span className="small muted">Usa tus objetivos, lo que ya sabes y tus {horasSemana || 8} h por semana.</span>
        </div>
        <textarea
          value={mensaje} maxLength={4000} rows={3} onChange={(e) => setMensaje(e.target.value)}
          placeholder={modo === 'analizar_puesto' ? 'Escribe un puesto (aunque no esté en el catálogo) o pega una oferta completa…'
            : 'Escribe qué necesitas: un puesto que te interesa, un plan, una habilidad que no entiendes… (Ctrl+Enter para enviar)'}
          onKeyDown={(e) => (e.ctrlKey || e.metaKey) && e.key === 'Enter' && enviar()}
        />
        <div className="toolbar">
          <div className="chips">
            {EJEMPLOS.map((t) => <button key={t} className="chip chip-btn" onClick={() => { setModo(null); enviar(t) }} disabled={cargando}>{t}</button>)}
          </div>
          <button className="btn btn-primary" onClick={() => enviar()} disabled={cargando || mensaje.trim().length < 2}>
            <Icon name="sparkles" size={16} /> Enviar
          </button>
        </div>
        {cargando && <p className="ent-cargando"><span className="ent-spin" /> Los agentes están trabajando (analizar y planificar puede tardar unos segundos)…</p>}
        {error && <p className="ent-error">{error}</p>}
      </div>

      {res && !cargando && (
        <>
          <div className="card asis-respuesta">
            <p><strong>{res.respuesta}</strong></p>
            <div className="chips">
              {res.agentes.map((a) => <span key={a} className="pill pill-brand">Agente {AGENTES[a] || a}</span>)}
              <span className="pill" title="Quién decidió qué agentes usar">Decidido por: {res.decididoPor === 'ia' ? 'IA' : res.decididoPor === 'pedida' ? 'tú' : 'reglas (sin IA)'}</span>
            </div>
            {res.alertas?.map((a) => <p key={a} className="small ent-error">{a}</p>)}
            {res.accion?.ir && (
              <Link className="btn btn-primary btn-sm" to={res.accion.ir}><Icon name="mic" size={14} /> Ir a Entrevistas{res.accion.posicion && porId[res.accion.posicion] ? ` · ${porId[res.accion.posicion].nombre}` : ''}</Link>
            )}
          </div>
          {res.analisis && <Analisis a={res.analisis} />}
          {res.plan && !res.plan.error && <Plan p={res.plan} />}
          {res.explicacion && <Explicacion e={res.explicacion} />}
          <Traza pasos={res.trazas} ms={res.ms} />
        </>
      )}
    </div>
  )
}

function Aprox({ metodo, texto }) {
  return metodo !== 'ia' ? <p className="small ent-aprox">Sin IA: {texto}</p> : null
}

function Analisis({ a }) {
  const abrir = useAbrirHabilidad()
  return (
    <div className="card">
      <div className="card-head"><div><h2>Qué pide «{a.puesto}»</h2><p className="small muted">Agente Analista · habilidades del catálogo encontradas con RAG</p></div></div>
      <Aprox metodo={a.metodo} texto="son las habilidades del catálogo que más se parecen al puesto y las que nombra el texto." />
      {a.resumen && <p>{a.resumen}</p>}
      <ul className="asis-lista">
        {a.habilidades.map((h) => (
          <li key={h.id}>
            <button className="chip chip-btn" onClick={() => abrir(h.id)}>{h.nombre}</button>
            <span className={`pill ${IMPORTANCIA[h.importancia]}`}>{h.importancia}</span>
            <span className="small muted">{h.por_que}</span>
          </li>
        ))}
      </ul>
      {a.fueraDelCatalogo?.length > 0 && (
        <p className="small"><strong>También pide (no está en SkillMap todavía):</strong> {a.fueraDelCatalogo.join(' · ')}</p>
      )}
      {a.consejo && <p className="small ent-pista">💡 {a.consejo}</p>}
      <div className="asis-pie small muted">
        {a.puestoDelCatalogo && porId[a.puestoDelCatalogo]
          ? <span>Se parece mucho a <strong>{porId[a.puestoDelCatalogo].nombre}</strong>: el plan usa su ruta completa.</span>
          : a.puestosCercanos?.length > 0 && <span>Puestos parecidos del catálogo: {a.puestosCercanos.map((p) => p.nombre).join(', ')}</span>}
        {a.ofertasParecidas?.length > 0 && <span>Ofertas parecidas en Panamá: {a.ofertasParecidas.map((o) => o.titulo).join(' · ')}</span>}
      </div>
    </div>
  )
}

function Plan({ p }) {
  const abrir = useAbrirHabilidad()
  const [todas, setTodas] = useState(false)
  const semanas = todas ? p.semanas : p.semanas.slice(0, 8)
  return (
    <div className="card">
      <div className="card-head"><div><h2>Tu plan semana a semana</h2><p className="small muted">Agente Planificador · orden y horas calculados con la ruta; recursos del catálogo</p></div></div>
      <Aprox metodo={p.metodo} texto="objetivos y actividades armados con los temas de cada habilidad." />
      <div className="chips">
        <span className="pill">{p.semanasNecesarias} semanas</span>
        <span className="pill">{p.horasTotales} h en total · {p.horasSemana} h/semana</span>
        {p.vaATiempo != null && (
          <span className={`pill ${p.vaATiempo ? 'pill-ok' : 'pill-soon'}`}>
            {p.vaATiempo ? `A tiempo para tu plazo (${p.semanasPlazo} semanas)` : `No alcanza tu plazo: necesitas ${p.horasSemanaNecesarias} h/semana`}
          </span>
        )}
      </div>
      <p>{p.resumen}</p>
      <ol className="asis-plan">
        {p.habilidades.filter((h) => h.objetivo).map((h) => (
          <li key={h.id}>
            <div className="asis-plan-tit">
              <button className="chip chip-btn" onClick={() => abrir(h.id)}>{h.nombre}</button>
              <span className="small muted">{h.horas} h{h.previa ? ' · prerrequisito' : ''}{h.estado === 'basico' ? ' · ya sabes lo básico' : ''}</span>
            </div>
            <p className="small"><strong>Objetivo:</strong> {h.objetivo}</p>
            {h.actividades?.length > 0 && <ul className="small agente-lista">{h.actividades.map((x) => <li key={x}>{x}</li>)}</ul>}
            {h.recurso && <p className="small muted"><Icon name="book" size={12} /> {h.recurso.titulo}</p>}
          </li>
        ))}
      </ol>
      {p.habilidades.some((h) => !h.objetivo) && (
        <p className="small muted">Después: {p.habilidades.filter((h) => !h.objetivo).map((h) => h.nombre).join(', ')}.</p>
      )}
      <h3 className="asis-sub">Calendario</h3>
      <div className="asis-semanas">
        {semanas.map((s) => (
          <div key={s.semana} className="asis-semana">
            <span className="small"><strong>Semana {s.semana}</strong> · {s.horas} h</span>
            <span className="small muted">{s.bloques.map((b) => `${b.nombre} (${b.horas} h)`).join(' + ')}</span>
          </div>
        ))}
      </div>
      {p.semanas.length > 8 && (
        <button className="btn btn-sm" onClick={() => setTodas(!todas)}>{todas ? 'Ver menos' : `Ver las ${p.semanas.length} semanas`}</button>
      )}
    </div>
  )
}

function Explicacion({ e }) {
  return (
    <div className="card agente-res">
      <div className="card-head"><div><h2>{e.nombre}</h2><p className="small muted">Agente de Habilidades · nivel {e.nivel}</p></div></div>
      <Aprox metodo={e.metodo} texto="te muestro el resumen y los temas de la habilidad." />
      {e.respuesta_duda && <p><strong>Tu duda:</strong> {e.respuesta_duda}</p>}
      <p>{e.explicacion}</p>
      {e.analogia && <p className="small ent-pista">💡 <strong>Piénsalo así:</strong> {e.analogia}</p>}
      {e.ejemplo && <p className="small"><strong>En el trabajo:</strong> {e.ejemplo}</p>}
      {e.pasos?.length > 0 && <ol className="small agente-lista">{e.pasos.map((x) => <li key={x}>{x}</li>)}</ol>}
    </div>
  )
}

function Traza({ pasos, ms }) {
  const herramientas = pasos.filter((p) => p.tipo === 'herramienta').length
  const llm = pasos.filter((p) => p.tipo === 'llm').length
  return (
    <details className="card asis-traza">
      <summary>
        <strong>Cómo lo resolvieron los agentes</strong>
        <span className="small muted"> · {pasos.length} pasos · {herramientas} herramientas MCP · {llm} llamadas al modelo · {(ms / 1000).toFixed(1)} s</span>
      </summary>
      <ol>
        {pasos.map((p) => (
          <li key={p.orden} className={p.ok ? '' : 'asis-fallo'}>
            <span className="pill">{AGENTES[p.agente] || p.agente}</span>
            <span className={`asis-tipo asis-${p.tipo}`}>{p.tipo}</span>
            <code>{p.nombre}</code>
            {p.proveedor && <span className="small muted">{p.proveedor}</span>}
            <span className="small muted asis-ms">{p.ms} ms{p.ok ? '' : ' · falló'}</span>
            {(p.entrada || p.salida) && (
              <details className="asis-detalle">
                <summary className="small muted">ver datos</summary>
                <pre>{JSON.stringify({ entrada: p.entrada, salida: p.salida }, null, 2)}</pre>
              </details>
            )}
          </li>
        ))}
      </ol>
    </details>
  )
}
