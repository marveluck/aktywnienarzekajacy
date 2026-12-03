// Wspólny kod komentarzy dla Cloudflare Pages Functions (functions/api/*).
// Baza: Cloudflare D1 podpięta do projektu pod nazwą KOMENTARZE.
// Hasło moderacji: sekret MODERACJA_HASLO w ustawieniach projektu (lokalnie w pliku .dev.vars).
// Leży poza folderem functions/, bo każdy plik w functions/ staje się adresem na stronie.

/** Tyle typów D1, ile używamy (bez doinstalowywania @cloudflare/workers-types). */
export interface Zapytanie {
	bind(...wartosci: unknown[]): Zapytanie;
	all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
	first<T = Record<string, unknown>>(): Promise<T | null>;
	run(): Promise<{ meta: { changes?: number } }>;
}
export interface Baza {
	prepare(sql: string): Zapytanie;
	batch(zapytania: Zapytanie[]): Promise<unknown[]>;
}
export interface Srodowisko {
	KOMENTARZE?: Baza;
	MODERACJA_HASLO?: string;
	ASSETS: { fetch(adres: Request | URL | string): Promise<Response> };
}
export interface Kontekst {
	request: Request;
	env: Srodowisko;
}

export const STATUSY = ['oczekuje', 'opublikowany', 'odrzucony', 'spam'] as const;
export type Status = (typeof STATUSY)[number];

export const LIMITY = {
	podpisMin: 2,
	podpisMax: 40,
	trescMin: 3,
	trescMax: 2000,
	odpowiedzMax: 2000,
	/** Najkrótszy czas od otwarcia formularza do wysłania (sekundy). Boty wysyłają od razu. */
	czasMin: 3,
	/** Ile komentarzy z jednego adresu IP na godzinę. */
	naGodzine: 5,
	/** Więcej linków w treści oznacza spam. */
	linkowMax: 2,
	/** Pełna kolejka nie przyjmuje nowych (ochrona przed zalaniem bazy). */
	kolejkaMax: 300,
	/** Po tylu dniach kasujemy skrót IP oraz komentarze odrzucone i spam. */
	dniPrzechowywania: 30,
};

let tabelaGotowa = false;

/** Baza z gotową tabelą albo null, gdy baza nie jest podpięta. */
export async function baza(env: Srodowisko): Promise<Baza | null> {
	const db = env.KOMENTARZE;
	if (!db) return null;
	if (!tabelaGotowa) {
		await db.batch([
			db.prepare(
				`CREATE TABLE IF NOT EXISTS komentarze (
					id INTEGER PRIMARY KEY AUTOINCREMENT,
					wpis TEXT NOT NULL,
					podpis TEXT NOT NULL,
					tresc TEXT NOT NULL,
					status TEXT NOT NULL DEFAULT 'oczekuje',
					odpowiedz TEXT,
					utworzono TEXT NOT NULL,
					zmieniono TEXT,
					ip_skrot TEXT
				)`,
			),
			db.prepare('CREATE INDEX IF NOT EXISTS komentarze_wpis ON komentarze (wpis, status, utworzono)'),
			db.prepare('CREATE INDEX IF NOT EXISTS komentarze_status ON komentarze (status, utworzono)'),
			db.prepare('CREATE INDEX IF NOT EXISTS komentarze_ip ON komentarze (ip_skrot, utworzono)'),
		]);
		tabelaGotowa = true;
	}
	return db;
}

export function odpowiedz(dane: unknown, status = 200, naglowki: Record<string, string> = {}): Response {
	return new Response(JSON.stringify(dane), {
		status,
		headers: {
			'content-type': 'application/json; charset=utf-8',
			'cache-control': 'no-store',
			'x-robots-tag': 'noindex',
			...naglowki,
		},
	});
}

export function blad(tekst: string, status: number): Response {
	return odpowiedz({ ok: false, blad: tekst }, status);
}

export const teraz = () => new Date().toISOString();
export const dniTemu = (dni: number) => new Date(Date.now() - dni * 86_400_000).toISOString();

/** Adres wpisu, tak jak w /wpisy/<adres>/. */
export function poprawnyAdres(wpis: unknown): wpis is string {
	return typeof wpis === 'string' && /^[a-z0-9][a-z0-9-]{0,159}$/.test(wpis);
}

/** Jedna linia: bez znaków sterujących i podwójnych spacji. */
export function czyscLinie(tekst: unknown): string {
	return String(tekst ?? '')
		.replace(/[\u0000-\u001f\u007f​-‏‪-‮⁦-⁩]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

/** Tekst z akapitami: bez znaków sterujących, najwyżej jedna pusta linia z rzędu. */
export function czyscTekst(tekst: unknown): string {
	return String(tekst ?? '')
		.replace(/\r\n?/g, '\n')
		.replace(/[\u0000-\u0009\u000b-\u001f\u007f​-‏‪-‮⁦-⁩]/g, '')
		.replace(/[ \t]+\n/g, '\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

export function liczbaLinkow(tekst: string): number {
	return (tekst.match(/https?:\/\/|www\./gi) ?? []).length;
}

async function hmac(klucz: string, tekst: string): Promise<Uint8Array> {
	const enc = new TextEncoder();
	const k = await crypto.subtle.importKey('raw', enc.encode(klucz), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
	return new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(tekst)));
}

/** Skrót adresu IP z tajnym kluczem: wystarcza do limitu, a sam adres nie trafia do bazy. */
export async function skrotIp(request: Request, env: Srodowisko): Promise<string> {
	const ip = request.headers.get('cf-connecting-ip') ?? 'brak';
	const bajty = await hmac(env.MODERACJA_HASLO || 'komentarze-lokalnie', `ip:${ip}`);
	return [...bajty.slice(0, 16)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Porównanie hasła w stałym czasie. */
export async function hasloPasuje(podane: string, wlasciwe: string): Promise<boolean> {
	const [a, b] = await Promise.all([hmac('moderacja', podane), hmac('moderacja', wlasciwe)]);
	let roznica = 0;
	for (let i = 0; i < a.length; i++) roznica |= a[i] ^ b[i];
	return roznica === 0;
}

/** Żądanie z naszej strony (ten sam host), a nie z obcej. */
export function zNaszejStrony(request: Request): boolean {
	const zrodlo = request.headers.get('origin');
	if (!zrodlo) return true;
	try {
		return new URL(zrodlo).hostname === new URL(request.url).hostname;
	} catch {
		return false;
	}
}
