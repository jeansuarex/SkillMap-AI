import { createContext, useContext, useState } from 'react'
import SkillModal from '../components/SkillModal.jsx'

// Permite abrir el modal de una habilidad desde cualquier página: abrirHabilidad('ml')
const Ctx = createContext(() => {})

export function SkillModalProvider({ children }) {
  const [id, setId] = useState(null)
  return (
    <Ctx.Provider value={setId}>
      {children}
      {id && <SkillModal id={id} onClose={() => setId(null)} onOpen={setId} />}
    </Ctx.Provider>
  )
}

export const useAbrirHabilidad = () => useContext(Ctx)
