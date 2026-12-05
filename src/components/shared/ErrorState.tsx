import { AlertCircle, RotateCcw } from 'lucide-react'

export function ErrorState({
  message = 'Something went wrong. Please try again.',
  onRetry,
}: {
  message?: string
  onRetry?: () => void
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-danger/30 bg-danger/5 p-4 sm:flex-row sm:items-center sm:justify-between" role="alert">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden="true" />
        <p className="text-sm leading-6 text-paper">{message}</p>
      </div>
      {onRetry && (
        <button type="button" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold text-paper transition hover:bg-panel" onClick={onRetry}>
          <RotateCcw className="size-4" aria-hidden="true" /> Try again
        </button>
      )}
    </div>
  )
}
