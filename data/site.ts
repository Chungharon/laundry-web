// Laundry Hub settings. Placeholder copy and numbers — change them in one place.
export const site = {
  brand: 'Laundry Hub',
  city: 'Nairobi, KE',
  tagline: 'Pickup, wash, fold & deliver',
  hours: 'Open daily · 7AM – 9PM',
  turnaround: '24h turnaround',
  priceFrom: 'From KSh 150 / kg',
  // Giant hero words, one per line (Swahili: "very clean")
  title: ['safi', 'sana'],
  cta: 'Book a pickup',

  // Areas you pick up from (placeholder)
  areas: ['Kilimani', 'Westlands', 'Lavington', 'Kileleshwa', 'Parklands', 'South B', 'South C', 'Karen', 'Langata', 'Ruaka'],

  pricing: {
    deliveryFee: 200, // KSh, per order
    freeDeliveryOver: 2000, // KSh estimate at which delivery is free
    expressFee: 300, // KSh, same-day pickup & next-morning delivery
    deposit: { percent: 0.3, min: 300 }, // paid at booking; balance after weighing
  },
}
