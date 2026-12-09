'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Check, CreditCard, Loader2, Phone, Smartphone } from 'lucide-react'
import SiteBar from '@/components/SiteBar'
import { Button } from '@/components/ui/button'
import { getService, ksh, qtyLabel } from '@/data/services'
import { site } from '@/data/site'
import { DEMO, STATUS_STEPS, startCardPayment, startMpesaPayment, subscribeToOrder, type Order } from '@/lib/backend'
import { prettyKePhone } from '@/lib/phone'
import { cn } from '@/lib/utils'

function niceDay(iso: string) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-KE', { weekday: 'short', day: 'numeric', month: 'short' })
}

export default function OrderPage() {
  const { id } = useParams<{ id: string }>()
  const [order, setOrder] = useState<Order | null | undefined>(undefined)
  const [method, setMethod] = useState<'mpesa' | 'card'>('mpesa')
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => subscribeToOrder(id, setOrder), [id])

  if (order === undefined) {
    return (
      <main className="grid min-h-svh place-items-center bg-paper">
        <Loader2 className="size-6 animate-spin" aria-label="Loading order" />
      </main>
    )
  }
  if (order === null) {
    return (
      <main className="min-h-svh bg-paper p-6 max-sm:p-4">
        <SiteBar />
        <div className="mx-auto max-w-xl py-24 text-center">
          <h1 className="font-display text-6xl uppercase text-cobalt">Order not found</h1>
          <p className="mt-4">
            Check the link in your confirmation message.
            {DEMO && ' (Demo orders only exist in the browser they were made in.)'}
          </p>
          <Button asChild className="mt-6">
            <Link href="/">Back home</Link>
          </Button>
        </div>
      </main>
    )
  }

  const idx = STATUS_STEPS.findIndex((s) => s.id === order.status)
  const deposit = order.quote.deposit
  const finalTotal = order.finalTotal ?? order.quote.total
  const balance = Math.max(0, finalTotal - deposit)
  const balanceDue = idx >= STATUS_STEPS.findIndex((s) => s.id === 'weighed') && !order.balancePaid && order.finalTotal !== undefined

  const payBalance = async () => {
    setError(null)
    setPaying(true)
    const res =
      method === 'mpesa'
        ? await startMpesaPayment(order.id, order.phone, balance, 'balance')
        : await startCardPayment(order.id, balance, 'balance')
    setPaying(false)
    if (!res.ok) setError(res.message)
  }

  return (
    <main className="min-h-svh bg-paper p-6 max-sm:p-4">
      <SiteBar />
      <div className="mx-auto max-w-[1180px]">
        <div className="flex flex-wrap items-end justify-between gap-4 pt-10 pb-6">
          <div>
            <p className="label-mono text-ink/60">Order</p>
            <h1 className="font-display text-[clamp(3.5rem,10vw,8rem)] leading-[0.85] uppercase">{order.id}</h1>
          </div>
          {DEMO && (
            <p className="label-mono max-w-[34ch] bg-ink px-3 py-2 text-paper">
              Demo mode · this order moves forward every few seconds to show tracking
            </p>
          )}
        </div>

        <div className="grid grid-cols-[1fr_400px] gap-10 max-lg:grid-cols-1">
          {/* Tracking */}
          <section aria-label="Order progress" className="border-t border-ink">
            <ol>
              {STATUS_STEPS.map((s, i) => {
                const done = i < idx
                const now = i === idx
                return (
                  <li
                    key={s.id}
                    aria-current={now ? 'step' : undefined}
                    className={cn('grid grid-cols-[44px_1fr] items-center gap-4 border-b border-line py-4', !done && !now && 'text-ink/35')}
                  >
                    <span
                      className={cn(
                        'grid size-11 place-items-center border font-mono text-xs',
                        done && 'border-ink bg-ink text-paper',
                        now && 'border-cobalt bg-cobalt text-paper',
                        !done && !now && 'border-line'
                      )}
                    >
                      {done ? <Check className="size-4" aria-hidden="true" /> : String(i + 1).padStart(2, '0')}
                    </span>
                    <span className={cn('text-[clamp(1.2rem,2.4vw,2rem)] font-semibold tracking-tight', now && 'text-cobalt')}>
                      {s.label}
                      {now && <span className="ml-3 inline-block size-2.5 animate-pulse bg-cobalt align-middle" aria-hidden="true" />}
                    </span>
                  </li>
                )
              })}
            </ol>

            {order.driver && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 bg-ink p-5 text-paper">
                <div>
                  <p className="label-mono text-paper/60">Your driver</p>
                  <p className="text-xl font-semibold">{order.driver.name}</p>
                </div>
                <Button asChild variant="paper" data-magnetic>
                  <a href={`tel:${order.driver.phone}`}>
                    <Phone aria-hidden="true" /> Call driver
                  </a>
                </Button>
              </div>
            )}
          </section>

          {/* Ticket */}
          <aside className="h-fit border border-ink bg-paper shadow-[10px_10px_0_var(--color-cobalt)] lg:sticky lg:top-6">
            <div className="grid grid-cols-2 gap-4 border-b border-dashed border-ink p-5 font-mono text-xs uppercase leading-relaxed">
              <p>
                <span className="text-ink/60">Pickup</span>
                <br />
                {niceDay(order.pickup.date)}
                <br />
                {order.pickup.slot}
              </p>
              <p className="text-right">
                <span className="text-ink/60">Delivery</span>
                <br />
                {niceDay(order.delivery.date)}
                <br />
                {order.delivery.slot}
              </p>
              <p className="col-span-2">
                <span className="text-ink/60">Where</span>
                <br />
                {order.address}, {order.area}
                <br />
                {order.name} · {prettyKePhone(order.phone)}
              </p>
            </div>

            <ul className="border-b border-dashed border-ink p-5 text-[15px]">
              {order.lines.map((l) => {
                const s = getService(l.slug)
                return s ? (
                  <li key={l.slug} className="flex justify-between py-1">
                    <span>{s.name}</span>
                    <span className="font-mono text-sm">
                      {qtyLabel(s, l.qty)}
                    </span>
                  </li>
                ) : null
              })}
              {order.express && <li className="label-mono pt-1 text-cobalt">Express</li>}
            </ul>

            <dl className="p-5 text-[15px]">
              <div className="flex justify-between py-1">
                <dt>{order.finalTotal !== undefined ? 'Final total' : 'Estimated total'}</dt>
                <dd className="font-mono">{ksh(finalTotal)}</dd>
              </div>
              {order.weighedNote && <p className="label-mono pb-1 text-ink/60">{order.weighedNote}</p>}
              <div className="flex justify-between py-1">
                <dt>Deposit</dt>
                <dd className="font-mono">{order.depositPaid ? `−${ksh(deposit)} ✓` : ksh(deposit)}</dd>
              </div>
              <div className="flex justify-between border-t border-ink pt-2 text-lg font-bold">
                <dt>{order.balancePaid ? 'Paid in full' : order.finalTotal !== undefined ? 'Balance due' : 'Balance (after weighing)'}</dt>
                <dd className={cn('font-mono', !order.balancePaid && order.finalTotal !== undefined && 'text-cobalt')}>
                  {order.balancePaid ? '✓' : order.finalTotal !== undefined ? ksh(balance) : `≈ ${ksh(balance)}`}
                </dd>
              </div>
            </dl>

            {balanceDue && (
              <div className="grid gap-3 border-t border-ink bg-cobalt p-5 text-paper">
                <p className="text-[15px]">
                  We’ve weighed your laundry. Pay the balance to release it for delivery.
                </p>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Payment method">
                  {(
                    [
                      ['mpesa', 'M-Pesa', Smartphone],
                      ['card', 'Card', CreditCard],
                    ] as const
                  ).map(([mid, label, Icon]) => (
                    <button
                      key={mid}
                      type="button"
                      role="radio"
                      aria-checked={method === mid}
                      onClick={() => setMethod(mid)}
                      className={cn('flex items-center gap-2 border px-3 py-2.5 font-mono text-xs uppercase', method === mid ? 'border-paper bg-paper text-ink' : 'border-paper/50')}
                    >
                      <Icon className="size-4" aria-hidden="true" /> {label}
                    </button>
                  ))}
                </div>
                <Button variant="paper" size="lg" onClick={payBalance} disabled={paying} data-magnetic>
                  {paying ? (
                    <>
                      <Loader2 className="animate-spin" aria-hidden="true" />
                      {method === 'mpesa' ? 'Check your phone…' : 'Opening card payment…'}
                    </>
                  ) : (
                    <>Pay balance {ksh(balance)}</>
                  )}
                </Button>
                {error && (
                  <p role="alert" className="font-mono text-xs uppercase">
                    {error}
                  </p>
                )}
              </div>
            )}
          </aside>
        </div>

        <p className="label-mono py-10 text-ink/60">
          Questions? Call us · {site.hours}
        </p>
      </div>
    </main>
  )
}
