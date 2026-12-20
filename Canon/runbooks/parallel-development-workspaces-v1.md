# E0-A-04: trzy odrębne przestrzenie Development

> **SG-dev Development — GitHub Native Governance Only (Owner GO 19.12.2026).** W SG-dev Development zachowaj dedykowane Codespaces, własne branche, porty, izolację i recovery. Dostępność PMOS oraz publikacja PHR nie blokują rozpoczęcia, testów ani chronionej integracji źródła. Obowiązują zasady zakresu z AGENTS.md; historyczne procedury poniżej nie stanowią dodatkowego dopuszczenia developmentu. Poza tym zakresem obowiązują istniejące zabezpieczenia.


**Status:** ACTIVE_RUNBOOK — przygotowanie przestrzeni nie zastępuje aktywacji profilu ani odbioru równoległości.

**Wersja:** 1.1, 13 października 2026.

Źródłem konfiguracji jest [rejestr przestrzeni](../registries/development-workspaces-v1.json). Każda przestrzeń korzysta z osobnego checkoutu SG-dev, instalacji zależności, lokalnych konfiguracji, katalogów PMOS i klonu profitia/project-history-repository na main. Implementacja PMOS pozostaje wspólna.

## Przygotowanie lokalne

Z aktualnego checkoutu profitia/SG-dev uruchom dla każdego klucza SG2, SRM i ARCHITECTURE:

```bash
node scripts/governance/development-workspace.mjs prepare --project SG2 --parent /absolute/path/to/development
```

Polecenie pobiera świeży main, tworzy nowy checkout na odłączonym HEAD i własny klon PHR. Nie resetuje istniejącego katalogu, nie nadpisuje konfiguracji ani pracy. Istniejąca przestrzeń musi mieć właściwe repozytorium, aktualny main i brak zmian. Przygotowanie ARCHITECTURE było dozwolone przed aktywacją05; zwykłe zadanie nadal wymaga ACTIVE profilu i pełnych bramek.

Zależności instaluje się osobno w danej przestrzeni:

```bash
node scripts/governance/development-workspace.mjs install --project SG2 --root /absolute/path/to/development/sg2
node scripts/governance/development-workspace.mjs install --project SG2 --root /absolute/path/to/development/sg2 --product
```

Pierwsza wersja instaluje PMOS i generuje jego klienta. `--product` dodatkowo instaluje wskazane aplikacje; SG2 wymaga dostępu do istniejących prywatnych pakietów Profitia. Nie współdzieli się node_modules, katalogów buildu ani połączeń między przestrzeniami. Dane uwierzytelniające pozostają w chronionej konfiguracji, nigdy w rejestrze lub raporcie.

## Tożsamość i połączenia

Root `.env.local` przechowuje niesekretne powiązanie przestrzeni z kluczem projektu, Development i dedykowanym klonem PHR. `apps/pmos/.env.local` otrzymuje wyłącznie połączenia właściwe dla PMOS wybranego profilu, jego nazwę projektu/przestrzeni, TARGET_ENVIRONMENT i politykę Memoros. Konfiguracji innego profilu nie kopiuje się jako szablonu sekretów.

```bash
node scripts/governance/development-workspace.mjs check --project SG2 --root /absolute/path/to/development/sg2 --require-config
```

Pełne sprawdzenie odrzuca błędny projekt, środowisko, host lub nazwę bazy, niewłaściwy klon PHR i nieaktywny profil. Jeżeli profil deklaruje ograniczoną rolę runtime, jest ona również egzekwowana. Bez `--require-config` sprawdza się przygotowanie, nie gotowość do zapisu.

| Tor | PMOS lokalnie | Aplikacja/laboratorium |
| --- | --- | --- |
| SG2 | 3201 | runtime 3001, dashboard 3002 |
| SRM | 3202 | runtime 3400 |
| ARCHITECTURE | 3203 | techniczny CLI;3500 reserved |

Port PMOS należy przekazać jawnie do Next (`node node_modules/next/dist/bin/next dev --port 3201` z apps/pmos). Dotychczasowe skrypty produktu zachowują swoje porty. Most development-bridge.mjs wybiera port/kontekst z rejestru i opcjonalnie przygotowuje continuity z właściwej Karty. PMOS nie jest warunkiem source work. [Instrukcja startowa](parallel-development-startup-and-architecture-bridge-v1.md).

## Od przyjętej Karty BSDC do odbioru i recovery

1. **Mandat i workspace.** Wznów istniejącą Kartę i task, zachowaj poprzedni snapshot, własną gałąź i dedykowany Codespace. Odśwież main; nie nadpisuj równoległej pracy.
2. **Praca i testy.** Wykorzystaj bieżące kontrakty, rzeczywiste kontrole techniczne i fizyczne wejścia Native Snapshot SDK z [instrukcji startowej](parallel-development-startup-and-architecture-bridge-v1.md). Nie twórz dodatkowego dopuszczenia źródła ani nowej Karty tylko dla integracji.
3. **Konflikty.** Rozwiąż realne konflikty Git/TS/SQL/kontraktów i uruchom odpowiednie testy. Nie blokuj niezależnych zadań.
4. **Integracja.** Zwykły chroniony PR, natywne wymagane kontrole GitHub, rzeczywiste testy na integrowanym drzewie i wynikowym main.
5. **Continuity.** Uzupełnij istniejące PMOS/PHR, gdy dostępne, bez czynienia ich bramką źródłową. Zachowaj Last Known Good i recovery. Wydanie oraz dostęp do działającego produktu mają odrębne rzeczywiste ograniczenia.

Historyczny pełny proces i dowody są w Git w rewizji `3b9c3a36dd7836e5cf271d4954f7f5ab9938b7e0`. Poniższe kontrakty podglądu i produktu zachowują własne zabezpieczenia.

## Codespaces

Wybierz właściwy devcontainer: `.devcontainer/sg2`, istniejący `.devcontainer/srm` albo `.devcontainer/architecture`. Każdy Codespace jest odrębnym wykonawcą. Po uruchomieniu wykonaj `bind --project <KEY> --parent /workspaces/history` i instalację z powyższych poleceń. Wymagany zapis PHR korzysta z permissions contents:write w konfiguracji Codespaces.

Konfiguracja devcontainer jest receptą uruchomienia. Sam plik lub lokalna próba nie potwierdza utworzenia i działania chmurowego Codespace. Źródła i wdrożenia cloud mają odrębne dowody.


### Dedykowany Codespace projektu BSDC

Od pierwszego odczytu [BSDC Launcher v1.3](../../docs/agent-instructions/bsdc-launcher-v1.3.md) określ w Karcie, czy projekt potrzebuje prywatnego Preview, jakie istniejące API wykorzysta i w jakim kontekście. `AGENTS.md` ładuje tę instrukcję jako aktywną pozycję 270 manifestu dla SG2, SRM i ARCHITECTURE, przed Universal Project Execution i Launcherem. Po uruchomieniu zaakceptowanego etapu stosuj tę sekwencję: dedykowany Codespace → wspólne połączenie → rejestracja komponentu → autoryzowany odczyt → prywatne Preview → lokalna iteracja.

1. Wskaż projekt, profil i potrzebne zasoby w zatwierdzonej Karcie BSDC. Użyj dedykowanego Codespace i osobnego checkoutu. Przekieruj wyłącznie wymagany port z widocznością **Private**. Ustal bezczynność, retencję i płatnika przed długim uruchomieniem. Zapisuj kod, rewizje i dowody poza dyskiem roboczym.
2. Aplikacja używa [wspólnego klienta Source Hub](../../apps/platform-source-hub/docs/first-party-consumers.pl.md) po stronie serwera. Ownerzy Identity i Source rejestrują rzeczywisty komponent z dokładnym originem, organizacją, kluczem publicznym, konfiguracją i najwęższym zakresem. Klucz prywatny zostaje w chronionym magazynie tego komponentu. Użyj istniejącego [runbooka aktywacji](source-hub-first-party-development-v1.md). Kod i wdrożenie Hub pozostają wspólne dla następnych konsumentów.
3. HUMAN przekazuje aktualną sesję własnej aplikacji, a E1 ustala użytkownika i członkostwo. SERVICE używa osobnego wykonawcy i aktualnego grantu do konkretnej operacji. Po rejestracji wykonaj jeden reprezentatywny odczyt na kontekst, zachowaj receipt i pochodzenie, sprawdź odmowę poza zakresem. Katalog i połączenie z dostawcą nie dowodzą prawa do każdej rodziny. Decyzje D-20 i D-21 obowiązują w pilocie E2.
4. Market Data i Forecast Core używają chronionych odczytów SG2 `/api/benchmark/analytics-series` oraz `/api/benchmark/forecast/current`. W SG2 Development działają na wspólnym rejestrze Identity/E1. Dla kolejnego projektu użyj indywidualnej rejestracji z kroku 2. Serwer podglądu używa zatwierdzonego transportu, aktualnej sesji HUMAN i jawnej organizacji zgodnej z rejestrem. E1 niezależnie kwalifikuje operacje `knowledge.read` i `forecast.read`. Dane pozyskuje History Writer w SG2 Development przez osobny zakres Source, a Codespaces odczytują stan kanonicznego magazynu. [Dowody obu prywatnych podglądów i odwołania](https://github.com/profitia/project-history-repository/commit/225a0107f3dd46e77bb3357184fb3025290bc672)
5. Ustal właściciela odnowienia i najwcześniejszą datę ograniczającą dostęp. Oddziel mandat zadania oraz dopuszczenie CI od sesji HUMAN, klucza komponentu, bindingów, grantów, receivera i polityk dostawcy. Przed końcem najkrótszego okresu właściciel odpowiedniej warstwy ocenia bieżące prawa i budżet. Użyj istniejącej procedury Source/E1, zachowaj zakres i historię oraz sprawdź odczyt zwykłą rolą po odnowieniu. W przypadku utraty warunków dostęp wygasa.
6. Rotuj klucz per komponent. Zarejestruj nowy `keyId` z kluczem publicznym w obrębie tego samego dopuszczonego komponentu, zweryfikuj podpis i jeden odczyt, potem odwołaj stary `keyId`. Odwołanie całego dostępu obejmuje potrzebne klucze i granty komponentu oraz jego binding, z kontrolą odmowy dla niego i odczytu dla niezależnego odbiorcy. Zachowaj istniejące automatyczne odświeżanie tokenów dostawców. [Kontrakt first-party](../v1.1-platform-source-hub-universal-first-party-consumer-access.md)

**Wznowienie Forecasts i PCI.** Otwórz istniejący Codespace. Gdy jego prywatny port 3671 (Forecasts) lub 3672 (PCI) jest wolny, uruchom w terminalu `bash /workspaces/.spendguru-connectivity/start-market-e2.sh`. Na prywatnym adresie otwórz `/` dla Market Data i Current lub `/connectivity` dla Source Hub. Sprawdź najnowszą datę, źródło i odcisk wejść. Po aktualizacji historii podgląd pokazuje dane oraz stan zgodnej publikacji Current. Przy zgodnej parze wejść ustawienie `E2_MARKET_SCENARIO_PERCENT=5` przed tym samym poleceniem pozwala sprawdzić lokalny scenariusz w PCI. Przy odtwarzaniu wybierz zatwierdzony checkout i istniejący transport SG2. Odtwórz konfigurację lokalnego podglądu (prywatny port, seria, organizacja), zarejestruj nowy origin i klucz, odwołaj poprzedni dostęp i zapisz dowód. Sesja, klucz prywatny i poświadczenia dostawcy pozostają przypisane do swojego projektu i hosta.

**Platformowy dostęp Macrobond — D-22.** Standardowe pobrania objęte aktualną licencją i istniejącym abonamentem są wspólne dla autoryzowanych projektów BSDC i poza ich budżetami, licznikami oraz datami wykonania. Operator korzysta z istniejącego, zakwalifikowanego History Writer oraz jego aktualnych polityk API, Token i zapisu. Sprawdza zgodność wiązania z działającą rewizją, uruchamia wybrane serie z trwałym `runId` i weryfikuje potwierdzenie Source oraz datę w kanonicznym magazynie. Istniejący klient OAuth odświeża krótkie tokeny w usłudze. Granty, bindingi i sekret dostawcy mają własne mechanizmy ważności, odwołania i rotacji. Przed ich upływem operator Identity/E1 i Source weryfikuje aktualną licencję i zakres, a techniczne odnowienie wykonuje w granicach delegacji. SQL035 przewiduje automatyczne odnowienie istniejących uprawnień, ale nie jest aktywny dla tego writera w Development. [Kontrakt writera](../../apps/sg-runtime/docs/market-history-ingestion.md) · [Rzeczywiste odświeżenie i odczyty](https://github.com/profitia/project-history-repository/commit/249f3a0f4a6fce3cc78d35c2f00adc02de1a8c41)

**Ciągłość dostępu.** W tych dwóch rejestracjach najbliższa wspólna data to 30.12.2026 03:31:52 CET. Przed tym terminem operator Identity/E1 i opiekun Source weryfikują aktualną licencję, prawa organizacji, działanie odbiorcy i spodziewaną ważność pozostałych zależności. W granicach aktualnej delegacji odnawiają tylko potrzebne rekordy i rotują klucz według kroku 6. Potwierdzają odczyt zwykłą rolą oraz odmowę po odwołaniu. D-19 i dopuszczenia CI wygasają niezależnie. Dostęp operacyjny pozostaje odwoływalny, a sesje i krótkie dowody zachowują własne terminy.

### Aktualność Current i utrzymanie dostępu

- **Current po aktualizacji historii.** Przy utrzymującym się statusie oczekiwania porównaj najnowszą obserwację z zapisem Current i sprawdź stan kolejki Current. Do zlecenia na istniejącej ścieżce służy SG2 Development z ważną sesją HUMAN, właściwą organizacją oraz `forecast.request`. Oficjalny worker `CURRENT_ONLY` przejmuje zlecenie. Potwierdź gotowy zapis i zgodność identyfikatora, modelu, kadencji, jednostki, waluty i odcisku wejść w obu podglądach. Lokalną iterację wykonaj na tej samej parze wejść. [Kontrakt zlecenia](../../apps/sg-runtime/lib/forecast/request-operation-handlers.ts)
- **Automatyzacja Current.** Odświeżenie przez History Writer aktualizuje magazyn Market Data. Wąski worker przetwarza już przyjęte zlecenia. Brent ICE w Development korzysta z dostępnego zlecenia HUMAN. Automatyczne zlecenie po świeżym zapisie historii pozostaje otwarte. Sprawdzony harmonogram `Forecast Production Operations` jest osobną ścieżką. Jego przebieg zaliczył kontrolę konfiguracji i zatrzymał się na `npm ci` z powodu rozbieżności manifestu zależności i lockfile. Skonfigurowana lista nie obejmuje `b_c1_cl`. Utrzymuj istniejącą granicę E1 oraz ograniczone role workerów. [Ostatni przebieg](https://github.com/profitia/SG-dev/actions/runs/46373930486)
- **Kontrola terminów.** Operator Identity/E1 kontroluje kontekst organizacji, rejestracje, bindingi oraz klucze obu komponentów. Operator Source kontroluje granty API, Token i Persist, wersje polityk dostawcy i instalację writera. Dla każdej prawdziwej zależności porównaj identyfikator, wersję, status i datę z tą samą instalacją i wykonawcą. Odnotuj brak oczekiwanego rekordu jako wymagający sprawdzenia. Przekaż operatorowi warstwy najwcześniejszą datę i konkretny rekord z wyprzedzeniem 30 dni lub wcześniej, gdy procedura dostawcy trwa dłużej. Odczyt kontrolny z 1.12.2026 wykrył okno 30 dni dla kontekstu organizacji. Wykonanie kontroli odczytowej nie potwierdza jeszcze cyklicznego alarmu.
- **Macrobond OAuth i sekret.** OAuth pobiera krótkie tokeny w działającej usłudze. Przy rotacji operator poświadczeń uzyskuje nowy sekret istniejącego klienta przez wspierany kanał dostawcy i wprowadza go w chronionej konfiguracji usługi, zgodnie z jej trybem zmiany. Sprawdza wymianę tokena i jeden autoryzowany odczyt z zachowaniem możliwości odtworzenia. Jeśli dostawca wspiera nakładanie ważności, wycofuje poprzedni sekret dopiero po pozytywnej próbie. W przeciwnym razie kwalifikuje przełączenie i recovery przed wycofaniem. W zapisach operacyjnych przechowuje wyłącznie potwierdzenie i termin z metadanych. [Dokumentacja Macrobond Web API](https://help.macrobond.com/apis-feeds-connectors/the-macrobond-data-web-api-feed/)
- **SQL035 i History Writer.** Funkcja odnowienia SQL035 jest przypisana do konkretnego wykonawcy. Obecny `runtime_descriptor()` writera odrzuca dodatkową funkcję `SECURITY DEFINER` poza listą dozwolonych. SQL035 nie obejmuje osobnego terminu `profitia_market_history.installation.expires_at`. Automatyczne odnowienie wymaga kwalifikacji obu granic oraz zwykłej roli po zmianie. Do tego czasu obowiązuje istniejące odnowienie kontrolowane przez uprawnionego operatora. [SQL035](../../packages/platform-contracts/migrations/access/035-source-technical-continuity.sql) · [Kontrakt SQL writera](../../apps/sg-runtime/prisma-market-data/private-write/003-market-history.sql)

**Monitor Forecast Core w Development.** Odczytowa kontrola Codex `SG2 Development — ważność i limity Forecast Core` jest aktywna codziennie o 09:00 w strefie Europe/Warsaw. Sprawdza wykorzystanie trzech polityk, ważność rejestracji, kontekstu organizacji, polityk Source Hub i instalacji History Writer. Sygnał oznacza brak polityki lub możliwości odczytu, wygaśnięcie, termin w ciągu 14 dni albo 20% pozostałej puli. Kontrola identyfikuje właściwego operatora. Operator prowadzi odnowienia oddzielnie. Odczyt kontrolny po odzyskaniu Forecast Core potwierdził działanie wszystkich źródeł metadanych monitoringu i brak progu alarmowego w chwili próby. Pierwsze uruchomienie z harmonogramu potwierdzono 1.12.2026 o 09:03 CET bez alarmu. Obejmuje także dokładny grant Verification i wiązanie zwykłej roli w SG2 Development.

### Ciągłość i odnawianie dopuszczeń

Najkrótszy potwierdzony termin dla rejestracji Forecasts, PCI i części Source Hub to **30.12.2026, 03:31 CET**. W oknie alarmowym właściciel odpowiedniej warstwy odczytuje dokładne wersje i najwcześniejszą datę w całym łańcuchu. Zachowuje licencje, odmowy, wartości i limity oraz potwierdza zwykłą rolę, stabilność istniejącego Preview i brak aktywnej kolizji z innym konsumentem. Odczyt z 09:03 CET potwierdza monitoring. Aktualizację dopuszczeń zapisuje się i weryfikuje oddzielnie.

D-25 ustanawia ważną do odwołania delegację dla [dokładnych istniejących dopuszczeń C05](https://github.com/profitia/SG-dev/blob/3b939ccd67893f6b0952a003ff446653e96b8060/Canon/proposals/bsdc/ARCHITECTURE/arch-parallel-development-20261129-as-built.md#jedna-decyzja-do-utrzymywania-dopuszczeń) w SG2 Development, niezależnie od cyklu BSDC i mandatu wykonawczego E2. Operator odnawia tylko techniczną datę w istniejącej, kontrolowanej transakcji na podstawie aktualnego prawa nadrzędnego. Powiązania sprawdza po kolei od aktualnego prawa i Source do odbiorcy. Po zatwierdzeniu ponownie sprawdza odczyt, liczniki, ważność odbiorcy, odmowę po upływie lub odwołaniu oraz pierwotny stan delegacji. Zapisuje użyty mandat, rewizje, czas, dowód zwykłej roli i punkt wznowienia w PMOS/PHR. Wstrzymuje wyłącznie operację, która dotknęłaby wygasłego lub cofniętego prawa albo wspólnego zasobu bez potwierdzonego właściciela. [Dowody i status decyzji D-25](../proposals/bsdc/ARCHITECTURE/arch-parallel-development-20261129-as-built.md#v17--c05--e2--stała-delegacja-operacyjna--1122026)


**Przejęcie alarmu.** Sygnał z odczytowego monitora trafia do istniejącego wątku C05. Operator właściwej warstwy ręcznie potwierdza przejęcie i rejestruje konkretne odnowienie w PMOS. Identity/E1 przejmuje kontekst, rejestracje, klucze i `forecast.request`. Source przejmuje dopuszczenia API, Token, Persist, Source Hub oraz granty kolejki i workerów, według właściciela danego rekordu. Operator poświadczeń przejmuje rotację sekretu dostawcy. Dla jednego współdzielonego rekordu pracuje jeden operator. Wątek przechowuje potwierdzenie i link do dowodu. Gdy alarm dotyczy prawa nadrzędnego, operator Identity/E1 przekazuje je właścicielowi biznesowemu aktywnej oferty, a decyzja o ważności tego prawa pozostaje w cyklu tej oferty. Autoryzowany operator uruchamia rutynowe odnowienie na podstawie D-25.

## Granice

PMOS `.pmos`, `.context`, pending, closeout i lock są lokalne dla checkoutu. Żaden workspace nie jest właścicielem wszystkich projektów tylko dlatego, że zawiera całe monorepo. Przed zadaniem trzeba utworzyć krótki branch, załadować kanon, wykonać pełny preflight i zarejestrować własny taskId. Trzy przestrzenie i ich porty nie są Organisation ID ani User ID produktu.

Stan po odbiorze09: profil ARCHITECTURE aktywowany05, rzeczywiste własne zapisy i PHR potwierdzone05–08, trzy procesy zapisu i publikacje wykonane równolegle08. [Końcowy odbiór](../evidence/2026-10-13-e0-a-04-09-final-acceptance.md). Istniejące bazy produktu, Staging/Production, CIC i historyczny freeze są zachowane.

Po aktualizacji źródeł lokalnego file dependency odśwież jego zainstalowaną kopię z istniejącego lockfile. SRM: npm ci --install-links; polecenie install --project SRM --product również stosuje tę opcję. Build może wytworzyć tracked generated outputs; nie myl ich z własną zmianą funkcji i zachowaj/uzgodnij je przed commit.
