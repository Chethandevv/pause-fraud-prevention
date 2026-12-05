import { PauseMark } from './PauseMark'

export function LoadingState({ label = 'Checking the details' }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-panel p-4 text-sm text-muted" role="status">
      <PauseMark size={24} className="motion-safe:animate-pulse text-amber" />
      <span>{label}</span>
    </div>
  )
}
