// Średnie wersje zdjęć wpisów (480, 640, 800 i 1080 px) dla telefonów i mniejszych ekranów. Powstają przy budowaniu
// strony z pliku z public/, jak miniatury. Zdjęcie na górze wpisu i w czołówce wybiera spośród nich przeglądarka
// (srcset), więc telefon nie pobiera oryginału o szerokości 1280 px i wadze kilkuset kilobajtów.
import type { APIRoute, GetStaticPaths } from 'astro';
import { join } from 'node:path';
import sharp from 'sharp';
import { SZEROKOSCI_DUZE, wymiaryPliku } from '../../../../lib/okladki';
import { pobierzWpisy } from '../../../../lib/wpisy';

export const getStaticPaths = (async () => {
	const wpisy = await pobierzWpisy();
	const sciezki = await Promise.all(
		wpisy.map(async (w) => {
			const okladka = w.data.okladka;
			const wymiary = okladka ? await wymiaryPliku(okladka) : undefined;
			if (!okladka || !wymiary) return [];
			// Tylko szerokości mniejsze od oryginału, bo większej wersji nie ma po co robić.
			return SZEROKOSCI_DUZE.filter((s) => s < wymiary[0]).map((szerokosc) => ({
				params: { szerokosc: String(szerokosc), slug: w.id },
				props: { okladka, szerokosc },
			}));
		}),
	);
	return sciezki.flat();
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
	const webp = await sharp(join(process.cwd(), 'public', props.okladka))
		.rotate()
		.resize({ width: props.szerokosc, withoutEnlargement: true })
		.webp({ quality: 70 })
		.toBuffer();
	return new Response(new Uint8Array(webp), { headers: { 'Content-Type': 'image/webp' } });
};
