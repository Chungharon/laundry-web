'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  confirmPasswordReset,
  requestPasswordReset,
  resendCode,
  signIn,
  signUp,
  verifySignUp,
  type CodeSent,
  type Failure,
} from '@/lib/backend'
import { useAuth } from '@/lib/auth'
import { normalizeKePhone } from '@/lib/phone'
import { cn } from '@/lib/utils'
import OtpInput from './OtpInput'

const inputCls =
  'w-full border-0 border-b-2 border-ink bg-transparent px-0 py-3 text-xl outline-none placeholder:text-ink/35 focus:border-cobalt aria-[invalid]:border-red-600'
const MIN_PASSWORD = 10
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Mode = 'signin' | 'signup' | 'forgot'
type Step = 'form' | 'code'

/**
 * Email + password accounts. Create account: details, then the code we email, then
 * you're in. The password is sent along with the code, so nobody can claim an email
 * address they don't own. Forgot password: email, then code + a new password.
 */
export default function SignIn() {
  const { signedIn } = useAuth()
  const [mode, setMode] = useState<Mode>('signin')
  const [step, setStep] = useState<Step>('form')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [challenge, setChallenge] = useState<CodeSent | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fields, setFields] = useState<Record<string, string>>({})
  const [notice, setNotice] = useState<string | null>(null)
  const [resendIn, setResendIn] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)

  // Move focus to each screen's heading so screen readers hear the change
  useEffect(() => {
    if (step === 'code' || notice) heading.current?.focus()
  }, [step, notice])

  useEffect(() => {
    if (resendIn <= 0) return
    const t = window.setTimeout(() => setResendIn((s) => s - 1), 1000)
    return () => window.clearTimeout(t)
  }, [resendIn])

  const reset = (next: Mode) => {
    setMode(next)
    setStep('form')
    setPassword('')
    setCode('')
    setChallenge(null)
    setError(null)
    setFields({})
    setNotice(null)
  }

  const fail = (res: Failure) => {
    setError(res.message)
    setFields(res.fields)
    if (res.reason === 'cooldown' && res.retryAfter) setResendIn(res.retryAfter)
  }

  const codeSent = (c: CodeSent) => {
    setChallenge(c)
    setCode('')
    setResendIn(c.resendAfter)
    setStep('code')
  }

  // ---- Sign in ----
  const submitSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)
    const em = email.trim().toLowerCase()
    if (!EMAIL_RE.test(em)) return setError('Enter the email you signed up with.')
    if (!password) return setError('Enter your password.')
    setBusy(true)
    const res = await signIn(em, password)
    setBusy(false)
    if (!res.ok) return fail(res)
    signedIn(res.customer)
  }

  // ---- Create account ----
  const submitSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setFields({})
    const em = email.trim().toLowerCase()
    const problems: Record<string, string> = {}
    if (name.trim().length < 2) problems.name = 'Enter your name.'
    if (!EMAIL_RE.test(em)) problems.email = 'Enter a valid email address.'
    if (phone.trim() && !normalizeKePhone(phone)) problems.phone = 'Enter a Kenyan mobile number, e.g. 0712 345 678.'
    if (password.length < MIN_PASSWORD) problems.password = `Use at least ${MIN_PASSWORD} characters.`
    if (Object.keys(problems).length) return setFields(problems)
    setBusy(true)
    const res = await signUp({ name: name.trim(), email: em, ...(phone.trim() ? { phone: phone.trim() } : {}) })
    setBusy(false)
    if (!res.ok) return fail(res)
    codeSent(res)
  }

  const submitSignUpCode = async (value = code) => {
    if (value.length < 6 || !challenge) return setError('Enter all 6 digits.')
    setError(null)
    setBusy(true)
    const res = await verifySignUp({ challengeId: challenge.challengeId, code: value, password })
    setBusy(false)
    if (!res.ok) {
      // A weak password is fixed on the first screen, not here.
      if (res.fields.password) {
        setStep('form')
        return fail(res)
      }
      setCode('')
      return fail(res)
    }
    signedIn(res.customer)
  }

  // ---- Forgot password ----
  const submitForgot = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const em = email.trim().toLowerCase()
    if (!EMAIL_RE.test(em)) return setError('Enter a valid email address.')
    setBusy(true)
    const res = await requestPasswordReset(em)
    setBusy(false)
    if (!res.ok) return fail(res)
    codeSent(res)
  }

  const submitReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setFields({})
    if (code.length < 6 || !challenge) return setError('Enter all 6 digits.')
    if (password.length < MIN_PASSWORD) return setFields({ newPassword: `Use at least ${MIN_PASSWORD} characters.` })
    setBusy(true)
    const res = await confirmPasswordReset({ challengeId: challenge.challengeId, code, newPassword: password })
    setBusy(false)
    if (!res.ok) {
      if (res.fields.code) setCode('')
      return fail(res)
    }
    reset('signin')
    setNotice('Password changed. Sign in with your new password.')
  }

  const resend = async () => {
    if (!challenge) return
    setError(null)
    setBusy(true)
    const res = await resendCode(challenge.challengeId)
    setBusy(false)
    if (!res.ok) return fail(res)
    setChallenge(res)
    setCode('')
    setResendIn(res.resendAfter)
  }

  const onCode = mode !== 'signin' && step === 'code'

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
          {/* ---------------- Sign in ---------------- */}
          {mode === 'signin' && (
            <form onSubmit={submitSignIn} noValidate>
              <p className="label-mono text-ink/60">Welcome back</p>
              <h1 ref={heading} tabIndex={-1} className="mt-3 font-display text-[clamp(3.2rem,7vw,5rem)] leading-[0.85] text-cobalt uppercase outline-none">
                Sign in
              </h1>
              {notice && (
                <p role="status" className="mt-4 border border-cobalt bg-cobalt/5 px-4 py-3 text-[15px] text-ink">
                  {notice}
                </p>
              )}

              <Field label="Email" id="email" error={undefined}>
                <input
                  id="email"
                  type="email"
                  inputMode="email"
                  autoComplete="username"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={!!error || undefined}
                  aria-describedby={error ? 'form-error' : undefined}
                  className={inputCls}
                />
              </Field>
              <PasswordField id="password" label="Password" value={password} onChange={setPassword} autoComplete="current-password" invalid={!!error} />

              <p className="mt-3 text-right text-[15px]">
                <button type="button" onClick={() => reset('forgot')} className="font-medium text-cobalt underline underline-offset-4">
                  Forgot password?
                </button>
              </p>

              <FormError id="form-error" message={error} />
              <Submit busy={busy} busyLabel="Signing in…" label="Sign in" />

              <p className="mt-8 text-center text-[15px]">
                New here?{' '}
                <button type="button" onClick={() => reset('signup')} className="font-medium text-cobalt underline underline-offset-4">
                  Create an account
                </button>
              </p>
              <p className="mt-3 text-center text-[15px]">
                Just need a pickup?{' '}
                <Link href="/book" className="font-medium text-cobalt underline underline-offset-4">
                  Book without an account
                </Link>
              </p>
            </form>
          )}

          {/* ---------------- Create account ---------------- */}
          {mode === 'signup' && step === 'form' && (
            <form onSubmit={submitSignUp} noValidate>
              <p className="label-mono text-ink/60">Step 1 of 2</p>
              <h1 className="mt-3 font-display text-[clamp(3.2rem,7vw,5rem)] leading-[0.85] text-cobalt uppercase">Create account</h1>
              <p className="mt-4 text-[15px] leading-relaxed text-ink/75">
                We’ll email you a 6-digit code to confirm your address. Your email is your sign-in and can’t be changed later.
              </p>

              <Field label="Your name" id="name" error={fields.name}>
                <input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!fields.name || undefined} aria-describedby={fields.name ? 'name-error' : undefined} className={inputCls} />
              </Field>
              <Field label="Email" id="email" error={fields.email}>
                <input id="email" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!fields.email || undefined} aria-describedby={fields.email ? 'email-error' : undefined} className={inputCls} />
              </Field>
              <Field label="Mobile number (optional)" id="phone" error={fields.phone}>
                <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0712 345 678" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={!!fields.phone || undefined} aria-describedby={fields.phone ? 'phone-error' : undefined} className={inputCls} />
              </Field>
              <PasswordField id="new-password" label="Password" value={password} onChange={setPassword} autoComplete="new-password" error={fields.password} hint={`At least ${MIN_PASSWORD} characters. A few words in a row works well.`} />

              <FormError id="form-error" message={error} />
              <Submit busy={busy} busyLabel="Sending code…" label="Continue" arrow />

              <p className="mt-8 text-center text-[15px]">
                Already have an account?{' '}
                <button type="button" onClick={() => reset('signin')} className="font-medium text-cobalt underline underline-offset-4">
                  Sign in
                </button>
              </p>
            </form>
          )}

          {/* ---------------- Forgot password ---------------- */}
          {mode === 'forgot' && step === 'form' && (
            <form onSubmit={submitForgot} noValidate>
              <button type="button" onClick={() => reset('signin')} className="label-mono inline-flex items-center gap-2 text-ink/60 hover:text-cobalt">
                <ArrowLeft className="size-3.5" aria-hidden="true" /> Back
              </button>
              <h1 className="mt-6 font-display text-[clamp(3.2rem,7vw,5rem)] leading-[0.85] text-cobalt uppercase">Reset password</h1>
              <p className="mt-4 text-[15px] leading-relaxed text-ink/75">Enter your email and we’ll send a code to choose a new password.</p>
              <Field label="Email" id="email" error={undefined}>
                <input id="email" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error || undefined} aria-describedby={error ? 'form-error' : undefined} className={inputCls} />
              </Field>
              <FormError id="form-error" message={error} />
              <Submit busy={busy} busyLabel="Sending code…" label="Send code" arrow />
            </form>
          )}

          {/* ---------------- The emailed code (sign-up and reset) ---------------- */}
          {onCode && challenge && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (mode === 'signup') submitSignUpCode()
                else submitReset(e)
              }}
              noValidate
            >
              <button type="button" onClick={() => { setStep('form'); setError(null); setFields({}) }} className="label-mono inline-flex items-center gap-2 text-ink/60 hover:text-cobalt">
                <ArrowLeft className="size-3.5" aria-hidden="true" /> Back
              </button>
              <p className="label-mono mt-6 text-ink/60">{mode === 'signup' ? 'Step 2 of 2' : 'Check your email'}</p>
              <h1 ref={heading} tabIndex={-1} className="mt-3 font-display text-[clamp(3.2rem,7vw,5rem)] leading-[0.85] text-cobalt uppercase outline-none">
                Enter code
              </h1>
              <p className="mt-4 text-[15px] leading-relaxed text-ink/75">
                If that address can receive it, a code is on its way to <span className="font-semibold text-ink">{challenge.email}</span>. It works for 10 minutes.
              </p>

              <div className="mt-8">
                <OtpInput
                  value={code}
                  onChange={setCode}
                  onComplete={mode === 'signup' ? (v) => submitSignUpCode(v) : undefined}
                  invalid={!!fields.code || !!error}
                  disabled={busy}
                />
              </div>

              {mode === 'forgot' && (
                <PasswordField id="reset-password" label="New password" value={password} onChange={setPassword} autoComplete="new-password" error={fields.newPassword} hint={`At least ${MIN_PASSWORD} characters.`} />
              )}

              <FormError id="form-error" message={error} />
              <Submit
                busy={busy}
                busyLabel="Checking…"
                label={mode === 'signup' ? 'Create my account' : 'Set new password'}
                disabled={code.length < 6}
              />

              <p className="mt-6 text-center text-[15px] text-ink/70">
                Didn’t get it? Check spam, or{' '}
                {resendIn > 0 ? (
                  <span className="font-mono text-sm">resend in {resendIn}s</span>
                ) : (
                  <button type="button" onClick={resend} disabled={busy} className="font-medium text-cobalt underline underline-offset-4">
                    send a new code
                  </button>
                )}
              </p>
            </form>
          )}
        </div>
      </section>
    </div>
  )
}

// ---------------------------------------------------------------------------

function Field({ label, id, error, children }: { label: string; id: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="mt-7 first-of-type:mt-8">
      <label htmlFor={id} className="label-mono block">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  error,
  hint,
  invalid,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  autoComplete: string
  error?: string
  hint?: string
  invalid?: boolean
}) {
  const [shown, setShown] = useState(false)
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return (
    <Field label={label} id={id} error={error}>
      <div className="relative">
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error || invalid || undefined}
          aria-describedby={describedBy}
          className={cn(inputCls, 'pr-12')}
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? 'Hide password' : 'Show password'}
          aria-pressed={shown}
          className="absolute top-1/2 right-0 grid size-10 -translate-y-1/2 place-items-center text-ink/60 hover:text-cobalt"
        >
          {shown ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
        </button>
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-2 text-sm text-ink/60">
          {hint}
        </p>
      )}
    </Field>
  )
}

function FormError({ id, message }: { id: string; message: string | null }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="mt-4 text-sm font-medium text-red-700">
      {message}
    </p>
  )
}

function Submit({ busy, busyLabel, label, arrow, disabled }: { busy: boolean; busyLabel: string; label: string; arrow?: boolean; disabled?: boolean }) {
  return (
    <Button type="submit" size="lg" className="mt-8 w-full" disabled={busy || disabled} data-magnetic>
      {busy ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
      {busy ? busyLabel : label}
      {!busy && arrow && <ArrowRight aria-hidden="true" />}
    </Button>
  )
}
