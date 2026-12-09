'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { X } from 'lucide-react'
import { WhatsAppIcon } from '@/components/BrandIcons'
import { whatsappLink } from '@/lib/contact'
import { cn } from '@/lib/utils'

const SEEN_KEY = 'laundryhub.waGreetingSeen'

/**
 * Floating WhatsApp button, bottom right on every page. It pops in after the
 * intro. On the home page (tablet and up) a small greeting bubble shows once
 * per visit after the first screen — never over the hero or the footer — and
 * can be dismissed. Phones get just the button, so nothing covers their CTAs.
 */
export default function WhatsAppButton() {
  const path = usePathname()
  const [shown, setShown] = useState(false)
  const [greeting, setGreeting] = useState(false)

  useEffect(() => {
    // Wait for the home-page loader to finish before popping in
    const delay = path === '/' ? 4200 : 800
    const t1 = window.setTimeout(() => setShown(true), delay)
    let seen = false
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === '1'
    } catch {}
    // The greeting waits until the visitor has scrolled past the first screen
    // (so it never covers the hero's booking button) and stays clear of the footer.
    let t2 = 0
    const check = () => {
      if (seen || t2) return
      const footer = document.querySelector('footer')
      const nearFooter = footer ? footer.getBoundingClientRect().top < window.innerHeight : false
      if (window.scrollY > window.innerHeight * 0.9 && !nearFooter) {
        t2 = window.setTimeout(() => setGreeting(true), 1200)
        window.removeEventListener('scroll', check)
      }
    }
    window.addEventListener('scroll', check, { passive: true })
    // Hide it again if the visitor reaches the footer
    const hideNearFooter = () => {
      const footer = document.querySelector('footer')
      if (footer && footer.getBoundingClientRect().top < window.innerHeight) setGreeting(false)
    }
    window.addEventListener('scroll', hideNearFooter, { passive: true })
    return () => {
      window.clearTimeout(t1)
      if (t2) window.clearTimeout(t2)
      window.removeEventListener('scroll', check)
      window.removeEventListener('scroll', hideNearFooter)
    }
    // run once per page load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const closeGreeting = () => {
    setGreeting(false)
    try {
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {}
  }

  // Context-aware first message
  const message = path.startsWith('/order/')
    ? `Hi Laundry Hub! I have a question about my order ${path.split('/')[2] ?? ''}.`
    : path.startsWith('/book')
      ? 'Hi Laundry Hub! I need help booking a pickup.'
      : undefined

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {greeting && shown && path === '/' && (
        <div
          role="status"
          className="relative max-w-[240px] max-sm:hidden motion-safe:animate-[wa-pop_0.4s_var(--ease-out-expo)_both] border border-ink bg-paper p-4 pr-9 text-ink shadow-[6px_6px_0_var(--color-cobalt)]"
        >
          <p className="label-mono text-ink/60">Laundry Hub</p>
          <p className="mt-1 text-[15px] leading-snug">
            Need help? Chat with us on WhatsApp — we usually reply in minutes.
          </p>
          <button
            type="button"
            onClick={closeGreeting}
            aria-label="Dismiss"
            className="absolute top-2 right-2 grid size-7 place-items-center hover:bg-ink/10"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <a
        href={whatsappLink(message)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={closeGreeting}
        aria-label="Chat with Laundry Hub on WhatsApp (opens in a new tab)"
        data-cursor="Chat"
        className={cn(
          'group relative grid size-14 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_8px_24px_rgb(0_0_0/0.25)] transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)] hover:scale-110 focus-visible:scale-110',
          shown ? 'scale-100 opacity-100' : 'pointer-events-none scale-0 opacity-0'
        )}
      >
        {/* soft pulse ring */}
        <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[#25d366] opacity-60 motion-safe:animate-ping [animation-duration:2.4s] [animation-iteration-count:3]" />
        <WhatsAppIcon className="relative size-7" />
      </a>
    </div>
  )
}
