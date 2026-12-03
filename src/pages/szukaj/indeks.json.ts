// /szukaj/indeks.json: indeks wyszukiwarki budowany przy `npm run build`. Bez zewnętrznych usług i pakietów:
// strona /szukaj/ pobiera ten plik z naszej domeny i szuka w przeglądarce czytelnika.
// Tylko opublikowane wpisy (bez szkiców, także w podglądzie).
import type { APIRoute } from 'astro';
import { adresGracza, zbierzGraczy } from '../../lib/gracze';
import { adresWpisu, pobierzWpisy } from '../../lib/wpisy';
import { kategoria } from '../../ustawienia';

/** Treść wpisu bez znaczników Markdown i HTML. */
function czystyTekst(md: string): string {
	return md
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/<[^>]+>/g, ' ')
		.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
		.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
		.replace(/^#{1,6}\s+/gm, '')
		.replace(/^\s*(?:>|[-+*]|\d+\.)\s+/gm, '')
		.replace(/[*_`~]+/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

export const GET: APIRoute = async () => {
	const wpisy = (await pobierzWpisy()).filter((w) => !w.data.szkic);
	const dane = {
		wpisy: wpisy.map((w) => ({
			a: adresWpisu(w),
			t: w.data.tytul,
			z: w.data.zajawka,
			k: w.data.kategoria,
			kn: kategoria(w.data.kategoria)?.nazwa ?? w.data.kategoria,
			d: w.data.data.toISOString().slice(0, 10),
			// Gracze i strony sprawy z mapy interesów.
			g: [...new Set(w.data.interesy.flatMap((s) => [...s.gracze, s.kto]))].join(' · '),
			s: w.data.interesy.map((s) => [s.mowi, s.zyskuje].filter(Boolean).join(' ')).join(' '),
			w: w.data.w_skrocie.join(' '),
			b: czystyTekst(w.body ?? ''),
		})),
		gracze: zbierzGraczy(wpisy).map((g) => ({ n: g.nazwa, a: adresGracza(g.slug), l: g.wpisow })),
	};
	return new Response(JSON.stringify(dane), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
