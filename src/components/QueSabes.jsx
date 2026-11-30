import { HABILIDADES } from '../data/catalogo.js'
import { SABER } from '../lib/skills.js'

const NIVEL = ['', 'Fundamentos', 'Intermedio', 'Avanzado']
const OPCIONES = ['no', 'basico', 'domino']

// Lista de habilidades con tres opciones cada una: No lo sé · Lo básico · Lo domino.
// Lo que marques descuenta horas del plan (básico = la mitad, domino = todo).
// - habilidades: ids en el orden en que se muestran
// - valor(h): 'no' | 'basico' | 'domino'
// - onCambiar(h, v)
export default function QueSabes({ habilidades, valor, onCambiar, compacto = false }) {
  const grupos = [1, 2, 3]
    .map((n) => ({ n, lista: habilidades.filter((h) => HABILIDADES[h].nivel === n) }))
    .filter((g) => g.lista.length)

  return (
    <div className={`qs ${compacto ? 'qs-compacto' : ''}`}>
      {grupos.map((g) => (
        <div key={g.n} className="qs-grupo">
          <div className="qs-grupo-head">
            <span className={`lvl lvl-${g.n}`} /> {NIVEL[g.n]}
            <span className="muted">· {g.lista.length}</span>
            <span className="qs-todos">
              Todo:
              {OPCIONES.map((v) => (
                <button key={v} type="button" className="link-btn" onClick={() => g.lista.forEach((h) => onCambiar(h, v))}>
                  {SABER[v].corto}
                </button>
              ))}
            </span>
          </div>
          <ul className="qs-list">
            {g.lista.map((h) => {
              const s = HABILIDADES[h]
              const v = valor(h)
              const ahorro = Math.round(s.horas * SABER[v].credito)
              return (
                <li key={h} className={`qs-row qs-${v}`}>
                  <div className="qs-name">
                    <strong>{s.nombre}</strong>
                    <span className="muted small">
                      {s.horas} h{ahorro > 0 && <> · <span className="qs-ahorro">−{ahorro} h</span></>}
                    </span>
                  </div>
                  <div className="qs-seg" role="radiogroup" aria-label={`¿Cuánto sabes de ${s.nombre}?`}>
                    {OPCIONES.map((o) => (
                      <button
                        key={o}
                        type="button"
                        role="radio"
                        aria-checked={v === o}
                        className={`qs-opt qs-opt-${o} ${v === o ? 'on' : ''}`}
                        onClick={() => onCambiar(h, o)}
                      >
                        {SABER[o].label}
                      </button>
                    ))}
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}

// Resumen del peso de lo que ya sabes: barra + horas ahorradas.
export function ResumenSaber({ a, texto }) {
  return (
    <div className="qs-resumen">
      <div className="qs-resumen-num">
        <strong>{a.pct}%</strong>
        <span>{texto || 'del plan ya lo tienes'}</span>
      </div>
      <div className="qs-resumen-bar">
        <div className="progress"><div style={{ width: `${a.pct}%` }} /></div>
        <p className="muted small">
          {a.horasAhorradas > 0
            ? <>Te ahorras <strong>{a.horasAhorradas} h</strong>: quedan {a.horasRest} de {a.horasTotal} h.</>
            : <>Marca lo que ya sabes y se descuenta de tus {a.horasTotal} h.</>}
        </p>
      </div>
    </div>
  )
}
