// Dzieli treść wpisu na rozdziały według nagłówków „## …”.
// Każdy rozdział dostaje <section class="rozdzial" data-rozdzial="…">, np. data-rozdzial="gdzie-lezy-srodek",
// dzięki czemu wygląd (global.css) może wyróżnić „środek”, a ostatni rozdział z własnym tytułem
// (klasa rozdzial--opinia) podpisać jako opinię.
// Jeśli wtyczka kiedyś przestanie działać, strona dalej się zbuduje, tylko bez tych wyróżnień.

import { wtyczkaTypografia } from './typografia.mjs';

/** Zamienia tekst na adres bez polskich znaków: „Gdzie leży środek” → „gdzie-lezy-srodek”. */
export function naAdres(tekst) {
	return tekst
		.toLowerCase()
		.replace(/ł/g, 'l')
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

/** Rozdziały o stałych tytułach. Każdy inny tytuł na końcu wpisu oznacza opinię autora. */
const STALE = new Set(['co-sie-stalo', 'co-mowi-kazda-strona', 'gdzie-lezy-srodek']);

/** Wtyczka dla procesora Markdown Sätteri (domyślnego w Astro 7). */
export const wtyczkaRozdzialy = {
	name: 'rozdzialy',
	after(korzen, ctx) {
		const wynik = [];
		let rozdzial = null;
		for (const wezel of korzen.children) {
			if (wezel.type === 'element' && wezel.tagName === 'h2') {
				const adres = naAdres(ctx.textContent(wezel));
				rozdzial = {
					type: 'element',
					tagName: 'section',
					properties: { className: ['rozdzial'], dataRozdzial: adres, id: `rozdzial-${adres}` },
					children: [wezel],
				};
				wynik.push(rozdzial);
			} else if (rozdzial) {
				rozdzial.children.push(wezel);
			} else {
				wynik.push(wezel);
			}
		}
		// Ostatni rozdział z własnym tytułem (nie jednym ze stałych) to opinia autora,
		// np. „Moje narzekanie” albo tytuł-pytanie pisany pod konkretną sprawę.
		if (rozdzial && !STALE.has(rozdzial.properties.dataRozdzial)) {
			rozdzial.properties.className.push('rozdzial--opinia');
		}
		if (rozdzial) ctx.setField(korzen, 'children', wynik);
	},
};

/** Integracja Astro: dopina wtyczkę do domyślnego procesora Markdown. */
export default function rozdzialy() {
	return {
		name: 'rozdzialy',
		hooks: {
			'astro:config:setup': ({ config, logger }) => {
				const wtyczki = config.markdown?.processor?.options?.hastPlugins;
				if (Array.isArray(wtyczki)) wtyczki.push(wtyczkaRozdzialy, wtyczkaTypografia);
				else logger.warn('Nie udało się dodać podziału na rozdziały. Strona zbuduje się bez wyróżnień.');
			},
		},
	};
}
