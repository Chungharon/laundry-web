'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Briefcase, House, Loader2, LogOut, MapPin, Plus, Trash2 } from 'lucide-react'
import SiteBar from '@/components/SiteBar'
import SiteFooter from '@/components/SiteFooter'
import { Button } from '@/components/ui/button'
import { getService, ksh } from '@/data/services'
import { site } from '@/data/site'
import { DEMO, STATUS_STEPS, changePassword, changePhone, listCustomerOrders, type Customer, type Order, type SavedAddress } from '@/lib/backend'
import { firstName, useAuth } from '@/lib/auth'
import { normalizeKePhone, prettyKePhone } from '@/lib/phone'
import { cn } from '@/lib/utils'
import SignIn from './SignIn'

const inputCls =
  'w-full border-0 border-b-2 border-ink bg-transparent px-0 py-3 text-lg outline-none placeholder:text-ink/35 focus:border-cobalt'

/** Only same-site paths, so ?next= can't send people elsewhere. */
function safeNext(): string | null {
  const next = new URLSearchParams(window.location.search).get('next')
  return next && next.startsWith('/') && !next.startsWith('//') ? next : null
}

export default function AccountView() {
  const { customer, ready } = useAuth()
  const router = useRouter()
  const complete = !!customer

  // Coming from a "Sign in" link elsewhere (e.g. /account?next=/book): go back there once signed in
  useEffect(() => {
    if (!complete) return
    const next = safeNext()
    if (next) router.replace(next)
  }, [complete, router])

  return (
    <main className="min-h-svh bg-paper">
      <div className="p-6 pb-0 max-sm:p-4 max-sm:pb-0">
        <SiteBar />
      </div>
      {!ready ? (
        <div className="grid min-h-[60svh] place-items-center" role="status">
          <Loader2 className="size-6 animate-spin text-cobalt" aria-hidden="true" />
          <span className="sr-only">Loading your account…</span>
        </div>
      ) : complete ? (
        <Dashboard customer={customer} />
      ) : (
        <div className="p-6 max-sm:px-0 max-sm:pt-4 max-sm:pb-0">
          <SignIn />
        </div>
      )}
      <SiteFooter />
    </main>
  )
}

// ---------------------------------------------------------------------------

const TABS = [
  { id: 'orders', label: 'Orders' },
  { id: 'addresses', label: 'Addresses' },
  { id: 'profile', label: 'Profile' },
] as const
type Tab = (typeof TABS)[number]['id']

function balanceDue(o: Order) {
  if (!o.finalTotal || o.balancePaid) return 0
  return Math.max(0, o.finalTotal - o.quote.deposit)
}

function Dashboard({ customer }: { customer: Customer }) {
  const { signOut } = useAuth()
  const [tab, setTab] = useState<Tab>('orders')
  const [orders, setOrders] = useState<Order[] | null>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    listCustomerOrders(customer).then(setOrders)
  }, [customer])

  const active = orders?.find((o) => o.status !== 'delivered')
  const since = new Date(customer.createdAt).toLocaleDateString('en-KE', { month: 'long', year: 'numeric' })

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!dir) return
    e.preventDefault()
    const next = (i + dir + TABS.length) % TABS.length
    setTab(TABS[next].id)
    tabRefs.current[next]?.focus()
  }

  return (
    <div className="px-[clamp(16px,4vw,56px)] pb-[clamp(56px,8vw,110px)]">
      {/* Greeting */}
      <section className="flex flex-wrap items-end justify-between gap-6 pt-[clamp(36px,6vw,80px)] pb-8">
        <div>
          <p className="label-mono text-ink/60">
            Your account · member since {since}
          </p>
          <h1 className="mt-3 font-display text-[clamp(3.6rem,10vw,9rem)] leading-[0.85] text-cobalt uppercase">
            Habari, {firstName(customer)}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {DEMO && <span className="label-mono bg-ink px-3 py-2 text-paper">Demo orders</span>}
          <Button variant="outlineInk" size="sm" onClick={() => signOut()}>
            <LogOut aria-hidden="true" /> Sign out
          </Button>
        </div>
      </section>

      {/* The order in progress, if there is one */}
      {active && (
        <section aria-label="Order in progress" className="mb-10 grid grid-cols-[1fr_auto] items-center gap-6 bg-cobalt p-[clamp(20px,3vw,36px)] text-paper max-sm:grid-cols-1">
          <div>
            <p className="label-mono text-paper/75">In progress · {active.id}</p>
            <p className="mt-2 text-[clamp(1.6rem,3.4vw,2.6rem)] leading-tight font-extrabold tracking-[-0.04em] lowercase">
              {!active.depositPaid
                ? 'waiting for your deposit'
                : balanceDue(active) > 0
                  ? `weighed — ${ksh(balanceDue(active))} balance due`
                  : STATUS_STEPS.find((s) => s.id === active.status)?.label.toLowerCase()}
            </p>
          </div>
          <Button asChild variant="paper" size="lg" data-magnetic>
            <Link href={`/order/${active.id}`}>
              {balanceDue(active) > 0 ? 'Pay balance' : 'Track order'} <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </section>
      )}

      {/* Tabs */}
      <div role="tablist" aria-label="Account sections" className="grid grid-cols-3 border-y border-ink">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[i] = el
            }}
            id={`tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => onTabKey(e, i)}
            className={cn(
              'relative py-4 text-left font-mono text-xs uppercase transition-colors max-sm:text-[11px]',
              tab === t.id ? 'text-cobalt' : 'text-ink/50 hover:text-ink'
            )}
          >
            <span className="mr-2">{String(i + 1).padStart(2, '0')}</span>
            {t.label}
            {t.id === 'orders' && orders && orders.length > 0 && <span className="ml-1">({orders.length})</span>}
            <span
              aria-hidden="true"
              className={cn('absolute right-0 bottom-[-1px] left-0 h-[3px]', tab === t.id ? 'bg-cobalt' : 'bg-transparent')}
            />
          </button>
        ))}
      </div>

      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0} className="pt-8 outline-none">
        {tab === 'orders' && <OrdersPanel orders={orders} />}
        {tab === 'addresses' && <AddressesPanel customer={customer} />}
        {tab === 'profile' && <ProfilePanel customer={customer} />}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------

function OrdersPanel({ orders }: { orders: Order[] | null }) {
  if (!orders) return <Loader2 className="size-5 animate-spin text-cobalt" aria-label="Loading orders" />
  if (orders.length === 0)
    return (
      <div className="border border-dashed border-ink/40 p-[clamp(28px,5vw,56px)] text-center">
        <p className="text-2xl font-extrabold tracking-[-0.03em] lowercase">no orders yet</p>
        <p className="mx-auto mt-2 max-w-[40ch] text-ink/70">Book your first pickup and it shows up here, with live tracking.</p>
        <Button asChild className="mt-6" data-magnetic>
          <Link href="/book">{site.cta}</Link>
        </Button>
      </div>
    )

  return (
    <ul className="border-t border-ink">
      {orders.map((o) => {
        const due = balanceDue(o)
        const status = !o.depositPaid ? 'Awaiting deposit' : due > 0 ? 'Balance due' : STATUS_STEPS.find((s) => s.id === o.status)?.label
        const services = o.lines.map((l) => getService(l.slug)?.name).filter(Boolean).join(', ')
        const date = new Date(o.createdAt).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })
        return (
          <li key={o.id} className="border-b border-line">
            <Link
              href={`/order/${o.id}`}
              className="group grid grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)_auto_auto] items-center gap-6 py-5 transition-colors hover:bg-ink/[0.03] max-md:grid-cols-[1fr_auto] max-md:gap-x-4 max-md:gap-y-2"
              data-cursor="Track"
            >
              <span>
                <span className="block font-mono text-sm font-medium">{o.id}</span>
                <span className="label-mono text-ink/55">{date}</span>
              </span>
              <span className="truncate text-[15px] max-md:order-3 max-md:col-span-2">{services}</span>
              <span
                className={cn(
                  'justify-self-start px-2.5 py-1 font-mono text-[11px] uppercase max-md:order-2 max-md:justify-self-end',
                  o.status === 'delivered'
                    ? 'bg-ink/10 text-ink/70'
                    : due > 0 || !o.depositPaid
                      ? 'bg-cobalt text-paper'
                      : 'border border-cobalt text-cobalt'
                )}
              >
                {status}
              </span>
              <span className="flex items-center gap-3 text-right font-mono text-sm max-md:order-4 max-md:col-span-2 max-md:justify-between">
                {due > 0 ? `${ksh(due)} due` : ksh(o.finalTotal ?? o.quote.total)}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

// ---------------------------------------------------------------------------

const LABELS = [
  { id: 'Home', Icon: House },
  { id: 'Work', Icon: Briefcase },
  { id: 'Other', Icon: MapPin },
] as const

function labelIcon(label: string) {
  return LABELS.find((l) => l.id === label)?.Icon ?? MapPin
}

function AddressesPanel({ customer }: { customer: Customer }) {
  const { update } = useAuth()
  const [adding, setAdding] = useState(customer.addresses.length === 0)
  const [label, setLabel] = useState('Home')
  const [area, setArea] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!area) return setError('Choose the area.')
    if (address.trim().length < 6) return setError('Enter the address (building, street, house number).')
    const a: SavedAddress = {
      id: 'adr_' + Math.random().toString(36).slice(2, 8),
      label,
      area,
      address: address.trim(),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    }
    const failed = await update({ ...customer, addresses: [...customer.addresses, a] })
    if (failed) return setError(failed.message)
    setAdding(false)
    setArea('')
    setAddress('')
    setNotes('')
    setError(null)
  }
  const remove = async (id: string) => {
    const failed = await update({ ...customer, addresses: customer.addresses.filter((a) => a.id !== id) })
    if (failed) setError(failed.message)
  }

  return (
    <div className="grid gap-8">
      {customer.addresses.length > 0 && (
        <ul className="grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {customer.addresses.map((a) => {
            const Icon = labelIcon(a.label)
            return (
              <li key={a.id} className="flex flex-col border border-ink p-5">
                <p className="label-mono flex items-center gap-2 text-cobalt">
                  <Icon className="size-4" aria-hidden="true" /> {a.label}
                </p>
                <p className="mt-4 text-xl font-extrabold tracking-[-0.03em]">{a.area}</p>
                <p className="mt-1 text-[15px] text-ink/75">{a.address}</p>
                {a.notes && <p className="mt-2 text-sm text-ink/55">{a.notes}</p>}
                <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                  <Link href={`/book?address=${a.id}`} className="label-mono text-cobalt underline underline-offset-4">
                    Book a pickup here
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(a.id)}
                    aria-label={`Remove ${a.label} address in ${a.area}`}
                    className="grid size-9 place-items-center text-ink/55 hover:bg-ink hover:text-paper"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {adding ? (
        <form onSubmit={save} noValidate className="grid max-w-[720px] gap-6 border border-ink p-[clamp(20px,3vw,32px)]">
          <p className="text-2xl font-extrabold tracking-[-0.03em] lowercase">add an address</p>
          <div>
            <p className="label-mono mb-2" id="label-label">Label</p>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="label-label">
              {LABELS.map(({ id, Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={label === id}
                  onClick={() => setLabel(id)}
                  className={cn('inline-flex items-center gap-2 border px-3 py-2 font-mono text-xs uppercase', label === id ? 'border-cobalt bg-cobalt text-paper' : 'border-ink hover:bg-ink/5')}
                >
                  <Icon className="size-3.5" aria-hidden="true" /> {id}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="label-mono mb-2" id="area-label">Area</p>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="area-label">
              {site.areas.map((a) => (
                <button
                  key={a}
                  type="button"
                  role="radio"
                  aria-checked={area === a}
                  onClick={() => setArea(a)}
                  className={cn('border px-3 py-2 font-mono text-xs uppercase', area === a ? 'border-cobalt bg-cobalt text-paper' : 'border-ink hover:bg-ink/5')}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="adr" className="label-mono">Address</label>
            <input id="adr" autoComplete="street-address" placeholder="Building, street, house / apt number" value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="adr-notes" className="label-mono">Notes for the driver (optional)</label>
            <input id="adr-notes" placeholder="Gate code, landmark, call on arrival…" value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} />
          </div>
          {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" data-magnetic>Save address</Button>
            {customer.addresses.length > 0 && (
              <Button type="button" variant="outlineInk" onClick={() => setAdding(false)}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="flex w-fit items-center gap-2 border border-dashed border-ink px-5 py-4 font-mono text-xs uppercase hover:border-cobalt hover:text-cobalt"
        >
          <Plus className="size-4" aria-hidden="true" /> Add an address
        </button>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------

function ProfilePanel({ customer }: { customer: Customer }) {
  return (
    <div className="grid max-w-[720px] gap-12">
      <NameForm customer={customer} />
      <PhoneForm customer={customer} />
      <PasswordForm />
      <div>
        <SignOutButton />
      </div>
    </div>
  )
}

function SignOutButton() {
  const { signOut } = useAuth()
  return (
    <Button type="button" variant="outlineInk" onClick={() => signOut()}>
      <LogOut aria-hidden="true" /> Sign out
    </Button>
  )
}

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-ink pt-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-[-0.03em] lowercase">{title}</h2>
        {note && <p className="mt-1 text-sm text-ink/60">{note}</p>}
      </div>
      {children}
    </section>
  )
}

function Status({ state, error }: { state: 'idle' | 'saving' | 'saved'; error: string | null }) {
  return (
    <>
      {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
      <span role="status" className="label-mono text-cobalt">{state === 'saved' ? 'Saved ✓' : ''}</span>
    </>
  )
}

function NameForm({ customer }: { customer: Customer }) {
  const { update } = useAuth()
  const [name, setName] = useState(customer.name)
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [error, setError] = useState<string | null>(null)

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (name.trim().length < 2) return setError('Enter your name.')
    setState('saving')
    const failed = await update({ ...customer, name: name.trim() })
    if (failed) {
      setState('idle')
      return setError(failed.fields.name ?? failed.message)
    }
    setState('saved')
  }

  return (
    <Section title="your details">
      <form onSubmit={save} noValidate className="grid gap-6">
        <div>
          <label htmlFor="p-name" className="label-mono">Name</label>
          <input id="p-name" autoComplete="name" value={name} onChange={(e) => { setName(e.target.value); setState('idle') }} className={inputCls} />
        </div>
        <div>
          <label htmlFor="p-email" className="label-mono">Email · sign-in</label>
          <input id="p-email" type="email" value={customer.email} readOnly aria-describedby="p-email-note" className={cn(inputCls, 'border-ink/30 text-ink/60')} />
          <p id="p-email-note" className="mt-2 text-sm text-ink/55">Your email is your sign-in and can’t be changed. To use a different one, create a new account.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={state === 'saving'} data-magnetic>
            {state === 'saving' && <Loader2 className="animate-spin" aria-hidden="true" />}
            Save changes
          </Button>
          <Status state={state} error={error} />
        </div>
      </form>
    </Section>
  )
}

function PhoneForm({ customer }: { customer: Customer }) {
  const { signedIn } = useAuth()
  const [phone, setPhone] = useState(customer.phone ? prettyKePhone(customer.phone) : '')
  const [password, setPassword] = useState('')
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [fields, setFields] = useState<Record<string, string>>({})
  const changed = (customer.phone ?? '') !== (normalizeKePhone(phone) ?? '')

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setFields({})
    const n = normalizeKePhone(phone)
    if (!n) return setFields({ phone: 'Enter a Kenyan mobile number, e.g. 0712 345 678.' })
    if (!password) return setFields({ currentPassword: 'Enter your password to confirm.' })
    setState('saving')
    const res = await changePhone(n, password)
    if (!res.ok) {
      setState('idle')
      setFields(res.fields)
      return setError(Object.keys(res.fields).length ? null : res.message)
    }
    signedIn(res.customer)
    setPassword('')
    setState('saved')
  }

  return (
    <Section title="mobile number" note="Our driver calls this number, and M-Pesa requests go to it. We email you whenever it changes.">
      <form onSubmit={save} noValidate className="grid gap-6">
        <div>
          <label htmlFor="p-phone" className="label-mono">Mobile number</label>
          <input id="p-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0712 345 678" value={phone} onChange={(e) => { setPhone(e.target.value); setState('idle') }} aria-invalid={!!fields.phone || undefined} className={inputCls} />
          {fields.phone && <p role="alert" className="mt-2 text-sm font-medium text-red-700">{fields.phone}</p>}
        </div>
        {changed && (
          <div>
            <label htmlFor="p-phone-pw" className="label-mono">Your password, to confirm</label>
            <input id="p-phone-pw" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!fields.currentPassword || undefined} className={inputCls} />
            {fields.currentPassword && <p role="alert" className="mt-2 text-sm font-medium text-red-700">{fields.currentPassword}</p>}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={state === 'saving' || !changed} data-magnetic>
            {state === 'saving' && <Loader2 className="animate-spin" aria-hidden="true" />}
            Save number
          </Button>
          <Status state={state} error={error} />
        </div>
      </form>
    </Section>
  )
}

function PasswordForm() {
  const { signedIn } = useAuth()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [fields, setFields] = useState<Record<string, string>>({})

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setFields({})
    if (!current) return setFields({ currentPassword: 'Enter your current password.' })
    if (next.length < 10) return setFields({ newPassword: 'Use at least 10 characters.' })
    setState('saving')
    const res = await changePassword(current, next)
    if (!res.ok) {
      setState('idle')
      setFields(res.fields)
      return setError(Object.keys(res.fields).length ? null : res.message)
    }
    signedIn(res.customer)
    setCurrent('')
    setNext('')
    setState('saved')
  }

  return (
    <Section title="password" note="Changing it signs you out on every other device.">
      <form onSubmit={save} noValidate className="grid gap-6">
        <div>
          <label htmlFor="p-current" className="label-mono">Current password</label>
          <input id="p-current" type="password" autoComplete="current-password" value={current} onChange={(e) => { setCurrent(e.target.value); setState('idle') }} aria-invalid={!!fields.currentPassword || undefined} className={inputCls} />
          {fields.currentPassword && <p role="alert" className="mt-2 text-sm font-medium text-red-700">{fields.currentPassword}</p>}
        </div>
        <div>
          <label htmlFor="p-new" className="label-mono">New password</label>
          <input id="p-new" type="password" autoComplete="new-password" value={next} onChange={(e) => { setNext(e.target.value); setState('idle') }} aria-invalid={!!fields.newPassword || undefined} aria-describedby="p-new-hint" className={inputCls} />
          {fields.newPassword ? (
            <p role="alert" className="mt-2 text-sm font-medium text-red-700">{fields.newPassword}</p>
          ) : (
            <p id="p-new-hint" className="mt-2 text-sm text-ink/55">At least 10 characters. A few words in a row works well.</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={state === 'saving'} data-magnetic>
            {state === 'saving' && <Loader2 className="animate-spin" aria-hidden="true" />}
            Change password
          </Button>
          <Status state={state} error={error} />
        </div>
      </form>
    </Section>
  )
}
