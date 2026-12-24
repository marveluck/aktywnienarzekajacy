// /api/reakcje: plusy i minusy pod komentarzami oraz głos „Zgadzam się / Nie zgadzam się” pod opinią.
// GET ?cele=k:12,k:13,o:<wpis>   → { ok, reakcje: { cel: [plusy, minusy] } }
// POST { cel, stary, nowy }      → zmienia głos (wartości: 1 = plus albo „zgadzam się”, -1 = minus albo „nie”, 0 = brak)
// Jeden głos na przeglądarkę na cel pilnuje strona (localStorage). Serwer dokłada limit po skrócie IP.
import { blad, dniTemu, odpowiedz, teraz, zNaszejStrony, type Kontekst } from '../../serwer/komentarze';
import { skrotIpGlosow } from '../../serwer/glosy';
import { REAKCJE, bazaReakcji, poprawnyCel, policzReakcje } from '../../serwer/reakcje';

const NIE_DZIALA = 'Głosowanie chwilowo nie działa.';
const GLOS = (v: unknown): v is -1 | 0 | 1 => v === -1 || v === 0 || v === 1;

export async function onRequestGet({ request, env }: Kontekst): Promise<Response> {
	const cele = (new URL(request.url).searchParams.get('cele') ?? '').split(',').filter(Boolean);
	if (cele.length === 0 || cele.length > REAKCJE.celeMax || !cele.every(poprawnyCel)) return blad('Nieprawidłowe cele.', 400);
	const db = await bazaReakcji(env);
	if (!db) return blad(NIE_DZIALA, 503);
	return odpowiedz({ ok: true, reakcje: await policzReakcje(db, cele) }, 200, { 'cache-control': 'public, max-age=15' });
}

export async function onRequestPost({ request, env }: Kontekst): Promise<Response> {
	if (!zNaszejStrony(request)) return blad('Głosy można wysyłać tylko ze strony.', 403);
	if (Number(request.headers.get('content-length') ?? 0) > 1_000) return blad('Za duże żądanie.', 413);

	let dane: Record<string, unknown>;
	try {
		dane = await request.json();
	} catch {
		return blad('Nie udało się odczytać głosu.', 400);
	}
	const { cel, stary, nowy } = dane;
	if (!poprawnyCel(cel)) return blad('Nie ma takiego celu.', 400);
	if (!GLOS(stary) || !GLOS(nowy) || stary === nowy) return blad('Nieprawidłowy głos.', 400);

	const db = await bazaReakcji(env);
	if (!db) return blad(NIE_DZIALA, 503);

	// Głosować można tylko na opublikowany komentarz albo na opinię pod istniejącym wpisem.
	if (cel.startsWith('k:')) {
		let istnieje = null;
		try {
			istnieje = await db
				.prepare("SELECT 1 AS ok FROM komentarze WHERE id = ? AND status = 'opublikowany'")
				.bind(Number(cel.slice(2)))
				.first();
		} catch {
			istnieje = null;
		}
		if (!istnieje) return blad('Nie ma takiego komentarza.', 404);
	} else {
		const strona = await env.ASSETS.fetch(new URL(`/wpisy/${cel.slice(2)}/`, request.url));
		if (strona.status !== 200) return blad('Nie ma takiego wpisu.', 404);
	}

	const ip = await skrotIpGlosow(request, env);
	const [naCel, naGodzine] = await Promise.all([
		db
			.prepare('SELECT COUNT(*) AS ile FROM reakcje_ip WHERE ip_skrot = ? AND cel = ? AND utworzono > ?')
			.bind(ip, cel, dniTemu(1))
			.first<{ ile: number }>(),
		db
			.prepare('SELECT COUNT(*) AS ile FROM reakcje_ip WHERE ip_skrot = ? AND utworzono > ?')
			.bind(ip, dniTemu(1 / 24))
			.first<{ ile: number }>(),
	]);
	if ((naCel?.ile ?? 0) >= REAKCJE.naCelNaDobe || (naGodzine?.ile ?? 0) >= REAKCJE.naGodzine) {
		const licznik = (await policzReakcje(db, [cel]))[cel];
		return odpowiedz({ ok: false, blad: 'Za dużo zmian głosu z tego adresu. Spróbuj jutro.', licznik }, 429);
	}

	const zapytania = [
		db.prepare('INSERT INTO reakcje_ip (cel, ip_skrot, utworzono) VALUES (?, ?, ?)').bind(cel, ip, teraz()),
		db.prepare('DELETE FROM reakcje_ip WHERE utworzono < ?').bind(dniTemu(1)),
	];
	// Licznik nigdy nie schodzi poniżej zera, nawet gdyby przeglądarka podała nieprawdziwy stary głos.
	if (stary !== 0) zapytania.push(db.prepare('UPDATE reakcje SET ile = MAX(0, ile - 1) WHERE cel = ? AND wartosc = ?').bind(cel, stary));
	if (nowy !== 0)
		zapytania.push(
			db
				.prepare('INSERT INTO reakcje (cel, wartosc, ile) VALUES (?, ?, 1) ON CONFLICT (cel, wartosc) DO UPDATE SET ile = ile + 1')
				.bind(cel, nowy),
		);
	await db.batch(zapytania);

	return odpowiedz({ ok: true, licznik: (await policzReakcje(db, [cel]))[cel] });
}
