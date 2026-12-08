import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getService, services } from '@/data/services'
import { site } from '@/data/site'
import ServiceDetail from './ServiceDetail'

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = getService((await params).slug)
  return s ? { title: `${s.name} | ${site.brand}`, description: s.blurb } : {}
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const service = getService((await params).slug)
  if (!service) notFound()
  const i = services.findIndex((s) => s.slug === service.slug)
  const next = services[(i + 1) % services.length]
  return <ServiceDetail slug={service.slug} index={i} nextSlug={next.slug} />
}
