// Genera un PDF con las preguntas de entrevista de un puesto.
// Se arma un documento HTML pensado para imprimir y se abre el diálogo del navegador ("Guardar como PDF").
// Así el texto queda como texto real (se puede buscar y copiar) y no como imagen.

const NIVELES = { basica: 'Básica', intermedia: 'Intermedia', avanzada: 'Avanzada' }
const TIPOS = { tecnica: 'Técnica', caso: 'Caso práctico', codigo: 'Código', conductual: 'Conductual' }
const ORDEN = { basica: 0, intermedia: 1, avanzada: 2 }

const esc = (t = '') =>
  String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const lista = (items, cls = '') => (items?.length ? `<ul class="${cls}">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '')

export function armarHtml(puesto, preguntas, conRespuestas) {
  const areas = [...new Set(preguntas.map((q) => q.area || 'General'))]
  const orden = [...preguntas].sort(
    (a, b) => areas.indexOf(a.area || 'General') - areas.indexOf(b.area || 'General') || ORDEN[a.nivel] - ORDEN[b.nivel],
  )
  const cuenta = (n) => preguntas.filter((q) => q.nivel === n).length
  const fecha = new Date().toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })
  const titulo = `Preguntas de entrevista · ${puesto.nombre}`

  let n = 0
  const cuerpo = areas
    .map((area, ai) => {
      const qs = orden.filter((q) => (q.area || 'General') === area)
      const items = qs
        .map((q) => {
          n++
          const meta = [`<span class="nv nv-${q.nivel}">${NIVELES[q.nivel] || q.nivel}</span>`]
          if (q.tema) meta.push(`<span class="tag">${esc(q.tema)}</span>`)
          if (q.tipo) meta.push(`<span class="tag">${TIPOS[q.tipo] || esc(q.tipo)}</span>`)
          const detalle = conRespuestas
            ? `<div class="det">
              <div class="resp">${esc(q.respuesta)}</div>
              ${q.puntos?.length ? `<h4>Lo que el entrevistador espera oír</h4>${lista(q.puntos)}` : ''}
              ${q.ejemplo ? `<h4>Ejemplo</h4><pre>${esc(q.ejemplo)}</pre>` : ''}
              ${q.errores?.length ? `<div class="warn"><h4>Errores comunes</h4>${lista(q.errores)}</div>` : ''}
              ${q.seguimiento?.length ? `<h4>Preguntas de seguimiento</h4>${lista(q.seguimiento, 'follow')}` : ''}</div>`
            : `<div class="det notas"></div>`
          return `
            <article class="q">
              <header>
                <span class="num">${n}</span>
                <div>
                  <div class="meta">${meta.join('')}</div>
                  <h3>${esc(q.p)}</h3>
                </div>
              </header>
              ${detalle}
            </article>`
        })
        .join('')
      return `
        <section class="area">
          <h2><span>${String(ai + 1).padStart(2, '0')}</span> ${esc(area)} <small>${qs.length} preguntas</small></h2>
          ${items}
        </section>`
    })
    .join('')

  const indice = areas
    .map((a, i) => {
      const qs = preguntas.filter((q) => (q.area || 'General') === a)
      const por = ['basica', 'intermedia', 'avanzada'].map((nv) => qs.filter((q) => q.nivel === nv).length)
      return `<tr><td class="i">${String(i + 1).padStart(2, '0')}</td><td>${esc(a)}</td><td class="c">${por[0]}</td><td class="c">${por[1]}</td><td class="c">${por[2]}</td><td class="c"><b>${qs.length}</b></td></tr>`
    })
    .join('')

  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>${esc(titulo)} – SkillMap AI</title>
<style>
  @page { size: A4; margin: 18mm 16mm 18mm;
    @bottom-left { content: "SkillMap AI · ${puesto.nombre.replace(/["<>]/g, "")}"; font: 8pt system-ui, sans-serif; color: #8a8f98; }
    @bottom-right { content: counter(page) " / " counter(pages); font: 8pt system-ui, sans-serif; color: #8a8f98; }
  }
  @page :first { @bottom-left { content: none; } @bottom-right { content: none; } }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html { --c: ${puesto.color}; }
  body { margin: 0; font: 10pt/1.55 "Segoe UI", system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif; color: #1d2026; }
  h1, h2, h3, h4 { margin: 0; line-height: 1.25; }

  .portada { height: 252mm; display: flex; flex-direction: column; page-break-after: always; }
  .marca { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 10pt; letter-spacing: .02em; }
  .marca i { width: 18px; height: 18px; border-radius: 5px; background: #1d2026; display: inline-block; }
  .portada .centro { margin-top: 58mm; }
  .kicker { text-transform: uppercase; letter-spacing: .14em; font-size: 8.5pt; color: #6b7280; font-weight: 700; }
  .portada h1 { font-size: 30pt; letter-spacing: -.02em; margin: 6px 0 4px; }
  .portada .barra { width: 64px; height: 6px; border-radius: 3px; background: var(--c); margin: 14px 0 18px; }
  .portada .sub { font-size: 12pt; color: #4b5160; max-width: 130mm; }
  .cifras { display: flex; gap: 10px; margin-top: 18mm; }
  .cifras div { border: 1.5px solid #e3e5e9; border-radius: 8px; padding: 10px 14px; min-width: 30mm; }
  .cifras b { display: block; font-size: 18pt; line-height: 1.1; }
  .cifras span { font-size: 8.5pt; color: #6b7280; }
  .portada table { margin-top: 12mm; border-collapse: collapse; width: 100%; font-size: 9pt; }
  .portada th { text-align: left; font-size: 7.5pt; text-transform: uppercase; letter-spacing: .08em; color: #6b7280; border-bottom: 1.5px solid #1d2026; padding: 4px 6px; }
  .portada td { border-bottom: 1px solid #eceef1; padding: 5px 6px; }
  .portada td.i { color: #9aa0a9; width: 9mm; font-variant-numeric: tabular-nums; }
  .portada .c { text-align: center; width: 18mm; }
  .portada .pie { margin-top: auto; font-size: 8.5pt; color: #8a8f98; display: flex; justify-content: space-between; border-top: 1px solid #eceef1; padding-top: 8px; }

  .area { page-break-before: always; }
  .area:first-of-type { page-break-before: auto; }
  .area > h2 { font-size: 16pt; letter-spacing: -.01em; padding-bottom: 8px; margin-bottom: 12px; border-bottom: 2px solid #1d2026; display: flex; align-items: baseline; gap: 10px; }
  .area > h2 span { color: var(--c); font-variant-numeric: tabular-nums; }
  .area > h2 small { margin-left: auto; font-size: 9pt; font-weight: 500; color: #6b7280; }

  .q { padding: 10px 0 14px; border-bottom: 1px solid #eceef1; }
  .q header { display: flex; gap: 10px; break-inside: avoid; break-after: avoid; }
  .num { flex: none; width: 24px; height: 24px; border-radius: 6px; background: #f2f3f5; border: 1px solid #e3e5e9; display: grid; place-items: center; font-weight: 700; font-size: 8.5pt; color: #4b5160; margin-top: 1px; }
  .meta { display: flex; gap: 5px; flex-wrap: wrap; margin-bottom: 3px; }
  .nv, .tag { font-size: 7pt; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; padding: 1px 6px; border-radius: 4px; border: 1px solid #dfe2e6; color: #6b7280; }
  .nv-basica { color: #1f7a4d; border-color: #b9e0c9; background: #eef8f2; }
  .nv-intermedia { color: #2c5aa0; border-color: #c3d4ef; background: #eff4fc; }
  .nv-avanzada { color: #7a3a9a; border-color: #dcc6ea; background: #f7f0fb; }
  .q h3 { font-size: 11pt; font-weight: 650; }
  .det { margin-left: 34px; }
  .resp { margin-top: 6px; }
  .q h4 { font-size: 7.5pt; text-transform: uppercase; letter-spacing: .08em; color: #6b7280; margin: 9px 0 3px; break-after: avoid; }
  .q ul { margin: 0; padding-left: 15px; }
  .q li { margin: 1.5px 0; }
  .q li::marker { color: var(--c); }
  ul.follow li::marker { content: "→  "; color: #9aa0a9; }
  pre { font: 8.3pt/1.45 "Cascadia Mono", Consolas, "SFMono-Regular", Menlo, monospace; background: #f6f7f9; border: 1px solid #e3e5e9; border-left: 3px solid var(--c); border-radius: 6px; padding: 8px 10px; margin: 0; white-space: pre-wrap; word-break: break-word; break-inside: avoid; }
  .warn { background: #fff8ec; border: 1px solid #f1dfb8; border-radius: 6px; padding: 2px 10px 7px; margin-top: 9px; break-inside: avoid; }
  .warn h4 { color: #9a6a12; }
  .warn li::marker { color: #d29a2e; }
  .notas { height: 34mm; margin-top: 8px; border-radius: 6px; background-image: repeating-linear-gradient(to bottom, transparent 0 7.4mm, #e3e5e9 7.4mm 7.6mm); }
  .q:has(.notas) { break-inside: avoid; }
</style></head>
<body>
  <section class="portada">
    <div class="marca"><i></i> SkillMap AI</div>
    <div class="centro">
      <p class="kicker">Banco de preguntas de entrevista${conRespuestas ? '' : ' · para practicar'}</p>
      <h1>${esc(puesto.nombre)}</h1>
      <div class="barra"></div>
      <p class="sub">${esc(puesto.resumen || '')}</p>
      <div class="cifras">
        <div><b>${preguntas.length}</b><span>preguntas</span></div>
        <div><b>${cuenta('basica')}</b><span>básicas</span></div>
        <div><b>${cuenta('intermedia')}</b><span>intermedias</span></div>
        <div><b>${cuenta('avanzada')}</b><span>avanzadas</span></div>
      </div>
      <table>
        <thead><tr><th></th><th>Área</th><th class="c">Básica</th><th class="c">Interm.</th><th class="c">Avanz.</th><th class="c">Total</th></tr></thead>
        <tbody>${indice}</tbody>
      </table>
    </div>
    <div class="pie"><span>${conRespuestas ? 'Con respuestas, puntos clave, ejemplos y errores comunes' : 'Solo preguntas, con espacio para tus notas'}</span><span>${esc(fecha)}</span></div>
  </section>
  ${cuerpo}
</body></html>`
}

export function descargarPreguntasPDF(puesto, preguntas, { conRespuestas = true } = {}) {
  const html = armarHtml(puesto, preguntas, conRespuestas)
  const iframe = document.createElement('iframe')
  iframe.setAttribute('aria-hidden', 'true')
  Object.assign(iframe.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0', visibility: 'hidden' })
  document.body.appendChild(iframe)

  // El nombre del archivo que propone el navegador sale del título de la página.
  const tituloOriginal = document.title
  const nombre = `Preguntas de entrevista – ${puesto.nombre}${conRespuestas ? '' : ' (práctica)'} – SkillMap AI`
  const limpiar = () => {
    document.title = tituloOriginal
    iframe.remove()
  }

  iframe.onload = async () => {
    const w = iframe.contentWindow
    try {
      await w.document.fonts?.ready
    } catch {
      /* sin fuentes que esperar */
    }
    document.title = nombre
    w.addEventListener('afterprint', () => setTimeout(limpiar, 100))
    w.focus()
    w.print()
    // Por si el navegador no dispara afterprint.
    setTimeout(() => iframe.isConnected && limpiar(), 60_000)
  }
  iframe.srcdoc = html
}
