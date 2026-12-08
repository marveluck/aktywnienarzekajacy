// /pogoda/dane.json: przetworzona prognoza z /pogoda/ do pobrania (otwarte dane ECMWF, CC BY 4.0).
// Warunki ECMWF wymagają przy danych: praw autorskich, źródła, licencji, zastrzeżenia i informacji o zmianach.
import type { APIRoute } from 'astro';
import { pobierzPogode } from '../../lib/pogoda';
import { POGODA_WLACZONA } from '../../ustawienia';

export function getStaticPaths() {
	return POGODA_WLACZONA ? [{ params: { plik: 'dane' } }] : [];
}

export const GET: APIRoute = () => {
	const dane = pobierzPogode();
	const rok = (dane.przebieg ?? dane.pobrano).slice(0, 4);
	return new Response(
		JSON.stringify({
			prawa: `© ${rok} European Centre for Medium-Range Weather Forecasts (ECMWF)`,
			zrodlo: 'www.ecmwf.int',
			licencja:
				'This data is published under a Creative Commons Attribution 4.0 International (CC BY 4.0). https://creativecommons.org/licenses/by/4.0/',
			zastrzezenie:
				'ECMWF does not accept any liability whatsoever for any error or omission in the data, their availability, or for any loss or damage arising from their use.',
			zmiany:
				'Przetworzone przez aktywnienarzekajacy.pl: punkty siatki 0,25° najbliższe 10 miastom, poprawka temperatury na różnicę wysokości, doby UTC, widełki (min, 10., 50. i 90. percentyl, max) i szanse opadu, śniegu oraz zachmurzenie z 51 wariantów ENS.',
			...dane,
		}),
		{ headers: { 'Content-Type': 'application/json; charset=utf-8' } },
	);
};
