import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { PauseMark } from '../shared/PauseMark'

const links = [
  { label: 'Home', to: '/' },
  { label: 'Scan', to: '/scan' },
  { label: 'Link Inspector', to: '/link-inspector' },
  { label: 'Learn', to: '/learn' },
  { label: 'Emergency', to: '/emergency' },
]

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'text-paper' : 'text-muted hover:text-paper'}`

export function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-ink/95 backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="group inline-flex items-center gap-2.5" onClick={() => setOpen(false)} aria-label="PAUSE home">
          <span className="grid size-9 place-items-center rounded-full bg-amber text-ink shadow-[0_6px_22px_rgba(244,181,68,0.16)]">
            <PauseMark size={32} />
          </span>
          <span className="text-lg font-bold tracking-[0.16em] text-paper">PAUSE</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <Link to="/scan" className="hidden min-h-10 items-center justify-center rounded-lg bg-amber px-4 text-sm font-bold text-ink transition hover:bg-amber-strong md:inline-flex">
          Check a message
        </Link>

        <button
          type="button"
          className="grid size-11 place-items-center rounded-lg border border-line text-paper md:hidden"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-navigation" className="border-t border-line bg-ink px-4 pb-4 pt-2 md:hidden" aria-label="Mobile navigation">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} className={linkClass} onClick={() => setOpen(false)}>
                {link.label}
              </NavLink>
            ))}
            <Link to="/scan" onClick={() => setOpen(false)} className="mt-2 inline-flex min-h-11 items-center justify-center rounded-lg bg-amber px-4 text-sm font-bold text-ink">
              Check a message
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}
