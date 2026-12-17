import { cn } from '@/lib/utils'

export function SectionHeading({
  eyebrow,
  title,
  className,
  invert,
}: {
  eyebrow: string
  title: string
  className?: string
  invert?: boolean
}) {
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <p
        className={cn(
          'flex items-center gap-3 text-xs font-semibold tracking-[0.3em] uppercase',
          invert ? 'text-ink-foreground/70' : 'text-muted-foreground',
        )}
      >
        <span aria-hidden="true" className="h-1 w-8 bg-primary" />
        {eyebrow}
      </p>
      <h2 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">{title}</h2>
    </div>
  )
}
