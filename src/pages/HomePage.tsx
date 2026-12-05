import { ArrowRight, Check, FileImage, Link2, MessageSquareText, PhoneCall, ShieldCheck, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ScamAnalysis } from '../types/analysis'
import { MarkedMessage } from '../components/analysis/MarkedMessage'
import { PressureGauge } from '../components/analysis/PressureGauge'
import { RiskBadge } from '../components/analysis/RiskBadge'
import { RiskScore } from '../components/analysis/RiskScore'
import { PauseMark } from '../components/shared/PauseMark'
import { SectionHeading } from '../components/shared/SectionHeading'

const exampleMessage = 'Your bank account will be suspended today. Verify your identity now to keep your account active.'
const exampleWarnings: ScamAnalysis['warning_signs'] = [
  { evidence: 'suspended today', reason: 'A threat and deadline can rush you past a careful check.', severity: 'HIGH' },
  { evidence: 'Verify your identity now', reason: 'An unexpected request to verify an account should be checked through the official app.', severity: 'MODERATE' },
]
const examplePressure: ScamAnalysis['pressure'] = { urgency: 84, fear: 68, authority: 58, secrecy: 12, money_request: 18 }

const steps = [
  { number: '01', title: 'Share what feels off', detail: 'Paste a message, inspect a link, or upload a screenshot.' },
  { number: '02', title: 'See what stands out', detail: 'Read the exact warning signs in calm, plain language.' },
  { number: '03', title: 'Choose your next step', detail: 'Verify independently before you reply, click, or pay.' },
]

export function HomePage() {
  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-14 lg:px-8 lg:py-20">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber/20 bg-amber/5 px-3 py-2 text-xs font-semibold text-amber"><PauseMark size={17} /> A calmer way to check what you receive</p>
            <h1 className="max-w-2xl text-balance text-4xl font-semibold leading-[1.08] tracking-tight text-paper sm:text-5xl lg:text-6xl">Before you trust it, <span className="text-amber">check it.</span></h1>
            <p className="mt-5 max-w-xl text-pretty text-base leading-7 text-muted sm:text-lg sm:leading-8">AI-powered protection against suspicious messages, fraudulent links and digital impersonation. Understand the warning signs before they cost you.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to="/scan" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-amber px-5 text-sm font-bold text-ink hover:bg-amber-strong">Scan Something Suspicious <ArrowRight className="size-4" aria-hidden="true" /></Link>
              <Link to="/learn" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border border-line bg-ink-soft px-5 text-sm font-semibold text-paper hover:border-muted">Learn to Identify Scams <ArrowRight className="size-4" aria-hidden="true" /></Link>
            </div>
            <p className="mt-4 text-xs leading-5 text-muted">No passwords, PINs, or OTPs needed. You stay in control of what you share.</p>
          </div>

          <aside className="relative mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-line bg-ink-soft p-4 sm:p-6">
            <PauseMark size={150} className="pointer-events-none absolute -right-7 -top-7 text-amber/[0.06]" />
            <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div><p className="text-xs font-bold uppercase tracking-[0.17em] text-amber">Product preview</p><h2 className="mt-1 text-lg font-semibold text-paper">A closer look</h2></div>
              <div className="flex items-center gap-2"><span className="rounded-full border border-line px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted">Simulated example</span><RiskBadge level="HIGH" /></div>
            </div>
            <div className="relative mt-4">
              <p className="mb-2 text-xs font-semibold text-muted">Example message · static demonstration · not AI output</p>
              <MarkedMessage source={exampleMessage} warnings={exampleWarnings} largeText={false} />
            </div>
            <div className="mt-5 grid gap-5 border-t border-line pt-5 sm:grid-cols-[0.7fr_1.3fr] sm:items-center">
              <div className="rounded-xl border border-line bg-ink p-4">
                <p className="text-xs font-medium text-muted">Indicative risk score</p>
                <div className="mt-1"><RiskScore score={82} /></div>
                <p className="mt-1 text-[11px] leading-4 text-muted">Not a probability of fraud</p>
              </div>
              <div><p className="mb-4 text-xs font-bold uppercase tracking-[0.15em] text-muted">Pressure check · example only</p><PressureGauge pressure={examplePressure} /></div>
            </div>
            <p className="relative mt-4 border-t border-line pt-3 text-xs leading-5 text-muted">Illustrative patterns only. No sender or destination has been verified.</p>
          </aside>
        </div>
      </section>

      <section className="border-b border-line bg-ink-soft/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p className="text-sm font-semibold text-muted">Check what people actually receive</p>
          <div className="flex flex-wrap gap-2">{[
            { icon: MessageSquareText, label: 'Text messages' }, { icon: Link2, label: 'Suspicious links' }, { icon: FileImage, label: 'Screenshots' },
          ].map(({ icon: Icon, label }) => <span key={label} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line bg-ink px-3 text-xs font-medium text-paper"><Icon className="size-4 text-amber" aria-hidden="true" />{label}</span>)}</div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <SectionHeading eyebrow="A clear next step" title="Safety without the jargon." description="PAUSE helps you slow down, understand what looks unusual, and verify through a channel you already trust." centered />
        <div className="mt-9 grid gap-4 md:grid-cols-3">{steps.map((step) => <article key={step.number} className="rounded-2xl border border-line bg-ink-soft p-5 sm:p-6"><p className="font-mono text-xs font-bold tracking-[0.16em] text-amber">{step.number}</p><h3 className="mt-4 text-lg font-semibold text-paper">{step.title}</h3><p className="mt-2 text-sm leading-6 text-muted">{step.detail}</p></article>)}</div>
      </section>

      <section className="border-y border-line bg-ink-soft/55">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <SectionHeading eyebrow="Built for real decisions" title="A warning should help you act." description="Clear evidence, simple options, and time to verify with someone you trust." />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl border border-line bg-ink p-5"><ShieldCheck className="size-5 text-amber" /><h3 className="mt-4 font-semibold text-paper">See the reason</h3><p className="mt-2 text-sm leading-6 text-muted">Exact phrases and patterns are shown with plain explanations.</p></article>
            <article className="rounded-2xl border border-line bg-ink p-5"><UsersRound className="size-5 text-amber" /><h3 className="mt-4 font-semibold text-paper">Bring in a trusted person</h3><p className="mt-2 text-sm leading-6 text-muted">Prepare a short warning to copy or share when you want another perspective.</p></article>
            <article className="rounded-2xl border border-line bg-ink p-5"><PauseMark size={22} className="text-amber" /><h3 className="mt-4 font-semibold text-paper">Take a moment</h3><p className="mt-2 text-sm leading-6 text-muted">A message that creates panic can wait while you check it independently.</p></article>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 rounded-2xl border border-danger/25 bg-danger/[0.04] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-danger/10 text-danger"><PhoneCall className="size-5" aria-hidden="true" /></span><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-danger">Need urgent help?</p><h2 className="mt-2 text-lg font-semibold text-paper">If money has been taken, act quickly.</h2><p className="mt-2 text-sm leading-6 text-muted">Contact your bank or payment provider. India’s cybercrime helpline is <strong className="text-paper">1930</strong>.</p></div></div>
          <Link to="/emergency" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-line bg-ink px-4 text-sm font-semibold text-paper hover:border-danger/50">Emergency steps <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted"><span className="inline-flex items-center gap-2"><Check className="size-3.5 text-safe" /> No passwords, PINs, or OTPs requested</span><span className="inline-flex items-center gap-2"><Check className="size-3.5 text-safe" /> Verify through official channels</span></div>
      </section>
    </>
  )
}
