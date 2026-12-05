export function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
}: {
  eyebrow?: string
  title: string
  description?: string
  centered?: boolean
}) {
  return (
    <div className={centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {eyebrow && <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-amber">{eyebrow}</p>}
      <h2 className="text-balance text-3xl font-semibold tracking-tight text-paper sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-pretty text-base leading-7 text-muted sm:text-lg">{description}</p>}
    </div>
  )
}
