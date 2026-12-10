/**
 * SEEKERS OF KNOWLEDGE: the ancient royal library. Shelves of bound
 * manuscripts line the walls; each question is a palm-leaf bundle with a
 * label slip, and its answer opens on a parchment leaf beneath it.
 */
import SectionHeading from '../shared/SectionHeading'
import Reveal from '../shared/Reveal'
import { AccordionItem } from '../shared/Accordion'
import { faqConfig } from '../../config/faqConfig'

const enc = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`

// One bay of shelving: three shelves of wrapped pothi bundles and stacked folios.
const SHELF = enc(
  `<svg xmlns='http://www.w3.org/2000/svg' width='260' height='300'>
    <rect width='260' height='300' fill='rgba(14,9,6,0.55)'/>
    <g fill='#3a2616'>
      <rect y='92' width='260' height='8'/><rect y='192' width='260' height='8'/><rect y='292' width='260' height='8'/>
    </g>
    <g fill='rgba(255,220,170,0.08)'><rect y='92' width='260' height='1'/><rect y='192' width='260' height='1'/><rect y='292' width='260' height='1'/></g>
    <g>
      <rect x='14' y='70' width='70' height='11' rx='5' fill='#5a3a1f'/><rect x='14' y='81' width='70' height='11' rx='5' fill='#6b2a22'/>
      <rect x='44' y='70' width='5' height='22' fill='#b08d4f' opacity='.7'/>
      <rect x='96' y='58' width='12' height='34' fill='#4a3018'/><rect x='110' y='52' width='12' height='40' fill='#5c2a1e'/><rect x='124' y='62' width='10' height='30' fill='#3f2a16'/>
      <rect x='150' y='76' width='92' height='16' rx='7' fill='#6a4826'/><rect x='194' y='76' width='5' height='16' fill='#b08d4f' opacity='.7'/>
      <rect x='20' y='170' width='86' height='11' rx='5' fill='#6b2a22'/><rect x='26' y='159' width='76' height='11' rx='5' fill='#5a3a1f'/><rect x='30' y='181' width='80' height='11' rx='5' fill='#4a3018'/>
      <rect x='62' y='159' width='5' height='33' fill='#b08d4f' opacity='.7'/>
      <rect x='132' y='150' width='12' height='42' fill='#5c2a1e'/><rect x='146' y='156' width='12' height='36' fill='#4a3018'/><rect x='160' y='148' width='12' height='44' fill='#6a4826'/><rect x='174' y='160' width='10' height='32' fill='#3f2a16'/>
      <rect x='200' y='178' width='46' height='14' rx='6' fill='#5a3a1f'/>
      <rect x='18' y='274' width='100' height='18' rx='8' fill='#5a3a1f'/><rect x='64' y='274' width='5' height='18' fill='#b08d4f' opacity='.7'/>
      <rect x='134' y='262' width='94' height='13' rx='6' fill='#6b2a22'/><rect x='140' y='275' width='86' height='17' rx='7' fill='#4a3018'/><rect x='178' y='262' width='5' height='30' fill='#b08d4f' opacity='.7'/>
    </g>
    <rect x='0' width='6' height='300' fill='#2e1d10'/><rect x='254' width='6' height='300' fill='#2e1d10'/>
  </svg>`,
)

export default function FAQ() {
  const half = Math.ceil(faqConfig.length / 2)
  const cols = [faqConfig.slice(0, half), faqConfig.slice(half)]
  return (
    <section id="faq" aria-labelledby="faq-title" className="relative overflow-hidden py-24 sm:py-32">
      {/* the library walls: shelves of manuscripts, lit by a lamp at the centre */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: SHELF,
            backgroundSize: '260px 300px',
            backgroundPosition: 'center top',
            maskImage: 'linear-gradient(90deg, black, rgba(0,0,0,.35) 30%, rgba(0,0,0,.15) 50%, rgba(0,0,0,.35) 70%, black), linear-gradient(180deg, transparent, black 15%, black 85%, transparent)',
            maskComposite: 'intersect',
            WebkitMaskImage: 'linear-gradient(90deg, black, rgba(0,0,0,.35) 30%, rgba(0,0,0,.15) 50%, rgba(0,0,0,.35) 70%, black)',
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(55%_50%_at_50%_40%,rgba(255,200,130,.10),transparent_70%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(23,20,17,.9),transparent_14%,transparent_86%,rgba(23,20,17,.9))]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="faq-title" compact kicker="Frequently asked questions" title="Seekers of Knowledge" deva="ग्रन्थालय" />
        <div className="grid gap-x-10 lg:grid-cols-2">
          {cols.map((col, c) => (
            <Reveal key={c} delay={c * 0.1} className="lg:self-start">
              {col.map((f) => (
                <AccordionItem key={f.q} title={f.q} variant="library">
                  {f.answer || <span className="italic opacity-75">To be confirmed by the organizers.</span>}
                </AccordionItem>
              ))}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
