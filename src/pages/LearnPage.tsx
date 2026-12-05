import { useState } from 'react'
import { ArrowRight, BookOpenCheck, RotateCcw } from 'lucide-react'
import { MarkedMessage } from '../components/analysis/MarkedMessage'
import { SectionHeading } from '../components/shared/SectionHeading'
import { learningScenarios, type ScenarioAnswer } from '../data/learningScenarios'

type Choice = ScenarioAnswer | 'UNSURE'
const choices: { value: Choice; label: string }[] = [
  { value: 'SAFE', label: 'Safe' },
  { value: 'SUSPICIOUS', label: 'Suspicious' },
  { value: 'UNSURE', label: 'Unsure' },
]

export function LearnPage() {
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<Choice | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [answers, setAnswers] = useState<(Choice | null)[]>([])
  const finished = index >= learningScenarios.length
  const scenario = learningScenarios[index]
  const correctCount = answers.reduce((count, answer, answerIndex) => count + Number(answer === learningScenarios[answerIndex].answer), 0)

  function revealAnswer() {
    if (!choice || !scenario) return
    setAnswers((current) => [...current.slice(0, index), choice])
    setRevealed(true)
  }

  function nextScenario() {
    setIndex((current) => current + 1)
    setChoice(null)
    setRevealed(false)
  }

  function restart() {
    setIndex(0)
    setChoice(null)
    setRevealed(false)
    setAnswers([])
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <SectionHeading eyebrow="Learn · practice simulator" title="Get a feel for the warning signs." description="Try short, simulated messages. Choose what you would do, then reveal the explanation. These examples are static practice, not real messages or AI results." />
      {!finished && scenario ? (
        <div className="mt-8 rounded-2xl border border-line bg-ink-soft p-5 sm:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber">Simulated example</p>
              <h2 className="mt-2 text-xl font-semibold text-paper">{scenario.title}</h2>
            </div>
            <span className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-muted">{index + 1} of {learningScenarios.length}</span>
          </div>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Practice progress" aria-valuemin={0} aria-valuemax={learningScenarios.length} aria-valuenow={index + 1}>
            <div className="h-full rounded-full bg-amber transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${((index + 1) / learningScenarios.length) * 100}%` }} />
          </div>
          <div className="mt-6">
            {revealed ? (
              <MarkedMessage source={scenario.message} warnings={scenario.warningSigns} largeText={false} />
            ) : (
              <p className="whitespace-pre-wrap break-words rounded-xl border border-line bg-ink p-5 text-base leading-8 text-paper">{scenario.message}</p>
            )}
          </div>
          {!revealed ? (
            <div className="mt-6">
              <p className="text-sm font-semibold text-paper">What would you call this?</p>
              <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
                {choices.map((item) => (
                  <button key={item.value} type="button" aria-pressed={choice === item.value} onClick={() => setChoice(item.value)} className={`min-h-12 rounded-xl border px-2 text-sm font-semibold transition sm:px-4 ${choice === item.value ? 'border-amber bg-amber/10 text-amber' : 'border-line bg-panel text-paper hover:border-muted'}`}>
                    {item.label}
                  </button>
                ))}
              </div>
              <button type="button" disabled={!choice} onClick={revealAnswer} className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber px-5 text-sm font-bold text-ink hover:bg-amber-strong disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
                Reveal answer <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-amber/20 bg-amber/5 p-4 sm:p-5" aria-live="polite">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-amber">{choice === scenario.answer ? 'Good read' : choice === 'UNSURE' ? 'It is okay to pause' : 'Here is what to notice'} · Answer: {scenario.answer === 'SAFE' ? 'Safe' : 'Suspicious'}</p>
              <p className="mt-3 text-sm leading-6 text-paper">{scenario.explanation}</p>
              <p className="mt-3 text-sm leading-6 text-muted"><strong className="text-paper">A safer next step:</strong> {scenario.response}</p>
              <button type="button" onClick={nextScenario} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber px-5 text-sm font-bold text-ink hover:bg-amber-strong sm:w-auto">
                {index === learningScenarios.length - 1 ? 'See your summary' : 'Next example'} <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          )}
          <p className="mt-5 text-xs leading-5 text-muted">Practice only. This simulator is static and makes no AI calls.</p>
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-line bg-ink-soft p-6 text-center sm:p-10">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-amber/30 text-amber"><BookOpenCheck className="size-6" aria-hidden="true" /></span>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-amber">Practice complete</p>
          <h2 className="mt-2 text-2xl font-semibold text-paper">You got {correctCount} of {learningScenarios.length} calls right.</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted">The most useful habit is to pause and verify independently whenever a message asks for money, secrecy, codes, or urgent action.</p>
          <button type="button" onClick={restart} className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-ink px-5 text-sm font-semibold text-paper hover:border-amber/50">
            <RotateCcw className="size-4" aria-hidden="true" /> Practice again
          </button>
        </div>
      )}
    </section>
  )
}
