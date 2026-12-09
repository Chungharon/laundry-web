'use client'

import { useRef } from 'react'
import { cn } from '@/lib/utils'

/** Six boxes for a one-time code. Typing moves along; pasting fills them all. */
export default function OtpInput({
  value,
  onChange,
  onComplete,
  invalid,
  disabled,
  length = 6,
}: {
  value: string
  onChange: (v: string) => void
  onComplete?: (v: string) => void
  invalid?: boolean
  disabled?: boolean
  length?: number
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const digits = Array.from({ length }, (_, i) => value[i] ?? '')

  const set = (next: string, focus: number) => {
    const clean = next.replace(/\D/g, '').slice(0, length)
    onChange(clean)
    refs.current[Math.min(focus, length - 1)]?.focus()
    if (clean.length === length) onComplete?.(clean)
  }

  return (
    <div className="grid grid-cols-6 gap-2 sm:gap-3" role="group" aria-label="6-digit code">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          value={d}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${i + 1}`}
          aria-invalid={invalid || undefined}
          maxLength={length}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            const typed = e.target.value.replace(/\D/g, '')
            if (!typed) return
            // A paste or autofill lands in one box: spread it from here
            const next = (value.slice(0, i) + typed + value.slice(i + typed.length)).slice(0, length)
            set(next, i + typed.length)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace') {
              e.preventDefault()
              if (d) set(value.slice(0, i) + value.slice(i + 1), i)
              else if (i > 0) set(value.slice(0, i - 1) + value.slice(i), i - 1)
            } else if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus()
            else if (e.key === 'ArrowRight' && i < length - 1) refs.current[i + 1]?.focus()
          }}
          className={cn(
            'aspect-[4/5] w-full border-2 bg-transparent text-center font-mono text-[clamp(1.4rem,4vw,2rem)] outline-none transition-colors focus:border-cobalt focus:bg-cobalt/5 disabled:opacity-50',
            invalid ? 'border-red-600' : d ? 'border-ink' : 'border-ink/30'
          )}
        />
      ))}
    </div>
  )
}
