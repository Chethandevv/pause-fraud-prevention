import type { RiskLevel } from '../../types/analysis'

const styles: Record<RiskLevel, string> = {
  LOW: 'border-safe/30 bg-safe/10 text-safe',
  MODERATE: 'border-amber/30 bg-amber/10 text-amber',
  HIGH: 'border-danger/30 bg-danger/10 text-danger',
  CRITICAL: 'border-danger/50 bg-danger/15 text-danger',
}

export function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold tracking-[0.12em] ${styles[level]}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {level} RISK
    </span>
  )
}
