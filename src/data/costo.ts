// Testi e dati SEO della pagina /costo-impianto-fotovoltaico.
import { TIERS, DETRAZIONE, eur } from './pricing';

export const COSTO_URL = 'https://newenergyfotovoltaico.it/costo-impianto-fotovoltaico';
export const COSTO_TITLE = 'Costo impianto fotovoltaico: prezzi e calcolatore | New Energy';
export const COSTO_DESCRIPTION =
  'Quanto costa un impianto fotovoltaico con o senza accumulo? Prezzi indicativi per 3, 6 e 8 kW, detrazione e calcolatore gratuito. Poi preventivo preciso.';

const t = (id: string) => TIERS.find((x) => x.id === id)!;
const range = (id: string) => `${eur(t(id).min)} – ${eur(t(id).max)}`;

export const COSTO_FAQS = [
  {
    q: 'Quanto costa un impianto fotovoltaico per una casa?',
    a: `Per una casa, indicativamente da ${eur(t('3-0').min)} per un impianto da 3 kW senza accumulo a ${eur(t('8-12').max)} per un 8 kW con batteria da 12 kWh, IVA inclusa. Il prezzo reale dipende da tetto, consumi, marca dei componenti e dalla difficoltà del lavoro.`,
  },
  {
    q: 'Quanto costa un impianto fotovoltaico con accumulo?',
    a: `Con batteria i prezzi indicativi sono ${range('3-5')} per 3 kW + 5 kWh e ${range('6-10')} per 6 kW + 10 kWh. La forbice è ampia perché cambiano marca, tipo di inverter e installazione.`,
  },
  {
    q: 'Quanto costa un impianto fotovoltaico da 6 kW?',
    a: `Un 6 kW senza accumulo costa indicativamente ${range('6-0')}; con 10 kWh di batteria ${range('6-10')}. Sono cifre IVA inclusa, prima della detrazione.`,
  },
  {
    q: 'Quanto si recupera con la detrazione fiscale?',
    a: `Per l’abitazione principale la detrazione in vigore nel 2026 è del ${DETRAZIONE.primaCasa * 100}%, per gli altri immobili del ${DETRAZIONE.altro * 100}%. Non è uno sconto in fattura: si recupera in ${DETRAZIONE.anni} quote annuali di pari importo, quindi serve avere abbastanza IRPEF da scalare. Le aliquote per gli anni successivi dipendono dalla legge di bilancio: ti confermiamo quelle valide al momento del preventivo.`,
  },
  {
    q: 'In quanti anni si ripaga un impianto fotovoltaico?',
    a: 'Dipende da quanto consumi in casa durante il giorno e dal prezzo pagato. Più consumi di giorno e più usi l’energia prodotta, prima rientri. Il calcolatore qui sopra ti dà una stima per la tua bolletta, non una promessa: il dato vero lo calcoliamo sui tuoi consumi reali.',
  },
  {
    q: 'Perché i prezzi online sono così diversi?',
    a: 'Perché non si confrontano cose uguali: marca di pannelli e inverter, durata delle garanzie, tipo di struttura sul tetto, pratiche incluse o a parte, assistenza dopo. Un prezzo basso senza queste voci chiare spesso si recupera dopo, in costi extra.',
  },
  {
    q: 'Il prezzo del calcolatore è quello definitivo?',
    a: 'No. È una stima molto approssimativa fatta solo sulla bolletta. Il prezzo preciso si calcola dopo aver guardato tetto, impianto elettrico e consumi reali. Il preventivo è gratuito e senza impegno.',
  },
];

export function costoJsonLd() {
  const business = { '@id': 'https://newenergyfotovoltaico.it/#business' };
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${COSTO_URL}#pagina`,
      url: COSTO_URL,
      name: COSTO_TITLE,
      description: COSTO_DESCRIPTION,
      inLanguage: 'it-IT',
      publisher: business,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://newenergyfotovoltaico.it/' },
        { '@type': 'ListItem', position: 2, name: 'Costo impianto fotovoltaico', item: COSTO_URL },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: COSTO_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];
}
