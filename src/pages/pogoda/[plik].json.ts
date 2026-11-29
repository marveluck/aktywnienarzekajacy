// /pogoda/dane.json: ostatnie dobre dane. Gdy kolejne budowanie strony nie dostanie odpowiedzi z Open-Meteo,
// bierze je stąd (src/lib/pogoda.ts). Po włączeniu reklam plik, tak jak strona, w ogóle nie powstaje.
import type { APIRoute } from 'astro';
import { pobierzPogode } from '../../lib/pogoda';
import { POGODA_WLACZONA } from '../../ustawienia';

export function getStaticPaths() {
	return POGODA_WLACZONA ? [{ params: { plik: 'dane' } }] : [];
}

export const GET: APIRoute = async () => {
	const dane = await pobierzPogode();
	return new Response(
		JSON.stringify({ zrodlo: 'Weather data by Open-Meteo.com (CC BY 4.0), przetworzone', ...dane }),
		{ headers: { 'Content-Type': 'application/json; charset=utf-8' } },
	);
};
