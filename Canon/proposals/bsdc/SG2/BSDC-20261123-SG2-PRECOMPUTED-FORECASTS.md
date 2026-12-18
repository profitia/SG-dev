# Karta Projektu BSDC v1.3 — Precomputed Forecasts / Benchmark Finder — Karta 1.0

**SpendGuru SG2 · Karta Projektu 1.0 · 23 listopada 2026**

> **Zakres bezwzględny: DEVELOPMENT ONLY.** Karta obejmuje zaprojektowanie, wdrożenie, uruchomienie, automatyczną eksploatację i odbiór funkcji w zarejestrowanym środowisku **SG2 Development**. Nie jest kartą wydania na inne środowiska, promocji danych ani aktywacji odrębnego środowiska aplikacyjnego. Takie działania podlegają osobnym zasadom i nie są warunkiem ukończenia tego przedsięwzięcia.
>
> **OWNER_APPROVED / PUBLISHED / FINAL — KARTA 1.0 z aneksem Ownera.** Aktualny zakres obejmuje 10 benchmarków w SG2 Development. Pierwotną zaakceptowaną podstawę wskazuje metryka, zmianę zakresu opisuje §0, a stan wykonania i mandaty opisują §5.4 oraz §8. **Aktualizacja operacyjna z 13.12.2026** dotyczy środowiska i rezerwacji SDK. Punkt wznowienia określa §8.4.

| Metryka | Ustalenie |
| --- | --- |
| `initiativeId` | `BSDC-20261123-SG2-PRECOMPUTED-FORECASTS` |
| `projectKey`, profil prowadzący | `SG2` / SG Runtime, SG2 Platform, Forecast Operations w granicach swoich właścicieli |
| Repozytorium / authority | [`profitia/SG-dev`](https://github.com/profitia/SG-dev) / `main`; historyczna rewizja discovery: `ed2eebb1ccacbaab66978fb60ab0cfbe140a4858` |
| Lokalizacja PDR | `Canon/proposals/bsdc/SG2/BSDC-20261123-SG2-PRECOMPUTED-FORECASTS.md` — zaakceptowana ścieżka publikacji w authority `main` |
| Środowisko prac i końcowego odbioru | **SG2 Development**; Neon `autumn-waterfall-65938876` / `br-dry-hall-b294222f` / `neondb`, zgodnie z aktualną topologią |
| Stan | `OWNER_APPROVED / PUBLISHED / FINAL`, Karta `1.0`; pierwotna podstawa merytoryczna: v0.5 po Cross-Model Review; bieżący zakres uwzględnia aneks Ownera w §0 |
| Akceptacja projektu i roadmapy | OWNER_ACCEPTED — istniejąca akceptacja Karty 1.0 (`OWNER_APPROVED / PUBLISHED / FINAL`), zaakceptowana rewizja bazowa poniżej oraz aneksy DEC-08–10 w §0. Normalizacja metadanej odczytu Native Snapshot SDK; bez nowej decyzji Ownera i bez zmiany zakresu, Business DoD, roadmapy lub mandatów E1/E2. |
| Zaakceptowana rewizja bazowa | [Commit `b819bcc77b3b7efb2db06c3d630980c4ea47bc01`](https://github.com/profitia/SG-dev/commit/b819bcc77b3b7efb2db06c3d630980c4ea47bc01) · blob `0093bd91d35fd7998fd1beeab680dae3a7992f17` · [PR #1307](https://github.com/profitia/SG-dev/pull/1307) |
| Liczba etapów | **2:** E1 pilot, E2 kompletne działanie i odbiór Development |
| Liczba tasków | **9:** E1-T01–T04 oraz E2-T01–T05 |
| Kryteria końcowe | **FINAL-01–FINAL-10**, wyłącznie dla Development |
| Cykl i dokumentacja | C01 · AS_BUILT_STATUS = PLANNED · FINAL-AS-BUILT otwarte (§5.6) · LCC_STATUS = NOT_STARTED (§5.7) |
| Środowisko i SDK | [Precomputed Forecast – development](https://improved-zebra-r4jj9q55w56jcx9wx.github.dev/) · prywatny port 3671 · rezerwacja logiczna potwierdzona (§8) |
| Decyzja Ownera o starcie | E1 rozpoczęto odrębnym mandatem Ownera. E2 wymaga odrębnej decyzji po rozliczeniu E1 |

## 0. Rejestr kluczowych decyzji projektowych

| Obszar | Uzgodniony projekt — podlega akceptacji całej Karty, jeśli nie wynika wprost z dyspozycji Ownera |
| --- | --- |
| Granica projektu | **Wyłącznie Development**. Utrzymanie cykli, odbiór i dowody pozostają w tym środowisku; inne procesy wydaniowe nie są zadaniami ani DoD tej Karty. |
| Funkcja | 10 prawidłowo zidentyfikowanych instrumentów; 4 istniejące modele; wszystkie rzeczywiście dopuszczone warianty i horyzonty. |
| Stan początkowy | Dla pierwotnego portfela 11 kandydatów odczyty Neon Development wykazały zapisane artefakty (§2.1). Kwalifikacja `READY` dla portfela po aneksie poprzedza uzupełnianie braków. |
| Sposób pracy | Reuse istniejących Forecast Core / Neon / prepared reads i przyrostowego maintenance; bez nowego silnika. |
| Historia | Trzy oddzielne klasy: strict point-in-time, rekonstruowana diagnostyka oraz ocena rzeczywiście opublikowanej prognozy. |
| Użytkownik i Clerk/E1 | **Bez ponownego interaktywnego potwierdzania** podczas zwykłej pracy po poprawnym wejściu do Findera, również po przełączeniu na drugą organizację, w której użytkownik ma aktualne prawa. Serwer ponownie wiąże uprawniony kontekst; stary kontekst nie uprawnia do odczytu w nowej organizacji. Niezbędna autoryzacja każdej operacji pozostaje automatyczna i aktualna. |
| Codex | **Maksymalna autonomia wewnątrz osobno uruchomionego etapu**: bez mikrozgód, zbędnych reviewerów i sztucznych bramek; rzeczywiście wymagane owner-only/CI/branch protection nadal obowiązują. |
| Odbiorcy | Jeden rzeczywiście działający, autoryzowany scenariusz odczytu w Development dla kategorii kosztowej/PCI oraz jeden dla ACG; bez nowych ekranów, bez nieuprawnionych zmian współdzielonego ACG. |
| Odbiór | Odczyt `READY` całej przyjętej macierzy, automatyczny przyrost Development **przed uzgodnionym po E1 terminem gotowości**, szybki Finder, licencja i izolacja, dwa konsumery, monitoring i recovery. `NO_OP` tylko po potwierdzeniu braku nowego wejścia i dojrzałych celów; wyjątki źródła raportowane oddzielnie. |
### Aneks Ownera — 23 listopada 2026 r.

**Decyzja DEC-08 · OWNER_APPROVED.** Owner wyłączył z E1, E2 i Business DoD benchmark HWWI Iron Ore & Steel Scrap Index (`hwwi_gb_ironsteel_2021_eur`). Obowiązuje portfel 10 benchmarków wymienionych w §2.2. Owner może zdecydować o dodaniu kolejnego benchmarku po zakończeniu wdrożenia. Obecny zakres i odbiór nie obejmują zamiennika.

**Decyzja DEC-09 · OWNER_APPROVED · 01.12.2026.** Owner rozszerzył E1-T02/T03 o izolowany automatyczny cykl wyłącznie dla Brent ICE (`b_c1_cl`) w SG2 Development. Obowiązuje istniejąca architektura, kolejka, jeden writer i zatwierdzone limity kosztowe. Pozostałe warunki Business DoD i `FINAL-01–10` zachowują przyjętą treść. Mandat wykonawczy E1 nie zastępuje wymaganych szczególnych dopuszczeń operacyjnych.

**Decyzja DEC-10 · OWNER_APPROVED · 02.12.2026.** Dla autoryzowanych Forecasts w SG2 Development obowiązuje docelowo tryb `UNMETERED` operacji `forecast.request`, `sg2.forecast.queue` i `sg2.forecast.worker` oraz kolejnych niezbędnych operacji po kwalifikacji ich zakresu. Decyzja uzupełnia DEC-09 i zastępuje wymóg ilościowego budżetu wewnętrznego jako warunku pilota. Liczniki, historia, monitoring kosztów, licencje, prawa organizacji i rzeczywiste limity dostawcy zachowują moc. Wielkość porcji originów, jeden writer, retry, idempotencja i zabezpieczenia przed pętlą pozostają technicznymi ograniczeniami wykonania. Nie przewidziano nowych usług ani zobowiązań finansowych. Przyjęcie tej decyzji uruchamia kwalifikację w E1. Stan aktywacji i dowody należy odnotować w §5.4. Automatyczny zapis nadal obejmuje wyłącznie izolowanego Brent ICE z DEC-09. Portfel, FINAL oraz odrębny mandat E2 pozostają w mocy.

**Powód.** Brak potwierdzonej proweniencji miesięcznego HWWI, nierozstrzygnięta licencja i brak właściwych dopuszczeń powodowały nieproporcjonalne opóźnienie. E1 nadal sprawdza dopuszczone semantyki miesięczne z serii dziennych. Zachowano istniejące dane, pierwotną [rewizję Karty 1.0](https://github.com/profitia/SG-dev/blob/b819bcc77b3b7efb2db06c3d630980c4ea47bc01/Canon/proposals/bsdc/SG2/BSDC-20261123-SG2-PRECOMPUTED-FORECASTS.md) oraz historyczne dowody i statusy. Aneks nie przyznaje grantów, kosztów ani zgody na deployment i nie uruchamia E2.

## 1. Potrzeba biznesowa i granice rozwiązania

Kupiec otwiera Benchmark Finder, wybiera benchmark, model, kadencję/semantykę i horyzont. Powinien **od razu** zobaczyć aktualną, wcześniej przygotowaną prognozę i wiarygodnie sklasyfikowaną informację o jej historycznej sprawdzalności. Przy każdej zmianie wyboru nie może czekać na wieloletni fitting, pełny backtest ani nowe żądanie danych Macrobond. Te same kontrolowane, zapisane wyniki powinny być możliwe do wykorzystania przez funkcję kosztową i ACG, zgodnie z rzeczywistymi uprawnieniami.

**Zakres v1:** 10 instrumentów, modele `naive`, `damped_holt`, `ets`, `arima`; kwalifikowane kombinacje `series × model × cadence × semantics × horizon`, w tym dopuszczone przez resolver semantyki miesięczne prognoz z serii dziennych; historyczny bootstrap z reuse; per-wariant T0; trwały Current/Verification, nocny przyrost, matured verification, rewizje, odczyt prepared-only w Finderze, dwa konkretne scenariusze konsumpcji i obserwowalna eksploatacja **w Development**.

**Wyłączenia:** redesign interfejsu, zmiany matematyki modeli, nowe modele, bezuzasadniona przebudowa Market Data, nowy magazyn/worker/silnik bez dowodu konieczności, masowy onboarding kolejnych serii, HWWI i dobór jego zamiennika (§0), zmiany współdzielonego kodu ACG poza właściwym mandatem oraz osobne procesy wydaniowe. Uzgodnione wymaganie nie upoważnia do obchodzenia licencji, Source/E1 ani polityk bezpieczeństwa.

**Parametry przyjętej Karty, wymagające wskazanego doprecyzowania w E1:** P95 ≤ 3,0 s od wyboru do wyświetlenia gotowej prognozy i odpowiedniego stanu sprawdzalności. Co najmniej 100 reprezentatywnych pomiarów Development (w tym ≥20 pierwszych wyświetleń po nowej sesji), obejmujących 10 serii, cztery modele i dopuszczone warianty. Dopuszczalny cut-off i termin gotowości nocnej aktualizacji wynikają z lawful publikacji oraz pomiarów E1; **zostaną ustalone i zaakceptowane przy rozliczeniu E1 przed mandatem E2** (w razie potrzeby osobno dla grup serii/kalendarzy). Przed tą decyzją nie ma arbitralnej godziny zobowiązania.

## 2. Fakty, diagnoza, zakres ponownego użycia

### 2.1. Potwierdzony stan źródłowy i ograniczenia dowodów

**Dowody sprzed aneksu.** Liczby poniżej odnoszą się do pierwotnego portfela i użytych wówczas ról odczytu.

- Obecna konfiguracja portfela PORR zawiera 11 `seriesId`, ale jest **konfiguracją prezentacyjną**, nie źródłem zatwierdzonych biznesowo definicji instrumentów: [`porr-demo-forecast-portfolio.ts`](https://github.com/profitia/SG-dev/blob/main/apps/sg-runtime/lib/benchmark/porr-demo-forecast-portfolio.ts).
- W kodzie istnieją cztery modele, osiem rozpoznanych częstotliwości (`DAILY`, `WEEKLY`, `MONTHLY`, `BIMONTHLY`, `QUARTERLY`, `QUADMONTHLY`, `SEMIANNUAL`, `ANNUAL`), [resolver możliwości](https://github.com/profitia/SG-dev/blob/main/apps/sg-runtime/lib/forecast/capability-resolver.ts), prepared read, oddzielne ścieżki obliczeń oraz [rolling-daily maintenance](https://github.com/profitia/SG-dev/blob/main/apps/sg-runtime/lib/forecast/rolling-daily-maintenance.ts). Nie każda kombinacja enumeracji jest legalna lub zaimplementowana.
- **Nieaktualna diagnoza `0/11` jest odwołana.** Odczyt Codexa przez ograniczone widoki zwrócił 124 okresowe Current i 182 okresowe Verification ze statusem `AVAILABLE` dla 11 dotychczasowych ID. Niezależny odczyt ChatGPT tabel `public` w tym samym branchu Development zwrócił 234 Current, 271 Verification, 95 snapshotów Rolling Daily dla 10 ID, 69 844 dojrzałych i 17 248 oczekujących rekordów Rolling Daily Verification dla 10 ID. Są to **różne zakresy i role odczytu**, nie dwie porównywalne miary `READY`. E1 ustala zakres i przyczynę rozbieżności bez wymagania wyrównania liczników.
- W bezpośrednim odczycie aktualizacje zapisanych przebiegów okresowych i `historyEndAt` mogły być starsze od bieżących obserwacji rynkowych; `AVAILABLE` w bazie nie stanowi dowodu aktualności, zgodności wariantu, licencji ani rzeczywistego uprawnionego readbacku.
- [`interactive-preparation.ts`](https://github.com/profitia/SG-dev/blob/main/apps/sg-runtime/lib/forecast/interactive-preparation.ts) zawiera odczyt przygotowanych danych i ścieżkę przygotowania, która w wybranych sytuacjach może wykonywać obliczenia. Wymagany jest dowód całej ścieżki klient → serwer → Forecast, nie wyłącznie flaga UI `preparedReadsOnly`.
- [`history-runtime.ts`](https://github.com/profitia/SG-dev/blob/main/apps/sg-runtime/lib/market-data/history-runtime.ts) i [`source-worker-runtime.ts`](https://github.com/profitia/SG-dev/blob/main/apps/sg-runtime/lib/forecast/source-worker-runtime.ts) mają wiązania środowiskowe, które należy zachować podczas modyfikacji; ten projekt używa wyłącznie skonfigurowanego Development.
- Rejestr, workflow i stan usługi nie dowodzą automatycznie działającego nocnego cyklu. E1 potwierdza uruchomienie, Source, przyrost, licencję i uprawnienia, a E2 realizuje brakujący zakres na Development.

### 2.2. Portfel do formalnej kwalifikacji

Bieżący portfel 10 kandydatów po decyzji Ownera w §0.

| # | Oczekiwany instrument biznesowy | Obecny kandydat `seriesId` | Wymagana weryfikacja |
| --- | --- | --- | --- |
| 1 | ICE Brent Crude — front | `b_c1_cl` | ICE, settlement, front/roll i jednostka |
| 2 | WTI Physical — front | `cl_c1_cl` | fizyczna dostawa, pozycja, kontrakt i settlement |
| 3 | Brent Spot North Sea | `wocaes0074` | spot, a nie futures; region, waluta i data publikacji |
| 4 | Brent — continuous | `bz_c1_cl` | metodologia continuous i odrębność od pozycji 1 |
| 5 | E-mini Crude Oil — continuous | `qm_c1_cl` | właściwy rynek i reguła rolowania |
| 6 | Copper LME futures — front | `hg2027g_cl` | obecny kandydat opisuje **luty 2027**; potwierdzić giełdę i dynamiczny front |
| 7 | LME Copper Cash Seller | `lmeofcucashask` | cash ask/seller, waluta i jednostka |
| 8 | Copper — continuous | `hg_c1_cl` | zweryfikować rynek; nie utożsamiać automatycznie z LME |
| 9 | North European HRC futures — front | `ehr2027g_cl` | obecny kandydat opisuje **luty 2027**; sprawdzić front i region |
| 10 | LME Steel Scrap futures — front | `lmescusd20270226` | obecny kandydat opisuje **luty 2027**; potwierdzić front i serię właściwą |

Wymagany rekord kwalifikacji: biznesowy instrument → provider ID → giełda/rodzaj instrumentu → waluta i jednostka → częstotliwość/semantyka/roll → zgodność licencyjna → ostatnia dostępna obserwacja → pokrycie historii → zgodne modele i horyzonty → decyzja o użyciu. Nie zastępować błędnych ID milcząco. Stare artefakty zachowują pierwotną tożsamość.

### 2.3. Wybór wariantu architektonicznego

1. **Rekomendowany: reuse + wąskie rozszerzenie.** Existing Forecast Core, Market Data, Neon, capability resolver, prepared reads, Rolling Daily i obecne operacje Forecast otrzymują potrzebną koordynację, brakujące delty oraz kontrolowaną projekcję odbiorców.
2. Samo zwiększanie szybkości fittingu *on-click* nie usuwa powtarzanych, kosztownych obliczeń, więc nie jest strategią główną.
3. Nowy engine, warehouse lub odrębna platforma nie są uzasadnione bez konkretnego dowodu luki, kosztu i decyzji Ownera.

**Reguła bootstrapu:** dla każdej przyjętej tożsamości `series × model × cadence × semantics × horizon × method/policy version` najpierw ustalić `EXISTS`, zgodność, `REUSABLE`, świeżość i wynik autoryzowanego odczytu. Dopiero brakujące lub nieaktualne kwalifikowane fragmenty liczyć w granicach dopuszczonej polityki. Te kody są etykietami diagnostycznymi, nie nową publiczną enumeracją.

## 3. Pełna checklista BSDC v1.3 — 29 kryteriów A–F

Statusy robocze: `USTALONE`, `W_TRAKCIE`, `DO_USTALENIA`, `NIE_DOTYCZY`, `ZABLOKOWANE`. `USTALONE` wskazuje ustalenie projektowe, nie właścicielską akceptację ani wykonany test. Warunki, których dowód powstanie w E1/E2, nie stają się wsteczną blokadą podpisania planu.

| ID | Status | Ustalenie, granica lub wymagany dowód |
| --- | --- | --- |
| A1 | USTALONE | Problem kupca: opóźnienia Current i Verification podczas interaktywnego wyboru. |
| A2 | USTALONE | Finder, odbiorca kategorii kosztowej, ACG; decyzje biznesowe Owner SG2. |
| A3 | W_TRAKCIE | Mierzalny wynik i pełne `FINAL-01–10`; proponowane P95 wymaga zatwierdzenia Ownera. |
| A4 | USTALONE | Priorytet: szybki, legalny i wiarygodny wynik, reuse, **wyłącznie Development**. |
| B1 | W_TRAKCIE | Przegląd kodu i Neon; E1 sprawdza faktyczne Source, artefakty i działa­jący proces. |
| B2 | USTALONE | Rozdzielono publiczne liczniki, ograniczone widoki, status `AVAILABLE` i stan `READY`. |
| B3 | USTALONE | Rozważono reuse/extension, on-click tuning i nową platformę. |
| B4 | USTALONE | Rekomendacja: rozszerzyć istniejącą platformę, nie duplikować Forecast. |
| C1 | USTALONE | Trzy przepływy: historyczny bootstrap, nocna delta, autoryzowany odczyt odbiorców. |
| C2 | W_TRAKCIE | Walidacja kalendarza, rewizji, Actual, rozłączeń, idempotencji i braku dostępu; szczegóły E1. |
| C3 | USTALONE | Zakres v1 i wyłączenia ograniczone do Development, bez nowych ekranów. |
| C4 | W_TRAKCIE | Istniejący Finder; brak nowego MagicPath, test jego stanów i płynnej sesji. |
| C5 | USTALONE | Funkcjonalny odbiór: pełna macierz `READY`, UI, dwa konsumery, delta. |
| D1 | W_TRAKCIE | SG2 prowadzi; potwierdzenie ownera rzeczywistego PCI/ACG oraz granic ARCHITECTURE w E1. |
| D2 | W_TRAKCIE | Wymagany aktualny resolver Code Routing/Code State/ACTUAL przed mutacją. |
| D3 | USTALONE | Drzewo realnych ścieżek i ewentualnych małych rozszerzeń w §4.5; nowy path warunkowy. |
| D4 | USTALONE | Kontrakt źródło/Forecast/read oraz granice danych i odbiorców w §4. |
| D5 | W_TRAKCIE | E1, licencja, sesja, UserID/OrganisationID, prawa operacji i zasobu, brak eksponowania prywatnych danych. |
| D6 | W_TRAKCIE | Neon/Render **Development**, koszty, monitoring, LKG, retry i recovery; pomiary E1. |
| E1 | USTALONE | Dwa etapy rezultatowe E1 pilot, E2 gotowy i odebrany produkt Development. |
| E2 | USTALONE | Konkretne działanie i testowalny DoD każdego z dziewięciu tasków. |
| E3 | USTALONE | Profil, ograniczenia Source/E1, osobny mandat na E1 i E2, owner-only tylko gdy konieczny. |
| E4 | USTALONE | Testy business/readback/negative/CI/live delta i pełny scenariusz użytkownika. |
| E5 | W_TRAKCIE | Szacunki kosztu i czasu wykonania wynikną z reprezentatywnej próby E1; bez fikcyjnych dat. |
| E6 | USTALONE | Roadmapa END-TO-END, zadania, ownerzy, DoD, STOP, rejestr i `FINAL-*` w **tej samej Karcie**. Plan FINAL-AS-BUILT z właścicielem, stałą ścieżką i odczytem po publikacji w §5.6. |
| F1 | USTALONE | Decyzje, fakty, hipotezy, granice i ryzyka w §0, §2 i §6. |
| F2 | W_TRAKCIE | Karta jest w dopuszczonej lokalizacji SG2; routing i adopcja kontraktów implementacyjnych do ponownej weryfikacji przed mutacją kodu. |
| F3 | USTALONE | Owner zaakceptował pierwotną Kartę 1.0, roadmapę E1–E2 i FINAL-01–10, a następnie zmianę zakresu w §0. Rewizja bazowa jest wskazana w metryce. Nie stanowi to mandatu wykonawczego. |
| F4 | USTALONE | Handoff i rejestr etapowy w §5 i §7; bez automatycznej implementacji. |

## 4. Funkcjonalność i architektura

### 4.1. Pełny przepływ Development

`Autoryzowane źródło → istniejąca historia Market Data/Neon Development → kwalifikacja wariantu → reuse lub uzupełnienie Current/Verification → T0 i state → nocna delta → prepared-only odczyt SG Runtime → Finder / kategoria / ACG`

- **Bootstrap i T0.** Dla każdej serii i wariantu ustalić ostatni dopuszczalny okres treningowy, `forecastOrigin`, pierwszy przyszły target (`N+1`), fingerprint, wersję polityki, source cut-off. Osobno utrzymywać stan ostatniego obsłużonego originu i dojrzałych/otwartych celów weryfikacji. Niczego nie publikować jako dawno opublikowanej prognozy, jeśli faktycznie zostało rekonstruowane później.
- **Historia PIT.** `strict PIT` wymaga wersji **wartości, metadanych, transformacji, wyboru modelu/parametrów i informacji kalibracyjnej dostępnych w historycznym momencie decyzji**. `history.end`, dzisiejszy fingerprint czy bieżąca wartość końca okresu nie dowodzą tego. `reconstructed/latest-vintage` pozostaje odrębną diagnostyką; weryfikacja wcześniej opublikowanej prognozy ma własną klasę i jej pierwotna wartość pozostaje niezmieniona. E1 sprawdza możliwość spełnienia wymaganego pokrycia; odstępstwo od decyzji Ownera wymaga nowej decyzji przed E2.
- **Delta.** Tylko nowe *lawful* originy oraz weryfikacje, których Actual dopiero dojrzał. Nie wykonywać pełnego historycznego backtestu codziennie. `NO_OP` jest dopuszczalne wyłącznie po **pozytywnym potwierdzeniu**, że nie pojawiło się nowe dopuszczalne wejście, nie ma dojrzałych celów weryfikacji ani innej pracy należnej w danym cyklu. Brak oczekiwanej publikacji po terminie, awaria lub odmowa Source oraz nierozliczona odpowiedź są odrębnymi statusami, nie `NO_OP`. Awaria jednej serii nie przesuwa innych cursorów i nie narusza LKG. Spóźnione wartości, przerwana transakcja, rewizja prefiksu i nowa wersja polityki skutkują kontrolowaną, ograniczoną odbudową lub jawnym `REBUILD_REQUIRED`.
- **Scheduler.** Działający, trwały wyzwalacz **w Development**, niezależny od Codespace; preferencja reuse istniejących operacji i workerów. Niezbędne Source/API requests i koszt podlegają realnym grantom. E1 ustala kalendarz publikacji, cut-off danych wejściowych oraz mierzalny termin gotowości wyników, przyjęte przy rozliczeniu E1; E2 wykazuje ich dotrzymanie w faktycznym, automatycznym cyklu, z pomiarem lag i rejestrem wyjątków. Nie tworzyć nowej usługi bez dowodu luki i prawidłowego dopuszczenia.
- **Odczyt.** Wszystkie przyjęte legalne warianty/horyzonty osiągają `READY` w faktycznie autoryzowanej projekcji. `MISSING`, `NOT_PREPARED`, `STALE`, `PROVENANCE_UNKNOWN` to braki odbiorowe, a nie sposób zaliczenia zakresu. `UNSUPPORTED` wolno użyć tylko dla uzasadnionego i formalnie wyłączonego wariantu. Stan brakującej weryfikacji nie powoduje wygenerowania fikcyjnej metryki ani on-click fittingu.

**Decyzja Ownera z 24.11.2026 — publikacja przygotowanych danych.** W SG2 Development portfel 10 benchmarków obsługuje jeden przyrostowy, wznowialny proces wykorzystujący Forecast Core, resolver, istniejącego workera i zapis Current/Verification w Neon. Każdy wariant przechodzi odrębną ocenę tożsamości, zgodności, aktualności, licencji, uprawnień, integralności i proweniencji. Gotowe wyniki spełniające te warunki są ponownie wykorzystywane. Proces przetwarza wyłącznie rzeczywiste braki, nowe dopuszczalne obserwacje, dojrzałe cele weryfikacji i wymagane rewizje. Przy obowiązującym kontrakcie aplikacji i mechanizmie przetwarzania publikacja danych odbywa się niezależnie od wydania kodu Findera. Finder, PCI i ACG zachowują własne, autoryzowane ścieżki odczytu.

### 4.2. E1/Clerk — zero dodatkowego potwierdzania przy zwykłej pracy

**Wymaganie biznesowo-funkcjonalne:** po prawidłowym otwarciu Findera na ważnej sesji Clerk w serwerowo ustalonym kontekście `UserID × OrganisationID` użytkownik może bez dodatkowych ekranów, zgód, challenge ani ponownego logowania zmieniać uprawnione benchmarki, modele, kadencje i horyzonty. Nie wymagamy ponownego ręcznego potwierdzania posiadanych praw do Findera przy każdej zmianie wyboru. To samo dotyczy odczytu przygotowanej sprawdzalności.

**Zasada bezpieczeństwa:** możliwość wyświetlenia ekranu nie jest sama w sobie nieograniczonym grantem do każdego zasobu. **Każda chroniona operacja `forecast.read` pozostaje automatycznie autoryzowana po stronie serwera** z kontrolą aktualnej sesji/tożsamości, organizacji, uprawnień produktu, zasobu, licencji i cofnięcia praw. Kontekst z URL/klienta nie zastępuje serwerowego dowodu. Należy **bezpiecznie ponownie wykorzystywać aktualny, zaufany kontekst/receipts i eliminować zbędne wywołania Clerk/E1**, o ile kontrakt dopuszcza reuse i wymagane unieważnienie nadal działa. **Zmiana organizacji nie jest automatycznym powodem odmowy**: backend ustala i weryfikuje nowy kontekst organizacji oraz aktualne prawa. Dla ważnej sesji i uprawnień w nowej organizacji `forecast.read` działa bez dodatkowego interaktywnego potwierdzenia; poprzedni kontekst nie może już autoryzować odczytu w nowej organizacji ani umożliwiać wycieku danych przez cache lub żądania w toku. Brak członkostwa, prawa do zasobu, cofnięcie grantu lub wygaśnięcie sesji skutkują odmową albo standardowym ponownym uwierzytelnieniem, gdy jest rzeczywiście potrzebne.

**Test:** w istniejącym UI wykonać serię przełączeń uprawnionych wariantów z jedną ważną sesją. Wynik nie może wywołać dodatkowego interaktywnego uwierzytelnienia, a trasowanie wskazuje liczbę i powód wywołań zewnętrznych. **Dwa scenariusze zmiany organizacji:** (A) sesja ważna, prawa w docelowej organizacji obecne → automatycznie zweryfikowany nowy kontekst i poprawny odczyt bez dodatkowego challenge; (B) brak praw w docelowej organizacji albo sesja nieważna → odmowa, bez przecieku danych. W obu przypadkach stary kontekst i cache nie dają prawa do odczytu nowej organizacji. Osobno sprawdzić cofnięcie grantu, obcą serię i wygaśnięcie sesji. Nie wymagamy „zero technicznych kontroli serwerowych”; wymagamy **zero zbędnego tarcia** i braku nieuprawnionych odczytów.

### 4.3. Integracje kosztowe i ACG

Owner określa dwa rzeczywiste scenariusze biznesowe, nie arbitralne nowe ekrany. E1 identyfikuje autoryzowany entrypoint i ownera dla kategorii kosztowej/PCI oraz adaptera SG Runtime do ACG. W E2 co najmniej jedna uprawniona selekcja na odbiorcę **rzeczywiście czyta** przygotowaną prognozę i odpowiednio sklasyfikowaną sprawdzalność w Development. Zachować walutę, jednostkę, okres, `as-of`, fingerprint/provenance i prywatne dane organizacji. `inputAsOf` = koniec obserwacji nie jest dowodem strict PIT. Jeśli aktualna projekcja nie potrafi wiarygodnie przenieść klasyfikacji metryki, oznaczyć ją zgodnie z kontraktem albo pominąć; nie prezentować reconstructed jako strict PIT. Żadnych zmian wspólnego pakietu `packages/assistant-context-gateway` z mandatu SG2; zależność innego ownera wymaga oddzielnego upoważnienia, a o ewentualnej zmianie zakresu biznesowego decyduje Owner.

### 4.4. Odpowiedzialności, licencja i odporność

| Powierzchnia | Logiczny owner i granica |
| --- | --- |
| Market Data / Macrobond | SG2 Platform / Source: istniejąca historia, metadane, licencja, proweniencja, dopuszczony import. |
| Forecast runtime | SG Runtime: kwalifikacja, przygotowanie, istniejący zapis i read API, tożsamość prognozy. |
| Forecast Operations | Utrzymanie cykli, scheduler, obserwowalność, idempotencja, retry, alarmy. |
| Finder i Dashboard | SG Runtime i właściwy owner Dashboard Preview: istniejące widoki, prepared-only, szybkość i stany UX. |
| Kategoria/PCI | Rzeczywisty owner i adapter ustalony w E1, bez domniemania, że `lib/cost-analysis` obejmuje cały produkt. |
| ACG | Adapter SG Runtime w granicach SG2; współdzielony gateway ma niezależnego ownera. |

Prawa Source do pobrania i przechowywania nie oznaczają automatycznie prawa do udostępniania pochodnych, wyświetlania ich innym odbiorcom ani przekazania do procesora AI. UserID/OrganisationID i dokumenty klienta nie są publiczną historią rynkową. Nie logować tajnych kluczy, prywatnych wag, licencjonowanych wartości ani prywatnego kontekstu. Ograniczone operacje i role SERVICE są serwerowo weryfikowane; klient nie otrzymuje dostępu do Neon.

Monitoring: status cyklu, liczba variant due/NO_OP/FAILED, nowy origin, matured count, freshness względem kalendarza, koszt/provider calls, retry, opóźnienie, P95 UI, LKG i recoverability. Dowody w zapisanych systemach PMOS/PHR, bez ich dublowania w osobnych plikach.

### 4.5. Drzewo monorepo i routing (ścieżki proponowane, nie przyznane uprawnienia)

```text
profitia/SG-dev @ main
├── Canon/proposals/bsdc/SG2/
│   └── BSDC-20261123-SG2-PRECOMPUTED-FORECASTS.md    [KARTA PDR 1.0 — OWNER_APPROVED / PUBLISHED / FINAL]
├── apps/
│   ├── sg-runtime/                                     [ISTNIEJE / SG Runtime]
│   │   ├── lib/benchmark/
│   │   │   ├── porr-demo-forecast-portfolio.ts         [REUSE / kwalifikacja 10 ID]
│   │   │   └── analytics-eligibility-handlers.ts        [REUSE/ROZSZERZENIE / bez nowego logowania]
│   │   ├── lib/market-data/history-runtime.ts           [ISTNIEJE / Source; kontrola legalnej konfiguracji]
│   │   ├── lib/forecast/
│   │   │   ├── contracts.ts; cadence.ts                  [REUSE / modele i kadencje]
│   │   │   ├── capability-resolver.ts                    [REUSE / legalna macierz]
│   │   │   ├── interactive-preparation.ts                [REUSE/ROZSZERZENIE / tylko prepared read w Finderze]
│   │   │   ├── production-operations.ts; service.ts      [REUSE/ROZSZERZENIE / koordynacja delta]
│   │   │   ├── rolling-daily-maintenance.ts             [REUSE / przyrost]
│   │   │   ├── source-worker-runtime.ts                 [ISTNIEJE / worker dla Development]
│   │   │   └── stored-*-read.ts                          [REUSE / exact read]
│   │   ├── lib/platform/
│   │   │   ├── private-runtime.ts                        [ISTNIEJE / sesja i uprawnienia]
│   │   │   └── organisation-context.ts                  [ISTNIEJE / kontekst organizacji]
│   │   ├── lib/cost-analysis/market-data-adapter.ts      [KANDYDAT DO INTEGRACJI / owner do potwierdzenia]
│   │   ├── lib/assistant/sources.ts                      [REUSE / adapter ACG SG Runtime]
│   │   ├── components/benchmark-finder/
│   │   │   └── benchmark-finder-client.tsx               [ISTNIEJE / brak redesignu]
│   │   └── scripts/run-forecast-production-operations.ts [REUSE / existing CLI]
│   └── dashboard-preview/                               [ISTNIEJE / istniejący widok i stany]
├── tooling/Benchmark-Forecasting/                        [ISTNIEJE / nie zmieniać matematyki bez mandatu]
└── .github/workflows/forecast-production-operations.yml  [ISTNIEJE / ewentualny reuse po preflight]
```

Węzły z nazwą `production-operations` to **istniejące nazwy modułów Forecast**, a nie deklaracja pracy na innym środowisku. Nowy cienki orkiestrator lub adapter wolno dodać tylko wtedy, gdy analiza potwierdzi lukę, a aktualny resolver `Code Routing / Code State / ACTUAL`, profil i G1 dopuszczą dokładne ścieżki. Obowiązuje `READ FROM LEGACY — WRITE TO CANONICAL OWNER`; nie mutować shared ACG z niewłaściwego profilu.

## 5. Roadmapa END-TO-END, Business DoD i rejestr wykonania

### 5.1. Końcowy Business Definition of Done — **wyłącznie Development**

Wszystkie `FINAL-01–10` muszą być potwierdzone na rzeczywistym SG2 Development i właściwym kodzie/danych/uprawnieniach. Kontrolowane replay/awarie mogą działać na dopuszczonych izolowanych zakresach Development, nie zmieniając niezależnych zasobów. **PR, CI PASS i sam endpoint nie zastępują działania produktu.**

| ID | Obowiązkowy wynik | Sposób odbioru i dowód |
| --- | --- | --- |
| **FINAL-01** | **10 poprawnych instrumentów i `READY` całej przyjętej macierzy.** | Metadane i decyzje o ID. Dla każdej dopuszczonej tożsamości/horyzontu osobno `EXISTS`, status, zgodność, freshness, licencja i autoryzowany readback; przyjęte warianty mają `READY`, a `MISSING/STALE/NOT_PREPARED` **nie zaliczają odbioru**. Wyłączenia tylko przez resolver i przyjętą decyzję zakresową. |
| **FINAL-02** | **Prawidłowy T0, historia i uczciwa sprawdzalność.** | Historia/training origin, wersje wejścia, proveniencja, otwarte i dojrzałe cele. Raport historyczny klasyfikuje strict PIT, reconstructed i prospective. Dla przyjętego okna strict PIT: dowód historycznych wartości i metadanych, transformacji, selekcji parametrów i kalibracji według as-of. Ograniczenia tylko według jawnej polityki Ownera. |
| **FINAL-03** | **Rzeczywisty, terminowy automatyczny przyrost nocny Development.** | Cut-off danych wejściowych i termin gotowości są mierzalnie ustalone na podstawie E1 i zatwierdzone przy jego rozliczeniu przed E2. E2 dowodzi ich dotrzymania w co najmniej jednym **rzeczywistym, automatycznym** cyklu poza Codespace: nowy lawful origin → przygotowanie i zapis → autoryzowany readback z timestampami publikacji, startu i zakończenia. Dodatkowy cykl lub kontrolowany replay tych samych danych dowodzi idempotencji i `NO_OP` **tylko po potwierdzeniu braku nowej dopuszczalnej obserwacji i dojrzałych celów**. Spóźniona lub brakująca oczekiwana publikacja, błąd/odmowa Source i niepewny wynik są raportowane oddzielnie, bez fałszywego `NO_OP`. Replay miesięcznej weryfikacji nie udaje rzeczywistej historycznej publikacji. T0 i cursory są środowiskowo właściwe dla Development. |
| **FINAL-04** | **Idempotencja, rewizje, awarie i LKG.** | Dowody przerwania, resume, równoległości, spóźnionego Actual, prefiksowej rewizji, awarii Source i braku nowej publikacji. Zachować opublikowane wartości prognoz, nie przesunąć kursora przez nieukończony zakres, nie przeciekać do innych organizacji. |
| **FINAL-05** | **Szybki Finder bez interaktywnego compute i dodatkowych potwierdzeń użytkownika.** | Co najmniej 100 prób Development (w tym ≥20 pierwszych po nowej sesji), wszystkie 10 serii, 4 modele i reprezentatywne kadencje; od wyboru do renderu, raport P50/P95, proponowane P95 ≤3 s po akceptacji Ownera. Żadne kliknięcie nie uruchamia fittingu, pełnego backtestu, pobrania Macrobond ani nowego zadania. Przy ważnej sesji zmiany wyborów nie uruchamiają interaktywnych potwierdzeń Clerk/E1; zbędne wywołania identyfikowane i usunięte, konieczna serwerowa autoryzacja zachowana. |
| **FINAL-06** | **Jeden działający scenariusz kategorii kosztowej/PCI.** | Właściwy zaakceptowany entrypoint w Development czyta przygotowany wynik z prawidłową walutą, jednostką, okresem, proweniencją i prywatnym kontekstem; obca organizacja/zasób — odmowa. Nie mylić przygotowania kontraktu z rzeczywistą konsumpcją. |
| **FINAL-07** | **Jeden działający scenariusz ACG.** | Adapter SG Runtime w Development generuje uprawniony, minimalny kontekst i bezpiecznie prezentuje metryki zgodnie z ich klasą PIT; `inputAsOf` nie jest dowodem strict PIT. Test nieuprawnionego podmiotu, niedostępnej serii i obcej organizacji. Zmiana shared ARCHITECTURE nie następuje z mandatu SG2. |
| **FINAL-08** | **Rozszerzalność portfela.** | Już licencjonowana i dopuszczona seria kontrolna spoza portfela 10 benchmarków albo odwracalny fixture bez danych prywatnych przechodzi kwalifikację, Current, Verification i deltę tym samym pipeline’em. Próba nie wykorzystuje HWWI, nie dodaje serii do portfela i nie wymaga zakupu nowego źródła. |
| **FINAL-09** | **E1, licencja i izolacja przy minimalnym tarciu, także po zmianie organizacji.** | Dla ważnej sesji i praw do nowej organizacji serwer automatycznie weryfikuje jej kontekst i autoryzuje `forecast.read` **bez dodatkowego interaktywnego potwierdzenia**; stary kontekst nie może autoryzować nowej organizacji. Dla braku praw w nowej organizacji, obcego zasobu/roli, cofniętego grantu lub wygasłej sesji następuje odmowa lub rzeczywiście wymagane ponowne uwierzytelnienie; bez ujawnienia danych poprzedniej lub obcej organizacji. Test obejmuje **oba wyniki przełączenia organizacji**, revocation/recency i izolację cache/żądania. Zachować licencję oraz brak niedozwolonych pól w logach/ACG. |
| **FINAL-10** | **Faktycznie uruchomione i odebrane Development.** | Zgodne SHA, CI, działający runtime i worker, powiązanie właściwego Neon Development, automatyczny job i monitoring, dowody `FINAL-01–09`, pozytywny end-to-end UX, recovery, rzeczywisty szacunek miesięcznego kosztu oraz decyzja Ownera o odbiorze. |

Dodatkowe kryterium formalnego zamknięcia FINAL-AS-BUILT opisuje §5.6. Business DoD FINAL-01–10 pozostaje bez zmian.

### 5.2. Etapy i numerowane taski wykonawcze

#### E1 — Kwalifikacja, reuse i działający pilot (Development)

**Wynik:** kwalifikacja 10 instrumentów, macierz wariantów i przegląd istniejących artefaktów; rzeczywisty, reprezentatywny pilot Brent ICE w Finderze Development z Current i Verification, po potwierdzeniu `READY`; dowód działania dopuszczonych semantyk miesięcznych z serii dziennych; pomiar kosztu, opóźnień, PIT i liczby zbędnych wywołań Clerk/E1. Drugi benchmark tylko wtedy, gdy jest konieczny do reprezentatywnego odbioru, i wyłącznie z pozostałej dziewiątki z §2.2.

**Mandat:** wyłącznie po akceptacji PDR/roadmapy i osobnym `URUCHOM ETAP E1` Ownera. Full Autopilot w dozwolonych granicach Dev; specjalny koszt/Source/grant zachowuje osobną, dokładną zgodę, jeśli rzeczywiście wymaganą.

| Task | Zakres / komponenty | Owner / zależności | DoD / wymagany dowód |
| --- | --- | --- | --- |
| **E1-T01** | Skwalifikować 10 instrumentów, legalną macierz wariantów oraz istniejące `public`/restricted artefakty. `porr-demo-forecast-portfolio.ts`, resolver, Neon/Source. | SG2 Platform/Market Data + SG Runtime; równolegle z T02. | Macierz 10 ID i owner rozbieżnych definicji; dokładne role/widoki/liczniki; `REUSABLE/STALE/MISSING/WRONG_ID` i gotowość faktycznego readbacku. |
| **E1-T02** | Sprawdzić dla portfela po aneksie skuteczny przepływ Development Source → ingest → worker → persist → read; E1/Clerk, harmonogram/role, źródłowy PIT/licencję, entrypointy kategorii i ACG, routing oraz kalendarze publikacji Source. | SG Runtime + Forecast Operations + Source i właściwi owners; równolegle z T01. | Aktualne powiązania Dev, wymagane dopuszczenia, macierz as-of, granice Source/ARCHITECTURE, mapa publikacji i wstępne możliwości terminowe oraz dowód, które wywołania Clerk/E1 są zbędne. Nie wymagać wyniku tej próby przed przyjęciem Karty. |
| **E1-T03** | Zweryfikować reuse dziennego Brent ICE; uzupełnić wyłącznie dozwolone braki potrzebne do pilota. Przetestować dopuszczone przez resolver miesięczne semantyki prognoz z serii dziennych. Drugi benchmark wykorzystać tylko przy konieczności reprezentatywnego odbioru, z pozostałej dziewiątki w §2.2. | Forecast + Market Data; po kwalifikacji i dozwolonych dostępach. | Autoryzowany Current i Verification dla pilota, T0, origin, dojrzałe i otwarte cele, proweniencja i klasyfikacja PIT; dowód testu miesięcznych semantyk; delta, kontrolowany replay i idempotencja. `NO_OP` tylko przy braku nowego wejścia i należnych celów; osobno błędy Source i spóźnione publikacje; rzeczywisty koszt. |
| **E1-T04** | Odczytać wynik w istniejącym Finderze, zmierzyć UX i koszty zewnętrzne; sprawdzić płynną sesję i zmianę organizacji. | SG Runtime + Dashboard + Forecast Operations; po T03. | Działający pilot z autoryzowanym renderem Current i Verification, bez fittingu, backtestu lub pobrania Source po kliknięciu i bez zbędnych potwierdzeń; P50/P95 od wyboru do renderu, koszty i liczba wywołań Clerk/E1; oba wyniki przełączenia organizacji, wygaśnięcie sesji, cofnięcie dostępu oraz izolacja starego kontekstu, cache i żądań w toku. Wynik prób nocnego cut-off i czasu przetwarzania umożliwia ustalenie SLO przy rozliczeniu E1. Dowód exact SHA/Neon Dev. |

**Aneks E1-T02/T03 — DEC-09.** E1-T02 kwalifikuje działające przyjęcie do istniejącej kolejki dla tożsamości `SERVICE`: dokładny zasób `b_c1_cl`, tylko Development, właściciel operacyjny, jednoznaczne powiązanie środowiska, jeden writer, techniczne porcjowanie originów, pomiar kosztu i plan wycofania. Tryb `UNMETERED` oraz warunki przełączenia określa DEC-10. E1-T03 przeprowadza rzeczywisty automatyczny cykl Brent z zaakceptowanego wejścia i kontrolowany replay; zapisuje identyfikatory przyjęć i zadań, rzeczywiste użycie budżetu, aktualizację Current i Verification, wynik `NO_OP` przy braku zmian oraz dowody braku duplikacji. Aktywacja wymaga wcześniejszego potwierdzenia konfiguracji i obowiązujących szczególnych dopuszczeń. To rozszerzenie dotyczy tylko pilota. Odbiór portfela pozostaje w zatwierdzonej roadmapie, a wykonanie E2 wymaga odrębnego mandatu.

**DoD E1:** działający pilot z autoryzowanym Current i Verification w Finderze Development; testy dopuszczonych miesięcznych semantyk z serii dziennych; udokumentowane wykonanie delty i replay oraz testy UI, izolacji i wydajności z T04; wiarygodny status wszystkich 10 instrumentów; zakres reuse/braków; koszty i luki; wiarygodny plan domknięcia E2. **Przy rozliczeniu E1 Owner przyjmuje wynikający z pomiarów cut-off i termin gotowości danych/wyników, stosowne do kalendarzy serii, albo jawnie rozstrzyga ograniczenie.** Nie wymaga się znajomości tych godzin przed próbą E1. Jeżeli źródło, licencja lub PIT uniemożliwia przyjęte wymaganie, zachować `CZĘŚCIOWY` lub `ZABLOKOWANY` i przed E2 uzyskać odpowiednią decyzję Ownera. Nie udawać wykonania reszty portfela.

#### E2 — Kompletny produkt, automatyzacja i odbiór END-TO-END (Development)

**Wynik:** pełna zaakceptowana macierz 10 benchmarków `READY`, trwałe Current/Verification, naturalny przyrost poza ścieżką użytkownika, płynny przygotowany odczyt w Finderze, działający konsument kosztowy i ACG, monitoring i **kompletny odbiór FINAL-01–10 w Development**.

**Mandat:** dopiero po rozliczeniu E1 i osobnym `URUCHOM ETAP E2`. Codex wykonuje wszystkie dozwolone taski E2 autonomicznie, również zwykłe zmiany kodu, testy, CI, commit/push/PR, dozwolony merge oraz autoryzowane uruchomienie Development; bez ponownych pytań o rutynowe kroki. Bez przejścia na inne środowiska i bez działań poza rzeczywistą właściwością SG2. Istotne nowe koszty/granty/własność wymagają właściwego rozstrzygnięcia; zadania niezależne trwają dalej.

| Task | Zakres / komponenty | Owner / zależności | DoD / wymagany dowód |
| --- | --- | --- | --- |
| **E2-T01** | Domknąć portfel 10 serii, pełny reuse + uzupełniający bootstrap i T0, dojrzałe/otwarte Verification, klasyfikację PIT. | Forecast Runtime + Market Data; po E1 i akceptacji ewentualnych zmian portfela/PIT. | `READY` dla każdego przyjętego wariantu w realnym odczycie; dokładne liczniki, identity, freshness, provenance, PIT i brak niezapisanych braków. `FINAL-01/02`. |
| **E2-T02** | Przyrostowy koordynator, rzeczywisty nocny scheduler i trwałe uruchomienie Development; retry, rewizja, prawidłowy `NO_OP`, telemetry. | Forecast Operations + SG Runtime; logika może powstawać równolegle z T01, aktywacja portfela po gotowym T01. | Wykazany automatyczny lawful przyrost i readback **przed zatwierdzonym po E1 terminem gotowości**, z datami/czasami i rozdzieleniem braku pracy od problemu Source; replay no-op tylko przy potwierdzonym zerowym przyroście i braku matured targets, kontrolowane awarie, spójny cursor, monitoring/recovery, koszt. `FINAL-03/04/08`. |
| **E2-T03** | Prepared-only Finder oraz brak ponownych interaktywnych wywołań Clerk/E1 w normalnej sesji, także po uprawnionym przełączeniu organizacji; zaufany kontekst bezpiecznie reuse. | SG Runtime + Dashboard; równolegle z T02 po rozpoznaniu źródła w E1. | Istniejący UX, brak fittingu i dodatkowego logowania, pomiary P50/P95 dla portfela 10 instrumentów według FINAL-05, prawidłowe stany braków i odmów, oba rezultaty zmiany organizacji, weryfikacja odrzucenia starego kontekstu/cache i test revocation. `FINAL-05/09`. |
| **E2-T04** | Dwa konkretne przypadki konsumpcji przygotowanego Forecast w kategorii kosztowej/PCI i ACG. | SG Runtime + właściwi consumer owners; E1 wybiera entrypoint, test po gotowym T01. | Dwa rzeczywiste autoryzowane scenariusze, prawidłowe jednostki/okres, licencja/tenant i PIT, odmowy obcych organizacji; bez niezleconych zmian shared ACG. `FINAL-06/07/09`. |
| **E2-T05** | Pełna integracja i odbiór Development, monitoring, koszt, restart/recovery, rejestr finalnych dowodów. | SG Runtime + Forecast Operations + Owner SG2; po T01–T04. | Działający end-to-end Dev, wszystkie `FINAL-01–10` z rzeczywistymi dowodami; brak dodatkowego recenzenta tylko „dla pewności”; właściwe PR/SHA/CI/run, raport kosztu, niezamknięte braki i jednoznaczna decyzja Ownera o odbiorze. |

**Wykonanie E2 po odrębnym mandacie.** E2-T01 używa jednej zakwalifikowanej macierzy 10 benchmarków z resolvera i wspólnego bootstrapu z reuse, z osobnym wynikiem kwalifikacji, T0 i klasą PIT dla każdego wariantu. E2-T02 wykorzystuje tę samą macierz do pracy przyrostowej, wznowienia oraz kontroli aktualności i uprawnień podczas każdego przebiegu. E2-T03–T05 zachowują pełne testy autoryzowanego Findera, PCI i ACG oraz wspólny odbiór Development według `FINAL-01–10`.

**DoD E2:** wszystkie `FINAL-01–10` dla portfela 10 instrumentów mają status `ZAKOŃCZONY` i dowody z Development; rzeczywisty codzienny proces pracuje bez Codespace, a użytkownik korzysta z Findera bez dodatkowego potwierdzania tożsamości. Brak któregokolwiek obowiązującego kryterium oznacza `CZĘŚCIOWY` lub `ZABLOKOWANY`, nie fikcyjny sukces.

### 5.3. Autonomia, kolejność, prawa i STOP

**Zasada centralna:** `ONE STAGE → ONE EXPLICIT OWNER MANDATE → FULL AUTOPILOT FOR ALL AUTHORIZED TASKS → STAGE CLOSEOUT → STOP`. W tej Karcie są dwa etapy, zatem **dwa osobne mandaty etapowe**, niezależne od wcześniejszej akceptacji projektu. Owner nie autoryzuje każdej poprawki, commitu, testu, PR czy zwykłej decyzji technicznej.

- **Autonomia Codexa:** samodzielny preflight właściwego zakresu, implementacja, aktualizacja testów, usuwanie błędów, odtwarzanie testów, commit/push/PR, dozwolony merge, prawidłowy start Dev, kontrola jakości i końcowy handoff. Nie tworzyć nieprzewidzianych bramek „manual review”, „drugi recenzent” ani powtórnej zgody na uprzednio autoryzowaną operację. Gdy GitHub/kanon **rzeczywiście** wymaga review, nie obchodzić go ani nie tworzyć pozornych dowodów; blokuje się tylko odpowiedni zakres.
- **Zachowanie E1:** bez interaktywnego potwierdzania uprawnień podczas normalnej sesji użytkownika, ale bez wyłączenia obowiązkowej autoryzacji każdej chronionej operacji. Nie obejść licencji, tenant isolation ani cofnięcia uprawnień przez zaufanie do samego ekranu Findera.
- **Własność i zależności:** E1 może równolegle kwalifikować metadane i diagnozować runtime; E2 może równolegle rozwijać scheduler, Finder i adaptory, ale odbiór zależy od prawidłowych wyników Forecast. Nie rozpoczynać E2 przed nowym mandatem. Potrzeby współdzielonego ACG rozliczać odrębnie przez jego ownera, bez samowolnego zapisu w cudzym profilu.
- **Istotne STOP:** brak mandatu na aktywny etap; nowy przywilej, niedopuszczony Source/licencja lub koszt; niewłaściwy owner/path; niebezpieczne naruszenie LKG; obowiązująca chroniona bramka; niepewność danych. Zatrzymać konkretne operacje, kontynuować pozostałe dozwolone taski danego etapu i przedstawić **jedną skonsolidowaną decyzję**, zamiast serii mikropytań.
- **Czas i koszt:** rzeczywisty zakres, pokrycie PIT, czas delty i licencjonowane requesty mierzy E1. E2 używa tych dowodów i nie tworzy fikcyjnych terminów, nowej infrastruktury ani pustych review tylko w celu formalnej zgodności.
- **PMOS/PHR:** PDR pozostaje jednym rejestrem decyzji i przebiegu; prawdziwe dowody są linkowane do właściwych systemów, nie kopiowane do osobnych plików roadmapy.

**Zależność od usprawnienia CI.** Właścicielem ewentualnych zmian wspólnego SDK, Source Governance, kontrolerów i zasad kwalifikacji według wpływu jest **Architecture Platform/Governance** w istniejącym projekcie [Development & Release Optimization (`ARCH-DEV-RELEASE-OPT-20261121`)](../ARCHITECTURE/spendguru-development-release-optimization.md). Forecasts przekazuje przypadek i wymagania jako materiał wejściowy. Uproszczona ścieżka CI może być użyta dopiero po rzeczywistym przyjęciu i aktywacji przez właściwych właścicieli. Pilot E1 korzysta z obowiązującej ścieżki i jest niezależny od tej zmiany. Aneks określa sposób przyszłej realizacji E2, który pozostaje `NIE_ROZPOCZĘTY` do odrębnego mandatu.

### 5.4. Rejestr realizacji (w tej samej Karcie)

Statusy etapów i tasków: `NIE_ROZPOCZĘTY`, `W_TOKU`, `CZĘŚCIOWY`, `ZABLOKOWANY`, `ZAKOŃCZONY`.

Statusy i dowody poniżej pochodzą z rozliczenia sprzed aneksu. Kolumna następnych działań uwzględnia zakres 10 benchmarków. Status E1 i jego zadań może się zmienić po nowej weryfikacji DoD.

| ID | Owner / miejsce | Status | Daty; taskId; PR/SHA/CI/run/test | Dowód rzeczywisty | Brak / następny krok |
| --- | --- | --- | --- | --- | --- |
| E1 | SG2 · Development | CZĘŚCIOWY | 2026-11-23 · SG2-BSDC-PRECOMPUTED-FORECASTS-E1-20261123 | Dzienny Brent ICE działa w chronionym odczycie. Miesięczne HWWI wymaga proweniencji Source i dopuszczenia producenta. | Wznowić od odczytu Brent ICE według punktu wznowienia po aneksie. |
| E1-T01 | SG2 Platform + Forecast | CZĘŚCIOWY | 2026-11-23 · odczyt Neon Development | Zidentyfikowano 11 kandydatów, 3 niedopasowane kontrakty fixed i zapisane artefakty. Liczba wierszy public: 234 Current, 271 Verification, 95 Rolling Daily. | Domknąć kwalifikację portfela 10 benchmarków, decyzje o odpowiednikach, licencje i dowody PIT. |
| E1-T02 | SG Runtime + Source + Forecast Ops | CZĘŚCIOWY | 2026-11-23 · runtime 2712ff7718e1ee8f6478df08f7eef41ee84c5be9 | Powiązania Development, historyczne wykonania workerów, odczyt SG Runtime, ścieżki PCI i ACG oraz wygaśnięcie grantów kolejki i workera potwierdzone. | Potwierdzić kalendarze i licencje dla pozostałego portfela. Doprecyzować grant oraz limit tylko dla potrzebnych nowych operacji. |
| E1-T03 | Forecast + Market Data | ZABLOKOWANY | 2026-11-23 · Brent ICE b_c1_cl i HWWI hwwi_gb_ironsteel_2021_eur | Brent ICE, model naive, Current i Verification AVAILABLE dla danych do 18.11.2026. HWWI zwraca NOT_AVAILABLE mimo zapisanych przebiegów. | Ponownie zweryfikować dzienny Brent ICE i dopuszczone wersje miesięczne z serii dziennych; wykonać niezbędną deltę i replay w dozwolonym zakresie. |
| E1-T04 | SG Runtime + Dashboard | CZĘŚCIOWY | 2026-11-23 · Finder Development i zabezpieczone GET | Sesja otwiera Finder bez dodatkowego potwierdzenia. Brent ICE dostępny w API, obcy kontekst testowy i brak sesji bez zwrócenia danych. | Sprawdzić render pilota i semantyki miesięczne, zmierzyć wydajność UI oraz wykonać testy przełączenia organizacji i cofnięcia dostępu. |
| E2 | SG2 · Development | NIE_ROZPOCZĘTY | — | — | Wymaga rozliczenia E1 i osobnego mandatu |
| E2-T01 | Forecast + Market Data | NIE_ROZPOCZĘTY | — | — | Pełna macierz 10 benchmarków i T0 |
| E2-T02 | Forecast Operations | NIE_ROZPOCZĘTY | — | — | Automatyczny cykl Dev |
| E2-T03 | SG Runtime + Dashboard | NIE_ROZPOCZĘTY | — | — | Prepared UI i płynna sesja |
| E2-T04 | SG Runtime + owners konsumentów | NIE_ROZPOCZĘTY | — | — | Dwa autoryzowane odczyty |
| E2-T05 | SG2 + Owner | NIE_ROZPOCZĘTY | — | — | Wszystkie FINAL i realny odbiór |

**Bieżący mandat:** wyłącznie E1, dyspozycja Ownera z 23.11.2026. **Ostatnie rozliczenie etapu:** CZĘŚCIOWY. **Decyzja o starcie E2:** BRAK. Aneks aktualizuje zakres E1 w granicach dotychczasowego mandatu.

**Punkt wznowienia E1.** Zacząć od kwalifikacji zapisanego Current i Verification Brent ICE dla kadencji dziennej oraz dopuszczonych wariantów miesięcznych z wejść dziennych. Potwierdzić zgodność fingerprintu, aktualność danych, licencję i autoryzowany odczyt. W Finderze Development wykonać rzeczywisty render, pomiar od wyboru do wyświetlenia oraz testy sesji, organizacji i cofnięcia uprawnień. Deltę i replay wykonać w granicach ważnych uprawnień. Drugi benchmark z §2.2 wykorzystać tylko wtedy, gdy jest potrzebny do odbioru.

**Wnioski Source/Forecast po aneksie.** Pozycje z [PR #1310](https://github.com/profitia/SG-dev/pull/1310) dotyczące wyłącznie HWWI (proweniencja okresu, publikacja, licencja, płatne pobranie i przygotowanie) nie są już wymaganiami projektu. Dla pozostałych benchmarków odnowienie kolejki lub workera pozostaje potrzebne, jeśli odtwarzanie i wymagane testy delty wymagają nowego przebiegu. Wniosek kieruje się do właściwego operatora z minimalnym zakresem. Source włącza się do wykonania tylko wtedy, gdy dozwolony lokalny materiał nie wystarcza, po sprawdzeniu licencji i budżetu. Wspólne uprawnienia i zadania innych funkcji pozostają w użyciu przez ich właścicieli.

**Dowody E1.** Zabezpieczony odczyt dzienny Brent ICE / naive: 5 prób Current, P50/P95 0,79/1,59 s oraz 5 prób Verification, P50/P95 3,19/3,30 s. To czasy odczytów API w przeglądarce. Pomiar od wyboru do renderu Findera czeka na pełny pilot. Historyczne targety dojrzałe i otwarte są dostępne w Neon. Etykieta POINT_IN_TIME opisuje metodę targetu. Dowód vintage w historycznym momencie decyzji nie jest dostępny w użytej projekcji. Zadanie PMOS: SG2-BSDC-PRECOMPUTED-FORECASTS-E1-20261123.

#### Kontynuacja E1 po DEC-08 — 23.11.2026

Powiązanie z [historycznym rozliczeniem E1](https://github.com/profitia/SG-dev/pull/1310) i zatwierdzonym [aneksem DEC-08](https://github.com/profitia/SG-dev/pull/1311). Zadanie PMOS kontynuacji `SG2-BSDC-PRECOMPUTED-FORECASTS-E1-DEC08-20261123`. Ostatni stan E1 pozostaje **CZĘŚCIOWY**. Statusy poniżej wynikają z nowych dowodów. E2 pozostaje `NIE_ROZPOCZĘTY`.

| Zadanie | Aktualny status | Nowy dowód i pozostały krok |
| --- | --- | --- |
| E1-T01 | CZĘŚCIOWY | Potwierdzono odczyt projekcji źródłowej i istnienie artefaktów dla 10 ID. Trzy fixed/front w DEC-02, aktualność, licencja i zgodność całej macierzy pozostają do rozstrzygnięcia. |
| E1-T02 | CZĘŚCIOWY | Odczytano aktualne wersje runtime i dashboardu, status ograniczonych grantów oraz trasę autoryzowanej analityki. Potrzebny operator Forecast dla ograniczonego przebiegu i dowód uprawnień do wykorzystania wejścia. |
| E1-T03 | ZABLOKOWANY | Dzienny snapshot potwierdzony dla wejścia z 18.11.2026. Warianty miesięczne z dziennych danych mają origin z sierpnia. Nowy działający cykl Development pozostaje zależny od ważnych grantów kolejki i workera. |
| E1-T04 | CZĘŚCIOWY | Finder otwiera się w aktywnej sesji. Wyszukiwanie `b_c1_cl` zwróciło komunikat o niedostępności. Poprawka odczytu zapisanego Brent ICE w [PR #1312](https://github.com/profitia/SG-dev/pull/1312) przeszła 10 lokalnych testów transportu Findera i pickera oraz parsowanie TSX. 26 osobnych testów kadencji i historii potwierdza obie semantyki miesięczne na lokalnych danych testowych. Potrzebne kontrolowane CI, wydanie i rzeczywisty odbiór. |

**Macierz kwalifikacji**. Wszystkie serie w projekcji mają wejście dzienne. Daty poniżej są ostatnimi obserwacjami *w lokalnym źródle*, a liczniki obejmują zapisane rekordy ze statusem `AVAILABLE` (Current / Verification / Rolling Daily). Autoryzacja, świeżość i kwalifikacja wariantu są wymagane osobno do `READY`.

| ID | Potwierdzenie z danych Development | Ostatnia obserwacja | Zapisane C / V / RD |
| --- | --- | --- | --- |
| `b_c1_cl` | ICE Brent Crude, pierwsza pozycja, USD/bbl | 18.11.2026 | 18 / 26 / 15 |
| `cl_c1_cl` | CME WTI Physical, pierwsza pozycja, USD/bbl | 18.11.2026 | 24 / 24 / 12 |
| `wocaes0074` | Brent Spot FOB North Sea, USD/bbl | 23.09.2026 | 56 / 57 / 11 |
| `bz_c1_cl` | CME Brent Last Day, pierwsza pozycja, USD/bbl. Metodologia roll wymaga potwierdzenia. | 18.09.2026 | 18 / 16 / 8 |
| `qm_c1_cl` | NYMEX E-mini, pierwsza pozycja, USD/bbl. Metodologia roll wymaga potwierdzenia. | 18.09.2026 | 16 / 18 / 8 |
| `hg2027g_cl` | CME Copper, 24.02.2027, USD/lb. Rozbieżność z LME/front. | 21.09.2026 | 16 / 24 / 9 |
| `lmeofcucashask` | LME Copper Cash Seller & Settlement, USD/t | 17.09.2026 | 30 / 44 / 8 |
| `hg_c1_cl` | CME Copper, pierwsza pozycja, USD/lb. Metodologia continuous wymaga potwierdzenia. | 23.09.2026 | 16 / 24 / 8 |
| `ehr2027g_cl` | CME North European HRC, 26.02.2027, EUR/t. Kontrakt fixed. | 18.09.2026 | 16 / 10 / 8 |
| `lmescusd20270226` | LME Steel Scrap CFR Turkey, 26.02.2027, USD/t. Kontrakt fixed. | 18.09.2026 | 16 / 16 / 8 |

**Brent ICE / naive.** Odczyt Neon potwierdził T0 01.01.2024, pierwszy rzeczywisty origin 02.01.2024, ostatni origin 18.11.2026, 2501 dojrzałych i 479 otwartych weryfikacji. Fingerprint zapisanego dziennego snapshotu zaczyna się od `d0b8fbcbef22`. Dla dziennego wejścia i miesięcznego celu zapisano `END_OF_PERIOD` i `MONTHLY_AVERAGE` z origin 01.08.2026. Do odbioru potrzebny jest aktualny autoryzowany render oraz potwierdzenie proweniencji i świeżości. Bieżąca projekcja nie wykazuje historycznej dostępności vintage, a `POINT_IN_TIME` oznacza semantykę targetu. Izolowane próby nowej obserwacji, dojrzewania i replay: 2 testy PASS (6 subtestów). Brak nowego dopuszczonego przebiegu Development. Granty producenta wygasły 19.11.2026 i w sprawdzonym zakresie nie ma czynnego grantu dostawcy. W tej kontynuacji brak płatnego wywołania zainicjowanego w celu przygotowania danych.

**Runtime i pomiary.** Sprawdzone live: SG Runtime `2712ff7718e1ee8f6478df08f7eef41ee84c5be9`, Render `dep-dc1v9gec6qcc73bve4l0`. Kandydat Findera `66977cf620ec4a75937748c19ddf6ae7554bed5b`. Historyczne czasy API pozostają podane wyżej. Brak nowej próby od wyboru do renderu, zatem P50/P95 UI, liczba wywołań Clerk/E1, przełączenie dwóch organizacji i revocation end-to-end pozostają otwarte. Sesja otworzyła Finder bez dodatkowego interaktywnego logowania. Dowody lokalne i dane Development nie zastępują odbioru UI.

**DEC-02–DEC-06.** DEC-02: rozstrzygnąć trzy dopasowania fixed/front, w tym giełdę LME dla miedzi. DEC-03: używać klasy reconstructed lub prospective zgodnie z dowodami do uzyskania potwierdzonych historycznych wersji wejść. DEC-04: istniejące PCI i ACG pozostają trasami do kwalifikacji, a ten przebieg nie dowodzi ich aktualnej konsumpcji. DEC-05: odroczyć zatwierdzenie P95, cut-off, gotowości i kosztu do rzeczywistego pomiaru. DEC-06: najpierw potwierdzić uprawnienie do obliczeń i publikacji z istniejącego wejścia. Ograniczony przebieg z dozwolonych lokalnych danych pozostaje do koordynacji przez uprawnionego operatora Forecast Operations. Dostarczenia wniosku i odnowienia grantów nie potwierdzono. Ustalenia z Ownerem prowadzić w aktywnej rozmowie. Odczyt potwierdził wygaśnięcie okien technicznych budżetów kolejki, workera i dostawcy. To polityki wewnętrzne Source, niezależne od limitu u Macrobond.

**Najbliższy krok.** Owner dopuścił źródłowy commit PR #1312 do kontrolowanego CI. [PR #1313](https://github.com/profitia/SG-dev/pull/1313) zawiera 24-godzinny wpis dopuszczenia. Jego publikacja podlega bramce governance. Przed późniejszym wydaniem sprawdzić wynik kontrolowanego CI, zasób Development, LKG i decyzję Ownera. Operator Forecast Operations może po potwierdzeniu licencji czasowo dopuścić jedną ograniczoną próbę delty i replay na zapisanych danych Brent ICE. Następnie wykonać render oraz pomiary E1. Status E2 pozostaje niezależny.

#### E1 — checkpoint 1.12.2026 po odbiorze częściowym

Owner przyjął działający zapisany Current Brent ICE jako częściowy wynik E1 i potwierdził cel P95 ≤ 3 s. Brak odbioru pełnego Verification, wydajności i całości E1. Mandat wykonawczy pozostaje w E1, w SG2 Development.

| Task | Stan | Dowód i najbliższa czynność |
| --- | --- | --- |
| E1-T01 | CZĘŚCIOWY | Autoryzowana historia Brent ICE do 30.11.2026. Przyrost obejmuje 8 obserwacji bez rewizji prefiksu do 18.11. Do końca T01 pozostaje kwalifikacja bieżącego portfela 10 instrumentów, rozbieżności fixed/front i licencji wariantów. |
| E1-T02 | CZĘŚCIOWY | Chroniony Current renderuje się w SG2 Development. C05 odnowił istniejący grant Verification według swojej dokładnej decyzji operatorskiej, zachowując zakres i budżet. Port 3671 obsługuje historię i Current. C05 odłożył przegląd zakresu pełnego prywatnego Findera. Potrzebne są chronione odczyty eligibility, Verification, capability/readiness i dopuszczenie dokładnego prywatnego rodzica przez Dashboard. |
| E1-T03 | CZĘŚCIOWY | Jedno istniejące zadanie Brent ICE DAILY/Naive/PIT, `cmx4c37bj00aow4v79nzqb3wr`, wykonało 5 natywnych prób w 2 min 58 s i skończyło `FAILED / RETRY_EXHAUSTED`. Zapis do 30.11, fingerprint `f0bbacaa4d4f437969eefab12a81429f2bea6984f5cc8f95b3a9348a76165aae`. Dojrzało 36 punktów, dodano 20 punktów z nowych originów i zachowano 2 501 wcześniejszych dojrzałych wyników (SHA-256 `fb92f65d81f7c3cf84a1def95915de639505d03e1bbbd97c5df12c5e8474a1fb`). Cursor 25.11, pozostają 26, 27 i 30.11. Zaksięgowano 125 wewnętrznych transakcji Source, bez nowego pobrania od dostawcy. Nie potwierdzono kosztu infrastruktury. Pełny zapis, bezpieczne dokończenie delty/replay i aktualne miesięczne semantyki pozostają otwarte. |
| E1-T04 | CZĘŚCIOWY | Osiem rzeczywistych prób Current z ważną sesją w SG2 Development dało P50 4,66 s i P95 5,22 s od wyboru do wykresu. W próbie przekrojowej osadzenie Dashboardu nastąpiło po 3,09 s, zapisany Current po 4,54 s. Ścieżka eligibility podwójnie ustala kontekst organizacji w jednym żądaniu. Oba odczyty nadal wymagają osobnego sprawdzenia uprawnień, licencji i świeżości. Finder nadal sygnalizuje brak gotowego Verification. Brak dowodu renderu pary, docelowego P95 i izolacji przy zmianie organizacji. |

Punkt wznowienia T03 to zachowany stan przyrostu po 25.11. Forecast Operations kwalifikuje przyczynę odmów podczas ustalania gotowości i domknięcie istniejącej tożsamości zadania bez pełnego backtestu. T04 prowadzi osobno usunięcie powtórzonego ustalenia kontekstu w eligibility, zachowując chroniony odczyt i audyt. Zmierzyć pełny scenariusz po uzyskaniu obu zapisanych wyników. Publikacja kodu na współdzielony Render wymaga odrębnego GO. E2 pozostaje `NIE_ROZPOCZĘTY`.

[Dowód operacyjny Verification C05](https://github.com/profitia/project-history-repository/commit/55c69ac7300576df0c85025b885ab16acbefbded) · [Finder SG2 Development](https://dev-sg2.spendguru.app/pl/dashboard/benchmark-finder)

#### E1 — checkpoint Minimum Safe Completion · 1.12.2026

- **E1-T01.** Odczyt Neon zwykłą rolą Forecast potwierdził dla wszystkich 10 benchmarków po cztery modele w zapisanych stanach Rolling Daily Current i utrzymania Verification. Daty najnowszego wejścia Current sięgają od 16.09 do 30.11.2026. Te stany nie rozstrzygają świeżości, pełnej publikacji Verification, licencji, rozbieżności portfela, miesięcznych semantyk ani kwalifikacji strict PIT.
- **E1-T03.** Bieżąca historia i odcisk Brent ICE nadal odpowiadają 30.11, kursor Verification kończy się na 25.11. Zachowane 2 501 wcześniejszych wyników i 36 nowo dojrzałych punktów pozostają punktem odniesienia do wznowienia. W lokalnym PostgreSQL z odtworzonym wzorcem blokady licznika jedna z dwóch nakładających się transakcji REPEATABLE READ zakończyła się SQLSTATE 40001. Po sekwencjonowaniu obie operacje zatwierdzono i licznik wzrósł dokładnie o dwa. Historyczne logi wdrożenia zawierają POLICY_UNAVAILABLE, bez wewnętrznego SQLSTATE. Roboczy [PR #1405](https://github.com/profitia/SG-dev/pull/1405), `9967da4a6e7f6757a1750b940ba24aeea55cbee1`, szereguje cztery chronione odczyty gotowości wyłącznie w natywnym zadaniu Verification. Izolowana próba rzeczywistej funkcji potwierdziła kolejność, przerwanie po odmowie i zachowanie współbieżności dla pozostałych ścieżek. Pełne testy, kwalifikacja i wydanie pozostają otwarte. Bez odnowienia grantu, nowych pobrań i ponowienia zadania.
- **E1-T02 i E1-T04.** [PR #1402](https://github.com/profitia/SG-dev/pull/1402), `c8b188ff7f91a1c8e497fbbb55fac021385306b6`, zachowuje pozytywne dowody Dashboard source regression, SG2 i SRM contract adoption oraz gv02 baseline. Błąd SRM dotyczy przypiętego źródła SDK wskazującego zmieniony plik Analytics Eligibility. Exact-source validation SG2 pozostaje otwarta. C03 otrzymał oba dokładne kandydaty. Brak uwierzytelnienia GitHub Packages w Codespace. C05 potwierdził ownership SG Runtime, Dashboard Preview i Identity/E1 oraz brak dopuszczenia pełnego prywatnego Findera. Potrzebne są cztery chronione odczyty i przypięcie dokładnego rodzica Dashboard dla portu 3671. POST-E2-REVIEW-01 C05 zachowuje DEFERRED_REVIEW. Pomiar wpływu poprawki na cel P95 ≤ 3 s pozostaje otwarty.

**Następny punkt E1.** Po kwalifikacji i odrębnym GO dla współdzielonego workera Forecast Operations ma dokończyć tylko brakujące originy 26, 27 i 30.11 albo ich faktyczny aktualny zakres. Po readbacku zachować dowód integralności i PIT, wykonać replay oraz odebrać wspólny render z pomiarem. E1 pozostaje CZĘŚCIOWY. E2 Precomputed Forecasts pozostaje NIE_ROZPOCZĘTY.


#### E1 — checkpoint po exact GO i dowodzie LKG · 1.12.2026

- **E1-T01 · CZĘŚCIOWY.** Zachowano potwierdzone 10 benchmarków po DEC-08. W Brent ICE `b_c1_cl` / DAILY / Naive / POINT_IN_TIME aktualne zapisane wejście kończy się 30.11, z tym samym historycznym fingerprintem `f0bbacaa4d4f437969eefab12a81429f2bea6984f5cc8f95b3a9348a76165aae`. Pozostałe warunki portfela, licencji i świeżości nadal obowiązują.
- **E1-T02 · CZĘŚCIOWY.** Kod [#1402](https://github.com/profitia/SG-dev/pull/1402) jest na main w `2fdef4e74d4ac62df5bd0719e4995d9f86755c9d`, z pozytywnym kontrolowanym API, typecheck, build i weryfikacją wynikowego `AUTHORITY_MAIN_VALIDATION` [46653974793](https://github.com/profitia/SG-dev/actions/runs/46653974793/artifacts/15494822058). Instalacyjna poprawka istniejącego schedulera pozostaje lokalna. Jej YAML i zastosowanie patcha sprawdzono, ten sam lockfile przeszedł `npm ci --install-links` w kontrolowanym CI. Aktualna konfiguracja `uscaes0302,bz_c1_cl` obejmuje `uscaes0302` spoza zatwierdzonego portfela. Brak limitu originów i potwierdzenia docelowej bazy repozytoryjnego `MARKET_DATA_DATABASE_URL`. Krok CLI zapisuje projekcje i może kolidować z natywnymi workerami. Aktywacja automatycznych zapisów, koszt pracy i scalenie instalacyjnej poprawki pozostają poza aktualną zgodą.
- **E1-T03 · CZĘŚCIOWY.** Render One-Off `job-dc7ep2tg1s2s73bcaljg` przez 43 s potwierdził dostępność zachowanego builda [LKG](https://dashboard.render.com/worker/srv-dapa40ad0e5s73f8bjm0/deploys/dep-dc53urgu01pc739erjd0) `05a7d705e1aeeae04465e59b371ea0cd5a0d4c06`. SHA-256 artefaktu `da5acf636ef2f16cc40ec635836f5dbfd8f70998a4e85baa1fd0b68a68ba8550`. Tryb `VERIFICATION_ONLY` i konfiguracja `sg2-native-forecast-worker-dev-v2` zgodne. Po warunkowym exact GO odczytano aktywny binding v3, aktywny grant v3, dozwolony budżet 4 824 z 20 000 efektów oraz pustą kolejkę aktywnych zadań. Zwykła rola rozpoznała binding v3 w SG2 Development. Jedyny możliwy operator CAS ma `SET=false` dla `profitia_ingestion_owner`. Wydanie, CAS i nowe polecenie Forecast pozostają zatrzymane przed mutacją. Stan źródłowy bez zmian, `cmx4c37bj00aow4v79nzqb3wr` ma `FAILED / RETRY_EXHAUSTED`, kursor 25.11, 2 537 dojrzałych i 463 oczekujące punkty. Poprzednie 2 501 dojrzałych zapisów są obecne. Po dopuszczeniu wznowić wyłącznie pozostające originy 26, 27 i 30.11 zgodnie z kontraktem i kontrolami exact.
- **E1-T04 · CZĘŚCIOWY.** Baseline Current na działającej wersji sprzed #1402 wyniósł P50 5,72 s i opisowe P95 6,29 s w sześciu próbach. #1402 został przyjęty w GitHub. Live SG Runtime nadal `71868a389cb3e0d6465328a2a6e34ce0105ec618`. C05 potwierdził [binding SERVICE 3671](https://github.com/profitia/project-history-repository/commit/d8ff0558b6b720c2e16bc11d7c5e33b0de0a86f3) `977aedc4-48bc-493e-86ce-c0cb4d4cf358` v1 i ważność do 30.12.2026 o 03:31:52 CET w dotychczasowym zakresie. Forecasts przygotował lokalną implementację czytającego osadzenia z rozdzieleniem originów od kanału poleceń, 14 testów PASS, SHA-256 patcha `8813153153700e10d4973858248dc615743d50a5a96c0f754cb146988e2c61ae`. Rzeczywisty 3671 wymaga jeszcze potwierdzenia właściciela Dashboard, dokładnej autoryzacji czterech GET po stronie SG Runtime i odbioru obu projekcji w przeglądarce. Nie aktywowano nowego zaufania. Cel P95 ≤ 3 s pozostaje bez zmian.

Zakres przyjętego E1, jego DoD i wcześniejsze decyzje nie zmieniają się. E2 pozostaje `NIE_ROZPOCZĘTY`.

#### E1 — transakcyjny CAS i wynik wydania Verification · 1.12.2026

- **E1-T01 · CZĘŚCIOWY.** Obowiązuje portfel 10 benchmarków po DEC-08. Bez nowych pobrań, przeliczenia portfela ani zmiany poprzednich dowodów kwalifikacji.
- **E1-T02 · CZĘŚCIOWY.** W SG2 Development zatwierdzony jednorazowy CAS przestawił wyłącznie wskaźnik wersji bindingu Verification `41343e4f-03a8-41de-bc60-4f80c6898eed`; wersja bindingu 3 → 4, rewizja Source 412 → 413. Tymczasowe `SET=true` dotyczyło tylko wpisu zarządzanego przez `neondb_owner`. Stan pełnego katalogu członkostw zweryfikowano i przywrócono przed COMMIT. Wpis `cloud_admin` nie zmienił się. Po COMMIT niezależny odczyt potwierdził oba `SET=false`, a zwykła rola rozpoznała binding v4. Grant, budżet 4 824 / 20 000, polityki i inne bindingi pozostają bez zmian. Scheduler pozostaje HOLD. Lokalny wariant kwalifikacyjny obejmuje wyłącznie ręczną kontrolę dopuszczonych ID i zatwierdzonego limitu w `sg2-development`. Przeszedł 10 przypadków kontroli zakresu i limitu; nie zawiera kroku połączenia z bazą ani writera.
- **E1-T03 · CZĘŚCIOWY / HOLD dla wydania i wznowienia.** Jedno dokładne wydanie `2fdef4e74d4ac62df5bd0719e4995d9f86755c9d` zakończyło się `build_failed` przed przełączeniem workera. Registry GitHub Packages odrzuciło poświadczenie Render przy pobraniu `@profitia/cic-core@1.6.0` z HTTP 401. [Nieudany deploy](https://dashboard.render.com/worker/srv-dapa40ad0e5s73f8bjm0/deploys/dep-dc7gcq9ksfps73ddiang). [LKG](https://dashboard.render.com/worker/srv-dapa40ad0e5s73f8bjm0/deploys/dep-dc53urgu01pc739erjd0) pozostał `live` na `05a7d705e1aeeae04465e59b371ea0cd5a0d4c06`, a binding v4 wskazuje nową rewizję. To rozbieżność operacyjna. Native Brent `cmx4c37bj00aow4v79nzqb3wr` nadal ma `FAILED / RETRY_EXHAUSTED`, `requestCount=1` i brak lease. Zachowano poprzedni dowód kursora 25.11. Bez ponownego zlecenia, rollbacku lub odczytu wartości sekretu.
- **E1-T04 · CZĘŚCIOWY.** W zwykłej sesji współdzielonego SG2 Development Finder wyświetlił zapisany Current ICE Brent, Naive/Dzienna, z datą 30.11.2026 i obiema granicami. Verification w tym scenariuszu nie był gotowy. Forecasts E1-T04 przejął przygotowanie części SG Runtime. C05 potwierdził cztery bloby lokalnej delty Dashboard na tej podstawie. Brakuje potwierdzenia przejęcia przez wykonawcę SG2-BASE-003. Pełny 3671, render Verification, pomiar po poprawce #1402 i próby izolacji pozostają otwarte. Cel P95 ≤ 3 s pozostaje obowiązujący.

**Punkt wznowienia.** Właściwy operator przywraca odczyt GitHub Packages dla istniejącego workera w najmniejszym zakresie. Po dopuszczeniu ponownego wydania i świeżym odczycie bindingu, kolejki i LKG wykorzystać ten sam zatwierdzony SHA. Dopiero po `live` zgodnego Workera uruchomić jedno natywne przyrostowe wznowienie za kursorem 25.11.2026, odczyt publikacji i reprezentatywne testy Findera. Utrzymać HOLD dla schedulera. E1 pozostaje CZĘŚCIOWY, E2 NIE_ROZPOCZĘTY.

#### E1 — odzyskanie wydania i przyrostowy odbiór Brent ICE · 1.12.2026

- **E1-T02 · CZĘŚCIOWY.** Po przywróceniu przez operatora dostępu do GitHub Packages na istniejącym workerze, odczyt przez npm z jego konfiguracji zweryfikował trzy przypięte paczki i ich SHA-512: `@profitia/advisory-widget@1.0.0`, `@profitia/cic-core@1.6.0`, `@profitia/cic-procurement@1.1.1`. Pierwszy odczyt klientem HTTP zakończył się błędem protokołu, a odczyt kontrolny klientem npm dał 3/3 PASS. [Próba npm](https://dashboard.render.com/worker/srv-dapa40ad0e5s73f8bjm0/jobs/job-dc7gtn29lscs73akeu20). Jedna zatwierdzona ponowna próba wydania `2fdef4e74d4ac62df5bd0719e4995d9f86755c9d` zakończyła się LIVE o 19:22:27 CET. Dwie instancje potwierdziły tryb `VERIFICATION_ONLY`, a zwykła rola rozpoznała zgodny binding `41343e4f-03a8-41de-bc60-4f80c6898eed` v4 w SG2 Development. [Wydanie](https://dashboard.render.com/worker/srv-dapa40ad0e5s73f8bjm0/deploys/dep-dc7guthksfps73dejrcg). Scheduler pozostaje HOLD.
- **E1-T03 · CZĘŚCIOWY.** Jedno jawne żądanie z chronionego Findera o 19:23:48 CET wznowiło istniejący job `cmx4c37bj00aow4v79nzqb3wr` dla Brent ICE `b_c1_cl`, DAILY/Naive/PIT. `requestCount` 1 → 2, korelacja `f6136a25-e043-407e-a91c-8359e99887ba`. Przebieg zakończył się o 19:25:26 CET jako `SUCCEEDED`, `FAST=READY`, `FULL=READY`, bez błędów. Dwie porcje 1+2 originy przeniosły kursor z 25.11 na 30.11. Fingerprint historii `f0bbacaa4d4f437969eefab12a81429f2bea6984f5cc8f95b3a9348a76165aae` bez zmian. Zapisano 2 537 dojrzałych i 475 oczekujących punktów (12 nowych oczekujących), zero duplikatów. Pełne wiersze 2 501 wcześniejszych dojrzałych punktów mają identyczny SHA-256 przed i po `2c011ae7f0d00e473ac834e6f0b6dff6659bb16e596afe1885f2e09d77b2579a`. Odczyt stanu nie wykazał nowego pobrania Macrobond. Współdzielony licznik Source wzrósł 4 824 → 4 893 z 20 000, bez zmiany limitu. Miesięczne semantyki z danych dziennych i odrębny replay pozostają do odbioru.
- **E1-T04 · CZĘŚCIOWY.** W zwykłej sesji współdzielonego SG2 Development rzeczywisty Finder pokazał jednocześnie zapisany Current Brent ICE dla Naive/Dzienna z datą 30.11.2026, historyczną prognozę oraz widoczne metryki sprawdzalności. To odbiór wykorzystania zapisanego wyniku, bez zaliczenia testu po #1402 na docelowej wersji Findera, czasu P95, pełnego 3671 lub pozostałych scenariuszy izolacji. E1-T01 nadal CZĘŚCIOWY dla całego portfela. E1 pozostaje CZĘŚCIOWY. E2 pozostaje NIE_ROZPOCZĘTY.

#### Punkt kontrolny E1 · 01.12.2026 · Brent ICE jako benchmark referencyjny

Owner przyjął kolejność „jeden kompletny benchmark, potem skalowanie”. W E1 pracujemy na `b_c1_cl` w SG2 Development. Zakres kwalifikacji obejmuje nadal 10 benchmarków. Business DoD i `FINAL-01–10` pozostają zamrożone. E2 pozostaje `NIE_ROZPOCZĘTY`.

| Model | DAILY / PIT | DAILY → MONTHLY / END_OF_PERIOD | DAILY → MONTHLY / MONTHLY_AVERAGE | Czas Verification DAILY |
| --- | --- | --- | --- | ---: |
| Naive | Current, FAST i FULL gotowe | Current zapisany. Verification zamówione, oczekuje na wznowienie. | Current zapisany. Świeże Verification oczekuje na odblokowanie kolejki. | 97 s |
| Damped Holt | Current, FAST i FULL gotowe | Current zapisany. Świeże Verification oczekuje. | Current zapisany. Świeże Verification oczekuje. | 136 s |
| ETS | Current, FAST i FULL gotowe | Current zapisany. Świeże Verification oczekuje. | Current zapisany. Świeże Verification oczekuje. | 117 s |
| ARIMA | Current, FAST i FULL gotowe | Current zapisany. Świeże Verification oczekuje. | Current zapisany. Świeże Verification oczekuje. | 233 s |

- **E1-T01 · CZĘŚCIOWY.** Odczyt SG2 Development potwierdził cztery zapisane modele Current i cztery stany Rolling Daily dla każdego z 10 ID. Poza Brent maksymalne daty zapisanej historii są następujące: `cl_c1_cl` 18.11, `wocaes0074` 23.09, `bz_c1_cl` 18.09, `qm_c1_cl` 18.09, `hg2027g_cl` 21.09, `lmeofcucashask` 17.09, `hg_c1_cl` 23.09, `ehr2027g_cl` 18.09 i `lmescusd20270226` 18.09. To daty wejścia w magazynie Development. Rozstrzygnięcie trzech fixed/front, aktualność u dostawcy i kwalifikacja praw portfela nadal wymagają osobnych dowodów. Nie uruchomiono obliczeń dla pozostałych dziewięciu benchmarków.
- **E1-T02 · CZĘŚCIOWY.** Wszystkie próby wykorzystały ścieżkę zapisu przez istniejącą kolejkę i workerów oraz historię do 30.11.2026. Znacznik ostatniego pobrania Macrobond pozostaje `2026-12-01T04:40:41.156Z`. Scheduler pozostaje HOLD. Wykonanie `forecast-production-operations.yml` wymaga kwalifikowanego zastąpienia dotychczasowego bezpośredniego zapisu przez chronione przyjęcie do tej kolejki w tożsamości usługi. Obecne `forecast.request` jest ścieżką HUMAN. Przeprowadzono 12/12 lokalnych sprawdzeń kandydata kwalifikacyjnego `b_c1_cl` oraz limitu originów, bez połączenia z bazą. Plan wymaga odrębnej decyzji o ograniczonej próbie E1-T02/T03 przy obecnym E2-T02 oraz przyjęcia dokładnej konfiguracji Development i limitu kosztowego. Automatyczny przebieg będzie wymagał dowodów rzeczywistego cyklu z danymi i `NO_OP`.
- **E1-T03 · CZĘŚCIOWY.** Cztery dzienne modele mają ten sam cutoff wejścia i kursor 30.11.2026. Per model zapisano 2 537 dojrzałych i 475 oczekujących punktów na 1M/3M/6M/12M, zero duplikatów po kluczu metody, origina i horyzontu. Zachowano dowód integralności 2 501 wcześniejszych punktów Naive z [PR #1418](https://github.com/profitia/SG-dev/pull/1418). Dla ośmiu miesięcznych Current zapisano po cztery horyzonty z zamkniętego listopada, z normalizacją daty do `2026-11-01`. Osiem wcześniejszych miesięcznych Verification kończy się w sierpniu i pozostaje warunkowym materiałem do reuse po dopasowaniu metody, proweniencji i fingerprintu prefiksu.
- **Verification miesięczne · bloker i wznowienie.** `cmx52yrlf00cnw4v7o315z498` dla Naive END_OF_PERIOD ma istniejące przyjęcie Source i nadal jest `QUEUED`, z `leaseVersion=0` i bez wpisu startowego. Dokładne potwierdzenie próby claim `e63b34ac-d825-41ba-a0ae-243d112ae703` zapisano o 20:19:01 CET, przed sukcesem powiązanego Current o 20:19:05 CET. Selekcja `peek` dopuściła oczekujące zadanie i utrwaliła klucz idempotencji bez uruchomienia obliczenia. Natywna powtórka w Finderze nie potwierdziła ponownego przyjęcia. Lokalny kandydat odracza następny claim do terminalnego Current i rozdziela klucz Verification przy zachowaniu tego samego zadania, dotychczasowej historii potwierdzeń oraz oryginalnego CAS dzierżawy. Lokalny PostgreSQL potwierdził 6/6 przypadków selekcji. Potrzebne są kwalifikacja pełnej granicy z Forecast Operations/Source, kontrolowane przyjęcie i wznowienie tego samego zadania. Nie przyjęto nowych zleceń Verification stojących za nierozwiązanym przypadkiem. Odrębny replay i kwalifikacja PIT miesięcznego pozostają otwarte.
- **E1-T04 · CZĘŚCIOWY.** W Finderze Development wyświetlono Current i historyczną prognozę dzienną każdego modelu oraz miesięczne Current, w tym obie semantyki. Trzy udane pomiary przełączenia modelu od wyboru do obu warstw dały 6,30 / 7,94 / 9,24 s. Czwarta próba nie zakończyła się renderem w 15 s i miała 503 na obu odczytach. To próba diagnostyczna. Udane GET Verification FAST trwały 4,05–8,57 s i przenosiły od ok. 211 do 396 kB, w tym zaobserwowano powtórne GET tej samej projekcji. Odczyt LIVE: SG Runtime `71868a389cb3e0d6465328a2a6e34ce0105ec618`, deploy `dep-dc74hitg1s2s73afgeog`, przed wdrożeniem #1402. Główna rekomendacja po porównywalnym pomiarze #1402 to współdzielenie chronionego odczytu w tym samym kontekście i ograniczenie projekcji pierwszego renderu przy zachowaniu pełnych metryk. Cel P95 ≤ 3 s pozostaje obowiązujący. Lokalna kwalifikacja poszerzonego odczytu Brent z 3671 przeszła 34/34. Fizyczny odbiór zależy od przejęcia dokładnej delty przez SG2-BASE-003, dopuszczenia zaufania i zgodnego wydania. Nie zaliczono pełnego 3671, wydajności ani izolacji po wydaniu.
- **Koszt i decyzja o skali.** Osiem miesięcznych Current miało 5,05–9,50 s na zlecenie. Łączny obserwowany czas czterech dziennych Verification to 583 s na Brent. Dla 10 identycznych delt to ok. 97 min łącznego czasu zadań Verification przy założeniu podobnej historii i sprzętu. Licznik transakcji Source zwiększył się w oknach czterech dziennych prób o 69 / 127 / 127 / 157, łącznie 480, a w oknie miesięcznych Current o 169. To zużycie wewnętrznego limitu współdzielonego, bez nowego pobrania Macrobond. Historyczny łączny czas ośmiu miesięcznych Verification wynosił ok. 3 h 27 min dla Brent. To punkt odniesienia do pełnego przygotowania, z największym udziałem ETS i ARIMA. Aktualny koszt przyrostu Verification miesięcznego i jego użycie w estymacji wymagają pomiaru po odzyskaniu kolejki. Rekomendacja: odłożyć skalowanie do czasu zamknięcia macierzy, próby automatycznej i pomiaru. E1 pozostaje `CZĘŚCIOWY`.

#### Kontynuacja E1 · 01.12.2026 · DEC-09

[Checkpoint #1419](https://github.com/profitia/SG-dev/pull/1419) pozostaje podstawą: 12/12 Current, 4/12 Verification FAST i FULL oraz otwartych osiem miesięcznych Verification. Owner zatwierdził zakres izolowanego cyklu Brent ICE. Stan operacyjny schedulera pozostaje `HOLD` do kwalifikacji `SERVICE` i spełnienia bramek wskazanych w aneksie. Pozostały zakres kontynuacji obejmuje usunięcie blokady miesięcznego Verification w istniejącej kolejce, komplet 8/8 miesięcznych wariantów z pomiarem przyrostu i replay, prywatny Finder 3671 z C05 i właściwymi właścicielami oraz poprawę i pomiar rzeczywistego odczytu. Cel P95 ≤ 3 s pozostaje obowiązujący. E1 pozostaje `CZĘŚCIOWY`, E2 `NIE_ROZPOCZĘTY`.

#### Kontynuacja E1 · 02.12.2026 · osiem miesięcznych Verification Brent ICE

- **E1-T01 · CZĘŚCIOWY.** Dotychczasowa kwalifikacja 10 benchmarków z §5.4 pozostaje podstawą. Odczyt tego przebiegu obejmuje wyłącznie `b_c1_cl`. Rozbieżności fixed/front, aktualność u dostawcy i kwalifikacja praw pozostałego portfela nadal wymagają dowodów.
- **E1-T02 · CZĘŚCIOWY.** [Chronione scalenie #1421](https://github.com/profitia/SG-dev/pull/1421) ma exact `cd9c14fd03b3ba34ab27ada982dc5579b64a1ec3` i wynikowy `main` `25c483aa6fd0f9db3bcbaa92cce99ded86c4a4e6` z identycznym drzewem. PASS [exact](https://github.com/profitia/SG-dev/actions/runs/46812980937/artifacts/15574267183) i [wynikowego main](https://github.com/profitia/SG-dev/actions/runs/46818323788/artifacts/15577660339). Jeden dopuszczony pomiar Render `job-dc7qnuek1f9s73b00bhg` potwierdził 3/3 SHA-512 GitHub Packages oraz LKG `dep-dc7guthksfps73dejrcg`, SHA-256 `90c70917f3f5ee72b0174145bc5ef1cbbf71085faac81ddbea3be1e7f4007422`. Jedno [wydanie workera w SG2 Development](https://dashboard.render.com/worker/srv-dapa40ad0e5s73f8bjm0/deploys/dep-dc7rk4m8bjmc73clovd0) LIVE o 07:29:30 CET na exact SHA. Binding Verification `41343e4f-03a8-41de-bc60-4f80c6898eed` v4 → v5, Source 421 → 422. Wpis `neondb_owner` z tymczasowym SET przywrócono przed COMMIT. Odczyt po transakcji potwierdził pierwotny stan obu członkostw i niezmieniony wpis `cloud_admin`. Pilotaż schedulera pozostaje HOLD do dopuszczenia `SERVICE` dla Brent, zgodnej ścieżki jednego writera i limitów DEC-09.
- **E1-T03 · CZĘŚCIOWY.** **12/12 Current i 12/12 Verification FAST/FULL** względem zapisanej historii do 30.11.2026. Cztery dzienne modele pozostają READY zgodnie z wcześniejszym odbiorem. Osiem miesięcznych wariantów ukończono kolejno przez tę samą kolejkę. Każdy nowy run ma 122 punkty, zero duplikatów i pełne pokrycie oczekiwanych punktów w 1M/3M/6M/12M (35/33/30/24). Osiem sum SHA-256 starszych miesięcznych zestawów identycznych przed i po. Fingerprint każdego joba odpowiada nowemu artefaktowi oraz semantyce. Weryfikacja dotyczy utrwalonej historii, a pokrycie strict PIT i kwalifikacja portfela pozostają w §6. Każdy wariant ma jedno przyjęte żądanie, rozłączne lease i brak nieudanych prób. Regresja idempotencji jest w #1421. Odbiór rzeczywistego cyklu, `NO_OP` i odrębnego replay pozostaje otwarty. Licznik workera 5 473 → 7 310 / 20 000, kolejka 48 → 55 / 1 000, bez zmiany limitów. Łącznie 1 837 zaksięgowanych transakcji Source workera i około 20 min 21 s sumy czasów ośmiu zadań. Znacznik ostatniego pobrania Macrobond pozostał `2026-12-01T04:40:41.156Z`.

| Model | Semantyka miesięczna | Job | FAST / FULL | Czas zadania | Transakcje workera |
| --- | --- | --- | --- | ---: | ---: |
| Naive | `END_OF_PERIOD` | `cmx52yrlf00cnw4v7o315z498` | READY / READY | 58,36 s | 181 |
| Naive | `MONTHLY_AVERAGE` | `cmx5r3qsm00jbw4v7jrgvq9rw` | READY / READY | 58,98 s | 181 |
| Damped Holt | `MONTHLY_AVERAGE` | `cmx5r66mm00jew4v71m0voyj0` | READY / READY | 57,19 s | 179 |
| Damped Holt | `END_OF_PERIOD` | `cmx5r8i6200jhw4v76u3ricl1` | READY / READY | 58,12 s | 179 |
| ETS | `END_OF_PERIOD` | `cmx5raqlx00jkw4v7bs249f83` | READY / READY | 153,12 s | 213 |
| ETS | `MONTHLY_AVERAGE` | `cmx5rf1oe00jnw4v7lqwdlvcl` | READY / READY | 134,15 s | 214 |
| ARIMA | `MONTHLY_AVERAGE` | `cmx5rino700jqw4v7m5mk62yo` | READY / READY | 330,77 s | 343 |
| ARIMA | `END_OF_PERIOD` | `cmx5rrct200jtw4v7rgorxtb9` | READY / READY | 370,76 s | 347 |

- **E1-T04 · CZĘŚCIOWY.** We współdzielonym Finderze SG2 Development na `c51a89d8619a9d61105c9d1aa8b54644fe390d0a` potwierdzono widoczny Current i Verification dla wszystkich ośmiu miesięcznych par model/semantyka. Trzy odczyty wymagały jednego odświeżenia. Sprawdzono cztery horyzonty ARIMA dla `END_OF_PERIOD`. W pięciu zmianach między gotowymi Naive i Damped Holt `END_OF_PERIOD` na otwartym wykresie P50 wyniósł 0,86 s, a P95 1,28 s (nearest rank). Ta wąska próba pozostawia pełny odbiór P95 ≤ 3 s otwarty. Finder zgłaszał brak potwierdzenia niektórych jawnie zleconych operacji mimo trwałego przyjęcia przez kolejkę. Stan zapisany zweryfikowano bez ponawiania. Odbiór odczytów nie zmienił liczników. HTTP 503 i pełna izolacja pozostają do odbioru. Lokalna część SG Runtime dla 3671 przeszła 36 testów transportu FAST/FULL i 15 testów osadzenia/granic. Potrzebne są przejęcie i zgodna kwalifikacja Dashboard Preview, exact zaufanie i przyjęcie środowiskowe, bez aktywacji na podstawie tych testów. [Dowody E1 w PHR](https://github.com/profitia/project-history-repository/commit/1d4377c655f15556e790b5cc114f7dbaa99b19be).

**Punkt wznowienia.** Zacząć od 12/12 zapisanych i odebranych danych Brent. Ustalić dopuszczenia do rzeczywistego automatycznego cyklu Brent i `NO_OP`, zweryfikować trwały odczyt w 3671, zachowanie po zmianie organizacji oraz porównywalną wydajność i potwierdzanie zleceń. E1 `CZĘŚCIOWY`. E2 `NIE_ROZPOCZĘTY`.

#### Wznowienie odbioru Brent ICE · 02.12.2026 · po #1439

- **E1-T01 · CZĘŚCIOWY.** Zachowano dowód 12/12 Current i 12/12 Verification FAST/FULL dla Brent ICE względem utrwalonej historii do 30.11.2026. Nie wykonano ponownego przygotowania. Ten odbiór nie kwalifikuje świeżości względem kolejnej publikacji dostawcy ani pozostałych dziewięciu benchmarków.
- **E1-T02 · CZĘŚCIOWY.** [Przebieg harmonogramu 02.12](https://github.com/profitia/SG-dev/actions/runs/46833778718) zatrzymał się na instalacji zależności SG Runtime przed wywołaniem Forecast Operations. Obecne wywołanie prowadzi do bezpośredniego zapisu z konfigurowalnym portfelem. Nie uruchomiono tej ścieżki. Profil wykonawczy pilota SG2 Development wymaga rzeczywistego dopuszczenia `SERVICE` wyłącznie dla Brent, z biznesową datą publikacji, limitem originów, rozliczanym budżetem i jednym writerem przez istniejącą kolejkę. Odczyt wskazał 55/1 000 dla Source Queue i 7 310/20 000 dla workera. Istniejący grant kolejki nie jest izolowany do zasobu `b_c1_cl`.
- **E1-T03 · CZĘŚCIOWY.** Wznowienie automatyczne, rzeczywisty replay, test idempotencji w działającej kolejce i `NO_OP` pozostają otwarte. Odbiór wymaga zapisanych potwierdzeń kolejki i pracy, dowodu nowych dopuszczonych wejść, przyrostu obu projekcji i ponowienia z tym samym kluczem bez nowych efektów. `NO_OP` wymaga potwierdzonego braku nowego wejścia i braku dojrzałych celów wymagających zapisu. Brak lub błąd oczekiwanej publikacji należy raportować oddzielnie. Koszt przygotowania ośmiu miesięcznych wariantów to 1 837 jednostek workera i 7 kolejki. Koszt rzeczywistego cyklu automatycznego pozostaje niezmierzony. Pozostałe 12 690 akcji workera nie pokryłoby 16 533 jednostek w scenariuszu dziewięciu identycznych uzupełnień miesięcznych bez reuse. Przed estymacją należy zmierzyć osobno pierwszy rzeczywisty przyrost, replay i `NO_OP` oraz wykorzystać kwalifikowane artefakty w macierzy portfela. To scenariusz obciążeniowy dla budżetu, bez założenia identycznego kosztu serii.
- **E1-T04 · CZĘŚCIOWY.** W zwykłej sesji współdzielonego Findera SG2 Development wykonano sześć prób włączenia sprawdzalności przy otwartym wykresie. Udane odczyty od kliknięcia do widocznych metryk wyniosły 5,10 s (Naive dzienna), 5,15 s (Damped Holt dzienna), 6,16 s (ETS dzienna), 1,02 s (ARIMA koniec okresu) i 1,16 s (ETS średnia miesięczna). ARIMA dzienna nie pokazała Verification w 8,55 s. Log Render potwierdził dla tej próby HTTP 503 po 5,86 s (`e2e9e8c1-4f1e-422c`) i trzy 503 dla ARIMA średniej miesięcznej w tym samym oknie. Dla pięciu ukończonych prób opisowe P50/P95 to 5,10/6,16 s. Przekroczony czas pozostał osobnym wynikiem nieudanym. Ten pomiar nie obejmuje pierwszego otwarcia karty i nie potwierdza P95 ≤ 3 s. Etap transakcji odpowiedzialny za błąd 503 pozostaje niepotwierdzony. Lokalny kandydat `b2eef4d6e0f23d8e504e8ecae2a094fd745ae777` ogranicza ponowne odczyty na aktualizacji gotowości oraz dodaje ograniczone metadane przyczyn błędów odczytu i braku zweryfikowanego potwierdzenia. Sześć lokalnych testów granic kanału poleceń przeszło. Poprawka nie była wydana ani odebrana na żywo. Żadna próba nie zleciła obliczeń.
- **3671 · CZĘŚCIOWY.** Forecasts złożył dotychczasowe delty SG Runtime i Dashboard na podstawie #1439. Lokalne drzewo `e52d71a4a805f5b6dbb021d1524092cbe2491e11` i SHA-256 patcha `ce6296d116139a7bcbec2e7f0c804f792bfe195f116dc12f3ff0fa65152d7090` obejmują FAST i FULL oraz natywne osadzenie wyłącznie do odczytu. C05 potwierdził routing obu części i brak imiennego przyjęcia po stronie Dashboard Preview. Przed aktywacją potrzebne są potwierdzenie wykonawcy domeny, kwalifikacja połączonej delty oraz dokładne dopuszczenie 3671 pod istniejącym kontekstem E1 dla czterech GET i osadzenia bez poleceń. Przełączenie organizacji, odwołanie i odmowy na prywatnym podglądzie pozostają do odbioru.

#### Kontynuacja E1 · 02.12.2026 · DEC-10

- **Stan wdrożenia · CZĘŚCIOWY.** Odczyt SG2 Development wykazał `forecast.request` w trybie `FIXED` z 32 przyjęciami na 100, a Source `sg2.forecast.queue` i `sg2.forecast.worker` w `METERED`, odpowiednio 55/1 000 i 7 310/20 000. To stan przed zmianą i zapis zużycia. DEC-10 znosi te kwoty po kwalifikacji i aktywacji, bez zerowania liczników. Wyniki 12/12 pozostają ważne dla utrwalonej historii.
- **Warunki przyjęcia.** Architecture Platform odpowiada za rozszerzenie wspólnego rejestru `forecast.request`. SG Runtime przygotowuje zgodność kolejki i workerów z istniejącym Source `UNMETERED`. Tryb ma zachować wymagane dopuszczenia, odmowy, historię, pomiar i replay w obu bazach Development. Po odbiorze należy zmierzyć pierwszy automatyczny przyrost i `NO_OP` Brent według DEC-09. Granica 3671, 503, P95 i odbiór E1 pozostają otwarte.

#### Przygotowanie środowiska · 13.12.2026

SG2-FORECASTS-PDR-SDK-ADOPTION-20261213 obejmuje wyłącznie governance. Zachowane dowody E1, stan Codespace, rezerwacje i punkt wznowienia zestawia §8. Bez zmiany wyników i mandatów E1/E2.

### 5.5. Końcowy scenariusz odbioru

Uprawniony użytkownik z aktywną sesją otwiera istniejący Benchmark Finder **w Development**. Bez powtórnych pytań Clerk/E1 przełącza się między dopuszczonymi seriami i modelami; widzi wcześniej przygotowane Current i historię Verification z prawidłowo oznaczoną proweniencją. **Przełączenie na inną organizację z aktualnym grantem skutkuje serwerową weryfikacją nowego kontekstu i poprawnym odczytem bez ponownego interaktywnego logowania; brak prawa do wybranej organizacji albo wygasła sesja skutkują odmową.** Stary kontekst i cache nie ujawniają danych między organizacjami. Odczyt wszystkich przyjętych wariantów/horyzontów ma status `READY` przez właściwą, serwerowo uprawnioną projekcję. W ścieżce wyboru nie uruchamia się fitting ani nowe pobranie Source. Zapisany Forecast jest realnie odczytywany przez działającą kategorię kosztową i adapter ACG w granicach uprawnień. **Po naturalnym przyroście rynkowym** trwały proces Dev aktualizuje wyniki automatycznie i bez duplikacji, **w dotrzymanym cut-off i terminie gotowości zatwierdzonym przy rozliczeniu E1**. `NO_OP` oznacza potwierdzony brak nowego lawful wejścia i celów do weryfikacji; brak oczekiwanej publikacji, odmowa lub błąd Source są raportowane osobno. Owner otrzymuje dowody `FINAL-01–10` i ocenia całość.

| Kryterium | Status | Evidence / decyzja |
| --- | --- | --- |
| FINAL-01 | OCZEKUJE NA ODBIÓR | — |
| FINAL-02 | OCZEKUJE NA ODBIÓR | — |
| FINAL-03 | OCZEKUJE NA ODBIÓR | — |
| FINAL-04 | OCZEKUJE NA ODBIÓR | — |
| FINAL-05 | OCZEKUJE NA ODBIÓR | — |
| FINAL-06 | OCZEKUJE NA ODBIÓR | — |
| FINAL-07 | OCZEKUJE NA ODBIÓR | — |
| FINAL-08 | OCZEKUJE NA ODBIÓR | — |
| FINAL-09 | OCZEKUJE NA ODBIÓR | — |
| FINAL-10 | OCZEKUJE NA ODBIÓR | — |

### 5.6. AS-BUILT i historia zamkniętych cykli

| Cykl Forecasts | Baza przyjęta przez Ownera | BUSINESS_OUTCOME | Closeout cyklu | FINAL-AS-BUILT |
| --- | --- | --- | --- | --- |
| C01 · otwarty | [Karta 1.0](https://github.com/profitia/SG-dev/blob/b819bcc77b3b7efb2db06c3d630980c4ea47bc01/Canon/proposals/bsdc/SG2/BSDC-20261123-SG2-PRECOMPUTED-FORECASTS.md) i decyzje z §0 oraz §5.4 | Częściowy, wykonanie E1 wstrzymane, E2 nierozpoczęty | Otwarty | `AS_BUILT_STATUS = PLANNED`, bez freeze |

**FINAL-AS-BUILT** należy do E6. Odpowiada za niego agent prowadzący SG2 przy zamknięciu E2-T05 lub w dopuszczonym epilogu zamknięcia cyklu. W razie świadomego ograniczenia zakresu przez Ownera dokumentuje decyzję, faktycznie odebrany zakres i niespełnione kryteria. Dowody gromadzi w §5.4. Pozostają dwa etapy, dziewięć zadań i niezmienione FINAL-01–10.

Planowana stała ścieżka to `Canon/proposals/bsdc/SG2/BSDC-20261123-SG2-PRECOMPUTED-FORECASTS-as-built.md`. Pierwsza wersja v1.0 opisze stan wyjściowy, użytkowników i rzeczywiste scenariusze, porównanie wyników z baseline wraz z metodą pomiaru, architekturę Runtime i Dashboard, kontrakty, dane, bezpieczeństwo i izolację tenantów, integracje, eksploatację i odtworzenie, instrukcję dla developera, dowody, ograniczenia i historię zmian. Metryka powiąże wersję i datę freeze z PDR, odebraną rewizją oraz faktycznymi wydaniami i deploy ID. Luki oznaczyć `NOT_VERIFIED`, wyłączenia uzasadnić.

Warunkiem PASS jest kontrola kompletności i zgodności z dowodami wg BSDC §6.5, chroniona publikacja na `main`, odczyt pliku i pełnego SHA, potwierdzenie odsyłaczy w obie strony oraz wpis wersji, daty, zakresu i linku przypiętego do commita w tym rejestrze. Kolejne cykle aktualizują ten sam plik i wskazują poprzedni freeze. Przy `PERSISTENCE_BLOCKED` zachować materiał, przyczynę i krok naprawy. Formalne zamknięcie pozostaje otwarte, wynik biznesowy rozlicza się osobno.

### 5.7. Live Check & Correction

`LCC_STATUS = NOT_STARTED` dla Forecasts w SG2 Development. Brak przekazania do eksploatacji i wyznaczenia właściciela eksploatacji. Punktem odniesienia do wznowienia jest R0 (§8), odbiór FINAL-01–10 pozostaje otwarty. Przy przekazaniu zapisać datę, podstawę, właściciela, zakres i zweryfikowaną wersję, status odbioru i otwarte kryteria. Rejestr obserwacji jest pusty. Każdy rzeczywisty wpis w tym miejscu otrzyma ID, cykl, datę, źródło, wpływ, klasyfikację, właściciela, dowód, status, decyzję, mandat oraz powiązane zadanie i wynik.

## 6. Decyzje, koszty i otwarte ryzyka

| ID | Temat | Status/decyzja Ownera i moment technicznej weryfikacji |
| --- | --- | --- |
| DEC-01 | Zakres środowiskowy | **USTALONE przez Ownera: DEVELOPMENT ONLY.** Nie rozszerzać ani listy tasków, ani odbioru poza Development. |
| DEC-02 | 10 biznesowych instrumentów i ich odpowiedniki | **Reguła:** nie zamieniać fixed na front ani giełdy bez jawnej decyzji. E1 uzyskuje metadane i wskazuje dokładne rozbieżności, a Owner rozstrzyga przed E2, jeśli dotyczą zakresu. |
| DEC-03 | Minimalne okno i pokrycie strict PIT | **DO DECYZJI OWNERA** dla docelowego DoD: określić wymaganą regułę albo warunkowy próg z jawną ścieżką rozstrzygnięcia po E1. Nie żądać historycznego dowodu przed wykonaniem E1. |
| DEC-04 | Dwa scenariusze konsumpcji | **DO AKCEPTACJI OWNERA:** jeden scenariusz kategorii kosztowej/PCI, jeden ACG. Techniczny entrypoint, owner, licencja i projekcja wynikają z E1. Niemożliwość w granicy SG2 wymaga jawnej decyzji przed E2. |
| DEC-05 | P95, cut-off, termin gotowości, koszty | **P95 ≤ 3 s potwierdzone przez Ownera 1.12.2026.** Reprezentatywna próba ≥100, mierzenie od wyboru do renderu. Bieżące pomiary E1 dla Current nie spełniają progu. **Przy rozliczeniu E1, na podstawie publikacji lawful i pomiarów, zatwierdzić mierzalny cut-off oraz termin gotowości wyników (w razie potrzeby per kalendarz/grupa serii) jako warunek E2 i FINAL-03.** Bez arbitralnej godziny przed E1. Faktyczne koszty cyklu i dalsze granice autoryzować według uprawnień. |
| DEC-06 | Legalność użycia i Source/vintages | W E1 zweryfikować realne licencje/granty na pobranie i pochodne dla obu odbiorców, publikację i przekazanie do AI. Nowy grant/zasób wymaga rzeczywistego upoważnienia właściwego właściciela. |
| DEC-07 | Brak tarcia i autonomia | **USTALONE co do celu Ownera:** zwykła praca w Finderze bez kolejnych interaktywnych potwierdzeń E1/Clerk; wykonanie etapów przez Codexa bez mikrozgód, dodatkowego human review i powtórzeń zgód, z zachowaniem realnych obowiązkowych autoryzacji. E1 mierzy obecny stan, E2 domyka i dowodzi. |
| DEC-08 | Wyłączenie HWWI | **ZATWIERDZONE 23.11.2026:** 10 benchmarków w E1, E2 i FINAL. Bez zamiennika w bieżącym projekcie. Dowody sprzed zmiany pozostają w §2.1 i §5.4. |
| DEC-09 | Automatyczny pilotaż Brent ICE | **ZATWIERDZONE 01.12.2026:** E1-T02/T03, wyłącznie `b_c1_cl` w SG2 Development. Istniejąca kolejka, jeden writer, zatwierdzone limity. Szczególne dopuszczenia przed aktywacją. Pozostały Business DoD, `FINAL-01–10` i granica E2 pozostają w mocy. |
| DEC-10 | UNMETERED Forecasts | **ZATWIERDZONE 02.12.2026:** wyłącznie SG2 Development. Autoryzowane operacje Forecasts bez wewnętrznej kwoty, z zachowaniem historii i pomiaru kosztu, izolacji, licencji, jednego writera i istniejących kontroli. Uzupełnia DEC-09 bez aktywacji E2. |

**Ryzyka:** błędna tożsamość serii może dać sprawnie działającą, ale nieprawidłową prognozę; niepełne vintages może uniemożliwić przyjęty standard PIT; okresowe weryfikacje mogą wymagać dodatkowego trwałego śladu ich faktycznej publikacji; wycofanie uprawnień nie może być przykryte cache; wspólne właścicielstwo ACG nie może być ominięte; pełny bootstrap może być kosztowny lub wejść w konflikt z równoległymi zmianami Forecast. Wygaśnięte granty producenta i licencja Source pozostają ryzykiem tylko dla koniecznych operacji na portfelu po aneksie. Mitigacja: rzeczywista próba E1, wersjonowana macierz, wąskie rozszerzenia istniejących komponentów, zamknięcie istotnych rozbieżności przed E2, bez fikcyjnych statusów.

**Estymacja:** `DO_OSZACOWANIA` po E1. Wymagany pomiar faktycznego kosztu i czasu brakujących wariantów, wielkości historii, liczby licencjonowanych zapytań, czasu cyklu i pamięci, składowania w Neon, P50/P95 UI. Wskaźniki kosztowe nie uprawniają do tworzenia zasobów; jeśli brakuje budżetu, zatrzymać tylko odpowiednią operację, kontynuować prace niezależne.

## 7. Punkt wznowienia / zgodność z governance

To jest **centralna Karta Projektu BSDC 1.0**, zaakceptowana przez Ownera jako jedna baza projektu, roadmapy E1–E2, checklisty A–F, rejestru wykonania i `FINAL-01–10`. Zgodnie z [Launcherem BSDC v1.3](https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/bsdc-launcher-v1.3.md) przy wznowieniu należy odczytać najnowszą rewizję tej samej Karty na GitHubie. **Nie tworzyć duplikatu.** E1 rozpoczęto na wcześniejszy jawny mandat. Po jego rozliczeniu i wskazanych decyzjach Ownera uruchomienie E2 wymaga osobnego mandatu `URUCHOM ETAP E2`. E2 kończy się działającym, odebranym Development; inne środowiska nie są warunkiem odbioru. Przyjęta baza projektu i roadmapy nie zmienia się bez jawnej decyzji Ownera; rejestr wykonania i dowody aktualizuje się w tej samej Karcie.

**Status A–F:** A — projekt i decyzje metryczne; B — analiza reuse, fakty do weryfikacji E1; C — scenariusze i UX; D — routing i właściciele do preflight; E — kompletna roadmapa 2-etapowa z 9 taskami; F — pierwotna Karta 1.0 i aneks zakresu zatwierdzone przez Ownera; obowiązuje etapowy mandat wykonawczy z §5.4.

**Historyczna decyzja produktowa Ownera (02.12.2026):** DEC-10 określa tryb UNMETERED dla Forecasts w SG2 Development oraz utrzymuje izolowany zakres Brent ICE dla automatyzacji DEC-09. Portfel 10 i pozostałe kryteria odbioru zachowują zatwierdzony zakres. **Krok planowany wówczas (aktualizacja w §8.4)** zachować wyniki 12/12 Brent. Zakwalifikować i przyjąć wspólny kontrakt E1 `forecast.request` oraz zgodną adopcję Source kolejki i workerów według DEC-10. Kontynuować izolowany cykl Brent, przyjęcie pakietu 3671 i ponowny pomiar Findera po dopuszczonym wydaniu według §5.4. E2 jest `NIE_ROZPOCZĘTY` i wymaga osobnego mandatu.

### Dedykowany Codespace — metadane operacyjne

**Przestrzeń wskazana przez Ownera (23.11.2026):** [SG2 Precomputed Forecasts — Codespace](https://improved-zebra-r4jj9q55w56jcx9wx.github.dev/). Dedykowana tej inicjatywie do realizacji mandatu E1 i ewentualnego odrębnego mandatu E2 w SG2 Development. Wskazanie przestrzeni nie dowodzi aktualnej konfiguracji repozytorium, uprawnień GitHub/PHR ani poprawnego uwierzytelnienia i nie stanowi mandatu wykonawczego. Faktyczne powiązanie i dostęp wymagają sprawdzenia przy zwykłym preflight uruchamianego etapu. Wpis dotyczy metadanych operacyjnych. Obowiązujący zakres wynika z aneksu w §0.

### Materiały normatywne

Przy wznowieniu zastosować [Owner Development Wrapper](https://github.com/profitia/pmos-starter-kit/blob/owner-prompts/owner-development-wrapper.md), [AGENTS.md](https://github.com/profitia/SG-dev/blob/main/AGENTS.md) i aktywny [Governance Manifest](https://github.com/profitia/SG-dev/blob/main/Canon/registries/governance-manifest-v2.json) w kolejności ładowania dla SG2. W dniu 13.12.2026 obowiązują poniższe odniesienia i ich zatwierdzeni następcy.

- [BSDC Canon v1.3](https://github.com/profitia/SG-dev/blob/main/Canon/v1.3-business-solution-design-and-canonization-canon.md), [Launcher v1.3](https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/bsdc-launcher-v1.3.md) i [Universal Project Execution v1.3](https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/profitia-universal-project-execution-v1.3.md).
- [Agent Execution Canon v3.0](https://github.com/profitia/SG-dev/blob/main/Canon/v3.0-profitia-agent-execution-canon.md), [adapter SG2](https://github.com/profitia/SG-dev/blob/main/Canon/adapters/sg2-project-adapter-v1.md) i [Parallel Development Workspaces](https://github.com/profitia/SG-dev/blob/main/Canon/runbooks/parallel-development-workspaces-v1.md).
- [Snapshot SDK & Parallel Development](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/ARCHITECTURE/BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT.md), [AS-BUILT](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/ARCHITECTURE/bsdc-20261208-snapshot-sdk-parallel-development-as-built.md) i [późniejsze zamknięcie C01](https://github.com/profitia/project-history-repository/blob/0cecc00bb3f604050eb4116242f321a7f0857485/reports/2026/12/10/ARCHITECTURE/BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E5/CLOSEOUT/C01-FORMAL-CLOSEOUT.json). Zachować historyczny HOLD O-06 z freeze oraz późniejszy PASS w granicach C01. Kwalifikacja in vitro nie przesądza o wyniku Forecasts.
- [Business Outcome Engineering v1.1](https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/business-outcome-engineering-v1.1.md).
- [Full Autopilot v2.0](https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/full-autopilot-v2.md) — unikanie dodatkowych bramek i zbędnych Clerk/E1.
- [Operation Context & Access Contract](https://github.com/profitia/SG-dev/blob/main/Canon/v1.0-operation-context-and-access-contract.md) — serwerowe decyzje i fail-closed.
- [History alignment](https://github.com/profitia/SG-dev/blob/main/apps/sg-runtime/FORECAST_HISTORICAL_DATA_ALIGNMENT_CONTRACT.md) — semantyka PIT i ochrony historii.
- [Aktywna topologia SG2](https://github.com/profitia/SG-dev/blob/main/Canon/registries/sg2-environment-topology-v1.json) — w tym projekcie użyta wyłącznie do identyfikacji Development.

### Odniesienia historyczne dla przyjętych rewizji

- [BSDC Canon v1.1](https://github.com/profitia/SG-dev/blob/main/Canon/v1.1-business-solution-design-and-canonization-canon.md) — 29 kryteriów A–F i E6.
- [BSDC Launcher v1.1](https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/bsdc-launcher-v1.1.md) — jedna wersjonowana Karta i osobne mandaty etapów.
- [Universal Project Execution v1.2](https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/profitia-universal-project-execution-v1.2.md).

## 8. Punkt wznowienia Forecasts · 13.12.2026 · SG2 Development

**Decyzja Ownera obejmuje przygotowanie środowiska i aktualizację PDR.** Stan po przygotowaniu pozwala wznowić pracę od preflight kolejnego dopuszczonego zadania. E1-T04 pozostaje częściowy, wykonanie produktowe wstrzymane. E2 pozostaje `NIE_ROZPOCZĘTY`. Bez automatycznych obliczeń, płatnych zapytań, CAS, migracji, wydania produktu i otwarcia C02 architektury SDK.

### 8.1. Tożsamość i stan rezerwacji

| Element | Potwierdzony stan |
| --- | --- |
| Workspace | [Precomputed Forecast – development](https://improved-zebra-r4jj9q55w56jcx9wx.github.dev/) · `improved-zebra-r4jj9q55w56jcx9wx` · `profitia/SG-dev` · `main` · `SG2` · `TARGET_ENVIRONMENT=development` · `.devcontainer/sg2/devcontainer.json` |
| Preview | [Port 3671](https://improved-zebra-r4jj9q55w56jcx9wx-3671.app.github.dev/) przekierowany jako `Private`. Przy kontroli brak procesu nasłuchującego. Aplikacji, sesji ani scenariusza produktowego w tym zadaniu nie uruchamiano. |
| Rezerwacja logiczna Karty | Istniejący profil odzyskany przez Development Bridge. `profileId` i `reservationId` Karty są równe `sdk-profile-fd7e4bd25b3cbe2aa852dd8532f9a98892a4fb3aa633520c5aedc3623b025554`. Klucz tworzą repozytorium, środowisko, profil i `initiativeId` z metryki. |
| Bieżące zadanie | `SG2-FORECASTS-PDR-SDK-ADOPTION-20261213` · governance · PMOS `cmxlk1irz00009h9ka6bn0516` · `reservationId` zadania `sdk-task-3dd68149ab022ae306134daefa70d3b6b60cbdd418f50ffe010d8ff622173304`. Odczyt po begin potwierdził zgodność z profilem Karty. |
| Source i snapshot | Zmiana obejmuje wyłącznie PDR. Brak nowej delty produktowej z dokładnym kandydatem i ważnym Source Admission. Wszystkie sześć odnalezionych historycznych dopuszczeń Forecasts wygasło, również wpisy oznaczone `ACTIVE`. |
| Materializacja / kwalifikacja / konsumpcja Native | Brak fizycznego snapshotu dla tego zadania. Nie wykonano kwalifikacji ani konsumpcji. Brak nowego `recordSha256`. SHA dokumentacji i odcisk odczytu PMOS nie są odciskiem snapshotu. |

### 8.2. Legacy Continuity i zachowane dowody

- [R0 z 08.12.2026](https://github.com/profitia/project-history-repository/blob/8c4b681f3d91126c5c903df533b159ae2b5753b1/reports/2026/12/08/SG2/SG2-BSDC-PRECOMPUTED-FORECASTS-E1-T04-3671/R0-AS-IS/R0.md) pozostaje punktem odtworzenia dla `SG2-BSDC-PRECOMPUTED-FORECASTS-E1-T04-3671` (PMOS `cmxa4enll0000i4o18d44iffs`). Oryginalny checkout `sg2/arch-parallel-c01-forecasts-preview-20261129` pozostał na `dda2ff9124d9d747bbcff410e57f5c4bc6b418d7`. Zachowano zastane worktree, gałęzie i trzy lokalne pliki. Ich kopię porównano z oryginałami. To odrębne zabezpieczenie od historycznych paczek R0.
- Pilotaż SDK-01 w [PR #1442](https://github.com/profitia/SG-dev/pull/1442) ma [kwalifikację i niezależną weryfikację](https://github.com/profitia/SG-dev/actions/runs/47645289737) dla 1724 wejść. Oryginał próby 1, artefakt `15985478738`, ma `recordSha256=112e9e95c829e2a5a5285af3e5d832f680b662baef4d64658acdd4e669a95954`. Zapis ma `initiativeId=null` i brak `sdkIdentityBinding`. Zachowujemy wynik task-only dla tamtej rewizji, bez migracji i przypisania go nowym zadaniom.
- [Dowody historyczne](https://github.com/profitia/SG-dev/actions/runs/47646666565) obejmują 1408/1408 oraz Finder Monitor 47/47. [PR #1512](https://github.com/profitia/SG-dev/pull/1512) zintegrowano jako [800546511df73ec07e4b7491a7a7221329259034](https://github.com/profitia/SG-dev/commit/800546511df73ec07e4b7491a7a7221329259034), [CI 47680973984](https://github.com/profitia/SG-dev/actions/runs/47680973984) zakończyło się sukcesem. Zachować te wyniki w ich zakresie. Odbiór bieżącego Preview i zgodność faktycznie wydanej pary usług pozostają odrębnymi kontrolami.

### 8.3. Nowe zadania korzystają z Native Snapshot SDK

1. Odczytać aktualny PDR z `main`, właściwy handoff PMOS/PHR, R0 oraz stan gałęzi i plików. Potwierdzić mandat, routing, uprawnienia i środowisko. Odzyskać właściwą rejestrację przy kontynuacji. Dla nowego zadania wykonać preflight z `--project SG2`, `--initiative-id`, `--sdk-card`, rzeczywistym `--task-id` i ścieżkami zakresu, następnie wymagany `pmos:begin` i odczyt `--require-begin`. Wspólny SDK Core wyznacza jeden profil Karty oraz osobne rezerwacje i niezmienne snapshoty dla poszczególnych zadań.
2. Iterować w tym Codespace w osobnym worktree i na gałęzi zadania. Zachować bazę, lokalne zmiany i prywatną konfigurację. Dla realnej delty właściwy GSL rozlicza Source na zaufanym `main` wg §10.4 Agent Execution Canon. Sprawdzić PDR, PMOS, task, profil, rezerwację, granice uprawnień, pliki, bloby, tryby, zakres i ważność. Standardowe okno nowych dopuszczeń Ownera to 168 godzin od faktycznej aktywacji w granicach uprawnień. Nie przedłuża ono wygasłych wpisów.
3. Wyłącznie dla zgodnych wejść uruchomić mostek z `--require-begin --sdk-candidate <pełny HEAD> --sdk-admission-id <ID>`. Porównać BASE/HEAD/TREE, `profileId`, `reservationId`, polityki, pochodzenie i `recordSha256`. Ponownie użyć wyłącznie zgodnego, integralnego rekordu. Każdą zmianę wejść rozliczyć przed użyciem. Dla odbioru Preview potwierdzić prywatność, rewizję, działającą sesję, rolę, granice organizacji i rzeczywisty scenariusz.
4. Przed dispatch odświeżyć authority, dokładny PR, SHA, ważność Source i zależności. W `platform-contracts-ci.yml` z `main` wybrać `validate-task-sdk-snapshot`, `candidate_pr`, `expected_sha` i `source_admission_id`. W jednym run/attempt skontrolować `task-sdk-qualification`, `task-sdk-independent-verification` i oryginał `task-sdk-snapshot-<attempt>`. Dla obsługiwanego odbiorcy SG2 użyć `validate-sg2` z tymi samymi selektorami i `task_sdk_run_id`. Konsumpcję potwierdza zgodny odcisk w artefakcie i faktyczny odczyt workera we właściwym teście.
5. Przed integracją porównać wspólną bazę, kontrakty TS/SQL, deskryptory, pliki, zależności i właścicieli współdzielonych zmian. Wyłączyć tylko kolidujące zadania. Przeliczyć drzewo, zachować oryginalne FAIL i odnowić dowody dotknięte zmianą. Zastosować chroniony PR, strict, wymagane kontrole, weryfikację drzewa i CI po merge. Przy regresji ocenić chroniony revert w aktualnej kompozycji.
6. Przed ewentualnym wydaniem osobno potwierdzić mandat, LKG każdej usługi, SHA i deploy ID, pełną deltę, build, konfigurację, rollback i smoke. Odtwarzać R0 w odrębnym checkoutcie po zabezpieczeniu nowych prac. Rollback runtime wymaga potwierdzonego LKG i ponownej weryfikacji. Zaktualizować tę Kartę, zapisać `pmos:save` i odczytać wynik PMOS, PHR i MEMOROS wg profilu. Po przerwaniu dokończyć istniejącą publikację pod tym samym ID.

### 8.4. Najbliższa czynność po odrębnym wznowieniu produktu

Zacząć od porównania rzeczywistych wydań Runtime i Dashboard z R0 oraz zakresem #1512. Osobno rozliczyć dwie historyczne blokady wydania z R0. Po HTTP 401 operator Runtime powinien potwierdzić dostęp do trzech paczek dla następnego buildu (3/3). Po `BINDING_MISMATCH` dla #1512 właściwy operator powinien porównać powiązania Dispatch i Source z dokładną rewizją oraz LKG. W tym zadaniu nie ponawiano tych prób. Zmiana powiązań i wydanie wymagają właściwych odrębnych uprawnień.

Po potwierdzeniu zgodności usług wykonać na prywatnym 3671 odbiór Brent ICE w zwykłej sesji HUMAN właściwej organizacji. Sprawdzić domyślne FAST, jawne FULL w kanale, izolację i odmowy. Zachować wynik Brent 12/12. W granicach DEC-10 zweryfikować `forecast.request` w trybie UNMETERED, a dla DEC-09 ograniczyć SERVICE do jednego writera Brent `b_c1_cl` z kontrolą przyrostu, replay i NO_OP. Ponowić pomiar Findera względem P95 ≤ 3 s. Rozliczyć E1 przed decyzją o E2. **Tutaj STOP po przygotowaniu środowiska.**

### 8.5. Wznowienie produktowe E1 po Identity D1/A · 18.12.2026

**GO Ownera:** dokończyć E1 w SG2 Development, w granicach DEC-09 i DEC-10. STOP z §8.4 zamyka historyczne przygotowanie, nie aktualny mandat. E1 pozostaje **CZĘŚCIOWY / HOLD OPERACYJNY**; E2 **NIE_ROZPOCZĘTY**. Utrzymać Business DoD FINAL-01–10 i zaakceptowany portfel.

**Authority i środowisko.** Zbadano `main` `c23fbbffb25ade7fd4242a8ad00a1af14e869e5e` / tree `d340f4c0494581d569579bd7a052ee587492b92a`, po przyjętym Identity D1/A ([#1573](https://github.com/profitia/SG-dev/pull/1573), live `4a7895a07ecb6c66868495c0d91bec0ea6190d61`) i wspólnym deskryptorze SDK [#1576](https://github.com/profitia/SG-dev/pull/1576) blob `f067c74290622184d280d33c1bfe73a758c059f0`. Walidacja dokładnej bazy [CI 50266208370](https://github.com/profitia/SG-dev/actions/runs/50266208370) uruchomiona, odczyt 18.12: w toku. Istniejący Codespace ID 54333336 rzeczywiście SG-dev SG2, `.devcontainer/sg2/devcontainer.json`, Development; po doinstalowaniu SSH uzyskano połączenie. Oryginał na `dda2ff9124d9d747bbcff410e57f5c4bc6b418d7` bez ingerencji, zachowane worktree i recovery SHA-256 `590ad52aa35343943930faa37e4ab1f243c2382c1272f2699b594b3c4a4bda7b`. Port 3671 obecnie nie jest przekierowany i brak procesu; nie udawać działającego Preview. Przywrócić wyłącznie Private po dopuszczeniu aktualnego rodzica i odczytów.

**E1-T01 · CZĘŚCIOWY.** Odczyt dozwolonych projekcji Neon Development `autumn-waterfall-65938876 / br-dry-hall-b294222f / neondb`. 10/10 serii historii zapisanych trwale, w RD wszystkie 4 modele dla każdej. Liczniki publicznych rekordów AVAILABLE nie są sumą oczekiwanych tożsamości ani dowodem ich świeżości:

| ID | Ostatnia obserwacja | Liczba obserwacji | C / V / RD |
| --- | --- | ---: | --- |
| b_c1_cl | 2026-11-30 | 10012 | 26 / 34 / 19 |
| cl_c1_cl | 2026-11-18 | 11261 | 24 / 24 / 12 |
| wocaes0074 | 2026-09-23 | 10683 | 56 / 57 / 11 |
| bz_c1_cl | 2026-09-18 | 6408 | 18 / 16 / 8 |
| qm_c1_cl | 2026-09-18 | 6205 | 16 / 18 / 8 |
| hg2027g_cl | 2026-09-21 | 394 | 16 / 24 / 9 |
| lmeofcucashask | 2026-09-17 | 10130 | 30 / 44 / 8 |
| hg_c1_cl | 2026-09-23 | 17279 | 16 / 24 / 8 |
| ehr2027g_cl | 2026-09-18 | 122 | 16 / 10 / 8 |
| lmescusd20270226 | 2026-09-18 | 210 | 16 / 16 / 8 |

**Dodatkowy kwalifikacyjny readback 18.12.2026:** w publicznych tabelach `forecast_current_runs/points`, `forecast_verification_runs/metrics`, `rolling_daily_current_forecast_snapshots` i `rolling_daily_verification_records` zawężono odczyt do 10 ID, dokładnie czterech modeli (naive, ets, arima, damped_holt), miesięcznych END_OF_PERIOD i MONTHLY_AVERAGE oraz dziennego POINT_IN_TIME. Dla każdej serii ostatnie AVAILABLE Current zawiera liczbowe prognozy w 8/8 wariantach miesięcznych (1M/3M/6M/12M) i 4/4 dziennych (liczbowe anchors); ostatnie AVAILABLE Verification zawiera wiersze metryk dla 8/8 miesięcznych wariantów po 4 horyzonty, a historyczne dzienne records zawierają liczbowe prognozy dla 4/4 modeli po 4 horyzonty. Oznacza to pokrycie 120/120 tożsamości i 480/480 komórek horyzontów odrębnie dla Current i historycznych rekordów/metryk Verification — **nie** dowód pełnego STRICT_PIT, kompletnego okna Verification, zgodności najnowszego fingerprintu, aktualnej świeżości, FAST/FULL rozliczenia ani dostępności HUMAN. Najstarsze miesięczne wejście Brent 01.11.2026, pozostałych 9 serii 01.08.2026. Najstarsze spośród czterech aktualnie zapisanych modeli DAILY: Brent 30.11, WTI 18.11, Steel Scrap 16.09, pozostałych siedem 17.09. Zachować obliczenia i uzupełniać wyłącznie uzasadnioną deltę. Odczyt nie zmienił danych.

Nie ma aktualnego dowodu publikacji licencji i proweniencji dla pełnej macierzy. Odczyt chronionej projekcji `project_period_metadata` zwrócił SQLSTATE 42501 — nie obchodzono odmowy. DEC-02 nadal wymaga trzech rozstrzygnięć fixed/front, LME vs CME w miedzi i potwierdzenia metod roll/continuous, zgodnie ze stanem metadanych w §5.4; DEC-03/04/06 pozostają otwarte. Nie zmieniano portfela, HWWI wyłączony.

**E1-T02 · CZĘŚCIOWY.** Odczyt faktycznie wydanych wersji (Development LKG):
- Runtime `srv-dapa3tid0e5s73f8bc5g`: `c51a89d8619a9d61105c9d1aa8b54644fe390d0a`, `dep-dc88umh5efls73diovhg`. Dashboard `srv-dapa3ujm8hqs73a9t2og`: `677ace580c307be8d4ea280a22a7ee490af78912`, `dep-dc5efhp5efls73f7k1eg`. Oba sprzed integracji #1512.
- Current worker: `05a7d705e1aeeae04465e59b371ea0cd5a0d4c06` / `dep-dbblross728c738srl0g`; Verification: `cd9c14fd03b3ba34ab27ada982dc5579b64a1ec3` / `dep-dc7rk4m8bjmc73clovd0`. Brak nowego wydania.
- W Codespace trzech prywatnych pakietów 3/3 pobrano z istniejącym tokenem (dry-run); nie jest to dowód poświadczenia buildu Render, którego poprzedni błąd HTTP 401 pozostaje do rozliczenia przez operatora. SSH Render nie dopuścił klucza. Dispatch `69c498df-4c81-4a29-8008-ac2cd199e0ef` v63 i Source `b21c41fb-e623-4bf5-9e76-73a083c297fd` v67 dotyczą aktualnego LKG Runtime, nie kandydata. Przygotować dokładną parę CAS/rollback z właściwym operatorem i odświeżonymi wersjami, po kwalifikacji rzeczywistej rewizji, odrębnym GO wydania i koordynacji z Finder/Identity. W żadnym wypadku nie zastępować bindingów samymi flagami. Preview SERVICE `977aedc4-48bc-493e-86ce-c0cb4d4cf358` v1 aktywny do 2026-12-30 02:31:52Z; sprawdzić poprawną aktywację i dopuszczenia obu aktualnych usług przed HUMAN.
- Sześć ostatnich obserwowanych harmonogramowych wykonań legacy [workflow](https://github.com/profitia/SG-dev/actions/runs/50074695370) nie przeszło `npm ci`. Niezgodne lockfile/install-links i auth zależności; legacy target `uscaes0302,bz_c1_cl` zamiast Brent, niezakwalifikowany cel URL i możliwość drugiego writera. **Nie uruchamiać ani nie naprawiać wyłącznie instalacji legacy zadania**, ponieważ mogłoby aktywować zły zakres. Zachować jako historyczny mechanizm i wykorzystać jeden właściwy natywny writer.
- R0 odzyskany z obu pakietów (SHA-256 `8b79850b2d14b94079267628e54fe76d74bbde95da21d75aedecef8de40c2f00`, `6afa6fb293c3a0f6ee69b2d64c6bb53438e14a64a729f235a22fea1829ac99b9`), bez nadpisywania gałęzi. [PR #1577](https://github.com/profitia/SG-dev/pull/1577) jest rzeczywistym kandydatem odzysku koordynatora tylko Brent z `1601a14f9a5910c2a790f5ac0d468eb60c0f2f42` (4 identyczne bloby). BASE `c23fbbffb25ade7fd4242a8ad00a1af14e869e5e`, HEAD `1a6e39c6ff06dcf525a1f4ca6dba4949fb495697`, TREE `5c122d136545770e13a7c6a214496a8c2bcad990`; proposal SHA256 `3d4ee65074e383d88cc8e20586c07cfc8f3d90e92b872fc861b809db167683c3`, SOURCE_VALIDATION_ONLY PROPOSED. Testy izolowane PostgreSQL 15: 4/4 PASS, 0 skipped; sekwencja natywnej kolejki, wznowienie nieudanej dzierżawy, NO_OP, deny broad/expired i nakładanie cykli. Typecheck PASS. Brak podłączenia operacyjnego: operator ma dostarczyć dopuszczony exact SERVICE dla `b_c1_cl`, odczyt potwierdzonego History receipt, natywną kolejkę i działające niezależnie od Codespace uruchomienie. Obecne ogólne granty kolejki i workerów aktywne do 15.01.2027, dostawcy do 16.01.2027, lecz nie dowodzą exact Brent SERVICE ani UNMETERED `forecast.request`. Nie stosować uprzywilejowanej roli jako zamiennika kontraktu. Zachować zakres DEC-09/10, zero powtórzonych obliczeń bez przyrostu.

**E1-T03 · CZĘŚCIOWY / HOLD.** Readback publicznej kolejki: historyczne Brent 12/12 tożsamości Current i 12/12 Verification, 19/21 zakończonych zadań, wszystkie SUCCEEDED; ostatnie Current 2026-12-01 19:25:41Z i Verification 2026-12-02 06:59:15Z. Dla 8 miesięcznych wariantów po 4 horyzonty, źródło znormalizowane do 01.11; 4 dzienne snapshoty dla danych 30.11.2026. Historia ostatnio zapisana 01.12.2026 04:40:41Z; 3 receipt, brak aktywnej kolejki w odczytanym zakresie. Nie jest to dowód świeżości 18.12 ani bieżącego uprawnionego FAST/FULL. Przed aktualizacją użyć tylko lawful delta, bez pełnego backtestu, z replay/NO_OP i kontrolą trwałego odczytu. Autoryzowany automat jeszcze nie wykonany.

**E1-T04 · CZĘŚCIOWY / HOLD.** Reuse [#1512](https://github.com/profitia/SG-dev/pull/1512), 1408/1408 i Finder Monitor 47/47 w historycznym zakresie, brak powtórzeń. Nie ma aktualnego HUMAN odbioru z wydaną parą Runtime/Dashboard, aktualnej sesji organizacyjnej, pomiaru UI ≥100 prób ani decyzji o cut-off. Wcześniejszy P95 5,22 s nie spełnia P95 ≤3 s. Odnowić wyłącznie wymagane dowody w dopuszczonej sesji po wydaniu, potwierdzić historyczne FAST/FULL i brak nowego fitting/backtest/pobrania podczas wyboru, przełączenie organizacji, revocation i izolację. Wyznaczyć gotowość wyników dopiero z rzeczywistego czasu legalnego cyklu.

**PMOS/SDK — odrębne stany:**
- Istniejący profil Karty `sdk-profile-fd7e4bd25b3cbe2aa852dd8532f9a98892a4fb3aa633520c5aedc3623b025554` odzyskany. CONT `SG2-BSDC-PRECOMPUTED-FORECASTS-E1-CONT-20261218`, PMOS `cmxsrx06l0000uxgncx00ghqn`, reservation `sdk-task-4c0d42b2216512c3f3e9cfd77a4eafe2e1baf3d7059414991a372678e820690e`. Preflight/begin/readback PASS, oddzielny worktree `/workspaces/forecasts-e1-resume-20261218`.
- T02 `SG2-BSDC-PRECOMPUTED-FORECASTS-E1-T02-BRENT-CYCLE-20261218`, PMOS `cmxss7hxf0000am8yy1wqkbmm`, reservation `sdk-task-91d3e1e3a3f065d0d310e7b84c87134cb45d259b271c37506b95b69f13743de9`, readback SHA256 `1e93f6db53cf691b9e0affbf63c049a114c2ce673bfc006665dfdb972fb9fe69`. Worktree `/workspaces/forecasts-e1-brent-cycle-20261218`. #1577: **logiczna rezerwacja PASS; Source PROPOSED; fizyczny snapshot NIE; kwalifikacja NIE; konsumpcja NIE** (brak ważnego admission, żaden nowy recordSha256). Historyczne Source wygasły. Właściwy GSL rozlicza dokładny kandydat na zaufanym main zgodnie z §8.3, a następnie materializacja, niezależna weryfikacja i faktyczne użycie zgodnego snapshotu. Bez pozornej kwalifikacji. Stary PMOS T04 i pokrycie historyczne zachowane.

**Aktualny punkt wznowienia:** po zatwierdzeniu dokładnego Source #1577 przejść kanoniczny Native SDK; równolegle doprowadzić do prawidłowej rzeczywistej pary usług Development, kwalifikacji dostępu do pakietów własnym poświadczeniem Render, właściwych CAS i forward 3671 Private. Osobno exact SERVICE/UNMETERED tylko Brent i właściwe podłączenie automatu do jednego writera z autoryzowanym przyrostem. Następnie end-to-end T03/T04 z rzeczywistymi dowodami, wynik E1 i rekomendacje DEC-02–06 dla decyzji E2. Brak wymaganych uprawnień operatorskich nie może być zastąpiony szerszym dostępem administracyjnym. Nie rozpoczęto E2, nie wykonano mutacji danych produktu, dostawcy, deploymentu, CAS ani migracji w tym przebiegu.

---

**STATUS:** `CARD_1.0 / OWNER_APPROVED / PUBLISHED / FINAL / DEVELOPMENT_ONLY / E1_PARTIAL / E2_NOT_AUTHORIZED`.
