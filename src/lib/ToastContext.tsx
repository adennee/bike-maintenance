import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'

interface ToastContextType {
  showError: (message: string) => void
}

const ToastContext = createContext<ToastContextType | null>(null)

const DISMISS_MS = 5500

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [message, setMessage] = useState<string | null>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const showError = useCallback((msg: string) => {
    if (timeoutRef.current != null) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    setMessage(msg)
    timeoutRef.current = setTimeout(() => {
      setMessage(null)
      timeoutRef.current = null
    }, DISMISS_MS)
  }, [])

  const dismiss = useCallback(() => {
    if (timeoutRef.current != null) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    setMessage(null)
  }, [])

  useEffect(
    () => () => {
      if (timeoutRef.current != null) clearTimeout(timeoutRef.current)
    },
    []
  )

  return (
    <ToastContext.Provider value={{ showError }}>
      {children}
      {message != null && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-md px-4"
          role="alert"
        >
          <div className="flex items-start gap-3 rounded-lg border border-danger/30 bg-white px-4 py-3 shadow-lg">
            <p className="flex-1 text-sm text-text-primary">{message}</p>
            <button
              type="button"
              onClick={dismiss}
              className="shrink-0 p-1 rounded text-text-secondary hover:text-text-primary hover:bg-surface transition-colors"
              aria-label="Dismiss"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  )
}

export const useToast = (): ToastContextType => {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
