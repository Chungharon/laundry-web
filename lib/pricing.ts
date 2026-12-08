import { getService } from '@/data/services'
import { site } from '@/data/site'

export type BasketLine = {
  slug: string
  qty: number
  options: string[] // option ids
}

export function lineEstimate(line: BasketLine) {
  const s = getService(line.slug)
  if (!s) return 0
  const extras = s.options.filter((o) => line.options.includes(o.id)).reduce((n, o) => n + o.price, 0)
  return s.rate * line.qty + extras
}

export type Quote = {
  items: number
  delivery: number
  express: number
  total: number
  deposit: number
  balance: number
}

/** Estimate for a basket. The final total is set after weighing at pickup. */
export function quote(lines: BasketLine[], express = false): Quote {
  const { deliveryFee, freeDeliveryOver, expressFee, deposit } = site.pricing
  const items = lines.reduce((n, l) => n + lineEstimate(l), 0)
  const delivery = items === 0 || items >= freeDeliveryOver ? 0 : deliveryFee
  const exp = express ? expressFee : 0
  const total = items + delivery + exp
  const dep = total === 0 ? 0 : Math.min(total, Math.max(deposit.min, Math.round((total * deposit.percent) / 10) * 10))
  return { items, delivery, express: exp, total, deposit: dep, balance: total - dep }
}
