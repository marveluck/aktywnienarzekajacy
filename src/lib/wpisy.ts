import { type CollectionEntry, getCollection } from 'astro:content';

export type Wpis = CollectionEntry<'wpisy'>;

// Szkice widać tylko lokalnie (npm run dev). Na opublikowanej stronie są ukryte.
export async function pobierzWpisy(kategoria?: string): Promise<Wpis[]> {
	const wpisy = await getCollection(
		'wpisy',
		({ data }) => (import.meta.env.DEV || !data.szkic) && (!kategoria || data.kategoria === kategoria),
	);
	return wpisy.sort((a, b) => b.data.data.valueOf() - a.data.data.valueOf());
}

export function minutyCzytania(wpis: Wpis): number {
	const slowa = (wpis.body ?? '').split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round(slowa / 200));
}

// Polska odmiana: 1 źródło, 2–4 źródła, 5+ źródeł (12–14 też „źródeł”).
export function odmiana(n: number, jeden: string, kilka: string, wiele: string): string {
	if (n === 1) return `${n} ${jeden}`;
	const r10 = n % 10;
	const r100 = n % 100;
	return `${n} ${r10 >= 2 && r10 <= 4 && (r100 < 12 || r100 > 14) ? kilka : wiele}`;
}

export function adresWpisu(wpis: Wpis): string {
	return `/wpisy/${wpis.id}/`;
}
