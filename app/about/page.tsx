import type { Metadata } from 'next'
import { site } from '@/data/site'
import AboutView from './AboutView'

export const metadata: Metadata = {
  title: `About | ${site.brand}`,
  description: `${site.brand} picks up, washes, folds and delivers laundry across Nairobi. Meet the team and how we work.`,
}

export default function AboutPage() {
  return <AboutView />
}
