// Recorrido lento de SkillMap AI con Playwright: mide cuánto tarda cada cosa.
// El tiempo medido es solo la espera de la app (desde el clic hasta que aparece el resultado);
// las pausas para mirar y lo que tarda en escribir el "usuario" no se cuentan.
import { chromium } from 'playwright'
import fs from 'node:fs'

const URL = 'http://localhost:5173'
const PAUSA = 2000 // pausa entre pasos para ver qué pasa
const SALIDA = process.argv[2] || '.'
const resultados = []
const ahora = () => performance.now()

const browser = await chromium.launch({ headless: false, slowMo: 0 })
const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } })
const page = await ctx.newPage()
const mirar = (ms = PAUSA) => page.waitForTimeout(ms)

// Medir: `accion` hace el clic; `listo` espera el resultado. Solo se cronometra desde que termina el clic.
async function paso(seccion, nombre, accion, listo, timeout = 180000, extra = null) {
  let estado = 'OK', nota = ''
  let ms = 0
  try {
    await accion()
    const t0 = ahora()
    await listo(timeout)
    ms = ahora() - t0
    const err = page.locator('.chat > .ent-error, .asis-entrada > .ent-error, .agente > .ent-error')
    if (await err.count()) { estado = 'ERROR'; nota = (await err.first().innerText()).slice(0, 140) }
    else if (extra) nota = await extra().catch(() => '')
  } catch (e) {
    estado = 'FALLÓ'; nota = e.message.split('\n')[0].slice(0, 140)
  }
  resultados.push({ seccion, nombre, ms: Math.round(ms), estado, nota })
  console.log(`${estado.padEnd(6)} ${(ms / 1000).toFixed(2).padStart(7)} s  ${seccion} · ${nombre}${nota ? '  → ' + nota : ''}`)
  await mirar()
}

// Espera a que aparezca el "cargando" (si aparece) y luego a que se vaya.
const esperarCarga = async (timeout) => {
  const c = page.locator('.ent-cargando')
  await c.first().waitFor({ state: 'visible', timeout: 3000 }).catch(() => {})
  await c.first().waitFor({ state: 'hidden', timeout })
}
const escribir = async (loc, texto) => { await loc.click(); await loc.pressSequentially(texto, { delay: 15 }) }
const irA = (label, listo) => paso('Navegación', label,
  () => page.getByRole('link', { name: label, exact: true }).first().click(),
  listo || ((t) => page.locator('main.content').locator('h1, h2, .card').first().waitFor({ timeout: t })))

// Las conductuales no tienen respuesta modelo (traen una guía STAR): se responde con una historia propia.
const STAR = 'En mi último trabajo el área de ventas perdía clientes y nadie sabía por qué (situación). Yo era la analista de datos y me tocó encontrar la causa (tarea). Yo armé un modelo de churn con regresión logística en vez de un XGBoost: preferí algo más simple que el equipo comercial pudiera entender, aunque perdía unos puntos de precisión, y yo propuse un tablero semanal con los clientes en riesgo (acción). Las bajas cayeron un 18 % en seis meses frente al trimestre anterior y el tablero lo usan 25 vendedores (resultado). Hoy validaría antes con un piloto A/B para medir el efecto con más rigor.'
// Respuesta modelo de cada pregunta (del banco del backend), para que el Evaluador la tome como del tema.
const BANCO = new Map()
for (const lista of Object.values(JSON.parse(fs.readFileSync(process.argv[3], 'utf8')).entrevista)) for (const q of lista) BANCO.set(q.p.trim(), q.tipo === 'conductual' ? STAR : q.respuesta)
const respuestaPara = async (fallback) => {
  const texto = (await page.locator('.chat .msg.bot .ent-texto').last().innerText()).trim()
  return BANCO.get(texto) || fallback
}
const puntaje = async () => (await page.locator('.chat .msg .who', { hasText: /\d+\/100/ }).last().innerText()).match(/\d+\/100/)?.[0] || ''
const RESPUESTAS = [
  'El overfitting es cuando el modelo aprende de memoria los datos de entrenamiento, incluido el ruido, y luego falla con datos nuevos. Se detecta comparando el error de entrenamiento con el de validación y se reduce con regularización, más datos o validación cruzada. Por ejemplo, un árbol muy profundo.',
  'Usaría SQL con un GROUP BY por cliente y una función de ventana como ROW_NUMBER para quedarme con la compra más reciente; antes reviso nulos y duplicados. En un proyecto lo hice para calcular la retención mensual.',
  'Cuando tuve un conflicto con un compañero por la prioridad de tareas, hablé con él en privado, revisamos los objetivos del sprint y acordamos un orden con el líder. Entregamos a tiempo y mejoró la comunicación.',
]

try {
  // ── Carga inicial y registro (maqueta) ──
  await paso('Inicio', 'Cargar la app (primera vez)', () => page.goto(URL), (t) => page.getByText('Crea tu perfil').waitFor({ timeout: t }))
  await page.evaluate(() => localStorage.clear())
  await paso('Inicio', 'Recargar con localStorage vacío', () => page.reload(), (t) => page.getByText('Crea tu perfil').waitFor({ timeout: t }))

  await escribir(page.getByPlaceholder('¿Cómo te llamas?'), 'Prueba Playwright')
  await paso('Registro (maqueta)', 'Paso 1 → 2', () => page.getByRole('button', { name: 'Continuar' }).click(), (t) => page.getByText('¿Qué quieres ser?').waitFor({ timeout: t }))
  await paso('Registro (maqueta)', 'Elegir un puesto', () => page.locator('.onb-pos').first().click(), (t) => page.locator('.onb-pos.on').first().waitFor({ timeout: t }))
  await paso('Registro (maqueta)', 'Paso 2 → 3', () => page.getByRole('button', { name: 'Continuar' }).click(), (t) => page.getByText('¿Qué ya sabes?').waitFor({ timeout: t }))
  await paso('Registro (maqueta)', 'Paso 3 → 4', () => page.getByRole('button', { name: 'Continuar' }).click(), (t) => page.getByRole('heading', { name: 'Tu situación' }).waitFor({ timeout: t }))
  await paso('Registro (maqueta)', 'Paso 4 → 5', () => page.getByRole('button', { name: 'Continuar' }).click(), (t) => page.getByText('Tu compromiso').waitFor({ timeout: t }))
  await paso('Registro (maqueta)', 'Me comprometo → Inicio', () => page.getByRole('button', { name: 'Me comprometo' }).click(), (t) => page.locator('main.content').waitFor({ timeout: t }))

  // ── Páginas sin IA ──
  await irA('Ruta de estudio')
  await irA('Mapa de habilidades')
  await paso('Mapa', 'Abrir el modal de una habilidad', () => page.locator('.skill-btn').first().click(), (t) => page.locator('.modal').waitFor({ timeout: t }))
  await paso('Mapa', 'Agente de Habilidades: «Explicar» (IA)', () => page.locator('.modal .agente').getByRole('button', { name: 'Explicar' }).click(), esperarCarga)
  await page.keyboard.press('Escape'); await page.locator('.modal-back').click({ position: { x: 5, y: 5 } }).catch(() => {}); await mirar()
  await irA('Recursos')
  await irA('Explorar puestos')
  await irA('Pareo')
  await irA('Progreso')
  await irA('Ajustes', (t) => page.locator('main.content').waitFor({ timeout: t }))

  // ── Ofertas ──
  await irA('Ofertas en Panamá', (t) => page.locator('.of-puestos').waitFor({ timeout: t }).then(() => page.getByText(/cargando/i).first().waitFor({ state: 'hidden', timeout: t }).catch(() => {})))
  await paso('Ofertas', 'Cambiar de puesto (otro del menú)', async () => {
    const sel = page.locator('select.of-otros')
    const valor = await sel.locator('option').nth(1).getAttribute('value')
    const resp = page.waitForResponse((r) => r.url().includes('/api/ofertas?'), { timeout: 60000 })
    await sel.selectOption(valor)
    await resp
  }, (t) => page.locator('.of-fuentes').waitFor({ timeout: t }))

  // ── Entrevista simulada ──
  await irA('Entrevistas', (t) => page.getByRole('button', { name: /Empezar entrevista/ }).waitFor({ timeout: t }))
  await page.locator('input[type=range]').fill('3')
  await paso('Entrevista', 'Empezar entrevista (3 preguntas)', () => page.getByRole('button', { name: /Empezar entrevista/ }).click(),
    (t) => page.locator('.chat textarea').waitFor({ timeout: t }))
  for (let i = 0; i < 3; i++) {
    const caja = page.locator('.chat textarea')
    if (!(await caja.count())) break
    await escribir(caja, await respuestaPara(RESPUESTAS[i]))
    await paso('Entrevista', `Responder pregunta ${i + 1} (Agente Evaluador)`, () => page.locator('.chat').getByRole('button', { name: 'Enviar' }).click(),
      async (t) => { await esperarCarga(t); await page.locator('.ent-turno').nth(i).waitFor({ timeout: t }) }, 180000, async () => `Puntaje ${await puntaje()}`)
  }
  await paso('Entrevista', 'Ver resumen de la entrevista', () => page.getByRole('button', { name: /Ver resumen|Terminar y ver resumen/ }).first().click(), esperarCarga)

  await paso('Entrevista', 'Ver respuesta modelo con puntos clave', () => page.getByRole('button', { name: 'Ver respuesta modelo' }).first().click(),
    (t) => page.getByText('Una respuesta completa también incluye').first().waitFor({ timeout: t }))

  // ── Explícamelo ──
  await paso('Explícamelo', 'Cambiar a modo Explícamelo', () => page.getByRole('radio', { name: /Explícamelo/ }).click(), (t) => page.getByRole('button', { name: 'Empezar' }).waitFor({ timeout: t }))
  await paso('Explícamelo', 'Empezar (pedir pregunta)', () => page.getByRole('button', { name: 'Empezar' }).click(), (t) => page.locator('.chat textarea').waitFor({ timeout: t }))
  await escribir(page.locator('.chat textarea'), await respuestaPara(RESPUESTAS[0]))
  await paso('Explícamelo', 'Intento 1 (feedback IA)', () => page.locator('.chat').getByRole('button', { name: 'Enviar' }).click(),
    async (t) => { await esperarCarga(t); await page.locator('.ent-turno').first().waitFor({ timeout: t }) }, 180000, async () => `Puntaje ${await puntaje()}`)
  await paso('Explícamelo', 'Cerrar y ver respuesta modelo', () => page.getByRole('button', { name: /Cerrar y ver respuesta modelo|Ver la respuesta modelo/ }).first().click(), esperarCarga)

  // ── Asistente IA (coordinador multiagente) ──
  await irA('Asistente IA', (t) => page.locator('.asis-entrada').waitFor({ timeout: t }))
  const ejemplos = ['No entiendo qué es Docker', 'Quiero ser ingeniero de MLOps, tengo 10 horas a la semana', 'Hazme un plan para mis objetivos', 'Quiero practicar una entrevista']
  for (const [i, ej] of ejemplos.entries()) {
    if (i) await mirar(30000) // Groq gratis: 8000 tokens/min; en una demo hay tiempo entre pedidos
    await paso('Asistente IA', `«${ej}»`, () => page.getByRole('button', { name: ej }).click(),
      async (t) => { await esperarCarga(t); await page.locator('.asis-respuesta').waitFor({ timeout: t }) }, 300000,
      async () => (await page.locator('.asis-respuesta .chips').innerText()).replace(/\s*\n\s*/g, ' · '))
  }
  await mirar(3000)
} finally {
  await browser.close()
  // ── Informe ──
  const fecha = new Date().toLocaleString('es-PA', { hour12: false })
  const ia = await fetch('http://localhost:8000/api/ia/estado').then((r) => r.json()).catch(() => null)
  const s = (ms) => (ms / 1000).toFixed(2)
  const total = resultados.reduce((a, r) => a + r.ms, 0)
  const lentos = [...resultados].sort((a, b) => b.ms - a.ms).slice(0, 5)
  let md = `# Tiempos de la app · prueba con Playwright\n\n`
  md += `**Fecha:** ${fecha} · **IA:** ${ia ? `${ia.proveedor} (${ia.modelo}) · ${ia.cadena.map((c) => `${c.proveedor}: ${c.disponible ? 'sí' : 'no'}`).join(', ')}` : 'desconocida'} · **Base de datos:** PostgreSQL (Docker)\n\n`
  md += `Navegador Chromium visible, en modo lento (pausa de ${PAUSA / 1000} s entre pasos). El tiempo es solo lo que tarda la app en responder, desde el clic hasta que aparece el resultado: no cuenta las pausas ni lo que tarda en escribirse la respuesta.\n\n`
  md += `| # | Sección | Paso | Tiempo (s) | Estado | Nota |\n|---|---|---|---:|---|---|\n`
  resultados.forEach((r, i) => { md += `| ${i + 1} | ${r.seccion} | ${r.nombre} | ${s(r.ms)} | ${r.estado} | ${r.nota.replace(/\|/g, '/')} |\n` })
  md += `\n**Total de espera:** ${s(total)} s en ${resultados.length} pasos · **Fallaron:** ${resultados.filter((r) => r.estado !== 'OK').length}\n\n`
  md += `## Los 5 más lentos\n| Paso | Tiempo (s) |\n|---|---:|\n` + lentos.map((r) => `| ${r.seccion} · ${r.nombre} | ${s(r.ms)} |`).join('\n') + '\n\n'
  const porSeccion = {}
  resultados.forEach((r) => { porSeccion[r.seccion] = (porSeccion[r.seccion] || 0) + r.ms })
  md += `## Por sección\n| Sección | Tiempo (s) |\n|---|---:|\n` + Object.entries(porSeccion).map(([k, v]) => `| ${k} | ${s(v)} |`).join('\n') + '\n'
  fs.writeFileSync(`${SALIDA}/tiempos.md`, md)
  const csv = '﻿' + 'N;Sección;Paso;Tiempo (s);Estado;Nota\n' + resultados.map((r, i) => [i + 1, r.seccion, r.nombre, s(r.ms).replace('.', ','), r.estado, r.nota].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(';')).join('\n')
  fs.writeFileSync(`${SALIDA}/tiempos.csv`, csv)
  console.log(`\nInforme: ${SALIDA}/tiempos.md y tiempos.csv`)
}
