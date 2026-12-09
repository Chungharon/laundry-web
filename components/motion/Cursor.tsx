'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { gsap } from 'gsap'
import s from './cursor.module.css'

/**
 * Custom cursor: a small dot that follows the pointer with a little lag and
 * grows into a labelled disc over anything with data-cursor="Label".
 * Elements with data-magnetic are pulled toward the pointer.
 * Only on devices with a fine pointer that can hover, and not when the
 * visitor prefers reduced motion.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const relabelRef = useRef<() => void>(() => {})
  const pathname = usePathname()
  const [enabled, setEnabled] = useState(false)
  const [label, setLabel] = useState<string | null>(null)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setEnabled(fine && !reduce)
  }, [])

  useEffect(() => {
    if (!enabled || !dot.current) return
    document.documentElement.classList.add('has-cursor')

    const xTo = gsap.quickTo(dot.current, 'x', { duration: 0.35, ease: 'power3.out' })
    const yTo = gsap.quickTo(dot.current, 'y', { duration: 0.35, ease: 'power3.out' })
    let magnet: HTMLElement | null = null

    let shown = false
    let last: { x: number; y: number } | null = null

    const labelFrom = (target: Element | null) => {
      const labelled = target?.closest<HTMLElement>('[data-cursor]')
      setLabel(labelled?.dataset.cursor ?? null)
      setDark(labelled?.dataset.cursorTone === 'dark')
    }
    // Page scrolled or changed under a still pointer: look again at what is under it
    const relabel = () => {
      if (last) labelFrom(document.elementFromPoint(last.x, last.y))
    }
    relabelRef.current = relabel
    const onMove = (e: PointerEvent) => {
      if (!shown && dot.current) {
        gsap.set(dot.current, { x: e.clientX, y: e.clientY })
        dot.current.style.opacity = '1'
        shown = true
      }
      xTo(e.clientX)
      yTo(e.clientY)

      last = { x: e.clientX, y: e.clientY }
      const target = e.target as HTMLElement | null
      labelFrom(target)

      // Magnetic pull toward the pointer
      const m = target?.closest<HTMLElement>('[data-magnetic]') ?? null
      if (magnet && magnet !== m) {
        gsap.to(magnet, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' })
      }
      magnet = m
      if (m) {
        const r = m.getBoundingClientRect()
        const dx = e.clientX - (r.left + r.width / 2)
        const dy = e.clientY - (r.top + r.height / 2)
        gsap.to(m, { x: dx * 0.3, y: dy * 0.35, duration: 0.4, ease: 'power3.out' })
      }
    }
    const onLeave = () => setLabel(null)

    window.addEventListener('pointermove', onMove)
    window.addEventListener('scroll', relabel, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', relabel)
      document.removeEventListener('pointerleave', onLeave)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [enabled])

  // New page: drop the old label, then check what is under the pointer once it renders
  useEffect(() => {
    setLabel(null)
    const id = window.setTimeout(() => relabelRef.current(), 100)
    return () => window.clearTimeout(id)
  }, [pathname])

  if (!enabled) return null
  return (
    <div ref={dot} className={`${s.cursor} ${label ? s.active : ''} ${dark ? s.dark : ''}`} aria-hidden="true">
      <span className={s.disc}>
        <span className={s.label}>{label}</span>
      </span>
    </div>
  )
}
