import type { ScamAnalysis } from '../../types/analysis'

type PressureKey = keyof ScamAnalysis['pressure']

const dimensions: { key: PressureKey; label: string; caption: string }[] = [
  { key: 'urgency', label: 'Urgency', caption: 'Pressure to act quickly' },
  { key: 'fear', label: 'Fear', caption: 'Threats or frightening claims' },
  { key: 'authority', label: 'Authority', caption: 'Claims of official power' },
  { key: 'secrecy', label: 'Secrecy', caption: 'Requests to keep it private' },
  { key: 'money_request', label: 'Money request', caption: 'Payment or transfer pressure' },
]

export function PressureGauge({ pressure }: { pressure: ScamAnalysis['pressure'] }) {
  return (
    <div className="space-y-4">
      {dimensions.map(({ key, label, caption }) => {
        const value = pressure[key]
        const color = value >= 70 ? 'bg-danger' : value >= 35 ? 'bg-amber' : 'bg-safe'
        return (
          <div key={key}>
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <div><p className="text-sm font-semibold text-paper">{label}</p><p className="text-xs text-muted">{caption}</p></div>
              <span className="text-sm font-semibold tabular-nums text-paper">{value}<span className="text-muted">/100</span></span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-line" role="meter" aria-label={`${label} pressure`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
              <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
