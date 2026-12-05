import { useState } from 'react'
import { Copy, Share2, UsersRound } from 'lucide-react'
import type { ScamAnalysis } from '../../types/analysis'

export function FamilySOS({ analysis, originalText }: { analysis: ScamAnalysis; originalText: string }) {
  const [includeOriginal, setIncludeOriginal] = useState(false)
  const [feedback, setFeedback] = useState('')
  const original = originalText.trim() || analysis.extracted_text.trim()
  const warning = `PAUSE found a ${analysis.risk_level.toLowerCase()} risk signal${analysis.scam_category ? ` related to ${analysis.scam_category.toLowerCase()}` : ''}. I’m pausing before replying, sharing codes, clicking links, or sending money. Can you help me verify this through an official channel?`
  const message = includeOriginal && original ? `${warning}\n\nMessage for context:\n${original}` : warning

  async function copyWarning() {
    try {
      await navigator.clipboard.writeText(message)
      setFeedback('Warning copied. Nothing has been sent.')
    } catch {
      setFeedback('Copy is unavailable here. You can select the warning above and copy it yourself.')
    }
  }

  async function shareWarning() {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'A message I want to verify', text: message })
        setFeedback('Your device’s share sheet opened. PAUSE did not send anything automatically.')
        return
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          setFeedback('Sharing was cancelled. Nothing was sent.')
          return
        }
      }
    }
    await copyWarning()
  }

  return (
    <section className="rounded-2xl border border-amber/30 bg-amber/5 p-5 sm:p-7">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full border border-amber/40 text-amber"><UsersRound className="size-5" aria-hidden="true" /></span>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber">Family SOS</p>
          <h2 className="mt-1 text-xl font-semibold text-paper">Alert Someone You Trust</h2>
          <p className="mt-2 text-sm leading-6 text-muted">A second opinion can help. Review this short warning before you copy or share it.</p>
        </div>
      </div>
      <p className="mt-5 rounded-xl border border-line bg-ink p-4 text-sm leading-6 text-paper">{message}</p>
      {original && (
        <label className="mt-4 flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-6 text-muted">
          <input type="checkbox" checked={includeOriginal} onChange={(event) => setIncludeOriginal(event.target.checked)} className="mt-1 size-4 accent-amber" />
          Include the original message for context
        </label>
      )}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={() => void copyWarning()} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-ink px-4 text-sm font-semibold text-paper hover:border-amber/50">
          <Copy className="size-4" aria-hidden="true" /> Copy warning
        </button>
        <button type="button" onClick={() => void shareWarning()} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber px-4 text-sm font-bold text-ink hover:bg-amber-strong">
          <Share2 className="size-4" aria-hidden="true" /> Share with someone
        </button>
      </div>
      <p className="mt-3 text-xs leading-5 text-muted" aria-live="polite">{feedback || 'Nothing is sent automatically. You choose whether to share.'}</p>
    </section>
  )
}
