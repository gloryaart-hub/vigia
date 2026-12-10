import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { Toast, type Status } from './Feedback'

interface Message {
  id: number
  status: Status
  title: string
  body: string
}

const Ctx = createContext<(m: Omit<Message, 'id'>) => void>(() => {})
let counter = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Message[]>([])
  const show = useCallback((m: Omit<Message, 'id'>) => {
    setList((l) => [...l.slice(-2), { ...m, id: ++counter }])
  }, [])
  return (
    <Ctx value={show}>
      {children}
      <div className="toast-area" aria-live="polite">
        {list.map((m) => (
          <Toast
            key={m.id}
            status={m.status}
            title={m.title}
            onClose={() => setList((l) => l.filter((x) => x.id !== m.id))}
          >
            {m.body}
          </Toast>
        ))}
      </div>
    </Ctx>
  )
}

export const useToast = () => useContext(Ctx)
