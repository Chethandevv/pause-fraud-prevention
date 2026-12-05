import { useEffect, useRef, useState } from 'react'
import { FileImage, ImagePlus, Trash2, Upload } from 'lucide-react'
import { validateImage } from '../../utils/validation'

export function UploadArea({
  file,
  onFileChange,
  disabled,
}: {
  file: File | null
  onFileChange: (file: File | null, error?: string) => void
  disabled: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    if (!file) {
      // This effect owns the object URL preview lifecycle; the update syncs it with the selected file.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  function acceptFile(candidate?: File) {
    if (!candidate) return
    const error = validateImage(candidate)
    if (error) {
      onFileChange(null, error)
      if (inputRef.current) inputRef.current.value = ''
      return
    }
    onFileChange(candidate)
  }

  return (
    <div
      onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => { event.preventDefault(); setDragging(false); acceptFile(event.dataTransfer.files[0]) }}
      className={`rounded-2xl border border-dashed p-4 transition sm:p-5 ${dragging ? 'border-amber bg-amber/5' : 'border-line bg-ink'}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        capture="environment"
        className="sr-only"
        aria-label="Choose a screenshot or photo"
        onChange={(event) => acceptFile(event.target.files?.[0])}
        disabled={disabled}
      />
      {file && preview ? (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <img src={preview} alt="Screenshot preview" className="max-h-64 w-full rounded-xl border border-line object-contain sm:w-48" />
          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-3">
              <FileImage className="mt-0.5 size-5 shrink-0 text-amber" aria-hidden="true" />
              <div className="min-w-0"><p className="truncate text-sm font-semibold text-paper">{file.name}</p><p className="mt-1 text-xs text-muted">{(file.size / 1024 / 1024).toFixed(2)} MiB · {file.type}</p></div>
            </div>
            <button type="button" disabled={disabled} onClick={() => { onFileChange(null); if (inputRef.current) inputRef.current.value = '' }} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 text-sm font-medium text-paper hover:border-danger/40 hover:text-danger disabled:opacity-50">
              <Trash2 className="size-4" aria-hidden="true" /> Remove image
            </button>
          </div>
        </div>
      ) : (
        <button type="button" disabled={disabled} onClick={() => inputRef.current?.click()} className="flex min-h-36 w-full flex-col items-center justify-center rounded-xl px-4 py-6 text-center transition hover:bg-panel disabled:opacity-50">
          <span className="grid size-11 place-items-center rounded-xl border border-line bg-panel text-amber"><ImagePlus className="size-5" aria-hidden="true" /></span>
          <span className="mt-3 text-sm font-semibold text-paper">Drop a screenshot here, or choose an image</span>
          <span className="mt-1 text-xs leading-5 text-muted">JPG, PNG, WebP · up to 2 MiB · camera or gallery on mobile</span>
          <span className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-amber"><Upload className="size-3.5" aria-hidden="true" /> Browse files</span>
        </button>
      )}
    </div>
  )
}
