# Karta Projektu BSDC — SpendGuru Continuous UX/UI Optimization

**v0.1 · OWNER_ACCEPTED · C01/E1 W_TOKU · Development · 2026-12-02**

## 0. Metryka i ciągłość

| Pole | Wartość |
| --- | --- |
| initiativeId | `ARCH-UXUI-OPTIMIZATION-20261202` |
| Repozytorium i authority | `profitia/SG-dev` · `main` |
| PDR | `Canon/proposals/bsdc/ARCHITECTURE/spendguru-continuous-uxui-optimization.md` |
| Profil prowadzący | `ARCHITECTURE` · Development · koordynacja, Karta i AS-BUILT |
| Ownership | Owner SpendGuru / Profitia przyjmuje projekt i roadmapę oraz odbiera rezultat. Governance Source Layer jest ownerem ścieżki PDR. SG2, SRM i inni producenci odpowiadają za właściwe im powierzchnie zgodnie z exact routingiem. |
| Akceptacja projektu i roadmapy | Owner zaakceptował v0.1 w [dokładnej rewizji 971ca24217840d18a955a52b9721ea3cdc3b7ac0][accepted-baseline] (D-07). |
| Wersja i dowód publikacji | v0.1. Pełny SHA, odczyt GitHub i potwierdzenie PMOS/PHR w handoffie zadania `ARCH-UXUI-OPTIMIZATION-20261202-PDR-PUBLICATION`. |
| Kanon rozwiązania | [UX/UI Design Canon](../../../../docs/agent-instructions/ux-ui-design-canon.md) i wskazana w nim biblioteka MagicPath. |
| Cykl i mandat | C01/E1 · `W_TOKU` · mandat Ownera z 02.12.2026 obejmuje E1-T01–T03 w Development (D-08). |
| Trwały AS-BUILT | `Canon/proposals/bsdc/ARCHITECTURE/spendguru-continuous-uxui-optimization-as-built.md` · `PLANNED` · brak freeze. |

### Dedykowany workspace i Preview

| Status | Ustalenie |
| --- | --- |
| Dyspozycja Ownera | Istniejący **SG Continuous UX/UI Optimization** to dedykowany Codespace tej inicjatywy. Owner podał adres IDE w bieżącym czacie. |
| Potwierdzone · GitHub i terminal (02.12.2026) | `profitia/SG-dev`, `/workspaces/SG-dev`. Wznowiono wskazany istniejący host i zaktualizowano czysty `main` metodą fast-forward. Odczytana rewizja pakietu SG2: `d1fddaa79a3e8252f20c9020aa1a45f03fcc199b`. Maszyna 2 vCPU / 8 GB RAM / 32 GB, West Europe, płatnik `profitia`. |
| Auto-stop i zachowanie | Auto-stop po 30 minutach. GitHub API pokazuje okres 30 dni, a menu tego Codespace oferuje **Auto-delete codespace**, co oznacza, że zachowanie bez automatycznego usuwania jest już włączone. |
| Dostęp i widoczność | Adres i techniczny identyfikator IDE pozostają w prywatnym obiegu. Referencje to wpis w sekcji [Twoje Codespaces](https://github.com/codespaces) po zalogowaniu na konto właściciela oraz zapis profilowy PHR. |
| Faktyczny devcontainer | Domyślny obraz Codespaces `mcr.microsoft.com/vscode/devcontainers/universal:latest`, Node `v24.22.2`, npm `11.19.1`, bez wybranego pliku devcontainer i bez wstępnych portów. Recepta repozytorium dla SG2 to `.devcontainer/sg2/devcontainer.json`. Tożsamość zadań pozostaje w profilach ARCHITECTURE (T01/T03) i SG2 (T02). |
| Start i odtworzenie | Otworzyć ten sam Codespace, sprawdzić `git status` i właściwą rewizję, wykonać bezpieczny fast-forward przy braku zmian. W `apps/sg-runtime` sprawdził się `npm ci --install-links --ignore-scripts --include=dev --no-audit --no-fund` z własnym odczytowym dostępem Codespace do GitHub Packages. Po usunięciu tokenów z procesu wykonać generację klienta Prisma z obu schematów bez migracji. Wznowienie korzysta z osobnego, właściwego dopuszczenia Identity/E1 dla lokalnego procesu. |
| Prywatne Preview | `sg-runtime` uruchamia się na localhost:3001. `/pl` i `/pl/dashboard` pokazały stan niedostępnego konta, a `/api/account` zwróciło 503 i `authenticated: false`. Port testowy zamknięto, checkout jest czysty. |

## 1. Potrzeba użytkownika i oczekiwany rezultat

Owner potrzebuje stałego sposobu poprawiania UX/UI całej aplikacji SpendGuru. Zgłasza problem i oczekiwany efekt, np. screenshotem z krótkim opisem, po czym odbiera poprawkę w prywatnym Preview. Użytkownicy otrzymują spójniejszy, czytelniejszy i dostępniejszy interfejs. Miarą sukcesu jest odebrany efekt wizualny dla konkretnego zgłoszenia, z dowodem przed/po i weryfikacją adekwatnych regresji. Czas od zgłoszenia do użytecznego Preview i rzeczywisty koszt rejestruje się, gdy są mierzalne.

Inicjatywa ma bezterminową Kartę z jednym backlogiem, jeden dedykowany workspace i jeden kumulatywny AS-BUILT. Każdy cykl rozlicza skończony zakres. Kolejne zakresy powstają na podstawie rzeczywistych zgłoszeń.

## 2. Rozwiązanie i granice zakresu

Zakres obejmuje prezentację i ergonomię w aplikacji oraz osadzonych widokach zgodnie z ownership. Przykłady to układ, odstępy, typografia, ikony, hierarchia, komponenty, wizualizacja tabel i wykresów, stany ładowania, błędu i braku danych, responsywność, dostępność, motywy oraz mikrointerakcje. Drobne zmiany interakcji zachowują dostępne operacje i ich znaczenie.

Poza inicjatywą pozostają nowe funkcje, zmiany algorytmów, obliczeń, semantyki danych, procesów, uprawnień, schematów, API, logiki Identity/E1/Source, nowe integracje źródeł i samodzielna witryna marketingowa. Gdy poprawka odsłania taki problem, zgłoszenie UX zachowuje jeden identyfikator i referencję do zadania właściwego ownera.

Stosujemy istniejące wzorce, komponenty i konfigurację. Jednoznaczna korekta istniejącego UI może przejść bez nowej makiety według §8 UX/UI Design Canon. Zmiana wzorca współdzielonego wymaga weryfikacji producenta, konsumentów i wpływu według §9. Przy zadaniu rozróżniamy produkt, symulację i element projektowy. Global Navigation należy do AppShell, moduły zachowują kontrakt hosta, a Canon Live Binding wymaga dowodu rzeczywistego powiązania. Konkretny widok i wzorzec zweryfikujemy z pierwszym rzeczywistym zakresem.

**Continuous Evolution (§6.6).** Przed wznowieniem odczytać bieżącą Kartę, ostatni odebrany AS-BUILT i freeze oraz zweryfikować źródło i zależności. Nowy zakres dopisuje tylko rzeczywistą deltę, dotknięte kryteria A–F, warunki odbioru i wymagane decyzje. Zachować historyczne ID, zgody i dowody. Jedno zgłoszenie ma `UX-001` lub kolejny wolny identyfikator i referencje do `initiativeId/cycleId/stageId/taskId`. Jeden etap jest odpowiedni, gdy dowozi i rozlicza cały pakiet. Używać kolejnych wolnych ID i zachować odrębny mandat dla każdego etapu. Dopuszczone poprawki po freeze zapisuje się przy istniejącym zgłoszeniu do następnego odbioru.

## 3. Checklista BSDC A–F

Statusy dotyczą projektu. `USTALONE` oznacza ustalenie koncepcyjne lub potwierdzony fakt według treści wiersza.

| ID | Status | Wynik / podstawa |
| --- | --- | --- |
| A1 | USTALONE | Stały strumień wizualnych poprawek, dyspozycja Ownera i §1. |
| A2 | USTALONE | Użytkownicy aplikacji i Owner jako Product Authority, §1. |
| A3 | USTALONE | Efekt przed/po, prywatny podgląd i kryteria regresji, §1 i §5. |
| A4 | USTALONE | Priorytety Ownera i granice prezentacji, §2. |
| B1 | USTALONE | Sprawdzono aktywne kanony, ścieżki i routing, referencje do kanonicznych wzorców oraz GitHub Codespaces API, §0 i §4. |
| B2 | USTALONE | Migawka API, dyspozycja i luki dostępowe są opisane w §0. |
| B3 | USTALONE | Model przewiduje użycie istniejącego hosta, biblioteki i kontraktów. Niezbędne rozszerzenia mają właściwych ownerów, §2 i §4. |
| B4 | USTALONE | Jeden host, jeden backlog i lokalny odbiór ograniczają nakład na obsługę i synchronizację, §1 i §5. |
| C1 | USTALONE | Zgłoszenie → zakres → poprawka → prywatny odbiór → dopuszczona integracja i rozliczenie, §5. |
| C2 | USTALONE | Screenshot/opis, oczekiwany rezultat, istotne stany i regresje, §2 i §5. |
| C3 | USTALONE | C01 obejmuje gotowość, późniejsze pakiety wynikają ze zgłoszeń. |
| C4 | W_TRAKCIE | Kanon UX/UI potwierdzony. Widok, przepływ, stany, klasyfikacja i aktualne powiązanie MagicPath podlegają sprawdzeniu przy rzeczywistym zakresie. |
| C5 | USTALONE | Warunkiem odbioru jest samodzielne sprawdzenie reprezentatywnego widoku przez Ownera na prywatnym Preview, §5.5. |
| D1 | USTALONE | ARCHITECTURE prowadzi Kartę. Routing rozstrzyga odpowiedzialność producentów i konsumentów, §4. |
| D2 | USTALONE | Exact routing PDR i planowanej ścieżki AS-BUILT pod `Canon/**`, `ALIGNED`. Ścieżki zmian produktu będą rozstrzygane dla rzeczywistej delty. |
| D3 | USTALONE | Stan drzewa i właściciele powierzchni zweryfikowani na `main`, §4. |
| D4 | W_TRAKCIE | Użycie istniejących kontraktów według potrzeb wybranego widoku. Rzeczywiste połączenia i prawa sprawdzić w C01. |
| D5 | W_TRAKCIE | Development, Private, właściwa tożsamość i izolacja tenantów. Binding i dostęp pozostają do wykazania. |
| D6 | W_TRAKCIE | Repozytorium i ustawienia hosta potwierdzone. Start, recovery i faktyczne koszty pozostają do wykazania. |
| E1 | USTALONE | Jeden skończony etap gotowości C01/E1. |
| E2 | USTALONE | Odtwarzalny start i działający prywatny podgląd reprezentatywnego widoku, §5.2. |
| E3 | W_TRAKCIE | Profil i środowisko ustalone. Bindingi i konieczne dopuszczenia zależą od wybranego widoku. |
| E4 | USTALONE | Kryteria, dowody pozytywne i negatywne oraz kwalifikacja w §5. |
| E5 | W_TRAKCIE | Reuse jednej maszyny i lokalnego Preview. Koszt i czasy startu zostaną zmierzone w C01. |
| E6 | USTALONE | Jeden etap z numerowanymi taskami, zależności, mandaty, rejestr, odbiór i plan `FINAL-AS-BUILT`, §5. |
| F1 | USTALONE | Dyspozycje, potwierdzenia, propozycje i braki zebrano w §0, §6 i §7. |
| F2 | USTALONE | Model zgodny z BSDC §6.6 i aktualnym routingiem przy zachowaniu granic profili. |
| F3 | USTALONE | Owner przyjął projekt i roadmapę w [dokładnej rewizji v0.1][accepted-baseline], D-07. |
| F4 | USTALONE | Punkt wznowienia, taski i granica mandatu w §5 i §8. |

## 4. Architektura i odpowiedzialność

```text
profitia/SG-dev
├── Canon/
│   ├── registries/current-architecture-baseline-v1.json
│   └── proposals/bsdc/ARCHITECTURE/
│       ├── spendguru-continuous-uxui-optimization.md           [v0.1]
│       └── spendguru-continuous-uxui-optimization-as-built.md  [plan]
├── apps/
│   ├── sg-runtime/                        [SG Runtime · SG2]
│   └── srm/                               [SRM Runtime · SRM]
└── packages/
    └── srm-xray/                          [SRM X-Ray Module · SRM]
```

[Rejestr routingu](../../../registries/current-architecture-baseline-v1.json) przypisuje obie ścieżki dokumentów do `SG2-BASE-019`, Governance Source Layer, `ALIGNED`, z dopuszczonym profilem `ARCHITECTURE`. W nazwie katalogu odzwierciedlamy profil prowadzący. Przegląd ścieżek i treści `main` oraz wyszukiwanie PR/Issues po nazwie i identyfikatorze nie wykazały wcześniejszej Karty tej inicjatywy.

Katalogi produktu potwierdzono w drzewie `main`. Wpisy bazowe SG Runtime, SRM i X-Ray nie zastępują routingu najdokładniejszej ścieżki konkretnej zmiany. AppShell/Global Navigation i osadzone SRM wymagają ustalenia właściciela współdzielonej definicji, faktycznego hosta i granicy konsumenta. Przy potrzebie pracy poza profilem prowadzącym zadanie realizuje właściwy owner według jego profilu i mandatu, z referencją do jednego zgłoszenia w tej Karcie. Konfiguracje, prawa do danych, poświadczenia i rejestry PMOS pozostają przypisane do właściwych profili.

## 5. Roadmapa END-TO-END i backlog

### 5.1. Business Definition of Done

Owner otwiera prywatne Preview, sprawdza poprawiony widok i otrzymuje dowód porównawczy oraz informacje o istotnych stanach, dostępności, wariantach i regresjach. Każda poprawka zachowuje logikę biznesową i obowiązujące kontrakty. Integracja i udostępnienie następują w zakresie przyjętego mandatu, z odrębnymi dowodami kwalifikacji, merge, runtime i odbioru. Na koniec cyklu Karta wskazuje właściwy PHR i nowy freeze AS-BUILT.

### 5.2. C01/E1 · Gotowość workspace i Preview

Autoryzowany etap w Development. ARCHITECTURE prowadzi gotowość i dokumentację. SG2 odpowiada za reprezentatywny widok SpendGuru, a ownerzy połączeń za właściwe im aktywne prawa. Po odbiorze model umożliwi samodzielne otwarcie Preview i przyjęcie pierwszego zgłoszenia w tej Karcie.

| Task | Zakres i owner | Zależność | DoD i dowód |
| --- | --- | --- | --- |
| E1-T01 | ARCHITECTURE · sprawdzić istniejący host, checkout Git, devcontainer, stan pracy, profil i konfigurację startu/recovery. | Akceptacja rewizji, odrębny mandat E1. | Zweryfikowany punkt wznowienia, odtwarzalna instrukcja, granice profilu, polityka hosta, konieczne zależności i faktyczne ograniczenia. |
| E1-T02 | SG2 dla reprezentatywnego widoku, z koordynacją ARCHITECTURE · użyć istniejących autoryzowanych usług i jednego prywatnego portu, bez wspólnego deploymentu dla lokalnego pilota. | T01, exact routing, właściwy profil widoku, tożsamość i rzeczywiste dopuszczenia. | Owner może otworzyć działający widok pod prywatnym adresem. Sprawdzić właściwą sesję/kontekst i odmowę poza zakresem, a także realne odczyty, gdy potrzebne. Utrwalić stan po wznowieniu i granice zweryfikowanych powierzchni. |
| E1-T03 | ARCHITECTURE · odebrać gotowość, zachować ścieżkę zgłoszeń, rozliczyć etap i opublikować `FINAL-AS-BUILT`. | T02 i rzeczywisty odbiór. | Wyniki FINAL-01–03 i FINAL-AS-BUILT, Karta i PHR z potwierdzonym odczytem. |

T01 → T02 → T03. Niezależne weryfikacje wewnątrz uruchomionego etapu mogą przebiegać równolegle. Jeżeli potrzebny dostęp pozostaje niepotwierdzony, rozliczyć osiągnięty podzbiór i wskazać konkretną zależność oraz ownera. Kolejne cykle otrzymują roadmapę po wpłynięciu realnego zakresu.

### 5.3. Ustalenia wykonawcze · Development First

- **MANDATORY SCOPE VALIDATION.** Przed analizą dyspozycji, handoffem i promptem do kontynuacji sprawdzić realny cel, PDR, profil, zakres, etap, task i aktualny mandat. `SCOPE_MISMATCH` albo `SCOPE_UNCONFIRMED` zatrzymuje sporny zakres. Niezależne, autoryzowane działania zachowują własny mandat.
- **PERSISTENT PROJECT-DEDICATED WORKSPACE.** Reuse istniejącego Codespace, krótkie branche zadaniowe i `main` jako authority. Lokalna iteracja i prywatny Preview korzystają z odrębnego stanu roboczego. Dane i usługi wspólne wymagają odrębnej weryfikacji. Synchronizacja następuje przy rzeczywistej zależności. Przy chronionych odczytach stosować aktywną ścieżkę runbooka, właściwy origin, kontekst tożsamości i wyłącznie wymagane połączenia.
- **Development & Release Optimization.** Dobrać proporcjonalną kwalifikację po ocenie rzeczywistej delty. `Test Once — Verify Many — Reuse Valid` dotyczy ważnych dowodów, zgodnych wejść i aktualnej polityki. Wąska ścieżka R1 i wyniki pilotów wymagają potwierdzenia stosowalności. W przeciwnym razie użyć zwykłej ścieżki. Aktywna ochrona main pozostaje obowiązkowa.
- **EXTERNAL SOURCE AUTHORIZATION.** Rutynowe użycie autoryzowanych źródeł, API i dostępnych środków prepaid/pay-as-you-use w granicach mandatu stosuje stałą decyzję Ownera zgodnie z BSDC §0.3 oraz Full Autopilot §12. Obowiązują faktyczne ograniczenia kontraktowe i techniczne, granty, polityki, limity i własność źródła. Zakres UX posługuje się danymi potrzebnymi do odbioru.
- **MANDATORY PHR PERSISTENCE.** Gdy profil i środowisko wymagają PHR, zweryfikowana publikacja i readback są warunkiem formalnego closeoutu również dla wyniku częściowego lub zablokowanego. W ARCHITECTURE Development obowiązują PMOS i PHR, MEMOROS jest wyłączony. Zadania wykonawcze innych ownerów stosują własny rejestr.
- **Akceptacja i STOP.** Owner zatwierdza dokładną rewizję projektu i roadmapy, a potem osobno uruchamia konkretny etap. Full Autopilot działa wewnątrz dopuszczonego etapu. Po rozliczeniu następuje STOP. Integracja, zmiana praw lub wydanie stosują właściwe wymagania i granty.

### 5.4. Rejestr realizacji i backlog

| Cykl / etap / task | Status | Profil / mandat | Daty i dowody | Następny krok |
| --- | --- | --- | --- | --- |
| C01/E1 | W_TOKU | ARCHITECTURE · mandat D-08 | Start 02.12.2026 | Rozliczyć gotowość, Preview i odbiór Ownera. |
| C01/E1/E1-T01 | CZĘŚCIOWY | ARCHITECTURE · `ARCH-UXUI-OPTIMIZATION-20261202-C01-E1-T01` | Start 02.12.2026. Potwierdzony host, retencja, checkout i odtworzenie zależności. [PHR T01][t01-phr] | Punkt odtworzenia chronionego Preview zależy od T02. |
| C01/E1/E1-T02 | CZĘŚCIOWY | SG2 oraz ARCHITECTURE · D-09–D-12 | Potwierdzono ekran logowania za portem `Private` i odtwarzalne źródło SG2. D-12 przywrócił gotowość Identity (`/readyz` 200) po odnowieniu dwóch istniejących uprawnień, bez nowej wysyłki. [PHR SG2][sg2-session-phr] · [PHR D-12][d12-phr] | Źródło [#1460][identity-pr] na `main`. Natywna kwalifikacja [izolowanego pakietu][identity-lkg-pr] odrzuciła historyczną podstawę. Architecture Platform potwierdza dopuszczalną kwalifikację lub nową bazę po odrębnym wydaniu przez właściwego ownera. Potem D-11, D-09 i rzeczywisty chroniony odczyt. [PHR Identity][identity-session-phr] |
| C01/E1/E1-T03 | NIE_ROZPOCZĘTY | ARCHITECTURE | — | Po T02 rozliczyć odbiór i freeze. |

Backlog UX jest pusty na 02.12.2026. Przy pierwszym zgłoszeniu dopisać `UX-001`, datę, widok, oczekiwany rezultat, taskId/profil, stan, dowody i następny krok. Tutaj odnotowuje się też obserwacje Live Check & Correction. Referencje do PR i SHA, CI, prywatnego Preview, odbioru, potencjalnego wydania i PHR dopisuje się po uzyskaniu danych.

### 5.5. Końcowy odbiór C01

| Kryterium | Dowód |
| --- | --- |
| FINAL-01 · Odtwarzalny workspace | Wynik T01. Git, instrukcja startu/recovery, potrzebne zależności i koszty w dostępnym zakresie. |
| FINAL-02 · Działający prywatny Preview | Wynik T02. Zweryfikowany port, widok w odpowiedniej sesji i odmowa poza zakresem. |
| FINAL-03 · Samodzielny odbiór i zgłoszenie | Owner samodzielnie otworzył widok i ma sposób zgłaszania poprawek w jednym rejestrze. |
| FINAL-AS-BUILT · Utrwalony stan | ARCHITECTURE publikuje jeden dokument w ścieżce z §0, sprawdza odczyt na authority i podpina pełny SHA do Karty. PMOS i PHR potwierdzone wg profilu. |

### 5.6. AS-BUILT i historia cykli

Pierwszy freeze powstaje po rzeczywistym odbiorze C01. Kolejny cykl aktualizuje ten sam dokument, integrując stan faktyczny, użyte komponenty, kontrakty, start/recovery, ograniczenia i dowody. Karta zachowuje zakres każdego odbioru, SHA i link do historycznego freeze.

### 5.7. Live Check & Correction

Po przekazaniu wyniku do użytku obserwacje i korekty dopisuje się w §5.4 z punktem odniesienia, statusem i właściwym mandatem. Zmiany po freeze pozostają widoczne w Karcie. Przy kolejnym odbiorze rozlicza się ich wpływ z wcześniejszym baseline.

## 6. Decyzje, założenia i źródła

| ID | Stan | Treść |
| --- | --- | --- |
| D-01 | Dyspozycja Ownera | Stały strumień UX/UI aplikacji, jeden PDR i backlog, jeden workspace i jeden AS-BUILT. |
| D-02 | Dyspozycja Ownera i odczyt GitHub | Wykorzystać wskazany istniejący Codespace. Potwierdzenia i granice odczytu w §0. |
| D-03 | Propozycja | Jeden etap gotowości C01/E1 i skończone cykle oparte na faktycznych zgłoszeniach. |
| D-04 | Potwierdzony routing | ARCHITECTURE prowadzi PDR. Ownerzy produktu i uprawnień rozliczają właściwe im zadania. |
| D-05 | Propozycja | Prywatny Preview jako podstawowa droga lokalnego odbioru. Gotowość podlega C01. |
| D-06 | Obowiązująca polityka | Trzy zasady BSDC §0.3 z 02.12.2026 zastosowane w §5.3. |
| D-07 | OWNER_ACCEPTED · 02.12.2026 | Owner przyjął projekt i roadmapę v0.1 z [dokładnej rewizji][accepted-baseline]. |
| D-08 | OWNER_MANDATE · 02.12.2026 | Owner uruchomił C01/E1 E1-T01–T03 w Development. Mandat obejmuje gotowość istniejącego Codespace, prywatny Preview rzeczywistej aplikacji i rozliczenie po odbiorze. Poprawki wizualne i dalsze cykle oczekują odrębnej dyspozycji. |
| D-09 | OWNER_APPROVED · 02.12.2026 | Zgoda na jedno odwoływalne powiązanie Development dla dokładnego prywatnego originu istniejącego Codespace, w zakresie istniejących uprawnień użytkownika. Do przekazania w chronionym kanale właściwych ownerów SG2 i Identity/E1. |
| D-10 | OWNER_APPROVED · 02.12.2026 | Przygotowanie i kwalifikacja dedykowanego AppShell Preview w Development. Użyć istniejącej tożsamości i praw użytkownika. Klucze usługi oraz rola bazy pozostają w obecnej granicy Identity. |
| D-11 | OWNER_APPROVED · 02.12.2026 | Jedno kontrolowane wydanie wyłącznie odczytu AppShell na istniejącym Identity Development. Warunki to gotowość, izolowana delta od działającego artefaktu, współpraca z właściwym ownerem, kwalifikacja, LKG i rollback. Po wydaniu rzeczywista prywatna sesja i odczyt. [Dowód diagnozy oraz zakresu][d11-phr] |
| D-12 | OWNER_APPROVED · 02.12.2026 | Odnowić dwa istniejące uprawnienia danego odbiorcy wysyłki opublikowanych raportów w Development. Mandat na utrzymanie obowiązuje do odwołania. Przy wymaganej skończonej ważności użyć dopuszczalnego automatycznego odnowienia. Zachować zakres, odbiorców i subskrypcje oraz przed aktywacją sprawdzić zaległości i duplikaty. Skuteczność odnowienia wymaga niezależnego odczytu. |

Źródła odczytano na authority `main` w rewizji `bd12b8b8e94473ced12e9874da42b46caf6c7ab8`, manifest `3.56.0`.

- [BSDC Canon v1.3](../../../v1.3-business-solution-design-and-canonization-canon.md) i [Launcher v1.3](../../../../docs/agent-instructions/bsdc-launcher-v1.3.md)
- [Business Outcome Engineering v1.1](../../../../docs/agent-instructions/business-outcome-engineering-v1.1.md), [Universal Project Execution v1.3](../../../../docs/agent-instructions/profitia-universal-project-execution-v1.3.md) i [Full Autopilot v2.0](../../../../docs/agent-instructions/full-autopilot-v2.md)
- [Manifest](../../../registries/governance-manifest-v2.json), [profile](../../../registries/profitia-projects-v1.json), [rejestr workspace](../../../registries/development-workspaces-v1.json) i [raportowanie ARCHITECTURE](../../../runbooks/architecture-reporting-v1.md)
- [UX/UI Design Canon](../../../../docs/agent-instructions/ux-ui-design-canon.md) i [biblioteka MagicPath](https://www.magicpath.ai/files/460628300646219776)
- [Development & Release Optimization](spendguru-development-release-optimization.md) i [jego AS-BUILT](spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md)
- [Parallel Development & Environment Isolation](arch-parallel-development-20261129.md), [jego AS-BUILT](arch-parallel-development-20261129-as-built.md) i [aktywny runbook](../../../runbooks/parallel-development-workspaces-v1.md)

## 7. Otwarte kwestie

- Potwierdzono checkout, obraz i retencję istniejącego hosta. Faktyczne naliczenie kosztu pozostaje do odczytu. Zgoda D-09 dotyczy dokładnego originu. Aktualny kanał odczytów z Codespaces obejmuje dwie projekcje Market Data i Forecast. AppShell wymaga obsługi konta dla własnego originu, a chroniony runtime SG2 wymaga tożsamości konkretnej usługi Render i właściwej roli bazy. Rejestracja originu sama nie dostarcza tej obsługi.
- Port `3001` jest prywatny. Przeglądarka z sesją GitHub otwiera ekran logowania SpendGuru, a żądanie anonimowe wraca do bramki GitHub. Chroniona sesja AppShell i odbiór Ownera wymagają wydania D-11 i aktywacji istniejącego konta w zakresie D-09.
- Projekt i roadmapa przyjęte w D-07. Aktywne ścieżki optymalizacji i wcześniejsze odbiory innych projektów są źródłami do ponownego użycia w granicach ich właściwych dowodów.

## 8. Punkt wznowienia

`C01/E1 W_TOKU · DEVELOPMENT`. Wznowienie korzysta z [zaakceptowanej rewizji][accepted-baseline], mandatu D-08 i stanu tasków w §5.4. Po udostępnieniu prywatnego Preview Owner dokonuje samodzielnego odbioru. Odbiór uruchamia rozliczenie T03 w ramach bieżącego mandatu.

[accepted-baseline]: https://github.com/profitia/SG-dev/blob/971ca24217840d18a955a52b9721ea3cdc3b7ac0/Canon/proposals/bsdc/ARCHITECTURE/spendguru-continuous-uxui-optimization.md

[t01-phr]: https://github.com/profitia/project-history-repository/blob/8f4f4f0d720596b2b9953d68f110092c8ac42c76/history/2026/12/02/2026-12-02-16-41-58Z__architecture-arch-uxui-optimization-20261202-c01-e1-t01/manifest.json

[t02-phr]: https://github.com/profitia/project-history-repository/blob/4f3a41654b7b6b2fd734ed352a465c7e12a34033/history/2026/12/02/2026-12-02-16-40-05Z__sg2-arch-uxui-optimization-20261202-c01-e1-t02/manifest.json

[d11-phr]: https://github.com/profitia/project-history-repository/blob/9feb2dd0f69114c4e148740d5a6154f896b76f4d/history/2026/12/02/2026-12-02-17-58-45Z__architecture-arch-uxui-optimization-20261202-c01-e1-t02-appshell-architecture-release-01/manifest.json

[identity-pr]: https://github.com/profitia/SG-dev/pull/1460

[sg2-session-phr]: https://github.com/profitia/project-history-repository/blob/ff4d04a61de3da57e71f64c3893f225aca8dc821/history/2026/12/02/2026-12-02-18-34-28Z__sg2-arch-uxui-optimization-20261202-c01-e1-t02-sg2-session-read/manifest.json

[d12-phr]: https://github.com/profitia/project-history-repository/blob/213ac33f280be66c298f1e8f67d4e3a2dfc56768/history/2026/12/02/2026-12-02-18-20-25Z__architecture-arch-uxui-optimization-20261202-c01-e1-t02-report-renewal/manifest.json

[identity-session-phr]: https://github.com/profitia/project-history-repository/blob/996b2bff0d32ad32a186f2b449902da23ca9ec67/history/2026/12/02/2026-12-02-18-52-01Z__architecture-arch-uxui-optimization-20261202-c01-e1-t02-identity-session-read/manifest.json

[identity-lkg-pr]: https://github.com/profitia/SG-dev/pull/1463
