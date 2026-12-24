// Pytanie w tytule podkreślone czerwonym długopisem (znak rozpoznawczy strony od 24.12.2026).
// Długie pytanie dostaje kreskę tylko pod końcówką, bo cały podkreślony tytuł na telefonie byłby nieczytelny.
import { twardeSpacje } from './typografia.mjs';

export interface CzescTytulu {
	tekst: string;
	podkreslona: boolean;
}

const CALE_DO = 48;
const KONCOWKA_DO = 26;

export function czesciTytulu(tytul: string): CzescTytulu[] {
	const t = twardeSpacje(tytul) as string;
	const koniec = t.indexOf('?');
	if (koniec === -1) return [{ tekst: t, podkreslona: false }];
	// Cudzysłów zamykający zostaje przy pytaniu.
	const po = t[koniec + 1] === '”' ? koniec + 2 : koniec + 1;
	const przed = t.slice(0, po);
	// Pytanie zaczyna się po ostatniej kropce, znaku zapytania albo dwukropku.
	let start = 0;
	for (const m of przed.slice(0, -2).matchAll(/[.!?:]”?\s+/g)) start = m.index + m[0].length;
	if (po - start > CALE_DO) {
		const slowa = [...przed.slice(start).matchAll(/ /g)].map((m) => start + m.index + 1);
		start = slowa.find((i) => po - i <= KONCOWKA_DO) ?? slowa.at(-1) ?? start;
	}
	return [
		{ tekst: t.slice(0, start), podkreslona: false },
		{ tekst: t.slice(start, po), podkreslona: true },
		{ tekst: t.slice(po), podkreslona: false },
	].filter((c) => c.tekst !== '');
}
