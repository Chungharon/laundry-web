'use client'

import { useId, useState } from 'react'
import { faq } from '@/data/faq'
import { site } from '@/data/site'
import { cn } from '@/lib/utils'

/** Questions in hairline rows; one open at a time. */
export default function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  const base = useId()

  // Structured data so search engines can show the answers
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 bg-sky/40 px-[clamp(16px,4vw,56px)] py-[clamp(56px,8vw,120px)] max-lg:grid-cols-1"
    >
      <div className="lg:sticky lg:top-10 lg:h-fit">
        <h2 id="faq-title" data-fx="lines" className="font-display text-[clamp(3.6rem,7.4vw,8rem)] leading-[0.82] text-cobalt uppercase max-lg:text-[clamp(3.6rem,15vw,8rem)]">
          Questions
        </h2>
        <p data-fx="rise" className="mt-5 max-w-[34ch] text-[16px] leading-relaxed">
          Anything else? Call or WhatsApp us · {site.hours}.
        </p>
      </div>

      <ul className="border-t border-ink">
        {faq.map((f, i) => {
          const isOpen = open === i
          const id = `${base}-${i}`
          return (
            <li key={f.q} data-fx="rise" className="border-b border-ink">
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={id}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="group flex w-full items-center justify-between gap-6 py-5 text-left"
                >
                  <span className={cn('text-[clamp(1.1rem,1.8vw,1.45rem)] font-semibold tracking-tight transition-colors', isOpen ? 'text-cobalt' : 'group-hover:text-cobalt')}>
                    {f.q}
                  </span>
                  <span aria-hidden="true" className="relative size-4 shrink-0">
                    <span className="absolute top-1/2 left-0 h-0.5 w-4 -translate-y-1/2 bg-current" />
                    <span
                      className={cn(
                        'absolute top-1/2 left-0 h-0.5 w-4 -translate-y-1/2 bg-current transition-transform duration-300',
                        isOpen ? 'rotate-0' : 'rotate-90'
                      )}
                    />
                  </span>
                </button>
              </h3>
              <div
                id={id}
                role="region"
                aria-label={f.q}
                className={cn('grid transition-[grid-template-rows] duration-400 ease-[var(--ease-out-expo)] motion-reduce:transition-none', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
              >
                <div className="overflow-hidden">
                  <p className="max-w-[60ch] pb-6 text-[16px] leading-relaxed text-ink/80">{f.a}</p>
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    </section>
  )
}

