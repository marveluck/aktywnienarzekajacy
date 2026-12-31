---
tytul: "Claude po cichu sprawdzał komputery użytkowników. Walka z oszustami czy szpiegowanie klientów?"
zajawka: "Przez 13 dni aplikacja Claude zbierała dane o komputerach części użytkowników i nic im o tym nie mówiła. Jej pracownik przeprosił, a ja oddzielam to, co moduł potrafił, od tego, co wiadomo."
skrot: "Moduł potrafił zebrać 136 pól o komputerze, a użytkownik nic nie wiedział. Kogo szukał Claude?"
data: 2026-12-29
aktualizacja: 2026-12-31
aktualizacja_opis: "Dodałem pozew złożony 30 grudnia w Kalifornii przez dwóch użytkowników Claude'a."
kategoria: "ai"
szkic: false
okladka: "/media/zdjecia/claude-umber-finch-ukryty-modul.jpg"
okladka_opis: "Układ zabezpieczający TPM firmy Infineon na płycie głównej laptopa Lenovo. Zdjęcie ilustracyjne z 2023 roku."
okladka_autor: "Raimond Spekking"
okladka_licencja: "CC BY-SA 4.0"
okladka_zrodlo: "https://commons.wikimedia.org/wiki/File:Lenovo_N20_Chrome_-_motherboard_-_Infineon_SLB9655TT12-49890.jpg"
tytul_seo: "Umber Finch, czyli co Claude zbierał z komputerów"
opis_seo: "Ukryty moduł Umber Finch w aplikacji Claude zbierał dane o komputerach. Co potwierdził Anthropic, co znaleźli badacze i czego nadal nie wiadomo."
w_skrocie:
  - "Od 15 do 27 grudnia 2026 roku aplikacja Claude Desktop zbierała dane o komputerach mniej niż 10 proc. kont Free, Pro, Max i Ultra korzystających z tej aplikacji. Tak podaje Anthropic."
  - "Moduł Umber Finch opisał 25 grudnia projekt LiteLoaderCC. W teście offline na Windowsie wykonał 153 zapytania do systemu i zbudował raport z 136 polami."
  - "Anthropic podaje, że test miał wykrywać masowo zakładane i odsprzedawane konta, a czatów, dokumentów ani wpisywanego tekstu nie czytał."
  - "Test wyłączono. Nieaktywny kod usuwa wersja 20.3155.2 w domyślnym kanale aktualizacji, a zebrane dane firma kasuje, z wyjątkiem tych, które musi zachować z mocy prawa."
  - "30 grudnia 2026 roku dwóch użytkowników z Teksasu i Michigan pozwało Anthropic w sądzie federalnym w Kalifornii. To zarzuty, a sąd niczego jeszcze nie rozstrzygnął."
interesy:
  - kto: "Anthropic"
    gracze: ["Anthropic"]
    mowi: "Test miał wykrywać konta zakładane masowo i odsprzedawane. Kod był szerszy, niż wymagał test, i mógł dać dostęp do danych, których firma nie zebrała."
    zyskuje: "Może zyskać na blokowaniu handlu kontami, który omija jej zasady i blokady. Ryzykuje zaufaniem klientów."
  - kto: "LiteLoaderCC i WildVariable01, którzy nagłośnili sprawę"
    gracze: ["LiteLoaderCC", "WildVariable01"]
    mowi: "Pokazują, o co moduł potrafi zapytać. LiteLoaderCC zastrzega, że wynik testu offline nie jest tym, co Claude naprawdę wysłał."
    zyskuje: "Może zyskać rozgłos. LiteLoaderCC tworzy nieoficjalne wtyczki do Claude Desktop, a autorowi raportu zablokowano w grudniu kilka kont Claude'a (Gizmodo)."
  - kto: "Nadim Kobeissi i jego firma Symbolic Software"
    gracze: ["Nadim Kobeissi", "Symbolic Software"]
    mowi: "To oprogramowanie szpiegowskie, a w programie jest 185 różnych możliwości zbierania danych."
    zyskuje: "Może zyskać uwagę, bo jego firma zajmuje się między innymi audytami oprogramowania."
  - kto: "Użytkownicy z kontami osobistymi"
    gracze: ["Użytkownicy"]
    mowi: "Część ogłasza rezygnację z subskrypcji, bo nikt ich o teście nie uprzedził."
    zyskuje: "Może zyskać jawne zasady przy następnym teście, bo firma je obiecała. Na razie nie dostali sposobu, żeby sprawdzić, czy byli w grupie testowej."
  - kto: "Sprzedawcy kont i ich klienci z krajów bez dostępu do Claude'a"
    zyskuje: "Może zyskać spokój, przynajmniej na jakiś czas, bo test wyłączono, a badacze opisali publicznie, jak działał."
ktoZyskuje:
  pytanie: "Kto po analizie wersji na Maca napisał, że nie nazwałby modułu Umber Finch klasycznym oprogramowaniem szpiegowskim?"
  opcje:
    - "Nadim Kobeissi z Symbolic Software"
    - "Gergely Orosz, inżynier i autor"
    - "Patrick Wardle z fundacji Objective-See"
    - "Redakcja Niebezpiecznika"
  poprawna: 3
  wyjasnienie: "Patrick Wardle opisał to 28 grudnia i uznał tłumaczenie Anthropic za całkiem prawdopodobne. Zastrzegł, że mówi tylko o tym, co dało się sprawdzić na macOS, i że nadal chciałby wiedzieć, o które dane firma naprawdę poprosiła jego Maca."
  fragment: "co-mowi-kazda-strona"
zrodla:
  - tytul: "Hall Attorneys Announces Anthropic Claude Desktop Privacy Class Action"
    wydawca: "Hall Attorneys, kancelaria powodów"
    url: "https://www.hallattorneys.com/news/anthropic-class-action"
  - tytul: "Anthropic hit with class action lawsuit after Claude Desktop secretly scanned users' PCs"
    wydawca: "Notebookcheck"
    url: "https://www.notebookcheck.net/Anthropic-hit-with-class-action-lawsuit-after-Claude-Desktop-secretly-scanned-users-PCs.1492758.0.html"
  - tytul: "Removing a fraud prevention test from Claude"
    wydawca: "Anthropic (Claude Help Center)"
    url: "https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude"
  - tytul: "Przeprosiny Addy'ego Osmaniego (29 grudnia 2026)"
    wydawca: "Addy Osmani, X"
    url: "https://x.com/addyosmani/status/2137782466043654191"
  - tytul: "Odpowiedź Addy'ego Osmaniego w sprawie jego udziału (28 grudnia 2026)"
    wydawca: "Addy Osmani, X"
    url: "https://x.com/addyosmani/status/2137377593381032216"
  - tytul: "What Does Claude Actually See? (raport techniczny)"
    wydawca: "LiteLoaderCC, GitHub"
    url: "https://github.com/LiteLoaderCC/claude-risk-control-report/blob/main/README.en.md"
  - tytul: "Umber Finch, wnioski z analizy (po chińsku)"
    wydawca: "LiteLoaderCC, GitHub"
    url: "https://github.com/LiteLoaderCC/LiteloaderCC/blob/main/docs/device-check-umber-finch-conclusions.md"
  - tytul: "Wpis o module Umber Finch"
    wydawca: "WildVariable01, X"
    url: "https://x.com/WildVariable01/status/2137028909870858703"
  - tytul: "Wpis o module w Claude Desktop (29 grudnia 2026)"
    wydawca: "Niebezpiecznik, X"
    url: "https://x.com/niebezpiecznik/status/2137919696888348790"
  - tytul: "Umber Finch. Reverse engineering Claude Desktop's anti-fraud code on macOS"
    wydawca: "Patrick Wardle, Objective-See"
    url: "https://objective-see.org/blog/blog_0x8B.html"
  - tytul: "An Interactive Capability Map of Umber Finch, Claude's Spyware"
    wydawca: "Symbolic Software"
    url: "https://symbolic.software/blog/2026-12-29-umber-finch/"
  - tytul: "Claude users erupt over secret Anthropic tracking tool"
    wydawca: "Axios"
    url: "https://www.axios.com/2026/12/29/anthropic-backlash-claude-secret-tracking-tool"
  - tytul: "Anthropic removes Claude app system scanner after privacy backlash"
    wydawca: "BleepingComputer"
    url: "https://www.bleepingcomputer.com/news/security/anthropic-removes-claude-app-system-scanner-after-backlash/"
  - tytul: "Anthropic apologizes for secretly collecting Claude users' device data and says it's deleting it"
    wydawca: "The Decoder"
    url: "https://the-decoder.com/anthropic-apologizes-for-secretly-collecting-claude-users-device-data-and-says-its-deleting-it/"
  - tytul: "Hidden code in Claude Code secretly flagged Chinese users"
    wydawca: "The Decoder"
    url: "https://the-decoder.com/hidden-code-in-claude-code-secretly-flagged-chinese-users/"
  - tytul: "Anthropic Pulls Claude 'Spyware' That Scanned User Devices"
    wydawca: "MacRumors"
    url: "https://www.macrumors.com/2026/12/29/anthropic-removes-claude-spyware/"
  - tytul: "Anthropic Pulls Hidden Spyware-Like Module From Claude Desktop After Backlash"
    wydawca: "Gizmodo"
    url: "https://gizmodo.com/anthropic-pulls-hidden-spyware-module-from-claude-desktop-after-backlash-2000857174"
  - tytul: "Anthropic quietly shipped spyware inside Claude app and called it fraud prevention"
    wydawca: "Notebookcheck"
    url: "https://www.notebookcheck.net/Anthropic-faces-a-third-2026-privacy-nightmare-over-hidden-Claude-spyware.1491390.0.html"
  - tytul: "Anthropic backpedals frantically amid “spyware” outcry"
    wydawca: "The Stack"
    url: "https://www.thestack.technology/anthropic-backpedals-frantically-amid-spyware-outcry/"
  - tytul: "Claude Desktop: covert control over PCs reignites the debate on privacy and the GDPR"
    wydawca: "Il Sole 24 Ore"
    url: "https://en.ilsole24ore.com/art/claude-desktops-covert-pc-monitoring-reignites-the-debate-on-privacy-and-the-gdpr-AJgzHozC"
  - tytul: "Privacy Policy (wersja obowiązująca od 10 grudnia 2026)"
    wydawca: "Anthropic"
    url: "https://www.anthropic.com/legal/privacy"
  - tytul: "Anthropic (ANT), historia notowań"
    wydawca: "StockAnalysis"
    url: "https://stockanalysis.com/stocks/ant/history/"
---

> **Konflikt interesów:** wpis dotyczy firmy Anthropic i aplikacji Claude, a przygotował go Claude, model tej firmy. Tekst opiera się tylko na publicznych źródłach, które są wypisane na dole i które warto sprawdzić samemu.

## Co się stało

Od 15 do 27 grudnia 2026 roku aplikacja Claude Desktop firmy Anthropic zbierała dane o komputerach części użytkowników. Firma podaje, że test objął mniej niż 10 proc. kont Free, Pro, Max i Ultra korzystających z tej aplikacji. Nie objął kont Team i Enterprise, kont API ani Claude Code w terminalu. Użytkowników o nim nie uprzedzono (MacRumors).

Moduł nazywa się Umber Finch. 25 grudnia opisał go LiteLoaderCC, nieoficjalny projekt tworzący wtyczki do Claude Desktop, a potem sprawę nagłośnił na X programista o pseudonimie WildVariable01. Program był w aplikacji zaszyfrowany, a klucz do niego przysyłał serwer Anthropic. Dało się go więc uruchomić zdalnie, bez aktualizacji aplikacji (Axios).

W teście offline na Windowsie moduł wykonał 153 zapytania do systemu i zbudował raport z 136 polami. Są wśród nich identyfikatory sprzętu, nazwa użytkownika, stan antywirusa, otwarte porty, lista załadowanych bibliotek i zmiany w pliku hosts. Osobna część liczyła przez pięć sekund naciśnięcia klawiszy i ruchy myszy w oknie Claude'a, ale nie zapisywała, co ktoś pisze.

Autorzy raportu zastrzegają, że ich wynik pokazuje, o co moduł potrafi zapytać, a nie to, co Claude naprawdę wysłał. W prawdziwym połączeniu, które przechwycili 25 grudnia, serwer przysłał listę 26 kontroli, a aplikacja odesłała 20 pól i zaszyfrowany pakiet. Co było w tym pakiecie, badacze nie wiedzą.

Anthropic opublikował własną listę zebranych danych. Są na niej identyfikatory komputera, numery seryjne i klucze publiczne z układu TPM, procesor, pamięć, karta graficzna i dysk. Dalej idą wersja systemu, stan szyfrowania i antywirusa, użycie VPN albo proxy, strefa czasowa, język i kraj. Firma sprawdzała też, czy komputer jest obsługiwany zdalnie, czy zarządza nim pracodawca albo szkoła i czy są na nim określone narzędzia, na przykład do maskowania urządzenia.

Identyfikatory były według firmy skracane do nieczytelnego kodu jeszcze na komputerze, z wyjątkiem klucza utworzonego przez samą aplikację, który skracano przed zapisaniem. Podobny kod był w aplikacjach na iOS i Androida. Też go wyłączono, a zebrane tak dane firma usuwa.

27 grudnia Addy Osmani, który w Anthropic pracuje nad Claude Code, potwierdził test i jego wyłączenie. Dzień później LiteLoaderCC sprawdził wersję 20.3155.2 i nie znalazł w niej modułu. 29 grudnia Osmani przeprosił na X. W oficjalnym tekście firmy przeprosin nie ma, a prezes Dario Amodei do tego dnia nie zabrał głosu (MacRumors).

**Aktualizacja z 31 grudnia.** 30 grudnia Ryan Boswell z Teksasu i James Downey z Michigan złożyli pozew przeciw Anthropic w sądzie federalnym dla Północnego Dystryktu Kalifornii. Chcą, żeby objął też innych użytkowników, ale sąd na razie nie uznał go za zbiorowy. Liczący 56 stron pozew zawiera 11 zarzutów, między innymi naruszenie prywatności i nieuprawniony dostęp do komputera (Hall Attorneys, Notebookcheck).

## Co mówi każda strona

**Anthropic** pisze, że w ostatnich miesiącach wzrosła liczba nadużyć. Chodzi o konta zakładane masowo i odsprzedawane ludziom zablokowanym albo z krajów, w których usługa nie działa. Firma przyznaje, że kod „był szerszy, niż wymagał test” (tłum. red.) i mógł dać dostęp do danych, których nie zebrała. Podkreśla, że nie czytała czatów, dokumentów ani wpisywanego tekstu, a następne testy obiecuje prowadzić bardziej jawnie.

**Addy Osmani** napisał na X, że sprawdzanie urządzeń powinno być o wiele bardziej przejrzyste. „To było zupełnie nie w porządku, niezależnie od naszych powodów” (tłum. red.). Dzień wcześniej zaznaczył, że sam nie brał udziału w tej zmianie i naciskał na jej wyłączenie, gdy tylko się o niej dowiedział.

**Nadim Kobeissi**, kryptograf z Symbolic Software, nazywa moduł oprogramowaniem szpiegowskim. Dziwi go też obrona, że nie czytano czatów, bo czaty to akurat jedyne, co firmie wydaje się wolno czytać, w przeciwieństwie do szczegółów komputera (Gizmodo). Jego firma opublikowała mapę 185 możliwości programu na Windowsie, macOS i Linuksie. Inżynier **Gergely Orosz** nazwał to oprogramowaniem szpiegowskim i przekroczeniem granicy, a aplikację odinstalował (The Stack).

**Patrick Wardle** z fundacji Objective-See nie nazwałby tego klasycznym oprogramowaniem szpiegowskim. Zastrzega, że mówi o tym, co dało się sprawdzić na Macu, bo głównej części programu nie odszyfrował. Tłumaczenie firmy uważa za całkiem prawdopodobne, bo ten sam klucz na stu różnych kontach byłby dobrym tropem. Chciałby jednak wiedzieć, o które dane Anthropic naprawdę poprosił jego komputer.

**Powodowie** twierdzą, że aplikacja pytała o zgodę na sprawdzenie serwer Anthropic, a nie klienta. Domagają się odszkodowania i osobnej zgody przed każdą taką kontrolą. Pozew przyznaje jednak, że sama instalacja nie dowodzi, że ich komputery sprawdzono, a pokazać to mają dane firmy. Do 31 grudnia Notebookcheck nie znalazł publicznej odpowiedzi Anthropic na pozew. Kancelaria, która go opisuje, reprezentuje powodów i szuka kolejnych użytkowników, więc też ma w tym interes.

**Niebezpiecznik** pisze, że „obie strony mają swoje racje”. Taka technika dobrze wykrywa nadużycia i korzystają z niej na przykład banki, ale mocno narusza prywatność. Serwis dodaje, że nie wiadomo, czy przeprowadzono ocenę skutków dla ochrony danych, o której mówi RODO.

## Szukali oszustów, a zajrzeli klientom?

Moje pierwsze podejrzenie jest proste. Firma, która buduje markę na bezpieczeństwie, zrobiła coś po cichu, a przeprosiny przyszły dopiero, gdy ktoś ją złapał. Sprawdzam, ile z tego się broni.

**Czy to było szpiegowanie?** Zależy, co kto ma na myśli. Dowodu, że moduł czytał rozmowy albo zapisywał hasła, nie ma, i mówią to także ludzie, którzy go rozebrali na części. Jest za to dowód, że ludzie mieli w komputerach zaszyfrowany program, o którym nikt im nie powiedział. Jedni eksperci mówią o szpiegowaniu, inni nie, i to spór o definicję. Moim zdaniem ważniejsze jest to, że nikt nie zapytał o zgodę ani nawet nie uprzedził.

**Po co to robili i kto na tym zarabia?** Powód brzmi sensownie. Kto handluje kontami, ten zarabia na cudzej usłudze i omija blokady, a firma traci i pieniądze, i kontrolę. Tylko że to jest interes Anthropic, a nie mój. Skoro cel był uczciwy, można było napisać jedno zdanie w aplikacji.

Ktoś powie, że wtedy oszuści by się dowiedzieli. W kodzie była nawet uwaga, że opisywanie tych kontroli to poradnik dla oszustów (Objective-See). Coś w tym jest, ale banki też sprawdzają urządzenia i da się o tym uprzedzić bez zdradzania szczegółów. Stawiam na to, że ktoś uznał ciszę za wygodniejszą.

**Czy było o tym w regulaminie?** Trochę. Polityka prywatności z 10 grudnia mówi o identyfikatorach urządzenia i o zapobieganiu oszustwom. Axios zwraca jednak uwagę, że samych tych kontroli najwyraźniej nie ujawnia, i nie znalazł sposobu, żeby z nich zrezygnować. Ekspert „Il Sole 24 Ore” przypomina, że RODO wymaga przejrzystości i zbierania tylko tego, co niezbędne. A tu firma sama przyznaje, że kod był za szeroki.

**Dlaczego przeprosiny przyszły akurat teraz?** Raport wyszedł 25 grudnia, a testu nie ma od 27 grudnia. Nie wiem, czy bez raportu też by się skończył. Osmani pisał najpierw, że firma powie więcej, jeśli włączy to na stałe. Lista danych pojawiła się dopiero po awanturze i firma nie nazywa jej pełną.

To też nie pierwszy raz. Na początku lipca Anthropic wycofał z Claude Code ukryte sprawdzanie, czy użytkownik łączy się z Chin (The Decoder). W kwietniu konsultant Alexander Hanff zarzucił aplikacji na Maca, że zapisuje pliki uprawnień dla przeglądarek, których użytkownik nie ma, i sprawa skończyła się formalną skargą na Malcie (Notebookcheck). Raz to wpadka. Trzy sprawy o prywatność w jednym roku wyglądają mi już na nawyk.

**Czy druga strona jest bez interesu?** Nie do końca. LiteLoaderCC przerabia aplikację Claude i ma wtyczkę do badania takich kontroli. W raporcie wprost zastanawia się, czy moduł by go rozpoznał, a jego autorowi wcześniej w grudniu zablokowano kilka kont Claude'a (Gizmodo). To nie unieważnia ustaleń, bo pliki i skrypt do sprawdzenia są publiczne, a usunięcie modułu potwierdził też Axios. Warto po prostu wiedzieć, kto znalazł i dlaczego szukał.

**Jak to podały media?** BleepingComputer napisał, że moduł „scanned systems for more than 120 data points”, czyli że przeskanował systemy pod kątem ponad 120 danych. Ta liczba pochodzi z testu offline, a raport każe oddzielać to, co kod potrafi, od tego, co wysłał. Dalej ten sam artykuł uczciwie podaje, że w prawdziwym połączeniu poszło 20 pól i zaszyfrowany pakiet. Niebezpiecznik użył ostrożniejszego „mogły zebrać”, ale 136 pól przypisał też aplikacji mobilnej, a ta liczba pochodzi z testu na Windowsie.

Nie tłumaczy to jednak firmy. Na jej liście nie ma ani słowa o liczeniu klawiszy i ruchów myszy, choć badacze znaleźli je w kodzie. Czy te liczby trafiły na serwer, nie wiadomo i to powinien wyjaśnić Anthropic.

**Czy ktoś na tym stracił na giełdzie?** Akcje Anthropic spadły 28 grudnia o 1,84 proc., a 29 grudnia o 2,48 proc., do 150,34 USD. Bywało gorzej, bo 7 grudnia spadły o ponad 8 proc., i nie wiem, jaka część tych spadków wynika z tej sprawy. O skoku kursu o prawie 16 proc. w dniu pogłosek o szyfrowaniu pisałem [miesiąc temu](/wpisy/anthropic-szyfrowanie-przelom-czy-kurs/).

Po odjęciu interesów zostaje firma, która miała prawdziwy problem z oszustami i rozwiązała go kosztem zaufania uczciwych. Kto używa Claude'a na komputerze, niech sprawdzi, czy ma wersję co najmniej 20.3155.2 (w domyślnym kanale aktualizacji, dla innych kanałów numery podaje Anthropic). Ja patrzę na cztery rzeczy. Co z pozwem zrobi sąd, czy firma powie, co naprawdę zebrała, czy odezwie się któryś urząd ochrony danych i czy następny test zapowie, zanim ktoś go znajdzie.
