# Benchmark Finder Recovery — Karta BSDC

| Pole | Stan C01 na 1 grudnia 2026 |
|---|---|
| initiativeId / profil | BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY / SG2 |
| PDR / wersja | Ten plik / v1.1; przyjęty projekt i roadmapa, aktualizacja wyników wykonania |
| Authority | profitia/SG-dev / main; runtime oddzielnie: `c51a89d8619a9d61105c9d1aa8b54644fe390d0a` |
| Mandat | GO E2 END-TO-END, 01.12.2026 12:40:26Z–03.12.2026 12:40:26Z, Development; szczególne dopuszczenia poniżej |
| Owner | Owner produktu SG2; wykonanie i utrzymanie w granicach właściwych ról E1/Source |
| Task / rejestracja PMOS | SG2-FINDER-PERMANENT-UNMETERED-20261118 / cmwm31loh0000lnnn35h8xklk |
| BUSINESS_OUTCOME | VERIFIED — pełny funkcjonalny odbiór wykonawczy w rzeczywistym UI i audycie; osobistego odbioru Ownera nie deklarowano |
| Formalny closeout | CLOSEOUT_COMPLETE; kanoniczny PMOS/PHR/MEMOROS i readback zakończone 01.12.2026 21:20Z; ta aktualizacja tylko odzwierciedla otrzymane potwierdzenia |
| AS_BUILT_STATUS | PUBLISHED_VERIFIED — [kumulatywny AS-BUILT](BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY-AS-BUILT.md), v1.0 |
| Bieżące środowisko | [SG2 Development](https://dev-sg2.spendguru.app/pl/dashboard/benchmark-finder); Staging i Production poza mandatem |
| Koszt | Limit 5 USD wyłącznie na istniejący dedykowany Codespace; zatrzymany. Rzeczywista kwota rozliczeniowa NOT_VERIFIED |

## 1. Przyjęty cel, projekt i historia

Przywrócić istniejący Finder, rzeczywiste dane Macrobond, metadata, kryteria i kontekst. Każdy obecny i przyszły użytkownik w uprawnionej organizacji może wyszukiwać bez aplikacyjnej puli ilościowej. Liczniki zachowują audytową wartość. Standardowy dostęp do produktu, delegacja, izolacja organizacji i prywatnych wyników, możliwość odwołania, ograniczenia licencyjne i dostawcy nadal obowiązują. Zakres nie obejmuje OpenAI, kalkulacji prognoz, innych konsumentów Macrobond, Sentry ani przebudowy UI.

Historyczna naprawa 18–20.11.2026 została przerwana przed odbiorem. Zachowano Source274 `353eed2b2d1c8e7358d64fc9860f3e556bdbc245` i PAUSE-HANDOFF. Recovery Qualification 01.12 potwierdził LIMIT_POLICY_UNAVAILABLE przed Macrobond, pięć skończonych/wygasłych polityk, sześć wygasłych kontroli technicznych i prawidłowe badane członkostwo/dostęp produktowy. Producent UNMETERED i SQL034/035 istniał w main, ale wymagana aktywacja baz i adopcja konsumenta pozostawały niewykonane.

Owner przyjął kierunek oraz roboczą Kartę i uruchomił cały E2 poleceniem GO E2 / FULL AUTOPILOT. Oryginał przyjętego projektu pozostaje niezmienny w pakiecie Qualification pod nazwą `BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY-WORKING.md`, SHA256 `d4fa91256ccfec8184f4a1554cf6e6b1fe5495f3e214ca15393fd00062fae521`. Niniejsza Karta zachowuje jego taski i DoD; aktualizuje fakty wykonawcze. Nie ustanawia nowego kanonu normatywnego ani nowego uprawnienia.

Wybrano minimalną adopcję istniejących kontraktów zamiast wdrażania całego historycznego Source274 lub budowania drugiego serwisu odnawiania. W trakcie E2 usunięto błąd startu Prisma (warunkowe ładowanie continuity wyłącznie dla aktywnego Findera), błąd uprawnień obwiedni instalacji SQL035 oraz historyczny profil delegacji PORR_SUITE niezgodny z aplikacją SaaS. Każda dokładna zmiana zastrzeżona miała oddzielną natywną decyzję; negatywne wyniki pozostały w historii.

## 2. Przepływ i odpowiedzialności

HUMAN / zweryfikowana organizacja → E1 `benchmark.discovery.request` → jawny UNMETERED / audyt przyjęcia → właściwa delegacja SPENDGURU_SAAS → natywna praca READ/SAVE → Source z własną rolą i dwoma dozwolonymi źródłami Macrobond → realny token/API → prywatny wynik w UI. Metadata korzysta z istniejącego Metadata Read, a wykres z istniejącego viewer/History. Nie ma ścieżki bezpośrednio omijającej E1.

SG2 odpowiada za konsumenta i UI. ARCHITECTURE pozostaje właścicielem kontraktów i trzech plików SDK/GSL; ograniczone zadania ARCH-FINDER-RECOVERY-GSL-20261201 oraz ARCH-FINDER-STARTUP-SOURCE-20261201 są zamknięte właściwym PMOS/PHR. Governance Source Layer odpowiada za ścieżki Canon, routing SG2-BASE-019 dopuszcza profil SG2. Ryzyko naprawy R3/R4 (dostęp/polityki/SQL), nie zostało obniżone do R1; końcowa publikacja dokumentów nie zmienia norm ani runtime.

```text
apps/sg-runtime/
  deployment/benchmark-discovery-targets.json
  lib/benchmark/discovery-{api,continuity,host,runtime,source}.ts
  lib/benchmark/{errors,macrobond}.ts
  instrumentation.ts
  scripts/verify-finder-development-bindings.mjs
  tests/ (kompozycja, dostęp, izolacja, start, History Writer)
packages/platform-contracts/
  src/request-ledger.mjs
  migrations/access/034-*.sql, 035-*.sql
Canon/proposals/bsdc/SG2/
  BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY.md
  BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY-AS-BUILT.md
```

Dedykowany Codespace `sg2-finder-recovery-development-5gww6j775jjphpxvv` służył izolowanej implementacji. Owner zaakceptował lokalną izolowaną kwalifikację i końcowy odbiór na wspólnym Development; pełne prywatne Preview i POST-E2-REVIEW-01 nie są zależnością naprawy. Z C03 synchronizowano wyłącznie SDK selector i rzeczywisty cutover trzech bindingów. Niezależnych projektów nie blokowano, nie używano nieaktywnej delegacji P2 ani mandatu D-25 C05.

## 3. Kryteria BSDC A–F — 29 ustaleń

| Kryterium | Status | Ustalenie |
|---|---|---|
|A1|USTALONE|Search i metadata blokują pracę; audyt LIMIT_POLICY_UNAVAILABLE.|
|A2|USTALONE|Wszyscy obecni/przyszli uprawnieni użytkownicy i organizacje; Owner produktu SG2.|
|A3|USTALONE|FINAL-01–08 poniżej, rzeczywiste dane Macrobond i UI.|
|A4|USTALONE|Przywrócenie istniejącego flow; bez rozbudowy i bez resetów pul.|
|B1|USTALONE|Aktualny main/live/DB, bundle, kontrakty, Parallel i C03 odczytane.|
|B2|USTALONE|AS-IS i ograniczenia dowodowe w handoffie; jawne braki.|
|B3|USTALONE|Reuse034/035/024 i13 zmian; brak nowego runtime/renew-service.|
|B4|USTALONE|Minimalna adopcja plus kontrolowane recovery; nie instalować całego Source274.|
|C1|USTALONE|HUMAN → E1 request → delegate/native work → Source → Macrobond → prywatny wynik/UI.|
|C2|USTALONE|Query/kryteria/metadata/context, idempotencja,429,odmowa,timeout; zachować walidacje.|
|C3|USTALONE|Tylko istniejący Discovery Development; Sentry/OpenAI/forecast/ZSRIR wyłączone.|
|C4|NIE_DOTYCZY|Bez nowego projektu lub zmian wyglądu; istniejący frontend jest powierzchnią odbioru.|
|C5|USTALONE|oil,copper,WTI,kryterium,wybór,kontekst oraz pełna korelacja audytu i izolacja.|
|D1|USTALONE|SG2 konsument; ARCHITECTURE producenci i GSL; Source/Identity właściwi operatorzy.|
|D2|USTALONE|Konsument V2 a1e77c11/15 plików, SG2 preflight PASS; dwa właściwe zadania ARCHITECTURE zakończone; routing Karty i AS-BUILT SG2-BASE-019 potwierdzony.|
|D3|USTALONE|Drzewo istniejących komponentów poniżej; bez nowych usług.|
|D4|USTALONE|SQL034/035,SQL024,request-ledger i Source contracts, zwykła ścieżka E1.|
|D5|USTALONE|Dane prywatne User-in-Organisation, server identity, odmowa i odwołanie zachowane.|
|D6|USTALONE|Dedykowany Codespace, izolowana kwalifikacja i dokładny deploy c51; preimages i ACL sprawdzone przed oraz po operacjach. Host zatrzymany.|
|E1|USTALONE|Dwa etapy: kwalifikacja i jedna realizacja END-TO-END.|
|E2|USTALONE|Rezultaty i komponenty każdego taska w tabeli.|
|E3|USTALONE|Ownerzy i granice autoryzacji poniżej; brak globalnegoHOLD.|
|E4|USTALONE|TEST ONCE, reuse, celowane negatywne i realneUI.|
|E5|USTALONE|Szacunek3–6h po gotowości, oczekiwanie GSL oddzielnie; ryzyka w handoffie.|
|E6|USTALONE|Roadmapa, taski, rejestr i obowiązkowy FINAL-AS-BUILT w tej samej Karcie.|
|F1|USTALONE|Listopadowe decyzje zachowane jako historyczne; wygasłe GO nieaktywne.|
|F2|USTALONE|Aktywny BSDCv1.3; routing i Sourcefreeze wykonane; niezależny review GSL/recovery zapisany; pełna kwalifikacja konsumenta i wynikowego c51 zakończona PASS.|
|F3|USTALONE|Owner natywnie przyjął roboczą Kartę i kierunek w GO E2 z1.12; dotyczy zakresu biznesowego, bez zastępowania szczególnych dopuszczeń.|
|F4|USTALONE|GO E2 obowiązuje48h; brak automatycznego przedłużenia innych praw. Lokalne blokery zatrzymują zależne operacje, niezależne prace trwają.|

## 4. Roadmapa realizacji END-TO-END i rejestr

E1 obejmuje zakończoną kwalifikację odczytową. E2 jest osobno uruchomionym przez Ownera etapem całej realizacji, z Full Autopilot wewnątrz jego granic. Nie ma nowego etapu ani zgody domniemanej po E2. Odrębne operacje zastrzeżone pozostają ograniczone dokładnymi zgodami.

| Task / profil | Rezultat, zależność i DoD | Wynik / dowód |
|---|---|---|
| E1-T01 / SG2 | Odzyskany Source, main/live/DB, aktualne kontrakty, prawa i właściwy PMOS; read-only | DONE; Qualification 01.12, Source274/bundle odzyskany |
| E1-T02 / SG2 | Potwierdzona przyczyna, macierz braków, minimalna ścieżka, robocza Karta | DONE; kierunek i Karta przyjęte natywnym GO E2 |
| E2-T01 / SG2 + ARCH | Po GO E2: minimalny konsument bez regresji równoległych prac, dokładny Source/GSL | DONE; V2 a1e77c11, 15 plików; [#1412](https://github.com/profitia/SG-dev/pull/1412), [#1417](https://github.com/profitia/SG-dev/pull/1417) |
| E2-T02 / właściwi ownerzy | Po T01: dostęp/izolacja/zegar/429, źródło i operacje zakwalifikowane; strict i brak bypass | DONE; [exact consumer](https://github.com/profitia/SG-dev/actions/runs/46718303473), [resulting main](https://github.com/profitia/SG-dev/actions/runs/46725530274), niezależny C03 review, 40 guardów + 3/4 celowane próby korekt |
| E2-T03 / SG2,E1,Source | Po T02 i dokładnym Ops GO: 034/035, 5 UNMETERED, 6 odwoływalnych lease, 3 zgodne bindingi, exact deploy, zwykła rola | DONE; 01.12 20:11–20:46Z; live c51, Source revision421, bindingi63/65/5, profil delegacji v2 |
| E2-T04 / SG2 | Po T03: oil/copper/WTI,metadata,kryteria,wybór,kontekst, audyt, regresje; FINAL-AS-BUILT i profilowe closeout | DONE; UI/audyt 20:48–21:13Z; dokumenty authority main / PMOS/PHR/MEMOROS opublikowane i odczytane 21:20Z |

Szacunek wejściowy 3–6h aktywnej pracy był celem. Od GO E2 12:40:26Z do odbioru UI około 20:55Z upłynęło 8h15 czasu kalendarzowego (nie jest to pomiar aktywnej pracy). Siedem pełnych cykli CI: 4 SUCCESS (w tym jeden reuse istniejącego automatycznego runu), 1 FAILURE startu i 2 własne anulowane po materialnej zmianie kontrolera. Rerun samego verifiera liczony osobno. Pięć dokładnych technicznych decyzji Ownera: Source/GSL V1, V2, Ops, korekta instalacji, korekta profilu; dodatkowo początkowy GO E2 i odwołanie HOLD. Koszt rozliczony NOT_VERIFIED; host zatrzymany.

### 4.1. Decyzje i wykonanie operacyjne

Wszystkie poniższe natywne zgody mają koniec 03.12.2026 12:40:26Z; nie są przedłużeniem uprawnień produktu ani licencji. Rejestry i hashe nie zastępują właściwej autoryzacji.

| Decyzja | Dokładny zakres / SHA256 manifestu | Wykonanie |
|---|---|---|
| Source/GSL V1 | Source22ba5d7b / 15 plików; `8382766597ea65011579cafd16451e9e89bd19f0092a4a8b63355b10774f6965` | #1412; następca V2 zachował 13 blobów i stare rekordy |
| Source/GSL V2 | Sourcea1e77c11 / 15 plików; `f4bbe21db7bdd6e90f6f8b094479b50a4dbaed4cf677659feebffcd45816a110` | #1417; chroniona integracja konsumenta #1413 |
| Ops kwalifikowanego c51 | `fea55bf3694e997a1a2aa532e79896053d645ea4f8aaf65f96d4b71d93608682` | R1 20:11:01Z; B0/B1/B2/B3 20:23:59–20:27:05Z |
| Jedna korekta obwiedni Source | `b777891a21e8d326837fdc29fb60f9326ee4f46159a8e6233886e23a1257b437`; SQL `c275065d1c459d2136ef07e714d5c7d09c25068bbd318f3bd8ee2173cad84fc5` | S1 20:22:49Z; tylko istniejący DB owner tworzy schemat, dalej ograniczona rola; brak nowego CREATE/grantu |
| Jedna korekta profilu delegacji | `3ad39182a58489860aa218212b493be3188c0d8b3abb7c3c48d34db1ed5e8a0b`; SQL `367f38604e085bffcedae9f86cbc54ef2b952157a030548911bc11154e13bbd4` | 20:46:10Z; efa4cb52-6352-4cc8-b4fb-571e76184cc2 PORR_SUITE v1→SPENDGURU_SAAS v2; pozostałe pola/granty zachowane |

Pierwsza transakcja S1 20:12:17Z została w pełni wycofana po permission denied przy CREATE SCHEMA. Nie powtarzano Root UNMETERED. Po korekcie ACL bazy i wszystkie członkostwa ról były identyczne przed/po w obu bazach. Nie resetowano liczników ani nie przywracano historycznych delegacji v1.

## 5. Końcowy odbiór END-TO-END

| ID | Oryginalny Business DoD | Aktualny wynik i granice dowodu |
|---|---|---|
| FINAL-01 | Rzeczywiste oil, copper, WTI w UI Development | PASS REAL: 25 / 11 / 25 kandydatów; Tomasz, właściwa organizacja |
| FINAL-02 | Metadata, kryteria, wybór i kontekst | PASS REAL: sześć pól; copper+Daily+USD+LME zwraca 25 kandydatów zgodnych ze wszystkimi trzema kryteriami; wybór lmeofcucashask, kontekst i wykres 14 400,5 USD/Metric Ton. Tryb advanced rozszerza wyszukiwanie również na datowane futures; nie twierdzimy 11→1 wyników |
| FINAL-03 | Pięć UNMETERED, audyt bez resetu, brak powrotu pul | PASS: Rootv3 + Source4×v2; zwykła akceptacja przekracza stary Root1000 i token50; konfiguracja/instalacja/klient żądają trybu i właściwych digestów, brak domyślnej skończonej puli |
| FINAL-04 | Dwa konta/dwie org, przyszły onboarding, odmowa/odwołanie/prywatność | PASS w aktualnej kwalifikacji integracyjnej z kontrolowanym providerem; live potwierdza jedno istniejące uprawnione konto/org. Nie tworzyliśmy kont ani drugiej org na żywo |
| FINAL-05 | Kontrolowany zegar/provider ponad50/1000, po19.11, renew,429/Retry-After | PASS w izolowanej kwalifikacji. Live zwykła rola SQL035 zwraca CURRENT. Brak masowego ruchu / realnego429; nie udajemy vendor testu429 |
| FINAL-06 | Bez regresji logowania,onboardingu,HistoryWriter,Forecasts,Parallel | PASS aktualne testy kontraktów i integracji; live sesja/AppShell/powrót doFindera i istniejące wykresy copper/Brent; Worker niezmieniony. Pełnego nowego signup/forecastcalc live nie wykonywano |
| FINAL-07 | ExactSHA/deploy,audyt/Source,UI,LKG/recovery | PASS: c51 / dep-dc7ipntg1s2s73e3vsg0; 15 przyjęć i 26/26 dokładnych powiązań HMAC z Source, wszystkie HTTP200; 12 E1 outcome SUCCEEDED dla czterech search; rollback zakwalifikowany, nieużyty |
| FINAL-08 | Jawny owner, odnowienie/odwołanie, ważność produktu i bindingów | PASS: SQL035 ordinary runtime i timer, finite30d renewable lease; niezależne prawa produktu/MetadataRead/Dispatch ważne w zbadanym zakresie do15.01.2027, bez ich rozszerzania |
| FINAL-AS-BUILT | Kumulatywny opis, publikacja/readback/freeze, właściwe PMOS/PHR/MEMOROS | PASS; dokument opublikowany na authority main 9d90de26, zdalny hash readback zgodny; PMOS CLOSEOUT_COMPLETE, PHR PUBLISHED i MEMOROS DELIVERED/ACK odczytane |

Funkcjonalne dowody: realne UI 01.12.2026 20:48–20:55Z; końcowy AppShell/prepared Brent smoke około21:13Z. Copper request `d372cb1f-a79c-43cc-8379-ed0a25188df7`, WTI `98119ed4-d7b2-4385-9e7f-ea186b53c6dd`, oil `1cb5a47e-26a7-4cc1-a19d-316ecff6c204`, advanced `603c6447-7d9d-4578-bb45-850603e21244`. Kontekst ma osobne przyjęcia i rzeczywiste wywołania Source. Szczegóły liczników, kodu i eksploatacji w AS-BUILT. Pakiet lokalny `artifacts/finder-e2-20261201` zawiera BUSINESS-ACCEPTANCE-RESULTS.json, niezmienione oryginalne proofZIP, SQL execution logs i cztery screenshoty; nie zawiera eksportu sekretów w dokumentacji.

## 6. Cykl, AS-BUILT, utrzymanie i LCC

| Cykl | Wynik / baseline / freeze |
|---|---|
| C01 / Recovery E1+E2 /01.12.2026 | Funkcjonalny wynik VERIFIED, zakres bez obniżenia DoD; pierwszy kumulatywny AS-BUILT v1.0. Freeze fc197937693ba0caccb06f626a875bd9c823c9ac; publikacja authority main 9d90de26b980f7288688fe7c455f3c728522dd06 i readback obu plików zgodny. PMOS/PHR/MEMOROS zamknięte poniżej. |

LCC: od przekazania do użytkowania baseline to c51 + Rootpolicyv3 / Sourcepolicyv2 / revision421 / binding63,65,5 / delegationSaaSv2. Stan technicznego lease 31.12.2026 20:22:49.745937Z, zwykła rola CURRENT. Dalsze obserwacje odnoszą się do tej samej Karty, z zachowaniem mandatów. Nie ma funkcjonalnego otwartego blokera. POST-E2-REVIEW-01 (pełny prywatny Preview) pozostaje niezależną pracą architektoniczną, nie warunkiem tej naprawy. Przyszłe poszerzenia licencji/produktu wymagają właściwej decyzji.

Następny krok: użytkowanie działającego Findera i niezależny przegląd końcowego handoffu. Brak pozostałej autoryzowanej naprawy. Nie uruchamiać ponownie productCI, SQL ani deploymentu z powodu samej dokumentacji.

### Freeze C01

AS-BUILT v1.0: [niezmienna rewizja fc197937693ba0caccb06f626a875bd9c823c9ac](https://github.com/profitia/SG-dev/blob/fc197937693ba0caccb06f626a875bd9c823c9ac/Canon/proposals/bsdc/SG2/BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY-AS-BUILT.md). Freeze należy do historii authority main 9d90de26b980f7288688fe7c455f3c728522dd06; zdalny odczyt obu plików zgodny z lokalnymi bajtami. Resulting-main governance run46747639687 SUCCESS. Otrzymane potwierdzenia closeout poniżej.


### Potwierdzenia formalnego closeout C01

- Karta i AS-BUILT: [PR #1430](https://github.com/profitia/SG-dev/pull/1430), chroniony merge `9d90de26b980f7288688fe7c455f3c728522dd06` 01.12.2026 21:19:52Z. AS-BUILT v1.0 SHA256 `bdaddc45d997e0735df576d8c2967bd35b530ae5d814edc932b12f7ee016d0b0`; remote readback PASS. Bez zmiany runtime, producenta lub norm.
- Istniejący SG2 task / rejestracja `cmwm31loh0000lnnn35h8xklk`: status `completed`, PMOS `CLOSEOUT_COMPLETE`, rekord `cmx57atdj0000k41oimyxrspo`, canonical completion 21:20:22.524Z; runtime integrity i archive completeness PASS. Nie tworzono drugiego begin ani nowego projektu.
- [PHR — końcowy handoff](https://github.com/profitia/project-history-repository/blob/9a054eb6f69f3d5da96cdb121ef300704ba801d6/history/2026/12/01/2026-12-01-21-20-22Z__sg2-sg2-finder-permanent-unmetered-20261118/handoff.md): `PUBLISHED`, commit `9a054eb6f69f3d5da96cdb121ef300704ba801d6`, manifest odczytany na GitHub (blob `0ff47def4e053d950df79e26c5ddfba14bdae672`).
- MEMOROS: `DELIVERED`, faktyczny ACK `threadId=cmx57av4201m31glbbvx0gnuw`, `sourceRecordId=3f627839-f0db-4af9-9f18-934712b06ccb`. Zapis potwierdzony kanonicznym odczytem PMOS; asynchroniczne przetwarzanie wiedzy miało stan STARTED/pending, nie deklarowano KNOWLEDGE_READY.
- Końcowy HANDOFF w PMOS potwierdza `PENDING_ARTIFACT_SLOT_FINAL = CLEAR`; plik pending nie istnieje. Immutable PHR snapshot zachowuje stan sprzed końcowego clear (`OCCUPIED`, postcondition publikacji); nie nadpisano go dla kosmetycznego PASS. Ostateczny odczyt PMOS/CLEAR stanowi późniejszy dowód.
- BUSINESS_OUTCOME = VERIFIED; FINAL-01–08 i FINAL-AS-BUILT = PASS w podanych granicach dowodowych. Osobisty odbiór Ownera nie jest deklarowany ani zastępowany automatycznym potwierdzeniem. Karta pozostaje jednym rejestrem LCC i dalszej ewolucji.


## C02 — uniwersalne uprawnienie wykonania Findera / 04.12.2026

Kontynuacja tej samej funkcjonalności na polecenie Ownera: najtańsza poprawna naprawa dla wszystkich uprawnionych użytkowników i organizacji, aktywacja Development i zapis PMOS/PHR po udanym odbiorze. Freeze i historyczne wyniki C01 pozostają zachowane; C02 koryguje lukę w ówczesnym dowodzie przyszłego onboardingu.

**Przyczyna:** zwykła projekcja SQL010 nadawała produkt SPENDGURU oraz prawa HUMAN benchmark, ale nie tworzyła organizacyjnego `profitia_jobs.execution_grants` dla dispatchera Findera. Dlatego nowa organizacja przechodziła request UNMETERED, a `job.execute` otrzymywało DELEGATION_INVALID przed Macrobond. Historyczne testy dwóch organizacji ręcznie seedowały ten grant i nie wykrywały rzeczywistej luki onboardingu. Nie był to powrót skończonych pul.

**Rozwiązanie:** addytywny SQL037 wiąże organizacyjne, odwoływalne wykonanie tylko Findera z istniejącym aktywnym produktem/feature benchmark. Trigger zwykłej projekcji produktu tworzy, odnawia lub odwołuje grant; nie wprowadza drugiego planisty ani nowej usługi. Termin nie przekracza uprawnienia produktu i rodziców. Jawny DENY oraz niezależne odwołanie/drift pozostają skuteczne. Brak ręcznego dodawania użytkowników lub osobnego grantu dla każdej kolejnej uprawnionej organizacji. Polityki UNMETERED i SQL035 pozostały zachowane.

| Etap i zależność | Business DoD | Dowód / wynik |
|---|---|---|
| C02-T01 / ARCHITECTURE, po diagnozie | Minimalny uniwersalny producent, prawdziwa SQL010/017 i granice dostępu | DONE; [PR #1483](https://github.com/profitia/SG-dev/pull/1483), dokładny Source `9d88e07e8fcbc194b5237d9385a6e94881049d50`, dwa pliki; 11/11 nowych i 10/10 istniejących prób |
| C02-T02 / Source Admission, po dokładnej zgodzie | Natywne dopuszczenie, chroniona integracja i resulting-main | DONE; [PR #1484](https://github.com/profitia/SG-dev/pull/1484); [exact Source CI](https://github.com/profitia/SG-dev/actions/runs/47273573362) oraz [main CI](https://github.com/profitia/SG-dev/actions/runs/47279865339) SUCCESS; qualified main `d6eb2c699c8b56de065001e05d4b29b6e97aad9a` |
| C02-T03 / Root Development, po T02 i dokładnym Ops GO | Dokładna instalacja, CAS preimages, brak nowych ACL i utraty audytu | DONE; SQL037 / polityka v1 ACTIVE; 4/4 dokładne próby instalacji/rollbacku; readback VERIFIED, identyczne ACL/członkostwa operatora; c51 i bindingi 63/65/5 bez zmian |
| C02-T04 / SG2, po T03 | Nowa organizacja: oil/copper/WTI, metadane/kryteria i kontekst, audyt | DONE REAL; Chrome Guest org `3cb30e19-a007-4349-97b7-80b9ff0cdfb8`, 25/11/25 wyników; Daily/USD/LME 25; LME copper kontekst i historyczny wykres; 12 przyjęć i 20/20 dokładnych powiązań Source, HTTP200 |
| C02-FINAL-AS-BUILT / SG2, po odbiorze Development | Kumulatywny zapis i właściwe PMOS/PHR/MEMOROS | Addendum AS-BUILT v1.1 poniżej i kanoniczne zadania wymienione niżej; odczyt publikacji i końcowe pokwitowania przechowuje handoff PHR C02 |

Dokładny Owner GO `FINDER-UNIVERSAL-EXECUTION-20261204-V1`: manifest SHA256 `82198bd08bbb5872f3fda1ec4dc83a0fb25cc725db65323f9bddf9ea03318383`, ważny do05.12.2026 23:59 CET. Zatwierdzono Source, ograniczoną instalację i rollback; nie używano wygasłych zgód C01. Migracja SHA256 `796eb16e439635a2ca0093ae8652348eb1a4320cb2a7ba72571b82652c24da2d`, instalacja `1513f9a4f430cc2814b48c978fd000660d9cc3d1727aefe4bada0cc6e0576a56`. Pierwszy pooler odrzucił parametry startup przed SQL; brak efektów potwierdzono przed użyciem zarejestrowanego direct endpoint tej samej bazy i identycznego SQL. Nie nadawano CREATE kontrolowanemu ownerowi.

Rejestracje C02 (bez ponownego otwierania zamkniętego C01): ARCH-FINDER-ENTITLEMENT-DELEGATION-20261204 / `cmx8i59q4000013eal0amddmr`, ARCH-FINDER-ENTITLEMENT-ADMISSION-20261204 / `cmx8j2c7q0000pfap2r8yqkya`, SG2-FINDER-UNIVERSAL-EXECUTION-20261204 / `cmx8jzkgc0000b6cm75zq7h9r`. Końcowa publikacja historii następuje dopiero po powyższym odbiorze, zgodnie z dyspozycją Ownera. ARCH używa PMOS/PHR, SG2 także MEMOROS. Repozytorium historii: [PHR](https://github.com/profitia/project-history-repository).

**Granice i ryzyka:** UI nie potwierdza bezpośrednio mapowania wskazanego e-maila na UUID; odbiór wykonano inną istniejącą, niedawno onboardowaną organizacją, a uniwersalność sprawdzono prawdziwą podpisaną SQL010 dla dwóch użytkowników/dwóch organizacji. W początkowych próbach istniejąca sesja c51 przejściowo żądała ponownego potwierdzenia i zmieniała wersję identity w trakcie pracy. Po standardowym potwierdzeniu konta komplet odbioru się powiódł. SQL037 nie naprawia ani nie zastępuje mechanizmu odnawiania sesji; nie deklarujemy pełnej stabilności logowania na podstawie tych prób. Samodzielnego signup, nowych kalkulacji Forecast i rzeczywistego429 nie generowano. Ograniczenia/licencja dostawcy oraz niezależne uprawnienia rodziców do15.01.2027 pozostają wiążące. Osobisty odbiór Ownera nie jest deklarowany.

Nie powtarzano kontrolowanego Source/main CI po dodatniej kwalifikacji. Ponowiono tylko zależny verifier po pojawieniu się natywnego dowodu. Jedna produktowa poprawka, jeden rekord dopuszczenia, jedno factual closeout; brak nowego deploymentu runtime, Codespace lub usługi. Koszt nowych zasobów infrastruktury: 0 USD; nie jest to odczyt rozliczenia CI. Niezależne prace i poprawki onboardingu zachowane.

## C03 — trwały kontrakt produktowy Benchmark Findera

| Pole | Stan projektu z 04.12.2026 |
|---|---|
| Karta / zaakceptowana rewizja | [v1.2-draft.2 / 055d5fd04d2b908a45651c4a5874603e6b8bbcb2](https://github.com/profitia/SG-dev/blob/055d5fd04d2b908a45651c4a5874603e6b8bbcb2/Canon/proposals/bsdc/SG2/BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY.md#c03--trwały-kontrakt-produktowy-benchmark-findera) · OWNER_ACCEPTED DESIGN & ROADMAP · BSDC v1.3 |
| initiativeId / profil / Owner | `BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY` / SG2 / Owner produktu SpendGuru |
| Authority / ścieżka | `profitia/SG-dev/main` / `Canon/proposals/bsdc/SG2/BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY.md` |
| Poprzednia zweryfikowana rewizja | v1.2-draft.1 · `1b841352afb61c7429f8de7135bf921b9c65f51a` · [PR #1486](https://github.com/profitia/SG-dev/pull/1486) |
| Środowisko i mandat | SG2 Development · warunkowe GO C03/E2 FULL AUTOPILOT · `SG2-FINDER-C03-E2-FUNCTIONAL-RECOVERY-20261204` · mandat na T01–T04 w granicach właściwych dopuszczeń |
| Akceptacja projektu i roadmapy | ACCEPTED 04.12.2026 · [v1.2-draft.2 / 055d5fd04d2b908a45651c4a5874603e6b8bbcb2](https://github.com/profitia/SG-dev/blob/055d5fd04d2b908a45651c4a5874603e6b8bbcb2/Canon/proposals/bsdc/SG2/BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY.md#c03--trwały-kontrakt-produktowy-benchmark-findera) · [PR #1487](https://github.com/profitia/SG-dev/pull/1487) · mandaty wykonawcze zapisano odrębnymi decyzjami |
| BUSINESS_OUTCOME / formalny closeout / AS_BUILT_STATUS | C03 DO_POTWIERDZENIA / NIE_ROZPOCZĘTY / PLANNED · w tej samej [ścieżce AS-BUILT](BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY-AS-BUILT.md) |
| Ostatni AS-BUILT | [v1.1, C02, 04.12, dokładna rewizja 62a86d21](https://github.com/profitia/SG-dev/blob/62a86d21dc3f28a7aae9d696983495484a7f051b/Canon/proposals/bsdc/SG2/BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY-AS-BUILT.md) · [v1.0, freeze C01](https://github.com/profitia/SG-dev/blob/fc197937693ba0caccb06f626a875bd9c823c9ac/Canon/proposals/bsdc/SG2/BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY-AS-BUILT.md) |
| Workspace / odtworzenie | Stałe środowisko projektu [SG2-FINDER](https://github.com/codespaces/potential-space-succotash-x5jj67ggxg57fp5x9), profil SG2 Development, checkout `/workspaces/SG-dev`, dowody obok checkoutu. Kwalifikacje E1 i początkowe E2 wykonano lokalnie w izolacji. Odtworzenie według [runbooka](../../../runbooks/parallel-development-workspaces-v1.md). |
| Prywatne Preview | SG2-FINDER · prywatny port runtime `3001` oczekuje na uruchomienie. Odczyt Development wykazał 0 aktywnych rejestracji dokładnego originu. Zależności PMOS i SG Runtime są zainstalowane w Codespace. Odczyt przypiętych pakietów npm oraz kompilacja TypeScript przeszły. Wiązania środowiskowe pozostają otwarte. |
| Ciągłość | §6.6 · proponowane `BSDC-20261204-SG2-BENCHMARK-FINDER` stanowi referencję dyspozycji Ownera. C01 i C02 zajęte. Trzy żądane etapy E1–E3 otrzymują identyfikatory C03/E1–E3. |

**Decyzja Ownera C03-F3 — 04.12.2026.** Akceptacja projektu i pełnej roadmapy END-TO-END dla SG2 Development na [v1.2-draft.2 / 055d5fd04d2b908a45651c4a5874603e6b8bbcb2](https://github.com/profitia/SG-dev/blob/055d5fd04d2b908a45651c4a5874603e6b8bbcb2/Canon/proposals/bsdc/SG2/BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY.md#c03--trwały-kontrakt-produktowy-benchmark-findera), blob Karty `9c9d8341c6a3f7e0641541a778fef2b741b88a9c`. Obejmuje BF-01–BF-23, DEC-01/02, katalog C03-FN, Performance by Design, Business DoD, zachowanie podczas awarii dostawcy oraz deterministyczne dowody dopisywania i korekty. Niezmienna rewizja Git stanowi freeze projektu. Publikacja wyników etapu aktualizuje rejestr.

**Decyzja Ownera C03-GO-E1 — 04.12.2026.** Odrębny mandat C03/E1 Canonical Baseline & Regression Qualification w Full Autopilot dla T01–T04. Środowisko SG2 Development. Autoryzowane odczyty, kwalifikacja i kontrolowane próby, zapis decyzji i dowodów. Operacje chronione zachowują własne dopuszczenia. STOP przed C03/E2. Rejestracja PMOS `cmx9bklwe00006tt7fdih7epw`.

**Decyzja Ownera C03-GO-E2 — 04.12.2026.** Warunkowe uruchomienie C03/E2 T01–T04 w Full Autopilot na podstawie §6.3a pkt 5. Owner świadomie kontynuuje po częściowym E1. Historyczny wynik i wszystkie otwarte kryteria zachowuje [checkpoint E1](https://github.com/profitia/SG-dev/pull/1488) na rewizji `fae62abb436a4e016e82c7c28aacb419ed79e775`. Odrębne dopuszczenia Source, danych, tożsamości i infrastruktury pozostają wymagane. STOP przed C03/E3.

**Dyspozycja Ownera C03-WORKSPACE — 04.12.2026.** [SG2-FINDER](https://github.com/codespaces/potential-space-succotash-x5jj67ggxg57fp5x9) jest stałym, wyłącznym środowiskiem developmentu, testowania i odbioru Benchmark Findera w C03/E2 i dalszych cyklach. Uzupełnia bieżący mandat E2. Projekt używa istniejącego profilu SG2 i jego portów.

### C03.1 Potrzeba, zakres i stan rzeczywisty

Osoba uprawniona do Findera ma móc znaleźć dopuszczony benchmark, wybrać kandydata i użyć aktualnych, rzeczywistych danych liczbowych do oceny rynku. Wyszukiwanie, tryb podstawowy i zaawansowany, kryteria, kandydaci, metadane, kontekst, wybór, zakresy, wykres, liczby i kwalifikacja pozostają powierzchnią produktową. Celem delty jest domknięcie ścieżki liczb od pierwszego otwarcia aż po trwałe aktualizacje. Zakres nowych zmian obejmuje brakujące zachowania, komunikaty o historii i testy kontraktu. UI pozostaje związane z [istniejącym kanonem MagicPath](https://www.magicpath.ai/files/460628300646219776); kwalifikacja dotkniętych stanów w E2. C03 obejmuje Development. Odrębne decyzje i ownership Forecasts, PCI, ZSRIR, innych konsumentów, Staging i Production pozostają we właściwych kartach.

Powiązane kontrakty:

- [ZSRIR](BSDC-20261122-ZSRIR-BENCHMARK-FINDER.md) zachowuje własną tożsamość wielodostawczą, rolę Market Data, pochodzenie, częstotliwość i zasady oficjalnych danych. Integracja wybiera istniejący adapter po tożsamości dostawcy. Polityka Macrobond ma zakres Macrobond.
- [PCI](BSDC-20261201-SG2-PRICE-CHANGE-INDEX.md), [BQL](../../../v1.0-benchmark-qualification-layer-business-and-architecture-canon.md) i [PCI Methodology](../../../v1.0-pci-smart-preparation-and-reference-methodology-business-and-architecture-canon.md) pozostają źródłami kwalifikacji znaczenia ekonomicznego i gotowości właściwej dla modelu. Metadane, dostęp do liczb i gotowość modelu są niezależnymi stanami. Odczyt historii pozostaje dostępny uprawnionemu użytkownikowi niezależnie od przydatności do PCI.
- [Precomputed Forecasts](BSDC-20261123-SG2-PRECOMPUTED-FORECASTS.md) zachowuje własne przygotowane odczyty i tożsamości portfela. Wybór serii aktualizuje tylko historię rynku właściwej tożsamości. Forecasts sam zarządza aktualnością przygotowanych prognoz, harmonogramem i dowodami. [PR #1442](https://github.com/profitia/SG-dev/pull/1442) pozostaje pracą Forecasts.
- [Market History Ingestion](../../../../apps/sg-runtime/docs/market-history-ingestion.md) opisuje mechanizm i jego pierwotny stan kandydata. [Odebrana instalacja i realne readbacki WTI/Brent z 02.11](https://github.com/profitia/project-history-repository/blob/36aee8dd5406d5df73b08fb727437fc91583078b/history/2026/11/02/2026-11-02-11-47-14Z__sg2-sg2-market-history-controlled-release-20261102/handoff.md) potwierdzają historyczną gotowość. Aktualna gotowość zwykłej roli, bindingów i uprawnienie nowego konsumenta wymagają odrębnej kwalifikacji.

#### Dowód FAIL i chronologia

| Dowód | Ustalenie i granica |
|---|---|
| Mechanizm sprzed native | [Resolver sprzed PR #455](https://github.com/profitia/SG-dev/blob/97b746804558b314b945d2fbc31898b2f1e75626/apps/sg-runtime/lib/benchmark/service.ts#L71-L72) uruchamiał read-through. Pakiet z 13.08 wskazuje rzeczywisty zimny przypadek `uscaes0301`, 10 576 zapisanych obserwacji. [Historyczny cache](https://github.com/profitia/SG-dev/blob/c51a89d8619a9d61105c9d1aa8b54644fe390d0a/apps/sg-runtime/lib/market-data/service.ts#L517-L540) pozwalał pominąć dostawcę przy świeżym pełnym pokryciu. BF-06 jest wymaganiem docelowym, odrębnym od dawnych gwarancji. |
| Zmiana źródła | [PR #455](https://github.com/profitia/SG-dev/pull/455) scalony 17.10 o 21:38:44 UTC. Preview `f9daf7d2c51a70352b2c5054c4717bfb832521d6`, analytics `8eeccfcd32ed7b3c9b7b53429a7deee512d4e810`. [Oryginalny zapis](../../../evidence/2026-10-17-sg2-stored-market-preview.md) opisuje native opt-in z domyślną flagą OFF i istniejący tryb legacy. [Odczyt 20.10](../../../evidence/2026-10-20-e1-development-release-readiness.md) potwierdził obecność roli i schematu Market Read, co dowodzi przygotowania źródła. |
| Aktywacja na Development | **Pierwsza aktywacja NOT_ESTABLISHED.** Najwcześniejszy zweryfikowany dowód działania analytics stored-only to chroniony odczyt HTTP 200 na Development 03.11 o 04:38:39 UTC, 260 zapisanych punktów, bez akwizycji, na artefakcie `b4023cb02e10fc7045f8b2bc173224ae3da3cb5a` / `dep-dbkftnfb9u1s73bvjrj0`. [Dowód PHR i konfiguracja](https://github.com/profitia/project-history-repository/blob/36aee8dd5406d5df73b08fb727437fc91583078b/history/2026/11/03/2026-11-03-04-50-33Z__sg2-sg2-finder-forecast-live-verification/handoff.md). Kod tego artefaktu wiąże oba endpointy z tym samym readerem. Pozytywny odczyt runtime potwierdzono wówczas dla analytics. Przejrzana historia usługi Render wskazuje ostatni wcześniejszy artefakt z trasą legacy: [deploy 19.10, `c55c5510`](https://dashboard.render.com/web/srv-dapa3tid0e5s73f8bc5g/deploys/dep-dbaqkap42hec73cbocig), zakończony o 05:27:56.351 UTC, oraz pierwszy deploy obejmujący oba warianty stored-only: [20.10, `05a7d705`](https://dashboard.render.com/web/srv-dapa3tid0e5s73f8bc5g/deploys/dep-dbbkajrrjlhs73ei6q0g), zakończony o 10:43:29.794 UTC. Ten kod wymaga aktywnej flagi. Dla analytics przedział pierwszej możliwej aktywacji na tej usłudze to 20.10 10:43:29.794 – 03.11 04:38:39 UTC. Render potwierdza zakończony rollout `dep-dc7ipntg1s2s73e3vsg0` z SHA `c51a89d8` 01.12 o 20:27:05.469 UTC oraz odbiór UI tego samego wieczoru. Kolejny deploy tego samego SHA `dep-dc88umh5efls73diovhg` wszedł live 02.12 o 21:37:18.313 UTC. Są to dowody wdrożeń wersji z kodem stored-only. Do ustalenia pierwszego przełączenia potrzebny jest wspólny dowód właściwego artefaktu, aktywnych flag/bindingów oraz chronionej trasy na historycznym deployu. Brak dokładnego czasu aktywacji pozostaje luką historyczną. Potwierdzony mechanizm regresji jest wystarczającą podstawą kwalifikacji naprawy. C03/E1-T01 wykorzystuje udokumentowany przedział i odświeża tylko dowód obecnego zachowania, jeśli zmieniły się wejścia. Dodatkowy ślad historyczny dołączyć, gdy jest już dostępny. |
| Obecny przepływ | [Kompozycja c51](https://github.com/profitia/SG-dev/blob/c51a89d8619a9d61105c9d1aa8b54644fe390d0a/apps/sg-runtime/lib/platform/private-runtime.ts#L236-L249) wstrzykuje do preview i analytics `createStoredMarketHistoryReader`; właściwy kod odpowiada odczytanemu main. [Stored Reader](https://github.com/profitia/SG-dev/blob/c51a89d8619a9d61105c9d1aa8b54644fe390d0a/apps/sg-runtime/lib/market-data/stored-read.ts) realizuje READ ONLY oraz `STORED_HISTORY_NOT_AVAILABLE` przy braku obserwacji. [Frontend](https://github.com/profitia/SG-dev/blob/c51a89d8619a9d61105c9d1aa8b54644fe390d0a/apps/sg-runtime/components/benchmark-finder/benchmark-finder-client.tsx#L1815-L1824) może pominąć ponowne preview dla stanu ready; pamięta także negatywną eligibility. Wyboru kandydata z Writerem nic dziś nie łączy. |
| Reprodukcja 04.12 | Wyszukiwanie `Gray and Ductile Iron Castings` zwróciło cztery rzeczywiste pozycje, w tym `bls_wpu101504`. O 14:52:21 UTC zwykła rola odczytu stwierdziła 0 serii i 0 obserwacji dla czterech kandydatów przy aktualnej instalacji. Kontrolna copper miała 10 130 obserwacji. Audyt zawiera dopuszczoną intencję i niepowodzenie odczytu. Brak danych liczbowych wykluczył wykres tej serii, choć metadane pozwalały ją zakwalifikować w PCI. Licencjonowana dostępność wartości BLS u dostawcy pozostaje do sprawdzenia. SQL037 dotyczy delegacji Discovery i nie zmienia tego toru historii. |
| Materiał do reuse | Istniejący pakiet `finder-missing-history-diagnosis-20261204`, PMOS `SG2-FINDER-MISSING-ANALYTICS-DIAGNOSIS-20261204` / `cmx93dxwj0000qlkr9oy3jaxn`. `diagnosis.json` SHA-256 `a7dbb1342869509578ace74f1cafea8e13ea1fde4129d10766b344e124865b29`. `historical-recovery/reconstruction.json` SHA-256 `f80b59667b45ff8e5ac1bff7590f9c2008c9d80deb34905823d8c02febdd682c` oraz 20 odzyskanych plików: sierpniowe źródło, SG2 sprzed native, bieżące native i istniejący Writer. Reuse manifestów i korelacji podczas kwalifikacji. Źródłowy audyt ma odrębny status PMOS REGISTERED, finalny closeout nie został wykonany. |

### C03.2 Decyzje Ownera i kontrakt biznesowy

**DEC-01 — Access by Presence.** Autoryzowany dostęp do modułu i bieżący kontekst organizacji uprawniają do całej standardowej pracy w Finderze. Dotyczy wyszukiwania, kandydatów, metadanych i kontekstu, wyboru, pełnej historii, zapisu, ponownego otwarcia, odświeżenia, wykresu i liczb. W tych operacjach użytkownik nie ma dodatkowej weryfikacji tożsamości E1, ponownego potwierdzenia ani niezależnego wygasającego uprawnienia operacyjnego. Logowanie, aktualna autoryzacja modułu, odwołanie, izolacja użytkownik–organizacja i audyt zachowują moc. Serwer wiąże każdą operację z autoryzowaną sesją i zakresem. Dostęp do standardowych operacji dziedziczy cykl życia autoryzacji modułu. Automatyczne odnawianie historycznych indywidualnych grantów nie spełnia DEC-01, jeśli pozostawia niezależny cykl życia uprawnień użytkownika. Poświadczenia i lease serwisu mają własne, automatycznie utrzymywane mechanizmy techniczne. Bieżące kontrakty E1 stosują odrębne dopuszczenia operacji i czasy ważności, a C02 automatyzuje grant delegacji. C03/E1-T03 ma uzgodnić z ARCHITECTURE/GSL oraz Identity trwały kontrakt producenta i minimalizację redundantnych wywołań Clerk, Identity i E1. Ponowne użycie zweryfikowanego kontekstu ograniczyć do granic dopuszczonych przez aktywną architekturę, z aktualnym uprawnieniem, odwołaniem, audytem i izolacją na właściwej granicy. Wymaga ono przyjęcia przez właściwych ownerów przed adopcją w E2. Obecne zabezpieczenia stosować do czasu przyjęcia i zakwalifikowania następcy.

**DEC-02 — Permanent UNMETERED Macrobond Access.** Każdy uprawniony obecny i przyszły użytkownik oraz każda uprawniona organizacja korzysta z całej ścieżki Macrobond w Finderze permanentnie UNMETERED. Polityka obejmuje Discovery, metadane, pełną akwizycję, zapis, ponowne otwarcie i odświeżenie. Liczniki służą wyłącznie audytowi, analityce i telemetrii. Brak budżetów na użytkownika/organizację/operację, historycznych progów i pul dobowych, tygodniowych, miesięcznych i rocznych, biznesowego expiry, ręcznych odnowień przez Ownera i dodatkowych zgód Ownera na standardowe wykonanie. Dopuszczone poświadczenia, bindingi, lease serwisowe i licencja zachowują cykl techniczny, odwołanie i audyt. Odnowienie i rotacja mają się odbywać automatycznie w granicach dopuszczonego kontraktu. Ograniczenia i licencja dostawcy, obsługa 429/Retry-After i kontrola współbieżności stanowią techniczne warunki pracy, bez przeliczania ich na pule biznesowe. Wygaśnięcie niezależnych historycznych praw odnotowanych w C02 wymaga kwalifikacji trwałego modelu, nawet gdy istniejące liczniki nadal wykazują tryb UNMETERED.

Owner przyjął kontrakt C03 w zamrożonej rewizji, w tym BF-11/BF-12 i opisane zachowanie podczas awarii. BF-16–BF-23 i aktualizacja BF-13 wynikają z decyzji DEC-01/02.

| ID | Zachowanie biznesowe |
|---|---|
| BF-01 | Wyszukiwanie wszystkich dopuszczonych benchmarków z zachowaniem istniejących trybów i kryteriów. |
| BF-02 | Rzeczywiści kandydaci, metadane i kontekst z poprawną tożsamością serii, jednostką i częstotliwością. |
| BF-03 | Każde otwarcie kandydata Macrobond automatycznie uruchamia autoryzowany cykl historii. |
| BF-04 | Pierwsze otwarcie pobiera pełną dopuszczoną historię dostępną u dostawcy. Zakres wykresu wpływa na projekcję. |
| BF-05 | Historia, tożsamość, stan świeżości, provenance i rewizje utrwalane przez Canonical History Writer. Odczyt po zapisie potwierdza trwały wynik. |
| BF-06 | Każde nowe logiczne otwarcie sprawdza aktualny stan u dostawcy, także w tej samej sesji i przy identycznym zakresie. |
| BF-07 | Nowe obserwacje dopisują się, korekty stosują reguły kanonicznej rewizji. Oryginalne daty nie znikają wskutek niepełnego wyniku dostawcy. |
| BF-08 | Wykres i liczby używają tej samej tożsamości, jednostki, zakresu i wersji potwierdzonych danych. Metryki zachowują istniejącą definicję. Przy dostępie do zapisanej historii jej prezentacja nie czeka na dostawcę. Nowszy potwierdzony zestaw zastępuje oba wyniki automatycznie i spójnie. |
| BF-09 | Cache przyspiesza projekcję i odczyt. Wyłącznie aktualny cykl realizuje wymóg BF-06. |
| BF-10 | BQL i PCI rozpoznają znaczenie i przydatność oddzielnie od pokrycia historii oraz gotowości do obliczeń. |
| BF-11 | Rekomendacja: awaria odbioru, zapisu lub dostawcy zachowuje ostatnią potwierdzoną historię i provenance. |
| BF-12 | Rekomendacja: jawne pobieranie, nieudane odświeżenie, ostatnie potwierdzenie i brak historii. Przy dostępnej autoryzowanej historii od razu pokazać potwierdzony zestaw i stan odświeżania. Ochrona dostępu ma pierwszeństwo przed fallbackiem. |
| BF-13 | Zachować gwarancje serwerowej autoryzacji, E1, Identity, Source, UNMETERED, delegacji, izolacji, odwołania i audytu. Standardowe operacje dziedziczą dostęp modułowy zgodnie z BF-16–BF-23 i przyjętym kontraktem ARCHITECTURE/GSL. Minimalizować redundantne wywołania Clerk, Identity i E1 w granicach tego kontraktu. |
| BF-14 | Operacja generyczna dla dopuszczonych tożsamości serii. BLS, oil, copper i WTI są przykładami kwalifikacyjnymi. |
| BF-15 | Materialne zmiany Findera i jego zależności kwalifikują dotknięte zachowania BF zgodnie z mapą regresji. |
| BF-16 | Bieżący autoryzowany dostęp do modułu wyznacza prawo do całej standardowej funkcjonalności Findera i jego cykl życia. Serwer wiąże operacje z rzeczywistym użytkownikiem i organizacją. |
| BF-17 | Nowy użytkownik i nowa uprawniona organizacja uzyskują dostęp przez zwykły onboarding produktu, bez konfiguracji Findera, dodatkowego cyklu dopuszczeń i indywidualnych limitów. |
| BF-18 | Standardowe działania nie uruchamiają dodatkowej weryfikacji tożsamości użytkownika ani niezależnego wygasania lub odnawiania indywidualnych grantów biznesowych. Redukcja zbędnych odczytów Clerk/Identity/E1 podlega aktualnej autoryzacji i odwołaniu. |
| BF-19 | Discovery, metadane, kontekst, History Ingestion oraz History Refresh działają jawnie i permanentnie w trybie UNMETERED dla wszystkich osób i organizacji z prawem do modułu. |
| BF-20 | Wolumen, historyczne progi i upływ wcześniejszych okien biznesowych nie odmawiają dostępu. Liczniki służą obserwacji, a kontrola techniczna nie tworzy dodatkowej puli biznesowej. |
| BF-21 | Automatyczna ciągłość poświadczeń, lease i bindingów serwisowych działa w granicach zatwierdzonej architektury bez interwencji Ownera dla zwykłej pracy. Zachować 429, backoff i warunki licencji. |
| BF-22 | Dostęp prywatny, aktualna autoryzacja sesji i organizacji, skuteczne odwołanie, sprawdzalna tożsamość usługi i audyt na obowiązujących granicach. Współdzielona historia tylko zgodnie z Source, dane prywatne pozostają w tenant. |
| BF-23 | Kontrakt dostępu modułowego i UNMETERED utrzymuje się po restarcie i redeployu. Kolejne wydania chronią go przez stosowalne dowody regresji, także przy technicznym odnowieniu albo odwołaniu sesji. |

### C03.3 Architektura rekomendowana — REUSE + INTEGRATION

1. **Otwarcie.** Zdarzenie wyboru/ponownego rozwinięcia karty po zamknięciu tworzy logiczny cykl dla dopuszczonej serii i zakresu uprawnionego aktora. Rerender, zmiana zakresu, podwójne żądanie, nakładające się odczyty i retry tego samego cyklu korzystają z jego wyniku. Spóźniona odpowiedź poprzedniego wyboru nie zastępuje nowej karty. Wywołanie realizuje autoryzowana orkiestracja serwerowa z wiązaniem do bieżącej sesji i organizacji. Browser dostarcza intencję, a serwer ustala canonical ID, Source i tożsamość techniczną.
2. **Producent i konsument.** Finder pozostaje konsumentem. Istniejący History Writer prowadzi licencjonowaną akwizycję przez swój zamknięty Source i klienta Macrobond. Wywołanie zapisuje pełne dane, weryfikuje je odrębną zwykłą rolą czytającą, zwraca potwierdzoną wersję/receipt. Stored Market Reader pozostaje READ ONLY na odrębnej roli i bindingu. Preview, eligibility i analytics współdzielą jeden uzgodniony wynik kanoniczny, z kontrolą wersji/digestu przy rozdzielonych odczytach. Zmiana zakresu prezentacji może ponownie czytać tę wersję bez nowej akwizycji. Odczyt świeżych danych następuje po potwierdzonym zapisie. Pierwsza prezentacja autoryzowanej historii już zapisanej jest niezależna czasowo od akwizycji. Odczyty przełączają wykres i metryki na nowszy potwierdzony zestaw automatycznie, również po zakończeniu opóźnionego refreshu. Zmiana wyboru lub odwołanie dostępu zatrzymuje publikację spóźnionego wyniku. Własność globalnej licencjonowanej historii i prywatnego kontekstu są rozdzielone.
3. **Trwałość.** Wykorzystać `refresh(seriesId, runId)`, atomowy `apply_history`, istniejące obserwacje, provenance i rewizje. Trwały klucz cyklu i potwierdzony receipt zapewniają bezpieczny replay dla identycznego wejścia. Rozdzielić cykle użytkowników oraz koordynować zapis po kanonicznym ID między instancjami, tak by starsza odpowiedź nie nadpisała nowszego obrazu. Kolejne świadome otwarcie wykonuje samodzielny check. Deduplikacja wewnątrz cyklu jest dopuszczona, a jednoczesne niezależne otwarcia zachowują własny audyt i potwierdzają świeżość zgodnie z BF-06. Zweryfikować istniejące blokady, atomowość, zamknięcie audytu i obsługę wyniku niejednoznacznego przed retry. [Writer w bazie recenzji](https://github.com/profitia/SG-dev/blob/1b841352afb61c7429f8de7135bf921b9c65f51a/apps/sg-runtime/lib/market-data/history-ingestion.ts#L27-L42) łączy lokalne `busy` z walidacją i może zwrócić `CONFIGURATION_UNAVAILABLE` zarówno przy tej samej, jak i innej serii w jednej instancji. [`apply_history`](../../../../apps/sg-runtime/prisma-market-data/private-write/003-market-history.sql) serializuje zapisy po serii, a niezależny readback porównuje aktualny stan z digestem konkretnego receiptu. Nowszy prawidłowy commit przed tym odczytem może dać pozorny mismatch starszego cyklu. Sama kolejność uzyskania blokady zapisu nie dowodzi kolejności świeżości odpowiedzi dostawcy. To hipotezy do rozliczenia w C03/E1-T02 na macierzy wielu użytkowników, organizacji i instancji, tej samej oraz różnych serii. Rozróżnić prawidłowo zastąpiony receipt od integralności błędnego odczytu. Metodę rozstrzyga wykonawca w ramach jednego istniejącego Writera. Ponowienie po niepewnym wykonaniu zaczyna się od readbacku statusu, a nie od ponownego zapisu.
4. **Fallback do akceptacji.** Po potwierdzonym błędzie/429 wyświetlić ostatni prawidłowy zestaw z tym samym statusem dla wykresu i metryk. Rozróżnić czas ostatniego udanego sprawdzenia od daty ostatniej obserwacji. Jeżeli historia nigdy skutecznie się nie zapisała i brak poprzedniej wersji, komunikat wskazuje brak liczb i możliwość ponowienia. Prawdziwe zero pozostaje zerem, null pozostaje brakiem obserwacji, a publikacja nowszych danych pojawia się po ich readbacku. Fail-closed przy utracie uprawnienia. 429 stosuje uzgodniony backoff, błędna odpowiedź nie zmienia historii, utrata sesji nie udostępnia danych z pamięci. Kwalifikacja obejmuje stany UI, istniejące techniczne granice transportu i warunki licencyjne fallbacku. Podczas odświeżania należy pokazać autoryzowaną, dostępną poprzednią wersję z jawnym statusem aktualizacji. Świeższa wersja po potwierdzonym zapisie i readback pojawia się bez dodatkowej czynności użytkownika.
5. **Kwalifikacja techniczna.** Sprawdzić usługę i rzeczywisty SHA, konfigurację i flagi, Branch/DB i oddzielne ograniczone role, digest instalacji i ACL, Source/provider/lease per Discovery i History, decyzje/obsługę żądań w Root, trwały stan cyklu, limity transportu i zakres licencji. Znane ograniczenia kandydata Writera obejmują 8 MiB i 100 000 obserwacji. Potwierdzić bieżącą stosowalność. Dla historii przekraczającej techniczną granicę zakwalifikować dopuszczone stronicowanie/transport lub wykazać jawny brak spełnienia BF-04. Truncation jako PASS jest wykluczone. Na etapach stosować istniejące decyzje Ownera i udokumentowane prawa licencyjne. Weryfikacja obejmuje stosowalność do wybranej serii i operacji. Nowy proces licencyjny jest potrzebny wyłącznie w razie udokumentowanego konfliktu zakresu praw.
6. **Koszt i odzyskanie.** Reuse istniejących usług, DB, ról, klienta, readbacku, Sentry/Source telemetry i prywatnego workspace. Brak planowanego zakupu lub nowej infrastruktury. Sprawdzić pojemność i koszt rzeczywistych źródeł przed obciążeniem. Planowanie orientacyjne po dostępności dowodów i współpracy ownerów: E1 pół–jeden dzień pracy, E2 2–4 dni, E3 jeden–dwa dni przy gotowej ścieżce wydania. Osobno odnotować oczekiwanie na kwalifikację architektoniczną, licencję i rzeczywistą publikację/korektę dla testu. Odzyskanie używa LKG i wyłączenia nowego związania orkiestracji we właściwej procedurze, z zachowaniem historii, rewizji i audytu, z readbackiem. Historyczny read-through z bezpośrednim klientem i uprzywilejowany zapis są poza rozwiązaniem.

```text
Canon/proposals/bsdc/SG2/
  BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY.md       SG2, routing GSL
  BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY-AS-BUILT.md  przyszły freeze, SG2/GSL
apps/sg-runtime/                                    SG2, istniejące ścieżki konsumenta
  components/benchmark-finder/benchmark-finder-client.tsx  zdarzenie otwarcia i stan
  lib/benchmark/{service,preview-handlers,analytics-eligibility-handlers}.ts
  lib/platform/private-runtime.ts                  kompozycja E1 i Source
  lib/market-data/{stored-read,history-runtime,history-ingestion,history-source}.ts
  scripts/run-market-data-hydration.ts              istniejący klient Writer
  prisma-market-data/private-read/                 istniejące granice SQL
  tests/                                           celowana kwalifikacja w istniejącym CI
packages/platform-contracts/                        ARCHITECTURE, producent E1/Source
  migrations/access/                               aktualne polityki i delegacje
Canon/registries/                                  GSL, kontrakty/routing
```

Publikacja DESIGN obejmuje jedną Kartę na `SG2-BASE-019`, owner ścieżki Governance Source Layer, profil SG2, ALIGNED. Pozostałe pozycje to mapa zależności i możliwych zmian. Gdy E1 ustali konkretne zmieniane pliki i skutki, dopuszczenia Source, Code Routing, GSL i ewentualny G1 mają wynikać z aktualnego ownership. Wstępny wpływ implementacji R3/R4 ze względu na dostęp, Source i trwałe dane. Publikacja chronionego dokumentu podlega zwykłym kontrolom governance. Wąski tryb R1 i automatyczny merge nie są założeniem. Oddzielnie kwalifikować pełną deltę wydania od LKG.

#### Performance by Design

| Miara | Początek i koniec pomiaru |
|---|---|
| Wyszukiwanie | Od zatwierdzenia zapytania do pierwszej widocznej użytecznej karty albo poprawnego stanu pustego. Osobno simple, advanced i exact. |
| Pierwsze otwarcie | Od otwarcia do czytelnego wykresu i metryk. Zestawić osobno serię cold bez historii oraz pierwsze otwarcie z istniejącą historią. |
| Ponowne otwarcie | Od ponownego otwarcia do renderu ostatniej potwierdzonej historii i stanu odświeżania. Próba z kontrolowanym opóźnieniem pokazuje, że render następuje jeszcze przed zakończeniem akwizycji. |
| Pełne odświeżenie | Od inicjacji cyklu do potwierdzonego odczytu po zapisie i automatycznego renderu wspólnej wersji, także przy wyniku bez zmian. Wydzielić czas Source, zapisu i readback. |

W C03/E1-T04 zestawić aktualny punkt odniesienia z istniejącymi pomiarami `BENCHMARK_SEARCH_UI_PERF`, `METADATA_PERF`, dostępną telemetrią Source/Writera i ważnymi śladami odbioru. Pojedynczy startup check z C01 nie stanowi baseline czasu wyszukiwania. Dla każdej miary raportować P50/P95, liczbę i typ prób, SHA/środowisko, profil ruchu, warunki cache i dostawcy, błędy oraz brak porównywalnego baseline, jeśli występuje. Zliczać też wywołania Clerk/Identity/E1 i porównywać wyłącznie dla zgodnych granic bezpieczeństwa. E2 porównuje dostępne punkty odniesienia z prywatnym Preview, E3 z kwalifikowanym Development. Powtórzyć tylko pomiary dotknięte materialną zmianą. Zmierzona regresja ponad rozrzut porównywalnych prób wymaga wyjaśnienia i kwalifikacji wpływu przed odbiorem. Zachować istniejące bariery techniczne bez narzucania arbitralnych SLA, pul lub liczników blokujących pracę.

### C03.4 Checklista BSDC v1.3 — 29 kryteriów

Historyczne statusy A–F C01 pozostają zapisane powyżej. Tabela pokazuje stosowalność do delty C03 i dokumentuje ponowną ocenę miejsc, w których zmieniły się wejścia.

| ID | Status DESIGN | Podstawa i pozostałe ustalenie |
|---|---|---|
| A1 | USTALONE | Rzeczywisty użytkownik znajduje BLS, ale nie otrzymuje historii, wykresu ani metryk. |
| A2 | USTALONE | Owner SG2, wszyscy obecni i przyszli użytkownicy i organizacje uprawnione do Findera. |
| A3 | USTALONE | BF-01–23, mierzalny kontrakt i C03-FINAL-01–12 określają rezultat. |
| A4 | USTALONE | Domknięcie istniejącego procesu, bez rozbudowy zakresu biznesowego. |
| B1 | USTALONE | C01/C02, sąsiednie karty, BQL, kod Writera i aktywne zachowania API/UI zmapowane na dowody. |
| B2 | USTALONE | FAIL BLS i obecna przyczyna potwierdzone. Pierwsza aktywacja zachowana jako luka historyczna. Aktualne bindingi i konkurujące zapisy wymagają kwalifikacji. |
| B3 | USTALONE | Reuse/extension istniejącej orkiestracji i integracja Writera. Nowy klient, infrastruktura i rollback native zwiększałyby powierzchnię, koszty i ryzyko. |
| B4 | REKOMENDACJA | Minimalna adopcja Writera i wspólnej granicy autoryzacji modułu. |
| C1 | USTALONE | Search → kandydat → autoryzowana historia z jawnym refreshem → Source/Writer/readback → automatyczny wspólny render. Cold pobiera pełną historię. |
| C2 | REKOMENDACJA | Pełna historia, korekty, retry, concurrency, 429, brak historii, odwołanie i fallback BF-11/12. |
| C3 | USTALONE | Istniejący Finder; dalsze cykle w PDR. Odrębne ownership i roadmapy konsumentów. |
| C4 | CZĘŚCIOWE | Zachowanie istniejącego UX i wzorca MagicPath. Dotknięte stany loading/stale/empty, klawiatura i responsywność w E2. |
| C5 | USTALONE | Realny cold BLS i live refresh Macrobond, kontrolowane dopisywanie/korekty oraz katalog zachowań i wydajność. |
| D1 | USTALONE | SG2 Finder/Market Data, ARCHITECTURE E1/Source, GSL routing, Identity/Platform właściciele obowiązujących kontraktów. |
| D2 | CZĘŚCIOWE | PDR ALIGNED SG2-BASE-019; zakres źródła i ścieżki producenta doprecyzuje E1. |
| D3 | USTALONE | Drzewo istniejących ścieżek i warunek dokładnego routingu przy zmianie. |
| D4 | CZĘŚCIOWE | Granice konsumenta/Writera/Readera ustalone. Macierz współbieżności, kolejność świeżości i correctness receiptów do kwalifikacji. |
| D5 | CZĘŚCIOWE | Dostęp modułowy jest decyzją Ownera. ARCHITECTURE/GSL kwalifikuje systemową adopcję i oszczędność wywołań bez osłabienia granic. |
| D6 | CZĘŚCIOWE | Development, preferowane istniejące Codespace i prywatne Preview, bieżące prawa i monitoring. Pomiar P50/P95, drift bindingów i stosowalność dowodów w roadmapie. |
| E1 | USTALONE | Trzy etapy z kompletnymi rezultatami. |
| E2 | USTALONE | Każdy etap ma cel, komponenty, scenariusze i dowody. |
| E3 | USTALONE | Ownerzy i wymagane zależności/mandaty w roadmapie. |
| E4 | USTALONE | Business DoD, kontrolowane próby dopisywania i korekt, realny BLS/live refresh, macierz concurrency i porównanie P50/P95 w istniejącym CI. |
| E5 | USTALONE | Estymaty po gotowości, warunki kosztowe, krytyczne zależności. |
| E6 | USTALONE | Roadmapa, taski, dowody, rejestr, STOP, przyszły FINAL-AS-BUILT i handoff w tej Karcie. |
| F1 | USTALONE | DEC-01/02, zakres recenzji, fakty, nierozstrzygnięte kwestie systemowe i granice dowodów. |
| F2 | CZĘŚCIOWE | Routing dokumentu zweryfikowany; zgodność docelowego E1 i dotkniętych stanów UX wymaga uzgodnienia/kwalifikacji. |
| F3 | ZAAKCEPTOWANO | Owner zaakceptował pełny projekt i roadmapę 04.12.2026 na [v1.2-draft.2 / 055d5fd04d2b908a45651c4a5874603e6b8bbcb2](https://github.com/profitia/SG-dev/blob/055d5fd04d2b908a45651c4a5874603e6b8bbcb2/Canon/proposals/bsdc/SG2/BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY.md#c03--trwały-kontrakt-produktowy-benchmark-findera). Decyzja o uruchomieniu E1 zapisana odrębnie. |
| F4 | USTALONE | Konkretny handoff C03/E1, zadania, rejestr, reguły i braki poniżej. |

### C03.5 Roadmapa, etapy i taski

**C03/E1 — Canonical Baseline & Regression Qualification.** Owner wykonawczy SG2, przy współpracy ARCHITECTURE/GSL, Identity, Source i Market Data. W osobno zleconym E1 użyć całości ważnych dowodów i dołożyć tylko brakujące odczyty/kwalifikację. Wynik etapu obejmuje przypięty baseline live/kodu, stosowalny dowód FAIL, gotowość Writera z macierzą współbieżności, potwierdzony zakres już zaakceptowanych praw dla E2, podejście do baseline P50/P95, formę adopcji DEC-01/02 oraz pozostałe niewiadome. Pierwszy historyczny timestamp aktywacji pozostaje informacją pomocniczą i nie warunkuje przejścia etapu.

| Task | Owner | Zależność | DoD i dowód |
|---|---|---|---|
| C03/E1-T01 | SG2 / release operator | mandat E1, istniejący pakiet | Użyć zapisanej chronologii, FAIL BLS, dowodów Render i odczytanego mechanizmu. Sprawdzić stosowalność na aktualnym SHA i rozliczyć wyłącznie zmienione wejścia. Przypiąć dowód i jednoznacznie oznaczyć lukę historycznej daty jako nieblokującą. |
| C03/E1-T02 | SG2 Market Data / Source | mandat E1, równolegle T01/T03 | Potwierdzić bindingi, zwykłe role, receipty, UNMETERED, rotację i stosowalność istniejących praw do BLS/live refresh. Zakwalifikować `busy`, per-series lock, kolejność świeżości i readback: wielu użytkowników, organizacji oraz instancji, ta sama i różne serie, opóźniona stara odpowiedź, nowszy commit przed odczytem starszego receiptu i replay. Dowód kod/SQL, obowiązujące testy i konkretne braki. Próby tylko dla niepokrytej delty i właściwego mandatu. |
| C03/E1-T03 | ARCHITECTURE, GSL, Identity i SG2 | mandat E1, równolegle T01/T02 | Zmapować obecne dopuszczenia i wywołania Clerk/Identity/E1. Uzgodnić trwały kontrakt producenta, w którym wszystkie standardowe operacje wynikają z aktualnego dostępu modułowego. Określić zakres ponownego użycia kontekstu, skuteczne odwołanie, izolację, audyt oraz automatyczne odnowienie technicznych lease i poświadczeń. Kontrola dokładnej delty przez właściwych ownerów. |
| C03/E1-T04 | SG2 + Market Data | T01–T03; etapowy STOP po rozliczeniu | Zamknąć definicję cyklu, projekcji, błędu i kwalifikacji. Przypiąć stosowalne FAIL, porównywalny baseline lub jawną lukę P50/P95, zakres dowodów, kontrakt konsumenta, klasę ryzyka, potrzebne dopuszczenia i zależności E2. |

**C03/E2 — End-to-End Functional Recovery.** Owner SG2, wdrożenie producenta przez właściwy profil tylko w osobno dopuszczonym zakresie. Wejście po rozliczeniu E1, własnym mandacie E2 i stosowalnej decyzji ARCH/GSL. Wynik etapu to rzeczywisty prywatny Preview z działającą ścieżką od wyboru po kanoniczny readback, z pozytywnymi i negatywnymi dowodami. Jeżeli brak dopuszczenia blokuje część dostępu, postęp niezależny rozliczyć częściowo i pozostawić odpowiednie kryterium otwarte.

| Task | Owner | Zależność | DoD i dowód |
|---|---|---|---|
| C03/E2-T01 | SG2/Market Data, Source | E1-T02/T04, mandat E2 i dokładne Source | Włączyć autoryzowaną orkiestrację przez istniejący Writer. Pełny zakres, trwały cycle ID, atomowa korekta, dopisywanie, readback i współbieżność według C03-FINAL-03–05. Próby opóźnień i nowszych commitów, dowody receiptów, idempotencji i niezmienionej izolacji. |
| C03/E2-T02 | ARCHITECTURE, GSL/Identity, SG2 konsument | E1-T03, wymagane dopuszczenia; może postępować obok T01 | Adopcja BF-13/16–23. Dowieść, że dostęp modułowy wystarcza bez niezależnego cyklu grantów biznesowych użytkownika. Nowy użytkownik i organizacja, UNMETERED, automatyczna ciągłość techniczna, odwołanie także w trakcie refreshu, izolacja, audyt i porównanie uniknionych wywołań Clerk/Identity/E1. |
| C03/E2-T03 | SG2 Finder | kontrakt E2-T01, odbiór po T01/T02 | Jeden cykl przy otwarciu, autoryzowany warm render przed zakończeniem akwizycji i automatyczna wspólna aktualizacja wykresu/liczb po readback. Pełna historia cold, poprawna zmiana zakresu, stany fallbacku i porównanie P50/P95 na prywatnym Preview. |
| C03/E2-T04 | SG2 QA i operator Preview | T01–T03; istniejące prawa i właściwe dopuszczenie środowiska/źródła | Preferowany istniejący dedykowany Codespace z prywatnym Preview. Zakwalifikować izolację, rzeczywiste cold/live refresh w dostępnym zakresie, kontrolowane dopisywanie/korektę, macierz równoległości i dotknięte C03-FN. Zapisać wyniki, P50/P95 i stosowalność dowodów przed STOP E2. |

**C03/E3 — Permanent Regression Protection & Release.** Owner SG2 z operatorami Development i właściwymi ownerami GSL/Source. Osobny mandat E3, rozliczone E2, gotowość release i pełna delta względem LKG. Etap kończy się rzeczywistym PASS dla Business DoD, technicznym wydaniem, odbiorem i końcową publikacją. Różne klasy ryzyka zachowują własne kontrole wraz z zasadą reuse ważnych dowodów.

| Task | Owner | Zależność | DoD i dowód |
|---|---|---|---|
| C03/E3-T01 | SG2 QA / ARCHITECTURE dla wspólnych kontraktów | mandat E3, wynik E2 | Przypiąć selektywne testy BF i C03-FN do istniejących powierzchni. Uwzględnić cold, warm, spójność renderu, pamięć i odwołanie, UNMETERED, receipty/replay i równoległość oraz porównanie wydajności dla dotkniętych wejść. Ponownie użyć ważnych dowodów E2. |
| C03/E3-T02 | SG2 release / GSL/Source | T01, kwalifikacja dokładnej delty i release | Najkrótsza aktywna dopuszczona ścieżka. Działający Development, kwalifikacja rzeczywistego artefaktu, zgodność bindingów, LKG i runbook rollback/probe. Dowód PR/SHA/CI/deploy/config z niezależnym odczytem. |
| C03/E3-T03 | SG2 QA / Owner produktu | T02 i gotowość testów realnego źródła | Business DoD na faktycznym runtime. Rzeczywiste cold BLS i live refresh Macrobond, kontrolowane dowody dopisywania/korekty oraz concurrency, stosowalny katalog zachowań i porównanie P50/P95. Dla ewentualnego naturalnego potwierdzenia dobrać licencjonowaną serię o osiągalnej publikacji. |
| C03/E3-T04 | SG2 / GSL | T03, właściwy odbiór | `FINAL-AS-BUILT` w stałej ścieżce, kumulatywne dane biznesowe i technologiczne, konkretne SHA/receipts, frozen commit, readback authority, aktualizacja Karty i LCC. Kanoniczny profilowy closeout PMOS/PHR/MEMOROS i rozliczenie kosztów. |

**Development First i STOP.** Zastosować [Universal v1.3](../../../../docs/agent-instructions/profitia-universal-project-execution-v1.3.md), [Full Autopilot v2](../../../../docs/agent-instructions/full-autopilot-v2.md), [BOE v1.1](../../../../docs/agent-instructions/business-outcome-engineering-v1.1.md) i [AS-BUILT optymalizacji](../ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md) albo aktywnych następców. Po akceptacji rewizji Owner osobno zleca C03/E1, następnie E2 i E3 po rozliczeniu poprzednika. Równoległość i reuse są domyślne tam, gdzie wejścia, kontrole i ownerzy pozwalają. Przed drogimi operacjami jedno zbiorcze sprawdzenie ważności mandatu, uprawnień, Source, bindingów, dostawcy, kosztów i LKG na potrzebny okres. Wykorzystać istniejące decyzje licencyjne i potwierdzone prawa. Materialny konflikt zakresu praw kierować do właściwego ownera. Dłuższy czas oczekiwania na publikację nie rozszerza mandatu. Synchronizować tylko faktyczne współdzielone punkty. Każdy etap dostaje własny taskId, rejestrację, dokładny routing i warunki STOP. Odrębne przyjęcie kodu, zmiana polityk/ACL, licencja, operacje z danymi i wydanie wymagają aktualnych podstaw.

### C03.6 Mandatory Business DoD i ochrona regresji

| ID | Warunek pełnego PASS i oczekiwany dowód | BF |
|---|---|---|
| C03-FINAL-01 | Prawdziwy dopuszczony benchmark BLS, preferowany `bls_wpu101504`, obecnie bez danych w DB. Tuż przed testem odczyt zwykłej roli wykazuje 0 serii i 0 obserwacji. Jeżeli seria została w międzyczasie zapisana, wykazać dodatkową nową licencjonowaną BLS cold oraz przejście dla odtworzonego przypadku. Użytkownik wyszukuje, ogląda metadane/kontekst i otwiera. Pierwsze pobranie pełnej historii nawet przy krótkim zakresie, potwierdzenie pierwotnego zakresu i liczby/digestu pełnego provider response oraz kanoniczny readback. Bez kasowania istniejącego zapisu dla testu. | BF-01–05, BF-14 |
| C03-FINAL-02 | Zamknięcie i ponowne otwarcie w tej samej sesji i przy tym samym zakresie inicjuje dokładnie jeden nowy logiczny check. Warm wyświetla ostatni potwierdzony zestaw przed zakończeniem celowo opóźnionego refreshu. Retry/rerender/zmiana zakresu/preview+analytics nie namnażają cyklu. Korelacja UI, Source i receipts. | BF-06, BF-08–09 |
| C03-FINAL-03 | Rzeczywisty live refresh Macrobond: potwierdzone nowe wywołanie u dostawcy, rezultat i readback. Zaakceptować rzeczywistą odpowiedź bez zmian jako dowód live refreshu i wykazać dopisanie nowej obserwacji bez utraty wcześniejszych punktów przez ten sam Writer na przewidywalnym fixture. Jeśli dla odbioru potrzeba naturalnej nowej obserwacji, użyć dopuszczonej serii o dostępnym cyklu publikacji. Cold BLS pozostaje oddzielnym obowiązkowym kryterium FINAL-01. | BF-06–08 |
| C03-FINAL-04 | Deterministyczny fixture korekty przechodzi w izolowanym środowisku przez rzeczywisty kontrakt Writera i kontrolowane zwykłe role, zapisuje trwałą rewizję before/after i kończy niezależnym readbackiem. Naturalna korekta może wzmocnić dowód, a techniczny PASS nie zależy od terminu jej publikacji. | BF-07 |
| C03-FINAL-05 | Restart i redeploy zakwalifikowanego Development zachowują dane, receipty, odwołanie i UNMETERED. Macierz tej samej i różnych serii, użytkowników, organizacji i instancji obejmuje opóźnioną starszą odpowiedź, nowszy commit przed readbackiem poprzednich receiptów oraz replay. Dowieść braku fałszywych odmów, błędnych konfliktów receiptów, utraty danych, utraty audytu, podwójnego efektu i nadpisania nowszej historii. Rozróżnić wersję prawidłowo zastąpioną od niezgodności integralności. | BF-05, BF-07, BF-13, BF-21–23 |
| C03-FINAL-06 | Wykres i liczby używają tej samej tożsamości, dat, jednostek, zakresu i wersji. Nowsze potwierdzone dane aktualizują oba wyniki automatycznie. Awaria dostawcy i 429 zachowują ostatnią dobrą autoryzowaną historię z jawnym statusem i aktualnością. Cold bez danych daje jawny stan. Błąd zapisu lub audytu nie udaje success. | BF-08, BF-11–12 |
| C03-FINAL-07 | Nowy użytkownik i nowa uprawniona organizacja korzystają ze standardowego onboardingu i autoryzacji modułu jako źródła wszystkich standardowych działań. Wykazać brak indywidualnych grantów z odrębnym cyklem biznesowym, ponownego potwierdzania i limitów. Pokazać odwołanie, także w trakcie refreshu, odmowę dla gościa, izolację i porównywalne liczniki Clerk/Identity/E1. | BF-13, BF-16–18, BF-22 |
| C03-FINAL-08 | Jawne UNMETERED dla Discovery, metadanych i kontekstu, History Ingestion oraz History Refresh. Przekroczyć historyczne progi 50/1000 i wszystkie właściwe dawne daty/pule kontrolowanym zegarem i licznikami, bez konieczności masowego ruchu vendor. Pokazać audyt, brak biznesowej odmowy i realne standardowe operacje każdej ścieżki. | BF-19–20 |
| C03-FINAL-09 | Kwalifikacja automatycznego odnowienia tokenu/lease i ważnego dopuszczenia technicznego bez Ownera; zachowane 429/backoff, ograniczenia provider/licencji, fail-closed i dochodzenie po audycie. Rzeczywisty dowód technicznej ciągłości plus kontrolowane skrajne przypadki. | BF-21–23 |
| C03-FINAL-10 | Odebrać każdy aktywny C03-FN z tabeli, w tym oil/copper/WTI i integracje tylko w ich istniejących granicach. Przypiąć identyfikowalny test i zastosowany dowód albo potwierdzić zastosowanie wcześniejszego dowodu z tym samym kontraktem. PCI ocenia znaczenie odrębnie od liczb, prognoza zachowuje tożsamość. | BF-01–02, BF-10, BF-13–15 |
| C03-FINAL-11 | Macierz regresji obejmuje powiązania C03-FN z istniejącym CI, realne dowody uzupełniające i porównanie P50/P95 dla wyszukiwania, pierwszego/ponownego otwarcia oraz pełnego odświeżenia. Sprawdzić stabilność przy równoległych odbiorcach, warm render przed dostawcą i automatyczny wspólny render po readback. Odnotować wynik względem porównywalnego baseline, n i wyjaśnienie regresji. | BF-06–09, BF-13, BF-15, BF-23 |
| C03-FINAL-12 | Faktyczny release i odbiór end-to-end na Development oraz dowody w Karcie. Stan funkcjonalny i formalny rozliczane oddzielnie. | BF-01–23 |
| FINAL-AS-BUILT / C03 | Zaktualizowany istniejący dokument według BSDC §6.5, nowe immutable freeze, historyczne rewizje, PHR/PMOS i odczyt. | §6.5–6.6 |

Status C03-FINAL-01–12 i FINAL-AS-BUILT C03: DO_POTWIERDZENIA. Plan dowodów wykorzystuje kontrolowane dane do przypadków zależnych od czasu, replays i odmów oraz faktyczną ścieżkę licencjonowaną jako osobny niezbędny dowód. Testy oil/copper/WTI wykrywają regresje istniejących danych. Zimny przepływ BLS stanowi obowiązkowy dodatkowy dowód kompletności.

#### Katalog funkcji i ślad regresji

Punkt odniesienia stanowią [Finder w AppShell](../../../../apps/sg-runtime/components/appshell/appshell-dashboard.tsx), [komponent Findera](../../../../apps/sg-runtime/components/benchmark-finder/benchmark-finder-client.tsx), [API benchmarków](../../../../apps/sg-runtime/app/api/benchmark) oraz wcześniejsze dowody C01/C02 w tej Karcie. Katalog rozróżnia uruchomiony standard Findera od funkcji uwarunkowanych rolą, aplikacją osadzającą albo istniejącym dopuszczeniem. Samo występowanie ścieżki w repozytorium pozostawia stan live do potwierdzenia. Identyfikatory służą wskazaniu istniejącej powierzchni testów i zamknięciu luk w E3, bez dodawania nowej globalnej bramki.

| ID | Zachowanie w istniejącym zakresie | Identyfikowalny dowód odbioru i stosowalna ochrona |
|---|---|---|
| C03-FN-01 | Wyszukiwanie proste wg nazwy/towaru/słowa kluczowego oraz zaawansowane wg tekstu, exact series ID i kombinacji filtrów. Walidacja, puste wyniki, błędy i zapisane w sesji ostatnie wyszukiwania z ponowieniem/czyszczeniem. | C03-FINAL-01/10 oraz C01 FINAL-01/02 i C02-T04 w pokrytym zakresie. `benchmark-search.test.ts`, `benchmark-discovery-http.integration.test.mjs`, `browser-session-storage.test.ts` i celowany smoke simple/advanced/exact z błędem oraz retry historii zapytań. |
| C03-FN-02 | Słownik facetów, filtry wielokrotnego wyboru, wyszukiwanie wartości i usuwanie chipów/reset. Pokazywanie kolejnych kandydatów, sortowanie dopasowanie/nazwa oraz filtry PCI i „Z prognozą” w zakresie aktualnie pokazywanych wyników. | C03-FINAL-10, C01 FINAL-02, C02-T04 dla Daily/USD/LME. `benchmark-metadata-store.test.ts`, `benchmark-metadata-prefetch.test.ts`, `bql-integration.test.tsx` i celowany test UI kombinacji, sortowania, zakresu filtra, „Pokaż więcej” i resetu. |
| C03-FN-03 | Lista kandydatów i rzeczywista tożsamość, metadane, wzbogacony kontekst, źródło, częstotliwość, jednostka, dopasowanie exact i ekonomiczna kwalifikacja BQL/PCI. Różny wynik oceny modelu i dostępności liczb jest dopuszczalny. | C03-FINAL-01/10, C01 FINAL-02, C02-T04 i diagnoza BLS dla zakresów rzeczywiście obserwowanych. `benchmark-discovery-http.integration.test.mjs`, `benchmark-qualification.test.ts` i `bql-integration.test.tsx`; sprawdzić tę samą tożsamość po wzbogaceniu. |
| C03-FN-04 | Wybór/rozwinięcie i zmiana kandydata, prywatny zapis wyboru, odpowiedź „Użyj benchmarku” w osadzonym Pickerze oraz istniejące przejście do tworzenia kategorii i kontekstu PCI. | C03-FINAL-02/07/10, historyczny wybór C01 FINAL-02; `private-host.integration.test.mjs`, `shared-benchmark-picker.test.tsx`, `category-benchmark-picker.test.ts`, `pci-smart-preparation.test.ts`. Weryfikacja poprawnej serii, ponownego wyboru, izolacji i powrotu do karty. |
| C03-FN-05 | Porównywanie przez zestawienie kandydatów, metadanych i wartości na liście oraz sekwencyjne otwieranie kart. | C03-FINAL-06/10, celowany test listy wielu kandydatów i zmiany karty bez mieszania jednostek lub wykresów. Osobny przycisk „Dodaj do porównania” w tym źródle jest wyłączony. Ochrona tej granicy obejmuje brak uruchomienia osobnego porównywacza bez decyzji Ownera. |
| C03-FN-06 | Podgląd, historyczny wykres w native analytics, kwalifikacja osadzenia, dostępne zakresy, najnowsza wartość z jednostką i zmiany 1M/3M/1Y, zgodność pustych wartości i kontekstu wykresu. | C03-FINAL-02/06/10/11, istniejące przykłady wykresów z C01/C02. `market-preview.test.ts`, `benchmark-analytics.test.ts`, `stored-market-read.integration.test.mjs`, Dashboard `native-market-analytics-relay.test.ts` i celowany smoke jednej serii w kilku zakresach. |
| C03-FN-07 | Integracja z AppShell i kontekstem aktualnie wybranego wykresu dla osadzonego asystenta. Standardowy dostęp działa w granicach Identity/E1/Source i prywatnego audytu. | C03-FINAL-07–10, C01 FINAL-06/07, C02-T03/T04. `private-host.integration.test.mjs`, `benchmark-discovery-unmetered-private.integration.test.mjs` i istniejące testy integracji AppShell. Celowany smoke obejmuje granice dotknięte deltą. |
| C03-FN-08 | Forecasts: filtr, istniejący handoff do właściwego prepared forecast i warunkowy pilot Brent w jego własnej konfiguracji. Portfolio demo tylko w dopuszczonej powierzchni demo. | C03-FINAL-10, C01 FINAL-06 w jego granicach, [Karta Forecasts](BSDC-20261123-SG2-PRECOMPUTED-FORECASTS.md). `forecast-prepared-state.test.ts`, `stored-forecast-current.integration.test.mjs` i smoke tylko funkcji udostępnionych dla zakwalifikowanego środowiska. |
| C03-FN-09 | Dane rynku: istniejący Macrobond Discovery i stored market analytics, planowane połączenie z Writerem w C03. Wielodostawcowa kompatybilność tożsamości i źródła zgodna z osobnym zakresem ZSRIR. | C03-FINAL-01–06/08/10. `market-history.integration.test.mjs`, `stored-market-read.integration.test.mjs` i istniejący dowód WTI/Brent z 02.11 w jego granicach. [Karta ZSRIR](BSDC-20261122-ZSRIR-BENCHMARK-FINDER.md) określa własne dopuszczenie importu i odbioru. Ochrona kontraktu nie ustanawia gotowości aktywacji ZSRIR. |

Zakres standardowych ścieżek obejmuje widoczne tryby proste i zaawansowane. Osobna karta AI Search ma oznaczenie „wkrótce” i jest wyłączona. Ochrona warunkowych wejść, przycisku porównania i pilota Forecasts utrzymuje ich przyjęte granice. Zmiana zakresu tych funkcji wymaga odrębnej decyzji.

| Materialna zmiana | Minimalna proporcjonalna kwalifikacja |
|---|---|
| Wyszukiwanie, filtry, lista lub wybór | C03-FN-01–05/07 według dotkniętej ścieżki, wariant exact, filtry/sort i zgodność tożsamości. P50/P95 wyszukiwania, gdy zmienia się ścieżka do użytecznych wyników. |
| UI otwarcia, cache, wykres lub metryki | C03-FN-04–06, BF-02/03/06/08/09/11/12/14. Cykl reopen, warm przed akwizycją, wspólne automatyczne przełączenie, reset stanu, zakresy, fallback i odpowiednie P50/P95. |
| History Writer, Source transport, storage lub readback | BF-03–09/11–14/19/21–23, C03-FN-06/09, pełne cold BLS, live refresh, dopisywanie i korekty, receipt/readback, macierz użytkownik × organizacja × instancja × seria i porównanie czasu pełnego odświeżenia. Ocenić wpływ konsumentów. |
| Identity, E1, produkt, onboarding, polityki, delegacja/lifecycle | BF-13/16–23, C03-FN-04/07, nowy i aktualny tenant, autoryzacja modułowa, odwołanie podczas refreshu, liczniki Clerk/Identity/E1, zegary/progi, osobne Discovery/History i rotacja. |
| BQL, PCI, ZSRIR, Forecasts lub wspólna tożsamość rynku | BF-01/02/08/10/13–15, C03-FN-02–04/08/09 i kontrakt odpowiedzialnego konsumenta. Wykorzystać dowody smoke i integracji, z zachowaniem granic pilota i ZSRIR. |
| Niezwiązane zmiany | Obowiązujące dotychczasowe kontrole. Własne scenariusze BF stosować, gdy rzeczywista delta przecina kontrakt. |

Mapowanie należy podłączyć do istniejących testów komponentu, operation-context, testów konsumentów i bieżących kwalifikacji wydania. Bez nowej globalnej bramki wyłącznie dla Findera. W PR materialnej zmiany odnotować dotknięte BF i dowody. Ponownie używać dowodu, gdy wejście, wersja komponentu i kontraktu, konfiguracja, ryzyko i zakres pozostają stosowalne. Testować celowaną deltę, a pełną kwalifikację stosować tylko kiedy wynika z realnego wpływu i obowiązującej ścieżki.

### C03.7 Rejestr realizacji, LCC i dalsze cykle

| Cykl / ID | Owner | Status | Daty, mandat, dowód, następny krok |
|---|---|---|---|
| C03 / DESIGN | SG2 | WORKING / NOT_ACCEPTED | 04.12.2026 · mandat Ownera wyłącznie DESIGN · PMOS `cmx9841e90000ibe4nt35y0u8`, SG2/GSL preflight PASS. GitHub przechowuje rewizję i status w PR/odczycie. |
| C03 / DESIGN REVIEW | SG2 | WORKING / NOT_ACCEPTED | 04.12.2026 · v1.2-draft.2 · baza 1b841352afb61c7429f8de7135bf921b9c65f51a · odrębny PMOS `cmx98x71s0000dzyn6298bugl`, SG2/GSL preflight PASS. Dopracowanie kontraktu po niezależnej recenzji. |
| C03/E1 | SG2 | CZĘŚCIOWY | 04.12.2026 · GO Ownera · `SG2-FINDER-C03-E1-QUALIFICATION-20261204` / PMOS `cmx9bklwe00006tt7fdih7epw`. STOP przed E2. |
| C03/E1-T01 | SG2 / release | ZAKOŃCZONY | Potwierdzony baseline i stosowalny FAIL BLS. Historyczna data nieblokująca. |
| C03/E1-T02 | SG2 Market Data / Source | CZĘŚCIOWY | Writer, role, bindingi, UNMETERED potwierdzone. Concurrency FAIL, brak potwierdzonej automatycznej ciągłości Writera i wyniku liczbowego BLS. |
| C03/E1-T03 | ARCHITECTURE/GSL, Identity, SG2 | CZĘŚCIOWY | Zmapowane granice i rekomendowana pochodna autoryzacji modułowej. Uzgodnienie producenta otwarte. |
| C03/E1-T04 | SG2 | ZAKOŃCZONY | Stosowalny FAIL, częściowy serwerowy baseline P50/P95, luka dla UI, kontrakt i otwarte zależności zebrane w rozliczeniu. |
| C03/E2 | SG2 | CZĘŚCIOWY | 04.12.2026 · warunkowe GO Ownera i CONTINUE FULL AUTOPILOT · PMOS `cmx9cvvrf0000ymhvsalmnnxr` oraz `cmx9edzgd00008873u0ybe1dy` · SG2-FINDER · bieżący wynik i dopuszczenia w checkpointach poniżej · natywny dostęp npm PMOS `cmx9ffag00000xgx28n2uhwy2` · kwalifikacja instalacji i utrzymania npm PMOS `cmx9fxuan0000j4atpjqwjyg1`. |
| C03/E2-T01 | SG2 Market Data / Source | CZĘŚCIOWY | Kontrolowana kwalifikacja istniejącego Writera i obu warstw odnowienia. Orkiestracja z otwarcia kandydata, rzeczywiste bindingi i kwalifikacja Preview otwarte. |
| C03/E2-T02 | ARCHITECTURE/GSL/SG2 | ZABLOKOWANY | Propozycja producenta z E1 do uzgodnienia przez ARCHITECTURE/GSL/Identity. Adopcja i dowody nowych użytkowników oraz organizacji otwarte. |
| C03/E2-T03 | SG2 | CZĘŚCIOWY | Ponowny chroniony odczyt po otwarciu i jawny stan odczytu zapisanej historii w kandydacie. Cold, potwierdzony refresh z dostawcy, wspólna projekcja i P50/P95 otwarte. |
| C03/E2-T04 | SG2 QA | CZĘŚCIOWY | Dedykowany Codespace i przeniesienie dowodów potwierdzone. Odbiór Preview zależy od rejestracji, wiązań i uruchomienia opisanych poniżej. |
| C03/E3 | SG2 | NIE_ROZPOCZĘTY | Osobny mandat po E2, kwalifikacja i dopuszczenia wydania. |
| C03/E3-T01 | SG2 QA / ARCHITECTURE | NIE_ROZPOCZĘTY | Selektywne testy katalogu C03-FN, wydajności i współbieżności. |
| C03/E3-T02 | SG2 release / GSL/Source | NIE_ROZPOCZĘTY | Chronione wydanie Development. |
| C03/E3-T03 | SG2 QA / Owner | NIE_ROZPOCZĘTY | Pełny live Business DoD. |
| C03/E3-T04 | SG2 / GSL | NIE_ROZPOCZĘTY | Nowe freeze tego samego AS-BUILT i closeout. |

#### C03/E1 — rozliczenie kwalifikacji z 04.12.2026

**Wynik etapu: CZĘŚCIOWY.** Potwierdzono regresję cold BLS i gotowość bieżącej instalacji Writera. Kwalifikacja wykazała niezgodność współbieżności z kontraktem Findera. Uzgodnienie rozwiązania Access by Presence z ARCHITECTURE/GSL i Identity pozostaje otwarte. Wydatki zadania na nowe zasoby, uruchomienia Codespaces i dodatkowe operacje pobrania od dostawcy: 0. Koszt współdzielonego CI i odczytów providerów bez osobnego pomiaru rozliczeniowego.

**T01 — odtwarzalna regresja.** Authority kwalifikacji to przyjęty `055d5fd04d2b908a45651c4a5874603e6b8bbcb2`. Render Development nadal raportował [deploy `dep-dc88umh5efls73diovhg`](https://dashboard.render.com/web/srv-dapa3tid0e5s73f8bc5g/deploys/dep-dc88umh5efls73diovhg), live `c51a89d8619a9d61105c9d1aa8b54644fe390d0a`. Zapisane flagi Finder Discovery, Market Read i Market History miały wartość `true`. Porównanie istotnego kodu kompozycji, frontendu, Reader/Writera i SQL nie wykazało zmian od tego runtime do bazy kwalifikacji. Ponownie użyto śladu wyboru/audytu i czterech kandydatów z `SG2-FINDER-MISSING-ANALYTICS-DIAGNOSIS-20261204`. Dodatkowy odczyt zwykłej roli market read o **18:34:02 UTC** potwierdził aktualny receipt, **0 serii i 0 obserwacji** dla `bls_wpu101504` oraz **10 130 obserwacji** kontrolnej LME copper. Wybór karty uruchamia obie projekcje wyłącznie na zapisanych danych, bez Writera. Dowody z diagnozy mają aktualne uzasadnienie na tej wersji, więc nie powtarzano transakcji Discovery ani całej diagnozy. Data pierwszej aktywacji pozostaje nieblokującą luką historyczną.

**T02 — gotowość źródła i ograniczenia istniejącego Writera.**

| Powierzchnia | Dowód i wynik 04.12.2026, UTC |
|---|---|
| Writer — instalacja, aktywacja, separacja | Odczyt zwykłą rolą zwrócił bieżący deskryptor `SOURCE_EFFECT_ONLY_NO_TABLE_ACL`, `sg2-market-history-dev-v1`, zgodne digesty i dokładne powiązanie z aktywnym `c51a89d8` na zarejestrowanym Development Market Data. Render odczytał zapisaną flagę i zgodną wersję konfiguracji. Odrębna zwykła rola Reader potwierdziła receipt i dane kontrolne. |
| History — Token/API/Persist | O 18:32:40 zwykła rola Writera zwróciła Source/transport `UNMETERED` v1 i aktywne native Token/API. Persist `UNMETERED` v1 dla `macrobond:bls_wpu101504` i `macrobond:b_c1_cl`. 30-sekundowe `expiresAt` deskryptorów ogranicza bieżący dowód techniczny zgodnie z SQL024, samo nie ustala terminu wygaśnięcia trwałego bindingu. |
| Discovery — Root i Source | O 18:33:49 zwykła rola Discovery potwierdziła `UNMETERED` v2 w Source i transporcie Token/API, aktywne native i binding z `c51a89d8`. O 18:35:57 bieżący deskryptor Root SQL034 v1.1.0 potwierdzony zwykłą rolą. Realne działanie polityki przyjęcia pokrywają C01/C02. Funkcja `benchmark_quota_policy` może zapisywać politykę, więc kwalifikacja bieżącego deskryptora wykorzystała odczyt bez tej operacji. |
| Licencja i liczbowa dostępność | Zastosowano [decyzję D-22](../ARCHITECTURE/arch-parallel-development-20261129.md) i [procedurę dostępu](../../../runbooks/parallel-development-workspaces-v1.md#platformowy-dostęp-macrobond--d-22). Realny [dowód D-22](https://github.com/profitia/project-history-repository/blob/249f3a0f4a6fce3cc78d35c2f00adc02de1a8c41/history/2026/12/01/2026-12-01-04-47-20Z__sg2-sg2-arch-parallel-e2-macrobond-live-20261201/handoff.md) potwierdzony ponownie o 18:35:26 przez receipt Brent `arch-parallel-c05-e2-brent-20261201-r1`: 10 012 zapisanych, 8 zmienionych, ostatnia obserwacja 30.11. Obecny dostęp katalogowy i autoryzacja Source Persist dla BLS mają potwierdzenie. Liczbowa odpowiedź dostawcy dla BLS pozostaje do sprawdzenia w autoryzowanym cold acquisition. Brak dowodu konfliktu licencyjnego. |
| Trwałość techniczna | Discovery ma istniejący mechanizm SQL035 z C01. O 18:35:26 rola Writera zwróciła `writer_may_renew_sql035=false`; [runbook](../../../runbooks/parallel-development-workspaces-v1.md#platformowy-dostęp-macrobond--d-22) opisuje ten brak. Klient pozyskuje krótkie tokeny OAuth w toku istniejącej ścieżki. Automatyczna ciągłość bindingów/grantów Writera pozostaje zależnością Source/Identity, z odwołaniem i ograniczeniami zakresu. |

Kwalifikacja wykorzystała [istniejącą próbę integracyjną Writera](../../../../apps/sg-runtime/tests/market-history.integration.test.mjs), wyniki C01 oraz [historyczną instalację z readbackiem](https://github.com/profitia/project-history-repository/blob/36aee8dd5406d5df73b08fb727437fc91583078b/history/2026/11/02/2026-11-02-11-47-14Z__sg2-sg2-market-history-controlled-release-20261102/handoff.md). Próba integracyjna obejmuje zwykłe role, atomowość, 12 000 punktów, korekty, odwołanie, replay i odrzucenie równoległego wywołania tej samej instancji. Uzupełniono jedynie przeploty niepokryte dotychczasową kwalifikacją. Uruchomiono dokładny [kod orkiestracji](https://github.com/profitia/SG-dev/blob/055d5fd04d2b908a45651c4a5874603e6b8bbcb2/apps/sg-runtime/lib/market-data/history-ingestion.ts#L27-L42) z lokalnymi podwójnymi zależnościami Source, SQL i dostawcy oraz statycznie porównano [SQL blokady i zapisu](https://github.com/profitia/SG-dev/blob/055d5fd04d2b908a45651c4a5874603e6b8bbcb2/apps/sg-runtime/prisma-market-data/private-write/003-market-history.sql#L112-L135). Odcisk kodu: `46f04b7e30217e01d29cf425436e30a685f9ec7e1ddbf50270f1f13e09b10271`. Odcisk SQL: `b14c4fce7a7ae97dbe4752a40475d08c1bdd368bd2ed3ef433c004a471473473`.

| Macierz | Obserwacja |
|---|---|
| Jedna instancja, ta sama oraz różna seria | Oba warianty drugiego równoległego otwarcia zwróciły `CONFIGURATION_UNAVAILABLE` przed dostawcą. `busy` obejmuje całą instancję. |
| Dwie instancje, ta sama seria, nowszy zapis przed starszym readbackiem | Starszy zapis był zatwierdzony; jego readback zwrócił `READBACK_MISMATCH`. Replay starszego receiptu także zwrócił mismatch, bez powtórzenia dostawcy. |
| Dwie instancje, opóźniona starsza odpowiedź | Kod orkiestracji przekazał starsze dane do zapisu po nowszym cyklu. Produkcyjny SQL serializuje zapisy po serii, a warunek UPDATE bada różnicę wartości. Brakuje warunku porządku świeżości. Zastąpienie nowszej wartości potwierdzono w modelu. |
| Dwie instancje, różne serie | Oba cykle ukończyły się w modelu. Brak dowodu współdzielenia technicznego limitu dwóch połączeń roli Writera między procesami lub izolacji na przyszłej granicy Finder → Writer. |
| Wielu użytkowników/organizacji | C02 i testy Source dają stosowalny dowód istniejącej granicy Discovery i izolacji. Nowy przepływ Finder → Writer nie jest podłączony. Próba równoległego otwarcia na tej granicy jest warunkiem kwalifikacji integracji, wraz z odwołaniem w trakcie, zwykłymi rolami i korelacją audytu. |

**Wniosek T02.** Instalacja i dopuszczenie ważne w chwili odczytu. Gotowość do współbieżnego użycia przez Finder ma wynik FAIL. Trwałe odnowienie technicznych bindingów i grantów Writera pozostaje niepotwierdzone. Rekomendowany kierunek kwalifikacji to kontrola kolejności i przyjęcia po kanonicznym ID wewnątrz jednego Writera, z dowodem wyniku danego cyklu oraz odczytem dostępnej najnowszej wersji. Nowszy prawidłowy stan nie może fałszować wyniku starego receiptu. Współbieżność zachowuje przepustowość, brak pułapów biznesowych, trwałość i niezależność różnych serii. Wybór metody należy do ownera Market Data w granicach przyjętej roadmapy.

**T03 — wspólny kontrakt do uzgodnienia przez ARCHITECTURE/GSL i Identity.** Aktualny [Discovery API](../../../../apps/sg-runtime/lib/benchmark/discovery-api.ts) osobno kwalifikuje `benchmark.discovery.request` oraz świeży `benchmark.discovery.read`. `job.execute` wiąże Source z rzeczywistym przyjęciem i organizacją. SQL037 projektuje techniczny org-grant z bieżącego produktu i ogranicza go terminami rodziców. Preview i analytics są odrębnymi `knowledge.read`; Context, Metadata i Selection zachowują własne granice. [Adapter Identity](../../../../packages/platform-contracts/src/identity-provider.mjs) pobiera obecny stan Clerk session i user oraz wewnętrzne wiązanie. [Private host](../../../../packages/platform-contracts/src/private-operation-host.mjs) wiąże zakres modułu i audyt na bieżącym zasobie. Sam reuse tokenu nie ustanawia bezpiecznego ograniczenia wywołań.

**Rekomendowana decyzja producenta.** Zachować klucze operacji E1 i ich oddzielne ograniczenia effect/Source/tenant/audit. W istniejącym Root/Identity/Module Scope wyprowadzać uprawnienia STANDARD Finder dynamicznie lub jako zależną projekcję z aktualnego dostępu modułowego, po sprawdzeniu produktu, organizacji, membership i polityki odwołania. Projekcja dziedziczy cykl życia modułu. Serwer wiąże wspólny cykl i jego wyniki z aktualną organizacją, aktorem i zasobem. Współdzielić zweryfikowany kontekst tylko w granicach przyjętych przez producenta. Bieżące odwołanie i fresh check przy publikacji wyniku zachowują moc, także po rozdzielonej w czasie akwizycji. Mierzyć liczbę wywołań Clerk/Identity/E1 w porównywalnych granicach. Source/Market Data zachowuje odrębne `SERVICE` i tego samego Writera. Techniczne uprawnienia i bindingi utrzymywać automatycznie istniejącą ścieżką operatora albo właściwie dopuszczonym rozwinięciem jej o trzy uprawnienia Writera. SQL037 może pozostać częścią technicznego wykonania; nowe indywidualne granty lub wznowienie ich niezależnego cyklu nie spełniają DEC-01.

**Punkt decyzyjny ARCHITECTURE/GSL/Identity:** potwierdzić, czy zależna projekcja aktualnego modułu może zostać przyjęta w obecnym kontrakcie Private Host i Identity, oraz wskazać obowiązkowe świeże sprawdzenia i sposób utrzymania usługi Writera. Gdy wymagane jest doprecyzowanie kanonu, ARCHITECTURE/GSL wskazuje dokładny routing i właściwą decyzję. GitHub nie wykazał niezależnego zespołu review dla tego repozytorium. Pakiet kieruje zagadnienie do funkcjonalnych ownerów w jedynym PDR i jego PR. Niezależnego przyjęcia producenta na tej delcie jeszcze nie potwierdzono.

**T04 — decyzja kwalifikacyjna, baseline i STOP.** Z działającego runtime odzyskano 35 próbek `BENCHMARK_SEARCH_PERF` z okna 03.12 00:00–04.12 18:35 UTC. W fazie adaptera `providerMs`, proste wyszukiwanie `n=33`, P50 **2 566 ms**, P95 **5 730 ms**. Zaawansowane `n=2`, P50 **1 653 ms**, P95 **2 157 ms**, mała próbka orientacyjna. Brak kwalifikowalnego pomiaru end-to-end UI dla poszczególnych trybów, otwarcia warm/cold i pełnego odświeżenia. Źródło przechowuje `BENCHMARK_SEARCH_UI_PERF` od kliknięcia do pierwszego użytecznego wyniku. Dalsza kwalifikacja wg zatwierdzonej metryki wymaga porównywalnego SHA/środowiska, charakteru serii i trybu, rozdzielenia faz Source/zapis/readback/render i raportu `n`, P50/P95 oraz błędów. Baseline serwerowy ponownie użyć jedynie dla odpowiadającego segmentu. DoD T04 dopuszcza jawną lukę baseline, co pozwala zamknąć agregację przy otwartych zależnościach T02/T03.

Zależności przed gotowością do E2: uzgodnienie producenta dla DEC-01/02, utrzymywalna ścieżka Source/Writer i kwalifikacja wykrytych przeplotów, aktualne dowody uprawnień i dostępności źródła dla autoryzowanej próby cold/live oraz właściwe prywatne Preview. Wpływ obejmuje Identity/E1, Source i dane, więc integracja podlega kwalifikacji R3/R4. Stosowalność dokładnych wejść ustalić po osobnym mandacie. **C03/E2 i C03/E3 pozostają NIE_ROZPOCZĘTE.**

**Live Check & Correction.** Zachować dotychczasowy punkt odniesienia C01/C02 i odebrane wyniki. `LCC-FINDER-20261204-01` to otwarta obserwacja braku wykresu/liczb dla BLS przy znalezionych metadanych i braku historii w bazie. Owner SG2, wpływ na BF-03–09, status potwierdzony w diagnozie, bez zgody na naprawę. Rozliczenie według E1–E3. Przy kolejnych uruchomieniach aktualizować ten rejestr o taskId, mandaty i ich ważność, dowody, daty, decyzje, faktyczne koszty oraz następny krok. Zakres C03 pozostaje poza wcześniejszym freeze. Po przyjętym wydaniu dopisać nowy punkt odniesienia i okres obserwacji w tej sekcji.

**Przyszłe cykle, C04+.** W tej Karcie pozostaje miejsce na zmianę celu/delty przyszłego cyklu, baseline AS-BUILT, dotknięte BF i A–F, nowe taski, mandat, LCC oraz przyjęty freeze. Obecnie brak zgłoszonej delty do wykonania, poza zakresem C03. Odrębne inicjatywy właścicieli zachowują własne źródła i są wiązane referencją.

**Następny punkt decyzyjny.** Uzupełnić rozstrzygnięcie producenta ARCHITECTURE/GSL/Identity oraz potwierdzić właściciela ciągłości technicznej Writera. Jeżeli Owner podejmie decyzję o kontynuacji mimo częściowego E1, konieczny jest odrębny, jawny mandat zgodny z §6.3a, z zapisanymi otwartymi zależnościami. Bieżący etap rozliczono i zatrzymano przed C03/E2.


#### C03/E2 — checkpoint wykonawczy z 04.12.2026

**Dowód kandydata.** Robocza gałąź `sg2/finder-c03-e2-20261204` w SG2-FINDER ma HEAD `934d10462dfd18fc4f2d78d0cb30221add8f983e`. Archiwum Git z bazą E1 oraz logi są w `/workspaces/sg2-finder-evidence/c03-e2`. SHA-256 archiwum `4188937549a821218ae0a3ba3893f746bfe7a03176aba2b782359634482ea689`. Dowody E1 odtworzono obok w `/workspaces/sg2-finder-evidence/c03-e1`. Prowadzący task SG2 `SG2-FINDER-C03-E2-FUNCTIONAL-RECOVERY-20261204`, PMOS `cmx9cvvrf0000ymhvsalmnnxr`. Podłączenie pętli odnowienia do istniejącego startu runtime ma routing PMOS `cmx9da9f40000rzezjpfxuah2`.

| Zakres | Wynik i pozostałe kryteria |
|---|---|
| T01 · Writer i ciągłość | 31/31 testów w izolowanej bazie na kandydacie Writera `44217b92`, w tym opóźniona starsza odpowiedź, zapis równoległy, receipt po nowszym zapisie, replay, integralność, odwołanie, UNMETERED i przedłużenie obu granic po testowym dopuszczeniu. Dodatkowy hook startowy ma kontrolę składni i nie jest aktywowany w Development. Wieloprocesowy przebieg z rzeczywistymi bindingami i całe wywołanie z Findera pozostają do odbioru. |
| T02 · Access by Presence | Propozycja E1 pozostaje podstawą uzgodnienia. Aktualna standardowa ścieżka czytania używa `knowledge.read`; bieżące Discovery dopuszcza metadane. Chronione uruchomienie globalnego zapisu wymaga uzgodnionego producenta i osobnego kontekstu SERVICE. Dowody C02 pozostają stosowalne do Discovery w ich zakresie. Trwały kontrakt BF-13/16–23 oraz dowody dla nowej organizacji, użytkownika i odwołania w trakcie refreshu są otwarte. |
| T03 · Finder | Kandydat ponawia istniejący chroniony odczyt po otwarciu, sygnalizuje sprawdzanie zapisanej historii i odrzuca odpowiedź z anulowanego odczytu. Rzeczywisty refresh, jedna wersja danych dla wykresu i metryk po readback, fallback po awarii dostawcy i P50/P95 UI pozostają otwarte. Baseline adaptera E1 zachowano. |
| T04 · Preview i Business DoD | SG2-FINDER i identyczność kandydata po przeniesieniu potwierdzone. Status Preview, cold BLS, live refresh, odczyt po restarcie i rzeczywista izolacja pozostają otwarte. Licencyjna podstawa D-22 jest stosowalna w swoim zakresie. |
| E1 · stosowalność nowych dowodów | Testy lokalne dają dowód regresyjny dla konkretnych przeplotów T02 i obu granic technicznego odnowienia. Dowody z Development i uzgodnienie producenta T03 pozostają otwarte. Pierwszy przebieg E1 zachowuje status CZĘŚCIOWY. |

**Wznowienie workspace.** Otworzyć SG2-FINDER i checkout na powyższej gałęzi. GitHub potwierdził właściciela i płatnika `profitia`, bezczynność 30 min, retencję 30 dni, pustą listę przekierowań. Obowiązujące porty SG2 to runtime `3001`, dashboard `3002`, PMOS `3201`. Po udostępnieniu autoryzacji PHR wykonać `node scripts/governance/development-workspace.mjs bind --project SG2 --parent /workspaces/history` z checkoutu i potwierdzić `check --require-config`. Node 24 i npm 11 są dostępne. Dostęp do prywatnego pakietu i PHR, konfiguracja PMOS, rejestracja sesji oraz port Preview oczekują. Udostępnić wyłącznie potrzebny port z widocznością Private, po kwalifikacji rzeczywistego originu i sesji. Aktywny rejestr przestrzeni wskazuje trzy profile i ich porty. Przydział konkretnego Codespace w ramach SG2 zapisuje ta Karta zgodnie z runbookiem.

**Skonsolidowany pakiet potrzebnych dopuszczeń E2.**

1. Ownerzy workspace i pakietów Profitia udostępniają tylko SG2-FINDER prawo odczytu prywatnej zależności `@profitia/cic-procurement@1.1.1` i właściwe uprawnienie do PHR. PMOS otrzymuje własne wiązanie Development. Sekrety pozostają w przeznaczonym dla nich chronionym magazynie.
2. ARCHITECTURE/GSL i Identity uzgadniają zakres z istniejącej propozycji E1. Autoryzowany moduł ma uprawniać do standardowego otwarcia. Producent utrzymuje odwoływalną delegację techniczną, właściwy audyt i izolację, a dopuszczony komponent ustala sesję HUMAN dla rzeczywistego prywatnego originu. Zweryfikować odczyt kanoniczny zwykłą rolą przez istniejący transport. Zgłoszenie otwarcia kierować do odrębnego dopuszczonego SERVICE.
3. Ownerzy Source i Market Data kwalifikują i dopuszczają dokładną zmianę 004 istniejącego Writera, techniczne dopuszczenie SQL035 dla API i Token oraz jawne dopięcie Persist i instalacji. Wymagane są hash kandydata, uprawnione role, ścisły ACL, powiązanie właściwej rewizji i dane testowe w SG2 Development. Po spełnieniu zależności pozyskać pełną rzeczywistą historię cold BLS i wykonać live refresh w ramach D-22, a na prywatnym Preview zweryfikować użytkownika, izolację i P50/P95. Zakres E3 wymaga odrębnego mandatu.


#### C03/E2 — kontynuacja Preview i integracji z 04.12.2026

Owner zaakceptował kierunek skonsolidowanych dopuszczeń i nakazał kontynuację bieżącego E2. Pierwsze rozliczenie E1, freeze projektu `055d5fd04d2b908a45651c4a5874603e6b8bbcb2` i checkpoint E2 [#1489](https://github.com/profitia/SG-dev/pull/1489) zachowują moc. Task kontynuacji `SG2-FINDER-C03-E2-PRIVATE-PREVIEW-CONTINUATION-20261204`, PMOS `cmx9edzgd00008873u0ybe1dy`. Etap pozostaje **CZĘŚCIOWY**. STOP przed C03/E3.

| Obszar | Wynik kontynuacji i otwarta zależność |
|---|---|
| Odtworzenie | [Kandydat 0c2036c4](https://github.com/profitia/SG-dev/tree/0c2036c482a7af1ab3e522ac19f5c4c4c6f27594) na gałęzi `sg2/finder-c03-e2-integration-20261204` publicznego repozytorium SG-dev i w SG2-FINDER ma identyczny SHA i drzewo `8b0eede1a5dea2cb5c654448c828498bab91f5a1`. Poprzedni kandydat `934d10462dfd18fc4f2d78d0cb30221add8f983e` jest jego przodkiem. Kopię Git i sumy dowodów potwierdzono przez odtworzenie poza Codespace. |
| T01 · Writer 004 | SHA-256 `ae7986520b998adfe32a521325600e2b276040cc920bf04e0c94a95ba07bcf84`. Obowiązuje dowód 31/31 dla dotychczasowych prób Writera. Odczyt Development potwierdził UNMETERED dla Token, API i Persist oraz ważność bieżącego Source, grantów i instalacji do 01.11.2027, 23:59:59 UTC. Funkcja odnowienia 004 nie jest zainstalowana, rola nie ma bezpośredniego EXECUTE SQL035. Potrzebne oddzielne dopuszczenie 004, przypięcie dokładnych kontrolek i test zwykłej roli po aktywacji. |
| T02 · Access by Presence | Propozycja E1 zachowuje jedną bieżącą autoryzację modułu po stronie produktu. Chronione uruchomienie Writera ma pozostać w dopuszczonym kontekście SERVICE z kontrolą odwołania. Oczekuje uzgodnienie producentów ARCHITECTURE/GSL/Identity oraz właściwe przyjęcie dokładnego źródła. Prognozy i PCI pokazują stosowalny wzorzec rejestracji rzeczywistego odbiorcy i chronionego odczytu. AppShell z UX/UI Optimization pokazuje wąski odczyt bieżącej sesji, z własnym zakresem originu. Żaden z tych zakresów nie przenosi uprawnień na Finder. |
| T03 · Jeden odczyt po zapisie | Writer zwraca projekcję wykresu i metryk z tej samej wersji kanonicznej i jednym identyfikatorem `verifiedVersion`. Przeszło 7/7 testów obejmujących nową próbę zgodności oraz dotychczasową analitykę. Brakuje podłączenia do rzeczywistego otwarcia kandydata przez dopuszczony transport, automatycznego renderu wyniku w Preview i pomiarów P50/P95. |
| T04 · Prywatne Preview | Dla originu `https://potential-space-succotash-x5jj67ggxg57fp5x9-3001.app.github.dev` Development zwrócił zero rejestracji. Codespace nie ma przekierowanego portu ani przypiętego dostępu do prywatnego pakietu npm. GitHub z Codespace zwraca 404 dla PHR. Publiczne zależności PMOS i lokalny klient bazy są gotowe. Wiązania PHR/PMOS, dopuszczony transport Identity/E1 i Market Read oraz rzeczywista sesja Ownera są warunkami uruchomienia. |
| Próba BLS | Odczyt kanoniczny dla `bls_wpu101504` potwierdził zero serii i zero obserwacji. To dowód stanu wejściowego. Cold acquisition, live refresh, kwalifikacja współbieżności z rzeczywistymi bindingami i pomiar P50/P95 czekają na dopuszczenie. |

**Przekazanie do właściwych operatorów.** Repozytorium i właściciel pakietu zapewniają dedykowany odczyt `@profitia/cic-procurement@1.1.1` i dostęp Contents do PHR wyłącznie w potrzebnym zakresie. Właściwy operator przypina konfigurację PMOS SG2 Development. ARCHITECTURE/GSL/Identity kwalifikują dokładny origin, uprawnienie do modułu i autoryzację zwykłego odczytu. Source/Market Data rozliczają dokładną migrację 004 z istniejącym Writerem i zakwalifikowanym pośrednikiem SERVICE. Propozycja metadanych Source dla dziesięciu ścieżek ma status PROPOSED i oczekuje na przyjęcie. Dopiero po tych krokach włączyć wymagany prywatny port, sprawdzić sesję Ownera i przeprowadzić odbiór E2 w rzeczywistym środowisku.


#### C03/E2 — natywny dostęp do pakietów i gotowość SG2-FINDER z 04.12.2026

Checkpoint `7765ef8b78d185a8ed45abfdbdf243d5555471bd`, kandydat `0c2036c482a7af1ab3e522ac19f5c4c4c6f27594`. Task kontynuacji `SG2-FINDER-C03-E2-NATIVE-PACKAGES-20261204`, PMOS `cmx9ffag00000xgx28n2uhwy2`. C03/E2 pozostaje **CZĘŚCIOWY**. Zachowano dowody 31/31 i 7/7 oraz izolowany checkout. STOP przed C03/E3.

- GitHub REST potwierdził publiczną widoczność repozytorium SG-dev. Poprzedni opis jego gałęzi jako prywatnej był błędny. Prywatność portu Preview jest odrębnym ustawieniem Codespaces.
- W ustawieniach trzech prywatnych pakietów potwierdzono po jednym istniejącym wpisie `profitia/SG-dev` z rolą **Read** w **Manage Codespaces access**. Pakiety z przypiętymi wersjami to [cic-procurement 1.1.1](https://github.com/users/profitia/packages/npm/cic-procurement/settings), [cic-core 1.6.0](https://github.com/users/profitia/packages/npm/cic-core/settings) i [advisory-widget 1.0.0](https://github.com/users/profitia/packages/npm/advisory-widget/settings). Ustawień pakietów nie zmieniano. Mechanizm działa na poziomie repozytorium startowego. [Dokumentacja GitHub](https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility#ensuring-github-codespaces-access-to-your-package).
- Po jednokrotnym wznowieniu dedykowanego Codespace i potwierdzonym zachowaniu checkoutu wciąż brakowało `NPM_TOKEN` i `NODE_AUTH_TOKEN`. Zwykła tożsamość Codespace otrzymała 403 z oficjalnego API metadanych GitHub dla wersji 1.1.1 z powodu braku `read:packages`. Izolowana próba do npm bez poświadczenia zwróciła 401. Sam wpis Read został potwierdzony. Skuteczna instalacja prywatnego pakietu w tym Codespace pozostaje otwarta.
- Zatwierdzony `.npmrc` wskazuje `npm.pkg.github.com` i podstawia `NPM_TOKEN` tylko dla tego hosta. Wariant awaryjny wykorzystuje osobisty sekret `NPM_TOKEN` ograniczony do `profitia/SG-dev` i dedykowany PAT classic o zakresie `read:packages`. Po udostępnieniu poświadczenia ponownie sprawdzić przypiętą wersję i uruchomić instalację z lockfile, z wyłączonymi skryptami zależności w sesji z sekretem. [Ustawienia sekretów Codespaces](https://github.com/settings/codespaces).
- PHR dla bieżącej tożsamości Codespace zwraca 404. Niezależny odczyt Development nadal pokazuje zero aktywnych rejestracji dokładnego originu i brak instalacji Writer 004. Token, API i Persist mają po jednej aktywnej polityce UNMETERED. Rejestr kontrolowany nie zawiera dopuszczenia obejmującego dokładny plik 004. Chwilowe wznowienie pakietów nie zastępuje dopuszczeń PHR/PMOS, Identity/E1, Market Read ani przyjęcia przez ARCHITECTURE/GSL/Identity produktu Access by Presence. Próby cold BLS, live refresh i użytkowy odbiór Preview pozostają zależne od tych ścieżek.


#### C03/E2 — instalacja i utrzymanie dostępu npm z 04.12.2026

Checkpoint `7c2a4afc60f9fd521136da9bcaea956feb2b9cae`, kandydat `0c2036c482a7af1ab3e522ac19f5c4c4c6f27594`. Task kontynuacji `SG2-FINDER-C03-E2-NPM-SETUP-20261204`, PMOS `cmx9fxuan0000j4atpjqwjyg1`. Stan C03/E2 **CZĘŚCIOWY**. STOP przed C03/E3.

- Po konfiguracji osobistego sekretu `NPM_TOKEN` ograniczonego do `profitia/SG-dev` jednokrotnie wznowiono SG2-FINDER. Potwierdzono obecność sekretu, odczyt wersji `@profitia/cic-procurement@1.1.1`, `@profitia/cic-core@1.6.0` i `@profitia/advisory-widget@1.0.0` oraz instalację z lockfile dla dokładnego kandydata. Główny checkout pozostał czysty.
- Odtworzono oba klienty Prisma i uzyskano **PASS** dla TypeScript w izolowanej kopii tego samego kandydata z faktycznie zainstalowanymi pakietami. Kompilację uruchomiono po usunięciu poświadczeń z jej środowiska. Dowody 31/31 i 7/7 zachowano.
- PHR nadal zwraca 404 dla tożsamości Codespace. Pakiety i narzędzia PMOS są dostępne, a połączenie PMOS właściwe dla tego Codespace oczekuje. Odczyt Development wykazał zero aktywnych rejestracji dokładnego originu SG2-FINDER, istnienie kanonicznej roli Market Read przy braku wiązania w tej przestrzeni oraz brak instalacji 004. Token, API i Persist zachowują trzy aktywne polityki UNMETERED. Port 3001 oczekuje na dopuszczenie. Otwarte pozostają przyjęcie przez producentów Access by Presence, integracja otwarcia z Writerem oraz rzeczywisty cold BLS, live refresh i odbiór wykresu i metryk.

**Standard npm dla SG2-FINDER.** Właściciel pakietów utrzymuje rolę `Read` w **Manage Codespaces access**, a właściciel poświadczenia utrzymuje dedykowany osobisty sekret `NPM_TOKEN` wyłącznie dla repozytorium `profitia/SG-dev`. Poświadczenie ma zakres odczytu pakietów i jest przekazywane w procesie npm do hosta `npm.pkg.github.com` przez istniejący `.npmrc`. W dokumentacji i dowodach zapisywać nazwę, przypisanie, sprawdzoną obecność i wyniki odczytu. Wartość pozostaje w magazynie sekretów GitHub. [Ustawienia Codespaces](https://github.com/settings/codespaces).

Przy odnowieniu zastąpić istniejący sekret o tym samym zakresie, wznowić przestrzeń po zakończeniu bieżących procesów po sprawdzeniu checkoutu i potwierdzić przypięte wersje. Instalować przez `npm ci --install-links --ignore-scripts --no-audit --no-fund` z istniejącym lockfile i zweryfikować faktyczne wersje. Generatory, kompilację i runtime uruchamiać ze środowiska bez poświadczenia npm. Przy 401 sprawdzić obecność i ważność sekretu, a przy 403 sprawdzić zakres odczytu oraz zachowany wpis Read. PHR, PMOS, Identity/E1, Market Read i Writer zachowują własne odrębne wiązania.
