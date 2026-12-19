import { useMemo, useState } from 'react';
import { ArrowRight, Info } from 'lucide-react';
import { BOLLETTE, DETRAZIONE, estimate, eur } from '@/data/pricing';
import { trackEvent } from '@/lib/analytics';

function Choice({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
        active
          ? 'bg-brand-green text-white border-brand-green shadow-sm'
          : 'bg-white text-ink-800 border-ink-900/15 hover:border-brand-green/60'
      }`}
    >
      {label}
    </button>
  );
}

export function Calculator() {
  const [bolletta, setBolletta] = useState<string | null>(null);
  const [accumulo, setAccumulo] = useState<boolean | null>(null);
  const [primaCasa, setPrimaCasa] = useState<boolean | null>(null);

  const est = useMemo(() => {
    if (!bolletta || accumulo === null || primaCasa === null) return null;
    const b = BOLLETTE.find((x) => x.id === bolletta)!;
    return estimate(b.value, accumulo, primaCasa);
  }, [bolletta, accumulo, primaCasa]);

  const goToForm = () => {
    if (!est) return;
    const b = BOLLETTE.find((x) => x.id === bolletta)!;
    const msg =
      `[Dal calcolatore] Bolletta ${b.label}/mese; ${est.tier.kw} kW` +
      (est.tier.kwh ? ` + ${est.tier.kwh} kWh` : ' senza accumulo') +
      `; ${primaCasa ? 'abitazione principale' : 'altro immobile'}. Stima mostrata: ${eur(est.tier.min)} – ${eur(est.tier.max)}. Vorrei il prezzo preciso.`;
    const ta = document.querySelector<HTMLTextAreaElement>('#contattaci textarea[name="messaggio"]');
    if (ta) {
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
      setter?.call(ta, msg);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    }
    trackEvent('calculator_cta', { event_category: 'calculator', kw: est.tier.kw, kwh: est.tier.kwh });
    document.getElementById('contattaci')?.scrollIntoView({ behavior: 'smooth' });
  };

  const rate = primaCasa ? DETRAZIONE.primaCasa : DETRAZIONE.altro;

  return (
    <div className="rounded-3xl bg-white border border-ink-900/10 shadow-card p-5 sm:p-8">
      <div className="space-y-6">
        <div>
          <p className="font-semibold text-ink-900">1. Quanto paghi di luce al mese, in media?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {BOLLETTE.map((b) => (
              <Choice key={b.id} label={b.label} active={bolletta === b.id} onClick={() => setBolletta(b.id)} />
            ))}
          </div>
        </div>
        <div>
          <p className="font-semibold text-ink-900">2. Vuoi la batteria di accumulo?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Choice label="Sì, con accumulo" active={accumulo === true} onClick={() => setAccumulo(true)} />
            <Choice label="No, solo pannelli" active={accumulo === false} onClick={() => setAccumulo(false)} />
          </div>
        </div>
        <div>
          <p className="font-semibold text-ink-900">3. L’impianto va sulla tua abitazione principale?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Choice label="Sì, è la mia prima casa" active={primaCasa === true} onClick={() => setPrimaCasa(true)} />
            <Choice label="No, seconda casa o altro" active={primaCasa === false} onClick={() => setPrimaCasa(false)} />
          </div>
        </div>
      </div>

      <div aria-live="polite" className="mt-8">
        {!est ? (
          <p className="text-sm text-ink-700/70">Rispondi alle tre domande: la stima compare qui.</p>
        ) : (
          <div className="rounded-2xl bg-[#f4f9ee] border border-brand-green/20 p-5 sm:p-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-green-dark">Stima indicativa</p>
            <p className="mt-2 text-ink-800">
              Per i tuoi consumi un impianto da{' '}
              <strong>
                {est.tier.kw} kW{est.tier.kwh ? ` con accumulo da ${est.tier.kwh} kWh` : ' senza accumulo'}
              </strong>
              .
            </p>
            <dl className="mt-5 grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs text-ink-700/70">Prezzo, IVA inclusa</dt>
                <dd className="mt-1 font-display font-bold text-xl text-ink-900">
                  {eur(est.tier.min)} – {eur(est.tier.max)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-700/70">Dopo la detrazione del {Math.round(rate * 100)}%</dt>
                <dd className="mt-1 font-display font-bold text-xl text-ink-900">
                  {eur(est.netMin)} – {eur(est.netMax)}
                </dd>
                <dd className="text-xs text-ink-700/70">recuperati in {DETRAZIONE.anni} anni</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-700/70">Risparmio in bolletta</dt>
                <dd className="mt-1 font-display font-bold text-xl text-ink-900">
                  circa {eur(est.savingsYear)} l’anno
                </dd>
                <dd className="text-xs text-ink-700/70">
                  rientro stimato, detrazione inclusa: {Math.round(est.paybackMin)}–{Math.round(est.paybackMax)} anni
                </dd>
              </div>
            </dl>
            <p className="mt-5 flex gap-2 text-xs text-ink-700/75 leading-relaxed">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              Stima molto approssimativa, calcolata solo sulla bolletta. Non tiene conto di tetto, esposizione,
              ombre, consumi reali e componenti scelti. La detrazione non è uno sconto immediato: si recupera
              dall’IRPEF in {DETRAZIONE.anni} quote annuali.
            </p>
            <button
              type="button"
              onClick={goToForm}
              className="group mt-5 inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-green-deep text-white font-semibold hover:bg-[#356a19] transition-all hover:-translate-y-0.5"
            >
              Voglio il prezzo preciso per casa mia
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
