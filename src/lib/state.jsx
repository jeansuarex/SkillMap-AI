import { createContext, useContext, useEffect, useState } from 'react'
import { META, puntosDe } from './puntos.js'

const oscuroQuery = () => window.matchMedia('(prefers-color-scheme: dark)')

// Estado global guardado en localStorage (más adelante: PostgreSQL vía API).
const Ctx = createContext(null)
const CLAVE = 'skillmap-ai:v1'

const INICIAL = {
  seleccion: [],        // ids de posiciones
  completadas: [],      // ids de habilidades marcadas como aprendidas (o que ya dominabas)
  saberes: {},          // habilidad -> 'basico' (ya sabes lo básico: descuenta la mitad de sus horas)
  horasSemana: 8,
  nivel: 'principiante',
  nombre: '',
  foto: '', // foto de perfil reducida (data URL JPEG); '' = sin foto
  idiomaEntrevista: 'es', // 'es' | 'en'
  tema: 'auto', // 'auto' | 'claro' | 'oscuro'
  temasHechos: {}, // 'habilidad|rama|tema' -> true
  barraOculta: false, // barra lateral oculta (Ctrl+B)
  // Perfil y objetivo (registro local; las cuentas reales llegan con el backend)
  registrado: false,
  correo: '',
  objetivos: [], // ids de las posiciones meta (máximo 3); la primera es la principal
  compararCon: null, // id de otra posición para ver junto a tus objetivos en el roadmap de Inicio
  motivo: '', // primer-empleo | cambio | ascenso | explorar
  plazoMeses: 6,
  fechaInicio: null, // ISO
  historial: [], // [{ accion: 'cambiar' | 'agregar' | 'quitar', de, a, motivo, fecha }]
  pareo: {}, // habilidad (o 'mix') -> { mejor, jugadas }
  practica: {}, // habilidad -> { explicame: mejor puntaje, entrevista: [últimos puntajes] } (para los puntos de «Dominada»)
}

export const MAX_POSICIONES = 3
export const MAX_OBJETIVOS = 3

function cargar() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) || '{}')
    // Migración: antes se guardaba un solo `objetivo`; ahora es la lista `objetivos`.
    if (!Array.isArray(guardado.objetivos)) guardado.objetivos = guardado.objetivo ? [guardado.objetivo] : []
    delete guardado.objetivo
    const e = { ...INICIAL, ...guardado }
    return { ...e, seleccion: e.seleccion.slice(0, MAX_POSICIONES), objetivos: e.objetivos.slice(0, MAX_OBJETIVOS) }
  } catch {
    return INICIAL
  }
}

const ahora = () => new Date().toISOString()

export function AppStateProvider({ children }) {
  const [estado, setEstado] = useState(cargar)

  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(estado))
  }, [estado])

  // «Dominada» se gana con puntos (ver puntos.js): al llegar a la meta, la habilidad pasa a `completadas`.
  const { temasHechos, pareo, practica } = estado
  useEffect(() => {
    const habs = new Set([...Object.keys(practica), ...Object.keys(pareo), ...Object.keys(temasHechos).map((k) => k.split('|')[0])])
    const nuevas = [...habs].filter((h) => !estado.completadas.includes(h) && puntosDe(h, { temasHechos, pareo, practica }).total >= META)
    // Intencional: «Dominada» se guarda en `completadas` (persiste en localStorage), no se deriva en cada render.
    // eslint-disable-next-line react/set-state-in-effect
    if (nuevas.length) setEstado((e) => ({ ...e, completadas: [...e.completadas, ...nuevas.filter((h) => !e.completadas.includes(h))] }))
  }, [temasHechos, pareo, practica, estado.completadas])

  // Tema: 'auto' sigue al sistema operativo.
  const [sistemaOscuro, setSistemaOscuro] = useState(() => oscuroQuery().matches)
  useEffect(() => {
    const q = oscuroQuery()
    const cambio = (e) => setSistemaOscuro(e.matches)
    q.addEventListener('change', cambio)
    return () => q.removeEventListener('change', cambio)
  }, [])
  const temaResuelto = estado.tema === 'auto' ? (sistemaOscuro ? 'oscuro' : 'claro') : estado.tema
  useEffect(() => {
    document.documentElement.dataset.theme = temaResuelto === 'oscuro' ? 'dark' : 'light'
  }, [temaResuelto])

  const api = {
    ...estado,
    temaResuelto,
    objetivo: estado.objetivos[0] ?? null, // el principal
    plan: estado.objetivos,
    registrar: (datos) =>
      setEstado((e) => ({ ...e, ...datos, objetivos: (datos.objetivos || []).slice(0, MAX_OBJETIVOS), registrado: true, fechaInicio: ahora() })),
    // Agregar uno más al plan (si hay espacio). No reinicia la fecha: es ampliar, no cambiar.
    // `cambios` trae lo que se ajustó al confirmar (horas por semana, plazo).
    agregarObjetivo: (id, cambios = {}) =>
      setEstado((e) => {
        if (e.objetivos.includes(id) || e.objetivos.length >= MAX_OBJETIVOS) return e
        return { ...e, ...cambios, objetivos: [...e.objetivos, id], historial: [...e.historial, { accion: 'agregar', a: id, fecha: ahora() }] }
      }),
    // Quitar uno (siempre queda al menos uno). El progreso no se borra.
    quitarObjetivo: (id, motivo = '') =>
      setEstado((e) => {
        if (!e.objetivos.includes(id) || e.objetivos.length <= 1) return e
        return { ...e, objetivos: e.objetivos.filter((x) => x !== id), historial: [...e.historial, { accion: 'quitar', de: id, motivo, fecha: ahora() }] }
      }),
    // Lo que ya sabes de una habilidad: 'no' | 'basico' | 'domino'.
    setSaber: (h, v) =>
      setEstado((e) => {
        const saberes = { ...e.saberes }
        delete saberes[h]
        if (v === 'basico') saberes[h] = 'basico'
        const sin = e.completadas.filter((x) => x !== h)
        return { ...e, saberes, completadas: v === 'domino' ? [...sin, h] : sin }
      }),
    hacerPrincipal: (id) =>
      setEstado((e) => (e.objetivos.includes(id) ? { ...e, objetivos: [id, ...e.objetivos.filter((x) => x !== id)] } : e)),
    // Reemplazar un objetivo por otro, en la misma posición. Esto sí es un cambio de rumbo.
    cambiarObjetivo: (viejo, nuevo, motivoCambio) =>
      setEstado((e) => {
        if (!e.objetivos.includes(viejo) || e.objetivos.includes(nuevo)) return e
        return {
          ...e,
          objetivos: e.objetivos.map((x) => (x === viejo ? nuevo : x)),
          fechaInicio: ahora(),
          historial: [...e.historial, { accion: 'cambiar', de: viejo, a: nuevo, motivo: motivoCambio, fecha: ahora() }],
        }
      }),
    togglePosicion: (id) =>
      setEstado((e) => {
        if (e.seleccion.includes(id)) return { ...e, seleccion: e.seleccion.filter((x) => x !== id) }
        if (e.seleccion.length >= MAX_POSICIONES) return e // límite: máximo 3 posiciones
        return { ...e, seleccion: [...e.seleccion, id] }
      }),
    // Guarda el resultado de una práctica con IA. tipo: 'explicame' (se queda el mejor) | 'entrevista' (últimos 10).
    registrarPractica: (h, tipo, puntaje) =>
      h &&
      setEstado((e) => {
        const p = e.practica[h] || {}
        const nuevo = tipo === 'explicame'
          ? { ...p, explicame: Math.max(p.explicame || 0, puntaje) }
          : { ...p, entrevista: [...(p.entrevista || []), puntaje].slice(-10) }
        return { ...e, practica: { ...e.practica, [h]: nuevo } }
      }),
    toggleTema: (k) =>
      setEstado((e) => {
        const t = { ...e.temasHechos }
        if (t[k]) delete t[k]
        else t[k] = true
        return { ...e, temasHechos: t }
      }),
    actualizar: (cambios) => setEstado((e) => ({ ...e, ...cambios })),
    reiniciar: () => setEstado(INICIAL),
  }

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export const useAppState = () => useContext(Ctx)
