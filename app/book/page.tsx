'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, CreditCard, Loader2, Minus, Plus, Smartphone, X } from 'lucide-react'
import SiteBar from '@/components/SiteBar'
import ServiceIcon from '@/components/ServiceIcon'
import { Button } from '@/components/ui/button'
import { getService, ksh, qtyLabel } from '@/data/services'
import { site } from '@/data/site'
import { createOrder, getAvailableSlots, startCardPayment, startMpesaPayment, DEMO } from '@/lib/backend'
import { useAuth } from '@/lib/auth'
import { useBasket } from '@/lib/basket'
import { normalizeKePhone, prettyKePhone } from '@/lib/phone'
import { lineEstimate, quote } from '@/lib/pricing'
import { cn } from '@/lib/utils'

const STEPS = ['Basket', 'Where', 'When', 'Pay'] as const

function isoDay(offset: number) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function dayLabel(iso: string) {
  const d = new Date(iso + 'T12:00:00')
  return {
    dow: d.toLocaleDateString('en-KE', { weekday: 'short' }),
    day: d.getDate(),
    mon: d.toLocaleDateString('en-KE', { month: 'short' }),
  }
}
function addDays(iso: string, n: number) {
  const d = new Date(iso + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function BookPage() {
  const router = useRouter()
  const { lines, ready, update, remove, clear } = useBasket()
  const [step, setStep] = useState(0)
  const [error, setError] = useState<string | null>(null)

  // Where
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [area, setArea] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  // When
  const [pickupDate, setPickupDate] = useState(isoDay(0))
  const [pickupSlot, setPickupSlot] = useState('')
  const [deliveryDate, setDeliveryDate] = useState(isoDay(1))
  const [deliverySlot, setDeliverySlot] = useState('')
  const [express, setExpress] = useState(false)
  const [pickupSlots, setPickupSlots] = useState<{ slot: string; available: boolean }[]>([])
  const [deliverySlots, setDeliverySlots] = useState<{ slot: string; available: boolean }[]>([])
  // Pay
  const [method, setMethod] = useState<'mpesa' | 'card'>('mpesa')
  const [payPhone, setPayPhone] = useState('')
  const [paying, setPaying] = useState<'idle' | 'creating' | 'awaiting'>('idle')
  // Account (optional): prefill details and offer saved addresses
  const { customer, ready: authReady, update: updateCustomer } = useAuth()
  const [saveAddress, setSaveAddress] = useState(true)
  const prefilled = useRef(false)
  const pickSaved = (a: { area: string; address: string; notes?: string }) => {
    setArea(a.area)
    setAddress(a.address)
    setNotes(a.notes ?? '')
  }
  useEffect(() => {
    if (!customer || prefilled.current) return
    prefilled.current = true
    if (customer.name) setName((n) => n || customer.name)
    if (customer.phone) setPhone((p) => p || prettyKePhone(customer.phone!))
    // /book?address=<id> comes from "Book a pickup here" on the account page
    const wanted = new URLSearchParams(window.location.search).get('address')
    const a = customer.addresses.find((x) => x.id === wanted) ?? customer.addresses[0]
    if (a) pickSaved(a)
  }, [customer])
  const savedMatch = customer?.addresses.find((a) => a.area === area && a.address === address.trim())

  const q = useMemo(() => quote(lines, express), [lines, express])
  const pickupDays = useMemo(() => Array.from({ length: 7 }, (_, i) => isoDay(i)), [])
  const deliveryDays = useMemo(() => Array.from({ length: 5 }, (_, i) => addDays(pickupDate, i + 1)), [pickupDate])

  useEffect(() => {
    getAvailableSlots(pickupDate, area).then(setPickupSlots)
    setPickupSlot('')
    if (deliveryDate <= pickupDate) setDeliveryDate(addDays(pickupDate, 1))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickupDate, area])
  useEffect(() => {
    getAvailableSlots(deliveryDate, area).then(setDeliverySlots)
    setDeliverySlot('')
  }, [deliveryDate, area])

  // Scroll to the top of the form on each step change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setError(null)
  }, [step])

  const validate = (): string | null => {
    if (step === 0 && lines.length === 0) return 'Add at least one service.'
    if (step === 1) {
      if (!name.trim()) return 'Enter your name.'
      if (!normalizeKePhone(phone)) return 'Enter a Kenyan mobile number, e.g. 0712 345 678.'
      if (!area) return 'Choose your area.'
      if (address.trim().length < 6) return 'Enter the pickup address (building, street, house number).'
    }
    if (step === 2) {
      if (!pickupSlot) return 'Choose a pickup time.'
      if (!deliverySlot) return 'Choose a delivery time.'
    }
    return null
  }
  const nextStep = () => {
    const e = validate()
    if (e) return setError(e)
    if (step === 1 && !payPhone) setPayPhone(phone)
    setStep((s) => Math.min(STEPS.length - 1, s + 1))
  }

  const pay = async () => {
    setError(null)
    const mpesaNumber = normalizeKePhone(payPhone || phone)
    if (method === 'mpesa' && !mpesaNumber) return setError('Enter the M-Pesa number to charge.')
    try {
      setPaying('creating')
      const order = await createOrder({
        lines,
        name: name.trim(),
        phone: normalizeKePhone(phone)!,
        area,
        address: address.trim(),
        notes: notes.trim(),
        pickup: { date: pickupDate, slot: pickupSlot },
        delivery: { date: deliveryDate, slot: deliverySlot },
        express,
        quote: q,
        ...(customer ? { customerId: customer.id } : {}),
      })
      if (customer && saveAddress && !savedMatch && area && address.trim()) {
        await updateCustomer({
          ...customer,
          addresses: [
            ...customer.addresses,
            {
              id: 'adr_' + Math.random().toString(36).slice(2, 8),
              label: customer.addresses.length === 0 ? 'Home' : 'Other',
              area,
              address: address.trim(),
              ...(notes.trim() ? { notes: notes.trim() } : {}),
            },
          ],
        })
      }
      setPaying('awaiting')
      const res =
        method === 'mpesa'
          ? await startMpesaPayment(order.id, mpesaNumber!, q.deposit, 'deposit')
          : await startCardPayment(order.id, q.deposit, 'deposit')
      if (!res.ok) {
        setPaying('idle')
        return setError(res.message)
      }
      clear()
      router.push(`/order/${order.id}`)
    } catch (e) {
      console.error(e)
      setPaying('idle')
      setError('Something went wrong. Nothing was charged — please try again.')
    }
  }

  const empty = ready && lines.length === 0

  return (
    <main className="min-h-svh bg-paper p-6 max-sm:p-4">
      <SiteBar />

      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-wrap items-end justify-between gap-4 pt-10 pb-6">
          <h1 className="font-display text-[clamp(3.5rem,10vw,9rem)] leading-[0.85] text-cobalt uppercase">Book a pickup</h1>
          {DEMO && <p className="label-mono bg-ink px-3 py-2 text-paper">Demo mode · no real payments</p>}
        </div>

        {/* Progress */}
        <ol className="grid grid-cols-4 border-y border-ink" aria-label="Booking steps">
          {STEPS.map((label, i) => (
            <li
              key={label}
              aria-current={i === step ? 'step' : undefined}
              className={cn(
                'relative py-3 font-mono text-xs uppercase max-sm:text-[10px]',
                i < step ? 'text-ink' : i === step ? 'text-cobalt' : 'text-ink/40'
              )}
            >
              <span className="mr-2 max-sm:mr-1">{String(i + 1).padStart(2, '0')}</span>
              {label}
              <span
                aria-hidden="true"
                className={cn('absolute right-0 bottom-[-1px] left-0 h-[3px] transition-colors', i <= step ? 'bg-cobalt' : 'bg-transparent')}
              />
            </li>
          ))}
        </ol>

        <div className="grid grid-cols-[1fr_380px] gap-10 pt-8 max-lg:grid-cols-1">
          <section aria-live="polite">
            {empty && step === 0 ? (
              <div className="border border-dashed border-line p-10 text-center">
                <p className="text-lg">Your basket is empty.</p>
                <Button asChild className="mt-5" data-magnetic>
                  <Link href="/#services">Choose a service</Link>
                </Button>
              </div>
            ) : (
              <>
                {step === 0 && (
                  <ul className="border-t border-ink">
                    {lines.map((l) => {
                      const s = getService(l.slug)
                      if (!s) return null
                      return (
                        <li key={l.slug} className="grid grid-cols-[72px_1fr_auto] items-center gap-4 border-b border-line py-4 max-sm:grid-cols-[56px_1fr]">
                          <Link href={`/services/${s.slug}`} className="grid aspect-square place-items-center bg-cobalt text-paper">
                            <ServiceIcon icon={s.icon} className="size-8" strokeWidth={1.5} />
                          </Link>
                          <div>
                            <p className="text-lg font-semibold">{s.name}</p>
                            <p className="label-mono text-ink/60">
                              {s.options.filter((o) => l.options.includes(o.id)).map((o) => o.label).join(' · ') || 'No add-ons'}
                            </p>
                            <div className="mt-2 inline-flex items-center border border-ink">
                              <button
                                type="button"
                                aria-label={`Less ${s.name}`}
                                className="grid size-9 place-items-center hover:bg-ink hover:text-paper"
                                onClick={() => update(l.slug, { qty: Math.max(s.qty.min, l.qty - s.qty.step) })}
                              >
                                <Minus className="size-3.5" />
                              </button>
                              <span className="min-w-20 border-x border-ink text-center font-mono text-sm leading-9">
                                {qtyLabel(s, l.qty)}
                              </span>
                              <button
                                type="button"
                                aria-label={`More ${s.name}`}
                                className="grid size-9 place-items-center hover:bg-ink hover:text-paper"
                                onClick={() => update(l.slug, { qty: Math.min(s.qty.max, l.qty + s.qty.step) })}
                              >
                                <Plus className="size-3.5" />
                              </button>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2 max-sm:col-span-2 max-sm:flex-row max-sm:justify-between">
                            <span className="font-mono">{ksh(lineEstimate(l))}</span>
                            <button type="button" onClick={() => remove(l.slug)} className="label-mono inline-flex items-center gap-1 text-ink/60 hover:text-cobalt">
                              <X className="size-3.5" aria-hidden="true" /> Remove
                            </button>
                          </div>
                        </li>
                      )
                    })}
                    <li className="pt-4">
                      <Link href="/#services" className="label-mono text-cobalt underline underline-offset-4">+ Add another service</Link>
                    </li>
                  </ul>
                )}

                {step === 1 && (
                  <div className="grid grid-cols-2 gap-x-6 gap-y-6 max-sm:grid-cols-1">
                    {authReady && !customer && (
                      <p className="col-span-2 border border-ink/25 px-4 py-3 text-[15px] max-sm:col-span-1">
                        Have an account?{' '}
                        <Link href="/account?next=/book" className="font-medium text-cobalt underline underline-offset-4">
                          Sign in
                        </Link>{' '}
                        to use your saved details — or carry on as a guest.
                      </p>
                    )}
                    {customer && customer.addresses.length > 0 && (
                      <div className="col-span-2 max-sm:col-span-1">
                        <p className="label-mono mb-2" id="saved-label">Saved addresses</p>
                        <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="saved-label">
                          {customer.addresses.map((a) => (
                            <button
                              key={a.id}
                              type="button"
                              role="radio"
                              aria-checked={savedMatch?.id === a.id}
                              onClick={() => pickSaved(a)}
                              className={cn(
                                'border px-3 py-2 text-left',
                                savedMatch?.id === a.id ? 'border-cobalt bg-cobalt text-paper' : 'border-ink hover:bg-ink/5'
                              )}
                            >
                              <span className="block font-mono text-xs uppercase">{a.label} · {a.area}</span>
                              <span className={cn('block max-w-[28ch] truncate text-sm', savedMatch?.id === a.id ? 'text-paper/80' : 'text-ink/60')}>{a.address}</span>
                            </button>
                          ))}
                          <button
                            type="button"
                            role="radio"
                            aria-checked={!savedMatch}
                            onClick={() => pickSaved({ area: '', address: '', notes: '' })}
                            className={cn('border border-dashed px-3 py-2 font-mono text-xs uppercase', !savedMatch ? 'border-cobalt text-cobalt' : 'border-ink hover:bg-ink/5')}
                          >
                            + New address
                          </button>
                        </div>
                      </div>
                    )}
                    <Field label="Your name" id="name">
                      <input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Phone (for the driver)" id="phone">
                      <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0712 345 678" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
                    </Field>
                    <div className="col-span-2 max-sm:col-span-1">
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
                      <p className="mt-2 text-sm text-ink/60">Not listed? We’re growing — message us and we’ll try.</p>
                    </div>
                    <Field label="Pickup address" id="address" className="col-span-2 max-sm:col-span-1">
                      <input id="address" autoComplete="street-address" placeholder="Building, street, house / apt number" value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="Notes for the driver (optional)" id="notes" className="col-span-2 max-sm:col-span-1">
                      <input id="notes" placeholder="Gate code, landmark, call on arrival…" value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} />
                    </Field>
                    {customer && !savedMatch && (
                      <label className="col-span-2 inline-flex cursor-pointer items-center gap-3 text-[15px] max-sm:col-span-1">
                        <input
                          type="checkbox"
                          checked={saveAddress}
                          onChange={(e) => setSaveAddress(e.target.checked)}
                          className="size-5 accent-[var(--color-cobalt)]"
                        />
                        Save this address to my account
                      </label>
                    )}
                  </div>
                )}

                {step === 2 && (
                  <div className="grid gap-9">
                    <DayAndSlot
                      title="Pickup"
                      days={pickupDays}
                      day={pickupDate}
                      onDay={setPickupDate}
                      slots={pickupSlots}
                      slot={pickupSlot}
                      onSlot={setPickupSlot}
                    />
                    <DayAndSlot
                      title="Delivery"
                      days={deliveryDays}
                      day={deliveryDate}
                      onDay={setDeliveryDate}
                      slots={deliverySlots}
                      slot={deliverySlot}
                      onSlot={setDeliverySlot}
                    />
                    <button
                      type="button"
                      aria-pressed={express}
                      onClick={() => setExpress((x) => !x)}
                      className={cn('flex items-center justify-between gap-4 border px-5 py-4 text-left', express ? 'border-cobalt bg-cobalt text-paper' : 'border-ink hover:bg-ink/5')}
                    >
                      <span>
                        <span className="block font-semibold">Express</span>
                        <span className={cn('text-sm', express ? 'text-paper/80' : 'text-ink/60')}>Priority wash — next-morning delivery where possible</span>
                      </span>
                      <span className="font-mono text-xs">+{ksh(site.pricing.expressFee)}</span>
                    </button>
                  </div>
                )}

                {step === 3 && (
                  <div className="grid gap-6">
                    <div className="border border-ink p-5">
                      <p className="label-mono text-ink/60">Pay now</p>
                      <p className="mt-1 text-5xl font-extrabold tracking-tight text-cobalt">{ksh(q.deposit)}</p>
                      <p className="mt-2 max-w-[52ch] text-[15px] leading-relaxed">
                        A {Math.round(site.pricing.deposit.percent * 100)}% deposit secures your pickup. We weigh everything at pickup,
                        then send you the final total — you pay the balance (about {ksh(q.balance)}) before delivery.
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1" role="radiogroup" aria-label="Payment method">
                      {(
                        [
                          ['mpesa', 'M-Pesa', Smartphone, 'Pay on your phone'],
                          ['card', 'Card', CreditCard, 'Visa / Mastercard via Paystack'],
                        ] as const
                      ).map(([id, label, Icon, hint]) => (
                        <button
                          key={id}
                          type="button"
                          role="radio"
                          aria-checked={method === id}
                          onClick={() => setMethod(id)}
                          className={cn('flex items-center gap-4 border px-5 py-4 text-left', method === id ? 'border-cobalt bg-cobalt text-paper' : 'border-ink hover:bg-ink/5')}
                        >
                          <Icon className="size-6" aria-hidden="true" />
                          <span>
                            <span className="block font-semibold">{label}</span>
                            <span className={cn('text-sm', method === id ? 'text-paper/80' : 'text-ink/60')}>{hint}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                    {method === 'mpesa' && (
                      <Field label="M-Pesa number to charge" id="payphone">
                        <input id="payphone" type="tel" inputMode="tel" value={payPhone} onChange={(e) => setPayPhone(e.target.value)} className={inputCls} />
                      </Field>
                    )}
                    {paying === 'awaiting' && (
                      <p role="status" className="flex items-center gap-3 bg-ink p-4 font-mono text-xs uppercase text-paper">
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                        {method === 'mpesa'
                          ? `Check your phone — approve ${ksh(q.deposit)} to ${site.brand} (${prettyKePhone(normalizeKePhone(payPhone || phone) ?? '')})`
                          : 'Opening secure card payment…'}
                      </p>
                    )}
                    {/* Opens in a new tab so the booking details entered so far aren't lost */}
                    <p className="text-sm text-ink/60">
                      By paying the deposit, you agree to our{' '}
                      <Link href="/terms" target="_blank" className="underline underline-offset-4 hover:text-cobalt">
                        Terms &amp; conditions<span className="sr-only"> (opens in a new tab)</span>
                      </Link>{' '}
                      and{' '}
                      <Link href="/privacy" target="_blank" className="underline underline-offset-4 hover:text-cobalt">
                        Privacy policy<span className="sr-only"> (opens in a new tab)</span>
                      </Link>
                      .
                    </p>
                  </div>
                )}
              </>
            )}

            {error && (
              <p role="alert" className="mt-5 font-mono text-xs uppercase text-cobalt">
                {error}
              </p>
            )}

            {!empty && (
              <div className="mt-8 flex items-center justify-between gap-4 border-t border-ink pt-5">
                {step > 0 ? (
                  <button type="button" onClick={() => setStep((s) => s - 1)} disabled={paying !== 'idle'} className="label-mono inline-flex items-center gap-2 hover:text-cobalt disabled:opacity-40">
                    <ArrowLeft className="size-4" aria-hidden="true" /> Back
                  </button>
                ) : (
                  <span />
                )}
                {step < STEPS.length - 1 ? (
                  <Button size="lg" onClick={nextStep} data-magnetic>
                    Continue <ArrowRight aria-hidden="true" />
                  </Button>
                ) : (
                  <Button size="lg" variant="cobalt" onClick={pay} disabled={paying !== 'idle'} data-magnetic>
                    {paying === 'idle' ? (
                      <>Pay deposit {ksh(q.deposit)}</>
                    ) : (
                      <>
                        <Loader2 className="animate-spin" aria-hidden="true" /> {paying === 'creating' ? 'Creating order…' : 'Waiting for payment…'}
                      </>
                    )}
                  </Button>
                )}
              </div>
            )}
          </section>

          {/* Summary */}
          <aside className="h-fit border border-ink bg-paper p-5 shadow-[10px_10px_0_var(--color-cobalt)] lg:sticky lg:top-6">
            <p className="label-mono border-b border-ink pb-3">Your estimate</p>
            <dl className="divide-y divide-line">
              {lines.map((l) => {
                const s = getService(l.slug)
                return s ? <Row key={l.slug} k={`${s.name} · ${qtyLabel(s, l.qty)}`} v={ksh(lineEstimate(l))} /> : null
              })}
              <Row k="Pickup & delivery" v={q.delivery === 0 ? (q.items ? 'Free' : '—') : ksh(q.delivery)} />
              {express && <Row k="Express" v={ksh(q.express)} />}
              <Row k="Estimated total" v={ksh(q.total)} strong />
            </dl>
            <div className="mt-4 grid gap-1 bg-cobalt p-4 text-paper">
              <div className="flex justify-between">
                <span className="label-mono">Deposit today</span>
                <span className="font-bold">{ksh(q.deposit)}</span>
              </div>
              <div className="flex justify-between text-paper/80">
                <span className="label-mono">Balance after weighing</span>
                <span>≈ {ksh(q.balance)}</span>
              </div>
            </div>
            {step >= 2 && pickupSlot && (
              <p className="mt-4 text-sm text-ink/70">
                Pickup {dayLabel(pickupDate).dow} {dayLabel(pickupDate).day} {dayLabel(pickupDate).mon}, {pickupSlot}
                {area ? ` · ${area}` : ''}
              </p>
            )}
            {q.items > 0 && q.delivery > 0 && (
              <p className="mt-3 text-sm text-ink/60">Free pickup & delivery from {ksh(site.pricing.freeDeliveryOver)}.</p>
            )}
          </aside>
        </div>
      </div>
    </main>
  )
}

const inputCls =
  'w-full border-0 border-b-2 border-ink bg-transparent px-0 py-3 text-lg outline-none placeholder:text-ink/35 focus:border-cobalt'

function Field({ label, id, className, children }: { label: string; id: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label-mono">
        {label}
      </label>
      {children}
    </div>
  )
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className={cn('flex justify-between gap-4 py-2.5 text-[15px]', strong && 'font-bold')}>
      <dt>{k}</dt>
      <dd className="font-mono text-sm">{v}</dd>
    </div>
  )
}

function DayAndSlot({
  title,
  days,
  day,
  onDay,
  slots,
  slot,
  onSlot,
}: {
  title: string
  days: string[]
  day: string
  onDay: (d: string) => void
  slots: { slot: string; available: boolean }[]
  slot: string
  onSlot: (s: string) => void
}) {
  return (
    <div>
      <p className="label-mono mb-3">{title} day</p>
      <div className="flex gap-2 overflow-x-auto pb-1" role="radiogroup" aria-label={`${title} day`}>
        {days.map((d) => {
          const l = dayLabel(d)
          const on = d === day
          return (
            <button
              key={d}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onDay(d)}
              className={cn('grid min-w-[72px] shrink-0 justify-items-center border px-3 py-2', on ? 'border-cobalt bg-cobalt text-paper' : 'border-ink hover:bg-ink/5')}
            >
              <span className="label-mono">{l.dow}</span>
              <span className="font-display text-3xl leading-none">{l.day}</span>
              <span className="label-mono">{l.mon}</span>
            </button>
          )
        })}
      </div>
      <p className="label-mono mt-5 mb-3">{title} time</p>
      <div className="grid grid-cols-3 gap-2 max-sm:grid-cols-2" role="radiogroup" aria-label={`${title} time`}>
        {slots.map((s) => {
          const on = s.slot === slot
          return (
            <button
              key={s.slot}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={!s.available}
              onClick={() => onSlot(s.slot)}
              className={cn(
                'border px-3 py-3 font-mono text-xs uppercase',
                on ? 'border-cobalt bg-cobalt text-paper' : 'border-ink hover:bg-ink/5',
                !s.available && 'border-line text-ink/30 line-through hover:bg-transparent'
              )}
            >
              {s.slot}
            </button>
          )
        })}
      </div>
    </div>
  )
}
