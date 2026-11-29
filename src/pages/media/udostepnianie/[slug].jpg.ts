// Poziomy kadr zdjęcia wpisu do podglądu przy udostępnianiu (X, Facebook, LinkedIn).
// X pokazuje dużą kartę tylko z poziomym obrazkiem, a pionowe zdjęcie (np. portret) daje pustą ikonę.
// Kadr powstaje przy budowaniu strony z tego samego zdjęcia (bez grafik i napisów), proporcje 1,91:1,
// kadr bliżej góry zdjęcia, bo tam zwykle są twarze (jak object-position 50% 15% w czołówce).
import type { APIRoute, GetStaticPaths } from 'astro';
import { join } from 'node:path';
import sharp from 'sharp';
import { kadrUdostepniania } from '../../../lib/okladki';
import { pobierzWpisy } from '../../../lib/wpisy';

export const getStaticPaths = (async () => {
	const wpisy = await pobierzWpisy();
	return wpisy
		.filter((w) => w.data.okladka?.startsWith('/'))
		.map((w) => ({ params: { slug: w.id }, props: { okladka: w.data.okladka as string } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
	const plik = join(process.cwd(), 'public', props.okladka);
	const { width = 1200, height = 630 } = await sharp(plik).metadata();
	const [szer, wys] = kadrUdostepniania(width);
	const wysPoSkali = Math.round((height * szer) / width);
	const obraz =
		wysPoSkali > wys
			? sharp(plik)
					.resize(szer)
					.extract({ left: 0, top: Math.round((wysPoSkali - wys) * 0.25), width: szer, height: wys })
			: sharp(plik).resize(szer, wys, { fit: 'cover' });
	const jpg = await obraz.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
	return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg' } });
};
