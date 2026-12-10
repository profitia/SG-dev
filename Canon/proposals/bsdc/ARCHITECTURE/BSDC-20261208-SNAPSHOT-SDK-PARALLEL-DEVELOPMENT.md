# Karta Projektu BSDC — Snapshot SDK & Parallel Development — Operational Finalization

| Pole | Wartość |
| --- | --- |
| initiativeId | BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT |
| projectKey / profil | ARCHITECTURE. Współpraca GSL, PMOS, SDK Core, właściwych producentów SG2/SRM i niezależnych weryfikatorów. |
| Repozytorium i authority | profitia/SG-dev/main. Podstawa publikacji po FINAL AS-BUILT 2f7fe87aaf8dbaa7dc628b1322d0bbb7e6948ae0, TREE 3a72737b3d053fdcc3d86b2e9c59fa8e852f4fb9. |
| Kanoniczna ścieżka | Canon/proposals/bsdc/ARCHITECTURE/BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT.md. Routing RESOLVED / ALLOWED, SG2-BASE-019. |
| Owner biznesowy | Owner SpendGuru / Profitia. Właściciele produktu odpowiadają za swoje dane, release i odbiór. |
| Status projektu / etap BSDC | **OWNER_ACCEPTED** · zaakceptowana roadmapa i DoD, etapy wykonawcze nieuruchomione. Decyzja Ownera 08.12.2026, wiadomość 01a25719-c311-7d53-a7a6-fbd99c2e7d1d. Dokładną rewizję publikacji przypina potwierdzony wpis w PHR według §6.3. |
| Cykl i mandat przy akceptacji Karty | C01 planowany, E1–E5 NIE_ROZPOCZĘTY. C02 planowany, E6–E9 NIE_ROZPOCZĘTY. Mandaty wykonawcze: BRAK. |
| Kanon rozwiązania | Projekt w tej Karcie. Obowiązujące BSDC v1.3, Launcher v1.3 i aktualne execution/governance. Przyszłe dopiski normatywne po właściwym przyjęciu. |
| Poprzednik i freeze | ARCH-DEV-RELEASE-OPT-20261121, rezultat PARTIAL. [Karta poprzednika](spendguru-development-release-optimization.md) · [Punkt zatrzymania](https://github.com/profitia/project-history-repository/commit/7717e7864dba5406d631ee97559665e334659e93). |
| Referencyjny AS-BUILT poprzednika | [FINAL AS-BUILT v1.4](https://github.com/profitia/SG-dev/blob/2f7fe87aaf8dbaa7dc628b1322d0bbb7e6948ae0/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md), freeze 2f7fe87aaf8dbaa7dc628b1322d0bbb7e6948ae0, SHA-256 abd262f752af7d41742cc5618376e6bf75a5237338a23cf83494463466ff004a. [Governance](https://github.com/profitia/SG-dev/actions/runs/48142560285). |
| Dedykowany Codespace / lokalizacja wykonania | DO_USTALENIA przy E1 według obowiązującego modelu. Istniejący profil architecture i .devcontainer/architecture/devcontainer.json. Weryfikacja rzeczywistego przydziału, kosztu i stanu przed operacją. Tożsamość poprzedniego workspace nie przechodzi automatycznie. |
| Punkt wznowienia / odtworzenie | Karta przyjęta merytorycznie, potwierdzony FINAL AS-BUILT poprzednika i pakiet przejścia. Odtwarzalne środowisko, wejścia i dostęp według Canon/runbooks/parallel-development-workspaces-v1.md. |
| Prywatne Preview | DO_USTALENIA dla rzeczywistych projektów w C02. Każdy projekt ma potwierdzony prywatny endpoint, port, wersję, sesję i właściwe prawa. |
| Własny AS-BUILT | PLANNED. Jeden docelowy plik Canon/proposals/bsdc/ARCHITECTURE/bsdc-20261208-snapshot-sdk-parallel-development-as-built.md, ścieżka do potwierdzenia routingiem przed publikacją. Własny freeze: BRAK. |

## Cel biznesowy i decyzja o odrębnej inicjatywie · A

Developer nowego projektu SpendGuru ma móc rozpocząć niezależną iterację na własnej podstawie, kwalifikować dokładne wejścia i dostarczyć sprawdzoną zmianę na Development z minimalną liczbą interwencji Ownera. Obecne piloty dowodzą wartości części mechanizmu. Brak odpornego lifecycle od definicji Karty do konsumpcji hosted ogranicza jego normalne użycie. Odbiorcy to prowadzący projekty, wykonawcy i operatorzy Development, GSL/PMOS oraz niezależni weryfikatorzy.

Nowa Karta wynika z odrębnej decyzji biznesowej zgodnej z §6.6. Szeroki program Development & Release Optimization ma zachować i rozliczyć wyniki wieloprofilowych usprawnień, natomiast następca odpowiada za ukończenie i praktyczną walidację jednej uniwersalnej zdolności rozwojowej. Odrębny cel, własny zakres i odrębny mandat uzasadniają nowe initiativeId. Zmiana czatów zapewnia ciągłość przez wersjonowane źródła.

**Rezultat** ma dwa odrębne punkty odbioru. OPERATIONALLY READY oznacza bezpieczny lifecycle dowiedziony IN VITRO. BUSINESS VALIDATED oznacza pełne BR-01–BR-10 na pięciu rzeczywistych projektach IN VIVO oraz odebrany FINAL-AS-BUILT. Rozliczenie czasu, kosztu, konfliktów, powtórzeń i zaangażowania Ownera ma pokazać wartość w rzeczywistych odcinkach pracy.

## Przyjęty AS-BUILT, luki i wybór · B

**Użyteczna podstawa.** E8-T01 PASS, E8-T02 2/2 w zakresie chronionych kwalifikacji, przyjęta integracja #1512, istniejące worktrees/Codespaces, niezależne kwalifikatory, dowody provisioning, materializacji, konsumpcji, technicznego R0 i istniejący koordynator. Oryginalna kwalifikacja Forecasts odtwarza 1724 wejścia, Finder 1727. Zachowuje się exact Source, policy, run/attempt, proof i zakres pierwotnego odbioru. Lokalny odzysk Forecasts i dokumentacyjny closeout poprzednika nie potwierdzają nowego hosted lifecycle ani reprezentatywnego BR.

**SDK CORE GAP.** PDR i lokalny PMOS potrafią związać Kartę z lokalnym taskiem. Zaufany Source i obie bramki hosted egzekwują task i jego widok. Między tymi odcinkami brakuje egzekwowanego autorytatywnego linku przyjęty PDR–rejestracja PMOS–Source–hosted. Identyczność reservationId i różnica profileId są faktami o obecnych zakresach tożsamości. Weryfikować zaufaną relację i akceptowalność ścieżki, zachowując istniejące algorytmy i historyczne task-only w ich dowiedzionym zakresie. [Potwierdzenie ARCH-BASE-002](https://github.com/profitia/project-history-repository/commit/9aa773a00ecb78c04a231af9c0e64396fc9e96df)

**Pozostałe materialne braki.** Pełne automatyczne wyprowadzenie rezerwacji już od definicji Karty, odrębna rejestracja i idempotentne rozpoczęcie zadania, źródłowo potwierdzona materializacja rzeczywistych wejść, odzysk całej kwalifikacji na właściwej aktualnej authority z obustronnym wiązaniem, odmowy i kompatybilność w obu bramkach, synchronizacja gotowych kandydatów, rzeczywiste private Preview, kwalifikowany batch, wydanie z LKG i odbiór piątki. Wąski zakres normatywny wynika z potwierdzonego rozwiązania. Są to oddzielne warunki, które nie wynikają automatycznie z pozytywnej próby pilota.

**Wariant.** Rozszerzenie istniejących ścieżek zaufania i provisioning oraz integracja ich z istniejącymi kontrolami jest najkrótszą drogą przy potwierdzonych komponentach. Sam reuse pozostawia lukę zaufanego wiązania. Budowa drugiego SDK Core, wrapperów, równoległego rejestru, control plane lub dodatkowej infrastruktury nie ma wykazanej potrzeby. Konkretny format zaufanego wiązania rozstrzyga właściwy producent i GSL na podstawie realnych możliwości bootstrap i hosted, przed implementacją i właściwym exact dopuszczeniem.

## Przepływ i granice · C

1. **Definicja Karty.** Przyjąć właściwy projekt, accepted PDR i initiativeId. Mechanizm wyprowadza logiczną rezerwację Karty przy jej definiowaniu/inicjalizacji w dopuszczonym lifecycle. Gdy nie ma jeszcze realnych wejść, pozostaje rezerwacja logiczna. Zmiana rejestracji, authority lub przyjętej decyzji wymaga aktualnego odczytu. Bootstrap samego następcy używa istniejącej ścieżki opisanej niżej.
2. **Zadanie.** Po osobnej dyspozycji Ownera i właściwym routingu przeprowadzić pmos:begin tam, gdzie profil tego wymaga, jej odczyt i idempotentny provisioning. Rozdzielić kontekst karty i taska, zweryfikować scope, attempt, private workspace i realne wejścia Source. Fizyczny snapshot jest materializowany, gdy istnieją zaufana podstawa i dokładny kandydat.
3. **Iteracja i konflikty.** Odrębne checkouty i Preview umożliwiają zwykłe iteracje bez wspólnego merge/deploy. Wspólne operacje synchronizowane wyłącznie dla materialnych przecięć. Freeze przechowuje BASE/HEAD/TREE, delta, Source, policy, rezerwację i konkretne zależności. Podmiana, obcy kontekst, wygaśnięcie i rzeczywisty drift muszą otrzymać wynik zgodny z zabezpieczeniami.
4. **Kwalifikacja i użycie.** Zaufany snapshot tworzy kwalifikator na authority. Niezależny verifier odtwarza go i rozlicza run/attempt. Oba sprawdzają tę samą trusted tożsamość. Konsument produktowy weryfikuje przyjęty dowód i wiąże go z rzeczywistym workerem. Lokalny wynik służy jako dowód lokalny. Historyczna kwalifikacja jest używalna tylko w potwierdzonym zakresie.
5. **Integracja i release.** Odpowiedzialny właściciel kwalifikuje zgodną kompozycję, rejestruje materialne wyłączenie i dopuszcza chroniony merge wraz z wymaganymi kontrolami resulting main. Development release ma własne exact i zgodę, LKG, rollback, smoke i rzeczywisty odbiór użytkownika. Przy braku wiązania lub odzyskanej ważności zatrzymać jedynie zależną operację.
6. **Recovery.** Zabezpieczyć nieprzyjęte zmiany przed naprawą mechanizmu. Niezmienny R0, dokument przyczyny odmowy i świeża autoryzacja są niezależnymi wejściami. Nieudana próba pozostaje dowodem. Kolejna próba rozlicza materialną zmianę przyczyny i zachowuje dorobek, przyjęte wydania i dane poza automatycznym rollbackiem. Nowy stabilny checkpoint przyjąć niezależnie i powiązać z pierwotnym R0. Brak zaufanego wejścia prowadzi do lokalnego/selektywnego HOLD.

**STOP LOSS / NO MICRO LEGACY.** LEGACY GAP dotyczy historycznego procesu, a SDK CORE GAP powtarza się na czystej, docelowej ścieżce. Wybierać A Native Restart w tej samej biznesowej Karcie, B Legacy Continuity na właściwej chronionej ścieżce lub C Native Successor po odrębnej decyzji biznesowej, zależnie od pozostałego kosztu, czasu, ryzyka, utraty dowodów i wartości produktu. Gotowość nowej metody jest niezależna od migracji, odtwarzania dawnych tożsamości, domknięcia obcych projektów, P1 i starej kohorty. Projekty w pauzie zachowują swój stan. Historyczny materiał służy za referencję. Rozwiązanie nie zmienia UI, więc MagicPath C4 ma N/D.

## Architektura i routing · D

| Powierzchnia | Rola, dane i trust |
| --- | --- |
| Karta i projekt | Canon/proposals/bsdc/ARCHITECTURE, Canon/registries/profitia-projects-v1.json, Launcher, preflight. Authority to SG-dev/main. Dokument jest źródłem decyzji. Dopiero właściwa ścieżka daje mandat. SG2-BASE-019 dla ścieżek Karty i normatywnego przyjęcia. |
| Workspace i profil | scripts/governance/development-bridge.mjs, Canon/registries/development-workspaces-v1.json, Canon/runbooks/parallel-development-workspaces-v1.md, .devcontainer/architecture/devcontainer.json. Istniejący GitHub Cloud/Codespaces. Właściciele produktu odpowiadają za prywatne Preview, role, dane i usługi. |
| Rejestracja i rezerwacja | apps/pmos/src/lib/pmos/execution-registration.ts i scripts/governance/task-sdk-provisioning.mjs. PMOS SG2-BASE-006. Neon pozostaje za istniejącym PMOS i zarejestrowanymi rolami. Granty, bazy i poświadczenia pozostają w istniejących granicach. |
| SDK i widok | packages/platform-contracts/test/sdk-source-context.mjs, apps/architecture-lab/current-sdk-source.json, scripts/governance/task-sdk-snapshot.mjs. Istniejący wspólny Core i ARCH-BASE-002 dla deskryptora. Widoki tasków opisują exact graf, zgodność wsteczna obejmuje historyczne task-only. |
| Zaufane wejście i dowody | Canon/registries/controlled-source-admissions-v1.json, scripts/governance/development-execution.mjs, controlled-package-ci.mjs, task-sdk-snapshot-qualification.mjs, task-sdk-product-proof.mjs; .github/workflows/platform-contracts-ci.yml. GSL SG2-BASE-020 dla wykonawczej ścieżki, SG2-BASE-019 dla przyjęcia normatywnego. Źródło PDR/PMOS jest zaufane i weryfikowane po obu stronach. |
| Konsumpcja produktowa i release | Istniejące task-sdk-product-run-input.mjs, task-sdk-product-runtime.mjs, task-sdk-product-runtime-reader.cjs, task-sdk-reader-coverage.mjs, apps/sg-runtime, apps/dashboard-preview, inne właściwe konsumenty po dopuszczeniu. Produktowi ownerzy odpowiadają za exact oraz rzeczywisty worker, Render Development, usługi i LKG. |

    profitia/SG-dev (main authority)
    ├── Canon/
    │   ├── proposals/bsdc/ARCHITECTURE/…PARALLEL-DEVELOPMENT.md [nowa propozycja PDR]
    │   ├── registries/controlled-source-admissions-v1.json     [istnieje, GSL]
    │   └── runbooks/parallel-development-workspaces-v1.md      [istnieje]
    ├── apps/
    │   ├── pmos/src/lib/pmos/execution-registration.ts          [integracja, SG2-BASE-006]
    │   ├── architecture-lab/current-sdk-source.json            [istnieje, ARCH-BASE-002]
    │   ├── sg-runtime/                                        [konsument produktu]
    │   └── dashboard-preview/                                 [konsument produktu]
    ├── packages/platform-contracts/test/sdk-source-context.mjs  [jeden istniejący Core]
    ├── scripts/governance/                                    [rozszerzenie, GSL SG2-BASE-020]
    │   ├── development-bridge.mjs
    │   ├── task-sdk-snapshot.mjs
    │   ├── task-sdk-snapshot-qualification.mjs
    │   └── task-sdk-product-proof.mjs
    └── .github/workflows/platform-contracts-ci.yml             [istniejący trust i Actions]

Kontrakty wiążą dokładne dane z namespace repo/env/projektu i ważnym zakresem uprawnień. Hosted wykorzystuje zaufane artefakty GitHub i istniejące zasady retencji. PHR i PMOS prowadzą właściwy owner i profil. Proof wykonania nie jest uprawnieniem tożsamości ani przekazaniem danych. Klasa zmiany zaufanej granicy to R4. Izolacja, prywatny dostęp, brak sekretów w dokumentacji, zgodność historyczna, kontrolowany rollback i koszt bez nowej infrastruktury pozostają kryteriami. Ścieżka PDR została odczytowo rozpoznana jako RESOLVED / ALLOWED. Klasyfikacja Code State i właściwy preflight rzeczywistej przyszłej delty obowiązują przed mutacją.

## Roadmapa END-TO-END i rejestr wykonania · E

Przy akceptacji Karty wszystkie taski i etapy miały status **NIE_ROZPOCZĘTY**. Bieżący stan wykonania znajduje się w rejestrze poniżej. Każdy etap ma osobny mandat Ownera, właściwy profil, potwierdzony zakres i limit kosztu oraz rozliczenie ze STOP. Odczyt roadmapy i akceptacja projektu nie uruchamiają wykonania. Równoległość możliwa w obrębie jednego umocowanego etapu, jeśli scope i współdzielone wejścia na to pozwalają. Obowiązuje reuse wyłącznie przy niezmienionych, stosowalnych dowodach. Rejestr w tej Karcie przechowuje później exact taskId, zakres, środowisko, daty, decyzję, PR/SHA/TREE, run/attempt, wyniki, PHR/PMOS, release i następny krok.

### Faza A — IN VITRO · C01

| Etap i zależność | Konkretne zadanie i właściciel | DoD oraz dowód |
| --- | --- | --- |
| E1 baseline i bootstrap. Po publikacji/akceptacji PDR i dyspozycji E1. | **E1-T01** ARCHITECTURE / bez uruchomienia workloadu: potwierdź actual authority, manifest, native i legacy zakresy, pokrycie poprzednich dowodów oraz dopuszczony izolowany checkout. | Exact manifest wejść, przyjęty AS-BUILT, kwalifikacje zaakceptowane tylko dla zgodnego zakresu, readback taska i decyzja o dopuszczonym bootstrap. |
| E1 | **E1-T02** ARCHITECTURE z PMOS i GSL: uzgodnij bieżący punkt R0, authority, właścicieli, procedurę recovery i budżet dalszych kwalifikacji. | Własny punkt odniesienia i plan dowodów z odrębnymi ownerami, sprawdzony routing i brak odziedziczonych grantów. Domknięcie E1 bez CI powtarzającego piloty. |
| E2 zaufana tożsamość. Po E1 i dyspozycji E2. | **E2-T01** SG2-BASE-020 i PMOS SG2-BASE-006 z ARCH-BASE-002: wybierz dokładne źródło PDR→PMOS→Source oraz powiąż oba profile bez zmiany ich algorytmów. | Jawny audytowalny model ufający wyłącznie właściwemu zapisowi, spec odmów podmiany przy zgodnym reservationId, rozliczony wpływ na historyczne task-only. Właściwe przyjęcie chronionej delty przed zapisem. |
| E2 | **E2-T02** GSL i PMOS: wdroż minimalne wiązanie w istniejącej ścieżce w obu bramkach. | Właściwy Native task wykazuje pełne wiązanie. Niezależne przypadki odmowy innej Karty/PMOS/Source/profilu, brak żywych uprawnień dla niedopasowania. Exact zmiany producenta i konsumenta, dowody zgodności wstecznej. |
| E3 lifecycle. Po E2 i dyspozycji E3. | **E3-T01** ARCHITECTURE, PMOS: sfinalizuj rezerwację logiczną podczas definicji Karty oraz inicjalizację zadania z deterministycznym provisioning. | Powtórne wywołania w tym samym kontekście zachowują tożsamość, inna Karta/task pozostaje izolowana. Karta bez realnych wejść kończy się rezerwacją logiczną. Zapisany clean lifecycle i odczyt PMOS. |
| E3 | **E3-T02** GSL, ARCH-BASE-002 i konsument: sprawdź materializację indywidualnego snapshotu z realnych wejść, prywatny kontekst i identyfikowalną ścieżkę od źródła do workera. | Exact authority/HEAD/TREE, kontrakty wejść, kontrola namespace i oddzielny plan weryfikacji hosted. Przy braku realnego wejścia brak fikcyjnego artefaktu. Zgodność obecnych opcji bootstrap. |
| E4 niezależna próba IN VITRO. Po E3 i dyspozycji E4. | **E4-T01** niezależny verifier z PMOS/GSL: przeprowadź clean lifecycle rehearsal, granice scopes, negatywne przypadki, recovery z niezmiennego R0 i zgodność ścieżki legacy. | R0 odczytany niezależnie, zachowany dorobek, kontrolowane odmowy obcego taska, podmiany, wygasłego Source, błędnej rezerwacji i driftu, dobry i zły przypadek udokumentowane. Lokalny dowód opisany jako lokalny. |
| E4 | **E4-T02** zaufany kwalifikator, drugi verifier i właściwy konsument: wykonaj dopuszczoną chronioną kwalifikację po potwierdzeniu zakresu i limitu. | Native qualification i worker consumption z tej samej exact relacji, retrievable oryginały z run/attempt. Historyczne dowody w swoim zakresie. Scope testu adekwatny, bez sztucznego projektu biznesowego. Obowiązkowe kontrole zachowane. |
| E5 odbiór operacyjny. Po E4 i dyspozycji E5. | **E5-T01** ARCHITECTURE, GSL, niezależny verifier i Owner: rozlicz pełne Operational DoD i runbook od definicji do kwalifikacji, integracji, release i recovery. | Potwierdzone techniczne warunki O-01–O-05 i rekomendacja. Przy luce HOLD tylko dotkniętego zakresu i zamknięty zapis próby. |
| E5 | **E5-T02** SG2-BASE-019 i właściwi ownerzy: minimalna kanonizacja w istniejącym BSDC, freeze C01 w jednym AS-BUILT i readback. | Przyjęta exact zmiana lub udokumentowane N/D. Readback dokumentacji i planu operacyjnego, przyjęcie O-06 przez Ownera i OPERATIONALLY READY. Pierwszy AS-BUILT v1.0 obejmuje wyłącznie przyjęty zakres C01. Zamknięcie etapu STOP. |

### Faza B — IN VIVO · C02

| Etap i zależność | Konkretne zadanie i właściciel | DoD oraz dowód |
| --- | --- | --- |
| E6 start rzeczywistych inicjatyw. Po E5 i osobnej dyspozycji E6. | **E6-T01** ARCHITECTURE i Owner: potwierdź pięć realnych, nowych celów biznesowych, ownerów, właściwe Karty i osobne mandaty. | Pięć niezależnych rzeczywistych projektów w normalnym portfelu. Żaden historyczny HOLD ani sztucznie tworzony przypadek nie jest warunkiem wejścia. |
| E6 | **E6-T02** właściciele inicjatyw: użyj przyjętego lifecycle od definicji PDR do rezerwacji i prywatnego Preview dla pięciu projektów. | BR-01: 5/5 ścieżek, realne tożsamości, role, niezależne przestrzenie i wymagane odczyty. Scope i wydatki potwierdzone osobno. |
| E7 iteracje i release. Po E6 i dyspozycji E7. | **E7-T01** ownerzy produktów i koordynator: wykonaj równoległe zmiany, mierz start gotowych kandydatów, wykryj, odłącz i bezpiecznie przywróć materialnie konfliktującą grupę. | BR-02–04, BR-08: nakładanie iteracji, prywatny odbiór, mechanizm konfliktów i recovery z odrębnymi zadaniami i retained evidence. |
| E7 | **E7-T02** GSL, verifier i operatorzy: zamroź compatible batch, wykonaj właściwą kwalifikację, chronioną integrację, resulting main i autoryzowane Development release. | BR-05–07: exact i obowiązkowe dowody, kontrolowany SG2 <60 min, LKG, smoke, faktyczne użycie i odbiór. Docelowy punkt odniesienia około 90 min freeze → acceptance, z jawnym rozliczeniem odchyleń. |
| E8 selektywne uszczelnianie. Po E7 lub jawnej decyzji o zakresie korekty i dyspozycji E8. | **E8-T01** właściwi producenci i verifier: popraw wyłącznie potwierdzone materialne luki, z aktualnym R0 i zachowaniem efektów produktu. | Dokładne powiązanie problemu i wpływu, niezależny dowód kompatybilności i braku utraty dorobku. Jeżeli nie ma luki, dowód oceny i jawne N/D. Rozliczony koszt dodatkowy. |
| E9 odbiór końcowy. Po E8 i dyspozycji E9 następcy. | **E9-T01** ARCHITECTURE i Owner: rozlicz wszystkie BR, czasy, zasoby, decyzje, ponowienia oraz rzeczywisty efekt biznesowy. | Pokrycie BR-01–BR-10, w tym BR-09 i zero możliwych do uniknięcia interwencji Ownera. Osobno provider/owner wait, czas techniczny i koszt. Porównywalny baseline oraz udokumentowane odchylenia. |
| E9 | **E9-T02** ARCHITECTURE, GSL i operatorzy ciągłości: zaktualizuj własny kumulatywny FINAL-AS-BUILT, LCC, PDR, PMOS i PHR według profilu. | BR-10, wersja i freeze przypięte do pełnego SHA, potwierdzona publikacja i readback, odbiór BUSINESS VALIDATED oraz formalne rozliczenie etapu. E9 następcy jest odrębne od nieuruchomionego C05/E9 poprzednika. |

### Operational DoD oraz Business DoD

| Operational DoD | Warunek przed B |
| --- | --- |
| O-01 | PDR, rezerwacja Karty i zadania, odczyt PMOS i require-begin właściwego profilu udowodnione w czystym lifecycle bez zależności od historycznej migracji. |
| O-02 | Jedno egzekwowane powiązanie PDR–PMOS–task–Source–snapshot odczytane przez obie bramki hosted. Ochrona odmowy pozostaje fail-closed. |
| O-03 | Idempotentny provisioning, materializacja z realnego authority, odrębny kwalifikator i niezależny verifier, ślad worker consumption dla właściwego kontekstu. |
| O-04 | Kontrole izolacji i materialnego konfliktu, odtwarzanie R0 po zmianie przyczyny, brak utraty pracy i zachowany task-only/legacy path. |
| O-05 | Obowiązkowa chroniona kwalifikacja i bezpieczna ścieżka do integracji i release z LKG i rollbackiem wykazane przez stosowalne dowody. Brak fikcyjnego wydania i nieautoryzowanych commitów. |
| O-06 | Odtwarzalna instrukcja, minimalna właściwie przyjęta kanonizacja, PDR/PMOS/PHR z readback i jawne przyjęcie operacyjne przez Ownera. |

| Business DoD przeniesione jako wymaganie | Etap i obowiązujący dowód |
| --- | --- |
| BR-01 | E6-T01/T02. Pięć realnych projektów, osobne Codespaces, prywatne Preview, exact rewizje, właściwe prawa i użyteczne usługi. |
| BR-02 | E7-T01. Niezależne nakładające się iteracje bez wspólnego merge/deploy, chronologia i czas do Preview co najmniej dla dwóch ścieżek. |
| BR-03 | E7-T01. Wczesne wykrycie konfliktu Git i materialnego konfliktu semantycznego/kontraktowego, reprodukowalne izolowane próby i czas. |
| BR-04 | E7-T01 oraz E8-T01 według potrzeby. Selektywne wyłączenie, grupa zależności, zgodny skład i świeża kwalifikacja po recovery. |
| BR-05 | E7-T02. Exact HEAD/BASE/TREE/delta/authority, resulting main i selektywny reuse wyłącznie ważnych dowodów. Jawna liczba pełnych przebiegów. |
| BR-06 | E7-T02. Pełny kontrolowany SG2 poniżej 60 min, automatyczny przebieg, pełne pokrycie, oryginał i niezależny natywny weryfikator. |
| BR-07 | E7-T02. Rzeczywiste autoryzowane Development release i funkcjonalny odbiór, exact SHA, deploymenty, LKG, smoke i Preview. Cel orientacyjny 90 min od freeze. |
| BR-08 | E4-T01/T02 i rzeczywista walidacja E7-T01/T02, E8-T01 według potrzeby. Strict, zero bypass, izolacja, odmowy driftu, obcego dowodu i niezgodnych zależności, brak niedozwolonych zapisów. |
| BR-09 | E9-T01. Ready → freeze → qualification → merge → live → acceptance. Zmierz koszty, kolejki, powtórzenia i odrębnie decyzje biznesowe/techniczne, z zerem możliwych do uniknięcia interwencji. Model 10–15 stanowi osobną ekstrapolację, nie próbę piątki. |
| BR-10 | E9-T02. Odtwarzalny runbook, Karta, kumulatywny FINAL-AS-BUILT oraz PMOS/PHR i MEMOROS wg profilu odczytane po publikacji. |

**Koszt i pomiar.** Korzystać z istniejących zasobów. Przed każdym etapem potwierdzić jego limit, płatnika, warunki Source, granty i rzeczywisty dostęp. Pułapy poprzednika pozostają przy poprzedniku. Powtórne pełne CI tylko po materialnej zmianie. Rozdzielić active technical time, owner wait, provider wait, runner-min, koszt cash/compute/storage i liczbę interwencji. Populacja i porównywalność prób mają być jawne. Brak podstawy do obietnicy kwot lub czasu przed pierwszym pomiarem clean lifecycle.


### Rejestr wykonania C01/E1 · 08.12.2026

Mandat Ownera `URUCHOM ETAP E1` obejmuje E1-T01 i E1-T02 w ARCHITECTURE Development. Wspólny `taskId` to `BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E1`. `SCOPE_MATCH = PASS`. Rewizja zaakceptowanego planu `ef988d47e23cf45901c6d91663cece6f014183bd`.

| Etap / task | Stan | Wynik i pozostałe warunki |
| --- | --- | --- |
| C01/E1 | **CZĘŚCIOWY** | Baseline odczytany, PMOS zarejestrowany, R0 utrwalony. Otwarte potwierdzenie limitu dalszych kwalifikacji oraz uzgodnienie planu dowodów z PMOS i GSL. Ślad wykonania i readback według taskId w [prywatnym PHR](https://github.com/profitia/project-history-repository/tree/main/history/2026/12/08). |
| E1-T01 | **ZAKOŃCZONY** | Przypięty AS-BUILT v1.4 i 93 dokładne wejścia. Preflight ARCHITECTURE, `pmos:begin`, odczyt rejestracji i `--require-begin` przeszły. Bootstrap wykonano w odrębnym lokalnym checkoutcie ARCHITECTURE z własnym klonem PHR i zwykłą rolą PMOS. Dedykowany Codespace i Preview nie były potrzebne do tego bootstrapu bez workloadu. |
| E1-T02 | **CZĘŚCIOWY** | Własny R0, routing, granice grantów, procedura recovery i plan dowodów są zapisane. Limit dodatkowych wydatków na dalszą kwalifikację w tym mandacie wynosi 0 USD. Właściciele PMOS/GSL mają odrębne punkty potwierdzenia, a płatnik i pułap wydatków przyszłego wykonania wymagają decyzji przed kwalifikacją. |

**R0-C01-E1.** Authority `profitia/SG-dev/main` na `ef988d47e23cf45901c6d91663cece6f014183bd`, TREE `910761ea6a1eec198708c969f4fad475a8f6b57c`. Manifest `3.56.0`. SHA-256 manifestu 93 wejść `b569c61a05f49dc52ee74d4bf05e84011f63c84004262f1e25e96e8aaf52e946`. Kanoniczny PMOS potwierdził logiczną rezerwację taska. Automatyczny odczyt rezerwacji z samej ścieżki Karty nie zwrócił wpisu. E1 nie nadawał Source Admission i nie materializował snapshotu.

**Reuse i recovery.** E8-T01 PASS, E8-T02 2/2 w granicach [Forecasts](https://github.com/profitia/SG-dev/actions/runs/47646666565) i [Findera](https://github.com/profitia/SG-dev/actions/runs/48073554070) oraz chroniona [integracja #1512](https://github.com/profitia/SG-dev/pull/1512). Lokalny recovery i starszy model task-only pozostają dowodami w pierwotnych kontekstach. SDK CORE GAP zapisano w §B. W recovery zachować R0, cudzy i własny dorobek oraz ślad odmowy. Odtworzyć osobny checkout i konfigurację z runbooka, sprawdzić aktualną authority i ten sam task przy wznowieniu niedomkniętego zapisu, potwierdzić ważność późniejszych dopuszczeń u ich właścicieli.

**Plan dowodów i koszt.** ARCHITECTURE utrzymuje R0 i manifest, SG2-BASE-006 potwierdza PMOS i PHR, SG2-BASE-019 odpowiada za chronioną Kartę, SG2-BASE-020 za dowody zaufanej kwalifikacji, a ARCH-BASE-002 za deskryptor i zgodność zakresu reuse. Późniejsze dowody hosted wymagają właściwego niezależnego weryfikatora i rzeczywistego konsumenta produktowego. E1 zużywa wyłącznie istniejący PMOS i publikację dokumentacyjną z obowiązkowymi kontrolami. Kwalifikacje pilotażowe, dodatkowy Codespace, prywatne Preview i release mają zero uruchomień w E1. Historyczny punkt odniesienia to 90,18 oraz 97,20 runner-min na pilota, z kosztami storage i compute rozliczanymi osobno.

**STOP E1.** E2 pozostaje `NIE_ROZPOCZĘTY` i wymaga odrębnej dyspozycji Ownera.


### Kontynuacja E1-T02 · 09.12.2026

**Wynik E1-T02 i C01/E1 przed końcowym odbiorem: CZĘŚCIOWY.** Budżet rozliczony. DoD E1-T02 pozostaje otwarty w zakresie potwierdzeń właścicielskich: PMOS / SG2-BASE-006, GSL / SG2-BASE-019 i SG2-BASE-020. Dyspozycja Ownera z 09.12.2026 zatwierdziła istniejący R0, routing, recovery oraz podstawę planu dowodów. Wcześniejszy stan wykonania i jego closeout są zachowane jako zapis z 08.12.2026.

**Plan dowodów.** Odczytowa recenzja PMOS potwierdziła zgodność planu, a wcześniejszy mandat recovery nie obejmuje potwierdzenia właścicielskiego dla tej inicjatywy. Wykonawca GSL potwierdził odrębny zakres swojego czynnego mandatu dla Discovery Legacy. Brakuje potwierdzenia planu dowodów w roli GSL dla E1-T02 tej inicjatywy. Odpowiedzialność kwalifikatora, niezależnego weryfikatora i rzeczywistego konsumenta pozostaje rozliczana w granicach właściwych etapów.

**Budżet.** Płatnikiem jest Profitia. Bieżące środki istniejącego konta sprawdzono w panelu rozliczeń. Dla pary dalszych kwalifikacji na standardowych runnerach publicznego repozytorium przyjęto do 120 runner-min i 100 MiB artefaktów. Szacunek do ok. 0,30 USD za storage i compute PMOS w przyjętym wariancie. Pułap planistyczny do 1 USD na parę w istniejących środkach, bez dodatkowych godzin Codespaces ani operacji Render w bazowym wariancie. Szacunek opiera się na 90,18 oraz 97,20 runner-min z przyjętych pilotów i stawkach dostawców. Saldo współdzielone i właściwy mandat będą potwierdzane przy przyszłym wykonaniu. Budżet nie jest rezerwacją puli ani dyspozycją kwalifikacji.

**Ciągłość.** Odrębny task `BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E1-T02-CLOSEOUT-20261209`. Pierwotne rozliczenie E1 i dowody zachowano w [PHR 08.12](https://github.com/profitia/project-history-repository/commit/52ba7b4f24086477cb2a38495beaca6e7dc747f1). Kontynuacja i readback są identyfikowane w [prywatnym PHR](https://github.com/profitia/project-history-repository/tree/main/history/2026/12/09) przez nowy taskId.

**STOP E1.** E2 `NOT_STARTED / NOT_AUTHORIZED`.


### Końcowy odbiór C01/E1 · 09.12.2026

**Bieżący wynik E1-T01, E1-T02 i C01/E1: ZAKOŃCZONY.** E1-T01, R0, routing, recovery oraz podstawa planu dowodów zostały wcześniej przyjęte przez Ownera. Budżet i odpowiedzialność Profitii rozliczono w poprzednim wpisie z 09.12.2026. Przyjęty R0 zachowuje SHA `ef988d47e23cf45901c6d91663cece6f014183bd` i TREE `910761ea6a1eec198708c969f4fad475a8f6b57c`.

| Odpowiedzialność | Odczytowy odbiór planu dowodów E1-T02 |
| --- | --- |
| PMOS / SG2-BASE-006 | **PASS.** Zachowano wcześniejszy techniczny PASS. W nowym ograniczonym umocowaniu potwierdzono przypisanie rejestracji, readbacku, archiwum i recovery do właściwego profilu oraz granicę dowodu PMOS wobec hosted. |
| GSL / SG2-BASE-019 i SG2-BASE-020 | **PASS.** Odrębny przegląd Karty, routingu i aktualnej polityki potwierdził rozdział odpowiedzialności Karty, Source, późniejszej kwalifikacji, niezależnej weryfikacji i konsumenta. Workflow Platform CI ma własną trasę GSL / ARCH-BASE-004. Historyczne task-only pozostają w swoim zakresie. |

**Decyzja Ownera.** Model jednoosobowego Ownera umożliwia odrębne potwierdzenia funkcjonalne przez PMOS i GSL. Oba istniejące konteksty otrzymały ograniczone umocowanie do odczytowej weryfikacji i potwierdzenia tego planu dowodów. Potwierdzenia przypięto do `profitia/SG-dev/main` na `258248d7a94c70ec62a1c51a408573335c56eb86`, TREE `43e25d3b838662af9c39d72f5201422809e1d18d`. Organizacyjny precedens [#193](https://github.com/profitia/SG-dev/pull/193) dotyczy rozdziału czynności w modelu solo. Wyjątek techniczny SRM Staging pozostaje w zakresie jego własnego kontraktu. Umocowanie E1 obejmuje odczytowe potwierdzenia planu. Source Admission, granty, kwalifikacje hosted, chronione operacje techniczne i deployment mają własne bramki oraz mandaty.

**Ciągłość.** Task `BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E1-T02-FINAL-20261209`. Historyczne wyniki i identyfikatory zachowano w [PHR E1](https://github.com/profitia/project-history-repository/commit/52ba7b4f24086477cb2a38495beaca6e7dc747f1) i [PHR kontynuacji](https://github.com/profitia/project-history-repository/commit/ce6b9850d223e97cc49e28a799823ee9faaad1ec). Oba potwierdzenia, publikację i readback przypisano do nowego taskId w [prywatnym PHR](https://github.com/profitia/project-history-repository/tree/main/history/2026/12/09).

**STOP E1.** E2 `NOT_STARTED / NOT_AUTHORIZED`.

### Rejestr wykonania C01/E2 · 09.12.2026

Task `BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E2`, profil ARCHITECTURE Development, `SCOPE_MATCH = PASS`. E2 uruchomiono odrębną dyspozycją po odbiorze E1. E1 i przyjęty R0 zachowano.

| Zakres | Wynik | Dowód i brakujące kryterium |
| --- | --- | --- |
| E2-T01 | **CZĘŚCIOWY** | Zaproponowano powiązanie przez istniejący rejestr zaufanych Source Admissions. Rekord łączy dokładną przyjętą Kartę, zweryfikowany odczyt PMOS oraz tożsamość taska i profilu ustaloną istniejącym algorytmem. Ustalono odmowy i zgodność historycznych ścieżek task-only. DoD wymaga jeszcze przyjęcia dokładnej delty R4. |
| E2-T02 | **CZĘŚCIOWY** | W izolacji przygotowano propozycję kwalifikatora, niezależnej weryfikacji i bramki rzeczywistego konsumenta w Platform CI. 13 lokalnych kontroli celowanych i 10 regresji SDK przeszło. Odbiór wymaga chronionej integracji oraz rzeczywistego kandydata Native SG2 z odrębnym dopuszczeniem Source i dowodami obu bramek. Kwalifikacje hosted 0/1 pary. |
| C01/E2 | **CZĘŚCIOWY** | Rozliczenie według taskId w [prywatnym PHR](https://github.com/profitia/project-history-repository/tree/main/history/2026/12/09). Zatwierdzony zakres roadmapy i DoD obowiązuje. |

Prywatną propozycję identyfikują BASE `d569f552cfa4aee1b3a892210170a9652d0fef2d`, HEAD `e964b7d0bb22dcb7d7f2fb5f1a3178b805d6e75d`, TREE `73e65008cfd8a3c7f803e07ac1c560db23a4a18b` i SHA-256 patcha `c0ca49667624d65ca8f59ba4cd69d68880c9d7fd84c172cbeb6439d0f619d11a`. Zmiana wspólnej polityki Platform CI wymaga koordynacji integracji przez GSL tam, gdzie dotyka aktywnego dowodu. P1 pozostaje w zakresie SG2.

Koszt dodatkowy kwalifikacji E2 wyniósł 0 USD. Plan mieści jedną parę w 120 runner-min i 100 MiB, z szacunkiem do ok. 0,30 USD i pułapem 1 USD. Przed dispatch wymagany jest odczyt aktualnych zależności i środków.

**STOP przed E3.** E3 `NOT_STARTED / NOT_AUTHORIZED`.

### Końcowy rejestr wykonania C01/E2 · 09.12.2026

`SCOPE_MATCH = PASS`. Task ARCHITECTURE Development `BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E2-EXACT-GO-20261209`, PMOS `cmxg0kyax0000jq0lqna9cdpi`. R0 `ef988d47e23cf45901c6d91663cece6f014183bd`, TREE `910761ea6a1eec198708c969f4fad475a8f6b57c`. Zachowano wcześniejsze zapisy i decyzje Karty.

| Zakres | Wynik | Odbiór |
| --- | --- | --- |
| E2-T01 | **ZAKOŃCZONY** | Przypięta Karta `ef988d47e23cf45901c6d91663cece6f014183bd` i blob `090beab6aa7b6508c98431c226d66f4a1cd4d6f2` wraz z rzeczywistym odczytem PMOS, tożsamością taska i profilem wiążą dokładne Source w istniejącym rejestrze. Deltę R4 przyjęto zwykłą chronioną ścieżką. 23 przyjęte kontrole obejmują odmowy dla podmiany Karty, PMOS, Source lub profilu w tej samej rezerwacji i zgodność historycznego task-only. [R4 #1528](https://github.com/profitia/SG-dev/pull/1528) · [Odbiór wynikowy](https://github.com/profitia/SG-dev/actions/runs/48308746538) |
| E2-T02 | **ZAKOŃCZONY** | Native pilot SG2 #1532 z rzeczywistym PMOS `cmxfvbe4j0000vhpfrlr63i48` przeszedł kwalifikator i niezależną weryfikację, a kontrolowany konsument wykonał test `supplier.report.read`. Oryginalny ślad tego workera zawiera wywołanie resolvera SDK, asercję digestu i wykonanie zwykłego handlera z rzeczywistym audytem w izolowanej bazie testowej. Scope dopuszczenia `SOURCE_VALIDATION_ONLY`. Historyczna ścieżka dowodu task-only pozostaje osobno związana z własnymi wejściami. [Pilot](https://github.com/profitia/SG-dev/pull/1532) · [Kwalifikacja](https://github.com/profitia/SG-dev/actions/runs/48333178958) · [Niezależna weryfikacja](https://github.com/profitia/SG-dev/actions/runs/48333178958/job/148407315944) · [Konsument](https://github.com/profitia/SG-dev/actions/runs/48336702020/job/148419642458) · [Oryginalny ślad workera](https://github.com/profitia/SG-dev/actions/runs/48336702020/artifacts/16303189773) |
| C01/E2 | **ZAKOŃCZONY** | Wykonano jedną parę hosted i rozliczono DoD obu tasków. [Closeout pilota SG2](https://github.com/profitia/project-history-repository/blob/899aa6f5df4c116be203d849f53ebc7e967b9b9b/history/2026/12/09/2026-12-09-16-10-46Z__sg2-bsdc-20261208-snapshot-sdk-parallel-development-c01-e2-sg2-worker-pilot-20261209/handoff.md). Końcowy closeout ARCHITECTURE jest powiązany z powyższym taskId w [prywatnym PHR](https://github.com/profitia/project-history-repository/tree/main/history/2026/12/09). |

**Autoryzacja i authority.** DEC‑01 i DEC‑03 objęły R4 #1528, wynikowy `637c4d9ed5f5df82fafb1e0326fb088a5e533093`, TREE `dae510164b02e8a000a017911a29597ca6380445`. DEC‑02 i DEC‑04 objęły Source #1530, wynikowy `a083973fe58125c9e83fd8db1c0df5ed11df08df`, TREE `1d23eeb90fe4caba317ab6d4d4dcbdb63e15eff1`, digest `669f546a73e0bebe63eafad06824b55962865060d5a8433f340e2b33cbdd44ab`. Oba scalenia miały aktywny strict i pustą listę bypassów. Zachowano oba historyczne FAIL `CONTROLLED_VALIDATION_REQUIRED_FOR_EXACT_SHA`. Wynikowe Governance i trzy profile oraz oryginalne proof SG2 i natywne weryfikatory przeszły. Source obowiązuje przez 168 godzin od 09.12.2026 16:10 CET do 16.12.2026 16:10 CET. [Wynikowy Source](https://github.com/profitia/SG-dev/actions/runs/48326606799) · [Oryginalny proof SG2](https://github.com/profitia/SG-dev/actions/runs/48326606799/artifacts/16298537319)

**Exact pilot i koszt.** HEAD `1c8e2fbfac3ebdb0b1befd2e4a06512e882e1ad3`, TREE `5cfe3d2204d2905e6a74cf3d7cc3ff4e7b1ac2c6`, snapshot SHA-256 `1ffac592c2284a92a061f64e4c5b221367d1c16dd74d2b98bb457b53aacabb3f`, 1724 fizycznych wejść. Jedna para użyła 80,35 runner-min i 166 170 B artefaktów w limicie 120 runner-min i 100 MiB. Obliczenia na standardowych runnerach publicznego repozytorium miały taryfę 0 USD. Zatwierdzony pułap dodatkowego kosztu pary wynosił 1 USD, a płatnikiem jest Profitia. Kwalifikacje odbyły się w izolowanych runnerach Development. [Oryginał snapshotu](https://github.com/profitia/SG-dev/actions/runs/48333178958/artifacts/16298393391)

**STOP przed E3.** E3 `NOT_STARTED / NOT_AUTHORIZED`.

### Końcowy rejestr wykonania C01/E3 · 09.12.2026

| Zakres | Wynik | Odbiór |
| --- | --- | --- |
| E3-T01 | **ZAKOŃCZONY** | [R4 #1534](https://github.com/profitia/SG-dev/pull/1534) ustanowił automatyczne wyprowadzenie rezerwacji z rzeczywistej Karty. Powtórzenie zachowało rezerwację, inna Karta ma odrębny profil, a taski tej Karty mają różne rezerwacje. Zwykły `require-begin` potwierdził obie istniejące rejestracje PMOS. Ścieżka bez aktywnego Source pozostawiła wyłącznie rezerwację logiczną. Lokalnie 24/24 ukierunkowanych kontroli PASS. [Wynikowy Governance R4](https://github.com/profitia/SG-dev/actions/runs/48366304021) |
| E3-T02 | **ZAKOŃCZONY** | [Source #1535](https://github.com/profitia/SG-dev/pull/1535) zachował 53 wcześniejsze wpisy. Jeden nowy wpis `SOURCE_VALIDATION_ONLY` jest skuteczny od 9 grudnia 21:15 CET do 16 grudnia 21:15 CET. Snapshot z 1724 fizycznych wejść ma digest rekordu `cdbdbc3be7e8d226d6b49e9d2a175ff8867ca9197a306446e9a3ed9a1c263137`. Lokalny test Architecture Lab przeszedł 1/1 i dwukrotnie potwierdził użycie tego samego widoku SDK. Próba w obcym namespace została odrzucona. [Oryginalny lokalny dowód](https://github.com/profitia/project-history-repository/blob/5696702aac7af435055b84d10904bca79b7c31ba/reports/2026/12/09/ARCHITECTURE/BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E3/odbior/README.md) |
| C01/E3 | **ZAKOŃCZONY** | Oba techniczne DoD spełnione w Development przy jednym SDK Core i zachowanym wiązaniu E2. Odrębną kwalifikację hosted i niezależną próbę całego lifecycle przewiduje E4. [Plan E4](https://github.com/profitia/project-history-repository/blob/64952869de6b6ec031779519275b88008531c6c4/reports/2026/12/09/ARCHITECTURE/BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E3/E4-HOSTED-VERIFICATION-PLAN.md) |

**Authority i exact dowody.** Wynikowy main integracji Source `2fd1d1c5b12c06fce74d2b6f6d904d23096a2b7c`, TREE `d85f21dba83b7fae5ded021f070cb4184c8170dc`. Lokalny transport Source HEAD `47a1d5fb3be2a14514b9743b2e906781aa9733cc`, TREE `a47fe56636426a818ffed08cab9530a2250753d1`, Source digest `2fe99e27d438b86b86cd7853c5e4c8ef0776e8598830cef2e6c472a64bfe8c2a`. Prowadzący `BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E3`, PMOS `cmxgcuyun0000f95jbfwzzdp4`. Konsument `BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E3-T02-SDK-CONSUMER`, PMOS `cmxgd0n4n0000iwrusq03qce9`.

**Kwalifikacja i koszt.** E3-DEC-01, E3-DEC-02 i zaktualizowana E3-DEC-03 rozliczone w ich dokładnym zakresie. Pierwotne odmowy SG2 zachowano. Wynikowe SG2 i SRM mają PASS i oryginalne dowody z próby 1. Architecture ma PASS po jednorazowym, selektywnym ponowieniu testu przerwanego przez utratę połączenia PostgreSQL. Potwierdzono oryginalny `AUTHORITY_MAIN_VALIDATION` i niezależny odczyt. Przed tym wpisem wykorzystano 207,00 runner-min, w tym 48,32 na odświeżenie okna i 7,37 na ponowienie Architecture. Nie uruchomiono dodatkowej pary hosted SDK ani nowych zasobów. Zachowano pierwotny R0 `ef988d47e23cf45901c6d91663cece6f014183bd` i przyjęty zasięg E2. [Resulting Platform CI](https://github.com/profitia/SG-dev/actions/runs/48387656228/attempts/2) · [Dowód SG2](https://github.com/profitia/SG-dev/actions/runs/48387656228/artifacts/16329514366) · [Niezależna weryfikacja](https://github.com/profitia/SG-dev/actions/runs/48387656228/job/148629113389) · [Pełny odbiór i oś czasu](https://github.com/profitia/project-history-repository/blob/5696702aac7af435055b84d10904bca79b7c31ba/reports/2026/12/09/ARCHITECTURE/BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E3/odbior/README.md)

**STOP przed E4.** E4 `NOT_STARTED / NOT_AUTHORIZED`.

### Końcowy rejestr wykonania C01/E4 · 10.12.2026

| Zakres | Wynik | Odbiór |
| --- | --- | --- |
| E4-T01 | **ZAKOŃCZONY** | Niezależne izolowane odtworzenie R0 zachowało dorobek Discovery. Potwierdzono historyczny task-only oraz 10/10 lokalnych kontroli, w tym deterministyczność, izolację i wymagane przypadki odmowy. Świeży pozytywny Native po aktywacji Source zweryfikował dwa fizyczne odczyty ze snapshotu 1724 wejść. [Niezależny odbiór lokalny](https://github.com/profitia/project-history-repository/blob/f2c66d5918aa706ec53b0d5ba1a82bd74855e914/reports/2026/12/09/ARCHITECTURE/BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E4/odbior/README.md) |
| E4-T02 | **ZAKOŃCZONY** | Jedna para hosted, oba joby PASS, attempt 1. Kontrolowany worker `supplier.report.read`, attempt 1, użył tego samego dokładnego snapshotu. PASS testu Prisma i audytu dwóch organizacji. Sześć wywołań zweryfikowanego resolvera w pliku testu. [Kwalifikacja](https://github.com/profitia/SG-dev/actions/runs/48436233801/attempts/1) · [Niezależny job](https://github.com/profitia/SG-dev/actions/runs/48436233801/job/148775903149) · [Oryginał workera](https://github.com/profitia/SG-dev/actions/runs/48438840046/artifacts/16354040824) |
| C01/E4 | **ZAKOŃCZONY** | DoD obu tasków pokryte w Development. Dowody E2 i E3 zachowano w ich przyjętym zakresie. [Oryginały, dokładne powiązania i rozliczenie](https://github.com/profitia/project-history-repository/blob/f2c66d5918aa706ec53b0d5ba1a82bd74855e914/reports/2026/12/09/ARCHITECTURE/BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E4/odbior/README.md) |

**Source i authority.** E4-DEC-01 objęła [chroniony Source #1538](https://github.com/profitia/SG-dev/pull/1538). Przyjęto `de5566490e2afbf7fc654246187348b7406d6e61`, TREE `5fe87b5fd949301d78ca40411a78899cd18221aa`, po decyzji exact GSL §11.4 ust. 3, z aktywnym strict i pustą listą bypassów. Zachowano pierwotne odmowy SG2. [Wynikowy Platform CI](https://github.com/profitia/SG-dev/actions/runs/48414421325/attempts/1) oraz [oryginalny dowód SG2](https://github.com/profitia/SG-dev/actions/runs/48414421325/artifacts/16341893582) przeszły niezależny odczyt. Source E4 `SOURCE_VALIDATION_ONLY`, digest `179aef0a1ba00fa9be5f62c63c4a2858aa28b567792eacad4cb1ffa2d04daf26`, jest skuteczny od 10.12.2026 01:00 CET przez 168 godzin. Oba transporty zachowały przyjęty zakres.

**Exact kandydat i koszt.** [PR #1540](https://github.com/profitia/SG-dev/pull/1540) · BASE `61d3f3588aecb69598b2c7ab4a8c9c9fb0dc8d50`, HEAD `7a59bcf70e7e0fbe9ab42a724c542dc6f736517d`, TREE `db59e87d21f379383abe9ab2f99ad4465f256ec1`, snapshot `81afebb777189ce32abae39502dfb1a75e4f9c36fb5c190e2d1a74e4c6a53e1a`. Prowadzący `BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E4`, PMOS `cmxglut1v00002ii41fpn8nkt`, konsument `BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E4-T02-SDK-WORKER`, PMOS `cmxgluu6u0000ys2t63left2c`. Hosted z workerem zużyły 87,30 runner-min i 166 165 B. Zwykłe CI przed tym wpisem zużyło 222,15 runner-min po kwalifikacji transportu i dłuższym resulting SG2. Standardowe publiczne runnery kosztowały 0 USD. Wykonano 0 ponowień jobów i 0 dodatkowych interwencji Ownera po E4-DEC-01. Zachowano niezmienny R0 `ef988d47e23cf45901c6d91663cece6f014183bd` i zakres wcześniejszych dowodów.

**STOP przed E5.** E5 `NOT_STARTED / NOT_AUTHORIZED`.

### Odbiór techniczny C01/E5 i stan O-06 · 10.12.2026

| Zakres | Stan | Dowód i ciągłość |
| --- | --- | --- |
| E5-T01 | **CZĘŚCIOWY · O-01–O-05 PASS** | O-01–O-05 PASS. Niezależny odczyt pokrył rzeczywistą kwalifikację, izolowane recovery, historyczny konflikt i stosowalny przykład release z LKG i ścieżką rollbacku. Uzupełnienie runbooka oczekuje na chronioną publikację. [Macierz dowodów w AS-BUILT v1.0](https://github.com/profitia/SG-dev/blob/be324a5aff9c731a5cdb8e6347a794dc6897fd59/Canon/proposals/bsdc/ARCHITECTURE/bsdc-20261208-snapshot-sdk-parallel-development-as-built.md#rozliczenie-o-01o-06) |
| E5-T02 | **CZĘŚCIOWY · O-06 HOLD** | Minimalna zmiana normatywna `N/D`. Utrwalono [AS-BUILT v1.0](https://github.com/profitia/SG-dev/blob/be324a5aff9c731a5cdb8e6347a794dc6897fd59/Canon/proposals/bsdc/ARCHITECTURE/bsdc-20261208-snapshot-sdk-parallel-development-as-built.md). Doprecyzowanie [istniejącego runbooka](../../../runbooks/parallel-development-workspaces-v1.md) wymaga przypięcia exact następcy i spójnego deskryptora SDK. Jawny odbiór Ownera następuje po publikacji i readbacku uzupełnienia. Profilowy closeout E5 pozostaje wymagany. |
| C01/E5 | **CZĘŚCIOWY · O-06 HOLD** | Task `BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E5`, profil ARCHITECTURE Development, PMOS `cmxh4ousa0000dl8u9zcl4mp4`. Przyjęty wynik E4 i zakończone rejestracje zachowano. |

**Freeze C01.** Stan implementacji `07d1982ba48048e652baa899ac15ee3431651bea`, TREE `7aab6aab1ddbb8d7dd79573844bb1918732a7d0e`. Wersja AS-BUILT v1.0 ma osobną dokładną rewizję dokumentacji `be324a5aff9c731a5cdb8e6347a794dc6897fd59`, TREE `e85bb2ae17aa632f2f2f65f638bd9d7b896948e8`. R0 `ef988d47e23cf45901c6d91663cece6f014183bd` zachowano. Protected publikacja nie wymaga nowej kwalifikacji hosted ani wydania produktu.

**LCC.** Zakres przekazania operacyjnego obejmuje udowodniony lifecycle Development. Punkt odniesienia to freeze v1.0, odpowiedzialność prowadzącego jest w ARCHITECTURE, a obsługa Source i runtime pozostaje u właściwych ownerów. LCC pozostaje `NOT_STARTED` do odbioru i rzeczywistego przekazania zakresu. Walidacja piątki pozostaje zadaniem C02.

**STOP przed E6.** E6 `NOT_STARTED / NOT_AUTHORIZED`.

### Końcowy odbiór C01/E5 · 10.12.2026

**Decyzja Ownera O-06 ACCEPTED.** Dnia 10.12.2026 Owner przyjął O-01–O-06 i gotowość operacyjną w udowodnionym zakresie C01 IN VITRO. Dyspozycja `01a26010-33a4-7d21-9a4c-260fa2c2ba5a` przyjmuje historyczny zakres wydania Dashboard Development #1326 oraz wynik `N/D` dla dodatkowych zmian normatywnych BSDC, Launchera i manifestu. [Przyjęty pakiet O-06](https://github.com/profitia/project-history-repository/blob/78a214a67acd475a444c3b2f284b978761f359f1/reports/2026/12/10/ARCHITECTURE/BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E5/O06/README.md)

| Kryterium | Wynik |
| --- | --- |
| O-01–O-05 | **PASS** w przyjętym zakresie. Zachowano oryginały dowodów, granice E4 oraz historyczny zakres LKG i rollbacku wydania #1326. |
| O-06 | **PASS — OWNER ACCEPTED**. Przyjęto istniejący runbook, AS-BUILT v1.0, exact authority i udokumentowane granice. |
| E5-T01 | **ZAKOŃCZONY**. Rozliczono O-01–O-06 i zweryfikowano opublikowany runbook. |
| E5-T02 | **ZAKOŃCZONY**. Utrwalono freeze, odczyt Karty, AS-BUILT i runbooka oraz decyzję Ownera. |
| C01 | **OPERATIONALLY READY w zakresie IN VITRO od potwierdzonego formalnego `CLOSEOUT_COMPLETE`**. Do tego czasu zapis dokumentuje odbiór Ownera i otwartą czynność formalną. [Końcowy readback C01](https://github.com/profitia/project-history-repository/blob/main/reports/2026/12/10/ARCHITECTURE/BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E5/CLOSEOUT/C01-FORMAL-CLOSEOUT.json) |

| Punkt odniesienia | SHA | TREE |
| --- | --- | --- |
| R0 | `ef988d47e23cf45901c6d91663cece6f014183bd` | `910761ea6a1eec198708c969f4fad475a8f6b57c` |
| Freeze implementacji C01 | `07d1982ba48048e652baa899ac15ee3431651bea` | `7aab6aab1ddbb8d7dd79573844bb1918732a7d0e` |
| Freeze AS-BUILT v1.0 | `be324a5aff9c731a5cdb8e6347a794dc6897fd59` | `e85bb2ae17aa632f2f2f65f638bd9d7b896948e8` |
| Przyjęta authority operacyjna i runbook | `c99c30d24ba3b93d1cca5031948180d330ea0bd9` | `8a385ddd561c5b1a3315f5fa540d68907a79f0a7` |

**Runbook i kwalifikacja.** Opublikowany runbook ma SHA-256 `284390cafb9c46f6a1269e7d8a8734a6eebcce84431d3afc88f7a8b28a1fe734`. Chroniona integracja #1544 i wynikowe CI trzech profili przeszły. Natywny verifier i GSL potwierdzili oryginalny dowód SG2. Rozliczenie zachowuje historyczne odmowy, oddzielne freeze i dotychczasowe dowody E1–E5. [Runbook](https://github.com/profitia/SG-dev/blob/c99c30d24ba3b93d1cca5031948180d330ea0bd9/Canon/runbooks/parallel-development-workspaces-v1.md) · [Platform CI](https://github.com/profitia/SG-dev/actions/runs/48539834040/attempts/1)

**Formalny closeout.** Istniejący task `BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E5` i PMOS `cmxh4ousa0000dl8u9zcl4mp4` są podstawą profilowego zamknięcia ARCHITECTURE Development i readbacku PHR. Zbiorcze rozliczenie czasu i kosztu jest częścią końcowego readbacku.

**STOP przed E6.** E6 i C02 `NOT_STARTED / NOT_AUTHORIZED`. Walidacja biznesowa pozostaje w zakresie odrębnego C02.


## Bootstrap tej inicjatywy i przekazanie · F

Po zatwierdzeniu właściwego zapisu użyj aktywnego Launchera URUCHOM BSDC v1.3 do utworzenia jednego roboczego PDR pod potwierdzoną ścieżką. Jeżeli PDR został już odczytany z GitHuba, użyj WZNÓW BSDC v1.3 pod tym samym initiativeId. Rejestracja i workspace wynikają dopiero z realnego odczytu i właściwej dyspozycji. Do pierwszego autoryzowanego E1 wystarcza istniejąca chroniona ścieżka Development z PMOS i exact governance. Właściwy wykonawca w izolowanym workspace odczytuje manifest i profile, ustala actual host conversation ID, wykonuje preflight, pmos:begin jeśli właściwy i ponowny preflight z require-begin. E1 nie wymaga produkcyjnego opracowania rezerwacji metodą, której ukończenie jest celem następcy. Jeśli aktywny mechanizm zwróci autentyczną rezerwację w swoim zakresie, zachować jej readback. Jej brak nie jest dowodem gotowości ani zgodą na sztuczne wypełnienie.

**Rejestr decyzji.** Owner przyjął nowy cel biznesowy, Kartę, roadmapę i DoD 08.12.2026 (`01a25719-c311-7d53-a7a6-fbd99c2e7d1d`). Plan opublikowano na podstawie potwierdzonego freeze. Odczytany SHA tej publikacji utrwala właściwy wpis PHR. Uruchomienie każdego etapu pozostaje odrębną decyzją. Po przekazaniu funkcji do używania prowadzić LCC w tej Karcie. Obecny LCC_STATUS=NOT_STARTED. Przydział zasobów, poświadczeń i wydatków: oczekuje na właściwy mandat. Otwarte technicznie są zaufany nośnik wiązania, budżety i realni ownerzy pięciu projektów, właściwe dopuszczenia i aktualny odczyt źródeł.

| Kryteria BSDC | Stan projektowy i odesłanie |
| --- | --- |
| A1/A2/A3/A4 | Ujęte odpowiednio w problemie, ownerach, dwóch wynikach i granicy zakresu w §A. |
| B1/B2/B3/B4 | Ujęte w przyjętym baseline, gapach, porównaniu i doborze wariantu w §B. |
| C1/C2/C3/C4/C5 | Ujęte w przepływie, guardach, wyłączeniach, N/D MagicPath i testowalnym odbiorze w §C i §E. |
| D1/D2/D3/D4/D5/D6 | Ujęte w §D oraz metryce. Routing Karty odczytany. Stan i exact przyszłej zmiany kontrolera pozostają do weryfikacji w E1/E2. |
| E1/E2/E3/E4/E5/E6 | Roadmapa, ownerzy, zależności, testy i FINAL-AS-BUILT w §E. Budżet i runtime zostaną zatwierdzone przy właściwych mandatach. |
| F1/F2/F3/F4 | Decyzje i ograniczenia oraz handoff w §F. F3 oczekuje niezależnego odbioru, publikacji PDR i akceptacji po exact odczycie. |

**Referencje wspólne:** [kanon i Launcher na authority](https://github.com/profitia/SG-dev/blob/280cf6d7f817871288808a504523a57810a59ec7/Canon/v1.3-business-solution-design-and-canonization-canon.md) · [strategia STOP LOSS](https://github.com/profitia/project-history-repository/commit/c87c5424ad43095e74e33f105029d04feb0cb288) · [wynik readiness poprzednika](https://github.com/profitia/project-history-repository/commit/9294cb7f08c5e6feccba8abbbd4a035f27a520ec) · [checkpoint krok 1](https://github.com/profitia/project-history-repository/commit/7717e7864dba5406d631ee97559665e334659e93).
