import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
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
		data: z.coerce.date(),
		aktualizacja: z.preprocess(pusteNaBrak, z.coerce.date().optional()),
		kategoria: z.enum(['polityka', 'polska', 'swiat', 'ai', 'kultura', 'showbiznes', 'sport']),
		szkic: z.boolean().default(false),
		okladka: z.preprocess(pusteNaBrak, z.string().optional()),
		okladka_opis: z.preprocess(pusteNaBrak, z.string().optional()),
		interesy: lista(
			z.object({
				kto: z.string(),
				mowi: z.preprocess(pusteNaBrak, z.string().optional()),
				zyskuje: z.string(),
			}),
		),
		moj_interes: z.preprocess(pusteNaBrak, z.string().optional()),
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

export const collections = { wpisy, strony };
