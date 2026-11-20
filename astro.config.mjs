// @ts-check

import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import rozdzialy from './src/lib/rozdzialy.mjs';

// https://astro.build/config
export default defineConfig({
	site: 'https://aktywnienarzekajacy.pl',
	trailingSlash: 'ignore',
	// rozdzialy(): dzieli treść na rozdziały (## …), żeby „Gdzie leży środek” i „Moje narzekanie” miały własny wygląd.
	integrations: [sitemap(), rozdzialy()],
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
