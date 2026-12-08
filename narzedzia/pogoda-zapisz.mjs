// Zapisuje dzisiejszą prognozę do src/dane/pogoda-zapisy.json, żeby /pogoda/ mogła ją później rozliczyć.
// Uruchomienie: node narzedzia/pogoda-zapisz.mjs, po narzedzia/pogoda-ecmwf.py (codziennie robi to
// .github/workflows/pogoda.yml). Niczego nie pobiera: czyta src/dane/pogoda-prognoza.json.
// Jeden zapis na dzień (ponowne uruchomienie tego samego dnia nic nie zmienia: prognozy po fakcie nie poprawiamy).
// Starych zapisów nie kasuj ani nie edytuj. Po ręcznym uruchomieniu plik trzeba zacommitować i wypchnąć.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { MIASTA, pobierzPogode } from '../src/lib/pogoda.ts';
import { POGODA_WLACZONA } from '../src/ustawienia.ts';

const PLIK = new URL('../src/dane/pogoda-zapisy.json', import.meta.url);
const dzien = (iso) => new Date(iso).toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
const r = (v) => Math.round(v * 10) / 10;

if (!POGODA_WLACZONA) {
	console.log('Pogoda jest wyłączona (POGODA_WLACZONA w src/ustawienia.ts). Niczego nie zapisuję.');
	process.exit(0);
}

let zapisy = [];
try {
	zapisy = JSON.parse(readFileSync(PLIK, 'utf8'));
} catch (e) {
	if (e.code !== 'ENOENT') throw e;
}

if (zapisy.some((z) => dzien(z.wydano) === dzien(new Date().toISOString()))) {
	console.log('Dzisiejsza prognoza jest już zapisana. Nic nie zmieniam.');
	process.exit(0);
}

const dane = pobierzPogode();
if (!dane.dni || dzien(dane.pobrano) !== dzien(new Date().toISOString())) {
	console.error('Brak dzisiejszej, pełnej prognozy w src/dane/pogoda-prognoza.json. Niczego nie zapisuję.');
	process.exit(1);
}

const naMiasto = (fn) => Object.fromEntries(MIASTA.map((m) => [m.slug, fn(m.slug)]));
const trojki = (s, pora) => dane.dni[s].map((d) => [d.data, r(d[pora].p10), r(d[pora].srodek), r(d[pora].p90)]);
zapisy.push({
	wydano: dane.pobrano,
	przebieg: dane.przebieg,
	dni: naMiasto((s) => trojki(s, 'dzien')),
	noce: naMiasto((s) => trojki(s, 'noc')),
});

mkdirSync(new URL('.', PLIK), { recursive: true });
// Jeden zapis w jednej linii: mały plik i czytelna historia zmian.
writeFileSync(PLIK, `[\n${zapisy.map((z) => JSON.stringify(z)).join(',\n')}\n]\n`);
console.log(`Zapisano prognozę z ${dzien(dane.pobrano)} (${zapisy.length}. zapis).`);
