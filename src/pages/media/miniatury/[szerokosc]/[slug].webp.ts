// Małe wersje zdjęć wpisów na listy na stronie głównej. Powstają przy budowaniu strony z tego samego
// pliku, który leży w public/ (także dodanego przez Pages CMS), więc nic nie trzeba zmniejszać ręcznie.
// Podpis autora i licencji zostaje przy samym wpisie.
import type { APIRoute, GetStaticPaths } from 'astro';
import { join } from 'node:path';
import sharp from 'sharp';
import { SZEROKOSCI_MINIATUR, wymiaryPliku } from '../../../../lib/okladki';
import { pobierzWpisy } from '../../../../lib/wpisy';

export const getStaticPaths = (async () => {
	const wpisy = await pobierzWpisy();
	const sciezki = await Promise.all(
		wpisy.map(async (w) => {
			const okladka = w.data.okladka;
			// Bez pliku w public/ nie ma miniatury (lista pokaże sam tytuł), a budowanie się nie wywraca.
			if (!okladka || !(await wymiaryPliku(okladka))) return [];
			return SZEROKOSCI_MINIATUR.map((szerokosc) => ({
				params: { szerokosc: String(szerokosc), slug: w.id },
				props: { okladka, szerokosc },
			}));
		}),
	);
	return sciezki.flat();
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
	const webp = await sharp(join(process.cwd(), 'public', props.okladka))
		.rotate() // zdjęcie z telefonu bywa zapisane „na boku”
		.resize({ width: props.szerokosc, withoutEnlargement: true })
		.webp({ quality: 72 })
		.toBuffer();
	return new Response(new Uint8Array(webp), { headers: { 'Content-Type': 'image/webp' } });
};
