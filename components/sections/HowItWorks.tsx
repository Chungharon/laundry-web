'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, CalendarCheck, Scale, Truck, WashingMachine, PackageCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { site } from '@/data/site'

gsap.registerPlugin(ScrollTrigger)

const pct = Math.round(site.pricing.deposit.percent * 100)

const steps = [
  {
    icon: CalendarCheck,
    title: 'Book',
    text: `Pick your services, an address and a pickup time. Pay a ${pct}% deposit by M-Pesa or card.`,
    tag: '2 min',
  },
  {
    icon: Truck,
    title: 'We pick up',
    text: 'A driver comes to your door in your time slot. You can call them from your order page.',
    tag: 'Your slot',
  },
  {
    icon: Scale,
    title: 'We weigh',
    text: 'Everything is weighed and tagged at pickup. You get the final total and pay the balance.',
    tag: 'At your door',
  },
  {
    icon: WashingMachine,
    title: 'We clean',
    text: 'Sorted, washed, dried, pressed and folded — each service on the right cycle.',
    tag: '24–72h',
  },
  {
    icon: PackageCheck,
    title: 'We deliver',
    text: 'Back to your door, packed and ready for the drawer. Track it the whole way.',
    tag: 'Done',
  },
]

/**
 * Desktop: the section pins and the steps slide sideways as you scroll down,
 * with a progress bar along the bottom. Phones / reduced motion: a plain stack.
 */
export default function HowItWorks() {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLOListElement>(null)
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const el = track.current!
      const distance = () => el.scrollWidth - el.clientWidth
      const tween = gsap.to(el, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          end: () => '+=' + distance(),
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => gsap.set(bar.current, { scaleX: self.progress }),
        },
      })
      // Each card's big number drifts a little against the movement
      el.querySelectorAll('[data-num]').forEach((n) => {
        gsap.fromTo(
          n,
          { xPercent: 20 },
          {
            xPercent: -20,
            ease: 'none',
            scrollTrigger: { trigger: n, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
          }
        )
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section
      id="how"
      ref={section}
      aria-labelledby="how-title"
      className="relative overflow-hidden bg-ink py-[clamp(56px,8vw,96px)] text-paper lg:flex lg:h-svh lg:flex-col lg:justify-center lg:py-10"
    >
      <div className="flex items-end justify-between gap-6 px-[clamp(16px,4vw,56px)] pb-8 max-sm:flex-col max-sm:items-start">
        <h2 id="how-title" data-fx="lines" className="font-display text-[clamp(3.6rem,10vw,9rem)] leading-[0.85] uppercase">
          How it <span className="text-ember">works</span>
        </h2>
        <p data-fx="rise" className="label-mono max-w-[34ch] text-right leading-relaxed text-paper/70 max-sm:text-left">
          From your door and back again. Five steps, one order page to follow them.
        </p>
      </div>

      <ol
        ref={track}
        className="flex gap-5 px-[clamp(16px,4vw,56px)] max-lg:flex-col"
        aria-label="Steps"
      >
        {steps.map((s, i) => {
          const Icon = s.icon
          return (
            <li
              key={s.title}
              data-fx="rise"
              className="relative flex min-h-[min(56svh,460px)] shrink-0 flex-col overflow-hidden border border-paper/25 p-6 lg:w-[min(42vw,520px)] max-lg:min-h-0"
            >
              <span
                data-num
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 -bottom-10 font-display text-[clamp(10rem,18vw,16rem)] leading-none text-paper/[0.06] select-none"
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="flex items-center justify-between">
                <span className="label-mono text-paper/60">Step {String(i + 1).padStart(2, '0')}</span>
                <span className="label-mono bg-paper px-2 py-1 text-ink">{s.tag}</span>
              </div>
              <Icon className="mt-10 size-14 text-paper max-lg:mt-6 max-lg:size-10" strokeWidth={1.25} aria-hidden="true" />
              <h3 className="mt-6 text-[clamp(2.2rem,3.6vw,3.4rem)] leading-none font-extrabold tracking-[-0.04em] lowercase">
                {s.title}
              </h3>
              <p className="mt-4 max-w-[34ch] text-[16px] leading-relaxed text-paper/80">{s.text}</p>
            </li>
          )
        })}
        <li className="flex shrink-0 flex-col justify-center gap-6 p-6 lg:w-[min(36vw,420px)] max-lg:p-0 max-lg:pt-4">
          <p className="text-[clamp(1.8rem,3vw,2.6rem)] leading-tight font-semibold tracking-tight">
            Ready when you are.
          </p>
          <Button asChild variant="ember" size="lg" className="self-start hover:bg-paper hover:text-ink" data-magnetic>
            <Link href="/book">
              {site.cta} <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </li>
      </ol>

      <div aria-hidden="true" className="mx-[clamp(16px,4vw,56px)] mt-8 h-px bg-paper/20 max-lg:hidden">
        <div ref={bar} className="h-[3px] origin-left -translate-y-px scale-x-0 bg-ember" />
      </div>
    </section>
  )
}
