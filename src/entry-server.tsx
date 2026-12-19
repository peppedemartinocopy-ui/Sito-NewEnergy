import { renderToString } from 'react-dom/server';
import App from './App';
import NapoliPage from './pages/NapoliPage';
import CostoPage from './pages/CostoPage';
import { COSTO_URL, COSTO_TITLE, COSTO_DESCRIPTION, costoJsonLd } from './data/costo';
import { PRICING_CONFIRMED } from './data/pricing';
import { NAPOLI_URL, NAPOLI_TITLE, NAPOLI_DESCRIPTION, napoliJsonLd } from './data/napoli';

// Usato solo in fase di build: genera l'HTML della pagina con lo stesso React del browser,
// così il browser può riutilizzarlo invece di ricostruirlo.
export function render() {
  return renderToString(<App />);
}

export function renderNapoli() {
  return renderToString(<NapoliPage />);
}

export const napoliSeo = { url: NAPOLI_URL, title: NAPOLI_TITLE, description: NAPOLI_DESCRIPTION, jsonLd: napoliJsonLd() };

export function renderCosto() {
  return renderToString(<CostoPage />);
}

export const costoSeo = { url: COSTO_URL, title: COSTO_TITLE, description: COSTO_DESCRIPTION, jsonLd: costoJsonLd(), noindex: !PRICING_CONFIRMED };
