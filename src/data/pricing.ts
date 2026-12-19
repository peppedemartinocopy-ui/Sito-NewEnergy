// Dati del calcolatore /costo-impianto-fotovoltaico. UNICO posto da modificare.
// Finché PRICING_CONFIRMED è false la pagina resta in bozza: noindex, fuori dalla sitemap,
// senza link nel footer e con un avviso visibile.

export const PRICING_CONFIRMED = false;

export type Tier = {
  id: string;
  kw: number;
  kwh: number; // 0 = senza accumulo
  min: number; // € IVA inclusa
  max: number;
};

// Non sono mostrati come listino: il calcolatore ne usa uno e dà la forbice.
// ATTENZIONE: valori PROVVISORI. Solo "3 kW + 5 kWh" e "6 kW + 10 kWh" derivano da offerte reali (Solplanet / Huawei);
// le altre righe sono stime da sostituire con i prezzi veri di Gustavo.
export const TIERS: Tier[] = [
  { id: '3-0', kw: 3, kwh: 0, min: 4500, max: 6000 },
  { id: '3-5', kw: 3, kwh: 5, min: 7900, max: 9900 },
  { id: '6-0', kw: 6, kwh: 0, min: 7500, max: 10000 },
  { id: '6-10', kw: 6, kwh: 10, min: 9500, max: 15100 },
  { id: '8-0', kw: 8, kwh: 0, min: 9500, max: 12500 },
  { id: '8-12', kw: 8, kwh: 12, min: 13500, max: 18500 },
];

export const TETTI = [
  { id: 'falde', label: 'Tetto a falde (tegole o coppi)' },
  { id: 'piano', label: 'Tetto piano o lastrico solare' },
  { id: 'lamiera', label: 'Lamiera o capannone' },
  { id: 'condominio', label: 'Condominio, tetto in comune' },
  { id: 'nonso', label: 'Non lo so' },
];

// Bolletta media mensile (fasce) -> valore centrale usato nel calcolo.
export const BOLLETTE = [
  { id: 'b60', label: 'Meno di 80 €', value: 60 },
  { id: 'b100', label: '80 – 130 €', value: 100 },
  { id: 'b160', label: '130 – 200 €', value: 160 },
  { id: 'b250', label: '200 – 300 €', value: 250 },
  { id: 'b350', label: 'Oltre 300 €', value: 350 },
];

export const CONSUMI = [
  { id: 'giorno', label: 'Di giorno', hint: 'Sono a casa, smart working, attività in casa' },
  { id: 'sera', label: 'Di sera e di notte', hint: 'Fuori tutto il giorno, rientro la sera' },
  { id: 'misto', label: 'Un po’ di giorno e un po’ di sera', hint: '' },
];

export const ASSUMPTIONS = {
  eurPerKwh: 0.28, // costo medio all'utente, tutto compreso
  yieldKwhPerKw: 1300, // produzione annua per kW installato, Campania
  selfShareNoBattery: 0.5, // consumo prevalente di giorno, senza batteria
  selfShareBattery: 0.7,
  sellEurPerKwh: 0.08, // energia ceduta alla rete
  coverTarget: 0.8, // quota di consumo che vogliamo coprire
  maxCover: 0.85, // quota massima di consumo coperta dall'autoconsumo
};

// Detrazione IRPEF (recupero patrimonio edilizio) per l'abitazione principale, in 10 quote annuali.
// 50% in vigore nel 2026; per il 2027 la proroga è nel DDL di bilancio, non ancora legge: verificare prima di pubblicare.
export const DETRAZIONE = { rate: 0.5, anni: 10 };

export function wantsBattery(consumi: string) {
  return consumi !== 'giorno';
}

export type Estimate = { tier: Tier; savingsYear: number; battery: boolean };

export function estimate(bollettaMese: number, consumi: string): Estimate {
  const a = ASSUMPTIONS;
  const battery = wantsBattery(consumi);
  const consumoAnno = (bollettaMese * 12) / a.eurPerKwh;
  const kwNeeded = (consumoAnno * a.coverTarget) / a.yieldKwhPerKw;
  const kw = kwNeeded <= 3.5 ? 3 : kwNeeded <= 6.5 ? 6 : 8;
  const tier = TIERS.find((t) => t.kw === kw && (t.kwh > 0) === battery)!;
  const prod = tier.kw * a.yieldKwhPerKw;
  const share = battery ? a.selfShareBattery : a.selfShareNoBattery;
  const selfKwh = Math.min(prod * share, consumoAnno * a.maxCover);
  const sold = Math.max(prod - selfKwh, 0);
  return { tier, battery, savingsYear: selfKwh * a.eurPerKwh + sold * a.sellEurPerKwh };
}

// Formattazione manuale (non Intl): identica in build e nel browser, altrimenti React segnala differenze.
export const eur = (n: number) => {
  const v = Math.round(n / 100) * 100;
  return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €';
};
