import clsx from 'clsx'

const sizes: Record<string, string> = {
  sm: 'w-9 h-9 text-lg',
  md: 'w-12 h-12 text-2xl',
  lg: 'w-20 h-20 text-4xl',
  xl: 'w-28 h-28 text-6xl',
}

export function Avatar({ emoji, size = 'md', className }: { emoji: string; size?: keyof typeof sizes; className?: string }) {
  return (
    <div
      className={clsx(
        'flex items-center justify-center rounded-full bg-gradient-to-br from-brand-100 to-plum-100 border border-white shadow-sm shrink-0',
        sizes[size],
        className,
      )}
    >
      <span>{emoji}</span>
    </div>
  )
}
