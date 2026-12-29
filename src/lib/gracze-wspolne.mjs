// Stałe i adresy graczy (/kto/…/).

/**
 * Adres gracza z jego nazwy: „Władimir Putin” → „wladimir-putin”, „PiS” → „pis”.
 * Wielkość liter i polskie znaki nie mają znaczenia, więc „donald tusk” i „Donald Tusk” to ten sam gracz.
 * @param {string} nazwa
 */
export function slugGracza(nazwa) {
	return nazwa
		.toLowerCase()
		.replace(/ł/g, 'l')
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

/**
 * Od ilu wpisów gracz jest „w kilku sprawach” (ranking na /kto/, linki w mapie interesów, podpowiedzi w wyszukiwarce).
 * Strony /kto/ nie są dla Google niezależnie od liczby wpisów (noindex, od 29.12.2026), bo to krótkie zestawienia
 * fragmentów wpisów.
 */
export const WPISOW_W_KILKU_SPRAWACH = 2;
