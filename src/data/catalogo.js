// Catálogo curado de habilidades y posiciones (tipo ESCO / O*NET), revisado por agentes.
// Los datos viven en catalogo.json; más adelante vendrán de la base de conocimiento (RAG / MCP).
//
// habilidades: id -> { nombre, cat, nivel (1 fundamentos, 2 intermedio, 3 avanzado), horas, req: [ids previos] }
// posiciones:  [{ id, nombre, resumen, color, habilidades: [ids] }]
import data from './catalogo.json'

export const HABILIDADES = data.habilidades
export const POSICIONES = data.posiciones
export const porId = Object.fromEntries(POSICIONES.map((p) => [p.id, p]))
