# Benchmark Finder Recovery — AS-BUILT v1.0

## Metryka i zakres freeze

Initiative `BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY`, profil SG2, cykl C01, Owner produktu SG2. [Karta i rejestr realizacji](BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY.md). Wersja1.0 opisuje stan faktycznie odebrany 01.12.2026, do około21:13Z; immutable freeze stanowi commit publikujący ten plik, wskazany w Karcie po jego utworzeniu. Nie jest to nowy kanon, mandat ani projekt przyszłego rozwiązania.

[Żywy Finder Development](https://dev-sg2.spendguru.app/pl/dashboard/benchmark-finder) korzysta z wydania `c51a89d8619a9d61105c9d1aa8b54644fe390d0a`, Render service `srv-dapa3tid0e5s73f8bc5g`, deployment `dep-dc7ipntg1s2s73e3vsg0`, LIVE od20:27:05.469763Z. Aktualny main może być późniejszy: po produktowym c51 przyjęto niezależne dokumenty oraz naprawy publishera PMOS, bez ponownego wdrożenia Findera. Kod/main, kwalifikacja, deployment, runtime i odbiór są osobnymi dowodami.

## Potrzeba i stan przed naprawą

Użytkownik nie mógł wyszukiwać ani ładować metadanych. E1 odrzucał żądanie jako LIMIT_POLICY_UNAVAILABLE zanim dochodziło do Macrobond. Pięć polityk było skończonych i wygasłych, a token admission osiągnął50/50. Sześć kontroli technicznych Source również wygasło19.11 o01:00Europe/Warsaw. Dotychczasowe zwiększanie/resetowanie puli lub przesuwanie końca okna nie realizowałoby decyzji produktu.

Historyczny Source274 odzyskano z commita353eed2b i bundle, ale nie wdrażano jego274ścieżek na bieżący main. Producent SQL034/035 i kontrakty UNMETERED były już obecne; brakowało pełnej adopcji konsumenta oraz bezpiecznej aktywacji operacyjnej. Zbadane konto, członkostwo, produkt i bindingi miały aktualne dopuszczenia. Po aktywacji ujawnił się dodatkowo historyczny PORR_SUITE profil operacji, niezgodny z SaaS, powodujący DELEGATION_INVALID.

## Co działa po zmianie

Zalogowany, uprawniony użytkownik wpisuje oil/copper/WTI i widzi rzeczywistych kandydatów Macrobond. Wszystkie sześć filtrów (Region, Source, Frequency, Currency, Unit, Category) ładuje wartości; trzy zastosowane razem są przestrzegane. Wybór LME copper otwiera kontekst i wykres historii z jednostką, źródłem i ostatnią wartością. Nie ma aplikacyjnej puli liczby wyszukiwań ani pobrań tokenu/API potrzebnych do kandydatów, kryteriów i kontekstu.

Trwałość dotyczy modelu ilościowego i zwykłej automatycznej ciągłości technicznej, w granicach aktualnych praw oraz odwoływalności. Nie nadaje bezterminowej licencji ani wiecznych praw produktu. Standardowy onboarding nie instaluje użytkownikowi skończonej puli. Odebranie dostępu, odwołanie grantu lub utrata licencji nadal zatrzymuje wykonanie. OpenAI, forecast calculation, Sentry i inni konsumenci Source nie zostali objęci nowym trybem.

## Architektura i rzeczywista implementacja

```mermaid
flowchart LR
 U[Użytkownik i organizacja] --> E[E1 request ledger / UNMETERED]
 E --> D[Delegacja SPENDGURU_SAAS]
 D --> R[SG2 Finder runtime / READ i SAVE]
 R --> S[Source admission + transaction / UNMETERED]
 S --> M[Macrobond OAuth / API]
 M --> P[Prywatni kandydaci i kontekst]
 P --> U
 R --> C[SQL035 revocable technical continuity]
```

Kod konsumenta to15plików zatwierdzonego V2 Source `a1e77c116a388e1eb978a36ddd0fc65a6a73a98b`, transportowanego bez zmiany blobów w4f937878 i scalonego [#1413](https://github.com/profitia/SG-dev/pull/1413) do c51. Trwały tag `finder-recovery-source-20261201-startup` i Git bundle zachowują oryginał. 13blobów odziedziczono po V1; dwie zmiany startowe to guard instrumentacji i odpowiadający mu literał w teście. Logowanie/rejestracja/onboarding i niezależne prace pozostają zachowane.

| Komponent | Ścieżki i odpowiedzialność |
|---|---|
| HTTP/host Findera | apps/sg-runtime/lib/benchmark/discovery-api.ts, discovery-host.ts — zweryfikowany kontekst i istniejący przepływ |
| Konsument E1 | discovery-runtime.ts — przyjęcie request i właściwy digest UNMETERED SQL034; standardowa odmowa nadal obowiązuje |
| Konsument Source | discovery-source.ts, errors.ts — SQL024 unmeteredSchemaDigest, token/API admission, transakcja i audyt |
| Ciągłość | discovery-continuity.ts + instrumentation.ts — adopcja istniejącego SQL035, startup, timer i fail-closed |
| Dostawca | macrobond.ts — OAuth/token, dozwolone endpointy, 429/Retry-After, timeout, concurrency i bounds pojedynczej odpowiedzi |
| Konfiguracja/ochrona deploy | apps/sg-runtime/deployment/benchmark-discovery-targets.json; scripts/verify-finder-development-bindings.mjs i test — oczekiwane tryby/digesty i exact release binding |
| Platforma | packages/platform-contracts/src/request-ledger.mjs oraz migrations/access/034-*.sql,035-*.sql — reuse przyjętego producenta; bez konkurencyjnego renewal service |
| Testy | apps/sg-runtime/tests/benchmark-discovery-unmetered.integration.test.mjs, market-history.integration.test.mjs oraz registration-finder-hold.test.mjs i aktualne testy kontraktów |

[Drzewo kodu wydania](https://github.com/profitia/SG-dev/tree/c51a89d8619a9d61105c9d1aa8b54644fe390d0a/apps/sg-runtime/lib/benchmark). Autorami norm platformy pozostają ARCHITECTURE i GSL. Nowe właściwe rekordy Source zaakceptowano w [#1412](https://github.com/profitia/SG-dev/pull/1412) oraz [#1417](https://github.com/profitia/SG-dev/pull/1417), bez samodopuszczenia kandydata, admin/force merge ani bypassu.

## Polityki, kontrakty i historia liczników

| Jednostka / źródło | Policy ID / wersja | Przed → po odbiorze | Tryb |
|---|---|---:|---|
| Przyjęte żądania benchmark.discovery.request | df07a8a6-3aad-4825-860f-c98784334622 /v3 | 991→1008 | UNMETERED |
| UPSTREAM_ATTEMPT_ADMISSION /token | d332b6b3-9923-419c-bc41-3d3937a9778d /v2 | 50→58 | UNMETERED |
| UPSTREAM_ATTEMPT_ADMISSION /API | 1f9d49d8-da11-493d-983e-8ac218f27986 /v2 | 575→593 | UNMETERED |
| SOURCE_TRANSACTION /token | 1d7cb5f1-de32-44ca-90f3-d49dc4d3572b /v2 | 750→774 | UNMETERED |
| SOURCE_TRANSACTION /API | 21e86def-ffbf-41f4-ac60-56239076cb89 /v2 | 1636→1690 | UNMETERED |

Są to snapshoty przed aktywacją i po wskazanym odbiorze, nie obietnica niezmiennych przyszłych wartości. Jednostki admission i transaction są różne i nie sumują się do liczby kliknięć. Fizyczne historyczne pola Root capacity1000/window/expiryNov19 pozostały jako historia; aktywna semantyka UNMETERED nie używa ilościowego okna i zwraca null dla limitów. Stary revokedRootv1/count100 zachowano. Cztery Source polityki mają capacity/window/expiryNULL, transport wiąże aktualną bazową wersjęv2. Historia wykorzystania i audytu nie została usunięta. Niezwiązane polityki OpenAI i innych źródeł nie uległy zmianie.

Źródła to `sg2.provider.macrobond_token` oraz `sg2.provider.macrobond_api`, aplikacja `spendguru-benchmark-source`. Źródła, granty i native transport mają osobną ważność i zachowane statusy odwołania. SQL035 obejmuje sześć właściwych technicznych rekordów, każdyv2. Lease po instalacji:31.12.2026 20:22:49.745937Z. Source installation revision419 poS1,421 po aktualizacji dwóch bindingów. Zwykła rola `sg2_benchmark_source_development_runtime` rzeczywiście wykonała maintain_source_technical_access i otrzymała CURRENT przy zgodnych session_user/current_user; nie korzystała z ownera.

Timer runtime sprawdza ciągłość co godzinę i ponawia odroczoną kontrolę po60s, tylko w granicach aktualnych praw i dozwolonej procedury. Redeploy/restart nie reinstaluje skończonych polityk. Długa niedostępność przekraczająca techniczny lease nie daje prawa do automatycznego wskrzeszenia odwołanego/granicznego uprawnienia. Niezależny horyzont zbadanych praw produktu/MetadataRead/Dispatch15.01.2027 11:11:30.585Z nie jest odnawiany SQL035; ich cykl życia pozostaje odpowiedzialnością istniejącego operatora Identity/E1.

## Tożsamość, izolacja, delegacja i ochrona

Tożsamość człowieka i organizacji pochodzi ze zweryfikowanej ścieżki E1; prywatne wyniki zachowują właściciela User-in-Organisation. Publiczny klient nie wybiera operatora ani tożsamości Source. Oddzielny binding job operacji `efa4cb52-6352-4cc8-b4fb-571e76184cc2` zmieniono zatwierdzonym CAS tylko zPORR_SUITEv1 naSPENDGURU_SAASv2 oraz podstawę decyzji. Naprawia to rozbieżność z aplikacją SaaS bez fixedOrganisationId; nie eliminuje wymagania właściwego grantu organizacji. Grant `51a23e4e-b859-4cd6-9784-7ee0dbd6570d` i wszystkie pozostałe pola/terminy zachowano. Starych delegacji v1 nie usunięto ani nie reaktywowano.

Kontrolowane instalacje ograniczały się do Root Development platform_private (spring-bread-28217539 / br-sparkling-term-b99l107x) i Source Development neondb (autumn-waterfall-65938876 / br-dry-hall-b294222f). Pierwotne ACL baz i wszystkie członkostwa ról są identyczne przed/po. Istniejący DB owner utworzył wyłącznie wymagany schemat, po czym instalacja wróciła do ograniczonej roli Source. Nie przyznano nowego prawa CREATE ani trwałego dodatkowego grantu operatora. Hashe/fingerprinty i negatywy operacji zachowano w pakiecie dowodowym, bez poświadczeń.

## Wdrożenie, runtime i LKG

Exact deploy c51 rozpoczęto20:23:59Z; podczas updating zastosowano chronione binding CAS: Root Dispatch62→63 o20:26:37Z, Source Finder64→65 i HistoryWriter4→5 atomowo o20:26:45Z. Startup20:26:59Z zapisał FINDER_RELEASE_BINDINGS READY /c51 /checkedBindings2 /290ms. LIVE20:27:05Z. Korekta profilu delegacji20:46:10Z nie wymagała kolejnego deployu.

Trzy runtime bindingi63/65/5 wskazują c51. CurrentWorker pozostał na05a7d705e1aeeae04465e59b371ea0cd5a0d4c06, osobny ForecastDispatch nie był zmieniany. Runtime ma jedną instancję, plan2c4g, autoDeploy=no. Pozostawiono wspólny runtime/HistoryWriter zgodny; nie cofnięto zmian innych zadań.

LKG sprzed zmiany:71868a389cb3e0d6465328a2a6e34ce0105ec618. Zatwierdzony recovery pakiet zawiera ograniczony rollback trzech bindingów i exact-runtime do tego baseline, z CAS na rzeczywiste preimages; rollback nie resetuje audytu ani UNMETERED. Nie był użyty. Nie wykonywać po późniejszych cudzych zmianach bez aktualnego porównania i właściwego GO. Po odbiorze bieżący zweryfikowany baseline użytkowy to c51 i powyższy stan polityk/bindingów.

## Dowody odbioru i ich granice

| Scenariusz rzeczywistego Development | Wynik |
|---|---|
| copper simple | 11 realnych kandydatów, np.macrobond:lmeofcucashask; E1 requestd372cb1f-a79c-43cc-8379-ed0a25188df7 |
| WTI | 25; np.macrobond:cl_c1_cl,uscaes0301,wocaes0076; request98119ed4-d7b2-4385-9e7f-ea186b53c6dd |
| oil | 25; np.macrobond:wocaes0074,b_c1_cl,uscaes0302; request1cb5a47e-26a7-4cc1-a19d-316ecff6c204 |
| copper+Daily+USD+LME | 25 wyników; każdy zgodny z trzema kryteriami; request603c6447-7d9d-4578-bb45-850603e21244 |
| Metadata | Sześć pól rzeczywiście załadowanych, w tym wyszukane UnitedStates, LME, Daily, USD, MetricTon, Categories |
| Kontekst/wybór | Cztery osobne CONTEXT przyjęcia; wybrany LME Cash Seller & Settlement,14 400,5USD/MetricTon i realny historyczny wykres |
| Sesja/AppShell/istniejący Brent | Ważna sesja Tomasza, AppShell i powrót doFindera, przygotowany historyczny Brent wykres załadowany. showForecast=false; nie uruchomiono nowej kalkulacji |

15przyjętych requestów (metadata/values/search/context), Rootpolicyv3, skorelowano z26rzeczywistymi Sourcecalls za pomocą deterministycznego HMAC root-request, nie tylko czasu:26/26match, wszystkieHTTP200, transportpolicyv2/binding65/source-v1:421. Cztery search mają READ/SAVE i ludzkie benchmark.discovery.read SUCCEEDED:12outcomes. Cztery screenshoty i JSONaudytów znajdują się w autoryzowanym lokalnym pakiecie finder-e2-20261201, przekazanym w końcowym handoffie. Nie publikowano sekretów, surowych sessionproof ani kluczy.

Aktualne [exact-sourceCI](https://github.com/profitia/SG-dev/actions/runs/46718303473) i [resulting-mainCI](https://github.com/profitia/SG-dev/actions/runs/46725530274) przeszły. Native verifier142950215639, originalartifact15531789923 ZIPsha2563f13012c4e3e8953050252e9f868030182002bbb428bc3bf9fb17b7c6a480344, scopeAUTHORITY_MAIN_VALIDATION, candidate/control/executionc51, tests/typecheck/buildPASS, isolated inputbefore/after i credentials removed. Reuse właściwych wcześniejszych dowodów nie oznacza przypisywania staregoPASS nowym bajtom.

**Próby izolowane:** dwa uprawnione konta i dwie organizacje, przyszły onboarding, odmowa, odwołanie i prywatne wyniki, kontrolowany zegar po19.11/01:00, przekroczenie dawnych50/1000, SQL035odnawianie, 429/Retry-After, transport i HistoryWriter. Rzeczywisty użytkownik w UI to jedno konto/org; nie założono fikcyjnych prawdziwych kont. Prawdziwy Macrobond nie zwrócił429 w tej próbie i nie generowano masowego ruchu. Live przekroczył dawne token50 i Root1000; nie twierdzimy, że APIadmission przekroczyło1000 w Development. Pełnego nowego signup i forecastcalc live nie wykonywano; ich kontrakty regresji objęła kwalifikacja.

Historyczne negatywy: nieudany pierwszy consumerCI zPrisma, dwa własne supersededruny po zmianie kontrolera, rollback pierwszegoSourceS1, DELEGATION_INVALID przed korektą profilu. Ich usunięcie potwierdzono proporcjonalnymi nowymi dowodami: realinstrumentation1, SDK27, physical10, Sourceenvelope3 i profileCAS4PASS; wcześniejsze40SQLguards reuse bez semantycznej zmiany. Nie zmieniano kryteriów bezpieczeństwa dlaPASS.

## Developer i operator runbook

1. Rozpoczynaj od aktualnego authority main, AGENTS/manifestu i tej samej Karty, nie od starego bundle ani dawnych zgód. Wskaż bieżący targetenvironment Development, właściwy profil SG2 lub ARCHITECTURE dla rzeczywistych ścieżek i istniejący/newtask zgodnie z continuity. Osobne zamknięte ARCHtaski nie są otwierane ponownie.
2. Rozdziel kod15konsumenta od niezmienionego producenta platformy i GSL. Użyj dedykowanego Codespace i istniejących mechanizmów autoryzowanej łączności; nie rozwijaj nowej infrastruktury Preview dla zwykłej korekty.
3. Dla niedostępnego wyszukiwania odczytaj najpierw konkretny Rootrequest i koddenial, potem delegację/work i Sourceaudit. LIMIT_POLICY_UNAVAILABLE oznacza warstwęE1, DELEGATION_INVALID bada profil+grant, a429pochodzi od dostawcy. Nie usuwaj kontroli w UI ani nie wywołuj Macrobond pozaE1.
4. Porównaj schemaDigest/unmeteredSchemaDigest, policyversions, Sourceinstallationrevision, bindingSHA, stan źródeł/grantów/transportu i SQL035 CURRENT/renewal. Sam HTTP200 lub wpis main nie dowodzi pełnej aktywacji.
5. Reuse aktualne exact-sourceproofs, kontrolowany zegar i negatywy tylko gdy wejścia/semantyka są nadal zgodne. Po materialnej zmianie kwalifikuj dotknięte elementy; nie powtarzaj pełnegoCI dla samej projekcji dokumentacji. Zachowaj strict, native merge i właściwe dokładneOpsGO.
6. Przed wspólnym cutover zsynchronizuj tylko realnie sprzężone bindingi Runtime/HistoryWriter. Zatrzymanie lub restart Codespace nie jest deploymentem. Nie cofaj cudzych zmian, nie wyłączaj continuity ani nie przedłużaj cudzych praw.
7. Odbierz rzeczywisty UI i audyt; następnie zaktualizuj tę samą Kartę i ten sam kumulatywny AS-BUILT, publikując freeze i profilowe PMOS/PHR/MEMOROS. Osobistej akceptacji Ownera nie deklaruj bez jego czynności.

Monitoring istniejący: startupFINDER_RELEASE_BINDINGS, Sourcecontinuity status, request/work/native/Sourceaudit i rzeczywisty vendorstatus. Sentry jest świadomie poza tym taskiem. Nie dodano usługi monitorującej. Wydajność zmierzono tylko pojedynczym startupbindingcheck290ms; brak wiarygodnego benchmarku latency lub oszczędności finansowych.

## Stan końcowy, referencje continuity i dalszy rozwój

Pełny funkcjonalny zakres naprawy został potwierdzony. Dokument v1.0 opisuje fakty; formalne publikacje i readback zostaną spięte w Karcie oraz istniejącym SG2 closeout, bez wymyślania przyszłych receiptów. Ograniczone zadania ARCHITECTURE mają trwałe PHR:
- [GSL V1](https://github.com/profitia/project-history-repository/tree/cf8caae486a0b067ebcee264d2143bc211eb3010).
- [GSL V2](https://github.com/profitia/project-history-repository/tree/069bc857b4dda36a28e074171b7f78185590302a/history/2026/12/01/2026-12-01-19-16-40Z__architecture-arch-finder-startup-source-20261201).

Nie ma otwartej naprawy funkcjonalnej w tym zakresie. Pełne prywatne Preview (POST-E2-REVIEW-01) pozostaje niezależnym projektem i nie jest zadłużeniem wymuszonym przezFinder. Przyszły rozwój zachowuje tę inicjatywę i freeze, rozpoznaje realną deltę, nowe prawa i odpowiedni mandat. Odwołanie uprawnień/koniec licencji pozostają obowiązującymi granicami, a nie awarią ilościowej puli.

Historia ewolucji:18–20.11prace wstrzymane, bez ukończonego odbioru;01.12RecoveryQualification i GOE2;01.12SourceV1→V2, kwalifikacja, aktywacja i rzeczywisty odbiór. To pierwsza odebrana kumulatywna wersjaAS-BUILT, więc wcześniejszy freezeAS-BUILT jestNOT_APPLICABLE. OryginalnySource274 i workingCard zachowano; nie przedstawiamy ich jako ukończonego staregoAS-BUILT.
