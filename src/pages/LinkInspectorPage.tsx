import { useRef, useState } from 'react'
import { ArrowRight, ExternalLink, Link2, ShieldCheck } from 'lucide-react'
import { MarkedMessage } from '../components/analysis/MarkedMessage'
import { RiskBadge } from '../components/analysis/RiskBadge'
import { RiskScore } from '../components/analysis/RiskScore'
import { WarningSign } from '../components/analysis/WarningSign'
import { ErrorState } from '../components/shared/ErrorState'
import { LoadingState } from '../components/shared/LoadingState'
import { SectionHeading } from '../components/shared/SectionHeading'
import { inspectUrl } from '../services/linkInspection'
import type { LinkInspection } from '../types/linkInspection'

export function LinkInspectorPage() {
  const [url, setUrl] = useState('')
  const [result, setResult] = useState<LinkInspection | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)

  async function submit(event?: React.FormEvent) {
    event?.preventDefault()
    if (pending.current || !url.trim()) return
    pending.current = true
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      setResult(await inspectUrl(url))
    } catch (inspectionError) {
      setError(inspectionError instanceof Error ? inspectionError.message : 'This address could not be inspected. Please try again.')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <SectionHeading eyebrow="Link inspector" title="Look closely before you open it." description="Paste an address. PAUSE checks its visible structure without visiting it. This is preliminary analysis, not a verdict about the site." />

      <form onSubmit={(event) => void submit(event)} className="mt-8 rounded-2xl border border-line bg-ink-soft p-5 sm:p-8">
        <label htmlFor="url" className="text-sm font-semibold text-paper">Website address</label>
        <p className="mt-1 text-sm leading-6 text-muted">You can paste the address as text, even if it looks odd. PAUSE will not open it.</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="flex min-h-14 flex-1 items-center gap-3 rounded-xl border border-line bg-ink px-4 focus-within:border-amber/50">
            <Link2 className="size-5 shrink-0 text-muted" aria-hidden="true" />
            <input id="url" name="url" type="text" inputMode="url" autoComplete="url" maxLength={2048} value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://example.com" className="min-w-0 flex-1 bg-transparent text-base text-paper outline-none placeholder:text-muted/70" />
          </div>
          <button type="submit" disabled={busy || !url.trim()} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-amber px-5 text-sm font-bold text-ink hover:bg-amber-strong disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? 'Checking address…' : 'Inspect link'} <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
        {busy && <div className="mt-4"><LoadingState label="Checking the address structure. The destination is not being contacted." /></div>}
        {error && <div className="mt-4"><ErrorState message={error} onRetry={() => void submit()} /></div>}
      </form>

      {result && (
        <article className="mt-6 space-y-5" aria-live="polite">
          <section className="rounded-2xl border border-line bg-ink-soft p-5 sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber">Preliminary analysis</p>
                <div className="mt-3 flex flex-wrap items-center gap-3"><RiskBadge level={result.risk_level} /><span className="text-sm text-muted">Structure check</span></div>
                <p className="mt-4 max-w-2xl text-base leading-7 text-paper">{result.summary}</p>
              </div>
              <div className="shrink-0 rounded-xl border border-line bg-ink p-4 sm:min-w-44">
                <p className="text-xs font-medium text-muted">Indicative risk score</p>
                <div className="mt-1"><RiskScore score={result.risk_score} /></div>
                <p className="mt-1 text-[11px] leading-4 text-muted">Not a probability of fraud</p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4 text-xs text-muted">
              <span className="rounded-lg border border-line bg-ink px-3 py-2">Host: <strong className="break-all text-paper">{result.hostname}</strong></span>
              <span className="rounded-lg border border-line bg-ink px-3 py-2">{result.protocol_was_provided ? 'Protocol in address:' : 'Parsed as (assumed):'} <strong className="text-paper">{result.protocol.replace(':', '').toUpperCase()}</strong></span>
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-ink-soft p-5 sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber">Address, shown as text</p>
            <h2 className="mt-2 text-xl font-semibold text-paper">What PAUSE inspected</h2>
            <p className="mt-2 text-xs leading-5 text-muted">Nothing was opened or fetched. Tap a highlight to read why it was flagged.</p>
            <div className="mt-4"><MarkedMessage source={result.submitted_url} warnings={result.warning_signs} largeText={false} /></div>
            {result.warning_signs.length > 0 ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {result.warning_signs.map((finding, index) => <WarningSign key={`${finding.evidence}-${index}`} {...finding} foundInSource={result.submitted_url.includes(finding.evidence)} />)}
              </div>
            ) : <p className="mt-4 rounded-xl border border-line bg-ink p-4 text-sm leading-6 text-muted">No listed structural pattern was detected. A familiar-looking address or a low score does not prove that it is safe.</p>}
          </section>

          <section className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-amber" aria-hidden="true" />
              <div>
                <h2 className="text-base font-semibold text-paper">What this check cannot tell you</h2>
                <ul className="mt-3 space-y-2">{result.limitations.map((limitation) => <li key={limitation} className="text-sm leading-6 text-muted">• {limitation}</li>)}</ul>
                <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-paper"><ExternalLink className="size-4 text-amber" aria-hidden="true" /> Verify through a contact or app you already trust.</p>
              </div>
            </div>
          </section>
        </article>
      )}
    </section>
  )
}
