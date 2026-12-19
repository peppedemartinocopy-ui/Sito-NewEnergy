import { AlertTriangle } from 'lucide-react';
import { useHashScroll } from '@/lib/useHashScroll';
import { COSTO_FAQS } from '@/data/costo';
import { TIERS, DETRAZIONE, PRICING_CONFIRMED, eur } from '@/data/pricing';
import { Header, type NavLink } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { FloatingWhatsApp } from '@/components/FloatingWhatsApp';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { FAQ } from '@/components/FAQ';
import { Contact } from '@/components/Contact';
import { Qualifiche } from '@/components/Qualifiche';
import { Calculator } from '@/components/Calculator';

const NAV: NavLink[] = [
  { href: '#calcolatore', label: 'Calcolatore' },
  { href: '#prezzi', label: 'Prezzi' },
  { href: '#fattori', label: 'Cosa cambia il prezzo' },
  { href: '#detrazione', label: 'Detrazione' },
  { href: '#faq', label: 'FAQ' },
  { href: '/', label: 'Home' },
];

const FATTORI = [
  ['Potenza e accumulo', 'Più kW e più kWh di batteria, più costa. La batteria è la voce che pesa di più.'],
  ['Marca dei componenti', 'Pannelli e inverter di fascia diversa hanno prezzi e garanzie diverse.'],
  ['Tetto e installazione', 'Tegole, lamiera, tetto piano o una struttura complicata cambiano ore di lavoro e materiali.'],
  ['Impianto elettrico di casa', 'Se quello esistente va sistemato per essere a norma, il lavoro si aggiunge.'],
  ['Pratiche e assistenza', 'Distributore, GSE e supporto dopo l’installazione: verifica che siano dentro il prezzo.'],
];

export default function CostoPage() {
  useHashScroll();

  return (
    <div className="min-h-screen bg-white text-ink-900 font-body">
      <Header links={NAV} logoHref="/" />
      <main>
        {!PRICING_CONFIRMED && (
          <div className="pt-[72px] bg-brand-orange/90 text-ink-900 text-sm font-semibold">
            <div className="max-w-container mx-auto px-4 py-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              BOZZA: fasce di prezzo da confermare. Pagina non indicizzata.
            </div>
          </div>
        )}

        <section id="top" className="bg-ink-900 pt-16 pb-14" style={PRICING_CONFIRMED ? { paddingTop: 112 } : undefined}>
          <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <h1 className="text-3xl sm:text-4xl lg:text-[2.9rem] font-extrabold text-white leading-[1.1]">
                Quanto costa un impianto fotovoltaico?{' '}
                <span className="block text-[#8fbf6c] mt-1">Calcolalo per casa tua.</span>
              </h1>
              <p className="mt-6 text-lg text-white/85 leading-relaxed max-w-2xl">
                Tre domande e ti diciamo un ordine di prezzo, con la detrazione e il risparmio in bolletta. Non è un
                preventivo: è per capire se ha senso parlarne. Il prezzo preciso lo facciamo dopo aver visto il tetto.
              </p>
            </div>
          </div>
        </section>

        <section id="calcolatore" className="py-12 lg:py-16 bg-gradient-to-b from-[#f4f9ee] to-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <Calculator />
          </div>
        </section>

        <section id="prezzi" className="py-16 lg:py-20 bg-white">
          <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Prezzi"
              title={<>Costo impianto fotovoltaico: <span className="text-gradient-green">le fasce indicative</span></>}
              subtitle="Prezzi chiavi in mano, IVA inclusa, prima della detrazione. Servono a orientarsi, non sostituiscono il preventivo."
            />
            <Reveal>
              <div className="mt-10 max-w-3xl mx-auto overflow-hidden rounded-2xl border border-ink-900/10 shadow-card">
                <table className="w-full text-left text-[15px]">
                  <caption className="sr-only">Costo indicativo per configurazione</caption>
                  <thead className="bg-[#f4f9ee] text-ink-900">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-semibold">Configurazione</th>
                      <th scope="col" className="px-4 py-3 font-semibold">Prezzo indicativo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TIERS.map((t) => (
                      <tr key={t.id} className="border-t border-ink-900/8">
                        <td className="px-4 py-3">
                          {t.kw} kW {t.kwh ? `+ accumulo ${t.kwh} kWh` : 'senza accumulo'}
                        </td>
                        <td className="px-4 py-3 font-semibold">{eur(t.min)} – {eur(t.max)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="fattori" className="py-16 lg:py-20 bg-[#f4f9ee]">
          <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Il prezzo reale"
              title={<>Cosa fa salire o scendere <span className="text-gradient-green">il costo</span></>}
            />
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
              {FATTORI.map(([t, d], i) => (
                <Reveal key={t} delay={i * 50}>
                  <div className="h-full p-6 rounded-2xl bg-white border border-ink-900/8 shadow-card">
                    <h3 className="font-display font-bold text-lg text-ink-900">{t}</h3>
                    <p className="mt-2 text-[15px] text-ink-700/85 leading-relaxed">{d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="detrazione" className="py-16 lg:py-20 bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <SectionHeading
              eyebrow="Detrazione"
              title={<>Quanto torna indietro con la <span className="text-gradient-green">detrazione</span></>}
            />
            <Reveal>
              <div className="mt-8 space-y-4 text-[16px] text-ink-700/90 leading-relaxed">
                <p>
                  Nel 2026 la detrazione sul fotovoltaico è del {DETRAZIONE.primaCasa * 100}% se l’impianto è
                  sull’abitazione principale e del {DETRAZIONE.altro * 100}% negli altri casi. Si recupera in{' '}
                  {DETRAZIONE.anni} anni, in quote uguali, sull’IRPEF.
                </p>
                <p>
                  Due cose da sapere: non è uno sconto in fattura, quindi il costo lo anticipi tu; e serve avere IRPEF
                  sufficiente da scalare ogni anno. Le aliquote degli anni successivi le decide la legge di bilancio:
                  ti confermiamo quelle in vigore quando fai il preventivo.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        <FAQ items={COSTO_FAQS} />
        <Contact />
        <Qualifiche />
      </main>
      <Footer homePrefix="/" />
      <FloatingWhatsApp />
    </div>
  );
}
