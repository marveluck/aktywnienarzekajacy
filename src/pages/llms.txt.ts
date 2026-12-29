// /llms.txt: krótki opis strony dla wyszukiwarek i asystentów AI (GEO): czym jest strona, jak czytać wpisy, gdzie co jest.
import type { APIRoute } from 'astro';
import { dzialyWIndeksie } from '../lib/indeks-wspolne.mjs';
import { SITE } from '../lib/seo';
import { adresWpisu, pobierzWpisy } from '../lib/wpisy';
import { GRUPY, HASLO, KATEGORIE, NAZWA, OPIS } from '../ustawienia';

export const GET: APIRoute = async () => {
	const wszystkie = await pobierzWpisy();
	const wpisy = wszystkie.slice(0, 30);
	// Tylko strony dla wyszukiwarek: bez działów z małą liczbą wpisów, bez /kto/ i /pogoda/ (mają noindex).
	const wIndeksie = dzialyWIndeksie(wszystkie.map((w) => w.data.kategoria), KATEGORIE);
	const linie = [
		`# ${NAZWA}`,
		'',
		`> ${OPIS}`,
		'',
		`${HASLO} Polski serwis z komentarzem do bieżących spraw. Każdy wpis ma: „Mapę interesów” (kto bierze udział w sprawie, co mówi, co może zyskać), rozdział „Co się stało” z faktami i datami, „Co mówi każda strona” ze stanowiskami przypisanymi stronom oraz listę źródeł. Na końcu jest opinia autora: osobny rozdział podpisany „Opinia autora”, z własnym tytułem. Starsze wpisy (do 22.11.2026) mają zamiast niej rozdziały „Gdzie leży środek” i „Moje narzekanie”.`,
		'',
		'## Działy',
		'',
		...KATEGORIE.filter((k) => wIndeksie.has(k.slug)).map((k) => {
			const g = k.grupa ? GRUPY.find((x) => x.slug === k.grupa) : undefined;
			return `- [${g ? `${g.nazwa}: ` : ''}${k.nazwa}](${SITE}/${k.slug}/): ${k.opis}`;
		}),
		...GRUPY.filter((g) => wIndeksie.has(g.slug)).map((g) => `- [${g.nazwa}](${SITE}/${g.slug}/): ${g.opis}`),
		'',
		'## Najnowsze wpisy',
		'',
		...wpisy.map((w) => `- [${w.data.tytul}](${SITE}${adresWpisu(w)}) (${w.data.data.toISOString().slice(0, 10)}): ${w.data.zajawka}`),
		'',
		'## O stronie',
		'',
		`- [O co chodzi](${SITE}/o-mnie/): kto prowadzi stronę, jak powstają wpisy, skąd są źródła`,
		`- [Kontakt](${SITE}/kontakt/): jak napisać i zgłosić błąd`,
		`- [Sprostowania](${SITE}/sprostowania/): rejestr poprawek w opublikowanych wpisach`,
		`- [Sprawdzam po czasie](${SITE}/sprawdzam/): zapowiedzi, obietnice i prognozy z wpisów, każda z terminem kontroli, statusem (czeka, spełniło się, nie spełniło się, częściowo) i wynikiem ze źródłem.`,
		`- [RSS](${SITE}/rss.xml)`,
		`- [Mapa strony](${SITE}/sitemap-index.xml)`,
		'',
	];
	return new Response(linie.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
