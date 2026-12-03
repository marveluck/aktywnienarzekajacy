// Wspólne dla stron graczy (/kto/…/) i mapy strony w astro.config.mjs, dlatego czysty JavaScript.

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
 * Od ilu wpisów strona gracza jest dla Google. Gracz z jednym wpisem ma stronę z `noindex`
 * i nie trafia do mapy strony, bo jego strona powtarzałaby tylko fragment tego jednego wpisu.
 */
export const WPISOW_DO_INDEKSU = 2;
