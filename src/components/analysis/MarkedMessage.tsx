import { useMemo, useState } from 'react'
import type { WarningSignData } from '../../types/analysis'

type MatchPart = { text: string; warningIndex: number | null }

function splitWithEvidence(source: string, warnings: WarningSignData[]): MatchPart[] {
  const matches: { start: number; end: number; warningIndex: number }[] = []
  warnings.forEach((warning, warningIndex) => {
    const evidence = warning.evidence
    if (!evidence) return
    let startAt = 0
    while (startAt <= source.length - evidence.length) {
      const start = source.indexOf(evidence, startAt)
      if (start === -1) break
      matches.push({ start, end: start + evidence.length, warningIndex })
      startAt = start + Math.max(1, evidence.length)
    }
  })
  matches.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start))
  const nonOverlapping = matches.filter((match, index) => index === 0 || match.start >= matches.slice(0, index).reduce((max, prior) => Math.max(max, prior.end), 0))
  const result: MatchPart[] = []
  let cursor = 0
  for (const match of nonOverlapping) {
    if (match.start > cursor) result.push({ text: source.slice(cursor, match.start), warningIndex: null })
    if (match.start >= cursor) {
      result.push({ text: source.slice(match.start, match.end), warningIndex: match.warningIndex })
      cursor = match.end
    }
  }
  if (cursor < source.length) result.push({ text: source.slice(cursor), warningIndex: null })
  return result.length ? result : [{ text: source, warningIndex: null }]
}

export function MarkedMessage({
  source,
  warnings,
  largeText,
}: {
  source: string
  warnings: WarningSignData[]
  largeText: boolean
}) {
  const [selected, setSelected] = useState<number | null>(null)
  const parts = useMemo(() => splitWithEvidence(source, warnings), [source, warnings])
  const selectedWarning = selected === null ? null : warnings[selected]

  return (
    <div>
      <div className={`whitespace-pre-wrap break-words rounded-xl border border-line bg-ink p-4 leading-8 text-paper sm:p-5 ${largeText ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'}`}>
        {parts.map((part, index) => part.warningIndex === null ? (
          <span key={`text-${index}`}>{part.text}</span>
        ) : (
          <button
            key={`evidence-${index}`}
            type="button"
            aria-pressed={selected === part.warningIndex}
            aria-label={`Evidence: ${part.text}. ${warnings[part.warningIndex].reason}. Severity ${warnings[part.warningIndex].severity}.`}
            onClick={() => setSelected((current) => current === part.warningIndex ? null : part.warningIndex)}
            className="rounded-sm bg-amber/20 px-0.5 text-left text-amber underline decoration-amber/60 decoration-2 underline-offset-4 hover:bg-amber/30"
          >{part.text}</button>
        ))}
      </div>
      {selectedWarning && (
        <div className="mt-3 rounded-xl border border-amber/25 bg-amber/5 p-4" role="status">
          <p className="text-xs font-bold uppercase tracking-wider text-amber">{selectedWarning.severity} warning sign</p>
          <p className="mt-2 text-sm leading-6 text-paper">{selectedWarning.reason}</p>
        </div>
      )}

    </div>
  )
}
