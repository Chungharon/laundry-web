import { BedDouble, Blinds, Footprints, Layers, Sparkles, WashingMachine } from 'lucide-react'
import type { Service } from '@/data/services'

const icons = {
  washer: WashingMachine,
  sparkles: Sparkles,
  layers: Layers,
  bed: BedDouble,
  footprints: Footprints,
  blinds: Blinds,
} as const

export default function ServiceIcon({ icon, className, strokeWidth = 1.25 }: { icon: Service['icon']; className?: string; strokeWidth?: number }) {
  const Icon = icons[icon]
  return <Icon aria-hidden="true" className={className} strokeWidth={strokeWidth} />
}
