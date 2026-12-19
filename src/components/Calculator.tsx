import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Info } from 'lucide-react';
import { BOLLETTE, CONSUMI, DETRAZIONE, TETTI, estimate, eur } from '@/data/pricing';
import { trackEvent } from '@/lib/analytics';
import { BrandsMarquee } from './BrandsMarquee';

const STEPS = 3;

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

// Disegni semplici dei tipi di tetto (stessa linea, colore del testo).
const ROOF_ICONS: Record<string, JSX.Element> = {
  falde: (
    <svg viewBox="0 0 48 48" className="w-11 h-11" aria-hidden="true" {...S}>
      <path d="M4 24 24 8l20 16" />
      <path d="M9 21v19h30V21" />
      <path d="M14 20l5-4M22 17l5-4M30 21l5-4" opacity=".55" />
      <path d="M20 40V30h8v10" />
    </svg>
  ),
  piano: (
    <svg viewBox="0 0 48 48" className="w-11 h-11" aria-hidden="true" {...S}>
      <path d="M5 18h38v5H5z" />
      <path d="M9 23v17h30V23" />
      <path d="M10 18v-4h6v4M32 18v-3h4v3" />
      <path d="M19 40v-9h10v9" />
    </svg>
  ),
  lamiera: (
    <svg viewBox="0 0 48 48" className="w-11 h-11" aria-hidden="true" {...S}>
      <path d="M4 20 24 10l20 10" />
      <path d="M8 18v22h32V18" />
      <path d="M14 22v18M20 22v18M26 22v18M32 22v18" opacity=".45" />
      <path d="M17 40v-8h14v8" />
    </svg>
  ),
  condominio: (
    <svg viewBox="0 0 48 48" className="w-11 h-11" aria-hidden="true" {...S}>
      <path d="M11 42V8h18v34M29 18h8v24" />
      <path d="M16 14h3M21 14h3M16 21h3M21 21h3M16 28h3M21 28h3M32 25h2M32 32h2" />
      <path d="M8 42h34M18 42v-6h4v6" />
    </svg>
  ),
  nonso: (
    <svg viewBox="0 0 48 48" className="w-11 h-11" aria-hidden="true" {...S}>
      <path d="M4 24 24 8l20 16" />
      <path d="M9 21v19h30V21" />
      <path d="M20 27a4 4 0 1 1 6 3.4c-1.4.8-2 1.5-2 3M24 37.5v.1" />
    </svg>
  ),
};

function Option({ label, hint, icon, active, onClick }: { label: string; hint?: string; icon?: JSX.Element; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`w-full text-left px-5 py-4 rounded-xl border transition-all ${icon ? 'flex items-center gap-4 ' : ''}${
        active ? 'bg-brand-green text-white border-brand-green' : 'bg-white text-ink-900 border-ink-900/15 hover:border-brand-green/60'
      }`}
    >
      {icon && <span className={`shrink-0 ${active ? 'text-white' : 'text-brand-green'}`}>{icon}</span>}
      <span className="min-w-0">
      <span className="font-semibold">{label}</span>
      {hint && <span className={`block text-sm mt-0.5 ${active ? 'text-white/85' : 'text-ink-700/70'}`}>{hint}</span>}
      </span>
    </button>
  );
}

export function Calculator() {
  const [step, setStep] = useState(0);
  const [tetto, setTetto] = useState<string | null>(null);
  const [bolletta, setBolletta] = useState<string | null>(null);
  const [consumi, setConsumi] = useState<string | null>(null);

  const done = step >= STEPS;
  const est = useMemo(() => {
    if (!bolletta || !consumi) return null;
    return estimate(BOLLETTE.find((x) => x.id === bolletta)!.value, consumi);
  }, [bolletta, consumi]);

  const pick = (set: (v: string) => void, v: string) => {
    set(v);
    setTimeout(() => setStep((s) => s + 1), 180);
  };

  const goToForm = () => {
    if (!est) return;
    const msg =
      `${TETTI.find((x) => x.id === tetto)!.label}. ` +
      `Bolletta: ${BOLLETTE.find((x) => x.id === bolletta)!.label} al mese. ` +
      `Consumi: ${CONSUMI.find((x) => x.id === consumi)!.label.toLowerCase()}. ` +
      `Impianto stimato: ${est.tier.kw} kW${est.battery ? ` con accumulo da ${est.tier.kwh} kWh` : ' senza accumulo'}, ` +
      `${eur(est.tier.min)} – ${eur(est.tier.max)}. Vorrei un preventivo preciso.`;
    const ta = document.querySelector<HTMLTextAreaElement>('#contattaci textarea[name="messaggio"]');
    if (ta) {
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
      setter?.call(ta, msg);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    }
    trackEvent('calculator_cta', { event_category: 'calculator', kw: est.tier.kw, kwh: est.tier.kwh });
    document.getElementById('contattaci')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
    <div className="rounded-3xl bg-white border border-ink-900/10 shadow-card p-5 sm:p-8">
      {!done && (
        <div>
          <div className="flex items-center justify-between text-sm text-ink-700/75">
            <span>Domanda {step + 1} di {STEPS}</span>
            {step > 0 && (
              <button type="button" onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1 font-semibold hover:text-ink-900">
                <ArrowLeft className="w-4 h-4" /> Indietro
              </button>
            )}
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-ink-900/10 overflow-hidden">
            <div className="h-full bg-brand-green transition-all" style={{ width: `${((step + 1) / STEPS) * 100}%` }} />
          </div>

          {step === 0 && (
            <div className="mt-6">
              <h2 className="font-display font-bold text-xl sm:text-2xl text-ink-900">Che tipo di tetto hai?</h2>
              <div className="mt-5 grid gap-3">
                {TETTI.map((o) => <Option key={o.id} label={o.label} icon={ROOF_ICONS[o.id]} active={tetto === o.id} onClick={() => pick(setTetto, o.id)} />)}
              </div>
            </div>
          )}
          {step === 1 && (
            <div className="mt-6">
              <h2 className="font-display font-bold text-xl sm:text-2xl text-ink-900">Quanto paghi di luce al mese, in media?</h2>
              <div className="mt-5 grid gap-3">
                {BOLLETTE.map((o) => <Option key={o.id} label={o.label} active={bolletta === o.id} onClick={() => pick(setBolletta, o.id)} />)}
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="mt-6">
              <h2 className="font-display font-bold text-xl sm:text-2xl text-ink-900">Consumi più di giorno o più di sera e di notte?</h2>
              <div className="mt-5 grid gap-3">
                {CONSUMI.map((o) => <Option key={o.id} label={o.label} hint={o.hint} active={consumi === o.id} onClick={() => pick(setConsumi, o.id)} />)}
              </div>
            </div>
          )}
        </div>
      )}

      {done && est && (
        <div aria-live="polite">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-green-dark">La tua stima</p>
          <h2 className="mt-2 font-display font-bold text-2xl text-ink-900">
            Impianto da {est.tier.kw} kW {est.battery ? `con accumulo da ${est.tier.kwh} kWh` : 'senza accumulo'}
          </h2>
          <p className="mt-2 text-ink-700/90">
            {est.battery
              ? 'Consumi soprattutto quando il sole non c’è: la batteria ti permette di usare di sera l’energia prodotta di giorno.'
              : 'Consumi soprattutto di giorno, quando i pannelli producono: per te la batteria non è necessaria.'}
          </p>

          <div className="mt-5 rounded-2xl bg-[#f4f9ee] border border-brand-green/20 p-5 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-ink-700/70">Prezzo indicativo, IVA inclusa</p>
                <p className="mt-1 font-display font-bold text-2xl text-ink-900">{eur(est.tier.min)} – {eur(est.tier.max)}</p>
              </div>
              <div>
                <p className="text-xs text-ink-700/70">Dopo la detrazione del {DETRAZIONE.rate * 100}%</p>
                <p className="mt-1 font-display font-bold text-2xl text-brand-green-dark">
                  {eur(est.tier.min * (1 - DETRAZIONE.rate))} – {eur(est.tier.max * (1 - DETRAZIONE.rate))}
                </p>
                <p className="text-xs text-ink-700/70">recuperati in {DETRAZIONE.anni} anni</p>
              </div>
            </div>
            <div className="border-t border-brand-green/20 pt-4">
              <p className="text-xs text-ink-700/70">Risparmio in bolletta</p>
              <p className="mt-1 font-display font-bold text-xl text-ink-900">circa {eur(est.savingsYear)} l’anno</p>
            </div>
          </div>

          <p className="mt-4 text-sm text-ink-800 leading-relaxed">
            Il prezzo varia in base ai materiali scelti: marca e modello di pannelli, inverter e batteria.
          </p>
          <div className="mt-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-700/60 mb-2">Marchi con cui lavoriamo</p>
            <BrandsMarquee />
          </div>

          {tetto === 'condominio' && (
            <p className="mt-4 text-sm rounded-lg border-l-4 border-brand-orange bg-brand-orange/10 px-4 py-3 text-ink-900">
              Con il tetto in comune serve il via libera del condominio. Ti diciamo noi come muoverti.
            </p>
          )}

          <p className="mt-4 flex gap-2 text-xs text-ink-700/75 leading-relaxed">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            Stima molto approssimativa, fatta solo sulle tue risposte. Il prezzo preciso dipende dal sopralluogo. La
            detrazione del {DETRAZIONE.rate * 100}% vale per l’abitazione principale (aliquota 2026, per gli anni dopo dipende dalla
            legge di bilancio). Non è uno sconto in fattura: il costo lo anticipi tu e la recuperi dall’IRPEF in {DETRAZIONE.anni} quote annuali.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={goToForm}
              className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-green-deep text-white font-semibold hover:bg-[#356a19] transition-all hover:-translate-y-0.5"
            >
              Voglio un preventivo preciso
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button type="button" onClick={() => setStep(0)} className="px-5 py-3.5 rounded-xl border border-ink-900/15 font-semibold text-ink-800 hover:bg-ink-900/5">
              Rifai il calcolo
            </button>
          </div>
        </div>
      )}
    </div>
    {!done && (
      <div className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-700/60 mb-2 text-center">Marchi con cui lavoriamo</p>
        <BrandsMarquee />
      </div>
    )}
    </>
  );
}
