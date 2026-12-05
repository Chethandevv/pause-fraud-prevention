import { clampRiskScore } from '../../utils/riskClassification'

export function RiskScore({ score }: { score: number }) {
  const safeScore = clampRiskScore(score)
  const tone = safeScore >= 60 ? 'text-danger' : safeScore >= 30 ? 'text-amber' : 'text-safe'

  return (
    <div className="flex items-end gap-1" aria-label={`Indicative risk score ${safeScore} out of 100`}>
      <span className={`text-3xl font-semibold tabular-nums ${tone}`}>{safeScore}</span>
      <span className="pb-1 text-sm text-muted">/ 100</span>
    </div>
  )
}
