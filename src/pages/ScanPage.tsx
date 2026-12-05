import { useRef, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { AnalysisResults } from '../components/analysis/AnalysisResults'
import { ScannerInput } from '../components/scanner/ScannerInput'
import { LoadingState } from '../components/shared/LoadingState'
import { SectionHeading } from '../components/shared/SectionHeading'
import { analyseContent } from '../services/aiAnalysis'
import type { AnalysisRequest, ScamAnalysis } from '../types/analysis'

export function ScanPage() {
  const [analysis, setAnalysis] = useState<ScamAnalysis | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [lastRequest, setLastRequest] = useState<AnalysisRequest | null>(null)
  const pending = useRef(false)

  async function submit(request: AnalysisRequest) {
    if (pending.current) return
    pending.current = true
    setLastRequest(request)
    setBusy(true)
    setError(null)
    try {
      const result = await analyseContent(request)
      setAnalysis(result)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Analysis could not be completed. Please try again.')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  function scanAnother() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
    setAnalysis(null)
    setError(null)
    setLastRequest(null)
  }

  const sourceText = lastRequest?.text ?? ''
  const isImage = Boolean(lastRequest?.image)

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {!analysis && (
        <>
          <SectionHeading eyebrow="Private, practical checks" title="Have you received something suspicious?" description="Paste a message, enter a link, or upload a screenshot. PAUSE will look for warning signs and explain what you can do next." />
          <div className="mt-7 flex items-start gap-3 rounded-xl border border-amber/20 bg-amber/5 p-4 text-sm leading-6 text-muted">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber" aria-hidden="true" />
            Don’t include passwords, PINs, or OTPs. Submitted content is sent to Google Gemini for this analysis and is not saved by PAUSE.
          </div>
          <div className="mt-5">
            <ScannerInput
              key={analysis ? 'results' : 'scanner'}
              busy={busy}
              error={error}
              onAnalyse={submit}
              onRetry={() => { if (lastRequest) void submit(lastRequest) }}
            />
          </div>
          {busy && <div className="mt-5"><LoadingState label="Reviewing the content for warning signs…" /></div>}
        </>
      )}
      {analysis && <AnalysisResults analysis={analysis} originalText={sourceText} isImage={isImage} onScanAnother={scanAnother} />}
    </section>
  )
}
