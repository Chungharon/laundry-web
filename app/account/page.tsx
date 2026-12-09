import type { Metadata } from 'next'
import { site } from '@/data/site'
import AccountView from './AccountView'

export const metadata: Metadata = {
  title: `Your account | ${site.brand}`,
  description: `Sign in to ${site.brand} with a one-time code to track orders, pay balances and save your pickup addresses.`,
}

export default function AccountPage() {
  return <AccountView />
}
