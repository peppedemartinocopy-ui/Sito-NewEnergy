// Testi e dati SEO della pagina /costo-impianto-fotovoltaico.

export const COSTO_URL = 'https://newenergyfotovoltaico.it/costo-impianto-fotovoltaico';
export const COSTO_TITLE = 'Costo impianto fotovoltaico: calcolatore gratuito | New Energy';
export const COSTO_DESCRIPTION =
  'Calcola quanto costa un impianto fotovoltaico per casa tua: tre domande, stima del prezzo, accumulo sì o no e risparmio in bolletta. Poi preventivo gratuito.';

export const COSTO_FAQS = [
  {
    q: 'Quanto costa un impianto fotovoltaico per una casa?',
    a: 'Dipende da potenza, accumulo, materiali scelti e dal tetto. Per questo non c’è un prezzo unico: il calcolatore qui sopra ti dà una stima in base alle tue risposte, il prezzo preciso arriva dopo il sopralluogo.',
  },
  {
    q: 'Quanto costa un impianto fotovoltaico con accumulo?',
    a: 'La batteria è la voce che pesa di più sul totale. Serve soprattutto se consumi di sera e di notte; se consumi di giorno, spesso si può farne a meno.',
  },
  {
    q: 'Serve l’accumulo?',
    a: 'Se sei a casa di giorno, quasi sempre no: usi subito quello che producono i pannelli. Se rientri la sera, la batteria ti fa usare l’energia prodotta nelle ore di sole.',
  },
  {
    q: 'Il prezzo del calcolatore è quello definitivo?',
    a: 'No. È una stima molto approssimativa. Il prezzo preciso dipende da tetto, impianto elettrico, consumi reali e materiali scelti. Il preventivo è gratuito e senza impegno.',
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
