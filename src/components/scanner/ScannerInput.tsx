import { useState, type FormEvent } from 'react'
import { FileImage, Link2, MessageSquareText, ShieldCheck } from 'lucide-react'
import { encodeImage } from '../../services/aiAnalysis'
import type { AnalysisRequest } from '../../types/analysis'
import { MAX_TEXT_LENGTH, validateAnalysisInput, validateImage } from '../../utils/validation'
import { ErrorState } from '../shared/ErrorState'
import { UploadArea } from './UploadArea'

export type ScanMode = 'message' | 'link' | 'image'

const modes: { id: ScanMode; label: string; icon: typeof MessageSquareText }[] = [
  { id: 'message', label: 'Paste a message', icon: MessageSquareText },
  { id: 'link', label: 'Enter a link', icon: Link2 },
  { id: 'image', label: 'Upload a screenshot', icon: FileImage },
]

export function ScannerInput({
  busy,
  error,
  onAnalyse,
  onRetry,
}: {
  busy: boolean
  error: string | null
  onAnalyse: (request: AnalysisRequest) => void
  onRetry: () => void
}) {
  const [mode, setMode] = useState<ScanMode>('message')
  const [text, setText] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [inputError, setInputError] = useState<string | null>(null)
  const [encoding, setEncoding] = useState(false)

  function handleFileChange(file: File | null, errorMessage?: string) {
    setImage(file)
    setInputError(errorMessage ?? null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setInputError(null)
    const activeImage = mode === 'image' ? image : null
    const activeText = mode === 'image' ? '' : text
    if (activeImage) {
      const fileError = validateImage(activeImage)
      if (fileError) { setInputError(fileError); return }
    }
    let urlError: string | null = null
    if (mode === 'link' && activeText.trim()) {
      try {
        const parsed = new URL(activeText.trim())
        if (!['http:', 'https:'].includes(parsed.protocol)) urlError = 'Enter a web address beginning with http:// or https://.'
      } catch {
        urlError = 'Enter a complete web address, including https://.'
      }
    }
    if (urlError) { setInputError(urlError); return }

    const emptyImage = activeImage ? { mimeType: activeImage.type as 'image/png' | 'image/jpeg' | 'image/webp', data: 'pending' } : undefined
    const validationMessage = validateAnalysisInput({ text: activeText, ...(emptyImage ? { image: emptyImage } : {}) })
    if (validationMessage) { setInputError(validationMessage); return }

    try {
      setEncoding(Boolean(activeImage))
      const request: AnalysisRequest = {
        text: activeText,
        ...(activeImage ? { image: { mimeType: activeImage.type as 'image/png' | 'image/jpeg' | 'image/webp', data: await encodeImage(activeImage) } } : {}),
      }
      onAnalyse(request)
    } catch (error) {
      setInputError(error instanceof Error ? error.message : 'The screenshot could not be read. Choose it again.')
    } finally {
      setEncoding(false)
    }
  }

  const isBusy = busy || encoding
  const canSubmit = mode === 'image' ? Boolean(image) : Boolean(text.trim())

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-line bg-ink-soft p-4 sm:p-7">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="group" aria-label="Choose what to analyse">
        {modes.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" aria-pressed={mode === id} onClick={() => { setMode(id); setInputError(null) }} className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold transition ${mode === id ? 'border-amber/50 bg-amber/10 text-amber' : 'border-line bg-ink text-muted hover:text-paper'}`}>
            <Icon className="size-4" aria-hidden="true" /> {label}
          </button>
        ))}
      </div>

      {mode === 'image' ? (
        <div className="mt-6"><UploadArea file={image} onFileChange={handleFileChange} disabled={isBusy} /></div>
      ) : (
        <div className="mt-6">
          <label htmlFor="scan-input" className="text-sm font-semibold text-paper">{mode === 'link' ? 'Suspicious website address' : 'Suspicious message'}</label>
          {mode === 'link' ? (
            <input id="scan-input" type="url" value={text} maxLength={MAX_TEXT_LENGTH} onChange={(event) => setText(event.target.value)} placeholder="https://example.com/verify" className="mt-2 min-h-12 w-full rounded-xl border border-line bg-ink px-4 text-sm text-paper outline-none placeholder:text-muted/70 focus:border-amber" />
          ) : (
            <textarea id="scan-input" value={text} maxLength={MAX_TEXT_LENGTH} onChange={(event) => setText(event.target.value)} rows={7} placeholder="Paste the message here. Remove personal details you don’t want to share." className="mt-2 w-full resize-y rounded-xl border border-line bg-ink px-4 py-3 text-sm leading-6 text-paper outline-none placeholder:text-muted/70 focus:border-amber" />
          )}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <span>{mode === 'link' ? 'The submitted URL will not be opened by PAUSE.' : 'Maximum 12,000 characters.'}</span>
            {mode === 'message' && <span>{text.length.toLocaleString()} / 12,000</span>}
          </div>
        </div>
      )}

      {inputError && <div className="mt-4"><ErrorState message={inputError} /></div>}
      {error && <div className="mt-4"><ErrorState message={error} onRetry={onRetry} /></div>}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button type="submit" disabled={!canSubmit || isBusy || busy} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber px-5 text-sm font-bold text-ink transition hover:bg-amber-strong disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
          <ShieldCheck className="size-4" aria-hidden="true" /> {isBusy ? 'Analysing…' : 'Analyse with PAUSE AI'}
        </button>
        <p className="text-xs leading-5 text-muted">Your content is sent to Google Gemini for this analysis. Never submit passwords, PINs, or OTPs.</p>
      </div>
    </form>
  )
}
