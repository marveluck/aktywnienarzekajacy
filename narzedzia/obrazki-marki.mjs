// Jednorazowo generuje obrazki marki do public/: logo (dla Google) i domyślny obrazek do udostępnień (1200×630).
// Uruchomienie: node narzedzia/obrazki-marki.mjs  (używa sharp, który jest już w projekcie; fonty z systemu macOS)
import sharp from 'sharp';
import { readFileSync } from 'node:fs';

const ikona = readFileSync('public/favicon.svg');
await sharp(ikona, { density: 900 }).resize(512, 512).png().toFile('public/logo-512.png');

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#f6f1e7"/>
  <rect x="0" y="0" width="1200" height="14" fill="#16140f"/>
  <rect x="60" y="74" width="1080" height="3" fill="#16140f"/>
  <text x="68" y="190" font-family="Georgia" font-style="italic" font-size="58" fill="#c2261b">aktywnie</text>
  <text x="60" y="352" font-family="Impact" font-size="184" letter-spacing="2" fill="#16140f">NARZEKAJĄCY</text>
  <rect x="60" y="400" width="1080" height="2" fill="#16140f"/>
  <text x="60" y="470" font-family="Georgia" font-style="italic" font-size="44" fill="#555045">Każdy ma jakiś interes. Sprawdzam, czyj.</text>
  <g transform="translate(60 520)">
    <circle cx="16" cy="16" r="16" fill="none" stroke="#16140f" stroke-width="3"/><text x="16" y="23" text-anchor="middle" font-family="Helvetica" font-weight="bold" font-size="18" fill="#16140f">A</text>
    <circle cx="44" cy="16" r="16" fill="#f6f1e7" stroke="#16140f" stroke-width="3"/><text x="44" y="23" text-anchor="middle" font-family="Helvetica" font-weight="bold" font-size="18" fill="#16140f">B</text>
    <circle cx="72" cy="16" r="16" fill="#f6f1e7" stroke="#16140f" stroke-width="3"/><text x="72" y="23" text-anchor="middle" font-family="Helvetica" font-weight="bold" font-size="18" fill="#16140f">C</text>
    <text x="108" y="25" font-family="Helvetica" font-size="26" fill="#16140f">Kilka stron sprawy · kto na czym zyskuje · źródła</text>
  </g>
  <rect x="980" y="512" width="160" height="48" fill="#ffe15a" transform="rotate(-2 1060 536)"/>
  <text x="1060" y="545" text-anchor="middle" font-family="Helvetica" font-weight="bold" font-size="22" letter-spacing="2" fill="#16140f" transform="rotate(-2 1060 536)">ŚRODEK</text>
</svg>`;
await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile('public/og-domyslny.png');
console.log('ok: public/logo-512.png, public/og-domyslny.png');
