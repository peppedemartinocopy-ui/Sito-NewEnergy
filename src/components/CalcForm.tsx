import { useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, Send, MessageCircle } from 'lucide-react';
import { trackFormSubmit, trackWhatsAppClick } from '@/lib/analytics';
import { WHATSAPP_HREF } from '@/lib/whatsapp';
import { COMUNI, PROVENIENZE, LEAD_WEBHOOK, Field, inputCls, getTrackingParams, type Status } from './Contact';

// Modulo mostrato in fondo al calcolatore. Stesso webhook e stessi campi del modulo del sito
// (i campi che qui non si chiedono arrivano vuoti, come quando erano facoltativi).
export function CalcForm({ message }: { message: string }) {
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const openedAt = useRef(Date.now());

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');
    const form = e.currentTarget;
    const formData = new FormData(form);
    if (String(formData.get('sito_web') ?? '').trim() !== '') {
      setStatus('success');
      return;
    }
    formData.delete('sito_web');
    const payload = {
      nome: '', telefono: '', email: '', comune: '', tipo: '', tempistica: '', provenienza: '', messaggio: '',
      ...Object.fromEntries(formData.entries()),
    };
    try {
      const res = await fetch(LEAD_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          source: 'website_newenergy',
          submittedAt: new Date().toISOString(),
          fillMs: Date.now() - openedAt.current,
          pageUrl: window.location.href,
          ...getTrackingParams(),
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      trackFormSubmit(String(payload.provenienza || ''));
      setStatus('success');
    } catch {
      setStatus('error');
      setErrorMsg('Non siamo riusciti a inviare la richiesta. Riprova o scrivici su WhatsApp.');
    }
  };

  if (status === 'success') {
    return (
      <div className="py-8 text-center">
        <div className="grid place-items-center w-16 h-16 rounded-full bg-brand-green/15 text-brand-green-dark mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h3 className="mt-5 font-display font-bold text-2xl text-ink-900">Grazie! Abbiamo ricevuto la tua richiesta.</h3>
        <p className="mt-3 text-ink-700/80 max-w-md mx-auto">Ti ricontatteremo entro 24 ore per parlare del tuo impianto.</p>
        <a
          href={WHATSAPP_HREF}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackWhatsAppClick('calculator_success')}
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-green text-white font-semibold hover:bg-[#356a19] transition-all"
        >
          <MessageCircle className="w-4 h-4" /> Scrivici ora su WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form id="form-lead" data-clarity-mask="True" onSubmit={handleSubmit} className="space-y-3">
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden">
        <label>
          Sito web
          <input type="text" name="sito_web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <Field label="Nome e cognome" required>
          <input type="text" name="nome" required placeholder="Mario Rossi" className={inputCls} />
        </Field>
        <Field label="Telefono" required>
          <input type="tel" name="telefono" required placeholder="333 1234567" className={inputCls} />
        </Field>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <Field label="Email">
          <input type="email" name="email" placeholder="mario@email.it" className={inputCls} />
        </Field>
        <Field label="Comune" required>
          <select name="comune" required defaultValue="" className={inputCls}>
            <option value="" disabled>Seleziona…</option>
            {COMUNI.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Come ci hai trovato?">
        <div className="flex flex-wrap gap-2">
          {PROVENIENZE.map((t) => (
            <label key={t.value} className="cursor-pointer">
              <input type="radio" name="provenienza" value={t.value} className="peer sr-only" />
              <span className="inline-flex items-center px-4 py-2.5 rounded-xl border border-ink-900/12 bg-white text-sm font-medium text-ink-800 peer-checked:bg-brand-green peer-checked:text-white peer-checked:border-brand-green peer-focus-visible:ring-2 peer-focus-visible:ring-brand-green/30 transition-all">
                {t.label}
              </span>
            </label>
          ))}
        </div>
      </Field>
      <Field label="Il tuo messaggio">
        <textarea name="messaggio" rows={4} defaultValue={message} className={inputCls} />
      </Field>
      <label className="flex items-start gap-3 text-xs text-ink-700/70 leading-relaxed">
        <input type="checkbox" required className="mt-0.5 accent-brand-green" />
        <span>
          Ho letto e accetto l'
          <a href="/privacy.html" target="_blank" rel="noopener noreferrer" className="underline hover:text-brand-green transition-colors">
            informativa sulla privacy
          </a>
          . Autorizzo New Energy a trattare i miei dati per essere ricontattato. (Richiesto)
        </span>
      </label>
      {status === 'error' && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">{errorMsg}</p>
      )}
      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-brand-green text-white text-[17px] font-bold hover:bg-[#356a19] transition-all disabled:opacity-60"
      >
        {status === 'loading' ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Invio in corso…</>
        ) : (
          <>Voglio un preventivo preciso <Send className="w-4 h-4" /></>
        )}
      </button>
      <p className="text-center text-sm text-ink-700/70">Ti richiamiamo entro 24 ore, senza impegno.</p>
    </form>
  );
}
