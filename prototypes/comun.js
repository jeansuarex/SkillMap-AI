// Cosas compartidas de los prototipos: datos del catálogo, íconos y tema.

// Copia de src/data/catalogo.json. Si cambia el catálogo, actualizar a mano.
const HABILIDADES = {"python":["Python",30],"sql":["SQL",20],"git":["Git y GitHub",8],"linux":["Linux y terminal",10],"estadistica":["Estadística",30],"algebra":["Álgebra lineal",20],"pandas":["Pandas y NumPy",20],"visualizacion":["Visualización de datos",12],"excel":["Excel avanzado",10],"powerbi":["Power BI / Tableau",15],"ml":["Machine Learning",40],"dl":["Deep Learning",40],"mlops":["MLOps",25],"llm":["LLMs y RAG",25],"modelado":["Modelado de datos",15],"etl":["ETL / ELT",20],"airflow":["Orquestación (Airflow)",15],"spark":["Apache Spark",25],"cloud":["Cloud (AWS / GCP / Azure)",25],"docker":["Docker",12],"kubernetes":["Kubernetes",25],"cicd":["CI/CD",12],"apis":["APIs REST",15],"backend":["FastAPI (backend)",20],"testing":["Pruebas automatizadas",10],"htmlcss":["HTML y CSS",20],"javascript":["JavaScript",30],"react":["React",30],"redes":["Redes",20],"seguridad":["Fundamentos de seguridad",25],"comunicacion":["Comunicación de resultados",6],"negocio":["Entendimiento del negocio",6],"almacen":["Data Warehouse y Lakehouse",15],"typescript":["TypeScript",15],"accesibilidad":["Accesibilidad web",10],"terraform":["Terraform (IaC)",15],"monitoreo":["Monitoreo y observabilidad",12],"windows":["Windows y Active Directory",15],"siem":["SIEM y detección",20],"pentesting":["Hacking ético (pentesting)",25],"cpp":["C++ moderno",60],"algoritmos":["Algoritmos y estructuras",40],"probabilidad":["Probabilidad y estocástica",40],"finanzas":["Finanzas cuantitativas",35],"series":["Series de tiempo",25],"backtesting":["Backtesting",25]}

const POSICIONES = [
  { id: 'ds', nombre: 'Científico de datos', color: '#3d5a80', resumen: 'Analiza datos y crea modelos para predecir y explicar.', hab: ["python","sql","estadistica","algebra","pandas","visualizacion","ml","dl","git","comunicacion","negocio"] },
  { id: 'de', nombre: 'Ingeniero de datos', color: '#2a8c82', resumen: 'Construye los sistemas que mueven y preparan los datos.', hab: ["python","sql","modelado","etl","almacen","airflow","spark","cloud","docker","git","linux"] },
  { id: 'da', nombre: 'Analista de datos', color: '#7d8f4e', resumen: 'Convierte datos en reportes y decisiones de negocio.', hab: ["sql","excel","powerbi","estadistica","python","pandas","visualizacion","modelado","comunicacion","negocio"] },
  { id: 'mle', nombre: 'Ingeniero de Machine Learning', color: '#7a5c99', resumen: 'Lleva los modelos de IA a producción.', hab: ["python","pandas","sql","ml","dl","llm","mlops","apis","docker","cloud","git","testing"] },
  { id: 'be', nombre: 'Desarrollador backend', color: '#b8823a', resumen: 'Programa la lógica, las APIs y las bases de datos.', hab: ["python","sql","modelado","apis","backend","testing","git","linux","docker","cicd"] },
  { id: 'fe', nombre: 'Desarrollador frontend', color: '#ad5672', resumen: 'Crea las interfaces que usan las personas.', hab: ["htmlcss","javascript","typescript","react","accesibilidad","apis","testing","git","comunicacion"] },
  { id: 'devops', nombre: 'Ingeniero DevOps', color: '#5c6b73', resumen: 'Automatiza despliegues e infraestructura.', hab: ["linux","git","redes","python","docker","kubernetes","cicd","cloud","terraform","monitoreo"] },
  { id: 'sec', nombre: 'Analista de ciberseguridad', color: '#a8453a', resumen: 'Protege sistemas y detecta amenazas.', hab: ["redes","linux","windows","seguridad","python","siem","pentesting","cloud","comunicacion"] },
  { id: 'cloud', nombre: 'Ingeniero Cloud', color: '#3f7fa6', resumen: 'Diseña y opera la infraestructura en la nube.', hab: ["linux","redes","git","python","cloud","seguridad","terraform","docker","kubernetes","cicd","monitoreo"] },
  { id: 'quant', nombre: 'Quant Developer', color: '#4f6b4a', resumen: 'Programa modelos y sistemas de trading y riesgo.', hab: ["cpp","python","algoritmos","probabilidad","estadistica","algebra","finanzas","series","backtesting","pandas","git","linux"] },
]
const POS = Object.fromEntries(POSICIONES.map((p) => [p.id, p]))
const horasDe = (ids) => ids.reduce((s, h) => s + HABILIDADES[h][1], 0)

// Separa habilidades en base (todas las posiciones), compartidas (más de una) y propias de cada una.
function mapa(ids) {
  const cuenta = {}
  ids.forEach((id) => POS[id].hab.forEach((h) => (cuenta[h] = (cuenta[h] || 0) + 1)))
  const todas = Object.keys(cuenta)
  return {
    todas,
    base: ids.length > 1 ? todas.filter((h) => cuenta[h] === ids.length) : [],
    compartidas: todas.filter((h) => cuenta[h] > 1 && cuenta[h] < ids.length),
    propias: Object.fromEntries(ids.map((id) => [id, POS[id].hab.filter((h) => cuenta[h] === 1)])),
  }
}

const ICON = {
  check: 'M20 6 9 17l-5-5', arrow: 'M5 12h14M13 6l6 6-6 6', x: 'M18 6 6 18M6 6l12 12',
  layers: 'M12 3 2 8l10 5 10-5zM2 16l10 5 10-5M2 12l10 5 10-5',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
  route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h6a3 3 0 0 0 0-6H10a3 3 0 0 1 0-6h6',
  mic: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  briefcase: 'M4 7h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zm5 0V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18',
  award: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.2 13.9 7 22l5-3 5 3-1.2-8.1',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  eye: 'M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeOff: 'M3 3l18 18M10.6 5.1A10.9 10.9 0 0 1 12 5c7 0 11 7 11 7a18 18 0 0 1-3.2 3.9M6.6 6.6A18 18 0 0 0 1 12s4 7 11 7a10.6 10.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2',
}
const icon = (n, s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[n]}"/></svg>`
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

// Tema: igual que la app. 'auto' sigue a Windows; el botón ☀/🌙 cambia entre claro y oscuro.
// Se comparte entre prototipos (localStorage), pero no con la app.
const oscuroSO = matchMedia('(prefers-color-scheme: dark)')
let tema = localStorage.getItem('proto-tema')
if (!['claro', 'oscuro'].includes(tema)) tema = 'auto'
const esOscuro = () => (tema === 'auto' ? oscuroSO.matches : tema === 'oscuro')
const aplicarTema = () => (document.documentElement.dataset.theme = esOscuro() ? 'dark' : 'light')
aplicarTema()

function montarTema(btn) {
  const pintar = () => {
    const o = esOscuro()
    btn.innerHTML = icon(o ? 'sun' : 'moon', 18)
    btn.title = o ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
    btn.setAttribute('aria-label', btn.title)
  }
  btn.onclick = () => {
    tema = esOscuro() ? 'claro' : 'oscuro'
    localStorage.setItem('proto-tema', tema)
    aplicarTema(); pintar()
  }
  oscuroSO.addEventListener('change', () => { aplicarTema(); pintar() })
  pintar()
}
