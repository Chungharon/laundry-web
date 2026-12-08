// Placeholder services and prices — replace with real ones (or load them from
// the Firebase backend with the same shape).

export type ServiceOption = {
  id: string
  label: string
  price: number // KSh added once per basket line (0 = free)
}

export type Service = {
  slug: string
  name: string
  blurb: string
  description: string
  rate: number // KSh per unit, used for the estimate
  unit: 'kg' | 'item' | 'pair' | 'set' | 'panel'
  pricePrefix?: 'From'
  turnaround: string
  icon: 'washer' | 'sparkles' | 'layers' | 'bed' | 'footprints' | 'blinds'
  qty: { min: number; max: number; step: number; default: number }
  included: string[]
  options: ServiceOption[]
}

export const services: Service[] = [
  {
    slug: 'wash-fold',
    name: 'Wash & fold',
    blurb: 'Everyday clothes washed, dried and folded, sorted by colour.',
    description:
      'Drop everything in one bag. We sort by colour and fabric, wash on the right cycle, tumble or line dry, then fold and pack it ready for the drawer.',
    rate: 150,
    unit: 'kg',
    turnaround: '24h',
    icon: 'washer',
    qty: { min: 3, max: 40, step: 1, default: 6 },
    included: ['Sorted by colour & fabric', 'Gentle detergent', 'Folded & packed', 'Weighed at pickup, you pay the balance after'],
    options: [
      { id: 'softener', label: 'Fabric softener', price: 100 },
      { id: 'hypo', label: 'Hypoallergenic detergent', price: 150 },
      { id: 'hang', label: 'Shirts on hangers', price: 200 },
    ],
  },
  {
    slug: 'dry-cleaning',
    name: 'Dry cleaning',
    blurb: 'Suits, dresses and delicates cleaned and pressed by hand.',
    description:
      'For the pieces that can’t go in a machine. Spot-treated, solvent cleaned and hand pressed, returned on a hanger in a breathable cover.',
    rate: 400,
    unit: 'item',
    pricePrefix: 'From',
    turnaround: '48h',
    icon: 'sparkles',
    qty: { min: 1, max: 30, step: 1, default: 2 },
    included: ['Stain check on arrival', 'Hand pressed', 'Returned on hangers', 'Covered for delivery'],
    options: [
      { id: 'stain', label: 'Deep stain treatment', price: 250 },
      { id: 'repair', label: 'Small repairs (buttons, hems)', price: 300 },
    ],
  },
  {
    slug: 'ironing',
    name: 'Ironing',
    blurb: 'Crisp shirts and trousers, on hangers or folded.',
    description: 'Already clean, just needs pressing. Steam ironed and returned on hangers or folded — your choice.',
    rate: 50,
    unit: 'item',
    turnaround: '24h',
    icon: 'layers',
    qty: { min: 5, max: 60, step: 1, default: 10 },
    included: ['Steam pressed', 'Collars & cuffs sharpened', 'Hangers or folded'],
    options: [
      { id: 'starch', label: 'Light starch', price: 100 },
      { id: 'hang', label: 'Return on hangers', price: 150 },
    ],
  },
  {
    slug: 'duvets-bedding',
    name: 'Duvets & bedding',
    blurb: 'Duvets, blankets and sheets washed deep and dried full.',
    description:
      'Big items need big machines. Duvets and blankets are washed on a deep cycle and dried right through so nothing comes back damp.',
    rate: 600,
    unit: 'set',
    pricePrefix: 'From',
    turnaround: '48h',
    icon: 'bed',
    qty: { min: 1, max: 10, step: 1, default: 1 },
    included: ['Deep wash cycle', 'Fully dried', 'Folded & bagged'],
    options: [
      { id: 'sanitise', label: 'Anti-allergen sanitise', price: 200 },
      { id: 'king', label: 'King size', price: 300 },
    ],
  },
  {
    slug: 'shoes',
    name: 'Shoes',
    blurb: 'Sneakers scrubbed, deodorised and brought back to life.',
    description:
      'Hand scrubbed inside and out, soles whitened, laces washed and deodorised. Returned dry and ready to wear.',
    rate: 500,
    unit: 'pair',
    turnaround: '72h',
    icon: 'footprints',
    qty: { min: 1, max: 10, step: 1, default: 1 },
    included: ['Hand scrubbed', 'Laces washed', 'Deodorised'],
    options: [
      { id: 'sole', label: 'Sole whitening', price: 200 },
      { id: 'protect', label: 'Water & stain protector', price: 250 },
    ],
  },
  {
    slug: 'curtains',
    name: 'Curtains',
    blurb: 'Taken down, cleaned and pressed — ready to hang again.',
    description:
      'We take them down, clean them on the right cycle for the fabric, press them and bring them back. Re-hanging on request.',
    rate: 300,
    unit: 'panel',
    pricePrefix: 'From',
    turnaround: '72h',
    icon: 'blinds',
    qty: { min: 1, max: 20, step: 1, default: 4 },
    included: ['Fabric-safe cycle', 'Pressed', 'Delivered folded'],
    options: [
      { id: 'takedown', label: 'Take down & re-hang', price: 500 },
      { id: 'blackout', label: 'Blackout / lined curtains', price: 300 },
    ],
  },
]

export function getService(slug: string) {
  return services.find((s) => s.slug === slug)
}

export function ksh(n: number) {
  return `KSh ${Math.round(n).toLocaleString('en-KE')}`
}

export function priceLabel(s: Service) {
  return `${s.pricePrefix ? s.pricePrefix + ' ' : ''}${ksh(s.rate)} / ${s.unit}`
}

/** "1 kg", "2 items", "1 pair" … */
export function qtyLabel(s: Service, n: number) {
  if (s.unit === 'kg') return `${n} kg`
  return `${n} ${s.unit}${n === 1 ? '' : 's'}`
}
