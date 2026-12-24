// Zdjęcie wpisu: pole `okladka` z autorem, licencją i źródłem. Stoi na górze wpisu z podpisem,
// w czołówce, na listach strony głównej (małe wersje) i przy udostępnianiu. Tylko na wolnej licencji (CC0, domena publiczna, CC BY, CC BY-SA),
// nigdy z portali ani agencji. Wpis bez zdjęcia nie ma grafiki (decyzja Mateusza z 21.11.2026),
// a przy udostępnianiu dostaje domyślny obrazek strony.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import type { Wpis } from './wpisy';

export interface ObrazWpisu {
	src: string;
	opis: string;
	wymiary?: [number, number];
}

/** Zdjęcie wpisu do czołówki i udostępnień, jeśli wpis je ma. */
export function obrazWpisu(wpis: Wpis): ObrazWpisu | undefined {
	const d = wpis.data;
	return d.okladka ? { src: d.okladka, opis: d.okladka_opis ?? d.tytul } : undefined;
}

/** Wymiary poziomego kadru do udostępniania: 1200×630, a z węższego zdjęcia tyle, ile ma (bez powiększania). */
export function kadrUdostepniania(szerokoscZdjecia: number): [number, number] {
	const szer = Math.min(1200, szerokoscZdjecia);
	return [szer, Math.round(szer / 1.905)];
}

/** Adres poziomego kadru do udostępniania (strona generuje go przy budowaniu). */
export function adresKadru(wpis: Wpis): string | undefined {
	return wpis.data.okladka?.startsWith('/') ? `/media/udostepnianie/${wpis.id}.jpg` : undefined;
}

/** Wymiary obrazka z public/ (szerokość, wysokość), odczytane przy budowaniu strony. */
export async function wymiaryPliku(src?: string): Promise<[number, number] | undefined> {
	if (!src?.startsWith('/')) return undefined;
	const sciezka = join(process.cwd(), 'public', src);
	if (!existsSync(sciezka)) return undefined;
	const { width, height } = await sharp(sciezka).metadata();
	return width && height ? [width, height] : undefined;
}

/** Szerokości małych wersji zdjęcia na listy (WebP, strona generuje je przy budowaniu). */
export const SZEROKOSCI_MINIATUR = [240, 400, 640] as const;

/** Szerokości średnich wersji zdjęcia wpisu (telefony, małe ekrany). Większe od oryginału nie powstają. */
export const SZEROKOSCI_DUZE = [480, 640, 800, 1080] as const;

/** Atrybut srcset: średnie wersje WebP plus oryginał jako największa. Pusty, gdy nie znamy wymiarów pliku. */
export function srcsetZdjecia(id: string, src: string, szerokoscOryginalu?: number): string | undefined {
	if (!szerokoscOryginalu || !src.startsWith('/')) return undefined;
	const male = SZEROKOSCI_DUZE.filter((s) => s < szerokoscOryginalu).map((s) => `/media/duze/${s}/${id}.webp ${s}w`);
	return [...male, `${src} ${szerokoscOryginalu}w`].join(', ');
}

export function adresMiniatury(wpis: Wpis, szerokosc: (typeof SZEROKOSCI_MINIATUR)[number]): string {
	return `/media/miniatury/${szerokosc}/${wpis.id}.webp`;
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
