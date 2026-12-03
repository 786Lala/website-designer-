import { CheckCircle2 } from 'lucide-react'

interface ToastProps {
  message: string | null
}

export function Toast({ message }: ToastProps) {
  if (!message) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="studio-toast fixed bottom-5 right-5 z-50 flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#141418] border border-zinc-700/90 text-xs font-medium text-zinc-100 shadow-lg shadow-black/40"
    >
      <CheckCircle2 className="w-4 h-4 text-zinc-300 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  )
}
