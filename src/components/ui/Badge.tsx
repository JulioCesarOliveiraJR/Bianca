import type { ReactNode } from 'react'
import clsx from 'clsx'

const tones: Record<string, string> = {
  brand: 'bg-brand-50 text-brand-700',
  amber: 'bg-amber-50 text-amber-700',
  plum: 'bg-plum-100 text-plum-600',
  slate: 'bg-slate-100 text-slate-600',
  rose: 'bg-rose-50 text-rose-600',
  green: 'bg-emerald-50 text-emerald-700',
}

export function Badge({ children, tone = 'slate', className }: { children: ReactNode; tone?: keyof typeof tones; className?: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', tones[tone], className)}>
      {children}
    </span>
  )
}
