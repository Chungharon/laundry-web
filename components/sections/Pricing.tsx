import Link from 'next/link'
import { ArrowUpRight, MapPin } from 'lucide-react'
import ServiceIcon from '@/components/ServiceIcon'
import { ksh, services } from '@/data/services'
import { site } from '@/data/site'

const { deliveryFee, freeDeliveryOver, expressFee, deposit } = site.pricing

/** Price list in hairline rows, plus the fees that apply to every order. */
export default function Pricing() {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-title"
      className="px-[clamp(16px,4vw,56px)] py-[clamp(56px,8vw,120px)]"
    >
      <div className="mb-7 flex items-end justify-between gap-6 border-b border-ink pb-4 max-sm:flex-col max-sm:items-start">
        <h2 id="pricing-title" data-fx="lines" className="font-display text-[clamp(4rem,13vw,12rem)] leading-[0.82] text-cobalt uppercase">
          Pricing
        </h2>
        <p data-fx="rise" className="label-mono text-right text-[13px] leading-relaxed max-sm:text-left">
          No subscriptions. No hidden fees.<br />
          Final total confirmed at pickup.
        </p>
      </div>

      <div className="grid grid-cols-[1fr_minmax(300px,380px)] gap-12 max-lg:grid-cols-1">
        {/* Price list */}
        <div>
          <div className="label-mono grid grid-cols-[1fr_auto_auto] gap-6 border-b border-ink pb-2 text-ink/60 max-sm:grid-cols-[1fr_auto]">
            <span>Service</span>
            <span className="text-right max-sm:hidden">Turnaround</span>
            <span className="w-[180px] text-right max-sm:w-auto">Price</span>
          </div>
          <ul>
            {services.map((s) => (
              <li key={s.slug} data-fx="rise">
                <Link
                  href={`/services/${s.slug}`}
                  data-cursor="View"
                  className="group grid grid-cols-[1fr_auto_auto] items-center gap-6 border-b border-line py-5 transition-colors hover:bg-cobalt hover:text-paper max-sm:grid-cols-[1fr_auto] max-sm:gap-3"
                >
                  <span className="flex items-center gap-4 pl-1 transition-[padding] duration-300 group-hover:pl-4">
                    <ServiceIcon icon={s.icon} className="size-7 shrink-0 text-cobalt group-hover:text-paper" strokeWidth={1.5} />
                    <span>
                      <span className="block text-[clamp(1.2rem,2vw,1.6rem)] font-semibold tracking-tight">{s.name}</span>
                      <span className="label-mono text-ink/60 group-hover:text-paper/70 sm:hidden">{s.turnaround}</span>
                    </span>
                  </span>
                  <span className="font-mono text-sm max-sm:hidden">{s.turnaround}</span>
                  <span className="flex w-[180px] items-center justify-end gap-2 pr-1 font-mono text-sm whitespace-nowrap max-sm:w-auto">
                    <span className="text-right">
                      {s.pricePrefix && <span className="block text-[11px] uppercase opacity-60">{s.pricePrefix}</span>}
                      {ksh(s.rate)} / {s.unit}
                    </span>
                    <ArrowUpRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-ink/60">Add-ons like softener, starch or stain treatment are priced on each service page.</p>
        </div>

        {/* Fees card */}
        <aside data-fx="rise" className="h-fit border border-ink shadow-[10px_10px_0_var(--color-cobalt)]">
          <p className="label-mono border-b border-ink px-5 py-3">Every order</p>
          <dl className="divide-y divide-line px-5">
            <div className="flex justify-between gap-4 py-3">
              <dt>Pickup & delivery</dt>
              <dd className="text-right font-mono text-sm">
                {ksh(deliveryFee)}
                <span className="block text-[11px] text-ink/60 uppercase">Free from {ksh(freeDeliveryOver)}</span>
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt>Express</dt>
              <dd className="font-mono text-sm">+{ksh(expressFee)}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt>Deposit to book</dt>
              <dd className="text-right font-mono text-sm">
                {Math.round(deposit.percent * 100)}%
                <span className="block text-[11px] text-ink/60 uppercase">Min {ksh(deposit.min)}</span>
              </dd>
            </div>
          </dl>
          <div className="bg-cobalt p-5 text-paper">
            <p className="label-mono text-paper/70">How you pay</p>
            <p className="mt-2 text-[15px] leading-relaxed">
              Deposit when you book. We weigh at pickup, then you pay the balance before delivery — M-Pesa or card.
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="label-mono mb-3 flex items-center gap-2">
              <MapPin className="size-4 text-cobalt" aria-hidden="true" /> Where we pick up
            </p>
            <ul className="flex flex-wrap gap-1.5">
              {site.areas.map((a) => (
                <li key={a} className="border border-line px-2 py-1 font-mono text-[11px] uppercase">
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  )
}
