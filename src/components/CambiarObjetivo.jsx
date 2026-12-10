import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'
import { useAppState } from '../lib/state.jsx'
import { porId, HABILIDADES } from '../data/catalogo.js'

const MOTIVOS_CAMBIO = [
  'Me di cuenta de que no es lo que quiero',
  'Encontré una oportunidad de trabajo en el otro puesto',
  'Me resulta demasiado difícil por ahora',
  'Quiero algo con más demanda',
  'Otro motivo',
]

// Confirmación seria para REEMPLAZAR uno de tus objetivos por otro puesto:
// muestra lo que llevas, lo que conservas y lo que dejas en pausa.
// Agregar un objetivo (cuando hay espacio) no pasa por aquí: es directo.
export default function CambiarObjetivo({ nuevo, reemplazar, onClose, onHecho }) {
  const { objetivos, completadas, fechaInicio, cambiarObjetivo } = useAppState()
  const [viejo, setViejo] = useState(reemplazar || (objetivos.length === 1 ? objetivos[0] : null))
  const [motivo, setMotivo] = useState('')
  const [confirmo, setConfirmo] = useState(false)
  const [ahora] = useState(() => Date.now()) // la hora se lee una vez, no en cada render

  useEffect(() => {
    const tecla = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', tecla)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', tecla)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const destino = porId[nuevo]
  const actual = viejo ? porId[viejo] : null
  const quedan = objetivos.filter((x) => x !== viejo) // los que siguen en el plan
  const semanas = fechaInicio ? Math.max(1, Math.round((ahora - new Date(fechaInicio)) / (7 * 864e5))) : 0

  let resumen = null
  if (actual) {
    const hechasActual = actual.habilidades.filter((h) => completadas.includes(h))
    const pctActual = Math.round((hechasActual.length / actual.habilidades.length) * 100)
    const compartidas = destino.habilidades.filter((h) => actual.habilidades.includes(h))
    const conservas = destino.habilidades.filter((h) => completadas.includes(h))
    const pctConservas = Math.round((conservas.length / destino.habilidades.length) * 100)
    // Lo que deja de estar en el plan: habilidades hechas del que sale que no pide ni el nuevo ni los que quedan.
    const sigueEnPlan = (h) => destino.habilidades.includes(h) || quedan.some((id) => porId[id].habilidades.includes(h))
    const dejas = hechasActual.filter((h) => !sigueEnPlan(h))
    resumen = { hechasActual, pctActual, compartidas, conservas, pctConservas, dejas }
  }

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-sm" role="dialog" aria-modal="true" aria-labelledby="co-title">
        <header className="modal-head">
          <div>
            <p className="muted small">{objetivos.length > 1 ? 'Reemplazar uno de tus objetivos' : 'Cambiar de objetivo'}</p>
            <h2 id="co-title">
              {actual ? (
                <>
                  <span className="pos-text" style={{ '--c': actual.color }}>{actual.nombre}</span>
                  <Icon name="arrow" size={18} className="co-arrow" />
                </>
              ) : null}
              <span className="pos-text" style={{ '--c': destino.color }}>{destino.nombre}</span>
            </h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Cerrar"><Icon name="x" /></button>
        </header>

        <div className="modal-body">
          {objetivos.length > 1 && (
            <div className="field">
              <span>Ya tienes {objetivos.length} objetivos. ¿Cuál reemplazas por {destino.nombre}?</span>
              <div className="opts">
                {objetivos.map((id, i) => (
                  <button key={id} className={`opt ${viejo === id ? 'on' : ''}`} onClick={() => setViejo(id)}>
                    <span className="pos-swatch" style={{ '--c': porId[id].color }} /> {porId[id].nombre}
                    {i === 0 && <span className="muted small">· principal</span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          {resumen && (
            <div className="co-grid">
              <div className="co-box">
                <p className="meta-title">Lo que llevas</p>
                <p><strong>{semanas} {semanas === 1 ? 'semana' : 'semanas'}</strong> con tu plan y <strong>{resumen.pctActual}%</strong> de avance en {actual.nombre} ({resumen.hechasActual.length} de {actual.habilidades.length} habilidades).</p>
              </div>
              <div className="co-box co-ok">
                <p className="meta-title">Lo que conservas</p>
                <p>
                  <strong>{resumen.pctConservas}%</strong> de {destino.nombre} ya está hecho.
                  {resumen.compartidas.length > 0 && <> Comparte {resumen.compartidas.length} {resumen.compartidas.length === 1 ? 'habilidad' : 'habilidades'} con {actual.nombre}: {resumen.compartidas.map((h) => HABILIDADES[h].nombre).join(', ')}.</>}
                </p>
              </div>
              {resumen.dejas.length > 0 && (
                <div className="co-box co-warn">
                  <p className="meta-title">Lo que dejas en pausa</p>
                  <p>{resumen.dejas.map((h) => HABILIDADES[h].nombre).join(', ')}. No se borra: queda guardado por si vuelves.</p>
                </div>
              )}
            </div>
          )}

          {actual && (
            <>
              <div className="field">
                <span>¿Por qué quieres cambiar?</span>
                <div className="opts">
                  {MOTIVOS_CAMBIO.map((m) => (
                    <button key={m} className={`opt ${motivo === m ? 'on' : ''}`} onClick={() => setMotivo(m)}>{m}</button>
                  ))}
                </div>
              </div>

              <label className="co-confirm">
                <input type="checkbox" checked={confirmo} onChange={(e) => setConfirmo(e.target.checked)} />
                <span>
                  Entiendo que <strong>{actual.nombre}</strong> sale de mi plan y <strong>{destino.nombre}</strong> entra en su lugar
                  {objetivos[0] === viejo ? ' como objetivo principal' : ''}.
                </span>
              </label>
            </>
          )}
        </div>

        <footer className="modal-foot">
          <button className="btn" onClick={onClose}>Cancelar</button>
          <button
            className="btn btn-primary"
            disabled={!actual || !motivo || !confirmo}
            onClick={() => {
              cambiarObjetivo(viejo, nuevo, motivo)
              onHecho?.()
              onClose()
            }}
          >
            Reemplazar
          </button>
        </footer>
      </div>
    </div>
  )
}
