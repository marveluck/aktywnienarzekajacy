// /api/komentarze: lista opublikowanych komentarzy pod wpisem (GET) i nowy komentarz do kolejki moderacji (POST).
// Nowy komentarz nigdy nie pojawia się od razu. Najpierw trafia do /moderacja/.
import {
	LIMITY,
	baza,
	blad,
	czyscLinie,
	czyscTekst,
	dniTemu,
	liczbaLinkow,
	odpowiedz,
	poprawnyAdres,
	skrotIp,
	teraz,
	zNaszejStrony,
	type Kontekst,
} from '../../serwer/komentarze';

const NIE_DZIALA = 'Komentarze chwilowo nie działają. Spróbuj później.';
const PRZYJETY = 'Dziękuję. Komentarz pojawi się pod wpisem, gdy go przeczytam.';

export async function onRequestGet({ request, env }: Kontekst): Promise<Response> {
	const wpis = new URL(request.url).searchParams.get('wpis');
	if (!poprawnyAdres(wpis)) return blad('Nie ma takiego wpisu.', 400);
	const db = await baza(env);
	if (!db) return blad(NIE_DZIALA, 503);
	const { results } = await db
		.prepare(
			`SELECT id, podpis, tresc, odpowiedz, utworzono FROM komentarze
			 WHERE wpis = ? AND status = 'opublikowany' ORDER BY utworzono ASC LIMIT 500`,
		)
		.bind(wpis)
		.all();
	// Krótka pamięć w przeglądarce: zatwierdzony komentarz widać najpóźniej po minucie.
	return odpowiedz({ ok: true, komentarze: results }, 200, { 'cache-control': 'public, max-age=60' });
}

export async function onRequestPost({ request, env }: Kontekst): Promise<Response> {
	if (!zNaszejStrony(request)) return blad('Komentarze można wysyłać tylko ze strony.', 403);
	if (Number(request.headers.get('content-length') ?? 0) > 16_000) return blad('Komentarz jest za długi.', 413);

	let dane: Record<string, unknown>;
	try {
		dane = await request.json();
	} catch {
		return blad('Nie udało się odczytać komentarza.', 400);
	}

	// Pułapka na boty: pole niewidoczne dla ludzi. Wypełnione udaje sukces i niczego nie zapisuje.
	if (czyscLinie(dane.strona) !== '') return odpowiedz({ ok: true, wiadomosc: PRZYJETY });

	const wpis = dane.wpis;
	const podpis = czyscLinie(dane.podpis);
	const tresc = czyscTekst(dane.tresc);
	const czas = Number(dane.czas);

	if (!poprawnyAdres(wpis)) return blad('Nie ma takiego wpisu.', 400);
	if (podpis.length < LIMITY.podpisMin || podpis.length > LIMITY.podpisMax)
		return blad(`Podpis musi mieć od ${LIMITY.podpisMin} do ${LIMITY.podpisMax} znaków.`, 400);
	if (tresc.length < LIMITY.trescMin) return blad('Komentarz jest za krótki.', 400);
	if (tresc.length > LIMITY.trescMax) return blad(`Komentarz może mieć najwyżej ${LIMITY.trescMax} znaków.`, 400);
	if (!Number.isFinite(czas) || czas < LIMITY.czasMin)
		return blad('Za szybko. Odczekaj chwilę i wyślij jeszcze raz.', 400);

	// Komentować można tylko istniejący, opublikowany wpis.
	const strona = await env.ASSETS.fetch(new URL(`/wpisy/${wpis}/`, request.url));
	if (strona.status !== 200) return blad('Nie ma takiego wpisu.', 404);

	const db = await baza(env);
	if (!db) return blad(NIE_DZIALA, 503);

	const ip = await skrotIp(request, env);
	const [ostatnie, kolejka] = await Promise.all([
		db
			.prepare('SELECT COUNT(*) AS ile FROM komentarze WHERE ip_skrot = ? AND utworzono > ?')
			.bind(ip, dniTemu(1 / 24))
			.first<{ ile: number }>(),
		db.prepare("SELECT COUNT(*) AS ile FROM komentarze WHERE status = 'oczekuje'").first<{ ile: number }>(),
	]);
	if ((ostatnie?.ile ?? 0) >= LIMITY.naGodzine) return blad('Za dużo komentarzy naraz. Spróbuj za godzinę.', 429);
	if ((kolejka?.ile ?? 0) >= LIMITY.kolejkaMax)
		return blad('Mam teraz za dużo komentarzy do przeczytania. Spróbuj jutro.', 503);

	const status = liczbaLinkow(tresc) > LIMITY.linkowMax ? 'spam' : 'oczekuje';
	const granica = dniTemu(LIMITY.dniPrzechowywania);
	await db.batch([
		db
			.prepare('INSERT INTO komentarze (wpis, podpis, tresc, status, utworzono, ip_skrot) VALUES (?, ?, ?, ?, ?, ?)')
			.bind(wpis, podpis, tresc, status, teraz(), ip),
		// Sprzątanie przy okazji: po 30 dniach znikają skróty IP oraz komentarze odrzucone i spam.
		db.prepare('UPDATE komentarze SET ip_skrot = NULL WHERE ip_skrot IS NOT NULL AND utworzono < ?').bind(granica),
		db
			.prepare(
				"DELETE FROM komentarze WHERE status IN ('odrzucony', 'spam') AND COALESCE(zmieniono, utworzono) < ?",
			)
			.bind(granica),
	]);

	return odpowiedz({ ok: true, wiadomosc: PRZYJETY });
}
