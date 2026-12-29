// @ts-check

import { readdirSync, readFileSync } from 'node:fs';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import { parse as parseYaml } from 'yaml';
import { dzialyWIndeksie } from './src/lib/indeks-wspolne.mjs';
import rozdzialy from './src/lib/rozdzialy.mjs';
import { GRUPY, KATEGORIE } from './src/ustawienia.ts';

// Data ostatniej zmiany każdego wpisu (z pól data/aktualizacja) do mapy strony: Google wie, co jest świeże.
function datyWpisow() {
	const daty = new Map();
	const katalog = './src/content/wpisy';
	for (const plik of readdirSync(katalog)) {
		if (!plik.endsWith('.md') || plik.startsWith('_')) continue;
		const tekst = readFileSync(`${katalog}/${plik}`, 'utf8');
		const fm = tekst.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
		const pole = (n) => fm.match(new RegExp(`^${n}:\\s*"?(\\d{4}-\\d{2}-\\d{2})`, 'm'))?.[1];
		const data = pole('aktualizacja') ?? pole('data');
		if (data) daty.set(`/wpisy/${plik.slice(0, -3).toLowerCase()}/`, data);
	}
	return daty;
}
const DATY = datyWpisow();
const NAJNOWSZA = [...DATY.values()].sort().at(-1);

// Działy z małą liczbą wpisów mają noindex, więc nie trafiają do mapy strony (patrz src/lib/indeks-wspolne.mjs).
// Frontmatter czyta ten sam parser YAML, którego używa Astro (pakiet `yaml`, już zainstalowany razem z Astro).
function kategorieOpublikowanych() {
	const katalog = './src/content/wpisy';
	return readdirSync(katalog)
		.filter((plik) => plik.endsWith('.md') && !plik.startsWith('_'))
		.map((plik) => parseYaml(readFileSync(`${katalog}/${plik}`, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '') ?? {})
		.filter((dane) => dane.szkic !== true)
		.map((dane) => dane.kategoria);
}
const W_INDEKSIE = dzialyWIndeksie(kategorieOpublikowanych(), KATEGORIE);
const POZA_INDEKSEM = [...KATEGORIE, ...GRUPY].filter((d) => !W_INDEKSIE.has(d.slug)).map((d) => `/${d.slug}/`);

// https://astro.build/config
export default defineConfig({
	site: 'https://aktywnienarzekajacy.pl',
	trailingSlash: 'ignore',
	// rozdzialy(): dzieli treść na rozdziały (## …), żeby „Gdzie leży środek” i „Moje narzekanie” miały własny wygląd.
	integrations: [
		sitemap({
			// W mapie nie ma stron z noindex: moderacji, wyszukiwarki, graczy (/kto/…), pogody i działów z małą liczbą wpisów.
			filter: (adres) => {
				const sciezka = new URL(adres).pathname;
				return !/^\/(moderacja|szukaj|kto|pogoda)\//.test(sciezka) && !POZA_INDEKSEM.includes(sciezka);
			},
			serialize(element) {
				const sciezka = new URL(element.url).pathname;
				const data = DATY.get(sciezka) ?? (sciezka.startsWith('/wpisy/') ? undefined : NAJNOWSZA);
				if (data) element.lastmod = new Date(`${data}T00:00:00Z`).toISOString();
				return element;
			},
		}),
		rozdzialy(),
	],
	// Komentarze: lokalnie /api/* obsługuje `npm run komentarze` (Cloudflare Pages Functions + D1 na porcie 8788),
	// a podgląd na localhost:4321 przekazuje mu te zapytania. Na stronie robi to sam Cloudflare.
	vite: {
		server: {
			proxy: { '/api': { target: 'http://localhost:8788', changeOrigin: true } },
		},
	},
	// Fonty są pobierane przy budowaniu i serwowane z naszej domeny
	// (bez łączenia się czytelnika z Google Fonts, czyli bez kłopotu z RODO).
	fonts: [
		{
			// Brygada 1918: polski krój z czasów odzyskania niepodległości, odnowiony w 2018 roku. Tytuły i tekst.
			provider: fontProviders.fontsource(),
			name: 'Brygada 1918',
			cssVariable: '--font-serif',
			weights: [400, 600, 700],
			styles: ['normal'],
			subsets: ['latin', 'latin-ext'],
			fallbacks: ['Georgia', 'serif'],
		},
		{
			// Lato: menu, daty, formularze i inne drobne informacje.
			provider: fontProviders.fontsource(),
			name: 'Lato',
			cssVariable: '--font-sans',
			weights: [400, 700],
			styles: ['normal'],
			subsets: ['latin', 'latin-ext'],
			fallbacks: ['system-ui', 'sans-serif'],
		},
	],
});
