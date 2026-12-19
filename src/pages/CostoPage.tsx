import { AlertTriangle } from 'lucide-react';
import { useHashScroll } from '@/lib/useHashScroll';
import { COSTO_FAQS } from '@/data/costo';
import { PRICING_CONFIRMED } from '@/data/pricing';
import { Header, type NavLink } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { FloatingWhatsApp } from '@/components/FloatingWhatsApp';
import { FAQ } from '@/components/FAQ';
import { Contact } from '@/components/Contact';
import { Calculator } from '@/components/Calculator';

const NAV: NavLink[] = [
  { href: '#calcolatore', label: 'Calcolatore' },
  { href: '#contattaci', label: 'Preventivo' },
  { href: '#faq', label: 'FAQ' },
  { href: '/', label: 'Home' },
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

        <section id="top" className="bg-ink-900 pb-12" style={{ paddingTop: PRICING_CONFIRMED ? 112 : 48 }}>
          <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="max-w-3xl text-3xl sm:text-4xl lg:text-[2.7rem] font-extrabold text-white leading-[1.1]">
              Quanto costa un impianto fotovoltaico?{' '}
              <span className="block text-[#8fbf6c] mt-1">Calcolalo in 30 secondi.</span>
            </h1>
            <p className="mt-5 text-lg text-white/85 leading-relaxed max-w-2xl">
              Tre domande e ti diciamo quanto costa più o meno un impianto per casa tua, se ti serve la batteria e
              quanto puoi risparmiare in bolletta.
            </p>
          </div>
        </section>

        <section id="calcolatore" className="py-10 lg:py-14 bg-gradient-to-b from-[#f4f9ee] to-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <Calculator />
          </div>
        </section>

        <Contact />

        <section className="py-14 bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 text-[16px] text-ink-700/90 leading-relaxed space-y-4">
            <h2 className="font-display font-bold text-2xl text-ink-900">Costo di un impianto fotovoltaico: cosa conta davvero</h2>
            <p>
              Il costo di un impianto fotovoltaico dipende da quanti kW servono ai tuoi consumi, dall’eventuale
              batteria di accumulo e dai materiali scelti: marca di pannelli, inverter e batteria. Contano anche il tipo
              di tetto e lo stato dell’impianto elettrico di casa.
            </p>
            <p>
              Per questo il calcolatore parte da tre dati: tetto, bolletta e orari in cui consumi. Se usi la luce
              soprattutto di giorno, spesso i soli pannelli bastano. Se consumi la sera, la batteria fa la differenza.
              La stima ti serve per orientarti; il prezzo preciso lo diamo dopo aver guardato il tetto.
            </p>
          </div>
        </section>

        <FAQ items={COSTO_FAQS} />
      </main>
      <Footer homePrefix="/" />
      <FloatingWhatsApp />
    </div>
  );
}
