// Dane strukturalne (JSON-LD) i stałe SEO/GEO. Google i wyszukiwarki AI czytają je, żeby zrozumieć,
// czym jest strona, kto ją wydaje, kiedy powstał tekst i na jakich źródłach się opiera.
import { AUTOR, NAZWA, OPIS, grupa, kategoria } from '../ustawienia';
import type { Wpis } from './wpisy';

export const SITE = 'https://aktywnienarzekajacy.pl';
export const OBRAZEK_DOMYSLNY = '/og-domyslny.png';
export const LOGO = '/logo-512.png';

const abs = (sciezka: string) => new URL(sciezka, SITE).toString();
const dzien = (d: Date) => d.toISOString().slice(0, 10);

export const wydawca = {
	'@type': 'Organization',
	'@id': `${SITE}/#wydawca`,
	name: NAZWA,
	url: `${SITE}/`,
	logo: { '@type': 'ImageObject', url: abs(LOGO), width: 512, height: 512 },
	// Profile strony w innych serwisach: pomagają Google i AI połączyć markę z kontami.
	sameAs: ['https://x.com/narzekajacy'],
	// Jak poprawiamy błędy: rejestr sprostowań (sygnał wiarygodności dla Google News).
	correctionsPolicy: `${SITE}/sprostowania/`,
};

export function daneStrony() {
	return [
		{
			'@context': 'https://schema.org',
			'@type': 'WebSite',
			'@id': `${SITE}/#strona`,
			name: NAZWA,
			url: `${SITE}/`,
			description: OPIS,
			inLanguage: 'pl-PL',
			publisher: { '@id': `${SITE}/#wydawca` },
		},
		{ '@context': 'https://schema.org', ...wydawca },
	];
}

export function okruszki(elementy: { nazwa: string; url: string }[]) {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: elementy.map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.nazwa, item: abs(e.url) })),
	};
}

export function okruszkiDzialu(slug: string) {
	const k = kategoria(slug);
	const g = k?.grupa ? grupa(k.grupa) : grupa(slug);
	const lista = [{ nazwa: 'Strona główna', url: '/' }];
	if (g && k) lista.push({ nazwa: g.nazwa, url: `/${g.slug}/` });
	lista.push({ nazwa: (k ?? g)?.nazwa ?? slug, url: `/${slug}/` });
	return okruszki(lista);
}

export function daneDzialu(slug: string, nazwa: string, opis: string) {
	return [
		{
			'@context': 'https://schema.org',
			'@type': 'CollectionPage',
			name: `${nazwa} · ${NAZWA}`,
			description: opis,
			url: abs(`/${slug}/`),
			inLanguage: 'pl-PL',
			isPartOf: { '@id': `${SITE}/#strona` },
		},
		okruszkiDzialu(slug),
	];
}

export function daneWpisu(wpis: Wpis, adres: string) {
	const d = wpis.data;
	const k = kategoria(d.kategoria);
	const g = k?.grupa ? grupa(k.grupa) : undefined;
	const artykul = {
		'@context': 'https://schema.org',
		'@type': 'NewsArticle',
		headline: d.tytul,
		description: d.opis_seo ?? d.zajawka,
		...(d.w_skrocie.length > 0 && { abstract: d.w_skrocie.join(' ') }),
		datePublished: dzien(d.data),
		dateModified: dzien(d.aktualizacja ?? d.data),
		...(d.aktualizacja &&
			d.aktualizacja_opis && {
				correction: { '@type': 'CorrectionComment', text: d.aktualizacja_opis, datePublished: dzien(d.aktualizacja) },
			}),
		inLanguage: 'pl-PL',
		articleSection: k?.nazwa,
		url: abs(adres),
		mainEntityOfPage: abs(adres),
		image: [abs(d.okladka ?? OBRAZEK_DOMYSLNY)],
		author: { '@type': 'Person', name: AUTOR, url: abs('/o-mnie/') },
		publisher: wydawca,
		isPartOf: { '@id': `${SITE}/#strona` },
		// Gracze (np. „Amazon”, „Apple”) mówią więcej niż opis grupy („Pozostali sygnatariusze…”).
		mentions: [...new Set(d.interesy.flatMap((i) => (i.gracze.length > 0 ? i.gracze : [i.kto])))].map((name) => ({
			'@type': 'Thing',
			name,
		})),
		citation: d.zrodla.map((z) => ({
			'@type': 'CreativeWork',
			name: z.tytul,
			url: z.url,
			...(z.wydawca && { publisher: { '@type': 'Organization', name: z.wydawca } }),
		})),
	};
	const lista = [{ nazwa: 'Strona główna', url: '/' }];
	if (g) lista.push({ nazwa: g.nazwa, url: `/${g.slug}/` });
	if (k) lista.push({ nazwa: k.nazwa, url: `/${k.slug}/` });
	lista.push({ nazwa: d.tytul, url: adres });
	return [artykul, okruszki(lista)];
}

/** Strona gracza (/kto/…/) albo indeks graczy (/kto/): zbiór wpisów z okruszkami. */
export function daneGracza(nazwa: string, adres: string, opis: string, wpisy: { tytul: string; adres: string }[]) {
	const lista = [
		{ nazwa: 'Strona główna', url: '/' },
		{ nazwa: 'Kto ma jaki interes', url: '/kto/' },
	];
	if (adres !== '/kto/') lista.push({ nazwa, url: adres });
	return [
		{
			'@context': 'https://schema.org',
			'@type': 'CollectionPage',
			name: nazwa,
			description: opis,
			url: abs(adres),
			inLanguage: 'pl-PL',
			isPartOf: { '@id': `${SITE}/#strona` },
			...(adres !== '/kto/' && { about: { '@type': 'Thing', name: nazwa } }),
			mainEntity: {
				'@type': 'ItemList',
				numberOfItems: wpisy.length,
				itemListElement: wpisy.map((w, i) => ({ '@type': 'ListItem', position: i + 1, name: w.tytul, url: abs(w.adres) })),
			},
		},
		okruszki(lista),
	];
}

/** JSON do wstawienia w <script type="application/ld+json">, bezpieczny wobec „</script>”. */
export function jsonLd(dane: unknown) {
	return JSON.stringify(dane).replace(/</g, '\\u003c');
}
