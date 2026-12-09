'use client'

import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'
import AccountLink from '@/components/AccountLink'
import { useBasket } from '@/lib/basket'
import { site } from '@/data/site'
import { cn } from '@/lib/utils'

/** Header used on inner pages (service, booking, order). */
export default function SiteBar({ tone = 'paper', className }: { tone?: 'paper' | 'ink'; className?: string }) {
  const { count, ready } = useBasket()
  return (
    <header
      className={cn(
        'flex h-14 items-center justify-between gap-4 border px-4',
        tone === 'paper' ? 'border-ink text-ink' : 'border-paper/60 text-paper',
        className
      )}
    >
      <Link href="/" className="font-display text-2xl uppercase leading-none max-sm:text-xl">
        {site.brand}
      </Link>
      <nav aria-label="Main" className="flex items-center gap-5 font-mono text-xs uppercase">
        <Link href="/#services" className="hover:text-cobalt max-sm:hidden">Services</Link>
        <AccountLink className={tone === 'paper' ? 'hover:text-cobalt' : 'hover:text-sky'} />
        <Link href="/book" className="inline-flex items-center gap-2 hover:text-cobalt" data-magnetic>
          <ShoppingBag className="size-4" aria-hidden="true" />
          <span>Basket{ready && count > 0 ? ` (${count})` : ''}</span>
        </Link>
      </nav>
    </header>
  )
}
