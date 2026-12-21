# Karta Projektu — SpendGuru Development & Release Optimization
## Karta v0.9 — C03 Continuous Integration Coordinator & Selective Batch Release | 2026-11-30

| Pole | Wartość |
| --- | --- |
| Status C01 | **ZAKOŃCZONY W OGRANICZONYM ZAKRESIE BIZNESOWYM · OWNER_ACCEPTED (DEC-24)**. Niezależne projekty mogą pracować zwykłą chronioną ścieżką. E2 i niewykonana część trwałej automatyzacji pozostają w backlogu. |
| `initiativeId` | `ARCH-DEV-RELEASE-OPT-20261121` |
| `projectKey` / owner merytoryczny | **ARCHITECTURE** / właściciel Profitia (decyzje biznesowe) |
| Współpracujące profile | SG2, SRM i właściwi ownerzy wspólnych kontraktów |
| Repozytorium authority | `profitia/SG-dev` / `main` |
| Stały workspace inicjatywy | [ARCH-DEV-RELEASE-OPT](https://github.com/codespaces/cuddly-space-orbit-6vpqr7qg7j62xvp9) · ARCHITECTURE Development · C04/E8 i kolejne cykle zgodnie z §15.9 |
| Ścieżka Karty | `Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization.md` |
| Kanon rozwiązania | [Projekt kanonu v0.3](../../spendguru-development-release-optimization-canon-v0.3.md) |
| Zamrożona baza AS-IS | [SpendGuru-audyt-AS-IS-2026-11-21.md](https://github.com/profitia/spendguru/blob/7d10fec73cd69194523b320faf397982d9a8fd04/docs/audits/2026/11/21/SpendGuru-audyt-AS-IS-2026-11-21.md) (`ASIS-REF-01`, SHA-256 `5ee32757fe85896ab14089bd936f41a8c0fd283db67b672a60d8427a49e40683`) · prywatne repozytorium, SHA-256 potwierdzony po ponownym odczycie |
| Metodologia | **BOE v1.1 i Karta inspirowana BSDC v1.1** (DEC-01, decyzja właściciela z 21.11.2026). C02 stosuje BSDC v1.2. |
| Mandat historyczny C01 | **DEC-24 · IMMEDIATE DEVELOPMENT RESTORATION.** Przywrócono zwykłą ścieżkę SG2, SRM i ARCHITECTURE oraz zdjęto blokadę koordynacyjną #1344. Globalna aktywacja GV-02 i auto-merge pozostają HOLD. |
| Odbiór E1 | **OWNER_ACCEPTED / SUCCESS** · 21.11.2026 |
| Status C02 / E6 | **C02 ZAKOŃCZONY · E6-T01–T02 i C02/QW-01–06 PASS · 30.11.2026.** Pełny SG2 28 min 12 s. Dowody techniczne, FINAL-AS-BUILT v1.1 i zamknięte continuity trzech profili w §11.9. |
| Status C03 / E7 | **W TOKU · P1 selektywnie zawieszony z powodu wspólnych wejść SDK. P0/P2 kontynuowane niezależnie w granicach mandatu.** Mandat i kryteria odbioru w §14. Zmiana kolejności w §15.7. |
| Status C04 / E8 | **URUCHOMIONY PRZEZ OWNERA · W TOKU.** Mandat i dowody w §15.7.7. |

## 1. Potrzeba biznesowa i rezultat

**Problem:** tworzenie, testowanie, dopuszczanie i wydawanie nawet prostych poprawek SG2/SRM wymaga nadmiernej liczby operacji, ponowień CI, dodatkowych PR-ów polityki, technicznych decyzji i nieprzewidywalnego czasu dojścia do działającego Development.

**Rezultat:** bezpieczny, możliwie autonomiczny przepływ „zaakceptowana potrzeba → implementacja → niezależna walidacja → integracja → rzeczywiście działające i odebrane Development”, w którym obciążenie właściciela jest proporcjonalne do ryzyka.

**Nie rozwiązujemy w tym projekcie:** funkcjonalności produktowych, bieżących awarii SG2/SRM, przeniesienia repozytoriów na organizację GitHub ani organizacji migracyjnego freeze. Po **formalnym zamknięciu obecnego projektu** planowana jest **oddzielna inicjatywa migracji SpendGuru na konto organizacji GitHub**. Obecne usprawnienia muszą być przenośne i możliwe do wykorzystania także po tej migracji; migracja **nie jest zadaniem obecnego backlogu**.

### 1.1. Nadrzędne ograniczenie · Existing Infrastructure First

**Decyzja Ownera z 06.12.2026.** Wszystkie obecne i przyszłe etapy ARCH-DEV-RELEASE-OPT-20261121 opierają się na istniejącej infrastrukturze i przyjętym ekosystemie SpendGuru: GitHub.com, GitHub Actions, Codespaces, Render, Neon oraz istniejących komponentach Architecture Platform i Governance Source Layer.

Zakres wyklucza GitHub Enterprise Server, równoległą infrastrukturę governance, dodatkowe serwery i usługi infrastrukturalne, dodatkowe platformy CI/CD, nowe płatne komponenty infrastrukturalne oraz zmianę providera na potrzeby pojedynczego problemu. Planowana migracja konta do GitHub Organization jest odrębną inicjatywą i ma własne dopuszczenia.

Optymalizacja zmniejsza złożoność i koszty utrzymania przez ponowne wykorzystanie istniejących komponentów oraz eliminowanie zbędnych operacji. Jeżeli dana gwarancja bezpieczeństwa jest niedostępna w istniejącym środowisku, właściciel odpowiedniej powierzchni dokumentuje dokładne ograniczenie, stosowalne rozwiązania i ich granice. Ograniczenie wykonania obejmuje wyłącznie zależny zakres, z zachowaniem obowiązujących kontroli. P2 utrzymuje HOLD do natywnego dowodu odmowy zapisu przy wygasłej atestacji.

## 2. Zamrożony AS-IS — fakty i ograniczenia

**Źródło:** [SpendGuru-audyt-AS-IS-2026-11-21.md](https://github.com/profitia/spendguru/blob/7d10fec73cd69194523b320faf397982d9a8fd04/docs/audits/2026/11/21/SpendGuru-audyt-AS-IS-2026-11-21.md) (`ASIS-REF-01`, SHA-256 `5ee32757fe85896ab14089bd936f41a8c0fd283db67b672a60d8427a49e40683`). czterotygodniowy pomiar od 24 października do 21 listopada 2026. Punkt startowy to najpóźniejszy z dostępnych sygnałów otwarcia PR-u, zapisu końcowego commitu i przejścia do `Ready for review`. Punkt końcowy to pierwsze udane wdrożenie na właściwej usłudze Render, które potwierdziło oczekiwaną zawartość badanych plików. Odbiór funkcjonalny mierzy się osobno. Późniejsze ustalenia zapisuje się jako datowane uzupełnienia migawki.

| Miara z audytu Codexa | Stan bazowy | Ograniczenie |
| --- | --- | --- |
| `ready → Development`, SG2 | mediana **1 h 6 min**, p90 **9 h 40 min** | 54 potwierdzone przypadki, nie cała populacja |
| `ready → Development`, SRM | mediana **27 min**, p90 **10 h 9 min** | 61 potwierdzonych przypadków |
| `merge → Development`, SG2 | mediana **36 min**, p90 **9 h 40 min** | Główna usługa SG2 |
| `merge → Development`, SRM | mediana **20 min**, p90 **9 h 47 min** | Główna usługa SRM |
| PR-y z ponowieniem CI na tym samym HEAD | **126/169** | Uruchomienia na zdarzeniu `pull_request`. Część ponowień mogła być zasadna |
| Dodatkowe wykonania na tym samym HEAD | **179** (174 próby, 5 dodatkowych run IDs) | nieznana część rzeczywiście usuwalna |
| Dodatkowe powiązane PR-y polityki/dopuszczenia | **co najmniej 23** dla 19 PR-ów źródłowych | tylko udowodnione związki |
| PR-y z opisem decyzji/zgody właściciela | **47** | nie jest liczbą unikalnych zgód |

**Utrwalenie AS-IS (DEC-08):** przed publikacją Karty i kanonu zapisano raport w prywatnym `profitia/spendguru` i potwierdzono SHA-256 odczytem z pełnego SHA commita. [SpendGuru-audyt-AS-IS-2026-11-21.md](https://github.com/profitia/spendguru/blob/7d10fec73cd69194523b320faf397982d9a8fd04/docs/audits/2026/11/21/SpendGuru-audyt-AS-IS-2026-11-21.md) (`ASIS-REF-01`, SHA-256 `5ee32757fe85896ab14089bd936f41a8c0fd283db67b672a60d8427a49e40683`). Datowane erraty pozostają osobnym śladem, bez zmieniania pliku bazowego.

**Istotne przykłady:** [#730](https://github.com/profitia/SG-dev/pull/730) — drobna zmiana typografii i oczekiwanie na dowód; [#1081](https://github.com/profitia/SG-dev/pull/1081)/[#1082](https://github.com/profitia/SG-dev/pull/1082) — ikona, dodatkowy PR polityki, ponowienia i wydanie; [#1269](https://github.com/profitia/SG-dev/pull/1269)/[#1270](https://github.com/profitia/SG-dev/pull/1270) — przypadek kontrolny wysokiego ryzyka, nie pilot klasy R1.

**Ustalenia i hipotezy.** Audyt potwierdził osobne PR-y dopuszczenia, przedwczesne uruchomienie weryfikatora i sprzężenie części wydań z bindingami w Neon. Oszczędność z ograniczenia dokumentacji i łączny udział usuwalnych ponowień wymagają pomiaru. Wyniki głównych usług SG2 i SRM stanowią tło. Pilot porównuje przypadki o podobnej klasie ryzyka na SG2 Development Dashboard, np. #730.

## 3. Zasada doboru zadań i priorytety

### 3.1. Dwie osie oceny

- `DEVELOPMENT_IMPACT`: **A** — bez wstrzymania prac; **B** — ograniczone okno/zakres integracji lub wydań; **C** — rzeczywista potrzeba pełnego freeze, **nie przesądzona**.
- `SECURITY_RISK`: **R1** — prezentacja; **R2** — zwykła funkcja; **R3** — współdzielone kontrakty/build/runtime; **R4** — Identity, dane/tenant, granty, sekrety, źródła zaufania lub governance.
- `MIGRATION_COMPATIBILITY` stosuje się do rozwiązań dotykających tożsamości repozytorium, uprawnień i integracji. **READY** oznacza przenośność logiki, **NEEDS_ADAPTER** oznacza przyszłą adaptację konfiguracji lub autoryzacji, a **BLOCKED** oznacza sprzeczność z wymaganiem przenośności. Dla pozostałych zadań stosuje się **N/A**.
- Priorytety: **P0** natychmiastowe quick wins, **P1** kolejny cykl, **P2** większy lub odroczony nakład. Klasa nie przesądza automatycznie zgody wykonawczej. **Obowiązkowość wyniku (MUST/CONDITIONAL) jest odrębna od P0/P1/P2**; pierwotne MUST obejmowało E4 i E5-T01, a E5-T02–T04 były CONDITIONAL. Ostateczny zakres odbioru i odroczenia ustala DEC-24.

**Ryzyko integracji i wydania (DEC-12).** Jeden zaufany mechanizm ustala wymagany zakres kontroli na podstawie dokładnej kompozycji Git, rzeczywistych zależności, dotkniętych integracji i źródeł zaufania. Przy integracji ocenia deltę konkretnego PR-u względem bieżącej bazy. Przed wydaniem ocenia całą różnicę od potwierdzonej działającej wersji (LKG) danego zasobu do dokładnej wersji wydania, włącznie z jej zależnościami i konfiguracją. Wydanie może wymagać pełnej kwalifikacji także wtedy, gdy ostatni PR jest R1.

Krótka walidacja R1 obejmuje dokładnego kandydata, w tym test osadzonego komponentu i rzeczywiście dotkniętych integracji. Ponowne użycie pojedynczego dowodu wymaga sprawdzenia tożsamości wszystkich wejść tej kontroli oraz jej zaufanej definicji. Wynik referencyjnego `main` jest dowodem dla bazy. Nieustalony wpływ lub zmiana chronionych wejść prowadzą do pełnej ścieżki. Dotyczy to w szczególności runtime, danych, Identity, uprawnień, SDK, wspólnych kontraktów i governance. Kandydat nie przyznaje sobie klasy, uprawnień ani dopuszczenia.

### 3.2. Backlog — jeden rejestr inicjatywy

| ID | Zadanie / rezultat | Priorytet | Wpływ / ryzyko (wstępne) | Zależność | Stan |
| --- | --- | --- | --- | --- | --- |
| **QW-01** | Retrospekcja #730 i #1081 oraz rozpoznanie zasadnych uproszczeń | P0 | A / analiza tylko do odczytu | AS-IS | ZAKOŃCZONY / OWNER_ACCEPTED · §8.1 |
| **QW-02** | Jeden spójny kontrakt w Universal Wrapper: istniejący mandat, rodzaje bramek, preflight, eskalacje, błędy CI | P0 | A / R4 dla publikacji governance | QW-01 | ZAKOŃCZONY / OWNER_ACCEPTED · opublikowano, §8.2 |
| **QW-03** | Wspólna mapa referencji PMOS/PHR/CI, ponowne użycie ważnego dowodu i minimalny handoff | P0 | A / R2–R4 zależnie od kontraktu | QW-01 | ZAKOŃCZONY / OWNER_ACCEPTED · §8.3 |
| **QW-04** | NFR-GITHUB-PORTABILITY we wszystkich proponowanych zmianach; bez migracji i bez obchodzenia repo trust | P0 | A / R2 | Start projektu | ZAKOŃCZONY / OWNER_ACCEPTED · §8.4, migracja poza zakresem |
| **QW-05** | Bezpieczna koordynacja równoległych tasków i worktrees na obecnym GitHub/Codespaces; szybki test współistnienia dwóch zadań | P1 — **wcześnie, E2** | A / R2, do ponownej oceny przy zmianach chronionych | QW-02; **bez zależności od CI-01 i E4** | ZAKOŃCZONY TECHNICZNIE · izolacja i oba dowody PHR, §8.6 |
| **CI-01** | Zaufany producent → niezależny weryfikator; jawny stan oczekiwania; ograniczenie przedwczesnych rerunów | P0 | **B / R4** | QW-01, QW-02 | ODROCZONY (DEC-11) · T01 gotowy technicznie, T02 HOLD, T03 częściowy |
| **CI-02** | Wczesny produkcyjny build/start odpowiadający późniejszemu wydaniu, adekwatne bezpieczne smoke — **MUST w E5** | P1 | A/B / R3 | DEC-12 · niezależnie od odroczonego CI-01 | ZAKOŃCZONY / OWNER_ACCEPTED · Dashboard Development |
| **CI-03** | Pomiar i warunkowa redukcja powtarzanych testów po porównaniu dokładnych wejść; brak kasowania obowiązkowych kontroli — **CONDITIONAL w E5** | P1 | B / R3 | CI-01, wynik analizy opłacalności | WARUNKOWY / POZA AKTYWNYM ZAKRESEM E5 |
| **PL-01** | Sprawdzenie nowej ścieżki względem retrospekcji E1 i rzeczywisty pilot R1 w SG2 Dashboard | P0 | A / R1 dla kandydata, odrębna ocena wydania | QW-02, kwalifikowalny kandydat i wydanie · DEC-11 rozdziela E3 i E2-T02 | E3 ZAKOŃCZONY · #1319, odbiór funkcjonalny PASS |
| **GV-01** | Docelowe zaufane dopuszczenie rutynowego źródła bez osobnego PR-u polityki — **MUST w E4** | P1 | B / R4 | Pilot, architektura trust | E4-T01 OWNER_ACCEPTED / E4-T02 exact Source i dual-run PASS · #1325 |
| **GV-02** | Odpowiednie wymagane dowody CI, merge i release | P1 | B / R4 | GV-01 lub kompatybilny kontroler | **PRZYJĘTE CZĘŚCIOWO** · #1339 technicznie dostarczony, #1345 dowodowo PASS. W backlogu ochrona przed użyciem nieważnego dowodu, rzeczywisty publikator pełnych ścieżek, trwałe auto-merge i nieodebrany test UI. |
| **RL-01** | Warunkowe zmniejszenie kosztu wydawania i sprzężenia SG2/Findera z SHA/Neon — **CONDITIONAL w E5, bez ingerencji przy HOLD** | P2 | B; C wyłącznie po dowodzie / R4 | Analiza wariantów, test recovery | WARUNKOWY / POZA AKTYWNYM ZAKRESEM E5 |
| **RL-02** | Warunkowa koordynacja wydań wielousługowych, bezpieczna promocja i rollback — **CONDITIONAL w E5** | P2 | B; C wyłącznie po dowodzie / R3–R4 | RL-01 lub osobna analiza | WARUNKOWY / POZA AKTYWNYM ZAKRESEM E5 |
| **SDK-01** | **Universal Task-Dedicated SDK Snapshot & BSDC Development Provisioning** | **C04/E8 — przyspieszony, przed wznowieniem zablokowanego P1** | BR-05 / BR-09 | Osobny mandat z ochroną Source/GSL i niezależnym wystawcą | W TOKU · mandat C04/E8 z 02.12.2026 w §15.7.7. |
| **SYNC-01** | Selective Integration & Synchronization Optimization — stabilna kwalifikacja i ograniczone oczekiwanie gotowych niezależnych kandydatów | P1 — wysoki, po SDK-01 | A jako cel operacyjny; B dla ograniczonego przełączenia; R3/R4 według rzeczywistej delty | BR-03–05, BR-07–09; istniejący koordynator; residual scope po SDK-01 | ROADMAPA ZATWIERDZONA · wymagany odrębny mandat C05/E9 |
| **QUAL-01** | Qualification & Evidence Reuse Optimization — minimalna liczba pełnych przebiegów, niezależne dowody i aktualna autoryzacja | P1 — wysoki, po SDK-01 | A jako cel operacyjny; B dla ograniczonego przełączenia; R3/R4 według rzeczywistej delty | CI-03, GV-01/GV-02, BR-05/08/09, SDK-01, DOC-01 | ROADMAPA ZATWIERDZONA · wymagany odrębny mandat C05/E9 |
| **DOC-01** | **Lightweight Reference Documentation Publication** · lekka chroniona publikacja dokumentacji referencyjnej | Backlog | CI-03 / BR-09 | Rozdzielenie czystej dokumentacji od zmiany routingu, integralności SDK lub reguł zaufania | ROADMAPA ZATWIERDZONA · odrębne dopuszczenie wdrożenia · [#1416](https://github.com/profitia/SG-dev/pull/1416). |
| **EXEC-01** | **Autonomous Metered Execution & Source Admission Continuity** | **P1 — HIGH / RECURRING DEVELOPMENT BLOCKER** | BR-05 / BR-09 | Główny właściciel: Parallel Development & Environment Isolation · istniejące [#1445](https://github.com/profitia/SG-dev/issues/1445) | BACKLOG ZAAKCEPTOWANY 03.12.2026 · osobny mandat wykonawczy · kolejność §15 bez zmian |
| **CI-REL-01** | **CI Reliability & Deterministic PostgreSQL Fixture Isolation** | **P1 / HIGH** | Klasyfikacja po diagnozie rzeczywistej delty | QUAL-D07–D09; istniejące fixture i kwalifikatory; §15.10 | **BACKLOG ACCEPTED** · ocena reszty po E8 i C03 · osobny mandat wykonawczy |

**EXEC-01 · zakres Development & Release Optimization.** Usunąć zbędne zależności rutynowego wykonania autoryzowanych operacji METERED od CI, merge, publikacji SDK i deploymentu. Przypadek Procurement Insights X007 pokazał, że ważny mandat biznesowy, dostępny budżet i autoryzowane API nie zapewniają kolejnej ograniczonej rezerwacji technicznej. SQL032 wiąże wydanie rezerwacji z aktywnym szablonem roli i edycji. SQL035 dotyczy ciągłości dopuszczeń UNMETERED. X007 wykonano po jednorazowym wyjątku Ownera, z odrębnymi powiązaniami Token Counter i Composera. Dostęp dla kolejnej edycji nadal zależy od istniejącego mandatu i ograniczonej rezerwacji. Główny backlog i koordynacja Source/Identity pozostają w istniejącym #1445. [SQL032](../../../../packages/platform-contracts/migrations/access/032-report-model-templates.sql) · [SQL035](../../../../packages/platform-contracts/migrations/access/035-source-technical-continuity.sql)

**Powiązania.** SDK-01 zapewnia odrębne snapshoty kwalifikacji. SYNC-01 obejmuje koordynację rzeczywistych zależności. QUAL-01 obejmuje zakres stosowalności i ponowne użycie dowodów. REL-01 obejmuje celowe, niezależne wydania. EXEC-01 mierzy ciągłość wykonania w granicach tych mechanizmów bez zmiany kolejności roadmapy.

**Docelowy odbiór EXEC-01**

- Zero rutynowych decyzji Ownera w granicach ważnego mandatu.
- Zero zbędnych CI, merge i deploymentów dla kolejnej autoryzowanej iteracji.
- Co najmniej dwa niezależne projekty pilotażowe.
- Pełne zachowanie kontroli kosztowych, liczników, historii, izolacji, praw nadrzędnych, odwołania i audytu.
- Bezpieczne wykonanie współbieżne i odmowa nieautoryzowanych ponowień kosztowych.

**Nie ma tasków dotyczących utworzenia organizacji GitHub, transferu repozytoriów, zmiany konta, wdrożenia Merge Queue na docelowym koncie ani obsługi migracyjnego freeze.** Są to zadania przyszłego, odrębnego projektu.

## 4. Proponowane etapy realizacji END-TO-END

Każdy etap to komplet rezultatów. Właściciel określa zakres zleconego etapu. Dopuszczone zadania aktywnego etapu mogą wykonywać ChatGPT lub Codex zależnie od możliwości i praw. Rozliczenie etapu wykorzystuje dowody z istniejących rejestrów. Rekomendowany **pierwszy pakiet wyników to E1–E3**, który ma osobny odbiór i **nie oznacza zamknięcia całego projektu**. W proponowanym bazowym zakresie **E4 (GV-01/GV-02) jest obowiązkowym rezultatem końcowym**, a w E5 obowiązkowe jest **E5-T01 (CI-02: wczesna walidacja realnego buildu/startu)**. E5-T02–T04 są **warunkowe**, uruchamiane po ocenie korzyści, zależności i ryzyka. Zmiana tego podziału, również rezygnacja z E4, wymaga osobnej, jawnej decyzji właściciela zmieniającej zaakceptowany zakres i DoD; samo rozliczenie E3 nie pozwala automatycznie zakończyć projektu ani odroczyć zadań obowiązkowych (DEC-07). Ostateczną decyzję o ograniczeniu zakresu wykonania i kryteriach odbioru zawiera DEC-24.

### E1 — Diagnostyka kontrfaktyczna i pierwszy pakiet proceduralny (quick wins)

- **Cel:** upewnić się, które nadmiarowe czynności można usunąć bez zmiany bezpieczeństwa i dostarczyć mały, odwracalny pakiet usprawnień instrukcyjnych.
- **Owner/profil/środowisko:** ARCHITECTURE, GitHub; analiza read-only, późniejsze dopuszczone zmiany instrukcji na `main`.
- **Wpływ:** zasadniczo A; każda aktualizacja normatywna R4 wymaga właściwej kwalifikacji.
- **DoD E1:** odtworzone #730 i #1081, jawne rozróżnienie policy vs wrapper vs workflow, opublikowany wyłącznie zatwierdzony zakres instrukcyjny, reprezentatywny scenariusz u uprawnionego wykonawcy i zachowanie praw oraz ciągłości PMOS/PHR. Zakres osobnego odbioru u drugiego wykonawcy zależy od tego, czy jest objęty celem wdrożenia.

| Task | Rezultat | Zależność | Dowód DoD |
| --- | --- | --- | --- |
| **E1-T01 / QW-01** | Replay #730 i #1081 z osią czasu, liczbą zgód i powtórzeń, co da się uprościć | baseline | Analiza z identyfikatorami źródeł i kwalifikacją dowodów |
| **E1-T02 / QW-02** | Minimalna korekta wspólnego wrappera; nie dublować istniejących reguł BOE/Canon | E1-T01 | Diff, wymagane przyjęcie, testy/regresja interpretacji mandatu |
| **E1-T03 / QW-03** | Mapa aktualnych referencji do dowodów i reguły reuse | E1-T01 | Scenariusze PMOS/PHR, recovery i ponownego wykonania po zmianie wejść |
| **E1-T04 / QW-04** | Lista warunków przenośności zastosowana do zmian E1 i przyszłego backlogu | E1-T02 | Checklist `READY/NEEDS_ADAPTER/BLOCKED` bez przeprowadzania migracji |

### E2 — Koordynacja CI i dowodów oraz wczesny quick win równoległych prac

- **Cel:** usunąć przewidywalne uruchomienia weryfikatora zanim istnieje wymagany dowód **oraz niezależnie wdrożyć QW-05**, jeśli potwierdzono brak wpływu na chronione kontrolery.
- **Owner:** ARCHITECTURE; konsumenci SG2/SRM zgodnie z routingiem.
- **Wpływ:** CI-01: A/B, ostatecznie wyznaczony z aktualnych workflow i otwartych PR-ów; QW-05: **A tylko przy rzeczywiście nieblokującej implementacji**. Nie wolno niejawnie blokować innych wydań.
- **DoD E2:** niezależny producent i weryfikator, prawidłowe powiązanie SHA, pochodzenia artefaktu i mandatu. Przypadek pozytywny przechodzi bez ponowienia wyłącznie z powodu oczekiwania na dowód. Jeżeli producent nie dostarcza dowodu, kończy się błędem albo dowód pochodzi z innego źródła, jest nieaktualny lub niezgodny, zależna operacja pozostaje zablokowana. Sprawdzamy zachowanie wobec istniejących PR-ów podczas zmiany i odtworzenie poprzedniego wariantu. **Dodatkowy DoD QW-05:** dwie niezależne prace w izolowanych worktrees nie nadpisują sobie stanu ani dowodów, nie blokują niepowiązanych integracji; wymagany jest scenariusz rzeczywisty lub adekwatny kontrolowany test. Jeżeli QW-05 wymaga zmian w chronionym kontrolerze, zakres jest ponownie klasyfikowany i nie jest na siłę wciskany do klasy A.

| Task | Rezultat | Zależność | Dowód DoD |
| --- | --- | --- | --- |
| **E2-T01 / CI-01a** | Minimalny projekt sekwencjonowania CI i trybu przejściowego | Ustalenia E1-T01, zlecony E2 | Schemat wykonania i przypadki graniczne. Szkic do konsultacji może korzystać z wyników E1-T01 podczas prac nad wrapperem |
| **E2-T02 / CI-01b** | Dopuszczona zmiana workflow/kontrolera | E2-T01 | PR, exact SHA, CI, powtórzenie scenariuszy odmowy i sukcesu |
| **E2-T03 / CI-01c** | Porównanie liczby uruchomień i czasu przed/po zmianie | E2-T02 | Nowe metryki przy identycznej definicji przyczyny ponowienia |
| **E2-T04 / QW-05** | Wczesna koordynacja dwóch niezależnych tasków/worktrees na obecnym koncie; nie czeka na przebudowę Source ani na wynik E2-T02 | E1-T02 (QW-02); odrębny zakres A | Test izolacji, brak kolizji, czytelna obsługa równoległych PR oraz dowody PMOS/PHR |

### E3 — Pilot rzeczywistej zmiany R1

- **Cel:** dostarczyć jedną rzeczywistą poprawkę prezentacyjną SG2 Development i zmierzyć faktyczny koszt dostarczenia przy zachowaniu kontroli. E3 rozpoczyna się przed dokończeniem E2-T02 i E2-T03 (DEC-11).
- **Owner:** ARCHITECTURE (eksperyment), SG2 (komponent i release), oddzielne uprawnienia dla chronionych operacji.
- **Wpływ i warunek wejścia:** kandydat prezentacyjny R1 oraz osobna kwalifikacja pełnego wydania wyłącznie na wskazany SG2 Development Dashboard. Zweryfikować routing, konfigurację, LKG i zależności, w tym bindingi Neon. Jeżeli wydanie wymaga chronionego zapisu, wybrać kwalifikowalny kandydat w zakresie pilota albo przedstawić zależność i oznaczyć etap jako zablokowany.
- **DoD E3:** jedna nowa, rzeczywiście potrzebna korekta prezentacyjna na wzór #730 z pomiarem `ready → merge` i `merge → Development` według definicji AS-IS. Osobno zapisujemy odbiór faktycznie działającego widoku, wynik kontroli regresji, ponowienia według przyczyn, dodatkowe PR-y i decyzje. Pilot przechodzi obowiązującą ścieżką dopuszczenia Source i autoryzacji wydania dla dokładnego SHA. Raport obejmuje całkowity czas od rozpoczęcia do odbioru, czas rzeczywistych testów SG2, uruchomienia i ponowienia CI według przyczyn, liczbę PR-ów i decyzji, czas czynności governance, regresje i wynik odbioru. Porównanie z E1 osobno pokazuje oczekiwanie na bramki i czas ich pracy. Wynik pilota dotyczy obowiązującej ścieżki. Jeśli ta ścieżka wymaga dodatkowego PR-u lub odrębnego GO, zapisujemy ten koszt. Eliminację dodatkowego PR-u ocenia E4, a docelowy stały mandat R1 wymaga osobnego przyjęcia.

| Task | Rezultat | Zależność | Dowód DoD |
| --- | --- | --- | --- |
| **E3-T01 / PL-01a** | Wybór potwierdzonej potrzeby R1 i odniesienie do retrospekcji E1 | Wynik E1-T01 oraz aktywna zwykła ścieżka Source, CI i release | Zakres poprawki, routing, dowód potrzeby oraz porównywalne definicje metryk |
| **E3-T02 / PL-01b** | Nowa zaakceptowana korekta R1 i jej normalne wydanie | E3-T01, mandat SG2 | PR, CI, main SHA, release, działający widok |
| **E3-T03 / PL-01c** | Ocena wykonalności i korzyści oraz decyzja o następnym pakiecie | E3-T02 | Metryki pojedynczego przypadku, wyniki testów bezpieczeństwa i decyzja właściciela. Rozszerzenie ścieżki wymaga porównywalnych przypadków |

### E4 — Zmiana Source Governance i egzekwowania merge (MUST w pierwotnym zakresie)

- **Cel:** umożliwić zwykłym zmianom przejście przez zaufane dopuszczenie bez obowiązkowego dodatkowego PR-u polityki, tam gdzie to bezpieczne.
- **Owner:** ARCHITECTURE/Governance; SG2/SRM jako odbiorcy.
- **Wpływ:** B/R4, C wyłącznie jeśli ocena wykaże konieczność.
- **Status końcowy:** obowiązkowy rezultat projektu, nie tylko opcjonalna inwestycja po pilocie. Nie wolno uznać projektu za zakończony po E1–E3 bez E4 albo jawnej zmiany zatwierdzonego zakresu przez właściciela.
- **DoD E4:** zaufane dopuszczenie rutynowej zmiany pozwala w przyjętym zakresie uniknąć osobnego PR-u Source, a kandydat nie może autoryzować sam siebie; dokładny diff i źródło zaufania powiązane z mandatem; testy fałszywych źródeł/nieaktualnego SHA; techniczne egzekwowanie przy merge, release, rollback i udokumentowane odwrócenie. Zakres koniecznej zmiany polityki wyraźnie zaakceptowany.

| Task | Rezultat | Zależność | Dowód DoD |
| --- | --- | --- | --- |
| **E4-T01 / GV-01a** | Projekt alternatyw zaufanego source admission i plan migracji samego mechanizmu | Przed E3 wyłącznie projekt rozwiązania blokady Source (DEC-09). Wynik pilota E3 nadal zasila docelową ocenę GV-01. | Threat model, warianty, decyzja ownera; nie dotyczy migracji GitHub |
| **E4-T02 / GV-01b** | Minimalna, formalnie przyjęta implementacja i dual-run/adwersarialne testy | E4-T01 | PR, source proofs, negatywne testy, rollback |
| **E4-T03 / GV-02** | Adekwatna branch/merge/release enforcement dla klas ryzyka | E4-T02 lub zatwierdzona kompatybilna ścieżka | Testy blokad i ścieżek prawidłowych; brak martwej blokady |

**Walidacja obserwacyjna E4-T03 i E5-T01.** Od pierwszego udokumentowanego przypadku 24.11.2026 do pierwszego z dwóch limitów: 10 przypadków lub 5 dni roboczych. Istniejące bramki egzekwują aktualne decyzje. Dla rzeczywistego przypadku zapisujemy przewidywaną klasę integracji i wydania, zakres kontroli, rozbieżności z obowiązującą ścieżką, czas i wykryte braki. Wykorzystujemy naturalnie uruchomione pełne kontrole. Po limicie kończymy obserwację z wynikiem i rekomendacją do decyzji o egzekwowaniu albo z konkretną luką blokującą przełączenie. Aktywacja wymaga odrębnego exact dopuszczenia.

### E5 — Wczesna walidacja buildów (**MUST**) i warunkowa optymalizacja testów/wydań

- **Cel:** zmniejszyć długie ogony czasu po merge, wykrywać prawdziwe błędy pakowania wcześniej, ograniczyć koszt wydawania wielu usług.
- **Owner:** ARCHITECTURE; SG2/SRM/Identity/Limits tylko w zakresie faktycznego wpływu i poprawnych mandatów.
- **Wpływ:** A/B. Kategoria C nie jest z góry przyjmowana; w razie konieczności osobna decyzja i okno.
- **Zakres obowiązkowy:** E5-T01 / CI-02 — wcześniejsza walidacja buildu i startu artefaktu z reprezentatywnymi bezpiecznymi smoke oraz przypadkiem błędu. **DoD obowiązkowego E5:** potwierdzona zgodność artefaktu/konfiguracji z docelowym środowiskiem w zakresie objętym testem, wykrycie awarii przed wydaniem i zachowanie niezależnych kontroli oraz rollbacku.
- **Zakres warunkowy:** E5-T02 / CI-03, E5-T03 / RL-01 i E5-T04 / RL-02 — po osobnej ocenie danych, kosztów i zagrożeń oraz decyzji w ramach mandatu. Odroczenie musi mieć zapisane uzasadnienie i dowód, ale nie blokuje odbioru obowiązkowego E5-T01 ani zamknięcia projektu. Jeśli task warunkowy zostanie jednak jawnie przyjęty jako obowiązkowy, jego niespełnione DoD blokuje zamknięcie.
- **Pomiar:** p50/p90 post-merge tylko dla wystarczająco porównywalnej próby i z podaniem liczebności; bez udawania statystycznego wyniku przy jednym wydaniu.

| Task | Rezultat | Zależność | Dowód DoD |
| --- | --- | --- | --- |
| **E5-T01 / CI-02 — MUST** | Wcześniejszy build/start skompilowanego artefaktu i bezpieczne smoke | Obserwacja lokalna równolegle z E3 (DEC-12); wdrożenie według właściwego dopuszczenia | Dowód zgodności testowanego artefaktu i test awarii build/runtime |
| **E5-T02 / CI-03 — CONDITIONAL** | Ocena opłacalności i ewentualna deduplikacja testów dla identycznych wejść | E5-T01; pozytywna ocena | Porównanie pokrycia/ryzyka i czasu; albo uzasadnione odroczenie |
| **E5-T03 / RL-01 — CONDITIONAL** | Zmniejszenie sprzężenia SG2–Finder/Neon tylko przy dowodzie równoważnej autoryzacji | E4, kwalifikacja R4, osobny mandat | Projekt, testy częściowego wykonania i rollback; brak naruszenia HOLD lub uzasadnione odroczenie |
| **E5-T04 / RL-02 — CONDITIONAL** | Lżejsza, bezpieczna koordynacja wydania wielu usług | E5-T03 lub niezależna decyzja i osobny mandat | Przebieg release i odbiór E2E, dowód LKG; albo uzasadnione odroczenie |

**QW-05 nie jest częścią E5** — został przeniesiony do **E2-T04**, bez zależności od przebudowy Source Governance.

## 5. Business DoD — odbiór końcowy

Właściciel przyjął ograniczony rezultat biznesowy w DEC-24. Tabela zachowuje pierwotne kryteria i ich rzeczywiste wyniki.

| ID | Kryterium | Dowód wymagany | Stan |
| --- | --- | --- | --- |
| FINAL-01 | Prosta R1 dostarczana w przyjętej, uproszczonej ścieżce | PR/CI/deploy/odbiór | **CZĘŚCIOWY · PRZYJĘTY W ZAKRESIE DEC-24.** #1339 technicznie działa na Dashboard Development. #1345 udowodnił autonomiczną kwalifikację, pozostaje Ready. Odbiór UI 1M/1Y #1339 zależy od działającego benchmarku i przechodzi do backlogu. |
| FINAL-02 | Czas od gotowej implementacji do działającej i odebranej zmiany na Development | Znaczniki, metoda, liczebność i odrębne czasy etapów | **CZĘŚCIOWY.** E3 6 h 35 min 26 s do live i funkcjonalny PASS. #1339 53 min 36 s od pierwszego CI finalnego HEAD do live, bez pomiaru odbioru UI. #1345 35 min 46 s Ready → check. Wyniki mierzą różne odcinki i nie stanowią porównania pełnego czasu dostarczenia. |
| FINAL-03 | Przypadek pozytywny w przyjętym zakresie E2 przechodzi bez ponowienia wywołanego samą kolejnością dowodu | Wyniki CI przed/po, odmowa przy braku właściwego dowodu i rozliczenie przyczyn ponowień | **ODROCZONY / NIEODEBRANY** · DEC-11. E2-T02 pozostaje odroczony, E2-T03 częściowy. DoD obejmuje exact dopuszczenie, niezależny pozytywny przypadek bez ponowienia z powodu kolejności oraz pomiar DEC-05. |
| FINAL-04 | Skuteczne próby negatywne trust/Source/Identity/tenant | Niezależne wyniki i ochrona repozytorium | **UDOKUMENTOWANY W ZAKRESIE UŻYWANEJ ŚCIEŻKI.** Zachowano natywne bramki i wyniki, w tym odmowę #1333 przy braku checka. Wyścig przy wygasaniu istniejącego PASS oraz pełna próba platformowa adaptera są backlogiem. |
| FINAL-05 | Zamknięcie według jawnie przyjętego zakresu | Rejestr etapów, dowody i wersjonowana decyzja | **SPEŁNIONY W ZAKRESIE DEC-24.** E1, E3, E5-T01 i przyjęte rezultaty E4 wykorzystane. Niezależny development wraca do zwykłej chronionej ścieżki. E2 i pozostała część E4 są jawnie odroczone. |
| FINAL-06 | NFR przenośności spełnione dla nowych rozwiązań; migracja nie wykonana w tym projekcie | Checklista zgodności, jawna lista późniejszych adapterów | **UDOKUMENTOWANY · NEEDS_ADAPTER** · Ścieżka działa na obecnej platformie; wymagane adaptacje GitHub/Render przy ewentualnym transferze zapisano w §6. Migracja jest poza zakresem. |
| FINAL-07 | Autoryzowane zmiany i trwały rejestr wykonania | Rewizja Karty, dowody oraz PMOS/PHR | **ODBIÓR BIZNESOWY PRZYJĘTY (DEC-24).** Publikację tej Karty kontroluje zwykła ścieżka ARCHITECTURE. Kanoniczne zapisy PMOS/PHR są oczekującą czynnością rejestrową, oddzielną od wznowienia developmentu. |

**Podstawa zamknięcia.** DEC-24 jest jawną rewizją zakresu pierwotnego FINAL-01–07. Odroczenie zachowuje właściciela, dowody, własne DoD i rzeczywisty status każdego zadania.

**Pomiar wpływu.** Dla pilota podać czasy pojedynczych przypadków, liczebność oraz otwarte lub zablokowane przypadki. Po zebraniu porównywalnych wyników raportować medianę i p90 z liczebnością próby, osobno według usługi i klasy ryzyka. Oddzielnie rozliczyć czas do faktycznego odbioru, incydenty, powtórzenia i decyzje. Zasady oceny uzgodnić przed próbą (DEC-05).

## 6. Przenośność do przyszłej organizacji GitHub

Jedyny zakres dotyczący migracji w niniejszej Karcie to **wymaganie `NFR-GITHUB-PORTABILITY`**:

- Rozdzielić logiczne profile od konkretnego `owner/repo` tam, gdzie pozwala na to bezpieczeństwo.
- Nie otwierać zaufania automatycznie na nieznany nowy owner/repo; zapisać przyszłą konieczność nowego dopuszczenia tożsamości i uprawnień.
- Unikać rozwiązań zależnych wyłącznie od możliwości lub ograniczeń konta osobistego, jeśli istnieje neutralny, poprawny wariant.
- W nowych rozwiązaniach sprawdzić działanie na obecnym repozytorium i możliwość podmiany jawnie zatwierdzonej konfiguracji zaufania. Przy natywnym transferze GitHub zachowuje SHA historii Git. Historyczne dowody pozostają związane z tożsamością, pod którą zostały wytworzone. [Transfer repozytorium](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository)
- Dla zadań objętych wymaganiem zapisać `READY`, `NEEDS_ADAPTER` lub `BLOCKED`. Dla skupionych na treści instrukcji stosować `N/A`, jeśli zmiana nie dotyka repo trust ani integracji.

**Projekt następny, poza zakresem:** po zamknięciu tego projektu uruchomienie **odrębnego** projektu transferu SpendGuru na konto organizacji GitHub, ze swoim AS-IS, mandatem, freeze, planem przełączenia i odbiorem. Nie dopisuje się go do E1–E5.

## 7. Lokalizacja i odpowiedzialność — propozycja do routingu

Zidentyfikowane istniejące źródła w `profitia/SG-dev` (odczyt 2026-11-21):

```text
SG-dev/                                      [ISTNIEJE; authority main]
├── AGENTS.md                                [ISTNIEJE; entrypoint]
├── Canon/
│   ├── v3.0-profitia-agent-execution-canon.md [ISTNIEJE; governance]
│   ├── v1.1-business-solution-design-and-canonization-canon.md [ISTNIEJE; metodologia]
│   ├── registries/
│   │   ├── profitia-projects-v1.json        [ISTNIEJE; profile]
│   │   ├── governance-manifest-v2.json      [ISTNIEJE; manifest]
│   │   └── controlled-source-admissions-v1.json [ISTNIEJE; source admissions]
│   └── proposals/bsdc/ARCHITECTURE/         [ISTNIEJE; folder kart; NOWA KARTA — PROPOZYCJA]
├── docs/agent-instructions/
│   ├── business-outcome-engineering-v1.1.md [ISTNIEJE; referencja]
│   ├── profitia-universal-project-execution-v1.2.md [ISTNIEJE; QW-02]
│   └── full-autopilot-v2.md                 [ISTNIEJE; referencja]
├── .github/workflows/
│   └── platform-contracts-ci.yml           [ISTNIEJE; CI-01 / kandydat]
└── scripts/governance/
    ├── development-execution.mjs            [ISTNIEJE; GV-01 / kandydat]
    └── controlled-package-ci.mjs            [ISTNIEJE; CI/GV / kandydat]
```

**Uwaga:** wymienione exact paths to miejsca do analizy, a nie zatwierdzone cele mutacji. Ownership, routing ALIGNED/LEGACY, prawa publikacji, wpływ na otwarte PR-y i wymagane upoważnienia muszą być potwierdzone aktualnym resolverem i preflightem **przed** jakimkolwiek zapisem. Nie tworzyć nowej aplikacji ani bazy backlogu.

## 8. Rejestr wykonania (jedyny rejestr inicjatywy)

| Etap | Status | Mandat | PR/SHA/CI/deploy/PHR | Warunek przejścia |
| --- | --- | --- | --- | --- |
| E1 | ZAKOŃCZONY | E1-T01–E1-T04, 21.11.2026 | PMOS `ARCH-DEV-RELEASE-OPT-20261121-E1`, T02 `ARCH-DEV-RELEASE-OPT-20261121-E1-T02`, [PR #1273](https://github.com/profitia/SG-dev/pull/1273), dowody w §§8.1–8.4 | **OWNER_ACCEPTED / SUCCESS** · 21.11.2026 |
| E2 | CZĘŚCIOWY · T02 `DEFERRED_BY_OWNER`, T03 `PARTIAL / DEFERRED` | Odroczone zgodnie z DEC-11 | [PR #1277](https://github.com/profitia/SG-dev/pull/1277), [PHR rozstrzygnięcia Source](https://github.com/profitia/project-history-repository/blob/d52be7503aa17a7d83ddcae123765a3c24ba2845/history/2026/11/21/2026-11-21-21-34-46Z__architecture-arch-dev-release-opt-20261121-e2-source-impasse/manifest.json), §8.5–8.6 | Niezależne dopuszczenie, integracja E2-T02 i rzeczywisty pomiar E2-T03 według DEC-05 |
| E3 | **ZAKOŃCZONY · odbiór funkcjonalny PASS** | DEC-11/12 · jeden autoryzowany pilot SG2 Development. | [PR #1319](https://github.com/profitia/SG-dev/pull/1319), [CI](https://github.com/profitia/SG-dev/actions/runs/45391044403), [Dashboard Development](https://dashboard.render.com/web/srv-dapa3ujm8hqs73a9t2og/deploys/dep-dc2sadh7lnhs73fbjh60) | Wynik pilota bieżącej ścieżki. Próba uproszczonej ścieżki pozostaje w DoD E4. |
| E4 | **PRZYJĘTY W OGRANICZONYM ZAKRESIE** · E4-T01 odebrany, GV-01b scalony, #1339 live technicznie, #1345 autonomiczny dowód PASS | DEC-23/24 · bez globalnego przełączenia ochrony | [#1325](https://github.com/profitia/SG-dev/pull/1325), [#1339](https://github.com/profitia/SG-dev/pull/1339), [#1345](https://github.com/profitia/SG-dev/pull/1345) | Odroczono trwałą automatyzację, egzekucję ważności na każdej drodze merge, kwalifikację platformową adaptera i odbiór UI. |
| E5 — MUST: T01 | **E5-T01 ZAKOŃCZONY / OWNER_ACCEPTED** · 25.11.2026 | DEC-12 · jedno autoryzowane wydanie na Dashboard Development. T02–T04 poza aktywnym zakresem. | [PR #1326](https://github.com/profitia/SG-dev/pull/1326), [zakończone CI main](https://github.com/profitia/SG-dev/actions/runs/45509337400), [Render](https://dashboard.render.com/web/srv-dapa3ujm8hqs73a9t2og/deploys/dep-dc31p0d9el5s73d69r20), [PHR](https://github.com/profitia/project-history-repository/blob/90cde1a616df630ed154d78e38a67588caeeff9d/history/2026/11/24/2026-11-24-23-32-58Z__sg2-sg2-arch-dev-release-opt-20261121-e5-activation/manifest.json) | Potwierdzono te same bajty buildu podczas kompilacji i startu oraz odmowę startu w próbie uszkodzonego artefaktu. |

**24.11.2026 — stan równoległego wykonania.** W E3 zmierzono 51 s od Ready do merge i 1 h 33 min 32 s od commita naprawy do merge. Dashboard tests/typecheck/build i odmowy HTTP dla wynikowego SHA mają własny zweryfikowany artefakt. Właściciel dopuścił warunkowo jedno wydanie SHA `a98711deeab60be0fc359bccd79fc1955bf577d4` na Dashboard Development `srv-dapa3ujm8hqs73a9t2og` po PASS wymaganych kontroli i potwierdzeniu działającej wersji do rollbacku. Powiązany działający Runtime deklaruje SDK 1.38.0, a sprawdzone kanały osadzenia mają te same bloby w źródle działającego Runtime i kandydata Dashboardu. Czas do odbioru na Development jest jeszcze otwarty. [Oś czasu #1319](https://github.com/profitia/SG-dev/pull/1319) · [Dowód Dashboardu](https://github.com/profitia/SG-dev/actions/runs/45391044403/artifacts/14917304719) · [Działający Runtime](https://dashboard.render.com/web/srv-dapa3tid0e5s73f8bc5g/deploys/dep-dc1v9gec6qcc73bve4l0)

E4 odczytał oryginalne dowody GitHuba i odrzucił obcą próbę i artefakt. E5 sprawdził zachowanie odcisku 143 plików między kompilacją a katalogiem startowym w izolowanym odtworzeniu, wraz z odmowami dla niezgodnego SHA, pliku i poświadczenia buildu. Obie obserwacje idą niezależnie od ukończenia E3 i podlegają limitowi DEC-12. Dopuszczenie krótkiej ścieżki można przedłożyć wcześniej, gdy dowody wystarczą. Historia mandatów DEC-09/10 pozostaje zapisem wcześniejszych decyzji. Dalsze wyniki, źródła, CI i odbiór dopisywać w tym rejestrze.

**25.11.2026 — rozliczenie E3.** Wydanie dokładnego SHA `a98711deeab60be0fc359bccd79fc1955bf577d4` uzyskało status live 24.11.2026 o 18:12:48 CET. Jedna próba: Ready → merge **51 s**, merge → live **5 h 1 min 54 s**, commit naprawy → live **6 h 35 min 26 s**. Kontrolowany producent SG2 dla wydanego SHA pracował **4 h 35 min 10 s**, w próbie 1. Dodatkowe PR-y dopuszczenia #1320 i #1322 oraz osobne decyzje Source i release należą do kosztu pilota. Odbiór w uprawnionym widoku Development ma wynik PASS: osadzony wykres ICE Brent pokazał historię 23.06.1988–18.11.2026, a powrót do 1M zadziałał. Odbiór zakończono 24.11.2026. Dowód nie utrwala dokładnej godziny ostatniej interakcji. [Wydanie](https://dashboard.render.com/web/srv-dapa3ujm8hqs73a9t2og/deploys/dep-dc2sadh7lnhs73fbjh60) · [Oryginalny dowód SG2](https://github.com/profitia/SG-dev/actions/runs/45391044403/artifacts/14943810325) · [Rewizja dopuszczenia](https://github.com/profitia/SG-dev/pull/1322)

**25.11.2026 — odbiór E5-T01.** Na Dashboard Development `srv-dapa3ujm8hqs73a9t2og` działa wydany, przetestowany SHA `97b66d13f5db23c6db700ff65992b002fed846fc` z drzewem identycznym ze scalonym `b55cd1d70a35d1243ffd6c6e050256829a67f00b`. Build sprawdził cztery odmowy HTTP. Przed przyjęciem ruchu start zweryfikował ten sam SHA-256 143 plików `19fa7794c75ed949ad5413907021740749779923a2831092edc41d14c195c4d8`. Próba negatywna wykazała odmowę przed uruchomieniem przy zmienionym Build ID. Odbiór wykresu przeszedł, a zweryfikowana wersja rollbacku `dep-dc2sadh7lnhs73fbjh60` była dostępna. Dodatkowy przebieg na wynikowym main zakończył się SUCCESS. [Wydanie](https://dashboard.render.com/web/srv-dapa3ujm8hqs73a9t2og/deploys/dep-dc31p0d9el5s73d69r20) · [CI main](https://github.com/profitia/SG-dev/actions/runs/45509337400) · [Dowód i odbiór w PHR](https://github.com/profitia/project-history-repository/blob/90cde1a616df630ed154d78e38a67588caeeff9d/history/2026/11/24/2026-11-24-23-32-58Z__sg2-sg2-arch-dev-release-opt-20261121-e5-activation/manifest.json)

**Autonomia wykonawcy:** decyzję, które taski prowadzi ChatGPT, a które Codex, podejmuje się przy uruchomieniu i w toku etapu na podstawie realnego dostępu, bezpieczeństwa i efektywności. Zgody, routing, owner-only, CI, PMOS/PHR, LKG i STOP nie przechodzą automatycznie na drugiego wykonawcę.

| Zadanie | Rezultat ujęty w tej rewizji | Dowód i status odbioru |
| --- | --- | --- |
| E1-T01 / QW-01 | Retrospekcja dwóch przypadków | ZAKOŃCZONY · ODEBRANY PRZEZ WŁAŚCICIELA · §8.1 i przypięte dowody |
| E1-T02 / QW-02 | Dokładne usprawnienie Universal v1.2 | ZAKOŃCZONY · ODEBRANY PRZEZ WŁAŚCICIELA · §8.2 · opublikowana i aktywna delta potwierdzona odczytem i CI |
| E1-T03 / QW-03 | Praktyczna mapa dowodów i wznowienia | ZAKOŃCZONY · ODEBRANY PRZEZ WŁAŚCICIELA · §8.3 · testy i kanoniczny closeout E1 w PHR |
| E1-T04 / QW-04 | Zastosowanie NFR GitHub do wyników E1 | ZAKOŃCZONY · ODEBRANY PRZEZ WŁAŚCICIELA · §8.4 |

### 8.1. E1-T01 — retrospekcja dwóch zmian SG2

Stan systemu i starsze metryki pochodzą z zamrożonego AS-IS. Poniższe czasy uzupełniają go o odczyty GitHub Actions, artefakty ich producentów, Render i PHR. Godziny w tabelach podano w CET. Czas „do Development” oznacza zakończenie pierwszego skutecznego wdrożenia zgodnego SHA. Odbiór widoku i dalsze operacje zapisano osobno.

| Zdarzenie | #730 · 26.10.2026 | #1081 / #1082 · 13.11.2026 |
| --- | --- | --- |
| Zakres źródła | CSS typografii i digest zgodności, 2 pliki. Końcowe źródło `f64d2eae28ede756c007a2b0cb51560009f0b7fd` 10:44:15, PR otwarty 10:44:20. GitHub nie wykazał osobnego `Ready for review`. [Diff #730](https://github.com/profitia/SG-dev/pull/730/files) | Dostępna ikona powiadomień AppShell i domknięcie grafu dowodów, 7 plików. PR otwarty 15:23:43, końcowe źródło `74b2010b2225b82d389e4b1803a953bb5b599128` 15:39:01, `Ready for review` 18:42:35. [Diff i przebieg #1081](https://github.com/profitia/SG-dev/pull/1081) |
| Pierwsza przeszkoda | O 10:45:41 publiczny weryfikator zwrócił `CONTROLLED_VALIDATION_REQUIRED_FOR_EXACT_SHA`. Oryginalny producent działał od 10:44:47 i ukończył pracę o 10:48:43. Odczytany artefakt wskazuje wymagane SHA kandydata, kontroler `5a5fdd74…` i PASS testów, typecheck oraz buildu. [Pierwsza próba](https://github.com/profitia/SG-dev/actions/runs/40301876943/attempts/1) · [Producent i artefakt](https://github.com/profitia/SG-dev/actions/runs/40301928602#artifacts) | Pierwsze publiczne próby zawierały rzeczywiste błędy integralności. Na końcowym SHA o 15:51:30 brakowało dowodu, a niezależny job odrzucił też źródło PI (`PI_LIVE_ACCEPTANCE_SOURCE_REJECTED`). Nowe uruchomienie po dostarczeniu dowodu nadal miało ten drugi błąd. [Próba końcowego SHA](https://github.com/profitia/SG-dev/actions/runs/43446512047) · [Nieudany świeży CI](https://github.com/profitia/SG-dev/actions/runs/43475359063/attempts/1) |
| Polityka i decyzje | W badanym #730 przeszła dotychczasowa ścieżka w oparciu o już zaakceptowane `main`. Odczytane zdarzenia nie wykazały dodatkowego PR-u polityki ani nowej odrębnej zgody dla tego follow-upu. Handoff utrwala mandat i odbiór szerszej pracy SG2, więc nie liczymy zera zgód dla całego wydania. [PHR SG2](https://github.com/profitia/project-history-repository/blob/b59a60f8ea42617830cd97ebff8179bec30ec2a2/history/2026/10/26/2026-10-26-10-07-18Z__sg2-sg2-benchmark-canon-polish-20261026/handoff.md) | Osobny #1082 zmienił kontroler i jego test. Udokumentowano co najmniej dwie decyzje właścicielskie: mandat pilota SG2 do odbioru Development i zgodę na dokładny patch polityki ARCHITECTURE. Nie ustalono dokładnych godzin decyzji ani pełnej liczby zgód operacyjnych. Bootstrap #1082 zakończył się o 17:36:30, polityka została scalona o 18:04:44 do `3901ff15…`, a CI tego main zakończył się o 18:32:21. [PR #1082](https://github.com/profitia/SG-dev/pull/1082) · [Bootstrap](https://github.com/profitia/SG-dev/actions/runs/43462623540) · [CI polityki na main](https://github.com/profitia/SG-dev/actions/runs/43469151894) · [Dowód decyzji w PHR](https://github.com/profitia/project-history-repository/blob/b59a60f8ea42617830cd97ebff8179bec30ec2a2/history/2026/11/13/2026-11-13-17-50-23Z__architecture-arch-appshell-notifications-ci-20261113/handoff.md) |
| Ponowienia i merge | Dwie próby jednego uruchomienia na końcowym HEAD. Druga, po udostępnieniu dowodu, zaczęła się o 10:56:20 i przeszła o 10:57:11. Merge `32fce23e…` o 10:57:37. Wcześniejsze przebiegi tej samej gałęzi mają inne SHA. [Druga próba](https://github.com/profitia/SG-dev/actions/runs/40301876943/attempts/2) · [Merge #730](https://github.com/profitia/SG-dev/commit/32fce23eff7033e84d19ff74dc719c93eff34097) | #1082 miał jedno ponowienie publicznego CI po dostępności bootstrapu. Na końcowym SHA #1081 zarejestrowano cztery próby w trzech uruchomieniach: dwie nieudane, jedno ponowienie anulowane (brak potwierdzonej przyczyny), jedno świeże udane. Producent z przyjętego `3901ff15…` zakończył się o 18:21:59 i dostarczył oryginalny artefakt dla `74b2010b…`. Świeże publiczne CI skończyło się o 19:09:00, merge `80875d8f…` o 19:11:26. [Ponowienie #1082](https://github.com/profitia/SG-dev/actions/runs/43461945875/attempts/2) · [Oryginalny dowód #1081](https://github.com/profitia/SG-dev/actions/runs/43469498045#artifacts) · [Anulowana próba](https://github.com/profitia/SG-dev/actions/runs/43475359063/attempts/2) · [Świeży PASS](https://github.com/profitia/SG-dev/actions/runs/43477877269) |
| Development i odbiór | Dashboard `dep-dbfi89q9lscs73a8jirg` ukończony o 10:59:25 na `32fce23e…`. Około **15 min 5 s** od otwarcia i **1 min 48 s** od merge. Handoff utrwala odczyt działającego widoku, m.in. etykiety 10 px i wskaźniki 4 × 4 px. Końcowe wydanie usług i odnowienie istniejących bindingów należały do szerszej pracy SG2. [Render Dashboard](https://dashboard.render.com/web/srv-dapa3ujm8hqs73a9t2og/deploys/dep-dbfi89q9lscs73a8jirg) · [Odbiór w PHR](https://github.com/profitia/project-history-repository/blob/b59a60f8ea42617830cd97ebff8179bec30ec2a2/history/2026/10/26/2026-10-26-10-07-18Z__sg2-sg2-benchmark-canon-polish-20261026/handoff.md) | Pierwsze skuteczne wdrożenie `dep-dbrmjg3m8hqs73d8rtq0` o 20:52:09, ok. **2 h 10 min** od `Ready for review`, **1 h 41 min** od merge. Dwie wcześniejsze próby Render miały `update_failed`. PHR rejestruje odbiór koordynatora (8 wariantów UI, klawiatura) oraz oddzielne operacje synchronizacji i rollbacku bindingów. Render pokazał kolejny skuteczny deploy dokładnie tego SHA o 21:32:41. Status bieżący historycznych deployów to `deactivated`. [CI wynikowego main](https://github.com/profitia/SG-dev/actions/runs/43480186462) · [Pierwszy skuteczny Render](https://dashboard.render.com/web/srv-dapa3tid0e5s73f8bc5g/deploys/dep-dbrmjg3m8hqs73d8rtq0) · [Późniejszy Render](https://dashboard.render.com/web/srv-dapa3tid0e5s73f8bc5g/deploys/dep-dbrn6bgu01pc73e1e21g) · [Odbiór i ograniczenia PHR](https://github.com/profitia/project-history-repository/blob/b59a60f8ea42617830cd97ebff8179bec30ec2a2/history/2026/11/13/2026-11-13-20-12-58Z__sg2-sg2-cloud-appshell-notifications-20261113/handoff.md) |

| Kategoria | Możliwe wtedy i dzisiaj | Właściwy etap i granica |
| --- | --- | --- |
| **WRAPPER / PROCEDURAL OVERHEAD** | Gdy oryginalny producent jest aktywny, wykazać oczekiwanie i zachować wynik pierwszej próby. Przy następnym kroku użyć istniejącej ważnej zgody oraz aktualnych dowodów na te same wejścia. W #730 właściwy producent działał w chwili odmowy. GitHub i PHR nie wykazują, ile powtórnych rozmów o mandacie rzeczywiście odbyto. | **E1** doprecyzowuje interpretację i ręczne wznowienie wyłącznie w dozwolonym momencie. **E2** odpowiada za automatyczne sekwencjonowanie producenta i weryfikatora. Podstawy to oryginalny log #730 oraz Canon v3 §§10.1–10.2. |
| **POLICY / MANDATORY GATE** | Przy odmowie grafu/Source na #1081 samo czekanie nie dawało dopuszczenia. Wtedy użyto dokładnego #1082. Dzisiaj sprawdza się najpierw dopuszczalność w aktywnym ledgerze i kompletność dowodu, z zachowaniem granicy zwykłego dopuszczenia. | **E1** rozpoznaje granicę i kwalifikuje właściwą ścieżkę. **E4** może zmienić mechanizm przy odrębnym mandacie. Źródła to #1082 i Canon v3 §10.4. |
| **TECHNICAL DEPENDENCY** | Osobno mierzyć gotowość producenta, rzeczywisty job architektoniczny, CI wynikowego main, kolejkę wydania i runtime. Dodatkowy błąd źródła PI oraz próby deploy #1081 pozostają przypisane do własnych przyczyn. Z dostępnego śladu nie wynika, że całą przerwę po merge wywołał jeden warunek. | **E1** zachowuje osobne dowody i pełną metrykę. **E2** dotyczy koordynacji CI. **E5** dotyczy build/runtime i release, z zastosowaniem LKG oraz własnej autoryzacji. |
| **OWNER DECISION / NEW AUTHORIZATION** | Używać istniejącego mandatu dla tej samej operacji i zakresu, a przy chronionej zmianie przedstawić jeden wniosek obejmujący dokładne wejścia. W #1082 decyzja wiązała digest dokładnego patcha, nie zastępowała walidacji i wydania #1081. | **E1** usuwa potrzebę ponownego pytania o tę samą zgodę w reprezentatywnym przebiegu. Nowy Source, chronione bajty i release związany ze SHA pozostają pod właściwym kontraktem. |

### 8.2. E1-T02 — propozycja minimalnej zmiany Universal v1.2

Status po przyjęciu tej rewizji do `main` to `OWNER_APPROVED / ACTIVE` dla dokładnie zatwierdzonej delty w dotychczasowej ścieżce Universal v1.2. Cel to jedna krótsza instrukcja odsyłająca do istniejących reguł. Diff dotyczy §11 oraz Aneksu A. Zastępuje 11 wierszy powtórzonej checklisty dwoma akapitami odsyłającymi do właściwych, nadal obowiązujących sekcji. Rozstrzyga, jak opisać brak dowodu podczas pracy producenta i jak zachować oryginalny wynik CI. Zachowuje preflight, właściwy mandat, granicę Source, LKG i continuity przez odwołanie do aktywnych sekcji wrappera i Canon v3.

- Plik docelowy i owner to `docs/agent-instructions/profitia-universal-project-execution-v1.2.md` i Governance Source Layer. Przejście routingu `ALIGNED` określa ownership, zgodę na dokładne bajty określa odrębne przyjęcie. Podstawa to `f70dcac89fc5d05f22d192a80c12fc3a5bb58e20`, SHA-256 bieżącego pliku `69c97acd3a1b87c3b3ea8eb9de821ff1d0934eb6f98951db285b3641cc1d10ff`.
- SHA-256 źródłowego diffu z kontekstem to `514f7b14d3245b2daca0538b36553449cb9cf15c4adca5e903b587f124fb44d8`. SHA-256 pełnego pliku po nałożeniu to `4bfceb8d50fc4c4a3e54709b31ae276eea2e3b6f8afa3193917b6561beb3b3c9`. `git apply --check` przeszedł na wskazanej podstawie. Właściciel przyjął jeden ujawniony pakiet dokładnych bajtów do opublikowania i aktywacji dla SG2, SRM i ARCHITECTURE, z zachowaniem wymaganej kwalifikacji. Wycofanie przyjętej zmiany odbywa się przez zwykły revert odpowiedniego PR-u. [Aktywny Universal v1.2](https://github.com/profitia/SG-dev/blob/f70dcac89fc5d05f22d192a80c12fc3a5bb58e20/docs/agent-instructions/profitia-universal-project-execution-v1.2.md) · [Canon v3](https://github.com/profitia/SG-dev/blob/f70dcac89fc5d05f22d192a80c12fc3a5bb58e20/Canon/v3.0-profitia-agent-execution-canon.md)

Podgląd zatwierdzonej zmiany.

```diff
--- a/docs/agent-instructions/profitia-universal-project-execution-v1.2.md
+++ b/docs/agent-instructions/profitia-universal-project-execution-v1.2.md
@@ -256,7 +256,7 @@
 Dobierz testy do efektu i ryzyka, nie liczby plików:

 1. Potwierdź główny scenariusz użytkownika, istotne warianty negatywne, błędy graniczne i dotknięte granice danych/bezpieczeństwa.
-2. Testy lokalne, typecheck, build, kontraktowe i CI wykonuj według obowiązujących gate'ów; unikaj zbędnego powtarzania identycznych pozytywnych dowodów dla tego samego SHA, konfiguracji i zależności.
+2. Testy lokalne, typecheck, build, kontraktowe i CI wykonuj według obowiązujących gate'ów; unikaj zbędnego powtarzania identycznych pozytywnych dowodów dla tego samego SHA, konfiguracji i zależności. Gdy log wskazuje brak dowodu dla dokładnego SHA i właściwy producent jeszcze pracuje, zachowaj wynik próby i odnotuj oczekiwanie. Ponów zależny weryfikator po dostępności właściwego dowodu, zgodnie z obowiązującym kontraktem CI. Błąd testu, awarię infrastruktury oraz odmowę Source lub brak autoryzacji rozlicz osobno.
 3. Gdy błąd wynika z kodu, napraw przyczynę u ownera i dodaj adekwatną regresję. Nie zmieniaj testów ani kanonów wyłącznie dla zielonego PASS.
 4. Dla nowych integracji sprawdź reprezentatywny scenariusz na rzeczywistych, dopuszczonych źródłach; syntetyczny fixture nie zastępuje LIVE.
 5. Oddziel `CODE READY`, `CI PASS`, `DEPLOYED`, `RUNTIME VERIFIED` od `BUSINESS OUTCOME VERIFIED`.
@@ -329,17 +329,9 @@

 ## Aneks A — krótki preflight kontrolny (nie dodatkowa procedura)

-- [ ] Wybrany tryb `CONSULTING / EXECUTION`; przy wykonaniu ustalony mandat i właściwy pomocniczy Full Autopilot.
-- [ ] Aktywny `projectKey`, profil, adapter, repozytorium authority i `TARGET_ENVIRONMENT` ustalone z rejestru.
-- [ ] `AGENTS.md`, wymagane kanony i manifest załadowane, właściwe gate'y oraz routing target paths sprawdzone.
-- [ ] Rozdzielono ACTUAL, `ALIGNED/LEGACY`, klasyfikację `TRANSITIONAL` i stan deploymentu; legacy write wyłącznie z dopuszczonym wyjątkiem.
-- [ ] Ustalono `PMOS_APPLICABILITY = REQUIRED / NOT_APPLICABLE` **na podstawie profilu i środowiska**.
-- [ ] Jeśli `REQUIRED`: właściwe projekt/baza/endpoint/rola PMOS, `pmos:begin` i wymagany preflight; po pracy closeout i wszystkie publikacje zgodne z aktywnym profilem.
-- [ ] Jeśli `NOT_APPLICABLE`: bez PMOS/PHR continuity; zamiast tego właściwe gate'y i dowody release (GitHub/Render/Neon), jeśli dotyczy.
-- [ ] Wpływ na Identity/E1, Source, dane i licencje określony lub uzasadnione `NOT_APPLICABLE`.
-- [ ] Przy UX/UI załadowano aktualny kanon MagicPath, zweryfikowano reużycie i klasyfikację PRODUCT/DESIGN/SIMULATION; w innym przypadku `NOT_APPLICABLE`.
-- [ ] Przed **każdym deploymentem** potwierdzono LKG albo prawdziwy przypadek first deployment; zakres owner-only zasobów pozostaje u właściciela.
-- [ ] Po wykonaniu potwierdzono rzeczywisty rezultat, release SHA/runtime oraz obowiązkowe dowody, bez fikcyjnego sukcesu.
+Stosuj bramki właściwe dla operacji i profilu według §§2–7 oraz §§11–13. Rozróżnij obowiązkowy kontroler, warunek mandatu, zależność techniczną i rekomendację.
+
+Przy kolejnej operacji w przyjętym zakresie użyj ważnego mandatu z §13. Zachowaj wymagane ponowne sprawdzenia i odśwież dowody, których wejścia się zmieniły.

 ---

```

### 8.3. E1-T03 — mapa dowodów, wznowienie i próby interpretacji

| Co potwierdzamy | Źródło prawdy i klucz powiązania | Reuse, zmiana lub brak |
| --- | --- | --- |
| Mandat i PMOS begin | Decyzja właściciela i zapis rejestracji PMOS. `projectKey`, `taskId`, host, zakres operacji, zasób, środowisko, termin i dokładny SHA tam, gdzie wymagany. | Użyć ważnego zakresu dla kolejnych kroków. Zmiana uprawnień, zakresu lub SHA objętego exact GO wymaga weryfikacji nowych warunków. |
| Source | Aktualny trusted main, właściwy rekord lub zamknięty review oraz GitHub PR i dokładny head. Zaufany kontroler wiąże bazę, komplet ścieżek, blobów, trybów i ownerów. | Zmiana wejść unieważnia dowód, którego dotyczą. Dla odświeżonej podstawy użyć udokumentowanej zgodnej ścieżki z aktualnym dokładnym SHA i dowodem. |
| CI | GitHub Actions `runId/attempt`, oryginalny artefakt i niezależna weryfikacja `candidateSha/controlSha`, zaufanego workflow i kontraktu. CI PR i wynikowego main mają odrębne tożsamości. | Oczekiwanie wymaga potwierdzonego aktywnego producenta i właściwej przyczyny w logu. Odmowa pochodzenia, brak producenta, błąd testu i awaria infrastruktury mają różne następne kroki. |
| Wydanie i odbiór | GitHub merge SHA, właściwa usługa Render i deploy ID, dokładny odczyt runtime, LKG oraz właściwy dowód po operacji na danych, jeśli dotyczy. | Wznowienie następuje na pierwszej brakującej operacji po odczycie stanu. Wynik poprzedniego wydania nie dowodzi nowego deployu. |
| Closeout i przejęcie | PMOS `taskId/conversationId`, PHR `publicationId` i istniejący commit plus readback. Przekazanie zawiera ostatni potwierdzony krok, stan pending/receiptu, brakujący gate, właściciela operacji i następny dopuszczony krok. | Przy publikacji już obecnej użyć kanonicznego recovery z oryginalnym commit/bundle. Przy awarii publikacji zachować pending i dowody. Przejmujący sprawdza własny mandat i current authority. |

**Scenariusze wykonane.** Codex zastosował bieżące instrukcje do tej Karty. Użył mandatu E1 i istniejącej diagnozy. Wykonał odczyt aktualnego main, pełny preflight, pojedynczy `pmos:begin` dla etapu i wymagany preflight z rejestracją. Historyczne dowody odczytano ponownie tylko dla dwóch przypadków i skutków decyzji. Zapis opiera się na istniejącym PMOS/PHR.

| Próba | Wynik i materiał |
| --- | --- |
| Ważny mandat i te same wejścia | Rejestracja tej Karty i test kontraktu `same valid scope reuses the recorded mandate` potwierdziły ścieżkę bez ponownej zgody dla czynności objętych E1. |
| Zmiana dokładnego SHA, zakresu lub ścieżki | Istniejące testy odmowy obcego SHA, niedozwolonych chronionych plików, złej tożsamości i zmienionych bajtów potwierdziły granicę. Próba E1 użyła rzeczywistego różnego źródła #1082 jako negatywnej pary do #1081 i porównała pola artefaktów. |
| Oczekiwanie na dowód i rzeczywisty błąd | Oryginalna odmowa #730 podczas pracy właściwego producenta została zakwalifikowana jako oczekiwanie na exact proof. #1081 zachowuje osobny błąd integralności PI nawet przy ukończonym producencie. Anulowanej próbie nie przypisano przyczyny bez dowodu. |
| Brak lub obcy producent | Oryginalne proofy #730, #1082 i #1081 zawierają różne pary kandydat/kontroler. Testy rzeczywistej wersji kontraktu odrzucają użycie obcej pary i dopuszczenie chronionej ścieżki przez zwykły rekord. Wynik kontroli na aktualnym kodzie to 8/8 w wybranym zestawie. |
| Błąd PHR i wznowienie | Istniejące testy PMOS (6/6 w wybranym zestawie) sprawdziły zachowanie pending przy błędzie i uznanie publikacji po sukcesie. Rzeczywisty wcześniejszy przypadek v0.3 zakończył się `RECOVERED / VERIFIED_EXISTING`, ponownym `ALREADY_COMPLETE` i pustym pending slot. [Oryginalny pakiet v0.3](https://github.com/profitia/project-history-repository/blob/b59a60f8ea42617830cd97ebff8179bec30ec2a2/history/2026/11/21/2026-11-21-15-37-37Z__architecture-architecture-dev-release-opt-v03-publication-20261121/manifest.json) |
| Przejęcie pracy | Odtworzenie następnika z istniejących artefaktów w tej retrospekcji i test `resume selects the first unverified operation` sprawdziły punkt wznowienia. Niezależny odbiór przez ChatGPT może ponowić odczyt podanych dowodów, używając własnych uprawnień. |

### 8.4. E1-T04 — przenośność GitHub

| `NFR-GITHUB-PORTABILITY` | Ocena i następstwo |
| --- | --- |
| Karta i projekt diffu wrappera | `READY`. Logiczny profil i reguły są pobierane z aktywnego rejestru. Dodane adresy GitHub identyfikują historyczne dowody, a decyzja i delta wrappera identyfikują dokładne bajty. |
| Ciągłość i proofy pod kontrolą GitHub | `NEEDS_ADAPTER` przy zmianie authority. Ponownie rozwiązać mapę repo/owner/branch i prawa GitHub Actions, PHR i pakietów oraz sprawdzić wiązania workflow z rzeczywistym repozytorium. Historyczne dowody zachowują swoje pierwotne tożsamości. GitHub zachowuje historię Git przy transferze. Pochodzenie, role i delegację w SpendGuru trzeba uzgodnić dla nowej tożsamości. [Transfer repozytorium w GitHub](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository) |
| Wydanie, Render/Neon i Merge Queue | `N/A` dla materiałów E1. Zależności integracji pozostają w osobnym projekcie migracyjnym. |

**Punkt wznowienia i odbiór.** Właściwe źródło statusu to niniejsza Karta i rejestracja PMOS `ARCH-DEV-RELEASE-OPT-20261121-E1`. W PHR pakiet ma `publicationId=ARCHITECTURE:ARCH-DEV-RELEASE-OPT-20261121-E1`. Aktualne CI i dokładny zapis repozytoryjny można sprawdzić w [historii zmian Karty](https://github.com/profitia/SG-dev/commits/main/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization.md) oraz [pakietach PHR](https://github.com/profitia/project-history-repository/tree/main/history/2026/11/21). Właściciel odebrał wynik 21.11.2026 po niezależnej weryfikacji ChatGPT oraz odczycie `main` i PHR. Przejście do E2 wymaga oddzielnego mandatu właściciela.

**Odbiór właściciela E1 · 21.11.2026.** Wynik `OWNER_ACCEPTED / SUCCESS` obejmuje E1-T01–E1-T04. Podstawą jest handoff Codexa, niezależna weryfikacja ChatGPT i potwierdzone dowody wykonania. Zweryfikowany SHA E1 to `82638ac73f7865170ec14a25e7abdaf2104df52c`. Administracyjny zapis decyzji ma odrębny `taskId` `ARCH-DEV-RELEASE-OPT-20261121-E1-OWNER-ACCEPTANCE`. [PR #1273](https://github.com/profitia/SG-dev/pull/1273) · [CI wynikowego main](https://github.com/profitia/SG-dev/actions/runs/44935565469) · [PHR E1](https://github.com/profitia/project-history-repository/blob/5850e963968f10a4e6b47eedb5033589248aa9bf/history/2026/11/21/2026-11-21-18-30-54Z__architecture-arch-dev-release-opt-20261121-e1/manifest.json) · [PHR E1-T02](https://github.com/profitia/project-history-repository/blob/4b34a5a220029888f41765b07cb0d05ff18e1d7c/history/2026/11/21/2026-11-21-18-30-17Z__architecture-arch-dev-release-opt-20261121-e1-t02/manifest.json)

### 8.5. E2 — sekwencjonowanie i pomiar

Pierwotny mandat właściciela obejmował E2-T01–E2-T04. Rejestracja PMOS `ARCH-DEV-RELEASE-OPT-20261121-E2` pozostaje punktem ciągłości. Aktualny stan to `PARTIAL / DEFERRED` według DEC-11. Progi pomiaru i DoD pozostają zapisane na potrzeby odroczonego zakresu.

**DEC-03 — wpływ i zakres.** CI-01: **B/R4**. Właściciel ścieżek to Governance Source Layer, projekt ARCHITECTURE, repozytorium `profitia/SG-dev`. Granica dotyczy sprawdzania dowodów SG2, w tym ścieżek Architecture/SRM wymagających tego samego dowodu. Własny test operacyjny SRM oraz Architecture contract and lab działają osobno. QW-05: **A/R2** w zakresie izolacji zadań i rejestracji continuity. Kwalifikacja chronionych bajtów CI-01 wymaga jawnej decyzji właściciela na dokładny pakiet zgodnie z Canon v3 §10. Skoordynowanie zadań oczekujących na dowód ogranicza się do ścieżek korzystających z tej bramki.

**DEC-05 — definicja przed próbą.** Jednostka pomiaru to dokładny HEAD kandydata i kolejne wykonania kroku niezależnej weryfikacji. Zapisujemy osobno odczyt stanu producenta i właściwą weryfikację. Ponowienie klasyfikujemy jako przedwczesne wyłącznie wtedy, gdy jedyną przyczyną pierwszej odmowy była niedostępność właściwego dowodu, który ostatecznie doprowadził ten sam HEAD do PASS. Błąd testu, autoryzacji, Source, infrastruktury lub zmiana SHA mają odrębne przyczyny. W każdej próbie mierzymy czas od gotowości kandydata do weryfikacji, gotowość dowodu według statusu producenta i widoczności artefaktu, czas oczekiwania, czas właściwej weryfikacji, liczbę decyzji właściciela i blokady niepowiązanych prac. Czas Render stanowi oddzielną metrykę poza próbą E2.

Kryteria kontrolowanego odbioru to **0 ponowień tylko z powodu kolejności** w scenariuszu pozytywnym, realna niezależna weryfikacja po gotowości oraz **0 nieuprawnionych PASS i 0 nowych blokad niepowiązanych prac**. Raport wskazuje liczebność, dokładne źródło czasu i ograniczenia obserwacji. AS-IS `126/169` i `179` dotyczy wszystkich przyczyn. Do porównania przyczynowego służą dwa potwierdzone przypadki #730 i #1082 oraz odrębny przypadek mieszany #1081 z §8.1. Próba sytuacji kontrolowanych nie daje estymacji oszczędności dla całej kolejki.

### 8.6. E2 — wynik techniczny i punkt wznowienia

**Stan bieżący z 24.11.2026 (DEC-11).** E2-T02 ma status `DEFERRED_BY_OWNER`, E2-T03 `PARTIAL / DEFERRED`, #1277 pozostaje `DRAFT_HOLD`, a przygotowany pakiet GSL/SDK jest `FROZEN`. Poniższe wyniki są historyczne. Oba zadania pozostają otwarte z własnymi DoD.

| Zadanie | Stan | Wynik i dowody |
| --- | --- | --- |
| E2-T01 / CI-01a | ZAKOŃCZONY TECHNICZNIE | Mapa przepływu, kwalifikacja B/R4, reguły przejścia i recovery poniżej. |
| E2-T02 / CI-01b | DEFERRED_BY_OWNER · DRAFT_HOLD | [PR #1277](https://github.com/profitia/SG-dev/pull/1277), odczyt 28.11: Draft, HEAD `58f5e56bbe0289ecaf0cef95c863af558f651b72`. Historyczne przedłożenie: HEAD `c443171f9ca6518d1f4bcb7ebaafba2d2bd18c35`, zatwierdzona baza `4a783045f99bc747fbebdf54d58b08ec56b071af`. Jedyna ścieżka `.github/workflows/platform-contracts-ci.yml`. SHA-256 poprawionego patcha `313de09be31e1e6b56ada0a5d22e5814f7e782faa8d965c2dcb03157f294120b`, workflow `c71d75acace45a6fa95c67e566d155a6b52996aa938f5787a21835d49d33643b`. |
| E2-T03 / CI-01c | PARTIAL / DEFERRED · pozytywny przypadek i pomiar otwarte | Na #1277 krok sprawdzenia producenta trwał ok. 2 s. Niezależny weryfikator po ok. 56 s odmówił z `CONTROLLED_VALIDATION_REQUIRED_FOR_EXACT_SHA`. Pozytywny przebieg i metryki DEC-05 wymagają dopuszczonej integracji. [Log SG2](https://github.com/profitia/SG-dev/actions/runs/44944545073/job/136968849509) |
| E2-T04 / QW-05 | ZAKOŃCZONY TECHNICZNIE | Dwa niezależne zadania w jednym Codespaces. Git, rzeczywiste PMOS i dwa opublikowane dowody PHR zweryfikowane. |

**Odrzucony kandydat E2-T02.** Commit `25472646337577f619bc96e763221fb36adc64f6`, patch SHA-256 `6c112d83fef515bdc3cf604b5c901963941d16197024cadc118359c461a112c7`, workflow SHA-256 `f76c6cf6491e6d06ac87ade368e627709a191d25c8e02044b9c28b9586930643`. Decyzja właściciela `NO-GO` po wykryciu powtórzonego klucza `run-name`. Ponowna kwalifikacja wykryła także, że `#` ucinało niecytowane wyrażenie. Poprawiony kandydat przeszedł ścisły YAML, `actionlint`, 14/14 prób kontrolowanych i 8/8 regresji. [Dowód naprawy](https://github.com/profitia/project-history-repository/blob/3e51dbca1bfad02091500e7592449304c72a1d9f/history/2026/11/21/2026-11-21-19-57-35Z__architecture-arch-dev-release-opt-20261121-e2-t02-repair/manifest.json)

**Przepływ obecny.** `Platform contract integration` przetwarza zgodne z routingiem kandydatury SG2, SRM i ARCHITECTURE do dowodu SG2. Na zaufanym `main` producent działa na pushu albo po zatwierdzonym `workflow_dispatch / validate-sg2`. Prywatna instalacja zachowuje ograniczone uprawnienia i izolację źródła od wykonania. Na wewnętrznym PR zespół konsumenta wykonuje standardowe CI. Publiczny job SG2 wczytuje kontroler z `main` i niezależnie sprawdza oryginalny artifact `sg2-controlled-operation-proof`, rzeczywiste workflow/run, `candidateSha`, `controlSha`, digest aktualnej polityki i właściwe dane źródła. Wynikowy push `main` ma istniejącą zależność od producenta w tym samym runie. SRM nadal wykonuje swój test z izolowaną bazą, a job Architecture contract and lab sprawdza wspólny kontrakt. [Workflow w punkcie odniesienia](https://github.com/profitia/SG-dev/blob/4963bd2056b44fac83b07f6b86a5c2a6d5ca795f/.github/workflows/platform-contracts-ci.yml) · [Kontroler w punkcie odniesienia](https://github.com/profitia/SG-dev/blob/4963bd2056b44fac83b07f6b86a5c2a6d5ca795f/scripts/governance/controlled-package-ci.mjs).

**Proponowana kolejność.** Istniejący uprawniony producent jest uruchamiany dla właściwego PR/SHA. Nowy krok odczytuje sygnał wyłącznie z właściwego workflow dispatch na `main` oraz rozróżnia repozytorium, aktora, numer PR, HEAD i próbę producenta. Krok nie wywołuje dispatchu i ma uprawnienia odczytu. Oczekiwanie trwa do 25 minut, z odczytem co 15 sekund i maksymalnie 30 sekundami na pojawienie się artefaktu po ukończeniu w ramach tego budżetu. Dopiero po jego gotowości zwykły, niezależny krok weryfikuje bajty i aktualne warunki polityki. Gdy brak pasującego producenta z nowym identyfikatorem, nadal działa standardowa weryfikacja, w tym jej istniejąca odmowa przy braku dowodu. Niepowodzenie, anulowanie, timeout, brak lub niejednoznaczność artefaktu, konflikt dwóch aktywnych producentów, zmiana próby albo błąd API przerywają oczekiwanie z odmową. [Składnia GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) · [GitHub API uruchomień](https://docs.github.com/en/rest/actions/workflow-runs).

**Przejście i rollback.** Zmiana jednego pliku zachowuje bajty manifestu SDK i samego kontrolera. Zmienia się digest polityki, bo workflow jest jego wejściem. Stare dowody nadal podlegają pełnej aktualnej walidacji, łącznie z regułami odrzucenia niezgodnego digestu. Przed integracją trzeba na świeżo spisać zależne PR, aktywnych producentów i ich wersje. Pojedynczy PR uruchomiony starym workflow może nadal wymagać dotychczasowego uporządkowania ręcznego dla dokładnego HEAD. Wznowienie po gotowym dowodzie dopuszcza wyłącznie istniejąca ścieżka. Włączenie aktualnego main do konkretnego kandydata zmienia jego SHA i wymaga ponownej kwalifikacji przez właściwego ownera. Nowe PR zawierające nowy workflow mogą oczekiwać na właściwe uruchomienie producenta. Nie przełącza się cudzego joba w trakcie pracy i nie ustanawia globalnej blokady PR lub release. LKG to poprzednie bajty workflow i polityka z punktu odniesienia. Przy regresji obowiązuje kontrolowane odwrócenie jednego diffu, readback CI wynikowego main oraz ponowne sprawdzenie stosowalności dowodów według przywróconej polityki. Kolejka w obserwacji zawierała równoległe prace, m.in. routing monitora #1274, kandydaturę zgodności SDK SRM #1261 i PR SRM #1234. [Kolejka PR](https://github.com/profitia/SG-dev/pulls) · [Ostatni potwierdzony wynik SG2 na main](https://github.com/profitia/SG-dev/actions/runs/44910738699).

**Dopuszczenie CI-01.** W aktywnym kontrolerze `EXACT_PROTECTED_SOURCE_VALIDATION` obsługuje zamknięte reviews dla innych dokładnych zakresów. PR #1277 nie ma własnego chronionego review. Właściciel zatwierdził kwalifikację wskazanych bajtów i utrzymał `HOLD` dla merge do czasu niezależnego dopuszczenia. Zwykła ścieżka `SOURCE_VALIDATION_ONLY` jest niedopuszczona dla tego workflow. Ciągłość obowiązujących checków, niezależny dowód i zwykła integracja pozostają warunkami. CI PR #1277 zakończono wynikiem 5 PASS, 2 SKIPPED, 1 FAIL. Jedyna odmowa dotyczy braku dowodu dla exact SHA. [Kontroler na zatwierdzonej bazie](https://github.com/profitia/SG-dev/blob/4a783045f99bc747fbebdf54d58b08ec56b071af/scripts/governance/controlled-package-ci.mjs#L8432) · [CI #1277](https://github.com/profitia/SG-dev/actions/runs/44944545073) · [PHR przedłożenia](https://github.com/profitia/project-history-repository/blob/0591b003d1f72fa18717af6b386a3ce01572b1ea/history/2026/11/21/2026-11-21-20-43-18Z__architecture-arch-dev-release-opt-20261121-e2-t02-publish/manifest.json)

**DEC-05 — wynik kontrolowany.** Zastosowano archiwalne znaczniki czasu GitHub oraz lokalnie kontrolowany zegar do testu dokładnego kroku oczekiwania. W obu odtworzeniach producent zakończył się z artefaktem, a właściwa weryfikacja rozpoczęła się raz, po gotowości. Czas po zmianie oznacza symulowany czas do startu weryfikacji, bez pomiaru właściwej weryfikacji na nowym GitHub Actions. Historyczny czas liczono od początku pierwszego kroku do końca kroku z poprawnym wynikiem. #1081 pozostaje scenariuszem mieszanym z rzeczywistą odmową źródła PI, zgodnie z §8.1.

| PR | Historyczne próby → odtworzenie | Gotowość producenta od pierwszego kroku | Start po oczekiwaniu w odtworzeniu | Historyczny czas do prawidłowej weryfikacji |
| --- | --- | --- | --- | --- |
| [#730](https://github.com/profitia/SG-dev/actions/runs/40301876943) | 2 → 1 | 223 s | 225 s | 724 s |
| [#1082](https://github.com/profitia/SG-dev/actions/runs/43461945875) | 2 → 1 | 853 s | 855 s | 1 846 s |

W kontrolowanych przypadkach sprawdzono brak producenta, opóźnioną widoczność, błąd testu, anulowanie, niekompletny lub stary artefakt, obce workflow/repozytorium, błędny SHA lub digest, błąd API oraz konkurujące uruchomienia. Właściwy kontroler zachował istniejące odmowy. Ponowny pomiar na GitHub Actions wymaga dokładnie dopuszczonej zmiany. Czas Render i wskaźnik oszczędności dla wszystkich PR nie były przedmiotem próby.

**QW-05 — sposób pracy zweryfikowany w Codespaces.** Dla każdego zadania osobny branch i lekki worktree, własny dozwolony zakres, niezależny PMOS i PHR oraz odczyt dokładnego HEAD przed wznowieniem. W próbie A `fde382c8e031efefcc1dbcd21316bea7477b83ba` i B `f24bc11f97ffb717c4366c503ef2ba34dc842218` równocześnie miały status `running` i inne `conversationId`. Dwa rozłączne diffy utworzyły drzewo integracji `923d0bc17a52f78c4b1e4f14b2df2034f04e45d5`, zapis w obcym zakresie i pomylenie dowodu wykluczyła kontrola pliku i bloba, a celowy konflikt Git został wykryty. Po zamknięciu A odczyt potwierdził `A=completed / B=running`. Usunięto pustą, odtwarzalną kopię pomocniczą A. B zachowało własny HEAD, wznowiło z rejestracji i zamknęło continuity. Oba PHR odczytano po SHA na GitHubie. Próba odbyła się bez publikacji lokalnych commitów testowych i bez wydania produktu. [PHR próby A](https://github.com/profitia/project-history-repository/blob/4fae84408ce645a259aced4d7c7211d1aec4fdf8/history/2026/11/21/2026-11-21-19-12-26Z__architecture-arch-dev-release-opt-20261121-e2-qw05-a/manifest.json) · [PHR próby B](https://github.com/profitia/project-history-repository/blob/f0c1613a691701b7d424a0d347ddaf2dbdad3616/history/2026/11/21/2026-11-21-19-12-36Z__architecture-arch-dev-release-opt-20261121-e2-qw05-b/manifest.json).

### 8.7. E4 — wykonanie, dowody i punkt odbioru

| Etap i zakres | Rozliczenie |
| --- | --- |
| E4-T01 / GV-01a | `DESIGN_COMPLETE / OWNER_ACCEPTED` według DEC-10. Historyczny pilot techniczny E4-T02 był przyjęty z ograniczeniem braku testu zapisu w tamtej próbie. |
| E4-T02 / GV-01b na SG-dev | Oryginalny dowód Source zweryfikowany, podpisana obserwacja i dodatni dual-run dla tej samej kompozycji. GSL przyjął dokładne cztery pliki. [PR #1325](https://github.com/profitia/SG-dev/pull/1325) scalono zwykłą ścieżką. Obserwacja miała `mergeAuthority=false`. Owner potwierdził usunięcie jednorazowych sekretów. [Oryginał Source](https://github.com/profitia/SG-dev/actions/runs/45558637155/artifacts/15014014355) · [Podpisana obserwacja](https://github.com/profitia/SG-dev/actions/runs/45619223628) |
| E4-T03 / pilot #1337 | Exact GO Ownera. Testy Dashboard, komponentu osadzonego, typecheck i build PASS. GitHub App scaliła [#1337](https://github.com/profitia/SG-dev/pull/1337) chronioną ścieżką. Identyczność drzewa i wydanie SHA `f9bca9a6a11b3d2c26bc87755a0eed64ce903160` na Dashboard Development potwierdzone. E5 seal/start i smoke PASS. Odbiór funkcjonalny wykresu czeka na Runtime. [Dowód R1](https://github.com/profitia/SG-dev/actions/runs/45787989081/artifacts/15101077035) · [Chroniony merge](https://github.com/profitia/SG-dev/actions/runs/45796062373) · [Render](https://dashboard.render.com/web/srv-dapa3ujm8hqs73a9t2og/deploys/dep-dc404euc6qcc73c40ok0) |
| E4-T03 / granica pilota #1337 | HTTP 503 z SG Runtime wystąpiło także przed wydaniem, przed osadzeniem wykresu. Handoff dostarczono właścicielowi SG Runtime w E1-T04 Precomputed Forecasts. Kontrola poświadczeń na push App zwróciła `UNTRUSTED_EXECUTION`, a stary weryfikator wymagał pełnego SG2 dla wynikowego SHA. Oba wyniki pozostają FAIL. Exact R1 zachowuje swój zakres. Pilotaż wymagał ręcznych dyspozycji Ownera. [CI wynikowego main](https://github.com/profitia/SG-dev/actions/runs/45796207240) |
| E4-T03 / Shadow v3 #1339 | Na bazie `1b8d95343d65aed44adb927922214b04608e9a10`, HEAD `60753284df4c33d7cb3789b989174edf85f7457b`, drzewo `471de2216714c6001218c4dd1e7a387e8d472760`. Pierwszy automatyczny koordynator zakończył się `R1_AUTOMATION_RUN_REJECTED`. Ten sam producent zakończył poprawnie. Po pojedynczym ręcznym odtworzeniu zdarzenia chroniony v3 zweryfikował oryginały i App 5937392 wystawiła rzeczywisty check, bez scalenia. Od pierwszego Ready do checka 4 min, z tą interwencją. [Pierwszy koordynator](https://github.com/profitia/SG-dev/actions/runs/45953433949) · [Oryginał R1](https://github.com/profitia/SG-dev/actions/runs/45953467672/artifacts/15177033793) · [Check App](https://github.com/profitia/SG-dev/runs/140355689062) |
| E4-T03 / egzekwowanie | Izolowany [#1333](https://github.com/profitia/SG-dev/pull/1333) uzyskał świeży [zielony check bazowy](https://github.com/profitia/SG-dev/actions/runs/45956240776/job/140363253189). Zwykłe żądanie merge zwróciło HTTP 405 z powodu braku `sgdev-gv02-adequate-evidence`. Brak przesunięcia refów potwierdzono odczytem. PR zamknięty bez merge. [Ruleset 28086351](https://github.com/profitia/SG-dev/rules/28086351) wrócił do `disabled` i nie dodaje skutecznych reguł. |
| E4-T03 / chronione scalenie i wydanie #1339 | W pierwszym oknie koordynator zgłosił `ERR_ASSERTION` po uruchomieniu producenta. Recovery wykorzystało jego istniejący dowód `15267360122`. Wykonawca v5 zweryfikował oryginały, uzyskał admission od niezależnej App i scalił przez App `5871947`. Commit `677ace580c307be8d4ea280a22a7ee490af78912`, drzewo `90b31ff8e5df7cbe69b05fb177a852d76d9d9a24`. Exact main i SG2 Operation `PASS`. Po oknie odczyt potwierdził strict i zero bypass. [Wykonawca](https://github.com/profitia/SG-dev/actions/runs/46155321933) · [Pokwitowanie](https://github.com/profitia/SG-dev/actions/runs/46155321933/artifacts/15267735669) · [CI main](https://github.com/profitia/SG-dev/actions/runs/46155450044) |

| E4-T03 / wydanie i odbiór | Render `dep-dc5efhp5efls73f7k1eg` na Dashboard Development `live` 28.11 o 15:42:08 CET. Identyczny odcisk 143 plików przy buildzie i starcie, smoke 4/4. W uprawnionym Finderze EN otwarto przygotowany ICE Brent. Komunikat `Full analytics is unavailable for this benchmark.` pojawił się przed załadowaniem wykresu. Odbiór etykiet i działania zakresów 1M/1Y pozostaje otwarty na znanej zależności SG Runtime. [Wydanie](https://dashboard.render.com/web/srv-dapa3ujm8hqs73a9t2og/deploys/dep-dc5efhp5efls73f7k1eg) |
| E4-T03 / równoważny odbiór | W sesji Finder Development EN wyszukano Copper. Odpowiedź UI: `Benchmark search is temporarily unavailable.` Lista przygotowanych serii udostępniła tylko Brent. Samodzielny Dashboard EN wyświetlił `Dashboard access is not configured.` Wspólny `CanonChartTimePresets` działa w uprawnionym osadzeniu; równoważna próba wymaga działającej serii na exact wydaniu oraz obu nazw i interakcji 1M/1Y. Odbiór funkcjonalny pozostaje `BLOCKED`. |

**Czas.** #1339 od otwarcia PR do live 41 h 44 min 17 s, z aktywacją i recovery. Od pierwszego CI na finalnym HEAD do live 53 min 36 s. Od pierwszego Ready finalnego HEAD do merge 19 min 15 s, w tym 17 min 24 s do ponownego Ready. Udane Ready → merge 1 min 51 s, merge → live 6 min 45 s, trigger Render → live 2 min 1 s. Są to okna pomiarowe jednej próby. E3 trwał 6 h 35 min 26 s do live z pozytywnym odbiorem funkcjonalnym; #1337 około 5 h 06 min do live z otwartym odbiorem UI. Pomiar #1339 do odbioru funkcjonalnego jest nadal otwarty.

**Interwencje Ownera.** Na finalnym HEAD dwa okna i dwa zdarzenia Ready. Drugie okno było recovery. Przed nimi Owner wykonał jedno techniczne ponowienie joba autorytetu i jeden dokładny lease. W całej historii #1339 było 6 zdarzeń Ready. W udanym oknie koordynator automatycznie przekazał wykonawcy istniejący dowód producenta. Owner nie uruchamiał ręcznie producenta, wykonawcy ani merge. Udział Ownera w uruchomieniu ograniczonego okna pozostawia kryterium rutyny bez interwencji per PR niepotwierdzone.

**Tryb dowodowy v5 / 3M.** #1345 wykonał jedno Ready, jednego producenta i jednego chronionego wykonawcę bez ręcznego dispatchu lub interwencji Ownera od Draft do checka. Wcześniej Owner wykonał preflight oraz ustawienie trybu dowodowego. Ready → check **35 min 46 s**, w tym **33 min 35 s** do zakończenia Platform CI. Oryginał R1 `15273307341`, App `5937392`, check exact HEAD `b4b3c21c71766d529122bbd33e53fbd59f111d96`. Zachowano natywne `CONTROLLED_VALIDATION_REQUIRED_FOR_EXACT_SHA = FAIL`. Pozostał Ready, merge i release w HOLD. [Producent](https://github.com/profitia/SG-dev/actions/runs/46169796002) · [Wykonawca](https://github.com/profitia/SG-dev/actions/runs/46169872914) · [Check](https://github.com/profitia/SG-dev/runs/141055897959)

**Adapter istniejącego CI.** DEC-22 obejmuje przygotowanie i kwalifikację izolowaną. Adapter sprawdza oryginalne wyniki i wiązania dokładnej kompozycji. 23/23 lokalnych prób PASS, w tym odmowa po wygaśnięciu dowodu w trakcie odczytu. Odtworzono sumy trzech archiwalnych oryginałów SG2. Wszystkie trzy wiążą starsze podstawy. Na ostatnim zarchiwizowanym `main=677ace58…` 17 workflow reaguje na PR, a adapter czyta cztery z nich w określonych zakresach. Wspólny SDK uruchamia siedem, więc wprowadzenie checka globalnie przy obecnym pokryciu blokowałoby prawidłowe ścieżki. Kwalifikacja rzeczywistego wystawcy App 5937392, blokada po unieważnieniu dowodu oraz dodatnie oryginały pełnych ścieżek pozostają otwarte. Pakiet aktywacji i rollbacku przygotowano lokalnie. [Dowody SG2 na starszych podstawach](https://github.com/profitia/SG-dev/actions/runs/46128232444/artifacts/15262229308) · [Oryginał E5](https://github.com/profitia/SG-dev/actions/runs/45462468980/artifacts/14971754496) · [Oryginał chroniony GV-01b](https://github.com/profitia/SG-dev/actions/runs/45451516445/artifacts/14970525132)

**Continuity.** Użyć rejestracji ARCHITECTURE `cmwuzb07z0000rly745wpu88f` i SG2 `cmwx3w9v30000sw5zulycp549`. Historyczny wpis PHR GV-01b ma commit `93c85338b0a7b44a71a5178b2b17e2432655ee82`. Dowody #1339, #1345, kwalifikacji adaptera i rollbacku zachowano. Autoryzowany zapis końcowy do PMOS/PHR oczekuje na dostęp.

### 8.8. Ścieżka od 28.11.2026

| Profil | Obowiązująca ścieżka |
| --- | --- |
| **SG2** | Własny mandat i routing → PMOS/preflight → zwykły PR na aktualnej bazie → właściwe Source i kontrole SG2 → chronione scalenie → odrębna kwalifikacja wydania dokładnego SHA na właściwy zasób, z LKG i odbiorem. Istniejący seal/start E5-T01 dla Dashboard nadal działa. Dowód v5 wspiera wąską kwalifikację prezentacyjną w granicach mandatu. |
| **SRM** | Własny mandat, preflight i dowody właściwe dla SRM, chroniony PR i własna ścieżka danego środowiska. Zachować testy tenantów, uprawnień, trwałości danych i izolacji w wymaganym zakresie. |
| **ARCHITECTURE/GSL** | Własny mandat, PMOS i dokładny routing. Chronione zmiany Source, SDK, Identity, workflow lub reguł przechodzą właściwe dopuszczenie i kontrole. |

Zdjęto wyłącznie blokadę koordynacyjną [#1344](https://github.com/profitia/SG-dev/pull/1344). PR ma własny zakres Procurement Insights i pozostawał `behind` w odczycie. Własne warunki PR wiążą projekt. Ochrona `main` z rulesetu `23304085` ma strict baseline App `15368` i zero bypassów. Tryb dowodowy v5 pozostaje odseparowany od merge. Zwykły development nie zależy od aktywacji adaptera ani od ostatnich zapisów tej Karty.

## 9. Otwarte decyzje, ryzyka i STOP

| ID | Decyzja / ryzyko | Zalecenie / stan |
| --- | --- | --- |
| DEC-01 | Tryb prowadzenia projektu | **Przyjęto 21.11.2026:** BOE v1.1 i Karta inspirowana BSDC v1.1. |
| DEC-02 | Gdzie i jak przyjąć dokumenty? | Jedna Karta jako rejestr inicjatywy. Projekt kanonu jako opis rozwiązania. Przed publikacją potwierdzić treść, dokładne ścieżki i routing. Zmiany aktywnych polityk przechodzą własną ścieżkę przyjęcia |
| DEC-03 | Klasyfikacja i uprawnienia E2 | CI-01 B/R4, QW-05 A/R2. Chronione dopuszczenie CI-01 wymaga odrębnej decyzji. Zob. §8.5. |
| DEC-04 | Czy zadania klasy C są konieczne? | Na starcie **brak**; wymaga osobnego uzasadnienia i GO |
| DEC-05 | Progi odbioru E2 i kryteria porównania E3 | Definicja i progi E2 w §8.5. E3 dokumentuje porównywalność, nakład i bezpieczeństwo pojedynczego wydania. |
| DEC-06 | Nowy source admission i zależności release | Dopuszczać dopiero po ocenie zagrożeń, testów negatywnych i możliwości odtworzenia |
| DEC-07 | Granica odbioru E1–E3 a końcowe zamknięcie | **Przyjęto 21.11.2026:** E1–E3 = pierwszy pakiet, **E4 (GV-01/GV-02) + E5-T01 (CI-02) = obowiązkowe dla końcowego DoD**, E5-T02–T04 = warunkowe. Ograniczenie E4 lub T01 wymaga jawnej rewizji zakresu i świadomej decyzji ownera; nie wynika automatycznie z odbioru E3 |
| DEC-08 | Trwała lokalizacja AS-IS (`ASIS-REF-01`) | **Rozliczono przed publikacją.** Ponowny odczyt z pełnego SHA commita potwierdził bajty raportu. [SpendGuru-audyt-AS-IS-2026-11-21.md](https://github.com/profitia/spendguru/blob/7d10fec73cd69194523b320faf397982d9a8fd04/docs/audits/2026/11/21/SpendGuru-audyt-AS-IS-2026-11-21.md) (`ASIS-REF-01`, SHA-256 `5ee32757fe85896ab14089bd936f41a8c0fd283db67b672a60d8427a49e40683`). |
| DEC-09 | E4-T01 / GV-01a przed E3 | **OWNER GO · DESIGN ONLY · 21.11.2026.** Zależność od E3 uchylona wyłącznie dla projektu rozwiązania blokady Source. E2 pozostaje `PARTIAL / SOURCE_HOLD`, a #1277 w HOLD. E4-T02/T03, E3 i E5 wymagają własnych mandatów. Obowiązkowe zadania E4, końcowe DoD E4, E5-T01 oraz cele i DoD E2/E3 zachowują moc. [Dowód wejściowy E2](https://github.com/profitia/project-history-repository/blob/d52be7503aa17a7d83ddcae123765a3c24ba2845/history/2026/11/21/2026-11-21-21-34-46Z__architecture-arch-dev-release-opt-20261121-e2-source-impasse/manifest.json). |
| DEC-10 | Odbiór E4-T01 i ograniczony mandat E4-T02 | **OWNER ACCEPTED / LIMITED GO · 21.11.2026.** Przyjęto docelowy kierunek E4-T01 z warunkami niezależności, powiązania źródła i drzewa integracji, utrzymania przepływu R1 oraz recovery i rollbacku. E4-T02 obejmuje lokalny prototyp i walidację obserwacyjną. Instalacja, aktywacja, publikacja checków na żywych PR-ach oraz zmiany uprawnień i ochrony wymagają odrębnych decyzji. E2 pozostaje `PARTIAL / SOURCE_HOLD`, #1277 w HOLD, a E4-T03, E3 i E5 bez mandatu. [PHR projektu](https://github.com/profitia/project-history-repository/blob/0fe5edd179769e3b138e0b08734f445624c1adba/history/2026/11/21/2026-11-21-21-50-27Z__architecture-arch-dev-release-opt-20261121-e4-t01/manifest.json) · [PHR materiału do odbioru](https://github.com/profitia/project-history-repository/blob/f7a6477ce512fd4bf8b995e13347aa8828ff2629/history/2026/11/21/2026-11-21-22-03-39Z__architecture-arch-dev-release-opt-20261121-e4-t01-review/manifest.json). |
| DEC-11 | Pilotaż E3 przed dokończeniem E2 | **OWNER SCOPE REVISION · 24.11.2026.** Uruchomić E3-T01–E3-T03 jako jeden pilot R1 wyłącznie na SG2 Development Dashboard. Odroczyć E2-T02/T03, zachować #1277 w `DRAFT_HOLD` i pakiet GSL/SDK jako `FROZEN`. DoD E2, kontrole Source/CI/release i obowiązkowość E4 oraz E5-T01 pozostają wiążące. Pilot E3 stanowi osobny mierzalny wynik. Odbiór pakietu E1–E3 i zamknięcie inicjatywy zachowują własne kryteria. |
| DEC-12 | Risk-Based CI/CD i limit obserwacji | **OWNER ACCEPTED · 24.11.2026.** Dokończyć pilot #1319 w przyjętym zakresie. Jeden zaufany mechanizm dobiera walidację według rzeczywistego wpływu, z osobną kwalifikacją integracji PR-u i wydania całej różnicy od LKG. Przyspieszyć E4-T03 i E5-T01, zaczynając od obserwacji do 10 przypadków lub 5 dni roboczych, zależnie od tego, co nastąpi wcześniej. Dopuścić wczesne kontrole osadzenia i dotkniętych integracji. Ewentualne przesunięcie pełnego SG2 za merge podlega wyłącznie warunkom przejściowym pilota E3. Wydanie i techniczne egzekwowanie nowej ścieżki wymagają własnego exact dopuszczenia. Niezależne prace mogą postępować równolegle. |

| DEC-13 | Exact przyjęcie GV-01b | **Owner/GSL GO · 25.11.2026.** Wyłącznie cztery pliki #1325: HEAD `8cc552056a04aa42db482a645474916149f789bf`, base `58e6891e4232111ac2e6932a30b0c6b4d4372faf`, tree `7049ce485c57ffb9e4a5dddca4748c6908b6ba0b`. Zwykły chroniony merge po końcowym sprawdzeniu. Decyzja i dowody przypisane do exact kompozycji. |
| DEC-14 | Jeden chroniony merge i release #1337 | **Owner GO · 26.11.2026.** Jedno scalenie przez App na potwierdzonym dowodzie R1. Jedno wydanie zatwierdzonego SHA wyłącznie na Dashboard Development po potwierdzeniu drzewa, ważności kwalifikacji release i LKG. Zachować historyczny FAIL starego SG2. |
| DEC-15 | Dokończenie autonomicznego E4-T03 | **Owner GO · 26–27.11.2026.** Bez ręcznych dispatchów i zgód technicznych Ownera per PR w przyjmowanym zakresie. Oddzielny wystawca R1 od R4 i App scalającej. Shadow i próba izolowana przed aktywacją. Wymagana odrębna kwalifikacja integracji i wydania względem działającej wersji. |
| DEC-16 | MINIMUM SAFE COMPLETION / FREEZE SCOPE | **Owner decyzja obowiązująca.** Wykorzystać istniejące dowody, komponenty i konfigurację. Zachować pełną ścieżkę dla przypadków poza zamkniętym zakresem R1. Zachować negatywne wyniki i ograniczyć retesty do zmienionych wejść. Prace niezależne trwają bez globalnego freeze. Dodatkowe uogólnienia i przebudowa innych klas trafiają do istniejącego backlogu. |
| DEC-17 | Koordynator v3 i egzekwowanie izolowane | **Owner/GSL GO · 27.11.2026.** Alternatywna kwalifikacja exact #1340, ochrona hosta v3, jeden exact lease #1339 i izolowana próba #1333. Zakres użycia dowodu SG2 ograniczony do zweryfikowanych niezmienionych wejść. Globalna aktywacja i automatyczny merge pozostają HOLD. Korekta v4 wymaga własnej kwalifikacji. |
| DEC-18 | Stable HEAD v5 i ograniczony pilot #1339 | **Wykonany mandat Ownera.** Exact #1342 i frozen v5 `ea6dcc18…`, jeden ograniczony pilot, strict i zero bypass. Osobne dokładne decyzje objęły clock repair `2f32f927…` z metadanymi SDK, targeted recovery niezaliczonego joba autorytetu oraz finalny exact lease #1339 `0538be35… → 956b5e38…`. Zakaz trwałej aktywacji poza oknem. |
| DEC-19 | Recovery z istniejącego dowodu R1 i przyjęcie technicznego wyniku | **Wykonano w granicach mandatu; techniczny wynik przyjęty przez Ownera.** Zachowano odmowę pierwszego koordynatora, użyto jednego zakończonego producenta i artefaktu `15267360122`, rozliczono chroniony merge, kwalifikację main, przywrócenie ochrony i jedno wydanie Dashboard Development. Odbiór funkcjonalny i końcowy DoD pozostają otwarte. |
| DEC-20 | Final Business Outcome / Minimum Safe Completion | **Owner direction · w mocy.** Sprawdzić równoważny odbiór na tym samym komponencie, przedstawić wariant konfiguracji v5 i jedną potrzebną zmianę R1. Kolejny mandat rozlicza DEC-21. Globalny auto-merge bez odrębnego GO pozostaje HOLD. DEC-11 i FREEZE SCOPE obowiązują. |
| DEC-21 | Jeden pilot rutynowego dowodu v5 / 3M | **Owner GO · zakres dowodowy.** Jeden uzasadniony PR 3M i jedno Ready po właściwym preflighcie oraz odczycie trybu dowodowego. Wystawca App 5937392, frozen v5 i dotychczasowy ruleset zachowują zakres. Merge i release poza tym GO. |
| DEC-22 | Adapter istniejących dowodów i kontynuacja bez sesji Ownera | **Owner GO · przygotowanie i izolowana kwalifikacja.** Wykorzystać istniejące dowody R2/R3/R4 i przygotować pakiet aktywacji oraz rollbacku. Lokalne testy i odczyty trwają autonomicznie. Czynności administracyjne pilota czekają, a globalny ruleset, frozen v5, aktywacja i automatyczny merge pozostają poza mandatem. |
| DEC-23 | Odbiór autonomicznej kwalifikacji R1 | **OWNER ACCEPTED · 28.11.2026.** Przyjęto exact #1345 i niezależny check po automatycznym procesie v5. Nie jest to autoryzacja merge lub release. |
| DEC-24 | Immediate Development Restoration / ograniczony odbiór biznesowy | **OWNER APPROVED · 28.11.2026.** Odblokować niezależny development pod istniejącą ochroną. Przyjąć działającą ścieżkę przejściową i zakwalifikowane wyniki E1, E3, E4 i E5-T01. Odroczyć E2, trwały globalny check, platformowy odbiór adaptera, ochronę przed utratą ważności dowodu w chwili merge, trwałe auto-merge i otwarty odbiór UI #1339. Zachować własne bramki i wyniki negatywne. |

**Warunki zatrzymania operacji:** brak ważnego mandatu, niezgodny owner/routing, nieaktualny source SHA, brak wymaganej niezależnej kwalifikacji, ryzyko naruszenia tenant/Identity/sekretów, niepewny stan zapisu Neon, brak LKG lub kolizja z aktywnym wydaniem. Stop dotyczy zależnej operacji; bezpieczne prace niezależne mogą być kontynuowane **w aktywnym etapie**.

## 10. Historia i punkt wznowienia

- **21.11.2026:** przyjęto kierunek projektu w rozmowie: AS-IS → lekka Karta → projekt kanonu → etapowe wykonanie; quick wins A, kontrolowane B, C tylko jeśli konieczne.
- **21.11.2026:** właściciel wyłączył z zakresu migrację do organizacji GitHub; zachowano jedynie wymóg przenośności i informację o późniejszym odrębnym projekcie.
- **21.11.2026:** przygotowano lokalną wersję dokumentów **do opiniowania**, bez formalnej publikacji, mandatu wykonawczego lub deklaracji aktywacji.
- **21.11.2026 — v0.3:** zaproponowano E4 i E5-T01 jako obowiązkowe wyniki końcowe, QW-05 przeniesiono do E2 oraz dodano weryfikowalny SHA-256 i bramkę trwałego utrwalenia audytu AS-IS przed publikacją.

**Stan v0.3:** właściciel zaakceptował Kartę i kanon do publikacji, przyjął DEC-01 oraz DEC-07 i potwierdził docelową lokalizację audytu. DEC-08 rozliczono odczytem z commita `7d10fec73cd69194523b320faf397982d9a8fd04`.
**E1 · 21.11.2026:** właściciel udzielił mandatu na E1-T01–E1-T04 i przyjął publikację oraz aktywację dokładnie wskazanej delty Universal v1.2. Punkt odbioru stanowią §§8.1–8.4, exact main, CI i potwierdzony closeout. Migracja do organizacji GitHub ma status odrębnej inicjatywy po zamknięciu tego projektu.

- **21.11.2026 — formalny odbiór E1:** właściciel przyjął E1-T01–E1-T04 z wynikiem `OWNER_ACCEPTED / SUCCESS`. E2 ma status `NIE_ROZPOCZĘTY / NO_MANDATE`.
- **21.11.2026 — uruchomienie E2:** właściciel zlecił E2-T01–E2-T04. Kwalifikacja chronionych bajtów CI-01 wymaga odrębnego dopuszczenia. Zob. §8.5–8.6.
- **21.11.2026 — E2-T02:** odrzucono poprzedni patch i przedłożono poprawiony w #1277. Kwalifikacja chronionego Source jest otwarta, a E2 ma wynik częściowy. E3–E5 pozostają bez mandatu.

- **21.11.2026 — uruchomienie E4-T01:** DEC-09 przenosi projekt rozwiązania blokady chronionego Source przed E3. Status `W_TOKU / DESIGN ONLY`, PMOS `ARCH-DEV-RELEASE-OPT-20261121-E4-T01`.
- **21.11.2026 — odbiór E4-T01:** właściciel przyjął kierunek architektury i ograniczony mandat E4-T02 według DEC-10. E4-T02 zarejestrowany w PMOS.

- **24.11.2026 — v0.4 / DEC-11:** właściciel odroczył E2-T02/T03 i zlecił niezależny od nich pilot E3 na obowiązującej ścieżce SG2 Development. #1277 i pakiet GSL/SDK zachowano do późniejszego wznowienia.
- **24.11.2026 — v0.5 / DEC-12:** właściciel przyjął osobną ocenę ryzyka integracji i wydania, dokończenie #1319 oraz ograniczony czas obserwacji. Główna miara kończy się odbiorem działającego Development.

- **25.11.2026 — v0.6:** rozliczono funkcjonalny odbiór E3 i przyjęty przez właściciela E5-T01. W rejestrze utrwalono warunkowe GO dla E4 i warunki jego aktywacji.
- **28.11.2026 — v0.7 / DEC-23–24:** rozliczono #1339 i #1345, zdjęto blokadę #1344 i przyjęto zamknięcie biznesowe w ograniczonym zakresie. Zachowano stany pierwotnego DoD i odroczono jego niewykonaną część.

- **30.11.2026 — v0.8 / C02:** po przyjęciu poprzedniej delty Owner doprecyzował obowiązkowy zakres E6 na ARCHITECTURE, SG2 i SRM, z pomiarem i kryteriami odbioru każdego profilu oraz pełnego cyklu dokumentacji i continuity. Owner następnie przyjął skorygowaną Kartę i wydał odrębne GO dla E6-T01–T02.

## 11. C02 — Quick Win E6 dla CI, dokumentacji i continuity trzech profili

### 11.1. Cel platformowy i rezultat E6

**Cel inicjatywy** to sprawny, równoległy development i wydania całej platformy SpendGuru, w tym AppShell, SRM, PCI i zmian przekrojowych. Koordynację zachować tam, gdzie operacje rzeczywiście współdzielą zasób, kontrakt lub podstawę zaufania. Szerszy efekt mierzyć podczas zwykłego developmentu do odbioru na Development.

**Quick Win w obrębie E6** obejmuje **ARCHITECTURE, SG2 i SRM w jednym cyklu**. Dla każdego profilu rozpoznać dominujący koszt wykonania i oczekiwania, usunąć potwierdzoną istotną nieefektywność, zmierzyć wynik oraz wykazać zachowanie gwarancji. Jeśli dowody wykażą brak istotnego usuwalnego kosztu w danej części, wystarczy wynik pomiaru i uzasadnienie. Cel pełnego kontrolowanego joba SG2 to **ok. 60 min lub mniej**. Dla ARCHITECTURE i SRM ocenić efekt względem potwierdzonego kosztu w danym profilu. Odbiór E6 wykorzystuje istniejące kontrole i jedno wspólne wykonanie na wynikowym `main`. Osobne pilotaże produktowe pozostają poza odbiorem. W każdym profilu E6 obejmuje również wydajność PMOS, obowiązkowego PHR, MEMOROS według profilu oraz publikacji Karty, AS-BUILT, kanonów i pozostałej dokumentacji.

**CONTROLLED PAUSE → OPTIMIZE → QUALIFY → PUBLISH → RESUME.** Pauza dotyczy wskazanych wykonań C04. Niezależna praca pozostałych projektów pozostaje możliwa. Evidence Reuse dla R2/R3/R4, nowa infrastruktura, przebudowa GSL lub lifecycle Source, globalne GV-02 i auto-merge, wznowienie E2, Source Hub Connectivity oraz realizacja C04 pozostają poza E6. Zachować historyczny backlog i jego identyfikatory.

### 11.2. Potwierdzony stan wyjściowy

| Profil | Koszt wykonania i oczekiwania | Wniosek do E6 |
| --- | --- | --- |
| **SG2** | Kontrolowany job C04 trwał ok. 310 min, w tym 4 h 54 min 13 s głównego zestawu. Na wcześniejszym `main` job trwał 5 h 13 min 46 s, w tym 4 h 56 min 53 s głównego zestawu. W próbie czterech rzeczywistych plików użycie jednego już istniejącego czytnika skróciło odczyt z 13,70 do 3,46 s, a wywołania Git z 1007 do 251. Skróty bajtów były identyczne. | Grupować weryfikację wewnątrz jednej asercji lub bundla, zaczynając od AppShell/X-Ray i najdroższych wywołań `operation-context`. Zmierzyć cały job. Cel 60 min przy dotychczasowych pozostałych kosztach oznacza redukcję głównego zestawu o ok. 85%. [C04](https://github.com/profitia/SG-dev/actions/runs/46303813056/job/141474520340) · [Bazowy SG2 main](https://github.com/profitia/SG-dev/actions/runs/46303701217/job/141474156188) |
| **ARCHITECTURE** | `Architecture contract and lab` trwał 26 min 50 s i 38 min 00 s w dwóch przebiegach main. Główne kroki zajęły odpowiednio 13 min 35 s i 12 min 36 s oraz 20 min 12 s i 17 min 14 s. Próba odczytowa dwóch istniejących wariantów negatywnych walidacji historii wykazała 2158 wspólnych kluczy `commit:path`; próby wykonały 2251 i 2252 wywołania Git. Obie dały oczekiwaną odmowę. | Usunąć powtarzane pobrania tych samych surowych, niezmiennych bajtów Git w granicach fixture. Każdy wariant zachowuje własną mutację i walidację. Zmierzyć krok kontraktów oraz routing i izolację, świadomie rozliczyć pozostały koszt, bez upraszczania reguł zaufania. [Architecture po #1366](https://github.com/profitia/SG-dev/actions/runs/46355107770/job/141637284278) · [Poprzedni main](https://github.com/profitia/SG-dev/actions/runs/46303701217/job/141474155237) |
| **SRM** | Job SRM trwał 21 min 21 s i 24 min 30 s, z czego testy API/DB zajęły 19 min 52 s i 23 min 11 s. Pierwszy SRM wystartował 3 s po końcu SG2, **5 h 13 min 49 s** po starcie SG2. W kolejnym runie zaczął 2 s po anulowaniu SG2. Wspólna macierz ma zależność od kontrolowanego SG2, lecz wyłącznie krok weryfikatora SG2 czyta jego proof. | Usunąć zbędną zależność startu SRM i pozostawić rzeczywiste testy SRM w jego izolowanej bazie. Własny czas SRM raportować oddzielnie. Włączyć wspólne usprawnienie odczytów tylko tam, gdzie pomiar SRM potwierdzi dodatkowy istotny zysk. [SRM main](https://github.com/profitia/SG-dev/actions/runs/46303701217/job/141567791403) · [SRM po anulowaniu SG2](https://github.com/profitia/SG-dev/actions/runs/46355107770/job/141662075570) · [Zależność jobów](https://github.com/profitia/SG-dev/blob/a1460e9f459bccff66e86a11af7bc9064b258854/.github/workflows/platform-contracts-ci.yml#L255) |

Run C04 ukończył testy, typecheck i build. Wystawca dowodu odmówił z powodu `SOURCE_ADMISSION_EXPIRED`. Historyczny FAIL pozostaje wiążący. [Oryginalny dowód SG2 dla wcześniejszego main](https://github.com/profitia/SG-dev/actions/runs/46303701217/artifacts/15339400073) pozostaje dostępny dla niezależnie potwierdzonych niezmienionych wejść; w tamtym workflow odrębny Dashboard miał FAIL.

**Punkt wyjścia dla dokumentacji i continuity**

| Profil | Istniejące wykonanie dokumentacji | Rejestrowana końcowa faza closeoutu |
| --- | --- | --- |
| ARCHITECTURE | Aktualizacja Karty #1358 od otwarcia do merge **3 min 00 s**. Publikacja referencyjnego AS-BUILT #1349 **3 min 22 s**, baseline i Governance, bez Platform CI w PR i na pushu po scaleniu. [Karta #1358](https://github.com/profitia/SG-dev/pull/1358) · [AS-BUILT #1349](https://github.com/profitia/SG-dev/pull/1349) | AS-BUILT **5,76 s** od `closeoutStartedAt` do `closeoutCompletedAt`, w tym **4,77 s** w rejestrowanym oknie publikacji PHR. MEMOROS wyłączony w profilu. [Zapis PHR](https://github.com/profitia/project-history-repository/commit/c236ea8e581f108724311cd6189a946f1202429c) |
| SG2 | Aktualizacja Karty #1309 **3 min 56 s**, Governance PASS, bez pełnego kontrolowanego SG2 na PR. [Karta #1309](https://github.com/profitia/SG-dev/pull/1309) | Closeout **2,30 s**, zapis PHR `PUBLISHED`. MEMOROS wymagany, publikacja `SUCCEEDED`, przetwarzanie wiedzy `STARTED` przy odczycie handoffu. Czas do `READY` nieustalony. [Zapis PHR i handoff](https://github.com/profitia/project-history-repository/commit/b2e261f567717551874b56a4dc8bd316f0d3953b) |
| SRM | Aktualizacja Karty #1242 **15 min 48 s** do merge, Governance **59 s**, **14 min 43 s** między końcem checka a merge. Sam odstęp nie ustala przyczyny oczekiwania. [Karta #1242](https://github.com/profitia/SG-dev/pull/1242) | Closeout **6,14 s**, w tym **5,22 s** w rejestrowanym oknie publikacji PHR. MEMOROS wyłączony w profilu. [Zapis PHR](https://github.com/profitia/project-history-repository/commit/4a40938e61858dc1b10154ecefbda7aa650682e8) |

Powyższe krótkie okna końcowe nie obejmują przygotowania środowiska, PMOS begin, kwalifikacji przed save, ewentualnego recovery ani niezależnego odczytu końcowego. Pełny czas begin/save jest `NOT_MEASURED`; w E6 należy zebrać te czasy z rzeczywistych, wymaganych operacji każdego profilu. W przejrzanych rewizjach PHR nie ma lokalnych definicji workflow Actions. Istniejące PMOS/PHR i zależne stany są odseparowane według profilu i checkoutu. Próbki nie wykazują potrzeby przebudowy mechanizmów. [Rejestr continuity](https://github.com/profitia/SG-dev/blob/main/Canon/registries/profitia-projects-v1.json) · [Runbook izolacji](https://github.com/profitia/SG-dev/blob/main/Canon/runbooks/parallel-development-workspaces-v1.md)

Aktywacja BSDC v1.2 w #1350 zmieniała także manifest, kontroler i rekord SDK, a wynikowy kontrolowany job SG2 zakończył się FAIL po **3 h 17 min 02 s**. Ten przypadek wiąże wielogodzinny przebieg z rzeczywistą deltą zaufania. Karta, opis i AS-BUILT bez zmian wejść mają zwykłą ścieżkę dokumentacyjną. Kanon lub dokument aktywnie konsumowany przez kontrolę kwalifikuje się według zmienionego kontraktu i faktycznych wejść. [PR #1350](https://github.com/profitia/SG-dev/pull/1350) · [Job resulting main](https://github.com/profitia/SG-dev/actions/runs/46250199831/job/141306467117) · [Filtry CI](https://github.com/profitia/SG-dev/blob/a1460e9f459bccff66e86a11af7bc9064b258854/.github/workflows/platform-contracts-ci.yml#L6)

### 11.3. Minimalny zakres i granice profili

- **ARCHITECTURE** koordynuje wspólny workflow i integralność SDK. W najdroższej potwierdzonej próbie współdzielić wyłącznie surowe, zweryfikowane i zamknięte bajty Git o tym samym kluczu w obrębie niezmiennego repozytorium fixture. Kopiować bajty dla osobnej mutacji, zachować wszystkie negatywne przypadki i ponownie sprawdzać bieżące wejścia. Zaufany kontroler oraz semantyka admission pozostają poza zmianą. Kandydaci do modyfikacji podlegają routingowi Architecture Platform lub GSL według pliku.
- **SG2** wykorzystuje istniejący `createM2AcceptedSourceReader()` raz na odczyt logicznej grupy i weryfikuje fizyczne SDK tak jak dotychczas. Zachować pokrycie, odmowy dla zmienionych plików, braku obiektu historycznego i niezgodnego zainstalowanego SDK. Nie utrwalać cache między przebiegami lub mutującymi fixture. Osiem blobów C04 i ich tryby zachować dokładnie; `identity-runtime.test.ts` z #1362 pozostaje poza pierwszą deltą E6.
- **SRM** uruchamia własny job bez oczekiwania na `controlled-sg2`. Najmniejszą przewidywaną zmianą jest wydzielenie gałęzi SRM z obecnej macierzy w tym samym workflow i utrzymanie weryfikatora SG2 z jego wymaganym dowodem. Zachować nazwy checków i artefaktów albo udowodnić pełną zgodność wszystkich odbiorców przed integracją. Zachować warunki dla push, zwykłego wewnętrznego PR i integration dispatch oraz dotychczasowe wyłączenia dla innych trybów i forków. SRM zachowuje testy API/DB, zwykłą rolę, odwołanie uprawnień, audit/rollback, typecheck, build i dowód. Wymagania tenant, Identity i poświadczeń podlegają tym samym kontrolom.
- **PMOS i ownership.** Jeden wspólny E6 i preferowany jeden techniczny PR. Wykonać właściwy preflight, powiązać rejestrację i closeout z odrębnymi kontekstami ARCHITECTURE, SG2 i SRM zgodnie z aktywnymi profilami, bez kopiowania poświadczeń lub zastępowania profilu. ARCHITECTURE/GSL odpowiada za workflow i niezależne wiązania, SG Runtime za testy SG2, SRM Runtime za testy i dowód SRM. Rejestrację i powiązanie wykonać dopiero w ramach właściwego mandatu. [Rejestr profili](https://github.com/profitia/SG-dev/blob/main/Canon/registries/profitia-projects-v1.json) · [Routing](https://github.com/profitia/SG-dev/blob/main/Canon/registries/current-architecture-baseline-v1.json)

- **Dokumentacja i continuity.** W każdym profilu zmierzyć preflight → begin, save/closeout, publikację i odczyt PHR oraz operacje ręczne, kolejkę i ponowienia. SG2 osobno rozlicza potwierdzenie dostarczenia do MEMOROS i gotowość wiedzy według obowiązującego kontraktu. Publikacje Karty, AS-BUILT, kanonów i innych dokumentów rozróżniać według rzeczywistych wejść. Dla zmian czysto dokumentacyjnych korzystać ze zwykłej chronionej ścieżki i jej obowiązkowych checków. Zmiany aktywnego manifestu, SDK, kontrolera lub normatywnego wejścia kwalifikować właściwą ścieżką. Zapisy PMOS/PHR prowadzić raz według właściwego kontekstu. W razie częściowego błędu sprawdzić istniejącą rejestrację i wznowić wyłącznie brakujący krok przez kanoniczne recovery, z zachowaniem snapshotu. Zmierzyć również dryf authority i kolejkę współdzielonego merge, gdy blokują obcy dokładny pakiet. Koordynację ograniczyć do konkretnego wspólnego kroku.

- **Zakres poprawek continuity.** Wykorzystać istniejące logi, rejestracje i publikacje podejmowane w E6. Potwierdzone proste straty w routingu dokumentów, nieuzasadnionych uruchomieniach, duplikacji zapisu lub ręcznym handoffie naprawiać przez najmniejszą dozwoloną zmianę transportu lub konfiguracji wykonania w granicach budżetu. PMOS, PHR i MEMOROS pozostają w istniejącej architekturze. Obowiązkowe publikacje, profilowe reguły, integralność i możliwość odzyskania pozostają egzekwowane. Jeżeli dowód wykaże prawidłowy czas i brak istotnego kosztu, wystarczy pomiar i uzasadnienie. Brak pomiaru lub nierozwiązana strata otrzymuje jawny status, przyczynę i wpływ na odbiór.

### 11.4. Kwalifikacja poprawki

Przewidywana delta obejmuje przypięte testy i metadane oraz chroniony workflow. Natywny kontroler porównuje rekord SDK z `main` i odmówi dla nowych metadanych bez dopuszczenia. Workflow wchodzi do `controlPolicyDigest`; zmiana harmonogramu wymaga ponownego powiązania dowodów zależnych od tej polityki. Wybrana ścieżka to jeden techniczny PR, niezależna kwalifikacja exact przed chronionym merge oraz standardowe wykonanie trzech profili na resulting main. #1350 stanowi precedens procesu na własnych warunkach. Decyzja dla E6 musi objąć także zmianę workflow i rzeczywiste wykonanie testów. [Kontroler SDK](https://github.com/profitia/SG-dev/blob/a1460e9f459bccff66e86a11af7bc9064b258854/scripts/governance/controlled-package-ci.mjs#L7216) · [Digest polityki](https://github.com/profitia/SG-dev/blob/a1460e9f459bccff66e86a11af7bc9064b258854/scripts/governance/controlled-package-ci.mjs#L8558) · [Precedens #1350](https://github.com/profitia/SG-dev/pull/1350)

1. **Przed modyfikacjami** potwierdzić dokładny routing, niezbędne izolowane środowiska i realną możliwość niezależnej kwalifikacji zmienionych testów oraz workflow. GSL musi potwierdzić dopuszczalność pełnego kontrolowanego SG2 po integracji. Brak legalnej ścieżki lub zaufanych zależności oznacza HOLD przed wydatkiem. Otwarte pozostają wykonawcze testy izolacji na rzeczywistym kandydacie.
2. **Przed merge** przygotować HEAD, bazę, drzewo, diff, bloby, tryby, dokładną matrycę wszystkich wymaganych kontroli oraz revert. Niezależnie zreprodukować pozytywne i negatywne przypadki ARCHITECTURE i SG2. Sprawdzić graf workflow, reguły R1/nie-R1, obce refy oraz rzeczywiste zachowanie SG2 przy brakującym lub błędnym proof. SRM ma własne realne testy na kandydacie; jego wcześniej zaobserwowany PASS po anulowaniu SG2 potwierdza niezależność wykonania po starcie, a przyspieszony start wymaga obserwacji po zmianie. Dowody ponownie użyć tylko dla zgodnych wejść i w granicach właściwych zasad.
3. **Exact decyzja GSL** musi wiązać dokładny pakiet oraz wyniki i ewentualne przesunięcie pełnego kontrolowanego SG2 na resulting main. Zaliczyć pozostałe obowiązkowe kontrole i utrzymać strict oraz zero bypassów. Jeśli aktywne wymaganie bezwzględnie wymaga brakującego natywnego proof przed merge, utrzymać HOLD.
4. **Po integracji** rozliczyć jeden zwykły przebieg wynikowego `main` z jobami wszystkich trzech profili i zakończeniem właściwej niezależnej weryfikacji. SG2 wystawia oryginalny pełny proof, SRM zachowuje własny wynik i artefakt, ARCHITECTURE zalicza kontrakty i routing/izolację. Zweryfikować exact SHA i drzewo, błędy, pomiary, wiązania i rzeczywistą niezależność czasu startu SRM. Rozliczyć FAIL bez resetu historii i użyć chronionego revertu w razie nienaprawialnej regresji. [Canon §10.4–10.5](https://github.com/profitia/SG-dev/blob/main/Canon/v3.0-profitia-agent-execution-canon.md#104-dopuszczanie-źródeł-przez-dane-z-trusted-main)

### 11.5. Roadmapa i wykonalność

| ID | Praca | Dowód zakończenia |
| --- | --- | --- |
| **E6-T01** | Po właściwym GO powiązać trzy profile z jednym zakresem, wykonać ich preflight i formalne powiązanie PMOS. Użyć istniejących logów jako bazy. Zaimplementować minimalne poprawki w potwierdzonych miejscach, przeprowadzić ukierunkowane testy równoważności oraz sprawdzić nową kolejność jobów bez osłabienia zależności SG2. Zmierzyć operacje dokumentacyjne i profilowe continuity z istniejących śladów oraz właściwych rejestracji E6. | Oddzielne pomiary i wyniki dla ARCHITECTURE, SG2 i SRM, wykazane gwarancje, dokładna delta i plan rollbacku. Baza czasu begin/save/closeout, PHR, MEMOROS w SG2 i triggerów dokumentacyjnych albo jawny brak danych. |
| **E6-T02** | Przeprowadzić exact GSL i zwykłe kontrole PR, zintegrować chronioną drogą, odebrać jeden wspólny wynik main i porównać wszystkie trzy profile. Po odbiorze przekazać C04 do właściwego wykonawcy. Rozliczyć PDR, PMOS, PHR, MEMOROS w SG2 i `FINAL-AS-BUILT`. Wniosek o wydajności oprzeć na rzeczywistych publikacjach i pomiarze, bez dodatkowych sztucznych PR-ów. | Exact PR i main, dowody i czasy trzech ścieżek, formalny wynik, profilowe publikacje i zweryfikowany handoff C04. |

**Wykonalność**. Roboczo **145–210 min pracy na ścieżce krytycznej plus kolejki i czas decyzji GSL**. Założenia to 40–70 min na minimalną deltę i ukierunkowane próby, 35–50 min na zwykłe CI PR, około 60–70 min na pełny wynik main przy rzeczywiście równoległym SRM i przy osiągnięciu celu SG2, oraz 10–20 min na odbiór i przekazanie. Ten przedział pozostaje warunkowy przy pomiarze continuity na rzeczywistych operacjach oraz wykorzystaniu istniejących dowodów równolegle do CI. Dodatkowy materialny problem w publikacji może wydłużyć ścieżkę. Ograniczenia to dostępność izolowanych zależności, kwalifikacja chronionego workflow, dostępność runnerów, nieznany pełny wynik SG2 oraz niemierzone dziś czasy begin/save i gotowości MEMOROS. W przeciwnym wariancie nie należy deklarować pełnego odbioru ani odraczać profilu bez jawnego rozliczenia przeszkody.

**Checkpoint biznesowy 180 min** od uzgodnionego rozpoczęcia interwencji obejmuje ustalenia, oczekiwanie, pracę, kwalifikację i publikację. Na checkpoint podać stan i koszt dla każdego profilu, otwarte ryzyka i prognozę. Sam checkpoint nie przerywa autoryzowanego biegu. **Planowane 120 h** od odrębnego GO E6 z odrębnym limitem kosztów. Mandat, Source admission, ważność dowodów i chroniona integracja zachowują własne warunki; przed uruchomieniem zapewnić realny margines na kolejkę, testy i wystawienie proof.

### 11.6. Business DoD E6

| ID | Warunek i dowód odbioru |
| --- | --- |
| **C02/QW-01** | Wszystkie trzy profile mają własny pomiar przed/po, z porównywalną definicją joba, ścieżki krytycznej i runner-minutes. SG2 mierzy pełny kontrolowany job z celem ok. 60 min lub mniej. ARCHITECTURE wykazuje usunięcie istotnych powtórzeń i mierzy kontrakty oraz routing. SRM wykazuje usunięcie zależności startu od SG2 oraz mierzy osobno czas samego joba. Dalszy brak zmiany jest dopuszczalny tylko dla obszaru z dowodem braku istotnej nieefektywności. |
| **C02/QW-02** | Pokrycie i wymagane gwarancje Source, SDK, tenant, Identity, poświadczeń i izolacji zachowane we wszystkich profilach. Oddzielne scenariusze pozytywne i negatywne zachowują wyniki, a zmiana kolejności zachowuje fail-closed SG2, warunki zdarzeń i własny proof SRM. |
| **C02/QW-03** | Chroniona publikacja jednej dokładnej delty, aktywna ochrona main, formalna kwalifikacja exact i rzeczywisty odbiór na resulting main. Zachowane oryginalne artefakty i readback niezależnych checków wszystkich trzech profili. |
| **C02/QW-04** | Quick Win dostępny systemowo bez dodatkowych pilotaży. C04 otrzymuje nową authority, zweryfikowane osiem blobów, punkt wznowienia i zakres aktualnego Source po odbiorze wszystkich trzech profili. Pozostałe projekty zachowują własne ścieżki. |
| **C02/QW-05** | Rozliczenie czasu, kosztu, liczby PR i interwencji Ownera oraz rzeczywistych wyników każdego profilu w istniejącej Karcie, właściwych PMOS/PHR i tym samym kumulatywnym `FINAL-AS-BUILT`. Ograniczenia i wyniki częściowe pozostają jawne. |
| **C02/QW-06** | Dokumentacja i continuity odebrane dla ARCHITECTURE, SG2 i SRM. Dla każdego profilu dowód rozróżnia czas begin, save/closeout, PHR oraz MEMOROS tam, gdzie jest wymagany, kolejki, interwencje i recovery. Wykazać, które obowiązkowe ścieżki uruchamiają aktualizacja Karty, AS-BUILT, kanony i inne zmiany dokumentacji. Zwykły plik dokumentacyjny przechodzi adekwatne kontrole. Dla normatywnego lub chronionego wejścia zachować właściwą kwalifikację. Potwierdzona zbędna praca podlega ograniczeniu w mandacie albo jawnemu rozliczeniu. Dla ścieżek już efektywnych wystarczają pomiar i dowód. Niezależny development pozostaje możliwy, a rzeczywiste współdzielenie zasobu lub authority jest rozliczone osobno. |

Identyfikatory C02/QW są lokalne dla tego cyklu. Wynik częściowy ma status `PARTIAL` lub `HOLD` w zależności od przyczyny i ryzyka. E6 nie zastępuje docelowego pomiaru równoległych wydań.

### 11.7. C04 i stan decyzji

**Odczyt 30.11.2026.** [#1362](https://github.com/profitia/SG-dev/pull/1362) jest otwartym szkicem, HEAD `8c636b93a4f74cfd609a05aef0adfc70c2fae4ef`, baza `a1460e9f459bccff66e86a11af7bc9064b258854`. [Run kandydata](https://github.com/profitia/SG-dev/actions/runs/46355170585) i kontrolowany [job SG2 main](https://github.com/profitia/SG-dev/actions/runs/46355107770/job/141637285354) są anulowane. Odrębny [SRM](https://github.com/profitia/SG-dev/actions/runs/46355107770/job/141662075570) zakończył się PASS. [Checkpoint PHR wskazany przez wykonawcę C04](https://github.com/profitia/project-history-repository/commit/866df2c3d650e8b39ce8eb62bc2ce0dca5e52c1c).

**Wznowienie dopiero po odbiorze E6.** Właściwy wykonawca C04 potwierdza nową authority, osiem zatwierdzonych blobów z `bcef3b72dad512d926cb797439251fe3d81a405b`, aktualną kompozycję, dopuszczenie Source, własny mandat i budżet oraz wpływ zmiany workflow na ważność dowodów. Dotychczasowe dopuszczenie wygasa 1.12.2026 o 05:38:46 CET; zgłoszony mandat C04 obowiązuje do 5.12.2026 o 05:38:46 CET i ma osobny limit 10 USD. Wznowienie obejmuje pierwszy rzeczywiście brakujący obowiązek. [Odnowienie Source #1366](https://github.com/profitia/SG-dev/pull/1366)

**Decyzja Ownera z 30.11.2026 — OWNER APPROVAL / C02 E6 FULL AUTOPILOT.** Przyjęto Kartę v0.8, roadmapę E6-T01–T02 i C02/QW-01–06 oraz zatwierdzono publikację tej Karty. Mandat trwa 120 godzin od wydania decyzji, z checkpointem po 180 minutach i limitem 5 USD dodatkowych naliczanych kosztów E6. Rejestracja czasu odbioru decyzji 30.11.2026 o 07:59:22 CET. Chroniony merge techniczny zależy od niezależnej kwalifikacji GSL dokładnej delty i obowiązkowych kontroli. Wznowienie C04 pozostaje odrębną decyzją po odbiorze E6. SHA-256 zaakceptowanej delty konsultacyjnej `355a4b37c8ce45bde50b651be3eab145cbc4adf3a4f56302302ce8d0c41d41d6`. Przyjęta historia poprzedniej rewizji pozostaje odnotowana; jej jednoprofilowy pakiet do publikacji jest zastąpiony niniejszą rewizją.

### 11.8. Rejestr wykonania E6

- **30.11.2026 — Owner GSL potwierdził kolejność z §11.4.** Przed merge obowiązują niezależna kwalifikacja zmienionych bajtów, formalna decyzja exact i pozostałe wymagane kontrole. Pełny kontrolowany SG2, jego weryfikator i wyniki trzech profili są obowiązkowe na resulting main.
- **30.11.2026, 10:04:44 CET — formalne dopuszczenie exact #1368.** Zatwierdzono jednorazową alternatywną kwalifikację dla HEAD `653aabcda6c95e004af136771186138e49f6e52f`, bazy `eff3e52720d985e9753aa682d791391a75734c01`, drzewa `7c4cdd009d65b55aa0bffaa022fd5b463a4bb1cc` i SHA-256 diffu `5798994e04bc2d362fc975ef3ebe27a57ed682d1eb19199696494efff29b2135`. Oryginalny SG2 `15339400073` wykorzystano wyłącznie dla niezależnie sprawdzonych niezmienionych wejść. Zachowano `CONTROLLED_VALIDATION_REQUIRED_FOR_EXACT_SHA` z przedscaleniowego weryfikatora. [Decyzja w PR](https://github.com/profitia/SG-dev/pull/1368) · [Odmowa natywna](https://github.com/profitia/SG-dev/actions/runs/46383713712/job/141728721854)
- **E6-T01.** Scoped reader obsługuje grupy odczytów w testach AppShell i `operation-context`. Przy wybranym teście ARCHITECTURE surowe historyczne bajty Git są kopiowane do każdej próby odmowy. SRM ma niezależny job w dotychczasowym workflow. Pierwsza rewizja uruchomiła kontrole Newsfeed i Source Hub przez zmianę w pakiecie współdzielonym i zachowała obie odmowy routingu Knowledge. W ostatecznej rewizji optymalizacja ARCHITECTURE dotyczy własnego testu, a całe `packages/` i dotychczasowe filtry zostały zachowane. [Pierwsza odmowa Newsfeed](https://github.com/profitia/SG-dev/actions/runs/46381478102/job/141721368838) · [Pierwsza odmowa Source Hub](https://github.com/profitia/SG-dev/actions/runs/46381477974/job/141721368654)
- **E6-T02 — integracja.** Pozostałe wymagane kontrole exact przeszły. Zwykły merge #1368 bez bypassu nastąpił o 10:18:11 CET. Odczyt resulting main `fc99d99f0869b361d389be372fa7fd055319db30` potwierdził dokładne drzewo i rodziców. Obserwacyjny koordynator R1 odrzucił chroniony zakres. Standardowy baseline Ready przeszedł. [Gotowość przed merge](https://github.com/profitia/SG-dev/actions/runs/46388911986) · [Platform CI PR](https://github.com/profitia/SG-dev/actions/runs/46383713712) · [Resulting main](https://github.com/profitia/SG-dev/commit/fc99d99f0869b361d389be372fa7fd055319db30)
- **Checkpoint 180 minut — 30.11.2026, 10:59 CET.** Techniczny merge wykonano po 2 h 18 min 49 s od odczytu mandatu. Governance, ARCHITECTURE i SRM mają PASS. Pełny SG2 jest w toku po około 41 min, więc nie rozliczono jeszcze celu czasu ani końcowych kryteriów. Dwa PR-y obejmują zapis mandatu i jedną deltę techniczną. Po starcie wystąpiły dwie decyzje GSL i jedna techniczna publikacja Ownera z uprawnieniem `workflow`. Użyto istniejących zasobów i runnerów. [Odczyt SG2](https://github.com/profitia/SG-dev/actions/runs/46389234096/job/141747224318)


**Odbiór techniczny E6-T02 — 30.11.2026, 12:53:32 CET.** Na `fc99d99f0869b361d389be372fa7fd055319db30` wszystkie wymagane joby trzech profili i Governance mają PASS. Pełny SG2 zaliczył 1385/1385 prób w głównym zestawie oraz pozostałe zestawy, typecheck i build. Osobny natywny weryfikator zaliczył weryfikację dokładnego dowodu. Oryginalne ZIP-y zostały odczytane i porównane z digestami GitHuba. SG2 `15375891999` ma SHA-256 `b6a12c7c59a19135c202c5a4b5fdbce448148152d4da83abaacb36592c0e5bb4`. SRM `15365657697` ma SHA-256 `96c74cc6c03b3effd3e6d04b40df317909481b4f39b8ccd90d2419854698357c`. Walidacja SG2 odkłada poświadczenia przed wykonaniem kandydata i wiąże fizyczne wejścia przed i po. Zachowano historyczne odmowy. [Platform CI](https://github.com/profitia/SG-dev/actions/runs/46389234096) · [Natywny weryfikator](https://github.com/profitia/SG-dev/actions/runs/46389234096/job/141829668472) · [Oryginalny dowód SG2](https://github.com/profitia/SG-dev/actions/runs/46389234096/artifacts/15375891999) · [Oryginalny dowód SRM](https://github.com/profitia/SG-dev/actions/runs/46389234096/artifacts/15365657697) · [Governance](https://github.com/profitia/SG-dev/actions/runs/46389234301)

| Pomiar porównywalnych wykonań | Baseline | Resulting main | Wynik |
| --- | ---: | ---: | --- |
| SG2, pełny kontrolowany job | 5 h 13 min 46 s | 2 h 34 min 41 s | −50,7%, cel około 60 min niespełniony |
| ARCHITECTURE, pełny job | 38 min 00 s | 31 min 45 s | −16,4%, kontrakty 17 min 21 s oraz routing i izolacja 13 min 46 s |
| SRM, praca własnego joba | 21 min 21 s | 28 min 42 s | +7 min 21 s, odrębna walidacja i PASS |
| SRM, start względem SG2 | +5 h 13 min 49 s | −2 s | Usunięta zależność od zakończenia SG2 |
| Platform CI, pierwszy start → ostatni PASS | 5 h 35 min 12 s | 2 h 35 min 17 s | −53,7% |
| Platform CI, runner-minutes wspólnych jobów | 374,18 | 215,95 | −42,3%. Łącznie po zmianie, z dodatkową regresją Dashboard, 216,77 |

Próba obejmuje jeden pełny baseline i jeden resulting main. Drugi historyczny przebieg wykazał 26 min 50 s dla ARCHITECTURE oraz 24 min 30 s pracy SRM. Główny zestaw SG2 miał 1385/1385 i zero pominiętych testów zarówno przed, jak i po zmianie. Dwie próby montowania i odświeżania AppShell skróciły się z ponad 2 h 39 min każda do około 22 min, a próba P1B z 90 min do niespełna 2 min. Dalszy koszt pozostaje w niezmienionych testach wiązania źródeł i historii w X-Ray, Identity, kategorii, gotowości oraz middleware PORR. Zajmowały po 35–49 min w równoległym zestawie. Ich czasów nie sumuje się jako czasu krytycznego. [Baseline](https://github.com/profitia/SG-dev/actions/runs/46303701217) · [Oryginalny log pomiaru SG2](https://github.com/profitia/SG-dev/actions/runs/46389234096/job/141747224318)

| Kryterium | Stan i dowód |
| --- | --- |
| C02/QW-01 | **PARTIAL.** Pomiary wszystkich trzech profili i usunięcie kolejki SRM potwierdzone. SG2 nadal przekracza cel 60 min. |
| C02/QW-02 | **PASS techniczny.** Pokrycie i odrębne ścieżki dowodowe zachowane. Aktualny full PASS, fizyczna integralność SDK oraz testy zakresu, poświadczeń, odmowy i izolacji zweryfikowane. |
| C02/QW-03 | **PASS.** Formalna decyzja exact, ścisła ochrona bez bypassu, zwykły merge, zgodność drzewa i niezależny odczyt artefaktów. |
| C02/QW-04 | **HOLD dla C04.** Usprawnienie jest na main. Zachowano osiem exact blobów i checkpoint C04. Przekazanie do wznowienia pozostaje związane z odbiorem C02 i aktualną kwalifikacją Source C04. |
| C02/QW-05 | **PARTIAL.** Pomiary, koszt runnerów, interwencje i dowody zapisane. Kumulatywny `FINAL-AS-BUILT` po pełnym odbiorze. |
| C02/QW-06 | **PARTIAL.** Rejestracje i preflight wszystkich profili potwierdzone. Publikacja mandatu w #1367 zajęła 7 min 15 s od jego odczytu, bez Platform CI. Chroniona techniczna delta przeszła właściwy GSL i Platform CI. Pomiary finalnego save, PHR i MEMOROS SG2 pozostają zależne od zamknięcia cyklu. |

Dotychczasowy czas od odczytu mandatu do pełnego PASS CI wyniósł 4 h 54 min 10 s. Zakończono dwa PR-y do tego pomiaru, dokumentacyjny #1367 i techniczny #1368. Po zasadniczym mandacie odnotowano dwie decyzje GSL i jedną techniczną publikację Ownera. Użyto istniejących runnerów, bez zamawiania dodatkowych zasobów, a rachunek rozliczeniowy nie był dostępny do niezależnego odczytu. C04 ma odrębny mandat i [kanoniczny checkpoint pauzy](https://github.com/profitia/project-history-repository/commit/866df2c3d650e8b39ce8eb62bc2ce0dca5e52c1c). Historyczne zamknięcie C01, DEC-24 i [zamrożony AS-BUILT v1.0](https://github.com/profitia/SG-dev/blob/89d3861d7ea9a09588a9818853d9a066e698f0c2/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md) pozostają punktem odniesienia.

**Decyzja Ownera — kontynuacja C02/E6 po pomiarze #1368, 30.11.2026.** Właściciel przyjął techniczny odbiór #1368 i korzyści ARCHITECTURE oraz SRM. Wynik SG2 2 h 34 min 41 s pozostaje zatwierdzonym punktem pomiarowym. Cel C02/QW-01 dla pełnego kontrolowanego SG2 jest ściśle poniżej 60 minut. E6-T01–T02 trwa w ramach dotychczasowego mandatu i budżetu. Weryfikujemy reprezentatywnym pomiarem powielone odczyty historycznych obiektów Git, dowód rzeczywistego braku ścieżki i koszt rekonstrukcji grafu SDK. Zakres testów, asercje, separacja poświadczeń i aktualnych wejść, niezależny start SRM oraz pełna exact GSL pozostają warunkami wykonania. Właściwy wariant podlega odrębnej kwalifikacji przed zwykłym chronionym merge. C04 pozostaje w kontrolowanej pauzie. Publikacja końcowego AS-BUILT v1.1 nadal zależy od odbioru cyklu. [Pomiar przyjęty jako punkt odniesienia](https://github.com/profitia/SG-dev/actions/runs/46389234096)

### 11.9. Odbiór końcowy C02

#### Wynik E6-T01 i E6-T02 po drugiej optymalizacji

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

| Kryterium | Odbiór |
| --- | --- |
| C02/QW-01 | **PASS.** Pełny SG2 28 min 12 s przy granicy poniżej 60 min. SRM rozpoczyna pracę niezależnie od SG2. ARCHITECTURE potwierdził brak redundantnych odczytów w zmienionym teście. Zmienność czasu całego joba ujawniają trzy pomiary. |
| C02/QW-02 | **PASS.** Zachowano pełne zestawy i wszystkie istniejące asercje. Doszła jedna próba historycznego odczytu. Pozytywne i negatywne scenariusze SDK, Source, tenant, Identity, poświadczeń i izolacji zaliczone. |
| C02/QW-03 | **PASS.** Obie decyzje exact GSL mają własne PR-y i istniejące zapisane odmowy. Zweryfikowano zwykłe scalenia pod ochroną strict bez bypassów i pełne resulting main, z oryginalnymi artefaktami i natywnym weryfikatorem. |
| C02/QW-04 | **PASS dla E6 na main.** Usprawnienie działa dla trzech profili. Weryfikacja #1362 potwierdziła osiem trybów i blobów. C04 ma własny checkpoint i kwalifikację Source, opisaną niżej. |
| C02/QW-05 | Karta i [kumulatywny AS-BUILT v1.1](./spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md) zawierają końcowe pomiary. Końcowy odczyt zapisów dla trzech rejestracji zamyka continuity. |
| C02/QW-06 | Begin i exact preflight potwierdzone we wszystkich profilach. Pomiary save, wymaganych publikacji i ich odbioru trafiają do potwierdzenia zamknięcia poniżej. |

**Dokumentacja i continuity.** W standardowym przebiegu #1367 publikacja mandatu w Karcie trwała 7 min 15 s od jego odczytu. #1369 i #1370 potwierdziły dokumentacyjną ścieżkę Governance dla Karty, bez Platform CI. AS-BUILT i Karta mają jedną publikację dokumentacyjną i wspólny readback. Zmiany chronione wpływające na manifest, SDK albo kontroler zachowują właściwą kwalifikację, jak w #1350 i #1368–1371. Prawidłowy odrębny profil PMOS i jego publikacje nie czekają na pełny job SG2 w zwykłym dokumencie. Trzy istniejące rejestracje to ARCHITECTURE `cmx2x7kjk0000g46krgcee1fq`, SG2 `cmx2xjs3t0000m1ujx03jejii` i SRM `cmx2xivd10000mqt9fzt2ojmb`. SG2 wymaga MEMOROS. ARCHITECTURE i SRM mają MEMOROS wyłączony zgodnie z profilem. Przed formalnym zamknięciem następuje PMOS save, wymagany downstream i readback.

**Handoff C04.** Odczyt #1362 potwierdza otwarty Draft z HEAD `8c636b93a4f74cfd609a05aef0adfc70c2fae4ef` oraz oryginalny punkt pauzy. Osiem ścieżek zachowuje tryby i bloby `bcef3b72dad512d926cb797439251fe3d81a405b`. Bazą do dalszej kwalifikacji jest bieżące `main` i authority techniczna `2ac722dc2329c0322dbd6d764293c0cdd46162fa`. Rekord `SOURCE_VALIDATION_ONLY` ma własne dokładne SHA i termin 01.12.2026 05:38:46 CET, a mandat C04 osobny limit 10 USD i termin 05.12.2026 05:38:46 CET. Właściwy wykonawca po odbiorze C02 sprawdza bieżącą kompozycję, digest polityki, zakres i ważność Source oraz stosowalność dotychczasowych dowodów, zanim wykona następny krok. [Draft C04](https://github.com/profitia/SG-dev/pull/1362) · [Rejestr Source](https://github.com/profitia/SG-dev/pull/1366) · [Checkpoint PHR](https://github.com/profitia/project-history-repository/commit/866df2c3d650e8b39ce8eb62bc2ce0dca5e52c1c).

#### Potwierdzenie publikacji i continuity — 30.11.2026

**C02/QW-05 i C02/QW-06 PASS.** [Chroniony #1372](https://github.com/profitia/SG-dev/pull/1372) opublikował dwa istniejące dokumenty. Odczyt ich dokładnych blobów na resulting main `5b99f15f4b1bc64da24b5a84f16b87e4fcbbad6d` jest zgodny z PR-em. [Governance PR](https://github.com/profitia/SG-dev/actions/runs/46440166556) i [Governance po scaleniu](https://github.com/profitia/SG-dev/actions/runs/46440848998) PASS. Ścieżka dokumentacyjna uruchomiła właściwe kontrole Governance bez Platform CI dla całych aplikacji. [FINAL-AS-BUILT v1.1 po SHA](https://github.com/profitia/SG-dev/blob/5b99f15f4b1bc64da24b5a84f16b87e4fcbbad6d/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md).

| Profil | Begin | Polecenie save/closeout | Okno PHR | MEMOROS | Odczyt |
| --- | ---: | ---: | ---: | --- | --- |
| ARCHITECTURE | 2 s | 11 s | 5,99 s | wyłączony w profilu | `cmx2x7kjk0000g46krgcee1fq` completed · [manifest PHR](https://github.com/profitia/project-history-repository/blob/116781b9ed4ee1866501cefaf0957ec7711ac26a/history/2026/11/30/2026-11-30-14-37-23Z__architecture-arch-dev-release-opt-20261121-c02-e6/manifest.json) |
| SG2 | 1 s | 11 s po recovery | 6,45 s od ACK wraz z finalizacją | 1,94 s, ACK | `cmx2xjs3t0000m1ujx03jejii` completed · [manifest PHR](https://github.com/profitia/project-history-repository/blob/f421914d24c92fd0ddaa1946428052a3e6f0560c/history/2026/11/30/2026-11-30-14-41-28Z__sg2-sg2-arch-dev-release-opt-20261121-c02-e6/manifest.json) |
| SRM | 2 s | 10 s | 5,71 s | wyłączony w profilu | `cmx2xivd10000mqt9fzt2ojmb` completed · [manifest PHR](https://github.com/profitia/project-history-repository/blob/40f16a6758aed6547cd0860be7b121c9e938d355/history/2026/11/30/2026-11-30-14-37-36Z__srm-srm-arch-dev-release-opt-20261121-c02-e6/manifest.json) |

Wszystkie trzy bazy potwierdziły stan `completed` dla istniejących rejestracji. PHR odczytano ze zdalnego main. Każdy manifest ma `CLOSEOUT_COMPLETE / SUCCESS`, a wymienione lokalne artefakty mają odpowiadające obiekty Git. Dla SG2 MEMOROS potwierdził przyjęcie Thread i SourceRecord. Dalsze asynchroniczne przetwarzanie wiedzy w chwili odczytu miało stan `pending`.

**SG2 recovery.** Pierwsze polecenie save utrwaliło istniejący snapshot, a konfiguracja bez adresu MEMOROS zatrzymała publikację. Agent odczytał adres z poprzedniego potwierdzonego odbioru SG2 i dokończył ten sam pending oraz tę samą rejestrację. Cały odcinek od pierwszego polecenia do finalizacji trwał 4 min 02 s, w tym 3 s pierwszego save i 11 s recovery. Nie było interwencji Ownera ani dodatkowego CI. Wynik pierwszej próby pozostał w execution trail.

**Zakończenie C02.** Wszystkie sześć kryteriów zaliczone. Przed wspólnym potwierdzeniem technicznym upłynęło 7 h 30 min 32 s od odczytu mandatu. Końcowy wymagany zapis PMOS zakończył się o 15:41:34 CET. W porównywalnych jobach Platform CI zużycie spadło z 374,18 do 84,33 runner-min. Najdłuższy job w ostatnim przebiegu to ARCHITECTURE, 38 min 39 s. Czasy pochodzą z pojedynczych przebiegów i odzwierciedlają również zmienność runnerów. Standardowe publiczne runnery nie naliczają opłat za compute. Nie zamawiano płatnej infrastruktury. Rachunek za storage pozostaje poza odczytem. Po pierwszym GO odnotowano trzy decyzje GSL, jedną decyzję o kontynuacji i jedną techniczną publikację Ownera. C01 i DEC-24 zachowują udokumentowany odbiór.

**C04 — przekazanie do odrębnej kwalifikacji.** Odbiór C02 potwierdzony. Kontrolowana pauza C04 przestaje zależeć od wyniku Quick Win, a wznowienie zależy od świeżej kwalifikacji Source tego zadania i jego własnego mandatu. Agent C02 nie uruchamiał C04. [Handoff i exact stan źródła](#119-odbiór-końcowy-c02).

## 12. Dodatkowa optymalizacja po zamknięciu C02/E6 · 30.11.2026

**Odbiór techniczny PASS.** C02/E6 z §11.9 pozostaje zamknięty. Dalsza praca ograniczyła powtarzane odczyty historycznego Git w testach trzech profili. Zakres obejmuje dziewięć ścieżek testowych i rekord SDK. Szczegóły wykonania i granice stosowalności dowodów rozlicza [kumulatywny AS-BUILT](./spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md#uzupełnienie-po-c02--1374).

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

Zamknięcie operacyjne obejmuje trzy istniejące rejestracje PMOS, publikacje PHR i MEMOROS SG2. Właściwe dowody zapisu i odczytu trafiają do tych rejestracji.

## 13. High Impact CI — #1378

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

## 14. C03 / E7 — Continuous Integration Coordinator & Selective Batch Release

### Decyzja Ownera i podstawa

**Owner Mandate — GO END-TO-END, 30.11.2026.** Owner przyjął zakres roboczego freeze v0.9 z aktualizacją stanu faktycznego i zezwolił na konsolidację, implementację, kwalifikację, chronioną integrację, pilota biznesowego, dopuszczone wydanie Development i zamknięcie continuity. Full Autopilot na 120 godzin od przyjęcia mandatu. Limit dodatkowych naliczanych kosztów 15 USD dla całego C03. Profil wiodący ARCHITECTURE, współpraca SG2, SRM i właścicieli kontraktów według ich routingu. Dopuszczenia exact GSL, prawa do danych, uprawnienia, LKG i release exact wynikają z właściwych procedur i mandatów. Wydanie ograniczone do Development.

Cykl wykorzystuje przyjęte C01/DEC-24, C02/E6, #1374 i #1378. [Baseline #1378](https://github.com/profitia/SG-dev/actions/runs/46506086335) to 38 min 54 s Platform CI, 38 min 31 s dla pełnego SG2 i 87,87 porównywalnych runner-min. Stan techniczny i wcześniejszy freeze utrzymuje [ten sam AS-BUILT](spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md). Wyniki C03 po odbiorze będą jego kolejną wersją kumulatywną.

[Parallel Development](arch-parallel-development-20261129.md) prowadzi własny C05/E2. C01 i C04 są odebrane. C03 wykorzystuje rzeczywiście zweryfikowane Preview, uprawnienia i łączność projektów. Gotowość poszczególnych prób zależy od ich faktycznych wejść. Implementacja koordynacji może postępować równolegle.

**Decyzja Ownera · 02.12.2026 · SDK-01 First.** P1 przechodzi w selektywny HOLD ze względu na wspólne wejścia SDK. P0 i P2 biegną niezależnie w granicach ważnego mandatu. Kryteria BR-01–BR-10, termin, budżet i pierwotny pomiar pozostają wiążące. Warunek wznowienia P1 określa §15.7.

### Zakres i model wykonania

Pięć rzeczywistych inicjatyw BSDC prowadzi niezależne iteracje w dedykowanych Codespaces z prywatnymi Preview. Koordynacja wykorzystuje PR, rzeczywiste SHA, zadania i dowody z istniejących źródeł. Na checkpointach i po zmianie podstawy sprawdza drift, kolizje tekstowe Git oraz współdzielone API/SDK, konfigurację, migracje, Identity/E1, Source i zasoby deploymentu. Używa izolowanych próbnych kompozycji i adekwatnych kontroli kontraktów przed rezerwacją pełnej kwalifikacji.

Wyznaczanie gotowości rozróżnia READY, NOT_READY, CONFLICT, DEPENDENCY_HOLD i STALE. READY otwiera próbę kwalifikacji dokładnej kompozycji. Brak lub niespójność danych blokuje dotkniętą grupę. Istniejące dowody można wykorzystać wyłącznie po potwierdzeniu odpowiednich SHA, drzewa, wejść, odcisku aktualnej polityki, ważności i pochodzenia zgodnie z mechanizmem wystawcy. Nie przechowuje się decyzji o aktualnych uprawnieniach w cache.

Kompatybilna grupa może korzystać ze wspólnej pełnej kwalifikacji tam, gdzie obowiązująca procedura dopuszcza exact skład i manifest właścicieli. Gdy obowiązują odrębne kwalifikacje PR i resulting main, stosuje się obie. Niegotowy projekt oraz projekty od niego zależne czekają osobno. Po rozwiązaniu przyczyny ich świeże wejścia mogą wejść do kolejnej kompozycji. Krótka koordynacja obejmuje wyłącznie współdzieloną operację krytyczną. Zwykła ochrona main, strict, zero bypassów i istniejące mechanizmy release pozostają podstawą. Własne PR, zadania, mandaty i zapisy ownerów zachowują tożsamość. Release wymaga aktualnego exact SHA, zasobów Development, LKG, odczytu konkurencyjnych operacji i potwierdzenia funkcjonalnego.

### Roadmapa i rejestr wykonania

| Zadanie | Odpowiedzialność i zależności | Wynik do odbioru | Stan |
| --- | --- | --- | --- |
| BR-T01 · Kontekst, mandat i wspólne zasoby | ARCHITECTURE, na podstawie aktualnego main i właściwego PMOS | Karta, routing, limity, zakres authority oraz pięć sprawdzanych rzeczywistych strumieni | W TOKU |
| BR-T02 · Koordynacja i kontrola driftu | ARCHITECTURE po preflighcie; odczyty PR i ownerów właściwych ścieżek | Aktualny stan, lekki checkpoint i realne konflikty przed kwalifikacją | W TOKU |
| BR-T03 · Próbna selektywna kompozycja | ARCHITECTURE i ownerzy po BR-T02 | Dokładne wejścia i drzewo, odłączenie zależnej grupy, recovery, negatywne testy | OTWARTE |
| BR-T04 · Kwalifikacja i instrukcja | ARCHITECTURE, właściwy GSL i wymagane kontrole | Chroniona publikacja mechanizmu i odtwarzalne użycie bez nowego control plane | OTWARTE |
| BP-T01 · Pięć niezależnych inicjatyw i Preview | Właściwi ownerzy; zależności od C05 wyłącznie tam, gdzie potrzebne | Przestrzeń, aktualna rewizja, prywatny dostęp i rzeczywista dostępność usług | W TOKU |
| BP-T02 · Iteracje, konflikty i recovery | Pilotaż w tych samych strumieniach; negatywne próby w izolacji | Co najmniej dwa kierunki iteracji, próby Git i kontraktowe, selekcja oraz powrót po naprawie | OTWARTE |
| BP-T03 · Freeze, kwalifikacja i Development | Dopuszczone wejścia i zgodna grupa z BP-T02; aplikacyjni właściciele release | Właściwe pełne CI i natywna weryfikacja, chroniona integracja, resulting main, skoordynowany release i smoke | OTWARTE |
| BP-T04 · Odbiór i FINAL-AS-BUILT | Po odczycie live i dowodach rzeczywistego odbioru | Pomiary, ocena skalowania, Karta, kumulatywny AS-BUILT oraz PMOS/PHR/MEMOROS według profilu | OTWARTE |

### Business DoD C03

| ID | Warunek | Dowód odbioru |
| --- | --- | --- |
| BR-01 | Pięć rzeczywistych projektów z osobnymi Codespaces, prywatnymi Preview i potrzebnymi prawami dostępu | Odczyt osobnych rewizji, izolacji, użytecznych podglądów i potrzebnych autoryzowanych usług |
| BR-02 | Niezależne iteracje bez wspólnego merge/deploy dla każdej zmiany | Chronologia i czas do Preview dla co najmniej dwóch ścieżek |
| BR-03 | Wczesne wykrycie konfliktu Git i materialnego konfliktu semantycznego lub kontraktowego | Reprodukowalne izolowane próby i czas wykrycia |
| BR-04 | Selektywne wyłączenie, wstrzymanie grupy zależnej i powrót projektu | Skład gotowej grupy, zależność oraz świeża kwalifikacja po recovery |
| BR-05 | Dokładna kwalifikacja kompatybilnych zmian i ponowne użycie ważnych dowodów | HEAD, BASE, TREE, delta, wejścia, authority i resulting main, liczba pełnych przebiegów |
| BR-06 | Pełny kontrolowany SG2 poniżej 60 min | Automatyczny przebieg, pełne pokrycie, oryginał i natywny weryfikator |
| BR-07 | Skoordynowane rzeczywiste wydanie Development i odbiór funkcjonalny | Exact SHA, identyfikatory deploymentów, LKG, smoke, rzeczywiste Preview i odbiór; orientacyjny cel około 90 min od freeze |
| BR-08 | Obowiązkowe kontrole i izolacja | Strict, zero bypassów, odmowy driftu, obcego dowodu i niezgodnych zależności, brak niedozwolonych zapisów |
| BR-09 | Autonomia, mierzalny koszt i **zero możliwych do uniknięcia interwencji Ownera** | Ready → freeze → qualification → merge → live → acceptance, czas oczekiwania, runner-min, koszt i retry. Osobno decyzje biznesowe, formalnie wymagane autoryzacje oraz zbędne eskalacje techniczne lub czynności operatorskie. Model 10–15 odrębny od pomiaru pięciu. |
| BR-10 | Odtwarzalna instrukcja i ważne continuity | Zdalny odczyt Karty, kolejnego kumulatywnego AS-BUILT oraz PMOS/PHR i MEMOROS według profilu |

**Ślad rozpoczęcia.** Aktualny punkt wyjścia przy preflighcie to `953b7d36a1b4e417763933bd18e18bf1e010be61`. Rejestracja PMOS ARCHITECTURE `cmx3si1hl0000g80ok3jysz4x`, task `ARCH-DEV-RELEASE-OPT-20261121-C03-BR`, preflight z `--require-begin` PASS. Historyczne wyniki zamkniętych cykli zachowują status. Odczyt gotowości i kolejne dowody będą dopisane do tego samego rejestru.

**Decyzja Ownera · 01.12.2026 · BR-09.** W zaakceptowanym zakresie, budżecie i oknie 120 godzin agent samodzielnie wybiera metodę, naprawia odwracalne usterki oraz wykonuje dopuszczone preflight, kwalifikację, integrację i czynności operatorskie. Przed eskalacją ustala właściwy kanon i dokładny warunek, sprawdza istniejący mandat, Source, delegację, niezależną kwalifikację i recovery oraz dokumentuje, dlaczego żaden z nich nie wystarcza. Przekazuje jedną rzeczową decyzję tylko dla operacji formalnie zastrzeżonej lub rzeczywiście wykraczającej poza mandat. Pozostałe prace trwają. [Instrukcja wznowienia i pracy](../../../runbooks/parallel-development-startup-and-architecture-bridge-v1.md#autonomia-w-mandacie-i-wznowienie).

**Pomiar od początku C03, stan na 01.12.2026.** Jedna decyzja biznesowa uruchomiła cykl. Trzy autoryzacje exact objęły #1388, pierwotny #1391 z zachowaną odmową niezależnej próby oraz poprawiony #1391 z identycznym odświeżeniem transportu. Jedna decyzja systemowa dopuściła ustanowienie ograniczonej delegacji przez GSL. To pięć rozstrzygnięć w czterech interwencjach decyzyjnych, ponieważ ostatnie autoryzacja exact i decyzja systemowa były w jednym komunikacie. Zero czynności operatorskich Ownera. Techniczne odświeżenie #1391 i merge po obowiązkowych kontrolach wykonał agent w istniejącym mandacie. Pokrycie wymaganą decyzją formalną nie znosi kosztu ręcznego przyjęcia. Status delegacji i jego dowody są poniżej. [#1388](https://github.com/profitia/SG-dev/pull/1388) · [#1391](https://github.com/profitia/SG-dev/pull/1391).

**Wniosek BR-05 i BR-09 po Finderze V2.** P1 potwierdził lokalnie oba kompletne widoki 1711 wejść oraz odmowę dla częściowego batcha i obcego bloba PCI. Zamknięte 15 wejść Findera weszło do widoku bazowego, a batch zajmuje jedyne pole `applicationInputContinuation`. P2 ogranicza ręczne autoryzacje w granicach mandatu; lokalny pakiet nie modyfikuje semantyki wyboru widoku, a rejestr pozostaje pusty do faktycznego egzekwowania atestacji. Sekwencyjna rezerwacja SDK nadal dotyczy niezależnych pakietów, które zmieniają kwalifikowane wejścia. [Finder #1413](https://github.com/profitia/SG-dev/pull/1413) · [Dane GSL #1417](https://github.com/profitia/SG-dev/pull/1417).

**Kierunek SDK-01.** Niezmienny deskryptor widoku przypięty do dokładnego kandydata i kanonicznej podstawy. Kwalifikator odtwarza całą fizyczną listę wejść i weryfikuje podpisany, zakresowy dowód z właściwą polityką, ważnością i odwołaniem. Rozłączne projekty mogą kwalifikować się równolegle. Koordynator wykrywa przecięcia wejść i powtórnie potwierdza dokładną kompozycję przed chronionym merge. Test odbioru obejmuje dwa równoczesne rozłączne projekty oraz odmowę przy konflikcie, driftowaniu bazy lub podmianie dowodu.

**Kierunek DOC-01.** Dla zmian wyłącznie referencyjnych sprawdzać klasyfikację dokumentu, routing, integralność, linki i obowiązkową ochronę PR. Samodzielne zmiany kodu kontrolera, routingu lub metadanych SDK zachowują własną kwalifikację. Przypadek #1416 pokazał koszt sprzężenia publikacji dokumentu z odciskiem polityki i równoległą kwalifikacją Findera.

**Decyzja Ownera · 01.12.2026 · kolejne cykle.** Po C03/E7 pierwszeństwo ma SDK-01 jako C04/E8 tej inicjatywy. DOC-01 pozostaje w roadmapie. Zatwierdzono wpisy i kolejność SDK-01; oba zakresy oczekują odrębnego mandatu wykonawczego. C03/E7 zachowuje BR-01–BR-10 i własne warunki odbioru.

### Checkpoint koordynacji i przekazanie kompozycji

Z czystego checkoutu bieżącego `main` uruchom `node scripts/governance/development-integration.mjs <wejście.json> [launcher-odczytu-GitHub]` przy istotnym checkpointcie zadania, zmianie HEAD lub odświeżeniu main. Plik wejściowy jest jednorazową kompozycją potwierdzonych danych z kart, PMOS i PR-ów. Pole `projects` zawiera wpisy z `key`, `profile`, `taskId`, `pr`, `head`, `dependsOn` i `resources`, opcjonalnie `sourceAdmissionId`. `dependsOn` wskazuje klucze z tej samej kompozycji, a `resources` rzeczywiście współdzielone zasoby zapisowe oddzielnych projektów. Podanie poprzednich `base` i `policyDigest` w `previous` ujawnia drift pomiędzy obserwacjami.

Odczytaj statusy, zmienione bloby i checki z ich wystawcami. Przy niezgodności przekaż konkretny konflikt właścicielowi i odśwież tylko dotknięte wejścia. Dla uzgodnionego, świeżego składu możesz dodać `freeze` z wartościami `base`, `tree`, `policyDigest`, `patchSha256`, `selected`, mapą dokładnych `heads` i lokalną ścieżką `output` do nowego pliku `.bundle`. Pakiet i odczyt stanowią propozycję do obowiązującej kwalifikacji exact, w tym niezależnych dopuszczeń ownerów i Source, zwłaszcza gdy skład obejmuje różne profile. Weryfikuj istniejące dowody ich natywnymi weryfikatorami. Odczyt checka pomocniczego nie zastępuje walidacji dokładnego kandydata.

Przed integracją ponów sam odczyt wejść i aktualnych checków. Publikuj i scalaj wyłącznie właściwą ścieżką. Przed release na Development potwierdź dokładne resulting main, stan usług, właściwe release gates i rollback. Test funkcjonalny oraz odbiór i pomiary pozostają odrębnymi dowodami.

Agent wykonujący istniejący checkpoint zadania uruchamia ten sam odczyt po zmianie HEAD, Ready lub przesunięciu main istotnym dla kompozycji. Korzysta z aktualnego czystego checkoutu i własnego dostępu odczytowego. Odświeża wejścia z istniejących PR-ów i dopisuje poprzednie `base` oraz `policyDigest` z ostatniego zapisu tego samego zadania. Zachowuje wynik obok checkpointu PMOS. Ścieżka działa w aktywnej sesji wykonawczej bez ręcznego uruchamiania przez Ownera. Checkpoint nie uruchamia CI, merge ani wydania.

Do selekcji kwalifikacyjnej wymagany jest bieżący PASS checka bazowego od wystawcy wskazanego przez ochronę main. Brak lub materialna odmowa wstrzymuje wyłącznie dany projekt i jego zależnych odbiorców. Trwający przebieg blokuje jego powielanie. Zakończony check kwalifikacji kieruje do natywnej weryfikacji dowodu albo przyczyny odmowy. Gdy odmowa oznacza brak oczekiwanego dowodu, właściwy operator uruchamia wyłącznie brakującą dozwoloną kwalifikację po potwierdzeniu dokładnych wiązań. Historyczny, pominięty lub obcy check nie nadaje gotowości do merge ani release.

**Pierwszy odczyt żywych PR-ów.** Baza `bcaead0d7ef149a1a79bef5398d6fef9d138eb3c` po publikacji Karty. Trzy odczytane PR-y zachowały stan Draft: [#1383](https://github.com/profitia/SG-dev/pull/1383), [#1384](https://github.com/profitia/SG-dev/pull/1384) i [#1302](https://github.com/profitia/SG-dev/pull/1302). Dwa pierwsze należą do jednego projektu Parallel Development. Skład gotowy do kwalifikacji pozostaje pusty. Zakres potwierdzenia obejmuje bieżący odczyt Git i checków, bez pilota pięciu prywatnych Preview.

### Odczyt biznesowy i próba selekcji · 01.12.2026

Trzy niezależne strumienie to pilot środowisk, selektywna kwalifikacja i wydanie oraz ograniczona delegacja GSL. Delegacja nie stanowi bramki dla standardowej ścieżki źródła i wydania.

| Strumień lub projekt | Rzeczywisty dowód i warunek dalszego wykonania |
| --- | --- |
| Forecasts i PCI | Niezależny ślad istniejącego C05 potwierdza dwa prywatne Codespaces, oddzielne dopuszczenia, odczyt świeżej historii Macrobond do 30.11 i wcześniejszą niezależną iterację na zgodnym wejściu. Current dla nowej historii pozostaje otwarty. PCI jest osobną przestrzenią techniczną, a C05 odnotował brak osobnej Karty BSDC PCI. Produktowy #1345 zachowuje zakres dowodowy i potrzebuje mandatu do właściwej integracji oraz wydania. [PHR dwóch Preview](https://github.com/profitia/project-history-repository/commit/249f3a0f4a6fce3cc78d35c2f00adc02de1a8c41) · [#1345](https://github.com/profitia/SG-dev/pull/1345). |
| MRiRW / ZSRIR | [#1302](https://github.com/profitia/SG-dev/pull/1302) i [#1316](https://github.com/profitia/SG-dev/pull/1316) pozostają Draft. Własne E2-T01 ma MERGE_HOLD. E2-T02 ma NO-GO. Stary dowód dopuszczenia nie daje aktualnego GO. |
| Supplier & Category Pipelines | Od historycznego checkpointu projekt zachowuje pauzę. [#1261](https://github.com/profitia/SG-dev/pull/1261) jest Draft, kieruje się na gałąź migawki, a izolowane Git na aktualnej podstawie wykazało konflikt SDK. [Własny ślad SRM](https://github.com/profitia/project-history-repository/blob/fe9f388a2b400457a74a8c3a7686fa0468b074a3/history/2026/11/19/2026-11-19-17-58-49Z__srm-srm-bsdc-scp-e1-native-ci-20261119/handoff.md). |
| Platform Knowledge | [#1208](https://github.com/profitia/SG-dev/pull/1208) jest Draft. E2 jest częściowy i wstrzymany, Karta pozostaje WORKING / NOT_ACCEPTED. [Karta projektu](platform-knowledge.md). |
| Procurement Insights | [#1344](https://github.com/profitia/SG-dev/pull/1344) dotyczy Karty. E1 nie został uruchomiony. Odrębny zakres produktowy [#1166](https://github.com/profitia/SG-dev/pull/1166) pozostaje Draft w zatrzymanym projekcie. |

**Próba Git na rzeczywistych bajtach.** Na `5f8337182546465446b5a6786224c4d0d58f04c7` bez modyfikacji zdalnych refów złożono drzewa siedmiu aktualnych PR-ów. #1261 dał konflikt na `apps/architecture-lab/current-sdk-source.json`, a #1099 siedem konfliktów. Odczyt JSON wykazał, że mimo tej samej wersji SDK 1.38 mapa #1261 pochodzi z innej migawki i zawiera 1724 wejścia oraz 5 baz, podczas gdy bieżący graf ma 1705 wejść oraz 8 baz. Połączenie tego grafu wymaga własnego odświeżenia i dokładnej kwalifikacji. Wyłączony konfliktowo tor nie zmienia lokalnego składu #1344+#1345. Ta para odtworzyła drzewo `dc9efa2d04d9fe4ce6927ad030a29c3bef0da49a` z dwiema spodziewanymi ścieżkami. To zgodna kompozycja techniczna do oceny. #1344 jest dokumentacyjny, #1345 ma wcześniejszą kwalifikację w trybie wyłącznie dowodowym, podstawa i autoryzacja wymagają weryfikacji przed wydaniem. Dlatego nie zarezerwowano pełnego CI, czasu freeze ani deploymentu C03. Brak kandydatów do wydania wynika z ich własnych stanów i dowodów, a nie z globalnego HOLD.

**Delegacja GSL.** Wykorzystano działające jednorazowe exact #1391. Niezależny odczyt aktualnego mechanizmu dla kolejnych pakietów potwierdził pusty rejestr mandatów, jednego widocznego operatora GitHub i brak umocowania znanych wystawców R1/R4 w chronionym C03. Minimalna czynność po stronie właściwego administratora to ustanowienie wiążącego wpisu niezależnego kwalifikatora C03 w istniejącym GSL, z zakresem, ważnością i odwołaniem, rozpoznawanego przez zaufany kontroler. Mandat biznesowy do tej zmiany jest udzielony. Rutynowe działania A i B nadal podlegają własnemu Source, exact i release.

| DoD | Stan po tej próbie |
| --- | --- |
| BR-01, BR-02 | Częściowe. Dwa realne środowiska i próby iteracji z C05. Brakuje aktualnego dowodu pięciu odrębnych projektów BSDC z własnymi kontekstami i zgodą na bieżące prace. |
| BR-03, BR-04 | Częściowe. Wykryte realne konflikty Git i niezgodne wejścia SDK oraz odtwarzalne zgodne technicznie drzewo dwóch rzeczywistych PR-ów. Brak aktywnego batcha z pełnym procesem izolacji zależności i recovery w C03. |
| BR-05, BR-06 | Istniejące dowody exact dla wdrożenia koordynatora i potwierdzony punkt odniesienia C05, 36 min 23 s kontrolowanego SG2 z natywnym PASS. Kwalifikacja docelowego batcha C03 pozostaje otwarta. [C05 Platform CI](https://github.com/profitia/SG-dev/actions/runs/46568136420). |
| BR-07 | Otwarte. Brak bieżącej kompozycji z kwalifikacją i mandatem do wydania. Pomiar freeze → acceptance nie rozpoczął się. |
| BR-08, BR-09 | Strict, zero bypassów i brak zdalnych zmian pilota. W tej próbie zero pełnych przebiegów, dodatkowych opłat za zasoby, ponowień i czynności Ownera. Licznik decyzji powyżej. |
| BR-10 | Częściowe. Karta i datowany odczyt w kumulatywnym AS-BUILT. C03 PMOS aktywny. Finalne PHR i closeout według profilu po rzeczywistym odbiorze. ARCHITECTURE ma MEMOROS wyłączony. |

## 15. Continuous Development Optimization — roadmapa po C03/E7

**Decyzja Ownera · 02.12.2026.** Zatwierdzono kolejność roadmapy i zasadę DEVELOPMENT & RELEASE CONTINUITY. C03/E7 nadal obejmuje pełny odbiór P0–P2 i BR-01–BR-10. SDK-01, SYNC-01, QUAL-01 i DOC-01 wymagają odrębnych mandatów wykonawczych. Późniejsza decyzja tego dnia zmieniła kolejność realizacji zgodnie z §15.7.

### 15.1. Wymaganie nadrzędne: DEVELOPMENT & RELEASE CONTINUITY

Optymalizacja ma być prowadzona równolegle z normalnym developmentem produktowym. ZERO GLOBAL DEVELOPMENT FREEZE: nie wprowadzać planowej globalnej pauzy developmentu, integracji ani wydań w celu prac optymalizacyjnych. Utrzymać dotychczasową chronioną ścieżkę jako działającą podstawę do czasu rzeczywistego odbioru następców. Projektować i kwalifikować zmiany w izolacji, używać zgodności wstecznej, równoległej weryfikacji bez skutków zapisowych (shadow), ograniczonych pilotów i stopniowej aktywacji tam, gdzie jest to uzasadnione. Utrzymać LKG i sprawdzony rollback. Rezerwować jedynie rzeczywiście współdzielone zasoby zapisowe na ograniczony czas, po ocenie wpływu i zależności. Nie wprowadzać dwóch konkurencyjnych autorytatywnych mechanizmów governance. Ochrona main, aktualne autoryzacje, izolacja danych i fail-closed pozostają obowiązujące. Jeżeli bezpieczeństwo rzeczywiście wymaga pauzy, ograniczyć ją do dotkniętego zakresu; ewentualny globalny STOP wymaga udowodnionej konieczności i właściwej decyzji, a nie wygody implementacji.

### 15.2. Dowody i ograniczenia diagnozy

Niezależny odczyt GitHub 02.12.2026: w okresie 01.12 06:47 – 02.12 06:47 CET 39 nowych PR-ów i 37 scaleń (36 spośród nowych); mediana PR → merge dla 37 scalonych: 319 s, 22 w maks. 10 min, 32 w maks. 60 min. PR-y obejmują dokumentację i dopuszczenia, nie tylko funkcjonalności. Pomiar liczby ukończonych funkcjonalności i deploymentów pozostaje odrębny.

[#1421](https://github.com/profitia/SG-dev/pull/1421): 01.12 21:18:17 CET → 02.12 06:36:15 CET, 9 h 17 min 58 s; dwa pliki produktu (`apps/sg-runtime/lib/forecast/source-worker.ts`, `apps/sg-runtime/tests/source-worker.integration.test.mjs`). [#1425](https://github.com/profitia/SG-dev/pull/1425/commits): sześć commitów 21:33:42–22:09:58 CET, pierwszy pakiet i pięć odświeżeń, w tym PMOS i dokumentacja; merge 22:14 CET. To zaobserwowany koszt zmiennej podstawy, nie dowód trwałego livelock. Nie ustalono przyczyn całej przerwy nocnej ani redundancji każdego odświeżenia. Koordynator `scripts/governance/development-integration.mjs` wymaga `fork === base` (inaczej `STALE / STRICT_BASE_UPDATE_REQUIRED`), sprawdza policy digest, zależności, zasoby i kolizje; zachować obowiązujące strict i ponownie wiązać rzeczywisty wynikowy kandydat, nie mylić tego z koniecznością powtórzenia wszystkich testów.

| Run | Kontrolowany job SG2 | Wynik |
| --- | ---: | --- |
| [46746558287](https://github.com/profitia/SG-dev/actions/runs/46746558287) | 38:24 | PASS |
| [46746698292](https://github.com/profitia/SG-dev/actions/runs/46746698292) | 38:50 | PASS |
| [46812648368](https://github.com/profitia/SG-dev/actions/runs/46812648368) | 36:51 | PASS |
| [46812980937](https://github.com/profitia/SG-dev/actions/runs/46812980937) | 41:39 | PASS |
| **Suma czterech jobów** | **2:35:44** | Nie czas kalendarzowy ani pełny koszt CI |
| [46812899725](https://github.com/profitia/SG-dev/actions/runs/46812899725) | 00:26 — natywna weryfikacja SG2 | PASS |

Pierwotna autoryzacja Source wygasła 02.12 05:31:38.903 CET. [#1433](https://github.com/profitia/SG-dev/pull/1433) zmienia wyłącznie `approvalRef`, `validFrom` i `validUntil` rekordu, bez zmiany dwóch blobów i SDK. Nie przesądza to automatycznie ważności wcześniejszego dowodu dla nowej kompozycji. Aktualna autoryzacja, techniczny dowód, zaufany wystawca i rzeczywista kompozycja są osobnymi warunkami.

[#1434](https://github.com/profitia/SG-dev/pull/1434) (kandydat, nie wdrożony stan): dodaje `invitationInputContinuation`, zmienia weryfikator i test. `selectInvitationView()` wybiera widok zaproszeń, a gałąź application continuation działa tylko przy braku tego widoku. Test odrzuca połączenie Forecasts i Identity. Identity dotyka również współdzielonych kontraktów i migracji; nie zakładać rozłączności bez analizy przechodnich zależności. Aktualny weryfikator main zachowuje jeden kompletny application successor. Potwierdza to potrzebę SDK-01, a nie automatyczną możliwość integracji dowolnych zmian.

### 15.3. Rozdzielenie zakresów i kolejność

| Cykl / pozycja | Rezultat | Warunek następnego kroku |
| --- | --- | --- |
| C03/E7 — P0 i P2 | Niezależne odbiory Preview i egzekwowanie ważności atestacji dla bezpiecznej delegacji | Kontynuacja w ważnym mandacie C03, z pełnymi BR-01–BR-10 |
| C03/E7 — P1 | Selektywny HOLD kwalifikacji #1438 i batcha | Zachować freeze, zamrożone bloby, odmowy, dowody i liczniki |
| C04/E8 — SDK-01 | Przyspieszony pilot uniwersalnej rezerwacji i chronionej kwalifikacji snapshotów na wspólnym SDK Core | Odrębny mandat E8. Dwa rozłączne tory oraz pomiar efektu |
| Powrót do C03/E7 — P1 | Kwalifikacja, integracja, wydanie Development i odbiór batcha | Stosowalność chronionego mechanizmu SDK oraz aktualne wymagane dopuszczenia exact, Source i release |
| C05/E9 — SYNC-01 + QUAL-01 | Wykorzystanie istniejącego koordynatora i weryfikatorów do rozliczenia pozostałych wymagań | Ocena po odbiorze E8 i rozliczeniu C03. Odrębny mandat E9 |
| DOC-01 | Lekka publikacja dokumentacji referencyjnej bez nieuzasadnionych zmian zaufanego kontrolera i SDK | Zachować w roadmapie; ocenić residual scope po odbiorze SDK-01, osobny mandat; dopuszczalny niezależny szybki pilot tylko jeśli wcześniej autoryzowany i bez kolizji |

C03 zawiera już candidate freeze, detekcję driftu, selekcję grup, konfliktów, reuse, odrębne wydanie i pomiary. Nie odtwarzać tych elementów. SDK-01 ma usunąć globalną rezerwację selektora i rozdzielić rzeczywiste grafy wejść; trwała identyfikacja profilu BSDC nie zamraża funkcjonalności na jednej wersji SDK i nie udziela uprawnień. SYNC-01 dotyczy pozostałego problemu postępu integracji i release mimo niematerialnego driftu; QUAL-01 dotyczy równoważności dowodów i liczby powtórzeń poza samym selektorem. Ciągłość developmentu obowiązuje każdy cykl. Nie tworzyć osobnej inicjatywy, kolejnego koordynatora ani globalnej bramki. Oznaczenie C05/E9 odnosi się do tej inicjatywy, nie do osobnego projektu Parallel Development.

### 15.4. SYNC-01 — proponowany Business DoD (residual scope)

- SYNC-D01: pięć rzeczywistych równolegle pracujących, autoryzowanych projektów (reuse dowodów C03 tam, gdzie aktualne), niezależne lokalne iteracje podczas prac optymalizacyjnych.
- SYNC-D02: gotowy kandydat rozpoczyna kwalifikację niezależnie od gotowości innych; nie wymaga dołączania obcych zmian do freeze bez wykazanej zależności. Świeże wiązanie exact i obowiązkowe kontrole wynikowego drzewa pozostają.
- SYNC-D03: reprezentatywny niematerialny drift nie powoduje nieuzasadnionego restartu pracy ani utraty ważnych dowodów; materialny konflikt zatrzymuje jedynie dotkniętą grupę i rzeczywistych odbiorców. Osobno konflikty Git, semantyczne, kontraktowe i kwalifikacyjne.
- SYNC-D04: zmierzony mechanizm bounded waiting / starvation prevention dla uprawnionych i gotowych kandydatów przy reprezentatywnej współbieżności; brak obietnicy nieograniczonego postępu przy niespełnionych warunkach, awarii lub realnym konflikcie. Liczbowy limit oczekiwania ustalić na podstawie baseline i testu E8 przed autoryzacją E9.
- SYNC-D05: rzeczywisty merge, dopuszczony release, funkcjonalny odbiór; zero możliwych do uniknięcia interwencji Ownera; strict, zero bypass, kontrolowane krótkie okna, rollback i brak globalnego freeze.

### 15.5. QUAL-01 — proponowany Business DoD (residual scope)

- QUAL-D01: każdy pełny przebieg ma materialne uzasadnienie i potwierdzony zakres wejść, zależności, polityki i autoryzacji; zinwentaryzować cztery przebiegi #1421 i rozdzielić konieczne od potencjalnie zastępowalnych.
- QUAL-D02: dowód niezmienionego zakresu może zostać ponownie użyty pomiędzy transportami i kompozycjami wyłącznie po niezależnej weryfikacji zgodności pełnego grafu wejść, definicji kontroli, wystawcy, integralności, ważności oraz aktualnych reguł. Równoważność bazy, kandydata i resulting main musi być wykazana, nie zakładana.
- QUAL-D03: odnowienie autoryzacji nie wymusza ponownego testu wyłącznie z powodu upływu okna, jeśli nowy zaufany kontrakt dopuszcza dowód, a techniczne wejścia i warunki jego ważności są niezmienione. Brak aktualnej autoryzacji zawsze blokuje operację.
- QUAL-D04: reprezentatywna niezależna zmiana dokumentacji (z DOC-01, gdy stosowalne) lub innego wejścia spoza grafu nie powoduje powtórzenia testów produktu bez materialnej przyczyny. Zmiana zaufanej polityki/weryfikatora zachowuje wymagane kontrole.
- QUAL-D05: negatywne próby odmowy dla zmienionego materialnego wejścia, niekompletnej kompozycji, zmienionego kontraktu/polityki, obcego/podmienionego, odwołanego albo nieważnego dowodu; komplet wymaganych asercji. Brak automatycznej zmiany R4 na R1.
- QUAL-D06: realny porównywalny pilot pokazuje mniej pełnych przebiegów i runner-minut przy zachowaniu bezpieczeństwa i wyniku biznesowego; liczbowy cel po E8 na podstawie zmierzonej usuwalnej redundancji, bez z góry zakładanej eliminacji wszystkich czterech jobów.

- QUAL-D07: **Cross-workflow Evidence Reuse.** Eliminować powielone, równoważne kwalifikacje po niezależnym potwierdzeniu zgodności pełnych wejść, zależności, środowiska, testów, authority, SHA/TREE, polityki, wystawcy, integralności i ważności dowodu. Zachować unikatowe kontrole Identity.
- QUAL-D08: **Selective Failure Recovery.** Rozróżniać błędy produktu, governance, infrastruktury i fixture. Odzyskiwać najmniejszy dopuszczalny zakres, zachować pierwotny FAIL i ważne dowody. Zero nieuzasadnionych pełnych ponowień.
- QUAL-D09: **Dependency-aware Triggering.** Dobierać kwalifikacje według rzeczywistych zależności. Zachować obowiązkowe bramki i unikać prostego wyłączania triggerów. Stosować fail-closed przy nieznanym lub materialnym wpływie.

**Przypadek QUAL-D08 · 05.12.2026 · błędna odmowa chronionego merge [#1497](https://github.com/profitia/SG-dev/pull/1497).** Dwie odmowy automatycznego przeglądu powołały się na tymczasowy freeze integracyjny, mimo jego odwołania w §15.9 i aktualnego exact GSL. Selektywny HOLD C03/P1 nadal obowiązywał. Zwykłe scalenie dokładnego HEAD `0a97dd5a` do `6af23272` nastąpiło po jednym dodatkowym jawnym potwierdzeniu Ownera. Exact HEAD, drzewo, obowiązkowe bramki, strict App 15368 i pusta lista bypassów pozostały zgodne.

| Pomiar zegarowy | Wynik |
| --- | ---: |
| Ostatni obowiązkowy PASS → chroniony merge | 12 min 53 s |
| Pierwsza odmowa automatycznego przeglądu → merge | 12 min 15 s |
| Druga odmowa → dodatkowe potwierdzenie Ownera | 10 min 48 s |
| Dodatkowe potwierdzenie Ownera → merge | 39 s |
| Błędne odmowy / dodatkowe interwencje Ownera / powtórzone przebiegi CI | 2 / 1 / 0 |

Pomiary obejmują odczyt reguł i oczekiwanie. Nie są runner-minutami ani pomiarem czasu możliwego do całkowitego odzyskania. Zachowano pierwotny FAIL SG2 i rozliczono go w sekwencji §11.4. Przypadek pozostaje w istniejącym backlogu QUAL-D08, bez rozpoczęcia implementacji. [Bramki #1497](https://github.com/profitia/SG-dev/pull/1497/checks) · [Checkpoint odmów](https://github.com/profitia/project-history-repository/commit/c125e9c68298ddb32d9186214c495a58827eb7c7).

### 15.6. Pomiary i reguły aktywacji

Mierzyć READY → FREEZE → QUALIFICATION → MERGE → LIVE → BUSINESS ACCEPTANCE. Utrzymywać znacznik pierwszej gotowości, czas oczekiwania na współdzielony zasób, zmiany HEAD bez zmiany produktu, materialne/niematerialne odświeżenia, liczbę pełnych przebiegów i verification-only, przyczyny ponowień, runner-min, koszt jeśli dostępny, formalnie wymagane i zbędne interwencje Ownera oraz rzeczywiście zakończone funkcjonalności. Rozróżniać czas kalendarzowy od sumy runnerów. Mierzyć też nieplanowane przerwy w istniejących ścieżkach developmentu i release spowodowane optymalizacją. Wymaganie docelowe: zero planowych globalnych freeze; lokalne okna rejestrowane i ograniczane do koniecznego zakresu. Nie nakładać nowych formalnych bramek dokumentacyjnych dla każdego taska.

Po odbiorze SDK-01 wrócić do C03/P1 na warunkach §15.7. Po rozliczeniu obu zakresów przypisać każdemu wymaganiu SYNC-01, QUAL-01, DOC-01 i CI-REL-01 wynik COVERED / RESIDUAL / NOT VERIFIED oraz dowód. Wyłączyć z dalszej implementacji elementy już spełnione i zachować ich historię oraz kryteria. Czas, budżet, zakres pilotów i autoryzacja kolejnych cykli wymagają odrębnego mandatu. Bieżące wykonanie C03/E7 zachowuje dotychczasowe granice.


**Dane referencyjne SYNC-01, QUAL-01 i DOC-01 · 04.12.2026.** Trzy zmiany dotyczyły wyłącznie Karty Findera. Dla SDK-01 zachowano 11 blobów, pełną deltę, workflow oraz odciski polityki. Strict wymagał kompozycji odpowiadającej zaktualizowanemu `main`.

| Zdarzenie | Skutek dla R4 | Czas kwalifikacji i decyzje |
| --- | --- | --- |
| [#1491](https://github.com/profitia/SG-dev/pull/1491) | Dokumentacja przesunęła podstawę podczas przygotowania wniosku. Zaktualizowano wiązania przed pierwszym exact GO. | 0 uruchomionych przebiegów R4 na tej nieaktualnej podstawie, 0 odnowień już wydanego GO. Czas ręcznego transportu bez pomiaru. |
| [#1492](https://github.com/profitia/SG-dev/pull/1492) | Dokumentacja przesunęła podstawę po publikacji zatwierdzonego HEAD na gałęzi, przed otwarciem PR. | 0 uruchomionych przebiegów R4 na tej nieaktualnej podstawie, 1 odnowienie exact GO. Czas ręcznego transportu bez pomiaru. |
| [#1494](https://github.com/profitia/SG-dev/pull/1494) | Dokumentacja przesunęła podstawę w trakcie chronionej kwalifikacji #1493. Strict zwrócił `BEHIND`. | Od startu [Platform CI](https://github.com/profitia/SG-dev/actions/runs/47422958330) do driftu 12 min 23 s, cały przebieg 18 min 10 s, z czego 5 min 47 s po zmianie podstawy. Routing Architecture 18 min 1 s, potem agregacja PASS. Wyniki zachowano jako dowody dla starego exact. 1 odnowienie exact GO. |

**Łącznie** 3 zmiany podstawy, 2 odnowienia wydanego GO i 1 przebieg, którego wynik nie doprowadził do merge na zmienionej podstawie. Podane czasy to czas zegarowy przebiegu, nie suma runner-minut ani oszczędność krytycznej ścieżki. Zakres ponownego użycia wyników nadal zależy od aktualnych reguł. Rozliczenie według COVERED / RESIDUAL / NOT VERIFIED pozostaje w obecnych pozycjach backlogowych, po E8 i C03.

## 15.7. Decyzja Ownera · 02.12.2026 · SDK-01 First / Universal Task-Dedicated SDK Snapshot

### 15.7.1. Zmiana kolejności i uzasadnienie

Dotychczasowe założenie zamknięcia całego C03/E7 przed SDK-01 ulega zmianie. Kolejne zależne pakiety P1 wymagały ponownego wiązania wspólnego deskryptora, kontrolera i aktualnej podstawy. Zaobserwowano powtarzające się odnowienia i ponowną kompozycję bez rozpoczęcia docelowego kontrolowanego CI. Jest to materialny problem integracyjny, nie dowód niepowodzenia całego C03 ani dowód, że SDK jest jedynym blokerem P0/P2.

| Kolejność | Zakres | Decyzja i warunek |
| --- | --- | --- |
| C03/E7 — P0 i P2 | Niezależne odbiory Preview, egzekwowanie ważności atestacji | Kontynuować w dotychczasowym, ważnym mandacie, bez uzależniania od E8 tam, gdzie brak rzeczywistej zależności. |
| C03/E7 — P1 | Selektywne zawieszenie powtarzalnej kwalifikacji #1438 | Zachować freeze 01.12.2026 07:22:16 CET, zamrożone bloby, historyczne odmowy, wszystkie dowody i liczniki. Nie uruchamiać kolejnych kosztownych prób wyłącznie w celu regeneracji wspólnego widoku. |
| C04/E8 — SDK-01 | Uniwersalny mechanizm rezerwacji i chronionej kwalifikacji snapshotów | Przyspieszony priorytet. Osobny mandat E8. Pierwszy ograniczony pilot: wykorzystać istniejące mechanizmy, nie rozpoczynać przebudowy całego SDK. |
| Powrót do C03/E7 — P1 | Rzeczywista kwalifikacja, integracja, release i odbiór #1438 oraz batcha | Po wykazaniu stosowalności chronionego mechanizmu SDK i aktualnym exact GO/Source/release tam, gdzie wymagane. Nie uznawać P1 za odebrany na podstawie samego E8. |
| C05/E9 — SYNC-01 / QUAL-01 | Pozostałe problemy postępu i reuse dowodów | Ocena COVERED / RESIDUAL / NOT VERIFIED po E8 i rozliczeniu C03; odrębny mandat. DOC-01 zachowuje dotychczasowe miejsce. |

C03 pozostaje otwarty. Nie resetować pierwotnego pomiaru ani nie ukrywać czasu HOLD; raportować osobno czas aktywnej pracy i oczekiwania. Nie przedłużać samoczynnie mandatów, dopuszczeń i budżetów. ZERO GLOBAL DEVELOPMENT FREEZE: niezależne projekty zachowują działającą ścieżkę standardową, a wspólne zasoby zapisowe są ograniczane tylko w rzeczywiście niezbędnym zakresie.

**Dowody projektowe:** [#1438](https://github.com/profitia/SG-dev/pull/1438), [#1449](https://github.com/profitia/SG-dev/pull/1449), [checkpoint PHR C03](https://github.com/profitia/project-history-repository/blob/8d1d4697c13f564ea3bfea4ab871a0dd09cb7c14/reports/2026/12/02/ARCHITECTURE/ARCH-DEV-RELEASE-OPT-20261121-C03-BR/C03-E7-P1-SHARED-SDK-PREFLIGHT-CHECKPOINT.md). PoC `Forecasts-E1-task-sdk-snapshot-PoC.zip`: według zachowanych logów 35/35 testów `private-operation-host.test.mjs` w ok. 44 s, 1712 wejść, 8 baz historycznych, 9 dowodów pokrycia, 61 zachowanych dowodów, odrzucone podmiany digestu, SQL036 i dowodów. PoC potwierdza lokalną wykonalność, nie chronioną integrację ani docelowe oszczędności end-to-end. Lokalny adapter przechwytujący import nie jest dopuszczonym zaufanym kwalifikatorem. Punkt wyjścia w kodzie: [`sdkSourceContext(current, historical, {recordPath})`](https://github.com/profitia/SG-dev/blob/main/packages/platform-contracts/test/sdk-source-context.mjs).

### 15.7.2. Uniwersalny model — jeden SDK Core, wiele widoków

Celem jest jeden uniwersalny mechanizm generowania, odtwarzania, wersjonowania, selekcji i niezależnej weryfikacji snapshotów istniejącego SDK. Nie tworzyć odrębnych SDK Core, trwałych forków, selektorów zaszytych pod konkretne taski ani dodatkowego konkurencyjnego control plane. Mechanizm ma działać dla nieznanych dziś projektów bez dodawania ich identyfikatorów do kodu kwalifikatora.

Rozróżnić:

- **SDK Core** — wspólne kanoniczne kontrakty, kod i polityki.
- **Profil BSDC** — trwała logiczna tożsamość kontekstu SDK inicjatywy, powiązana z `initiativeId`, właściwym `projectKey`, Kartą PDR i authority. Nie jest zamrożeniem na jednej wersji SDK, nie przyznaje uprawnień.
- **Task Snapshot** — niezmienna rewizja deskryptora integralności dla konkretnego taska, jego rzeczywistej kompozycji Producer–Consumer i zależności. Kolejne rewizje współistnieją; nie nadpisują historii i nie unieważniają automatycznie niezależnych snapshotów.
- **Kwalifikacja / admission** — odrębny, zaufany i aktualny dowód dopuszczenia konkretnego kandydata. Samo zarezerwowanie profilu, snapshotu lub uzyskanie lokalnego PASS nie daje prawa do merge, dostępu do danych, zmian uprawnień ani release.

Zakres fizycznych wejść musi być pełny i odtwarzalny z rzeczywistych obiektów Git. W pierwszym pilocie dopuszcza się pełny deskryptor zamiast przedwczesnego dzielenia grafu, o ile zapewnia niezależność widoków i zachowanie wszystkich asercji. Docelowo dobierać rzeczywiste przechodnie zależności, nie usuwać z mapy niewygodnych wejść. Zmiany wspólnego Core, migracji, producenta, kontraktu konsumenta lub polityki nadal wymagają oceny wpływu na rzeczywistych odbiorców.

### 15.7.3. Rezerwacja w lifecycle — BSDC Development Provisioning

**Wymaganie projektowe Ownera:** mechanizm rezerwacji ma działać już przy tworzeniu Karty BSDC albo taska, nie dopiero w chwili odmowy SDK. Rezerwacja to przede wszystkim przydział logicznej tożsamości i kontekstu, nie wyłączna blokada współdzielonego zasobu ani uprawnienie do jego użycia. Przy tworzeniu Karty w fazie konsultacji rejestrować planowane zasoby i wymagane powiązania; faktyczne przydzielenie chronionych/płatnych zasobów następuje automatycznie w granicach właściwego mandatu. Nie blokować konsultacji przez brak fizycznego Codespace lub snapshotu dla jeszcze nieistniejącego kandydata.

| Zasób | Poziom Karty BSDC | Poziom taska / iteracji |
| --- | --- | --- |
| Karta i routing | Trwałe `initiativeId`, profil ARCHITECTURE/SG2/SRM, authority, PDR | Dziedziczenie inicjatywy i rzeczywistego routingu, jednoznaczne `taskId` |
| Codespace | Trwała dedykowana przestrzeń, przypisanie lub reużycie zgodne z profilem | Dziedziczenie, odtworzenie i izolacja checkoutu według potrzeb, bez stałego brancha integracyjnego |
| SDK profile | Automatyczna rezerwacja tożsamości dla technicznej Karty, początkowy stan i odniesienie do canonical Core | Dziedziczenie profilu; bez osobnego Core |
| SDK snapshot | Początkowa rewizja z dostępnej rzeczywistej podstawy; jeżeli kandydat jeszcze nie istnieje, logiczna rezerwacja i stan oczekujący | Automatyczny indywidualny snapshot rzeczywistych wejść przy inicjalizacji taska, następne niezmienne rewizje przy materialnej zmianie |
| PMOS | Właściwy istniejący profil i środowisko zgodnie z routingiem | Właściwa rejestracja i continuity istniejącego taska lub nowego taskId, zgodnie z preflight; bez równoległego PMOS |
| PHR | Właściwa istniejąca ścieżka historii projektu | Dowody, decyzje, wyniki i punkty wznowienia, wyłącznie gdy wymaga ich aktywny profil |
| Private Preview | Rezerwacja/przypisanie gdy wymaga tego odbiór aplikacyjny | Dziedziczenie lub izolowany port/origin; dopuszczone bindingi, rzeczywiste dowody działania |
| Dane i usługi | Plan izolacji, wymagane zależności i uprawnienia | Przydział tylko gdy potrzebny i autoryzowany, bez kopiowania sekretów lub praw innych projektów |

Dla nowych Kart i tasków przewidzianych do pracy technicznej rezerwacja profilu/snapshotu jest domyślna i obowiązkowa; przypadek dokumentacyjny lub nieadekwatny zakres oznaczyć jako nie dotyczy z uzasadnieniem. Nie nakładać BSDC na zwykłe zadania, które mu nie podlegają; uniwersalny mechanizm ma też obsługiwać ich własne `taskId` zgodnie z routingiem. Korzystać z istniejących metryk Karty, PMOS i PHR, bez dodatkowego ręcznego formularza, bramki lub decyzji Ownera przy każdym tasku.

### 15.7.4. Przebieg mechanizmu snapshotu

1. **Reserve:** przy inicjalizacji zarejestrować stabilną tożsamość profilu i taska, authority, environment, istniejący workspace oraz referencję do PDR/PMOS w stosowalnym zakresie. Operacja jest idempotentna; wznowienie nie tworzy duplikatów.
2. **Materialize:** gdy dostępna jest rzeczywista podstawa i kompozycja, odtworzyć pełne wejścia i historyczne dowody z autentycznych obiektów Git. Wersjonowany manifest powinien wiązać co najmniej profil, task, repo, environment, canonical base, exact candidate/tree i deltę, ścieżki/mode/digests wejść, zakres zależności, wersję Core, politykę i weryfikator oraz referencje do dowodów. Nie wpisywać fikcyjnego HEAD. Lokalna kwalifikacja może poprzedzać freeze exact, lecz nie zastępuje go.
3. **Verify:** zaufany mechanizm wybiera właściwy snapshot, weryfikuje pełną integralność, tożsamość, pokrycie i niezależne dowody. Kandydat nie może sam wybrać łatwiejszego zestawu asercji ani sam nadać sobie admission. Użyć `sdkSourceContext` / `recordPath` tam, gdzie bezpieczne, zamiast budować drugi SDK. Kontroler i weryfikator muszą pozostać niezależne od nieufnego kodu kandydata.
4. **Refresh / reuse:** przy zmianie HEAD lub podstawy sprawdzić, czy zmieniły się rzeczywiste wejścia lub polityka. Utworzyć następną rewizję tylko gdy potrzebna; techniczny transport i ponowne wiązanie exact nadal obowiązują. Ponowne użycie dowodu tylko po niezależnym potwierdzeniu równoważności, ważności, wystawcy i obowiązującej polityki. Materialna kolizja blokuje dotknięte zależności, nie inne projekty. Nie odnawiać automatycznie uprawnień ani ważności Source.
5. **Integrate / release:** przed chronionym merge zweryfikować rzeczywistą kompozycję i aktualne autoryzacje, zachowując strict, zero bypass, Source Admission, GSL, odrębne kwalifikacje Producer–Consumer oraz obowiązkowe kontrole. Wydanie tylko według właściwego mandatu, LKG i rollback; odbiór biznesowy osobno.
6. **Preserve / closeout:** zachować niezmienne rewizje snapshotów, decyzje i ślad użytych dowodów, powiązanie z istniejącą Kartą/PMOS/PHR i końcowym AS-BUILT. Zwolnić tylko niepotrzebne zasoby fizyczne według aktywnych zasad retencji; nie usuwać historycznych dowodów ani resetować freeze.

Powyższe określa wymagane właściwości, nie narzuca nowej bazy, konkretnego schematu rejestru, języka implementacji ani drugiej infrastruktury. Preferować najmniejszą bezpieczną deltę i istniejące mechanizmy.

### 15.7.5. Migracja aktywnych zadań i wdrożenie bez zakłóceń

Budować uniwersalny engine, a nie rozwiązanie dedykowane obecnym projektom. Zidentyfikować wszystkie kwalifikujące się aktywne zadania ARCHITECTURE, SG2 i SRM z rzeczywistych Kart, PMOS i Git. C03/P1, Forecasts, Oil Report Composer, Identity/Onboarding, PCI i Procurement Insights są przykładami do sprawdzenia, nie zamkniętą listą ani twierdzeniem o gotowości do migracji.

- ACTIVE TASK MIGRATION: przypisać istniejące tożsamości i snapshoty bez tworzenia zastępczych Kart/tasków; zanotować MIGRATED / NOT APPLICABLE / BLOCKED z konkretną przyczyną. Nie przejmować wykonania produktowego.
- ZERO DEVELOPMENT RESTART: zachować branch, zamrożone wejścia, pierwotne pomiary, dotychczasowe odbiory i rzeczywisty punkt wznowienia.
- EVIDENCE PRESERVATION: ponownie użyć wyłącznie ważnych, niezależnie zweryfikowanych dowodów; nie kopiować admission między zadaniami.
- AUTOMATIC PROVISIONING: identyczna ścieżka dla przyszłych Kart i tasków bez modyfikacji kodu per projekt.
- NON-DISRUPTIVE MIGRATION: standardowa chroniona ścieżka pozostaje dostępna; shadow/pilot, stopniowa aktywacja, odwracalność i brak globalnego freeze. Nie tworzyć równoległych konkurencyjnych autorytatywnych kontroli.

### 15.7.6. Roadmapa E8 i Business DoD

| Task | Rezultat | Warunek odbioru |
| --- | --- | --- |
| E8-T01 | Minimalny uniwersalny mechanizm i rezerwacja logiczna | Odtwarzalny snapshot z istniejących mechanizmów, dwa rozłączne konteksty, negatywne kontrole; brak specjalnych przypadków per projekt. |
| E8-T02 | Chroniona kwalifikacja i integracja | Zaufany wybór snapshotu, rzeczywisty hosted CI i native verification dla co najmniej dwóch niezależnych torów; odmowa podmiany, braku zależności, wygaśnięcia, obcej tożsamości i materialnego konfliktu. Co najmniej jeden rzeczywisty chroniony merge oraz dopuszczony release i odbiór, jeżeli pilot wymaga wdrożenia; nie wystarcza lokalny PoC. |
| E8-T03 | Automatyczny provisioning i migracja | Rezerwacja przy inicjalizacji Karty/taskId, idempotencja przy wznowieniu; zastosowanie do kwalifikujących się aktywnych zadań i dowód nowego, wcześniej nieznanego kontekstu bez zmiany engine. |
| E8-T04 | Weryfikacja efektu, kanonizacja i closeout | Pomiar czasu, pełnych CI, odświeżeń, runner-min, Owner interventions, liczby niezależnych torów i zachowanych dowodów. Po potwierdzeniu mechanizmu aktualizacja istniejącego kanonu BSDC 1.3 (i tylko rzeczywiście zależnych instrukcji) w ramach właściwej autoryzacji, kumulatywny AS-BUILT i continuity. Przygotowanie wznowienia C03/P1. |

Kryteria przekrojowe: jeden wspólny Core; brak globalnego selektora wymagającego zmian dla każdego niezależnego kandydata; pełne obowiązkowe asercje; niezależność zaufania od kandydata; brak automatycznego rozszerzania uprawnień; strict i zero bypass; zachowana zgodność wsteczna i rollback. Testować reprezentatywną współbieżność, nie deklarować bez dowodu obsługi dowolnej liczby równoległych zadań. Udokumentować realne przecięcia i przypadki NOT FEASIBLE. Wymagać mierzalnej redukcji pracy przy porównywalnym zakresie, bez z góry zadanej niezweryfikowanej obietnicy skrócenia całego CI do 44 s.

Preferowany pierwszy krok: ograniczony quick win z użyciem PoC; proponowany wcześniej timebox 4 h jest parametrem do rozstrzygnięcia w mandacie E8, nie przyznanym budżetem wykonawczym. Jeżeli chroniona ścieżka wymaga większej delty, przedstawić uzasadnienie i najkrótszy bezpieczny zakres, nie omijać ochrony ani nie wprowadzać globalnej pauzy.

**Kanonizacja:** dopiero po potwierdzonym działaniu mechanizmu dopisać do aktywnego BSDC 1.3 obowiązek logicznej rezerwacji kontekstu przy tworzeniu Karty i taska oraz automatycznego materializowania snapshotu w autoryzowanym lifecycle. Zachować rozróżnienie konsultacji i wykonania z §6.3–6.3a oraz obecne zasady metryki §9. Nie zmieniać numeracji wersji kanonu bez odrębnego uzgodnienia. Nie tworzyć nowej bramki Ownera.

**Warunek powrotu do C03/P1:** chroniony mechanizm stosowalny do rzeczywistej kompozycji P1, zachowane pierwotne wejścia, aktualny preflight i właściwe dopuszczenia. DoD C03 pozostaje w całości obowiązujące. Po rozliczeniu E8 i C03 ocenić residual scope SYNC-01, QUAL-01 i DOC-01 zgodnie z §15.6.

### 15.7.7. Rejestr uruchomienia C04/E8 · 02.12.2026

Owner uruchomił C04/E8 w Full Autopilot na podstawie [zaakceptowanej Karty v0.9](https://github.com/profitia/SG-dev/blob/32653d0e1a077e7125305f099b359f342a8431e3/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization.md). Pierwszy użyteczny wynik ma timebox 240 minut. Wykonanie korzysta z istniejących uprawnień, zasobów i zasad kosztowych. Task PMOS `ARCH-DEV-RELEASE-OPT-20261121-C04-E8-SDK01`, rejestracja `cmx68yk4b0000vvtv8mvu05mn`. C03/P1 zachowuje selektywny HOLD oraz pierwotny freeze, dowody i pomiary. C05/E9 pozostaje poza mandatem.

| Task | Stan | Dowód i najbliższa zależność |
| --- | --- | --- |
| E8-T01 | Lokalny wynik | Odtworzono wcześniejszy PoC i pełne 1712 wejść. Nowy mechanizm odtworzył dwa niezależne widoki testowe oraz rzeczywisty widok Forecasts z 1711 wejściami i 61 zachowanymi dowodami. |
| E8-T02 | Kwalifikacja implementacji | Wydzielony tryb Platform CI wiąże integralność danych SDK ze Source Admission i odtwarza ją niezależnie. Potwierdzenie na zaufanym `main` i rzeczywistych przykładach pozostaje warunkiem odbioru. |
| E8-T03 | Kwalifikacja implementacji | Most Development i PMOS wyprowadzają rezerwację w dotychczasowym lifecycle. Adopcja istniejących zadań wymaga odczytu na przyjętej wersji w ich właściwych profilach. |
| E8-T04 | Otwarty | Pomiary chronionego pilota, kanonizacja, zamknięcie continuity i potwierdzenie gotowości wznowienia C03/P1. |

## 15.8. REL-01 — Independent Release Composition · P0 AppShell

Owner rozszerzył bieżący mandat o odblokowanie prywatnego środowiska UX/UI. REL-01 dotyczy jednego rzeczywistego przypadku Development. Odrębne zakresy C04/E8, C03/P1, SYNC-01 i QUAL-01 zachowują przyjętą kolejność, warunki odbioru i zamrożone rewizje. Szerszą zmianę ocenić po rzeczywistym odblokowaniu. Do tego czasu ograniczyć wykonanie do koniecznej zależności AppShell w D-11.

| Powiązanie | Dokładny zakres |
| --- | --- |
| Aktualna authority | Rzeczywisty chroniony main i obowiązująca polityka w chwili kwalifikacji. Historyczne pliki są wejściem kontroli i nie wybierają authority. |
| Historyczne LKG | Identity Development `af29e43c1c7646f886de6ec135bae90c643b0c14`, live deployment `dep-dc2i1q3ncjis73d1rd10`, świeży readback i rollback po stronie operatora. |
| Zaakceptowane źródło | [#1460](https://github.com/profitia/SG-dev/pull/1460), merge `d74708bc2903d52aa1faf9d9018ad030a82cd552`, oryginalny dowód źródłowy `15638288192`. |
| Wydanie | [#1463](https://github.com/profitia/SG-dev/pull/1463), commit `72846786aeeb0550e19c05bbf1cc9da09158c25c`, tree `28023b25e14d53c57f7625adfea0815d92347845`. Pełna delta trzech plików SHA-256 `25b641010b4dc261c5ed544ede76c525b2823c0a05f5a8c6bd01a066935b182a`. Zakres bez onboardingu i SQL013/014. |
| Rozdzielenie odpowiedzialności | Development & Release Optimization prowadzi kwalifikację w ARCHITECTURE. Właściwy operator UX/UI wykonuje D-11 i D-09, potwierdza prywatną sesję i chroniony odczyt. |

Natywna kwalifikacja [46942765593](https://github.com/profitia/SG-dev/actions/runs/46942765593) zachowuje FAIL na historycznym manifeście i zaliczone etapy produktu. [Dowód producenta 45263945162](https://github.com/profitia/SG-dev/actions/runs/45263945162) dotyczy dokładnego LKG. Stan REL-01 pozostaje otwarty do pozytywnej obowiązującej kwalifikacji, skoordynowanego wydania D-11 i potwierdzenia rzeczywistego chronionego odczytu w istniejącym prywatnym Codespace.

Po odbiorze porównać zakres. C03/E7 dotyczy pracy równoległej i blokad kwalifikacji. SYNC-01 dotyczy synchronizacji i niezależnej integracji. QUAL-01 dotyczy kwalifikacji i zastosowania dowodów. REL-01 sprawdza lukę między zintegrowanym źródłem a bezpiecznym wydaniem wybranej, dokładnej delty na istniejący runtime. Ustalić rzeczywiste pokrycie po dowodzie operacyjnym przed rozszerzeniem zakresu.

## 15.9. Stałe środowisko Development i wznowienie · 04.12.2026

Owner przypisał [ARCH-DEV-RELEASE-OPT](https://github.com/codespaces/cuddly-space-orbit-6vpqr7qg7j62xvp9) do całej inicjatywy `ARCH-DEV-RELEASE-OPT-20261121`. Obejmuje C04/E8, C05+ i kolejne autoryzowane zadania. Przy tworzeniu i wznowieniu taska dziedziczyć workspace oraz właściwy routing profilu ARCHITECTURE w Development, zgodnie z §15.7.3 i istniejącym rejestrem przestrzeni. Używać odrębnych checkoutów według potrzeby. Kanoniczną podstawą integracji pozostaje `profitia/SG-dev:main`.

GitHub potwierdził właściciela i płatnika `profitia`, bezczynność 30 min i retencję 30 dni. Dowody kontynuacji przechowywać poza dyskiem roboczym oraz w istniejącym PHR, a przy wznowieniu odczytać bieżący punkt kontrolny i właściwy task PMOS. Profil, rejestrację, dostępy i uruchomienia weryfikować obowiązującą ścieżką. [PHR E8 · 04.12.2026](https://github.com/profitia/project-history-repository/blob/f98401fb0f4f28ecff63d940d065c5fcc3b7d170/reports/2026/12/04/ARCHITECTURE/ARCH-DEV-RELEASE-OPT-20261121-C04-E8-SDK01/C04-E8-WEEKEND-WORKSPACE-R4-CHECKPOINT.md)

Owner zdjął tymczasowy freeze integracyjny w zakresie inicjatywy i właściwie dopuszczonych zależności. Pierwotny HOLD C03/P1, zamrożone wejścia i pomiar 01.12.2026 07:22:16 CET obowiązują zgodnie z §15.7. Mandat C03/E7 przedłużono do 06.12.2026, do 22:00 CET, przy tym samym łącznym limicie 15 USD i zachowaniu dotychczasowego wykorzystania.

## 15.10. CI-REL-01 — CI Reliability & Deterministic PostgreSQL Fixture Isolation

**P1 / HIGH · BACKLOG ACCEPTED.** Rozliczyć COVERED / RESIDUAL / NOT VERIFIED po E8 i C03. Implementacja wymaga osobnego mandatu. Kolejność roadmapy pozostaje zgodna z §15.

Ten sam test `assistant-permanent-permission.test.mjs` na tym samym SHA zakończył się FAIL w Identity B2 po zerwaniu połączenia PostgreSQL i PASS w Platform CI. Potwierdzono nakładanie się zestawów kwalifikacyjnych. Przyczyna zerwania połączenia pozostaje nieustalona. [Identity B2](https://github.com/profitia/SG-dev/actions/runs/47279865169/job/144862547080) · [Platform CI](https://github.com/profitia/SG-dev/actions/runs/47279865339/job/144862547398) · [#1483](https://github.com/profitia/SG-dev/pull/1483) · [#1484](https://github.com/profitia/SG-dev/pull/1484).

**Business DoD**

1. Jednoznaczna fizyczna tożsamość i ownership syntetycznych środowisk testowych.
2. Bezpieczny lifecycle połączeń, pooli, procesów i cleanup.
3. Zero kolizji w reprezentatywnych próbach współbieżnych przy zachowaniu asercji.
4. Rozróżnienie regresji i awarii infrastrukturalnej, zachowanie pierwszego FAIL oraz kontrolowane recovery.
5. Porównywalny pomiar runner-min, czasu krytycznej ścieżki, liczby ponowień i fałszywych blokad.

Po diagnozie w pierwszej kolejności ocenić możliwość ponownego użycia `trackPoolClose()`, fixture Identity B1 i istniejących mechanizmów kwalifikacyjnych. Potencjalny górny limit redukcji powielonego joba wynosi 4,55 runner-min przed kosztem weryfikacji. Wpływ na krytyczną ścieżkę CI wymaga osobnego pomiaru.

## 16. Rozliczenie wykonania i następca BSDC · 08.12.2026

| Fakt | Ustalenie |
| --- | --- |
| BUSINESS_OUTCOME | **PARTIAL** względem pierwotnego DoD. Owner świadomie przyjął zakończenie wykonanego zakresu z zachowaniem wcześniejszych PASS, FAIL, PARTIAL i HOLD, pomiarów i kryteriów. E8-T01 PASS, E8-T02 2/2 w zakresie kwalifikacji, #1512 przyjęta. Pełny Business DoD i Operational Readiness SDK pozostają niespełnione. |
| AS_BUILT_STATUS | **PUBLISHED_VERIFIED · FINAL-AS-BUILT v1.4**. Istniejący dokument, niezmienny freeze `2f7fe87aaf8dbaa7dc628b1322d0bbb7e6948ae0`, SHA-256 `abd262f752af7d41742cc5618376e6bf75a5237338a23cf83494463466ff004a`. [FINAL AS-BUILT v1.4](https://github.com/profitia/SG-dev/blob/2f7fe87aaf8dbaa7dc628b1322d0bbb7e6948ae0/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md) · [#1521](https://github.com/profitia/SG-dev/pull/1521) · [Wynikowy Governance](https://github.com/profitia/SG-dev/actions/runs/48142560285) |
| Formalne wykonanie | Zakres C03/E7 i C04/E8 zatrzymany w kroku 1. Owner zatwierdził rozliczenie kroku 5. Formalne potwierdzenie rozliczenia wymaga odczytu tej publikacji oraz wymaganych zapisów i readback PMOS/PHR; obowiązują właściwe wymagania profilowe MEMOROS. |
| Następca | [Snapshot SDK &amp; Parallel Development — Operational Finalization](BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT.md), `BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT`, BUILD IN VITRO — VALIDATE IN VIVO. Przejęcie dotyczy jawnie przypisanych prac i dowodów. P1 zachowuje odrębne zadanie SG2, bez przejścia do następcy; inne uprawnienia, projekty i odroczenia pozostają według tabeli. |

Decyzja Ownera z 08.12.2026, wiadomość `01a25719-c311-7d53-a7a6-fbd99c2e7d1d`, przyjmuje manifest `03fa39cb1d83cdcb587b415629e39e1fcb64bebbe33ef0606a54146dcbe36015`. Obie Karty są publikowane w jednym zapisie po potwierdzonym freeze. Dokładne rewizje utrwala wynikowy wpis PHR na podstawie odczytu. [Pakiet przejścia PHR](https://github.com/profitia/project-history-repository/commit/9ed6855cb408776087454813d8a9af6b66d07858)

## Rozliczenie pozycji wykonawczych

| Pierwotne ID | Status i zachowany dowód | Właściciel | Przyjęta dyspozycja i warunek dalszego ruchu |
| --- | --- | --- | --- |
| C01/E2-T01 · CI-01 | Projekt techniczny gotowy w zakresie Card §8.6. Istniejące dowody demonstracyjne zachowane. | ARCHITECTURE, GSL i owner CI | Referencja dla E1 następcy. Bez ponownej kwalifikacji identycznego dowodu. |
| C01/E2-T02/T03 · CI-01 · FINAL-03 | ODROCZONY / PARTIAL według DEC-11, nienaruszone odmowy preflight i obowiązkowych bramek. | ARCHITECTURE i GSL | Świadome odroczenie pełnej starej inicjatywy CI-01. Jeżeli pozostały problem okaże się częścią Native, sam wymagany producent→niezależny verifier w E4 następcy korzysta z istniejących kontrolerów. Pełna zmiana poza tym wymaga Odrębnego mandatu exact i własnej próby. |
| C01/E2-T04 · QW-05 | ZAKOŃCZONY TECHNICZNIE dla dwóch niezależnych kontekstów i właściwego PHR. Brak podstawy do ekstrapolacji na piątkę. | Parallel Development i właściwi ownerzy | Przyjęty dowód jako referencja E1, reszta współbieżności poprzez BR-01–04 następcy w E6/E7. |
| FINAL-01 / #1339 UI 1M i 1Y | CZĘŚCIOWY w DEC-24. Live techniczny i dowód #1345 zachowane, odbiór UI tego przypadku otwarty. | Owner SG2 Dashboard z właściwym Runtime | Odrębny zakres produktu. Działający benchmark, dopuszczony exact i zwykła prywatna sesja. Brak obowiązku dokończenia w następcy w celu udowodnienia SDK. |
| FINAL-02 | CZĘŚCIOWY. Baseline AS-IS, E3, #1339, #1345, pomiary C02 i obu pilotów zachowane. | ARCHITECTURE i operatorzy produktu | Nowy porównywalny pomiar tylko dla fazy IN VIVO E7/E9. Historyczne nieporównywalne wyniki pozostają punktami odniesienia. Zbiorczy wynik poprzednika nie jest domniemywany. |
| E4-T02 · GV-01 | Przyjęty zakres exact E4, dual-run i #1325. Historyczny kwalifikowany Source oraz proof. | GSL / SG2-BASE-019 | Zachować istniejące działanie. Każdy przyszły materialny zakres autoryzuje jego właściwy właściciel. Przyszłe zaufane wiązanie Native ograniczone do E2 następcy. |
| E4-T03 · GV-02 · FINAL-04 | Przyjęty częściowo. #1339/#1345 technicznie dowiedzione, historyczne odmowy, 23/23 lokalnego adaptera R2–R4 i otwarta ważność write-time. | GSL / operatorzy GitHub | Zwykła ochrona pozostaje podstawą. Stała aktywacja delegacji/auto-merge i pełna platformowa weryfikacja adaptera odroczone. Zegar/expiry, natywny dowód odmowy i właściwa zgoda konieczne przed przyszłą aktywacją. P2 ma osobny HOLD. |
| FINAL-05 / FINAL-06 / FINAL-07 | FINAL-05 i wcześniejszy odbiór FINAL-07 w DEC-24 zachowane. FINAL-06 NEEDS_ADAPTER dla przenośności. Formalny stan całej inicjatywy nadal otwarty. | ARCHITECTURE/GSL, Owner transferu konta tylko dla przyszłej migracji | Dowody historyczne zostają. Migracja konta/organizacji, transfer i specjalne warianty provider pozostają poza zakresem. Bieżące FINAL-AS-BUILT, PDR, PMOS/PHR i decyzję rozliczyć w ścieżce zamknięcia poniżej. |
| E5-T02 · CI-03 | Warunkowe, poza aktywnym zakresem E5. Wstępne dane C02/QUAL zachowane. | Owner CI / ARCHITECTURE | Odroczenie szerszej deduplikacji. W następcy E4/E7 tylko materialna reguła reuse exact i porównanie pokrycia, bez wyłączania bramek. |
| E5-T03 · RL-01 / E5-T04 · RL-02 | Warunkowe, poza pierwotnym aktywnym zakresem. E5/CI-02 Dashboard rzeczywiście przyjęty z dowodem build/start. | SG Runtime, Dashboard i właściwi ownerzy wydania | Oddzielne, istniejące ścieżki wydania. E7 następcy dowodzi release realnej kompozycji w bieżącym kontrakcie. Szerszą optymalizację wznowić tylko kiedy uzasadnia ją realny przypadek, kompatybilny LKG i osobny mandat. |
| C02/E6, #1371 / #1374 / #1378 | Przyjęte zgodnie z historycznym AS-BUILT. Cel <15 min całego Platform CI nieosiągnięty. Zachowane komplety dowodów i pomiary. | Ownerzy CI ARCHITECTURE, SG2 i SRM | Zachować stan i punkt odniesienia. Świadomie odroczyć dalsze niezwiązane skracanie całego Platform CI. Budżet i zakres przyszłej zmiany uzgodnić niezależnie od BR-06. |
| C03/E7 P0 | Zależności przyjęte jako producentów. PI oczekuje egzekwowanej granicy read-only przed wydaniem grantu. ECR oczekuje rzeczywistego odczytu receiver owner. X-Ray zależy od aktualnego prywatnego origin SRM. | Architecture Platform/Identity E1, właściwy operator ECR i SRM Platform, właściwi konsumenci | Istniejące odrębne zakresy, nie następca. Zależności odblokowuje ich właściwy owner po autoryzacji środowiska, zakresu i zwykłej sesji. Zachować pauzy biznesowe. [C03 w PHR](https://github.com/profitia/project-history-repository/commit/9294cb7f08c5e6feccba8abbbd4a035f27a520ec) |
| C03/E7 P1 / C03-E7-1345-PCI | **HOLD_PROVIDER_SNAPSHOT_STARTUP**. #1518, zamrożone bloby, R0 i 1725 wejść lokalnie, brak nowego oryginalnego hosted snapshot PASS. | Własny operator SG2/GSL dla kwalifikacji, ownerzy SG2-BASE-003 Dashboard i SG2-PCI-BASE-001, GitHub Support dla providera | Odrębny istniejący zakres z tym samym PMOS i rezerwacją. Wyjątek ciągłości w zamykanej Karcie i PHR. Żadnej aktywacji pipeline przez następcę. Zasady poniżej. |
| C03/E7 P2 | Selektywny HOLD. Wymaganie write-time attestation enforcement przez providera pozostaje niezrealizowane. | Governance Source Layer i operator GitHub | Zachować odrębny zakres. Po nowym materialnym rozwiązaniu w Existing Infrastructure First wykazać native odmowę manual/API mimo historycznego zielonego statusu. Właściwe uprawnienia i exact GO. Brak nowej infrastruktury. |
| BR-T01–BR-T04 | BR-T01/T02 techniczny kontekst i koordynacja, BR-T03/T04 bez kompletnego batcha i odbioru. #1388/#1391 na main przyjęte, próby selekcji i odmowy zachowane. | ARCHITECTURE, GSL, ownerzy kompozycji | Odtwarzalny koordynator przechodzi jako baseline E1, samolimitujący mechanizm i dowody do E4/E7. Bez przeprojektowania koordynatora i bez powrotu do dawnej kohorty. |
| BP-T01–BP-T04 | Historyczna próba dwóch Preview, ostatnia rzeczywista gotowość 0/5. Iteracje pięciu, release, pomiar i końcowy odbiór PARTIAL/HOLD. | Właściciele pięciu aktywnych przyszłych inicjatyw, ARCHITECTURE i GSL | BR-01–10 jako wymagania, realizacja wyłącznie po Operational Readiness w E6–E9 następcy. Dotychczasowe dowody poza pierwotnym zakresem wyłącznie referencyjnie. |
| C04/E8-T01 · SDK-01 | **PASS.** Jeden Core, rezerwacja, odtworzony snapshot i negatywne kontrole. | ARCHITECTURE / SDK Core | Przyjęty baseline E1. Zmiany tylko przy wykazaniu wpływu. |
| C04/E8-T02 · SDK-01 | **2/2 PASS w zakresie chronionych kwalifikacji. Odbiór biznesowy PARTIAL.** Forecasts #1442 i Finder #1520, integracja #1512. | SDK Core i verifier dla dowodów. Forecasts dla wydania i odbioru 3671 | Oryginały zachować w E1 i używać w swoim zakresie. Forecasts 3671 i los produktu #1520 pozostają w ich inicjatywach. Rzeczywiste nowe release i odbiór następcy w E7, bez ponawiania historycznych pilotów. |
| C04/E8-T03 · SDK-01 | PARTIAL. Idempotencja w nowym 1712 i fizyczne widoki 1724/1727 potwierdzone. Egzekwowany Card–PMOS–Source–hosted i pełny automatyczny lifecycle pozostają nieukończone. | ARCH-BASE-002, GSL SG2-BASE-020, PMOS SG2-BASE-006 | Przenieść finalizację mechanizmu do E2–E4 następcy. Retrospektywna migracja aktywnych historycznych zadań do świadomej rezygnacji w pakiecie Ownera. Historyczne snapshoty już przyjęte pozostają w użyciu, jeśli są ważne. |
| C04/E8-T04 · SDK-01 | PARTIAL. Zmierzone dwa pilotaże, R0 i lokalna próba potwierdzone. Kanonizacja i reprezentatywna piątka pozostają otwarte. | ARCHITECTURE/GSL/Owner | E5 następcy po niezależnej akceptacji operational. Pomiar, odbiór i dokumentacja E9. Robocza delta Karty pozostaje źródłem, z własnym exact dla każdego rzeczywistego dopisku. Brak bramki P1 dla następcy. |
| AM-48 / #1516 | HOLD. Stary kandydat nie wraca do identycznej kwalifikacji. | ARCH-BASE-001 i ARCH-BASE-002, GSL | Odrębny istniejący zakres jego producentów. Materiał nowego następcy i dowód wersjonowanej opt-in kompatybilności, zachowane domyślne odciski i własny exact. |
| SYNC-01 / SYNC-D01–05 | RESIDUAL. Dowód selektywnego konfliktu, koordynatora i dwóch podglądów nie pokrywa gotowej piątki, driftu, pomiaru bounded waiting i realnego wydania. | Koordynator ARCHITECTURE/GSL, właściciele produktów | Przenieść wyłącznie kompatybilność, postęp gotowych kandydatów, rzeczywiste konflikty/recovery i release z BR do E7/E9. Limit oczekiwania dopiero po pomiarze. Reszta optymalizacji pozostaje odroczona i wymaga decyzji po wynikach piątki. |
| QUAL-01 / QUAL-D01–09 | RESIDUAL. Exact proof, niezależna kwalifikacja i istniejące odmowy przyjęte w zakresie ich źródeł. Szersza równoważność transportów, triggering, odnowienia i pełny selektywny recovery nieudowodnione. | GSL i niezależni verifierzy | Przenieść wyłącznie wymagane mechanizmy ważności i tę samą trusted tożsamość E2/E4 oraz zasady materialnego reuse w E7. Szersza polityka honorowania dawnych proof przy zmianie okna lub kontrolera wymaga osobnego exact mandatu. |
| DOC-01 | ROADMAPA ZATWIERDZONA, brak odrębnego dopuszczenia implementacji. #1416 referencja, a #1491/#1492/#1494 dowody skutków driftu. | Architecture/GSL / właściciele dokumentacji | Świadome odroczenie ogólnej lekkiej publikacji. E5/E9 następcy używają tylko obecnych bezpiecznych ścieżek do koniecznych dokumentów, bez osobnej nowej techniki. |
| EXEC-01 / #1445 | ZAAKCEPTOWANY BACKLOG. Odrębny przepływ metrowany i ciągłość rezerwacji technicznych. | Parallel Development & Environment Isolation / Source/Identity | Pozostawić w istniejącym [#1445](https://github.com/profitia/SG-dev/issues/1445). Odrębny mandat metered i autoryzowane API. Brak transferu do tej Karty. |
| REL-01 / AppShell BP-D11/D09 | Odrębny przypadek, techniczne historyczne dowody i prywatny checkpoint. Bieżący odbiór w rękach UX/UI i Identity. | AppShell/UX/UI i właściwy operator Identity/release | Odrębny istniejący zakres. Zachować jego zamrożenie do własnego uprawnionego wznowienia. Patrz §15.8 Karty poprzednika. |
| CI-REL-01 | BACKLOG ACCEPTED, NOT_VERIFIED w reprezentatywnej współbieżności. Zdarzenie fixture FAIL/PASS na tym samym SHA z §15.10 zachowane. | Właściciele fixture, ARCHITECTURE/CI | Odroczyć samodzielny program zmian fixture. E4/E7 następcy wymagają izolacji i pokrycia whole lifecycle, nie aktywują osobnego CI-REL-01. Dalsza praca dopiero po wykazaniu powtarzalnej przyczyny i osobnym mandacie. |
| C05/E9 poprzednika / PROV-01 | NIE_ROZPOCZĘTY w tej dyspozycji. PROV-01 pozostaje osobną pozycją roadmapy. | Owner, właściwi producenci wg routingu | Bez przeniesienia cyklu i mandatu. Wąski provisioning Karty/taska pozostaje wymaganiem SDK-01. Szeroki PROV-01 i nowy cykl tylko po odrębnej decyzji. |
| Forecasts 3671 / Finder produkt / Oil | Forecasts 3671 bez przyjętego release i prywatnego odbioru, stan TASK_INCOMPLETE w ostatnim R0. #1520 to zamrożony dowód, nie merge/release/aktywacja. Oil R0 VERIFIED i MEMOROS, RECOVERY_REQUIRED pomimo PARTIAL_SUCCESS. | Właściciele Forecasts/Finder/Oil i odpowiedni operatorzy, w Oil SG2 PMOS/PHR | Odrębne istniejące zakresy. Zachować pakiety. Forecasts wymaga własnego przygotowania release. Oil potrzebuje kanonicznego odzyskania PMOS/PHR bez powielenia identyfikatora. Żaden nie jest warunkiem operacyjnej gotowości następcy. [Oil PHR](https://github.com/profitia/project-history-repository/commit/199109add5bc02e8949b6cf7200941a12ae1fe49) |

### Kryteria Business BR-01–BR-10

| Pierwotne ID | Rzeczywisty status na zatrzymaniu i zachowany dowód | Właściciel, dyspozycja i warunek wznowienia |
| --- | --- | --- |
| BR-01 | HOLD. 0/5 gotowych prywatnych iteracji w dawnej kohorcie. | Nowi ownerzy biznesowi, E6-T01/T02. Po Operational Readiness piątka nowych rzeczywistych projektów z osobnymi kontekstami i użytecznym Preview. |
| BR-02 | PARTIAL. Dwie wcześniejsze przestrzenie C05 i niezależna iteracja. Brak nakładania dla piątki. | Ownerzy produktów E7-T01. Chronologia niezależnej pracy i czas do Preview co najmniej dwóch ścieżek. |
| BR-03 | PARTIAL. Konflikty Git/SDK, w tym pięć przecięć Discovery. | Koordynator i GSL E7-T01. Próba w rzeczywistej piątce, early detection i udokumentowany czas oraz realny konflikt semantyczny. |
| BR-04 | PARTIAL. Selektywna ochrona Discovery i zwolnienie po NO_MATERIAL_CONFLICT. | Koordynator i niezależny verifier E7-T01/E8-T01 według potrzeby. Gotowa grupa, izolacja, recovery i świeże exact. |
| BR-05 | PARTIAL. Dwie exact kwalifikacje i #1512. Brak właściwego kompatybilnego batcha C03. | GSL i verifier E7-T02, potwierdzona równoważność całego grafu i resulting main. |
| BR-06 | PARTIAL. Finder kontrolowany job 2961 s z oryginałem i weryfikatorem. | GSL SG2 E7-T02, pełny kontrolowany SG2 <60 min dla docelowego rzeczywistego zestawu i obowiązkowych kontrolek. |
| BR-07 | HOLD. Brak funkcjonalnie odebranego release docelowej piątki. | Ownerzy aplikacji i release E7-T02, realny Development, LKG, smoke, prywatny odbiór, cel ok. 90 min od freeze. |
| BR-08 | PARTIAL. Strict, zero bypass, odmowy i selektywność w odpowiednim zakresie. | GSL i verifier E4-T01/T02 i rzeczywista walidacja E7-T01/T02. Zachować pełne kontrole, izolację i odmowy. |
| BR-09 | PARTIAL. Zmierzone piloty, odrębne kolejki i Source. Brak całościowego pomiaru ready→acceptance piątki. | ARCHITECTURE i Owner E9-T01, pełne rozliczenie czasu, kosztów, uzasadnionych i zbędnych interwencji. |
| BR-10 | PARTIAL. Poprzednie PMOS/PHR odczytane. Końcowy AS-BUILT i właściwa kanonizacja jeszcze otwarte. | ARCHITECTURE/GSL E9-T02, faktyczny freeze, publikacja oraz readback wymagany profilem. |

[Źródło stanów BR i odrębnego P1](https://github.com/profitia/project-history-repository/commit/a882963c4ffe1b7518aeb080cec2fefdeee97943)

## Bezpieczna odpowiedzialność po zamknięciu poprzednika

W PDR i PHR wpisuje się jawny wyjątek ciągłości dla istniejącego taska C03-E7-1345-PCI, bez tworzenia jego duplikatu lub migracji do następcy. Prowadzącym pozostaje właściwy operator SG2/GSL w zakresie kwalifikacji P1, z dwoma istniejącymi właścicielami części produktowych oraz GitHub Support w zakresie providera. Zachować czytelną referencję do istniejącej rejestracji PMOS cmxdae9yx0000ft4aflmo5fzy, rezerwacji sdk-task-5673d7772b4b1d252fbd0aecbeba6585861f4ad20288b88c8664f912bb49e956 i PHR C03. Formalny zapis parent closeout nie oznacza ukończenia, anulowania ani przejęcia tego open taska. Jeśli łączny zapis lifecycle miałby zamknąć ten task, zastosować wcześniej jawnie zatwierdzony wyjątek lub utrzymać formalne zamknięcie parent otwarte do ustalenia bezpiecznej ścieżki.

- #1518 HEAD a27f9c433a9e74e895aa75f0163d34f6562f5da0, TREE 2da69abc977fc61604135220101cc6ba27318887, źródło d4acdcc5179f1778c4c68dc5082324087c2d9498 na source base 25c483aa6fd0f9db3bcbaa92cce99ded86c4a4e6. CanonChartTimePresets.tsx blob 20b2975d7f615fb16f31bcce0564149e515c9bba i SmartPreparationFields.tsx blob ef0e72f12db492764ed6e73523f6cea9e9c55cb4, oba tryb 100644. Snapshot lokalny 1725, rekord 41c80221d41a027836801c50ab4cfde6be0668c70843cb1de2dfbd6c2d02cfd6.
- Source SG2:C03-E7-1345-PCI scope SOURCE_VALIDATION_ONLY, digest 5f0fb6d57deb0871e90d0b70de889b81ac10da357387a5cc98d08ef51382c3ae. Termin Source i mandatu według późniejszej decyzji Ownera i przyjętego checkpointu: 09.12.2026, 22:00 CET, budżet D1 5 USD z rezerwą 1 USD, wcześniejszy 15 USD UNKNOWN / NOT RECONCILED bez resetu. Wcześniejszy datowany wpis §15.9 zachowuje swoją historię i nie jest późniejszą decyzją.
- Run 47899772784 i Support #5113267 zachowane. Zaakceptowany odczyt 08.12 ok. 19:33 CET: QUEUED, attempt 1, 0 jobów i 0 artefaktów. Dalsze działanie wymaga materialnej zmiany providera, świeżego exact preflightu, ważnych dopuszczeń oraz osobnej dyspozycji. Zastępczy dispatch dopiero po potwierdzonym terminalnym stanie poprzedniego. Po wygaśnięciu zgód utrzymany HOLD do odrębnego dopuszczenia. [P1](https://github.com/profitia/SG-dev/actions/runs/47899772784) · [PHR stop C03](https://github.com/profitia/project-history-repository/blob/7717e7864dba5406d631ee97559665e334659e93/reports/2026/12/02/ARCHITECTURE/ARCH-DEV-RELEASE-OPT-20261121-C03-BR/C03-E7-SDK01-FIRST-DECISION-CHECKPOINT.md)
