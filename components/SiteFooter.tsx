import Link from 'next/link'
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '@/components/BrandIcons'
import NewsletterForm from '@/components/NewsletterForm'
import { site } from '@/data/site'
import { whatsappLink } from '@/lib/contact'

const nav = [
  { href: '/#services', label: 'Services' },
  { href: '/#how', label: 'How it works' },
  { href: '/#pricing', label: 'Pricing' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/about', label: 'About' },
  { href: '/account', label: 'Account' },
]

const legal = [
  { href: '/terms', label: 'Terms & conditions' },
  { href: '/privacy', label: 'Privacy policy' },
]

/** Shared footer: newsletter sign-up, brand, page links, social links, booking link and legal links. */
export default function SiteFooter() {
  const social = [
    { href: site.social.instagram, label: 'Instagram', Icon: InstagramIcon },
    { href: site.social.facebook, label: 'Facebook', Icon: FacebookIcon },
    { href: whatsappLink(), label: 'WhatsApp', Icon: WhatsAppIcon },
  ]

  return (
    <footer className="bg-ink px-[clamp(16px,4vw,56px)] pt-14 pb-8 text-paper">
      <section
        aria-labelledby="newsletter-title"
        className="mb-14 grid grid-cols-[minmax(0,5fr)_minmax(0,6fr)] items-end gap-x-12 gap-y-8 border-b border-paper/15 pb-14 max-lg:grid-cols-1"
      >
        <div>
          <p className="label-mono text-paper/50">Newsletter</p>
          <h2 id="newsletter-title" className="mt-3 font-display text-[clamp(2.4rem,5vw,4.5rem)] leading-[0.9] uppercase">
            Fresh offers, <br className="max-sm:hidden" />
            <span className="text-electric">no spam</span>
          </h2>
          <p className="mt-4 max-w-[42ch] text-paper/70">
            Subscribe for discounts, new areas and laundry tips from {site.brand}.
          </p>
        </div>
        <NewsletterForm />
      </section>

      <div className="grid grid-cols-[1fr_auto] items-end gap-x-10 gap-y-10 max-lg:grid-cols-1">
        <div>
          <span className="font-display text-[clamp(3rem,9vw,7rem)] leading-none uppercase">{site.brand}</span>
          <p className="label-mono mt-3 text-paper/70">
            {site.city} · {site.hours}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-12 gap-y-8 max-sm:grid-cols-1">
          <nav aria-label="Footer">
            <p className="label-mono mb-3 text-paper/50">Explore</p>
            <ul className="grid gap-2 font-mono text-xs uppercase">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="hover:text-electric">
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/book" className="text-electric hover:text-paper">
                  {site.cta} →
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <p className="label-mono mb-3 text-paper/50">Follow & chat</p>
            <ul className="grid gap-2">
              {social.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-3 font-mono text-xs uppercase hover:text-electric"
                  >
                    <span className="grid size-9 place-items-center border border-paper/30 transition-colors group-hover:border-electric">
                      <Icon className="size-[18px]" />
                    </span>
                    {label}
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap justify-between gap-3 border-t border-paper/15 pt-5 font-mono text-[11px] text-paper/50 uppercase">
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <span>
            © {new Date().getFullYear()} {site.brand}
          </span>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {legal.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-paper">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <span>M-Pesa & card accepted</span>
      </div>
    </footer>
  )
}
