import { useMemo, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { useAppState } from '../lib/state.jsx'
import { HABILIDADES, porId } from '../data/catalogo.js'
import { GLOSARIO } from '../data/glosario.js'

// Juego de pareo: 10 definiciones y 12 términos (A–L). Hay que escribir la letra correcta en cada hueco.
// Cada ronda se arma al azar y evita repetir los términos de la ronda anterior.
const N_PREGUNTAS = 10
const N_OPCIONES = 12
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const POSICION = 'ds' // por ahora el glosario cubre Científico de datos

const barajar = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const habilidadesConGlosario = () => porId[POSICION].habilidades.filter((h) => GLOSARIO[h]?.length)

function terminosDe(clave) {
  if (clave !== 'mix') return GLOSARIO[clave].map((x) => ({ ...x, h: clave }))
  // Mezcla: todas las habilidades, sin términos repetidos entre ellas (p.ej. "PCA").
  const vistos = new Set()
  return habilidadesConGlosario()
    .flatMap((h) => GLOSARIO[h].map((x) => ({ ...x, h })))
    .filter((x) => {
      const k = x.t.toLowerCase()
      if (vistos.has(k)) return false
      vistos.add(k)
      return true
    })
}

function nuevaRonda(clave, recientes) {
  const pool = terminosDe(clave)
  const frescos = barajar(pool.filter((x) => !recientes.has(x.t)))
  const repetidos = barajar(pool.filter((x) => recientes.has(x.t)))
  const elegidos = [...frescos, ...repetidos].slice(0, Math.min(N_OPCIONES, pool.length))
  const nPreg = Math.min(N_PREGUNTAS, elegidos.length - Math.min(2, Math.floor(elegidos.length / 6)))
  const preguntas = elegidos.slice(0, nPreg)
  const opciones = barajar(elegidos).map((x, i) => ({ ...x, letra: LETRAS[i] }))
  const letraDe = Object.fromEntries(opciones.map((o) => [o.t, o.letra]))
  return {
    preguntas: barajar(preguntas).map((x) => ({ ...x, correcta: letraDe[x.t] })),
    opciones,
  }
}

const MENSAJES = [
  [10, '¡Perfecto! Dominas estos términos.'],
  [8, '¡Muy bien! Casi perfecto.'],
  [6, 'Vas bien. Repasa los que fallaste.'],
  [4, 'A medias. Otra ronda te ayudará.'],
  [0, 'Toca repasar. ¡Inténtalo de nuevo!'],
]

export default function Pareo() {
  const { objetivo, pareo, actualizar } = useAppState()
  const habs = habilidadesConGlosario()
  const inicial = habs.includes(objetivo) ? objetivo : 'mix'
  const [clave, setClave] = useState(inicial)
  const recientes = useRef(new Set())
  const [ronda, setRonda] = useState(() => (habs.length ? nuevaRonda(inicial, new Set()) : null))
  const [resp, setResp] = useState({}) // índice de pregunta -> letra
  const [activa, setActiva] = useState(0)
  const [revisada, setRevisada] = useState(false)
  const inputs = useRef([])

  const total = ronda?.preguntas.length || 0
  const aciertos = useMemo(
    () => (ronda ? ronda.preguntas.filter((q, i) => resp[i] === q.correcta).length : 0),
    [ronda, resp],
  )
  const llenas = Object.values(resp).filter(Boolean).length
  const usadaEn = Object.fromEntries(Object.entries(resp).filter(([, l]) => l).map(([i, l]) => [l, Number(i)]))
  const stats = pareo?.[clave]

  if (!ronda) return <div className="card"><p className="muted">Todavía no hay términos para practicar.</p></div>

  const empezar = (c = clave) => {
    recientes.current = new Set(ronda.preguntas.map((q) => q.t))
    setRonda(nuevaRonda(c, c === clave ? recientes.current : new Set()))
    setResp({})
    setActiva(0)
    setRevisada(false)
    setTimeout(() => inputs.current[0]?.focus(), 0)
  }

  const cambiarHabilidad = (c) => {
    setClave(c)
    recientes.current = new Set()
    setRonda(nuevaRonda(c, new Set()))
    setResp({})
    setActiva(0)
    setRevisada(false)
  }

  const siguienteVacia = (desde, r) => {
    for (let k = 1; k <= total; k++) {
      const i = (desde + k) % total
      if (!r[i]) return i
    }
    return desde
  }

  const asignar = (i, letra) => {
    if (revisada) return
    const n = { ...resp }
    // Cada letra se usa una sola vez: si ya estaba en otra definición, se quita de ahí.
    if (letra) for (const k of Object.keys(n)) if (n[k] === letra) delete n[k]
    if (letra) n[i] = letra
    else delete n[i]
    setResp(n)
    if (letra) {
      // El foco salta en el mismo evento, para que la siguiente tecla ya caiga en el hueco siguiente.
      const sig = siguienteVacia(i, n)
      setActiva(sig)
      inputs.current[sig]?.focus()
    }
  }

  const escribir = (i, valor) => {
    const l = valor.slice(-1).toUpperCase()
    if (!l) return asignar(i, null)
    if (ronda.opciones.some((o) => o.letra === l)) asignar(i, l)
  }

  const revisar = () => {
    setRevisada(true)
    const prev = pareo?.[clave] || { mejor: 0, jugadas: 0 }
    actualizar({ pareo: { ...pareo, [clave]: { mejor: Math.max(prev.mejor, aciertos), jugadas: prev.jugadas + 1 } } })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const mensaje = MENSAJES.find(([min]) => Math.round((aciertos / total) * 10) >= min)[1]
  const nuevoRecord = revisada && stats && aciertos >= stats.mejor && stats.jugadas > 1

  return (
    <div className="stack pareo">
      <div className="card pareo-head">
        <div>
          <h3>Pareo</h3>
          <p className="muted small">Escribe en cada hueco la letra del término que corresponde. Sobran {ronda.opciones.length - total} términos.</p>
        </div>
        <div className="pareo-ctrl">
          <select aria-label="Habilidad" value={clave} onChange={(e) => cambiarHabilidad(e.target.value)}>
            <option value="mix">Todas mezcladas</option>
            {habs.map((h) => (
              <option key={h} value={h}>{HABILIDADES[h].nombre} ({GLOSARIO[h].length})</option>
            ))}
          </select>
          {stats && <span className="muted small">Tu mejor: <strong>{stats.mejor}/{total}</strong> · {stats.jugadas} {stats.jugadas === 1 ? 'ronda' : 'rondas'}</span>}
        </div>
      </div>

      {revisada && (
        <div className={`card pareo-res ${aciertos >= total * 0.8 ? 'ok' : aciertos >= total * 0.5 ? 'mid' : 'bad'}`}>
          <div className="pareo-score">
            <span className="pareo-num">{aciertos}<small>/{total}</small></span>
            <span className="pareo-pct">{Math.round((aciertos / total) * 100)}%</span>
          </div>
          <div className="pareo-res-txt">
            <p className="pareo-msg">{mensaje}</p>
            <p className="muted small">
              {nuevoRecord ? '¡Igualaste o superaste tu récord! ' : ''}
              {aciertos < total ? 'Abajo están en rojo las que fallaste, con la respuesta correcta.' : 'Todas correctas.'}
            </p>
          </div>
          <button className="btn btn-primary" onClick={() => empezar()}>
            <Icon name="refresh" size={16} /> Intentar de nuevo
          </button>
        </div>
      )}

      <div className="pareo-grid">
        <ol className="card pareo-defs">
          {ronda.preguntas.map((q, i) => {
            const bien = revisada && resp[i] === q.correcta
            const mal = revisada && !bien
            return (
              <li key={q.t} className={`${activa === i && !revisada ? 'activa' : ''} ${bien ? 'bien' : ''} ${mal ? 'mal' : ''}`}>
                <span className="pareo-n">{i + 1}.</span>
                <input
                  ref={(el) => (inputs.current[i] = el)}
                  className="pareo-hueco"
                  value={resp[i] || ''}
                  onChange={(e) => escribir(i, e.target.value)}
                  onFocus={() => setActiva(i)}
                  onKeyDown={(e) => e.key === 'Enter' && llenas > 0 && !revisada && revisar()}
                  disabled={revisada}
                  maxLength={2}
                  aria-label={`Letra para la definición ${i + 1}`}
                  placeholder="__"
                />
                <span className="pareo-def">
                  {q.d}
                  {mal && (
                    <span className="pareo-correcta">
                      Correcta: <strong>{q.correcta}. {q.t}</strong>
                    </span>
                  )}
                </span>
                {revisada && <Icon name={bien ? 'check' : 'x'} size={16} className="pareo-ico" />}
              </li>
            )
          })}
        </ol>

        <div className="card pareo-opts">
          <p className="muted small">{revisada ? 'Términos de esta ronda' : `Términos · haz clic para ponerlo en el hueco ${activa + 1}`}</p>
          <ul>
            {ronda.opciones.map((o) => {
              const en = usadaEn[o.letra]
              return (
                <li key={o.letra}>
                  <button
                    className={`pareo-op ${en !== undefined ? 'usada' : ''}`}
                    onClick={() => asignar(activa, o.letra)}
                    disabled={revisada}
                  >
                    <span className="pareo-letra">{o.letra}</span>
                    <span>{o.t}</span>
                    {en !== undefined && <span className="pareo-en">{en + 1}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
          {!revisada && (
            <button className="btn btn-primary pareo-revisar" onClick={revisar} disabled={llenas === 0}>
              Revisar {llenas < total ? `(${llenas}/${total})` : ''}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
