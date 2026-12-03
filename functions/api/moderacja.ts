// /api/moderacja: kolejka komentarzy dla strony /moderacja/. Działa tylko z hasłem MODERACJA_HASLO
// (nagłówek Authorization: Bearer <hasło>). Bez ustawionego hasła moderacja jest zamknięta.
import {
	LIMITY,
	STATUSY,
	baza,
	blad,
	czyscTekst,
	hasloPasuje,
	odpowiedz,
	teraz,
	zNaszejStrony,
	type Kontekst,
	type Status,
} from '../../serwer/komentarze';

const AKCJE: Record<string, Status> = {
	publikuj: 'opublikowany',
	odrzuc: 'odrzucony',
	spam: 'spam',
	przywroc: 'oczekuje',
};

async function wpuszczony({ request, env }: Kontekst): Promise<Response | null> {
	if (!env.MODERACJA_HASLO) return blad('Moderacja nie jest skonfigurowana. Brakuje hasła MODERACJA_HASLO.', 503);
	const podane = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
	if (!podane || !(await hasloPasuje(podane, env.MODERACJA_HASLO))) {
		// Chwila zwłoki utrudnia zgadywanie hasła.
		await new Promise((r) => setTimeout(r, 800));
		return blad('Złe hasło.', 401);
	}
	return null;
}

export async function onRequestGet(kontekst: Kontekst): Promise<Response> {
	const odmowa = await wpuszczony(kontekst);
	if (odmowa) return odmowa;
	const db = await baza(kontekst.env);
	if (!db) return blad('Baza komentarzy nie jest podpięta (KOMENTARZE).', 503);

	const szukany = new URL(kontekst.request.url).searchParams.get('status') ?? 'oczekuje';
	const status = (STATUSY as readonly string[]).includes(szukany) ? szukany : 'oczekuje';
	// Do sprawdzenia od najstarszych, reszta od najnowszych.
	const kolejnosc = status === 'oczekuje' ? 'ASC' : 'DESC';
	const [lista, liczby] = await Promise.all([
		db
			.prepare(
				`SELECT id, wpis, podpis, tresc, odpowiedz, status, utworzono, zmieniono FROM komentarze
				 WHERE status = ? ORDER BY utworzono ${kolejnosc} LIMIT 200`,
			)
			.bind(status)
			.all(),
		db.prepare('SELECT status, COUNT(*) AS ile FROM komentarze GROUP BY status').all<{ status: string; ile: number }>(),
	]);
	return odpowiedz({
		ok: true,
		status,
		komentarze: lista.results,
		liczby: Object.fromEntries(STATUSY.map((s) => [s, liczby.results.find((l) => l.status === s)?.ile ?? 0])),
	});
}

export async function onRequestPost(kontekst: Kontekst): Promise<Response> {
	if (!zNaszejStrony(kontekst.request)) return blad('Tylko ze strony.', 403);
	const odmowa = await wpuszczony(kontekst);
	if (odmowa) return odmowa;
	const db = await baza(kontekst.env);
	if (!db) return blad('Baza komentarzy nie jest podpięta (KOMENTARZE).', 503);

	let dane: Record<string, unknown>;
	try {
		dane = await kontekst.request.json();
	} catch {
		return blad('Nie udało się odczytać polecenia.', 400);
	}
	const id = Number(dane.id);
	const akcja = String(dane.akcja ?? '');
	if (!Number.isInteger(id) || id < 1) return blad('Brak numeru komentarza.', 400);

	let wynik;
	if (akcja in AKCJE) {
		wynik = await db
			.prepare('UPDATE komentarze SET status = ?, zmieniono = ? WHERE id = ?')
			.bind(AKCJE[akcja], teraz(), id)
			.run();
	} else if (akcja === 'usun') {
		wynik = await db.prepare('DELETE FROM komentarze WHERE id = ?').bind(id).run();
	} else if (akcja === 'odpowiedz') {
		const tekst = czyscTekst(dane.odpowiedz);
		if (tekst.length > LIMITY.odpowiedzMax) return blad(`Odpowiedź może mieć najwyżej ${LIMITY.odpowiedzMax} znaków.`, 400);
		wynik = await db
			.prepare('UPDATE komentarze SET odpowiedz = ?, zmieniono = ? WHERE id = ?')
			.bind(tekst || null, teraz(), id)
			.run();
	} else {
		return blad('Nieznane polecenie.', 400);
	}
	if (!wynik.meta.changes) return blad('Nie ma takiego komentarza.', 404);
	return odpowiedz({ ok: true });
}
