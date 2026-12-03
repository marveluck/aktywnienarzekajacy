// @ts-check

import { readdirSync, readFileSync } from 'node:fs';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import rozdzialy from './src/lib/rozdzialy.mjs';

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

// https://astro.build/config
export default defineConfig({
	site: 'https://aktywnienarzekajacy.pl',
	trailingSlash: 'ignore',
	// rozdzialy(): dzieli treść na rozdziały (## …), żeby „Gdzie leży środek” i „Moje narzekanie” miały własny wygląd.
	integrations: [
		sitemap({
			// Strona moderacji komentarzy nie jest dla Google.
			filter: (adres) => !adres.includes('/moderacja/'),
			serialize(element) {
				const sciezka = new URL(element.url).pathname;
				// Pogoda zmienia się przy każdym budowaniu (codziennie rano).
				if (sciezka === '/pogoda/') {
					element.lastmod = new Date().toISOString();
					return element;
				}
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
			// Krój zaprojektowany do czytania wiadomości: tytuły i tekst. Trzy grubości zamiast pełnego
			// zakresu, bo tak pliki są ok. dwa razy lżejsze.
			provider: fontProviders.fontsource(),
			name: 'Newsreader',
			cssVariable: '--font-serif',
			weights: [400, 600, 800],
			styles: ['normal', 'italic'],
			subsets: ['latin', 'latin-ext'],
			fallbacks: ['Georgia', 'serif'],
		},
		{
			// Gruby, wąski krój do winiety i nazw działów.
			provider: fontProviders.fontsource(),
			name: 'Anton',
			cssVariable: '--font-display',
			weights: [400],
			styles: ['normal'],
			subsets: ['latin', 'latin-ext'],
			fallbacks: ['Impact', 'Arial Narrow', 'sans-serif'],
		},
		{
			// Drobne opisy, etykiety i menu.
			provider: fontProviders.fontsource(),
			name: 'Inter',
			cssVariable: '--font-sans',
			weights: ['400 700'],
			styles: ['normal'],
			subsets: ['latin', 'latin-ext'],
			fallbacks: ['system-ui', 'sans-serif'],
		},
	],
});
