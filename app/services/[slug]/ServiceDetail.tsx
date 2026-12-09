'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from 'lucide-react'
import SiteBar from '@/components/SiteBar'
import ServiceIcon from '@/components/ServiceIcon'
import { Button } from '@/components/ui/button'
import { getService, ksh, priceLabel, qtyLabel } from '@/data/services'
import { site } from '@/data/site'
import { useBasket } from '@/lib/basket'
import { lineEstimate } from '@/lib/pricing'
import { cn } from '@/lib/utils'

export default function ServiceDetail({ slug, index, nextSlug }: { slug: string; index: number; nextSlug: string }) {
  const service = getService(slug)!
  const next = getService(nextSlug)!
  const { lines, add, ready } = useBasket()
  const existing = lines.find((l) => l.slug === slug)

  const [qty, setQty] = useState(service.qty.default)
  const [options, setOptions] = useState<string[]>([])
  const [added, setAdded] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const icon = useRef<HTMLDivElement>(null)

  // Start from what is already in the basket, if anything
  useEffect(() => {
    if (ready && existing) {
      setQty(existing.qty)
      setOptions(existing.options)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, slug])

  // Intro + the icon tilting toward the pointer
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || !icon.current || !stage.current) return
    const ctx = gsap.context(() => {
      gsap.from('[data-intro]', { y: 40, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06 })
      gsap.from(icon.current, { scale: 0.6, rotate: -12, autoAlpha: 0, duration: 1.2, ease: 'power4.out' })
    })
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!fine) return () => ctx.revert()
    const rx = gsap.quickTo(icon.current, 'rotationY', { duration: 0.8, ease: 'power3.out' })
    const ry = gsap.quickTo(icon.current, 'rotationX', { duration: 0.8, ease: 'power3.out' })
    const tx = gsap.quickTo(icon.current, 'x', { duration: 0.8, ease: 'power3.out' })
    const ty = gsap.quickTo(icon.current, 'y', { duration: 0.8, ease: 'power3.out' })
    const el = stage.current
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const nx = (e.clientX - r.left) / r.width - 0.5
      const ny = (e.clientY - r.top) / r.height - 0.5
      rx(nx * 30)
      ry(-ny * 30)
      tx(nx * 40)
      ty(ny * 40)
    }
    window.addEventListener('pointermove', onMove)
    return () => {
      window.removeEventListener('pointermove', onMove)
      ctx.revert()
    }
  }, [slug])

  const line = { slug, qty, options }
  const estimate = lineEstimate(line)
  const clamp = (n: number) => Math.min(service.qty.max, Math.max(service.qty.min, n))
  const toggle = (id: string) => setOptions((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]))

  const onAdd = () => {
    add(line)
    setAdded(true)
  }

  return (
    <main className="grid min-h-svh grid-cols-[1fr_minmax(360px,34vw)] bg-paper max-lg:grid-cols-1">
      {/* Phones: header and back link above the illustration */}
      <div className="p-6 pb-4 max-sm:p-4 max-sm:pb-4 lg:hidden">
        <SiteBar />
        <Link href="/#services" className="label-mono mt-4 inline-flex items-center gap-2">
          <ArrowLeft className="size-4" aria-hidden="true" /> All services
        </Link>
      </div>

      {/* Stage */}
      <section
        ref={stage}
        aria-label={`${service.name} illustration`}
        className="sticky top-0 isolate flex h-svh items-center justify-center overflow-hidden bg-cobalt text-paper [perspective:900px] max-lg:relative max-lg:order-2 max-lg:h-[46svh]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 opacity-25 [background-image:repeating-linear-gradient(0deg,rgb(255_255_255/0.18)_0_1px,transparent_1px_7px),repeating-linear-gradient(90deg,rgb(255_255_255/0.12)_0_1px,transparent_1px_7px)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[-0.12em] -z-10 text-center font-display text-[clamp(8rem,26vw,26rem)] leading-none text-paper/10 uppercase select-none"
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        <div ref={icon} className="[transform-style:preserve-3d]">
          <ServiceIcon icon={service.icon} className="size-[min(38vw,34svh)] max-lg:size-[46vw]" strokeWidth={1} />
        </div>
        <Link
          href="/#services"
          aria-label="Back to services"
          data-magnetic
          className="absolute top-6 left-6 grid size-14 place-items-center border border-paper/70 hover:bg-paper hover:text-ink max-lg:hidden"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <span className="label-mono absolute bottom-6 left-6">{service.turnaround} turnaround</span>
        <span className="label-mono absolute right-6 bottom-6">{priceLabel(service)}</span>
      </section>

      {/* Panel */}
      <aside className="flex min-h-svh flex-col p-6 max-lg:order-3 max-lg:min-h-0 max-sm:p-4">
        <SiteBar className="max-lg:hidden" />

        <div className="pt-7 pb-5">
          <p data-intro className="label-mono text-ink/60">Service {String(index + 1).padStart(2, '0')} · {service.turnaround}</p>
          <h1 data-intro className="mt-2 font-display text-[clamp(2.8rem,4vw,4rem)] leading-[0.92] uppercase">{service.name}</h1>
          <p data-intro className="mt-3 font-mono text-sm">{priceLabel(service)}</p>
        </div>

        <div data-intro className="border-t border-ink pt-5">
          <p className="max-w-[46ch] text-[15px] leading-relaxed">{service.description}</p>
        </div>

        <ul data-intro className="mt-5 border-t border-ink">
          {service.included.map((inc) => (
            <li key={inc} className="flex items-center gap-3 border-b border-line py-2.5 text-[15px]">
              <Check className="size-4 text-cobalt" aria-hidden="true" /> {inc}
            </li>
          ))}
        </ul>

        {/* Quantity */}
        <div data-intro className="mt-7">
          <p id="qty-label" className="label-mono mb-2">
            Estimated {service.unit === 'kg' ? 'weight (kg)' : `${service.unit}s`}
          </p>
          <div className="flex items-stretch border border-ink" role="group" aria-labelledby="qty-label">
            <button
              type="button"
              aria-label="Less"
              onClick={() => setQty((q) => clamp(q - service.qty.step))}
              disabled={qty <= service.qty.min}
              className="grid w-14 place-items-center hover:bg-ink hover:text-paper disabled:opacity-30"
            >
              <Minus className="size-4" />
            </button>
            <output aria-live="polite" className="flex flex-1 items-center justify-center border-x border-ink py-3 font-display text-3xl tabular-nums">
              {qty} <span className="ml-2 font-mono text-xs uppercase">{qtyLabel(service, qty).split(' ')[1]}</span>
            </output>
            <button
              type="button"
              aria-label="More"
              onClick={() => setQty((q) => clamp(q + service.qty.step))}
              disabled={qty >= service.qty.max}
              className="grid w-14 place-items-center hover:bg-ink hover:text-paper disabled:opacity-30"
            >
              <Plus className="size-4" />
            </button>
          </div>
          {service.unit === 'kg' && (
            <p className="mt-2 text-sm text-ink/60">A full laundry bag is about 6–8 kg. We weigh it at pickup.</p>
          )}
        </div>

        {/* Options */}
        {service.options.length > 0 && (
          <fieldset data-intro className="mt-6">
            <legend className="label-mono mb-2">Add-ons</legend>
            <div className="grid gap-2">
              {service.options.map((o) => {
                const on = options.includes(o.id)
                return (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(o.id)}
                    className={cn(
                      'flex items-center justify-between gap-3 border px-4 py-3 text-left text-[15px] transition-colors',
                      on ? 'border-cobalt bg-cobalt text-paper' : 'border-ink hover:bg-ink/5'
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <span className={cn('grid size-5 place-items-center border', on ? 'border-paper' : 'border-ink')}>
                        {on && <Check className="size-3.5" aria-hidden="true" />}
                      </span>
                      {o.label}
                    </span>
                    <span className="font-mono text-xs">+{ksh(o.price)}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}

        <div className="mt-auto pt-8">
          <div className="flex items-baseline justify-between border-t border-ink pt-4">
            <span className="label-mono">Estimate</span>
            <span className="text-3xl font-extrabold tracking-tight text-cobalt">{ksh(estimate)}</span>
          </div>
          <p className="mt-1 text-sm text-ink/60">
            You pay a {Math.round(site.pricing.deposit.percent * 100)}% deposit to book. The balance is set after weighing.
          </p>
          <Button onClick={onAdd} variant="ember" size="lg" className="mt-4 w-full" data-magnetic>
            {existing ? 'Update basket' : 'Add to basket'}
          </Button>
          <p role="status" className="mt-3 min-h-6 font-mono text-xs uppercase">
            {added && (
              <>
                Added ·{' '}
                <Link href="/book" className="text-cobalt underline underline-offset-4">
                  Go to booking →
                </Link>
              </>
            )}
          </p>
          <Link href={`/services/${next.slug}`} className="group mt-3 flex justify-between border-t border-line pt-3" data-cursor="Next">
            <span className="label-mono text-ink/60">Next service</span>
            <span className="inline-flex items-center gap-2 font-semibold group-hover:text-cobalt">
              {next.name} <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </aside>
    </main>
  )
}
