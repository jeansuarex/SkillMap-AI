import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAppState } from '../lib/state.jsx'
import { api } from '../lib/api.js'
import { POSICIONES, porId } from '../data/catalogo.js'

// Simulador de entrevistas y «Explícamelo». Las preguntas salen del banco; el Agente Evaluador
// (IA local con Ollama o una API) califica con la rúbrica. Sin IA, la evaluación es aproximada.

const T = {
  es: { entrevistador: 'Entrevistador', tu: 'Tú', feedback: 'Feedback', placeholder: 'Escribe tu respuesta… (Ctrl+Enter para enviar)' },
  en: { entrevistador: 'Interviewer', tu: 'You', feedback: 'Feedback', placeholder: 'Type your answer… (Ctrl+Enter to send)' },
}
const CRITERIOS = { exactitud: 'Exactitud', completitud: 'Completitud', claridad: 'Claridad', ejemplo: 'Ejemplo' }
// Igual que PESOS en backend/app/servicios/evaluador.py.
const PESOS_TXT = 'La nota pesa: completitud 45 %, exactitud 25 %, claridad 15 % y ejemplo 15 %.'
const NIVELES = { basica: 'Básica', intermedia: 'Intermedia', avanzada: 'Avanzada' }

export default function Entrevistas() {
  // ?explicame=<habilidad> o ?pregunta=<id>: llega desde «Practicar con Explícamelo» (modal o «Para repasar»).
  // Se guarda el pedido (con un número para reiniciar Explícamelo) y se limpia la URL.
  const [params, setParams] = useSearchParams()
  const [pedido, setPedido] = useState(null)
  const [modo, setModo] = useState(params.get('explicame') || params.get('pregunta') ? 'explicame' : 'entrevista')
  useEffect(() => {
    const habilidadId = params.get('explicame')
    const preguntaId = params.get('pregunta') ? Number(params.get('pregunta')) : null
    if (!habilidadId && !preguntaId) return
    // Intencional: el pedido viene de la URL (sistema externo) y la URL se limpia enseguida.
    // eslint-disable-next-line react/set-state-in-effect
    setPedido({ habilidadId, preguntaId, n: Date.now() })
    setModo('explicame')
    setParams({}, { replace: true })
  }, [params, setParams])
  const [ia, setIa] = useState(null)
  useEffect(() => {
    api('/ia/estado').then(setIa).catch((e) => setIa({ disponible: false, detalle: e.message, caido: true }))
  }, [])

  return (
    <div className="stack">
      <div className="toolbar">
        <div className="segmented" role="radiogroup" aria-label="Modo">
          <button role="radio" aria-checked={modo === 'entrevista'} className={modo === 'entrevista' ? 'on' : ''} onClick={() => setModo('entrevista')}>
            <Icon name="mic" size={14} /> Entrevista
          </button>
          <button role="radio" aria-checked={modo === 'explicame'} className={modo === 'explicame' ? 'on' : ''} onClick={() => setModo('explicame')}>
            <Icon name="refresh" size={14} /> Explícamelo
          </button>
        </div>
        <EstadoIA ia={ia} />
      </div>
      {ia?.caido ? <SinBackend mensaje={ia.detalle} /> : modo === 'entrevista'
        ? <Entrevista />
        : <Explicame key={pedido?.n || 0} inicio={pedido} />}
    </div>
  )
}

function EstadoIA({ ia }) {
  if (!ia) return null
  return (
    <span className={`pill ${ia.disponible ? 'pill-ok' : 'pill-soon'}`} title={ia.detalle}>
      <Icon name={ia.disponible ? 'sparkles' : 'clock'} size={12} />{' '}
      {ia.disponible ? `IA: ${ia.modelo} · ${ia.proveedor === 'ollama' ? 'local, ~20-30 s por respuesta' : 'en la nube'}` : `Sin IA: evaluación aproximada (${ia.detalle})`}
    </span>
  )
}

function SelectorPuesto({ valor, onChange }) {
  const { plan } = useAppState()
  const otros = POSICIONES.filter((p) => !plan.includes(p.id))
  return (
    <label className="field">
      <span>Posición</span>
      <select value={valor} onChange={(e) => onChange(e.target.value)}>
        <optgroup label="Tus objetivos">{plan.map((id) => <option key={id} value={id}>{porId[id].nombre}</option>)}</optgroup>
        <optgroup label="Otros puestos">{otros.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}</optgroup>
      </select>
    </label>
  )
}

function Idioma({ valor, onChange }) {
  return (
    <div className="field">
      <span>Idioma</span>
      <div className="segmented" role="radiogroup" aria-label="Idioma">
        {[['es', 'Español'], ['en', 'English']].map(([k, l]) => (
          <button key={k} role="radio" aria-checked={valor === k} className={valor === k ? 'on' : ''} onClick={() => onChange(k)}>{l}</button>
        ))}
      </div>
      {valor === 'en' && <span className="hint">Se evalúa también tu inglés (con IA).</span>}
    </div>
  )
}

// ---------------- Entrevista ----------------

function Entrevista() {
  const { plan, idiomaEntrevista, actualizar, registrarPractica } = useAppState()
  const [conf, setConf] = useState({ posicionId: plan[0] || 'ds', tipo: 'mixta', nivel: 'mixto', cantidad: 5 })
  const [sesion, setSesion] = useState(null)
  const [cargando, setCargando] = useState('')
  const [error, setError] = useState('')
  const idioma = idiomaEntrevista || 'es'

  const empezar = async () => {
    setError(''); setCargando(idioma === 'en' ? 'Preparando la entrevista y traduciendo las preguntas…' : 'Preparando la entrevista…')
    try { setSesion(await api('/entrevistas', { method: 'POST', body: JSON.stringify({ ...conf, idioma }) })) } catch (e) { setError(e.message) }
    setCargando('')
  }
  const responder = async (texto) => {
    setError(''); setCargando('El Agente Evaluador está revisando tu respuesta…')
    try {
      const r = await api(`/entrevistas/${sesion.id}/responder`, { method: 'POST', body: JSON.stringify({ respuesta: texto }) })
      const t = r.sesion.turnos.at(-1)
      if (t && t.pregunta.tipo !== 'conductual') registrarPractica(t.pregunta.habilidad, 'entrevista', r.evaluacion.puntaje)
      setSesion(r.sesion)
    } catch (e) { setError(e.message) }
    setCargando('')
  }
  const terminar = async () => {
    setCargando('Armando el resumen…')
    try { setSesion(await api(`/entrevistas/${sesion.id}/terminar`, { method: 'POST' })) } catch (e) { setError(e.message) }
    setCargando('')
  }

  return (
    <div className="card">
      <div className="interview">
        <div className="interview-side">
          <SelectorPuesto valor={conf.posicionId} onChange={(v) => setConf({ ...conf, posicionId: v })} />
          <Idioma valor={idioma} onChange={(v) => actualizar({ idiomaEntrevista: v })} />
          <label className="field">
            <span>Tipo</span>
            <select value={conf.tipo} onChange={(e) => setConf({ ...conf, tipo: e.target.value })}>
              <option value="mixta">Técnica + 1 conductual</option><option value="tecnica">Solo técnica</option><option value="conductual">Solo conductual</option>
            </select>
          </label>
          <label className="field">
            <span>Nivel</span>
            <select value={conf.nivel} onChange={(e) => setConf({ ...conf, nivel: e.target.value })}>
              <option value="mixto">De básica a avanzada</option>
              {Object.entries(NIVELES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Preguntas: {conf.cantidad}</span>
            <input type="range" min="3" max="10" value={conf.cantidad} onChange={(e) => setConf({ ...conf, cantidad: Number(e.target.value) })} />
          </label>
          <button className="btn btn-primary" onClick={empezar} disabled={!!cargando}>
            <Icon name="mic" size={16} /> {sesion ? 'Nueva entrevista' : 'Empezar entrevista'}
          </button>
          {sesion?.estado === 'en_curso' && sesion.turnos.length > 0 && (
            <button className="btn" onClick={terminar} disabled={!!cargando}>Terminar y ver resumen</button>
          )}
        </div>

        <div className="chat">
          {!sesion && !cargando && <p className="muted ent-vacio">Elige la posición y empieza. Las preguntas salen del banco de {porId[conf.posicionId].nombre.toLowerCase()} y cada respuesta se califica con la rúbrica: completitud (lo que más pesa), exactitud, claridad y ejemplo.</p>}
          {sesion && (
            <>
              <div className="chat-lang">
                <span className="pill pill-brand">{sesion.idioma === 'en' ? 'EN · English' : 'ES · Español'}</span>
                <span className="pill">{Math.min(sesion.turnos.length + (sesion.preguntaActual ? 1 : 0), sesion.total)}/{sesion.total}</span>
              </div>
              {sesion.idioma === 'en' && sesion.traducido === false && <p className="small hint">Sin IA no se pudieron traducir las preguntas: van en español.</p>}
              {sesion.turnos.map((t, i) => (
                <div key={i} className="ent-turno">
                  <Mensaje quien={T[sesion.idioma].entrevistador} tipo="bot" pregunta={t.pregunta}>{t.pregunta.texto}</Mensaje>
                  <Mensaje quien={T[sesion.idioma].tu} tipo="me">{t.respuesta}</Mensaje>
                  <Feedback ev={t.evaluacion} respuestaModelo={t.respuestaModelo} puntosModelo={t.puntosModelo} titulo={T[sesion.idioma].feedback} />
                </div>
              ))}
              {sesion.preguntaActual && (
                <>
                  <Mensaje quien={T[sesion.idioma].entrevistador} tipo="bot" pregunta={sesion.preguntaActual}>{sesion.preguntaActual.texto}</Mensaje>
                  <Respuesta key={sesion.preguntaActual.id} placeholder={T[sesion.idioma].placeholder} onEnviar={responder} ocupado={!!cargando} />
                </>
              )}
              {!sesion.preguntaActual && sesion.estado === 'en_curso' && !cargando && (
                <button className="btn btn-primary ent-fin" onClick={terminar}>Ver resumen de la entrevista</button>
              )}
              {sesion.resumen && <Resumen r={sesion.resumen} onPracticar={(id) => setParams({ pregunta: String(id) })} />}
            </>
          )}
          {cargando && <p className="ent-cargando"><span className="ent-spin" /> {cargando}</p>}
          {error && <p className="ent-error">{error} Tu respuesta sigue en la caja: vuelve a enviarla.</p>}
        </div>
      </div>
    </div>
  )
}

function Mensaje({ quien, tipo, pregunta, children }) {
  return (
    <div className={`msg ${tipo}`}>
      <span className="who">{quien}{pregunta && <span className="ent-meta"> · {pregunta.area} · {NIVELES[pregunta.nivel] || pregunta.nivel}</span>}</span>
      <span className="ent-texto">{children}</span>
    </div>
  )
}

// Si el envío falla, el texto se queda en la caja para reenviarlo (no se pierde la respuesta).
function Respuesta({ placeholder, onEnviar, boton = 'Enviar', ocupado = false }) {
  const [texto, setTexto] = useState('')
  const ref = useRef(null)
  useEffect(() => { ref.current?.focus() }, [])
  const enviar = () => !ocupado && texto.trim() && onEnviar(texto.trim())
  return (
    <div className="ent-respuesta">
      <textarea ref={ref} rows={5} value={texto} placeholder={placeholder} readOnly={ocupado} onChange={(e) => setTexto(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) enviar() }} />
      <button className="btn btn-primary" onClick={enviar} disabled={ocupado || !texto.trim()}><Icon name="arrow" size={16} /> {boton}</button>
    </div>
  )
}

function Feedback({ ev, respuestaModelo, puntosModelo, titulo = 'Feedback' }) {
  const [ver, setVer] = useState(false)
  return (
    <div className="msg feedback ent-feedback">
      <span className="who" title={PESOS_TXT}>{titulo} · {ev.puntaje}/100 {ev.metodo !== 'ia' && <span className="ent-aprox">· aproximado, sin IA</span>}</span>
      <div className="rubric">
        {Object.entries(CRITERIOS).map(([k, l]) => (
          <div key={k}>
            <span className="small">{l} · {ev.notas[k]}/5</span>
            <div className="progress"><div style={{ width: `${ev.notas[k] * 20}%` }} /></div>
          </div>
        ))}
      </div>
      {ev.comentario && <p>{ev.comentario}</p>}
      {ev.comparacion && (
        <p className="small ent-comp">
          {ev.comparacion.mejora > 0 ? `▲ ${ev.comparacion.mejora} puntos más que el intento anterior.` : ev.comparacion.mejora < 0 ? `▼ ${-ev.comparacion.mejora} puntos menos que el intento anterior.` : 'Mismo puntaje que el intento anterior.'}
          {ev.comparacion.ahoraCubre.length > 0 && <> Ahora sí mencionas: <em>{ev.comparacion.ahoraCubre.join(' · ')}</em>.</>}
          {ev.comparacion.dejoDeCubrir.length > 0 && <> Antes sí mencionabas: <em>{ev.comparacion.dejoDeCubrir.join(' · ')}</em>.</>}
        </p>
      )}
      <ListaPuntos icono="✅" titulo="Lo que quedó bien" items={ev.bien} />
      <ListaPuntos icono="⚠️" titulo="Lo que faltó" items={ev.falto} />
      <ListaPuntos icono="❌" titulo="Lo que está mal" items={ev.mal} />
      {ev.pista && <p className="small ent-pista">💡 <strong>Pista:</strong> {ev.pista}</p>}
      {ev.alertas?.map((a) => <p key={a} className="small ent-error">{a}</p>)}
      {ev.ingles && (
        <div className="lang-feedback">
          <span className="who">English</span>
          <div className="rubric">
            {[['gramatica', 'Grammar'], ['vocabulario_tecnico', 'Technical vocabulary'], ['fluidez', 'Fluency']].map(([k, l]) => (
              <div key={k}><span className="small">{l} · {ev.ingles[k]}/5</span><div className="progress"><div style={{ width: `${ev.ingles[k] * 20}%` }} /></div></div>
            ))}
          </div>
          {ev.ingles.consejo && <p className="small">Tip: {ev.ingles.consejo}</p>}
        </div>
      )}
      {respuestaModelo && (
        <div className="ent-modelo">
          <button className="link-btn small" onClick={() => setVer(!ver)}>{ver ? 'Ocultar' : 'Ver'} respuesta modelo</button>
          {ver && <p className="small">{respuestaModelo}</p>}
          {ver && puntosModelo?.length > 0 && (
            <>
              <p className="small"><strong>Una respuesta completa también incluye:</strong></p>
              <ul className="small">{puntosModelo.map((x) => <li key={x}>{x}</li>)}</ul>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function ListaPuntos({ icono, titulo, items }) {
  if (!items?.length) return null
  return (
    <div className="ent-puntos">
      <p className="small"><strong>{icono} {titulo}</strong></p>
      <ul>{items.map((x) => <li key={x} className="small">{x}</li>)}</ul>
    </div>
  )
}

function Resumen({ r, onPracticar }) {
  return (
    <div className="ent-resumen">
      <h3>Resumen · {r.puntaje}/100</h3>
      <p className="muted small">{r.preguntas} preguntas respondidas{r.aproximado && ' · algunas evaluadas sin IA (aproximado)'}</p>
      <div className="rubric">
        {Object.entries(CRITERIOS).map(([k, l]) => (
          <div key={k}><span className="small">{l} · {r.notas[k]}/5</span><div className="progress"><div style={{ width: `${(r.notas[k] || 0) * 20}%` }} /></div></div>
        ))}
      </div>
      {r.porArea?.length > 0 && (
        <>
          <p className="small"><strong>Por área</strong></p>
          <ul className="ent-areas">{r.porArea.map((a) => <li key={a.area} className="small"><span>{a.area}</span><strong>{a.puntaje}</strong></li>)}</ul>
        </>
      )}
      {r.ingles && <p className="small">English · Grammar {r.ingles.gramatica}/5 · Vocabulary {r.ingles.vocabulario_tecnico}/5 · Fluency {r.ingles.fluidez}/5</p>}
      {r.repasar?.length > 0 && (
        <>
          <p className="small"><strong>Para repasar</strong> (menos de 60 puntos)</p>
          <ul className="ent-repasar">{r.repasar.map((x) => (
            <li key={x.pregunta} className="small">
              <span>{x.pregunta} <span className="muted">· {x.area} · {x.puntaje}</span></span>
              {x.preguntaId && <button className="btn btn-sm" onClick={() => onPracticar(x.preguntaId)}><Icon name="refresh" size={12} /> Practicar con Explícamelo</button>}
            </li>
          ))}</ul>
        </>
      )}
    </div>
  )
}

// ---------------- Explícamelo ----------------

function Explicame({ inicio }) {
  const { plan, idiomaEntrevista, registrarPractica } = useAppState()
  const [posicionId, setPosicionId] = useState(plan[0] || 'ds')
  const [sesion, setSesion] = useState(null)
  const [cargando, setCargando] = useState('')
  const [error, setError] = useState('')

  const nueva = async (extra = {}) => {
    setError(''); setCargando('Eligiendo una pregunta…')
    try { setSesion(await api('/explicame', { method: 'POST', body: JSON.stringify({ posicionId, idioma: idiomaEntrevista || 'es', ...extra }) })) } catch (e) { setError(e.message) }
    setCargando('')
  }
  // Llega con una habilidad o una pregunta: empieza sola (una vez, aunque StrictMode repita el efecto).
  const arrancado = useRef(false)
  useEffect(() => {
    if (!inicio || arrancado.current) return
    arrancado.current = true
    nueva(inicio.preguntaId ? { preguntaId: inicio.preguntaId } : { habilidadId: inicio.habilidadId })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const intentar = async (texto) => {
    setError(''); setCargando('Revisando tu intento…')
    try {
      const r = await api(`/explicame/${sesion.id}/intento`, { method: 'POST', body: JSON.stringify({ respuesta: texto }) })
      const t = r.sesion.turnos.at(-1)
      registrarPractica(t?.pregunta.habilidad, 'explicame', r.evaluacion.puntaje)
      setSesion(r.sesion)
    } catch (e) { setError(e.message) }
    setCargando('')
  }
  const cerrar = async () => {
    setCargando('Cerrando…')
    try { setSesion(await api(`/explicame/${sesion.id}/cerrar`, { method: 'POST' })) } catch (e) { setError(e.message) }
    setCargando('')
  }

  const pregunta = sesion?.preguntaActual || sesion?.turnos[0]?.pregunta
  return (
    <div className="card">
      <div className="interview">
        <div className="interview-side">
          <p className="small muted">Una sola pregunta. Explícala, recibe feedback y vuelve a intentarlo hasta dejarla bien (máximo 5 intentos). Al cerrar ves la respuesta modelo.</p>
          <SelectorPuesto valor={posicionId} onChange={setPosicionId} />
          <button className="btn btn-primary" onClick={() => nueva()} disabled={!!cargando}><Icon name="refresh" size={16} /> {sesion ? 'Otra pregunta' : 'Empezar'}</button>
          {sesion?.estado === 'en_curso' && sesion.turnos.length > 0 && <button className="btn" onClick={cerrar} disabled={!!cargando}>Cerrar y ver respuesta modelo</button>}
        </div>
        <div className="chat">
          {!sesion && !cargando && <p className="muted ent-vacio">Ejemplo: «Explica qué es el overfitting como si yo no supiera nada». Desde el 2.º intento te digo qué mejoraste.</p>}
          {pregunta && <Mensaje quien="Pregunta" tipo="bot" pregunta={pregunta}>{pregunta.texto}</Mensaje>}
          {sesion?.turnos.map((t) => (
            <div key={t.intento} className="ent-turno">
              <Mensaje quien={`Intento ${t.intento}`} tipo="me">{t.respuesta}</Mensaje>
              <Feedback ev={t.evaluacion} />
            </div>
          ))}
          {sesion?.preguntaActual && (
            <Respuesta key={sesion.turnos.length} boton={sesion.turnos.length ? `Intento ${sesion.turnos.length + 1}` : 'Enviar'} ocupado={!!cargando}
              placeholder={sesion.turnos.length ? 'Mejora tu explicación con el feedback…' : 'Explícalo con tus palabras…'} onEnviar={intentar} />
          )}
          {sesion?.estado === 'en_curso' && !sesion.preguntaActual && !cargando && <button className="btn btn-primary ent-fin" onClick={cerrar}>Ver la respuesta modelo</button>}
          {sesion?.resumen && (
            <div className="ent-resumen">
              <h3>{sesion.resumen.aprobado ? '¡Aprobado!' : 'Cierre'} · evolución {sesion.resumen.evolucion.join(' → ')}</h3>
              <p className="small">{sesion.resumen.mejora > 0 ? `Mejoraste ${sesion.resumen.mejora} puntos del primer al último intento.` : 'Compara tu explicación con la respuesta modelo.'}</p>
              <p className="small"><strong>Respuesta modelo:</strong> {sesion.resumen.respuestaModelo}</p>
              <ListaPuntos icono="🔑" titulo="Puntos clave" items={sesion.resumen.puntos} />
              <ListaPuntos icono="⚠️" titulo="Errores comunes" items={sesion.resumen.errores} />
            </div>
          )}
          {cargando && <p className="ent-cargando"><span className="ent-spin" /> {cargando}</p>}
          {error && <p className="ent-error">{error} Tu respuesta sigue en la caja: vuelve a enviarla.</p>}
        </div>
      </div>
    </div>
  )
}

function SinBackend({ mensaje }) {
  return (
    <div className="card empty">
      <Icon name="refresh" size={28} />
      <p><strong>{mensaje}</strong></p>
      <p className="small">Las entrevistas usan el backend. Arráncalo en otra terminal:</p>
      <pre className="of-cmd">cd backend{'\n'}uv run python -m uvicorn app.main:app --port 8000</pre>
    </div>
  )
}
