import RecursosPanel from '../components/RecursosPanel.jsx'
import EnProceso from '../components/EnProceso.jsx'
import { SinPosiciones } from './Mapa.jsx'
import { useAppState } from '../lib/state.jsx'

export default function Recursos() {
  const { plan } = useAppState()
  if (plan.length === 0) return <SinPosiciones />

  return (
    <div className="stack">
      <RecursosPanel ids={plan} />
      <EnProceso
        titulo="Recursos por habilidad"
        razon="Hoy los recursos se muestran por posición. Recomendar un curso o capítulo exacto para cada habilidad de tu ruta necesita la base de recursos y la herramienta recursos_estudio del servidor MCP."
        requiere={['recursos_estudio (MCP)', 'Agente Planificador']}
      />
    </div>
  )
}
