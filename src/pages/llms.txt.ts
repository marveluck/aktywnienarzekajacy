// /llms.txt: krótki opis strony dla wyszukiwarek i asystentów AI (GEO): czym jest strona, jak czytać wpisy, gdzie co jest.
import type { APIRoute } from 'astro';
import { SITE } from '../lib/seo';
import { adresWpisu, pobierzWpisy } from '../lib/wpisy';
import { GRUPY, HASLO, KATEGORIE, NAZWA, OPIS, POGODA_WLACZONA } from '../ustawienia';

export const GET: APIRoute = async () => {
	const wpisy = (await pobierzWpisy()).slice(0, 30);
	const linie = [
		`# ${NAZWA}`,
		'',
		`> ${OPIS}`,
		'',
		`${HASLO} Polski serwis z komentarzem do bieżących spraw. Każdy wpis ma: „Mapę interesów” (kto bierze udział w sprawie, co mówi, co może zyskać), rozdział „Co się stało” z faktami i datami, „Co mówi każda strona” ze stanowiskami przypisanymi stronom oraz listę źródeł. Na końcu jest opinia autora: osobny rozdział podpisany „Opinia autora”, z własnym tytułem. Starsze wpisy (do 22.11.2026) mają zamiast niej rozdziały „Gdzie leży środek” i „Moje narzekanie”.`,
		'',
		'## Działy',
		'',
		...KATEGORIE.map((k) => {
			const g = k.grupa ? GRUPY.find((x) => x.slug === k.grupa) : undefined;
			return `- [${g ? `${g.nazwa}: ` : ''}${k.nazwa}](${SITE}/${k.slug}/): ${k.opis}`;
		}),
		...GRUPY.map((g) => `- [${g.nazwa}](${SITE}/${g.slug}/): ${g.opis}`),
		'',
		'## Najnowsze wpisy',
		'',
		...wpisy.map((w) => `- [${w.data.tytul}](${SITE}${adresWpisu(w)}) (${w.data.data.toISOString().slice(0, 10)}): ${w.data.zajawka}`),
		'',
		'## O stronie',
		'',
		`- [O co chodzi](${SITE}/o-mnie/): jak tu piszę, mój interes, kontakt`,
		`- [Kto ma jaki interes](${SITE}/kto/): gracze z map interesów (firmy, politycy, państwa, instytucje, media). Każdy ma stronę /kto/<nazwa>/ z tym, co mówi i na czym może zyskać w każdej sprawie, od najnowszej.`,
		...(POGODA_WLACZONA
			? [
					`- [Pogoda długoterminowa dla Polski](${SITE}/pogoda/): prognoza dla 10 miast z 51 wariantów modelu ECMWF (15 dni) i EC46 (tygodnie do ok. 6 tygodni). Do 7 dni liczby, dalej widełki i szanse, plus rozliczenie, ile prognoza trafiła. Dane Open-Meteo (CC BY 4.0), aktualizacja codziennie rano. Dane w JSON: ${SITE}/pogoda/dane.json`,
				]
			: []),
		`- [RSS](${SITE}/rss.xml)`,
		`- [Mapa strony](${SITE}/sitemap-index.xml)`,
		'',
	];
	return new Response(linie.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
