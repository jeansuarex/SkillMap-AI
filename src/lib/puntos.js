// Sistema de puntos para ganar «Dominada» (decisión del 2026-12-06, de prueba: se cambia aquí).
//
// Cada habilidad suma hasta 100 puntos. Con META puntos queda Dominada sola (se agrega a `completadas`).
// Lo que marcas tú (temas) o el pareo no alcanza: hace falta demostrarlo con la IA (Explícamelo o entrevista).
import { TEMAS } from '../data/temas.js'

export const META = 80

export const FUENTES = {
  temas: { max: 20, nombre: 'Temas estudiados', como: 'Marca los temas de cada rama' },
  pareo: { max: 20, nombre: 'Pareo', como: 'Tu mejor ronda del pareo de esta habilidad' },
  explicame: { max: 40, nombre: 'Explícamelo', como: 'Tu mejor nota en Explícamelo de esta habilidad' },
  entrevista: { max: 20, nombre: 'Entrevistas', como: 'Promedio de tus respuestas de entrevista de esta habilidad' },
}

const promedio = (xs) => (xs?.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0)

// estado: lo de useAppState() (temasHechos, pareo, practica). Devuelve el detalle y el total (0-100).
export function puntosDe(h, { temasHechos = {}, pareo = {}, practica = {} }) {
  const info = TEMAS[h]
  const total = info ? info.ramas.reduce((s, r) => s + r.temas.length, 0) : 0
  const marcados = total ? Object.keys(temasHechos).filter((k) => k.startsWith(`${h}|`)).length : 0
  const p = practica[h] || {}
  const fraccion = {
    temas: total ? Math.min(marcados / total, 1) : 0,
    pareo: (pareo[h]?.mejor || 0) / 10,
    explicame: (p.explicame || 0) / 100,
    entrevista: promedio(p.entrevista) / 100,
  }
  const detalle = Object.fromEntries(Object.entries(FUENTES).map(([k, f]) => [k, Math.round(fraccion[k] * f.max)]))
  return { detalle, total: Object.values(detalle).reduce((s, x) => s + x, 0) }
}
