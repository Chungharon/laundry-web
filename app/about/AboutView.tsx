'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { ArrowRight, Clock, HandHeart, Leaf, ShieldCheck } from 'lucide-react'
import SiteBar from '@/components/SiteBar'
import SiteFooter from '@/components/SiteFooter'
import { WhatsAppIcon } from '@/components/BrandIcons'
import { useScrollFx } from '@/components/motion/useScrollFx'
import { Button } from '@/components/ui/button'
import { site } from '@/data/site'
import { whatsappLink } from '@/lib/contact'

// PLACEHOLDER copy and numbers — replace with Laundry Hub's real story.
const stats = [
  { value: '2024', label: 'Started in Nairobi' },
  { value: String(site.areas.length), label: 'Areas we pick up from' },
  { value: '24h', label: 'Wash & fold turnaround' },
  { value: '7 days', label: 'Open every day' },
]

const values = [
  {
    Icon: ShieldCheck,
    title: 'Every bag tagged',
    text: 'Your order number goes on every bag at your door and stays with it until it comes back.',
  },
  {
    Icon: Clock,
    title: 'On time, every time',
    text: 'Pickup in the slot you chose, and live tracking from the moment the driver sets off.',
  },
  {
    Icon: HandHeart,
    title: 'Fair, clear prices',
    text: 'You see the estimate before you book and the final total after weighing — nothing hidden.',
  },
  {
    Icon: Leaf,
    title: 'Gentle on fabric',
    text: 'The right cycle for every fabric, measured detergent and no harsh shortcuts.',
  },
]

export default function AboutView() {
  const root = useRef<HTMLDivElement>(null)
  useScrollFx(root)

  return (
    <div ref={root}>
      <div className="p-6 pb-0 max-sm:p-4 max-sm:pb-0">
        <SiteBar />
      </div>

      {/* Hero */}
      <section className="px-[clamp(16px,4vw,56px)] pt-[clamp(48px,8vw,110px)] pb-[clamp(40px,6vw,80px)]">
        <p data-fx="rise" className="label-mono text-ink/60">
          About {site.brand} · {site.city}
        </p>
        <h1
          data-fx="lines"
          className="mt-4 max-w-[12ch] font-display text-[clamp(4rem,12vw,11rem)] leading-[0.85] text-cobalt uppercase"
        >
          Clean clothes, more time
        </h1>
        <p data-fx="rise" className="mt-8 max-w-[40ch] text-[clamp(1.2rem,2.2vw,1.7rem)] leading-snug font-medium tracking-tight">
          We started {site.brand} because laundry eats weekends. Now a driver collects it, we wash it right, and it comes
          back folded — while you get on with your week.
        </p>
      </section>

      {/* Numbers */}
      <section aria-label="Laundry Hub in numbers" className="bg-cobalt px-[clamp(16px,4vw,56px)] py-[clamp(40px,6vw,72px)] text-paper">
        <dl className="grid grid-cols-4 gap-6 max-lg:grid-cols-2">
          {stats.map((s) => (
            <div key={s.label} data-fx="rise" className="border-t border-paper/40 pt-4">
              <dd className="font-display text-[clamp(3rem,6vw,5.5rem)] leading-none">{s.value}</dd>
              <dt className="label-mono mt-2 text-paper/75">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* Story */}
      <section className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 px-[clamp(16px,4vw,56px)] py-[clamp(56px,8vw,120px)] max-lg:grid-cols-1">
        <h2 data-fx="lines" className="font-display text-[clamp(3.2rem,7vw,7rem)] leading-[0.85] uppercase lg:sticky lg:top-10 lg:h-fit">
          Our story
        </h2>
        <div className="grid max-w-[60ch] gap-6 text-[17px] leading-relaxed">
          <p data-fx="rise">
            Placeholder: how {site.brand} began — who started it, the first machines, the first customers in{' '}
            {site.areas[0]} and {site.areas[1]}, and the moment you knew it would work.
          </p>
          <p data-fx="rise">
            Placeholder: what makes you different — tagging every bag, weighing at the door so the price is fair, and an
            order page that shows exactly where your laundry is.
          </p>
          <p data-fx="rise">
            Placeholder: the team today — drivers, washers and the people answering WhatsApp — and where you want to grow
            next.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="bg-ink px-[clamp(16px,4vw,56px)] py-[clamp(56px,8vw,120px)] text-paper">
        <h2 data-fx="lines" className="mb-10 font-display text-[clamp(3.2rem,7vw,7rem)] leading-[0.85] uppercase">
          How we <span className="text-ember">work</span>
        </h2>
        <ul className="grid grid-cols-4 gap-5 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {values.map(({ Icon, title, text }) => (
            <li key={title} data-fx="rise" className="border border-paper/25 p-6">
              <Icon className="size-10 text-ember" strokeWidth={1.25} aria-hidden="true" />
              <h3 className="mt-6 text-2xl leading-tight font-extrabold tracking-[-0.03em] lowercase">{title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-paper/75">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Call to action */}
      <section className="px-[clamp(16px,4vw,56px)] py-[clamp(56px,8vw,120px)]">
        <div data-fx="rise" className="flex flex-wrap items-end justify-between gap-8 border border-ink p-[clamp(24px,4vw,48px)] shadow-[10px_10px_0_var(--color-cobalt)]">
          <div>
            <p className="label-mono text-ink/60">Ready when you are</p>
            <p className="mt-3 max-w-[16ch] text-[clamp(2.2rem,5vw,4rem)] leading-[0.95] font-extrabold tracking-[-0.04em] lowercase">
              let us do the laundry
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="ember" size="lg" data-magnetic>
              <Link href="/#services">
                {site.cta} <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outlineInk" data-magnetic>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon /> Chat on WhatsApp
              </a>
            </Button>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
