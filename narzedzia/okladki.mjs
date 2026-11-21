// Generuje własną okładkę (1200×675) do każdego wpisu: dział, strony sprawy z mapy interesów
// i linie zbiegające się w „środku”. Pliki trafiają do public/media/okladki/<adres-wpisu>.png.
// Strona używa ich jako obrazka do udostępnień i w czołówce, gdy wpis nie ma własnego zdjęcia.
//
// Uruchomienie (przed publikacją nowych wpisów): node narzedzia/okladki.mjs
// Tylko na Macu: korzysta z fontów systemowych (Georgia, Impact, Helvetica), tak jak obrazki-marki.mjs.
// Cloudflare tego nie uruchamia, dlatego gotowe PNG są w repozytorium.
import sharp from 'sharp';
import { parse } from 'yaml';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';

const KATALOG_WPISOW = 'src/content/wpisy';
const KATALOG_OKLADEK = 'public/media/okladki';

const PAPIER = '#f6f1e7';
const TUSZ = '#16140f';
const TUSZ_CICHY = '#555045';
const KRESKA = '#c9c0ad';
const CZERWIEN = '#c2261b';
const ZOLTY = '#ffe15a';

// Nazwy i kolory działów jak w src/ustawienia.ts i src/styles/global.css (motyw papier).
const DZIALY = {
	polityka: ['POLITYKA', '#9c5600'],
	polska: ['WYDARZENIA · POLSKA', '#b0173f'],
	swiat: ['WYDARZENIA · ŚWIAT', '#0d7064'],
	ai: ['AI', '#3d41b8'],
	kultura: ['KULTURA', '#7a3fa0'],
	showbiznes: ['SHOWBIZNES', '#b4236e'],
	sport: ['SPORT', '#2f7d1f'],
};

const MIESIACE = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const LITERY = 'ABCDEFGHIJ';

const xml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Przybliżona szerokość tekstu w Georgii (w em), wystarczająca do łamania wierszy.
function szerokosc(tekst, rozmiar) {
	let em = 0;
	for (const z of tekst) {
		if (z === ' ') em += 0.25;
		else if ('ijlłtfr.,:;!\'’|'.includes(z)) em += 0.3;
		else if ('mwMW'.includes(z)) em += 0.82;
		else if (/[0-9]/.test(z)) em += 0.56;
		else if (z === z.toUpperCase() && z !== z.toLowerCase()) em += 0.7;
		else em += 0.5;
	}
	return em * rozmiar;
}

// Łamie tekst na najwyżej `wierszy` wierszy o szerokości `max` px. Nadmiar kończy wielokropkiem.
function lam(tekst, rozmiar, max, wierszy) {
	const slowa = tekst.split(/\s+/);
	const wynik = [];
	let biezacy = '';
	for (const s of slowa) {
		const proba = biezacy ? `${biezacy} ${s}` : s;
		if (szerokosc(proba, rozmiar) <= max || !biezacy) biezacy = proba;
		else {
			wynik.push(biezacy);
			biezacy = s;
		}
	}
	if (biezacy) wynik.push(biezacy);
	if (wynik.length > wierszy) {
		const obciete = wynik.slice(0, wierszy);
		let ostatni = obciete[wierszy - 1];
		while (szerokosc(`${ostatni}…`, rozmiar) > max && ostatni.includes(' ')) ostatni = ostatni.slice(0, ostatni.lastIndexOf(' '));
		obciete[wierszy - 1] = `${ostatni.replace(/[,;:]$/, '')}…`;
		return obciete;
	}
	return wynik;
}

// Na okładce bez dopisków w nawiasach: „Kandydat na następcę (wymieniani …)” → „Kandydat na następcę”.
const bezNawiasow = (t) => t.replace(/\s*\([^)]*\)/g, '').replace(/\s{2,}/g, ' ').trim();

function okladka({ kategoria, interesy, data }) {
	const [nazwaDzialu, kolor] = DZIALY[kategoria] ?? ['', TUSZ];
	const strony = (interesy ?? []).slice(0, 5).map((s) => bezNawiasow(s.kto));
	const n = strony.length;
	const d = new Date(data);
	const dataTekst = `${d.getUTCDate()} ${MIESIACE[d.getUTCMonth()]} ${d.getUTCFullYear()}`;

	// Pas na strony sprawy: od y=150 do y=590. Środek po prawej.
	const gora = 150;
	const dol = 590;
	const krok = n > 0 ? (dol - gora) / n : 0;
	const srodekX = 960;
	const srodekY = (gora + dol) / 2;
	const rozmiar = n >= 5 ? 28 : 32;
	const interlinia = rozmiar * 1.18;

	// Wszystkie linie startują z jednej osi za najdłuższą nazwą, więc żadna nie przecina tekstu.
	// Krótsze nazwy łączy z osią cienka kropkowana linia.
	const lamane = strony.map((kto) => lam(kto, rozmiar, 540, 2));
	const koniecTekstu = (linie) => 150 + Math.max(...linie.map((l) => szerokosc(l, rozmiar))) * 1.03;
	const os = Math.min(Math.max(...lamane.map(koniecTekstu), 0) + 30, 760);

	const wiersze = lamane
		.map((linie, i) => {
			const y = gora + krok * (i + 0.5);
			const yTekstu = y - ((linie.length - 1) * interlinia) / 2 + rozmiar * 0.34;
			const odstep = os - (koniecTekstu(linie) + 14);
			return `
  ${odstep > 20 ? `<line x1="${koniecTekstu(linie) + 14}" y1="${y}" x2="${os}" y2="${y}" stroke="${KRESKA}" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>` : ''}
  <line x1="${os}" y1="${y}" x2="${srodekX - 60}" y2="${srodekY}" stroke="${TUSZ}" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="98" cy="${y}" r="27" fill="${kolor}"/>
  <text x="98" y="${y + 10}" text-anchor="middle" font-family="Helvetica" font-weight="bold" font-size="28" fill="${PAPIER}">${LITERY[i]}</text>
  ${linie.map((l, j) => `<text x="150" y="${yTekstu + j * interlinia}" font-family="Georgia" font-size="${rozmiar}" fill="${TUSZ}">${xml(l)}</text>`).join('\n  ')}`;
		})
		.join('');

	return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
  <rect width="1200" height="675" fill="${PAPIER}"/>
  <rect x="0" y="0" width="1200" height="14" fill="${TUSZ}"/>

  <rect x="60" y="46" width="${szerokosc(nazwaDzialu, 30) * 0.86 + 36}" height="50" fill="${kolor}"/>
  <text x="78" y="83" font-family="Impact" font-size="34" letter-spacing="1.5" fill="${PAPIER}">${xml(nazwaDzialu)}</text>

  <text x="1050" y="80" text-anchor="end" font-family="Georgia" font-style="italic" font-size="28" fill="${TUSZ_CICHY}">aktywnie narzekający</text>
  <g transform="translate(1076 40)">
    <rect width="64" height="64" rx="12" fill="${CZERWIEN}"/>
    <text x="39" y="54" text-anchor="middle" font-family="Impact" font-size="50" fill="${PAPIER}">N</text>
    <text x="11.5" y="27" font-family="Georgia" font-style="italic" font-size="22" fill="${PAPIER}">a</text>
  </g>
  <rect x="60" y="126" width="1080" height="3" fill="${TUSZ}"/>
${wiersze}

  <g transform="rotate(-3 ${srodekX + 40} ${srodekY})">
    <rect x="${srodekX - 60}" y="${srodekY - 58}" width="220" height="116" fill="${ZOLTY}"/>
    <text x="${srodekX + 50}" y="${srodekY - 8}" text-anchor="middle" font-family="Helvetica" font-weight="bold" font-size="26" letter-spacing="2" fill="${TUSZ}">GDZIE LEŻY</text>
    <text x="${srodekX + 50}" y="${srodekY + 30}" text-anchor="middle" font-family="Helvetica" font-weight="bold" font-size="26" letter-spacing="2" fill="${TUSZ}">ŚRODEK?</text>
  </g>

  <rect x="60" y="612" width="1080" height="1.5" fill="${KRESKA}"/>
  <text x="60" y="650" font-family="Helvetica" font-weight="bold" font-size="22" letter-spacing="1.5" fill="${TUSZ}">KTO NA CZYM ZYSKUJE</text>
  <text x="1140" y="650" text-anchor="end" font-family="Helvetica" font-size="22" fill="${TUSZ_CICHY}">${xml(dataTekst)} · aktywnienarzekajacy.pl</text>
</svg>`;
}

mkdirSync(KATALOG_OKLADEK, { recursive: true });
const pliki = readdirSync(KATALOG_WPISOW).filter((f) => f.endsWith('.md'));
let ile = 0;
for (const plik of pliki) {
	const tekst = readFileSync(`${KATALOG_WPISOW}/${plik}`, 'utf8');
	const m = tekst.match(/^---\n([\s\S]*?)\n---/);
	if (!m) continue;
	const dane = parse(m[1]);
	if (!dane?.interesy?.length) continue; // bez stron sprawy nie ma czego narysować
	const adres = plik.replace(/\.md$/, '');
	await sharp(Buffer.from(okladka(dane))).png({ palette: true, quality: 92, compressionLevel: 9 }).toFile(`${KATALOG_OKLADEK}/${adres}.png`);
	ile++;
}
console.log(`okładki: ${ile}`);
