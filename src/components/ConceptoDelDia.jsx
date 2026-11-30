import { useState } from 'react'
import Icon from './Icon.jsx'
import datos from '../data/conceptos.json'
import { porId } from '../data/catalogo.js'

// Mezcla con semilla fija: el mismo orden siempre, para recorrer todos sin repetir.
function mezclar(lista, semilla) {
  const a = [...lista]
  let s = semilla
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648
    const j = s % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Concepto del día: cambia cada 24 h (medianoche local) y sale de los conceptos de tus objetivos.
// No se repite hasta haber pasado por todos.
export default function ConceptoDelDia({ plan }) {
  const [ahora] = useState(() => Date.now())
  const metas = plan.map((id) => porId[id]).filter(Boolean)
  const pool = datos.posiciones
    .map((p) => ({ p, meta: metas.find((m) => m.nombre === p.rol) }))
    .filter((x) => x.meta)
    .flatMap(({ p, meta }) => p.conceptos.map((c) => ({ ...c, rol: p.rol, color: meta.color })))
  if (pool.length === 0) return null

  const local = ahora - new Date(ahora).getTimezoneOffset() * 6e4
  const dia = Math.floor(local / 864e5)
  const semilla = plan.join('').split('').reduce((n, ch) => n + ch.charCodeAt(0), 7)
  const vuelta = Math.floor(dia / pool.length)
  const pos = dia % pool.length
  const c = mezclar(pool, semilla + vuelta)[pos]

  const fecha = new Date(ahora).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <section className="cdd" style={{ '--c': c.color }} aria-label="Concepto del día">
      <div className="cdd-main">
        <div className="cdd-eyebrow">
          <span className="cdd-tag"><Icon name="sparkles" size={14} /> Concepto del día</span>
          <span className="cdd-rol"><i className="cdd-chip" />{c.rol}</span>
          <span className="cdd-fecha">{fecha}</span>
        </div>
        <h2 className="cdd-titulo">{c.titulo}</h2>
        <p className="cdd-def">{c.definicion}</p>
      </div>

    </section>
  )
}
