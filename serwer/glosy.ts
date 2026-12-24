// Wspólny kod gry „Kto zyskuje?” (functions/api/glosy.ts): liczniki odpowiedzi czytelników.
// Baza: ta sama D1 co komentarze (binding KOMENTARZE), osobne tabele. Tabele powstają przy pierwszym użyciu.
// Zapisujemy tylko liczby odpowiedzi na wpis. Adres IP nie trafia do bazy, tylko jego skrót z tajnym kluczem,
// który służy do limitu i znika po dobie.
import type { Baza, Srodowisko } from './komentarze';

export const GLOSY = {
	/** Najwięcej opcji w pytaniu (A, B, C, D). */
	opcjiMax: 4,
	/** Ile odpowiedzi na to samo pytanie z jednego adresu IP na dobę (biuro albo dom z jednym adresem). */
	naPytanieNaDobe: 3,
	/** Ile odpowiedzi w ogóle z jednego adresu IP na godzinę. */
	naGodzine: 30,
};

let tabeleGotowe = false;

export async function bazaGlosow(env: Srodowisko): Promise<Baza | null> {
	const db = env.KOMENTARZE;
	if (!db) return null;
	if (!tabeleGotowe) {
		await db.batch([
			db.prepare(
				`CREATE TABLE IF NOT EXISTS glosy (
					wpis TEXT NOT NULL,
					opcja INTEGER NOT NULL,
					ile INTEGER NOT NULL DEFAULT 0,
					PRIMARY KEY (wpis, opcja)
				)`,
			),
			db.prepare(
				`CREATE TABLE IF NOT EXISTS glosy_ip (
					wpis TEXT NOT NULL,
					ip_skrot TEXT NOT NULL,
					utworzono TEXT NOT NULL
				)`,
			),
			db.prepare('CREATE INDEX IF NOT EXISTS glosy_ip_skrot ON glosy_ip (ip_skrot, utworzono)'),
		]);
		tabeleGotowe = true;
	}
	return db;
}

/** Liczby odpowiedzi na wpis: tablica o stałej długości (opcja 0 = A itd.). */
export async function policzGlosy(db: Baza, wpis: string): Promise<number[]> {
	const { results } = await db
		.prepare('SELECT opcja, ile FROM glosy WHERE wpis = ?')
		.bind(wpis)
		.all<{ opcja: number; ile: number }>();
	const liczby = Array<number>(GLOSY.opcjiMax).fill(0);
	for (const r of results) if (r.opcja >= 0 && r.opcja < GLOSY.opcjiMax) liczby[r.opcja] = r.ile;
	return liczby;
}

/** Skrót adresu IP z tajnym kluczem (inna sól niż w komentarzach). */
export async function skrotIpGlosow(request: Request, env: Srodowisko): Promise<string> {
	const enc = new TextEncoder();
	const ip = request.headers.get('cf-connecting-ip') ?? 'brak';
	const klucz = await crypto.subtle.importKey(
		'raw',
		enc.encode(env.MODERACJA_HASLO || 'glosy-lokalnie'),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign'],
	);
	const podpis = new Uint8Array(await crypto.subtle.sign('HMAC', klucz, enc.encode(`glos:${ip}`)));
	return [...podpis.slice(0, 16)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
