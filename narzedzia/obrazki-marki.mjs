// Generuje obrazki marki do public/: monogram „aN” w każdym rozmiarze (ikony, logo dla Google)
// i domyślny obrazek do udostępnień (1200×630).
// Uruchomienie: node narzedzia/obrazki-marki.mjs
// Używa sharp (jest już w projekcie) i fontów systemowych macOS: Impact („N”) i Georgia Italic („a”).
// Wynik to pliki PNG/ICO, więc na stronie nie zależy od fontów zainstalowanych u czytelnika.
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

const CZERWIEN = '#c2261b';
const PAPIER = '#f6f1e7';
const TUSZ = '#16140f';

// Pełny monogram: kursywne „a” i grube „N”. Od 48 px wzwyż.
const pelny = (zaokr = 12) => `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="${zaokr}" fill="${CZERWIEN}"/>
  <text x="39" y="54" text-anchor="middle" font-family="Impact" font-size="50" fill="${PAPIER}">N</text>
  <text x="11.5" y="27" font-family="Georgia" font-style="italic" font-size="22" fill="${PAPIER}">a</text>
</svg>`;

// Uproszczony: samo „N”, czytelne w 16 i 32 px.
const maly = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="${CZERWIEN}"/>
  <text x="32" y="56" text-anchor="middle" font-family="Impact" font-size="58" fill="${PAPIER}">N</text>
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

// Obrazek do udostępnień: winieta i monogram w rogu
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${PAPIER}"/>
  <rect x="0" y="0" width="1200" height="14" fill="${TUSZ}"/>
  <rect x="60" y="74" width="1080" height="3" fill="${TUSZ}"/>
  <g transform="translate(1060 96) scale(1.25)">
    <rect width="64" height="64" rx="12" fill="${CZERWIEN}"/>
    <text x="39" y="54" text-anchor="middle" font-family="Impact" font-size="50" fill="${PAPIER}">N</text>
    <text x="11.5" y="27" font-family="Georgia" font-style="italic" font-size="22" fill="${PAPIER}">a</text>
  </g>
  <text x="68" y="190" font-family="Georgia" font-style="italic" font-size="58" fill="${CZERWIEN}">aktywnie</text>
  <text x="60" y="352" font-family="Impact" font-size="184" letter-spacing="2" fill="${TUSZ}">NARZEKAJĄCY</text>
  <rect x="60" y="400" width="1080" height="2" fill="${TUSZ}"/>
  <text x="60" y="470" font-family="Georgia" font-style="italic" font-size="44" fill="#555045">Każdy ma jakiś interes. Sprawdzam, czyj.</text>
  <text x="60" y="545" font-family="Helvetica" font-size="26" fill="${TUSZ}">Kilka stron sprawy · kto na czym zyskuje · źródła</text>
  <rect x="980" y="512" width="160" height="48" fill="#ffe15a" transform="rotate(-2 1060 536)"/>
  <text x="1060" y="545" text-anchor="middle" font-family="Helvetica" font-weight="bold" font-size="22" letter-spacing="2" fill="${TUSZ}" transform="rotate(-2 1060 536)">ŚRODEK</text>
</svg>`;
await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile('public/og-domyslny.png');

// Podgląd wszystkich rozmiarów do oceny (nie trafia na stronę)
const rozmiary = [16, 32, 48, 96, 180];
const kafle = await Promise.all(rozmiary.map((r) => png(r <= 32 ? maly : pelny(), r)));
const szer = rozmiary.reduce((s, r) => s + r + 24, 24);
await sharp({ create: { width: szer, height: 220, channels: 4, background: '#ffffff' } })
	.composite(kafle.map((b, i) => ({ input: b, left: 24 + rozmiary.slice(0, i).reduce((s, r) => s + r + 24, 0), top: 20 })))
	.png()
	.toFile(process.env.PODGLAD ?? '/tmp/podglad-ikon.png');
console.log('ok');
