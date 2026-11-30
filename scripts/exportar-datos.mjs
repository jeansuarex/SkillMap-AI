// Exporta los datos de src/data/ a JSON para que el backend los cargue en la base de datos.
// Uso: node scripts/exportar-datos.mjs   (correr de nuevo cada vez que cambien los datos del front)
import { readFileSync, writeFileSync } from 'node:fs'
import { TARJETAS, ENTREVISTA } from '../src/data/preguntas.js'
import { TEMAS } from '../src/data/temas.js'
import { RECURSOS } from '../src/data/recursos.js'
import { GLOSARIO } from '../src/data/glosario.js'
import { PROXIMAMENTE } from '../src/data/proximamente.js'

const catalogo = JSON.parse(readFileSync(new URL('../src/data/catalogo.json', import.meta.url), 'utf8'))
const salida = { catalogo, temas: TEMAS, tarjetas: TARJETAS, entrevista: ENTREVISTA, recursos: RECURSOS, glosario: GLOSARIO, proximamente: PROXIMAMENTE }
const destino = new URL('../backend/app/seed/datos.json', import.meta.url)
writeFileSync(destino, JSON.stringify(salida))
console.log('Exportado:', Object.entries(salida).map(([k, v]) => `${k}=${Array.isArray(v) ? v.length : Object.keys(v).length}`).join(' · '))
