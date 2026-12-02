// Gotowy post na X dla wpisu: tekst i link, który otwiera okno X z wypełnioną treścią.
// Niczego sam nie wysyła, nie używa kluczy ani API.
// Użycie: node narzedzia/post-na-x.mjs <adres-wpisu> ["własny tekst posta"]
import { readFileSync } from 'node:fs';

const [slug, wlasny] = process.argv.slice(2);
if (!slug) {
	console.error('Podaj adres wpisu: node narzedzia/post-na-x.mjs <adres-wpisu> ["tekst"]');
	process.exit(1);
}

const plik = readFileSync(new URL(`../src/content/wpisy/${slug}.md`, import.meta.url), 'utf8');
const naglowek = plik.split(/^---$/m)[1] ?? '';

function pole(nazwa) {
	const surowe = naglowek.match(new RegExp(`^${nazwa}:[ \\t]*(.*)$`, 'm'))?.[1].trim() ?? '';
	if (surowe.startsWith('"')) return JSON.parse(surowe);
	if (surowe.startsWith("'")) return surowe.slice(1, -1).replaceAll("''", "'");
	return surowe;
}

// X liczy każdy link jako 23 znaki; do tego dwa znaki nowej linii przed nim.
const LIMIT = 280 - 23 - 2;
const dlugosc = (t) => [...t].length;

const tytul = pole('tytul');
const zajawka = pole('zajawka');
const pelny = zajawka ? `${tytul}\n\n${zajawka}` : tytul;
// Bez ucinania zdań w połowie: gdy zajawka się nie mieści, zostaje sam tytuł.
const tekst = wlasny ?? (dlugosc(pelny) <= LIMIT ? pelny : tytul);

if (dlugosc(tekst) > LIMIT) {
	console.error(`Tekst ma ${dlugosc(tekst)} znaków, a z linkiem mieści się najwyżej ${LIMIT}.`);
	process.exit(1);
}

const adres = `https://aktywnienarzekajacy.pl/wpisy/${slug}/`;
const okno = `https://x.com/intent/post?${new URLSearchParams({ text: tekst, url: adres })}`;

if (pole('szkic') === 'true') console.log('UWAGA: to jeszcze szkic, link nie działa na stronie.\n');
console.log(`${tekst}\n\n${adres}\n\nOtwórz i wyślij:\n${okno.replaceAll('+', '%20')}`);
