// Słońce i księżyc liczone na miejscu, bez żadnego API (przybliżenie, błąd rzędu 1–2 minut).
// Używa tego strona przy budowaniu (długość dnia w zażaleniu) i przeglądarka (dzień czy noc teraz).

const RAD = Math.PI / 180;
const J2000 = Date.UTC(2000, 0, 1, 12);

/** Wysokość środka tarczy słońca nad horyzontem, w stopniach. */
export function wysokoscSlonca(lat: number, lon: number, czas: number): number {
	const d = (czas - J2000) / 86_400_000;
	const g = (357.529 + 0.98560028 * d) * RAD;
	const q = 280.459 + 0.98564736 * d;
	const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
	const e = (23.439 - 0.00000036 * d) * RAD;
	const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
	const dek = Math.asin(Math.sin(e) * Math.sin(L));
	const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
	const h = (gmst * 15 + lon) * RAD - ra;
	return Math.asin(Math.sin(lat * RAD) * Math.sin(dek) + Math.cos(lat * RAD) * Math.cos(dek) * Math.cos(h)) / RAD;
}

/** Słońce nad horyzontem (z poprawką na załamanie światła, jak w tablicach wschodów). */
export const jestDzien = (lat: number, lon: number, czas: number) => wysokoscSlonca(lat, lon, czas) > -0.833;

/** Wschód i zachód słońca w danym dniu (RRRR-MM-DD) jako znaczniki czasu. W Polsce oba wypadają w tej samej dobie UTC. */
export function wschodZachod(lat: number, lon: number, data: string): { wschod: number; zachod: number } | null {
	const start = Date.parse(`${data}T00:00:00Z`);
	let wschod: number | undefined;
	let zachod: number | undefined;
	let bylDzien = jestDzien(lat, lon, start);
	for (let t = start + 60_000; t <= start + 86_400_000; t += 60_000) {
		const dzien = jestDzien(lat, lon, t);
		if (dzien && !bylDzien) wschod ??= t;
		if (!dzien && bylDzien) zachod = t;
		bylDzien = dzien;
	}
	return wschod && zachod ? { wschod, zachod } : null;
}

/** Faza księżyca: 0 nów, 0,25 pierwsza kwadra, 0,5 pełnia, 0,75 ostatnia kwadra. */
export function fazaKsiezyca(czas: number): number {
	const NOW_2000 = Date.UTC(2000, 0, 6, 18, 14);
	const MIESIAC = 29.530588853 * 86_400_000;
	return (((czas - NOW_2000) / MIESIAC) % 1 + 1) % 1;
}

/** Ścieżka SVG oświetlonej części tarczy (środek cx, cy, promień r). Oświetlona strona jak na niebie w Polsce. */
export function sciezkaKsiezyca(faza: number, cx: number, cy: number, r: number): string {
	const przybywa = faza < 0.5;
	const k = Math.cos(2 * Math.PI * faza);
	const rx = Math.abs(k) * r;
	const zewn = przybywa ? 1 : 0;
	const wewn = przybywa ? (k > 0 ? 0 : 1) : k > 0 ? 1 : 0;
	const f = (n: number) => +n.toFixed(2);
	return `M${f(cx)} ${f(cy - r)}A${f(r)} ${f(r)} 0 0 ${zewn} ${f(cx)} ${f(cy + r)}A${f(rx)} ${f(r)} 0 0 ${wewn} ${f(cx)} ${f(cy - r)}Z`;
}
