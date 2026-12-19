// Fasce di prezzo e aliquote del calcolatore /costo-impianto-fotovoltaico.
// UNICO posto da modificare. Finché CONFIRMED è false la pagina resta in bozza:
// noindex, fuori dalla sitemap, senza link nel footer e con un avviso visibile.

export const PRICING_CONFIRMED = false;

export type Tier = {
  id: string;
  kw: number;
  kwh: number; // 0 = senza accumulo
  min: number; // € IVA inclusa
  max: number;
};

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

// Bolletta media mensile (fasce) -> valore centrale usato nel calcolo.
export const BOLLETTE = [
  { id: 'b60', label: 'Meno di 80 €', value: 60 },
  { id: 'b100', label: '80 – 130 €', value: 100 },
  { id: 'b160', label: '130 – 200 €', value: 160 },
  { id: 'b250', label: '200 – 300 €', value: 250 },
  { id: 'b350', label: 'Oltre 300 €', value: 350 },
];

export const ASSUMPTIONS = {
  eurPerKwh: 0.28, // costo medio all'utente, tutto compreso
  yieldKwhPerKw: 1300, // produzione annua per kW installato, Campania
  selfShareNoBattery: 0.3,
  selfShareBattery: 0.7,
  sellEurPerKwh: 0.08, // energia ceduta alla rete
  coverTarget: 0.8, // quota di consumo che vogliamo coprire
  maxCover: 0.85, // quota massima di consumo realmente coperta dall'autoconsumo
};

// Detrazione IRPEF (recupero patrimonio edilizio), in 10 quote annuali.
// Aliquote 2026: 50% abitazione principale, 36% altri immobili.
// Per il 2027 la proroga è nel DDL di bilancio, non ancora legge: verificare prima di pubblicare.
export const DETRAZIONE = {
  primaCasa: 0.5,
  altro: 0.36,
  anni: 10,
  confirmed: false,
};

export function pickTier(bollettaMese: number, accumulo: boolean): Tier {
  const a = ASSUMPTIONS;
  const consumoAnno = (bollettaMese * 12) / a.eurPerKwh;
  const kwNeeded = (consumoAnno * a.coverTarget) / a.yieldKwhPerKw;
  const kw = kwNeeded <= 3.5 ? 3 : kwNeeded <= 6.5 ? 6 : 8;
  return TIERS.find((t) => t.kw === kw && (t.kwh > 0) === accumulo)!;
}

export type Estimate = {
  tier: Tier;
  netMin: number;
  netMax: number;
  perYearDetraz: number; // media quota annuale (sul prezzo medio)
  savingsYear: number;
  paybackMin: number;
  paybackMax: number;
};

export function estimate(bollettaMese: number, accumulo: boolean, primaCasa: boolean): Estimate {
  const a = ASSUMPTIONS;
  const tier = pickTier(bollettaMese, accumulo);
  const consumo = (bollettaMese * 12) / a.eurPerKwh;
  const prod = tier.kw * a.yieldKwhPerKw;
  const share = tier.kwh > 0 ? a.selfShareBattery : a.selfShareNoBattery;
  const selfKwh = Math.min(prod * share, consumo * a.maxCover);
  const sold = Math.max(prod - selfKwh, 0);
  const savingsYear = selfKwh * a.eurPerKwh + sold * a.sellEurPerKwh;
  const rate = primaCasa ? DETRAZIONE.primaCasa : DETRAZIONE.altro;
  const netMin = tier.min * (1 - rate);
  const netMax = tier.max * (1 - rate);
  return {
    tier,
    netMin,
    netMax,
    perYearDetraz: ((tier.min + tier.max) / 2) * rate / DETRAZIONE.anni,
    savingsYear,
    paybackMin: netMin / savingsYear,
    paybackMax: netMax / savingsYear,
  };
}

// Formattazione manuale (non Intl): identica in build e nel browser, altrimenti React segnala differenze.
export const eur = (n: number) => {
  const v = Math.round(n / 100) * 100;
  return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €';
};
