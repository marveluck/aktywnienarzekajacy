// Generuje obrazki marki do public/: znak „n” podkreślony czerwonym długopisem (ikony, logo dla Google)
// i domyślny obrazek do udostępnień (1200×630) z pełnym znakiem strony.
// Uruchomienie: node narzedzia/obrazki-marki.mjs
// Używa sharp (jest już w projekcie). Litery to gotowe kształty z kroju Brygada 1918 (znak-sciezki.json),
// więc wynik nie zależy od fontów w systemie.
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';

const TLO = '#ffffff';
const TUSZ = '#151515';
const CZERWONY = '#c8102e';
const znak = JSON.parse(readFileSync(new URL('./znak-sciezki.json', import.meta.url), 'utf8'));

/** Napis z gotowych kształtów: x i y to początek linii pisma, r to rozmiar pisma w jednostkach obrazka. */
const napis = ({ d }, x, y, r, kolor) => `<path d="${d}" fill="${kolor}" transform="translate(${x} ${y}) scale(${r / 1000})"/>`;

// Od 48 px wzwyż: „n” z odręcznym podkreśleniem.
const pelny = (zaokr = 12) => `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="${zaokr}" fill="${TLO}"/>
  ${napis(znak.n, 32 - (znak.n.szer * 0.074) / 2, 44, 74, TUSZ)}
  <path d="M10 54.500C22 51.500 40 51 54.500 53" fill="none" stroke="${CZERWONY}" stroke-width="5" stroke-linecap="round"/>
</svg>`;

// 16 i 32 px: litera większa, kreska grubsza.
const maly = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="10" fill="${TLO}"/>
  ${napis(znak.n, 32 - (znak.n.szer * 0.088) / 2, 45, 88, TUSZ)}
  <path d="M6 56H58" fill="none" stroke="${CZERWONY}" stroke-width="8" stroke-linecap="round"/>
</svg>`;

const png = (svg, rozmiar) => sharp(Buffer.from(svg), { density: Math.max(72, (rozmiar / 64) * 72 * 2) }).resize(rozmiar, rozmiar).png({ compressionLevel: 9 }).toBuffer();

// favicon.ico z trzema rozmiarami (PNG w środku ICO, obsługiwane przez wszystkie współczesne przeglądarki)
async function ico(warstwy) {
	const obrazy = await Promise.all(warstwy.map(([svg, r]) => png(svg, r)));
	const naglowek = Buffer.alloc(6 + 16 * obrazy.length);
	naglowek.writeUInt16LE(0, 0);
	naglowek.writeUInt16LE(1, 2);
	naglowek.writeUInt16LE(obrazy.length, 4);
	let przesuniecie = naglowek.length;
	obrazy.forEach((b, i) => {
		const r = warstwy[i][1];
		const o = 6 + 16 * i;
		naglowek.writeUInt8(r >= 256 ? 0 : r, o);
		naglowek.writeUInt8(r >= 256 ? 0 : r, o + 1);
		naglowek.writeUInt8(0, o + 2);
		naglowek.writeUInt8(0, o + 3);
		naglowek.writeUInt16LE(1, o + 4);
		naglowek.writeUInt16LE(32, o + 6);
		naglowek.writeUInt32LE(b.length, o + 8);
		naglowek.writeUInt32LE(przesuniecie, o + 12);
		przesuniecie += b.length;
	});
	return Buffer.concat([naglowek, ...obrazy]);
}

writeFileSync('public/favicon.ico', await ico([[maly, 16], [maly, 32], [pelny(), 48]]));
writeFileSync('public/favicon-96.png', await png(pelny(), 96));
writeFileSync('public/apple-touch-icon.png', await png(pelny(0), 180)); // iPhone sam zaokrągla rogi
writeFileSync('public/icon-192.png', await png(pelny(), 192));
writeFileSync('public/icon-512.png', await png(pelny(), 512));
writeFileSync('public/logo-512.png', await png(pelny(), 512)); // logo wydawcy w danych dla Google

// Ikona wektorowa: te same kształty co duża ikona
writeFileSync('public/favicon.svg', pelny().replace(/\n\s*/g, ''));

// Obrazek do udostępnień: pełny znak jak w nagłówku strony i hasło
const R = 186;
const X = 72;
const Y = 356;
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${TLO}"/>
  ${napis(znak.narzekajacy, X, Y, R, TUSZ)}
  ${napis(znak.aktywnie, X + R * 0.2, Y - R * 0.66, R * 0.31, CZERWONY)}
  <path d="M3 28C8 20 12 11 16.500 2.500 20 11 25 20 31.500 26.500" fill="none" stroke="${CZERWONY}" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round" transform="translate(${X - R * 0.1} ${Y - R * 0.72}) scale(${(R * 0.28) / 34})"/>
  ${napis(znak.haslo, X + 6, 512, 47, TUSZ)}
  <path d="M${X + 6} 536C${X + 180} 528 ${X + 380} 530 ${X + 6 + znak.haslo.szer * 0.047 * 0.47} 533" fill="none" stroke="${CZERWONY}" stroke-width="6" stroke-linecap="round"/>
</svg>`;
await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile('public/og-domyslny.png');

// Podgląd wszystkich rozmiarów do oceny (nie trafia na stronę)
const rozmiary = [16, 32, 48, 96, 180];
const kafle = await Promise.all(rozmiary.map((r) => png(r <= 32 ? maly : pelny(), r)));
const szer = rozmiary.reduce((s, r) => s + r + 24, 24);
await sharp({ create: { width: szer, height: 220, channels: 4, background: '#d8dadd' } })
	.composite(kafle.map((b, i) => ({ input: b, left: 24 + rozmiary.slice(0, i).reduce((s, r) => s + r + 24, 0), top: 20 })))
	.png()
	.toFile(process.env.PODGLAD ?? '/tmp/podglad-ikon.png');
console.log('ok');
