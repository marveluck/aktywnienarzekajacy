// /api/glosy: liczba odpowiedzi czytelników na pytanie „Kto zyskuje?” pod wpisem.
// GET ?wpis=<adres>        → { ok, glosy: [A, B, C, D] }
// POST { wpis, opcja }     → zapisuje odpowiedź (opcja od 0) i zwraca te same liczby
// Jedna odpowiedź na przeglądarkę pilnuje strona (localStorage), a serwer dokłada limit po skrócie IP.
import { blad, dniTemu, odpowiedz, poprawnyAdres, teraz, zNaszejStrony, type Kontekst } from '../../serwer/komentarze';
import { GLOSY, bazaGlosow, policzGlosy, skrotIpGlosow } from '../../serwer/glosy';

const NIE_DZIALA = 'Rozkład odpowiedzi chwilowo nie działa.';

export async function onRequestGet({ request, env }: Kontekst): Promise<Response> {
	const wpis = new URL(request.url).searchParams.get('wpis');
	if (!poprawnyAdres(wpis)) return blad('Nie ma takiego wpisu.', 400);
	const db = await bazaGlosow(env);
	if (!db) return blad(NIE_DZIALA, 503);
	const glosy = await policzGlosy(db, wpis);
	return odpowiedz({ ok: true, glosy }, 200, { 'cache-control': 'public, max-age=20' });
}

export async function onRequestPost({ request, env }: Kontekst): Promise<Response> {
	if (!zNaszejStrony(request)) return blad('Odpowiedzi można wysyłać tylko ze strony.', 403);
	if (Number(request.headers.get('content-length') ?? 0) > 1_000) return blad('Za duże żądanie.', 413);

	let dane: Record<string, unknown>;
	try {
		dane = await request.json();
	} catch {
		return blad('Nie udało się odczytać odpowiedzi.', 400);
	}

	const wpis = dane.wpis;
	const opcja = dane.opcja;
	if (!poprawnyAdres(wpis)) return blad('Nie ma takiego wpisu.', 400);
	if (typeof opcja !== 'number' || !Number.isInteger(opcja) || opcja < 0 || opcja >= GLOSY.opcjiMax)
		return blad('Nie ma takiej odpowiedzi.', 400);

	// Odpowiadać można tylko na pytanie pod istniejącym, opublikowanym wpisem.
	const strona = await env.ASSETS.fetch(new URL(`/wpisy/${wpis}/`, request.url));
	if (strona.status !== 200) return blad('Nie ma takiego wpisu.', 404);

	const db = await bazaGlosow(env);
	if (!db) return blad(NIE_DZIALA, 503);

	const ip = await skrotIpGlosow(request, env);
	const [naPytanie, naGodzine] = await Promise.all([
		db
			.prepare('SELECT COUNT(*) AS ile FROM glosy_ip WHERE ip_skrot = ? AND wpis = ? AND utworzono > ?')
			.bind(ip, wpis, dniTemu(1))
			.first<{ ile: number }>(),
		db
			.prepare('SELECT COUNT(*) AS ile FROM glosy_ip WHERE ip_skrot = ? AND utworzono > ?')
			.bind(ip, dniTemu(1 / 24))
			.first<{ ile: number }>(),
	]);
	if ((naPytanie?.ile ?? 0) >= GLOSY.naPytanieNaDobe || (naGodzine?.ile ?? 0) >= GLOSY.naGodzine) {
		// Odpowiedź czytelnika nie przepada, tylko nie zmienia liczników.
		return odpowiedz({ ok: false, blad: 'Za dużo odpowiedzi z tego adresu. Wynik policzyłem tylko Tobie.', glosy: await policzGlosy(db, wpis) }, 429);
	}

	await db.batch([
		db.prepare('INSERT INTO glosy_ip (wpis, ip_skrot, utworzono) VALUES (?, ?, ?)').bind(wpis, ip, teraz()),
		db
			.prepare('INSERT INTO glosy (wpis, opcja, ile) VALUES (?, ?, 1) ON CONFLICT (wpis, opcja) DO UPDATE SET ile = ile + 1')
			.bind(wpis, opcja),
		// Sprzątanie przy okazji: skróty IP znikają po dobie.
		db.prepare('DELETE FROM glosy_ip WHERE utworzono < ?').bind(dniTemu(1)),
	]);

	return odpowiedz({ ok: true, glosy: await policzGlosy(db, wpis) });
}
