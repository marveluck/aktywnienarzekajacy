// /llms.txt: krótki opis strony dla wyszukiwarek i asystentów AI (GEO): czym jest strona, jak czytać wpisy, gdzie co jest.
import type { APIRoute } from 'astro';
import { SITE } from '../lib/seo';
import { adresWpisu, pobierzWpisy } from '../lib/wpisy';
import { GRUPY, HASLO, KATEGORIE, NAZWA, OPIS } from '../ustawienia';

export const GET: APIRoute = async () => {
	const wpisy = (await pobierzWpisy()).slice(0, 30);
	const linie = [
		`# ${NAZWA}`,
		'',
		`> ${OPIS}`,
		'',
		`${HASLO} Polski serwis z komentarzem do bieżących spraw. Każdy wpis ma: „Mapę interesów” (kto bierze udział w sprawie, co mówi, co może zyskać), rozdział „Co się stało” z faktami i datami, „Co mówi każda strona” ze stanowiskami przypisanymi stronom, „Gdzie leży środek” z pytaniami bez rozstrzygnięć oraz listę źródeł. Opinia autora, jeśli jest, ma osobny rozdział „Moje narzekanie”.`,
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
		`- [RSS](${SITE}/rss.xml)`,
		`- [Mapa strony](${SITE}/sitemap-index.xml)`,
		'',
	];
	return new Response(linie.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
