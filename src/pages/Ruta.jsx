import Icon from '../components/Icon.jsx'
import EnProceso from '../components/EnProceso.jsx'
import { SinPosiciones } from './Mapa.jsx'
import { useAppState } from '../lib/state.jsx'
import { calcularRuta, avance, horasPendientes } from '../lib/skills.js'
import { HABILIDADES } from '../data/catalogo.js'
import { useAbrirHabilidad } from '../lib/modal.jsx'

export default function Ruta() {
  const { plan, completadas, saberes, horasSemana } = useAppState()
  const abrir = useAbrirHabilidad()
  if (plan.length === 0) return <SinPosiciones />

  const { fases, horas } = calcularRuta(plan)
  const a = avance(fases.flatMap((f) => f.habilidades), completadas, saberes)
  const semanas = Math.ceil(a.horasRest / Math.max(horasSemana, 1))

  return (
    <div className="stack">
      <div className="toolbar">
        <p className="muted">
          {fases.flatMap((f) => f.habilidades).length} habilidades · {horas} h en total
          {a.horasAhorradas > 0 && <> · te faltan <strong>{a.horasRest} h</strong> con lo que ya sabes</>} · unas{' '}
          <strong>{semanas} semanas</strong> a {horasSemana} h por semana
        </p>
      </div>

      <div className="timeline">
        {fases.map((f, i) => {
          const hechas = f.habilidades.filter((h) => completadas.includes(h)).length
          return (
            <section className="phase" key={f.titulo} style={{ '--c': f.color || 'var(--brand)' }}>
              <div className="phase-marker">{i + 1}</div>
              <div className="card phase-card">
                <div className="card-head">
                  <div>
                    <h3>{f.titulo}</h3>
                    <p className="muted small">{f.desc}</p>
                  </div>
                  <span className="pill">{hechas}/{f.habilidades.length}</span>
                </div>
                <ul className="tasks">
                  {f.habilidades.map((h) => {
                    const s = HABILIDADES[h]
                    const ok = completadas.includes(h)
                    const req = s.req.filter((r) => fases.some((x) => x.habilidades.includes(r)))
                    return (
                      <li key={h} className={ok ? 'done' : ''}>
                        <button className={`check ${ok ? 'on' : ''}`} onClick={() => abrir(h)} aria-label={ok ? 'Dominada' : 'Ver cómo ganar Dominada'} title={ok ? 'Dominada' : 'Se gana con puntos: abre la habilidad'}>
                          {ok && <Icon name="check" size={14} />}
                        </button>
                        <div>
                          <button className="skill-name link-btn" onClick={() => abrir(h)}>{s.nombre}</button>
                          <p className="muted small">
                            {['', 'Fundamentos', 'Intermedio', 'Avanzado'][s.nivel]} ·{' '}
                            {saberes[h] === 'basico' ? <><s>{s.horas} h</s> {horasPendientes(h, completadas, saberes)} h · ya sabes lo básico</> : `${s.horas} h`}
                            {req.length > 0 && ` · después de ${req.map((r) => HABILIDADES[r].nombre).join(', ')}`}
                          </p>
                        </div>
                        <span className="pill pill-soon ml-auto" title="Recursos: en proceso">
                          <Icon name="book" size={12} /> Recursos
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </section>
          )
        })}
      </div>

      <EnProceso
        titulo="Ruta personalizada con IA"
        razon="La ruta actual usa reglas fijas: orden de prerrequisitos y nivel. El Agente Planificador la ajustará a tu nivel real y le pondrá recursos concretos (cursos, documentación, proyectos). Necesita los agentes corriendo con Ollama y la base de recursos."
        requiere={['Agente Planificador', 'Ollama', 'recursos_estudio (MCP)']}
      />
    </div>
  )
}
