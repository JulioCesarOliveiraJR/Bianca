import { Star } from 'lucide-react'
import clsx from 'clsx'

export function StarRatingDisplay({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-500">
      <Star size={size} fill="currentColor" strokeWidth={0} />
      <span className="text-xs font-semibold text-slate-700">{value > 0 ? value.toFixed(1) : 'Novo'}</span>
    </span>
  )
}

export function StarRatingInput({ value, onChange, size = 28 }: { value: number; onChange: (v: number) => void; size?: number }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className="tap-highlight-none"
          aria-label={`${n} estrelas`}
        >
          <Star
            size={size}
            className={clsx(n <= value ? 'text-amber-500' : 'text-slate-200')}
            fill={n <= value ? 'currentColor' : 'none'}
            strokeWidth={n <= value ? 0 : 2}
          />
        </button>
      ))}
    </div>
  )
}
