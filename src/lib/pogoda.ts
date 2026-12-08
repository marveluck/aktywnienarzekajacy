// Dane pogodowe dla /pogoda/: otwarte dane ECMWF (CC BY 4.0, użycie komercyjne dozwolone z podpisem,
// https://apps.ecmwf.int/datasets/licences/general/). Pobiera je codziennie narzedzia/pogoda-ecmwf.py
// (GitHub Actions) do src/dane/pogoda-prognoza.json i src/dane/pogoda-pomiary.json. Budowanie strony czyta
// tylko te pliki i z niczym się nie łączy. Brak pliku = funkcje zwracają puste dane: strona pokazuje komunikat,
// a budowanie się nie wywala.
//
// Plik ma być zwykłym TypeScriptem bez importów z projektu, bo czyta go też narzedzia/pogoda-zapisz.mjs.
import { readFileSync } from 'node:fs';
import { wschodZachod } from './niebo.ts';

export interface Miasto {
	slug: string;
	nazwa: string;
	/** Miejscownik: „w Warszawie”. */
	w: string;
	lat: number;
	lon: number;
}

// Te same punkty (i wysokości do poprawki) są w narzedzia/pogoda-ecmwf.py.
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

/** Jedna doba (UTC, czyli od 1:00 do 1:00 w Polsce zimą i od 2:00 do 2:00 latem). */
export interface Dzien {
	data: string;
	/** Najwyższa temperatura doby. */
	dzien: Widelki;
	/** Najniższa temperatura doby. */
	noc: Widelki;
	/** Jaka część wariantów (0–100) daje co najmniej 1 mm opadu. */
	opad: number | null;
	/** Jaka część wariantów (0–100) daje co najmniej 1 cm śniegu. */
	snieg?: number | null;
	/** Środek wariantów dla średniego zachmurzenia w ciągu doby (0–100%). */
	chmury?: number | null;
}

export interface DanePogody {
	/** Kiedy skrypt pobrał dane (ISO). */
	pobrano: string;
	/** Start przebiegu modelu, z którego jest prognoza (ISO, UTC). */
	przebieg?: string;
	/** Ile wariantów weszło do widełek (50 zaburzonych i kontrolny). */
	warianty?: number;
	/** Dla każdego miasta (po slug). */
	dni: Record<string, Dzien[]> | null;
}

/** Wymagany podpis ECMWF (warunki licencji): zdanie po angielsku zostaje bez tłumaczenia. */
export const PODPIS_ECMWF =
	'This service is based on data and products of the European Centre for Medium-Range Weather Forecasts (ECMWF)';

export function dodajDni(data: string, ile: number) {
	const d = new Date(`${data}T12:00:00Z`);
	d.setUTCDate(d.getUTCDate() + ile);
	return d.toISOString().slice(0, 10);
}

// Ścieżki względem katalogu projektu: tak uruchamia się i budowanie, i narzedzia/pogoda-zapisz.mjs.
const PLIK_PROGNOZY = 'src/dane/pogoda-prognoza.json';
const PLIK_POMIAROW = 'src/dane/pogoda-pomiary.json';

function czytaj<T>(plik: string): T | null {
	try {
		return JSON.parse(readFileSync(plik, 'utf8')) as T;
	} catch (e) {
		console.warn(`[pogoda] nie mogę przeczytać ${plik}: ${(e as Error).message}`);
		return null;
	}
}

/** Prognoza dla wszystkich miast z pliku, który codziennie zapisuje narzedzia/pogoda-ecmwf.py. */
export function pobierzPogode(): DanePogody {
	const d = czytaj<DanePogody & { dni?: Record<string, Dzien[]> }>(PLIK_PROGNOZY);
	const komplet = Boolean(d?.dni && MIASTA.every((m) => d.dni![m.slug]?.length));
	if (!d || !komplet) return { pobrano: d?.pobrano ?? new Date().toISOString(), dni: null };
	return { pobrano: d.pobrano, przebieg: d.przebieg, warianty: d.warianty, dni: d.dni! };
}

/* ---------- Rozliczenie ---------- */

type Trojka = [string, number, number, number];

export interface Zapis {
	/** Kiedy pobrano zapisaną prognozę (ISO). */
	wydano: string;
	/** Start przebiegu modelu (ISO, UTC). */
	przebieg?: string;
	/** Dla każdego miasta: [data, p10, środek, p90] temperatury w dzień. */
	dni: Record<string, Trojka[]>;
	/** To samo dla temperatury w nocy. Na razie tylko zapisujemy. */
	noce?: Record<string, Trojka[]>;
}

/** Doba (UTC) -> miasto -> [najwyższa, najniższa] z pierwszych godzin przebiegów ECMWF. */
export type Pomiary = Record<string, Record<string, [number, number]>>;

export function wczytajPomiary(): Pomiary {
	return czytaj<Pomiary>(PLIK_POMIAROW) ?? {};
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

const dzienWydania = (z: Zapis) => new Date(z.wydano).toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });

/**
 * Porównuje zapisane prognozy z tym, co wyszło: najwyższą temperaturą doby z pierwszych 6 godzin czterech
 * kolejnych przebiegów ECMWF (00, 06, 12 i 18 UTC) dla kratki modelu, a nie z odczytem jednego termometru.
 */
export function rozlicz(zapisy: Zapis[], pomiary: Pomiary): Record<string, Porownanie[]> {
	const wynik = Object.fromEntries(MIASTA.map((m) => [m.slug, [] as Porownanie[]]));
	for (const m of MIASTA) {
		for (const z of zapisy) {
			const wydano = dzienWydania(z);
			for (const [data, p10, srodek, p90] of z.dni[m.slug] ?? []) {
				const w = pomiary[data]?.[m.slug]?.[0];
				// Tylko dni późniejsze niż dzień wydania prognozy, z gotowym pomiarem.
				if (data <= wydano || typeof w !== 'number') continue;
				const wyprzedzenie = Math.round((Date.parse(data) - Date.parse(wydano)) / 86_400_000);
				// Porównujemy zaokrąglone liczby, czyli te, które czytelnik widział.
				const trafione = Math.round(w) >= Math.round(p10) && Math.round(w) <= Math.round(p90);
				wynik[m.slug].push({ wydano, data, wyprzedzenie, p10, srodek, p90, wyszlo: w, trafione });
			}
		}
		wynik[m.slug].sort((a, b) => b.data.localeCompare(a.data) || a.wyprzedzenie - b.wyprzedzenie);
	}
	return wynik;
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

/** Pierwszy dzień, w którym nawet 8 na 10 wariantów rozjeżdża się o 5° i więcej. */
export const pierwszyMetny = (dni: Dzien[] | undefined) => dni?.find((d) => d.dzien.p90 - d.dzien.p10 >= 5);

/** +3°, −2°, 0°: przy pogodzie plus przed liczbą pomaga. */
export const zeZnakiem = (v: number) => (Math.round(v) > 0 ? `+${stopnie(v)}` : stopnie(v));

const nr = (d: string) => new Date(`${d}T12:00:00Z`).getUTCDay();
const DZIEN = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'];
const W_DZIEN = ['w niedzielę', 'w poniedziałek', 'we wtorek', 'w środę', 'w czwartek', 'w piątek', 'w sobotę'];
const OD_DNIA = ['niedzieli', 'poniedziałku', 'wtorku', 'środy', 'czwartku', 'piątku', 'soboty'];
const NA_DZIEN = ['niedzielę', 'poniedziałek', 'wtorek', 'środę', 'czwartek', 'piątek', 'sobotę'];
const W_MIESIACU = ['styczniu', 'lutym', 'marcu', 'kwietniu', 'maju', 'czerwcu', 'lipcu', 'sierpniu', 'wrześniu', 'październiku', 'listopadzie', 'grudniu'];
export const nazwaDnia = (d: string) => DZIEN[nr(d)];

/** Opad dla czytelnika: śnieg ma pierwszeństwo, poniżej 20% szans nic nie piszemy. */
export function opadOpis(d: Dzien): { tekst: string; mocny: boolean } | null {
	const snieg = d.snieg ?? 0;
	const opad = d.opad ?? 0;
	if (snieg >= 20) return { tekst: `śnieg ${snieg}%`, mocny: snieg >= 50 };
	if (opad >= 20) return { tekst: `opad ${opad}%`, mocny: opad >= 50 };
	return null;
}

export interface Punkt {
	mocne: string;
	reszta: string;
	/** Dzień, którego punkt dotyczy: po nim strona go chowa. */
	do: string;
}

function skrot(s: string) {
	let h = 0;
	for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
	return h;
}

/**
 * „Zażalenie na pogodę”: najwyżej 3 punkty. Fakt (pogrubiony) zawsze pochodzi z liczb prognozy na 7 dni
 * (środek wariantów), żart po nim to opinia. Wariant żartu zależy od miasta i dnia, więc codziennie inny.
 */
export function zazalenie(miasto: Miasto, dni: Dzien[] | undefined): Punkt[] {
	const tydzien = (dni ?? []).slice(0, DNI_Z_LICZBA);
	if (tydzien.length === 0) return [];
	const kandydaci: (Punkt & { waga: number })[] = [];
	const dodaj = (rodzaj: string, waga: number, data: string, warianty: [string, string][]) => {
		const [mocne, reszta] = warianty[skrot(`${rodzaj}|${miasto.slug}|${tydzien[0].data}`) % warianty.length];
		kandydaci.push({ waga, mocne, reszta, do: data });
	};
	const T = (d: Dzien) => Math.round(d.dzien.srodek);
	const N = (d: Dzien) => Math.round(d.noc.srodek);
	const max = <X>(lista: X[], f: (x: X) => number) => lista.reduce((a, b) => (f(b) > f(a) ? b : a));
	const cieply = max(tydzien, T);
	const zimny = max(tydzien, (d) => -T(d));
	const zimnaNoc = max(tydzien, (d) => -N(d));
	const miesiac = Number(tydzien[0].data.slice(5, 7));

	if (T(cieply) >= 30) {
		const d = cieply;
		dodaj('upal', 100, d.data, [
			[`${nazwaDnia(d.data)}: ${zeZnakiem(T(d))}.`, 'Najchłodniejsze miejsce w mieście to dział mrożonek w markecie.'],
			[`${zeZnakiem(T(d))} ${W_DZIEN[nr(d.data)]}.`, 'Na takie dni czeka się całą zimę, a potem chowa się przed nimi w cieniu.'],
			[`${nazwaDnia(d.data)}: ${zeZnakiem(T(d))} w cieniu.`, 'Bez cienia więcej. Asfalt mięknie, a razem z nim chęć do czegokolwiek.'],
		]);
	} else if (T(cieply) >= 25) {
		const d = cieply;
		dodaj('cieplo', 55, d.data, [
			[`${zeZnakiem(T(d))} ${W_DZIEN[nr(d.data)]}.`, 'Ciepło. Za kilka dni zaczniemy mówić, że za ciepło. Można zacząć już teraz, żeby zdążyć.'],
			[`${nazwaDnia(d.data)}: ${zeZnakiem(T(d))}.`, 'Wreszcie lato. Zaraz pierwsza kłótnia o otwarte okno w tramwaju.'],
		]);
	}

	if (T(zimny) <= -5) {
		const d = zimny;
		dodaj('mroz', 95, d.data, [
			[`${nazwaDnia(d.data)}: w najcieplejszym momencie dnia ${stopnie(T(d))}.`, 'Słowo „najcieplej” robi tu bardzo dużo roboty.'],
			[`${stopnie(T(d))} w dzień ${W_DZIEN[nr(d.data)]}.`, 'W lodówce będzie cieplej. Lodówka trzyma około +4° i nikt się nad nią nie lituje.'],
			[`${nazwaDnia(d.data)}: ${stopnie(T(d))} w dzień.`, 'Spacer z psem przestaje być spacerem. Staje się dowodem miłości.'],
		]);
	}

	// Najdłuższa seria dni, w których nawet w dzień jest poniżej zera.
	let seria = { od: 0, ile: 0 };
	for (let i = 0, start = 0; i < tydzien.length; i++) {
		if (T(tydzien[i]) >= 0) start = i + 1;
		else if (i - start + 1 > seria.ile) seria = { od: start, ile: i - start + 1 };
	}
	if (seria.ile >= 3) {
		const od = tydzien[seria.od].data;
		const doo = tydzien[seria.od + seria.ile - 1].data;
		dodaj('minusy', 80 + seria.ile, doo, [
			[`${seria.ile} dni z rzędu bez plusa, nawet w dzień.`, 'Termometr za oknem jak konto przed wypłatą: same minusy.'],
			[`Od ${OD_DNIA[nr(od)]} do ${OD_DNIA[nr(doo)]} ani razu powyżej zera.`, 'Czapka awansuje z dodatku na członka rodziny.'],
		]);
	} else if (T(zimny) > -5 && T(cieply) <= 3) {
		const d = cieply;
		dodaj('zimno', 45, d.data, [
			[`Najcieplej w tym tygodniu: ${zeZnakiem(T(d))} ${W_DZIEN[nr(d.data)]}.`, 'Czas odnaleźć rękawiczki. Obie, a nie jedną, jak co roku.'],
			[`Najcieplejszy dzień tygodnia: ${nazwaDnia(d.data).toLowerCase()}, ${zeZnakiem(T(d))}.`, 'Kaloryfer zostaje najlepszym przyjacielem. Rachunek za ogrzewanie nie.'],
		]);
	}

	if (N(zimnaNoc) <= -8) {
		const d = zimnaNoc;
		dodaj('noc', 85, d.data, [
			[`Najzimniej w nocy ${W_DZIEN[nr(d.data)]}: ${stopnie(N(d))}.`, 'Rano skrobanie szyb, czyli trening siłowy bez karnetu.'],
			[`Najzimniej w nocy ${W_DZIEN[nr(d.data)]}: ${stopnie(N(d))}.`, 'Kaloryfery biorą nadgodziny. Płatne z Twojej kieszeni.'],
			[`Najzimniej w nocy ${W_DZIEN[nr(d.data)]}: ${stopnie(N(d))}.`, 'Samochód rano sprawdzi, ile naprawdę jest wart jego akumulator.'],
		]);
	}

	const sniezny = max(tydzien, (d) => d.snieg ?? 0);
	if ((sniezny.snieg ?? 0) >= 50) {
		const d = sniezny;
		dodaj('snieg', 75, d.data, [
			[`${nazwaDnia(d.data)}: śnieg w ${Math.round((d.snieg ?? 0) / 10)} na 10 wariantów prognozy.`, 'Sanki w piwnicy dostają nadzieję. Kierowcy mniej.'],
			[`${nazwaDnia(d.data)}: ${d.snieg}% szans na śnieg.`, 'Dzieci już planują bałwana. Dorośli liczą minuty odśnieżania auta.'],
		]);
	} else if ([12, 1, 2].includes(miesiac) && (sniezny.snieg ?? 0) < 20 && T(zimny) <= 2) {
		dodaj('bez-sniegu', 40, tydzien[tydzien.length - 1].data, [
			[`Zimno, a śniegu przez ${tydzien.length} dni prawie nie widać.`, 'Cała niewygoda zimy, zero ładnych zdjęć.'],
		]);
	}

	const mokre = tydzien.filter((d) => T(d) >= 0 && T(d) <= 7 && (d.opad ?? 0) >= 50 && (d.snieg ?? 0) < 20);
	if (mokre.length) {
		const d = max(mokre, (x) => x.opad ?? 0);
		dodaj('mokro', 70, d.data, [
			[`${nazwaDnia(d.data)}: ${zeZnakiem(T(d))} i ${d.opad}% szans na opad.`, 'Ani zimno, ani ciepło, tylko mokro. Ani na sanki, ani na rower.'],
			[`${zeZnakiem(T(d))} i ${d.opad}% szans na opad ${W_DZIEN[nr(d.data)]}.`, 'Parasol i czapka znów się pokłócą, kto tu jest ważniejszy.'],
			[`${nazwaDnia(d.data)}: ${zeZnakiem(T(d))}, ${d.opad}% szans na opad.`, 'Pogoda, której nawet nie da się porządnie znienawidzić.'],
		]);
	}

	const weekend = tydzien.filter((d) => [0, 6].includes(nr(d.data)) && (d.opad ?? 0) >= 50);
	const robocze = tydzien.filter((d) => ![0, 6].includes(nr(d.data)));
	if (weekend.length && robocze.length >= 3 && robocze.every((d) => (d.opad ?? 0) < 35)) {
		const d = max(weekend, (x) => x.opad ?? 0);
		dodaj('weekend', 90, d.data, [
			[`${nazwaDnia(d.data)}: ${d.opad}% szans na opad.`, 'W dni robocze, kiedy siedzisz w pracy, prawie sucho. Przypadek, ale jaki bezczelny.'],
			[`${nazwaDnia(d.data)}: ${d.opad}% szans na opad.`, 'Cały tydzień prawie sucho, a pada akurat wtedy, gdy wreszcie masz czas wyjść.'],
		]);
	}

	let spadek = { i: 0, o: 0 };
	let skok = { i: 0, o: 0 };
	for (let i = 1; i < tydzien.length; i++) {
		const o = T(tydzien[i]) - T(tydzien[i - 1]);
		if (o < spadek.o) spadek = { i, o };
		if (o > skok.o) skok = { i, o };
	}
	if (spadek.o <= -6) {
		const [a, b] = [tydzien[spadek.i - 1].data, tydzien[spadek.i].data];
		dodaj('spadek', 65, b, [
			[`Z ${OD_DNIA[nr(a)]} na ${NA_DZIEN[nr(b)]} robi się o ${-spadek.o} stopni zimniej.`, 'Kurtka, która była w sam raz, nagle okazuje się za cienka.'],
			[`Z ${OD_DNIA[nr(a)]} na ${NA_DZIEN[nr(b)]} robi się o ${-spadek.o} stopni zimniej.`, 'Ubieraj się na cebulkę. Wszystkie warstwy, jakie masz.'],
		]);
	}
	if (skok.o >= 6) {
		const b = tydzien[skok.i].data;
		dodaj('skok', 55, b, [
			[`${nazwaDnia(b)}: o ${skok.o} stopni cieplej niż dzień wcześniej.`, 'Nie przyzwyczajaj się.'],
			[`${nazwaDnia(b)}: o ${skok.o} stopni cieplej niż dzień wcześniej.`, 'Kurtka zimowa trafia na wieszak. Na krótko, ale zawsze.'],
		]);
	}

	const m = Number(cieply.data.slice(5, 7));
	if ([11, 12, 1, 2].includes(m) && T(cieply) >= 9) {
		dodaj('cieplo-zima', 60, cieply.data, [
			[`${zeZnakiem(T(cieply))} ${W_DZIEN[nr(cieply.data)]}, w ${W_MIESIACU[m - 1]}.`, 'Kurtka zimowa wisi w szafie i zaczyna się zastanawiać, po co ją kupiłeś.'],
			[`${zeZnakiem(T(cieply))} ${W_DZIEN[nr(cieply.data)]}, w ${W_MIESIACU[m - 1]}.`, 'Kalendarz mówi zima, termometr udaje, że nie słyszy.'],
		]);
	}

	const ladne = tydzien.filter((d) => T(d) >= 15 && T(d) <= 25 && (d.opad ?? 0) < 30);
	if (ladne.length >= 2) {
		dodaj('ladnie', 50, ladne[ladne.length - 1].data, [
			[`${ladne.length} ${ladne.length >= 5 ? 'ładnych' : 'ładne'} dni, od ${zeZnakiem(T(max(ladne, (d) => -T(d))))} do ${zeZnakiem(T(max(ladne, T)))}.`, 'Podejrzanie ładnie. Nie ma się do czego przyczepić, więc przyczepiamy się do tego.'],
		]);
	}

	const szare = tydzien.filter((d) => (d.chmury ?? 0) >= 85).length;
	if (szare >= 4) {
		dodaj('szaro', 72, tydzien[tydzien.length - 1].data, [
			[`W ${szare} z ${tydzien.length} dni chmury zakryją średnio ponad 85% nieba.`, 'Niebo w kolorze betonu. Bez fug i bez szans na remont.'],
			[`${szare} z ${tydzien.length} dni pod chmurami, średnio ponad 85% nieba.`, 'Słońce zostaje na zdjęciach z wakacji i w tabletkach z witaminą D.'],
		]);
	}

	const slonce = wschodZachod(miasto.lat, miasto.lon, tydzien[0].data);
	const dlugosc = slonce ? Math.round((slonce.zachod - slonce.wschod) / 60_000) : 24 * 60;
	if (slonce && dlugosc < 9 * 60) {
		const g = (t: number) => new Date(t).toLocaleTimeString('pl-PL', { timeZone: 'Europe/Warsaw', hour: 'numeric', minute: '2-digit' });
		const ile = `${Math.floor(dlugosc / 60)} h ${dlugosc % 60} min`;
		const przedPrzesileniem = tydzien[0].data.slice(5) >= '11-01' && tydzien[0].data.slice(5) < '12-21';
		dodaj('krotki-dzien', 30, tydzien[0].data, [
			[`Słońce dziś od ${g(slonce.wschod)} do ${g(slonce.zachod)}.`, 'Pół etatu, bez nadgodzin, a i tak wychodzi wcześniej.'],
			[`Dzień trwa dziś ${ile}.`, 'Do pracy po ciemku, z pracy po ciemku. Słońce oglądasz przez okno biura, jeśli masz okno.'],
			przedPrzesileniem
				? [`Dzień trwa dziś ${ile}, a do 21 grudnia jeszcze się skurczy.`, 'Witamina D przechodzi na tabletki.']
				: [`Dzień trwa dziś ${ile}.`, 'Rośnie, ale w tempie podwyżki: po kilka minut i nikt tego nie czuje.'],
		]);
	}

	if (T(cieply) - T(zimny) <= 3) {
		dodaj('nuda', 20, tydzien[tydzien.length - 1].data, [
			[`Przez ${tydzien.length} dni w dzień od ${zeZnakiem(T(zimny))} do ${zeZnakiem(T(cieply))}.`, 'Pogoda jak serial, w którym od tygodnia nic się nie dzieje, a i tak go oglądasz.'],
		]);
	}

	if (kandydaci.length === 0) {
		const d = tydzien[0];
		dodaj('nic', 1, d.data, [
			[`${nazwaDnia(d.data)}: ${zeZnakiem(T(d))} w dzień, ${zeZnakiem(N(d))} w nocy.`, 'Nie ma się do czego przyczepić. To samo w sobie jest podejrzane.'],
		]);
	}

	return kandydaci
		.sort((a, b) => b.waga - a.waga)
		.slice(0, 3)
		.map(({ mocne, reszta, do: d }) => ({ mocne, reszta, do: d }));
}
