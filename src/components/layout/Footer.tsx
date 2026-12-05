import { Link } from 'react-router-dom'
import { PauseMark } from '../shared/PauseMark'

export function Footer() {
  return (
    <footer className="border-t border-line bg-ink-soft">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold tracking-[0.15em] text-paper">
          <PauseMark size={22} className="text-amber" /> PAUSE
        </Link>
        <p className="max-w-xl text-sm leading-6 text-muted">AI can help surface warning signs, but it cannot independently verify every sender or guarantee that a message is safe.</p>
        <p className="text-xs text-muted">Don’t react. PAUSE. Verify. Protect.</p>
      </div>
    </footer>
  )
}
