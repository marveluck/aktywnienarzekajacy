// Zapisuje dzisiejszą prognozę do src/dane/pogoda-zapisy.json, żeby /pogoda/ mogła ją później rozliczyć.
// Uruchomienie: node narzedzia/pogoda-zapisz.mjs (codziennie robi to .github/workflows/pogoda.yml).
// Jeden zapis na dzień (ponowne uruchomienie tego samego dnia nic nie zmienia: prognozy po fakcie nie poprawiamy).
// Starych zapisów nie kasuj ani nie edytuj. Po ręcznym uruchomieniu plik trzeba zacommitować i wypchnąć.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { MIASTA, pobierzPogode } from '../src/lib/pogoda.ts';
import { POGODA_WLACZONA } from '../src/ustawienia.ts';

const PLIK = new URL('../src/dane/pogoda-zapisy.json', import.meta.url);
const dzien = (iso) => new Date(iso).toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
const r = (v) => Math.round(v * 10) / 10;

if (!POGODA_WLACZONA) {
	console.log('Pogoda jest wyłączona (reklamy lub ustawienie). Niczego nie pobieram ani nie zapisuję.');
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

const dane = await pobierzPogode();
if (!dane.dni || !dane.tygodnie || dzien(dane.pobrano) !== dzien(new Date().toISOString())) {
	console.error('Nie udało się pobrać dzisiejszej, pełnej prognozy. Niczego nie zapisuję.');
	process.exit(1);
}

const naMiasto = (fn) => Object.fromEntries(MIASTA.map((m) => [m.slug, fn(m.slug)]));
zapisy.push({
	wydano: dane.pobrano,
	dni: naMiasto((s) => dane.dni[s].map((d) => [d.data, r(d.dzien.p10), r(d.dzien.srodek), r(d.dzien.p90)])),
	tygodnie: naMiasto((s) => dane.tygodnie[s].map((t) => [t.od, t.cieplej, r(t.odchylenie)])),
});

mkdirSync(new URL('.', PLIK), { recursive: true });
// Jeden zapis w jednej linii: mały plik i czytelna historia zmian.
writeFileSync(PLIK, `[\n${zapisy.map((z) => JSON.stringify(z)).join(',\n')}\n]\n`);
console.log(`Zapisano prognozę z ${dzien(dane.pobrano)} (${zapisy.length}. zapis).`);
