# Pion redakcji aktywnienarzekajacy.pl

Każda informacja przechodzi przez tę samą ścieżkę, zanim trafi na stronę. Nic nie jest publikowane bez „publikuj” Mateusza.

| Krok | Kto | Co robi | Wynik |
|---|---|---|---|
| 1 | **reporter** | 7 tematów dnia (po 1 na dział), źródła otwarte i przeczytane | `pomysly/RRRR-MM-DD-tematy.md`, status „do akceptacji” |
| 2 | **Mateusz** | wybiera tematy („biorę 1, 4, 7”) | status „przyjęty” / „odrzucony” |
| 3 | **redaktor** | pisze szkic według formatu wpisu, z rozdziałem opinii (tytuł-pytanie, pierwsza osoba) | `src/content/wpisy/<adres>.md`, `szkic: true` |
| 4 | **weryfikator** | sprawdza każde zdanie z faktem ze źródłami | PASS albo lista poprawek |
| 5 | **seo-geo** | adres, tytuł i opis dla Google, „W skrócie”, encje, linki wewnętrzne | pola `tytul_seo`, `opis_seo`, `w_skrocie` |
| 6 | **redaktor** | ostatnie czytanie: bezstronność, język, długość | status „szkic”, pytanie „Publikować?” |
| 7 | **Mateusz** | „publikuj 1, 4” | zgoda na konkretne wpisy |
| 8 | **wydawca** (główna sesja) | build, commit tylko tych plików, push, kontrola na żywo | status „opublikowany” i adres |

Przy FAIL weryfikatora albo seo-geo: poprawka i ponowne sprawdzenie, najwyżej 2 rundy. Jeśli dalej coś nie przechodzi, pokazujesz Mateuszowi z adnotacją, co i dlaczego.

Agenci są opisani w `.claude/agents/` (reporter, redaktor, weryfikator, seo-geo). Jeśli sesja nie ma ich jako podwykonawców, wykonujesz ich pracę sam, według tych plików, w tej samej kolejności. Zasady pisania są w `CLAUDE.md`.

## Wydawca: lista kontrolna publikacji

1. `git pull --ff-only origin main` przed zmianami.
2. We wpisach, które Mateusz kazał opublikować, ustaw `szkic: false`. W treści nie może być „✏️”.
3. `npm run build` przechodzi bez błędów (nigdy `npx astro check`).
4. W `dist/wpisy/<adres>/index.html` jest `application/ld+json` z `NewsArticle`, a wpis jest w `dist/news-sitemap.xml`.
5. `git add` tylko tych wpisów, zdjęć zatwierdzonych przez Mateusza i pliku tematów. Commit po polsku, potem `git push origin main`.
6. Poczekaj, aż check „Cloudflare Pages” zakończy się sukcesem (`gh api repos/marveluck/aktywnienarzekajacy/commits/<sha>/check-runs`).
7. Sprawdź na żywo: adres wpisu zwraca 200, a strona główna i dział pokazują nowy wpis.
8. Powiadom IndexNow: `node narzedzia/indexnow.mjs <adres-wpisu>...` (Bing, a przez niego Copilot, dowiaduje się o wpisie od razu; Google z tego nie korzysta). Skrypt sam sprawdza, czy klucz jest już na stronie, i nie zgłosi szkicu.
9. W tabeli tematów ustaw „opublikowany” i adres. Podaj Mateuszowi linki.

## Statusy tematów (czyta je Miasteczko agentów)

do akceptacji → przyjęty → szkic → opublikowany (albo odrzucony). Format tabeli: `| Nr | Dział | Temat | Status | Wpis |`.
