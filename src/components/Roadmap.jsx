import { HABILIDADES, porId } from '../data/catalogo.js'
import { calcularMapa, ordenTopologico } from '../lib/skills.js'
import { useAppState } from '../lib/state.jsx'
import { useAbrirHabilidad } from '../lib/modal.jsx'

// Medidas del dibujo (unidades del viewBox).
const NW = 200 // ancho de nodo
const NH = 46 // alto de nodo
const COLW = 220 // ancho de columna (rama)
const GAP = 30 // espacio entre ramas
const M = 20 // margen
const VG = 14 // espacio vertical entre nodos
const NIVEL = ['', 'Fundamentos', 'Intermedio', 'Avanzado']
const NIVEL_COLOR = ['', 'var(--lvl1)', 'var(--lvl2)', 'var(--lvl3)']
const GRIS = 'var(--line-strong)'
// Color de posición: en modo oscuro se aclara para que se lea sobre fondo oscuro.
const pc = (c) => (c.startsWith('var(') ? c : `color-mix(in srgb, ${c} var(--pmix), white)`)

const curva = (x1, y1, x2, y2) => {
  const my = (y1 + y2) / 2
  return `M${x1} ${y1} C${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`
}

// ---------- Layout con 2 o 3 posiciones: tronco → compartidas → ramas ----------
function layoutVarias(mapa) {
  const n = mapa.posiciones.length
  const W = M * 2 + n * COLW + (n - 1) * GAP
  const cx = (i) => M + i * (COLW + GAP) + COLW / 2
  const idx = Object.fromEntries(mapa.posiciones.map((p, i) => [p.id, i]))
  const nodes = []
  const edges = []
  const boxes = []
  let y = M

  // Tronco común
  const base = ordenTopologico(mapa.base)
  const trunkTop = y
  y += 34
  if (base.length === 0) {
    boxes.push({ x: 12, y: trunkTop, w: W - 24, h: 84, label: 'Tronco común', tone: 'base', vacio: 'Estas posiciones no comparten habilidades' })
    y = trunkTop + 84
  } else {
    const filas = Math.ceil(base.length / n)
    base.forEach((h, k) => {
      const r = Math.floor(k / n)
      const c = k % n
      const enFila = Math.min(n, base.length - r * n)
      const x = cx(c + (n - enFila) / 2) - NW / 2
      nodes.push({ id: h, x, y: y + r * (NH + VG), kind: 'base' })
    })
    y += filas * (NH + VG) - VG + 16
    boxes.push({ x: 12, y: trunkTop, w: W - 24, h: y - trunkTop, label: `Tronco común · ${base.length}`, tone: 'base' })
  }
  let salida = { x: W / 2, y } // punto desde donde salen las ramas
  y += 40

  // Compartidas (solo con 3 posiciones: las piden 2 de 3)
  const comp = mapa.compartidas
  if (comp.length) {
    const top = y
    y += 34
    // Cuadrícula como el tronco (n por fila, centrada), agrupada por el par de puestos que la pide.
    // Los puntos de color de cada nodo dicen qué dos puestos la comparten.
    const par = (c) => c.posiciones.map((p) => idx[p]).sort().join('-')
    const orden = ordenTopologico(comp.map((c) => c.id))
    const lista = [...comp].sort((a, b) => par(a).localeCompare(par(b)) || orden.indexOf(a.id) - orden.indexOf(b.id))
    lista.forEach((c, k) => {
      const r = Math.floor(k / n)
      const enFila = Math.min(n, lista.length - r * n)
      const x = cx((k % n) + (n - enFila) / 2) - NW / 2
      nodes.push({ id: c.id, x, y: y + r * (NH + VG), kind: 'shared', posiciones: c.posiciones })
    })
    y += Math.ceil(lista.length / n) * (NH + VG) - VG + 16
    boxes.push({ x: 12, y: top, w: W - 24, h: y - top, label: `Compartidas (2 de 3) · ${comp.length}`, tone: 'comp' })
    edges.push({ d: `M${salida.x} ${salida.y} L${salida.x} ${top}`, color: GRIS })
    salida = { x: W / 2, y }
    y += 40
  }

  // Encabezados de cada rama
  const headY = y
  mapa.posiciones.forEach((p, i) => {
    edges.push({ d: curva(salida.x, salida.y, cx(i), headY), color: p.color, width: 3 })
  })
  y += 40 + 22

  // Ramas: lo que complementa a cada posición
  let fin = y
  mapa.posiciones.forEach((p, i) => {
    const lista = ordenTopologico(mapa.complementarias[p.id])
    const x = cx(i) - NW / 2
    if (lista.length === 0) {
      nodes.push({ id: `vacio-${p.id}`, x, y, kind: 'vacio', color: p.color })
      fin = Math.max(fin, y + NH)
      edges.push({ d: `M${cx(i)} ${headY + 40} L${cx(i)} ${y}`, color: p.color, width: 3 })
      return
    }
    lista.forEach((h, k) => nodes.push({ id: h, x, y: y + k * (NH + VG), kind: 'branch', color: p.color }))
    const ultimo = y + (lista.length - 1) * (NH + VG) + NH / 2
    edges.push({ d: `M${cx(i)} ${headY + 40} L${cx(i)} ${ultimo}`, color: p.color, width: 3 })
    fin = Math.max(fin, y + lista.length * (NH + VG) - VG)
  })

  const headers = mapa.posiciones.map((p, i) => ({ p, x: cx(i) - COLW / 2, y: headY }))
  return { W, H: fin + M, nodes, edges, boxes, headers }
}

// ---------- Layout con 1 posición: roadmap por niveles ----------
function layoutUna(mapa) {
  const p = mapa.posiciones[0]
  const W = M * 2 + 2 * COLW + GAP
  const cx = (i) => M + i * (COLW + GAP) + COLW / 2
  const nodes = []
  const edges = []
  const boxes = []
  const headers = [{ p, x: W / 2 - COLW / 2, y: M }]
  let y = M + 40 + 30
  let anterior = { x: W / 2, y: M + 40 }
  const todas = ordenTopologico(p.habilidades)

  for (const nivel of [1, 2, 3]) {
    const lista = todas.filter((h) => HABILIDADES[h].nivel === nivel)
    if (!lista.length) continue
    const top = y
    edges.push({ d: `M${anterior.x} ${anterior.y} L${W / 2} ${top}`, color: p.color, width: 3 })
    y += 34
    lista.forEach((h, k) => {
      const r = Math.floor(k / 2)
      const enFila = Math.min(2, lista.length - r * 2)
      const x = cx((k % 2) + (2 - enFila) / 2) - NW / 2
      nodes.push({ id: h, x, y: y + r * (NH + VG), kind: 'branch', color: p.color })
    })
    y += Math.ceil(lista.length / 2) * (NH + VG) - VG + 16
    boxes.push({ x: 12, y: top, w: W - 24, h: y - top, label: `${NIVEL[nivel]} · ${lista.length}`, tone: `n${nivel}` })
    anterior = { x: W / 2, y }
    y += 30
  }
  return { W, H: y - 30 + M, nodes, edges, boxes, headers }
}

const TONOS = {
  base: { fill: 'var(--soft)', stroke: 'var(--ink)', text: 'var(--ink)' },
  comp: { fill: 'var(--accent-soft)', stroke: 'var(--accent)', text: 'var(--accent)' },
  n1: { fill: 'var(--rm-n1)', stroke: 'var(--lvl1)', text: 'var(--rm-n1-t)' },
  n2: { fill: 'var(--rm-n2)', stroke: 'var(--lvl2)', text: 'var(--rm-n2-t)' },
  n3: { fill: 'var(--rm-n3)', stroke: 'var(--lvl3)', text: 'var(--rm-n3-t)' },
}

export default function Roadmap({ ids }) {
  const { completadas, saberes } = useAppState()
  const abrir = useAbrirHabilidad()
  const mapa = calcularMapa(ids)
  if (mapa.posiciones.length === 0) return null

  const L = mapa.posiciones.length === 1 ? layoutUna(mapa) : layoutVarias(mapa)

  return (
    <div className="roadmap">
      <svg viewBox={`0 0 ${L.W} ${L.H}`} className="roadmap-svg" style={{ maxWidth: L.W * (mapa.posiciones.length === 1 ? 1.05 : 1.3) }} role="img" aria-label="Roadmap de habilidades">
        {L.boxes.map((b) => {
          const t = TONOS[b.tone]
          return (
            <g key={b.label}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="14" style={{ fill: t.fill, stroke: t.stroke }} strokeWidth="2" strokeDasharray={b.tone === 'comp' ? '7 5' : undefined} />
              <text x={b.x + 16} y={b.y + 22} className="rm-box-label" style={{ fill: t.text }}>{b.label.toUpperCase()}</text>
              {b.vacio && <text x={b.x + b.w / 2} y={b.y + 58} textAnchor="middle" className="rm-sub">{b.vacio}</text>}
            </g>
          )
        })}

        {L.edges.map((e, i) => (
          <path key={i} d={e.d} fill="none" style={{ stroke: pc(e.color) }} strokeWidth={e.width || 2} strokeLinecap="round" opacity="0.9" />
        ))}

        {L.headers.map(({ p, x, y }) => (
          <g key={p.id} transform={`translate(${x},${y})`}>
            <rect width={COLW} height="40" rx="20" fill={p.color} />
            <text x={COLW / 2} y="25" textAnchor="middle" className="rm-head">{p.nombre}</text>
          </g>
        ))}

        {L.nodes.map((nd) => {
          if (nd.kind === 'vacio')
            return (
              <g key={nd.id} transform={`translate(${nd.x},${nd.y})`}>
                <rect width={NW} height={NH} rx="10" style={{ fill: 'var(--card)', stroke: pc(nd.color) }} strokeWidth="2" strokeDasharray="5 4" />
                <text x={NW / 2} y="28" textAnchor="middle" className="rm-sub">Todo está en el tronco</text>
              </g>
            )
          const h = HABILIDADES[nd.id]
          const borde = nd.kind === 'base' ? 'var(--ink)' : nd.kind === 'shared' ? 'var(--accent)' : pc(nd.color)
          const hecho = completadas.includes(nd.id)
          const basico = !hecho && saberes[nd.id] === 'basico'
          const activo = false
          return (
            <g
              key={`${nd.kind}-${nd.id}`}
              transform={`translate(${nd.x},${nd.y})`}
              className={`rm-node ${activo ? 'sel' : ''}`}
              onClick={() => abrir(nd.id)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && abrir(nd.id)}
              tabIndex="0"
              role="button"
              aria-label={`Ver temas de ${h.nombre}`}
            >
              <title>{`${h.nombre} · ${NIVEL[h.nivel]} · ${h.horas} h`}</title>
              <rect width={NW} height={NH} rx="10" style={{ fill: activo ? 'var(--soft)' : 'var(--card)', stroke: borde }} strokeWidth={activo ? 3 : 2} />
              <rect x="11" y={NH / 2 - 5} width="10" height="10" rx="3" style={{ fill: NIVEL_COLOR[h.nivel] }} />
              <text x="30" y="20" className="rm-name">{h.nombre}</text>
              <text x="30" y="35" className="rm-sub">{NIVEL[h.nivel]} · {h.horas} h</text>
              {nd.kind === 'shared' &&
                nd.posiciones.map((pid, k) => (
                  <circle key={pid} cx={NW - 14 - k * 13} cy={NH - 13} r="5" style={{ fill: pc(porId[pid].color), stroke: 'var(--card)' }} strokeWidth="1.5" />
                ))}
              {basico && (
                <g transform={`translate(${NW - 22},${NH - 22})`}>
                  <title>Ya sabes lo básico</title>
                  <circle cx="7" cy="7" r="7" style={{ fill: 'none', stroke: 'var(--ok)' }} strokeWidth="2" />
                  <path d="M7 0a7 7 0 0 1 0 14z" style={{ fill: 'var(--ok)' }} />
                </g>
              )}
              {hecho && (
                <g transform={`translate(${NW - 22},${NH - 22})`}>
                  <circle cx="7" cy="7" r="8" style={{ fill: 'var(--ok)' }} />
                  <path d="M3.5 7.2l2.3 2.3 4.6-4.8" style={{ stroke: 'var(--card)' }} strokeWidth="2" fill="none" strokeLinecap="round" />
                </g>
              )}
            </g>
          )
        })}
      </svg>

      <p className="muted small rm-hint">Haz clic en una habilidad para ver sus temas.</p>
    </div>
  )
}

