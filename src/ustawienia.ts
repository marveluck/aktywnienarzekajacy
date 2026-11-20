// Ustawienia strony. Tu zmieniasz nazwę, hasło i zakładki.

export const NAZWA = 'aktywnie narzekający';
export const HASLO = 'Każdy ma jakiś interes. Sprawdzam, czyj.';
export const OPIS =
	'Komentarz o AI, polityce i świecie. Kilka stron każdej sprawy, kto na czym zyskuje i źródła pod każdym tekstem.';
export const AUTOR = 'Mateusz';

// Zakładki w menu. Dodanie nowej zakładki wymaga trzech zmian:
// 1) wpis tutaj, 2) wartość w `kategoria` w src/content.config.ts,
// 3) opcja w polu `kategoria` w pliku .pages.yml (panel edycji).
export const KATEGORIE = [
	{
		slug: 'ai',
		nazwa: 'AI',
		opis: 'Sztuczna inteligencja bez zachwytów i bez straszenia. Kto sprzedaje, kto traci, kto pisze o tym, bo mu się to opłaca.',
	},
	{
		slug: 'polityka',
		nazwa: 'Polityka',
		opis: 'Polska polityka z kilku stron naraz. Co mówią strony sporu i na czym każda z nich zyskuje.',
	},
	{
		slug: 'swiat',
		nazwa: 'Świat',
		opis: 'Wydarzenia ze świata bez jednego słusznego przekazu. Interesy państw, firm i mediów, które o nich opowiadają.',
	},
] as const;

export type SlugKategorii = (typeof KATEGORIE)[number]['slug'];

export function kategoria(slug: string) {
	return KATEGORIE.find((k) => k.slug === slug);
}
