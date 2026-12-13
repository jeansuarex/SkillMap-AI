import { useEffect, useRef, useState } from 'react'

// Aviso flotante «Cargando… / Listo»: pregunta al backend (GET /api/estado) qué ya está arriba.
// Mientras falta el servidor o la base de datos se queda visible; cuando todo responde dice «Listo» y se va.
// Si después el backend se cae, vuelve a aparecer («Reconectando…»).
// En desarrollo se pregunta directo al puerto 8000 (no por el proxy de Vite): así, mientras el backend arranca,
// la consola de Vite no se llena de «http proxy error» cada 2 s. El backend ya permite CORS desde el 5173.
const BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://127.0.0.1:8000/api' : '/api')
const CADA_CARGANDO = 2000
const CADA_LISTO = 15000
const MOSTRAR_LISTO = 3500

async function consultar() {
  try {
    const r = await fetch(`${BASE}/estado`, { cache: 'no-store' })
    if (!r.ok) return null
    return await r.json()
  } catch {
    return null
  }
}

export default function EstadoServidor() {
  const [estado, setEstado] = useState(null) // última respuesta de /api/estado (null = sin respuesta)
  const [fase, setFase] = useState('cargando') // cargando · listo · oculto · reconectando
  const [segundos, setSegundos] = useState(0)
  const faseRef = useRef(fase)
  useEffect(() => {
    faseRef.current = fase
  }, [fase])

  useEffect(() => {
    let vivo = true
    let timer
    const inicio = Date.now()
    const ciclo = async () => {
      const e = await consultar()
      if (!vivo) return
      setEstado(e)
      setSegundos(Math.round((Date.now() - inicio) / 1000))
      const ok = e?.servidor && e?.baseDatos
      const f = faseRef.current
      if (ok && (f === 'cargando' || f === 'reconectando')) {
        setFase('listo')
        setTimeout(() => vivo && setFase((x) => (x === 'listo' ? 'oculto' : x)), MOSTRAR_LISTO)
      } else if (!ok && (f === 'oculto' || f === 'listo')) {
        setFase('reconectando')
      }
      timer = setTimeout(ciclo, ok ? CADA_LISTO : CADA_CARGANDO)
    }
    ciclo()
    return () => {
      vivo = false
      clearTimeout(timer)
    }
  }, [])

  if (fase === 'oculto') return null

  const servidor = !!estado?.servidor
  const bd = !!estado?.baseDatos
  const ia = !estado
    ? null
    : estado.iaNube
      ? `Groq (nube)${estado.ollama ? ' + Ollama' : ''}`
      : estado.ollama
        ? 'Ollama (local)'
        : estado.ollamaEnCadena
          ? null
          : 'sin IA (modo aproximado)'

  const filas = [
    ['Página', true, 'lista'],
    ['Servidor (puerto 8000)', servidor, servidor ? 'responde' : 'arrancando…'],
    ['Base de datos', bd, bd ? estado.motorBd : servidor ? `esperando ${estado.motorBd}…` : '—'],
    ['IA', !!ia, ia || (servidor ? 'Ollama arrancando…' : '—'), true],
  ]

  const listo = fase === 'listo'
  return (
    <div className={`estado-servidor ${listo ? 'es-listo' : ''}`} role="status" aria-live="polite">
      <div className="es-titulo">
        {listo ? <span className="es-check">✓</span> : <span className="es-spinner" />}
        <strong>
          {listo ? '¡Listo! Todo está cargado' : fase === 'reconectando' ? 'Reconectando con el servidor…' : 'Cargando SkillMap AI…'}
        </strong>
      </div>
      <ul>
        {filas.map(([nombre, ok, detalle, opcional]) => (
          <li key={nombre} className={ok ? 'ok' : opcional && servidor ? 'opc' : ''}>
            <span className="es-punto">{ok ? '✓' : '•'}</span>
            <span>{nombre}</span>
            <span className="es-detalle">{detalle}</span>
          </li>
        ))}
      </ul>
      {!listo && segundos > 45 && (
        <p className="es-ayuda">Tarda más de lo normal. Revisa la ventana «SkillMap - Backend» por si muestra un error.</p>
      )}
    </div>
  )
}
