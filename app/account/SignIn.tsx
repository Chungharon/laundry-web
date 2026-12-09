'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Loader2, Mail, Smartphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DEMO, DEMO_CODE, sendSignInCode, verifySignInCode, type SignInMethod } from '@/lib/backend'
import { useAuth } from '@/lib/auth'
import { normalizeKePhone, prettyKePhone } from '@/lib/phone'
import { cn } from '@/lib/utils'
import OtpInput from './OtpInput'

const inputCls =
  'w-full border-0 border-b-2 border-ink bg-transparent px-0 py-3 text-xl outline-none placeholder:text-ink/35 focus:border-cobalt aria-[invalid]:border-red-600'
const RESEND_AFTER = 30

/**
 * Passwordless sign-in: enter a phone number (or email), then the 6-digit code we send.
 * The same flow creates the account the first time, then asks for a name.
 */
export default function SignIn() {
  const { customer, signedIn, update } = useAuth()
  const [step, setStep] = useState<'contact' | 'code'>('contact')
  const [method, setMethod] = useState<SignInMethod>('phone')
  const [contact, setContact] = useState('')
  const [target, setTarget] = useState('') // normalized phone or email the code went to
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [extra, setExtra] = useState('') // the other contact detail, for new accounts
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resendIn, setResendIn] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)

  // A new account has no name yet: finish it before showing the dashboard
  const needsProfile = !!customer && !customer.name
  const profileBy: SignInMethod = customer?.signInWith ?? 'phone'

  // Move focus to each step's heading so screen readers hear the change
  useEffect(() => {
    if (step !== 'contact' || needsProfile) heading.current?.focus()
  }, [step, needsProfile])

  useEffect(() => {
    if (resendIn <= 0) return
    const t = window.setTimeout(() => setResendIn((s) => s - 1), 1000)
    return () => window.clearTimeout(t)
  }, [resendIn])

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault()
    setError(null)
    let value: string
    if (method === 'phone') {
      const n = normalizeKePhone(contact)
      if (!n) return setError('Enter a Kenyan mobile number, e.g. 0712 345 678.')
      value = n
    } else {
      value = contact.trim().toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return setError('Enter a valid email address.')
    }
    setBusy(true)
    const res = await sendSignInCode(method, value)
    setBusy(false)
    if (!res.ok) return setError(res.message)
    setTarget(value)
    setCode('')
    setResendIn(RESEND_AFTER)
    setStep('code')
  }

  const verify = async (value = code) => {
    if (value.length < 6) return setError('Enter all 6 digits.')
    setError(null)
    setBusy(true)
    const res = await verifySignInCode(method, target, value)
    setBusy(false)
    if (!res.ok) {
      setCode('')
      return setError(res.message)
    }
    signedIn(res.customer) // a new account (no name yet) moves on to the profile form
  }

  const finishProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (name.trim().length < 2) return setError('Enter your name.')
    const patch: { phone?: string; email?: string } = {}
    if (!customer) return
    if (profileBy === 'email') {
      const n = normalizeKePhone(extra)
      if (!n) return setError('Add a Kenyan mobile number so the driver can reach you.')
      patch.phone = n
    } else if (extra.trim()) {
      const em = extra.trim().toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return setError('That email doesn’t look right — fix it or leave it empty.')
      patch.email = em
    }
    setBusy(true)
    await update({ ...customer, ...patch, name: name.trim() })
    setBusy(false)
  }

  const shownTarget = method === 'phone' ? prettyKePhone(target) : target

  return (
    <div className="grid min-h-[calc(100svh-120px)] grid-cols-[minmax(0,1fr)_minmax(0,1fr)] max-lg:grid-cols-1">
      {/* Poster side */}
      <section
        aria-hidden="true"
        className="relative flex flex-col justify-between overflow-hidden bg-cobalt p-[clamp(20px,4vw,56px)] text-paper max-lg:min-h-0 max-lg:gap-8 max-lg:py-10"
      >
        <p className="label-mono text-paper/75">Laundry Hub · members</p>
        <p className="font-sans text-[clamp(4.5rem,13vw,12rem)] leading-[0.86] font-extrabold tracking-[-0.065em] lowercase max-lg:text-[clamp(3.6rem,17vw,7rem)]">
          your
          <br />
          <span className="text-sky">hub.</span>
        </p>
        <ul className="grid gap-3 font-mono text-[13px] uppercase max-lg:hidden">
          <li className="border-t border-paper/35 pt-3">01 · Track every order live</li>
          <li className="border-t border-paper/35 pt-3">02 · Pay balances in one tap</li>
          <li className="border-t border-paper/35 pt-3">03 · Saved addresses, faster rebooking</li>
        </ul>
      </section>

      {/* Form side */}
      <section className="flex items-center justify-center bg-paper px-[clamp(16px,5vw,72px)] py-12" aria-live="polite">
        <div className="w-full max-w-[440px]">
          {!needsProfile && step === 'contact' && (
            <form onSubmit={send} noValidate>
              <p className="label-mono text-ink/60">Sign in or create an account</p>
              <h1 className="mt-3 font-display text-[clamp(3.2rem,7vw,5rem)] leading-[0.85] text-cobalt uppercase">Sign in</h1>
              <p className="mt-4 text-[15px] leading-relaxed text-ink/75">
                No passwords. We’ll send you a 6-digit code. New here? The same code creates your account.
              </p>

              <div className="mt-8 grid grid-cols-2 border border-ink" role="radiogroup" aria-label="Sign in with">
                {(
                  [
                    ['phone', 'Phone', Smartphone],
                    ['email', 'Email', Mail],
                  ] as const
                ).map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={method === id}
                    onClick={() => {
                      setMethod(id)
                      setContact('')
                      setError(null)
                    }}
                    className={cn(
                      'flex h-11 items-center justify-center gap-2 font-mono text-xs uppercase transition-colors',
                      method === id ? 'bg-ink text-paper' : 'hover:bg-ink/5'
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" /> {label}
                  </button>
                ))}
              </div>

              <label htmlFor="contact" className="label-mono mt-8 block">
                {method === 'phone' ? 'Mobile number' : 'Email'}
              </label>
              <input
                id="contact"
                key={method}
                type={method === 'phone' ? 'tel' : 'email'}
                inputMode={method === 'phone' ? 'tel' : 'email'}
                autoComplete={method === 'phone' ? 'tel' : 'email'}
                placeholder={method === 'phone' ? '0712 345 678' : 'you@example.com'}
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                aria-invalid={!!error || undefined}
                aria-describedby={error ? 'signin-error' : undefined}
                className={inputCls}
              />

              {error && (
                <p id="signin-error" role="alert" className="mt-3 text-sm font-medium text-red-700">
                  {error}
                </p>
              )}

              <Button type="submit" size="lg" className="mt-8 w-full" disabled={busy} data-magnetic>
                {busy ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
                {busy ? 'Sending code…' : 'Continue'}
                {!busy && <ArrowRight aria-hidden="true" />}
              </Button>

              <div className="mt-10 flex items-center gap-4 text-ink/40" aria-hidden="true">
                <span className="h-px flex-1 bg-line" />
                <span className="label-mono">or</span>
                <span className="h-px flex-1 bg-line" />
              </div>
              <p className="mt-6 text-center text-[15px]">
                Just need a pickup?{' '}
                <Link href="/book" className="font-medium text-cobalt underline underline-offset-4">
                  Book without an account
                </Link>
              </p>
            </form>
          )}

          {!needsProfile && step === 'code' && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                verify()
              }}
              noValidate
            >
              <button
                type="button"
                onClick={() => {
                  setStep('contact')
                  setError(null)
                }}
                className="label-mono inline-flex items-center gap-2 text-ink/60 hover:text-cobalt"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" /> Back
              </button>
              <h1 ref={heading} tabIndex={-1} className="mt-6 font-display text-[clamp(3.2rem,7vw,5rem)] leading-[0.85] text-cobalt uppercase outline-none">
                Enter code
              </h1>
              <p className="mt-4 text-[15px] leading-relaxed text-ink/75">
                Sent to <span className="font-semibold text-ink">{shownTarget}</span>.{' '}
                <button
                  type="button"
                  onClick={() => {
                    setStep('contact')
                    setError(null)
                  }}
                  className="font-medium text-cobalt underline underline-offset-4"
                >
                  Change
                </button>
              </p>

              <div className="mt-8">
                <OtpInput value={code} onChange={setCode} onComplete={(v) => verify(v)} invalid={!!error} disabled={busy} />
              </div>

              {error && (
                <p role="alert" className="mt-3 text-sm font-medium text-red-700">
                  {error}
                </p>
              )}
              {DEMO && (
                <p className="label-mono mt-4 inline-block bg-ink px-3 py-2 text-paper">Demo · use code {DEMO_CODE}</p>
              )}

              <Button type="submit" size="lg" className="mt-8 w-full" disabled={busy || code.length < 6} data-magnetic>
                {busy ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
                {busy ? 'Checking…' : 'Sign in'}
              </Button>

              <p className="mt-6 text-center text-[15px] text-ink/70">
                Didn’t get it?{' '}
                {resendIn > 0 ? (
                  <span className="font-mono text-sm">Resend in {resendIn}s</span>
                ) : (
                  <button type="button" onClick={() => send()} className="font-medium text-cobalt underline underline-offset-4">
                    Send a new code
                  </button>
                )}
              </p>
            </form>
          )}

          {needsProfile && (
            <form onSubmit={finishProfile} noValidate>
              <p className="label-mono text-ink/60">Account created</p>
              <h1 ref={heading} tabIndex={-1} className="mt-3 font-display text-[clamp(3.2rem,7vw,5rem)] leading-[0.85] text-cobalt uppercase outline-none">
                Karibu!
              </h1>
              <p className="mt-4 text-[15px] leading-relaxed text-ink/75">One last thing — what should our drivers call you?</p>

              <label htmlFor="name" className="label-mono mt-8 block">
                Your name
              </label>
              <input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />

              <label htmlFor="extra" className="label-mono mt-8 block">
                {profileBy === 'email' ? 'Mobile number (for the driver)' : 'Email for receipts (optional)'}
              </label>
              <input
                id="extra"
                type={profileBy === 'email' ? 'tel' : 'email'}
                inputMode={profileBy === 'email' ? 'tel' : 'email'}
                autoComplete={profileBy === 'email' ? 'tel' : 'email'}
                placeholder={profileBy === 'email' ? '0712 345 678' : 'you@example.com'}
                value={extra}
                onChange={(e) => setExtra(e.target.value)}
                className={inputCls}
              />

              {error && (
                <p role="alert" className="mt-3 text-sm font-medium text-red-700">
                  {error}
                </p>
              )}

              <Button type="submit" size="lg" className="mt-8 w-full" disabled={busy} data-magnetic>
                {busy ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
                Go to my account <ArrowRight aria-hidden="true" />
              </Button>
            </form>
          )}
        </div>
      </section>
    </div>
  )
}
