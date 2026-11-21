// Obrazki wpisu.
// 1. Zdjęcie: pole `okladka` z autorem, licencją i źródłem. Stoi na górze wpisu z podpisem.
//    Tylko na wolnej licencji (CC0, domena publiczna, CC BY, CC BY-SA), nigdy z portali ani agencji.
// 2. Własna okładka z generatora (node narzedzia/okladki.mjs): public/media/okladki/<adres>.png.
//    Pokazuje dział i strony sprawy. Używana do udostępnień i w czołówce, gdy wpis nie ma zdjęcia.
//    Na samym wpisie jej nie wyświetlamy, bo pod tytułem jest już pełna mapa interesów.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import type { Wpis } from './wpisy';

export const WYMIARY_KARTY: [number, number] = [1200, 675];

/** Adres własnej okładki, jeśli generator ją utworzył. */
export function karta(wpis: Wpis): string | undefined {
	const sciezka = `/media/okladki/${wpis.id}.png`;
	return existsSync(join(process.cwd(), 'public', sciezka)) ? sciezka : undefined;
}

export interface ObrazWpisu {
	src: string;
	opis: string;
	wymiary?: [number, number];
}

/** Obrazek do udostępnień i czołówki: zdjęcie, a bez niego własna okładka. */
export function obrazWpisu(wpis: Wpis): ObrazWpisu | undefined {
	const d = wpis.data;
	if (d.okladka) return { src: d.okladka, opis: d.okladka_opis ?? d.tytul };
	const k = karta(wpis);
	if (!k) return undefined;
	const kto = d.interesy.map((i) => i.kto).join('; ');
	return { src: k, opis: `Mapa interesów: ${kto}. Gdzie leży środek?`, wymiary: WYMIARY_KARTY };
}

/** Wymiary obrazka z public/ (szerokość, wysokość), odczytane przy budowaniu strony. */
export async function wymiaryPliku(src?: string): Promise<[number, number] | undefined> {
	if (!src?.startsWith('/')) return undefined;
	const sciezka = join(process.cwd(), 'public', src);
	if (!existsSync(sciezka)) return undefined;
	const { width, height } = await sharp(sciezka).metadata();
	return width && height ? [width, height] : undefined;
}

/** Link do treści licencji: „CC BY-SA 2.0” → …/by-sa/2.0/deed.pl, „CC BY 3.0 PL” → …/by/3.0/pl/deed.pl. */
export function adresLicencji(nazwa?: string): string | undefined {
	if (!nazwa) return undefined;
	const n = nazwa.trim().toUpperCase();
	if (n === 'CC0' || n === 'CC0 1.0') return 'https://creativecommons.org/publicdomain/zero/1.0/deed.pl';
	if (n === 'PDM' || n === 'DOMENA PUBLICZNA') return 'https://creativecommons.org/publicdomain/mark/1.0/deed.pl';
	const m = n.match(/^CC (BY(?:-SA)?) (\d\.\d)(?: ([A-Z]{2}))?$/);
	if (!m) return undefined;
	const kraj = m[3] ? `${m[3].toLowerCase()}/` : '';
	return `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/${kraj}deed.pl`;
}
