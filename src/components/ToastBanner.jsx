import { Link } from 'react-router-dom'
import { BellRing, X } from 'lucide-react'
import { useItems } from '../context/ItemsContext'

// Live floating popup shown at the bottom-right when a new Lost/Found item
// or claim update arrives while the app is open.
export default function ToastBanner() {
  const { toast, dismissToast } = useItems()

  if (!toast) return null

  return (
    <div className="fixed bottom-5 right-5 z-50 w-80 max-w-[calc(100vw-2.5rem)] rounded-2xl bg-navy-950 p-4 text-white shadow-lifted ring-1 ring-white/15">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lavender-500/20 text-lavender-300">
          <BellRing className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold leading-snug text-white">{toast.title}</p>
          <p className="mt-0.5 text-xs text-navy-200">{toast.body}</p>
          {toast.to && (
            <Link
              to={toast.to}
              onClick={dismissToast}
              className="mt-2 inline-block text-xs font-bold text-lavender-300 hover:text-lavender-200 hover:underline"
            >
              View item →
            </Link>
          )}
        </div>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="rounded-lg p-1 text-navy-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
