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

  // Customer service. PLACEHOLDERS — replace with your real number and pages.
  contact: {
    whatsapp: '254700000000', // international format, digits only (no +, no spaces)
    whatsappMessage: 'Hi Laundry Hub! I have a question about a pickup.',
    email: 'hello@example.com', // PLACEHOLDER — shown on the Terms and Privacy pages
  },

  // Terms & Privacy pages. PLACEHOLDERS — use your registered business name, and
  // change `updated` whenever you change either page.
  legal: {
    operator: 'Laundry Hub', // registered business or company name
    updated: '9 December 2026',
  },
  social: {
    instagram: 'https://www.instagram.com/', // e.g. https://www.instagram.com/your.handle
    facebook: 'https://www.facebook.com/', // e.g. https://www.facebook.com/yourpage
  },

  pricing: {
    deliveryFee: 200, // KSh, per order
    freeDeliveryOver: 2000, // KSh estimate at which delivery is free
    expressFee: 300, // KSh, same-day pickup & next-morning delivery
    deposit: { percent: 0.3, min: 300 }, // paid at booking; balance after weighing
  },
}
