// Placeholder answers — edit to match how Laundry Hub actually works.
import { site } from './site'

const { deposit, deliveryFee, freeDeliveryOver, expressFee } = site.pricing
const pct = Math.round(deposit.percent * 100)

export const faq: { q: string; a: string }[] = [
  {
    q: 'How does pricing work if you weigh my laundry later?',
    a: `When you book you see an estimate based on the weight or number of items you pick. You pay a ${pct}% deposit (at least KSh ${deposit.min}) to secure the pickup. Our driver weighs everything at your door, and you get the final total on your order page. You pay the balance before we deliver.`,
  },
  {
    q: 'What if my laundry weighs more or less than I estimated?',
    a: 'The final total is always based on the real weight or item count. If it comes in lighter, the balance is smaller. If your deposit already covers it, we’ll refund the difference to the M-Pesa number or card you paid with.',
  },
  {
    q: 'How do I pay?',
    a: 'M-Pesa (you get a prompt on your phone) or card — Visa and Mastercard through Paystack. Both work for the deposit and the balance.',
  },
  {
    q: 'Is pickup and delivery free?',
    a: `Pickup and delivery together cost KSh ${deliveryFee}, and they’re free on orders from KSh ${freeDeliveryOver.toLocaleString('en-KE')}.`,
  },
  {
    q: 'How long does it take?',
    a: `Wash & fold and ironing are back in 24 hours, dry cleaning and bedding in 48, shoes and curtains in 72. Express (+KSh ${expressFee}) puts your order first in line for next-morning delivery where possible.`,
  },
  {
    q: 'Which areas do you cover?',
    a: `${site.areas.join(', ')}. If you’re just outside these, message us — we’re adding areas all the time.`,
  },
  {
    q: 'Can I track my order?',
    a: 'Yes. Your order page updates live: when the driver is on the way, when your laundry is picked up and weighed, while it’s being washed, and when it’s out for delivery. You can call your driver straight from that page.',
  },
  {
    q: 'What if something gets damaged or lost?',
    a: 'Every bag is tagged with your order number from pickup to delivery. In the rare case something goes wrong, tell us within 48 hours of delivery and we’ll make it right.',
  },
  {
    q: 'Can I change or cancel a booking?',
    a: 'You can change the pickup time up to two hours before the slot. Cancel before the driver leaves and your deposit is refunded in full.',
  },
]
