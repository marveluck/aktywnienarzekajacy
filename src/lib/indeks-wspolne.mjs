// Które działy są dla Google. Wspólne dla stron działów, llms.txt i mapy strony w astro.config.mjs,
// dlatego czysty JavaScript.

/**
 * Od ilu opublikowanych wpisów dział (albo grupa działów) jest w indeksie. Mniejszy ma `noindex`, nie ma reklam
 * i nie trafia do mapy strony ani do llms.txt. Wraca sam, gdy przybędzie wpisów.
 */
export const WPISOW_DO_INDEKSU_DZIALU = 4;

/**
 * Adresy (slugi) działów i grup, które mają dość wpisów. Grupa liczy wpisy wszystkich swoich działów.
 * @param {string[]} kategorieWpisow pole `kategoria` każdego opublikowanego wpisu
 * @param {readonly { slug: string; grupa?: string }[]} dzialy
 */
export function dzialyWIndeksie(kategorieWpisow, dzialy) {
	const licznik = new Map();
	for (const slug of kategorieWpisow) {
		const grupa = dzialy.find((d) => d.slug === slug)?.grupa;
		for (const s of grupa ? [slug, grupa] : [slug]) licznik.set(s, (licznik.get(s) ?? 0) + 1);
	}
	return new Set([...licznik].filter(([, ile]) => ile >= WPISOW_DO_INDEKSU_DZIALU).map(([s]) => s));
}
