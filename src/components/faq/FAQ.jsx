import SectionHeading from '../shared/SectionHeading'
import Reveal from '../shared/Reveal'
import { AccordionItem } from '../shared/Accordion'
import { faqConfig } from '../../config/faqConfig'

export default function FAQ() {
  const half = Math.ceil(faqConfig.length / 2)
  const cols = [faqConfig.slice(0, half), faqConfig.slice(half)]
  return (
    <section id="faq" aria-labelledby="faq-title" className="sandstone relative py-28 sm:py-36">
      <div className="absolute inset-0 jali-bg opacity-[0.035]" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="faq-title" kicker="Frequently asked questions" title="Seekers of Knowledge" />
        <div className="grid gap-x-12 lg:grid-cols-2">
          {cols.map((col, c) => (
            <Reveal key={c} delay={c * 0.1}>
              {col.map((f) => (
                <AccordionItem key={f.q} title={f.q}>
                  {f.answer || <span className="text-sand/70 italic">To be confirmed by the organizers.</span>}
                </AccordionItem>
              ))}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
