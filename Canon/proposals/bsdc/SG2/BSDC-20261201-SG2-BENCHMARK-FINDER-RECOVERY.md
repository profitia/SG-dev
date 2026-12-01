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
| Formalny closeout | IN_PROGRESS; publikacja tej Karty / AS-BUILT i kanoniczny PMOS/PHR/MEMOROS są końcową czynnością E2 |
| AS_BUILT_STATUS | IN_PROGRESS — [kumulatywny AS-BUILT](BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY-AS-BUILT.md), v1.0 |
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
|F2|USTALONE|Aktywny BSDCv1.3; routing i Sourcefreeze wykonane; niezależny review GSL i recovery lokalnych zabezpieczeń zapisany, pełna kwalifikacja release pozostaje wymagana.|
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
| E2-T04 / SG2 | Po T03: oil/copper/WTI,metadata,kryteria,wybór,kontekst, audyt, regresje; FINAL-AS-BUILT i profilowe closeout | Funkcjonalnie DONE 20:48–21:13Z; publikacja dokumentów / PMOS/PHR/MEMOROS IN_PROGRESS |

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
| FINAL-AS-BUILT | Kumulatywny opis, publikacja/readback/freeze, właściwe PMOS/PHR/MEMOROS | IN_PROGRESS; dokument obok Karty, końcowy odczyt i profilowe potwierdzenia nie są zastępowane tym tekstem |

Funkcjonalne dowody: realne UI 01.12.2026 20:48–20:55Z; końcowy AppShell/prepared Brent smoke około21:13Z. Copper request `d372cb1f-a79c-43cc-8379-ed0a25188df7`, WTI `98119ed4-d7b2-4385-9e7f-ea186b53c6dd`, oil `1cb5a47e-26a7-4cc1-a19d-316ecff6c204`, advanced `603c6447-7d9d-4578-bb45-850603e21244`. Kontekst ma osobne przyjęcia i rzeczywiste wywołania Source. Szczegóły liczników, kodu i eksploatacji w AS-BUILT. Pakiet lokalny `artifacts/finder-e2-20261201` zawiera BUSINESS-ACCEPTANCE-RESULTS.json, niezmienione oryginalne proofZIP, SQL execution logs i cztery screenshoty; nie zawiera eksportu sekretów w dokumentacji.

## 6. Cykl, AS-BUILT, utrzymanie i LCC

| Cykl | Wynik / baseline / freeze |
|---|---|
| C01 / Recovery E1+E2 /01.12.2026 | Funkcjonalny wynik VERIFIED, zakres bez obniżenia DoD; pierwszy kumulatywny AS-BUILT v1.0. Freeze i publikacja zostaną potwierdzone odczytem rzeczywistego commita, bez wymyślania własnego SHA. |

LCC: od przekazania do użytkowania baseline to c51 + Rootpolicyv3 / Sourcepolicyv2 / revision421 / binding63,65,5 / delegationSaaSv2. Stan technicznego lease 31.12.2026 20:22:49.745937Z, zwykła rola CURRENT. Dalsze obserwacje odnoszą się do tej samej Karty, z zachowaniem mandatów. Nie ma funkcjonalnego otwartego blokera. POST-E2-REVIEW-01 (pełny prywatny Preview) pozostaje niezależną pracą architektoniczną, nie warunkiem tej naprawy. Przyszłe poszerzenia licencji/produktu wymagają właściwej decyzji.

Następny krok: chroniona publikacja tej Karty i AS-BUILT, readback freeze, następnie istniejący kanoniczny PMOS/PHR/MEMOROS. Nie uruchamiać ponownie productCI, SQL ani deploymentu z powodu samej dokumentacji.

### Freeze C01

AS-BUILT v1.0: [niezmienna rewizja fc197937693ba0caccb06f626a875bd9c823c9ac](https://github.com/profitia/SG-dev/blob/fc197937693ba0caccb06f626a875bd9c823c9ac/Canon/proposals/bsdc/SG2/BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY-AS-BUILT.md). Branch/ref odczytany na GitHub; authority-main readback oraz finalne PMOS/PHR/MEMOROS pozostają końcową czynnością E2.
