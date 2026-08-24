import type { HTMLAttributes, ReactNode } from 'react'
import clsx from 'clsx'

export function Card({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx('rounded-2xl bg-white border border-slate-100 shadow-[0_1px_3px_rgba(15,45,40,0.06)]', className)}
      {...rest}
    >
      {children}
    </div>
  )
}

export function SectionTitle({ icon, title, action }: { icon?: ReactNode; title: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="font-display font-semibold text-lg text-slate-800 flex items-center gap-2">
        {icon}
        {title}
      </h2>
      {action}
    </div>
  )
}
