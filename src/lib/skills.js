import { HABILIDADES, porId } from '../data/catalogo.js'

// Calcula el mapa de habilidades para las posiciones elegidas.
// base: están en TODAS las posiciones elegidas.
// compartidas: están en más de una, pero no en todas.
// complementarias: solo las pide una posición (agrupadas por posición).
export function calcularMapa(ids) {
  const posiciones = ids.map((id) => porId[id]).filter(Boolean)
  const conteo = {}
  for (const p of posiciones) {
    for (const h of p.habilidades) {
      conteo[h] = conteo[h] || []
      conteo[h].push(p.id)
    }
  }

  const base = []
  const compartidas = []
  const complementarias = Object.fromEntries(posiciones.map((p) => [p.id, []]))

  for (const [h, quienes] of Object.entries(conteo)) {
    if (quienes.length === posiciones.length) base.push(h)
    else if (quienes.length > 1) compartidas.push({ id: h, posiciones: quienes })
    else complementarias[quienes[0]].push(h)
  }

  const porNivel = (a, b) => HABILIDADES[a].nivel - HABILIDADES[b].nivel
  base.sort(porNivel)
  compartidas.sort((a, b) => porNivel(a.id, b.id))
  Object.values(complementarias).forEach((l) => l.sort(porNivel))

  const total = Object.keys(conteo).length
  return { posiciones, base, compartidas, complementarias, total, conteo }
}

// Ordena una lista respetando prerrequisitos (solo los que están en la lista).
export function ordenTopologico(lista) {
  const set = new Set(lista)
  const vistos = new Set()
  const res = []
  const visitar = (h) => {
    if (vistos.has(h) || !set.has(h)) return
    vistos.add(h)
    HABILIDADES[h].req.forEach(visitar)
    res.push(h)
  }
  ;[...lista].sort((a, b) => HABILIDADES[a].nivel - HABILIDADES[b].nivel).forEach(visitar)
  return res
}

// Ordena las habilidades respetando prerrequisitos (orden topológico)
// y las agrupa en fases: base → compartidas → complementarias.
export function calcularRuta(ids) {
  const mapa = calcularMapa(ids)
  if (mapa.posiciones.length === 0) return { fases: [], horas: 0 }

  // Si una habilidad pide otra que está en una fase posterior, la adelanta.
  const todas = new Set(Object.keys(mapa.conteo))
  const ordenar = (lista, yaVistas) => {
    const res = []
    const visitar = (h) => {
      if (yaVistas.has(h) || !todas.has(h)) return
      yaVistas.add(h)
      for (const r of HABILIDADES[h].req) visitar(r)
      res.push(h)
    }
    ;[...lista].sort((a, b) => HABILIDADES[a].nivel - HABILIDADES[b].nivel).forEach(visitar)
    return res
  }

  const vistas = new Set()
  const fases = []
  const unaSola = mapa.posiciones.length === 1

  const base = ordenar(mapa.base, vistas)
  if (base.length)
    fases.push({
      titulo: unaSola ? 'Habilidades del puesto' : 'Fase 1 · Base común',
      desc: unaSola
        ? 'Todo lo que pide la posición, en orden de prerrequisitos.'
        : 'Lo que sirve para todas tus posiciones. Empieza por aquí.',
      habilidades: base,
    })

  const comp = ordenar(mapa.compartidas.map((c) => c.id), vistas)
  if (comp.length)
    fases.push({
      titulo: 'Fase 2 · Compartidas',
      desc: 'Sirven para más de una de tus posiciones.',
      habilidades: comp,
    })

  for (const p of mapa.posiciones) {
    const lista = ordenar(mapa.complementarias[p.id], vistas)
    if (lista.length)
      fases.push({
        titulo: `Fase ${fases.length + 1} · Especialización: ${p.nombre}`,
        desc: `Lo que complementa tu perfil para ${p.nombre.toLowerCase()}.`,
        habilidades: lista,
        color: p.color,
      })
  }

  const horas = fases.flatMap((f) => f.habilidades).reduce((s, h) => s + HABILIDADES[h].horas, 0)
  return { fases, horas, mapa }
}

// ---------- Lo que ya sabes ----------
// Cada habilidad puede estar en tres estados. "Lo domino" cuenta como aprendida (está en `completadas`);
// "Lo básico" descuenta la mitad de sus horas (se guarda en `saberes`).
export const SABER = {
  no: { label: 'No lo sé', corto: 'No', credito: 0 },
  basico: { label: 'Lo básico', corto: 'Básico', credito: 0.5 },
  domino: { label: 'Lo domino', corto: 'Domino', credito: 1 },
}

export const estadoSaber = (h, completadas, saberes = {}) =>
  completadas.includes(h) ? 'domino' : saberes[h] === 'basico' ? 'basico' : 'no'

// Horas que todavía te faltan de una habilidad.
export const horasPendientes = (h, completadas, saberes) =>
  Math.round(HABILIDADES[h].horas * (1 - SABER[estadoSaber(h, completadas, saberes)].credito))

// Avance de una lista de habilidades, pesado por horas (Python 30 h pesa más que Git 8 h).
export function avance(lista, completadas, saberes = {}) {
  let total = 0
  let rest = 0
  for (const h of lista) {
    total += HABILIDADES[h].horas
    rest += horasPendientes(h, completadas, saberes)
  }
  return {
    horasTotal: total,
    horasRest: rest,
    horasAhorradas: total - rest,
    pct: total ? Math.round(((total - rest) / total) * 100) : 0,
    hechas: lista.filter((h) => completadas.includes(h)).length,
    basicas: lista.filter((h) => !completadas.includes(h) && saberes[h] === 'basico').length,
  }
}

// Nivel que se deduce de cuánto del plan ya sabes (en vez de preguntarlo en abstracto).
export const nivelDesde = (pct) => (pct >= 55 ? 'avanzado' : pct >= 20 ? 'intermedio' : 'principiante')
export const NIVEL_LABEL = { principiante: 'Principiante', intermedio: 'Intermedio', avanzado: 'Avanzado' }

// Habilidades del plan en orden (las mismas fases de la ruta).
export const habilidadesDe = (ids) => calcularRuta(ids).fases.flatMap((f) => f.habilidades)
