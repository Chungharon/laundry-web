'use client'

import Link from 'next/link'
import { UserRound } from 'lucide-react'
import { firstName, useAuth } from '@/lib/auth'
import { cn } from '@/lib/utils'

/** "Sign in" when signed out, the customer's first name when signed in. */
export default function AccountLink({ className }: { className?: string }) {
  const { customer, ready } = useAuth()
  const name = firstName(customer)
  const label = !ready ? 'Account' : customer ? name || 'Account' : 'Sign in'
  return (
    <Link
      href="/account"
      aria-label={customer ? `Your account${name ? ` (${name})` : ''}` : 'Sign in or create an account'}
      className={cn('inline-flex items-center gap-2 font-mono text-xs uppercase', className)}
      data-magnetic
    >
      <UserRound className="size-4" aria-hidden="true" />
      <span className="max-w-[12ch] truncate">{label}</span>
    </Link>
  )
}
