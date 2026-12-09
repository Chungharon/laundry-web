import type { Metadata } from 'next'
import LegalPage from '@/components/LegalPage'
import { terms } from '@/data/legal'
import { site } from '@/data/site'

export const metadata: Metadata = {
  title: `Terms & conditions | ${site.brand}`,
  description: `The terms for booking pickup, washing and delivery with ${site.brand}: deposits, payment, cancellations and care of your clothes.`,
}

export default function TermsPage() {
  return <LegalPage doc={terms} />
}
