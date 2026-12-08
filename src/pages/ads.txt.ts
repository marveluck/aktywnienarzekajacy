// Plik /ads.txt wymagany przez AdSense. Tworzy się sam z ustawień w src/ustawienia.ts (REKLAMY).
// Mówi kupującym reklamy, że tylko to konto AdSense może sprzedawać miejsca na tej stronie (ochrona przed
// podszywaniem się). Pojawia się od chwili wpisania identyfikatora wydawcy, bo pomaga też w weryfikacji strony.
// Wartość f08c47fec0942fa0 to stały identyfikator Google, taki sam dla wszystkich wydawców.
import type { APIRoute } from 'astro';
import { REKLAMY } from '../ustawienia';

export const GET: APIRoute = () => {
	const wydawca = REKLAMY.klient.replace(/^ca-/, '');
	const tresc = wydawca ? `google.com, ${wydawca}, DIRECT, f08c47fec0942fa0\n` : '';
	return new Response(tresc, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
