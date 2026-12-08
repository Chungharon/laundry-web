'use client'

import { RefObject, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SplitType from 'split-type'

gsap.registerPlugin(ScrollTrigger)

/**
 * Scroll-driven effects for anything inside `root` that opts in:
 *   data-fx="lines"    text splits into lines that slide up into view
 *   data-fx="rise"     block rises and fades in (siblings stagger)
 *   data-fx="zoom"     an image inside settles from a zoom as it scrolls through
 *   data-fx="parallax" moves at a different speed (data-speed, default 0.15)
 * Does nothing when the visitor prefers reduced motion.
 */
export function useScrollFx(root: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const splits: SplitType[] = []
    let onFocus: ((e: FocusEvent) => void) | null = null
    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>('[data-fx="lines"]').forEach((node) => {
        const split = new SplitType(node, { types: 'lines', lineClass: 'fx-line' })
        splits.push(split)
        split.lines?.forEach((line) => {
          const wrap = document.createElement('span')
          wrap.className = 'fx-mask'
          line.parentNode?.insertBefore(wrap, line)
          wrap.appendChild(line)
        })
        gsap.from(split.lines ?? [], {
          yPercent: 110,
          duration: 1.1,
          ease: 'power4.out',
          stagger: 0.08,
          scrollTrigger: { trigger: node, start: 'top 88%' },
        })
      })

      // Opacity only (never visibility: hidden) so links inside stay reachable
      // with the keyboard before they have scrolled into view.
      const risers = el.querySelectorAll<HTMLElement>('[data-fx="rise"]')
      gsap.set(risers, { y: 70, opacity: 0 })
      ScrollTrigger.batch(risers, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) =>
          gsap.fromTo(
            batch,
            { y: 70, opacity: 0 },
            { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', stagger: 0.1, overwrite: true }
          ),
      })
      // Keyboard focus landing inside a riser shows it straight away
      onFocus = (e: FocusEvent) => {
        const r = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-fx="rise"]')
        if (r && Number(getComputedStyle(r).opacity) < 1) gsap.to(r, { y: 0, opacity: 1, duration: 0.3, overwrite: true })
      }
      el.addEventListener('focusin', onFocus)

      el.querySelectorAll<HTMLElement>('[data-fx="zoom"]').forEach((node) => {
        const media = node.querySelector('img, video') ?? node
        gsap.fromTo(
          media,
          { scale: 1.25 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: { trigger: node, start: 'top bottom', end: 'bottom top', scrub: true },
          }
        )
      })

      el.querySelectorAll<HTMLElement>('[data-fx="parallax"]').forEach((node) => {
        const speed = Number(node.dataset.speed ?? 0.15)
        gsap.fromTo(
          node,
          { yPercent: speed * 100 },
          {
            yPercent: -speed * 100,
            ease: 'none',
            scrollTrigger: { trigger: node, start: 'top bottom', end: 'bottom top', scrub: true },
          }
        )
      })
    }, el)

    // Images loading later change the layout
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)

    return () => {
      window.removeEventListener('load', refresh)
      if (onFocus) el.removeEventListener('focusin', onFocus)
      ctx.revert()
      splits.forEach((sp) => sp.revert())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
