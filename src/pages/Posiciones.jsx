import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import EnProceso from '../components/EnProceso.jsx'
import Roadmap from '../components/Roadmap.jsx'
import RecursosPanel from '../components/RecursosPanel.jsx'
import { useAppState, MAX_POSICIONES, MAX_OBJETIVOS } from '../lib/state.jsx'
import { POSICIONES, HABILIDADES, porId } from '../data/catalogo.js'
import { ordenTopologico, calcularRuta } from '../lib/skills.js'
import { useAbrirHabilidad } from '../lib/modal.jsx'
import CambiarObjetivo from '../components/CambiarObjetivo.jsx'
import AjustarObjetivo from '../components/AjustarObjetivo.jsx'
import { PROXIMAMENTE, PROXIMAMENTE_POR_AREA } from '../data/proximamente.js'

export default function Posiciones() {
  const { seleccion, togglePosicion, objetivos, hacerPrincipal } = useAppState()
  const [ajuste, setAjuste] = useState(null) // { modo: 'agregar' | 'quitar', id }
  const horasPlan = calcularRuta(objetivos).horas
  // Cuántas horas suma un puesto a tu plan (sin contar las habilidades que ya comparte).
  const horasExtra = (id) => calcularRuta([...objetivos, id]).horas - horasPlan
  const [cambiarA, setCambiarA] = useState(null)
  const [abierta, setAbierta] = useState(null)
  const abrir = useAbrirHabilidad()
  const lleno = seleccion.length >= MAX_POSICIONES

  // Si no hay nada marcado, el panel derecho muestra la posición abierta como vista previa.
  const mostrar = seleccion.length ? seleccion : abierta ? [abierta] : []
  const esPrevia = seleccion.length === 0 && abierta

  return (
    <div className="stack">
      <div className="explorer">
        <aside className="card pos-list">
          <div className="card-head">
            <h3>Posiciones</h3>
            <span className={`pill ${lleno ? 'pill-soon' : 'pill-brand'}`}>{seleccion.length}/{MAX_POSICIONES}</span>
          </div>
          <p className="muted small pos-help">
            {lleno
              ? 'Llegaste al máximo de 3. Quita una para agregar otra.'
              : 'Marca la casilla para comparar (hasta 3). Abre un puesto con ▸ para ver sus tecnologías o agregarlo a tus objetivos.'}
          </p>

          <ul className="pos-items">
            {POSICIONES.map((p) => {
              const activa = seleccion.includes(p.id)
              const open = abierta === p.id
              const bloqueada = !activa && lleno
              return (
                <li key={p.id} className={`pos-item ${activa ? 'on' : ''} ${open ? 'open' : ''}`} style={{ '--c': p.color }}>
                  <div className="pos-row">
                    <button
                      className={`check ${activa ? 'on' : ''}`}
                      onClick={() => togglePosicion(p.id)}
                      disabled={bloqueada}
                      title={bloqueada ? 'Puedes comparar hasta 3 puestos' : activa ? 'Quitar de la comparación' : 'Comparar este puesto'}
                      aria-label={activa ? `Quitar ${p.nombre} de la comparación` : `Comparar ${p.nombre}`}
                    >
                      {activa && <Icon name="check" size={13} />}
                    </button>
                    <button className="pos-name" onClick={() => setAbierta(open ? null : p.id)} aria-expanded={open}>
                      <span className="pos-swatch" />
                      <span className="pos-label">{p.nombre}</span>
                      {objetivos.includes(p.id) && (
                        <span className="pill pill-ok goal-pill">{objetivos[0] === p.id && objetivos.length > 1 ? 'Principal' : 'Objetivo'}</span>
                      )}
                      <span className="pos-n">{p.habilidades.length}</span>
                      <Icon name="chevron" size={15} className="chev" />
                    </button>
                  </div>
                  {open && (
                    <div className="pos-stack">
                      <p className="muted small">{p.resumen}</p>
                      <AccionesObjetivo
                        id={p.id}
                        objetivos={objetivos}
                        horasExtra={horasExtra}
                        onAgregar={(x) => setAjuste({ modo: 'agregar', id: x })}
                        onQuitar={(x) => setAjuste({ modo: 'quitar', id: x })}
                        onPrincipal={hacerPrincipal}
                        onReemplazar={setCambiarA}
                      />
                      <div className="chips">
                        {ordenTopologico(p.habilidades).map((h) => (
                          <button className="chip chip-btn" key={h} onClick={() => abrir(h)}>
                            <i className={`lvl lvl-${HABILIDADES[h].nivel}`} /> {HABILIDADES[h].nombre}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>

          <div className="pos-soon-head">
            <span>Próximamente</span>
            <span className="pos-n">{PROXIMAMENTE.length}</span>
          </div>
          {Object.entries(PROXIMAMENTE_POR_AREA).map(([area, lista]) => (
            <div key={area}>
              <p className="pos-area">{area}</p>
              <ul className="pos-items">
                {lista.map((p) => (
                  <li key={p.id} className="pos-item pos-soon" title="Todavía estamos preparando sus habilidades y recursos">
                    <div className="pos-row">
                      <span className="check" aria-hidden="true" />
                      <span className="pos-label">{p.nombre}</span>
                      <span className="pill pill-soon">Pronto</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>

        <section className="card roadmap-panel">
          {mostrar.length === 0 ? (
            <div className="empty">
              <Icon name="route" size={30} />
              <h3>Elige una posición</h3>
              <p className="muted">
                Marca una posición para ver su roadmap. Marca 2 o 3 para ver qué comparten y dónde se dividen sus ramas.
              </p>
            </div>
          ) : (
            <>
              <div className="card-head">
                <div>
                  <h3>
                    {mostrar.map((id, i) => (
                      <span key={id} className="rm-title">
                        {i > 0 && <span className="muted"> + </span>}
                        <span className="pos-text" style={{ '--c': porId[id].color }}>{porId[id].nombre}</span>
                      </span>
                    ))}
                    {esPrevia && <span className="pill">Vista previa</span>}
                  </h3>
                  <p className="muted small">
                    {mostrar.length === 1
                      ? 'Roadmap por niveles: de fundamentos a avanzado.'
                      : 'Arriba lo que comparten; abajo, la rama de cada puesto.'}
                  </p>
                </div>
                {esPrevia ? (
                  <button className="btn btn-primary" onClick={() => togglePosicion(abierta)}>
                    <Icon name="plus" size={16} /> Comparar
                  </button>
                ) : (
                  <Link to="/ruta" className="btn">
                    Ruta de estudio <Icon name="arrow" size={16} />
                  </Link>
                )}
              </div>
              <div className="rm-legend">
                <span><i className="lvl lvl-1" /> Fundamentos</span>
                <span><i className="lvl lvl-2" /> Intermedio</span>
                <span><i className="lvl lvl-3" /> Avanzado</span>
                {mostrar.length > 1 && <span><i className="sw sw-base" /> Tronco común</span>}
                {mostrar.length > 2 && <span><i className="sw sw-comp" /> Compartidas</span>}
              </div>
              <Roadmap ids={mostrar} />
            </>
          )}
        </section>
      </div>

      <RecursosPanel ids={mostrar} />

      {cambiarA && <CambiarObjetivo nuevo={cambiarA} onClose={() => setCambiarA(null)} />}
      {ajuste && <AjustarObjetivo {...ajuste} onClose={() => setAjuste(null)} />}

      <EnProceso
        titulo="Buscar cualquier posición"
        razon="Por ahora el catálogo tiene 10 posiciones curadas a mano (y otras en preparación). Escribir cualquier puesto y que el Agente Analista lo interprete necesita la base de conocimiento con ESCO/O*NET y el modelo de IA."
        requiere={['Agente Analista', 'RAG', 'ESCO / O*NET']}
      />
    </div>
  )
}

// Botones del puesto abierto según tu plan: agregar (si hay espacio), reemplazar (si ya tienes 3),
// o hacer principal / quitar (si ya es uno de tus objetivos).
function AccionesObjetivo({ id, objetivos, horasExtra, onAgregar, onQuitar, onPrincipal, onReemplazar }) {
  const i = objetivos.indexOf(id)
  if (i >= 0) {
    return (
      <div className="toolbar" style={{ justifyContent: 'flex-start', gap: 6 }}>
        {i > 0 && (
          <button className="btn btn-sm" onClick={() => onPrincipal(id)}>Hacer principal</button>
        )}
        {objetivos.length > 1 ? (
          <button className="btn btn-sm" onClick={() => onQuitar(id)}>Quitar de mis objetivos</button>
        ) : (
          <span className="muted small">Es tu único objetivo.</span>
        )}
      </div>
    )
  }
  if (objetivos.length < MAX_OBJETIVOS) {
    const extra = horasExtra(id)
    return (
      <div className="obj-accion">
        <button className="btn btn-sm" onClick={() => onAgregar(id)}>
          <Icon name="plus" size={14} /> Agregar a mis objetivos
        </button>
        <span className="muted small">{extra > 0 ? `Suma ${extra} h a tu plan` : 'No suma horas: ya está en tu plan'}</span>
      </div>
    )
  }
  return (
    <div className="obj-accion">
      <button className="btn btn-sm" onClick={() => onReemplazar(id)}>
        <Icon name="route" size={14} /> Reemplazar un objetivo
      </button>
      <span className="muted small">Ya tienes {MAX_OBJETIVOS} objetivos.</span>
    </div>
  )
}
