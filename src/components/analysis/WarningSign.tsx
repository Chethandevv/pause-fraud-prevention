import { Quote } from 'lucide-react'
import type { WarningSignData } from '../../types/analysis'

export function WarningSign({
  evidence,
  reason,
  severity,
  foundInSource = true,
}: WarningSignData & { foundInSource?: boolean }) {
  const severe = severity === 'HIGH' || severity === 'CRITICAL'
  return (
    <article className="rounded-xl border border-line bg-ink-soft p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <Quote className="mt-0.5 size-4 shrink-0 text-amber" aria-hidden="true" />
        <span className={`rounded-full px-2 py-1 text-[10px] font-bold tracking-wider ${severe ? 'bg-danger/10 text-danger' : 'bg-amber/10 text-amber'}`}>
          {severity}
        </span>
      </div>
      <p className="text-sm font-medium leading-6 text-paper">“{evidence}”</p>
      {!foundInSource && <p className="mt-2 text-xs font-medium text-amber">This phrase could not be matched exactly in the submitted text.</p>}
      <p className="mt-2 text-sm leading-6 text-muted">{reason}</p>
    </article>
  )
}
