// Gra „Kto zyskuje?”: wynik czytelnika żyje tylko w jego przeglądarce (localStorage, klucz „kto-zyskuje”).
// Bez kont i bez wysyłania wyniku na serwer. Na serwer idą tylko anonimowe liczniki głosów (functions/api/glosy.ts).

export interface Odznaka {
	klucz: string;
	nazwa: string;
	opis: string;
	/** Czy odznaka jest zdobyta przy danym stanie. */
	spelnia: (s: Stan) => boolean;
}

export interface Stan {
	/** Odpowiedzi czytelnika: adres wpisu → numer wybranej opcji (od 0). */
	odpowiedzi: Record<string, number>;
	zagrane: number;
	trafione: number;
	/** Ile dni z rzędu czytelnik odpowiadał na pytania i najdłuższa taka seria. */
	seria: number;
	najlepszaSeria: number;
	/** Ostatni dzień gry (RRRR-MM-DD, czas lokalny przeglądarki). */
	ostatniDzien: string;
	odznaki: string[];
}

export const ODZNAKI: Odznaka[] = [
	{ klucz: 'pierwszy-trop', nazwa: 'Pierwszy trop', opis: 'pierwsze trafienie', spelnia: (s) => s.trafione >= 1 },
	{ klucz: 'wytrwaly', nazwa: 'Wytrwały', opis: 'pytania przez 3 dni z rzędu', spelnia: (s) => s.najlepszaSeria >= 3 },
	{ klucz: 'sprawdzacz', nazwa: 'Sprawdzacz', opis: '10 trafień', spelnia: (s) => s.trafione >= 10 },
	{ klucz: 'tydzien', nazwa: 'Tydzień z interesami', opis: 'pytania przez 7 dni z rzędu', spelnia: (s) => s.najlepszaSeria >= 7 },
	{ klucz: 'mistrz', nazwa: 'Mistrz interesów', opis: '25 trafień', spelnia: (s) => s.trafione >= 25 },
];

const KLUCZ = 'kto-zyskuje';
const ZDARZENIE = 'kz:zmiana';

const pusty = (): Stan => ({
	odpowiedzi: {},
	zagrane: 0,
	trafione: 0,
	seria: 0,
	najlepszaSeria: 0,
	ostatniDzien: '',
	odznaki: [],
});

// Gdy przeglądarka blokuje localStorage (prywatne okno), wynik działa do zamknięcia karty.
let wPamieci: Stan | null = null;

function dzien(przesunieciePoDniach = 0): string {
	const d = new Date();
	d.setDate(d.getDate() + przesunieciePoDniach);
	return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

export function wczytaj(): Stan {
	if (wPamieci) return wPamieci;
	try {
		const surowy = localStorage.getItem(KLUCZ);
		if (!surowy) return pusty();
		const s = JSON.parse(surowy) as Partial<Stan>;
		const liczba = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
		return {
			odpowiedzi: s.odpowiedzi && typeof s.odpowiedzi === 'object' ? s.odpowiedzi : {},
			zagrane: liczba(s.zagrane),
			trafione: liczba(s.trafione),
			seria: liczba(s.seria),
			najlepszaSeria: liczba(s.najlepszaSeria),
			ostatniDzien: typeof s.ostatniDzien === 'string' ? s.ostatniDzien : '',
			odznaki: Array.isArray(s.odznaki) ? s.odznaki.filter((k) => typeof k === 'string') : [],
		};
	} catch {
		return pusty();
	}
}

function zapisz(s: Stan): void {
	try {
		localStorage.setItem(KLUCZ, JSON.stringify(s));
		wPamieci = null;
	} catch {
		wPamieci = s;
	}
	window.dispatchEvent(new CustomEvent(ZDARZENIE));
}

/** Seria dziś: bez zmiany, gdy dziś już grałeś, +1 po wczorajszym dniu, inaczej od nowa. */
function seriaPoDzisiaj(s: Stan): number {
	if (s.ostatniDzien === dzien()) return Math.max(1, s.seria);
	return s.ostatniDzien === dzien(-1) ? s.seria + 1 : 1;
}

/** Seria widoczna w panelu: po dniu bez gry wynosi 0, bo seria już przepadła. */
export function seriaTeraz(s: Stan): number {
	return s.ostatniDzien === dzien() || s.ostatniDzien === dzien(-1) ? s.seria : 0;
}

/** Zapisuje odpowiedź (raz na wpis) i zwraca stan oraz nowo zdobyte odznaki. */
export function zapiszOdpowiedz(wpis: string, wybrana: number, trafiona: boolean): { stan: Stan; nowe: Odznaka[] } {
	const s = wczytaj();
	if (wpis in s.odpowiedzi) return { stan: s, nowe: [] };
	s.odpowiedzi[wpis] = wybrana;
	s.zagrane += 1;
	if (trafiona) s.trafione += 1;
	s.seria = seriaPoDzisiaj(s);
	s.najlepszaSeria = Math.max(s.najlepszaSeria, s.seria);
	s.ostatniDzien = dzien();
	const nowe = ODZNAKI.filter((o) => !s.odznaki.includes(o.klucz) && o.spelnia(s));
	s.odznaki.push(...nowe.map((o) => o.klucz));
	zapisz(s);
	return { stan: s, nowe };
}

export function wyczysc(): void {
	wPamieci = null;
	try {
		localStorage.removeItem(KLUCZ);
	} catch {
		/* nic do usunięcia */
	}
	window.dispatchEvent(new CustomEvent(ZDARZENIE));
}

export function naZmiane(funkcja: () => void): void {
	window.addEventListener(ZDARZENIE, funkcja);
	// Zmiana w innej karcie.
	window.addEventListener('storage', (e) => {
		if (e.key === KLUCZ || e.key === null) funkcja();
	});
}

/** Adres okna „Udostępnij na X” z gotowym tekstem. Link prowadzi do bieżącej strony na adresie produkcyjnym. */
export function adresUdostepnienia(s: Stan): string {
	const tekst = `Trafiłem ${s.trafione} z ${s.zagrane} w „Kto zyskuje?” na aktywnienarzekajacy.pl`;
	const sciezka = location.pathname.startsWith('/wpisy/') ? location.pathname : '/';
	const parametry = new URLSearchParams({ text: tekst, url: `https://aktywnienarzekajacy.pl${sciezka}` });
	return `https://x.com/intent/post?${parametry}`.replaceAll('+', '%20');
}
