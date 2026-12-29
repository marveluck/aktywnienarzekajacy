// Gracze: ci, którzy występują w mapach interesów (pole `gracze` przy każdej stronie sprawy).
// Każdy gracz ma stronę /kto/<adres>/ ze wszystkimi wpisami, w których występuje.
import { slugGracza, WPISOW_W_KILKU_SPRAWACH } from './gracze-wspolne.mjs';
import { GRACZE_TLA } from '../ustawienia';
import { pobierzWpisy, type Wpis } from './wpisy';

export { slugGracza };

export type StronaSprawy = Wpis['data']['interesy'][number];

export interface Wystapienie {
	wpis: Wpis;
	strona: StronaSprawy;
	/** Miejsce strony w mapie interesów (0 = A, 1 = B…). */
	indeks: number;
}

export interface Gracz {
	slug: string;
	nazwa: string;
	/** Od najnowszego wpisu. */
	wystapienia: Wystapienie[];
	/** Ile różnych wpisów (gracz może wystąpić w jednym wpisie dwa razy, np. jako dwie strony). */
	wpisow: number;
}

export const adresGracza = (slug: string) => `/kto/${slug}/`;
export const wKilkuSprawach = (g: Gracz) => g.wpisow >= WPISOW_W_KILKU_SPRAWACH;

/** Nazwy graczy przy stronie sprawy, bez pustych i bez powtórzeń. */
export function graczeStrony(strona: { gracze?: string[] }): string[] {
	const widziane = new Set<string>();
	return (strona.gracze ?? [])
		.map((n) => n.trim())
		.filter((n) => {
			const s = slugGracza(n);
			if (!s || widziane.has(s)) return false;
			widziane.add(s);
			return true;
		});
}

const porownaj = new Intl.Collator('pl', { sensitivity: 'base' }).compare;

/** Zbiera graczy ze wszystkich wpisów (wpisy od najnowszego). Kolejność: najwięcej wpisów, potem alfabet. */
export function zbierzGraczy(wpisy: Wpis[]): Gracz[] {
	const mapa = new Map<string, { pisownie: Map<string, number>; wystapienia: Wystapienie[] }>();
	for (const wpis of wpisy) {
		wpis.data.interesy.forEach((strona, indeks) => {
			for (const nazwa of graczeStrony(strona)) {
				const slug = slugGracza(nazwa);
				const g = mapa.get(slug) ?? { pisownie: new Map(), wystapienia: [] };
				g.pisownie.set(nazwa, (g.pisownie.get(nazwa) ?? 0) + 1);
				g.wystapienia.push({ wpis, strona, indeks });
				mapa.set(slug, g);
			}
		});
	}
	const gracze = [...mapa].map(([slug, g]) => {
		// Nazwa: najczęstsza pisownia, przy remisie ta z najnowszego wpisu.
		const nazwa = [...g.pisownie].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
		const wystapienia = g.wystapienia.sort((a, b) => b.wpis.data.data.valueOf() - a.wpis.data.data.valueOf());
		return { slug, nazwa, wystapienia, wpisow: new Set(wystapienia.map((w) => w.wpis.id)).size };
	});
	return gracze.sort((a, b) => b.wpisow - a.wpisow || porownaj(a.nazwa, b.nazwa));
}

export interface Powiazany {
	wpis: Wpis;
	/** Gracze wspólni z bieżącym wpisem (bez graczy tła). Pusto = dobrany po dziale albo dacie. */
	wspolni: { slug: string; nazwa: string }[];
}

/**
 * „Czytaj dalej”: najpierw wpisy ze wspólnym graczem (więcej wspólnych graczy wyżej, przy remisie ten sam dział,
 * potem nowszy), potem z tego samego działu, potem najnowsze. Bez szkiców i bez bieżącego wpisu.
 * `wpisy` muszą być ułożone od najnowszego.
 */
export function powiazaneWpisy(wpis: Wpis, wpisy: Wpis[], ile = 3): Powiazany[] {
	const tlo = new Set(GRACZE_TLA.map(slugGracza));
	const graczeWpisu = (w: Wpis) => {
		const m = new Map<string, string>();
		for (const strona of w.data.interesy)
			for (const nazwa of graczeStrony(strona)) {
				const slug = slugGracza(nazwa);
				if (!tlo.has(slug) && !m.has(slug)) m.set(slug, nazwa);
			}
		return m;
	};
	const moi = graczeWpisu(wpis);
	const tenDzial = (w: Wpis) => (w.data.kategoria === wpis.data.kategoria ? 1 : 0);
	const kandydaci = wpisy.filter((w) => w.id !== wpis.id && !w.data.szkic);

	const wynik: Powiazany[] = kandydaci
		.map((w) => {
			const ich = graczeWpisu(w);
			return { wpis: w, wspolni: [...moi].filter(([s]) => ich.has(s)).map(([slug, nazwa]) => ({ slug, nazwa })) };
		})
		.filter((p) => p.wspolni.length > 0)
		.sort(
			(a, b) =>
				b.wspolni.length - a.wspolni.length ||
				tenDzial(b.wpis) - tenDzial(a.wpis) ||
				b.wpis.data.data.valueOf() - a.wpis.data.data.valueOf(),
		)
		.slice(0, ile);
	const uzyte = new Set(wynik.map((p) => p.wpis.id));
	for (const w of [...kandydaci.filter((w) => tenDzial(w)), ...kandydaci]) {
		if (wynik.length >= ile) break;
		if (uzyte.has(w.id)) continue;
		wynik.push({ wpis: w, wspolni: [] });
		uzyte.add(w.id);
	}
	return wynik;
}

export async function pobierzGraczy(): Promise<Gracz[]> {
	return zbierzGraczy(await pobierzWpisy());
}

export { porownaj as porownajNazwy };
