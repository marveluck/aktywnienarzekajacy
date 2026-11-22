# aktywnienarzekajacy.pl

Prywatny blog publicystyczny Mateusza. To osobny projekt: nie ma nic wspólnego z folderem `~/Documents/CMO` ani ze sklepem, a reguły CMO (strażnik, fazy, bramki) tu nie obowiązują. Rozmawiamy po polsku, konkretnie, z kosztami w zł i czasem w godzinach.

@AGENTS.md

## Idea marki

„Aktywnie narzekający”: Mateusz narzeka, ale najpierw sprawdza. Uważa, że przekaz mediów skrzywiają interesy ludzi, którzy go tworzą, a prawda zwykle leży pośrodku, bo każdy ma jakiś interes. Każdy wpis pokazuje kilka stron sprawy i to, kto na czym zyskuje.

## Jak wygląda wpis

Plik `src/content/wpisy/<adres-wpisu>.md`. Pola we frontmatterze (schemat w `src/content.config.ts`, ściąga w `szablony/wzor-wpisu.md`):

- `tytul`, `zajawka`, `data` (RRRR-MM-DD), `kategoria` (`polityka` | `polska` | `swiat` | `ai` | `kultura` | `showbiznes` | `sport`; `polska` i `swiat` to grupa Wydarzenia), `szkic` (true = ukryty na stronie)
- `interesy`: lista `{kto, mowi, zyskuje}`, od 2 do 5 stron
- `moj_interes`: jedno zdanie albo „brak”
- `zrodla`: lista `{tytul, wydawca, url}`
- opcjonalnie zdjęcie: `okladka` (`/media/zdjecia/<adres>.jpg`), `okladka_opis`, `okladka_autor`, `okladka_licencja`, `okladka_zrodlo` (adres strony zdjęcia); opcjonalnie `aktualizacja`
- SEO/GEO (opcjonalnie): `tytul_seo` (do 60 znaków), `opis_seo` (120–155 znaków), `w_skrocie` (2–4 fakty z datą albo liczbą, widoczne nad mapą interesów)

Treść ma cztery rozdziały: `## Co się stało`, `## Co mówi każda strona`, `## Gdzie leży środek`, `## Moje narzekanie`.

## Zasady przy pomocy w pisaniu

1. Tematy polityczne: rzetelnie i ze źródłami. Każdy fakt w tekście ma źródło w `zrodla`. Nigdy nie wymyślaj linków ani cytatów. Źródło podajesz tylko wtedy, gdy je otworzyłeś i sprawdziłeś.
2. Każdą stronę sporu streszczasz tak, żeby jej zwolennik się z tym zgodził. Fakty i opinia Mateusza są w osobnych rozdziałach.
3. Nowy wpis zapisujesz z `szkic: true`. Publikuje go Mateusz.
4. Nie obiecujesz zasięgów ani przychodów z reklam bez danych. Na stronie nie piszesz nic o reklamach (decyzja Mateusza z 20.11.2026), także w „O co chodzi” i w przykładowej mapie interesów.
5. Nie dodajesz skryptów śledzących, ciasteczek ani zewnętrznych fontów bez pytania (RODO). Fonty są pobierane przy budowaniu i serwowane z naszej domeny.
6. Commit i push robisz tylko na prośbę Mateusza. Push na `main` publikuje stronę (Cloudflare Pages buduje ją automatycznie).

## Wygląd

Styl gazety: winieta „aktywnie NARZEKAJĄCY” (Anton), tekst i tytuły w Newsreader (grubości 400, 600 i 800), etykiety w Inter. Kolory są w `src/styles/global.css` (jasny i ciemny motyw).

- `src/components/MapaInteresow.astro`: znak rozpoznawczy strony, czyli strony sprawy (A, B, C…) z liniami zbiegającymi się w „środku”. Wariant `pelna` jest pod tytułem wpisu, `mini` na listach.
- `src/lib/rozdzialy.mjs`: wtyczka do procesora Markdown (Sätteri, domyślny w Astro 7), która opakowuje każdy rozdział `## …` w `<section data-rozdzial="…">`. Style wyróżniają `gdzie-lezy-srodek` (żółte tło) i `moje-narzekanie` (podpis „Opinia autora”).
- Działy i grupy (Wydarzenia → Polska, Świat) są w `src/ustawienia.ts`. Kolory działów: `--kat-<slug>` w `global.css`.
- Motywy: papier (domyślny), biały z żółtymi akcentami i ciemny, przełączane kółkami w nagłówku (`PrzelacznikMotywu.astro`, atrybut `data-theme` na `<html>`, wybór zapisany w `localStorage` na prośbę czytelnika). W białym motywie żółty jest tylko tłem i linią (`--akcent-tlo`), a tekst akcentu jest czarny (`--akcent`), bo żółty tekst na białym byłby nieczytelny.
- Reklamy: `REKLAMY` w `src/ustawienia.ts` (domyślnie wyłączone) i komponent `src/components/Reklama.astro`. Na telefonie zostaje jedna reklama w kolumnie, żeby nie stały dwie pod rząd. Etykieta nad reklamą to „Reklama” (AdSense dopuszcza tylko neutralne podpisy).
- Nie uruchamiaj `npx astro check`, bo próbuje doinstalować pakiet. Test to `npm run build`.

## Redakcja: codzienny rytm (od 23.11.2026)

- W dni robocze o 8:40 zadanie „Redakcja aktywnienarzekajacy.pl: tematy dnia” (`~/.claude/scheduled-tasks/redakcja-aktywnie-narzekajacy/SKILL.md`) przygotowuje po 1 temacie na każdy z 7 działów w `pomysly/RRRR-MM-DD-tematy.md`. Tabelę na górze pliku (Nr, Dział, Temat, Status, Wpis) czyta Miasteczko agentów (`~/Documents/Centrala/miasteczko`, budynek „Redakcja”), więc trzymaj jej format. Statusy: do akceptacji, przyjęty, szkic, opublikowany, odrzucony.
- Mateusz akceptuje tematy około 9:30. Wtedy piszesz szkice (`szkic: true`) i sprawdzasz każde zdanie ze źródłami. Publikujesz (`szkic: false`, commit tylko tych plików, push) wyłącznie po jego „publikuj” dla wskazanych wpisów.
- `## Moje narzekanie` to konstruktywne narzekanie redakcji na SPOSÓB PRZEKAZU, nie na strony sporu. Wskazuje, gdzie źródła podają za pewnik coś, co jest domysłem, przeciekiem, oskarżeniem, prognozą albo deklaracją jednej strony. Narzeka na brak domniemania niewinności, anonimowe źródła bez zastrzeżeń, nagłówki mocniejsze niż treść, pominiętą drugą stronę i brak danych. Każdy zarzut opiera się na konkretnym przykładzie: krótki cytat (do 15 słów) z nazwą wydawcy, który jest na liście źródeł. Kończy się tym, czego czytelnik powinien wymagać albo na co uważać. Nie wyraża poglądów politycznych Mateusza i nie rozstrzyga, kto ma rację. (Decyzja Mateusza z 21.11.2026: strona ma bardziej narzekać, konstruktywnie.) `moj_interes` piszesz tylko słowami Mateusza. Jeśli ich nie ma, pomijasz go.
- Pion redakcji: reporter → redaktor → weryfikator → seo-geo → redaktor → wydawca. Opis kolejności i lista kontrolna wydawcy są w `redakcja/README.md`, agenci w `.claude/agents/`. Każdy wpis przechodzi przez wszystkie kroki.

## Grafiki

- Wpis bez zdjęcia nie ma grafiki (decyzja Mateusza z 21.11.2026: żadnych generowanych okładek). Przy udostępnianiu dostaje domyślny obrazek strony `public/og-domyslny.png`.
- **Zdjęcia** tylko na wolnej licencji: CC0, domena publiczna, CC BY, CC BY-SA (bez NC i ND), z Wikimedia Commons albo Openverse. Nigdy z portali, agencji (PAP, Reuters, Getty), Instagrama ani z Google Grafiki. Autora i licencję sprawdzasz na stronie pliku (dla Commons przez API). Podpis to „Fot. autor, licencja (link), źródło”.
- Każde pobranie zdjęcia wymaga zgody Mateusza: przed pobraniem podajesz nazwę pliku, źródło, autora, licencję i rozmiar. Pobierasz do osobnego folderu w scratchpadzie, potem zmniejszasz do 1280 px (sharp) do `public/media/zdjecia/`.
- Pionowe zdjęcie (portret) strona pokazuje sama w naturalnej wielkości na środku pasa, a boki wypełnia rozmyta kopia tego samego zdjęcia (CSS, plik się nie zmienia). Nie rozszerzamy tła przez AI.
- Bez zdjęcia, gdy pasowałoby tylko zdjęcie z innego wydarzenia (wprowadzałoby w błąd) albo gdy nie ma wolnego. Nie generujemy fotorealistycznych obrazów prawdziwych ludzi.
- Zdjęcie osoby, której dotyczy zarzut, tylko neutralne (portret, wystąpienie), bez kontekstu sugerującego winę.

## SEO i GEO: co robi strona sama

- Tytuły stron nie mają dopisku z nazwą strony (Google pokazuje ją osobno). Tytuły działów są w polu `tytul_seo` w `src/ustawienia.ts`: do 60 znaków, fraza na początku, bez „kto zyskuje” i bez słowa „wiadomości” (strona nie jest serwisem z depeszami).
- JSON-LD (`src/lib/seo.ts`): WebSite i Organization na stronie głównej, CollectionPage z okruszkami w działach, NewsArticle z okruszkami we wpisach (z `citation` ze źródeł i `mentions` ze stron sprawy).
- Meta: kanoniczny adres, opis, `article:*`, `robots max-image-preview:large`, obrazek do udostępnień (`public/og-domyslny.png`), logo i ikony z monogramem „aN” (czerwony kwadrat, kursywne „a”, grube „N”; przy 16 i 32 px samo „N”): `favicon.ico`, `favicon-96.png`, `apple-touch-icon.png`, `icon-192/512.png`, `logo-512.png`, `site.webmanifest`. Generator: `node narzedzia/obrazki-marki.mjs` (macOS, fonty Impact i Georgia).
- Mapy: `sitemap-index.xml` z `lastmod` z dat wpisów, `news-sitemap.xml` (Google News, ostatnie 2 dni) i `llms.txt` dla wyszukiwarek AI, `rss.xml`. Wszystkie są wpisane w `robots.txt`.

## Komendy

- `npm run dev` uruchamia podgląd na http://localhost:4321, gdzie widać też szkice; `npx astro dev stop` go zatrzymuje
- `npm run build` buduje stronę do `dist/` i jest dobrym testem przed publikacją

## Gdzie co jest

- `src/ustawienia.ts`: nazwa, hasło, autor, zakładki
- `src/content/strony/o-mnie.md`: strona „O co chodzi”
- `.pages.yml`: panel edycji Pages CMS; pola muszą się zgadzać ze schematem w `src/content.config.ts`
- `INSTRUKCJA.md`: instrukcja dla Mateusza (domena, publikacja, dodawanie wpisów)
