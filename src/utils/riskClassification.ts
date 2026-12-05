import type { RiskLevel } from '../types/analysis'

/** Keep this mapping aligned with the server prompt and response validation. */
export function classifyRisk(score: number): RiskLevel {
  if (score >= 85) return 'CRITICAL'
  if (score >= 60) return 'HIGH'
  if (score >= 30) return 'MODERATE'
  return 'LOW'
}

export function clampRiskScore(score: number): number {
  return Math.min(100, Math.max(0, Math.round(score)))
}
