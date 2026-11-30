// Cliente del backend (FastAPI). En desarrollo Vite pasa /api a http://127.0.0.1:8000 (ver vite.config.js).
const BASE = import.meta.env.VITE_API_URL || '/api'

export class ErrorApi extends Error {
  constructor(mensaje, estado) {
    super(mensaje)
    this.estado = estado
  }
}

export async function api(ruta, { params, ...opciones } = {}) {
  const qs = params
    ? '?' + new URLSearchParams(Object.entries(params).flatMap(([k, v]) => (v == null || v === '' ? [] : [].concat(v).map((x) => [k, x])))).toString()
    : ''
  let r
  try {
    r = await fetch(`${BASE}${ruta}${qs}`, { headers: { 'Content-Type': 'application/json' }, ...opciones })
  } catch {
    throw new ErrorApi('No se pudo conectar con el backend.', 0)
  }
  if (!r.ok) {
    let detalle = r.statusText
    try { detalle = (await r.json()).detail || detalle } catch { /* sin cuerpo */ }
    // Vite responde 500/502 cuando el backend está apagado.
    throw new ErrorApi(r.status >= 500 ? 'El backend no responde (¿está corriendo en el puerto 8000?).' : detalle, r.status)
  }
  return r.status === 204 ? null : r.json()
}
