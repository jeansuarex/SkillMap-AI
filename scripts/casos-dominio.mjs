// Genera backend/tests/casos_dominio.json con resultados de src/lib/skills.js,
// para comprobar que el servicio de dominio de Python calcula exactamente lo mismo.
// Uso: node scripts/casos-dominio.mjs
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const raiz = new URL('..', import.meta.url)
const catalogo = JSON.parse(readFileSync(new URL('src/data/catalogo.json', raiz), 'utf8'))
// skills.js importa catalogo.js (que importa un .json, cosa que Node no hace sin aviso): se reemplaza por los datos.
const fuente = readFileSync(new URL('src/lib/skills.js', raiz), 'utf8').replace(
  /import \{[^}]*\} from '..\/data\/catalogo.js'/,
  `const data = ${JSON.stringify(catalogo)}; const HABILIDADES = data.habilidades; const porId = Object.fromEntries(data.posiciones.map((p) => [p.id, p]))`,
)
const tmp = join(mkdtempSync(join(tmpdir(), 'skillmap-')), 'skills.mjs')
writeFileSync(tmp, fuente)
const S = await import(pathToFileURL(tmp).href)

const combos = [['ds'], ['quant'], ['ds', 'de'], ['ds', 'da', 'mle'], ['be', 'fe', 'devops'], ['sec', 'cloud'], ['quant', 'ds', 'be']]
const completadas = ['python', 'sql', 'git']
const saberes = { estadistica: 'basico', pandas: 'basico', linux: 'basico', docker: 'basico' }
const casos = combos.map((ids) => {
  const ruta = S.calcularRuta(ids)
  const mapa = ruta.mapa
  const lista = ruta.fases.flatMap((f) => f.habilidades)
  return {
    ids,
    mapa: { posiciones: mapa.posiciones.map((p) => p.id), base: mapa.base, compartidas: mapa.compartidas, complementarias: mapa.complementarias, total: mapa.total },
    ruta: { fases: ruta.fases.map((f) => ({ titulo: f.titulo, desc: f.desc, habilidades: f.habilidades, color: f.color ?? null })), horas: ruta.horas },
    avance: S.avance(lista, completadas, saberes),
  }
})
writeFileSync(new URL('backend/tests/casos_dominio.json', raiz), JSON.stringify({ completadas, saberes, casos }, null, 1))
console.log('casos:', casos.length)
