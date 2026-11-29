# Karta Projektu BSDC — SpendGuru Parallel Development & Environment Isolation
## v0.3 · C01 Minimal Parallel Development · 29.11.2026

**Wydanie skonsolidowane v0.3 — projekt rozwiązania i roadmapa END-TO-END formalnie zaakceptowane przez Ownera.** Uwzględnia v0.1–v0.2, obie recenzje Codex, niezależne odczyty ChatGPT oraz decyzję zakresową Ownera z 29.11.2026: pełny Business DoD, dopuszczona warunkowa ścieżka częściowa, samodzielny dostęp przez autoryzowaną tożsamość właściciela Codespaces, limit kosztów 50 USD. Dokładną zaakceptowaną rewizję wskazują metryka i D-13. Owner uruchomił E1 29.11.2026. Odbiór ograniczonego pilota zatwierdzono w D-15. Dowody i instrukcja są w §5.4–5.6.

**Wariant docelowy C01:** jeden trwały, nazwany Codespace na długoterminowy projekt biznesowy BSDC; krótkie branche zadaniowe, opcjonalne worktrees w projekcie; wspólny `main` i istniejące profile. Dwa niezależne projekty SG2 i dwa prywatne Preview jako pełny cel. Jeden E1 / 240 min elapsed, z warunkową kwalifikacją w T01 do 35. minuty. Wykonalność pełnego wyniku w tym czasie pozostaje niepotwierdzona. Nie prowadzić kolejnej ogólnej rundy discovery przed publikacją.

| Pole | Wartość |
|---|---|
| projectKey / initiativeId | ARCHITECTURE / ARCH-PARALLEL-DEVELOPMENT-20261129 |
| Owner biznesowy | Właściciel Profitia |
| Profile uczestniczące | ARCHITECTURE (prowadzący), SG2 (pilot i adopcja), SRM (przyszła możliwość adopcji, bez zadania w C01) |
| Status | OWNER_APPROVED; projekt rozwiązania i roadmapa END-TO-END zaakceptowane 29.11.2026 (D-13); Karta opublikowana na `main` |
| Cykl | C01 zamknięty w odebranym ograniczonym zakresie na mocy D-15. C04 — Real Market Data Integration, kwalifikacja wykonana, etap ZABLOKOWANY przed odczytem danych. |
| Budżet wykonawczy | 240 min elapsed od osobno autoryzowanego startu E1 do rozliczenia; pełny wynik warunkowy. Limit kosztów dodatkowych 50 USD, nie cel wydatków; reguły §5.1. Oddzielnie mierzyć pracę, oczekiwanie, czas Ownera i koszty. |
| Authority | profitia/SG-dev / main |
| Kanoniczna ścieżka PDR | `Canon/proposals/bsdc/ARCHITECTURE/arch-parallel-development-20261129.md` |
| Stała ścieżka AS-BUILT | [AS-BUILT v1.0 C01](arch-parallel-development-20261129-as-built.md) |
| AS_BUILT_STATUS | PUBLISHED_VERIFIED. [Freeze v1.0 C01](https://github.com/profitia/SG-dev/blob/e63760c9b7e93bee5d9d6720bda427c9dcf7242f/Canon/proposals/bsdc/ARCHITECTURE/arch-parallel-development-20261129-as-built.md), 29.11.2026. Końcowy freeze całej inicjatywy po osobnym odbiorze Real Market Data Integration. |
| Zaakceptowana rewizja Git / decyzja | [Karta v0.3](https://github.com/profitia/SG-dev/blob/dd9d353d96acae49a0eef1c57c0924236e6acf54/Canon/proposals/bsdc/ARCHITECTURE/arch-parallel-development-20261129.md), commit `dd9d353d96acae49a0eef1c57c0924236e6acf54`, blob `46a93f67496489b83f7e981adfd3782a9a7f9577`; decyzja D-13 z 29.11.2026 obejmuje projekt i kompletną roadmapę END-TO-END |
| Mandat bieżący | Owner wydał `URUCHOM ETAP E1 — FULL AUTOPILOT` 29.11.2026. Start 14:47 CET, limit do 18:47 CET, ścieżka częściowa zgodna z D-13 i §3.2. Wznowienie 29.11.2026 o 17:39 CET z zachowaniem tego samego limitu. D-15 zatwierdza rozliczenie zakresu C01. D-17 zatwierdza D-16 i osobno uruchamia Real Market Data Integration zgodnie z §6.4–6.5. Start 29.11.2026 o 19:04 CET, limit do 22:04 CET, dodatkowe koszty do 10 USD. |
| Baseline recenzji Codex | `7e3f25c99854076512fae6f3bfa3698915079b06` (main w czasie recenzji); nie jest SHA tej Karty |

## 1. A — potrzeba i wynik biznesowy

Owner chce jednocześnie rozwijać kilka funkcjonalności SpendGuru, bez czekania na CI, merge i wspólne wdrożenie innego projektu przy każdej zmianie. Chce także ograniczyć kolizje lokalnych zasobów i stanów pracy, w tym problem zapełniania wspólnego dysku. Końcowe scalenie i wspólny release nadal podlegają obowiązującej integracji i bramkom.

**Wymaganie Ownera — Persistent Project-Dedicated Workspace:** każdy długoterminowo rozwijany projekt biznesowy posiadający Kartę BSDC otrzymuje własny, jednoznacznie nazwany, dedykowany Codespace, używany w kolejnych taskach i cyklach. Nie chodzi o Codespace dla każdego taska ani o nowy profil governance. Preferowane jest zachowanie tego samego Codespace bez automatycznego usuwania, jeśli polityka GitHub na to pozwala, oraz zatrzymywanie go podczas nieaktywności. Trwałość organizacyjna TAK; technologiczna zależność od nieodtwarzalnego egzemplarza NIE. Nie tworzyć permanentnych branchy integracyjnych ani environment branches. W przypadku utraty Codespace odtworzyć projekt z trwałych źródeł i autoryzowanej konfiguracji, bez utraty zatwierdzonego kodu i ewidencji.

Odbiorcy: Owner (samodzielny wstępny odbiór i powrót do własnych projektów), Codex i przyszli developerzy SG2. ARCHITECTURE koordynuje metodę; SG2 jest właścicielem implementacji pilota. SRM pozostaje poza C01.

**Wynik docelowy C01 (pełny Business DoD):** dwa nazwane, niezależne Codespaces dwóch odrębnych projektów BSDC w SG2; dwa równocześnie działające, prywatne i funkcjonalnie użyteczne Preview; niezależne iteracje A/B, stop i wznowienie całego workspace oraz samodzielne otwarcie i test przez Ownera w autoryzowanym dostępie. Dopuszczamy ograniczone scenariusze produktowe z bezpiecznymi danymi syntetycznymi. Nie wymagamy dwóch pełnych kopii SG2. Dowód organizacyjny i użyteczność muszą być realne, a nie jedynie dwa uruchomione procesy lub ekrany. Szczegółowe DoD w §5.5. Owner dopuszcza ścieżkę częściową z §3.2 bez uznania jej za pełny wynik.

Mierniki: czas od zmiany do widocznego wyniku, pierwszy start i wznowienie, czas oczekiwania na cudze CI/merge/release (cel: zero dla lokalnych iteracji), liczba rzeczywistych akcji Ownera, compute/storage i ograniczenia. Wzorzec do ok. pięciu aktywnych projektów; nie tworzyć pięciu Codespaces na potrzeby dowodu. Nie deklarować zmierzonego przyspieszenia bez porównywalnego baseline’u.

## 2. B — discovery, AS-IS i wybór rozwiązania

### 2.1 Potwierdzone fakty i granice dowodów

- QW-05 poprzedniego projektu potwierdził dwa zadania w **jednym Codespace**: osobne worktrees, branche, mandaty i PMOS/PHR, wykrywanie konfliktów i niezależny closeout. Nie potwierdził dwóch niezależnych działających Preview. AS-BUILT §4.3 już dopuszcza osobny Codespace dla odrębnego projektu przy zgodności z profilem i routingiem. Runbook Parallel Development Workspaces v1.1 określa każdy Codespace jako odrębnego wykonawcę i opisuje `bind`, instalację, konfigurację i kontrolę istniejącej przestrzeni.
- Istnieją profile SG2, SRM i ARCHITECTURE, rejestr workspaces, devcontainer SG2 i skrypty produktu. SG2 forwarduje 3001 Runtime, 3002 Dashboard i 3201 PMOS. Oddzielne Codespaces mają odrębne maszyny i lokalne sieci, nie wymagają unikatowych numerów portów między hostami. Nie oznacza to izolacji zewnętrznych połączeń, danych, sekretów, uprawnień ani wspólnych limitów.
- SG2 Development ma `MUTABLE_INTEGRATION`, jeden Runtime i Dashboard oraz oddzielne workery. Main pozostaje authority. Platform Contract Integration zawiera współdzielone kontrole i exact-SHA; DEC-24 zachowuje zwykłą chronioną ścieżkę. Historyczny #1345: Ready→check 35 min 46 s, w tym oczekiwanie do wyniku Platform CI 33 min 35 s. Jest to pojedynczy pomiar, nie reprezentatywny baseline dla lokalnego Preview.
- Chroniony Runtime sprawdza rzeczywistą tożsamość usługi Render, SHA, host i rolę bazy; Dashboard posiada także zdalne fallbacki na wybranych ścieżkach. Natywny embed wymaga właściwego originu (ustalenie Codex). Nie podstawiać fikcyjnej tożsamości usługi i nie zakładać, że lokalny adres gwarantuje brak wywołań zewnętrznych.
- Host `apps/sg2-price-change-index-demo` i pakiet `packages/sg2-price-change-index-ui` stanowią istniejący, odizolowany frontend z fixture i symulacjami w pamięci; bez rzeczywistego backendu, Identity, baz i workerów. Jest kandydatem do ograniczonego pilota, nie dowodem pełnej integracji SG2. Dwa scenariusze PCI (np. walidacja wag i analiza oferty) są technicznie użyteczne, ale nie zastępują dwóch odrębnych projektów BSDC.
- Handoff Codex: read-only resolver dla obu ścieżek PDR/AS-BUILT `RESOLVED / ALLOWED`, Code State `ALIGNED` na poziomie `Canon/**`; ARCHITECTURE w sprawdzonej ścieżce Runtime `DENIED`; most prognostyczny Dashboard sklasyfikowany `LEGACY`. Codex nie odnalazł równoważnej Karty w sprawdzonym main. Nie wykonano formalnego preflightu ani oceny przyszłego exact diffu.
- Codex potwierdził widoczność workspace Render i istnienie projektu Neon Dynamic Market Data Store. Wcześniejszy odczyt metadanych Neon wykazał gałęzie środowiskowe i testowe/odtworzeniowe, nie uprawnia do ich użycia. Live ustawienia usług, uprawnienia do danych, prywatne pakiety, Identity, konfiguracja A/B i działanie dwóch Preview pozostają niezweryfikowane. Niezależny odczyt ChatGPT potwierdził wskazane fragmenty repozytorium (w tym manifest 3.55.0), ale nie powtarzał resolvera ani live audytu. Formalny audyt wymagający PMOS nie należy do bieżącego mandatu.

### 2.1a Delta drugiej recenzji i niezależnego odczytu

- Handoff Codex z 29.11.2026 (`MATERIAL DELTA`, baseline `7e3f25c99854076512fae6f3bfa3698915079b06`) potwierdza zasadność dedykowanych Codespaces. Według odczytu Codex konto `profitia` widzi pięć zatrzymanych Codespaces SG-dev; `Precomputed Forecast - development` (SG2, main, 2 rdzenie, 8 GB RAM, przydział dysku 32 GB, timeout bezczynności 30 min) jest kandydatem do reuse. API nie wykazało zmian niewysłanych/niezatwierdzonych głównego checkoutu; nie dowodzi wolnego miejsca, aktualnego HEAD, czystości worktrees, poprawnego PMOS ani działającej aplikacji. Shared Development ma niewysłane i niezatwierdzone zmiany; nie przejmować ani resetować. Nie potwierdzono drugiego hosta SG2. ChatGPT nie ma niezależnego odczytu tej listy konta.
- Retencja kandydata według API: 30 dni, bez daty wygaśnięcia; `Keep codespace` NOT_VERIFIED. Sam brak daty nie jest dowodem bezterminowego przechowywania. Dostęp Ownera i Codex, limity konta, płatnik, faktyczna zajętość i start obu przestrzeni wymagają próby w E1.
- Niezależny odczyt ChatGPT pełnego drzewa main potwierdził tylko dwie Karty w `Canon/proposals/bsdc/SG2`: Forecasts i ZSRIR. Karta ZSRIR ma E3 `NIE_ROZPOCZĘTY`; Forecasts wymaga chronionego Findera. PCI ma gotowy host offline i onboarding, ale nie znaleziono odrębnej Karty BSDC PCI w sprawdzonym drzewie. SRM ma osobną Kartę, lecz jest poza pilotem. Nie uzależniać C01 od ukończenia tych inicjatyw ani nie tworzyć sztucznych Kart tylko dla dowodu.
- Według drugiej recenzji zachować techniczne `PMOS_WORKSPACE_NAME=SG-dev`; nazwa wyświetlana Codespace nie zmienia profilu. Reuse bootstrapu i instalacji tylko potrzebnych zależności; zwykłe wznowienie nie wymaga ponownego bind. W E1 potwierdzić aktualne kontrakty i stan, bez ponownego ogólnego audytu.

### 2.2 Warianty i rekomendacja

| Wariant | Korzyści | Ograniczenie / decyzja projektowa |
|---|---|---|
| Dwa worktrees/procesy na jednym hoście (propozycja pierwszej recenzji Codex) | Najmniejszy koszt startu przy już przygotowanym hoście, reuse QW-05 | Wspólny dysk, zasoby i lifecycle hosta; konieczność rozdzielenia portów, buildów i cache. Nie spełnia trwałej izolacji projektowej; pomocniczy dowód, nie pełny C01 |
| Dwa dedykowane Codespaces + krótkie branche; worktrees opcjonalne wewnątrz projektu | Niezależne zasoby, porty, lifecycle i stałe miejsce pracy; istniejący profil SG2 | Instalacja, retencja, koszt, dostęp i runtime do weryfikacji. **Wybrany model C01** |
| Render Service Previews | Potencjalnie trwały URL niezależny od workspace | Dziedziczenie konfiguracji usługi, koszt i ryzyko połączeń; poza C01 |
| Pełna izolacja usług, DB, kolejek i workerów | Szerszy zakres realistycznych przepływów | Większy koszt, zakres i ryzyko; poza C01 |

**REUSE FIRST:** najpierw ocenić możliwość przypisania istniejących, odpowiednich, wolnych i autoryzowanych Codespaces do A/B, bez przejmowania aktywnych cudzych zadań. Gdy potrzeba nowych zasobów, ustalić koszt, uprawnienia i mandat przed utworzeniem. Nie wymuszać nowego skryptu, rejestru, usługi lub zmiany kodu, jeśli wystarczy obecna konfiguracja i krótka instrukcja. Wybór konkretnych komponentów, sposobu instalacji i równoległości należy do Codex. W razie trudności uprościć metodę, nie samowolnie obniżać DoD.

### 2.3 Platforma GitHub — potwierdzone możliwości a konfiguracja konta

GitHub dokumentuje funkcję `Keep codespace` (wyłączenie automatycznego usuwania do ręcznego usunięcia; niedostępna dla Codespaces objętych organizacyjną polityką retencji). Zatrzymanie Codespace przerywa compute, nie zużycie storage. Domyślna retencja nieaktywnych Codespaces jest ograniczona do 30 dni, o ile nie zastosowano wyjątku. Prywatny port dostępny jest dla twórcy Codespace po uwierzytelnieniu; widoczność dla organizacji wymaga właściwego planu i polityki. Nie zakładać, że dostęp do repozytorium lub rola Ownera biznesowego wystarczą do portu. Wykonalność na obecnym koncie i tożsamościach oraz budżet rzeczywisty wymagają sprawdzenia. Źródła platformowe w §7.

### 2.4 Kierunki przyszłe — poza zakresem C01

Extended Parallel Development (C02): ewentualne Render Service Previews. Fully Isolated Development (C03): niezależne usługi i dane, gdy uzasadnione. Migracja na instytucjonalne konto GitHub: oddzielna inicjatywa. Żaden z tych kierunków nie ma obecnie tasków, roadmapy, kosztorysu ani mandatu. Kolejny cykl tylko po decyzji Ownera, w tej samej Karcie i kumulatywnym AS-BUILT, jeżeli dotyczy tej samej funkcjonalności.

## 3. C — scenariusz i zakres C01

### 3.1 Scenariusze odbioru (rezultaty, nie procedura techniczna)

| ID | Oczekiwane zachowanie |
|---|---|
| S01 | Dwa odrębne projekty BSDC A/B, każdy z własnym trwałym, nazwanym Codespace, prawidłowym profilem, aktualną podstawą main, własnym mandatem i krótkim branchem zadaniowym. Udokumentowane przypisanie projektu i przestrzeni, bez naruszania cudzej pracy. |
| S02 | Dwa prywatne Preview działają w tym samym przedziale czasu. W każdym uzgodniona akcja użytkownika daje widoczny, testowalny wynik związany z rzeczywistą rewizją. Dane i zależności zgodne z §4.2. |
| S03 | Owner samodzielnie otwiera oba Preview i wykonuje akcje A/B w autoryzowanym dostępie. Nie musi wykonywać deploymentu ani technicznych operacji przy każdej zmianie. |
| S04 | Mała, dopuszczona zmiana A, lokalny test i odświeżenie Preview A; B zachowuje swoją rewizję i zachowanie. Powtórzyć B→A. Wykazać brak oczekiwania na cudze CI, merge i wydanie shared Development dla obu iteracji. |
| S05 | Zatrzymać cały Codespace A, B pozostaje dostępny; wznowić A, potwierdzić ten sam workspace, stan kodu i właściwą rewizję; powtórzyć dla B. Sprawdzić retencję, zachowanie stanu i możliwość odtworzenia z repozytorium/konfiguracji. Nie usuwać rzeczywistych przestrzeni ani danych w celu testu. |
| S06 | Przed uruchomieniem zweryfikować dostęp, połączenia i dane; wykazać odmowę dostępu spoza autoryzowanej ścieżki oraz brak niedozwolonych połączeń i zapisów. Gdy scenariusz chroniony — osobny dowód rzeczywistego Identity i tenant scope. |
| S07 | Zmierzyć czasy, koszty, akcje Ownera i ograniczenia; sporządzić odtwarzalny runbook i rozliczyć E1. Finalna integracja zmian produktowych odbywa się zwykłą chronioną ścieżką poza pilotem. |

### 3.2 Kandydaci A/B i warunkowa ścieżka wykonania (decyzja Ownera)

| | Projekt A — preferowany reuse | Projekt B — kandydat warunkowy |
|---|---|---|
| Karta | [Precomputed Forecasts](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/SG2/BSDC-20261123-SG2-PRECOMPUTED-FORECASTS.md) | [ZSRIR Benchmark Finder](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/SG2/BSDC-20261122-ZSRIR-BENCHMARK-FINDER.md) |
| Codespace | `Precomputed Forecast - development` — kandydat do reuse, stan do sprawdzenia | Drugi odpowiedni autoryzowany SG2 Codespace lub nowy w limicie, gotowość niepotwierdzona |
| Akcja / wynik pilota | Wybrać serię i model; zobaczyć Current i stan Verification na jawnie oznaczonym fixture z rzeczywistego komponentu | Wyszukać serię ZSRIR i zobaczyć dostawcę, jednostkę, historię na fixture, bez zapisu/importu |
| Luka | Brak potwierdzonego gotowego lokalnego wejścia przeglądarkowego; rzeczywisty Finder chroniony | E3 ZSRIR nierozpoczęty, brak potwierdzonej gotowej powierzchni w Runtime/Dashboard |

A/B to kandydaci, nie zadania wdrożeniowe innych Kart. Codex może autonomicznie wybrać inne dwa istniejące odrębne projekty BSDC SG2 z bezpiecznymi, użytecznymi powierzchniami. Minimalny izolowany host testowy istniejącego komponentu jest dopuszczalną metodą, o ile właściwy routing/mandat i czas na to pozwalają. Nie implementować brakujących funkcji Forecasts/ZSRIR, nie zmieniać ich statusów, nie tworzyć sztucznej Karty PCI, nie przejmować cudzych branchy. Fixture nie dowodzi produkcyjnego E2E, danych rzeczywistych, Identity ani integracji.

**Ścieżka A — pełny cel:** do końca T01 (35 min) ustalić realną drogę do dwóch odrębnych projektów z dostępnym hostem/pojemnością, bezpiecznym scenariuszem, autoryzowanym dostępem Ownera i Codex oraz kosztem w limicie. Przygotowanie równolegle, do 90. minuty ocenić faktyczne starty i skorygować metodę. Pełne FINAL-01–07 pozostają bez zmian.

**Ścieżka B — dopuszczony wynik częściowy:** jeśli pełny wariant nie jest osiągalny w bezpiecznej ścieżce i timeboxie, Codex bez kolejnej zgody zakresowej realizuje najwartościowszy dostępny dowód: reuse Forecasts do wznowienia i rzeczywistego lokalnego testu oraz drugi odrębny autoryzowany Codespace z działającym prywatnym Preview istniejącego hosta PCI, jeżeli dostęp, koszt i bezpieczeństwo na to pozwalają. PCI nie jest potwierdzoną drugą Kartą BSDC, a test Forecasts nie zastępuje drugiego Preview. Jeżeli nawet ten wariant nie jest możliwy, zachować udowodniony bezpieczny podzbiór, rozliczyć blokery i brakujące FINAL. Nie wykonywać pracy dla samego wydania budżetu. Wynik `CZĘŚCIOWY` albo `ZABLOKOWANY` według faktów; bez automatycznej redukcji DoD, bez automatycznego nowego etapu i bez deklarowania pełnego sukcesu. Dopuszczenie wykonania wariantu B nie jest jego odbiorem ani zgodą na zmianę docelowego zakresu.

### 3.3 Dostęp Ownera i edge cases

Decyzja Ownera: samodzielny dostęp przez autoryzowaną tożsamość właściciela Codespaces, przy dopuszczonej sesji wykonawczej Codex. Nie wymagać odrębnego konta Ownera, jeśli jego własne istniejące konto spełnia warunki. Nie przekazywać poświadczeń, nie otwierać portów publicznych, nie omijać kontroli GitHub/Identity. Nie zastępować tej ścieżki Live Share ani moderowaną demonstracją; mogą stanowić jedynie pomocniczy dowód, nie FINAL-04. Nie prosić o hasła ani współdzielenie poświadczeń. Brak autoryzowanego samodzielnego dostępu jest luką DoD, nie powodem do obejścia zabezpieczeń.

Edge cases: brak miejsca, brak pakietu prywatnego, niewłaściwe repo/owner/branch, niezapisana praca, wymuszona retencja, utrata Codespace, niezgodny redirect/CORS/origin/Identity, brak bezpiecznych danych, próba niedozwolonego zapisu/wywołania fallbacku, kolizja PMOS/PHR, wspólny limit dostawcy, zmiana main. Oczekiwane zachowanie: odrzucenie lub zatrzymanie tylko zależnej operacji, bez obejścia kontroli i bez globalnego HOLD. Nie modyfikować niepowiązanych projektów. UI produktu nie jest celem projektu; MagicPath N/D. Ewentualna minimalna zmiana produktowa do testu tylko we właściwym profilu i kanonie UX/UI.

## 4. D — architektura, routing, przenośność

### 4.1 Właściciele i drzewo monorepo

```text
SG-dev/                                  [ISTNIEJE / main authority]
├── .devcontainer/sg2/devcontainer.json  [ISTNIEJE / reuse, SG2]
├── .devcontainer/srm/                   [ISTNIEJE / poza pilotem, SRM]
├── .devcontainer/architecture/          [ISTNIEJE / ARCHITECTURE]
├── apps/
│   ├── sg-runtime/package.json          [ISTNIEJE / SG2, dev 3001]
│   ├── dashboard-preview/package.json   [ISTNIEJE / SG2, dev 3002]
│   ├── sg2-price-change-index-demo/    [ISTNIEJE / SG2, kandydat]
│   ├── srm/                            [ISTNIEJE / poza pilotem]
│   └── pmos/                           [ISTNIEJE / wspólna implementacja; bez forka]
├── packages/sg2-price-change-index-ui/ [ISTNIEJE / SG2, reuse]
├── scripts/governance/development-workspace.mjs [ISTNIEJE / reuse]
├── packages/platform-contracts/         [ISTNIEJE / zależność, bez zmian]
├── .github/workflows/platform-contracts-ci.yml [ISTNIEJE / bez zmian]
└── Canon/
    ├── runbooks/parallel-development-workspaces-v1.md [ISTNIEJE / reuse]
    ├── registries/development-workspaces-v1.json [ISTNIEJE / odczyt]
    ├── registries/sg2-environment-topology-v1.json [ISTNIEJE / odczyt]
    └── proposals/bsdc/ARCHITECTURE/
        ├── arch-parallel-development-20261129.md [NOWY — propozycja PDR]
        └── arch-parallel-development-20261129-as-built.md [PLAN — closeout C01]
```

Istnienie głównych ścieżek potwierdzono odczytem repozytorium. Handoff Codex potwierdził read-only routing obu dokumentów w ARCHITECTURE (`RESOLVED / ALLOWED`, `ALIGNED` na poziomie `Canon/**`) i odmowę zapisu ARCHITECTURE w sprawdzonej ścieżce Runtime. Nie jest to dopuszczenie exact diffu ani pełny preflight; bez deklaracji G1 lub uprawnienia wykonawczego. Runtime, Dashboard i PCI — profil SG2; wskazany most prognoz Dashboard — `LEGACY` wg Codex; nie migrować go w C01. Ewentualny nowy skrypt lub config tylko jeśli niezbędny i po sprawdzeniu ownera.

**Dwa poziomy tożsamości:** istniejący `projectKey=SG2` odpowiada profilowi governance; `initiativeId` identyfikuje odrębną Kartę BSDC. Nazwa Codespace jest identyfikatorem operacyjnym przestrzeni projektu, nie nowym profilem ani uprawnieniem. Przykładowe nazwy: SG2-FINDER, SG2-INSIGHTS, SG2-ASSISTANT, SG2-PCI, SRM-ADP. SRM przykład przyszły, bez realizacji w C01. Nie utożsamiać nazwy workspace z tożsamością użytkownika/organizacji produktu.

```text
profitia/SG-dev : main (authority)
  ├─ Projekt BSDC A → Codespace A (profil SG2) → task branch / opcjonalne worktree → private Preview A
  └─ Projekt BSDC B → Codespace B (profil SG2) → task branch / opcjonalne worktree → private Preview B
      oba: odrębny lifecycle, lokalne zasoby, kontekst PMOS/PHR i zweryfikowane połączenia
      po odbiorze: zwykła chroniona integracja do main → wspólny Render Development
```

### 4.1a Lifecycle i odtwarzalność przestrzeni

- Przypisać przestrzeń do Karty na podstawie trwałego `initiativeId`, nazwy, właściwego repo, profilu, autoryzowanego ownera i wymiennego identyfikatora Codespace. Minimalną ewidencję umieścić w istniejącej Karcie/runbooku/kanonicznym miejscu, bez budowania nowego control plane.
- Kolejne taski w tym samym Codespace korzystają z aktualnego main, krótkich branchy oraz izolowanego kontekstu taska. Zachować `PMOS_WORKSPACE_NAME=SG-dev` i istniejące powiązanie profilu, własny checkout i klon PHR oraz własne taskId. `bind` tylko do przygotowania czystej przestrzeni; przy wznowieniu zweryfikować istniejące powiązanie i stan. Instalować tylko potrzebny PMOS i zależności scenariusza, nie automatycznie całe `install --product`. Nie resetować niezapisanej pracy, nie współdzielić zapisywalnych buildów, node_modules ani lokalnych locków pomiędzy workspace. PHR i PMOS zgodnie z istniejącymi regułami; brak forka i nowej bazy PMOS tylko dla Codespace.
- Ustawić/potwierdzić `Keep codespace`, jeśli dostępne i zaakceptowane kosztowo; gdy polityka uniemożliwia, udokumentować faktyczną retencję i alternatywę. Nie ogłaszać bezterminowości bez odczytu ustawienia. Zatrzymywać nieużywane przestrzenie, nie usuwać automatycznie po zakończeniu taska.
- Kod, konfiguracja bez sekretów i kanoniczne dowody mają przetrwać utratę Codespace zgodnie z istniejącymi zasadami commit/push i PHR; sekrety pozyskiwać ponownie z autoryzowanej konfiguracji. Nie przechowywać jedynej kopii pracy ani trwałego klucza w Codespace. Odtwarzalny start udokumentować i zweryfikować w bezpieczny, niedestrukcyjny sposób, bez obowiązku tworzenia trzeciego zasobu. Stop/start: ten sam identyfikator Codespace, branch, rewizja i stan plików, ponowny start aplikacji i akcja podczas dostępności drugiego Preview; powtórzyć odwrotnie. Odtworzenie po utracie: niedestrukcyjna próba z czystego checkoutu, trwały ref, devcontainer, lista autoryzowanych źródeł konfiguracji i odczyt dowodów ciągłości. Rozróżnić rzeczywiście odtworzony zakres od NOT_VERIFIED; nie usuwać hosta w celu próby.
- Przed tworzeniem, wznowieniem lub kosztowną instalacją sprawdzić pojemność, rozliczenia, profil i uprawnienia. Powielanie do pięciu projektów na żądanie; żadnego automatycznego zakupu zasobów.

### 4.2 Granice i bezpieczeństwo

Preview jest izolowanym sposobem testowania Development, nie nowym oficjalnym środowiskiem promocji. Każda ścieżka ma odrębny stan roboczy i wykonawczy oraz własny taskId i identyfikowalną rewizję. Wymagany jest prywatny, autoryzowany dostęp (forwarded ports są przykładem), bez publicznego udostępniania ani obejścia Identity. Warunki bezpieczeństwa i danych muszą być potwierdzone przed uruchomieniem odpowiedniej powierzchni; późniejsze testy negatywne potwierdzają faktyczną egzekucję. Nie kopiować sekretów staging/production ani danych klientów. Preferować syntetyczne dane, ewentualnie istniejący dozwolony read-only dostęp i zweryfikowaną izolację; gdy potrzebne zapisy — tylko rzeczywiście odizolowane dane, zasoby i kolejki za odpowiednim mandatem. Jeżeli ich brak, ograniczyć scenariusz lub uczciwie zatrzymać pilot. Nie uruchamiać workerów produkcyjnych, płatnych providerów, migracji współdzielonych baz ani cross-environment writes. Weryfikować faktyczne cele połączeń, także fallbacki Dashboard, oraz zakres sekretów udostępnianych Codespace; nie uruchamiać chronionego Runtime z fikcyjnymi RENDER_SERVICE_ID/RENDER_GIT_COMMIT lub podmienionymi rolami. Dla offline fixture dowieść braku produktowych wywołań sieciowych. Porty tylko prywatne; weryfikować rzeczywistą widoczność. Lokalny dowód z logami i rewizją jest wystarczający dla offline, jeśli aktywny profil nie wymaga dodatkowych downstream; nie aktywować Sentry/PostHog wyłącznie dla pilota. Nie osłabiać E1/Source/tenant; nie deklarować pełnego E2E, jeśli autoryzacja lub niezbędne usługi nie działają.

### 4.3 Migration readiness

Nie hardkodować nowych ID osobistego ownera, instalacji App, service ID ani repo slug poza aktualnym zaufanym rejestrem/konfiguracją. Korzystać ze standardowych Git refs, istniejących profili i odwołań konfiguracyjnych; po migracji adaptery mogą wymagać aktualizacji repo identity, App, rulesetów, Environments, credentiali i integracji Render. Nie tworzyć nowego źródła prawdy ani osłabiać kontroli na potrzeby przenośności. W AS-BUILT wypisać rzeczywiste nowe zależności od konta i potencjalne punkty adaptacji; status READY/NEEDS_ADAPTER/BLOCKED zgodnie z dowodami, nie obietnicą. Brak migracji w C01.

## 5. E — roadmapa END-TO-END C01

### 5.1 Business DoD i budżet

Jedna faza wykonawcza E1 w Full Autopilot, limit 240 min czasu upływającego, po publikacji, akceptacji exact rewizji Karty i roadmapy oraz osobnej dyspozycji `URUCHOM ETAP E1`. Nie jest to gwarancja wykonania pełnego DoD. Druga recenzja Codex: pełny wynik w 240 min możliwy warunkowo, lecz brak podstaw do potwierdzonej estymacji. Kwalifikacja T01 rozstrzyga rzeczywiste warunki, bez kolejnej rundy ogólnego discovery. Okno Ownera 10–15 min przy gotowych Preview; dowody zbierać na bieżąco. 50 min closeout to rezerwa, nie gwarancja publikacji. Liczyć czas upływający, nie sumę godzin agentów.

**Decyzja Ownera — 50 USD jako limit, nie cel wydatków.** Cytat: „50 USD jako limit, ale nie oznacza to, że ta wartość musi być osiągnięta. Nie chcę, żebyśmy w pewnym momencie utknęli ze względu na przekroczenie o $1.” Zastępuje wcześniejsze propozycje 5 USD jednorazowo i 10 USD/mies. storage; nie stosować ich jako sublimitów ani kolejnych bramek. Na potrzeby tej rewizji przyjęto konserwatywną interpretację: 50 USD łącznie dodatkowych kosztów C01, obejmujących compute, konieczne przygotowanie i rozliczenie oraz przewidywany pierwszy miesiąc utrzymania storage dwóch przestrzeni, poza istniejącym przydziałem. Nie jest to automatycznie odnawiany limit miesięczny, zgoda na inne projekty ani nieograniczona retencja płatna. Późniejsze koszty utrzymania ująć jawnie w modelu operacyjnym do zatwierdzenia przy akceptacji rewizji; nie usuwać przestrzeni automatycznie. W ramach ważnego mandatu E1 Codex autonomicznie dobiera konieczne wydatki, bez osobnych zgód na każdy dolar i bez sztucznych sublimitów; nowe obowiązkowe granty zachowują moc. Jeżeli rzeczywiście grozi przekroczenie 50 USD, najpierw optymalizować metodę, zatrzymać tylko zależny koszt, kontynuować niezależne działania w limicie; potrzebę decyzji zgłosić z wyprzedzeniem, zbiorczo. Brak automatycznego przekroczenia 50 USD. To doprecyzowanie okresu rozliczeniowego jest interpretacją projektową ChatGPT, do formalnej akceptacji wraz z Kartą, nie dodatkową decyzją przypisaną Ownerowi.

**Koszt odniesienia, nie pomiar:** 2 × 4 h × 0,18 USD/h = 1,44 USD compute poza przydziałem; 0,07 USD/GB-mies. storage wg dokumentacji. Pięć przestrzeni po faktycznie zajęte 32 GB przez miesiąc i 20 h compute na każdą: 11,20 USD storage + 18 USD compute = 29,20 USD przed przydziałem i podatkami. Przydzielony dysk 32 GB nie jest rozliczaną zajętością. Rzeczywisty płatnik, przydział, zajętość, typ maszyn, limity równoczesnych uruchomień, podatki i koszt profilowego closeout NOT_VERIFIED. W T01 określić koszt krańcowy, przewidywaną retencję i bezpieczną rezerwę w limicie. Wykorzystać istniejące zasoby i zatrzymywać nieużywane maszyny. Żadnych zakupów przed osobnym mandatem E1.

**DoD całego E1:** FINAL-01–07, samodzielny odbiór Ownera i FINAL-AS-BUILT. Ścieżka częściowa jest dopuszczona do wykonania, nie przyjęta jako pełne DoD. Rozliczyć oddzielnie wynik biznesowy, formalny closeout i AS_BUILT_STATUS. Brak formalnego closeout nie unieważnia potwierdzonego wyniku biznesowego.

### 5.2 E1 — działający, powtarzalny pilot dwóch projektowych Codespaces i SG2 Preview

Roadmapa jest skonsolidowanym planem rezultatowym do formalnej akceptacji, nie nakazem technicznej kolejności operacji. W ramach zatwierdzonego E1 Codex dobiera środki, narzędzia, kolejność i równoległość tasków, zachowując rzeczywiste zależności, granice mandatu i DoD. Przed akceptacją może wskazać wyłącznie materialną sprzeczność lub brak formalny; po akceptacji nie zmienia samowolnie zakresu, budżetu ani kryteriów odbioru.

| Task | Zakres / wynik | Okno planistyczne | Owner/profil i zależności | DoD / dowód |
|---|---|---|---|---|
| E1-T01 | Minimalna diagnoza, wybór A/B, właściwy profil, baseline, gotowość hostów, koszt, dostęp Ownera i bezpieczeństwo połączeń | 0–35 min (35) | ARCHITECTURE + SG2; mandat E1 | S01/S06: do 35. minuty wybór pełnej lub częściowej ścieżki §3.2; Karty/scenariusze, drugi host, dostęp, preflight/PMOS, bezpieczne połączenia, pojemność i koszt w limicie |
| E1-T02 | Reuse/przygotowanie dwóch dedykowanych Codespaces i uruchomienie użytecznych Preview | 35–90 min (55) | SG2; T01 i wymagane zgody przed zasobami/startem | S01/S02: równoległe przygotowanie hostów, do 90. minuty faktyczne starty lub jawne braki; oba przypisania i odrębne rewizje w pełnym wariancie; bez shared release |
| E1-T03 | Dwa jednoczesne Preview, test funkcjonalny i negatywny dostępu/połączeń | 90–135 min (45) | SG2; T02; bezpieczeństwo obowiązuje przed startem | S02/S06: wyniki A/B, prywatna widoczność, brak niedozwolonych połączeń i zapisów, adekwatna próba odmowy; jawny zakres fixture/Identity |
| E1-T04 | Dwie niezależne iteracje, stop/wznowienie obu Codespaces, samodzielny odbiór Ownera, pomiar | 135–190 min (55) | SG2 + ARCHITECTURE reviewer; T03 lub potwierdzony bezpieczny podzbiór | S03/S04/S05/S07: A→B i B→A, rev/URL/czas, stan po stop/start, retencja, brak cudzych CI/merge/release, wyniki Ownera |
| E1-T05 | Runbook odtwarzania, koszty, pomiary, stan FINAL i closeout | 190–240 min (50) | ARCHITECTURE (PDR/AS-BUILT), SG2 (dowody i profilowe rozliczenie); T04 lub ograniczony closeout | S07: odtwarzalność, granice skalowania, bezpieczny lifecycle, dowody, readback/freeze AS-BUILT v1.0 i wymagane PMOS/PHR/downstream |

Podział 35+55+45+55+50 = 240 min to plan alokacji, nie pomiar. Do 35. minuty rozstrzygnąć A/B, dostęp, drugi host i koszt; do 90. minuty sprawdzić rzeczywiste starty. W razie potrzeby przejść autonomicznie na warunkową ścieżkę B, bez redukcji FINAL i bez dodatkowej zgody na już przyjęty wariant częściowy. Nie rozbudowywać Identity/GSL/SDK ani infrastruktury; kompletować dowody równolegle. Rezerwa na closeout 50 min. Po 240 min nie rozpoczynać dodatkowej pracy bez decyzji; odnotować rzeczywisty stan biznesowy, formalny i AS-BUILT, w tym trwającą/niedopuszczoną publikację. Nie deklarować zakończenia bez dowodów.

### 5.3 Model wykonawczy i STOP CONDITIONS

**RESULT FIRST — OWNER ACTION MINIMIZATION — EXPERIENCED ENGINEER — REUSE FIRST — MINIMUM NECESSARY WORK.**

**ENGINEERING AUTONOMY — OUTCOME FIRST.** Owner określa potrzebę i ograniczenia; ChatGPT formułuje rezultat, zakres i dowody odbioru, a Codex samodzielnie dobiera technologię, narzędzia, metodę i kolejność działań. Koncepcja, drzewo, środki techniczne i estymacje tej roboczej Karty są hipotezami do niezależnej weryfikacji, nie instrukcją krok po kroku. Jeżeli inna droga lepiej realizuje cel przy niższym koszcie, ryzyku lub złożoności, w DESIGN przedstawić ją wraz z deltą PDR; w EXECUTION samodzielnie stosować lepszą metodę w granicach przyjętego rezultatu, mandatu, routingu i DoD. Nie powielać procedur aktywnych wrapperów ani narzucać ponownego audytu bez potrzeby. Nie wymuszać obrony pierwotnej hipotezy. BOE: BE FAITHFUL TO THE OUTCOME, NOT TO AN UNVERIFIED IMPLEMENTATION HYPOTHESIS.

ChatGPT przygotował v0.1 i v0.2, odebrał obie recenzje Codex, wykonał niezależne odczyty i skonsolidował v0.3 wraz z decyzjami Ownera. Nie planować trzeciej ogólnej recenzji; sprawdzić tylko aktualność authority i materialne braki przy publikacji. Codex niezależnie konfrontuje koncepcję z actual code, routingiem i środowiskami, wskazuje prostsze warianty, ryzyka i konkretne dowody; ChatGPT krytycznie weryfikuje, konsoliduje i przedstawia jedną uzgodnioną rewizję do akceptacji. Nie ma założenia, że pierwszy projekt jest poprawny. Owner akceptuje projekt i roadmapę; odrębnie uruchamia E1.

W wykonaniu ChatGPT przygotowuje prompt z oczekiwanym rezultatem i DoD (nie mikrozarządzaniem), Codex wykonuje w Full Autopilot w ramach E1, wprowadza adekwatne poprawki, testuje, rejestruje rzeczywisty stan i dowody w PDR/PMOS/PHR oraz wymaganych downstream zgodnie z profilem. ChatGPT dokonuje niezależnego odczytu exact SHA, diff, PR/CI w zakresie potrzebnym, live Preview i dostępnych dowodów Neon/Render/PHR/PMOS; nie zakłada widoczności lokalnego terminala ani nie uznaje raportu Codexa za niezależny dowód. Kolejne prompty, jeśli konieczne, adresują wyłącznie zweryfikowaną lukę w DoD w granicach E1. Nie uruchamiać następnej rundy, jeśli rezultat został osiągnięty. Pętla jest mechanizmem jakości, nie dodatkową bramką do każdego taska. Przy tej samej przyczynie błędu bez zmiany istotnego wejścia nie ponawiać w ciemno, wybrać najkrótszą bezpieczną alternatywę w zakresie albo rozliczyć blocker.

Stosować aktywne: BOE v1.1; Universal Project Execution v1.3 (PMOS, E1/Access, Code Routing/State, PHR, Observability, Release); Full Autopilot v2.0; BSDC v1.2; aktywny profil i manifest. Experienced Engineer jako standard rozumowania (BOE: doświadczony partner i senior engineer; Full Autopilot: samodzielnie rozwiązywać rutynowe problemy), nie jako nowa warstwa governance. Odrębny dokument o tej nazwie nie został zidentyfikowany; jeżeli zostanie odnaleziony, sprawdzić jego authority i zgodność przed użyciem.

Owner-only: akceptacja dokładnej rewizji Karty/roadmapy; uruchomienie E1; rzeczywiście wymagane nowe granty, dostęp, koszt poza przyjętym limitem lub istotne zmiany zakresu; ewentualne przedłużenie timeboxu. Konsolidować niezbędne decyzje w jednym pakiecie, nie żądać potwierdzenia już przyjętych operacji, nie powtarzać poprawnych dowodów bez powodu. STOP zależnej operacji przy nowym niedopuszczonym koszcie, braku bezpiecznej ścieżki Identity/danych, potrzebie zmiany GSL/SDK/ochrony, upływie budżetu albo osiągnięciu DoD. Przy blokadzie kontynuować niezależną autoryzowaną część, o ile ma wartość i nie przekracza budżetu; nie rozszerzać na Render Preview ani pełną izolację. Brak globalnego freeze innych projektów.

### 5.4 Rejestr realizacji (jedyny w PDR)

| ID | Stan | Owner/profil | Daty / taskId / PR / SHA / CI / środowisko / PMOS/PHR / dowód | Brakujący wynik / następny krok |
|---|---|---|---|---|
| E1-T01 | ZAKOŃCZONY | ARCHITECTURE + SG2 | 29.11.2026, wybór B przed 35. min. Baseline pilota [35f2a02](https://github.com/profitia/SG-dev/tree/35f2a02a6ceb65bf4754e39eb7c5c7b309cf2b23). Trzy rejestracje profilowe i trzy preflighty z potwierdzeniem begin, po 11 PASS. | Forecasts ma bezpieczny test fixture. Brak kwalifikowanego drugiego projektu BSDC z gotową powierzchnią ZSRIR, a PCI jest hostem demonstracyjnym. |
| E1-T02 | CZĘŚCIOWY | SG2 | Reuse dedykowanego Forecasts i uruchomienie prywatnego PCI w osobnym Codespace. Pierwszy nowy egzemplarz PCI miał niedziałające przekierowanie edytora. Zatrzymano go i uruchomiono działający egzemplarz. Oba użyteczne hosty bazują na `35f2a02a6ceb65bf4754e39eb7c5c7b309cf2b23`, mają osobne krótkie branche i czysty checkout. | Po wznowieniu działają dwa Preview. PCI jest demonstracją bez odrębnej Karty BSDC. Szczegóły pod rejestrem. |
| E1-T03 | CZĘŚCIOWY | SG2 | Forecasts przeszedł 23/23 testów fixture Dashboard. Build PCI, 7/7 testów serwera i 4/4 lokalnych testów przeglądarkowych zakończyły się powodzeniem. Zalogowana sesja otworzyła /v3 przez prywatny port 3672. Cena 0 blokowała dalszy krok, 1000 umożliwiła wyliczenie ceny. Bez sesji HEAD zwrócił 401, a GET 302. | Próba obu prywatnych Preview przeszła podczas wznowienia. Identity i tenant scope nie są stosowalne do użytych fixture. |
| E1-T04 | CZĘŚCIOWY | SG2 + ARCHITECTURE reviewer | Po zatrzymaniu Forecasts PCI nadal działał. Po całkowitym zatrzymaniu PCI ponowiono Forecasts (23/23, 8 s). Po restarcie oba zachowały stan i rewizję. PCI sprawdził sumy builda, wystartował w 6 s od gotowego terminala i wrócił pod ten sam prywatny adres. | Owner potwierdził samodzielne otwarcie i analizę ceny PCI oraz samodzielne otwarcie Forecasts. Zatwierdził dwa modele w technologicznym pilocie. Dwie zmiany w fixture w odrębnych rewizjach potwierdził Codex. |
| E1-T05 | ZAKOŃCZONY W ZAKRESIE C01 | ARCHITECTURE + SG2 | Rozliczenie ścieżki B i instrukcja w tej Karcie, próby SG2 w rejestrach profilowych. Bez udostępniania adresu prywatnego Preview w publicznym PDR. | Ograniczony odbiór D-15 zapisany. [Freeze AS-BUILT v1.0 C01](https://github.com/profitia/SG-dev/blob/e63760c9b7e93bee5d9d6720bda427c9dcf7242f/Canon/proposals/bsdc/ARCHITECTURE/arch-parallel-development-20261129-as-built.md) oraz rozliczenie PMOS/PHR pod taskId `ARCH-PARALLEL-DEVELOPMENT-20261129-E1-OWNER-CLOSE`. |
| E1 | ODEBRANY OGRANICZONY ZAKRES | ARCHITECTURE (koordynacja), SG2 (pilot) | D-15. Forecasts i PCI zaakceptowane jako pilot dwóch niezależnych powierzchni. | Jawne odstępstwo FINAL-01, granice dowodów Ownera w FINAL-04, retencja i koszty w FINAL-05/07. |

**Wznowienie 29.11.2026.** Potwierdzono 68 min pozostałego czasu w pierwotnym oknie do 18:47 CET. Owner samodzielnie odebrał PCI i analizę ceny. D-14 zachowuje pełny Business DoD.

- **Forecasts.** Istniejący adapter Dashboard buduje Current i Verification na oznaczonych danych syntetycznych. Prywatny port 3671, bez dostępu do Runtime, baz i providerów. Wybór Aluminium i Damped Holt daje 89 pkt oraz odchylenie Verification 2 pkt. Cztery kombinacje serii i modelu sprawdza tryb testowy. Bez sesji GitHub port zwrócił 401. Lokalny serwer zwraca 405 dla zapisu i 400 dla modelu spoza listy.
- **Forecasts → PCI.** Zmiana danych syntetycznych na oddzielnym branchu przesunęła Current dla Miedzi i Naive ze 112 do 117 pkt, z rewizji `ee8ce834` do [`7a236eac`](https://github.com/profitia/SG-dev/tree/7a236eacbfd003c9e1b97541767ca1892cc6872f). Od pobrania rewizji do potwierdzenia lokalnego wyniku upłynęły 2 s. PCI nadal podawał cenę zakupu 1000 i plik `index-BBf0_8IM.js`.
- **PCI → Forecasts.** Syntetyczna cena zakupu w PCI zmieniła się z 1000 na 1020 PLN/mb, a cena referencyjna dla czerwca 2024 z 1100 na 1122 PLN/mb. Prywatne Preview użyło nowego builda `index-C9VdY7NM.js` z [`c20338f2`](https://github.com/profitia/SG-dev/tree/c20338f2c3ff6c88bdf593731eddde974ff9ca0d). Kompilacja zajęła 3,3 s. Start po dopasowaniu blokady gałęzi w istniejącym skrypcie zajął 1 s. Prognoza Miedzi i rewizja Forecasts pozostały takie same.
- Po zatrzymaniu całej przestrzeni PCI Forecasts nadal podawał 117 pkt. W odwrotnej próbie PCI zachował build. Po wznowieniu oba Preview wróciły pod swoje dotychczasowe prywatne adresy jednym poleceniem i zachowały stan potrzebny do pracy. Start od gotowego terminala zajął 3 s dla Forecasts i 2 s dla PCI. Forecasts przeszedł kontrolę typów, a po doprecyzowaniu typu nagłówka wrócił na rewizji `dda2ff91` z identycznymi wynikami.
- Obie iteracje wykazały brak czekania na cudze CI, scalenie z main i wdrożenie wspólnego Development. Próby dotyczą dwóch odrębnych przestrzeni i danych syntetycznych. W trzech kontekstach wznowienia zarejestrowano PMOS i potwierdzono wymagane bramki profilowe. Wyniki i adresy prywatne przechowuje PHR.

### 5.5 Końcowy odbiór END-TO-END

| ID | Kryterium | Scenariusz / task | Planowany dowód | Stan |
|---|---|---|---|---|
| FINAL-01 | Dwa odrębne projekty BSDC z własnymi nazwanymi Codespaces, prawidłowy profil, krótkie branche, odrębny stan | S01 / T01–T02 | Powiązania initiativeId–workspace, rzeczywiste identyfikatory, profile, HEAD, odczyt zasobów | NIESPEŁNIONE — JAWNE ODSTĘPSTWO D-15 (PCI bez własnej Karty BSDC) |
| FINAL-02 | Dwa prywatne użyteczne Preview równocześnie; iteracja A→B i B→A niezależna | S02/S04 / T02–T04 | Dwa dostępne URL/rev, wyniki akcji i porównanie stanu przed/po | PASS w pilocie Forecasts/PCI |
| FINAL-03 | Bezpieczeństwo dostępu, danych, tenant scope (gdy stosowalne) i repo; brak niedozwolonych połączeń, kolizji, migracji i zapisów | S06 / T01–T04 | Prestart gate, testy pozytywne/negatywne, rzeczywiste połączenia, role i zakres fixture lub Identity | PASS w zakresie fixture |
| FINAL-04 | Samodzielny wstępny odbiór Ownera obu Preview w dozwolonej ścieżce | S03 / T04 | Zapis rzeczywistej akcji i wyniku Ownera, bez obejścia dostępu; moderowana demonstracja sama nie wystarcza | ODEBRANY W ZAKRESIE D-15. Oba samodzielne otwarcia potwierdzone. Analiza ceny PCI potwierdzona. Wynik liczbowy Forecasts pozostaje dowodem Codex. |
| FINAL-05 | Trwałość, niezależne zatrzymanie i wznowienie całych Codespaces, możliwość odtworzenia; brak zależności od jednego egzemplarza | S05 / T04–T05 | Odczyt retencji/Keep, stop/start obu bez wpływu na drugi, zachowany stan, repo i konfiguracja, niedestrukcyjny dowód odtwarzalności | CZĘŚCIOWY. Stop/start i odtworzenie obu potwierdzone. Forecasts z wyłączonym auto-usuwaniem. PCI z retencją 30 dni nieaktywności. |
| FINAL-06 | Lokalne iteracje nie wymagają czekania na cudze CI, merge ani deployment wspólnego Development | S04/S07 / T04–T05 | Dwie zmierzone iteracje, zero tego oczekiwania, brak shared release, czasy i akcje Ownera | PASS dla dwóch wykazanych iteracji |
| FINAL-07 | Powtarzalny wzorzec, koszty, granice do ok. pięciu projektów i migration readiness; brak zmian GSL/SDK/ochrony main/Staging/Production | S07 / T01/T05 | Runbook, porównywalny baseline lub NOT_VERIFIED, koszty lub NOT_VERIFIED z przyczyną, konfiguracja i diff, lista punktów adaptacji; brak obietnicy zmierzonej skalowalności | CZĘŚCIOWY. Runbook, odtwarzalność, szacunek i punkty adaptacji potwierdzone. Pięć projektów, rachunek faktyczny oraz reprezentatywny baseline pozostają NOT_VERIFIED. |
| FINAL-AS-BUILT | AS-BUILT v1.0 zgodny z §6.5, opublikowany i powiązany z PDR, profilowy closeout | S07 / T05 | ARCHITECTURE publikuje PDR/AS-BUILT; SG2 dostarcza dowody i PMOS/PHR; Git SHA, readback, immutable link, downstream | PASS dla odebranego zakresu C01. Freeze i odczyt w §5.6. |

Pełny wynik biznesowy wymaga FINAL-01–07. Ograniczony dowód (w tym ścieżka B: Preview PCI + test Forecasts, dwa worktrees, dwa scenariusze PCI jednego projektu, sam pokaz moderowany albo niepotwierdzona trwałość) rozliczyć CZĘŚCIOWY/ZABLOKOWANY zależnie od faktów. Inny próg akceptacji tylko po jawnej decyzji Ownera dotyczącej zakresu. Brak AS-BUILT pozostawia formalny closeout otwarty; nie unieważnia wykazanego wyniku biznesowego. Nie wymagać pełnego merge/release pilota do wspólnego Render Development. Bez dowodów nie ogłaszać PASS.

### 5.6 AS-BUILT i historia cykli

Stały plik wskazano w metryce. E1-T05 przygotowuje AS-BUILT v1.0 na podstawie rzeczywistego wykonania: metryka/freeze, AS-IS, AS-BUILT i scenariusze, wartość i pomiar, architektura rzeczywista/drzewo, kontrakty i dane, bezpieczeństwo/integracje, eksploatacja i odzyskanie, developer runbook, dowody, dalszy rozwój, historia ewolucji. N/D i NOT_VERIFIED oznaczać z przyczyną. Odczyt opublikowanej rewizji v1.0 i przypięty odnośnik znajdują się w rejestrze poniżej. Następny cykl aktualizuje ten sam plik, poprzednie freeze zachowuje historia Git.

| Cykl | Wynik biznesowy | Formalny closeout | AS-BUILT / freeze | Punkt wznowienia |
|---|---|---|---|---|
| C01 | ODEBRANY OGRANICZONY ZAKRES — D-15, jawne odstępstwo FINAL-01 | ZAMKNIĘTY W ODEBRANYM ZAKRESIE | PUBLISHED_VERIFIED · [AS-BUILT v1.0](https://github.com/profitia/SG-dev/blob/e63760c9b7e93bee5d9d6720bda427c9dcf7242f/Canon/proposals/bsdc/ARCHITECTURE/arch-parallel-development-20261129-as-built.md) · 29.11.2026 · commit `e63760c9b7e93bee5d9d6720bda427c9dcf7242f` | Kontynuacja w C04, §6.4. |
| C04 | ZABLOKOWANY przed odczytem danych · brak odbioru | Rozliczono kwalifikację. Końcowy odbiór pozostaje otwarty. | Obowiązuje ostatni odebrany freeze C01. | Potwierdzić dopuszczenie serwerowego odczytu z Codespace oraz prawo Source do kalkulacji i prywatnego wyświetlenia. |

#### Samodzielny dostęp, restart i odtworzenie

1. W [GitHub Codespaces](https://github.com/codespaces) otwórz **Precomputed Forecast - development** albo **SG2 PCI C01** jako właściciel odpowiedniej przestrzeni. Jeżeli maszyna jest zatrzymana, użyj **Restart codespace**. Gdy terminal jest gotowy, uruchom w obu przestrzeniach to samo polecenie `bash /workspaces/c01-preview`. W **Ports** otwórz odpowiedni prywatny port, 3671 dla Forecasts i 3672 z końcówką `/v3` dla PCI.
2. W Forecasts wybierz **Aluminium → Damped Holt → Pokaż prognozę**. Oczekiwane **Current 89 pkt** oraz **Verification dostępna, odchylenie 2 pkt**. Dla Miedzi i Naive w tej rewizji Current to 117 pkt. D-15 potwierdza samodzielne otwarcie Forecasts i akceptację dwóch modeli. Wyniki liczbowe potwierdził Codex.
3. Owner odebrał analizę ceny w PCI przed wznowieniem. Na aktualnej rewizji pilota w PCI wybierz **Bezpośrednio → Dalej** i sprawdź, że cena zakupu to 1020. Wprowadzenie 0 blokuje dalszy krok. Po powrocie do 1020 wybierz **Mam nową ofertę → Wyznacz cenę i przejdź dalej**. W czerwcu 2024 cena referencyjna wynosi 1122 PLN/mb.

**Odtworzenie po utracie workspace.** Autoryzowany devcontainer SG2 i przypięte rewizje obu gałęzi są w Git. Stosuj [runbook profilu](../../../runbooks/parallel-development-workspaces-v1.md). W Forecasts uruchom `bash apps/dashboard-preview/tests/c01-preview/start.sh` z katalogu checkoutu na wersji [`dda2ff91`](https://github.com/profitia/SG-dev/tree/dda2ff9124d9d747bbcff410e57f5c4bc6b418d7). W PCI na `c20338f2` przejdź do `apps/sg2-price-change-index-demo`. W środowisku bez sekretów uruchom `npm ci --install-links --include=dev --no-audit --no-fund`, `npm run build`, a następnie `PORT=3672 node server.mjs`. Zweryfikuj prywatną widoczność portu przed odbiorem. W żadnym scenariuszu nie trzeba odtwarzać danych użytkownika. Kod pilota pozostaje na gałęziach źródłowych poza wspólnym wydaniem. Na świeżych lokalnych katalogach z obu przypiętych rewizji i nowym cache zweryfikowano rozruch Forecasts i build PCI oraz wyniki 89 i 1122.

**Pomiar i granice.** W zatrzymanym PCI test Forecasts ponownie przeszedł w 8 s z cache. Serwer PCI uruchomił się ponownie w 6 s po powrocie terminala, pod tym samym prywatnym adresem. Czasy nie obejmują startu VM ani pierwszej instalacji. Obie próby odbyły się bez oczekiwania na CI, merge i wspólny release. Próby dwóch iteracji dotyczyły danych syntetycznych. Reprezentatywny pomiar przed/po i długoterminowe przyspieszenie pozostają NOT_VERIFIED. Owner samodzielnie otworzył oba Preview i potwierdził analizę ceny PCI. Próby i rozliczenie profilu SG2 są zarejestrowane jako `SG2-ARCH-PARALLEL-C01-FORECASTS-20261129` i `SG2-ARCH-PARALLEL-C01-PCI-20261129`. Koordynację zapisano jako `ARCH-PARALLEL-DEVELOPMENT-20261129-E1`.

**Koszt i utrzymanie.** W docelowym układzie są dwa użyteczne hosty po 2 rdzenie, 8 GB RAM i 32 GB dysku, z auto-stop po 30 min. GitHub pokazuje wyłączone auto-usuwanie dla Forecasts i włączone auto-usuwanie po 30 dniach nieaktywności dla PCI. Odczyt pola retencji przez API wynosił 30 dni dla obu hostów. Stan auto-usuwania potwierdzono oddzielnie w menu każdej przestrzeni. Pierwszy nieudany egzemplarz PCI został zatrzymany i do wygaśnięcia może obciążać storage. Konserwatywny wariant kalkulacji dla trzech przydziałów po 32 GB przez miesiąc i do 4 h pracy na każdy host to 8,88 USD przed przydziałem i podatkami. To szacunek Codespaces według [cennika GitHub](https://docs.github.com/en/billing/concepts/product-billing/github-codespaces#pricing). Rzeczywiste zużycie i krańcowy koszt istniejącego zaplecza PMOS/Memoros pozostają `NOT_VERIFIED`. Po wznowieniu oba Preview były dostępne i korzystają z auto-stop po 30 min bezczynności. Po powrocie wznów tylko potrzebny Codespace. Wznowienie ponownie wykorzystało istniejące maszyny i ten sam budżet. Zachowanie PCI poza bieżącą retencją i koszty po pierwszym miesiącu pozostają do osobnego rozstrzygnięcia.

**Skalowanie i przenośność.** Wzorzec odtwarzania opiera się na istniejącym devcontainerze, Git i wybranych skryptach aplikacji. Pięciu równoległych projektów nie testowano. Wzrost zależy od przydziału compute, storage, limitu aktywnych instancji i gotowości bezpiecznych scenariuszy. Przy transferze repozytorium wymagają sprawdzenia i ewentualnej adaptacji płatnik, polityka Codespaces, autoryzowana tożsamość właściciela prywatnego portu i adresy dostępu. Kwalifikacja migracji pozostaje `NEEDS_ADAPTER`. Nie tworzono nowych powiązań w kodzie, sekretów, wdrożeń Render ani zmian w chronionym Runtime.

## 6. F — decyzje, checklista i gotowość

### 6.1 Decyzje / założenia i rozbieżności

| ID | Klasyfikacja | Treść |
|---|---|---|
| D-01 | Wymaganie Ownera | Jeden trwały dedykowany Codespace na długoterminowy projekt BSDC, reuse w kolejnych taskach/cyklach, preferowany brak auto-delete, stop podczas nieaktywności; main jako authority. |
| D-02 | Wymaganie Ownera | Minimalny projekt ok. 4 h; brak C02/C03/migracji, niezależna weryfikacja, minimum działań Ownera, AS-BUILT. |
| D-03 | Konsolidacja obu recenzji | Dwa odrębne projekty SG2, prywatne Preview, istniejący profil, fixture dopuszczalne; nie pełny E2E. |
| D-04 | Plan wykonawczy | Jeden E1 / 240 min elapsed; 35/55/45/55/50; kwalifikacja do 35 min, faktyczne starty do 90 min, przygotowanie równoległe. Pełny czas niepotwierdzony. |
| D-05 | Konsolidacja recenzji | Reuse, brak nowych profili/Render, bez zmian CI/GSL, ograniczony dowód nie jest pełnym C01. |
| D-06 | Korekty formalne | Lokalny status bez PERSISTENCE_BLOCKED, read-only routing, DoD E1, ownership, rejestr, mapowanie FINAL, oddzielny closeout. |
| D-07 | Weryfikacja wykonawcza T01 | A/B, drugi host, dostęp Ownera i Codex, retencja, pojemność, Packages, bezpieczeństwo, koszt i czas. Nie są kolejną decyzją projektową Ownera. |
| D-08 | Owner-only | Akceptacja exact rewizji projektu i roadmapy, wymagane granty, osobne `URUCHOM ETAP E1`; zmiana DoD, przekroczenie czasu/kosztu wymagają decyzji. |
| D-09 | **OWNER DIRECTION — 29.11.2026** | „Utrzymuję pełny Business DoD, dopuszczam warunkową ścieżkę częściową bez automatycznego uznawania jej za pełny sukces.” §3.2 i §5.5. |
| D-10 | **OWNER DIRECTION — 29.11.2026** | „Samodzielny dostęp przez autoryzowaną tożsamość właściciela Codespaces.” §3.3; brak zgody na Live Share jako substytut. |
| D-11 | **OWNER DIRECTION — 29.11.2026** | Limit 50 USD, nie cel wydatkowy; bez niskich sztucznych sublimitów. Interpretacja okresu kosztowego w §5.1 do akceptacji z Kartą. |
| D-12 | **OWNER DIRECTION — 29.11.2026** | Przygotować finalną Kartę v0.3 do akceptacji i publikacji. Bez uruchamiania E1. |
| D-13 | **OWNER_APPROVED — 29.11.2026** | Owner formalnie zaakceptował projekt rozwiązania i kompletną roadmapę END-TO-END z [dokładnej rewizji Karty v0.3](https://github.com/profitia/SG-dev/blob/dd9d353d96acae49a0eef1c57c0924236e6acf54/Canon/proposals/bsdc/ARCHITECTURE/arch-parallel-development-20261129.md), commit `dd9d353d96acae49a0eef1c57c0924236e6acf54`, blob `46a93f67496489b83f7e981adfd3782a9a7f9577`. Akceptacja obejmuje wszystkie założenia, ograniczenia, pełny Business DoD, warunkową ścieżkę częściową, timebox 240 min oraz limit 50 USD z interpretacją okresu rozliczeniowego w §5.1. E1 wymaga osobnej dyspozycji `URUCHOM ETAP E1`. |
| D-14 | **OWNER — 29.11.2026, WZNÓW E1 / C01** | Owner potwierdził własne pozytywne otwarcie PCI i analizę ceny. Utrzymał pełny Business DoD i zlecił dalsze wykonanie w E1 w pozostałym czasie. Zakres B pozostaje bez końcowej akceptacji. |
| D-15 | **OWNER — 29.11.2026, ZAKOŃCZENIE C01** | Owner potwierdził samodzielne otwarcie Preview Forecasts i zaakceptował dwa modele w pilocie. Forecasts i PCI stanowią dwie odebrane niezależne powierzchnie, z jawnym odstępstwem od FINAL-01 z powodu braku odrębnej Karty BSDC PCI. Zasada trwałego dedykowanego Codespace dla każdego długoterminowego projektu BSDC pozostaje w mocy. Real Market Data Integration to ostatni planowany zakres i wymaga odrębnego mandatu. |
| D-16 | **OWNER DIRECTION — 29.11.2026, REUSABLE PROJECT CONNECTIVITY** | Owner utrzymuje zakres Real Market Data Integration. Dedykowane Codespaces przyszłych projektów BSDC mają wykorzystywać istniejące standardy połączeń i Identity/E1/Source. Po odbiorze §6.4 przygotować osobny minimalny zakres Source Hub Connectivity bez rozpoczęcia wykonania. Wzorzec uwzględnić w końcowym AS-BUILT i aktywnej instrukcji rozpoczynania projektów BSDC. Szczegóły w §6.5. |
| D-17 | **OWNER APPROVAL — 29.11.2026, URUCHOM REAL MARKET DATA INTEGRATION** | Owner akceptuje D-16 oraz [Kartę w rewizji uruchomienia](https://github.com/profitia/SG-dev/blob/36b41f9f6a0ae92f92a866240ed2eb6e0d55d114/Canon/proposals/bsdc/ARCHITECTURE/arch-parallel-development-20261129.md), blob `78c3e7f5629b9c2045bcfbffef212ade68fb27d8`, i uruchamia §6.4–6.5 w Full Autopilot. Limit 180 minut i 10 USD dodatkowych kosztów. Rzeczywisty odbiór Ownera pozostaje warunkiem przygotowania odrębnego zakresu Source Hub Connectivity. |

D-09–D-12 dokumentują wcześniejsze decyzje zakresowe. Formalna akceptacja projektu i roadmapy jest zapisana w D-13. Wybór ścieżki B potwierdzono w T01.

### 6.2 Pełna checklista BSDC v1.2 — 29 kryteriów

| ID | Status | Wynik / uzasadnienie |
|---|---|---|
| A1 | USTALONE | Potrzeba Ownera, §1 |
| A2 | USTALONE | Odbiorcy i owner, §1 |
| A3 | USTALONE | Wynik i mierniki, §1, FINAL-01–07; wymagają pomiaru wykonawczego |
| A4 | USTALONE | Minimalny C01, pozostałe kierunkowo, §2 |
| B1 | USTALONE | GitHub/Neon, QW-05, E0-A, §2; wystarczająco dla projektu wstępnego |
| B2 | USTALONE | Fakty i braki oddzielone, §2 |
| B3 | USTALONE | Wspólny host vs dedykowane Codespaces vs Render vs pełna izolacja, §2 |
| B4 | USTALONE | Wybrany model dedykowanych Codespaces, obie recenzje zgodne; §2 |
| C1 | USTALONE | Scenariusz A/B, §3 |
| C2 | USTALONE | Wejścia, wynik, błędy i odmowy, §3–4 |
| C3 | USTALONE | C01 i jawne wyłączenia, §2–3 |
| C4 | NIE_DOTYCZY | Nie projektujemy UI produktu; istniejące powierzchnie testowe, §3 |
| C5 | W_TRAKCIE | FINAL-01–07, pełna/warunkowa ścieżka i decyzja dostępu ustalone; konkretne użyteczne A/B i faktyczny dostęp do T01–T04 |
| D1 | USTALONE | ARCHITECTURE/SG2, rozdzielone ownership, §4 |
| D2 | W_TRAKCIE | Read-only resolver Codex potwierdził ścieżki dokumentów i ALIGNED na poziomie Canon/**; exact preflight nadal wymagany, §4 |
| D3 | W_TRAKCIE | Drzewo reuse i ownership uzupełnione; routing dokumentów wg Codex, ewentualne nowe ścieżki/diff niepotwierdzone, §4 |
| D4 | W_TRAKCIE | Istniejące komponenty i zależności; exact lokalne kontrakty/Identity do sprawdzenia |
| D5 | W_TRAKCIE | Granice ustalone; dostęp i dane niepotwierdzone technicznie |
| D6 | W_TRAKCIE | Timebox, lifecycle/odtwarzalność, retencja, migration readiness; rzeczywiste koszty i gotowość do sprawdzenia |
| E1 | USTALONE | Jeden etap E1, §5 |
| E2 | USTALONE | Wynik etapowy i komponenty, §5.2 |
| E3 | USTALONE | Profile, zależności i mandaty, §5.2–3; szczegółowe granty wymagają weryfikacji |
| E4 | USTALONE | Testy, przypadki negatywne, dowody, §5.5 |
| E5 | W_TRAKCIE | Limity 240 min i 50 USD wraz z interpretacją okresu §5.1 zaakceptowane w D-13; wykonalność i rzeczywiste koszty do T01 |
| E6 | USTALONE | Zaakceptowana w D-13 zintegrowana roadmapa, DoD całego E1, rejestr z ownerem i kolejnym krokiem, powiązania scenariusz–task–FINAL i FINAL-AS-BUILT |
| F1 | USTALONE | Wymagania, propozycje i kwestie otwarte, §6.1 |
| F2 | USTALONE | Obie recenzje i niezależne odczyty; materialna delta rozliczona warunkowym planem i decyzjami Ownera, bez trzeciej rundy |
| F3 | USTALONE | OWNER_APPROVED dla projektu rozwiązania i kompletnej roadmapy END-TO-END; D-13 oraz metryka wskazują dokładny commit i blob |
| F4 | W_TRAKCIE | Ograniczony odbiór C01 w D-15. Rozliczenie formalne i punkt wznowienia w §5.6 i §6.3. Odrębny mandat wykonawczy jest wymagany. |

**Stan checklisty v0.3 po formalnej akceptacji projektu i roadmapy:** 29 kryteriów; 20 USTALONE, 8 W_TRAKCIE, 1 NIE_DOTYCZY. Osiem otwartych kryteriów zachowuje dotychczasowy status.

### 6.3 Rozliczenie C01 i punkt wznowienia

**C01 — odebrany ograniczony zakres.** D-13 zachowuje zaakceptowaną rewizję projektu. D-14 zapisuje wcześniejszą analizę PCI. D-15 przyjmuje dowód niezależności dwóch powierzchni oraz potwierdza samodzielne otwarcie obu Preview. FINAL-01 ma jawne odstępstwo. Otwarte dowody i koszty są w §5.5–5.6. D-17 uruchamia §6.4. Po jego odbiorze D-16 przewiduje przygotowanie osobnego minimalnego zakresu Source Hub Connectivity.

**Delta v0.2 → v0.3:** obie recenzje skonsolidowane; kandydaci Forecasts/ZSRIR i uczciwy wariant częściowy PCI; kwalifikacja do 35 min, starty do 90 min; doprecyzowanie PMOS/bind/retencji/odtworzenia; samodzielna autoryzowana tożsamość; limit 50 USD bez wcześniejszych sublimitów; warunkowa estymacja i rezerwa closeout; aktualizacja checklisty i decyzji Ownera; następny krok trwały zapis i exact akceptacja. Bez rozszerzenia C01 i bez uruchomienia E1.

### 6.4 C04 — Real Market Data Integration

**Zakres.** Jeden benchmark, jedna kadencja i jeden zapisany model Current. Preferowany Brent ICE / Naive tylko po kwalifikacji. W jednym istniejącym dedykowanym Codespace odczytać serwerowo historię Macrobond już dostępną przez SG2 Development oraz zapisaną prognozę z Neon przez istniejące API Runtime. Połączyć zgodny identyfikator serii, jednostkę i kadencję. Pokazać do 30 ostatnich zapisanych obserwacji, aktualną prognozę, ich daty i pochodzenie oraz różnicę procentową liczoną w lokalnym backendzie. Prywatne Preview udostępnić Ownerowi. Zmiana jednej reguły obliczenia na gałęzi pilota ma zmienić wynik w przeglądarce bez merge do `main` i wdrożenia Render. [Odczyt historii](../../../../apps/sg-runtime/app/api/benchmark/analytics-series/route.ts) · [Odczyt Current](../../../../apps/sg-runtime/app/api/benchmark/forecast/current/route.ts)

**Wykonalność i blokery.** Runtime posiada chronione operacje `knowledge.read` i `forecast.read`. Znany kontrakt prywatny używa zatwierdzonych originów Identity i wiązania Render. Istnienie API nie dowodzi dostępu z Codespace. Pierwsza próba po uruchomieniu zakresu ma potwierdzić istniejący autoryzowany transport serwerowy dla odbiorcy i organizacji oraz prawa licencji do obliczenia i wyświetlenia jednej serii w prywatnym Preview. Przed pierwszym zapytaniem potwierdzić aktywne chronione projekcje zapisanych danych w trybie Clerk. Pilot używa wyłącznie tych projekcji i ograniczonych GET. Zweryfikować zgodność i aktualność zapisanej prognozy, ponieważ wcześniejszy odczyt Brent nie zakończył się pełnym odbiorem Findera. Jeżeli Brent jest niedostępny, użyć jednej innej już dopuszczonej serii z gotowym Current. Brak autoryzowanego transportu, prawa Source lub zgodnego gotowego rekordu zatrzymuje integrację. Port GitHub nie zastępuje Identity produktu. [Wiązanie Runtime](../../../../apps/sg-runtime/lib/platform/private-runtime.ts) · [Karta Forecasts](../SG2/BSDC-20261123-SG2-PRECOMPUTED-FORECASTS.md)

**Kryteria odbioru.** Owner samodzielnie otwiera prywatny Preview i widzi historię oraz gotowy Current z odpowiadającą im proweniencją. Dwie lokalne rewizje na tych samych wejściach dają oczekiwaną zmianę wyniku obliczenia. Wykazać odrzucenie dostępu bez uprawnień, brak ujawnienia tokenów i danych w logach i brak uprawnień do zapisu. Gdy nie ma uprawnienia lub danych, aplikacja pokazuje właściwy stan zamiast danych zastępczych. Odbiór odnotowuje exact SHA backendu i źródło, zakres oraz czas odczytu. Do zamknięcia uzupełnić ten sam AS-BUILT i instrukcję obsługi.

**Czas i koszt.** 2–3 h po potwierdzeniu autoryzacji i danych, w tym około 30 min weryfikacji dostępu, 60–90 min integracji oraz 30–60 min prób i rozliczenia. Jedno okno Ownera 10–15 min. Czas oczekiwania na ewentualne decyzje źródłowe pozostaje poza estymacją. Około 0,36–0,54 USD compute dla 2–3 h na istniejącym 2-rdzeniowym Codespace przed przydziałem i podatkami. Zakres zakłada ponowne użycie istniejących usług, ograniczone GET i brak zakupów, płatnych odpytań Macrobond, nowych zasobów Neon lub Render, migracji, kolejek i uruchamiania prognoz. Faktyczny krańcowy koszt odczytów wymaga odnotowania w wykonaniu. [Cennik Codespaces](https://docs.github.com/en/billing/concepts/product-billing/github-codespaces#pricing)

#### Rejestr wykonania · 29.11.2026 · D-17

Punktem odniesienia jest odebrany AS-BUILT C01 z §5.6. Kryteria tego pilota pozostają w §6.4.

| Task | Profil i zależność | Stan i dowód |
|---|---|---|
| RMDI-T01 · kwalifikacja | SG2, `SG2-ARCH-PARALLEL-RMDI-QUALIFICATION-20261129` | Wykonana. Codespace Forecasts na czystej rewizji `dda2ff9124d9d747bbcff410e57f5c4bc6b418d7` uzyskał HTTP 200 z `/api/health` SG2 Development. W konfiguracji usługi tryb Clerk oraz odczyty Market i Forecast są włączone, a lista zaufanych originów nie zawiera Codespaces. Wersja live `2fd1db4890d9684b5d0989c4302f805a808f6426` wymaga tożsamości właściwej dla odbiorcy. Nie wykazano istniejącego serwerowego dopuszczenia Forecasts do obu operacji. [Render Runtime](https://dashboard.render.com/web/srv-dapa3tid0e5s73f8bc5g) · [Konfiguracja Identity w wersji live](https://github.com/profitia/SG-dev/blob/2fd1db4890d9684b5d0989c4302f805a808f6426/apps/sg-runtime/lib/platform/identity-runtime.ts) · [Weryfikacja odbiorcy w wersji live](https://github.com/profitia/SG-dev/blob/2fd1db4890d9684b5d0989c4302f805a808f6426/packages/platform-contracts/src/identity-provider.mjs) |
| RMDI-T02 · integracja, obliczenie i prywatny Preview | SG2, po potwierdzeniu transportu i prawa Source | ZABLOKOWANY. Nie wykonano GET chronionych danych rynkowych, odczytu bezpośredniego z Neon ani zapytań do Macrobond. Prawo Source do kalkulacji i wyświetlenia, dostęp organizacji, zgodność i świeżość Brent/Naive pozostają niezweryfikowane. Brak zmian kodu produktowego lub deploymentu Render. |
| RMDI-T03 · weryfikacja, odbiór i końcowy AS-BUILT | SG2 + ARCHITECTURE + Owner, po RMDI-T02 | Brak Preview na rzeczywistych danych, dwóch iteracji, prób uprawnień i odbioru Ownera. Ostatnim freeze pozostaje odebrany AS-BUILT C01. |

**Rozliczenie kwalifikacji.** ARCHITECTURE `ARCH-PARALLEL-DEVELOPMENT-20261129-RMDI`. Preflight obu profili: po 11 kontroli PASS. Na czas kwalifikacji uruchomiono istniejący 2-rdzeniowy Codespace Forecasts. Na końcu przywrócono stan `Shutdown`, potwierdzony o 19:12 CET. Gałąź i stan plików pozostały bez zmian. Szacunek compute do 0,03 USD przed przydziałem i podatkami, przy stawce 0,18 USD/h i założeniu najwyżej 10 minut pracy. Rozliczenie płatnika niezweryfikowane. Nie zlecono zakupów, płatnych zapytań do providera ani dodatkowych zasobów. [Cennik Codespaces](https://docs.github.com/en/billing/concepts/product-billing/github-codespaces#pricing)

**Punkt wznowienia.** Wskazać istniejący kontrakt i dopuszczenie serwerowego odczytu obu chronionych projekcji dla właściwego komponentu i organizacji oraz referencję do prawa Source dla jednej serii i przewidzianego użycia. Po ich potwierdzeniu wznowić od kwalifikacji gotowego Current i kontynuować zgodnie z §6.4. Jeżeli dopuszczenie wymaga zmiany uprawnień lub wdrożenia, potrzebny jest osobny mandat. Przygotowanie zakresu Source Hub Connectivity pozostaje zależne od odbioru w §6.5.

### 6.5 Reusable Project Connectivity — doprecyzowanie Ownera

W Real Market Data Integration stosować istniejące autoryzowane kontrakty z §6.4. Konfiguracja połączenia należy do komponentu i środowiska. Lokalna kalkulacja korzysta z istniejących odczytów, z zachowaniem ich semantyki, proweniencji i kontroli dostępu. Wzorzec startu nie może wymagać konkretnego egzemplarza Codespace. Zakres, kryteria odbioru i kosztorys §6.4 pozostają przyjętą podstawą.

Długoterminowy projekt BSDC z dedykowanym Codespace wybiera właściwe istniejące API SG2 Runtime, Market Data, Forecast Core, Platform Source Hub lub API domenowe. W ramach dopuszczenia projektu wykonuje wyłącznie niezbędną konfigurację, rejestrację rzeczywistej tożsamości komponentu lub środowiska wykonawczego, nadanie wymaganych uprawnień i weryfikację połączenia. Możliwość ponownego użycia kontraktu nie przenosi uprawnień między projektami. Identity/E1/Source, grant organizacji i prawa do konkretnego zakresu danych zachowują własne granice.

Po odbiorze §6.4 przygotować osobny minimalny zakres Source Hub Connectivity. Podstawą są aktywny Universal First-Party Consumer Access v1.1 i eksport `createFirstPartySourceHubClient` z `@profitia/platform-source-hub-contracts/client`. Bieżący wpis ogranicza się do kierunku i kolejności. Odrębnego mandatu wymagają wykonanie łączności, zmiany uprawnień i płatne zapytania. [Kanon dostępu](../../../v1.1-platform-source-hub-universal-first-party-consumer-access.md) · [Istniejący klient](../../../../packages/platform-source-hub-contracts/README.md#first-party-transport-package-110)

W końcowym AS-BUILT opisać sprawdzony wzorzec, punkt konfiguracji, wymagane powiązania Identity/E1/Source, właściwego ownera uprawnień i sposób weryfikacji. W aktywnej instrukcji rozpoczynania projektów BSDC uwzględnić krótki krok wyboru istniejącej ścieżki i odnośnik do tej instrukcji operacyjnej. Opis wykonania pojawia się po uzyskaniu dowodów. [Aktywny BSDC Launcher](../../../../docs/agent-instructions/bsdc-launcher-v1.2.md) · [Runbook przestrzeni](../../../runbooks/parallel-development-workspaces-v1.md)

## 7. Źródła autorytatywne odczytane / referencyjne

- [BSDC Canon v1.2](https://github.com/profitia/SG-dev/blob/main/Canon/v1.2-business-solution-design-and-canonization-canon.md) i [Launcher v1.2](https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/bsdc-launcher-v1.2.md)
- [Manifest governance](https://github.com/profitia/SG-dev/blob/main/Canon/registries/governance-manifest-v2.json) — odczyt wersji 3.55.0; aktywność wymaga ponownego odczytu w chwili wykonania
- [BOE v1.1](https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/business-outcome-engineering-v1.1.md), [Universal v1.3](https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/profitia-universal-project-execution-v1.3.md), [Full Autopilot v2.0](https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/full-autopilot-v2.md), [AGENTS.md](https://github.com/profitia/SG-dev/blob/main/AGENTS.md)
- [Karta wcześniejszej optymalizacji v0.7 — QW-05 i DEC-24](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization.md), [AS-BUILT wcześniejszej optymalizacji](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md), [E0-A parallel development onboarding](https://github.com/profitia/SG-dev/blob/main/Canon/v1.0-architecture-parallel-development-onboarding-plan.md)
- [Development workspaces](https://github.com/profitia/SG-dev/blob/main/Canon/registries/development-workspaces-v1.json), [SG2 devcontainer](https://github.com/profitia/SG-dev/blob/main/.devcontainer/sg2/devcontainer.json), [SG2 topology](https://github.com/profitia/SG-dev/blob/main/Canon/registries/sg2-environment-topology-v1.json), [project registry](https://github.com/profitia/SG-dev/blob/main/Canon/registries/profitia-projects-v1.json), [routing baseline](https://github.com/profitia/SG-dev/blob/main/Canon/registries/current-architecture-baseline-v1.json)
- [SG2 Runtime package](https://github.com/profitia/SG-dev/blob/main/apps/sg-runtime/package.json), [Dashboard package](https://github.com/profitia/SG-dev/blob/main/apps/dashboard-preview/package.json), [Platform Contract Integration](https://github.com/profitia/SG-dev/blob/main/.github/workflows/platform-contracts-ci.yml)
- [Parallel Development Workspaces v1.1](https://github.com/profitia/SG-dev/blob/main/Canon/runbooks/parallel-development-workspaces-v1.md), [AS-BUILT optymalizacji §4.3](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md#43-izolacja-równoległych-prac--e2-t04), [PCI host README](https://github.com/profitia/SG-dev/blob/main/apps/sg2-price-change-index-demo/README.md), [Private Runtime](https://github.com/profitia/SG-dev/blob/main/apps/sg-runtime/lib/platform/private-runtime.ts), [Dashboard runtime query](https://github.com/profitia/SG-dev/blob/main/apps/dashboard-preview/lib/benchmark-forecast/runtime-query.ts), [Routing resolver](https://github.com/profitia/SG-dev/blob/main/scripts/governance/routing-engine.mjs).
- Dokumentacja GitHub: [Keep codespace i retencja](https://docs.github.com/en/codespaces/setting-your-user-preferences/configuring-automatic-deletion-of-your-codespaces), [Lifecycle](https://docs.github.com/en/codespaces/about-codespaces/understanding-the-codespace-lifecycle), [Security](https://docs.github.com/en/codespaces/reference/security-in-github-codespaces), [Forwarded ports](https://docs.github.com/en/codespaces/developing-in-a-codespace/forwarding-ports-in-your-codespace), [Billing](https://docs.github.com/en/billing/concepts/product-billing/github-codespaces), [Transfer repozytorium](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository). Retencja, dostęp prywatny i stawki zweryfikowane w dokumentacji w trakcie przygotowania v0.2; nie potwierdzają ustawień konta.
- [Render Service Previews](https://render.com/docs/service-previews) — referencja z recenzji Codex, poza zakresem C01.
- Źródła konsultacyjne: lokalna Karta v0.1 (`ARCH-PARALLEL-DEVELOPMENT-20261129-PDR-v0.1-review(1).md`), handoff Codex 29.11.2026 (`Wklejony tekst.txt`, baseline `7e3f25c99854076512fae6f3bfa3698915079b06`), niezależny readback ChatGPT w poprzedniej recenzji i wymaganie Ownera z rozmowy. Fakty resolvera, Render/Neon i embed pochodzą z handoffu; nie deklarować niezależnego live potwierdzenia. Neon: metadane, bez odczytu rekordów i mutacji; działające A/B, uprawnienia i rzeczywisty koszt nadal NOT_VERIFIED.

- Druga recenzja Codex 29.11.2026 (`MATERIAL DELTA`, handoff w rozmowie), niezależny odczyt ChatGPT pełnego drzewa main i Kart [Forecasts](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/SG2/BSDC-20261123-SG2-PRECOMPUTED-FORECASTS.md), [ZSRIR](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/SG2/BSDC-20261122-ZSRIR-BENCHMARK-FINDER.md) oraz [SRM](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/SRM/supplier-category-pipelines.md). [PCI onboarding](https://github.com/profitia/SG-dev/blob/main/Canon/evidence/2026-10-26-sg2-price-change-index-onboarding.md), [bootstrap](https://github.com/profitia/SG-dev/blob/main/scripts/governance/development-workspace.mjs), [SG2 adapter](https://github.com/profitia/SG-dev/blob/main/Canon/adapters/sg2-project-adapter-v1.md), [Codespaces API](https://docs.github.com/en/rest/codespaces/codespaces#list-codespaces-for-the-authenticated-user) — źródła wskazane w handoffie. Metadane konta i hostów pochodzą z raportu Codex; nie odczytano ich niezależnie przez ChatGPT.
- Decyzja Ownera 29.11.2026, bezpośrednia wiadomość w rozmowie: pełny DoD + dopuszczenie częściowego wyniku; samodzielny dostęp przez tożsamość właściciela; limit 50 USD; przygotowanie Karty v0.3 bez E1.
