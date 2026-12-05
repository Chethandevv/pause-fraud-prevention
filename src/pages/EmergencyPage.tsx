import { ExternalLink, PhoneCall, ShieldAlert, TriangleAlert } from 'lucide-react'
import { SectionHeading } from '../components/shared/SectionHeading'

const receivedSteps = [
  'Stop replying. Do not tap links or open files from the message.',
  'Do not share OTPs, passwords, PINs, or remote-access codes.',
  'Do not transfer money because a caller or message asks you to.',
  'Verify the claim using an official app or contact details you find independently.',
  'Save screenshots and the sender’s details if you may need to report it.',
]

const lostSteps = [
  'Contact your bank or payment provider immediately and report the transaction.',
  'Call 1930 as soon as possible to report online financial fraud.',
  'Report through the National Cyber Crime Reporting Portal.',
  'Keep transaction IDs, receipts, screenshots, phone numbers, and messages.',
]

function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className="mt-5 space-y-3">
      {steps.map((step, index) => (
        <li key={step} className="flex gap-3 text-sm leading-6 text-muted">
          <span className="grid size-7 shrink-0 place-items-center rounded-full border border-line bg-ink text-xs font-bold text-paper">{index + 1}</span>
          <span className="pt-0.5">{step}</span>
        </li>
      ))}
    </ol>
  )
}

export function EmergencyPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <SectionHeading eyebrow="Emergency centre" title="One step at a time." description="Choose the situation that fits. If money has left your account, contact your bank or payment provider right away." />

      <a href="tel:1930" className="mt-7 flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl border border-danger/30 bg-danger px-5 py-5 text-center text-ink transition hover:bg-danger/90 sm:flex-row sm:gap-4">
        <PhoneCall className="size-7" aria-hidden="true" />
        <span><span className="block text-sm font-semibold">Online financial fraud? Call now</span><span className="block text-4xl font-black tracking-tight">1930</span></span>
      </a>
      <p className="mt-3 text-center text-xs leading-5 text-muted">Tap to call on a phone. For a lost payment, contact your bank or provider too.</p>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-amber/20 bg-ink-soft p-5 sm:p-7">
          <div className="grid size-11 place-items-center rounded-xl bg-amber/10 text-amber"><ShieldAlert className="size-5" aria-hidden="true" /></div>
          <h2 className="mt-5 text-xl font-semibold text-paper">Situation A · I received a suspicious message</h2>
          <StepList steps={receivedSteps} />
        </article>

        <article className="rounded-2xl border border-danger/25 bg-danger/[0.04] p-5 sm:p-7">
          <div className="grid size-11 place-items-center rounded-xl bg-danger/10 text-danger"><TriangleAlert className="size-5" aria-hidden="true" /></div>
          <h2 className="mt-5 text-xl font-semibold text-paper">Situation B · I have already lost money</h2>
          <StepList steps={lostSteps} />
          <a href="https://cybercrime.gov.in/" target="_blank" rel="noreferrer" referrerPolicy="no-referrer" className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-line bg-ink px-4 text-sm font-semibold text-paper hover:border-muted sm:w-auto">
            Go to cybercrime.gov.in <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        </article>
      </div>

      <div className="mt-6 rounded-xl border border-line bg-panel p-4 sm:p-5">
        <p className="text-sm font-semibold text-paper">What PAUSE can and cannot do</p>
        <p className="mt-2 text-sm leading-6 text-muted">PAUSE can help you slow down and find next steps. It cannot recover money or reverse transactions. Only your bank, payment provider, and the relevant authorities can advise on your case.</p>
      </div>
      <p className="mt-4 text-xs leading-5 text-muted">Before a public demo, confirm the 1930 helpline number and this portal address against current official government sources.</p>
    </section>
  )
}
