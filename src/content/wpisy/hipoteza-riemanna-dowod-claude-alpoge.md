---
tytul: "Pracownik Anthropic ogłasza dowód hipotezy Riemanna. Czy kompilacja kodu wystarczy?"
zajawka: "Levent Alpöge z Anthropic twierdzi, że z Claude'em znalazł dowód hipotezy Riemanna, i pokazał tylko kod w Lean. Kod się kompiluje, ale czy to już przyjęty dowód?"
data: 2026-11-21
kategoria: ai
okladka: "/media/zdjecia/hipoteza-riemanna-dowod-claude-alpoge.jpg"
okladka_opis: "Bernhard Riemann, matematyk, autor hipotezy z 1859 roku. Portret z 1863 roku."
okladka_autor: "autor nieznany"
okladka_licencja: "domena publiczna"
okladka_zrodlo: "https://commons.wikimedia.org/w/index.php?curid=27383"
szkic: false
tytul_seo: "Hipoteza Riemanna: pracownik Anthropic ogłasza dowód"
opis_seo: "Hipoteza Riemanna: Levent Alpöge z Anthropic twierdzi, że z Claude'em znalazł dowód. Kod w Lean się kompiluje. Co sprawdzono, a co nie? Strony i źródła."
w_skrocie:
  - "20 listopada 2026 roku Levent Alpöge, matematyk zatrudniony w Anthropic, opublikował notkę, w której pisze: „Wierzę, że razem z Claude'em odkryłem dowód hipotezy Riemanna” (tłum. red.)."
  - "Ogłoszonego dowodu nie ma w formie czytelnego artykułu. Alpöge udostępnił go jako archiwum kodu w Lean, w którym serwis Fello AI naliczył 175 187 plików i 17,4 mln wierszy."
  - "Według Fello AI wieczorem 20 listopada 2026 roku Andrew Sutherland z MIT i inni niezależnie skompilowali kod, ale 21 listopada o 10:30 UTC nie był jeszcze zakończony przebieg komparatora, czyli kontroli, czy kod nie zmienia znaczenia symboli w twierdzeniu."
  - "Instytut Matematyczny Claya, który za dowód hipotezy Riemanna wyznaczył nagrodę 1 mln dolarów, nadal wymienia ją jako nierozwiązaną."
interesy:
  - kto: "Levent Alpöge, matematyk Anthropic"
    gracze: ["Levent Alpöge"]
    mowi: "Wierzy, że razem z Claude'em znalazł dowód. Czytelny opis zapowiada później, a cyniczne odczytanie terminu nazywa fałszywym."
    zyskuje: "Może zyskać miejsce w historii matematyki, jeśli dowód się obroni. Jeśli nie, ryzykuje reputację."
  - kto: "Anthropic"
    gracze: ["Anthropic"]
    mowi: "Do 21 listopada, 10:30 UTC, Fello AI nie znalazł żadnego oświadczenia firmy."
    zyskuje: "Może zyskać argument, że jej model współtworzy przełomy w matematyce, i to dzień po debiucie na giełdzie."
  - kto: "Społeczność Lean (m.in. Sutherland, Glazer, Buzzard)"
    gracze: ["Społeczność Lean"]
    mowi: "Sutherland: kod się kompiluje. Glazer: twierdzenie w kodzie to uogólniona hipoteza. Buzzard: czekamy na komparator."
    zyskuje: "Może zyskać uznanie dla Lean jako narzędzia do sprawdzania dowodów, których żaden matematyk jeszcze nie potwierdził."
  - kto: "Konkurencja Anthropic (m.in. OpenAI, Google DeepMind)"
    gracze: ["OpenAI", "Google"]
    mowi: "W źródłach, które cytujemy, nie ma jej stanowiska."
    zyskuje: "Może zyskać, jeśli dowód upadnie. Jeśli się obroni, wzrośnie wiara w AI w nauce, a na tym zyska cała branża."
  - kto: "Media"
    gracze: ["Media"]
    mowi: "Nagłówki od „twierdzi, że udowodnił” po „prawie na pewno prawdziwy” i „rozwiązana?”."
    zyskuje: "Może zyskać na tym każda redakcja: AI i najsłynniejszy problem matematyki w jednym tytule przyciągają czytelników."
zrodla:
  - tytul: "Notka o dowodzie hipotezy Riemanna (PDF, 4 strony)"
    wydawca: "Levent Alpöge"
    url: "https://alpo.ge/remark.pdf"
  - tytul: "Anthropic mathematician claims to prove Riemann hypothesis, most famous problem in all of math"
    wydawca: "Scientific American"
    url: "https://www.scientificamerican.com/article/anthropic-mathematician-claims-to-prove-riemann-hypothesis-most-famous-problem-in-all-of-math/"
  - tytul: "The AI Riemann hypothesis proof is almost certainly true, independent mathematicians attest"
    wydawca: "Scientific American"
    url: "https://www.scientificamerican.com/article/the-ai-riemann-hypothesis-proof-is-almost-certainly-true-independent-mathematicians-attest/"
  - tytul: "AI claimed a solution to the 167-year-old Riemann hypothesis — and a human did, too"
    wydawca: "TechCrunch"
    url: "https://techcrunch.com/2026/11/20/ai-claimed-a-solution-to-the-167-year-old-riemann-hypothesis-and-a-human-did-too/"
  - tytul: "Anthropic Mathematician Claims Proof of the Riemann Hypothesis Built With Claude"
    wydawca: "Quantum Zeitgeist"
    url: "https://quantumzeitgeist.com/riemann-hypothesis-proof-claim-anthropic-claude/"
  - tytul: "Riemann Hypothesis Solved? Inside the Claude Proof Claim and What Is Still Unchecked"
    wydawca: "Fello AI"
    url: "https://felloai.com/riemann-hypothesis-solved/"
  - tytul: "Riemann Hypothesis"
    wydawca: "Clay Mathematics Institute"
    url: "https://www.claymath.org/millennium/riemann-hypothesis/"
  - tytul: "Zasady nagród milenijnych"
    wydawca: "Clay Mathematics Institute"
    url: "https://www.claymath.org/millennium-problems/rules/"
  - tytul: "Wpis o wyniku Claude'a dotyczącym zer funkcji dzeta (10 sierpnia 2026)"
    wydawca: "Anthropic"
    url: "https://www.anthropic.com/research/riemann-zeta"
  - tytul: "riemann-hypothesis: lustro archiwum Lean do weryfikacji"
    wydawca: "GitHub"
    url: "https://github.com/Deicyde/riemann-hypothesis"
---

## Co się stało

20 listopada 2026 roku Levent Alpöge, matematyk zatrudniony w Anthropic, opublikował na swojej stronie czterostronicową notkę. Pisze w niej: „Wierzę, że razem z Claude'em odkryłem dowód hipotezy Riemanna” (tłum. red.). Twierdzi też, że ta sama metoda rozstrzyga uogólnioną hipotezę Riemanna (GRH). Hipoteza z 1859 roku dotyczy zer funkcji dzeta i rozkładu liczb pierwszych, a Instytut Matematyczny Claya wyznaczył za jej dowód nagrodę 1 mln dolarów.

Ogłoszonego dowodu nie ma w formie czytelnego artykułu. Alpöge udostępnił go jako 14-częściowe archiwum kodu w Lean, języku, w którym komputer sprawdza poprawność każdego kroku. Serwis Fello AI naliczył w nim 175 187 plików i 17,4 mln wierszy. W przypisie Alpöge pisze, że maszynowo wygenerowana wersja tekstowa przekroczyła 250 tys. stron, ale jej nie opublikował.

Przybliżona chronologia w notce, którą według Alpögego przygotował Claude, obejmuje daty od 6 października do 16 listopada. Czytelny opis argumentu Alpöge zapowiada na później. Ogłoszenie przyszło dzień po debiucie Anthropic na giełdzie.

Wieczorem 20 listopada Andrew Sutherland z MIT i inni niezależnie skompilowali kod, korzystając tylko z trzech standardowych aksjomatów Lean (Fello AI). Według lustra kodu, które opisał serwis Quantum Zeitgeist, główne twierdzenie korzysta z definicji hipotezy zapisanej w Mathlib, wspólnej bibliotece matematyki sformalizowanej w Lean. Brakuje jeszcze przebiegu tzw. komparatora, czyli automatycznej kontroli, czy kod nie zmienia po cichu znaczenia symboli w twierdzeniu, powtórzonej na kilku niezależnych jądrach Lean (Scientific American). Według Fello AI 21 listopada o 10:30 UTC ten przebieg nie był zakończony.

Według tekstu TechCrunch z 20 listopada profesor Uniwersytetu Stanforda Ravi Vakil udostępnił inny ogłoszony dowód uogólnionej hipotezy, autorstwa postdoka Alessandra Masulla. Vakil napisał, że jest on „całkowicie ludzki, bez AI” (tłum. red.). Ten dowód według TechCrunch nie ma wersji w Lean.

Instytut Claya nadal wymienia hipotezę Riemanna jako nierozwiązaną. Jego zasady wymagają, żeby dowód ukazał się w uznanym przez Instytut miejscu, żeby od publikacji minęły co najmniej dwa lata i żeby przyjęło go środowisko matematyczne.

## Co mówi każda strona

**Alpöge** pisze, że razem z Claude'em sformalizował argumenty „bez założeń” (tłum. red.). Publikowanie ogromnego, nieczytelnego tekstu uznał za niestosowne, dlatego, jak pisze, „postanowiłem przedstawić tylko Lean” (tłum. red.). Zapowiada, że spróbuje argument zrozumieć, uprościć i „napisać porządnie” (tłum. red.). Sam, uprzedzając zarzuty, odnosi się do terminu: „Jest oczywiste cyniczne odczytanie związane z terminem, ale jest fałszywe” (tłum. red.).

**Anthropic**: do 21 listopada, 10:30 UTC, Fello AI nie znalazł żadnego oświadczenia firmy, a Scientific American i TechCrunch nie przytaczają żadnego. Alpöge pisze, że przed ogłoszeniem napisał do „Dario” (według TechCrunch chodzi o prezesa firmy Dario Amodeia) i że było „ograniczenie, którego trzeba było przestrzegać” (tłum. red.). W sierpniu 2026 roku Anthropic opisał inny wynik Claude'a, dotyczący odsetka zer funkcji dzeta leżących na prostej krytycznej, i napisał wtedy: „Nie spodziewamy się, że techniki użyte przez Claude'a doprowadzą do dowodu hipotezy Riemanna” (tłum. red.). To zdanie dotyczyło tamtej pracy, nie listopadowego ogłoszenia.

**Społeczność matematyczna i Lean**: TechCrunch pisze, że środowisko potrzebuje czasu, by zrozumieć dowód, ale „większość” wydaje się pewna, że sformalizowany wynik się utrzyma (tłum. red.). Nie podaje, kogo liczy. Sutherland ocenia szansę, że coś jest nie tak, na „mniej więcej zero” i mówi o „historycznym momencie”, ale dodaje, że zrozumienie matematycznych szczegółów dowodu wymaga jeszcze dużo pracy (tłum. red.). Elliot Glazer z Principia Labs pisze, że sformalizowane twierdzenie to „faktycznie GRH” (tłum. red.). Kevin Buzzard z Imperial College London pytał, czy twierdzenie w Lean odpowiada temu prawdziwemu, i czeka na komparator.

**Ostrożni**: w źródłach, które cytujemy, nie ma matematyka, który publicznie podważa ogłoszony dowód, są za to zastrzeżenia. Quantum Zeitgeist zauważa, że Alpöge dziękuje m.in. Manjulowi Bhargavie i Peterowi Sarnakowi, ale „podziękowanie to nie poparcie” (tłum. red.), a według serwisu żaden z nich dotąd publicznie nie poręczył za wynik. Ten sam serwis przypomina, że wcześniejsze ogłoszone dowody hipotezy upadały, w tym szeroko nagłośniona próba Michaela Atiyaha z 2018 roku. Hector Pasten z Papieskiego Uniwersytetu Katolickiego w Chile mówi o znaczeniu wyniku warunkowo: „jeśli dowód jest poprawny i zrozumiany” (tłum. red.).

## Gdzie leży środek

Same pytania, bez rozstrzygnięć:

- Kompilacja pokazuje, że kod dowodzi twierdzenia, które w nim zapisano. Czy komparator i matematycy potwierdzą, że to dokładnie hipoteza Riemanna, bez ukrytego skrótu?
- Instytut Claya wymaga, żeby dowód przyjęło środowisko matematyczne. Czy da się przyjąć dowód, który ma 175 tys. plików kodu i nie ma czytelnego tekstu? Kto go przeczyta, skoro Alpöge pisze, że sam nie opanował jeszcze dużej części matematyki wokół niego?
- Ogłoszenie przyszło dzień po debiucie Anthropic na giełdzie, a Alpöge cyniczne odczytanie nazywa fałszywym. Jakie „ograniczenie” musiał uszanować i kto je wyznaczył?
- Ile w tym dowodzie jest pracy Alpögego, a ile Claude'a? Komu przypadnie zasługa, a w przyszłości może i nagroda?
- Tego samego dnia pojawiły się dwa ogłoszone dowody: jeden z AI, w Lean i bez czytelnego tekstu, drugi ludzki, w tekście i bez Lean. Który łatwiej sprawdzić, a który zrozumieć?

## Rozwiązana czy na razie tylko się kompiluje?

Najmocniejszy nagłówek dnia dał Scientific American: „Dowód hipotezy Riemanna od AI jest prawie na pewno prawdziwy, potwierdzają niezależni matematycy” (tłum. red.). W treści tego samego tekstu czytamy, że komparator nie skończył pracy i nie wiadomo jeszcze, czy twierdzenie w kodzie wiernie oddaje hipotezę. „Prawie na pewno” opiera się więc na kompilacji kodu i opiniach ludzi z kręgu Lean, a nie na lekturze dowodu przez matematyków. Tytuł mówi więcej niż treść.

Fello AI zaczyna tytuł od „Hipoteza Riemanna rozwiązana?” (tłum. red.), choć dalej dodaje, że część rzeczy jest „wciąż niesprawdzona”, a pierwsze zdanie tekstu odpowiada: „Nie potwierdzono” (tłum. red.). Słowo „rozwiązana” stoi jednak na początku, tam, gdzie czytelnik patrzy najpierw. TechCrunch w dniu ogłoszenia pisze o Alpögem: „Wygląda też na to, że rozwiązał jeden z najważniejszych problemów matematyki” (tłum. red.). Tymczasem według Fello AI żaden matematyk nie potwierdził jeszcze argumentu, a ludzka weryfikacja ledwie się zaczęła, bo nie ma czytelnego tekstu.

Domniemanie niewinności działa tu na odwrót: zamiast winy przed wyrokiem zakłada się sukces przed weryfikacją. Scientific American w tekście, którego tytuł mówi tylko, że Alpöge „twierdzi”, pisze: „Teraz długa walka wydaje się zakończona” (tłum. red.). Podtytuł, choć w trybie warunkowym, mówi o „całorocznym podboju matematyki” przez AI. Na takiej opowieści może zyskać cała branża AI, niezależnie od tego, jak skończy się weryfikacja.

Da się inaczej. Fello AI w treści pisze wprost, że dowód jest „sprawdzony maszynowo, nie przyjęty” (tłum. red.), a Quantum Zeitgeist tłumaczy, że komputer potwierdza dowód wpisanego twierdzenia, ale nie to, czy twierdzenie jest właściwe. Czytelnik powinien wymagać, żeby relacja rozróżniała trzy etapy: kod się kompiluje, twierdzenie w kodzie to naprawdę hipoteza Riemanna, matematycy rozumieją i przyjmują dowód. Powinien też wiedzieć, kto dla kogo pracuje i kto kiedy rozstrzygnie sprawę niezależnie, a do tego czasu czytać „ogłoszony dowód”, nie „rozwiązana”.
