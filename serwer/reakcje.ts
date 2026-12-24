// Wspólny kod plusów i minusów pod komentarzami oraz głosu „Zgadzam się / Nie zgadzam się” pod opinią
// (functions/api/reakcje.ts). Baza: ta sama D1 co komentarze, osobne tabele. Powstają przy pierwszym użyciu.
// Cel głosu: „k:<id komentarza>” albo „o:<adres wpisu>” (opinia). Zapisujemy tylko liczniki.
// Skrót adresu IP (z tajnym kluczem) służy do limitu i znika po dobie.
import type { Baza, Srodowisko } from './komentarze';

export const REAKCJE = {
	/** Ile zmian głosu na jeden cel z jednego adresu IP na dobę (głos, zmiana, cofnięcie). */
	naCelNaDobe: 6,
	/** Ile zmian głosu w ogóle z jednego adresu IP na godzinę. */
	naGodzine: 60,
	/** Ile celów można zapytać naraz. */
	celeMax: 100,
};

const WZORZEC = /^(k:\d{1,9}|o:[a-z0-9][a-z0-9-]{0,159})$/;
export const poprawnyCel = (cel: unknown): cel is string => typeof cel === 'string' && WZORZEC.test(cel);

let tabeleGotowe = false;

export async function bazaReakcji(env: Srodowisko): Promise<Baza | null> {
	const db = env.KOMENTARZE;
	if (!db) return null;
	if (!tabeleGotowe) {
		await db.batch([
			db.prepare(
				`CREATE TABLE IF NOT EXISTS reakcje (
					cel TEXT NOT NULL,
					wartosc INTEGER NOT NULL,
					ile INTEGER NOT NULL DEFAULT 0,
					PRIMARY KEY (cel, wartosc)
				)`,
			),
			db.prepare(
				`CREATE TABLE IF NOT EXISTS reakcje_ip (
					cel TEXT NOT NULL,
					ip_skrot TEXT NOT NULL,
					utworzono TEXT NOT NULL
				)`,
			),
			db.prepare('CREATE INDEX IF NOT EXISTS reakcje_ip_skrot ON reakcje_ip (ip_skrot, utworzono)'),
		]);
		tabeleGotowe = true;
	}
	return db;
}

/** Liczniki [plusy, minusy] dla podanych celów (cel bez głosów ma [0, 0]). */
export async function policzReakcje(db: Baza, cele: string[]): Promise<Record<string, [number, number]>> {
	const wynik: Record<string, [number, number]> = Object.fromEntries(cele.map((c) => [c, [0, 0] as [number, number]]));
	if (cele.length === 0) return wynik;
	const { results } = await db
		.prepare(`SELECT cel, wartosc, ile FROM reakcje WHERE cel IN (${cele.map(() => '?').join(',')})`)
		.bind(...cele)
		.all<{ cel: string; wartosc: number; ile: number }>();
	for (const r of results) {
		if (r.wartosc === 1) wynik[r.cel][0] = r.ile;
		else if (r.wartosc === -1) wynik[r.cel][1] = r.ile;
	}
	return wynik;
}
