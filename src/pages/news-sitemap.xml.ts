// Mapa dla Google News: wpisy z ostatnich 2 dni (tak wymaga Google). Odświeża się przy każdej publikacji.
import type { APIRoute } from 'astro';
import { SITE } from '../lib/seo';
import { adresWpisu, pobierzWpisy } from '../lib/wpisy';
import { NAZWA } from '../ustawienia';

const xml = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export const GET: APIRoute = async () => {
	const granica = Date.now() - 2 * 24 * 60 * 60 * 1000;
	const swieze = (await pobierzWpisy()).filter((w) => w.data.data.valueOf() >= granica);
	const wpisy = swieze
		.map(
			(w) => `<url><loc>${SITE}${adresWpisu(w)}</loc><news:news><news:publication><news:name>${xml(NAZWA)}</news:name><news:language>pl</news:language></news:publication><news:publication_date>${w.data.data.toISOString().slice(0, 10)}</news:publication_date><news:title>${xml(w.data.tytul)}</news:title></news:news></url>`,
		)
		.join('');
	const tresc = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${wpisy}</urlset>`;
	return new Response(tresc, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
