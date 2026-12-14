# Karta Projektu BSDC — Platform Knowledge

| Pole | Wartość |
| --- | --- |
| initiativeId | BSDC-20261129-ARCH-PLATFORM-KNOWLEDGE |
| projectKey / profil prowadzący | ARCHITECTURE / Architecture Platform |
| Nazwa istniejącej inicjatywy | Platform Knowledge — SpendGuru 2.0 |
| Repozytorium / authority | profitia/SG-dev / main |
| Stała ścieżka PDR | Canon/proposals/bsdc/ARCHITECTURE/platform-knowledge.md |
| Akceptacja projektu i roadmapy | OWNER_ACCEPTED — projekt i roadmapa C01 wraz z Business DoD. [Decyzja F3 dla dokładnej rewizji v0.2](https://github.com/profitia/SG-dev/blob/cc53e7e6c434855233ed3819b9bc972bc9ec71c1/Canon/proposals/bsdc/ARCHITECTURE/platform-knowledge.md). C4 i F2 pozostają W_TRAKCIE. |
| Status rozwiązania biznesowego | OWNER_APPROVED — kanon v1.0 rewizja 4 i harmonogram z 11.11.2026; nie oznacza odbioru produktu |
| Stan wykonania produktu | CZĘŚCIOWY / E2-T07 WZNOWIONY. TECHNICAL DEPLOYMENT SUCCESS nieosiągnięty. |
| Bieżący obszar BSDC | F3 rozliczone na dokładnej rewizji v0.2. Otwarte C4 i F2. Development wznowiony w zakresie E2-T07. |
| Historyczny początek | Najpóźniej 2026-11-11: zaakceptowany kanon, harmonogram i rozpoczęta realizacja E1; wcześniejsza dokładna data koncepcji NIEUSTALONA |
| Retrospektywne objęcie BSDC v1.2 | 2026-11-29, jawna decyzja Ownera; nie przypisuje BSDC pracom wykonanym wcześniej |
| Utworzono / zaktualizowano | 2026-11-29 / 2026-12-13, Europe/Warsaw |
| Ostatnia zweryfikowana podstawa source | 6f62e0750ebd72fd627daff31d56748b5985e39c; bieżąca rewizja samej Karty wynika z historii Git, bez fikcyjnego SHA własnego przyszłego commita |
| Owner biznesowy | Profitia / Tomasz Uściński |
| Owner techniczny | Architecture Platform; integracje zachowują ownerów SG2, SRM, CIC i Identity |
| Cykl | C01 — istniejący pierwszy cykl v1, nadal nieodebrany; adopcja metodologii nie tworzy C02 |
| Bieżący mandat | Wznowienie E2-T07 po closeout przygotowania Development. Obowiązuje model Native Restart, Snapshot SDK i Parallel Development. |
| Wykonawca Development | [Codespace 55293573](https://super-duper-space-engine-97ppvrggx9g4397g4.github.dev/) · SG-dev Architecture · §8.1. |
| Task przygotowania | ARCH-PK-NATIVE-PREP-20261213 · PMOS cmxm772240000wipj1oytc5jn · §8.1. |
| Historyczny taskId adopcji BSDC | ARCH-PK-BSDC-RETROSPECTIVE-20261129 |
| Host rozmowy adopcji BSDC | 01a1e7fb-aa2e-7501-b3d7-5f42be90cb14 |
| Historyczna rejestracja dokumentacyjna PMOS | cmx1qh0sc000099d33z9uqrol; osobna od otwartych zadań produktu |
| PMOS conversationId dokumentacji | pmos-task-v2:e8f9129850abf0979dc5048eae829dbbf61b0393182b2d4d6d5099ab6eabe4d6 |
| Continuity dokumentacji | ARCHITECTURE: PMOS + PHR wymagane; MEMOROS disabled według profilu, nie DELIVERED |
| Ostatnia odebrana wersja AS-BUILT | BRAK — nie potwierdzono końcowego odbioru C01 |
| Planowana stała ścieżka AS-BUILT | Canon/proposals/bsdc/ARCHITECTURE/platform-knowledge-as-built.md — plan, pliku jeszcze nie utworzono |
| AS_BUILT_STATUS | PLANNED |
| FINAL-AS-BUILT | DO_POTWIERDZENIA; jawnie dodany przez Ownera 29.11.2026 |
| Warunek wykonawczy | Aktualny mandat z 13.12 obejmuje wyłącznie E2-T07. Chronione aktywacje wymagają odrębnych, aktualnych dopuszczeń. STOP po rozliczeniu E2-T07. |

## 1. Potrzeba i oczekiwany Business Outcome

Profitia potrzebuje wspólnej biblioteki wiedzy domenowej, a użytkownik SpendGuru — bezpiecznego wykorzystania własnych dokumentów i, po włączeniu, pamięci między rozmowami. Duże materiały mają być automatycznie przetwarzane w całości, z rozliczeniem pokrycia i braków, zamiast wymagać ręcznego zarządzania fragmentami. Asystent i inni uprawnieni odbiorcy powinni otrzymywać potrzebny, ograniczony budżetem kontekst wraz z prawdziwymi źródłami.

Docelowy rezultat C01 na Development pozostaje niezmieniony:

**upload → automatyczne opracowanie → trwały zapis wiedzy → naturalne pytanie lub podsumowanie → uprawniony kontekst CIC/ACG → odpowiedź ze źródłami → skuteczne wycofanie lub usunięcie.**

Dwa obowiązkowe scenariusze: operator publikuje wiedzę wspólną wykorzystywaną przez uprawnionego użytkownika; użytkownik przesyła własny duży dokument, otrzymuje odpowiedź/podsumowanie i może korzystać z dozwolonej wiedzy w kolejnej rozmowie. Prywatność, opt-in pamięci, cofnięcie praw i likwidacja konta muszą działać w całym przepływie. Źródła: [CANON] §1–4, §28–32, [PLAN] §1, §4–9.

Sukces całego produktu wymaga wszystkich kryteriów §29 kanonu i historycznych E3-01–E3-19, rzeczywistych wersji Development oraz właściwego closeout. CI PASS, merge, LIVE i HTTP 200 są odrębnymi dowodami technicznymi. Przyrost wartości biznesowej nie został jeszcze zmierzony; nie deklarujemy poprawy jakości odpowiedzi, oszczędności czasu ani pełnego Business Outcome.

### 1.1. Ograniczony kamień milowy techniczny E2

Polecenie kontynuacji z 17.11.2026 obejmuje techniczne uruchomienie biblioteki: operator importuje, Worker automatycznie przetwarza, PostgreSQL/pgvector utrwala wiedzę, operator publikuje, autoryzowany retrieval i rzeczywisty kontrakt CIC/adapter ACG zwracają kontekst, a wycofanie odcina użycie wraz z cache. Odmowy, persistence, koszt, retencja, recovery i monitoring pozostają obowiązkowe.

Owner nie wymagał w tym mandacie pełnej eksperckiej oceny odpowiedzi asystenta, prywatnej biblioteki w UI SpendGuru, pełnej pamięci i cyklu życia konta E3. To ograniczenie mandatu technicznego **nie usuwa** kryteriów formalnego E2 i pełnego v1. Kamień milowy techniczny ma osobne rozliczenie E2-T07; formalne domknięcie E2 to E2-T08. Żaden z nich nie jest obecnie PASS.

### 1.2. Jedno źródło stanu

Ta Karta jest od 29.11.2026 centralnym, aktualizowanym dokumentem planu, wykonania, decyzji i wznowienia. [CANON] pozostaje źródłem normatywnym funkcjonalności. [PLAN] zachowano bez zmian jako historyczną podstawę zatwierdzonej roadmapy; jego §7–8 nie będą drugim niezależnie aktualizowanym rejestrem. PMOS/PHR i dowody source/CI/release pozostają autorytatywne w swoich zakresach; Karta prowadzi do nich i nie przepisuje immutable receipts.

## 2. Przyjęte rozwiązanie i granice

### 2.1. Funkcjonalności zatwierdzonego v1

- Operator: upload dopuszczonego dokumentu, metadane i ograniczenia źródła, monitoring postępu, pokrycia i braków, wynik opracowania, publikacja całego kompletnego materiału, wycofanie i usunięcie. Bez zatwierdzania chunków, embeddingów lub każdej partii.
- Użytkownik SpendGuru: automatyczny import w dopuszczonym miejscu hosta, prywatna wiedza właściciela UserID, naturalne pytania, pełne podsumowanie i źródła. OrganisationID nie nadaje prawa do prywatnej biblioteki.
- Pamięć: dopiero po czytelnym opt-in, z pochodzeniem, aktualizacją, korektą, przeglądem, wyłączeniem i usunięciem. Pełna historia rozmów pozostaje u jej obecnego właściciela.
- Silnik: PDF, DOC/DOCX, PPT/PPTX, TXT i MD/Markdown; Google Docs po eksporcie. Sprawdzenie prawdziwego formatu, izolowane parsery/OCR, struktura, tabele i wykresy z jawnymi ograniczeniami, podział przed analizą AI, wszystkie partie, zachowana odczytana treść, rzeczywiste embeddingi i wyszukiwanie tekstowe/wektorowe.
- Dane: jeden logiczny PostgreSQL/pgvector, prywatny storage oryginałów, trwała kolejka w bazie, checkpointy, ograniczone próby i fencing; weryfikacja generacji przed przełączeniem indeksu. Nie budujemy nowej bazy dla każdego użytkownika ani osobnego Redis bez zatwierdzonej potrzeby.
- Kontekst: CIC planuje potrzebę; Platform Knowledge wyszukuje i szereguje; ACG autoryzuje, ogranicza i agreguje; host uwzględnia pełne okno modelu, metadane i cytowania. Znany documentId nie zastępuje odkrycia wiedzy naturalnym pytaniem.
- Jakość: pokrycie źródła, techniczna gotowość i jakość retrieval są odrębne. Brak trafienia, brak wystarczających dowodów, wynik częściowy i niedostępność są rozróżniane. Nie tworzy się fikcyjnych stron lub cytowań ani odpowiedzi rzekomo opartych na źródle z wiedzy ogólnej modelu.
- Prawa: aktualność, ranga, prawa do przetwarzania/ekspozycji i ograniczenia źródłowe dziedziczą się na pochodne, pamięć i wyniki. Nieznana klasyfikacja nie przypisuje organizacji i nie rozszerza uprawnień. UserID nie znosi K4/K5.
- Cykl danych: oryginał usuwany po potrzebnym przetwarzaniu, maksymalnie 24 h od uploadu; zachowana reprezentacja umożliwia RAG. Prywatna wiedza i pamięć mają 180 dni według merytorycznego użycia. Skan techniczny nie odnawia retencji. Likwidację konta inicjuje centralne Identity, również bez sesji i podczas zadania, bez odtworzenia wiedzy przez spóźniony wynik.

Normatywny szczegół pozostaje w [CANON] §5–30. Powyższe odwzorowanie nie zmienia akceptacji rewizji 4.

### 2.2. Uzasadnienie wyboru i wyłączenia

Zaakceptowano adaptację odpowiednich mechanizmów Memoros oraz rozszerzenie istniejących kontraktów i usług, przy zachowaniu niezależnego produktu Platform Knowledge. Nie kopiujemy serwera/bazy Memoros i nie tworzymy alternatywnego Identity, E1, uprawnień, historii czatu ani cenników. Producent ma neutralne wersjonowane API; ACG jest pierwszym, lecz nie jedynym odbiorcą. Istniejące Neon, Render, OpenAI, Sentry i trwałe zadania ograniczają liczbę zasobów. Uzasadnienie historyczne: [CANON] §4–6, §30; [S1].

Poza obowiązkowym v1 pozostają biblioteka organizacyjna i współdzielenie materiałów prywatnych, konektory pocztowe/dyskowe, fine-tuning, rozbudowana ontologia i frontend, ręczna administracja chunków, obowiązkowy reranking każdego pytania oraz nowy silnik wyszukiwania bez pomiarów. Osobny zakres E3 nie zostaje wycięty z v1 przez węższy mandat techniczny E2.

### 2.3. Stan faktyczny i granice świeżości

| Warstwa | Potwierdzony fakt | Źródło i ograniczenie |
| --- | --- | --- |
| Kanon i plan | Kanon rew.4 oraz trzyetapowy plan przyjęte 11.11.2026 | Commity 5b44d20df57ae227b9bf13aa05f0d5ab7300a2c4 i d88adf594dfa51cd2011c2567dfc5f6506f6ffc1; [DEC-CANON], [DEC-PLAN] |
| E1 | Zakończony; foundation nie przetwarzał dokumentów | [S1], [PLAN] §7; nie cofamy wyniku E1 z powodu późniejszych błędów E2 |
| Źródła R6 | #1019, #1033 i #1034 przyjęte jako spójny skład do main 2f77dcd19a5ba0bb4dd4c30ed375f4c1d3213586; aplikacja cfa76c865083b43d14408f4bbfa27b2287c03972 | Odczyt GitHub 29.11.2026; exact-source CI 44365374661 i main CI 44370565964; [R6] |
| Historyczny #1035 | Nadal OPEN / DRAFT, head df0384c9d48880c03b0355ec4e31b4ca5201b0d8 | Odczyt GitHub 29.11; materiał propozycji i decyzji, nie scalony stan wykonania |
| CIC #24 | MERGED, merge b56a2efb5aa0a8affea48cded2edf68d19518b12 | Odczyt GitHub 29.11; kontrakt planowania, nie pełny live przebieg asystenta |
| API / panel | Render srv-dbq6n2m7bikc73dmvs8g, dep-dbv005d6e07s73aa20mg, LIVE na cfa76c… | Świeży odczyt Render 29.11; nie wykonano nowego testu UI lub produktu |
| Worker | Render srv-dbq6njec6qcc738fjf50, dep-dbuvu2etlv9c73fc63og, LIVE na cfa76c… | Świeży odczyt Render 29.11; LIVE nie potwierdza udanego E2E |
| Identity / baza produktu | Historycznie zainstalowano SQL001 produktu i centralne SQL015/016, 2 product bindings, 2 central receivers i 11 ograniczonych grantów operatora | [R6], [PAUSE]; brak nowego zapytania do bazy produktu, kontroli grantów lub deploymentu Identity w zadaniu dokumentacyjnym |
| Import | Trzy rzeczywiste autorskie TXT, ekstrakcja, cognition, po jednym chunku i rzeczywistym embeddingu na źródło; sześć udanych płatnych wywołań | [R6]; każde zadanie wyczerpało trzy próby na VERIFY; brak publish/retrieval/CIC/withdraw PASS |
| Koszt | Ostatni zapis: 508 microUSD = 0.000508 USD, reserved=0; limit 10 USD łącznie / 1 USD dokument | Historyczny ledger 18.11, nie świeży odczyt rachunku lub stanu budżetu 29.11; nie wywołano OpenAI |
| Monitoring | Rzeczywiste JOB_FAILED i RETENTION_FAILED dotarły do Sentry | [R6]; nie oznacza usunięcia błędów lub świeżego health audit |
| R7 runtime | #1208 OPEN / DRAFT, head 00bbfe13c2de47f1ae266fb37c63fce0bef3ceb6, niescalony | Świeży GitHub 29.11; engine CI 44427438843 SUCCESS dla tego HEAD |
| R7 weryfikator | #1214 OPEN / DRAFT, head 3ccd8e160ed03988b901783f8b39cc64dc19d0aa, niescalony | Świeży GitHub 29.11; Governance i 5 owner CI SUCCESS, Platform 44518244365 FAILURE; nie uruchomiono ponowień |
| Pauza | execution-resume.json nadal PAUSED_BY_OWNER | Odczyt w Codespaces 29.11 + [PAUSE]; dokumentacyjny mandat nie zmienia tej flagi |
| Pełny odbiór | TECHNICAL DEPLOYMENT SUCCESS, formalne E2 i E3 niepotwierdzone | Brak pełnego udanego przebiegu i closeout produktu. E3 NIE_ROZPOCZĘTY |

## 3. Checklista BSDC A–F — wszystkie 29 kryteriów

Statusy odnoszą się do ustaleń projektowych i jakości ich udokumentowania, nie do ukończenia implementacji. A–F to obszary BSDC; E1/E2/E3 w roadmapie to historyczne etapy realizacji.

| ID | Kryterium | Status | Ustalenie i źródło |
| --- | --- | --- | --- |
| A1 | Rzeczywista potrzeba użytkownika | USTALONE | Wspólna i prywatna wiedza z dużych dokumentów oraz świadoma pamięć; §1, [CANON] §1–3 |
| A2 | Odbiorcy, kontekst i decydent | USTALONE | Operator Profitii, użytkownik SpendGuru, uprawniony odbiorca API; Owner Profitia; §1 i §4 |
| A3 | Sprawdzalny Business Outcome | USTALONE | Dwa rzeczywiste scenariusze Development, cały §29 i E3-01–19; §5.1/5.5, [PLAN] §6/8 |
| A4 | Wartość, priorytet i granice | USTALONE | v1 oraz węższy techniczny mandat E2 rozdzielone; §1.1, §2.2; brak fikcyjnej miary oszczędności |
| B1 | Istniejące komponenty, kod i usługi | USTALONE | Kanon, foundation, publiczne kontrakty, PR/CI, PHR, journal i Render odczytano w zakresie potrzebnym do rekonstrukcji; §2.3 |
| B2 | Fakty, hipotezy i braki | USTALONE | Każdy snapshot ma datę i ograniczenie; historyczny bloker nie jest nową diagnozą obecnego main; §2.3 i §7 |
| B3 | Reuse / extension / integration / new build | USTALONE | Adaptacja Memoros, własny PK runtime/API, reuse Identity/E1/ACG/Neon; §2.2 i [CANON] §4–6 |
| B4 | Wybrany wariant i uzasadnienie | USTALONE | Jeden logiczny magazyn, trwałe zadania, neutralny kontrakt, istniejące usługi; bez dodatkowej bazy/Redis/Identity; [CANON] §5–6/30 |
| C1 | Pełny scenariusz od wyzwalacza do wyniku | USTALONE | Operator i prywatny użytkownik, w tym cofnięcie lub usunięcie; §1, §2.1 |
| C2 | Wejścia, walidacje, wyniki i edge cases | USTALONE | Formaty, coverage, PARTIAL, prawa UNKNOWN/K4/K5, brak dowodów, spóźniony wynik; §2.1, [CANON] §7–28 |
| C3 | Zakres pierwszej pełnej wersji i wyłączenia | USTALONE | Pełny v1 zachowany; techniczny E2 nie jest formalnym odbiorem E3; §1.1, §2.2 |
| C4 | UI: wzorce MagicPath, przepływ, stany, responsywność i klasyfikacja | W_TRAKCIE | E2 ma panel produktu i historyczny błąd Clerk/CSP, E3 UI nieodebrane. Brak dowodu pełnego powiązania MagicPath i responsywności. Nie oznaczono N/D; obecny mandat nie uruchamia audytu UI. Właściciel wykonania: ARCHITECTURE/SG2; E2-T04, E3-T01 |
| C5 | Odbiór rzeczywistego użytkownika | USTALONE | Warunki odbioru są określone, ich wykonanie pozostaje otwarte; §5.5 i [PLAN] §5–8 |
| D1 | Profil, ownerzy i granice | USTALONE | ARCHITECTURE prowadzi PK, SG2 host/SDK consumer, SRM SDK consumer, CIC plan, Identity autorytet; §4 |
| D2 | Code Routing i Code State | USTALONE | Dokładny path tej Karty: Governance Source Layer / ALIGNED, preflight PASS na 6f62e075…; kod produktu odczytano jako istniejący, bez mandatu zapisu; §4.2 |
| D3 | Rzeczywiste drzewo monorepo | USTALONE | §4.1 rozróżnia istniejące źródła, integracje oraz jedyny nowy dokument; AS-BUILT tylko planowany |
| D4 | Kontrakty i granice producent–konsument | USTALONE | Publiczny PK 0.2.0 (akceptuje query0.1), ACG2.3.0, plan CIC, Root/Identity/E1 i host; §4.3, [RUN-E2], CIC#24 |
| D5 | Własność, prywatność, dane i dostęp | USTALONE | UserID, K4/K5, server verified E1, delegacja Workera i centralny lifecycle; §2.1/4.3. Kontrakt nie oznacza adopcji live |
| D6 | Środowiska, zasoby, bezpieczeństwo, koszt i recovery | USTALONE | Development only, istniejące usługi/role, limity i LKG/recovery z ograniczeniami; §4.4, §5.3, [S1], [R6] |
| E1 | Krótka sekwencja etapów rezultatowych | USTALONE | Trzy historyczne etapy zachowano bez renumeracji; §5.2, [PLAN] §4–6 |
| E2 | Działający rezultat każdego etapu | USTALONE | Przygotowanie → biblioteka → pełny SpendGuru; szczegółowe taski i DoD w §5.2 |
| E3 | Zależności, ownerzy, zgody i mandaty | USTALONE | §5.3 i §6: ważne historyczne GO zachowane, produkt w pauzie, przyszłe etapy na osobne polecenie |
| E4 | Testy, dowody i odbiór | USTALONE | Dokładne CI źródeł/main, techniczny E2E, negatywne przypadki, profil jakości i pełne scenariusze; §5.2/5.5 |
| E5 | Koszty, ryzyka i czas do wyniku | USTALONE | Znany budżet i historyczny koszt; brak wiarygodnej daty ukończenia oznaczono DO_OSZACOWANIA; §5.3; nie tworzymy fikcyjnej estymaty |
| E6 | Pełna roadmapa i rejestr w PDR, FINAL-AS-BUILT | USTALONE | §5 obejmuje wszystkie etapy/taski/DoD/zależności, historię wykonania, odbiór i jeden plan AS-BUILT. Rozszerzenie jawnie zatwierdzone przez Ownera 29.11 |
| F1 | Decyzje, ograniczenia i niepewności | USTALONE | §6/7 zachowują decyzje historyczne, zakresy GO, wyniki negatywne i granice świeżości |
| F2 | Spójność całego PDR z kanonami, routingiem i UX | W_TRAKCIE | Baza biznesowa i routing dokumentu zgodne; pełnego dowodu UI z C4 brakuje. Nie deklarujemy pełnej zgodności wszystkich warstw na podstawie samej publikacji Karty |
| F3 | Zapis akceptacji projektu i roadmapy w jednej Karcie | USTALONE | Dokładne historyczne akceptacje projektu/roadmapy z 11.11 zachowano w §6. Owner 13.12.2026 zaakceptował zintegrowany projekt i roadmapę C01 z Business DoD. [Rewizja v0.2](https://github.com/profitia/SG-dev/blob/cc53e7e6c434855233ed3819b9bc972bc9ec71c1/Canon/proposals/bsdc/ARCHITECTURE/platform-knowledge.md) · commit cc53e7e6c434855233ed3819b9bc972bc9ec71c1 · blob 21803f4a25de502bbbfac5876523dd95e922a1a2. C4 i F2 zachowują własne otwarte kryteria. |
| F4 | Handoff do właściwej egzekucji | USTALONE | §8: taski E2-T01–08, pause journal, źródła, realne blokery, obowiązujący wrapper i osobny mandat |

**Podsumowanie: 26 USTALONE, 3 W_TRAKCIE; A 4/4, B 4/4, C 4/5, D 6/6, E 6/6, F 2/4.** Brakujące potwierdzenie UI i akceptacja całej nowej Karty nie są zamaskowane jako pełne zakończenie BSDC ani jako ponowna konsultacja przyjętego projektu.

## 4. Architektura, ownership i kontrakty

### 4.1. Drzewo monorepo

Drzewo ustalono z drzewa Git authority 6f62e075… i przyjętego R6; wpisy opisują stan źródeł, nie deklarację odbioru runtime.

~~~text
profitia/SG-dev
├── apps/
│   ├── platform-knowledge-runtime/      [ISTNIEJE; ARCHITECTURE]
│   │   ├── src/{server,admin,worker,processing,knowledge,retention,...}.mjs
│   │   ├── src/{parser,sandbox}.py
│   │   ├── db/migrations/               [ISTNIEJE; SQL001; dodatek R7 w niescalonym #1208]
│   │   ├── scripts/                    [ISTNIEJE; migrate, verify-development]
│   │   ├── deployment/                 [ISTNIEJE; historyczne manifesty/dowody]
│   │   └── test/                       [ISTNIEJE; dowody silnika ≠ live odbiór]
│   ├── identity-runtime/               [ISTNIEJE; ARCHITECTURE / centralne Identity/E1]
│   ├── sg-runtime/                     [ISTNIEJE; SG2; integracja hosta E3]
│   ├── srm/                            [ISTNIEJE; SRM; adopcja wspólnego SDK]
│   └── pmos/                           [ISTNIEJE; wyłącznie continuity, nie baza produktu]
├── packages/
│   ├── platform-knowledge-contracts/   [ISTNIEJE; ARCHITECTURE; publiczny producent]
│   ├── platform-knowledge-core/        [ISTNIEJE; ARCHITECTURE; core i corpus]
│   ├── assistant-context-gateway/      [ISTNIEJE; ARCHITECTURE; adapter/agregacja]
│   ├── assistant-context-contracts/    [ISTNIEJE; ARCHITECTURE; współdzielone kontrakty]
│   └── platform-contracts/             [ISTNIEJE; ARCHITECTURE; Root/Identity/E1/SDK]
├── .github/workflows/platform-knowledge-ci.yml [ISTNIEJE; chronione CI; bez zmian]
└── Canon/
    ├── v1.0-platform-knowledge-business-and-architecture-canon.md [ISTNIEJE; bez zmian]
    ├── runbooks/platform-knowledge-development-delivery-plan-v1.md [HISTORYCZNA BAZA; bez zmian]
    └── proposals/bsdc/ARCHITECTURE/
        ├── platform-knowledge.md       [NOWY; jedyny target dokumentacyjny]
        └── platform-knowledge-as-built.md [PLANOWANY; NIE UTWORZONO]

profitia/conversational-intelligence-core
├── packages/cic-core/src/knowledge.ts [ISTNIEJE; CIC; plan wiedzy, PR#24]
└── docs/Platform-Knowledge-Context-Planning-v1.md [ISTNIEJE; CIC; własne repo/PMOS]
~~~

### 4.2. Routing i wpływ publikacji

Dokładny jedyny target publikacyjny: Canon/proposals/bsdc/ARCHITECTURE/platform-knowledge.md. Aktualny resolver i preflight z 29.11: Governance Source Layer / ALIGNED, bez nested LEGACY override. ARCHITECTURE_STATE_GATE: PASS dla dokumentu. ACTUAL: nowy PDR rekonstruuje istniejący produkt; klasyfikacja zmiany TRANSITIONAL nie dotyczy tej publikacji, legacy write exception niewymagany.

Robocza ocena ryzyka tej publikacji to **R4 — chroniona dokumentacja governance**, mimo braku zmiany reguł, aplikacji lub runtime. Nie używa się wąskiej ścieżki R1 z Development & Release Optimization. Transport ARCHITECTURE/source: gałąź architecture/, manifest + routing + require-begin + dokładne CI kandydata + wynikowy main. Publikacja nie zmienia manifestu, SDK, workflow, aktywnych kanonów, usług lub uprawnień. Auto-merge pilota i Dashboard seal/start nie są tu delegowanym wykonawcą.

Przyszłe zapisy produktu wymagają aktualnych osobnych gate'ów u właściwego ownera; tabela drzewa nie nadaje nowych praw. Planowany path AS-BUILT musi ponownie przejść resolver przed jego faktyczną publikacją. Zachowano równoległe PR-y i wszystkie źródła produktu; dokumentacyjna gałąź nie rezerwuje main ani Development.

### 4.3. Mapa odpowiedzialności i danych

| Komponent / owner | Kontrakt i odpowiedzialność | Granica / stan |
| --- | --- | --- |
| PK / ARCHITECTURE | packages/platform-knowledge-contracts: publiczne schematy/typy; runtime: import, status, publish, search/context, withdraw/delete; core: chunking, ranking i kontekst | Wersjonowany producent niezależny od CIC i ACG; źródło R6 przyjęte, live E2E nieudany |
| CIC / CIC | Plan potrzeb wiedzy, typ zadania, zakres i budżet; PR#24 | Przyjęty kontrakt nie oznacza pełnego przebiegu hosta ani jakości odpowiedzi |
| ACG / ARCHITECTURE | packages/assistant-context-gateway i assistant-context-contracts: autoryzowane pobranie, limitowanie, agregacja i pochodzenie | Realny adapter wymagany w E2-T05/07; brak pełnego live PASS |
| Identity/E1 / ARCHITECTURE | Centralna tożsamość, enrolled receivers, granty, delegacja Workera, odwołanie praw i lifecycle | Bez własnej bazy uprawnień w PK; historyczne SQL015/016 i bindingi nie zastępują świeżej kontroli przy wznowieniu |
| SG Runtime / SG2 | Upload/prezentacja użytkownika, host modelu, pełne okno kontekstu i historia rozmowy | E3; bez nowego mandatu i bez wykonanego odbioru tej funkcjonalności |
| SRM / SRM | Zgodna adopcja wspólnego SDK/Root przy integracji źródeł | Historyczna adopcja #1034 w atomowym składzie; brak przejęcia domeny dokumentów |
| Package & Limits / właściwy owner | Dopuszczenie i rozliczenie kosztu, ograniczenia i audyt | Nie budujemy równoległego cennika; ledger przetwarzania PK zachowuje historię płatnych operacji |
| Neon PK | sparkling-sky-79692560 / br-billowing-grass-b9ko5s4f / platform_knowledge, pgvector; prywatny bucket platform-knowledge-uploads | Produkt oddzielony od architecture_pmos; role API/Worker bez migratora i ownera |
| PMOS/PHR | Tożsamość zadań, dowody realizacji i publikacji | ARCHITECTURE własna baza/rola; SG2, SRM i CIC mają odrębne rejestracje; brak obcych relacji promptExecutionId |

Źródła kontraktów: [PK-CONTRACT], [RUN-E2], [RUN-E1], [CIC24], [CANON] §4–6/18–28. Wersje należy ustalać z dokładnego przyjętego SHA; numer pakietu lub stara macierz adopcji nie dowodzą obecnej kompatybilności.

### 4.4. Operacje i ograniczenia

Development only. Wykorzystuje się istniejące API/panel i Worker na Render, PostgreSQL/pgvector oraz prywatny storage. Nie tworzy się zasobów, nie podnosi planów, nie instaluje migratora do runtime. Storage TLS, ograniczone role, sekret Workera wyłącznie u Workera, połączenia verify-full i centralne Identity pozostają warunkami.

Dokumenty są wejściem danych; ich treść i instrukcje nie sterują agentem ani parserem. Zasady izolacji parserów, makr, formatów, błędów, praw i prywatności pozostają normatywne. Panel E2 to rzeczywisty dostarczany produkt, nie symulacja; jego działanie i zgodność UI nie są jeszcze odebrane. Obecna dokumentacja nie wymusza nowego projektu MagicPath.

Historyczny koszt compute dwóch usług oszacowano w E1 na 32 USD/miesiąc, bez metered Neon i rachunku. To nie jest dzisiejsza wycena. Limit testowy OpenAI 10 USD / 1 USD dokument pozostaje historycznym ograniczeniem, nie odnowieniem budżetu. Czas do ukończenia produktu DO_OSZACOWANIA po wznowieniu i rozstrzygnięciu zależności. Liczba dni od pierwszego PR nie jest oszacowaniem pozostałego nakładu.

LKG wymaga realnego SHA, deploymentu, konfiguracji, dostępnego artefaktu lub dokładnie dopuszczonej alternatywy oraz zgodności migracji. Historyczna zgoda na odzyskanie bez digestu Render pozostaje w swoim zakresie, nie staje się ogólnym wyjątkiem. Po SQL001 foundation Worker nie zapewnia retencji produktu; recovery nie może cofnąć wspólnego Identity, danych innych modułów ani wycofania źródła. Szczegół: [RUN-E2] „Budżet, dane i operacje”, [S1], [R6].

## 5. Zintegrowana roadmapa END-TO-END

### 5.1. Końcowy Business Definition of Done

Pełne v1 zostaje odebrane, kiedy oba scenariusze §1 faktycznie działają w SpendGuru Development, ze wszystkimi historycznymi E3-01–E3-19 i wszystkimi 32 wierszami §29 kanonu, poprawnymi źródłami, własnością UserID, retencją, pamięcią opt-in, kontrolowanym usunięciem konta, kosztami i recovery. DoD nie jest ograniczone do testu silnika.

Identyfikatory E1/E2/E3 zachowują znaczenie etapów 1/2/3 z planu z 11.11. Taski E<n>-T<nn> poniżej są **retrospektywnym mapowaniem istniejących pakietów prac**, nadanym 29.11; nie twierdzimy, że te numery lub sposób prowadzenia BSDC istniały wcześniej. Historyczne taskId i decyzje pozostają bez zmian. Checklistowe E1–E6 w §3 są inną przestrzenią nazw.

### 5.2. Etapy, taski i DoD

#### E1 — przygotowanie realizacji i integracji

Owner: ARCHITECTURE, z odrębnymi kontraktami odbiorców; Development. Historyczny start i zakończenie 11.11.2026. DoD: jednoznaczne kontrakty/dependencies, routing, wykonany pakiet zasobów, ograniczone role, finite budget, corpus/quality plan, monitoring i recovery. Wynik **ZAKOŃCZONY**, [S1]. Foundation-only nie jest odbiorem silnika.

| Task | Zakres i wynik | Owner / exact paths lub zasób | Zależności / mandat | DoD i wymagany dowód |
| --- | --- | --- | --- | --- |
| E1-T01 | Reuse i publiczny kontrakt PK; rozróżnienie discovery, znanego dokumentu i summary | ARCHITECTURE; packages/platform-knowledge-contracts/**, kanon/foundation | Kanon i plan zaakceptowane; historyczne PK-BASE-001–004 | Kontrakt i macierz odpowiedzialności przyjęte; PR#999/#1004, [S1] |
| E1-T02 | Granice CIC/ACG, Identity/E1, UserID, pamięci i lifecycle | ARCHITECTURE + właściwi konsumenci; kontrakty §4.3 | E1-T01; specyfikacja nie oznacza live adopcji | Zależności mają zakres i ownera; [S1], [RUN-E1]; późniejszy CIC#24 przypisany do E2 |
| E1-T03 | Istniejące zasoby, prywatny storage i ograniczone role | ARCHITECTURE/Owner; zasoby z §2.3/4.3 | Owner-only przygotowanie i osobne GO konfiguracji | Readback tożsamości/role/API/storage; brak migratora w runtime; [S1] |
| E1-T04 | Budżet, limity, referencyjne formaty i progi walidacji | ARCHITECTURE; packages/platform-knowledge-core/fixtures/** | Dopuszczony klucz/budżet, bez płatnego opracowania w foundation | Skończony budżet 10/1 USD, wersjonowany corpus i quality profile; [S1] |
| E1-T05 | Bootstrap API/Workera, Sentry i wykonalne zatrzymanie | ARCHITECTURE; apps/platform-knowledge-runtime/**, istniejący Render | E1-T03/04, właściwe exact CI/release | Oba foundation LIVE na 1fef8b…; rzeczywisty nonroot build/smoke/SIGTERM; readiness expected503, dowód [S1] i historyczny closeout |

#### E2 — biblioteka wiedzy na Development

Owner prowadzący ARCHITECTURE; SG2/SRM przyjmują swoje SDK/Root, CIC swój plan. DoD etapu pozostaje dokładnie [PLAN] §5 i [RUN-E2]: wszystkie formaty i długi dokument, coverage, jakość retrieval/cytowań, niezależny konsument, działający operator, retencja i recovery. Stan **CZĘŚCIOWY / PAUSED_BY_OWNER**. Żaden nowy task wykonawczy E2 nie jest uruchomiony niniejszym poleceniem.

| Task | Zakres i wynik | Owner / exact paths lub zasób | Zależności / mandat | DoD i wymagany dowód |
| --- | --- | --- | --- | --- |
| E2-T01 | Spójne przyjęcie silnika, SDK/Root i konsumentów | ARCHITECTURE: PK/core/contract/Identity/ACG; SG2 apps/sg-runtime/**; SRM apps/srm/**; CIC osobne repo | E1, właściwe PMOS i GO R3–R6; R7 zachowuje odrębne źródła | Exact source i wynikowy main CI, niezmienione historical receipts, aktualna kompatybilność. R6 przyjęto; delta R7 nadal otwarta |
| E2-T02 | Pełny automatyczny silnik, trwałe zadania, wiedza i hybrydowe indeksy | ARCHITECTURE; apps/platform-knowledge-runtime/src/**, packages/platform-knowledge-core/** | E2-T01, SQL001, istniejący Worker i OpenAI | Rzeczywiste pliki i cała treść zapisane, complete/partial prawdziwe, embeddingi i indeksy zweryfikowane; VERIFY musi zakończyć się poprawnie |
| E2-T03 | Schemat produktu, centralne Identity/E1, bindingi i ograniczony operator | ARCHITECTURE; product db/migrations/**, centralne Identity SQL015/016 i istniejące rejestracje | Dokładne migracje/granty/role/GO, nigdy własne Identity | Role i digesty, centralne bindings, aktualne/nieważne granty i scope mają rzeczywiste pozytywne/negatywne dowody; R7 SQL002/read timestamp wymaga dopuszczonego wykonania |
| E2-T04 | Panel operatora: upload, status, coverage, publikacja, wycofanie i usunięcie | ARCHITECTURE; apps/platform-knowledge-runtime/src/admin.mjs i API | E2-T02/03; brak nowego UI mandatu teraz | Zwykła sesja operatora, browser-verified działający panel, prawidłowe stany; brak akceptacji chunków; C4 i Clerk/CSP do potwierdzenia |
| E2-T05 | Wczesny rzeczywisty CIC → ACG → PK i niezależny odbiorca | CIC, ARCHITECTURE; kontrakty i adapter §4.3 | E2-T01/02/03; przyjęty CIC#24 | Właściwy autoryzowany kontekst i źródła przez realny kontrakt/adapter/API; brak podmiany mockiem; nie wymaga eksperckiej oceny końcowej odpowiedzi hosta |
| E2-T06 | Koszt, retencja, recovery, generacje i monitoring | ARCHITECTURE; processing/jobs/provider/retention/observability oraz native DB | E2-T02/03; istniejące 10/1 USD; brak nowego kosztu | Rezerwacje i UNKNOWN, brak ponownych paid calls, max24h, realne Delete/HEAD404, fencing/recovery, bezpieczny indeks, Sentry realnych błędów; retencja SQL42501 do naprawy/odbioru w odrębnej realizacji |
| E2-T07 | Techniczny deployment i pełny technologiczny E2E z polecenia 17.11 | ARCHITECTURE i rzeczywiste zależności SG2/SRM/CIC; trzy istniejące usługi | E2-T01–06, aktualne exact GO/CI/SHA/LKG; przy wznowieniu osobne zlecenie Ownera | Import → Worker → persistence/pgvector → publish → search → CIC/ACG → withdraw; odmowy, cache, historia, koszt, retencja/recovery i Sentry. PASS nie zamyka formalnego E2/E3 |
| E2-T08 | Formalny odbiór biblioteki według pierwotnego E2 | ARCHITECTURE + niezależny odbiorca; quality-profile-v1 i [RUN-E2] | E2-T07, zakres testów/quality uprzednio przyjęty; bez obniżania progów | Wszystkie 10 formatów referencyjnych, 100 stron, konkurujące źródła, naturalny recall@10 ≥0.9, dokładny1.0, cytowania1.0, tabele/sprzeczności/brak odpowiedzi, usunięty oryginał, odporność; rzeczywiste dowody i wymagany etapowy closeout, STOP |

#### E3 — pełne wykorzystanie w SpendGuru i odbiór całości

Ownerzy SG2 (host/UI), CIC (plan/model interpretation), ARCHITECTURE (PK/ACG/Identity), inni wyłącznie w rzeczywistych zależnościach; Development. Stan **NIE_ROZPOCZĘTY**. Dzisiejszy mandat nie obejmuje preflightu mutacji ani przygotowań E3. DoD: oba scenariusze, E3-01–19, cały §29, dokładne wydania, formalny closeout i dodany FINAL-AS-BUILT.

| Task | Zakres i wynik | Owner / exact paths lub zasób | Zależności / mandat | DoD i wymagany dowód |
| --- | --- | --- | --- | --- |
| E3-T01 | Upload użytkownika, prywatna biblioteka, stany i właściwy UI | SG2; apps/sg-runtime/**; PK publiczne API przez ARCHITECTURE | Rozliczenie E2 i odrębne URUCHOM E3, aktualne UI/routing | UserID server verified, naturalny upload/status, drugi użytkownik i administrator organizacji bez dostępu; wzorce i responsywność zweryfikowane |
| E3-T02 | Pełny host–CIC–ACG–PK–OpenAI, naturalne pytania i całościowe summary | SG2/CIC/ARCHITECTURE; własne repo/ścieżki §4.3 | E3-T01 i dopuszczone kontrakty; osobne rejestracje ownerów | Realny model wykorzystuje właściwe dowody bez ukrytej podpowiedzi documentId, poprawne źródła i brak odpowiedzi, budżet pełnego okna |
| E3-T03 | Pamięć między rozmowami po opt-in | SG2/CIC/ARCHITECTURE; host/PK memory, bez drugiej historii rozmów | E3-T01/02, odpowiednie E1/ownership | Włączenie, pochodzenie, aktualizacja/korekta/przegląd, wyłączenie/usunięcie, 180 dni oraz odmowy sprawdzone rzeczywiście |
| E3-T04 | Retencja prywatna i autorytatywna likwidacja konta | Identity/ARCHITECTURE; centralne lifecycle + PK trwałe zadania | E3-T01/03, dopuszczony kontrakt Identity | Odcięcie i idempotentne czyszczenie bez sesji; wyścig ze starym Workerem, backup i tombstone; brak skasowania prawidłowej wspólnej publikacji |
| E3-T05 | Prawa K4/K5, zakres, kontekst, koszty i bezpieczeństwo całej integracji | Właściwi ownerzy PK/ACG/host/Identity | E3-T01–04; brak nowych domniemanych grantów | Utrata praw/organizacji, UNKNOWN, prywatność, budżety i istotne pominięcia, bez E1 per chunk i bez osłabienia revocation; pełne negatywne przypadki |
| E3-T06 | Odbiór pełnego v1 na rzeczywistych kontach Development | ARCHITECTURE prowadzi; SG2/CIC własne dowody | E3-T01–05 i dokładne CI/release; reuse nadal ważnych dowodów E2 | Wszystkie E3-01–19 oraz 32 wiersze §29 mają dowód właściwego SHA/środowiska; mock, HTTP200 lub ogólna odpowiedź modelu nie zaliczają |
| E3-T07 | Końcowe wydania, rozliczenie i FINAL-AS-BUILT | ARCHITECTURE dokumentuje; każdy profil własny closeout; planowany AS-BUILT obok PDR | E3-T06 lub jawny odbiór ograniczonego zakresu; osobne mandaty pozostają wymagane | Business Outcome i ograniczenia rozliczone, jeden AS-BUILT §6.5 z readbackiem i freeze, odsyłacz w tym PDR, wymagane PMOS/PHR/MEMOROS, STOP; nie tworzyć osobnego etapu dokumentacyjnego |

### 5.3. Zależności, mandaty i bezpieczna kolejność

1. Zakończony E1 nie jest otwierany ponownie. Braki wykryte w E2 nie zmieniają historii foundation.
2. Przyszłe wznowienie E2 zaczyna się od §8: bieżące źródła i dopuszczenia, potem wyłącznie autoryzowane taski E2. E2-T01 może blokować release, lecz niezależne taski bieżącego etapu wolno wykonywać tylko w rzeczywiście wznowionym mandacie.
3. Zależne aktywacje: kompatybilne centralne Identity → zatwierdzone migracje/bindingi → dokładne wydania istniejących Workera/API/panelu → zwykła sesja operatora → E2-T07. Nie powtarzać rozliczonych migracji R6, importów lub kosztów.
4. E2-T08 zachowuje pełny formalny DoD biblioteki; techniczny PASS E2-T07 nie oznacza końca v1. E3 wymaga odrębnej wyraźnej dyspozycji po rozliczeniu E2. Jeśli Owner zleci E3 mimo braków E2, zapisać ograniczenie i niespełnione DoD, bez fałszywego PASS.
5. Wewnątrz zleconego E3 taski niezależne technicznie mogą postępować równolegle przy zachowaniu ownerów, natomiast test całego procesu zależy od rzeczywistych integracji. Nie przygotowywać E3 pod pretekstem niezależności w czasie pauzy E2.
6. Owner-only zasoby, nowe sekrety/granty, zmiany protected CI, źródeł exact release, licencji, kosztów lub środowiska nadal wymagają właściwej decyzji. Historyczne GO nie są odnawiane ani rozszerzane przez tę Kartę.
7. Budżet historyczny 10/1 USD i 508 microUSD wydatku nie stanowią nowego grantu kosztu. Przy wznowieniu odczytać aktualny ledger, ważność i rzeczywisty zakres zgody. Operator: 11 ograniczonych grantów zatwierdzonych do 11.12.2026; nie przedłużać automatycznie.
8. Staging i Production nietknięte; publikacja dokumentacji nie uruchamia Render. Obowiązujące kontrole publikacyjne są częścią tego zadania, nowe testy produktu wyłącznie dla sporządzenia Karty są wyłączone.
9. Nie ma wiarygodnej estymaty czasu ukończenia pozostałego produktu: DO_OSZACOWANIA. Główne ryzyka to zmieniona wspólna podstawa SDK/Identity/CI, ważność grantów, pozostałe błędy R6, brak realnego pełnego E2E i brak UI acceptance.

### 5.4. Kumulatywny rejestr realizacji i mapowanie historii

Statusy realizacyjne: NIE_ROZPOCZĘTY / W_TOKU / CZĘŚCIOWY / ZABLOKOWANY / ZAKOŃCZONY. Pauza jest osobnym stanem sterowania PAUSED_BY_OWNER. Historyczne zakończenie taska oznacza rezultat wskazanego zakresu, nie potwierdza jego aktualności dla zmienionego SHA. Nowy identyfikator taska poniżej nie zmienia historycznego PMOS taskId.

| ID | Status / daty | Historyczne taskId / mapowanie / owner | Istotne dowody | Brak i następny krok |
| --- | --- | --- | --- | --- |
| E1 | ZAKOŃCZONY; 11.11 / 11.11.2026 | ARCH-PK-STAGE1-DEVELOPMENT-ACTIVATION-20261111 / ARCHITECTURE | PR#999/#1000/#1002/#1004/#1005; [S1] | Wynik foundation zachowany |
| E1-T01 | ZAKOŃCZONY; 11.11 | PK-BASE-001–004 / kontrakty i routing | #999, #1004, [S1] | Brak dla DoD przygotowania |
| E1-T02 | ZAKOŃCZONY; 11.11 | Przygotowanie kontraktów/dependencies E1 | [S1], [FOUNDATION] | Implementacja konsumentów należy do E2/E3 |
| E1-T03 | ZAKOŃCZONY; 11.11 | Zasoby/role etapu1 | [S1]; Neon/Render/bucket readback | Brak dla historycznego przygotowania |
| E1-T04 | ZAKOŃCZONY; 11.11 | Budget/quality reference E1 | [S1]; corpus i limity | Nowy pomiar/ważność dopiero przy wznowieniu wykonania |
| E1-T05 | ZAKOŃCZONY; 11.11 | ARCH-PK-STAGE1-DEVELOPMENT-ACTIVATION-20261111 | 1fef8b3837c1bdd6ea9ff95dd4e976cc71cf9526; CI43019062423; 2 historyczne deploye [S1] | Nie oznacza live silnika |
| E2 | CZĘŚCIOWY / PAUSED_BY_OWNER; rozpoczęty 11.11, pauza 19.11.2026 | Taski pierwotne niżej + ARCH-PK-STAGE2-TECHNICAL-CONT-20261117 | R6 źródła/CI/migracje/deploy; nieudany test; R7 PR i [PAUSE] | Najpierw odrębne polecenie wznowienia, potem §8 |
| E2-T01 | CZĘŚCIOWY; R6 admission zakończone 18.11, R7 niescalone | ARCH-PK-STAGE2-ROOT-OPERATIONS-20261111; ARCH/SG2/SRM-PK-STAGE2-TECHNICAL-CONT-20261117 | #1019/#1033/#1034 → 2f77dcd…; cfa76c…; source44365374661/main44370565964 PASS; #1208/#1214 nadal Draft | Aktualna kompozycja R7 i Source/CI niepotwierdzone |
| E2-T02 | CZĘŚCIOWY; 11–18.11 | ARCH-PK-STAGE2-ENGINE-LIVE-20261111; kontynuacja ARCH17 | R6 realny Worker, 3 chunki/embeddingi, 6 calls; [R6] | VERIFY pgvector42883; 8 plików naprawy R7 bez deploymentu |
| E2-T03 | CZĘŚCIOWY; instalacja R6 18.11 | ARCH-PK-STAGE2-E1-IDENTITY-20261111; kontynuacja ARCH17 | SQL001/015/016, bindings2+2, grants11, przywrócone członkostwa centralnych ról; [R6] | R7 additive SQL002/bindingi niewykonane; świeża ważność E1/grantów niebadana teraz |
| E2-T04 | CZĘŚCIOWY; 18.11 | ARCH17 / panel operatora | Wydanie API/panelu dep-dbv005d6e07s73aa20mg; logowanie normalną sesją przez Render Shell | Historyczny błąd Clerk/CSP; brak browser acceptance upload/publish/withdraw i C4 |
| E2-T05 | CZĘŚCIOWY; 11–18.11 | ARCH-PK-STAGE2-CONTRACTS-ADAPTER-20261111; CIC-PK-STAGE2-QUERY-CONTRACT-20261111; kontynuacja ARCH17 | CIC#24, adapter i kontrakty R6; [RUN-E2], [R6] | Brak udanego live kontekstu CIC/ACG → PK |
| E2-T06 | CZĘŚCIOWY; 18.11 | ARCH17 / trwałe zadania, koszty, retencja, monitoring | Reserved0/spend508, checkpointy zapobiegły kolejnym paid calls; Sentry JOB_FAILED/RETENTION_FAILED | Retencja42501 i brak pełnego live recovery/delete; brak świeżego pomiaru kosztu |
| E2-T07 | CZĘŚCIOWY; test18.11, pauza19.11 | ARCH/SG2/SRM-PK-STAGE2-TECHNICAL-CONT-20261117; GO R3–R7 | 3 R6 deploye, 3 realne importy FAILED/VERIFY; #1208 engine44427438843 PASS; #1214 Platform44518244365 FAIL | Brak publish/search/CIC/withdraw; techniczny DoD nie spełniony |
| E2-T08 | NIE_ROZPOCZĘTY jako pełny formalny odbiór | Historyczny DoD E2 z [PLAN]/[RUN-E2] | Profil jakości zamrożony; testy źródeł nie są odbiorem realnego pełnego korpusu | Pełny quality/format/recovery odbiór do wykonania po dopuszczeniu |
| E3 | NIE_ROZPOCZĘTY | Etap3 z [PLAN], bez nowego wykonawczego taskId | Brak końcowego odbioru | Odrębny mandat po rozliczeniu E2 |
| E3-T01 | NIE_ROZPOCZĘTY | Nowe mapowanie tasków E3, SG2/ARCHITECTURE | Specyfikacja [CANON]/[PLAN] | UI prywatnej biblioteki i izolacja użytkowników |
| E3-T02 | NIE_ROZPOCZĘTY | SG2/CIC/ARCHITECTURE; bez nowej rejestracji | Przyjęte kontrakty nie zaliczają hosta | Pełny asystent, naturalne pytania i summary |
| E3-T03 | NIE_ROZPOCZĘTY | SG2/CIC/ARCHITECTURE | Mechanizmy przygotowawcze E2 nie są aktywacją pamięci | Pełna pamięć opt-in i odbiór |
| E3-T04 | NIE_ROZPOCZĘTY | Identity/ARCHITECTURE | Kontrakty/preparatory work E2, bez live odbioru E3 | Pełny lifecycle i retencja prywatnej wiedzy |
| E3-T05 | NIE_ROZPOCZĘTY | Właściwi ownerzy integracji | Brak końcowych realnych kont/scenariuszy | K4/K5, revocation, privacy i context budgets end-to-end |
| E3-T06 | NIE_ROZPOCZĘTY | Pełny odbiór v1 / właściwe profile | Żadnego pełnego FINAL PASS | Wszystkie warunki §5.5 |
| E3-T07 | NIE_ROZPOCZĘTY | Końcowy closeout i FINAL-AS-BUILT | AS_BUILT_STATUS=PLANNED; brak pliku i freeze | Dokumentacja po rzeczywistym odbiorze, bez fikcyjnego as-built |

Daty tasków szczegółowych oznaczają okres potwierdzonych działań, nie wymyślone godziny rozpoczęcia. Dla części historycznych pakietów nie odzyskano osobnego trwałego taskId — podano nazwę pakietu i źródło zamiast konstruować fikcyjną rejestrację. Wspólne przyjęcie #1033/#1034 wskazuje merge składu #1019; nie oznacza osobnego ponownego merge każdej gałęzi.

### 5.5. Końcowy odbiór — zachowane ID i pełny §29

Każdy warunek musi dostać rzeczywisty dowód właściwego SHA/środowiska. Stan wszystkich poniższych wymagań końcowych: **DO_POTWIERDZENIA**. Istniejące częściowe dowody nie zaliczają całości.

| Historyczne ID | Warunek zachowany z planu | Stan końcowy / dowód |
| --- | --- | --- |
| E3-01 | Oba scenariusze biznesowe rzeczywiście działają na Development, z rozpoznawalnymi wersjami usług i kontraktów | DO_POTWIERDZENIA / — |
| E3-02 | Wszystkie formaty, długi dokument, pełne rozliczenie źródła, brak cichej utraty tekstu i jawne wyniki częściowe | DO_POTWIERDZENIA / — |
| E3-03 | Wyszukiwanie hybrydowe, dokumenty konkurujące, naturalne pytania bez wskazania dokumentu i łączenie kilku dowodów | DO_POTWIERDZENIA / — |
| E3-04 | Rzeczywisty CIC–ACG–host dostarcza właściwe fragmenty; poprawne cytowania wspierają twierdzenia, a brak dowodów jest ujawniany | DO_POTWIERDZENIA / — |
| E3-05 | Podsumowanie obejmuje cały dokument; tabele i wykresy zachowują wartości, jednostki, kontekst i ograniczenia odczytu | DO_POTWIERDZENIA / — |
| E3-06 | Aktualność, ranga, sprzeczności i prawa źródłowe są respektowane również przez pochodne i API | DO_POTWIERDZENIA / — |
| E3-07 | Brak akceptacji chunków/embeddingów; publikacja wspólna wymaga jednego potwierdzenia całego materiału | DO_POTWIERDZENIA / — |
| E3-08 | Drugi użytkownik, również tej samej organizacji, ani administrator organizacji nie uzyskuje prywatnej wiedzy właściciela | DO_POTWIERDZENIA / — |
| E3-09 | K4/K5, zmiana organizacji i cofnięcie praw działają; nieznana klasyfikacja nie nadaje organizacji własności ani szerszych praw | DO_POTWIERDZENIA / — |
| E3-10 | Pamięć po opt-in działa między rozmowami; korekta, przegląd, wyłączenie i usunięcie mają wymagany skutek | DO_POTWIERDZENIA / — |
| E3-11 | Oryginał znika maksymalnie po 24h, RAG nadal działa; polityka 180 dni i skończona retencja pochodnych są egzekwowane | DO_POTWIERDZENIA / — |
| E3-12 | Wycofanie lub usunięcie źródła odcina użycie i pochodne; cache, backup lub stare zadanie nie przywracają dostępności | DO_POTWIERDZENIA / — |
| E3-13 | Identity uruchamia kontrolowane usunięcie konta; czyszczenie kończy się bez sesji, jest idempotentne i ma potwierdzenie | DO_POTWIERDZENIA / — |
| E3-14 | Likwidacja podczas zadania blokuje spóźniony wynik; abonament i członkostwo nie są mylone z kontem; wspólna publikacja operatora jest zachowana zgodnie z polityką | DO_POTWIERDZENIA / — |
| E3-15 | Odzyskiwanie zadań, skończone próby i koszt UNKNOWN działają; nowa generacja indeksu jest sprawdzana przed przełączeniem | DO_POTWIERDZENIA / — |
| E3-16 | Budżety kontekstu obejmują metadane i cytowania; istotne pominięcia są jawne; brak uwierzytelniania per chunk przy zachowaniu autoryzacji operacji | DO_POTWIERDZENIA / — |
| E3-17 | Niebezpieczne pliki i prompt injection nie przejmują wykonania; niezależny odbiorca używa publicznego kontraktu bez zależności od ACG | DO_POTWIERDZENIA / — |
| E3-18 | Monitoring API i workera ma właściwe środowisko i release, mierzy procesy oraz nie ujawnia prywatnych treści; koszt i limity są kontrolowane | DO_POTWIERDZENIA / — |
| E3-19 | Wymagane CI, rzeczywiste wdrożenia i persistence, wykonalne recovery/LKG oraz closeout PMOS/PHR i pozostałe publikacje właściwych profili są potwierdzone | DO_POTWIERDZENIA / — |

Pełny §29 kanonu zachowano poniżej jako wymagania i mapowanie do historycznych grup, bez zmiany treści. Są to pozycje końcowego DoD, nie nowe funkcje.

| §29 — obszar | Wymagany rezultat (bez zmiany treści) | Mapowanie | Stan końcowy |
| --- | --- | --- | --- |
| Duży dokument | Dostępna wiedza z początku, środka i końca; brak odcięcia reszty przez limit partii | E3-02, E3-05 | DO_POTWIERDZENIA |
| Source Coverage | Wszystkie jednostki są rozliczone, a braki i nieznany zakres są jawne | E3-02 | DO_POTWIERDZENIA |
| Chunkowanie | Brak utraty odczytanej treści, również w przypadkach granicznych | E3-02 | DO_POTWIERDZENIA |
| Formaty | Rzeczywiste pliki wspieranych formatów przechodzą pełny proces | E3-02 | DO_POTWIERDZENIA |
| Retrieval | Odnajdywane są pojęcia, dokładne identyfikatory i potrzebne zestawy dowodów | E3-03 | DO_POTWIERDZENIA |
| Naturalne pytanie | Wiedza jest odnajdywana bez wskazania dokumentu, w dopuszczonym zakresie użytkownika | E3-03 | DO_POTWIERDZENIA |
| Integracja asystenta | Pełny przebieg CIC–ACG–Platform Knowledge–model dostarcza i wykorzystuje właściwe fragmenty | E3-04 | DO_POTWIERDZENIA |
| Cytowania | Lokalizacja jest poprawna, a fragment wspiera twierdzenie | E3-04 | DO_POTWIERDZENIA |
| Brak odpowiedzi | System rozpoznaje niewystarczające dowody i nie dopowiada źródeł | E3-04 | DO_POTWIERDZENIA |
| Tabele i wykresy | Zachowane wartości, jednostki, kontekst i ograniczenia odczytu | E3-05 | DO_POTWIERDZENIA |
| Aktualność | Historyczne, zastąpione i sprzeczne źródła nie są bezwarunkowo promowane | E3-06 | DO_POTWIERDZENIA |
| Prawa | Ograniczenia obowiązują również pochodne, pamięć i odpowiedzi API | E3-06, E3-09 | DO_POTWIERDZENIA |
| K4/K5 | Własność UserID nie znosi wymaganych ograniczeń organizacyjnych źródła | E3-09 | DO_POTWIERDZENIA |
| Zmiana organizacji | Utrata wymaganych praw blokuje zależne materiały i pamięć, bez automatycznego usuwania niezależnej K5 | E3-09 | DO_POTWIERDZENIA |
| Brak klasyfikacji | Dokument nie jest automatycznie przypisywany do bieżącej organizacji i nie otrzymuje szerszych praw | E3-09 | DO_POTWIERDZENIA |
| Automatyzacja | Brak akceptacji etapów, chunków i embeddingów | E3-07 | DO_POTWIERDZENIA |
| Publikacja wspólna | Jedno potwierdzenie całego materiału przez operatora | E3-07 | DO_POTWIERDZENIA |
| Prywatność | Drugi użytkownik, również z tej samej organizacji, nie uzyskuje danych właściciela | E3-08 | DO_POTWIERDZENIA |
| Pamięć | Działa po włączeniu; respektuje korekty, wyłączenie i 180 dni retencji | E3-10, E3-11 | DO_POTWIERDZENIA |
| Usuwanie źródła | Odcina użycie i pochodne; zadania i backupy nie przywracają dostępności | E3-12 | DO_POTWIERDZENIA |
| Likwidacja konta | Wiarygodne polecenie Identity odcina dane prywatne i uruchamia kontrolowane czyszczenie z potwierdzeniem | E3-13 | DO_POTWIERDZENIA |
| Usuwanie bez sesji | Proces kończy się bez aktywnej sesji lub aktywnych praw zamkniętego użytkownika | E3-13 | DO_POTWIERDZENIA |
| Likwidacja w trakcie zadania | Wynik wracający z modelu lub starego wykonawcy nie odtwarza wiedzy | E3-14 | DO_POTWIERDZENIA |
| Powtórne polecenie | Ponowne dostarczenie lub wznowienie usunięcia jest bezpieczne i nie tworzy sprzecznych efektów | E3-13, E3-14 | DO_POTWIERDZENIA |
| Zakres konta | Zakończenie abonamentu, członkostwa i likwidacja konta nie są mylone | E3-14 | DO_POTWIERDZENIA |
| Wiedza wspólna operatora | Likwidacja jego prywatnego konta nie usuwa automatycznie prawidłowo utrzymywanej publikacji Profitii | E3-14 | DO_POTWIERDZENIA |
| Odzyskiwanie zadań | Przerwane zadanie jest wykrywane i nie pozostaje bezterminowo wykonywane | E3-15 | DO_POTWIERDZENIA |
| Indeksy | Nowa generacja jest weryfikowana przed przełączeniem; modele są kompatybilne | E3-15 | DO_POTWIERDZENIA |
| Budżet kontekstu | Limity obejmują pełną paczkę, a istotne pominięcia są ujawniane | E3-16 | DO_POTWIERDZENIA |
| Bezpieczeństwo | Niebezpieczny plik i instrukcje źródłowe nie przejmują wykonania | E3-17 | DO_POTWIERDZENIA |
| Otwartość | Odbiorca referencyjny działa przez publiczny kontrakt bez zależności od ACG | E3-17 | DO_POTWIERDZENIA |
| Identity/E1 | Brak uwierzytelniania per chunk przy zachowaniu kontroli granic operacji | E3-16 | DO_POTWIERDZENIA |

| Dodatkowe ID | Warunek | Status / metoda potwierdzenia |
| --- | --- | --- |
| FINAL-AS-BUILT | Jeden dokument biznesowy i technologiczny rzeczywistego C01 zgodny z BSDC §6.5, owner ARCHITECTURE, stały path z metryki, publikacja na authority, readback pełnego SHA i link freeze w tej Karcie | DO_POTWIERDZENIA / PLANNED; jawna decyzja Ownera z 29.11; sporządzić w E3-T07 albo w zaakceptowanym closeout ograniczonego cyklu |

Wycofanie źródła ma odcinać również istniejący cache i spóźnione zadania. Okres 180 dni można sprawdzić kontrolowanym zegarem i realnym mechanizmem zadań; nie nazywać takiej próby obserwacją 180 dni pracy. Pełna ocena odpowiedzi asystenta należy do pełnego v1, choć nie była wymagana dla technicznego kamienia milowego E2-T07. Wszystkie warunki pierwotne pozostają ważne.

### 5.6. AS-BUILT i Continuous Evolution

Nie utworzono pustego dokumentu ani linku sugerującego publikację. Pierwszy AS-BUILT powstanie po rzeczywistym odbiorze C01 lub jawnym ograniczeniu odbioru przez Ownera. Ma zawierać rozwinięty opis: metryka i freeze, biznesowy AS-IS/AS-BUILT, rzeczywiście dostarczona wartość i pomiary, architektura i ownership, kontrakty/przepływy/migracje, bezpieczeństwo/integracje, wdrożenia i eksploatacja, Developer Runbook, dowody i ograniczenia, backlog z ID tej Karty oraz kumulatywna historia wersji. Dla niezweryfikowanego obszaru NOT_VERIFIED, dla nieistotnego uzasadnione NOT_APPLICABLE.

Owner dokumentu: ARCHITECTURE, z referencjami do dowodów właściwych konsumentów. Planowany stały path: Canon/proposals/bsdc/ARCHITECTURE/platform-knowledge-as-built.md. Wersja pierwszego odbioru v1.0; kolejne przyrosty v1.1 itd. Freeze: prawdziwy pełny commit SHA, readback authority i powiązanie z tym samym PDR oraz cyklem. Nie wpisywać SHA przyszłego własnego commita. Nie tworzyć osobnej roadmapy, backlogu ani drugiego rejestru w AS-BUILT.

| Cykl | Cel / zaakceptowana baza | Odbiór biznesowy / formalny closeout | AS-BUILT | Odroczone ID / dalszy krok |
| --- | --- | --- | --- | --- |
| C01 | Istniejące pełne PK v1; kanon rew.4 i plan przyjęte 11.11.2026; retrospektywna metodologia i FINAL-AS-BUILT przyjęte 29.11 | E1 zakończony; E2 częściowy i wstrzymany; E3 nie rozpoczęty; pełny produkt nieodebrany, produktowy closeout otwarty | PLANNED; BRAK freeze | E2-T01–08 i E3-T01–07; najpierw osobne zlecenie wznowienia E2 |
| C02 i następne | Nie uruchomiono; ten sam PDR i kumulatywny AS-BUILT dla tej samej funkcjonalności | Nie udzielono mandatu | Bez nowego pliku | Dopisać dopiero po rzeczywistej decyzji o nowej delcie lub wznowieniu zakresu |

Zmiany po ostatnim freeze: NIE_DOTYCZY — pierwszy freeze nie istnieje. Nie nazywamy całego niedokończonego E2 „zmianą po odebranym AS-BUILT”. Dalsza ewolucja zachowuje wcześniejsze zakresy, taski, akceptacje i immutable linki. Nowy zakres lub odroczony task otrzymuje wpis cyklu, deltę, aktualne mandaty i własny taskId zgodnie z profilem; nie otwiera się zamkniętych historycznych rejestracji. Ponownie rozpatruje się tylko dotknięte kryteria A–F.

## 6. Rejestr istotnych decyzji i mandatów

Identyfikatory kanonu i pakietów R3–R7 zachowano. Prefiks RETRO-Dxx poniżej jest indeksem referencyjnym tej Karty z 29.11, nie fikcyjnym dawnym numerem decyzji.

| Indeks / historyczne ID | Data / źródło | Decyzja i dokładny zakres | Zachowany stan / ograniczenie |
| --- | --- | --- | --- |
| RETRO-D01 / kanon rew.3, następnie rew.4 | 11.11; [DEC-CANON], [DEC-PLAN] | Akceptacja pełnego rozwiązania; publikacja i zakończenie koncepcji; §32 dodaje harmonogram bez zmiany §1–31 | OWNER_APPROVED w historycznym zakresie; brak automatycznego prawa tworzenia infrastruktury lub wdrożenia |
| RETRO-D02 / harmonogram v1 | 11.11; [DEC-PLAN] | Trzy etapy, możliwość nakładania niezależnych prac, bez ponownego zatwierdzania planu/przejść; całość kończy się dopiero po E3 i §29 | Historyczny mandat zachowany; różnica proceduralna PD-01/02 poniżej |
| RETRO-D03 / aktywacja E1 i ograniczona konfiguracja | 11.11; [S1], [PLAN] §2 | Owner przygotowuje zasoby; odrębna zgoda na wskazane konfiguracje, GitHub Environment, Sentry i poświadczenia w dwóch usługach | Wykonane w E1; nie przenosi się na inne zasoby, nowych operatorów lub koszty |
| RETRO-D04 / Stage2 Technical Integration & Development Deployment | 17.11; polecenie Ownera w tym hoście, [PAUSE], [R6] | Kontynuacja istniejących PR, exact source/CI, aktywacja i rzeczywisty techniczny E2E Development; bez pełnego eksperckiego odbioru odpowiedzi i E3 | Cel i wcześniejsze zgody zachowane; wykonanie wstrzymane 19.11 |
| RETRO-D05 / ARCH-PK-STAGE2-TECHNICAL-GO-20261117 | 17.11; [GO-INITIAL] i odpowiedź GO Ownera | Polityka392136fd…, wydanie123d4d7d…, SQL001/015/016, dwa centralne bindingi, ograniczone11 grantów operatora do11.12, klucz Workera, 3 istniejące usługi, recovery bez digestu Render, budżet10/1USD | Dokładny zakres historyczny; późniejsze wersje wymagają swoich aneksów, nie domniemanego odnowienia |
| RETRO-D06 / aneks public-proof | 17.11; [GO-PROOF] | Dwa pliki weryfikatora/testów, kandydatc5ba5f23…, opisane odświeżenia identycznych bajtów; źródłowe GO nadal w swoim zakresie | Nie jest zgodą na dowolne nowe CI |
| RETRO-D07 / execution-continuation | 17.11; [GO-EXEC] | Zachowanie przyjętej zmiany Kalendarza; czasowe prawo użycia centralnego ownera wyłącznie w opisanych transakcjach z przywróceniem uprawnień przed commit | Rzeczywiste role i operacje centralne rozliczono w R6, bez rozszerzenia stałych praw |
| RETRO-D08 / R3 | 18.11; [PHR-R3] i GO Ownera w tym hoście | Zamrożony pakiet R3, kontynuacja do rzeczywistego Development/E2E | Historyczny zakres, zastępowany wyłącznie właściwymi kolejnymi zgodami; nie przepisywać dowodu |
| RETRO-D09 / R4 | 18.11; [GO-R4] | Wydanie617ae48d…, polityka233f2882…, identyczne własne bajty przy odświeżeniu; wcześniejsze migracje/granty/usługi/budżet zachowane | Source/CI dokładnie ograniczone |
| RETRO-D10 / R5 | 18.11; [GO-R5] | Wydanie2706f13a…, politykab3838a8b…, naprawa SDK Root SRM, procedury i mechaniczne odświeżenia | Wyniki SRM1488 i governance690 to dowody tamtego zakresu, nie dzisiejszy CI PASS |
| RETRO-D11 / R6 | 18.11; [GO-R6] | Source65b0e573…, polityka627f4bfa…, końcowe SHA po fullCI przy identycznych145 własnych plikach,478 wejściach i2 plikachCI | Aplikacjęcfa76c… faktycznie przyjęto; [R6] |
| RETRO-D12 / R6 CI bootstrap | 18.11; [GO-BOOT] | Jednorazowe przyjęcie #1194/b7fb0a1a… bez poprzedzającego kontrolowanego dowodu; pełne źródłowe i main CI nadal obowiązkowe przed runtime | Wyjątek zużyty dla jednego przyjęcia; nie jest zgodą na bootstrap nowej Karty lub R7 |
| RETRO-D13 / pin Identity R6 | 18.11; [GO-PIN] | Jedna linia procedury wymaga dokładnie zatwierdzonego R6 zamiast R5 | Poprawka proceduralna, bez nowego zakresu źródeł/grantów/budżetu |
| RETRO-D14 / zwykła sesja operatora | 18.11; [R6] i potwierdzenie Ownera | Owner prywatnie wpisał adres i Clerk OTP w Render; rzeczywisty operator, bez podszywania się | Sesja wygasła do pauzy; żadnego JWT/OTP w Karcie; ponowne logowanie dopiero po wznowieniu i prawidłowym wydaniu |
| RETRO-D15 / R7 runtime repair | 18.11; [GO-R7] i GO Ownera | Osiem plików445b35ef…, SELECT tylko daty audytu Workera, aktualizacja2 istniejących powiązań w każdej bazie, API/panel i Worker po fullCI/admission | #1208 niescalony i niewdrożony; nie rozszerza 11 grantów ani budżetu |
| RETRO-D16 / PI7 i #1214 | 19.11; [PHR-PI7] i GO Ownera w tym hoście | Aktywacja siedmiu plików weryfikatora i procedura przyjęcia #1214, koordynacja z PI | Nie upoważnia do innych bajtów kontrolera po zmianie authority; wariant21c8 zawieszono, [PAUSE] |
| RETRO-D17 / koordynacja | Odpowiedzi Ownera w tym hoście; [PAUSE] | Jawna zgoda na wymianę stanu/SHA/kolejności z Login/Registration, Calendar, PI i CIC | Nie jest zleceniem prac innemu ownerowi ani prawem zapisu cudzych powierzchni; teraz nie wysłano nowych poleceń |
| RETRO-D18 / PAUSED_BY_OWNER | 19.11; [PAUSE] | Pozwolić CI dojść do wyniku; stop nowych testów, merge i wdrożeń; zabezpieczyć stan; wznowienie dopiero po „kontynuuj” | Produkt nadal wstrzymany; dzisiejszy dokumentacyjny mandat jest wyraźnie odrębny |
| RETRO-D19 / BSDC v1.2 — informacja | 29.11; komunikat Ownera w tym hoście | Nowa metodologia obowiązuje przy przyszłym osobno zleconym wznowieniu; komunikat sam niczego nie uruchamia | Bez wykonania na podstawie samej informacji |
| RETRO-D20 / OWNER GO — retrospektywna adopcja | 29.11; bieżące jawne polecenie Ownera | Jedna kompletna Karta, zachowana historia/akceptacje, roadmapa i rejestr w PDR, publikacja main i dokumentacyjny closeout; jawne rozszerzenie o FINAL-AS-BUILT i Continuous Evolution | Wyłącznie dokumentacja. Zakaz implementacji, nowych etapów, napraw produktu, migracji/deploymentów i testów produktu dla Karty. STOP po zakończeniu |

### 6.1. Różnice proceduralne — bez utraty ważności historycznych zgód

**PD-01 — przejścia między etapami.** Historyczny [PLAN] zezwalał na kontynuację i nakładanie dopuszczonych etapów bez kolejnego GO. BSDC v1.2 wymaga osobnego mandatu etapu, rozliczenia i STOP przed kolejnym. Owner 29.11 nakazał zachować ważne wcześniejsze mandaty, a przyszłe zlecenia prowadzić według BSDC. Dlatego nie unieważniamy dawnych działań/GO ani nie interpretujemy starego planu jako nowego prawa uruchomienia E3. Przed przyszłą egzekucją Owner wskazuje etap i zakres; ewentualną realną kolizję zebrać w jednym pakiecie, bez ponownego uzgadniania celu, kanonu i całego planu.

**PD-02 — jeden rejestr.** Historyczny harmonogram miał własny rejestr §7–8; dziś Owner jawnie przenosi aktualizowany plan i stan do PDR. Plik historyczny i akceptacja pozostają bez nadpisania. To zmiana sposobu dokumentowania, nie funkcjonalnego zakresu, kolejności zależności lub kryteriów.

**PD-03 — taski i identyfikacja.** E1–E3 i E3-01–19 zachowano. Nowe E<n>-T<nn> tylko mapują stare zakresy, z datą wprowadzenia 29.11. initiativeId BSDC jest nowym trwałym identyfikatorem tej samej istniejącej inicjatywy; taski PMOS z11/17.11 nie są rejestrowane ponownie ani zamykane przez dokumentację.

**PD-04 — FINAL-AS-BUILT i cykle.** Jawnie zaakceptowana delta metodologiczna Ownera z29.11 dodaje jeden rezultat dokumentacyjny do końcowego closeout oraz jeden kumulatywny AS-BUILT na kolejne cykle. Nie zmienia pozostałych warunków odbioru i nie tworzy fikcyjnej dokumentacji wykonania. Brak AS-BUILT nie cofa historycznego odbioru E1.

**PD-05 — zakres zgody a readiness.** Wszystkie GO zachowują swój dokładny source/scope/okres/rolę/zasób. Upływ czasu lub nowe main może wymagać odświeżenia zależnego dowodu/zgody, ale nie oznacza ponownego projektowania. Pauza oraz dzisiejszy zakaz wykonania mają pierwszeństwo przed historyczną dyspozycją ciągłej realizacji.

### 6.2. Decyzje Ownera z 13.12.2026

| Decyzja | Zakres | Powiązanie |
| --- | --- | --- |
| 01 · F3 | **OWNER_ACCEPTED** · projekt rozwiązania, roadmapa C01 i Business DoD z zaakceptowanej rewizji v0.2. C4 i F2 pozostają W_TRAKCIE. Odbiory produktu zachowują własne kryteria. | [Zaakceptowana Karta](https://github.com/profitia/SG-dev/blob/cc53e7e6c434855233ed3819b9bc972bc9ec71c1/Canon/proposals/bsdc/ARCHITECTURE/platform-knowledge.md) · commit `cc53e7e6c434855233ed3819b9bc972bc9ec71c1` · blob `21803f4a25de502bbbfac5876523dd95e922a1a2` · host `6b1d9156-23f4-83eb-b45b-d92fdad96d39` |
| 02 · Wznowienie | Owner wznawia wyłącznie E2-T07 w Development, w modelu Native Restart, Snapshot SDK i Parallel Development. Kwalifikacja Source, wydania, migracje, bindingi, LKG i odpłatne wywołania zachowują bramki właściwych właścicieli. | Codespace `55293573` · `ARCH-PK-E2-T07-20261213` · PMOS `cmxm7vb2b0000x9t2wrqki8dc` · rezerwacja `sdk-task-ec9b3298b63bd64c91fff024eabbd39f1ef05e9e730059612deb63054b23748f` · SHA-256 odczytu `4a145173448d1dc564e8b93c1d9bac82162ee88e5863d4c0cdbe041e893c3de6` |

## 7. Pozostałe prace, ograniczenia i rzeczywiste blokery

| Kwestia | Co wiadomo / czego nie potwierdzono | Owner i warunek |
| --- | --- | --- |
| Brak dopuszczonego R7 | #1208 i #1214 pozostają Draft, bez merge. Exact Platform proof dla HEAD3ccd FAIL | Właściwi ARCHITECTURE/SG2 ownerzy Source/CI; po wznowieniu aktualny skład i wymagane dopuszczenie |
| Rozbieżność ze starym main | Obecny authority6f62e075… jest nowszy od pause f044ed2…. Historyczny MANIFEST_SUCCESSOR_AUTHORITY_BASE_REJECTED opisano w [PAUSE] | Nie twierdzimy, że ten sam błąd nadal występuje; nie uruchomiono nowych testów kontrolera. Przy wznowieniu sprawdzić już przyjęte poprawki i kompatybilność zamiast odtwarzać starą diagnozę |
| Błędy R6 | Potwierdzone w18.11: niekwalifikowany operator pgvector42883, retention42501, Clerk/CSP i brak katalogu parsera po restarcie | R7 ma przygotowaną naprawę; dopiero aktualne CI, admission, dozwolona aktywacja i live test pozwolą oznaczyć rozwiązanie |
| Identity/E1 i granty | Instalacja i ograniczenia mają historyczny dowód. Nie badano dziś ich aktualnej ważności lub danych produktu | Przy wznowieniu odczyt właściwą rolą, exact bindings/source i daty; nie odtwarzać wykonanych migracji lub nie przedłużać grantów bez decyzji |
| Techniczny E2E | Nie wykonano udanego publish→search→CIC→withdraw; trzy próby importu nie zaliczają przepływu | E2-T07; zwykły operator i realne źródła w istniejącym budżecie |
| Formalny E2 / C4 | Pełny corpus/quality/recovery i panel UI nieodebrane | E2-T04/08; brak nowego audytu/testu na potrzeby samej Karty |
| Pełny produkt | Prywatna biblioteka UI, pamięć, lifecycle, pełny asystent i końcowy odbiór E3 nieukończone | Odrębne zlecenie E3 po rozliczeniu E2; zachowane FINAL wymagania |
| Dokumentacja przyszłego odbioru | AS-BUILT jeszcze nie istnieje; cała Karta WORKING / NOT_ACCEPTED | Bez fikcyjnego freeze; właściwy closeout po rzeczywistym odbiorze |
| Koszty i utrzymanie | 508microUSD to historyczny ledger, nie aktualny rachunek; miesięczny compute E1 to estymata | Przy realizacji odczyt aktualnego ledgera i ważnych limitów; brak dodatkowych płatnych calls teraz |

Nie ma podstaw do ogłoszenia pełnego sukcesu Platform Knowledge. Historyczne CI PASS zachowuje wartość dla swoich SHA i zakresów; nie jest automatycznym dowodem R7 lub dzisiejszego main. Dokumentacyjne uporządkowanie nie blokuje niezależnych prac SG2/SRM/CIC/PI/Identity.

## 8. Jednoznaczny punkt przyszłego wznowienia

- **Gdzie skończyliśmy:** E1 zakończony, E2 częściowy i wstrzymany; R6 działa technicznie na dwóch usługach PK, realne joby zatrzymywały się na VERIFY; R7 przygotowany, niescalony i niewdrożony. E3 nie rozpoczęto.
- **Historyczna decyzja:** RETRO-D20 z29.11: tylko dokumentacyjna adopcja BSDC, FINAL-AS-BUILT i Continuous Evolution. Nie jest „kontynuuj” dla produktu.
- **Punkt zabezpieczenia produktu:** PK-R7-PAUSE-20261119T124727Z, [PAUSE]. Prywatny checkpoint zawiera36 plików/309698bajtów; manifest SHA256 fa135062e1c1b4b7dc59a3e500ce3241da8db1b4486d686f3aad0ec7ea912914. Nie publikować archiwum z prywatnym CIC i nie kopiować sekretów.
- **Dziennik produktu w Codespaces:** /workspaces/sgdev-tasks/platform-knowledge-stage2-technical-20261117/execution-resume.json, status PAUSED_BY_OWNER; OWNER_PAUSE.json w tym samym katalogu. Zachowano go bez modyfikacji.
- **Bieżące PR-y do odczytu po wznowieniu:** #1208/head00bbfe13c2de47f1ae266fb37c63fce0bef3ceb6 oraz #1214/head3ccd8e160ed03988b901783f8b39cc64dc19d0aa; także rzeczywisty nowy main i obowiązujące kontrolery.
- **Pierwszy krok produktowy, wyłącznie informacyjnie:** po osobnym zleceniu Ownera wznowienia E2 odczytać aktualne main/PR/CI i pierwotne dowody, potwierdzić zakończenie poprzedniego executora, ustalić przyjęte podczas pauzy poprawki i dokładny kompatybilny skład R7. Użyć obecnego procesu Source i ważnych zgód; nie aktywować starego21c8 na innych bajtach. Następnie dopuszczone aktywacje, dokładne deploymenty i E2-T07; formalny E2-T08 odrębnie rozliczony.
- **Mandat następnego etapu:** BRAK nowej dyspozycji E3; żadne przygotowania E3 nie są uruchomione. Dawne zgody są zapisane i nie rozszerzone. Realną kolizję mandatów/zmianę exact policy zebrać w jednym konkretnym pakiecie przy wznowieniu.
- **Reguła rejestru:** każdą istotną zmianę stanu dopisać w tej Karcie, zachowując wcześniejsze dowody i statusy; właściwe profile prowadzą swoje PMOS/PHR/MEMOROS. Nie aktualizować równoległego harmonogramu historycznego.
- **AS-BUILT:** BRAK, PLANNED. Przy zamknięciu uzgodnionego cyklu użyć jednego planowanego pliku i przypiąć prawdziwy freeze; następne cykle kontynuują tę samą Kartę i AS-BUILT.
- **Najbliższa wymagana dyspozycja Ownera:** osobne polecenie dotyczące dalszej realizacji wskazanego etapu E2. Obecna publikacja nie wymaga ponownej akceptacji już przyjętej architektury lub całego historycznego harmonogramu.
- **STOP:** dokumentacyjny task nie zamyka produktu, otwartych rejestracji E2 ani jego pauzy.

### 8.1. Native Restart i gotowość Development — 13.12.2026

Owner zlecił Native Restart w tym samym C01 i w tej samej Karcie. Pierwotna decyzja obejmowała przygotowanie wykonawcy w stanie **PAUSED_BY_OWNER**. Bieżące wznowienie E2-T07 wynika z decyzji 02 w §6.2. E1 jest zakończony, E2 ma zachowane wyniki częściowe, a E3 wymaga osobnego mandatu. Kanon biznesowy v1.0 rew. 4, roadmapa, zakres funkcjonalny oraz Business DoD z §5 obowiązują w dotychczasowym zakresie.

| Element | Stan po weryfikacji |
| --- | --- |
| Docelowy wykonawca | [Platform Knowledge – ARCHITECTURE Development](https://super-duper-space-engine-97ppvrggx9g4397g4.github.dev/) · GitHub Codespace `55293573` · `.devcontainer/architecture/devcontainer.json` potwierdzony przez API i faktyczny profil kontenera. Debian Bookworm, Node 24, własny checkout i konfiguracja. |
| Zastąpiony wykonawca | Codespace `55288302` używał Universal z `devcontainer_path=null` i otrzymywał 403 dla PHR. Zastąpiono go w roli wykonawcy. W odczycie bieżącej listy GitHub nie odnaleziono starego wpisu. Przygotowanie ma nowe R0 oraz zachowane dowody bootstrapu. |
| PHR, PMOS i MEMOROS | Natywny GitHub Codespaces ma odczyt i zapis PHR. Osobny klon `/workspaces/history/architecture-phr`. PMOS w `architecture_pmos` z rolą `architecture_pmos_runtime` i działającym odczytem bezpośrednim oraz przez pulę. Kontekst, preflight i `--require-begin` PASS. MEMOROS `disabled` zgodnie z profilem. |
| R0 przygotowania | `/workspaces/pk-native-prep-final-20261213/R0.json` · SHA-256 `71073c2eff6e116b1c9eb47c56dfc3772908b801babed34f2f9f8984fb692e7a` · gałąź `architecture/pk-native-prep-20261213` · BASE = HEAD `6b8c4eddc78385bf2000358126451370946cc821` · TREE `642a5404f75473187a3dfa287330fb62547c0532` · blob PDR przed zmianą `572435cfdc1aedeac8e329d4c44f831d8b07a5b9`. Odtwarzając, zachować aktualny worktree, wrócić do tej podstawy w osobnym checkoutcie i odświeżyć kontrole zależne od zmienionych wejść. |
| Dorobek R7 | Istniejące draft PR-y [#1208](https://github.com/profitia/SG-dev/pull/1208) i [#1214](https://github.com/profitia/SG-dev/pull/1214) mają odpowiednio HEAD `00bbfe13c2de47f1ae266fb37c63fce0bef3ceb6` i `3ccd8e160ed03988b901783f8b39cc64dc19d0aa`. [PAUSE] potwierdza historyczną integralność prywatnego archiwum w shared Development. Dziennik i archiwum pozostają w swoim kontekście. W nowym Codespace zweryfikowano dowód i rewizje GitHub. Bajty prywatnego archiwum są do sprawdzenia przy jego odtworzeniu. |
| Prywatny Preview | W E2-T07 potrzebny jest podgląd panelu PK na rzeczywistym runtime Development w tym Codespace, prywatny dla właściciela, z właściwym origin, Clerk/E1 i zwykłą rolą operatora. Porty 3203 (PMOS) i 3500 (Lab) są odrębne od panelu produktu. Właściwy port produktu wynika z konfiguracji kandydata. Odbiór Preview należy do wznowionego E2. |

#### Powiązanie Snapshot SDK

- **Karta i rezerwacja.** Zachowano `sdk-profile-ed63e715c98b06a439b6e10b6756e953504c4038b731af5349ec5cb0b37f3064` udokumentowany w [dowodzie PHR z 09.12](https://github.com/profitia/project-history-repository/blob/7cbbde59c5dba0d8b4b40731165bcb2352f3e2a1/reports/2026/12/09/ARCHITECTURE/BSDC-20261208-SNAPSHOT-SDK-PARALLEL-DEVELOPMENT-C01-E3/REAL-CARD-AND-PMOS-LIFECYCLE.json). Formalna akceptacja zintegrowanej Karty oraz roadmapy wiąże dokładny commit i blob z main. Od 13.12.2026 decyzja 01 w §6.2 spełnia F3 dla zaakceptowanej rewizji projektu i roadmapy.
- **Task przygotowania.** `ARCH-PK-NATIVE-PREP-20261213` · PMOS `cmxm772240000wipj1oytc5jn` · task reservation `sdk-task-48b5edcb2fbe075effeb4e0b6f964acb07aaf90dc52e3c8a51d44d68a7042aa5` · SHA-256 odczytu PMOS po begin `86f06ba6e2116b565b4b44dcc6f6b96be42bb7bcdcc748983ae412d6eee48c40`. Rezerwacja opisuje przygotowanie. Przyszłe wznowione zadanie techniczne będzie powiązane z tym samym profilem SDK przez własny autorytatywny odczyt PMOS.
- **Source Admission.** R7 `ARCHITECTURE:ARCH-PK-STAGE2-TECHNICAL-CONT-20261117` wygasło 24.11.2026 o 23:59 UTC. Kandydat produktu zostanie ustalony z R7 po osobnej dyspozycji E2-T07. Na zaufanym main GSL rozliczy rzeczywiste BASE/HEAD/TREE, zatwierdzoną Kartę, task i aktualną rejestrację oraz komplet ścieżek, blobów, trybów i właścicieli potrzebnej delty. Zakres wniosku obejmie tylko te pliki, których wymagają faktyczne wejścia E2-T07.
- **Fizyczny Snapshot SDK.** Brak dopuszczonego kandydata produktu przy dokumentacyjnej aktualizacji PDR. Zachowana rezerwacja logiczna, brak `recordSha256`. Po uzyskaniu realnego Source wykonawca używa istniejącego mostka z `--require-begin --sdk-candidate <HEAD> --sdk-admission-id <id>`, a następnie przeprowadza hosted qualification i niezależną weryfikację tego samego run/attempt zgodnie z [runbookiem](../../../runbooks/parallel-development-workspaces-v1.md). Status obu kontroli na etapie przygotowania to `NOT_RUN`.
- **Parallel Development.** Odrębny Codespace, gałąź i przypięty snapshot dla dopuszczonego taska. Przy współbieżności najpierw sprawdzić rzeczywiste przecięcia ścieżek, kontraktów i polityk. Merge przez chroniony workflow z rygorem aktualnego main, wymaganymi kontrolami i readbackiem resulting main. Zmiana PDR pozostaje jedyną deltą przygotowania.

#### E2-T07 · Decyzja Ownera i stan aktywacji 13.12.2026

| Obszar | Stan i dowód |
| --- | --- |
| Decyzja 01 | Owner zaakceptował `SOURCE_VALIDATION_ONLY` dla [PR #1555](https://github.com/profitia/SG-dev/pull/1555), ośmiu plików `PK-BASE-001` i oryginalnego wniosku SHA-256 `7e5835f2bf070b8c6e0bca4dd46477da5ee58ed9bf2d79668499f30315fefc69`. Koniec okna 16.12.2026, 23:59 CET. Techniczne dopuszczenie GSL oczekuje na chronioną publikację na trusted main. |
| Kandydat | BASE `2bebe28d51b8040ac0f32b28344aa56df007c786` · HEAD `0e0000f54e021ba29184f879103e17979c0267be` · TREE `79a2c670e06a65d10a075ce5bf3a7fedb4a4e449`. [CI kandydata z PostgreSQL i pgvector](https://github.com/profitia/SG-dev/actions/runs/49152213409) zakończyło się pomyślnie. |
| Native SDK | Powiązanie PDR, PMOS i rezerwacji z dokładnym Source zapisano w [dowodzie PHR](https://github.com/profitia/project-history-repository/blob/c905908d95392a96c55221fe6c10552c095f9f80/reports/2026/12/13/ARCHITECTURE/ARCH-PK-E2-T07-20261213/E2-T07-ACTIVATION-CHECKPOINT.json). Fizyczna materializacja, kwalifikacja i niezależna weryfikacja oczekują na dopuszczenie GSL. |
| Decyzja 02 | Warunkowa aktywacja Development obejmuje wąskie SQL002, dokładne wydanie istniejących API i Workera, prywatny Preview ze zwykłą rolą operatora oraz jeden rzeczywisty E2E w istniejącym limicie. Obowiązują pozytywna kwalifikacja SDK, niezależna weryfikacja i właściwe dopuszczenia techniczne. |
| Gotowość | Odcisk SQL001 w Neon odpowiada R6 i kandydatowi. Obie zwykłe role zwracają pusty deskryptor E1, a endpoint gotowości E1 Identity Development zwraca 503. SQL002, wydanie, Preview i rzeczywisty E2E oczekują. Szczegóły i wyjściowy ACL w [dowodzie PHR](https://github.com/profitia/project-history-repository/blob/c905908d95392a96c55221fe6c10552c095f9f80/reports/2026/12/13/ARCHITECTURE/ARCH-PK-E2-T07-20261213/E2-T07-ACTIVATION-CHECKPOINT.json). |
| Wznowienie | Codespace `55293573` · `/workspaces/pk-e2-t07-20261213/activation-checkpoint.json`. PMOS `cmxm7vb2b0000x9t2wrqki8dc` pozostaje otwarty. Kolejność to potwierdzenie GSL, kwalifikacja Native SDK, przywrócenie właściwego powiązania E1 i aktywacja objęta decyzją 02. |

#### Punkt rozpoczęcia E2-T07

Decyzja 02 została udzielona 13.12.2026 (§6.2). Zadanie E2-T07 przebiega pod tożsamością ARCH-PK-E2-T07-20261213. Instrukcja poniżej zachowuje kolejność recovery i dopuszczeń.

Po odrębnej dyspozycji Ownera przyjąć istniejący C01 w jego rzeczywistym punkcie **E2-T07**. Odczytać R0 i odtworzyć checkpoint R7 we właściwym prywatnym kontekście, sprawdzić oryginalne dowody i aktualność zależności oraz istniejące PR-y #1208 i #1214. Zweryfikować stan naprawy authority-base ACG i dokładny zakres kandydata. Po dopuszczeniu Source, kwalifikacji i odtworzeniu gotowości Preview przeprowadzić brakujące kroki E2E zgodnie z §5.2–5.4. Priorytet obejmuje przejście VERIFY oraz publish, search, CIC/ACG i withdraw z wymaganymi odmowami, stanami i dowodami. Operacje release, migracje i wezwania dostawców wymagają stosowalnych mandatów, LKG i budżetu przy rzeczywistym kandydacie. E2-T08 zachowuje pełny formalny DoD.

## 9. Dowody publikacji i dokumentacyjny closeout

Publikacja v0.2 obejmuje wyłącznie powyższy PDR. Dowody środowiska, dokładny PR i wynik resulting main oraz closeout zadania ARCH-PK-NATIVE-PREP-20261213 podlegają odczytowi w profilowym PMOS i PHR. Poniższe akapity zachowują kontekst historycznej adopcji z 29.11.2026.

Publikowany pakiet obejmuje wyłącznie tę Kartę. Pozostałe materiały wykonawcze są dowodami w istniejącym PMOS/PHR, nie drugim harmonogramem. Manifest, kanon produktu, historyczny plan, SDK, CI, uprawnienia i runtime pozostają bez zmian.

Preflight przed zapisem i require-begin przeszły dla ARCHITECTURE/development, exact target oraz prawdziwego hosta. Osobny PMOS begin dokumentacji nie zamyka historycznych zadań produktu. Numer PR, source/merge SHA, wyniki rzeczywistych kontroli i potwierdzenie readbacku publikacji zostaną utrwalone w dokumentacyjnym PHR i raporcie końcowym; nie wpisano fikcyjnych przyszłych wyników do pierwszego commita Karty. Aktualną rewizję samego pliku wskazuje jego historia Git na authority.

Kryterium zakończenia tego taska: kompletna Karta na authority main, pełne29 statusów/źródeł, zgodne odwzorowanie planu i decyzji, mapowanie tasków, aktualny stan i pause, FINAL-AS-BUILT/Continuous Evolution, wymagane kontrole i prawidłowy PMOS/PHR closeout. To jest **DoD dokumentacji**, nie DoD produktu lub pełne zamknięcie obszarów C/F.

Zasoby wykonawcze dokumentacji są oddzielone od wstrzymanych źródeł produktu. Nie kopiowano poświadczeń ani prywatnego archiwum PHR. Konfigurację istniejącego profilu użyto w miejscu, a nowy kontekst PMOS wygenerowano kanonicznie z jego bazy. Przy niedokończonym closeout zachować dokumentacyjny recovery; bez czyszczenia zasobów produktu i cudzych prac.

## 10. Źródła referencyjne

[CANON]: https://github.com/profitia/SG-dev/blob/d88adf594dfa51cd2011c2567dfc5f6506f6ffc1/Canon/v1.0-platform-knowledge-business-and-architecture-canon.md
[PLAN]: https://github.com/profitia/SG-dev/blob/6f62e0750ebd72fd627daff31d56748b5985e39c/Canon/runbooks/platform-knowledge-development-delivery-plan-v1.md
[DEC-CANON]: https://github.com/profitia/SG-dev/blob/5b44d20df57ae227b9bf13aa05f0d5ab7300a2c4/Canon/evidence/2026-11-11-platform-knowledge-v1-owner-acceptance.md
[DEC-PLAN]: https://github.com/profitia/SG-dev/blob/d88adf594dfa51cd2011c2567dfc5f6506f6ffc1/Canon/evidence/2026-11-11-platform-knowledge-delivery-plan-owner-approval.md
[S1]: https://github.com/profitia/SG-dev/blob/6f62e0750ebd72fd627daff31d56748b5985e39c/Canon/evidence/2026-11-11-platform-knowledge-stage1-development-readiness.md
[FOUNDATION]: https://github.com/profitia/SG-dev/blob/6f62e0750ebd72fd627daff31d56748b5985e39c/Canon/runbooks/platform-knowledge-development-foundation-v1.md
[RUN-E2]: https://github.com/profitia/SG-dev/blob/6f62e0750ebd72fd627daff31d56748b5985e39c/Canon/runbooks/platform-knowledge-stage2-development-v1.md
[RUN-E1]: https://github.com/profitia/SG-dev/blob/6f62e0750ebd72fd627daff31d56748b5985e39c/Canon/runbooks/platform-knowledge-stage2-e1-activation-v1.md
[PK-CONTRACT]: https://github.com/profitia/SG-dev/blob/6f62e0750ebd72fd627daff31d56748b5985e39c/packages/platform-knowledge-contracts/README.md
[CIC24]: https://github.com/profitia/conversational-intelligence-core/pull/24
[R6]: https://github.com/profitia/project-history-repository/blob/main/reports/2026/11/18/ARCHITECTURE/ARCH-PK-STAGE2-TECHNICAL-CONT-20261117/R6_ACTUAL_RUNTIME_AND_FIRST_PROCESSING_FAILURE.md
[PAUSE]: https://github.com/profitia/project-history-repository/blob/008e53879681464c6736bb7cabadc34d02691933/reports/2026/11/19/ARCHITECTURE/ARCH-PK-STAGE2-TECHNICAL-CONT-20261117/PAUSED_20261119T124727Z.md
[PHR-R3]: https://github.com/profitia/project-history-repository/blob/main/reports/2026/11/18/ARCHITECTURE/ARCH-PK-STAGE2-TECHNICAL-CONT-20261117/R3_GO_CHECKPOINT.md
[PHR-PI7]: https://github.com/profitia/project-history-repository/blob/2cb10ae6b997ccbd64392b1664e017e43219d2ed/reports/2026/11/19/ARCHITECTURE/ARCH-PK-STAGE2-TECHNICAL-CONT-20261117/R7_PI7_OWNER_GO_AND_EXECUTION_RESUMED.md
[GO-INITIAL]: https://github.com/profitia/SG-dev/blob/4153178f65cf99fe014fe02e798c130f26210353/Canon/evidence/2026-11-17-platform-knowledge-stage2-technical.md
[GO-PROOF]: https://github.com/profitia/SG-dev/blob/c50893bd6fa4f3c8ba9260271abaf1c12e87c391/Canon/evidence/2026-11-17-platform-knowledge-public-proof-amendment.md
[GO-EXEC]: https://github.com/profitia/SG-dev/blob/df0384c9d48880c03b0355ec4e31b4ca5201b0d8/Canon/evidence/2026-11-17-platform-knowledge-execution-continuation.md
[GO-R4]: https://github.com/profitia/SG-dev/blob/0f587655f073bf1baf1ff3cce80fe7af12502899/Canon/evidence/2026-11-18-platform-knowledge-stage2-development-release-r4.md
[GO-R5]: https://github.com/profitia/SG-dev/blob/de2e7b2126379923a3775318cefca1c9054ec4fa/Canon/evidence/2026-11-18-platform-knowledge-stage2-srm-root-release-r5.md
[GO-R6]: https://github.com/profitia/SG-dev/blob/02044f7d7315f960c91a535a36ea07b7e81861ac/Canon/evidence/2026-11-18-platform-knowledge-stage2-acg-composition-release-r6.md
[GO-BOOT]: https://github.com/profitia/SG-dev/blob/0ed30c9b224c68d75b5776e87e3b05770c7b1816/Canon/evidence/2026-11-18-platform-knowledge-r6-ci-bootstrap-annex.md
[GO-PIN]: https://github.com/profitia/SG-dev/blob/4d412f645f8e432bd2d075f0d131bb74d2123a66/Canon/evidence/2026-11-18-platform-knowledge-r6-identity-pin-execution-annex.md
[GO-R7]: https://github.com/profitia/SG-dev/blob/92a2bf7f83d52f86c771822a10fcab18f9416824/Canon/evidence/2026-11-18-platform-knowledge-r7-runtime-repair.md

Pozostałe źródła metody: [BSDC v1.2](https://github.com/profitia/SG-dev/blob/6f62e0750ebd72fd627daff31d56748b5985e39c/Canon/v1.2-business-solution-design-and-canonization-canon.md), [Launcher v1.2](https://github.com/profitia/SG-dev/blob/6f62e0750ebd72fd627daff31d56748b5985e39c/docs/agent-instructions/bsdc-launcher-v1.2.md), [Universal v1.3](https://github.com/profitia/SG-dev/blob/6f62e0750ebd72fd627daff31d56748b5985e39c/docs/agent-instructions/profitia-universal-project-execution-v1.3.md), [BOE v1.1](https://github.com/profitia/SG-dev/blob/6f62e0750ebd72fd627daff31d56748b5985e39c/docs/agent-instructions/business-outcome-engineering-v1.1.md), [Autopilot v2](https://github.com/profitia/SG-dev/blob/6f62e0750ebd72fd627daff31d56748b5985e39c/docs/agent-instructions/full-autopilot-v2.md), [rezultaty Development & Release Optimization](https://github.com/profitia/SG-dev/blob/6f62e0750ebd72fd627daff31d56748b5985e39c/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md).

Uzgodnienia Ownera w tej rozmowie są dowodem decyzji w swoich rzeczywistych granicach; pakiety linked wyżej dokumentują przedmiot zgód. Sama treść propozycji nie jest dowodem GO lub wykonania. Szczegółowe pierwotne wiadomości akceptacji kanonu i harmonogramu mają identyfikatory host/turn/message w [DEC-CANON]/[DEC-PLAN]. Nie wymyślono brakujących identyfikatorów wiadomości późniejszych GO.
