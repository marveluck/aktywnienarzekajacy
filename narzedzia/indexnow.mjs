// Powiadamia IndexNow o nowym albo zmienionym wpisie. Z IndexNow korzysta Bing (a przez niego Copilot), Yandex i kilka
// mniejszych wyszukiwarek, Google nie. Dzięki temu nie czekają na odczyt mapy strony, tylko dowiadują się od razu.
// Wysyła tylko publiczne adresy tej strony i jawny klucz z pliku w `public/` (to nie jest sekret, służy do potwierdzenia,
// że strona jest nasza). Szkiców i nieistniejących wpisów nie zgłasza.
// Użycie: node narzedzia/indexnow.mjs <adres-wpisu> [<adres-wpisu> ...] [--sucho]
// Zawsze dodaje też stronę główną, bo tam widać nowy wpis. Z `--sucho` niczego nie wysyła i tylko pokazuje, co poszłoby.
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const STRONA = 'https://aktywnienarzekajacy.pl';
const HOST = new URL(STRONA).host;
const argumenty = process.argv.slice(2);
const sucho = argumenty.includes('--sucho');
const slugi = argumenty.filter((a) => !a.startsWith('--'));

function blad(tekst) {
	console.error(tekst);
	process.exit(1);
}

for (const slug of slugi) {
	const plik = new URL(`../src/content/wpisy/${slug}.md`, import.meta.url);
	if (!existsSync(plik)) blad(`Nie ma wpisu „${slug}” w src/content/wpisy.`);
	const naglowek = readFileSync(plik, 'utf8').split(/^---$/m)[1] ?? '';
	if (/^szkic:[ \t]*true\b/m.test(naglowek)) blad(`Wpis „${slug}” jest szkicem, więc go nie zgłaszam.`);
}

// Klucz to plik public/<32 znaki szesnastkowe>.txt, w którym leży ten sam ciąg.
const folderPublic = new URL('../public/', import.meta.url);
const plikKlucza = readdirSync(folderPublic).find((nazwa) => /^[0-9a-f]{32}\.txt$/.test(nazwa));
if (!plikKlucza) blad('Brak pliku z kluczem IndexNow w public/ (32 znaki szesnastkowe i .txt).');
const klucz = plikKlucza.replace(/\.txt$/, '');
if (readFileSync(new URL(plikKlucza, folderPublic), 'utf8').trim() !== klucz) {
	blad(`Plik ${plikKlucza} musi zawierać dokładnie swój klucz.`);
}
const adresKlucza = `${STRONA}/${plikKlucza}`;

const adresy = [...slugi.map((s) => `${STRONA}/wpisy/${s}/`), `${STRONA}/`];
const tresc = { host: HOST, key: klucz, keyLocation: adresKlucza, urlList: adresy };

if (sucho) {
	console.log('Na sucho, nic nie wysyłam. Poszłoby do https://api.indexnow.org/indexnow:');
	console.log(JSON.stringify(tresc, null, 2));
	process.exit(0);
}

// Wyszukiwarka sprawdza klucz na żywo, więc plik musi już być na stronie (po wdrożeniu przez Cloudflare Pages).
const odpowiedzKlucza = await fetch(adresKlucza).catch(() => null);
if (!odpowiedzKlucza?.ok || (await odpowiedzKlucza.text()).trim() !== klucz) {
	blad(`Klucz nie jest jeszcze dostępny pod ${adresKlucza}. Poczekaj na wdrożenie strony i spróbuj ponownie.`);
}

const odpowiedz = await fetch('https://api.indexnow.org/indexnow', {
	method: 'POST',
	headers: { 'Content-Type': 'application/json; charset=utf-8' },
	body: JSON.stringify(tresc),
});
const znaczenie = {
	200: 'przyjęte',
	202: 'przyjęte, klucz zostanie sprawdzony za chwilę',
	400: 'zły format zapytania',
	403: 'klucz nie pasuje do strony',
	422: 'adresy nie należą do tej strony',
	429: 'za dużo zapytań, spróbuj później',
};
console.log(`IndexNow odpowiada ${odpowiedz.status} (${znaczenie[odpowiedz.status] ?? 'nieznany kod'}). Zgłoszone adresy:`);
for (const adres of adresy) console.log(`- ${adres}`);
process.exit(odpowiedz.status === 200 || odpowiedz.status === 202 ? 0 : 1);
