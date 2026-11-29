// Dane pogodowe dla /pogoda/. Pobierane przy budowaniu strony (czytelnik nie łączy się z dostawcą).
// Źródło: Open-Meteo.com (CC BY 4.0), darmowe TYLKO niekomercyjnie, poniżej 10 000 wywołań dziennie:
// https://open-meteo.com/en/terms. Gdy strona dostanie reklamy lub subskrypcję, /pogoda/ znika (patrz ustawienia.ts).
//
// Limit: jedno pełne pobranie (10 miast, 51 przebiegów) waży w liczniku Open-Meteo kilkaset zapytań, a limit
// to 600 na minutę i 10 000 na dobę. Dlatego: ponowienie po minucie, pamięć na dysku na 3 godziny, a gdy to
// zawiedzie, ostatnie dane z już opublikowanej strony (/pogoda/dane.json). Bez danych funkcje zwracają null:
// strona pokazuje komunikat, a budowanie się nie wywala.
//
// Plik ma być zwykłym TypeScriptem bez importów z projektu, bo czyta go też narzedzia/pogoda-zapisz.mjs.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

export interface Miasto {
	slug: string;
	nazwa: string;
	/** Miejscownik: „w Warszawie”. */
	w: string;
	lat: number;
	lon: number;
}

export const MIASTA: Miasto[] = [
	{ slug: 'warszawa', nazwa: 'Warszawa', w: 'w Warszawie', lat: 52.23, lon: 21.01 },
	{ slug: 'krakow', nazwa: 'Kraków', w: 'w Krakowie', lat: 50.06, lon: 19.94 },
	{ slug: 'lodz', nazwa: 'Łódź', w: 'w Łodzi', lat: 51.76, lon: 19.46 },
	{ slug: 'wroclaw', nazwa: 'Wrocław', w: 'we Wrocławiu', lat: 51.11, lon: 17.04 },
	{ slug: 'poznan', nazwa: 'Poznań', w: 'w Poznaniu', lat: 52.41, lon: 16.93 },
	{ slug: 'gdansk', nazwa: 'Gdańsk', w: 'w Gdańsku', lat: 54.35, lon: 18.65 },
	{ slug: 'szczecin', nazwa: 'Szczecin', w: 'w Szczecinie', lat: 53.43, lon: 14.55 },
	{ slug: 'bialystok', nazwa: 'Białystok', w: 'w Białymstoku', lat: 53.13, lon: 23.16 },
	{ slug: 'lublin', nazwa: 'Lublin', w: 'w Lublinie', lat: 51.25, lon: 22.57 },
	{ slug: 'katowice', nazwa: 'Katowice', w: 'w Katowicach', lat: 50.26, lon: 19.02 },
];

/** Dni 1–7 pokazujemy jako liczby, dalsze tylko jako widełki. */
export const DNI_Z_LICZBA = 7;

export interface Widelki {
	min: number;
	p10: number;
	srodek: number;
	p90: number;
	max: number;
}

export interface Dzien {
	data: string;
	dzien: Widelki;
	noc: Widelki;
	/** Jaka część przebiegów (0–100) daje co najmniej 1 mm opadu. */
	opad: number | null;
}

export interface Tydzien {
	/** Poniedziałek tego tygodnia. */
	od: string;
	do: string;
	/** Jaka część przebiegów (0–100) jest cieplejsza niż norma modelu. */
	cieplej: number;
	/** Średnie odchylenie temperatury od normy modelu, °C. */
	odchylenie: number;
	/** Odchylenie opadu od normy modelu, mm na tydzień. */
	opad: number | null;
}

export interface DanePogody {
	pobrano: string;
	/** Dla każdego miasta (po slug). */
	dni: Record<string, Dzien[]> | null;
	tygodnie: Record<string, Tydzien[]> | null;
}

const STREFA = 'Europe%2FWarsaw';
const wspolrzedne = () =>
	`latitude=${MIASTA.map((m) => m.lat).join(',')}&longitude=${MIASTA.map((m) => m.lon).join(',')}`;

async function pobierzJson(url: string): Promise<any[] | null> {
	for (let proba = 1; proba <= 2; proba++) {
		try {
			const r = await fetch(url, { signal: AbortSignal.timeout(20_000) });
			const json: any = await r.json().catch(() => null);
			if (!r.ok) throw new Error(`HTTP ${r.status} ${json?.reason ?? ''}`);
			if (!json) throw new Error('odpowiedź nie jest JSON-em');
			return Array.isArray(json) ? json : [json];
		} catch (e) {
			const blad = (e as Error).message;
			console.warn(`[pogoda] próba ${proba}: ${new URL(url).host}: ${blad}`);
			// Limit minutowy mija po minucie; przy innych błędach wystarczy krótka przerwa.
			if (proba === 1) await new Promise((ok) => setTimeout(ok, /Minutely/i.test(blad) ? 65_000 : 3000));
		}
	}
	return null;
}

function percentyl(posortowane: number[], p: number) {
	const i = (posortowane.length - 1) * p;
	const dol = Math.floor(i);
	const gora = Math.ceil(i);
	return posortowane[dol] + (posortowane[gora] - posortowane[dol]) * (i - dol);
}

/** Wartości wszystkich przebiegów danej zmiennej w dniu `i` (kontrolny i „_memberNN”). */
function przebiegi(daily: Record<string, (number | null)[]>, zmienna: string, i: number) {
	return Object.keys(daily)
		.filter((k) => k === zmienna || k.startsWith(`${zmienna}_member`))
		.map((k) => daily[k][i])
		.filter((v): v is number => typeof v === 'number')
		.sort((a, b) => a - b);
}

function widelki(v: number[]): Widelki {
	return { min: v[0], p10: percentyl(v, 0.1), srodek: percentyl(v, 0.5), p90: percentyl(v, 0.9), max: v[v.length - 1] };
}

async function pobierzDni(): Promise<DanePogody['dni']> {
	const odp = await pobierzJson(
		`https://ensemble-api.open-meteo.com/v1/ensemble?${wspolrzedne()}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&forecast_days=16&models=ecmwf_ifs025&timezone=${STREFA}`,
	);
	if (!odp || odp.length !== MIASTA.length) return null;
	const wynik: Record<string, Dzien[]> = {};
	for (const [n, m] of MIASTA.entries()) {
		const daily = odp[n]?.daily;
		if (!daily?.time) return null;
		wynik[m.slug] = (daily.time as string[]).flatMap((data, i) => {
			const dzien = przebiegi(daily, 'temperature_2m_max', i);
			const noc = przebiegi(daily, 'temperature_2m_min', i);
			// Ostatni dzień bywa pusty; z garstki przebiegów nie liczymy widełek.
			if (dzien.length < 20 || noc.length < 20) return [];
			const opady = przebiegi(daily, 'precipitation_sum', i);
			const opad = opady.length >= 20 ? Math.round((opady.filter((o) => o >= 1).length / opady.length) * 100) : null;
			return [{ data, dzien: widelki(dzien), noc: widelki(noc), opad }];
		});
		if (wynik[m.slug].length === 0) return null;
	}
	return wynik;
}

export function dodajDni(data: string, ile: number) {
	const d = new Date(`${data}T12:00:00Z`);
	d.setUTCDate(d.getUTCDate() + ile);
	return d.toISOString().slice(0, 10);
}

async function pobierzTygodnie(): Promise<DanePogody['tygodnie']> {
	const odp = await pobierzJson(
		`https://seasonal-api.open-meteo.com/v1/seasonal?${wspolrzedne()}&weekly=temperature_2m_anomaly,temperature_2m_anomaly_gt0,precipitation_anomaly&forecast_days=46&timezone=${STREFA}`,
	);
	if (!odp || odp.length !== MIASTA.length) return null;
	const wynik: Record<string, Tydzien[]> = {};
	for (const [n, m] of MIASTA.entries()) {
		const w = odp[n]?.weekly;
		if (!w?.time) return null;
		wynik[m.slug] = (w.time as string[]).flatMap((od, i) => {
			const cieplej = w.temperature_2m_anomaly_gt0?.[i];
			const odchylenie = w.temperature_2m_anomaly?.[i];
			if (typeof cieplej !== 'number' || typeof odchylenie !== 'number') return [];
			return [{ od, do: dodajDni(od, 6), cieplej, odchylenie, opad: w.precipitation_anomaly?.[i] ?? null }];
		});
	}
	return wynik;
}

// Pamięć na dysku (poza repozytorium), żeby kolejne uruchomienia nie męczyły API.
const PLIK_PAMIECI = 'node_modules/.cache/pogoda.json';
const SWIEZE_MS = 3 * 60 * 60 * 1000;
// Ostatnie dobre dane z opublikowanej strony; starszych niż 7 dni nie pokazujemy.
const KOPIA_W_SIECI = 'https://aktywnienarzekajacy.pl/pogoda/dane.json';
const NAJSTARSZA_KOPIA_MS = 7 * 24 * 60 * 60 * 1000;

const wiek = (d: DanePogody) => Date.now() - Date.parse(d.pobrano);
const komplet = (d: DanePogody | null | undefined): d is DanePogody =>
	Boolean(d?.dni && d.tygodnie && MIASTA.every((m) => d.dni![m.slug] && d.tygodnie![m.slug]));

function zDysku(): DanePogody | null {
	try {
		const d = JSON.parse(readFileSync(PLIK_PAMIECI, 'utf8'));
		return komplet(d) && wiek(d) < SWIEZE_MS ? d : null;
	} catch {
		return null;
	}
}

async function kopiaZSieci(): Promise<DanePogody | null> {
	try {
		const r = await fetch(KOPIA_W_SIECI, { signal: AbortSignal.timeout(15_000) });
		const d = r.ok ? ((await r.json()) as DanePogody) : null;
		return komplet(d) && wiek(d) < NAJSTARSZA_KOPIA_MS ? d : null;
	} catch {
		return null;
	}
}

async function zebierz(): Promise<DanePogody> {
	const zapamietane = zDysku();
	if (zapamietane) return zapamietane;
	// Po kolei, nie naraz: mniejsze ryzyko przekroczenia limitu minutowego.
	const dni = await pobierzDni().catch(() => null);
	const tygodnie = await pobierzTygodnie().catch(() => null);
	const swieze: DanePogody = { pobrano: new Date().toISOString(), dni, tygodnie };
	if (komplet(swieze)) {
		try {
			mkdirSync('node_modules/.cache', { recursive: true });
			writeFileSync(PLIK_PAMIECI, JSON.stringify(swieze));
		} catch {}
		return swieze;
	}
	const kopia = await kopiaZSieci();
	if (kopia) {
		console.warn(`[pogoda] używam ostatnich dobrych danych z ${kopia.pobrano}`);
		return kopia;
	}
	return swieze;
}

let wToku: Promise<DanePogody> | undefined;

/** Prognoza dla wszystkich miast. Równoległe wywołania (strona i dane.json) dzielą jedno pobranie. */
export function pobierzPogode(): Promise<DanePogody> {
	wToku ??= zebierz().finally(() => {
		// Wynik żyje dalej w pliku pamięci; tu trzymamy go tylko do końca budowania.
		setTimeout(() => (wToku = undefined), 60_000).unref?.();
	});
	return wToku;
}

/* ---------- Rozliczenie ---------- */

export interface Zapis {
	/** Kiedy pobrano zapisaną prognozę (ISO). */
	wydano: string;
	/** Dla każdego miasta: [data, p10, środek, p90] temperatury w dzień. */
	dni: Record<string, [string, number, number, number][]>;
	/** Dla każdego miasta: [poniedziałek, % cieplej niż norma, odchylenie]. Na razie tylko zapisujemy. */
	tygodnie: Record<string, [string, number, number][]>;
}

export interface Porownanie {
	wydano: string;
	data: string;
	wyprzedzenie: number;
	p10: number;
	srodek: number;
	p90: number;
	wyszlo: number;
	trafione: boolean;
}

const dzisWarszawa = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
const dzienWydania = (z: Zapis) => new Date(z.wydano).toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });

/**
 * Porównuje zapisane prognozy z tym, co wyszło (reanaliza z archiwum Open-Meteo, nie jeden termometr).
 * Null = nie udało się pobrać archiwum.
 */
export async function rozlicz(zapisy: Zapis[]): Promise<Record<string, Porownanie[]> | null> {
	const dzis = dzisWarszawa();
	const pusto = Object.fromEntries(MIASTA.map((m) => [m.slug, [] as Porownanie[]]));
	// Tylko dni zakończone i późniejsze niż dzień wydania prognozy.
	const daty = zapisy.flatMap((z) =>
		Object.values(z.dni).flatMap((lista) => lista.map(([d]) => d).filter((d) => d > dzienWydania(z) && d < dzis)),
	);
	if (daty.length === 0) return pusto;
	daty.sort();
	const odp = await pobierzJson(
		`https://archive-api.open-meteo.com/v1/archive?${wspolrzedne()}&start_date=${daty[0]}&end_date=${daty[daty.length - 1]}&daily=temperature_2m_max&timezone=${STREFA}`,
	);
	if (!odp || odp.length !== MIASTA.length) return null;
	for (const [n, m] of MIASTA.entries()) {
		const daily = odp[n]?.daily;
		const wyszlo = new Map<string, number | null>(
			(daily?.time ?? []).map((d: string, i: number) => [d, daily.temperature_2m_max[i]]),
		);
		for (const z of zapisy) {
			const wydano = dzienWydania(z);
			for (const [data, p10, srodek, p90] of z.dni[m.slug] ?? []) {
				const w = wyszlo.get(data);
				if (data <= wydano || data >= dzis || typeof w !== 'number') continue;
				const wyprzedzenie = Math.round((Date.parse(data) - Date.parse(wydano)) / 86_400_000);
				// Porównujemy zaokrąglone liczby, czyli te, które czytelnik widział.
				const trafione = Math.round(w) >= Math.round(p10) && Math.round(w) <= Math.round(p90);
				pusto[m.slug].push({ wydano, data, wyprzedzenie, p10, srodek, p90, wyszlo: w, trafione });
			}
		}
		pusto[m.slug].sort((a, b) => b.data.localeCompare(a.data) || a.wyprzedzenie - b.wyprzedzenie);
	}
	return pusto;
}

/* ---------- Teksty ---------- */

/** −3°, 0°, 7° (z prawdziwym minusem). */
export const stopnie = (v: number) => `${liczba(v)}°`;
export const liczba = (v: number) => {
	const n = Math.round(v);
	return n < 0 ? `−${-n}` : String(Math.abs(n));
};

const data = (d: string, opcje: Intl.DateTimeFormatOptions) =>
	new Date(`${d}T12:00:00Z`).toLocaleDateString('pl-PL', { timeZone: 'UTC', ...opcje });
export const dzienMiesiac = (d: string) => data(d, { day: 'numeric', month: 'long' });
export const dzienTygodnia = (d: string) => data(d, { weekday: 'short' });
export const dzienKrotko = (d: string) => data(d, { day: 'numeric', month: '2-digit' });

/** „14–20 grudnia” albo „28 grudnia – 3 stycznia”. */
export function zakres(od: string, doo: string) {
	return od.slice(0, 7) === doo.slice(0, 7)
		? `${Number(od.slice(8))}–${dzienMiesiac(doo)}`
		: `${dzienMiesiac(od)} – ${dzienMiesiac(doo)}`;
}

export type Werdykt = 'cieplej' | 'chlodniej' | 'niewiadomo';
export const werdykt = (t: Tydzien): Werdykt => (t.cieplej >= 70 ? 'cieplej' : t.cieplej <= 30 ? 'chlodniej' : 'niewiadomo');

/** Tygodnie, które zaczynają się tam, gdzie kończy się prognoza dzienna. */
export function dalszeTygodnie(dni: Dzien[] | undefined, tygodnie: Tydzien[]) {
	const koniec = dni?.at(-1)?.data;
	return koniec ? tygodnie.filter((t) => t.do > dodajDni(koniec, 3)) : tygodnie;
}

/** Zdania składane regułami wyłącznie z liczb. Zero zgadywania. */
export function marudzenie(miasto: Miasto, dni: Dzien[] | undefined, tygodnie: Tydzien[] | undefined) {
	const zdania: { mocne: string; reszta: string }[] = [];
	if (dni?.length) {
		const dalekie = dni.slice(DNI_Z_LICZBA);
		if (dalekie.length) {
			const rozrzut = (d: Dzien) => Math.round(d.dzien.p90) - Math.round(d.dzien.p10);
			const najgorszy = dalekie.reduce((a, b) => (rozrzut(b) > rozrzut(a) ? b : a));
			if (rozrzut(najgorszy) >= 4) {
				zdania.push({
					mocne: `${dzienMiesiac(najgorszy.data)} ${miasto.w}: od ${stopnie(najgorszy.dzien.p10)} do ${stopnie(najgorszy.dzien.p90)} w dzień.`,
					reszta: `Tak bardzo model nie zgadza się sam ze sobą, i to po odrzuceniu skrajności. Jedna liczba na ten dzień udawałaby, że wiadomo.`,
				});
			}
		}
		const pierwszyMetny = dni.find((d) => d.dzien.p90 - d.dzien.p10 >= 5);
		if (pierwszyMetny) {
			zdania.push({
				mocne: `Pierwszy mętny dzień: ${dzienMiesiac(pierwszyMetny.data)}.`,
				reszta: `Wtedy po raz pierwszy nawet środkowe 8 na 10 przebiegów rozjeżdża się o co najmniej 5 stopni.`,
			});
		} else {
			zdania.push({
				mocne: 'Rzadka zgoda.',
				reszta: 'W żadnym z pokazanych dni środkowe 8 na 10 przebiegów nie rozjeżdża się o 5 stopni. Narzekać nie ma na co, na razie.',
			});
		}
	}
	const dalsze = dalszeTygodnie(dni, tygodnie ?? []);
	if (dalsze.length) {
		const rzut = dalsze.filter((t) => werdykt(t) === 'niewiadomo');
		const zimne = dalsze.filter((t) => werdykt(t) === 'chlodniej');
		if (rzut.length) {
			const t = rzut.reduce((a, b) => (Math.abs(b.cieplej - 50) < Math.abs(a.cieplej - 50) ? b : a));
			zdania.push({
				mocne: `Tydzień ${zakres(t.od, t.do)} to loteria.`,
				reszta: `Cieplej niż zwykle: ${t.cieplej}% przebiegów. Chłodniej albo w normie: reszta.`,
			});
		} else if (zimne.length === 0) {
			zdania.push({
				mocne: 'Zimy stulecia w tych tygodniach model nie widzi.',
				reszta:
					'Żaden z dalszych tygodni nie wychodzi chłodniej niż norma. To średnie z całych tygodni: pojedynczego mrozu w nich nie widać.',
			});
		} else {
			const t = zimne[0];
			zdania.push({
				mocne: `Tydzień ${zakres(t.od, t.do)}: model stawia na chłód.`,
				reszta: `Tylko ${t.cieplej}% przebiegów daje temperaturę powyżej normy. To szansa, nie obietnica.`,
			});
		}
	}
	return zdania;
}
