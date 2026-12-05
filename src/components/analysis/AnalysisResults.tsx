import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Check, Volume2, VolumeX } from 'lucide-react'
import type { ScamAnalysis } from '../../types/analysis'
import { RiskBadge } from './RiskBadge'
import { RiskScore } from './RiskScore'
import { WarningSign } from './WarningSign'
import { PressureGauge } from './PressureGauge'
import { MarkedMessage } from './MarkedMessage'
import { FamilySOS } from './FamilySOS'
import { PauseMark } from '../shared/PauseMark'

export function AnalysisResults({
  analysis,
  originalText,
  isImage,
  onScanAnother,
}: {
  analysis: ScamAnalysis
  originalText: string
  isImage: boolean
  onScanAnother: () => void
}) {
  const [largeText, setLargeText] = useState(false)
  const [checkedActions, setCheckedActions] = useState<number[]>([])
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
  const [speaking, setSpeaking] = useState(false)
  const source = isImage ? analysis.extracted_text : originalText
  const highRisk = analysis.risk_level === 'HIGH' || analysis.risk_level === 'CRITICAL'
  const speechText = useMemo(() => `${analysis.risk_level} risk. ${analysis.summary} Recommended actions: ${analysis.recommended_actions.join('. ')}`, [analysis])

  useEffect(() => () => {
    if (speechSupported) window.speechSynthesis.cancel()
  }, [speechSupported])

  function toggleSpeech() {
    if (!speechSupported) return
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    const utterance = new SpeechSynthesisUtterance(speechText)
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    window.speechSynthesis.speak(utterance)
    setSpeaking(true)
  }

  function toggleAction(index: number) {
    setCheckedActions((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index])
  }

  return (
    <article className={`${largeText ? 'analysis-large-text ' : ''}space-y-5`} aria-live="polite">
      {highRisk && (
        <section className="relative overflow-hidden rounded-2xl border border-amber/35 bg-amber/10 p-5 sm:p-7">
          <PauseMark size={112} className="pointer-events-none absolute -right-4 -top-4 text-amber/10" />
          <div className="relative">
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.22em] text-amber"><PauseMark size={20} /> Pause moment</p>
            <h2 className="mt-3 text-2xl font-semibold leading-tight text-paper sm:text-3xl">Stop. Nothing here needs action in the next 10 minutes.</h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">Take a breath. Don’t reply, tap a link, share a code, or send money while you verify this through a trusted channel.</p>
          </div>
        </section>
      )}

      {highRisk && <FamilySOS analysis={analysis} originalText={source} />}

      <section className="rounded-2xl border border-line bg-ink-soft p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">PAUSE analysis</p>
            <div className="mt-3 flex flex-wrap items-center gap-3"><RiskBadge level={analysis.risk_level} /><span className="text-sm text-muted">{analysis.scam_category}</span></div>
            <p className="mt-4 max-w-3xl text-base leading-7 text-paper">{analysis.summary}</p>
          </div>
          <div className="shrink-0 rounded-xl border border-line bg-ink p-4 sm:min-w-44">
            <p className="text-xs font-medium text-muted">Indicative risk score</p>
            <div className="mt-1"><RiskScore score={analysis.risk_score} /></div>
            <p className="mt-1 text-[11px] leading-4 text-muted">Not a probability of fraud</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
          {speechSupported && (
            <button type="button" onClick={toggleSpeech} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 text-sm font-semibold text-paper hover:border-muted" aria-pressed={speaking}>
              {speaking ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />} {speaking ? 'Stop reading' : 'Read aloud'}
            </button>
          )}
          <button type="button" onClick={() => setLargeText((value) => !value)} aria-pressed={largeText} className="min-h-10 rounded-lg border border-line px-3 text-sm font-semibold text-paper hover:border-muted">
            {largeText ? 'Use standard text' : 'Larger text'}
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-ink-soft p-5 sm:p-7">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-amber">Evidence</p><h2 className="mt-2 text-xl font-semibold text-paper">Your message, marked up</h2></div>
          <p className="text-xs text-muted">Tap a highlight to see why it was flagged.</p>
        </div>
        {source.trim() ? <MarkedMessage source={source} warnings={analysis.warning_signs} largeText={largeText} /> : (
          <p className="rounded-xl border border-line bg-ink p-4 text-sm leading-6 text-muted">No legible text was extracted from this screenshot. Review the warning sign list and consider uploading a clearer image.</p>
        )}
        {analysis.warning_signs.length > 0 && (
          <div className="mt-5">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.15em] text-muted">Warning signs identified</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {analysis.warning_signs.map((warning, index) => <WarningSign key={`${warning.evidence}-${index}`} {...warning} foundInSource={Boolean(source && source.includes(warning.evidence))} />)}
            </div>
          </div>
        )}
        {analysis.warning_signs.length === 0 && <p className="mt-4 text-sm text-muted">No specific warning phrases were identified in the provided content.</p>}
        <p className="mt-4 text-xs leading-5 text-muted">{isImage ? 'Text shown here was extracted from the screenshot by the model.' : 'The submitted text is shown as provided. PAUSE does not open submitted URLs.'}</p>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-ink-soft p-5 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber">Manipulation signals</p>
          <h2 className="mt-2 text-xl font-semibold text-paper">Pressure check</h2>
          <p className="mt-2 mb-5 text-sm leading-6 text-muted">These bars describe cues in the content, not a verified sender profile.</p>
          <PressureGauge pressure={analysis.pressure} />
        </section>

        <section className="rounded-2xl border border-line bg-ink-soft p-5 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber">What to do next</p>
          <h2 className="mt-2 text-xl font-semibold text-paper">Recommended actions</h2>
          <ul className="mt-5 space-y-3">
            {analysis.recommended_actions.map((action, index) => {
              const checked = checkedActions.includes(index)
              return <li key={`${action}-${index}`}>
                <button type="button" onClick={() => toggleAction(index)} aria-pressed={checked} className="flex w-full items-start gap-3 rounded-xl border border-line bg-ink p-3 text-left hover:border-muted">
                  <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border ${checked ? 'border-safe bg-safe text-ink' : 'border-line text-transparent'}`}><Check className="size-3.5" aria-hidden="true" /></span>
                  <span className={`text-sm leading-6 ${largeText ? 'text-lg' : ''} ${checked ? 'text-muted line-through' : 'text-paper'}`}>{action}</span>
                </button>
              </li>
            })}
          </ul>
        </section>
      </div>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-line bg-ink-soft p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Confidence</p>
          <p className="mt-3 text-lg font-semibold text-paper">{analysis.confidence}</p>
          <p className="mt-2 text-sm leading-6 text-muted">Confidence reflects the clarity and completeness of the content provided, not a guarantee that the conclusion is correct.</p>
        </div>
        <div className="rounded-2xl border border-line bg-ink-soft p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Limitations</p>
          <ul className="mt-3 space-y-2">{analysis.limitations.map((limitation, index) => <li key={`${limitation}-${index}`} className="text-sm leading-6 text-muted">• {limitation}</li>)}</ul>
        </div>
      </section>

      <div className="flex flex-col gap-4 rounded-xl border border-line bg-panel p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-6 text-muted">PAUSE cannot verify who sent this message or guarantee that content is safe. Confirm independently with the organization using an official channel.</p>
        <button type="button" onClick={onScanAnother} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-line bg-ink px-4 text-sm font-semibold text-paper hover:border-amber/50">
          <ArrowLeft className="size-4" aria-hidden="true" /> Scan another
        </button>
      </div>
    </article>
  )
}
