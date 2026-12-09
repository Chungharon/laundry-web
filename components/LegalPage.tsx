import { WhatsAppIcon } from '@/components/BrandIcons'
import SiteBar from '@/components/SiteBar'
import SiteFooter from '@/components/SiteFooter'
import type { LegalDoc } from '@/data/legal'
import { site } from '@/data/site'
import { whatsappLink } from '@/lib/contact'

/** Layout shared by the Terms and Privacy pages: title, contents list, numbered sections, contact box. */
export default function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <div>
      <div className="p-6 pb-0 max-sm:p-4 max-sm:pb-0">
        <SiteBar />
      </div>

      <header className="px-[clamp(16px,4vw,56px)] pt-[clamp(48px,8vw,110px)] pb-[clamp(32px,5vw,64px)]">
        <p className="label-mono text-ink/60">Last updated {site.legal.updated}</p>
        <h1 className="mt-4 max-w-[14ch] font-display text-[clamp(3.5rem,10vw,9rem)] leading-[0.85] text-cobalt uppercase">
          {doc.title}
        </h1>
        <p className="mt-8 max-w-[48ch] text-[clamp(1.1rem,2vw,1.4rem)] leading-snug font-medium tracking-tight">{doc.intro}</p>
      </header>

      <div className="grid grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-12 border-t border-ink px-[clamp(16px,4vw,56px)] py-[clamp(40px,6vw,88px)] max-lg:grid-cols-1">
        <nav aria-label="On this page" className="lg:sticky lg:top-10 lg:h-fit">
          <p className="label-mono mb-4 text-ink/50">On this page</p>
          <ol className="grid gap-2 font-mono text-xs uppercase">
            {doc.sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="flex gap-3 hover:text-cobalt">
                  <span className="text-ink/40">{String(i + 1).padStart(2, '0')}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="grid max-w-[68ch] gap-12">
          {doc.sections.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-8">
              <h2 id={`${s.id}-title`} className="flex items-baseline gap-4 text-[clamp(1.5rem,2.6vw,2rem)] leading-tight font-extrabold tracking-[-0.03em]">
                <span className="font-mono text-sm font-normal text-ember-deep">{String(i + 1).padStart(2, '0')}</span>
                {s.title}
              </h2>
              <div className="mt-4 grid gap-4 text-[17px] leading-relaxed text-ink/85">
                {s.body.map((block, j) =>
                  typeof block === 'string' ? (
                    <p key={j}>{block}</p>
                  ) : (
                    <ul key={j} className="grid gap-2">
                      {block.map((item) => (
                        <li key={item} className="relative pl-6 before:absolute before:top-[0.7em] before:left-0 before:h-px before:w-3 before:bg-ember">
                          {item}
                        </li>
                      ))}
                    </ul>
                  )
                )}
              </div>
            </section>
          ))}

          <section aria-labelledby="contact-title" className="border border-ink p-[clamp(20px,3vw,36px)] shadow-[8px_8px_0_var(--color-cobalt)]">
            <h2 id="contact-title" className="text-2xl font-extrabold tracking-[-0.03em]">
              Questions?
            </h2>
            <p className="mt-2 text-[17px] leading-relaxed text-ink/85">
              Get in touch with {site.brand} about anything on this page.
            </p>
            <ul className="mt-5 grid gap-2 font-mono text-xs uppercase">
              <li>
                <a href={`mailto:${site.contact.email}`} className="underline underline-offset-4 hover:text-cobalt">
                  {site.contact.email}
                </a>
              </li>
              <li>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 underline underline-offset-4 hover:text-cobalt"
                >
                  <WhatsAppIcon className="size-4" /> Chat on WhatsApp
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </section>
        </div>
      </div>

      <SiteFooter />
    </div>
  )
}
