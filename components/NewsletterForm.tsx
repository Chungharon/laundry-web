'use client'

import Link from 'next/link'
import { useId, useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { subscribeToNewsletter } from '@/lib/backend'

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'done' } | { kind: 'error'; message: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Email sign-up for the newsletter. Sits on the ink footer. */
export default function NewsletterForm() {
  const id = useId()
  const [email, setEmail] = useState('')
  const [state, setState] = useState<State>({ kind: 'idle' })

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const value = email.trim().toLowerCase()
    if (!EMAIL.test(value)) {
      setState({ kind: 'error', message: 'Enter an email address like name@example.com.' })
      return
    }
    setState({ kind: 'sending' })
    const res = await subscribeToNewsletter(value)
    setState(res.ok ? { kind: 'done' } : { kind: 'error', message: res.message })
  }

  if (state.kind === 'done') {
    return (
      <p role="status" className="flex items-center gap-3 border-b-2 border-electric py-3 text-lg">
        <Check className="size-5 shrink-0 text-electric" aria-hidden="true" />
        You’re subscribed. Watch your inbox for offers and tips.
      </p>
    )
  }

  const error = state.kind === 'error' ? state.message : ''

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor={`${id}-email`} className="label-mono text-paper/50">
        Email address
      </label>
      <div className="mt-2 flex items-end gap-3 max-sm:flex-col max-sm:items-stretch">
        <input
          id={`${id}-email`}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            if (state.kind === 'error') setState({ kind: 'idle' })
          }}
          aria-invalid={!!error}
          aria-describedby={`${id}-help`}
          className="min-w-0 flex-1 border-0 border-b-2 border-paper/60 bg-transparent px-0 py-3 text-lg text-paper outline-none placeholder:text-paper/35 focus:border-electric aria-[invalid=true]:border-[#ff8a7a]"
        />
        <Button type="submit" variant="paper" size="md" disabled={state.kind === 'sending'}>
          {state.kind === 'sending' ? 'Subscribing…' : 'Subscribe'}
          {state.kind !== 'sending' && <ArrowRight aria-hidden="true" />}
        </Button>
      </div>
      <p id={`${id}-help`} aria-live="polite" className="mt-3 text-sm text-paper/60">
        {error ? (
          <span className="text-[#ff8a7a]">{error}</span>
        ) : (
          <>
            No spam, unsubscribe anytime. See our{' '}
            <Link href="/privacy" className="underline underline-offset-4 hover:text-electric">
              Privacy policy
            </Link>
            .
          </>
        )}
      </p>
    </form>
  )
}
