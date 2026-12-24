# aktywnienarzekajacy.pl

Prywatny blog publicystyczny Mateusza. To osobny projekt: nie ma nic wspólnego z folderem `~/Documents/CMO` ani ze sklepem, a reguły CMO (strażnik, fazy, bramki) tu nie obowiązują. Rozmawiamy po polsku, konkretnie, z kosztami w zł i czasem w godzinach.

@AGENTS.md

## Idea marki

„Aktywnie narzekający”: Mateusz narzeka, ale najpierw sprawdza. Uważa, że przekaz mediów skrzywiają interesy ludzi, którzy go tworzą, a prawda zwykle leży pośrodku, bo każdy ma jakiś interes. Każdy wpis pokazuje kilka stron sprawy i to, kto na czym zyskuje.

## Jak wygląda wpis

Plik `src/content/wpisy/<adres-wpisu>.md`. Pola we frontmatterze (schemat w `src/content.config.ts`, ściąga w `szablony/wzor-wpisu.md`):

- `tytul`, `zajawka`, `data` (RRRR-MM-DD), `kategoria` (`polityka` | `polska` | `swiat` | `ai` | `kultura` | `showbiznes` | `sport`; `polska` i `swiat` to grupa Wydarzenia), `szkic` (true = ukryty na stronie)
- `skrot`: krótkie, chwytliwe hasło do listy „W skrócie” na stronie głównej (decyzja Mateusza z 9.12.2026). Do ok. 100 znaków, bez dwukropka, z faktu albo pytania z wpisu. Ma zaciekawić, ale nie przesądzać i nie obiecywać więcej, niż jest we wpisie. Piszesz je przy każdym nowym wpisie, a bez niego lista pokazuje tytuł.
- `interesy`: lista `{kto, mowi, zyskuje}`, od 2 do 5 stron
- `moj_interes`: jedno zdanie albo „brak”
- `zrodla`: lista `{tytul, wydawca, url}`
- `ktoZyskuje` (od 24.12.2026, gra „Kto zyskuje?”): `pytanie`, `opcje` (3–4), `poprawna` (numer opcji od 1), `wyjasnienie`, `fragment` (`co-sie-stalo` | `co-mowi-kazda-strona` | `mapa` | `zrodla`). Jedno pytanie o sprawdzalny fakt o interesach graczy, wynikający z treści wpisu i źródeł, bez oceny winy. Widżet stoi nad „W skrócie”. Każdy nowy wpis dostaje to pole od redaktora, a weryfikator je sprawdza. Wpis bez pola wygląda jak dotąd.
- opcjonalnie zdjęcie: `okladka` (`/media/zdjecia/<adres>.jpg`), `okladka_opis`, `okladka_autor`, `okladka_licencja`, `okladka_zrodlo` (adres strony zdjęcia); opcjonalnie `aktualizacja`
- SEO/GEO (opcjonalnie): `tytul_seo` (do 60 znaków), `opis_seo` (120–155 znaków), `w_skrocie` (2–4 fakty z datą albo liczbą, widoczne nad mapą interesów)

Treść ma trzy rozdziały: `## Co się stało`, `## Co mówi każda strona` i na końcu rozdział opinii z własnym tytułem (zasady niżej, w „Redakcja”). Tak od 23.11.2026. Starsze wpisy mają jeszcze `## Gdzie leży środek` i `## Moje narzekanie` i zostają bez zmian.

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
- `src/lib/rozdzialy.mjs`: wtyczka do procesora Markdown (Sätteri, domyślny w Astro 7), która opakowuje każdy rozdział `## …` w `<section data-rozdzial="…">`. Style wyróżniają `gdzie-lezy-srodek` (żółte tło, starsze wpisy). Ostatni rozdział z tytułem innym niż stałe dostaje klasę `rozdzial--opinia`: linię z boku, podpis „Opinia autora” i tytuł kursywą.
- `src/components/WSkrocie.astro`: lista „W skrócie” na stronie głównej, między czołówką a kolumnami działów. Do 10 ostatnich wpisów (bez czołówki i bez szkiców), każdy w jednej linii z myślnikiem: data, dział i hasło z pola `skrot` (a bez niego tytuł). Na komputerze w dwóch kolumnach.
- Działy i grupy (Wydarzenia → Polska, Świat) są w `src/ustawienia.ts`. Kolory działów: `--kat-<slug>` w `global.css`.
- Motywy: papier (domyślny), biały z żółtymi akcentami i ciemny, przełączane kółkami w nagłówku (`PrzelacznikMotywu.astro`, atrybut `data-theme` na `<html>`, wybór zapisany w `localStorage` na prośbę czytelnika). W białym motywie żółty jest tylko tłem i linią (`--akcent-tlo`), a tekst akcentu jest czarny (`--akcent`), bo żółty tekst na białym byłby nieczytelny.
- Reklamy: `REKLAMY` w `src/ustawienia.ts` (domyślnie wyłączone) i komponent `src/components/Reklama.astro`. Na telefonie zostaje jedna reklama w kolumnie, żeby nie stały dwie pod rząd. Etykieta nad reklamą to „Reklama” (AdSense dopuszcza tylko neutralne podpisy).
- Nie uruchamiaj `npx astro check`, bo próbuje doinstalować pakiet. Test to `npm run build`.

## Redakcja: codzienny rytm (od 23.11.2026)

- W dni robocze o 8:40 zadanie „Redakcja aktywnienarzekajacy.pl: tematy dnia” (`~/.claude/scheduled-tasks/redakcja-aktywnie-narzekajacy/SKILL.md`) przygotowuje po 1 temacie na każdy z 7 działów w `pomysly/RRRR-MM-DD-tematy.md`. Tabelę na górze pliku (Nr, Dział, Temat, Status, Wpis) czyta Miasteczko agentów (`~/Documents/Centrala/miasteczko`, budynek „Redakcja”), więc trzymaj jej format. Statusy: do akceptacji, przyjęty, szkic, opublikowany, odrzucony.
- Mateusz akceptuje tematy około 9:30. Wtedy piszesz szkice (`szkic: true`) i sprawdzasz każde zdanie ze źródłami. Publikujesz (`szkic: false`, commit tylko tych plików, push) wyłącznie po jego „publikuj” dla wskazanych wpisów.
- **Post na X** (od 2.12.2026): po publikacji, gdy wpis działa już na stronie, dla każdego wpisu uruchom `node narzedzia/post-na-x.mjs <adres-wpisu> --otworz` (otwiera gotowy post w Chrome, decyzja Mateusza z 2.12.2026) i podaj Mateuszowi treść posta z klikalnym linkiem „Otwórz i wyślij”. Wysyła Mateusz, sam nic nie publikujesz na X. Własny tekst (np. gdy zajawka się nie mieści) to drugi argument; bez nowych faktów i bez opowiadania się po stronie.
- **IndexNow** (od 9.12.2026): po publikacji, gdy wpis działa już na stronie, uruchom `node narzedzia/indexnow.mjs <adres-wpisu>...` (z `--sucho` tylko pokazuje, co wyśle). Zgłasza wpis i stronę główną Bingowi i innym wyszukiwarkom z IndexNow, wysyła tylko publiczne adresy i jawny klucz z `public/<klucz>.txt`. Nie zgłasza szkiców. Klucza nie zmieniaj ani nie usuwaj, bo wyszukiwarki sprawdzają go na żywo.
- **Rozdział opinii** (decyzja Mateusza z 23.11.2026, zastępuje „Gdzie leży środek” i „Moje narzekanie”, wzór: wpis `huang-wraca-do-nvidii-kto-zarobil`):
  - Tytuł: naturalne pytanie albo krótkie zdanie pod tę sprawę, takie, jakie zadałby czytelnik, np. „Szopka, żeby ktoś zarobił?”. Nigdy „Moje narzekanie”, „Opinia” ani „Komentarz”. Podpis „Opinia autora” strona dodaje sama.
  - Głos: pierwsza osoba (Mateusz), naturalnie, jak rozmowa przy stole. Krótkie zdania, pytania retoryczne, potocznie. Bez przekleństw, obelg i patosu, bez słów „narzekam” i „narzekanie”.
  - Początek: pierwsze podejrzenie (słowami Mateusza, jeśli je podał), potem uczciwy test: co za nim przemawia, a co przeciw. Jeśli fakty mu przeczą, piszesz to wprost.
  - Szkielet: 3–5 pytań pasujących do sprawy. Każde to pogrubione zdanie na początku akapitu, a po nim fakty, czego nie wiemy i ocena podpisana jako ocena („Moim zdaniem…”, „Stawiam na…”). Pytania do wyboru: Na kogo chce wyjść? Po co naprawdę to robi i kto na tym zarabia? Dlaczego teraz? Czy chodziło o to, żeby było głośno? Czy oburzenie drugiej strony ma sens? Czy to szopka dla publiczności? Jak to podały media? To ostatnie pytanie tylko z konkretnym przykładem, czyli cytatem do 15 słów z wydawcą z listy źródeł.
  - Domniemanie niewinności: nikogo z nazwiska nie oskarżasz o przestępstwo ani o ustawkę bez dowodu. Piszesz, co by podejrzenie potwierdziło albo osłabiło i gdzie czytelnik sam to sprawdzi.
  - Fakty i liczby w opinii też mają źródło („według 8-K”, „według AP”). Oceniasz motywy i reakcje na podstawie faktów, nie agitujesz za partią ani przeciw niej.
  - Koniec: 2–3 zdania o tym, co zostaje po odjęciu interesów, i na co patrzeć dalej.
- `moj_interes` piszesz tylko słowami Mateusza. Jeśli ich nie ma, pomijasz go.
- Pion redakcji: reporter → redaktor → weryfikator → seo-geo → redaktor → wydawca. Opis kolejności i lista kontrolna wydawcy są w `redakcja/README.md`, agenci w `.claude/agents/`. Każdy wpis przechodzi przez wszystkie kroki.

## Grafiki

- Wpis bez zdjęcia nie ma grafiki (decyzja Mateusza z 21.11.2026: żadnych generowanych okładek). Przy udostępnianiu dostaje domyślny obrazek strony `public/og-domyslny.png`.
- Na stronie głównej zdjęcie wpisu widać w czołówce, jako miniaturę w „Najnowszych” i w dużym rozmiarze nad pierwszym wpisem działu. Małe wersje WebP (240, 400 i 640 px) powstają same przy budowaniu (`src/pages/media/miniatury/`), więc do `public/media/zdjecia/` trafia tylko jeden plik 1280 px.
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
- `npm run komentarze` uruchamia lokalnie Pages Functions z bazą D1 na http://localhost:8788 (najpierw `npm run build`). Podgląd na 4321 przekazuje do niego `/api/*`. Hasło do testów jest w `.dev.vars` (poza repo).

## Gdzie co jest

- `src/ustawienia.ts`: nazwa, hasło, autor, zakładki
- `src/content/strony/o-mnie.md`: strona „O co chodzi”
- `.pages.yml`: panel edycji Pages CMS; pola muszą się zgadzać ze schematem w `src/content.config.ts`
- `INSTRUKCJA.md`: instrukcja dla Mateusza (domena, publikacja, dodawanie wpisów)
- **Gra „Kto zyskuje?”** (24.12.2026, Mateusz: zmiany funkcji strony dodawać bez jego akceptacji): odpowiedzi zlicza D1 przez `functions/api/glosy.ts` (tabele `glosy` i `glosy_ip` powstają same, w tej samej bazie co komentarze, bez ręcznej migracji). Limit po skrócie IP z tajnym kluczem, który znika po dobie. Wynik, serię i odznaki trzyma tylko `localStorage` czytelnika (`src/lib/gra.ts`). Widżet: `src/components/KtoZyskuje.astro`, licznik w rogu: `Wynik.astro`.
- **Plusy i minusy** (24.12.2026): pod komentarzami (sortowanie Najnowsze/Najlepsze) i „Zgadzam się / Nie zgadzam się” pod opinią (wynik po oddaniu głosu, poniżej 5 głosów komunikat o za małej liczbie). `functions/api/reakcje.ts`, tabele `reakcje` i `reakcje_ip` w tej samej D1, własny głos w `localStorage` (`src/lib/reakcje.ts`). Głosy nie dają punktów w grze. Pod całym wpisem nie ma licznika plusów (decyzja Mateusza).
- Komentarze (od 3.12.2026): `src/components/Komentarze.astro` (sekcja pod każdym opublikowanym wpisem, wstawiona w `src/layouts/Wpis.astro`), `functions/api/komentarze.ts` i `functions/api/moderacja.ts` (Cloudflare Pages Functions), wspólny kod w `serwer/komentarze.ts`, baza D1 pod nazwą `KOMENTARZE`, hasło moderacji w sekrecie `MODERACJA_HASLO`, kolejka na `/moderacja/`. Każdy komentarz czeka na zatwierdzenie przez Mateusza. Bez skryptów firm trzecich (decyzja z 3.12.2026). Turnstile od Cloudflare dokładamy dopiero wtedy, gdy boty zaleją kolejkę, i tylko po zgodzie Mateusza. Nie moderujesz komentarzy sam i nie prosisz o hasło. Test lokalny i kroki w Cloudflare są w `INSTRUKCJA.md` („Komentarze”).
