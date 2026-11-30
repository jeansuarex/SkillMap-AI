import EnProceso from '../components/EnProceso.jsx'
import { SinPosiciones } from './Mapa.jsx'
import { useAppState } from '../lib/state.jsx'
import { calcularRuta, avance } from '../lib/skills.js'
import { HABILIDADES } from '../data/catalogo.js'

export default function Progreso() {
  const { plan, completadas, saberes } = useAppState()
  if (plan.length === 0) return <SinPosiciones />

  const { fases, mapa } = calcularRuta(plan)
  const todas = fases.flatMap((f) => f.habilidades)

  // Avance por posición: cuántas de SUS habilidades ya aprendiste.
  const porPosicion = mapa.posiciones.map((p) => {
    // Pesado por horas e incluye lo que ya sabías (lo básico cuenta la mitad).
    return { ...p, pct: avance(p.habilidades, completadas, saberes).pct }
  })

  // Avance por categoría.
  const cats = {}
  for (const h of todas) {
    const c = HABILIDADES[h].cat
    cats[c] = cats[c] || { total: 0, hechas: 0 }
    cats[c].total++
    if (completadas.includes(h)) cats[c].hechas++
  }

  return (
    <div className="stack">
      <div className="grid-2">
        <div className="card">
          <h3>Preparación por posición</h3>
          <div className="bars">
            {porPosicion.map((p) => (
              <div key={p.id} className="bar-row">
                <span>{p.nombre}</span>
                <div className="progress" style={{ '--c': p.color }}>
                  <div style={{ width: `${p.pct}%`, background: p.color }} />
                </div>
                <strong>{p.pct}%</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3>Por categoría</h3>
          <div className="bars">
            {Object.entries(cats).map(([c, v]) => (
              <div key={c} className="bar-row">
                <span>{c}</span>
                <div className="progress"><div style={{ width: `${(v.hechas / v.total) * 100}%` }} /></div>
                <strong>{v.hechas}/{v.total}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      <EnProceso
        titulo="Historial de entrevistas y recordatorios"
        razon="Las notas de cada entrevista y los recordatorios semanales por correo dependen del simulador y de los flujos de n8n. Por ahora el progreso se guarda solo en este navegador."
        requiere={['PostgreSQL', 'n8n', 'Simulador de entrevistas']}
      />
    </div>
  )
}
