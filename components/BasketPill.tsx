'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { useBasket } from '@/lib/basket'
import { ksh } from '@/data/services'

/** Floating basket summary; hidden on the booking and order pages. */
export default function BasketPill() {
  const { count, estimate, ready } = useBasket()
  const path = usePathname()
  if (!ready || count === 0 || path.startsWith('/book') || path.startsWith('/order')) return null
  return (
    <Link
      href="/book"
      data-cursor="Book"
      className="fixed right-4 bottom-4 z-40 flex items-center gap-4 bg-ink py-3 pr-3 pl-4 text-paper shadow-[6px_6px_0_var(--color-cobalt)] transition-colors hover:bg-cobalt sm:right-6 sm:bottom-6"
    >
      <span className="label-mono">
        {count} service{count > 1 ? 's' : ''} · est. {ksh(estimate)}
      </span>
      <span className="label-mono inline-flex items-center gap-1 bg-paper px-3 py-2 text-ink">
        Book <ArrowRight className="size-3.5" aria-hidden="true" />
      </span>
    </Link>
  )
}
