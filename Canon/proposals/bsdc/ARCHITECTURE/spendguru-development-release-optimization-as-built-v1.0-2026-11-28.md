# SpendGuru — Development & Release Optimization

## Kumulatywny FINAL-AS-BUILT v1.4 · projekt rozliczenia przejścia · 08.12.2026

| Pole | Stan |
| --- | --- |
| Inicjatywa i owner | ARCH-DEV-RELEASE-OPT-20261121, ARCHITECTURE, właściciel biznesowy Profitia. SG2 i SRM odpowiadają za właściwe powierzchnie produktowe i wydania. |
| Zakres | Od strategii i diagnozy C01 do zatrzymania C03/E7 i C04/E8. Wcześniejsze przyjęcia C01 i C02 zachowują własne decyzje, pomiary i freeze. |
| Obserwowana authority | profitia/SG-dev/main 280cf6d7f817871288808a504523a57810a59ec7, TREE 0e0a3a4fa113823f4109cc4953da9df6ee29a599. [Karta v0.9](https://github.com/profitia/SG-dev/blob/280cf6d7f817871288808a504523a57810a59ec7/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization.md) |
| Ramy | Existing Infrastructure First, aktywne Canon i Launcher BSDC v1.3, Agent Execution Canon v3, Universal Project Execution v1.3, Business Outcome Engineering v1.1 oraz Full Autopilot v2.0. Historyczny projekt kanonu optymalizacji pozostaje materiałem referencyjnym w zakresie przyjętych elementów. |
| BUSINESS_OUTCOME | **PARTIAL** dla całej inicjatywy. C01 ograniczony zgodnie z DEC-24, C02 odebrany. C03/E7 i C04/E8 częściowe. SDK-01 Operational Readiness PARTIAL, a reprezentatywny Business DoD pozostaje otwarty. |
| AS_BUILT_STATUS i formalny closeout | **IN_PROGRESS**. Przygotowana jest aktualizacja jednego istniejącego pliku. Wymagane są chroniona publikacja, readback i wpis freeze w PDR. Formalny closeout pozostaje otwarty do spełnienia warunków §6.5–6.6 i decyzji Ownera. |
| Freeze i środowiska | 08.12.2026, etap zatrzymania krok 1/7. Główne środowisko dowodów to Development na GitHub/Codespaces, GitHub Actions, Render i Neon w granicach właścicieli. Bieżące stany usług wymagają odczytu przy ponownych operacjach. [Przyjęty punkt zatrzymania](https://github.com/profitia/project-history-repository/commit/7717e7864dba5406d631ee97559665e334659e93) |
| Przejęcie przez następcę | Projekt przejęcia wybranych obowiązków. Przyjęcie zakresu, rejestracja i trwałe powiązanie publikacji pozostają do potwierdzenia. |

### Aktualny stan, od problemu do użycia

Problemem bazowym był koszt oczekiwania od ukończenia zadania do prywatnego Development i jego rzeczywistego odbioru. Obejmuje konfigurację dostępu, osobne dopuszczenia Source, powielanie pełnego CI, oczekiwanie na dowody zależnych projektów oraz przełączanie wersji w trakcie release. Odbiorcy to liderzy techniczni i wykonawcy równoległych projektów SpendGuru, właściciel biznesowy, operatorzy Development i weryfikatorzy. Baseline AS-IS z 24.10–21.11.2026 obejmuje 54 potwierdzone przypadki SG2 i 61 SRM. Mediany od gotowości do Development wynosiły odpowiednio 1 h 06 min i 27 min, p90 9 h 40 min i 10 h 09 min. W 126/169 PR-ach zaobserwowano ponowienia na tym samym HEAD, w tym 179 dodatkowych wykonań według świadectwa historycznego. Dokładna metoda i ograniczenia liczenia pozostają w §2.1 w części historycznej.

W C01 ujednolicono dobór mandatu, granicę odpowiedzialności producenta i weryfikatora, zasady pracy w izolowanych checkoutach i ciągłość PMOS/PHR. Zweryfikowano rzeczywistą ścieżkę na #1319 oraz narrow exact Source i kwalifikację w C01/E4. Dashboard Development otrzymał wcześniejszy build/start, weryfikację tożsamości buildu i właściwe smoke. DEC-24 przywróciła normalny chroniony development oraz świadomie ograniczyła odbiór. Warunkowy adapter R2/R3/R4 zachował lokalny dowód 23/23, a wąski R1 przyjęty zakres dowodowy i przypadki #1339/#1345. Powszechne wdrożenie adaptera i trwałe auto-merge pozostają otwarte. [DEC-24](https://github.com/profitia/project-history-repository/commit/d85627a33f6ab1827b67ca9fea329e86774236ec)

W C02/E6 przyjęto Platform CI dla ARCHITECTURE, SG2 i SRM, osobne rozpoczynanie SRM oraz usprawnienia odczytu historycznego grafu i agregacji. Chronione #1371, #1374 i #1378 zachowały właściwe pokrycie i native proof. Wyniki C02 i High Impact CI odnoszą się do osobnych, wcześniejszych porównywalnych prób. C03 odebrał techniczną integrację koordynatora i kwalifikację exact, później przyjęto SDK-01 jako podstawę rozdzielenia grafów tasków. Pełny batch z reprezentatywną równoległością i Business DoD nadal jest otwarty.

**Scenariusz zwykły.** Wykonawca rozpoznaje profil i routing, zapewnia autoryzowany, izolowany checkout, utrwala właściwy PMOS, zamraża dokładny kandydat z jego authority i Source, uruchamia wymaganą kwalifikację, scala przez istniejącą ochronę, a na Development wydaje przy osobnym mandacie i LKG. Użytkownik sprawdza realną funkcję w prywatnym Preview, gdy zakres tego wymaga.

**Scenariusz pilota SDK.** Wspólny Core rekonstruuje z Git dokładny widok taska. Zaufany kwalifikator i niezależny weryfikator wiążą Source, policy, HEAD, TREE, run/attempt i oryginalny snapshot. W drugim przebiegu konsument rekonstruuje zaufane wejście, a natywny worker dokumentuje faktyczne użycie tego samego zestawu. Forecasts i Finder dostarczyły te dowody w odrębnych kontekstach taskowych. Gotowość end-to-end Karta→hosted i reprezentatywne release piątki projektów mają odrębne kryteria.

### Implementacja, kontrakty i routing

| Komponent | Faktyczna funkcja i miejsce | Stan i odpowiedzialność |
| --- | --- | --- |
| Rejestr projektów i preflight | Canon/registries/profitia-projects-v1.json, scripts/governance/project-profile.mjs, governance-preflight.mjs, routing-engine.mjs. Manifest i profil ustalają repozytorium, środowisko, target i reguły PMOS. | Aktywne. Kod w swoich profilach. Normatywny routing GSL. |
| Izolacja i Development Bridge | scripts/governance/development-bridge.mjs, Canon/registries/development-workspaces-v1.json, Canon/runbooks/parallel-development-workspaces-v1.md i istniejące devcontainery architecture, sg2 i srm. Worktrees/Codespaces izolują iteracje. | Aktywna wspólna ścieżka. Techniczny dowód dwóch kontekstów i historycznych Preview. Pięć niezależnych projektów nieodebrane. |
| PMOS i lokalny provisioning | apps/pmos/src/lib/pmos/execution-registration.ts i scripts/governance/task-sdk-provisioning.mjs. Rejestracja PMOS i zgodność całej lokalnej tożsamości poprzedzają materializację tam, gdzie stosowalne. | PMOS / SG2-BASE-006. Potwierdzone deterministyczne rezerwacje i częściowa adopcja E8-T03. Zaufany link do przyjętej PDR i hosted otwarty. |
| Jeden SDK Core i deskryptor | packages/platform-contracts/test/sdk-source-context.mjs, apps/architecture-lab/current-sdk-source.json, scripts/governance/task-sdk-snapshot.mjs. Fizyczny rekord odtwarza się z obiektów Git, z odciskami plików, delta, tree, policy i zachowanymi receipts. | E8-T01 PASS. ARCH-BASE-002 odpowiada za deskryptor. Kanoniczny deskryptor i widok jednej rezerwacji są dwoma poziomami tego samego Core. |
| Source Admission | Canon/registries/controlled-source-admissions-v1.json, scripts/governance/development-execution.mjs i controlled-package-ci.mjs. Zaufany Source wiąże aktora, zakres, ważność, środowisko, task, exact pliki, SHA i mode. | Aktywne w właściwych zakresach. Rejestr GSL / SG2-BASE-019. Admission, kwalifikacja, integracja i release mają osobne granice. |
| Hosted, niezależny weryfikator i konsumpcja | .github/workflows/platform-contracts-ci.yml. Scripts/governance/task-sdk-snapshot-qualification.mjs, task-sdk-product-proof.mjs, task-sdk-product-run-input.mjs, task-sdk-product-runtime.mjs, task-sdk-product-runtime-reader.cjs i task-sdk-reader-coverage.mjs. Niezależny verifier odtwarza widok, a receipt workera wskazuje exact run i dane. | GSL / SG2-BASE-020 dla zaufanej ścieżki. Apps/sg-runtime i apps/dashboard-preview według mapy. Dwa chronione pilotaże, integracja Forecasts. Native Card-to-hosted częściowe. |
| Kompozycja, CI i release | Koordynator #1388/#1391 na zwykłej ścieżce governance, C02 Platform CI, chronione repozytorium i aktualne approval z natywnymi wynikami. Render osobno weryfikuje runtime artefakt i LKG. | Chroniona kompozycja i dodatkowe usprawnienia C01/C02 przyjęte w zakresie ich dowodów. Trwała delegacja P2, pełny compatible batch i pięć iteracji pozostają otwarte. |

E8 nie zmienia produkcyjnej własności danych. Rezerwacja identyfikuje task w repozytorium, środowisku i projekcie. Inicjatywa jest lokalnie powiązana z Card i PMOS, a hosted obecnie odtwarza profil na podstawie zaufanego Source z initiativeId null. Wspólne reservationId potwierdza namespace taska. Wymagana relacja PDR–PMOS–Source dla obu bramek pozostaje niewyegzekwowana end-to-end. Wynik nie dowodzi obejścia dostępu. Zachować istniejące algorytmy i zakres historycznych task-only. Minimalny kierunek uzgadniają GSL SG2-BASE-020 i PMOS SG2-BASE-006, z ARCH-BASE-002 dla deskryptora i SG2-BASE-019 dla normatywnego przyjęcia. [Odbiór właściciela SDK Core](https://github.com/profitia/project-history-repository/commit/9aa773a00ecb78c04a231af9c0e64396fc9e96df)

Własność kodu i danych, prywatne uprawnienia, potwierdzony odbiorca i ważne bindingi ustala się według profilu. Snapshot ma dowodzić grafu wejść, przyjętego authority i faktycznego użycia. Dostęp E1, uprawnienie do danych klienta i mandat release stosują swoje reguły. Udokumentowane odmowy dotyczą zmiany i wygaśnięcia Source, obcego taska, niedopasowania profileId w PMOS, zmienionego dowodu i materialnego konfliktu SDK. Wymagania strict i zero bypass nadal obowiązują.

### Wydania, eksploatacja i recovery

| Dowód | Zapis faktyczny | Granica |
| --- | --- | --- |
| C01 Dashboard Development | #1319 ma funkcjonalny PASS. Wcześniejsza bramka E5-T01 potwierdziła realny build, 143 pliki i smoke 4/4 oraz odmowę zmienionego Build ID. #1339 osiągnął live technicznie, a 1M/1Y pozostało bez odbioru UI. | Są to historyczne rzeczywiste wydania opisane ze SHA i deploy ID w §2, §3.1 i §7 poniżej. W krokach 2–3 runtime nie był ponownie odczytywany. |
| Forecasts #1512 | Przyjęte chronione resulting-main 800546511df73ec07e4b7491a7a7221329259034, TREE 6390bfae5b3dc8195d0180295f67d4a4415df82b, 21 postimages produktu + SDK descriptor i Platform CI 12/12. | Wydanie oraz techniczny i biznesowy odbiór prywatnego 3671 pozostają u Forecasts. Ostatnie R0 potwierdza poprzednie Render LKG Runtime dep-dc88umh5efls73diovhg i Dashboard dep-dc5efhp5efls73f7k1eg. Wydanie #1512 i jego runtime smoke pozostają otwarte. |
| Finder #1520 | Draft c8ecfa654eb94fce346c48a62709d739454b473c, TREE ceb8e7dce8b3fb7dde403b6b0cf9366a9854ab60. Snapshot 1727 i konsumpcja w produkcie. | Chroniony pilot produktowy zakończył się PASS. #1520 pozostaje draftem, a Writer004 i wydanie pozostają w odrębnych zakresach producenta. |
| Recovery Forecasts | Niezależne odtworzenie w pustym magazynie Git z dwóch istniejących pakietów. Pięć exact rewizji, 22 ścieżki integracji, lokalna rekonstrukcja oryginalnego snapshotu 1724 wejść. Zweryfikowano zgodność z oryginalnym workerem, a późniejsza zmiana Source dała odmowę aktualnego użycia dawnego dowodu. | Lokalna próba bez nowego przebiegu hosted. Samodzielny bundle sześciu referencji 976e38f06733abded65e06c238205be8a1a9cfae837da8062b7a892f058ee2c8 został przyjęty w kroku 1 po niezależnym odtworzeniu. |
| P1 #1518 | Draft, dwa zamrożone bloby, lokalny snapshot 1725 wejść i odtworzone R0. [Run 47899772784](https://github.com/profitia/SG-dev/actions/runs/47899772784), w zaakceptowanym odczycie kroku 1 QUEUED, attempt 1, 0 jobów i 0 artefaktów. | Selektywny HOLD providera. Hosted adopcja i odbiór batcha otwarte. Support #5113267, tożsamość i dopuszczenia zachowane przy istniejącym zakresie. |

Właściciel release przed dopuszczonym wdrożeniem sprawdza exact resulting main, wymagane kontrole, aktualne autoryzacje, migracje, bindingi, wskazany artefakt, rzeczywiste LKG i wykonalną procedurę odwrócenia. W razie kolizji lub niezgodnego Source zatrzymuje dotkniętą zależność. R0 służy odzyskaniu referencji, dowodów i pracy. Nowy authority i dopuszczenia podlegają własnej kontroli. Dane i bieżące wdrożenia pozostają poza operacją odtworzenia Git. Operacyjny runbook używa istniejących narzędzi. MagicPath i migracje danych z tytułu dokumentacyjnego zamknięcia mają N/D. Produkcyjny deployment wspólnego SDK poza potwierdzonymi zakresami pozostaje NOT_VERIFIED.

### Wpływ i pomiary

| Zakres | Zaobserwowane wyniki | Co pozostaje do wykazania |
| --- | --- | --- |
| C01, E3/E4/E5 | #1319 commit → live 6 h 35 min 26 s i Ready → merge 51 s. #1339 CI finalnego HEAD → live 53 min 36 s, merge → live 6 min 45 s, dwa okna Ownera na finalnym HEAD. #1345 Ready → check 35 min 46 s, zero technicznych interwencji od Draft do checka, dwa kroki Ownera wcześniej. E5 wcześniejsza odmowa i smoke świadczą o jakości wydania. | Różne punkty startu i końca. Brak porównania pełnego cyklu wydania i brak związku atrybucyjnego z SDK-01. |
| C02 i #1378 | #1374 37 min 56 s Platform CI, 93,15 runner-min porównywalnych jobów. #1378 38 min 54 s i 87,87 runner-min, a ARCHITECTURE 31 min 41 s → 15 min 22 s, SRM 22 min 56 s → 10 min 36 s. 88,87 runner-min z wszystkimi jobami #1378, 2 s kolejki, jeden automatyczny pełny resulting run. Dla #1378 trzy decyzje exact GSL i dwie publikacje workflow przez Ownera. | Cel pełnego CI <15 min nieosiągnięty. Pojedyncze porównywalne pary. Udział zmienności runnerów nierozstrzygnięty. |
| Forecasts #1442 | 60 min 37 s od dispatchu snapshotu do wyniku produktu, 90,18 runner-min dwóch chronionych dispatchów, dwie próby i zero ponowień, 13,20 runner-min odrębnych automatycznych kontroli exact PR. SG2 1408/1408, Finder Monitor 47/47, build i typecheck. | Chroniony produkt PASS i integracja #1512 osobno. Czas i odbiór release 3671 otwarte. Licznik decyzji Ownera całej ścieżki Forecasts bez jednolitej potwierdzonej jednostki. |
| Finder #1520 | 59 min 28 s end-to-end (58 min 50 s praca techniczna, 7 s provider wait, 31 s pomiędzy), 97,20 runner-min, 2 dispatches, 0 ponowień, 13,88 runner-min automatycznych kontroli exact PR. SG2 1409/1409, Startup V2 12/12, historyczny HOLD 17/17, typecheck/build. 17 workerów, 1505 wywołań resolvera. 0 nowych decyzji Ownera w wykonaniu wcześniej umocowanego pilota. | Osobny wynik kwalifikacji i wcześniejszych GSL. Slot Source V2 wymagał dodatkowej kwalifikacji po przesunięciu czasu. Oczekiwanie Ownera i providera odrębne od czasu pilota. |
| Koszty | Finder 167 387 B artefaktów, odrębny pułap 1 USD storage i 100 MiB, 0 USD dodatkowego compute standardowych publicznych runnerów. Faktury storage nie obserwowano. P1 limit 5 USD i rezerwa 1 USD, historyczne 15 USD pozostaje UNKNOWN / NOT RECONCILED. | Suma runner-min i pułap to odrębne miary od rachunku całej inicjatywy. Zbiorczego kosztu, czasu do funkcjonalnego odbioru piątki i liczby unikalnych decyzji całego portfela nie potwierdzono. |

Pozytywne źródła SDK-01: [kwalifikacja Forecasts](https://github.com/profitia/SG-dev/actions/runs/47645289737), [worker Forecasts](https://github.com/profitia/SG-dev/actions/runs/47646666565), [#1512 resulting CI](https://github.com/profitia/SG-dev/actions/runs/47680973984), [kwalifikacja Findera](https://github.com/profitia/SG-dev/actions/runs/48071733252), [worker Findera](https://github.com/profitia/SG-dev/actions/runs/48073554070). Poprzednie odmowy, w tym Finder Monitor 46/47 i #1500, pozostają historycznie widoczne. Source V2 obejmował 52,37 i 52,95 runner-min dwóch etapów exact oraz 79,37 runner-min dla wynikowego Platform/Governance. [Konsolidacja dwóch pilotów i BR](https://github.com/profitia/project-history-repository/commit/a882963c4ffe1b7518aeb080cec2fefdeee97943)

### Punkt wejścia developera i rozliczenie dalszych prac

1. Zacznij od aktualnego main, [AGENTS.md](https://github.com/profitia/SG-dev/blob/main/AGENTS.md), aktywnego manifestu, PDR, profilu właściciela i rzeczywistych exact targets. Odczytaj najnowszą wersję dokumentacji i właściwy freeze. Praca produktowa potrzebuje własnego mandatu.
2. Użyj właściwego izolowanego checkoutu, PMOS i private Preview zgodnie z runbookiem. Dla SDK sprawdź initiative/task w faktycznym PDR/PMOS i zaufanym Source. Przy rozbieżności pozostaw lokalny HOLD. Przy wygaśnięciu materiał dowodowy zachowaj z datą i oryginalnym zakresem. Task-only reuse tylko gdy pełne wiązania nadal obowiązują.
3. Gotową zmianę kwalifikuj po potwierdzeniu dokładnego drzewa, właściwego zakresu i verifiera. Przy konflikcie rozdziel niezależne taski. Przed release potwierdź LKG, skuteczność smoke i niezbędne wiązania. Zmiana historycznego runtime lub danych wymaga odrębnej autoryzacji.
4. Odzysk z R0 rozpocznij od weryfikacji paczki i realnych HEAD/TREE, zachowaj dorobek i opis odmowy. Gdy problem leży we wspólnym mechanizmie, rozwiąż go na czystym lifecycle bez ponownego migrowania historycznych procesów. Aktualna autoryzacja i control policy decydują o ponownym użyciu dowodu.

C03/E7 ma częściowe BR-T01–04 i BP-T01–04. BR-01 i BR-07 pozostają HOLD, pozostałe BR mają częściowe dowody. 0/5 aktualnych prywatnych iteracji w dawnej kohorcie stanowiło przyjęty odczyt. C03/P0 zachowuje zależności wykonawcze, P1 i P2 selektywny HOLD. W E8-T03 potwierdzono nowe idempotentne wejście 1712 i faktyczne widoki 1724/1727. Dowód automatycznego pełnego przejścia od definicji Karty do konsumenta hosted oraz przyjęcie recovery Native pozostają do rozliczenia. E8-T04 zachowuje pomiary i roboczą deltę Karty. Finalna kanonizacja i reprezentatywna współbieżność pozostają otwarte. [Gotowość operacyjna i recovery](https://github.com/profitia/project-history-repository/commit/9294cb7f08c5e6feccba8abbbd4a035f27a520ec)

Szczegółowe dalsze ID, statusy i warunki wznowienia pozostają w PDR i projekcie jego rozliczenia. Przejmowany jest tylko jawnie wskazany zakres nowego celu. SYNC-01 i QUAL-01 poza niezainicjowanym C05/E9 mają odpowiedniki jedynie we właściwych materialnych wymaganiach piątki w nowej roadmapie. DOC-01, AM-48, REL-01, CI-REL-01 oraz P0/P1/P2 mają własne rozliczenie. Produktowe Forecasts 3671, Finder i Oil pozostają przy swoich wykonawcach.

**Nieopublikowany dorobek i ciągłość.** Robocza delta Karty NO MICRO LEGACY, SHA-256 062f88ec547bc2c03e8d38e3cdc46f54bc61d86aa85d15336a9f59598ee61138, lokalne skrypty recovery i pełny pakiet Forecasts są wymienione w checkpointie. #1518 i #1520 pozostają zamrożone. PMOS i PHR obu zakresów mają readback ostatniego checkpointu. Przekazanie następcy to planowana, odrębna decyzja. [Stop, źródła i zachowane artefakty](https://github.com/profitia/project-history-repository/commit/7717e7864dba5406d631ee97559665e334659e93)

### Historia wersji, LCC i granica odbioru

| Wersja | Zakres i data | Zamrożona podstawa |
| --- | --- | --- |
| v1.0 | C01 do 28.11.2026, DEC-24, odebrany ograniczony zakres. | [Niezmienna v1.0](https://github.com/profitia/SG-dev/blob/89d3861d7ea9a09588a9818853d9a066e698f0c2/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md) |
| v1.1 → v1.2 → v1.3 | C02 Quick Win E6, #1374 i #1378, wcześniejsze przyjęte pomiary. Późniejszy datowany wpis C03. | [v1.1](https://github.com/profitia/SG-dev/blob/86e15f6c1797333a6aa162d60590f39c89ce113d/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md) · [v1.2](https://github.com/profitia/SG-dev/blob/640ab126bdd7807c29aa405aaf59024819ce9dac/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md) · [v1.3](https://github.com/profitia/SG-dev/blob/fc300f5554e275a68563d0866f727cc3138c8c75/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md) |
| v1.4 projekt | Kumulatywne rozliczenie C01–C04 do zatrzymania 08.12.2026. Potwierdzony stan techniczny i jednostkowe dowody, PARTIAL na poziomie całej inicjatywy. | [Ostatnie bajty tego samego pliku przy zatrzymaniu](https://github.com/profitia/SG-dev/blob/280cf6d7f817871288808a504523a57810a59ec7/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md). Data i SHA rzeczywistej publikacji v1.4 do readback po właściwej zgodzie. |

Live Check & Correction. Przekazane wcześniej mechanizmy pozostają pod właścicielami eksploatacji właściwych profili na swoich podstawach. Przyjęte dowody i przypadki LKG znajdują się w istniejącym PDR. Reprezentatywna piątka Native i pełny SDK-01 w użytkowaniu mają LCC_STATUS=NOT_STARTED. Aktualizacja istniejącej Karty po readback zapisze zakresy historycznie przekazane i bieżące obowiązki bez nowych praw wykonania.

---

## Zachowane rozliczenia historyczne v1.0–v1.3

## Kumulatywny FINAL-AS-BUILT v1.3 | High Impact CI z 30.11.2026

Wersja v1.3 dokumentuje [High Impact CI](#high-impact-ci--1378). Rewizję po #1374 zachowuje [FINAL-AS-BUILT v1.2](https://github.com/profitia/SG-dev/blob/640ab126bdd7807c29aa405aaf59024819ce9dac/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md).

Datowana [obserwacja C03/E7](#c03e7--obserwacja-techniczna-i-pilot-częściowy-01122026) dokumentuje przyjęte techniczne elementy i częściową próbę. Ostatni pełny odbiór pozostaje zamrożony jako [FINAL-AS-BUILT v1.3](https://github.com/profitia/SG-dev/blob/fc300f5554e275a68563d0866f727cc3138c8c75/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md).

Wersja v1.2 dopisuje [wynik #1374](#uzupełnienie-po-c02--1374). Archiwalny [FINAL-AS-BUILT v1.1](https://github.com/profitia/SG-dev/blob/86e15f6c1797333a6aa162d60590f39c89ce113d/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md) zachowuje odbiór C02.

Wersja v1.1 dopisuje zweryfikowany Quick Win E6 w [sekcji C02](#c02--przyrost-quick-win-e6). Wersję [v1.0, C01 freeze](https://github.com/profitia/SG-dev/blob/89d3861d7ea9a09588a9818853d9a066e698f0c2/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md) zachowuje repozytorium po niezmiennym SHA.

### C01 | Zamrożony stan rozwiązania na 28.11.2026

| Metryka dokumentu | Wartość |
| --- | --- |
| Identyfikator inicjatywy | `ARCH-DEV-RELEASE-OPT-20261121` |
| Właściciel merytoryczny | ARCHITECTURE / Profitia; współwłaściciele wdrożeń SG2 i SRM według routingu |
| Charakter | Dokument referencyjny AS-BUILT / technical handover; **nie jest nowym kanonem normatywnym, mandatem wykonawczym ani nowym backlogiem** |
| Punkt zamrożenia repozytorium | `profitia/SG-dev`, `main` = `7c91623e4710e17e5da075a32ba04a8501a4f0f5` (PR #1346) |
| Decyzja biznesowa | DEC-24 — `CLOSED_IN_ACCEPTED_REDUCED_SCOPE`; development przywrócony pod dotychczasową ochroną |
| Karta nadrzędna | [Karta v0.7, exact revision][CARD] |
| Dokument projektowy | [Projekt kanonu v0.3][CANON]; opis architektury docelowej, **NOT_ACTIVE jako samodzielny dokument** |
| Rejestr zamknięcia | [PHR DEC-24][CLOSEOUT], commit `d85627a33f6ab1827b67ca9fea329e86774236ec` |
| Sugerowana ścieżka publikacji | `Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md`, po potwierdzeniu aktualnego routingu |

> **Najważniejsza zasada interpretacji:** stan AS-BUILT to rzeczywiste wdrożenia, konfiguracja i granice operacyjne w chwili zamknięcia. Rozwiązania prototypowe, jednorazowo dopuszczone i odroczone są opisane osobno. Ten aneks nie aktywuje ich i nie uznaje historycznego dowodu za aktualny mandat.

## 1. Streszczenie biznesowe

Przed rozpoczęciem inicjatywy koszt dostarczenia poprawki w SpendGuru wynikał nie tylko z implementacji i niezbędnych testów, lecz także z koordynowania kilku niezależnych mechanizmów dopuszczania źródła, CI, governance i release. Nawet drobna zmiana prezentacyjna mogła wymagać dodatkowego PR-u polityki, ręcznej synchronizacji producenta dowodu z weryfikatorem, ponownego CI na tym samym źródle i decyzji technicznej Ownera. Etap integracji nie gwarantował sprawnego wydania, a wydanie nie gwarantowało odbioru funkcjonalnego.

Projekt nie miał zmniejszać bezpieczeństwa, lecz odróżnić wymagania rzeczywiście proporcjonalne do ryzyka od nadmiarowej obsługi procesu. Zmieniono wspólny kontrakt pracy agentów, dopracowano przenoszenie i ponowne użycie dowodów, zweryfikowano niezależne taski w worktrees, zbudowano zaufany mechanizm Source/GV-01b, wdrożono elementy automatycznej kwalifikacji GV-02 dla bardzo wąskiego R1 oraz rzeczywisty gate build/start dla Dashboard Development. Na dwóch kolejnych pilotach wykazano techniczną możliwość chronionego merge i wydania oraz autonomicznego uzyskania dowodu bez ingerencji Ownera od Draft do checka.

W toku realizacji pojawiła się granica opłacalności: globalne, trwałe egzekwowanie nowego checka dla wszystkich rodzin zmian wymagało dalszej pracy nad pokryciem dowodów i atomowością ochrony w chwili merge. Dalsze wstrzymywanie rozwoju produktu w celu rozwiązania tego problemu przestało być uzasadnione biznesowo. DEC-24 jawnie ograniczyła zakres odbioru: aktywne usprawnienia pozostają, zwykły chroniony development jest dostępny, a niedokończone elementy nie stanowią globalnej zależności.

Oczekiwany efekt operacyjny to większa przepustowość i płynność: mniej powrotów Ownera do już rozstrzygniętych spraw, mniej powielania dokumentacji i dowodów, izolacja problemów do właściwego projektu oraz lepsze rozpoznanie błędu na etapie build/start. Zmniejszenie czasu całego cyklu nie zostało jeszcze zmierzone na reprezentatywnej populacji po zmianie. Nie należy obiecywać procentowej oszczędności ani utożsamiać wyniku pilota z gwarancją czasu dowolnego wdrożenia.

## 2. AS-IS → AS-BUILT: co zmieniło się dla biznesu

### 2.1 Stan bazowy i sposób pomiaru

Zamrożona diagnoza obejmowała okres 24.10–21.11.2026. Karta v0.7 §2 podaje medianę od gotowości do Development dla SG2 **1 h 6 min** (54 potwierdzone przypadki), p90 **9 h 40 min**, a dla SRM **27 min** (61 przypadków), p90 **10 h 9 min**. Od merge do Development mediana wynosiła odpowiednio **36 min** i **20 min**, p90 **9 h 40 min** i **9 h 47 min**. W 126/169 PR-ach odnotowano ponowienia CI na tym samym HEAD; 179 dodatkowych wykonań to 174 próby i 5 dodatkowych run IDs. Dla 19 źródłowych PR-ów potwierdzono co najmniej 23 powiązane PR-y polityki. 47 opisów PR zawierało decyzję lub zgodę Ownera, co nie jest liczbą unikalnych decyzji.

Jednostką porównania w AS-IS była gotowość określona jako najpóźniejszy z dostępnych sygnałów otwarcia PR-u, końcowego commita i Ready; koniec to pierwsze potwierdzone skuteczne wydanie właściwej usługi. Odbiór funkcjonalny jest osobnym zdarzeniem. Ponowienia obejmują wszystkie przyczyny, także uzasadnione; nie są automatycznie oszczędnością do odzyskania. Przypadek #730 (CSS) miał 15 min 5 s od otwarcia do live i 1 min 48 s merge→live, ale weryfikator wystartował przed dostarczeniem dowodu. #1081/#1082 (ikona i graf dopuszczenia) wymagał dodatkowej polityki, rzeczywistych napraw i ponowień; od Ready do pierwszego live minęło ok. 2 h 10 min. Szczegóły i przyczyny są w [Karcie §8.1][CARD].

Źródłem liczb jest Karta v0.7 przywołująca zamrożony [ASIS-REF-01][ASIS] (SHA-256 `5ee32757fe85896ab14089bd936f41a8c0fd283db67b672a60d8427a49e40683`). Bezpośredni ponowny odczyt tego prywatnego pliku podczas sporządzania aneksu zwrócił 404; nie deklaruje się ponownego przeliczenia jego sumy ani niezależnej rekonstrukcji populacji.

### 2.2 Zmiana sposobu pracy

| Obszar | Przed | Stan po DEC-24 | Korzyść i granica |
| --- | --- | --- | --- |
| Mandat Ownera | Powtórne wyjaśnianie zakresu, powielane checklisty i zgody | Ważny mandat jest używany w kolejnych krokach; odróżniono kontroler, warunek mandatu, zależność i rekomendację | Mniej przerwań pracy; chronione operacje nadal wymagają właściwego dopuszczenia |
| CI i dowody | Brak exact proof bywał traktowany jak błąd kodu; ryzyko przedwczesnych rerunów | Rozpoznaje się stan oczekiwania i zachowuje wyniki; wąska ścieżka GV-02 automatycznie reaguje na Ready / ukończenie Platform CI | Mniej ręcznej koordynacji w zakwalifikowanym R1; ogólny CI-01 E2 nie jest aktywnym usprawnieniem |
| Source | W części zmian konieczny osobny PR polityki; złożone granice zaufania | Zaimplementowano i scalono obserwacyjne mechanizmy GV-01b; zakwalifikowano wąską ścieżkę exact R1 | Gotowe elementy do ponownego użycia; nie zniesiono zwykłego dopuszczenia Source dla wszystkich zmian |
| Merge | Ręczna koordynacja i osobne decyzje | Chroniony merge przez odrębną App zademonstrowany w pilotach; w codziennej pracy zwykły chroniony PR | Wykonalność techniczna potwierdzona, lecz trwały auto-merge nie jest aktywny |
| Release | Koszt ponownego buildu/uruchomienia i późnego wykrywania błędu; różne zależności usług | Dashboard Development sprawdza realny build i jego tożsamość przy starcie; release nadal osobno kwalifikowany | Wcześniejsze wykrywanie błędów, mniej ryzyka niezgodnego artefaktu; brak ogólnej automatyzacji wszystkich usług |
| Równoległość | Ryzyko kolizji checkoutów, dowodów i globalnych blokad | Zweryfikowane izolowane worktrees/PMOS/PHR; stop dotyczy konkretnej zależnej operacji | Praca nad SG2, SRM i ARCHITECTURE może trwać równolegle; rzeczywiste kolizje wymagają rozstrzygnięcia |
| Ciągłość pracy | Wiedza rozproszona po rozmowach i lokalnych pakietach | Wspólna mapa identyfikatorów PR, SHA, artefaktów, deploymentów i rejestrów; decyzja DEC-24 w PHR | Szybsze wznowienie i mniej ponownego odkrywania stanu; snapshoty pozostają niezmienne |

### 2.3 Zmierzone rezultaty, nie prognozy

| Próba | Zaobserwowany wynik | Interpretacja |
| --- | --- | --- |
| E3 [#1319][PR1319] | Commit naprawy→live 6 h 35 min 26 s; Ready→merge 51 s; merge→live 5 h 1 min 54 s; producent SG2 4 h 35 min 10 s | Pozytywny odbiór funkcjonalny; koszt dodatkowych PR-ów #1320/#1322 i decyzji Source/release pozostał |
| E4 [#1337][PR1337] | Około 5 h 06 min do live; chroniony merge i seal/start PASS | Odbiór UI zależny od Runtime; zachowane odmowy starej ścieżki |
| E4 [#1339][PR1339] | Otwarcie→live 41 h 44 min 17 s; pierwszy CI finalnego HEAD→live 53 min 36 s; pierwsze Ready finalnego HEAD→merge 19 min 15 s; udane recovery Ready→merge 1 min 51 s; merge→live 6 min 45 s; trigger Render→live 2 min 1 s | Dowód technicznego merge i release, ale nie autonomii całej operacji; dwa okna Ownera na finalnym HEAD i wcześniejsze czynności; UI nieodebrane |
| E4 [#1345][PR1345] | Ready→check 35 min 46 s; do zakończenia Platform CI 33 min 35 s; dalsza kwalifikacja 2 min 11 s; od Draft do checka 0 technicznych interwencji Ownera; bez ręcznych dispatchów i ponowień | Dowód autonomii kwalifikacji R1. Dwa przygotowawcze kroki Ownera przed Draft; brak merge i release |
| E5 [#1326][PR1326] | Wydanie z seal/verify, identyczny odcisk 143 plików, smoke 4/4; negatywna próba zmienionego Build ID i odbiór UI PASS | Zmniejszenie ryzyka późnego wykrycia uszkodzonego buildu; nie jest pomiarem oszczędności dla wszystkich usług |

Te odcinki mają różne punkty początkowe i końcowe. Nie należy dzielić 5 h 1 min 54 s przez 6 min 45 s i przedstawiać wyniku jako ogólnego przyspieszenia platformy. Prawie 94% czasu #1345 pochłonęło oczekiwanie na Platform CI, dlatego dalsze skrócenie samego weryfikatora nie rozwiązałoby większości czasu tej próby. Miara docelowa pozostaje: od gotowej implementacji do faktycznie działającego i funkcjonalnie odebranego Development, z rozbiciem na przyczyny opóźnień, liczbę decyzji i usługi. Używać realnych zdarzeń, a medianę/p90 raportować dopiero dla porównywalnej populacji.

## 3. Architektura AS-BUILT: trzy odrębne poziomy

Rozwiązanie nie jest nową aplikacją ani osobną bazą. Wykorzystuje istniejące repozytorium, rejestry, GitHub Actions, GitHub Apps, Render i PMOS/PHR. Rozdziela autoryzację i dowód źródła, integrację oraz wydanie. Odbiór użytkownika następuje po release i nie jest tożsamy z jego statusem technicznym.

```mermaid
flowchart TD
    A[Mandat i routing projektu] --> B[PMOS / preflight, jeśli wymagane]
    B --> C[PR na aktualnej bazie]
    C --> D[Baseline: dokładna kompozycja Git]
    D --> E[Source i wymagane kontrole projektu]
    E --> F[Zwykły chroniony merge]
    F --> G[Kontrole wynikowego main]
    G --> H[Osobna kwalifikacja wydania względem LKG]
    H --> I[Render Dashboard: build i seal]
    I --> J[Verify przed startem]
    J --> K[Odbiór funkcjonalny]
    C -. wyłącznie wąski R1 .-> L[Koordynator + dowód R1]
    D -. baseline .-> L
    E -. dowód Dashboard .-> L
    L --> M[Chroniony v5 verify / admission]
    M --> N[Check App 5937392: dowód pomocniczy]
    N -. nie zastępuje zwykłych bramek .-> E
```

Na dzień zamrożenia `sgdev-gv02-pr-baseline` jest wspólnym wymaganym checkiem. `sgdev-gv02-adequate-evidence` jest dowodem pomocniczym dla określonego R1; **nie jest globalnym obowiązkowym checkiem i nie włącza samoczynnie merge.** Ścieżka strzałek przerywanych jest warunkowa, a graf nie daje dodatkowych uprawnień. Pozostałe testy, dopuszczenia i kontrakty właściwe dla zmiany zachowują moc, nawet jeżeli ich check nie znajduje się na liście jednego wspólnego rulesetu.

### 3.1 Stan wdrożenia według strumieni

| Strumień | Status na 28.11.2026 | Gdzie szukać |
| --- | --- | --- |
| E1 QW-01–04 | ACTIVE / OWNER_ACCEPTED | Karta §8.1–8.4, PR #1273, Universal v1.2 |
| E2-T04 QW-05 | ZWERYFIKOWANY TECHNICZNIE | Karta §8.6, izolowane worktrees i PHR A/B |
| E2-T01 | Przygotowany technicznie | Karta §8.5–8.6 |
| E2-T02/T03 | DEFERRED / PARTIAL | #1277 Draft/HOLD; bez integracji nowego oczekiwania w pełnym CI |
| E3 | OWNER_ACCEPTED, funkcjonalny PASS | #1319, Dashboard Development |
| E4-T01 i T02 GV-01b | Projekt przyjęty, exact kod scalony i obserwacja PASS | #1325; moduły `source-admission` |
| E4-T03 GV-02 v5 | Kod na `main`, chroniony host, tryb dowodowy przyjęty | #1340/#1342, frozen v5, #1345 |
| E4 auto-merge | PILOT PROVEN, trwała aktywacja HOLD | #1337/#1339; osobna App i okna Ownera |
| Adapter pełnych dowodów | LOCAL QUALIFIED / NOT DEPLOYED | Archiwalny pakiet adaptera; platformowy publikator niedokończony |
| E5-T01 | ACTIVE, Dashboard Development | #1326; `verify-built-release.mjs` i konfiguracja Render |
| E5-T02–04 | CONDITIONAL / NOT IMPLEMENTED W TYM PROJEKCIE | Karta: deduplikacja suite, sprzężenia release i wielousługowe wydania |

## 4. E1 — kontrakt pracy i ciągłość

### 4.1 Zmiana instrukcyjna Universal v1.2

W [PR #1273][PR1273] przyjęto minimalną deltę `docs/agent-instructions/profitia-universal-project-execution-v1.2.md`. W §11 doprecyzowano reakcję na brak dowodu exact SHA: zachować oryginalny wynik, ustalić, czy właściwy producent nadal pracuje, i dopiero po gotowości wykonać dopuszczone wznowienie weryfikacji. Błąd testu, awaria infrastruktury, Source i brak autoryzacji pozostają różnymi przyczynami. Aneks A zastępuje powtórzone 11 punktów dwoma akapitami odsyłającymi do obowiązujących sekcji, wymagając ponownego użycia ważnego mandatu i odświeżenia dowodów po zmianie wejść.

Nie usunięto żadnego mechanizmu bezpieczeństwa. Usunięto powtórzenie instrukcji i możliwość interpretowania rekomendacji jako nowego GO. W aktualnym kodzie [Universal v1.2][UNIVERSAL] istotne miejsca to linie 259 i 330–334. BOE, Full Autopilot i aktywny Canon pozostają odrębnymi, obowiązującymi źródłami. Autopilot nie przyznaje dodatkowych praw.

### 4.2 Kontrakt dowodowy i punkt wznowienia

| Encja | Minimalne powiązanie przy wznowieniu |
| --- | --- |
| Mandat i PMOS | `projectKey`, `taskId`, środowisko, host conversation, zakres, termin i exact SHA, jeżeli wymagany |
| Source | repozytorium, PR, aktualny trusted main, HEAD, merge base, komplet ścieżek/trybów/blobów/ownerów |
| CI | workflow ID i blob, run/attempt, oryginalny artifact ID i digest, `candidateSha/controlSha`, obowiązująca polityka |
| Integracja | test-merge, rodzice i tree; po merge rzeczywisty SHA i readback |
| Release | docelowa usługa, SHA, deploy ID, LKG, warunki wydania, runtime i odbiór |
| PMOS/PHR | identyfikatory zadania, rejestracji, artefaktu i publikacji oraz potwierdzony commit/bundle; przy recovery zachować historię |

Przy przejęciu zadania nie rozpoczyna się całego procesu od nowa. Odczytuje się aktualny stan, wskazuje pierwszą brakującą czynność i wykonuje ją w ważnym zakresie. Dowód może być powtórnie użyty tylko po potwierdzeniu stosowalności do wszystkich istotnych wejść i właściwej authority. Jeżeli wejścia zmieniły się materialnie, odświeża się dowody zależne od zmiany, nie automatycznie wszystkie historyczne kontrole.

### 4.3 Izolacja równoległych prac — E2-T04

Zweryfikowano dwa jednocześnie działające zadania w jednym Codespace, każde z własnym worktree, branch, mandatem i PMOS/PHR. Dwa rozłączne diffy dały poprawne drzewo integracji, kontrola ownera ścieżki odmówiła obcej zmiany, celowy konflikt Git został rozpoznany, a zamknięcie A nie zakończyło B. Referencje: [PHR A][QW05A], [PHR B][QW05B]. To rezultat operacyjny, nie mechanizm automatycznego merge queue. Nie wolno współdzielić stanu zadania przez reset cudzego checkoutu, podmianę rejestracji lub wymuszone użycie dowodu innego HEAD. Dopuszczalne jest również osobne Codespace dla odrębnego projektu, jeżeli odpowiada aktywnemu profilowi i routingowi.

## 5. E2 — co przygotowano, czego nie wdrożono

Dotychczasowy `Platform contract integration` nadal zawiera ścieżkę zaufanego producenta SG2 (push albo dopuszczony dispatch `validate-sg2`) i niezależnego weryfikatora. Artefakt `sg2-controlled-operation-proof/proof.json` jest związany z dokładnym kandydatem, control SHA i polityką. Własny test operacyjny SRM oraz Architecture contract and lab pozostają oddzielne. Wynik `AUTHORITY_MAIN_VALIDATION` potwierdza daną wersję main, a nie dowolnego PR-a.

Przygotowana zmiana E2-T02 w [#1277][PR1277] miała wprowadzić odczyt stanu właściwego producenta przed niezależną weryfikacją. Historyczny projekt zakłada budżet do 25 minut, odczyt co 15 s i maksymalnie 30 s na widoczność artefaktu w tym budżecie; nie wysyła dispatchu i nie ustanawia nowej autoryzacji. Rozpoznaje dokładny workflow, repo, aktora, numer PR, HEAD i próbę, odmawia przy konflikcie, błędzie, timeout lub niezgodności. Kontrolowane odtworzenia #730 i #1082 wykazały zmianę z dwóch prób na jedną i gotowość producenta odpowiednio po 223 s i 853 s. To symulacje kolejności, nie pomiar pełnego CI po wdrożeniu. Poprawiony YAML przeszedł 14/14 prób i 8/8 regresji; rzeczywiste exact dopuszczenie i dodatni pomiar E2-T03 pozostają otwarte. Frozen HEAD #1277 `58f5e56bbe0289ecaf0cef95c863af558f651b72` nie jest nową authority. Nie wznawiać bez odrębnego mandatu.

Niniejszy aneks nie przenosi logiki E2 na wszystkie workflow. Automatyzacja koordynacji R1 w E4 jest inną, wąską implementacją, której skuteczność potwierdzono w #1345. Odroczenie E2 nie wymaga blokowania zwykłych PR-ów.

## 6. E4 — Source Governance i kwalifikacja R1

### 6.1 Granice ryzyka i zaufania

Ocena ryzyka jest niezależna od wpływu prac na development. R1 to udowodniona prezentacja, R2 zwykła funkcja, R3 współdzielone kontrakty/build/runtime, R4 Identity, dane/tenant, uprawnienia, sekrety, Source i governance. A/B/C określa zakres zatrzymania, a nie bezpieczeństwo kodu. Nieustalony wpływ kieruje na pełną ścieżkę. R1 PR nie oznacza automatycznie R1 release: kwalifikowana jest cała delta od LKG właściwej usługi, wraz z zależnościami i konfiguracją.

[GV-01b, PR #1325][PR1325] scalił cztery pliki `scripts/governance/source-admission/{source,gate,observe,observe.test}.mjs`. Obserwator sprawdza rzeczywistą kompozycję i routing na zaufanej authority oraz oryginalne dowody. Dodatni dual-run i podpisana obserwacja na SG-dev zostały przyjęte dla exact pakietu. Implementacja obserwacyjna nie jest samodzielnym integratorem ani zamiennikiem aktywnego `controlled-package-ci.mjs`.

- [`source.mjs`][SOURCE] (`inspectSource`, `readGitHubSnapshot`, `gitReader`) odczytuje repozytorium, PR, main, merge base, test-merge oraz rzeczywiste zmienione ścieżki, bloby i tryby. Potwierdza repo/owner ID, routing `ALIGNED` i aktualnych ownerów. Wymaga zgodności lokalnego Git z GitHub, rodziców test-merge `[main, head]` oraz zgodności delty integracji z deltą PR. Oblicza SHA-256 kanonicznie uporządkowanego opisu źródła. Chronione ścieżki dają R4; brak pełnego wpływu R1 daje `CONTROLLED`.
- [`gate.mjs`][GATE] definiuje protokół `sg-governance-observation/v1`, podpisy Ed25519 oraz niezależne role owner / producer / verifier. `bindSource` wiąże source, `policyDigest`, `appVersion`, `trustDigest`, operację `SOURCE_R4`. Decyzja Ownera ma exact binding, okno `validFrom/validUntil`, stan active i unused oraz zgodny digest. `produce` podpisuje attestację dopuszczonego przebiegu; `verifyProof` weryfikuje podpis, stan grantu, oryginalny run/bytes i ponowny odczyt źródła. Rozdzielenie tożsamości i odcisków kluczy jest warunkiem, nie tylko konwencją.
- [`observe.mjs`][OBSERVE] pobiera oryginalny run/attempt i ZIP `source-admission-evidence` z `evidence.json`, potwierdza repo, workflow/path, control SHA/branch, aktora, SUCCESS, digest i rozmiar; ponownie odczytuje run i artifact. Odczyt obowiązuje dla zatwierdzonej konfiguracji trust, bez sekretów kandydata. Zwraca `mode: observation, mergeAuthority: false` także przy odmowie. [Oryginalny Source][SOURCEPROOF], [obserwacja podpisana][OBSERVATION].

Wszystkie te mechanizmy działają w granicach właściwego mandatu. Nie przyznają kandydatowi prawa do modyfikowania własnej reguły kwalifikacji. `EXACT_SOURCE_VALIDATION`, `EXACT_PROTECTED_SOURCE_VALIDATION` i inne scope istniejącej polityki rozlicza się zgodnie z aktualnym `controlled-package-ci.mjs` i ledgerem `Canon/registries/controlled-source-admissions-v1.json`; podobna nazwa checka nie jest dowodem równości scope.

### 6.2 GV-02: komponenty i przepływ runtime

Implementacja rozłożona jest między [#1340][PR1340], [#1342][PR1342] oraz wcześniej przyjęte komponenty. Poniższa mapa odnosi się do exact commita zamknięcia; kody i warunki w kolejnych wersjach mogą się zmienić.

| Plik | Odpowiedzialność | Git blob w zamrożonym main |
| --- | --- | --- |
| [`.github/workflows/governance-preflight.yml`][GOVWF] | `gv02-baseline`, `gv02-coordinate`; zwykłe kontrole Governance zależne od ścieżek | `bbf12b5d24873fb95101a701019289d79e805398` |
| [`.github/workflows/platform-contracts-ci.yml`][PLATWF] | Oryginalny dowód Dashboard, pełne ścieżki SG2/SRM, producent `gv02-r1-proof`, chronione `verify/admission/merge` i kontrola wynikowego main | `5402708a1839f5cff0b220924b96bb3c12d39cae` |
| [`scripts/governance/publish-gv02-r1-proof.mjs`][PUBLISHER] | Wąska klasyfikacja semantyczna, koordynacja przebiegów, powiązanie dowodów, zapis proof | `e2980a0514f145d9402ac4fd4e3639da9851c27f` |
| [`scripts/governance/source-admission/gv02-executor.mjs`][EXECUTOR] | Niezależne odczytanie oryginałów, check App, warunkowy chroniony merge i readback | `ac77360666141b598772a97d1a6ac36b7f72a5d5` |
| [`scripts/governance/controlled-package-ci.mjs`][CONTROL] | Obowiązująca pełna polityka dopuszczenia i walidacji; niezależna od przyjęcia pomocniczego dowodu R1 | Odczytać bieżący blob przy wznowieniu |

**Krok 1: baseline.** Workflow Governance (`362561378`) w zdarzeniu `pull_request` potwierdza bieżący ref main, HEAD, test-merge oraz rodziców i tree. Generuje `gv02-pr-baseline.json`, oryginalny artifact `gv02-pr-baseline`. Check `sgdev-gv02-pr-baseline` jest wystawiany przez GitHub Actions App `15368`. Brak kompletnej listy ścieżek nie skraca kontroli Governance. Wartość `base.sha` w metadanych PR nie zawsze jest aktualną podstawą; baseline odczytuje ref main i faktyczny test merge. To kontrola kompozycji, nie samodzielny dowód wszystkich testów ani zgoda biznesowa.

**Krok 2: koordynator.** `gv02-coordinate` działa na zaufanym `main` w `pull_request_target` dla Ready oraz `workflow_run` po zakończeniu `Platform contract integration` dla PR. `coordinate` / `requestR1Proof` / `completeR1Handoff` w publisherze wiążą kandydata i aktualny dowód Dashboard, identyfikują dokładny run i producenta, czekają na jego oryginał, następnie przekazują identyfikator chronionemu executorowi. Produkcja jest `workflow_dispatch` z automatyczną tożsamością `github-actions[bot]` (ID `41898282`); nazwa runu zawiera PR, HEAD i base. Chroniona kwalifikacja nie pobiera i nie wykonuje kodu kandydata z poświadczeniami App.

**Krok 3: klasyfikacja wąskiego R1.** `assertRoutineDelta` wymaga jednego zmodyfikowanego pliku `apps/dashboard-preview/components/raw-data-view/magicpath/CanonChartTimePresets.tsx`, zgodnego ownera i trybu `100644` przed i po. Funkcja `withoutDisplayLabels` uznaje jedynie wartości istniejącego bloku `englishRangeLabels` (klucze 1M, 3M, 6M, 1Y, 3Y, 5Y, All), o ograniczonej postaci tekstu. Po normalizacji bloku reszta pliku musi być identyczna i mieć zaufany shape digest; musi istnieć rzeczywista zmiana. `impactInputsDigest` sprawdza zgodność zależnych wejść osadzenia między base i test-merge. Zmiana logiki, innego pliku, trybu, grafu wpływu albo niejednoznaczna kompozycja nie jest kwalifikowanym R1 tej implementacji. Nie rozszerzać na dowolne UI, CSS, SRM czy nowe komponenty bez kwalifikacji.

**Krok 4: producent.** Workflow `383640662` (`platform-contracts-ci.yml`) publikuje `gv02-r1-proof.json` w `gv02-r1-proof`. Zawiera potwierdzone wyniki Dashboard, osadzenia, typecheck i build, powiązanie oryginalnego `sg2-dashboard-source-proof`, dokładne wejścia oraz deklarację `PRESENTATION_ONLY` popartą kontrolą. Producer pracuje na właściwej kompozycji; przed wydaniem proof ponownie weryfikuje base, HEAD, test-merge i czystość checkoutu kandydata.

**Krok 5: niezależny wykonawca.** `gv02-routine-verify` uruchamia zaufany kod z zamrożonego refu v5. `verify` ponownie odczytuje GitHub, rzeczywisty PR Ready, mergeable i dokładny test merge, weryfikuje bezpośredniego rodzica HEAD jako current main, zaufane bloby workflow i odpowiednią politykę. Oryginalne artefakty są sprawdzane na podstawie run, attempt, job, pochodzenia, zawartości ZIP i digest. Ponownie potwierdzany jest dowód Dashboard oraz wpływ zależności. Dla niejednoznaczności, błędnej kompozycji lub starego dowodu nie ma PASS.

**Krok 6: admission.** Job `gv02-routine-admission` korzysta z Environment `gv02-r1-check-development`, w którym klucz jest oddzielony od kodu kandydata. App `5937392`, instalacja `186141285`, ma wąskie role Checks write / Metadata read. Wystawia `sgdev-gv02-adequate-evidence` na dokładnym HEAD. `external_id` to digest kanonicznego obiektu obejmującego schema, control, binding i dowody. Nie jest to check od producenta, autora PR-a ani App scalającej. Funkcja `assertHeadCheckFallback` wymaga potwierdzonego braku innych statusów/checków na test-merge przed poleganiem na checku HEAD w ścieżce v5. Zgodność semantyki required checks zależy od rzeczywistego commita ocenianego przez GitHub.

**Krok 7: merge (wyłącznie historyczny mechanizm i przyszła możliwość).** Job `gv02-routine-merge` ma osobny Environment `gv02-r1-merge-development`, App `5871947` (instalacja `184592814`). Wymaga m.in. pozytywnego admission, właściwych flag, obu wymaganych checków z przypiętymi App ID, strict i zgodności skutecznych rulesetów. Ponownie odczytuje aktualny HEAD/main/tree, oryginalne runy i niewygasłe artifacts, sprawdza niezależny check. Po merge powstaje `gv02-merge-receipt` i następuje readback rodziców, drzewa, autora scalenia i SHA; wynikowy main ma własną kwalifikację. Mechanizm był użyty w #1339 podczas ograniczonego okna Ownera. **Nie jest obecnie stałą drogą scalenia.**

### 6.3 Schematy i tożsamości kontraktów

Poniższe pola stanowią mapę nawigacyjną, a nie zastępczą definicję do ręcznego generowania dowodu. Jedynym źródłem pełnej walidacji jest exact kod.

| Kontrakt | Kluczowe pola / binding | Konsument |
| --- | --- | --- |
| `gv02-pr-baseline.json` | `repositoryId`, `pr`, `base`, `head`, `testMerge`, `tree`, `run`, `attempt` | producer/executor, wspólny baseline |
| `sg2-dashboard-source-proof` | `dashboard-source-proof.json`, powiązanie exact HEAD, run i rezultaty Dashboard/embedded/typecheck/build | publisher + executor |
| `sg-gv-02/executor/v2` | `producer: {workflowId, path, blob, job}` | przypięta polityka executora |
| `sg-gv-02/r1-evidence/v2` | `run`, `attempt`, `binding: {repository, pr, main, head, tree, sourceDigest, policyDigest}`, `scope`, `complete`, `protectedInputsUnchanged`, `inputsDigest`, `dashboard`, `checks` | niezależny verifier |
| `sg-gv-02/head-admission/v1` | kanoniczne `{schema, control, binding, evidence}`, SHA-256 jako `external_id` | dopasowanie rzeczywistego check run |
| `sg-gv-02/merge-receipt/v1` | dokładna kompozycja, dowody i admission, merge App, wynik `MERGED`, resulting SHA | resulting-main verifier |
| `sg-gv-01b-observation/v1` / `sg-governance-observation/v1` | policy bytes/digest, zaufane role i podpisane envelope, binding dokładnego źródła, oryginalny run i verdict | obserwacja Source R4; bez merge authority |

### 6.4 Konfiguracja zamrożona i stan faktyczny

| Element | Stan / wartość |
| --- | --- |
| Repo / identity | `profitia/SG-dev`, repo ID `1247665550`, owner ID `275643368` |
| `main` | `7c91623e4710e17e5da075a32ba04a8501a4f0f5` |
| Frozen v5 | `governance/gv02-control-v5` → `ea6dcc183325ee5ce2b73abb53060be5c8fa05ef` |
| [Ruleset 28281472][FROZENRULE] | aktywny, ochrona aktualizacji/usunięcia/force push, zero bypass |
| [Ruleset 23304085][RULE] | aktywny, PR obowiązkowy, strict, zero bypass, `sgdev-gv02-pr-baseline` od App 15368 |
| `GV02_ROUTINE_CONTROL_SHA` | oczekiwany frozen SHA v5; host potwierdzony odczytem refu |
| `GV02_ROUTINE_ENABLED` | `true` w potwierdzonym pilocie 3M; Karta utrzymuje tryb dowodowy |
| `GV02_SHADOW_PR` | pusty w pilocie #1345 |
| `GV02_ROUTINE_MERGE_ENABLED` | false/unset w pilocie; automatyczny merge pozostaje HOLD |
| `GV02_ROUTINE_POLICY` | exact polityka producenta wg `expectedR1Settings`, odczytać aktualne ustawienie przed wznowieniem |

Zmiennych administracyjnych i konfiguracji Environment nie odczytano ponownie niezależnie po DEC-24; stan pilota wynika z odczytu Ownera i logów v5. Nie zamraża się wartości sekretów ani kluczy prywatnych. Dokumentacja tożsamości App/instalacji służy identyfikacji uprawnień i przyszłej adaptacji, nie jest poświadczeniem. Chroniona gałąź musi pozostać odrębna od zwykłego źródła kandydata.

### 6.5 Dowody rzeczywistych przebiegów

- #1337: [producent][R1337PROD], [merge][R1337MERGE], [Render][D1337]. Historyczny wynik `UNTRUSTED_EXECUTION` i `CONTROLLED_VALIDATION_REQUIRED_FOR_EXACT_SHA` na starej ścieżce nie został wymazany; odbiór UI był zablokowany przez Runtime.
- #1339: finalny HEAD `956b5e380c61375e0b47e8f2223b3f7166b07e21`, base `6e78652794051709a2e6d763aa0df5eb871df63a`. Pierwszy koordynator [46153787300][R1339ERR] odmówił `ERR_ASSERTION` po dispatchu; [producent 46153815841][R1339PROD] faktycznie ukończył pracę. Użyto artefaktu `15267360122` bez ponownego dispatchu w jednym dopuszczonym oknie recovery. [Executor 46155321933][R1339EXEC], receipt `15267735669`; resulting main `677ace580c307be8d4ea280a22a7ee490af78912`, tree `90b31ff8e5df7cbe69b05fb177a852d76d9d9a24`; [CI main][R1339MAIN] SUCCESS. [Deploy][D1339] live. Odbiór funkcjonalny etykiet 1M/1Y nie nastąpił (komunikat `Full analytics is unavailable for this benchmark.` przed renderem; równoważne wyszukiwanie i samodzielny Dashboard również niedostępne).
- #1345: jednoplikowy diff wartości 3M, HEAD `b4b3c21c71766d529122bbd33e53fbd59f111d96`, base `677ace580c307be8d4ea280a22a7ee490af78912`, test merge `01eee7042e4b756e7762daccffd7da7613ee53dc`, tree `6de75a4207508150889c4d71bf0bd575f46dee26`. [Baseline][R1345BASE] artifact `15271438276` (digest `1246e843e06514cad8e98e01880fac16980f8bcd0fff32a4d9675dec24d80f56`); [Platform CI][R1345PLAT] zachował FAIL SG2 `CONTROLLED_VALIDATION_REQUIRED_FOR_EXACT_SHA`, dowód Dashboard `15271328051` (digest `bebc4f47ab30c759f94138bee2b7ace4c9ecdf85935eec61c9f837cbfabdb3f9`). [Producent][R1345PROD] attempt 1, artifact `15273307341` (digest `dbbf7514ad21b238a54f92330488adc4ab128e72fe237dac22630071fd4c2a11`); [executor][R1345EXEC] attempt 1, `verify` i `admission` SUCCESS, merge SKIPPED. [Check 141055897959][R1345CHECK] od App 5937392, exact HEAD, SUCCESS. W chwili odbioru #1345 pozostał Ready, niescalony i niewydany; po #1346 baza main jest już inna. Historycznego dowodu nie wolno stosować jako automatycznej zgody na nową kompozycję.
- #1333: izolowana próba wykazała HTTP 405 przy próbie merge bez nowego checka mimo zielonego baseline. Regułę izolowaną przywrócono do `disabled`. To dowód odmowy przy braku checka, nie dowód atomowej odmowy po jego wygaśnięciu na wszystkich drogach merge.

## 7. E5-T01 — rzeczywista bramka build/start w Render

### 7.1 Architektura i zakres

W [PR #1326][PR1326] dodano [`apps/dashboard-preview/scripts/verify-built-release.mjs`][BUILDGATE]. Mechanizm jest aktywny **wyłącznie dla SG2 Dashboard Development** (`srv-dapa3ujm8hqs73a9t2og`). Kod sprawdza tożsamość `RENDER_GIT_COMMIT` jako pełnego SHA, `RENDER_SERVICE_ID` i `RENDER_GIT_REPO_SLUG`. Nie należy uruchamiać go w innej usłudze, deklarując fikcyjną tożsamość. Root directory `apps/dashboard-preview`, branch `main`, Auto-Deploy off — odczyt rzeczywistego Render po zamknięciu. Aktywne komendy:

```sh
# Build Command (Render)
npm install && npm run build && node scripts/verify-built-release.mjs seal

# Start Command (Render)
node scripts/verify-built-release.mjs verify && exec node node_modules/next/dist/bin/next start --hostname 0.0.0.0 --port "${PORT:-3002}"
```

`seal` oblicza deterministyczny SHA-256 listy ścieżek i hashy regularnych plików w `.next` (wyłączone na najwyższym poziomie: `cache`, `trace`, własne pokwitowanie). Wymaga `BUILD_ID`, plików server build i odczytu `package-lock.json`. Następnie uruchamia rzeczywisty produkcyjny `next start` na losowym wolnym porcie loopback, z ograniczoną konfiguracją środowiska bez poświadczeń aplikacji. Odmawia, jeśli występują lokalne pliki `.env`, `.env.production`, `.env.local` albo `.env.production.local` w tym teście. Sprawdza cztery trasy `/en`, `/pl`, `/api/records`, `/api/series`. Oczekiwane są bezpieczne odpowiedzi HTTP 503 w tym izolowanym teście, `Cache-Control: private, no-store`, `Vary` obejmujące cookie i authorization, brak Location. Te 503 nie oznaczają awarii rzeczywistego Runtime — stanowią sprawdzenie fail-closed bez poświadczeń. Po smoke porównuje snapshot, zapisuje `.next/sg2-release-build.json` z flagą wyłącznego utworzenia i kończy izolowany proces Next.

`verify` ponownie odczytuje i przelicza dokładnie ten sam artefakt przed startem procesu przyjmującego ruch. Pokwitowanie o schemacie `sg2-dashboard-release-build/v1` zawiera `source`, `service`, `artifactSha256`, `files`, `buildIdSha256`, `lockfileSha256`, `smoke: PASS`, `routes: 4`. Główne sygnały: `SG2_RELEASE_BUILD_SEALED`, `SG2_RELEASE_BUILD_VERIFIED`, `SG2_RELEASE_BUILD_REJECTED`; niezgodność receipt/snapshot daje `ARTIFACT_HANDOFF_MISMATCH`, brak pliku `BUILD_INPUT_MISSING`, a proces kończy się z kodem błędu. Dzięki `&&` Render nie uruchamia właściwego Next po odmowie verify.

### 7.2 Dowód i operacje wydaniowe

Pierwszy przyjęty release E5 użył SHA `97b66d13f5db23c6db700ff65992b002fed846fc` o drzewie identycznym ze scalonym `b55cd1d70a35d1243ffd6c6e050256829a67f00b`. [Deploy E5][D1326] i [PHR E5][PHRE5] dokumentują 143 pliki, zgodny digest `19fa7794c75ed949ad5413907021740749779923a2831092edc41d14c195c4d8`, smoke i odmowę po uszkodzeniu Build ID. Liczba 143 jest wynikiem konkretnego buildu, nie stałą wymaganej liczby plików. W chwili zamrożenia Render wskazał [#1339][D1339] jako live (`677ace58…`, 28.11 o 15:42:08 CET). `main` zawiera już późniejsze rozliczenie #1346; **main SHA i deployed SHA nie muszą być identyczne**. Poprzedni #1337 i E5 release mają status deactivated w odczycie po #1339; status historyczny sam nie gwarantuje możliwości rollbacku w przyszłości.

Developer przygotowujący kolejne wydanie odczytuje docelową usługę, aktualny deploy, całą deltę od LKG, konfigurację oraz wymagane dopuszczenie dokładnego SHA. Nie wybiera automatycznie najnowszego main ani nie zakłada gotowości Runtime na podstawie PASS Dashboardu. Po wydaniu sprawdza zgodne seal/start, rzeczywisty runtime i reprezentatywny zalogowany scenariusz UI. Przy odmowie zachować log, rozpoznać błąd artefaktu/konfiguracji/źródła, użyć odrębnie dopuszczonego rollbacku zgodnego z LKG. Nie wyłączać bramki tylko w celu uzyskania `live`. Nie wdrażać do SG Runtime, SRM, Staging, Production ani nie zmieniać bindingów Neon na podstawie niniejszego aneksu.

## 8. Świadomie pozostawiony backlog i zasady przyszłego wznowienia

### 8.1 Adapter istniejących dowodów R2/R3/R4 — kwalifikacja lokalna, nie wdrożenie

Przygotowany moduł `scripts/governance/source-admission/gv02-existing-evidence.mjs` i test o tej samej nazwie z `.test.mjs` są w archiwum `E4-T03-GV02-final-owner-execution.zip`, **nie w aktywnym runtime v5**. `obligations` wyznacza stosowne obowiązki na podstawie rzeczywistej delty, `nativeReader` sprawdza natywne przebiegi i oryginalne artefakty, a `qualifyExistingEvidence` zwraca `ISOLATED_EVIDENCE_VERIFIED` oraz **propozycję** checka. Werdykt obejmuje composition, sourceDigest, controlDigest, adapterDigest, dowody i `validUntil` wyznaczone jako najwcześniejsza istotna ważność; `externalId` powstaje z `sg-gv-02/existing-evidence/v1`. `existingDispatch` odczytuje pasujący, autentyczny istniejący run po niepewnym dispatchu, nie wysyła kolejnego. Brak wydawcy rzeczywistego checka dla tego adaptera jest istotną granicą.

Pakiet zawiera 23/23 pozytywne wyniki prób jednostkowych (w tym odmowa dla dowodu wygasłego w trakcie odczytu, innego App, brakującego baseline, zmienionego workflow, niezgodnego tree, zastąpionego attempt i wieloznacznego dispatchu) oraz 6/6 prób lokalnego planu rollbacku. Odczytano wszystkie 18 definicji workflow w ówczesnej bazie: 17 reaguje na PR, cztery mają w adapterze nazwane podzbiory (`governance-preflight`, `platform-contracts-ci`, `identity-runtime-ci`, `srm-ci`). Przykładowa delta współdzielonego SDK uruchamia siedem workflow i nie jest pokryta; nie wszystkie triggery są obowiązkowymi dowodami dopuszczenia. Historyczne trzy pełne proofy SG2 wiążą wcześniejszą authority i nie dowodzą aktualnego PR. Historyczny dokumentacyjny #1290 miał Governance PASS bez oryginału baseline. Kontrolowane przypadki pozytywne dokumentacji i Identity nie zastępują rzeczywistego wystawienia checka przez App 5937392.

### 8.2 Dlaczego nie włączono globalnego checka i auto-merge

Natywne required checks GitHuba dotyczą wszystkich PR-ów do chronionej gałęzi. Wymaganie globalnie `sgdev-gv02-adequate-evidence` w obecnym zakresie uniemożliwiłoby merge prawidłowych zmian spoza pokrycia. Drugi problem to ważność: GitHub może nadal uznawać wcześniej wystawiony SUCCESS na niezmienionym SHA po wygaśnięciu lub cofnięciu dowodu. Executor v5 odczytuje ponownie run i artifact przed własnym merge, ale samo późniejsze unieważnianie checka przez App nie zapewnia atomowej blokady wyścigu z bezpośrednim merge w UI/API. To konkretna luka przed trwałą aktywacją, nie powód do zatrzymania zwykłej chronionej ścieżki.

Wznowienie adaptera wyłącznie przy realnej potrzebie: w pierwszej kolejności sprawdzić istniejące kwalifikowane dowody danej rodziny i exact kompozycję, dopiero potem dopuścić brakujący fragment publikatora oraz niezależny test rzeczywistej egzekucji. Nie powtarzać zaliczonych testów na niezmienionych wejściach, nie nakładać nowego checka zanim będzie wykazane pokrycie i odmowa w chwili utraty ważności, nie publikować neutral/skipped jako zastępstwa PASS. Oddzielić warunki adaptera, automatycznego merge i release. Nie trzeba wznowić żadnego z tych zadań, żeby normalnie rozwijać produkt.

Rollback ewentualnego przełączenia ma usunąć wyłącznie nowy dodatek po porównaniu świeżego rulesetu z exact snapshotem sprzed zmiany, zachowując baseline, strict i zero bypass. Plan lokalny `ruleset_plan.py` nie wykonuje mutacji, zwraca m.in. `NO_OP` przy baseline-only i odmawia przy nieznanej równoległej zmianie. Na dzień zamrożenia globalny check nie został dodany, więc rollback tej aktywacji nie jest wymagany.

### 8.3 Rejestr odroczeń (odsyłacz do jedynej Karty, nie drugi backlog)

| Pozycja Karty | Punkt wznowienia / kryterium biznesowe |
| --- | --- |
| CI-01 / E2-T02–03 | #1277, ważna kwalifikacja Source, rzeczywisty pozytywny przebieg bez przedwczesnego rerunu i pomiar według DEC-05 |
| GV-02, pełne ścieżki | Dwa lokalne pliki adaptera, exact źródła i testy, autentyczny publikator i adekwatność wymaganych dowodów |
| GV-02, ważność i auto-merge | Skuteczna odmowa na wszystkich dopuszczonych drogach merge po utracie ważności, bez blokowania poprawnych PR; późniejsza osobna decyzja aktywacyjna |
| #1339 UI | Na działającym benchmarku korzystającym z `CanonChartTimePresets` potwierdzić na odpowiednim wydaniu etykiety i rzeczywistą zmianę zakresów 1M/1Y; awaria analityki ma własnego ownera |
| E5-T02–04 | Deduplikacja testów, rozdzielanie zależności release i wydania wielousługowe tylko po rozpoznaniu rzeczywistej potrzeby i korzyści; bez automatycznej autoryzacji |
| Migracja GitHub do organizacji | Odrębny projekt, `NEEDS_ADAPTER`; dostosowanie tożsamości repo/owner, App/instalacji, trust, rulesetów, Environments i Render. Nie jest zadaniem E1–E5 |

## 9. Runbook dla developera: codzienna praca po zamknięciu

### 9.1 Ścieżka standardowa

1. Rozpoznaj potrzebę biznesową, profil SG2/SRM/ARCHITECTURE i dokładne target paths. Z bieżącego main odczytaj `AGENTS.md`, rejestr projektów, manifest oraz aktywne dokumenty danego profilu w zadeklarowanej kolejności. Nie zakładaj, że archiwalna ścieżka lub historyczny profil jest nadal właściwy.
2. Ustal ważny mandat i `TARGET_ENVIRONMENT`. Przejdź manifest i preflight; gdy continuity jest wymagana, wykonaj właściwy `pmos:begin` i preflight `--require-begin`. Nie kopiuj rejestracji innego zadania. Istniejące zadanie wznowić z własnej aktywnej rejestracji; closed task nie otwiera się ponownie dla nowej funkcjonalności.
3. Z aktualnego main utwórz izolowaną gałąź/worktree w granicach mandatu. Wykonaj implementację, adekwatne testy i zwykły PR; nie zmieniaj innych checkoutów. Zachowaj routing i odrębne granice SDK/Source/Identity/tenant.
4. Po Ready potwierdź baseline i właściwe dowody projektu. Wąska zmiana R1 może skorzystać z istniejącej kwalifikacji v5, ale check pomocniczy nie zastępuje obowiązujących kontroli. Jeżeli Source wymaga osobnego dopuszczenia, użyj właściwego kontraktu zamiast przełączać ryzyko.
5. Scal zwykłą chronioną drogą po aktualnym readbacku SHA, mandatu i wymaganych kontroli. Kontrola wynikowego main i kwalifikacja release są osobne. Nie włączaj globalnego auto-merge na podstawie tego dokumentu.
6. Wydaj dokładne dopuszczone SHA na właściwą usługę, z uwzględnieniem LKG i pełnej delty wydania. Dashboard Development korzysta z E5-T01. Sprawdź runtime i działanie funkcjonalne, zamknij własny PMOS/PHR według profilu.

SG2 i SRM nie czekają na odroczone E4/E2. ARCHITECTURE/GSL oraz zmiany wspólne i chronione pozostają pod własnym dopuszczeniem. #1344 utracił wyłącznie koordynacyjny HOLD (DEC-24); własna aktualizacja base, kontrole, decyzje Procurement Insights i warunki E1 pozostają. Nie mylić odblokowania projektu z jego automatyczną zgodą na merge/deploy.

### 9.2 Pierwsza reakcja na typowe blokady

| Objaw | Działanie minimalne | Czego nie robić |
| --- | --- | --- |
| `CONTROLLED_VALIDATION_REQUIRED_FOR_EXACT_SHA` | Odczytaj czy właściwy producent jest uruchomiony, aktualne SHA, wymagany scope i artefakt; gdy gotowy, wznowienie właściwego weryfikatora w dopuszczonym trybie | Nie zakładaj błędu produktu ani nie oznaczaj FAIL jako PASS; nie ponawiaj całego CI bez rozpoznania przyczyny |
| `ERR_ASSERTION` po dispatchu | Najpierw niezależny odczyt faktycznego runu, repo, workflow, actor, branch, exact SHA i attempt; odczytaj istniejący artefakt i executor | Nie wysyłaj w ciemno drugiego dispatchu. W #1339 producent istniał pomimo odmowy koordynatora; przyczyna konkretnej odpowiedzi HTTP nie została jednoznacznie ustalona |
| `R1_PRESENTATION_DELTA_REJECTED`, `R1_EMBEDDED_INPUT_CHANGED`, `DIRECT_CURRENT_MAIN_PARENT_REQUIRED` | Właściwa pełna ścieżka, albo odświeżenie exact kompozycji i ponowne sprawdzenie zależnych dowodów | Nie edytuj predykatu, by wymusić R1, nie przenoś starego checka |
| `ARTIFACT_HANDOFF_MISMATCH` | Odczyt SHA/usługi i receipt oraz logu seal/verify, właściwa naprawa lub dopuszczony rollback | Nie startuj procesu bez verify, nie kopiuj receiptu innego buildu |
| `live` bez działającego widoku | Oddziel techniczny release od funkcjonalnego odbioru; sprawdź zależny runtime i ownera | Nie deklaruj business outcome PASS wyłącznie z CI lub live |
| Problem z PMOS/PHR | Odczytaj pending, rzeczywistą rejestrację, publication commit i bundle, korzystaj z właściwego recovery | Nie nadpisuj immutable snapshotu, nie usuwaj oryginalnych dowodów, nie resetuj obcej rejestracji |

### 9.3 Minimalne odczyty diagnostyczne

Przykłady poniżej są odczytowe, uruchamiane w autoryzowanej sesji. Nie stanowią kompletnego preflightu ani instrukcji aktywacyjnej. Refy historyczne służą do odnalezienia źródła, a nie do przypinania przyszłych PR bez aktualizacji.

```bash
# Lokalny checkout właściwego tasku
 git status --short
 git rev-parse HEAD
 git worktree list

# Bieżąca authority i ochrona (właściwe uprawnienia odczytu)
 gh api repos/profitia/SG-dev/git/ref/heads/main --jq .object.sha
 gh api repos/profitia/SG-dev/rulesets/23304085
 gh api repos/profitia/SG-dev/git/ref/heads/governance/gv02-control-v5 --jq .object.sha

# Dokładny PR i artefakty; podstawić własne identyfikatory
 gh pr view 1345 --repo profitia/SG-dev --json state,isDraft,headRefOid,baseRefOid,mergeStateStatus
 gh run view 46169796002 --repo profitia/SG-dev
 gh api repos/profitia/SG-dev/actions/runs/46169796002/artifacts
```

Nie logować wartości zmiennych wrażliwych, nie eksportować kluczy App ani `.env.local`. Gdy brakuje uprawnień, wykorzystać istniejącą właściwą sesję, a nie rozszerzać token wykonawcy w celu pominięcia gate. Przed zapisem obowiązują aktualny routing, manifest i preflight wynikające z [AGENTS.md][AGENTS], nie ta lista poleceń.

## 10. Zamknięcie historii i przenośność

Karta v0.7 została scalona przez [#1346][PR1346], commit `7c91623e4710e17e5da075a32ba04a8501a4f0f5`, CI wynikowego main [46191987193][CICLOSE] SUCCESS. PHR zawiera pierwotny snapshot z 24.11.2026 (status tamtego etapu `PARTIAL_SUCCESS`) i późniejszy, osobny suplement DEC-24. Nie należy zmieniać starego statusu na SUCCESS, ponieważ reprezentuje wcześniejszy moment historii.

Rejestracja ARCHITECTURE `cmwuzb07z0000rly745wpu88f` i task `ARCH-DEV-RELEASE-OPT-20261121-E4-E5-PLATFORM-QUALIFICATION` mają istniejący artefakt `pmos-task-v2:537811129567d3fdfc419e6c080d171d6540bcef015cc5c6a2166a693ad7002f`. Pierwotny save końcowy odmówił `Immutable flightRecordJson violation`; mechanizm zachował oryginał. Po rozpoznaniu prawdziwej lokalizacji snapshotu wykorzystano recovery opublikowanego zadania z oryginalnym publication commit `3bd9e6301b3e092143cb1fbded1c80c15818c703`. Odrzucona próba została zachowana jako dowód naprawy. Następnie zapisano osobne zdarzenie PMOS DEC-24 `e3a1d5b6-e5c0-4679-856b-68045669116b` i raport PHR w commicie `d85627a33f6ab1827b67ca9fea329e86774236ec`. Terminal Ownera zwrócił `CLOSEOUT_COMPLETE` i pozytywny runtime verify z pustym pending slot i clear lock. [Oryginalny PHR][PHRORIGINAL], [Suplement DEC-24][CLOSEOUT]. Stan samej bazy PMOS nie był ponownie odczytywany w tym aneksie; podstawą jest rzeczywisty log wykonania i opublikowany PHR.

W przyszłej migracji do organizacji GitHub historia commitów nie powinna być traktowana jako automatyczne przeniesienie zaufania. Odczytane moduły zawierają przypięte `repository`, repo/owner ID, App/installation ID i docelową usługę Render. Wymagają jawnej adaptacji konfiguracji, reguł hostów, Environments, praw i identyfikatorów usługi. Zachować dowody historyczne z ich oryginalną tożsamością. Wykorzystać `NFR-GITHUB-PORTABILITY` z Karty §6; migracja nie była realizowana w projekcie optymalizacji.

## 11. Model dalszego doskonalenia: Development First

Zamrożenie jest punktem odniesienia, nie zakazem dalszej pracy. Przyszły developer najpierw prowadzi zadanie produktowe. Gdy realna przeszkoda utrudnia kolejne dostarczenie, rozpoznaje jej przyczynę (mandat, kolejność, Source, CI, release, Runtime), określa obszar wpływu i naprawia najmniejszy niezbędny fragment w ramach właściwego mandatu. Utrwala poprawkę w istniejącym kanonie/kodzie/rejestrze odpowiednio do jej charakteru, tak aby kolejne zadania mogły z niej skorzystać. Nie tworzy nowego globalnego projektu optymalizacyjnego do każdego problemu.

Miarą wartości jest czas i płynność dostarczenia działającego produktu. Jeżeli usprawnienie nie jest konieczne do bieżącego wyniku, pozostaje w istniejącym backlogu. Eskalacja Ownera powinna dotyczyć rzeczywistej decyzji biznesowej, nowej autoryzacji lub chronionej operacji, a nie powtórnej zgody na ten sam ważny mandat. Żadna optymalizacja nie może pomijać rzeczywistych kontroli bezpieczeństwa, własnych ograniczeń projektu ani zamieniać historycznego FAIL w PASS. Stosować **Development First, Minimum Safe Completion, Fix Once / Reuse Everywhere**, z zachowaniem DEC-24 i aktywnych instrukcji.

## 12. Rejestr źródeł, wersji i materiału wznowieniowego

### 12.1 Źródła autorytatywne i zakres sprawdzenia

- Karta v0.7 jest jedynym rejestrem statusów, decyzji i backlogu. [Projekt kanonu v0.3][CANON] opisuje pierwotną wizję; DEC-24 jawnie ogranicza jej wykonanie. Niniejszy dokument opisuje stan faktyczny i nie edytuje aktywnych przepisów.
- Przy przygotowaniu aneksu odczytano pinned Kartę, wybrane moduły Source/GV-02, workflow, Universal i skrypt build/start, aktywne rulesety i frozen ref, Render (konfigurację oraz listę deployów), wskazane metadane GitHub Actions, checki i PHR. Nie uruchamiano nowych CI, deployów ani testów bezpieczeństwa. Wartości historyczne, wyniki lokalne i odbiór UI pochodzą z Karty/dowodów wcześniejszego wykonania; nie wszystkie artefakty ZIP GitHuba pobrano ponownie, a ich ważność z upływem czasu może ulec zmianie.
- Istotne PR-y: [#1273][PR1273] E1, [#1277][PR1277] odroczone E2, [#1319][PR1319] E3, [#1325][PR1325] GV-01b, [#1326][PR1326] E5-T01, [#1337][PR1337] i [#1339][PR1339] techniczne piloty E4, [#1340][PR1340] i [#1342][PR1342] koordynator/host, [#1345][PR1345] kwalifikacja dowodowa, [#1346][PR1346] końcowy odbiór. Równoległe zmiany innych projektów, np. [#1283](https://github.com/profitia/SG-dev/pull/1283) i [#1343](https://github.com/profitia/SG-dev/pull/1343), stanowią kontekst authority; nie są deklarowane w całości jako własne rezultaty niniejszego projektu.

### 12.2 Zachowany pakiet niewdrożonego adaptera

Pakiet źródłowy przekazany przez Ownera: `E4-T03-GV02-final-owner-execution.zip`, SHA-256 `120b9506deebf7b99da1589e8c95abba74050f1db0ed2d80597a2e02c13f23bf`. Integralność ZIP i wszystkie 17 wpisów w `SHA256SUMS` sprawdzono ponownie. Raporty testów 23/23 i 6/6 odczytano, nie uruchamiano testów ponownie. Pakiet jest materiałem historycznym sprzed pilota #1345 i DEC-24; nie stosować jego poleceń aktywacyjnych bez nowego mandatu. Do trwałego odtworzenia implementacji zalecane jest utrwalenie oryginalnych plików adaptera/testów i raportów w istniejącym archiwum PHR, jeżeli nie zostały już tam zapisane; nie kopiować ich do aktywnych ścieżek wykonawczych. Poniższa tabela umożliwia identyfikację exact źródeł.

| Człon ZIP | SHA-256 |
| --- | --- |
| `adapter.patch` | `63b8869285091bb748b9d94c9057987c0572596ad7bb5f6c303d93d40d8b6888` |
| `adapter/scripts/governance/source-admission/gv02-existing-evidence.mjs` | `1bc5e64fb733a19c45d10dee9376734dc1202b0875faa1197a39d5d8740b752e` |
| `adapter/scripts/governance/source-admission/gv02-existing-evidence.test.mjs` | `0b3c14982b27f7e02c303bd2ff5f8c6fd3224e8d36476bb4f0f954c46fe41323` |
| `coverage.json` | `e148cdaf01231ee684ecf550f81cd41fc67f6db876c3542a53e682838217f817` |
| `adapter-test-results.txt` | `4d2c5db8c215fd6441bd7299f2671ec3a40f5ed34748c57d8e98f92e4b3824a9` |
| `ruleset_plan.py` | `ad5011f0145aa123f366b84ae5d01328283b3ce8edc4f9914375f2af3984fddc` |
| `test_ruleset_plan.py` | `7bc27ae27731efeac4c45f54edb16ff3f08d23f04f4cc76896df0e490834b0ca` |
| `ruleset-test-results.txt` | `2e60a3c14cdf8c26fcf04edb243ccb1fa01ca80168fe9c3d3918ae18e575ef4c` |

Historyczna baza adaptera: `677ace580c307be8d4ea280a22a7ee490af78912`, proponowane tree dwóch plików `c03856f5e73941a4538d056834b164c1f04cafc3`. Nie jest to commit wdrożony. Nie potwierdzono trwałej publikacji pakietu w PHR na podstawie samego suplementu DEC-24; suplement zawiera decyzję i backlog, nie cały kod prototypu.

### 12.3 Obsługa dokumentu

Wersja v1.0 zamraża 28.11.2026. Aktualizacje w przyszłości mają być kolejnymi wersjami/aneksami albo jawnie datowanymi uzupełnieniami, bez retroaktywnego zmieniania historii. Niniejszy aneks nie wymaga nowego wpisu aktywnego manifestu governance: jego charakter jest referencyjny. Publikacja powinna nastąpić zwykłą ścieżką dokumentacyjną ARCHITECTURE po potwierdzeniu exact target, routingu, PMOS i preflightu. Nie rozszerzać publikacji o zmiany workflow, rulesetów, sekretów, środowisk i release. Dołączenie odsyłacza do Karty jest opcjonalne, jeśli zwykła ścieżka dokumentacyjna pozwala na taki zakres; nie zmienia DEC-24.

## 13. Obserwacje po zamknięciu projektu — 29.11.2026 | Pierwszy przypadek Development First: publikacja Universal Wrapper v1.3

**Status: POST-CLOSEOUT OBSERVATION / NOT A NEW MANDATE.** Uzupełnienie sporządzono przed pierwszą publikacją niniejszego aneksu. Dotyczy zdarzeń po punkcie zamrożenia z 28.11.2026; nie zmienia stanu AS-BUILT w §1–12, decyzji DEC-24, Karty v0.7 ani statusów odroczonych prac. Nie jest nowym backlogiem, aktywną polityką ani upoważnieniem do zmian. Jest materiałem empirycznym do przyszłego punktowego doskonalenia.

### 13.1 Rzeczywisty przypadek i jego wynik

Celem była publikacja i aktywacja Universal Project Execution Wrapper v1.3 dla SG2, ARCHITECTURE i SRM, z zachowaniem bajtów historycznej v1.2. Przypadek ujawnił dwie odrębne przeszkody: dostęp agenta do własnej ścieżki wykonawczej PMOS/PHR oraz dopuszczenie chronionej zmiany governance i jej zależności testowych.

- [PR #1347](https://github.com/profitia/SG-dev/pull/1347): HEAD `8112e3c6d47e55a323f1d956bd80100dc23d4fac`, merge `cf781cac4373dc67624be269256005dbb91bba20`. Otwarcie 07:27:41, scalenie 07:58:55 CET. Dziewięć plików obejmowało nową wersję instrukcji, manifest, routing/odsyłacze, metadane integralności SDK, mechanizmy historycznego odczytu Calendar/ACG/BSDC i kontroler. Była to zmiana governance (R4), nie zwykły dokument prezentacyjny R1. Natywna odmowa `ARCHITECTURE_PATH_REJECTED` wymagała jednorazowego, niezależnego rozstrzygnięcia GSL zatwierdzonego przez Ownera dla exact pakietu. Zgoda nie zmieniła natywnego FAIL ani nie rozszerzyła się na przyszłe PR-y.
- Na resulting main po #1347 test Calendar porównywał surowy manifest odczytany przez ruchomy `origin/main` z historycznym odciskiem poprzedniej aktywnej wersji. [Rzeczywisty job Architecture](https://github.com/profitia/SG-dev/actions/runs/46235885537/job/141261712561) zakończył się FAIL o 08:09:46 CET. Była to regresja testu ciągłości źródłowej, a nie potwierdzona awaria aplikacji.
- [PR #1348](https://github.com/profitia/SG-dev/pull/1348): HEAD `62642e3f3de91e1e030b7e178d1926051f49bd5c`, merge `52dad4858253b78e9edb343a8f15fa8415f86e4e`. Otwarcie 08:35:35, scalenie 09:00:31 CET. Zmieniono wyłącznie `apps/architecture-lab/test/market-calendar-source.test.mjs` oraz `apps/architecture-lab/current-sdk-source.json`. Test wykorzystuje istniejący uwierzytelniony widok historyczny (`legacyManifestContinuityViews`); metadane wiążą nowe migawki. Według opisu PR zachowano 1698 ścieżek i 61 historycznych potwierdzeń. Nie zmieniono kodu produkcyjnego aplikacji, lockfile, manifestu, workflow ani ochrony GitHub. Owner dopuścił odrębną, jednorazową kwalifikację GSL dokładnego pakietu po odmowach `ARCHITECTURE_PATH_REJECTED` i `CURRENT_SDK_SOURCE_METADATA_REJECTED`.
- Oryginalne dowody [pełnego SG2](https://github.com/profitia/SG-dev/actions/runs/46128232444/artifacts/15262229308) oraz [późniejszej delty Dashboard R1](https://github.com/profitia/SG-dev/actions/runs/46153815841/artifacts/15267360122) wykorzystano w granicach udokumentowanej alternatywnej kwalifikacji. Opis #1348 potwierdza porównanie fizycznych wejść aplikacyjnych. Natywny check SG2 dla PR zwrócił `CONTROLLED_VALIDATION_REQUIRED_FOR_EXACT_SHA`; nie jest to PASS pełnych testów dla nowego SHA. Oryginalny FAIL zachowano, nie wykonywano ręcznego rerunu. Architecture i SRM dla PR #1348 oraz Architecture i kontrole adopcji kontraktów na resulting main uzyskały PASS.

Na dzień odczytu v1.3 jest aktywna, naprawa Calendar scalona, a pełne automatyczne przebiegi SG2 po obu merge pozostają odrębnymi zdarzeniami. Nie był to release produktu ani odbiór funkcjonalny UI.

### 13.2 Zmierzony koszt integracji

Czasy z metadanych jobów GitHub Actions; godziny lokalne CET (UTC+1). Nie są to estymacje pracy agenta ani czas od pierwszego polecenia Ownera.

| Przebieg `Platform contract integration` | Architecture contract and lab | SRM operation integration | SG2 operation integration |
| --- | --- | --- | --- |
| [PR #1347 — 46233577793](https://github.com/profitia/SG-dev/actions/runs/46233577793) | 19 min 45 s, PASS | 30 min 10 s, PASS | 1 min 23 s, FAIL (brak proof) |
| [Main po #1347 — 46235885537](https://github.com/profitia/SG-dev/actions/runs/46235885537) | 10 min 45 s, FAIL | — | Pełny kontrolowany przebieg, start 07:59:02 |
| [PR #1348 — 46238714213](https://github.com/profitia/SG-dev/actions/runs/46238714213) | 18 min 10 s, PASS | 23 min 13 s, PASS | 1 min 39 s, FAIL (brak proof) |
| [Main po #1348 — 46240556006](https://github.com/profitia/SG-dev/actions/runs/46240556006) | 22 min 44 s, PASS | — | Pełny kontrolowany przebieg, start 09:00:38 |

Od otwarcia #1347 do końcowego PASS Architecture po #1348 (09:23:20) upłynęło **1 h 55 min 39 s**. Łączny czas wykonania czterech jobów Architecture wyniósł **71 min 24 s**, dwóch jobów SRM **53 min 23 s**. W odczycie około 09:25 oba pełne joby SG2 nadal trwały; do 09:25:00 upłynęło odpowiednio 85 min 58 s i 24 min 22 s od ich startu. Sumaryczne obciążenie tych ośmiu jobów wynosiło już **3 h 55 min 07 s**; nie obejmuje dwóch krótkich odmów SG2 na PR, pozostałych jobów, czasu lokalnego, kwalifikacji GSL, PMOS ani zaangażowania Ownera. Joby działały częściowo równolegle; suma nie jest czasem oczekiwania ani dokładnym kosztem finansowym. To konserwatywna obserwacja w trakcie wykonania, nie końcowy czas CI.

W końcowym jobie Architecture sam test kontraktów w izolowanym PostgreSQL zajmował 12 min 19 s, a routing i izolacja workspace 9 min 47 s. Oba pełne joby SG2 wykonywały lifecycle, real API tests, typecheck i build. Odczyt wskazuje na istotny koszt szerokiej walidacji, ale nie dowodzi, że każdy z tych testów był zbędny. Zmieniły się źródło, polityka i historyczne zależności testów; kwalifikacja powtórnego użycia musi uwzględniać cały ich rzeczywisty wpływ.

### 13.3 Składowe kosztu i odsyłacze do istniejących prac

| Składowa | Obserwacja / kierunek ewentualnej korekty | Istniejący punkt odniesienia |
| --- | --- | --- |
| Zakres CI | Pełne zestawy wieloprojektowe również przy delcie testu i metadanych; ocenić rzeczywiste zależności i potrzebę każdego zestawu | E5-T02 / CI-03, §8.3 |
| Powtórzenia | Lokalne sprawdzenia, PR i resulting main oraz kolejne SHA; rozdzielić niezbędną kwalifikację integracji od możliwych powtórzeń na równoważnych wejściach | E5-T02 / CI-03, QW-03, §4.2 |
| Dodatkowe dopuszczenia | Dwa exact rozstrzygnięcia GSL; w tym przypadku drugi PR naprawiał regresję, nie był wyłącznie PR-em polityki | GV-01, §6.1 |
| Sprzężenie dokumentu i kodu | Aktywacja następcy Wrappera zmieniła manifest, metadane SDK i historyczne odczyty; regresja Calendar ujawniła zależność od ruchomego refu | GV-01, QW-02/03, §4 i §6 |
| Kwalifikacja dowodów | Weryfikacja oryginalnych artefaktów, migawek, 1698 ścieżek i 61 historycznych potwierdzeń; chronić pochodzenie, oddzielając zakres aplikacyjny od zmienionej polityki | QW-03, GV-02, §4.2 i §8.1 |
| Kolejność producent/weryfikator | Brak natywnego exact proof jest innym stanem niż błąd testu; w tym przypadku wystąpiła odmowa Source, nie udowodniono przedwczesnego startu jako przyczyny | E2 / CI-01, §5 i §9.2 |
| Obsługa przez agenta i Ownera | Handoffy, rozstrzygnięcia GSL, dostęp do PMOS; ograniczyć czynności techniczne Ownera, nie jego rzeczywiste decyzje autoryzacyjne | QW-02/03/05, §9 i §11 |

Nie sumować tych kategorii jako rozłącznych kosztów; mogą dotyczyć tej samej czynności. Nie jest to nowa klasyfikacja ryzyka ani osobny rejestr zadań.

### 13.4 Ciągłość PMOS/PHR — oddzielny wynik operacyjny

Początkowo agent zaproponował ręczny transport ZIP-a do Codespace przez Ownera. Istniejąca architektura dopuszcza lokalny autoryzowany workspace oraz `development-bridge.mjs`, z odrębnym checkoutem, konfiguracją właściwego profilu i własnym PHR. Zob. [Parallel Development Workspaces](https://github.com/profitia/SG-dev/blob/52dad4858253b78e9edb343a8f15fa8415f86e4e/Canon/runbooks/parallel-development-workspaces-v1.md) oraz [Architecture Development Bridge](https://github.com/profitia/SG-dev/blob/52dad4858253b78e9edb343a8f15fa8415f86e4e/Canon/runbooks/parallel-development-startup-and-architecture-bridge-v1.md). Odtwarzanie dostępu wykonawczego nie wymaga samo w sobie nowej implementacji PMOS.

W repozytorium PHR potwierdzono cztery opublikowane manifesty `SUCCESS / CLOSEOUT_COMPLETE`:

| Profil / task | Publikacja CET |
| --- | --- |
| [SRM — Wrapper v1.3](https://github.com/profitia/project-history-repository/blob/b2e261f567717551874b56a4dc8bd316f0d3953b/history/2026/11/29/2026-11-29-08-25-42Z__srm-srm-wrapper-v13-pmos-phr-20261129/manifest.json) | 09:25:42 |
| [ARCHITECTURE — Wrapper v1.3](https://github.com/profitia/project-history-repository/blob/b2e261f567717551874b56a4dc8bd316f0d3953b/history/2026/11/29/2026-11-29-08-26-10Z__architecture-arch-universal-wrapper-v13-20261128/manifest.json) | 09:26:10 |
| [ARCHITECTURE — Calendar CI](https://github.com/profitia/project-history-repository/blob/b2e261f567717551874b56a4dc8bd316f0d3953b/history/2026/11/29/2026-11-29-08-26-19Z__architecture-arch-universal-wrapper-v13-calendar-ci-20261129/manifest.json) | 09:26:19 |
| [SG2 — Wrapper v1.3](https://github.com/profitia/project-history-repository/blob/b2e261f567717551874b56a4dc8bd316f0d3953b/history/2026/11/29/2026-11-29-08-26-50Z__sg2-sg2-wrapper-v13-pmos-phr-20261129/manifest.json) | 09:26:50 |

To potwierdza wykonanie cyklu zapisu i publikacji dla trzech profili w konkretnych zadaniach. Nie jest jeszcze dowodem trwałej autonomii dla każdej kolejnej sesji agenta: nie odczytywano niezależnie lokalnych workspace, poświadczeń, stanu lock/pending ani bazy Neon. Nie ustalono również, że odłączenie Codexa było jedyną przyczyną utraty ciągłości. Celem operacyjnym pozostaje powtarzalny preflight, begin, save i PHR bez ręcznego transportu pakietów przez Ownera, w granicach istniejących ról i mandatów.

### 13.5 Wniosek dla przyszłego punktowego doskonalenia

Przypadek stanowi konkretną przesłankę biznesową do rozważenia **E5-T02 / CI-03 — Risk-Based CI & Test Deduplication**, z wykorzystaniem QW-03 i istniejących komponentów GV-01b/GV-02 tam, gdzie są stosowalne. Nie rozstrzyga sam o rozpoczęciu prac. Priorytetem jest kwalifikacja rzeczywistego wpływu zmiany, a nie redukcja czasu testów za wszelką cenę.

Przy przyszłym mandacie w pierwszej kolejności zbadać wąską rodzinę zmian analogicznych do #1348 (test i metadane integralności bez delty produktu), oddzielając kwalifikację chronionego źródła R4 od zakresu testów aplikacyjnych. Zidentyfikować pełny zbiór wejść każdego dowodu, w tym workflow, politykę, kod/testy, zależności, konfigurację i kompozycję integracji. Ponowne użycie tylko z niezależnym potwierdzeniem stosowalności, ważności, pochodzenia i dokładnego wiązania do nowej operacji; przy nieustalonym wpływie pełna ścieżka. Zachować oryginalne wyniki, testy negatywne, strict, zero bypass oraz brak samodopuszczenia kandydata. Nie klasyfikować dokumentu zmieniającego governance jako R1 z powodu rozszerzenia `.md`. Nie stosować zwykłego cache ani skipped/neutral jako zastępstwa wymaganej kwalifikacji.

Kryterium oceny ewentualnej optymalizacji: porównywalny przypadek prowadzi zwykłą chronioną drogą do właściwego odbioru z mniejszą liczbą nieuzasadnionych pełnych przebiegów i mniejszym kosztem ręcznej obsługi, przy zachowaniu odmowy dla zmienionych lub nieważnych wejść. Raportować czas na ścieżce krytycznej, sumę czasów jobów, liczbę dodatkowych PR-ów, powtórzeń i decyzji Ownera oddzielnie. Nie deklarować celu procentowego bez pomiaru porównawczego. Uproszczenie cyklu publikowania wersjonowanych dokumentów governance może stanowić osobny punktowy zakres, jeśli kolejne przypadki wykażą potrzebę; nie wymaga automatycznego uruchomienia ogólnego GV-02, E2 ani auto-merge.

**Development First / Minimum Safe Completion / Fix Once / Reuse Everywhere.** DEC-24 pozostaje w mocy. Karta v0.7 jest jedynym rejestrem statusów i odroczeń pierwotnego projektu. Niniejsza obserwacja nie aktywuje adaptera z §8.1, nie zmienia globalnych bramek, nie unieważnia historycznych odmów i nie wznawia Development & Release Optimization.

**Zakres sprawdzenia uzupełnienia:** odczyt PR #1347/#1348, ich list zmienionych plików, metadanych GitHub Actions oraz manifestów PHR. Odczyt resulting main `52dad4858253b78e9edb343a8f15fa8415f86e4e`; odczyt PHR `b2e261f567717551874b56a4dc8bd316f0d3953b`. Informacje o lokalnych testach, alternatywnej kwalifikacji i porównaniu oryginalnych ZIP-ów pochodzą z opisów PR i handoffów; nie deklaruje się ich niezależnego ponownego wykonania. Pełne joby SG2 były nadal `in_progress` w chwili odczytu; nie przewiduje się ich końcowego wyniku. Nie wykonano zmian repozytorium, konfiguracji, CI ani deploymentu w ramach przygotowania niniejszego uzupełnienia.


---

[CARD]: https://github.com/profitia/SG-dev/blob/7c91623e4710e17e5da075a32ba04a8501a4f0f5/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization.md
[CANON]: https://github.com/profitia/SG-dev/blob/7c91623e4710e17e5da075a32ba04a8501a4f0f5/Canon/proposals/spendguru-development-release-optimization-canon-v0.3.md
[ASIS]: https://github.com/profitia/spendguru/blob/7d10fec73cd69194523b320faf397982d9a8fd04/docs/audits/2026-11-21/SpendGuru-audyt-AS-IS-2026-11-21.md
[AGENTS]: https://github.com/profitia/SG-dev/blob/7c91623e4710e17e5da075a32ba04a8501a4f0f5/AGENTS.md
[UNIVERSAL]: https://github.com/profitia/SG-dev/blob/7c91623e4710e17e5da075a32ba04a8501a4f0f5/docs/agent-instructions/profitia-universal-project-execution-v1.2.md
[SOURCE]: https://github.com/profitia/SG-dev/blob/7c91623e4710e17e5da075a32ba04a8501a4f0f5/scripts/governance/source-admission/source.mjs
[GATE]: https://github.com/profitia/SG-dev/blob/7c91623e4710e17e5da075a32ba04a8501a4f0f5/scripts/governance/source-admission/gate.mjs
[OBSERVE]: https://github.com/profitia/SG-dev/blob/7c91623e4710e17e5da075a32ba04a8501a4f0f5/scripts/governance/source-admission/observe.mjs
[CONTROL]: https://github.com/profitia/SG-dev/blob/7c91623e4710e17e5da075a32ba04a8501a4f0f5/scripts/governance/controlled-package-ci.mjs
[GOVWF]: https://github.com/profitia/SG-dev/blob/7c91623e4710e17e5da075a32ba04a8501a4f0f5/.github/workflows/governance-preflight.yml
[PLATWF]: https://github.com/profitia/SG-dev/blob/7c91623e4710e17e5da075a32ba04a8501a4f0f5/.github/workflows/platform-contracts-ci.yml
[PUBLISHER]: https://github.com/profitia/SG-dev/blob/7c91623e4710e17e5da075a32ba04a8501a4f0f5/scripts/governance/publish-gv02-r1-proof.mjs
[EXECUTOR]: https://github.com/profitia/SG-dev/blob/7c91623e4710e17e5da075a32ba04a8501a4f0f5/scripts/governance/source-admission/gv02-executor.mjs
[BUILDGATE]: https://github.com/profitia/SG-dev/blob/7c91623e4710e17e5da075a32ba04a8501a4f0f5/apps/dashboard-preview/scripts/verify-built-release.mjs
[PR1273]: https://github.com/profitia/SG-dev/pull/1273
[PR1277]: https://github.com/profitia/SG-dev/pull/1277
[PR1319]: https://github.com/profitia/SG-dev/pull/1319
[PR1325]: https://github.com/profitia/SG-dev/pull/1325
[PR1326]: https://github.com/profitia/SG-dev/pull/1326
[PR1337]: https://github.com/profitia/SG-dev/pull/1337
[PR1339]: https://github.com/profitia/SG-dev/pull/1339
[PR1340]: https://github.com/profitia/SG-dev/pull/1340
[PR1342]: https://github.com/profitia/SG-dev/pull/1342
[PR1345]: https://github.com/profitia/SG-dev/pull/1345
[PR1346]: https://github.com/profitia/SG-dev/pull/1346
[RULE]: https://github.com/profitia/SG-dev/rules/23304085
[FROZENRULE]: https://github.com/profitia/SG-dev/rules/28281472
[SOURCEPROOF]: https://github.com/profitia/SG-dev/actions/runs/45558637155/artifacts/15014014355
[OBSERVATION]: https://github.com/profitia/SG-dev/actions/runs/45619223628
[R1337PROD]: https://github.com/profitia/SG-dev/actions/runs/45787989081/artifacts/15101077035
[R1337MERGE]: https://github.com/profitia/SG-dev/actions/runs/45796062373
[R1339ERR]: https://github.com/profitia/SG-dev/actions/runs/46153787300
[R1339PROD]: https://github.com/profitia/SG-dev/actions/runs/46153815841
[R1339EXEC]: https://github.com/profitia/SG-dev/actions/runs/46155321933
[R1339MAIN]: https://github.com/profitia/SG-dev/actions/runs/46155450044
[R1345BASE]: https://github.com/profitia/SG-dev/actions/runs/46166788629
[R1345PLAT]: https://github.com/profitia/SG-dev/actions/runs/46166371827
[R1345PROD]: https://github.com/profitia/SG-dev/actions/runs/46169796002
[R1345EXEC]: https://github.com/profitia/SG-dev/actions/runs/46169872914
[R1345CHECK]: https://github.com/profitia/SG-dev/runs/141055897959
[D1326]: https://dashboard.render.com/web/srv-dapa3ujm8hqs73a9t2og/deploys/dep-dc31p0d9el5s73d69r20
[D1337]: https://dashboard.render.com/web/srv-dapa3ujm8hqs73a9t2og/deploys/dep-dc404euc6qcc73c40ok0
[D1339]: https://dashboard.render.com/web/srv-dapa3ujm8hqs73a9t2og/deploys/dep-dc5efhp5efls73f7k1eg
[PHRE5]: https://github.com/profitia/project-history-repository/blob/90cde1a616df630ed154d78e38a67588caeeff9d/history/2026/11/24/2026-11-24-23-32-58Z__sg2-sg2-arch-dev-release-opt-20261121-e5-activation/manifest.json
[QW05A]: https://github.com/profitia/project-history-repository/blob/4fae84408ce645a259aced4d7c7211d1aec4fdf8/history/2026/11/21/2026-11-21-19-12-26Z__architecture-arch-dev-release-opt-20261121-e2-qw05-a/manifest.json
[QW05B]: https://github.com/profitia/project-history-repository/blob/f0c1613a691701b7d424a0d347ddaf2dbdad3616/history/2026/11/21/2026-11-21-19-12-36Z__architecture-arch-dev-release-opt-20261121-e2-qw05-b/manifest.json
[CICLOSE]: https://github.com/profitia/SG-dev/actions/runs/46191987193
[PHRORIGINAL]: https://github.com/profitia/project-history-repository/commit/3bd9e6301b3e092143cb1fbded1c80c15818c703
[CLOSEOUT]: https://github.com/profitia/project-history-repository/blob/d85627a33f6ab1827b67ca9fea329e86774236ec/reports/2026/11/28/ARCHITECTURE/ARCH-DEV-RELEASE-OPT-20261121-E4-E5-PLATFORM-QUALIFICATION/DEC-24-CLOSEOUT-PR1346.json

## C02 — przyrost Quick Win E6

> Zamrożony przyrost C02. Dwa dokładnie zakwalifikowane chronione merge, pełna walidacja trzech profili i jeden kumulatywny zapis w tej samej inicjatywie.

### Wdrożony zakres i granice

C02 przywraca równoległość tam, gdzie ścieżki CI nie muszą współdzielić dowodu. Adresatami są właściciele i wykonawcy ARCHITECTURE, SG2 oraz SRM w `profitia/SG-dev`. Mandat, zakres, pozostające obowiązki i odrębna pauza C04 są w [tej samej Karcie Projektu](./spendguru-development-release-optimization.md#11-c02--quick-win-e6-dla-ci-dokumentacji-i-continuity-trzech-profili). Zamknięcie C01 zgodnie z DEC-24, E2 i odroczenia zachowują wcześniejszy stan.

Zmiana weszła przez [chroniony PR #1368](https://github.com/profitia/SG-dev/pull/1368). Zamrożony kod resulting main to `fc99d99f0869b361d389be372fa7fd055319db30`, drzewo `7c4cdd009d65b55aa0bffaa022fd5b463a4bb1cc`. Zakres obejmuje konfigurację istniejącego GitHub Actions oraz testy i metadane źródłowe. Nie wykonywano wydania ani migracji. Usługi produktu i ich identyfikatory wdrożenia pozostają w historycznej części dokumentu.

### Co zmieniło się w wykonaniu

| Element | Rzeczywisty przebieg | Granica odpowiedzialności |
| --- | --- | --- |
| SG2 i AppShell | Dwa pliki fixture używają istniejącego weryfikowanego czytnika raz na grupę synchronicznych odczytów. Jedna próba potwierdziła dokładny digest całych 93 wejść X-Ray. Zachowano kontrolę rzeczywistych bajtów, błędy zmiany fizycznego pliku i asercje odmowy wejścia bez ważnego dowodu konta. | SG Runtime, bez cache obiegającego mutujące fixture ani zmiany uruchomionego runtime. |
| ARCHITECTURE | Jedna istniejąca próba aktywnej i historycznej kwalifikacji współdzieli surowe bajty historycznego `SHA:path`. Każdy przypadek dostaje kopię do własnej mutacji. 11/11 ukierunkowanych prób przeszło. | Architecture Platform i GSL. Produkcyjny kontroler i semantyka historycznych odmów zachowane. |
| SRM | W tym samym workflow oddzielny job SRM uruchamia własny test API/DB, zwykłą rolę, kontrolę odwołania i rollbacku, typecheck, build i artefakt. Rusza bez oczekiwania na kontrolowany job SG2. | Własny izolowany PostgreSQL i niezmieniony format `operation-context-SRM`. |
| Źródło i dowód SG2 | Na main pozostaje osobny zaufany producent SG2. Weryfikator ma dotychczasowych poprzedników i warunki dowodu. Instalacja, credential-free execution i dowód exact pozostają odrębnymi krokami. | Tryb main, bez nowych poświadczeń, uprawnień, statusu R1 ani ręcznego bypasu. |

Obie nowe migawki Git SDK wiążą dokładny zestaw bazowy oraz kontynuację. Na fizycznych danych sprawdzono 1701 i 1704 wejścia, 61 zachowanych receipts w każdym widoku i osiem niezmienionych blobów C04. W rejestrze pozostają rzeczywiste odmowy natywnego przedscaleniowego SG2 i R1 Ready. Jednorazowe exact GSL #1368 dotyczy konkretnych testów, metadanych i workflow. Ochrona strict i pusta lista bypass zostały potwierdzone przed zwykłym merge.

### Wznowienie i odwracalność

Przy następnej zmianie sprawdź rzeczywistą deltę, właściwy profil i aktywny routing. Zwykły PR lub push uruchamia adekwatne istniejące kontrole. Odczytuj dowód SG2 i dowód SRM osobno oraz wiąż je z rzeczywistą kompozycją, nie z nazwą gałęzi. Odmowa, brak artefaktu, nowy digest polityki albo zmienione SHA wymagają rozliczenia na aktualnej podstawie. E6 nie uruchamia globalnej ścieżki R1.

W izolacji odtworzono pełną deltę i sprawdzono, że revert równoważnego merge odtwarza drzewo bazy `eff3e52720d985e9753aa682d791391a75734c01`. Przy rzeczywistym rollbacku aktualny diff i ochronę trzeba zweryfikować ponownie. C04 zachowuje własny PR i osiem oryginalnych blobów. Wznowienie należy do właściwego wykonawcy po odbiorze wszystkich trzech profili i rekwalifikacji Source na właściwej authority.

### Pomiary na resulting main

Obserwowany start trzech jobów potwierdza usunięcie kolejki SRM. W bazowym przebiegu `46303701217` SRM zaczynał 5 h 13 min 49 s po rozpoczęciu SG2. W `46389234096` wystartował 2 s wcześniej niż SG2. Jego własny job trwał 28 min 42 s, a historyczny job 21 min 21 s. Skrócenie drogi do dowodu SRM wynika więc z równoległości, przy zachowaniu pełnych testów i artefaktu. [Bazowy przebieg](https://github.com/profitia/SG-dev/actions/runs/46303701217) · [Dowód SRM po zmianie](https://github.com/profitia/SG-dev/actions/runs/46389234096/artifacts/15365657697)

Pełny job ARCHITECTURE na tej samej podstawie trwał 31 min 45 s i przeszedł. W pełnym przebiegu bazowym trwał 38 min. W drugim wcześniejszym przebiegu obserwowano 26 min 50 s. Porównanie obejmuje pojedyncze rzeczywiste przebiegi z różną dostępnością runnerów. [ARCHITECTURE po zmianie](https://github.com/profitia/SG-dev/actions/runs/46389234096/job/141747223749)

Pełny kontrolowany SG2 trwał 2 h 34 min 41 s wobec 5 h 13 min 46 s (−50,7%). Główny zestaw zaliczył 1385/1385 prób bez pominięć, po nim przeszły pozostałe zestawy, typecheck i build. Osobny natywny weryfikator zaliczył exact check. Oryginalny ZIP `15375891999` potwierdza izolowany checkout i fizyczne wejścia przed i po wykonaniu bez poświadczeń. Jego SHA-256 to `b6a12c7c59a19135c202c5a4b5fdbce448148152d4da83abaacb36592c0e5bb4`. [Pełny SG2](https://github.com/profitia/SG-dev/actions/runs/46389234096/job/141747224318) · [Weryfikator](https://github.com/profitia/SG-dev/actions/runs/46389234096/job/141829668472) · [Dowód SG2](https://github.com/profitia/SG-dev/actions/runs/46389234096/artifacts/15375891999)

Ścieżka krytyczna Platform CI spadła z 5 h 35 min 12 s do 2 h 35 min 17 s, a zużycie runnerów dla wspólnych jobów z 374,18 do 215,95 min. Główny zestaw SG2 skrócił się z 4 h 56 min 53 s do 2 h 15 min 56 s. Pierwsza optymalizacja stanowi zachowany punkt pomiarowy. Ścisły cel 60 minut rozlicza druga optymalizacja poniżej.

#### Druga optymalizacja C02/E6 — #1371

**30.11.2026 o 14:46:10 CET, decyzja Ownera GSL.** Jednorazowa alternatywna kwalifikacja HEAD `d8f1e39010a4b7c08291463e5710bf51e69f8d99`, bazy `b31a81fb45606c449955ba6ddd0d708dad0118f1`, drzewa `ccf7f401a8645e32ee49c41f6c2c457c1fbe5478` i SHA-256 delty `6f0ec92ac9f1ea554ce71a47cfce214555d864e549568d298e5df783e10c9a10`. Oryginalny dowód `15375891999` wykorzystano w zakresie niezależnie potwierdzonych, niezmienionych wejść. Świeży obowiązkowy baseline po Ready przeszedł. Zachowano natywną odmowę `CONTROLLED_VALIDATION_REQUIRED_FOR_EXACT_SHA` oraz odrębną odmowę obserwacyjnego koordynatora R1 dla tego zakresu. Zwykły chroniony merge nastąpił o 14:51:10 CET przy aktywnej ochronie strict i pustej liście bypassów. [PR #1371](https://github.com/profitia/SG-dev/pull/1371) · [Odmowa przed merge](https://github.com/profitia/SG-dev/actions/runs/46422738937/job/141861795190) · [Wymagany baseline](https://github.com/profitia/SG-dev/actions/runs/46431999693/job/141893904618).

Sześć zmienionych ścieżek obejmuje testy SG2, współdzielony czytnik w zakresie testów i rekord wejść SDK utrzymywany przez ARCHITECTURE. Historyczny odczyt używa niezmiennego obiektu Git oraz dowodu braku ścieżki w konkretnym drzewie. Niedostępny obiekt i błąd Git nadal powodują odmowę. Powtarzane synchroniczne odczyty X-Ray współdzielą kontekst w obrębie jednej istniejącej grupy asercji. Próby fizyczne objęły 1701 i 1704 wejścia, po 61 historycznych potwierdzeń i osiem zachowanych blobów C04. Równoległy start SRM i separacja dowodów pozostały zachowane.

| Porównywalny pomiar | Baseline | #1368 | #1371 |
| --- | ---: | ---: | ---: |
| Pełny kontrolowany job SG2 | 5 h 13 min 46 s | 2 h 34 min 41 s | 28 min 12 s |
| ARCHITECTURE, pełny job | 38 min 00 s | 31 min 45 s | 38 min 39 s |
| SRM, praca pełnego joba | 21 min 21 s | 28 min 42 s | 16 min 35 s |
| Start SRM względem startu SG2 | +5 h 13 min 49 s | −2 s | −2 s |
| Platform CI, pierwszy start → ostatni PASS | 5 h 35 min 12 s | 2 h 35 min 17 s | 38 min 39 s |

Na authority `2ac722dc2329c0322dbd6d764293c0cdd46162fa` pełny kontrolowany job SG2 trwał **28 min 12 s** (−91,0% względem baseline), a od jego startu do PASS natywnego weryfikatora upłynęło **28 min 45 s**. Warunek `<3600 s` **PASS**. Wspólny zestaw jobów zużył 374,18 → 215,95 → 84,33 runner-min. Testy właściwe, typecheck i build w izolowanym jobie SG2 trwały 27 min 00 s. ARCHITECTURE spędził 21 min 44 s w testach kontraktów i 16 min 19 s w routingu i izolacji. Wyniki pochodzą z pojedynczego pełnego przebiegu na każdej rewizji. [Platform CI](https://github.com/profitia/SG-dev/actions/runs/46432629543) · [SG2](https://github.com/profitia/SG-dev/actions/runs/46432629543/job/141896107336) · [Natywny weryfikator](https://github.com/profitia/SG-dev/actions/runs/46432629543/job/141913952209) · [ARCHITECTURE](https://github.com/profitia/SG-dev/actions/runs/46432629543/job/141896105530) · [SRM](https://github.com/profitia/SG-dev/actions/runs/46432629543/job/141896104866).

Pełne pokrycie w trzynastu zestawach Node wyniosło 1591 → 1592 zaliczonych prób. Główny zestaw zmienił się z 1385 do 1385 i nie wykazał pominiętych testów. Liczba komunikatów Git o braku ścieżki historycznej wyniosła 26627 → 18521. To liczba komunikatów w logach. Weryfikatory potwierdziły fizyczny stan źródła przed i po wykonaniu, usunięcie poświadczeń, prawidłowe SHA i niezależny dowód SRM. [Oryginalny SG2 15388700602](https://github.com/profitia/SG-dev/actions/runs/46432629543/artifacts/15388700602), `sha256:2ca259d9559ca21a319942098f6ccf50f8234dd76c3add702b66807075f4d87c` · [Oryginalny SRM 15385458915](https://github.com/profitia/SG-dev/actions/runs/46432629543/artifacts/15385458915), `sha256:e6184cd9ac23d6ff223d1195ec2987374bf1b6d59fda6398371dc12a212b0477`.

Od odczytu mandatu do pełnego technicznego PASS #1371 minęło 7 h 30 min 32 s. Do tego punktu projekt wykorzystał pięć PR-ów #1367–1371, trzy rozstrzygnięcia GSL, jedną decyzję o dalszej optymalizacji i jedną operację Ownera przy pierwszej publikacji chronionego workflow. Nie uruchomiono dodatkowego płatnego runnera ani deploymentu. Według taryfy publiczne standardowe runnery kosztują 0 USD za compute. Faktura za współdzielony storage pozostaje poza odczytem. [Taryfa GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions).

**Utrzymanie i wznowienie.** Granica zaufania pozostaje w dotychczasowym workflow i kontrolerze. Odczyt historyczny wyniku pozytywnego lub negatywnego pozostaje związany z konkretnym niezmiennym obiektem Git. Świeże fizyczne wejścia oraz decyzje autoryzacyjne są sprawdzane na aktualnym stanie. Rollback konkretnej delty reprodukuje bazę w izolacji, a ewentualny rollback z bieżącego main wymaga sprawdzenia jego kompozycji. Wymagane publikacje PMOS/PHR i MEMOROS SG2, decyzje i handoff C04 rozlicza [istniejąca Karta, §11.9](./spendguru-development-release-optimization.md#119-odbiór-końcowy-c02). C04 zachowuje odrębną kwalifikację i kontrolowaną pauzę.

## Uzupełnienie po C02 — #1374

Wspólny czytnik historyczny testów w ARCHITECTURE, SG2 i SRM ogranicza powtarzanie odczytów tego samego pełnego SHA i ścieżki. Nieobecność można zapamiętać po potwierdzeniu niezmiennego commita i wpisu drzewa. Sam błąd dostępu, brak obiektu, inna awaria i bieżące odczyty authority zachowują osobną obsługę. Odczyt `origin/main` w istniejących testach jest bezpośredni i świeży. AppShell współdzieli historyczne wejścia wewnątrz jednej asercji. Rekord SDK potwierdza 1702/1705 wejść, 61 historycznych receipts i osiem niezmienionych ścieżek C04.

Workflow, wykonywalny kontroler, wdrożenia oraz ścieżki produktowe pozostały poza deltą. Odwrócenie patcha w izolacji odtworzyło bazę; ewentualny revert na żywym main wymaga sprawdzenia bieżącej kompozycji. Historyczne odmowy pierwszej rewizji pozostały w GitHub Actions.

Zwykły chroniony merge [#1374](https://github.com/profitia/SG-dev/pull/1374) na `ce7aabb6af94ff76898a8157acba4c4bc75ee629`, drzewo `a5757ece607fe05ce869c79d7e88149e9bf4fd8d`. Jednorazowy exact GSL wiąże HEAD `972dda20add1e6bd553f3864ad6be46a6f79cd4d`, BASE `86e15f6c1797333a6aa162d60590f39c89ce113d` i SHA-256 delty `eded3ccea57dc2d3f0985c56b0c67c92ee9c266381dabd8c3047ecc7bede209e`. Oryginał `15388700602` zastosowano do zweryfikowanych niezmienionych wejść. Zachowano historyczny FAIL `CONTROLLED_VALIDATION_REQUIRED_FOR_EXACT_SHA` i odmowę koordynatora R1 `ROUTING_NOT_PROVEN`. Wszystkie trzy właściwe routing gates oraz wymagany check App 15368 uzyskały PASS. Strict i zero bypassów potwierdzone. [Baseline exact](https://github.com/profitia/SG-dev/actions/runs/46471201166/job/142033210601) · [Odmowa SG2](https://github.com/profitia/SG-dev/actions/runs/46461998703/job/142000439939) · [Odmowa koordynatora](https://github.com/profitia/SG-dev/actions/runs/46471202328/job/142033223061).

| Profil | #1371 | #1374 | Testy PASS / ogółem | Komunikaty o braku ścieżki w historii | Dowód |
| --- | ---: | ---: | --- | ---: | --- |
| ARCHITECTURE | 38 min 39 s | 31 min 41 s | 2760/2761, 1 wcześniej pomijana próba | 3200 → 2289 | [Job](https://github.com/profitia/SG-dev/actions/runs/46471781005/job/142035263218) |
| SG2 | 28 min 12 s | 37 min 26 s | 1592/1592 | 18521 → 17488 | [Job](https://github.com/profitia/SG-dev/actions/runs/46471781005/job/142035264885) |
| SRM | 16 min 35 s | 22 min 56 s | 777/777 | 9359 → 7557 | [Job](https://github.com/profitia/SG-dev/actions/runs/46471781005/job/142035262995) |

**Platform CI PASS.** Przebieg skrócił się o 43 s, do 37 min 56 s. Ścieżka krytyczna przesunęła się z ARCHITECTURE na SG2. Kolejka od utworzenia przebiegu do pierwszego joba trwała 2 s, a od merge do ukończenia wymaganych jobów upłynęło 38 min 02 s. Wspólne joby zużyły 84,33 → 93,15 runner-min. Z dodatkowym sprawdzeniem Dashboard w tym samym Platform CI zużyły 85,35 → 94,00 runner-min. SG2 od startu kontrolowanego joba do PASS natywnego weryfikatora trwał 28 min 45 s → 37 min 53 s. SRM uruchomił się niezależnie, 3 s przed starcie SG2. [Platform CI](https://github.com/profitia/SG-dev/actions/runs/46471781005) · [Natywny weryfikator SG2](https://github.com/profitia/SG-dev/actions/runs/46471781005/job/142059780561) · [sg2-controlled-operation-proof 15404929730](https://github.com/profitia/SG-dev/actions/runs/46471781005/artifacts/15404929730) · [operation-context-SRM 15405965823](https://github.com/profitia/SG-dev/actions/runs/46471781005/artifacts/15405965823) · [Osobny standardowy SRM CI](https://github.com/profitia/SG-dev/actions/runs/46471781052).

Pomiar dotyczy po jednym porównywalnym automatycznym pełnym Platform CI na zatwierdzonym resulting main. Liczby w tabeli opisują komunikaty diagnostyczne, a nie liczbę procesów Git. Pełne kwalifikacje zachowały dotychczasowe pokrycie. Łącznie do odbioru technicznego wystąpiło 10 automatycznych przebiegów, w tym jeden pełny Platform CI na resulting main. Wykonano zero ręcznych ponowień. Zużyto 227.08 runner-min od pierwszej rewizji do odbioru technicznego, włącznie z osobnym SRM CI i kontrolami po Ready. Owner wydał jedną decyzję exact GSL i nie wykonał operacji technicznej. Koszt compute standardowych runnerów publicznego repozytorium to 0 USD według taryfy. Rachunek za storage nie był dostępny. [Taryfa GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions).

**Profil kosztu.** Główna grupa SG2 wzrosła z 19 min 09 s do 26 min 08 s. W SRM krok API i persistence wzrósł z 15 min 14 s do 21 min 26 s. ARCHITECTURE skrócił blok kontraktów z 21 min 44 s do 17 min 08 s i blok routingu z 16 min 19 s do 13 min 58 s. Krótszy Platform CI współwystąpił z większą sumą czasu runnerów. Pojedyncza para przebiegów wskazuje, gdzie zmienił się czas, ale nie rozstrzyga ile wynikało ze zmienności runnerów. Wynik techniczny przyjęto z pełnym pokryciem i dwoma oryginalnymi dowodami.

**Równoległy development i C04.** Przed scaleniem C04 nie miał aktywnej kwalifikacji. Na technicznym main `ce7aabb6af94ff76898a8157acba4c4bc75ee629` odizolowana lokalna kompozycja z zachowaniem linii C04 ma drzewo `fac69cf31f9827c21a92258a507c3f1707ebf62e` i PASS natywnego sprawdzenia wszystkich ośmiu ścieżek Source. Właściwy wykonawca wiąże własny dowód z bieżącym authority SHA i odciskiem polityki. Dopuszczenie C04 obowiązuje do 01.12.2026 05:38:46 CET. Zespół tej optymalizacji nie publikował gałęzi ani nie uruchamiał CI C04. [PR C04](https://github.com/profitia/SG-dev/pull/1362).

**Backlog Continuous Integration Coordinator & Selective Batch Release.** Powiązać stosowalność dowodów z dokładną kompozycją, zestawem wejść, polityką, środowiskiem i niezależnym wystawcą. Wcześnie sprawdzać konflikty oraz termin Source przed rezerwacją runnera. Grupować zgodne zmiany do wspólnej kwalifikacji wyłącznie po wykazaniu tożsamości odpowiednich wejść. Implementacja wymaga odrębnego mandatu.

## High Impact CI — #1378

Chronione scalenie [#1378](https://github.com/profitia/SG-dev/pull/1378) dało `70ac5ff9fd3daf690201d7cf8812153de97b665f`, drzewo `91f3e726265bcfeb2149b9cc5df2c8148846b742`. Jednorazowy exact GSL wiąże `f7bbd21d3a240a65099be03f577ae17232417361`, bazę `640ab126bdd7807c29aa405aaf59024819ce9dac` i SHA-256 delty `f3ca2d7c7d0a41fc85b294f861b19ea9f59fc664766d4a1efdcdd987a599c629`. Scalona kompozycja na bazie `c44444be869a555306bdbbb8ee6d540ba7b57783` zachowała zatwierdzoną deltę oraz Kartę z [#1377](https://github.com/profitia/SG-dev/pull/1377) i [#1379](https://github.com/profitia/SG-dev/pull/1379). Strict i zero bypassów potwierdzone. Oryginał #1374 stosuje się wyłącznie do potwierdzonych niezmienionych wejść. Odmowy historyczne `ARCHITECTURE_PATH_REJECTED`, [natywna SG2](https://github.com/profitia/SG-dev/actions/runs/46496277569/job/142121933939) i [odmowy routingu i izolacji pierwszej rewizji](https://github.com/profitia/SG-dev/actions/runs/46492030537) pozostają w źródłach.

SG2 uwierzytelnia historyczny graf raz w obrębie właściwej grupy asercji. ARCHITECTURE ogranicza ponowne odczyty niezmiennych obiektów i uruchamia kontrakty równolegle z routingiem. Agregator wymaga rzeczywistego wykonania obu grup. SRM uruchamia 25 pierwotnych plików i trzy dodatkowe polecenia w trzech odrębnych instancjach PostgreSQL. Manifest aplikacji i historyczna asercja X-Ray pozostają zgodne z bazą. Agregator wymaga pełnych dowodów wszystkich grup z jednej próby, typechecku i buildu. C04 zakończył własną kwalifikację, a kompozycja zachowała osiem plików C04. [C04](https://github.com/profitia/SG-dev/pull/1362).

| Profil | #1374 | #1378 | Pokrycie |
| --- | ---: | ---: | --- |
| ARCHITECTURE | 31 min 41 s | 15 min 22 s | 2760/2761 PASS, 1 pominięć. [Job](https://github.com/profitia/SG-dev/actions/runs/46506086335/job/142166246673) |
| SG2 | 37 min 26 s | 38 min 31 s | 1594/1594 PASS, 0 pominięć. [Job](https://github.com/profitia/SG-dev/actions/runs/46506086335/job/142156582785) |
| SRM | 22 min 56 s | 10 min 36 s | 777/777 PASS, 0 pominięć. [Job](https://github.com/profitia/SG-dev/actions/runs/46506086335/job/142163188370) |
| Platform CI | 37 min 56 s | 38 min 54 s | [Pełny przebieg](https://github.com/profitia/SG-dev/actions/runs/46506086335) |

Łączny porównywalny czas runnerów wyniósł 93,15 → 87,87 runner-min. Z wszystkimi jobami Platform CI wynik to 88,87 runner-min. Kolejka trwała 2 s. SG2 wraz z natywnym weryfikatorem trwał 38 min 51 s. Pierwszy job SRM wystartował niezależnie od SG2, z przesunięciem -3 s. Cel poniżej 15 min pozostał nieosiągnięty. Jeden porównywalny pełny przebieg na każdej z rewizji. [Natywny weryfikator](https://github.com/profitia/SG-dev/actions/runs/46506086335/job/142180584308). Ścieżkę krytyczną wyznaczył SG2. Sam krok wykonania testów, typechecku i buildu po odłączeniu poświadczeń trwał 36 min 13 s → 37 min 15 s. Pojedynczy przebieg nie rozstrzyga udziału zmienności runnera. Zakończono zakres na tym pomiarze.

[Oryginał SG2 15424325043](https://github.com/profitia/SG-dev/actions/runs/46506086335/artifacts/15424325043) · [Oryginał SRM 15422410293](https://github.com/profitia/SG-dev/actions/runs/46506086335/artifacts/15422410293). Platform CI na resulting main wystartował automatycznie raz. Artefakty tego przebiegu zajmują 2410 B. Compute standardowych runnerów publicznego repozytorium wynosi 0 USD według taryfy. Limit dodatkowego storage 1 USD, faktura poza odczytem. Owner wydał trzy decyzje exact GSL i dwukrotnie opublikował chroniony workflow. [Taryfa GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions).

C02/E6 pozostaje odebranym punktem odniesienia. Backlog koordynacji i zbiorczego wydania jest odrębnym zakresem.

## C03/E7 — obserwacja techniczna i pilot częściowy, 01.12.2026

W C03 odebrano techniczne wdrożenie koordynatora na chronionym `main`. [#1388](https://github.com/profitia/SG-dev/pull/1388) wprowadził izolowaną kompozycję, a [#1391](https://github.com/profitia/SG-dev/pull/1391) dodał obsługę pełnej listy checków, utrzymanie aktywnych kwalifikacji i odróżnienie historycznej odmowy. Wynikowe `9fc7721df2d0a3e283ec068fd35d1f7f3294b1a3` zachowało przyjętą deltę, strict i zero bypassów. Po zmianie podstawy wykorzystano oryginalny dowód dla faktycznie niezmienionych wejść. [Governance CI](https://github.com/profitia/SG-dev/actions/runs/46577849547) · [Pełny SG2 po #1383, 36 min 23 s](https://github.com/profitia/SG-dev/actions/runs/46568136420).

PHR projektu C05 dostarczył rzeczywisty dowód dwóch prywatnych przestrzeni Forecasts i PCI z niezależnym dopuszczeniem, odczytem nowej historii Macrobond i wcześniejszą niezależną iteracją. Brak świeżego Current dla nowej historii rozlicza C05. W dalszym pilocie zachowuje się różnicę między odrębną przestrzenią techniczną PCI a potwierdzonymi pięcioma samodzielnymi projektami BSDC. [Dowód dwóch przestrzeni](https://github.com/profitia/project-history-repository/commit/249f3a0f4a6fce3cc78d35c2f00adc02de1a8c41).

Lokalna próba na siedmiu rzeczywistych PR-ach względem `5f8337182546465446b5a6786224c4d0d58f04c7` wykazała konflikt niezależnie przypiętych grafów SDK w [#1261](https://github.com/profitia/SG-dev/pull/1261) i siedem konfliktów w [#1099](https://github.com/profitia/SG-dev/pull/1099). Para #1344+#1345 ma zgodne technicznie drzewo `dc9efa2d04d9fe4ce6927ad030a29c3bef0da49a`. Jej przyjęcie wymaga własnej aktualnej kwalifikacji i mandatów. W próbie zachowano rzeczywiste HEAD-y, gałęzie i odmowy. Nie wykonano pełnego CI ani wydania pilota.

Szczegóły blokad, stany BR-01–10 i licznik interwencji prowadzi [Karta v0.9](spendguru-development-release-optimization.md#odczyt-biznesowy-i-próba-selekcji--01122026). Obserwacja zapisuje stan wykonania C03. Nowa wersja FINAL-AS-BUILT wymaga rzeczywistego odbioru C03 i właściwego continuity.
