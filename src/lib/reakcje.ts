// Plusy i minusy pod komentarzami oraz głos „Zgadzam się / Nie zgadzam się” pod opinią (po stronie przeglądarki).
// Własny głos zapamiętuje localStorage (klucz „reakcje”), liczniki są w D1 (functions/api/reakcje.ts).
// Głosy nie mają nic wspólnego z punktami w grze „Kto zyskuje?”.

export type Glos = 1 | -1;
export type Licznik = [plusy: number, minusy: number];

const KLUCZ = 'reakcje';
let wPamieci: Record<string, Glos> | null = null;

function wczytaj(): Record<string, Glos> {
	if (wPamieci) return wPamieci;
	try {
		const s = JSON.parse(localStorage.getItem(KLUCZ) ?? '{}');
		const wynik: Record<string, Glos> = {};
		if (s && typeof s === 'object') for (const [k, v] of Object.entries(s)) if (v === 1 || v === -1) wynik[k] = v;
		return wynik;
	} catch {
		return {};
	}
}

export const mojGlos = (cel: string): Glos | 0 => wczytaj()[cel] ?? 0;

function zapisz(cel: string, glos: Glos | 0): void {
	const s = { ...wczytaj() };
	if (glos === 0) delete s[cel];
	else s[cel] = glos;
	try {
		localStorage.setItem(KLUCZ, JSON.stringify(s));
		wPamieci = null;
	} catch {
		// Prywatne okno: głos pamiętamy do zamknięcia karty.
		wPamieci = s;
	}
}

export async function pobierzLiczniki(cele: string[]): Promise<Record<string, Licznik> | null> {
	if (cele.length === 0) return {};
	try {
		const r = await fetch(`/api/reakcje?cele=${encodeURIComponent(cele.join(','))}`, { credentials: 'omit' });
		const d = await r.json();
		return d.ok ? d.reakcje : null;
	} catch {
		return null;
	}
}

/** Kliknięcie w ten sam przycisk cofa głos, w drugi zmienia go. Zwraca nowy głos i licznik albo błąd. */
export async function glosuj(
	cel: string,
	klik: Glos,
): Promise<{ ok: true; glos: Glos | 0; licznik: Licznik } | { ok: false; blad: string }> {
	const stary = mojGlos(cel);
	const nowy: Glos | 0 = stary === klik ? 0 : klik;
	try {
		const r = await fetch('/api/reakcje', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			credentials: 'omit',
			body: JSON.stringify({ cel, stary, nowy }),
		});
		const d = await r.json().catch(() => ({}));
		if (!d.ok) return { ok: false, blad: d.blad ?? 'Nie udało się zagłosować. Spróbuj za chwilę.' };
		zapisz(cel, nowy);
		return { ok: true, glos: nowy, licznik: d.licznik };
	} catch {
		return { ok: false, blad: 'Nie udało się połączyć. Spróbuj za chwilę.' };
	}
}
