// Terms & Conditions and Privacy Policy copy.
// DRAFT — written to match how the site works today (deposit, weighing at the door,
// M-Pesa and card through Paystack, passwordless accounts). Have a lawyer review it
// before launch, and keep it in step with the FAQ (data/faq.ts) and prices (data/site.ts).
import { site } from './site'

export type LegalBlock = string | string[] // a paragraph, or a bulleted list
export type LegalSection = { id: string; title: string; body: LegalBlock[] }
export type LegalDoc = { title: string; intro: string; sections: LegalSection[] }

const { deposit, deliveryFee, freeDeliveryOver, expressFee } = site.pricing
const pct = Math.round(deposit.percent * 100)
const ksh = (n: number) => `KSh ${n.toLocaleString('en-KE')}`
const who = site.legal.operator
// "Laundry Hub" or "Laundry Hub, run by Example Ltd," once the registered name differs
const brandAndOperator = who === site.brand ? site.brand : `${site.brand}, run by ${who},`

export const terms: LegalDoc = {
  title: 'Terms & conditions',
  intro: `These terms cover every pickup, wash and delivery by ${site.brand}. By booking, you agree to them, so please read them once.`,
  sections: [
    {
      id: 'about',
      title: 'About these terms',
      body: [
        `${brandAndOperator} is a laundry pickup and delivery service in ${site.city} (“we”, “us”). These terms apply whenever you use this website, book a pickup, or create an account.`,
        'You must be 18 or older to book, or have permission from a parent or guardian.',
      ],
    },
    {
      id: 'bookings',
      title: 'Bookings and pickup',
      body: [
        `We pick up and deliver in ${site.areas.join(', ')}. You choose a pickup and delivery slot when you book.`,
        'Please be available during your slot, or leave your laundry with someone who can hand it over. If our driver can’t reach you, we’ll contact you to rebook, and a missed pickup may lose the deposit (see Changes and cancellations).',
        'Make sure the address and phone number you give us are correct. Your order page shows each step, and our driver may call the number you booked with.',
      ],
    },
    {
      id: 'prices',
      title: 'Prices, deposit and payment',
      body: [
        'The price you see when you book is an estimate based on the weight or number of items you choose.',
        [
          `To confirm a booking you pay a ${pct}% deposit, at least ${ksh(deposit.min)}.`,
          'Our driver weighs and counts your laundry at your door. The final total is based on that real weight or count, and appears on your order page.',
          'You pay the balance before we deliver. If your deposit already covers the final total, we refund the difference to the M-Pesa number or card you paid with.',
          `Pickup and delivery together cost ${ksh(deliveryFee)} per order, and are free on orders from ${ksh(freeDeliveryOver)}.`,
          `Express costs ${ksh(expressFee)} extra and puts your order first in line. We aim for next-morning delivery, but can’t guarantee it.`,
        ],
        'We accept M-Pesa and Visa or Mastercard, processed by Paystack. All prices are in Kenyan shillings and include any taxes that apply.',
      ],
    },
    {
      id: 'changes',
      title: 'Changes and cancellations',
      body: [
        [
          'You can change your pickup time up to two hours before the slot.',
          'Cancel before the driver leaves for your pickup and we refund your deposit in full.',
          'Once the driver has set off, or if the pickup is missed, we may keep the deposit to cover the trip.',
        ],
        'Refunds go back to the M-Pesa number or card you paid with, usually within 7 working days.',
      ],
    },
    {
      id: 'care',
      title: 'Caring for your clothes',
      body: [
        'We follow care labels and wash each fabric on the right cycle. To help us do that:',
        [
          'Empty all pockets. We aren’t responsible for money, keys, phones, pens or anything else left in them.',
          'Tell us in the booking notes about stains, delicate items, or anything that needs special care.',
          'Keep items that bleed colour, have no care label, or are very old or fragile separate, and tell us about them. We can’t be responsible for colour run, shrinkage or wear in these items when washed as you requested.',
        ],
        'We may decline any item we can’t clean safely, and return it to you without charge.',
      ],
    },
    {
      id: 'damage',
      title: 'Damage and loss',
      body: [
        'Every bag is tagged with your order number from pickup to delivery. If something is damaged or missing, tell us within 48 hours of delivery, with photos if you can.',
        // PLACEHOLDER — choose your own compensation rule.
        'If we’re at fault, we’ll re-clean or repair the item where we can. If we can’t, we’ll pay fair compensation, up to ten times what we charged to clean that item, taking its age and condition into account.',
        'We aren’t responsible for normal wear, or for faults that were already there, such as weak seams, loose buttons or stains that won’t come out.',
      ],
    },
    {
      id: 'unclaimed',
      title: 'Undelivered laundry',
      body: [
        'If we can’t deliver after two attempts, or the balance hasn’t been paid, we keep your laundry safe and contact you. Items not collected or paid for within 30 days of the first delivery attempt may be donated to charity.',
      ],
    },
    {
      id: 'accounts',
      title: 'Your account',
      body: [
        'You sign in with a one-time code sent to your phone or email. Keep that phone and inbox secure, and don’t share your codes. You’re responsible for bookings made from your account.',
        'We may suspend an account that is used to make fraudulent bookings or payments.',
      ],
    },
    {
      id: 'newsletter',
      title: 'Newsletter',
      body: [
        'If you subscribe to our newsletter, we’ll email you offers and laundry tips. Every email has a link to unsubscribe, and unsubscribing doesn’t affect your orders.',
      ],
    },
    {
      id: 'law',
      title: 'Changes to these terms and the law that applies',
      body: [
        'We may update these terms. The date at the top shows the latest version, and the version in place when you booked applies to that order.',
        'These terms are governed by the laws of Kenya. Nothing in them limits your rights under the Consumer Protection Act, 2012.',
      ],
    },
  ],
}

export const privacy: LegalDoc = {
  title: 'Privacy policy',
  intro: `What ${site.brand} collects about you, why, who sees it, and how to get it changed or deleted. We follow Kenya’s Data Protection Act, 2019.`,
  sections: [
    {
      id: 'who',
      title: 'Who we are',
      body: [
        `${brandAndOperator} is a laundry pickup and delivery service in ${site.city}, and is the data controller for the information described here.`,
      ],
    },
    {
      id: 'collect',
      title: 'What we collect',
      body: [
        [
          'Booking details: your name, phone number, area, address, delivery notes, and the pickup and delivery slots you choose.',
          'Order details: the services and items you book, the weight or count at pickup, your order status, and the driver assigned.',
          'Account details: the phone number or email you sign in with, your name, and any addresses you save.',
          'Payment details: the amount, the date, and whether the payment succeeded. Card and M-Pesa payments are handled by Paystack, so we never see or store your full card number or M-Pesa PIN.',
          'Newsletter: your email address, if you subscribe.',
          'Messages: what you send us on WhatsApp, by email or by phone.',
        ],
      ],
    },
    {
      id: 'use',
      title: 'How we use it',
      body: [
        [
          'To pick up, clean and deliver your laundry, and keep you updated on your order.',
          'To take payments and issue refunds.',
          'To sign you in and remember your saved addresses.',
          'To answer your questions and sort out any problems.',
          'To send the newsletter, only if you ask for it. You can unsubscribe at any time.',
          'To keep the records the law requires, such as tax records.',
        ],
        'We use your details because we need them to provide the service you booked, because the law requires it, or, for the newsletter, because you agreed.',
      ],
    },
    {
      id: 'share',
      title: 'Who we share it with',
      body: [
        'We never sell your information. We only share what each of these needs to do its job:',
        [
          'Our drivers, who see your name, phone number, address and notes for the orders they carry.',
          'Paystack, which processes M-Pesa and card payments.',
          // PLACEHOLDER — update once the backend and email provider are chosen.
          'Google Firebase, which stores orders and accounts and sends sign-in codes.',
          'Our email provider, which sends sign-in codes and the newsletter.',
          'WhatsApp (Meta), if you choose to message us there.',
          'Authorities such as the Kenya Revenue Authority, when the law requires it.',
        ],
        'Some of these providers may store data outside Kenya. When they do, we make sure the safeguards the Data Protection Act requires are in place.',
      ],
    },
    {
      id: 'browser',
      title: 'Information stored in your browser',
      body: [
        'This site keeps your basket and your signed-in session in your browser’s local storage, so they’re still there when you come back. We don’t use advertising or tracking cookies. Clearing your browser data removes them.',
      ],
    },
    {
      id: 'keep',
      title: 'How long we keep it',
      body: [
        'We keep order and payment records for five years, as Kenyan tax law requires. We keep account details until you delete your account, and your newsletter email until you unsubscribe.',
      ],
    },
    {
      id: 'rights',
      title: 'Your rights',
      body: [
        'Under the Data Protection Act, 2019 you can:',
        [
          'Ask for a copy of the information we hold about you.',
          'Ask us to correct anything that’s wrong or out of date.',
          'Ask us to delete your information, unless the law requires us to keep it.',
          'Object to how we use it, or withdraw consent, for example by unsubscribing from the newsletter.',
          'Ask for your information in a format you can take to another service.',
        ],
        'Contact us to use any of these rights. We’ll reply within 7 days. If you’re not happy with our answer, you can complain to the Office of the Data Protection Commissioner (odpc.go.ke).',
      ],
    },
    {
      id: 'security',
      title: 'Keeping it safe',
      body: [
        'We use secure connections (HTTPS) and limit access to your details to the people who need them. If a data breach could put you at risk, we’ll tell you and the Data Protection Commissioner as the law requires.',
      ],
    },
    {
      id: 'updates',
      title: 'Changes to this policy',
      body: ['If we change this policy, we’ll update the date at the top, and tell you directly if the change is significant.'],
    },
  ],
}
