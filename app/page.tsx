'use client'

import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowRight, BedDouble, Blinds, Footprints, Layers, Sparkles, WashingMachine } from 'lucide-react'
import ClothScene from '@/components/hero/ClothScene'
import AccountLink from '@/components/AccountLink'
import SiteFooter from '@/components/SiteFooter'
import Faq from '@/components/sections/Faq'
import HowItWorks from '@/components/sections/HowItWorks'
import Pricing from '@/components/sections/Pricing'
import { lockScroll } from '@/components/motion/SmoothScroll'
import { useScrollFx } from '@/components/motion/useScrollFx'
import { Button } from '@/components/ui/button'
import { site } from '@/data/site'
import { priceLabel, services, type Service } from '@/data/services'

gsap.registerPlugin(ScrollTrigger)

// Whether the counting intro has played in this browser tab. Module state lives
// as long as the page's JavaScript: it survives moving around the site, and
// resets on a refresh or a new visit, which is when the intro should play again.
let introPlayed = false

/**
 * Jumps to the section in the address (/#services, /#faq …) when the home page opens.
 * Next.js skips this when the section's top edge is exactly at the bottom of the
 * screen, which is where #services sits under the full-height hero.
 */
function scrollToHash() {
  const id = decodeURIComponent(window.location.hash.slice(1))
  const el = id ? document.getElementById(id) : null
  el?.scrollIntoView({ behavior: 'instant', block: 'start' })
}

const icons: Record<Service['icon'], React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  washer: WashingMachine,
  sparkles: Sparkles,
  layers: Layers,
  bed: BedDouble,
  footprints: Footprints,
  blinds: Blinds,
}

// How many columns the booking card spans at each grid size, so it closes the
// last row of services (or takes a full row when the services fill it).
const fill = (cols: number) => cols - (services.length % cols) || cols
const ctaSpan = [
  ({ 1: 'col-span-1', 2: 'col-span-2' } as Record<number, string>)[fill(2)],
  ({ 1: 'sm:col-span-1', 2: 'sm:col-span-2', 3: 'sm:col-span-3' } as Record<number, string>)[fill(3)],
  ({ 1: 'lap:col-span-1', 2: 'lap:col-span-2', 3: 'lap:col-span-3', 4: 'lap:col-span-4' } as Record<number, string>)[fill(4)],
].join(' ')

export default function Home() {
  const root = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)

  useScrollFx(root)

  // Intro: count 000 → 100, lift the loader, reveal the poster.
  // Only on a fresh page load. Coming back to the home page from inside the site
  // shows the poster straight away. A layout effect, so that happens before the
  // first paint, with no flash of the loader.
  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ctx = gsap.context(() => {
      if (reduce || introPlayed) {
        gsap.set('[data-loader]', { autoAlpha: 0 })
        gsap.set('[data-line]', { y: 0, yPercent: 0 })
        gsap.set('[data-reveal]', { autoAlpha: 1, y: 0 })
        // After the sections' own effects (pins) have laid out the page
        requestAnimationFrame(scrollToHash)
        if (reduce) return
      } else {
        const counter = { v: 0 }
        const out = root.current?.querySelector<HTMLElement>('[data-count]')
        lockScroll(true)
        gsap
          .timeline()
          .to(counter, {
            v: 100,
            duration: 1.5,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (out) out.textContent = String(Math.round(counter.v)).padStart(3, '0')
            },
          })
          .to(
            '[data-loader]',
            {
              yPercent: -100,
              duration: 0.9,
              ease: 'power4.inOut',
              onComplete: () => {
                // Marked only once the count has finished, so a visit cut short
                // (or React's dev double-run of effects) still plays it next time
                introPlayed = true
                lockScroll(false)
                scrollToHash()
              },
            },
            '+=0.15'
          )
          .fromTo('[data-cloth]', { scale: 1.2, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.6, ease: 'power3.out' }, '<0.1')
          .fromTo('[data-line]', { y: 0, yPercent: 110 }, { yPercent: 0, duration: 1, stagger: 0.12, ease: 'power4.out' }, '<0.3')
          .to('[data-reveal]', { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out' }, '<0.2')
      }

      // Scrolling away: the title lifts and fades, the cloth sinks
      gsap.to(title.current, {
        yPercent: -30,
        autoAlpha: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true },
      })
      gsap.to('[data-cloth]', {
        yPercent: 15,
        ease: 'none',
        scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true },
      })
    }, root)
    return () => {
      lockScroll(false)
      ctx.revert()
    }
  }, [])

  // The headline leans toward the pointer
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduce || !title.current) return
    const tx = gsap.quickTo(title.current, 'x', { duration: 1, ease: 'power3.out' })
    const ty = gsap.quickTo(title.current, 'y', { duration: 1, ease: 'power3.out' })
    const rot = gsap.quickTo(title.current, 'rotation', { duration: 1, ease: 'power3.out' })
    const onMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5
      const ny = e.clientY / window.innerHeight - 0.5
      tx(nx * 50)
      ty(ny * 30)
      rot(nx * 2.5)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div ref={root}>
      {/* Loader */}
      <div
        data-loader
        aria-hidden="true"
        className="fixed inset-0 z-50 grid grid-rows-[auto_1fr_auto] place-items-center bg-ink p-6 text-paper"
      >
        <span className="label-mono">{site.brand}</span>
        <span data-count className="font-display text-[clamp(7rem,28vw,22rem)] leading-none text-ember tabular-nums">
          000
        </span>
        <span className="label-mono">{site.city}</span>
      </div>

      {/* Hero — the poster */}
      <section
        data-hero
        aria-label={`${site.brand} — ${site.tagline}`}
        className="relative isolate grid min-h-svh grid-rows-[auto_auto_1fr_auto] overflow-hidden bg-cobalt px-[clamp(16px,4vw,56px)] pt-5 pb-6 text-paper"
      >
        <div data-cloth className="absolute inset-0 -z-10">
          <ClothScene className="h-full w-full" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgb(20_42_110/0.55),transparent_35%,transparent_65%,rgb(20_42_110/0.7))]"
        />

        <header data-reveal className="flex items-center justify-between gap-4 border-b border-paper/35 pb-3.5 opacity-0">
          <Link href="/" className="font-display text-[28px] uppercase leading-none max-sm:text-[22px]">
            {site.brand}
          </Link>
          <nav aria-label="Main" className="flex gap-7 font-mono text-[13px] uppercase max-md:hidden">
            <a href="#services" className="hover:text-sky">Services</a>
            <a href="#how" className="hover:text-sky">How it works</a>
            <a href="#pricing" className="hover:text-sky">Pricing</a>
            <a href="#faq" className="hover:text-sky">FAQ</a>
          </nav>
          <div className="flex items-center gap-5 max-sm:gap-3">
            <AccountLink className="text-[13px] hover:text-sky max-sm:[&>span]:sr-only" />
            <Button asChild variant="outline" size="sm" data-magnetic>
              <Link href="/book">{site.cta}</Link>
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-2 gap-y-5 pt-6 font-mono text-[clamp(13px,1.3vw,18px)] uppercase leading-tight">
          <p data-reveal className="opacity-0">{site.brand}<br />{site.city}</p>
          <p data-reveal className="text-right opacity-0">{site.hours}</p>
          <p data-reveal className="opacity-0">{site.turnaround}</p>
          <p data-reveal className="text-right opacity-0">{site.priceFrom}</p>
        </div>

        <h1
          ref={title}
          className="my-6 flex flex-col items-center self-center font-sans text-[length:var(--text-poster)] font-extrabold lowercase leading-[0.8] tracking-[-0.065em]"
        >
          {site.title.map((w) => (
            <span key={w} className="block overflow-hidden px-[0.06em] pb-[0.08em]">
              <span data-line className="block" style={{ transform: 'translateY(110%)' }}>{w}</span>
            </span>
          ))}
        </h1>

        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-4 font-mono text-[13px] uppercase max-sm:grid-cols-1">
          <p data-reveal className="max-w-[26ch] opacity-0">{site.tagline}. M-Pesa or card.</p>
          {/* Ember on cobalt only with an outline between them — the two vibrate where they touch */}
          <Button asChild variant="ember" size="lg" data-reveal data-magnetic className="justify-self-center border-2 border-paper text-paper opacity-0 max-sm:justify-self-stretch">
            <a href="#services">
              {site.cta} <ArrowDown aria-hidden="true" />
            </a>
          </Button>
          <p data-reveal className="justify-self-end text-right opacity-0 max-sm:justify-self-start max-sm:text-left">
            Scroll for services
          </p>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="px-[clamp(16px,4vw,56px)] py-[clamp(56px,8vw,120px)]">
        <div className="mb-7 flex items-end justify-between gap-6 border-b border-ink pb-4 max-sm:flex-col max-sm:items-start">
          <h2 data-fx="lines" className="font-display text-[clamp(4rem,13vw,12rem)] uppercase leading-[0.82] text-cobalt">
            The services
          </h2>
          <p data-fx="rise" className="label-mono text-right text-[13px] leading-relaxed max-sm:text-left">
            {String(services.length).padStart(2, '0')} services<br />
            Pickup & delivery across Nairobi
          </p>
        </div>

        {/* 2 columns on phones, 3 on tablets, 4 from 900px (most laptops, even when scaled) */}
        <ul className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-9 lap:grid-cols-4">
          {services.map((s, i) => {
            const Icon = icons[s.icon]
            return (
              <li key={s.slug} data-fx="rise" className="group">
                <Link href={`/services/${s.slug}`} data-cursor="View" className="block">
                  <article>
                    <div className="relative aspect-[5/4] overflow-hidden bg-cobalt text-paper transition-colors duration-500 group-hover:bg-ink max-sm:aspect-square">
                      {/* woven fabric texture */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 opacity-25 [background-image:repeating-linear-gradient(0deg,rgb(255_255_255/0.18)_0_1px,transparent_1px_6px),repeating-linear-gradient(90deg,rgb(255_255_255/0.12)_0_1px,transparent_1px_6px)]"
                      />
                      <span className="label-mono absolute top-2.5 left-2.5 sm:top-3 sm:left-3">{String(i + 1).padStart(2, '0')}</span>
                      <span className="label-mono absolute top-2 right-2 bg-paper px-1.5 py-0.5 text-ink sm:top-3 sm:right-3 sm:px-2 sm:py-1">{s.turnaround}</span>
                      <Icon
                        aria-hidden="true"
                        strokeWidth={1.25}
                        className="absolute inset-0 m-auto size-[38%] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-110 group-hover:-rotate-6"
                      />
                    </div>
                    <div className="grid gap-y-1 pt-2.5 sm:pt-3">
                      <h3 className="text-base leading-tight font-semibold tracking-tight group-hover:text-cobalt sm:text-lg lg:text-xl">{s.name}</h3>
                      <span className="font-mono text-xs sm:text-[13px]">{priceLabel(s)}</span>
                      <p className="line-clamp-2 text-[13px] leading-snug text-ink/70 sm:line-clamp-none sm:max-w-[42ch] sm:text-[15px] sm:leading-relaxed">
                        {s.blurb}
                      </p>
                    </div>
                  </article>
                </Link>
              </li>
            )
          })}

          {/* Booking card: fills the empty space at the end of the last row (or a full row) */}
          <li data-fx="rise" className={ctaSpan}>
            <Link
              href={`/services/${services[0].slug}`}
              data-cursor="Book"
              className="group flex h-full min-h-[200px] flex-col justify-between gap-6 bg-ink p-5 text-paper transition-colors duration-500 hover:bg-cobalt sm:p-6"
            >
              <span className="label-mono text-paper/60 group-hover:text-paper/80">Not sure where to start?</span>
              <span>
                <span className="block text-[clamp(1.9rem,3.4vw,3.2rem)] leading-[0.95] font-extrabold tracking-[-0.04em] lowercase">
                  one bag, we sort the rest
                </span>
                <span className="mt-3 block max-w-[46ch] text-[15px] leading-relaxed text-paper/75">
                  Most people start with {services[0].name.toLowerCase()} from {priceLabel(services[0])}. Book in two minutes and pay a{' '}
                  {Math.round(site.pricing.deposit.percent * 100)}% deposit.
                </span>
              </span>
              <span className="inline-flex items-center gap-2 self-start bg-paper px-4 py-3 font-mono text-xs text-ink uppercase">
                {site.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          </li>
        </ul>
      </section>

      <HowItWorks />
      <Pricing />
      <Faq />

      <SiteFooter />
    </div>
  )
}
