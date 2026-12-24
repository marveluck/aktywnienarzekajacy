import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Panel edycji może zapisać puste pole jako "" albo null. Traktujemy to jak brak wartości.
const pusteNaBrak = (v: unknown) => (v === '' || v === null ? undefined : v);
const lista = <T extends z.ZodType>(element: T) =>
	z.preprocess((v) => (v == null || v === '' ? [] : v), z.array(element));

const wpisy = defineCollection({
	// Każdy plik .md w src/content/wpisy to jeden wpis. Pliki zaczynające się od "_" są pomijane.
	loader: glob({ base: './src/content/wpisy', pattern: '**/[^_]*.md' }),
	schema: z.object({
		tytul: z.string(),
		zajawka: z.string(),
		// Krótkie, chwytliwe hasło do listy „W skrócie” na stronie głównej (do ok. 100 znaków, bez dwukropka).
		// Bez hasła lista pokazuje tytuł wpisu.
		skrot: z.preprocess(pusteNaBrak, z.string().optional()),
		data: z.coerce.date(),
		aktualizacja: z.preprocess(pusteNaBrak, z.coerce.date().optional()),
		// Co zmieniło się przy aktualizacji i dlaczego. Widać to we wpisie i w rejestrze /sprostowania/.
		aktualizacja_opis: z.preprocess(pusteNaBrak, z.string().optional()),
		kategoria: z.enum(['polityka', 'polska', 'swiat', 'ai', 'kultura', 'showbiznes', 'sport']),
		szkic: z.boolean().default(false),
		// SEO/GEO (opcjonalne): tytuł i opis dla Google, gdy mają być krótsze niż tytuł i zajawka na stronie,
		// oraz 2–4 najważniejsze fakty „W skrócie” (widoczne nad mapą interesów, chętnie cytowane przez wyszukiwarki AI).
		tytul_seo: z.preprocess(pusteNaBrak, z.string().optional()),
		opis_seo: z.preprocess(pusteNaBrak, z.string().optional()),
		w_skrocie: lista(z.string()),
		okladka: z.preprocess(pusteNaBrak, z.string().optional()),
		okladka_opis: z.preprocess(pusteNaBrak, z.string().optional()),
		// Podpis zdjęcia na wolnej licencji: autor, licencja (np. „CC BY-SA 2.0”, „CC0”) i strona, z której pochodzi.
		okladka_autor: z.preprocess(pusteNaBrak, z.string().optional()),
		okladka_licencja: z.preprocess(pusteNaBrak, z.string().optional()),
		okladka_zrodlo: z.preprocess(pusteNaBrak, z.string().url().optional()),
		interesy: lista(
			z.object({
				kto: z.string(),
				// Gracze, czyli kto to jest, po jednej nazwie (np. „Anthropic”, „Donald Tusk”, „PiS”, „Media”).
				// Grupa może mieć kilka nazw. Z tego powstają strony /kto/<adres>/ ze wszystkimi sprawami gracza.
				gracze: lista(z.preprocess(pusteNaBrak, z.string().optional())).transform((l) =>
					l.filter((n): n is string => !!n?.trim()),
				),
				mowi: z.preprocess(pusteNaBrak, z.string().optional()),
				zyskuje: z.string(),
			}),
		),
		moj_interes: z.preprocess(pusteNaBrak, z.string().optional()),
		// Pytanie do gry „Kto zyskuje?” (opcjonalne): sprawdzalny fakt o interesach graczy, który wynika z treści wpisu.
		// `poprawna` to numer opcji od 1. `fragment` mówi, do którego miejsca wpisu prowadzi link po odpowiedzi.
		ktoZyskuje: z.preprocess(
			pusteNaBrak,
			z
				.object({
					pytanie: z.string(),
					opcje: z.array(z.string()).min(3).max(4),
					poprawna: z.coerce.number().int().min(1).max(4),
					wyjasnienie: z.string(),
					fragment: z.enum(['co-sie-stalo', 'co-mowi-kazda-strona', 'mapa', 'zrodla']).default('co-sie-stalo'),
				})
				.refine((k) => k.poprawna <= k.opcje.length, { message: 'poprawna wskazuje opcję, której nie ma' })
				.optional(),
		),
		zrodla: lista(
			z.object({
				tytul: z.string(),
				wydawca: z.preprocess(pusteNaBrak, z.string().optional()),
				url: z.string(),
			}),
		),
	}),
});

const strony = defineCollection({
	loader: glob({ base: './src/content/strony', pattern: '**/*.md' }),
	schema: z.object({
		tytul: z.string(),
		opis: z.string(),
	}),
});

// Podstrona /pogoda/: ręczne dodatki do prognozy (komentarz, nagłówki portali, mapa interesów).
const pogoda = defineCollection({
	loader: glob({ base: './src/content/pogoda', pattern: '**/*.md' }),
	schema: z.object({
		tytul: z.string(),
		opis: z.string(),
		komentarz_data: z.preprocess(pusteNaBrak, z.coerce.date().optional()),
		// Tytuł komentarza: pytanie albo krótkie zdanie, jak w rozdziale opinii we wpisach.
		komentarz_tytul: z.preprocess(pusteNaBrak, z.string().optional()),
		interesy: lista(
			z.object({
				kto: z.string(),
				mowi: z.preprocess(pusteNaBrak, z.string().optional()),
				zyskuje: z.string(),
			}),
		),
		naglowki: lista(
			z.object({
				naglowek: z.string(),
				wydawca: z.string(),
				url: z.string().url(),
				data: z.preprocess(pusteNaBrak, z.coerce.date().optional()),
				modele: z.preprocess(pusteNaBrak, z.string().optional()),
			}),
		),
	}),
});

// Strona /sprawdzam/ („Sprawdzam po czasie”): zapowiedzi, obietnice i prognozy z opublikowanych wpisów.
// Dane są w src/dane/zapowiedzi.yaml. Status inny niż „czeka” wymaga zdania wyniku ze źródłem.
const zrodloZapowiedzi = z.object({
	tytul: z.string(),
	wydawca: z.preprocess(pusteNaBrak, z.string().optional()),
	url: z.string().url(),
});
const zapowiedzi = defineCollection({
	loader: file('src/dane/zapowiedzi.yaml'),
	schema: z
		.object({
			zapowiedz: z.string(),
			kto: z.string(),
			// RRRR-MM-DD albo RRRR-MM, gdy dokładnego dnia nie znamy.
			data: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, 'data zapowiedzi to RRRR-MM-DD albo RRRR-MM'),
			zrodlo: zrodloZapowiedzi,
			// Adres wpisu na blogu (nazwa pliku bez .md). Strona sprawdza przy budowaniu, że taki wpis istnieje.
			wpis: z.string(),
			termin: z.coerce.date(),
			termin_opis: z.preprocess(pusteNaBrak, z.string().optional()),
			status: z.enum(['czeka', 'spelnilo', 'nie_spelnilo', 'czesciowo']).default('czeka'),
			wynik: z.preprocess(pusteNaBrak, z.string().optional()),
			wynik_zrodlo: z.preprocess(pusteNaBrak, zrodloZapowiedzi.optional()),
			wynik_data: z.preprocess(pusteNaBrak, z.coerce.date().optional()),
		})
		.refine((p) => p.status === 'czeka' || (!!p.wynik && !!p.wynik_zrodlo && !!p.wynik_data), {
			message: 'status inny niż „czeka” wymaga pól wynik, wynik_zrodlo i wynik_data',
		}),
});

export const collections = { wpisy, strony, pogoda, zapowiedzi };
