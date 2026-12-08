# Instrukcja: aktywnienarzekajacy.pl

Koszty: domena w OVHcloud kosztuje ok. 8,60–20,50 zł brutto za pierwszy rok, zależnie od promocji, a od drugiego roku **72,56 zł brutto rocznie**. Hosting (Cloudflare Pages), repozytorium (GitHub) i panel edycji (Pages CMS) są darmowe.

Czas: kroki 1–4 robisz raz, łącznie ok. 1,5–2 h. Potem dodanie wpisu w panelu zajmuje ok. 5 minut plus czas na pisanie.

| Krok | Kto | Czas |
|---|---|---|
| 1. Kup domenę w OVHcloud | Ty | 20 min |
| 2. Konto GitHub i wrzucenie kodu | Ty zakładasz konto i logujesz się, ja wrzucam kod | 15 min |
| 3. Publikacja na Cloudflare Pages | Ty, według instrukcji | 30–45 min |
| 4. Podpięcie domeny | Ty, według instrukcji | 15 min + do 24 h czekania |
| 5. Pierwszy wpis w panelu | Ty | 15–30 min |

---

## Co gdzie jest

| Co | Gdzie |
|---|---|
| Wpisy (jeden plik to jeden wpis) | `src/content/wpisy/` |
| Strona „O co chodzi” | `src/content/strony/o-mnie.md` |
| Polityka prywatności (część o reklamach pokazuje się sama po ich włączeniu) | `src/content/strony/polityka-prywatnosci.md` i `polityka-prywatnosci-reklamy.md` |
| Nazwa, hasło, działy i ich opisy, reklamy | `src/ustawienia.ts` |
| Kolory strony (papier, biały, ciemny) i działów | `src/styles/global.css` |
| Ściąga z układem wpisu | `szablony/wzor-wpisu.md` |
| Zdjęcia do wpisów (wolne licencje) | `public/media/zdjecia/` |
| Konfiguracja panelu edycji | `.pages.yml` |

Wpis `wzor-tak-wyglada-wpis.md` to przykład. Ma ustawiony szkic, więc widać go tylko na Twoim komputerze. Możesz go usunąć, kiedy już nie będzie potrzebny.

---

## Podgląd na komputerze

W Terminalu:

```bash
cd ~/Documents/aktywnienarzekajacy && npm run dev
```

Potem otwórz http://localhost:4321. Szkice widać tylko tutaj. Podgląd zatrzymujesz komendą:

```bash
cd ~/Documents/aktywnienarzekajacy && npx astro dev stop
```

---

## 1. Kup domenę w OVHcloud

1. Wejdź na https://www.ovhcloud.com/pl/domains/ i wpisz `aktywnienarzekajacy.pl`.
2. Dodaj domenę do koszyka na 1 rok. Nie dokupuj płatnych dodatków, bo hosting i DNS zapewni Cloudflare.
3. Załóż konto OVH: e-mail i hasło wpisujesz sam.
4. Jako właściciela domeny wpisz siebie jako **osobę prywatną**. Rejestr .pl (NASK) nie publikuje w WHOIS danych osób fizycznych. Firmę możesz podpiąć później, jeśli pojawią się przychody z reklam. To pytanie do księgowej.
5. Zapłać i potwierdź e-maile od OVH, jeśli przyjdą.
6. W panelu OVH (Web Cloud → Domeny → aktywnienarzekajacy.pl) sprawdź, czy domena odnawia się automatycznie. Jeśli wygaśnie, ktoś inny może ją przejąć.

Serwerów DNS jeszcze nie zmieniaj. To robisz w kroku 4.

---

## 2. GitHub: tu będą pliki strony

1. Jeśli nie masz konta, załóż je na https://github.com/signup.
2. Resztę zrobię ja: zainstaluję narzędzie `gh` przez Homebrew, a Ty raz zalogujesz się nim w przeglądarce. Potem założę **prywatne** repozytorium `aktywnienarzekajacy` i wrzucę do niego kod. Zrobię to dopiero po Twoim „tak”.

---

## 3. Publikacja na Cloudflare Pages

1. Załóż konto na https://dash.cloudflare.com/sign-up.
2. W menu po lewej wybierz **Workers & Pages**, potem **Create application**. Wybierz **Pages** (nie Workers), a dalej **Connect to Git** → **GitHub**. Cloudflare domyślnie podsuwa Workers: jeśli widzisz formularz z „Deploy command: npx wrangler deploy”, to jesteś w złym miejscu. Wróć i poszukaj na dole strony linku do Pages (np. „Looking to deploy Pages? Get started”).
3. Na GitHubie przy instalacji aplikacji Cloudflare wybierz **Only select repositories** → `aktywnienarzekajacy` i kliknij **Install & Authorize**. Potem wybierz repozytorium i **Begin setup**. Gałąź produkcyjna: `main`.
4. Ustawienia budowania:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
5. Kliknij **Save and Deploy**. Po 1–2 minutach strona działa pod adresem `aktywnienarzekajacy.pages.dev` albo podobnym.

Od tej chwili każda zmiana w repozytorium, z panelu albo od Claude'a, sama przebudowuje stronę w ok. 1–2 minuty.

---

## 4. Podpięcie domeny

1. W Cloudflare kliknij **Add a domain** (albo **Add a site**), wybierz **Connect a domain** (nie Transfer ani Buy), wpisz `aktywnienarzekajacy.pl` i wybierz plan **Free**. Rekordy DNS, które Cloudflare znajdzie w OVH, zostaw.
2. Cloudflare pokaże 2 serwery nazw, np. `xxx.ns.cloudflare.com` i `yyy.ns.cloudflare.com`.
3. **Najpierw wyłącz DNSSEC w OVH.** W panelu OVH: Domeny → aktywnienarzekajacy.pl → zakładka **DNSSEC** (albo przełącznik przy „DNSSEC” w ogólnych informacjach) → wyłącz. Jeśli zostanie włączony, po zmianie serwerów domena przestanie działać. Możesz go potem włączyć z powrotem w Cloudflare.
4. W panelu OVH przejdź do Domeny → aktywnienarzekajacy.pl → **Serwery DNS** → **Zmień serwery DNS**. Wpisz oba serwery z Cloudflare zamiast serwerów OVH i zapisz.
5. Poczekaj, aż Cloudflare potwierdzi, że domena jest aktywna. Zwykle trwa to kilka godzin, czasem do 24 h. Dostaniesz e-mail.
6. Wróć do Workers & Pages, otwórz projekt i przejdź do **Custom domains** → **Set up a custom domain**. Dodaj `aktywnienarzekajacy.pl`, a potem jeszcze `www.aktywnienarzekajacy.pl`. Jeśli Cloudflare zgłosi, że rekord już istnieje (to resztki parkingu z OVH), zgódź się go zastąpić. Certyfikat SSL (kłódka) włączy się automatycznie. Jeśli adres z `www` pokazuje błąd 521, usuń w Cloudflare (domena → DNS → Records) stary rekord A `www` → `213.186.33.5` i kliknij Retry przy `www` w Custom domains. Rekordów MX i SPF (poczta) nie ruszaj.

---

## 5. Dodawanie i edycja wpisów w panelu (na co dzień)

Panel działa w przeglądarce, także na telefonie.

**Pierwsze logowanie (raz):**
1. Wejdź na https://app.pagescms.org i zaloguj się kontem GitHub.
2. Zainstaluj aplikację Pages CMS na GitHubie i daj jej dostęp **tylko** do repozytorium `aktywnienarzekajacy`.
3. Otwórz repozytorium. W menu po lewej zobaczysz **Wpisy** i **O co chodzi (strona)**.

**Nowy wpis:**
1. Wejdź w **Wpisy** i dodaj nowy wpis.
2. Nazwa pliku to adres wpisu: małe litery, bez polskich znaków, słowa połączone myślnikami. Na przykład `kto-zarabia-na-strachu-przed-ai` daje adres `aktywnienarzekajacy.pl/wpisy/kto-zarabia-na-strachu-przed-ai/`.
3. Wypełnij pola:
   - **Tytuł**
   - **Zajawka**: 1–2 zdania
   - **Data publikacji**
   - **Zakładka**: Polityka, Wydarzenia: Polska, Wydarzenia: Świat, AI, Kultura, Showbiznes albo Sport
   - **Kto na czym zyskuje**: dodaj 2–5 stron sprawy
   - **Treść**
   - **Mój interes w tej sprawie**
   - **Źródła**
   - **Obrazek u góry** (opcjonalnie): tylko zdjęcie na wolnej licencji (Wikimedia Commons, Openverse: CC0, CC BY, CC BY-SA), z autorem, licencją i adresem strony zdjęcia. Wpis bez zdjęcia nie ma grafiki.
4. Treść pisz w trzech rozdziałach (jako „Nagłówek 2”): *Co się stało*, *Co mówi każda strona* i na końcu Twoja opinia pod własnym tytułem, najlepiej pytaniem, które czytelnik sam by zadał, np. *Szopka, żeby ktoś zarobił?*. Pierwsze dwa nagłówki wpisuj dokładnie tak. Strona je ponumeruje, a ostatni rozdział podpisze „Opinia autora”. W opinii pytaj, na kogo ktoś chce wyjść, po co to robi i kto zarabia, dlaczego teraz, czy oburzenie ma sens. Nikogo nie oskarżaj bez dowodu.
5. Zostaw zaznaczone pole **Szkic** i kliknij **Zapisz**. Wpis jest zapisany, ale nikt go jeszcze nie widzi.
6. Gdy tekst jest gotowy, odznacz **Szkic** i zapisz ponownie. Po 1–2 minutach wpis jest na stronie.

**Poprawka wpisu:** otwórz wpis w panelu, popraw i zapisz. Jeśli zmieniasz coś merytorycznie w opublikowanym tekście, ustaw **Datę aktualizacji**, żeby czytelnik ją widział.

**Schowanie wpisu:** zaznacz **Szkic** i zapisz. Wpis zniknie ze strony, ale nie zostanie skasowany.

**Cofnięcie zmiany:** każde zapisanie tworzy wersję w GitHubie (zakładka *Commits* w repozytorium), więc każdą zmianę da się cofnąć.

---

## Wpis jako plik, bez panelu

1. Skopiuj `szablony/wzor-wpisu.md` do `src/content/wpisy/` i nadaj kopii nazwę jak adres wpisu.
2. Edytuj plik w edytorze tekstu. Zwykły TextEdit zamienia cudzysłowy `"` na „ ”, co psuje plik, więc lepiej użyj darmowego VS Code.
3. Sprawdź wpis na http://localhost:4321.
4. Poproś Claude'a: „opublikuj wpis” (zrobi commit i push).

## Pisanie z pomocą Claude'a

Otwórz Claude Code w folderze `~/Documents/aktywnienarzekajacy` i napisz na przykład: „Przygotuj szkic wpisu o X: strony sprawy, kto na czym zyskuje, źródła”. Claude zna zasady z `CLAUDE.md`, czyli źródła, kilka stron sprawy i opinię osobno. **Źródła i tak sprawdzaj sam przed publikacją.**

---

## Pogoda (/pogoda/)

- **Komentarz i „Portale kontra modele”:** panel Pages CMS, zakładka „Pogoda”. Puste pola nie są widoczne. Komentarz ma własny tytuł (pytanie albo krótkie zdanie) i datę; liczby w nim są z dnia, którego dotyczy, więc przy nowej sytuacji pogodowej trzeba go odświeżyć (Claude może to zrobić na prośbę).
- **Niebo w tle karty i „W skrócie”:** liczą się same. W dzień błękit i słońce, w nocy gwiazdy i księżyc w prawdziwej fazie (według pory dnia w danym mieście u czytelnika). Chmury, deszcz i śnieg są z prognozy na ten dzień. Kto ma w systemie ograniczenie ruchu, dostaje niebo bez animacji.
- **Skąd dane (od 8.12.2026):** otwarte dane ECMWF na licencji CC BY 4.0, czyli 51 wariantów modelu IFS na 15 dni. Licencja pozwala na użycie komercyjne, więc pogoda zostaje także przy reklamach. Warunek: podpis ECMWF na dole /pogoda/ i w `/pogoda/dane.json`. Nie usuwaj go. Sekcji „Dalsze tygodnie” już nie ma, bo prognozy na 46 dni w darmowych danych ECMWF nie ma.
- **Odświeżanie:** codziennie o 9:15 (latem o 10:15) zadanie „Pogoda: codzienne odświeżanie” w GitHub Actions uruchamia `narzedzia/pogoda-ecmwf.py`. Skrypt pobiera z ECMWF ok. 5 GB, zostawia tylko punkty 10 miast i zapisuje:
  - `src/dane/pogoda-prognoza.json`: prognozę;
  - `src/dane/pogoda-pomiary.json`: co wyszło w minionych dobach;
  - `src/dane/pogoda-zapisy.json`: zapis do rozliczenia, dopisuje go `narzedzia/pogoda-zapisz.mjs`.

  Potem zadanie robi commit i push, a Cloudflare buduje stronę z nowymi danymi. Strona przy budowaniu niczego nie pobiera. Zadanie trwa ok. 2–6 minut i kosztuje 0 zł.
- **Rozliczenie** porównuje zapisane prognozy z najwyższą temperaturą doby z pierwszych godzin kolejnych przebiegów ECMWF. Liczy się od 8.12.2026. Starsze zapisy z Open-Meteo są tylko w historii gita. ECMWF trzyma pliki ok. 3 dni, więc gdy zadanie stoi dłużej, w pomiarach zostaje dziura.
- **Ręcznie na komputerze** (rzadko potrzebne):
  - `python3 -m venv ~/.venv-pogoda`
  - `~/.venv-pogoda/bin/pip install -r narzedzia/pogoda-wymagania.txt`
  - `~/.venv-pogoda/bin/python narzedzia/pogoda-ecmwf.py`
  - `node narzedzia/pogoda-zapisz.mjs`

  Potem commit i push plików `src/dane/pogoda-*.json`.
- **Przed własnym pushem z komputera** pobierz zmiany: `git pull --rebase`.
- **Wyłączenie:** GitHub → Actions → „Pogoda: codzienne odświeżanie” → „Disable workflow”. Strona zostanie, a po 36 godzinach pokaże ostrzeżenie o starych danych. Całą podstronę wyłącza `POGODA_WLACZONA = false` w `src/ustawienia.ts`. Wtedy zadanie też niczego nie pobiera.
- **Uruchomienie ręczne:** w tym samym miejscu przycisk „Run workflow”.

## Komentarze

Pod każdym opublikowanym wpisem jest sekcja „Komentarze”. Czytelnik nie zakłada konta i nie podaje e-maila, tylko podpis i treść. Komentarz nie pojawia się od razu. Najpierw trafia do kolejki, którą przeglądasz na stronie **aktywnienarzekajacy.pl/moderacja/** (Google jej nie indeksuje). Koszt 0 zł w darmowym planie Cloudflare.

- **Moderacja:** wejdź na /moderacja/ i wpisz hasło moderacji. Przy każdym komentarzu wybierasz „Publikuj”, „Odrzuć” albo „Spam”. Opublikowany komentarz widać pod wpisem najpóźniej po minucie. Pod komentarzem możesz dopisać „Odpowiedź autora”. Odrzucone komentarze i spam znikają same po 30 dniach. Opublikowany możesz ukryć w zakładce „Opublikowane”.
- **Powiadomień e-mailem nie ma.** Zaglądaj na /moderacja/ np. raz dziennie. Liczba przy „Do sprawdzenia” mówi, ile czeka.
- **Ochrona przed spamem:** ukryte pole-pułapka, odrzucenie formularza wysłanego w mniej niż 3 sekundy, najwyżej 5 komentarzy na godzinę z jednego adresu IP (w bazie jest tylko skrót IP, kasowany po 30 dniach), komentarz z więcej niż dwoma linkami od razu trafia do spamu.
- **Prośba o usunięcie komentarza** przychodzi na kontakt@. Znajdź komentarz na /moderacja/ w „Opublikowanych”, kliknij „Ukryj”, potem w „Odrzuconych” „Usuń na zawsze”.

### Uruchomienie na Cloudflare (raz, przed pierwszą publikacją komentarzy)

Zrób to **przed** wysłaniem zmian z komentarzami na GitHuba. Bez tych kroków strona działa, ale pod wpisami jest komunikat, że komentarze nie działają.

1. Cloudflare → **Storage & databases → D1 SQL database → Create database**. Nazwa `komentarze`, lokalizacja „Western Europe” (Europa Zachodnia).
2. **Workers & Pages → aktywnienarzekajacy → Settings → Bindings → Add → D1 database.** Nazwa zmiennej `KOMENTARZE` (wielkimi literami), baza `komentarze`. Zapisz.
3. W tym samym projekcie **Settings → Variables and Secrets → Add**. Typ **Secret**, nazwa `MODERACJA_HASLO`, wartość to długie hasło (co najmniej 20 znaków, najlepiej wygenerowane przez menedżer haseł). Zapisz je w menedżerze haseł. Nikomu go nie wysyłaj, także Claude'owi.
4. Dopiero teraz commit i push. Tabela w bazie zakłada się sama przy pierwszym komentarzu.

Zmiana hasła to ten sam krok 3 i ponowne wdrożenie (Deployments → „Retry deployment” przy ostatnim).

### Test komentarzy na komputerze

1. `npm run build`
2. `npm run komentarze` (lokalny Cloudflare z bazą na http://localhost:8788; baza leży w folderze `.wrangler/`, poza GitHubem)
3. `npm run dev` i wpis na http://localhost:4321. Podgląd przekazuje komentarze do serwera z punktu 2.

Hasło moderacji do testów jest w pliku `.dev.vars` (tylko na tym komputerze, poza GitHubem). Komentarze widać tylko pod opublikowanymi wpisami, pod szkicami nie.

## Reklamy (AdSense)

Decyzja z 7.12.2026: reklamy włączamy, bo strona służy też do nauki podpinania usług i utrzymania. Kod jest gotowy i działa w dwóch etapach, sterowanych blokiem `REKLAMY` w `src/ustawienia.ts`.

**Etap 1, weryfikacja.** Po założeniu konta AdSense wpisujesz identyfikator wydawcy (`ca-pub-…`) w `klient`, a `wlaczone` zostaje `false`. Strona dostaje wtedy tylko znacznik `<meta name="google-adsense-account">` i plik `/ads.txt`. Czytelnik nie widzi żadnej zmiany i nie ładuje się żaden skrypt Google, a pogoda zostaje. W AdSense wybierasz weryfikację „Metatag”, klikasz „Weryfikuj” i „Poproś o sprawdzenie”. Sprawdzenie trwa zwykle od kilku dni do 2–4 tygodni.

**Etap 2, reklamy.** Po zatwierdzeniu strony, opublikowaniu komunikatu o zgodach (Prywatność i wiadomości → Europejskie przepisy, z przyciskiem „Nie wyrażam zgody”) i utworzeniu jednostek reklamowych wpisujesz ich identyfikatory w `sloty` i ustawiasz `wlaczone: true`. Wtedy:

- ładuje się skrypt AdSense, a z nim okno zgód Google;
- reklamy pojawiają się w trzech rodzajach miejsc, najwyżej dwie na stronie. Na komputerze jest reklama w kolumnie bocznej (tylko prostokąt 300 × 250 albo 336 × 280) i pasek poziomy: pod wpisem, pod działami na stronie głównej albo po czwartym wpisie na liście działu. Na telefonie i tablecie we wpisie reklama w tekście stoi przed trzecim rozdziałem, a pasek pod wpisem;
- w polityce prywatności pojawia się rozdział „Reklamy Google” (`src/content/strony/polityka-prywatnosci-reklamy.md`);
- w stopce pojawia się link „Ustawienia prywatności” (otwiera okno zgód) i zdanie „Reklamy dobiera Google, nie redakcja.”;
- podstrona `/pogoda/` zostaje, bo od 8.12.2026 korzysta z danych ECMWF, które wolno używać komercyjnie.

W AdSense zostaw wyłączone „Reklamy automatyczne”, bo inaczej Google sam dokłada reklamy (także pełnoekranowe) poza miejscami z projektu. Ramki „Tu będzie reklama” zobaczysz na swoim komputerze (`npm run dev`) po ustawieniu `podgladLokalnie: true`. Miejsce bez identyfikatora zostaje puste, więc możesz zacząć od jednej reklamy.

**Podatki:** przychód z AdSense przy JDG z VAT to usługa dla Google Ireland, więc w grę wchodzą m.in. VAT-UE i miejsce świadczenia usługi. Typ konta (osoba prywatna albo firma) i rozliczenie ustal z księgową, najlepiej przed pierwszą wypłatą.
