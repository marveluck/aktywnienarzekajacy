// Dane do strony /sprawdzam/ („Sprawdzam po czasie”) i do ramki „Sprawdzimy to” we wpisach.
import { type CollectionEntry, getCollection } from 'astro:content';
import { pobierzWpisy } from './wpisy';

export type Zapowiedz = CollectionEntry<'zapowiedzi'>;
export type Status = Zapowiedz['data']['status'];

export const STATUSY: Record<Status, { nazwa: string; rozstrzygniete: boolean }> = {
	czeka: { nazwa: 'czeka', rozstrzygniete: false },
	spelnilo: { nazwa: 'spełniło się', rozstrzygniete: true },
	nie_spelnilo: { nazwa: 'nie spełniło się', rozstrzygniete: true },
	czesciowo: { nazwa: 'częściowo', rozstrzygniete: true },
};

const MIESIACE = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];

/** „2026-02” → „luty 2026”, „2026-12-03” → „3 grudnia 2026”. */
export function dataZapowiedzi(d: string): string {
	const [r, m, dz] = d.split('-').map(Number);
	if (dz === undefined) return `${MIESIACE[m - 1]} ${r}`;
	return dzien(new Date(Date.UTC(r, m - 1, dz)));
}

const MIESIACE_DOPELNIACZ = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
export function dzien(d: Date): string {
	return `${d.getUTCDate()} ${MIESIACE_DOPELNIACZ[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export const isoDzien = (d: Date) => d.toISOString().slice(0, 10);

/** Termin minął, a wynik nie został jeszcze wpisany (liczone przy budowaniu strony). */
export function terminMinal(z: Zapowiedz, teraz = new Date()): boolean {
	return z.data.status === 'czeka' && isoDzien(z.data.termin) < isoDzien(teraz);
}

/**
 * Wszystkie pozycje, tylko te, których wpis jest opublikowany (w podglądzie lokalnym także szkice).
 * Wpis, którego nie ma, przerywa budowanie, żeby literówka w adresie nie zrobiła martwego linku.
 */
export async function pobierzZapowiedzi(): Promise<{ czekaja: Zapowiedz[]; rozstrzygniete: Zapowiedz[]; wszystkie: Zapowiedz[]; wpisy: Map<string, { tytul: string; adres: string }> }> {
	const [wszystkie, wpisy] = await Promise.all([getCollection('zapowiedzi'), pobierzWpisy()]);
	const mapa = new Map(wpisy.map((w) => [w.id, { tytul: w.data.tytul, adres: `/wpisy/${w.id}/` }]));
	for (const z of wszystkie) {
		if (!mapa.has(z.data.wpis)) {
			throw new Error(`Zapowiedź „${z.id}” wskazuje wpis „${z.data.wpis}”, którego nie ma albo jest szkicem (src/dane/zapowiedzi.yaml).`);
		}
	}
	const poTerminie = (a: Zapowiedz, b: Zapowiedz) => a.data.termin.valueOf() - b.data.termin.valueOf();
	const czekaja = wszystkie.filter((z) => z.data.status === 'czeka').sort(poTerminie);
	// Rozstrzygnięte od najświeższego wyniku.
	const rozstrzygniete = wszystkie
		.filter((z) => z.data.status !== 'czeka')
		.sort((a, b) => (b.data.wynik_data?.valueOf() ?? 0) - (a.data.wynik_data?.valueOf() ?? 0));
	return { czekaja, rozstrzygniete, wszystkie, wpisy: mapa };
}

/** Zapowiedzi z jednego wpisu, od najbliższego terminu (do ramki we wpisie). */
export async function zapowiedziWpisu(wpisId: string): Promise<Zapowiedz[]> {
	const wszystkie = await getCollection('zapowiedzi');
	return wszystkie.filter((z) => z.data.wpis === wpisId).sort((a, b) => a.data.termin.valueOf() - b.data.termin.valueOf());
}
