import type { Metadata } from 'next'
import LegalPage from '@/components/LegalPage'
import { privacy } from '@/data/legal'
import { site } from '@/data/site'

export const metadata: Metadata = {
  title: `Privacy policy | ${site.brand}`,
  description: `What ${site.brand} collects about you, how it's used and shared, and your rights under Kenya's Data Protection Act.`,
}

export default function PrivacyPage() {
  return <LegalPage doc={privacy} />
}
