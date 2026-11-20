// Plik /ads.txt wymagany przez AdSense. Tworzy się sam z ustawień w src/ustawienia.ts (REKLAMY).
import type { APIRoute } from 'astro';
import { REKLAMY } from '../ustawienia';

export const GET: APIRoute = () => {
	const wydawca = REKLAMY.klient.replace(/^ca-/, '');
	const tresc =
		REKLAMY.wlaczone && wydawca
			? `google.com, ${wydawca}, DIRECT, f08c47fec0942fa0\n`
			: '# Reklamy nie są jeszcze włączone.\n';
	return new Response(tresc, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
