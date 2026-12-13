# Price Change Index — Karta Projektu BSDC

| Pole | Wartość |
| --- | --- |
| projectKey | `SG2` |
| initiativeId | `SG2-PRICE-CHANGE-INDEX` |
| Profil / właściciel biznesowy | SG2 / SG Runtime / SG2 Product Governance |
| Authority | [profitia/SG-dev · main](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/SG2/BSDC-20261201-SG2-PRICE-CHANGE-INDEX.md) |
| Wersja / aktualizacja | v0.2 · 13.12.2026 · utworzono 01.12.2026 |
| Status delty BSDC v1.3 | `WORKING / NOT_ACCEPTED` · propozycja do akceptacji projektu i roadmapy. Decyzje historyczne zachowują swój zakres. |
| Cykl / środowisko | `C01` · Development · kontynuacja otwartego pilota |
| Karta | `Canon/proposals/bsdc/SG2/BSDC-20261201-SG2-PRICE-CHANGE-INDEX.md` |
| Ostatni zapis przed v0.2 | [v0.1 · 16197609](https://github.com/profitia/SG-dev/blob/16197609c5643224826d390de507113210b8f80a/Canon/proposals/bsdc/SG2/BSDC-20261201-SG2-PRICE-CHANGE-INDEX.md) · blob `ed692108962aa907324592993d76eb8e6d3feddd` |

**Gdzie skończyliśmy.** 13.12.2026 Owner rozszerzył mandat przygotowania PCI o jedną nową maszynę z kanonicznym kontenerem SG2. Działa Codespace `55293411`. Potwierdzono przypisanie pliku, rzeczywisty obraz, profil, izolację, natywny dostęp PHR, R0 i prywatność 3672. Przywrócono konfigurację i kontekst PMOS dla SG2. Kontrola runtime i odczyt rejestracji przeszły. Odczyt rynkowy w tej przestrzeni czeka na powiązanie adresu z Identity/E1 i Source. PCI-T01 pozostaje częściowy.

**Następny krok i decyzje.** Owner ocenia deltę projektu oraz roadmapę C01 na dokładnej rewizji i blobie. Odrębne decyzje dotyczą podłączenia docelowego adresu do Source Hub oraz uruchomienia etapu. Publikacja tej propozycji zachowuje otwarte F3. STOP przed wznowieniem funkcjonalnym.

## Cel, odbiorcy i granice

Kupujący zaczyna od zweryfikowanego benchmarku w Finderze, uzupełnia strukturę kategorii, rzeczywistą datę i cenę zakupu, a następnie otrzymuje wyjaśniony wynik dla kwalifikowanych danych. Przy ścisłym odniesieniu może uzyskać modelowaną cenę, a przy wcześniejszym odniesieniu wyłącznie indeks rynku. Zastosowanie, metoda, waluty, jednostki i luki w danych pozostają widoczne. Daną wejściową pozostaje rzeczywista data zakupu, a historia i wagi zachowują oryginalne znaczenie.

Zakres formalizacji obejmuje istniejący konsument PCI, utrzymanie dedykowanego Codespace i prywatnego Preview, odczyt dopuszczonych źródeł oraz odwracalne próby Development w mandacie C03/E7. Przyszłe decyzje produktowe zachowują tę Kartę. Metodologia, API, model danych, uprawnienia, udostępnianie i kontrakty pozostają w istniejących kanonach. Historyczna symulacja PCI i zintegrowany produkt mają odrębne ścieżki oraz dowody.

[Aktywny kanon PCI](../../../v1.0-pci-smart-preparation-and-reference-methodology-business-and-architecture-canon.md) · [Kanon BQL](../../../v1.0-benchmark-qualification-layer-business-and-architecture-canon.md) · [Kontrakt zintegrowanego procesu](../../../../apps/sg-runtime/docs/integrated-buyer-journey-contract.md) · [Historyczny host demonstracyjny](../../../../apps/sg2-price-change-index-demo/README.md).

## Decyzja o środowisku i punkt wznowienia R0

[Runbook Parallel Development](../../../runbooks/parallel-development-workspaces-v1.md) · [profil SG2](../../../adapters/sg2-project-adapter-v1.md) · [manifest](../../../registries/governance-manifest-v2.json) v3.56.0 · [procedura Identity/E1 i Source Hub](../../../runbooks/source-hub-first-party-development-v1.md).

| Element | Stan potwierdzony 13.12.2026 |
| --- | --- |
| Przydział | [PCI — Price Change Index SG2 Development](https://jubilant-disco-v6xx49jjw47724q6.github.dev/) · `jubilant-disco-v6xx49jjw47724q6` · ID `55293411` · `profitia/SG-dev` · tylko PCI. Instancja `55288158` jest niedostępna dla konta `profitia`. Historyczne `sg2-pci-c01-q7wwrj556rrrfxwg7` pozostaje bez zmian. |
| Oryginalny checkout | `/workspaces/SG-dev` · czysty `main` przy utworzeniu na `fa777aceb66dc20366b2642ed79ed2a406fb5434`. Autorytatywny `main` w chwili odtworzenia worktree to `a70bd41962dfbae21a6188082177d9036f56c941`. |
| R0 przygotowania | [main](https://github.com/profitia/SG-dev/commit/c5123f5332e406319cfc241bc20fe45d379c1aa3) `c5123f5332e406319cfc241bc20fe45d379c1aa3` · TREE `d67aed7273ad81b7e061da594c477e88e9f416f0` · blob Karty v0.1 z metryki. [Historia zmian Karty](https://github.com/profitia/SG-dev/commits/main/Canon/proposals/bsdc/SG2/BSDC-20261201-SG2-PRICE-CHANGE-INDEX.md). |
| Izolacja | `/workspaces/pci-native-prep-20261213/sg2` · HEAD `a70bd41962dfbae21a6188082177d9036f56c941` · TREE `c581a76fadf73448619f134a2a68920d05f67352`. Dowody przygotowania pozostają w źródłowych rewizjach i PHR. Odrębny `/workspaces/pci-native-prep-20261213/sg2-phr` na `main`. `apps/pmos/.env.local` ma tryb `0600`. PMOS i lokalny kontekst są odrębne od głównego checkoutu. |
| Konfiguracja | [SG-dev SG2](../../../../.devcontainer/sg2/devcontainer.json) · Debian 12 Bookworm, Node `v24.24.0`, npm `11.21.3`. Potwierdzono pięć zmiennych SG2 na poziomie kontenera i instalację PMOS z generatorami Prisma. Natywny odczyt i próba zapisu PHR przeszły. `--require-config`, `pmos:verify-runtime` i odczyt istniejącego taska przeszły. Użyto ograniczonej roli SG2 dla Development. |
| Zależności | PMOS i klienci Prisma z lockfile w nowym worktree. Zależności i generator produktu uruchamiać według [runbooka](../../../runbooks/parallel-development-workspaces-v1.md) w izolowanym katalogu uruchomieniowym przed odbiorem aplikacji. |
| Prywatny Preview | [Origin 3672](https://jubilant-disco-v6xx49jjw47724q6-3672.app.github.dev/) · `private` w panelu Ports · anonimowy GET zwrócił 302. Ponownie potwierdzić przekierowanie i sesję po wznowieniu. Brak odbioru aplikacji na tym adresie. |
| Dostęp danych | Ważne dopuszczenie Source Hub dla originu `https://jubilant-disco-v6xx49jjw47724q6-3672.app.github.dev` nie zostało ustanowione w tej operacji. Historyczne powiązanie `sg2-pci-codespace-development` dotyczy starego adresu. Właściwi właściciele Identity/E1 i Source weryfikują adres, klucz, odbiorcę, organizację, ważność i zakres przed próbą danych. |
| Koszt i retencja | West Europe, 2 vCPU / 8 GB / 32 GB, płatnik profitia. Utworzono jedną maszynę na podstawie decyzji Ownera. Limit bezczynności 30 min, retencja 30 dni. Kontrolować naliczanie czasu i dysku. Brak danych o kwocie rozliczenia. |

**Start i odtworzenie.** Otworzyć podany Codespace i wskazany worktree, porównać HEAD, status, gałąź, stan PMOS i PHR z ostatnią publikacją. Przy utracie dysku odtworzyć w autoryzowanym środowisku z R0 oraz właściwego zapisu Karty, zachowując cudze zmiany. Odtworzyć profil według runbooka, sprawdzić Git i PHR, wykonać `development-workspace.mjs check --project SG2 --require-config` z właściwego katalogu. Wygasłe prawa pozostawić zamknięte. Przy konflikcie wstrzymać tylko zależną operację i przekazać dowody do Control & Recovery 00.

### Odbiór docelowej instancji 55293411 · 13.12.2026

**DEV_CONTAINER_CONFIGURATION: CORRECTED.** GitHub utworzył nową instancję z jawnym wyborem `.devcontainer/sg2/devcontainer.json`. Faktyczna konfiguracja `read-config.json` potwierdza nazwę SG-dev SG2, ścieżkę i obraz `mcr.microsoft.com/devcontainers/base:bookworm`. Flaga projektu i profil SG2 przeszły kontrolę. Włączenie terminala w zaufanym folderze ograniczono do tej instancji po potwierdzeniu Ownera.

**Dostęp PHR.** Natywne poświadczenie odczytało prywatne repozytorium i poprzedni pakiet PCI przez HTTP 200. Klon PHR oraz `git push --dry-run` przeszły, a ponowny odczyt potwierdził brak zdalnej gałęzi testowej. Odczytany PHR HEAD to `e721c7a16a76c51300aa5b61c3e09f62d44a72b1`, a suma pakietu pierwotnego przygotowania `100810143c1530cfcf022e2d174748e219c16eecbbb782d758062457083d7af6`. Klucz nowego rozliczenia PHR to `SG2:SG2-PCI-DEVCONTAINER-VERIFICATION-20261213`. Poprzednie rozliczenie przygotowania pozostaje zamknięte.

### Weryfikacja poprzedniej instancji 55288158 · 13.12.2026

**Historyczny wynik BLOCKED dla `55288158`.** Wymagany [SG-dev SG2](../../../../.devcontainer/sg2/devcontainer.json) ma blob `13fd5f333e8c3cdab4c193a543275fd597e57ad5`. GitHub uruchomił konfigurację domyślną. Przed weryfikacją i po niej działał **Universal**. Weryfikacja skorygowała ocenę gotowości. Nie przebudowano maszyny.

| Kontrola | Odczyt w Development |
| --- | --- |
| Przypisanie GitHub | `GET /user/codespaces/cuddly-space-chainsaw-7vggq6jjwjrqcprx7` zwrócił `devcontainer_path = null`. Lista dostępnych konfiguracji repozytorium zawiera `.devcontainer/sg2/devcontainer.json`. |
| Faktyczny start | W `/workspaces/.codespaces/.persistedshare/creation.log` o 09:57:58 UTC widnieje `mcr.microsoft.com/devcontainers/universal`. W `shared/read-config.json` pod `/workspaces/.codespaces` widnieje domyślne `.devcontainer/devcontainer.json`. W `shared/merged_devcontainer.json` obraz to `mcr.microsoft.com/vscode/devcontainers/universal:latest`. System to Ubuntu 24.04.5. SG2 wymaga `mcr.microsoft.com/devcontainers/base:bookworm`. |
| Node i środowisko | Node.js `v24.22.2` spełnia wymóg 24. W środowisku kontenera brak pięciu wartości SG2 dla projektu, workspace, wykonawcy, środowiska docelowego i MEMOROS. Wydzielony worktree dostarcza odpowiednio `SpendGuru 2.0`, `SG-dev`, `codespaces`, `development`, `required`. Kontrola `--require-config` i PMOS runtime przeszły. Po wznowieniu port 3672 potwierdzono jako `private`. Anonimowy GET zwrócił 302 do github.dev. |
| Uprawnienia | W sesji natywnej API repozytorium SG-dev zwróciło 200, prywatnego PHR 404. `permissions_check` dla SG2 na main zwrócił `accepted=false`. Brak potwierdzonego natywnego dostępu PHR. Odczyt operatorski potwierdził oryginalny pakiet. Brak podstaw, by przypisać konkretnej osobie odmowę zgody. |
| Zachowanie pracy | Oryginalny task `SG2-BSDC-PCI-NATIVE-PREP-20261213` pozostaje `completed`, a closeout ma stan `CLOSEOUT_COMPLETE`. Potwierdzono identyfikatory SDK, MEMOROS ACK i [oryginalny PHR](https://github.com/profitia/project-history-repository/tree/c8b71976f4822115399b94fb65c106d563a6e887/history/2026/12/13/2026-12-13-09-06-25Z__sg2-sg2-bsdc-pci-native-prep-20261213). Rewizję sprzed weryfikacji zachowuje [PR #1548](https://github.com/profitia/SG-dev/pull/1548). Wpis techniczny weryfikacji `SG2-PCI-DEVCONTAINER-VERIFICATION-20261213` dotyczy wyłącznie dowodu środowiskowego. Nie otwiera etapu. |
| Wpływ | R0, historia, rezerwacja projektu i istniejące powiązania pozostają ważne. Snapshot nadal `NOT_MATERIALIZED`. Brak podstaw do kwalifikacji lub konsumpcji. Weryfikacja działania produktu wymaga prawidłowego środowiska, odrębnego dopuszczenia Source Hub, F3 i mandatu etapu. |

**Zgodny sposób odtworzenia.** GitHub stosuje wybór konfiguracji przy tworzeniu Codespace. Zwykła przebudowa istniejącego Codespace nie nadaje uprawnień do PHR. Przy ponownym odtworzeniu użyć kanonicznego pliku SG2 na aktualnym `main`, zachować autoryzację ograniczoną do `contents:write` do PHR i potwierdzić rzeczywiste parametry na nowej maszynie. Odtworzyć wyłącznie wymagane elementy z Git oraz PMOS/PHR.

## Rezerwacje i kwalifikacja SDK

Obowiązuje [wspólny SDK Core](../ARCHITECTURE/BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT.md) i [odbiór C01](https://github.com/profitia/project-history-repository/blob/0cecc00bb3f604050eb4116242f321a7f0857485/reports/2026/12/10/ARCHITECTURE/BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E5/CLOSEOUT/C01-FORMAL-CLOSEOUT.json) · OPERATIONALLY_READY, O-01–O-06 PASS, CLOSEOUT_COMPLETE. Formalny C02 architektury pozostaje poza zakresem.

| Odczyt Bridge / PMOS | Wartość |
| --- | --- |
| Zadanie przygotowania | `SG2-BSDC-PCI-NATIVE-PREP-20261213` · governance · jedyny cel Git to ta Karta. Rejestracja `cmxlk2p1h0000w2jz39sx1bfx` miała stan `running` podczas kontroli `--require-begin`. |
| Logiczne `profileId` i `reservationId` Karty | `sdk-profile-c6a0ebc76668d6426e3292f8a92dbcdba691b2ea4b3c2cbd65818c0b4442b4eb` |
| `reservationId` zadania przygotowania | `sdk-task-b2dec794363d6cc3b923c37c34c34b040fd2265700f9184802b49c7721603e5c` |
| Odcisk odczytu PMOS | `82fd8cdc449f197eeb5f17b2cda71326757a7ca03494d17dc7677370fef61758` · zgodność potwierdzona przez `assertRegisteredTaskSdkReservation`. |
| Dowód rozliczenia | Klucz PHR `SG2:SG2-BSDC-PCI-NATIVE-PREP-20261213`. Stan `CLOSEOUT_COMPLETE` potwierdzony przez PMOS, MEMOROS ACK i odczyt [commita PHR](https://github.com/profitia/project-history-repository/commit/c8b71976f4822115399b94fb65c106d563a6e887). |

Przed rejestracją sprawdzono 29 powiązanych wpisów PMOS, historię PHR, rejestr Source i wyniki GitHub. Historyczny `C03-E7-1345-PCI` ma własną rezerwację `sdk-task-5673d7772b4b1d252fbd0aecbeba6585861f4ad20288b88c8664f912bb49e956` dla `ARCH-DEV-RELEASE-OPT-20261121`. [#1518](https://github.com/profitia/SG-dev/pull/1518) pozostaje na HOLD, [run 47899772784](https://github.com/profitia/SG-dev/actions/runs/47899772784) anulowano. `SG2:C03-E7-1345-PCI` wygasło 09.12.2026 o 21:00 UTC mimo pola ACTIVE. Te prace pozostają odrębne.

**NOT_MATERIALIZED.** Rezerwacje określają tożsamość. Brak przyjętej dokładnej rewizji v0.2, uruchomionego zadania produktowego z dopuszczonym kandydatem i ważnego Source Admission dla tego zadania. Zmiana Karty nie jest wejściem produktu. Brak BASE/HEAD/TREE snapshotu, `recordSha256`, kwalifikacji hosted i niezależnej weryfikacji. Nie znaleziono stosownego wcześniejszego dowodu Native PCI.

Dla istniejących prac zachować Legacy Continuity. Dla nowego kwalifikowanego zadania przyjęty PDR i jego blob wiążą logiczną rezerwację z osobnym mandatem, rzeczywistym taskiem i rejestracją PMOS. Sprawdzić istniejący wpis przed ponowieniem. Po dopuszczeniu przez GSL skontrolować BASE/HEAD/TREE, pliki, politykę, zakres i ważność. [Development Bridge](../../../../scripts/governance/development-bridge.mjs) z `--require-begin --sdk-candidate <HEAD> --sdk-admission-id <id>` deleguje [materializację](../../../../scripts/governance/task-sdk-provisioning.mjs). Zweryfikować `recordSha256`, kwalifikację hosted i niezależny dowód przed autoryzowaną konsumpcją. Integracja, release i odbiór wymagają własnych podstaw.

## Roadmapa realizacji END-TO-END i rejestr C01

**Cel i granice.** Kupiec w swojej organizacji ma otrzymać wyjaśniony wynik od Findera do PCI, wraz z informacją o podstawie, ograniczeniach i wkładzie składników. Zachowujemy Business DoD v0.1 poniżej. W otwartym C01 proponuje się jeden etap E1 w SG2 Development. Numery E1-T01–03 są odniesieniami do istniejących PCI-T01–03. Nie tworzą nowych rejestracji. Nie zamknięto C01, nie stwierdzono wcześniejszego odbioru końcowego ani freeze AS-BUILT PCI.

| Etap i zadanie | Stan i odpowiedzialność | Zakres, zależność oraz dowód DoD |
| --- | --- | --- |
| Przygotowanie 13.12.2026 | `CZĘŚCIOWY` · SG2 / GSL · środowisko odtworzono, kontener SG2, R0, port i dostęp PHR potwierdzone. Konfiguracja i integralność PMOS potwierdzone na nowej maszynie. Użyto istniejącej rejestracji weryfikacji. F3 i związanie docelowego adresu przez Identity/E1 i Source pozostają otwarte. |
| C01 / E1 · prywatny pilot i odbiór | Pilot `CZĘŚCIOWY` · SG2 Product Governance. Wznowienie E1 `NIE_ROZPOCZĘTY` | Po decyzji F3 i osobnym poleceniu Ownera. Wynik etapu obejmuje wszystkie stosowalne FINAL, dostępne dowody i rozliczenie braków. Full Autopilot w granicach uruchomionego etapu. |
| E1-T01 · PCI-T01 | `CZĘŚCIOWY` · SG Runtime, Identity/E1, Source | Historyczny [Brent ICE](https://github.com/profitia/project-history-repository/commit/249f3a0f4a6fce3cc78d35c2f00adc02de1a8c41) z 01.12. Nowy adres wymaga dopuszczenia. Po wznowieniu sprawdzić prywatny port, legalny odczyt, izolację i odmowę. Zapisać rzeczywiste SHA, źródło, datę, wynik oraz brak zapisu do wspólnej historii. |
| E1-T02 · PCI-T02 | `NIE_ROZPOCZĘTY` · SG Runtime / SG2 PCI | Po T01 porównać stan bazowy z potrzebą użytkownika. Przy potwierdzonej różnicy sprawdzić wyłącznie odwracalną poprawkę w prywatnym Preview. Dowód obejmuje porównanie wyniku, brak regresji i brak wpływu na inne projekty. Przy braku różnicy udokumentować wynik i uzgodnić rozliczenie bez sztucznej zmiany. |
| E1-T03 · PCI-T03 | `NIE_ROZPOCZĘTY` · SG2 / GSL i operator wydania | Po rozliczeniu T02 zweryfikować scenariusze FINAL. Przy zmianie wymagającej integracji potwierdzić właściwy Source, kontrole PR i wynikowego main. Przy wydaniu osobno potwierdzić mandat, zasób, LKG i rollback. Dowód obejmuje rzeczywiste uruchomienie, odbiór kupca, AS-BUILT oraz PMOS, MEMOROS i PHR. |

Oryginalny mandat C03/E7 i wcześniejsze terminy zachowują historyczne granice. Dat niewykonanych operacji i przyszłych taskId nie nadano. W obrębie uruchomionego T01 kontrolę lokalnego stanu i weryfikację powiązań producentów można prowadzić równolegle. T02 i T03 pozostają zależne od poprzedniego wyniku. Nie ma decyzji o uruchomieniu E1, wdrożeniu lub zmianie metodologii.

### Końcowy odbiór etapu i C01

[Scenariusze PCI A01–A18](../../../v1.0-pci-smart-preparation-and-reference-methodology-business-and-architecture-canon.md) i wymagania [BQL](../../../v1.0-benchmark-qualification-layer-business-and-architecture-canon.md) podlegają sprawdzeniu na rzeczywistym zakresie. Poniższe kryteria są otwarte.

| ID | Oczekiwany wynik i dowód |
| --- | --- |
| FINAL-01 | Po wznowieniu kupiec w poprawnej organizacji wybiera zakwalifikowane benchmarki w Finderze, rozumie odmowy i widzi pełną strukturę kategorii. Potwierdzić prywatność, aktualną historię i odmowę poza zakresem. A12, A15, A17. |
| FINAL-02 | Rzeczywista data i cena, suma wag 100%, zgodna podstawa i waluty. Dzień lub dopuszczony zamknięty okres obejmujący zakup pozwala wyjaśnić modelowaną cenę i kontrybucje zgodne z CCI. A01–02, A14, A18. |
| FINAL-03 | Po jawnym potwierdzeniu wcześniejszego okresu kupiec widzi tylko indeks rynku. Przy braku porównania nie pojawia się pozorne 0%. Luki, duplikaty, ponowienie i odmowa nie zmieniają daty zakupu. A03–11, A13, A16. |
| FINAL-04 | Niezależny, odtwarzalny pilot bez wpływu na równoległą pracę. Odbiór na faktycznym hoście z dowodami wersji, testów i decyzji. Przy wydaniu pokazać przyjęty artefakt, uruchomienie, smoke i drogę cofnięcia. |
| FINAL-AS-BUILT | `AS_BUILT_STATUS = PLANNED`. Przy końcowym rozliczeniu opublikować i odczytać jeden kumulatywny `Canon/proposals/bsdc/SG2/BSDC-20261201-SG2-PRICE-CHANGE-INDEX-AS-BUILT.md`. W tej Karcie zapisać wersję, datę freeze, commit, link, wynik, ograniczenia i następne kroki. Zachować wcześniejsze rewizje. |

**Odbiór i utrzymanie.** SG Runtime odpowiada za aplikację, sesję, monitorowanie błędów i ograniczenia dostępu. Platforma odpowiada za historię oraz transport. Dla aktywnego Preview stosować istniejący serwerowy klient Source Hub i odczyt SG2 `/api/benchmark/analytics-series` zgodny z sesją HUMAN, organizacją oraz `knowledge.read/market`. Zapis obserwacji LCC w tej Karcie od przekazania do użycia obejmuje wersję, objaw, wpływ, właściciela, decyzję o korekcie i ponowny odbiór. Potwierdzić aktualną kondycję Findera przed próbą kupca. Sentry i PostHog tylko w uprawnionym środowisku i zakresie. Nie dodano telemetrii.

**Ryzyko i koszt.** Zmiana dokumentacyjna nie zmienia API, danych, UI ani infrastruktury produktu. Dla późniejszego kandydata ponownie ocenić klasę ryzyka, ważność dowodów, licencje i budżet. Użyć tylko niezbędnych kontroli, chronionego PR i zgodnej selektywnej integracji. Czas operacji zewnętrznych i koszt kwalifikacji pozostają `DO_OSZACOWANIA` po ustaleniu realnej delty. W razie regresji dokumentacji wykonać kontrolowany revert własnej zmiany przez PR. Dla produktu obowiązuje potwierdzony LKG danej usługi i odrębna procedura rollbacku.

### Rozliczenie BSDC v1.3

Poniższy zapis aktualizuje ocenę checklisty v1.2 zachowanej w części historycznej. Identyfikatory kryteriów E są niezależne od numerów etapów.

| Kryteria | Stan v0.2 |
| --- | --- |
| A1–A4 | USTALONE · problem, kupiec i owner, sprawdzalny wynik i granice pilota w celu oraz FINAL. |
| B1–B4 | USTALONE · rozszerzenie zintegrowanej ścieżki zachowuje CCI, dane i historię. [Kontrakt](../../../../apps/sg-runtime/docs/integrated-buyer-journey-contract.md) dokumentuje widoczność składników i przejęte komunikaty z #780. Ocenić tylko pozostałą różnicę. Odrębny silnik dublowałby utrzymanie. |
| C1–C3, C5 | USTALONE · Finder, struktura, zakup, BQL, wynik lub odmowa zgodnie z FINAL. Otwarta pozostaje ocena użyteczności przez kupca. |
| C4 | NIE DOTYCZY delty technicznej · produkt SG Runtime oraz historyczna symulacja zachowują odrębne ścieżki. Przy realnej zmianie UI sprawdzić aktualne wzorce MagicPath, stany i responsywność. |
| D1–D3 | USTALONE · drzewo poniżej. Resolver na R0 potwierdził `ALIGNED` dla Karty i planowanego AS-BUILT (SG2-BASE-019), hosta (SG2-BASE-001), UI i demo (SG2-PCI-BASE-001/002). Brak nowej ścieżki produktu. |
| D4–D6 | W TRAKCIE · zatwierdzone zasoby Development, kontrakty, prywatność i recovery określone. Kontener SG2 i natywne uprawnienia PHR potwierdzone. Docelowy origin wymaga potwierdzenia Identity/E1 i Source. Brak zgody na dalsze granty i promocję. |
| E1–E5 | USTALONE W PROPOZYCJI · etap, kolejność, zakres, odpowiedzialność, dowody, warunki przerwania i koszty powyżej. |
| E6 | GOTOWE DO OCENY · jedna roadmapa, trzy zachowane taski, rejestr, DoD etapu i cyklu, FINAL-AS-BUILT oraz LCC. |
| F1–F2 | USTALONE · decyzja z 13.12 dotyczy przygotowania. Zachować historię, [aktywny BSDC](../../../v1.3-business-solution-design-and-canonization-canon.md), routing i istniejące kanony. |
| F3 | OTWARTE · przyjęcie przez Ownera delty projektu i roadmapy z przypięciem dokładnej rewizji, zakresu i daty. |
| F4 | WARUNKOWE · po F3 i osobnej dyspozycji E1 wznowić PCI-T01 od pierwszego niewykonanego kroku. Po rozliczeniu STOP. |

**Otwarte kwestie produktowe.** Czy obecny proces i prezentacja metod odpowiadają potrzebom kupców? Czy po wcześniejszych poprawkach pozostał przypadek z #780? Ewentualny Should Cost w wartościach bezwzględnych pozostaje osobną decyzją poza PCI. Nie zmieniono założeń produktu.

## Historia v0.1 · 01.12.2026

Poniższe ustalenia dokumentują pierwotny zakres i stan pilota. Aktualne przypisanie przestrzeni, stan rezerwacji i wymagane decyzje opisano powyżej.

## Architektura i wykonanie

```text
apps/sg-runtime/components/price-change-index/    konsument produktowy SG Runtime
apps/sg-runtime/lib/cost-analysis/                przygotowanie i walidacja źródeł PCI
packages/sg2-price-change-index-ui/               UI współdzielone przez właściwy host i demonstrację
apps/sg2-price-change-index-demo/                  odrębna demonstracja historyczna
Canon/proposals/bsdc/SG2/                         jedna Karta dla tej funkcjonalności
```

SG Runtime odpowiada za sesję aplikacji, granice organizacji, obsługę odmów i publikację właściwego hosta. Platforma dostarcza kanoniczną historię i transport Source Hub z własnymi uprawnieniami. PCI zachowuje identyfikatory źródeł, odmowy integralności i operatorów samej usługi. Lokalny scenariusz pilota wykorzystuje osobny prywatny port i tożsamość komponentu. Kanoniczny zapis konsekwencji wykonania należy do aktualnego profilu, bez udostępniania poświadczeń.

**Rzeczywisty baseline.** C05 udokumentował PCI w dedykowanym `sg2-pci-c01-q7wwrj556rrrfxwg7`, prywatny Preview 3672, rewizja `71868a389cb3e0d6465328a2a6e34ce0105ec618`. Oryginalny zapis potwierdza historyczny odczyt Brent ICE, izolowane zachowanie po odwołaniu dostępu i zachowanie wejść. Aktualny odczyt należy każdorazowo potwierdzić w danym kontekście. Produktowe wydanie musi mieć bieżący dowód Source, exact SHA, wskazany zasób, potwierdzony rollback i żywy odbiór. Dwa wcześniejsze profile dostępu pozostają odrębne.

[Instrukcja wznowienia](../../../runbooks/parallel-development-workspaces-v1.md) · [Karta i dowody C05](../ARCHITECTURE/arch-parallel-development-20261129.md) · [Dowód PHR](https://github.com/profitia/project-history-repository/commit/249f3a0f4a6fce3cc78d35c2f00adc02de1a8c41).

## Roadmapa, rejestr i Business DoD

| Zakres / task | Mandat i wykonawca | Odbiór i zapis wykonania |
| --- | --- | --- |
| C01 / PCI-T01 · Karta i własne środowisko | SG2, mandat pilota C03/E7 z 01.12.2026, odczyt i następca istniejącego Codespace tylko gdy konieczne | Trwała Karta, dedykowany prywatny port, dokładna rewizja, świeży odczyt na autoryzowanym kontekście. Status: środowisko istnieje, świeży odczyt pozostaje do odbioru. |
| C01 / PCI-T02 · Odwracalna iteracja PCI | SG2 po PCI-T01, ten sam ograniczony mandat. Tylko potwierdzona potrzeba w istniejącym zakresie | Działająca zmiana na prywatnym Preview, porównanie wyniku bazowego, odmowy poza zakresem, brak zapisu do wspólnych danych. Status: otwarty. |
| C01 / PCI-T03 · Kwalifikacja i odbiór | W ramach aktywnego C03 i obowiązującej ścieżki Source oraz zakresu release Development dla faktycznego kandydata | Powtarzalny dowód funkcjonalny oraz ślad CI i decyzji. Przy zmianie wynikowej: kumulatywny AS-BUILT obok tej Karty, odczyt na main i PMOS/PHR według profilu. Status: otwarty. |

Business DoD jest spełniony, gdy dedykowane prywatne Preview jest użyteczne po ponownym uruchomieniu, odczytuje dopuszczone rzeczywiste dane, a niezależna zmiana może być rozwijana i sprawdzana bez dotykania pracy pozostałych projektów. Odbiór PCI zachowuje rozróżnienie między kwalifikacją danych, indeksem rynku i ceną odniesienia. Każde rzeczywiste wydanie wymaga własnych dowodów exact i odbioru. Wstrzymane lub nieprzyjęte historyczne PR-y zachowują swoje stany, w tym [#780](https://github.com/profitia/SG-dev/pull/780).

## Checklista BSDC v1.2

| Kryterium | Status i ustalenie |
| --- | --- |
| A1 | USTALONE · Kupujący potrzebuje wyjaśnionej zmiany kosztu kategorii. |
| A2 | USTALONE · Użytkownicy zakupowi, w ramach swojej organizacji. Właściciel SG2 Product Governance. |
| A3 | USTALONE · Rezultaty i pomiary określa Business DoD powyżej. |
| A4 | USTALONE · Użyteczna analiza bez zmiany historii, zakres decyzji w aktywnym kanonie. |
| B1 | USTALONE · Istnieją produkt SG Runtime, pakiet, demonstracja, kanon i PHR C05. |
| B2 | USTALONE · Dowód historycznego odczytu i bieżący odbiór są osobno. |
| B3 | USTALONE · Wykorzystanie zalegalizowanego Codespace, transportu SG2 i istniejącego repozytorium. |
| B4 | USTALONE · Utrzymanie istniejącego PCI zamiast drugiej implementacji lub dodatkowej usługi. |
| C1 | USTALONE · Finder, struktura, zakup, kwalifikacja, wynik i odmowy. |
| C2 | USTALONE · Walidacje daty, podstawy, wag i braków danych w kanonie PCI. |
| C3 | USTALONE · Zakres bieżący to istniejące PCI oraz pilot C03 Development. |
| C4 | USTALONE · Produkt i odrębny demonstrator według ich istniejącej dokumentacji. |
| C5 | USTALONE · Kryteria użyteczności Preview i odbioru opisano w Business DoD. |
| D1 | USTALONE · SG2 prowadzi PCI, Platforma utrzymuje źródło, GSL prowadzi governance. |
| D2 | W TRAKCIE · Karta jest w kanonicznym katalogu SG2. Dokładne kontrole źródła każdego przyszłego kandydata pozostają po stronie jego wykonawcy. |
| D3 | USTALONE · Istniejące ścieżki i ich rozdzielenie podano powyżej. |
| D4 | USTALONE · Kanon i kontrakt określają metodologię, dane, provenance i granicę konsumenta. |
| D5 | USTALONE · Sesja i kontekst organizacji są odrębne od kwalifikacji danych i dostępu aplikacji. |
| D6 | W TRAKCIE · Istniejący host, oddzielny port, koszty C03 i rollback konkretnego ewentualnego wydania. |
| E1 | USTALONE · Trzy taski ograniczonego C01. |
| E2 | USTALONE · Karta i środowisko, iteracja i odbiór. |
| E3 | USTALONE · SG2, źródła platformowe oraz istniejące mechanizmy dopuszczenia. |
| E4 | USTALONE · Reprezentatywny test i granice odmów plus exact przy wydaniu. |
| E5 | USTALONE · Reuse działającego Codespace, limit i termin C03, krótka walidacja przed pełnym CI. |
| E6 | USTALONE · Kolejność, DoD, odpowiedzialność, rejestr, continuity oraz kumulatywny AS-BUILT są w tej Karcie. |
| F1 | USTALONE · Mandat Ownera oraz decyzje, dowody i ograniczenia C05 wskazano w Karcie. |
| F2 | USTALONE · Obowiązują kanony PCI, BQL, E1 i bieżący routing. |
| F3 | USTALONE · 01.12.2026 Owner dopuścił formalizację istniejącego PCI i niezależny pilot C03, w dotychczasowych granicach. |
| F4 | USTALONE · PCI-T01–03 i istniejąca ścieżka continuity. Kolejne wyniki aktualizują tę samą Kartę. |

Historyczny zakres pozostaje dostępny z wcześniejszymi odbiorami i identyfikatorami. Każdy kolejny rozwój PCI aktualizuje jeden rejestr oraz jeden kumulatywny AS-BUILT, z zachowaniem historii iteracji.
