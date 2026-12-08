// Ustawienia strony. Tu zmieniasz nazwę, hasło i zakładki.

export const NAZWA = 'aktywnie narzekający';
export const HASLO = 'Każdy ma jakiś interes. Sprawdzam, kto ma jaki.';
export const OPIS =
	'Komentarz o polityce, wydarzeniach, AI, kulturze i sporcie. Kilka stron każdej sprawy, kto na czym zyskuje i źródła pod każdym tekstem.';
export const AUTOR = 'Mateusz';

// Działy. Dodanie nowego działu wymaga czterech zmian:
// 1) wpis tutaj, 2) wartość w `kategoria` w src/content.config.ts,
// 3) opcja w polu `kategoria` w pliku .pages.yml (panel edycji),
// 4) kolor `--kat-<slug>` i klasy w src/styles/global.css.
// `grupa` łączy działy pod wspólną zakładką w menu (np. Wydarzenia → Polska, Świat).
// `tytul_seo` to tytuł strony działu w Google i w karcie przeglądarki (do 60 znaków, fraza na początku,
// bez nazwy strony). Zaproponował go dział SEO 22.11.2026.
export const KATEGORIE: readonly Kategoria[] = [
	{
		slug: 'polityka',
		tytul_seo: 'Polska polityka: spory z kilku stron, fakty i źródła',
		nazwa: 'Polityka',
		opis: 'Polska polityka z kilku stron naraz. Co mówią strony sporu i na czym każda z nich zyskuje.',
	},
	{
		slug: 'polska',
		tytul_seo: 'Wydarzenia w Polsce bez jednej słusznej wersji',
		nazwa: 'Polska',
		grupa: 'wydarzenia',
		opis: 'Wydarzenia z kraju bez jednej słusznej wersji. Co się stało, kto o tym opowiada i co z tego ma.',
	},
	{
		slug: 'swiat',
		tytul_seo: 'Wydarzenia ze świata: co mówi każda strona i skąd to wiemy',
		nazwa: 'Świat',
		grupa: 'wydarzenia',
		opis: 'Wydarzenia ze świata bez jednego słusznego przekazu. Interesy państw, firm i mediów, które o nich opowiadają.',
	},
	{
		slug: 'ai',
		tytul_seo: 'AI: sztuczna inteligencja bez zachwytów i straszenia',
		nazwa: 'AI',
		opis: 'Sztuczna inteligencja bez zachwytów i bez straszenia. Kto sprzedaje, kto traci, kto pisze o tym, bo mu się to opłaca.',
	},
	{
		slug: 'kultura',
		tytul_seo: 'Kultura: spory o filmy, książki i muzykę z kilku stron',
		nazwa: 'Kultura',
		opis: 'Filmy, książki, muzyka i spory wokół nich. Kto nagradza, kto krytykuje i kto na tym zarabia.',
	},
	{
		slug: 'showbiznes',
		tytul_seo: 'Showbiznes: gwiazdy i afery, fakty oddzielone od plotek',
		nazwa: 'Showbiznes',
		opis: 'Gwiazdy, afery i budowanie wizerunku. Kto robi szum i komu się to opłaca.',
	},
	{
		slug: 'sport',
		tytul_seo: 'Sport: transfery, pieniądze i spory poza boiskiem',
		nazwa: 'Sport',
		opis: 'Wyniki, transfery i pieniądze w tle. Kto wygrywa na boisku, a kto poza nim.',
	},
];

// Grupy działów: mają własną stronę (np. /wydarzenia/) z zakładkami działów.
export const GRUPY: readonly Grupa[] = [
	{
		slug: 'wydarzenia',
		tytul_seo: 'Wydarzenia w Polsce i na świecie: sprawy z kilku stron',
		nazwa: 'Wydarzenia',
		opis: 'Co się dzieje w Polsce i na świecie. Kilka stron każdej sprawy i interesy tych, którzy o niej mówią.',
	},
];

// Gracze tła: występują w wielu niezwiązanych sprawach, więc w „Czytaj dalej” nie łączą wpisów
// (wpis o Grammy i wpis o PZPN mają wspólne „Media”, ale nic poza tym). Nazwy jak w polu `gracze`.
// Ich strony na /kto/ działają normalnie.
export const GRACZE_TLA = ['Media', 'Inwestorzy'];

// Kolejność pozycji w menu: działy bez grupy i grupy, w kolejności pierwszego wystąpienia.
export const MENU = KATEGORIE.reduce<{ slug: string; nazwa: string }[]>((menu, k) => {
	const pozycja = k.grupa ? GRUPY.find((g) => g.slug === k.grupa) : k;
	if (pozycja && !menu.some((m) => m.slug === pozycja.slug)) menu.push({ slug: pozycja.slug, nazwa: pozycja.nazwa });
	return menu;
}, []);

export interface Kategoria {
	slug: string;
	nazwa: string;
	tytul_seo?: string;
	opis: string;
	grupa?: string;
}

export interface Grupa {
	slug: string;
	nazwa: string;
	tytul_seo?: string;
	opis: string;
}

export function dzialyGrupy(slug: string) {
	return KATEGORIE.filter((k) => k.grupa === slug);
}

/** Pozycja menu, którą podświetlić: dla Polski i Świata to „Wydarzenia”. */
export function pozycjaMenu(slug?: string) {
	return kategoria(slug ?? '')?.grupa ?? slug;
}

export function kategoria(slug: string) {
	return KATEGORIE.find((k) => k.slug === slug);
}

export function grupa(slug: string) {
	return GRUPY.find((g) => g.slug === slug);
}

// Reklamy (Google AdSense). Domyślnie WYŁĄCZONE: strona nie ładuje żadnego skryptu reklamowego.
// Działają w dwóch etapach (szczegóły w INSTRUKCJA.md):
// 1. Weryfikacja. Wpisany `klient` przy `wlaczone: false` dodaje tylko znacznik <meta name="google-adsense-account">
//    i plik /ads.txt. To wystarczy, żeby AdSense potwierdził stronę i ją sprawdził. Żaden skrypt Google się nie ładuje.
// 2. Reklamy. `wlaczone: true` ładuje skrypt AdSense (a z nim baner zgód), pokazuje reklamy w miejscach ze `sloty`,
//    dopisuje część o reklamach w polityce prywatności i link „Ustawienia prywatności” w stopce.
//    Wcześniej potrzebne są: zatwierdzona strona, komunikat o zgodach (CMP) opublikowany w AdSense
//    i ustalenia z księgową. Uwaga: `wlaczone: true` usuwa też podstronę /pogoda/ (patrz POGODA_WLACZONA niżej).
export const REKLAMY: {
	wlaczone: boolean;
	klient: string;
	sloty: Record<MiejsceReklamy, string>;
	podgladLokalnie: boolean;
} = {
	wlaczone: false,
	// Identyfikator wydawcy z panelu AdSense, np. 'ca-pub-1234567890123456'.
	klient: 'ca-pub-1123929576316243',
	// Identyfikatory jednostek reklamowych z AdSense (Reklamy → Według jednostki reklamowej).
	sloty: { bok: '', poziom: '', 'w-tekscie': '' },
	// Szare ramki „Tu będzie reklama” w podglądzie na Twoim komputerze. Na stronie w sieci ich nie ma.
	podgladLokalnie: false,
};

// Podstrona /pogoda/ korzysta z darmowego API Open-Meteo, które wolno używać TYLKO niekomercyjnie:
// strona z reklamami albo subskrypcją liczy się jako komercyjna (https://open-meteo.com/en/terms),
// a płatny plan z prognozą na tygodnie kosztował 29.11.2026 r. 99 € miesięcznie. Dlatego włączenie reklam
// automatycznie usuwa /pogoda/ i linki do niej. Przy subskrypcji ustaw tu `false` ręcznie.
// Nie obchodź tego bez płatnego planu albo pisemnej zgody Open-Meteo.
export const POGODA_WLACZONA = !REKLAMY.wlaczone;

export type MiejsceReklamy = 'bok' | 'poziom' | 'w-tekscie';

// Newsletter (MailerLite, bez ich skryptów). `adres` to wartość `action` z kodu HTML formularza w panelu
// MailerLite. Dopóki jest pusty, przycisk na /newsletter/ jest wyłączony.
export const NEWSLETTER = { adres: 'https://assets.mailerlite.com/jsonp/2832979/forms/205780510098589107/subscribe' };
