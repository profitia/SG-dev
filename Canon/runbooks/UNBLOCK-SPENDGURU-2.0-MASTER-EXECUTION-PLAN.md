# Unblock SpendGuru 2.0 — Master Execution Plan

**Wersja 1.0.3 · 15 grudnia 2026 · wykonanie zależności Finder**

**Termin odbioru · 29 grudnia 2026 · D+15 · Staging**

**Stan programu · EXECUTION GO · Staging & Integration rozpoczęte · pełny odbiór Staging zagrożony**

## Aktualizacja D0 po decyzji Ownera

Owner zaakceptował v1.0. PR #1559 po świeżej kwalifikacji opublikował na `main` dokładnie zaakceptowany dokument. D1 obejmuje sześć wskazanych priorytetów w ich istniejących Kartach i profilach. D2 rozpoczęto w zakresie istniejących zasobów. Pierwsze zadania z §2 przekazuje się właściwym wątkom. Nie ma jeszcze potwierdzenia ich uruchomienia. [Zaakceptowana v1.0](https://github.com/profitia/SG-dev/blob/6c0e3586e318c68001389485d2f3589365dc72c3/Canon/runbooks/UNBLOCK-SPENDGURU-2.0-MASTER-EXECUTION-PLAN.md) · [Kwalifikacja #1559](https://github.com/profitia/SG-dev/actions/runs/49361143397) · [RECOVERY PASS](https://github.com/profitia/SG-dev/pull/1559#issuecomment-7709245856).

| Obszar | Dowód i najbliższa czynność |
|---|---|
| **Staging & Integration** | SG2 Runtime i SRM Runtime zwracają HTTP 200 z `environment=staging`, a dashboard PORR odpowiada po przekierowaniu. W Render potwierdzono LKG Runtime SG2 `dep-dbtfstfavr4c73ajvhc0`, dashboard `dep-dcckme3tqb8s73fk6vug`, SRM `dep-dbu559gn74is73ffd3k0`. Branche Neon SG2/SRM są `ready`. Oba środowiska GitHub mają reviewerów. Na SG2 istnieje pięć deklaracji sekretów hooków, ich wartości i skuteczność pozostają poza tym odczytem. Test chronionego, dokładnego targetu release oraz routing Limits łącznie 10/10 PASS. Następna czynność to powiązanie poszczególnych kandydatów z konkretnymi usługami i migracjami. [SG2 Stage](https://dashboard.render.com/web/srv-daclno3m8hqs73bb7rrg) · [SRM Stage](https://dashboard.render.com/web/srv-db496b3tqb8s73eh5sfg). |
| **Minimum Identity/E1 i Limits** | Identity ma potwierdzony zasób Development. W odczycie nie znaleziono docelowego procesu Identity na Staging. Limits Staging ma wyłącznie `build_failed`, a jego branch `br-fragrant-voice-b9316y6k` jest `archived`. Właściciele Identity i Limits ustalają minimalny peer i zgodny odbiorca uprawnień. Dopuszczone operacje mają pozostać UNMETERED przy zachowaniu entitlementu, izolacji i granic dostawców. [Limits Staging](https://dashboard.render.com/web/srv-dbi5eu0m7kps73bupujg). |
| **ECR, Newsfeed i Source Hub** | Render nadal pokazuje zawieszone API ECR i Newsfeed na Development. Oba wskazane branche Staging, Newsfeed `br-frosty-cell-b9hzdh6e` i Source Hub `br-snowy-breeze-bahrkgrr`, mają status `archived`. W spisie Render nie znaleziono działających osobnych usług Staging tych producentów. Właściciele ustalają, co można odzyskać w dotychczasowym zakresie i jaki minimalny target jest niezbędny. [Źródłowa macierz](../registries/newsfeed-source-hub-environment-baseline-v1.json). |
| **Finder D3** | Aktualny Render Development potwierdził LKG `c51a89d8619a9d61105c9d1aa8b54644fe390d0a` / `dep-dc88umh5efls73diovhg` i dwie nieudane próby kandydata `4aff43c981603ca0474a28bd8db0c16282148f31`. Pakiet wymaga dopięcia dokładnej poprawki `dispatch`, zgodności z SQL017, ważnego Source i rollbacku przed próbą. [Historia wydań](https://dashboard.render.com/web/srv-dapa3tid0e5s73f8bc5g/events). |
| **Pojemność** | Dwa dedykowane Codespaces działały równocześnie. GitHub odrzucił start trzeciego z komunikatem o limicie aktywnych instancji. Po zakończeniu pomiaru zwolniono wyłącznie uruchomiony na jego potrzeby Finder 54882781 i w tym slocie uruchomiono PI 54688872. Efektywna pojemność zaobserwowana na D0 to dwa sloty. Verify/Preview rezerwować wyłącznie dla prac wymagających Codespace. Równoległy kod wykonywać w rozłącznych worktrees. Obsadę 4–5 ról potwierdzać niezależnie od limitu. [Codespaces](https://github.com/codespaces). |

WIP PI z HEAD `edb74a4d7950aa931b066fb38d725229b68120ba` zabezpieczono w prywatnym katalogu odzyskiwania na trwałym wolumenie Codespace, poza checkoutem. Kopia zawiera pakiet jednego lokalnego commita, pliki różnic i archiwum plików nieśledzonych. Porównanie roboczego HEAD i zmian oraz weryfikacja sum kontrolnych przeszły. Właściciel PI podejmuje zmianę kodu z zachowaniem tego punktu odzyskania.

D1 i D2 obowiązują. D3 oraz D4 pozostają zależne od dokładnych pakietów i właściwych autoryzacji operacji. Pozycje wymagające nowego dostępu, zasobu lub kosztu wracają do Ownera po potwierdzeniu konkretnej delty. STOP LOSS 17 i 23.12 oraz termin 29.12.2026 pozostają wiążące. Powyższy stan potwierdza prace nad gotowością środowiska, a odbiór funkcjonalny sześciu priorytetów pozostaje otwarty.

## Aktualizacja D1 · Benchmark Finder C03/E2 · 15.12.2026

**D1 PARTIAL SUCCESS · D3 HOLD · ryzyko odbioru Staging wysokie.** Zachowano dowody Selection 41/41 i Discovery 16/16 w ich dotychczasowym zakresie. [Handoff D1](https://github.com/profitia/project-history-repository/blob/9ed0819e184048e60dc706cb543e862c8a447016/history/2026/12/15/2026-12-15-05-44-35Z__sg2-sg2-finder-c03-e2-d1-qualification-dependencies-20261215/handoff.md).

| Zależność | Stan i najbliższa czynność |
|---|---|
| SG Runtime / GSL / Architecture | Exact #1564 `1d8eff28…` pozostaje draftem bez aktywnego Source. Jeden wspólny pin `runtime-handlers.ts` dotyczy także PCI. Trasa aplikacji i host PCI wciąż wywołują fabrykę bez adaptera B1. Przyjęcie Source wymaga określenia zakresu kandydata i ścieżki SDK po uwzględnieniu P0 Identity. Identity ma pierwszeństwo. #1566 opublikował jego Source, a #1568 zaktualizował deskryptor na `d9772b5f…`. Trwa chroniona kwalifikacja wynikowej podstawy. [Finder #1564](https://github.com/profitia/SG-dev/pull/1564#issuecomment-7724770892) · [Identity #1566](https://github.com/profitia/SG-dev/pull/1566). |
| B1 / Market Data | Zachowany PMOS `cmxhsc73h00001rm2d8rhvet9` i lokalny kandydat `c0f1d231…`. Most Token + fetchentities oraz aktywny exact dowód pozostają po stronie producenta. [Pierwotny dowód B1](https://github.com/profitia/project-history-repository/blob/main/reports/2026/12/10/SG2/SG2-FINDER-C03-E2-DISCOVERY-LEGACY-20261208/DISCOVERY-EXACT-RETRY-TOR-B-20261210.md). |
| AM48 / Architecture | Odtworzono lokalną kompozycję aktualnego main i #1516. Rozwiązano konflikt deskryptora i zweryfikowano widok 1731 wejść z zachowaniem przyjętej kontynuacji Discovery. Test integracyjny na tymczasowym PostgreSQL przeszedł 6/6 dla lokalnej rewizji `46b82395c22556f9e8474436517dadc135c26441`. Sprawdził zapis prywatnego receipt przez zwykłą rolę SQL, odmowy dostępu, rollback oraz ponowną autoryzację publikacji. Na nowej podstawie Identity `d9772b5f…` przygotowano rewizję review `483857d1a620dab4fd44db52e5c91bebf8682b6f`. Test aktualnego grafu SDK i ciągłości Identity 2/2 PASS. Odbiór właściciela, exact dopuszczenie i kwalifikacja chroniona GSL pozostają otwarte. [AM48 #1516](https://github.com/profitia/SG-dev/pull/1516#issuecomment-7724770789). |
| Writer004 V2 / Market Data / GSL | Rekord Source wygasł 9.12 o 14:00 CET. Zachować dowód odtworzenia receipts 2/2 i utrzymać hold aktywacji do aktualnego exact, operatora i rollbacku zgodnego z 004. [Writer #1520](https://github.com/profitia/SG-dev/pull/1520#issuecomment-7724770747). |
| SG2-FINDER / Control & Recovery | Uruchomiono istniejący 54882781 w drugim slocie. Zabezpieczono 15 worktrees, w tym 11 ze zmianami, i zweryfikowano sumy kontrolne prywatnego checkpointu na trwałym wolumenie. Kontener nadal ma `devcontainer_path=null`. Odtworzenie kontekstu PMOS zatrzymało się na braku `DATABASE_URL`, natywny dostęp PHR jest niedostępny, a VS Code pozostaje w Restricted Mode. Przed zmianą profilu zachować istniejące środowisko i rozliczyć sposób odzyskania bez naruszenia aktywnych slotów. [Control & Recovery](https://github.com/profitia/SG-dev/pull/1562#issuecomment-7724945691). |
| Discovery D3 / Root, Source i GSL | Ponownie potwierdzono Render LKG `c51a89d8…`, poprzedni artefakt cofnięcia i brak nowego deploymentu. Zachować istniejący dowód offline obu operacji CAS. Bieżące pełne preimages, ACL, `owner_basis`, zgodność `dispatch` z SQL017, Source i okno operatora wymagają potwierdzenia przed zgodą D3. Discovery pozostaje osobne od Selection i Writer. [Discovery #1531](https://github.com/profitia/SG-dev/pull/1531). |

Checkpoint koordynacyjny 15.12 o 12:00 CET. STOP LOSS 17 i 23.12, cel pełnego Staging 29.12.2026. Kontynuować niezależne działania na D1 przy zachowaniu DEC-02, DEC-03 i DEC-A.

## 1. Cel biznesowy i zasady

Na Staging działa jeden zintegrowany SpendGuru 2.0, obejmujący pełny przyjęty zakres sześciu priorytetów. Uprawnieni użytkownicy wykonują rzeczywiste scenariusze na właściwych organizacjach i zatwierdzonych danych. Owner może odebrać rezultat według §8, korzystając z dowodów powiązanych z wdrożonymi rewizjami i z właściwych projektów.

| Decyzja | Skutek wykonawczy |
|---|---|
| **DEC-01 · Staging do 29.12.2026** | Zachować pełny obowiązujący zakres. Development i prywatne Preview służą pracom i weryfikacji. Production jest poza zakresem. Tylko Owner zmienia termin lub zakres. |
| **DEC-02 · Minimum Identity/E1** | Zachować normalną sesję, kontekst organizacji i kontrolę efektu na właściwej granicy. Finder search w przyjętym DEC-A korzysta z dostępu modułowego bez dodatkowego E1 identity. Kontrolowany wybór, zapis lub efekt stosuje kontrakt swojej operacji. |
| **DEC-03 · UNMETERED BY DEFAULT** | Użyć istniejącej polityki UNMETERED w Development i Staging dla dopuszczonych funkcji. Zachować uprawnienia, izolację, licencje, retencję, limity dostawców i audyt. Oddzielić rozliczanie quota od entitlementu, autoryzacji oraz kwalifikacji Source. |
| **Development First / Parallel Development / Architecture on Demand / Minimum Necessary Governance** | Rozwijać niezależne elementy w ich profilach. Synchronizować wspólne kontrakty, host, migracje, zasoby i wydania tylko przy materialnym przecięciu. Dostęp live, pełny cykl SDK C02 i publikacja tego planu nie są ogólnymi warunkami zwykłej pracy. |

Plan koordynuje program na poziomie SG-dev. Karty BSDC i PDR zachowują własne initiativeId, zakres, DoD oraz historię. Istniejące profile stosują swój PMOS, PHR, AS-BUILT i ścieżki release. Wstrzymanie pojedynczej operacji pozostawia dostępne pozostałe działania w przyjętym mandacie. Plan nie zmienia wcześniejszych zgód i sam nie uruchamia nowych etapów, mutacji infrastruktury ani release.

## 2. Portfolio i pierwsze zadanie

Pierwsze zadania poniżej są gotowe do przekazania właściwym wątkom. Wykonawca wykorzystuje ważny istniejący mandat albo uzyskuje zakres z §9. Role są przypisaniami odpowiedzialności. Obsada osób i okien wymaga potwierdzenia u wykonawców.

| Strumień | Prowadzenie i punkt wznowienia | Pierwsze zadanie i jego dowód zakończenia |
|---|---|---|
| **Identity / Registration & Organisation Onboarding** | **ARCHITECTURE** producent, SG2 i SRM konsumenci. PDR `ARCH-REGISTRATION-ORGANISATION-STAGE-I-20261110`, C01/E1, R0 po AS-IS i #1482. | Od R0 odtworzyć exact parę producenta i hosta. Wyodrębnić pozostałą deltę invite, akceptacji i odwołania. Dostarczyć różnicę i dowód w projekcie. Równolegle podać integracji minimalny kontrakt i peer Staging. [PDR](../proposals/bsdc/ARCHITECTURE/spendguru-registration-organisation-onboarding.md) · [R0](https://github.com/profitia/project-history-repository/tree/ea0fc6bc696028694a64efdec00cab1cad7f0aa8/reports/2026/12/02/ARCHITECTURE/ARCH-REGISTRATION-ORGANISATION-STAGE-I-20261110/R0-20261208) |
| **Benchmark Finder / Discovery** | **SG2** host i Selection, ARCHITECTURE/Foundation i właściciel danych dla dispatch, Source i Writer. PDR `BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY`, C03/E2. | Od #1531 i aktualnego LKG przygotować jeden wykonalny pakiet `dispatch` z preimages, potwierdzeniem istniejącego SQL017, aktualną podstawą Source CAS i rollbackiem. Równolegle właściciel Selection/Writer odtwarza brakujący exact input. Wynik to zweryfikowany pakiet dla właściwego operatora, z rozliczeniem DEC-A. [PDR](../proposals/bsdc/SG2/BSDC-20261201-SG2-BENCHMARK-FINDER-RECOVERY.md) · [#1531](https://github.com/profitia/SG-dev/pull/1531) · [checkpoint](https://github.com/profitia/project-history-repository/blob/986665c142f5e46baadf3948359d79b9de81aca9/reports/2026/12/10/SG2/SG2-FINDER-C03-E2-DISCOVERY-LEGACY-20261208/DISCOVERY-EXACT-RETRY-PREFLIGHT-HOLD-20261210.md) |
| **Procurement Insights — Platform** | **SG2** host i Insights Domain. Runbook platformy oraz odrębna Karta raportu Oil & Asphalt. | Właściciel zabezpiecza i mapuje WIP 54688872 do #1150/#1166/#1205. Jednocześnie rozpocząć pracę nad niezależnym konsumentem w czystym checkoutie. Wynik to jeden właściwy kandydat hosta powiązany z producerem, materiałem X004/X006 i brakami do pełnego scenariusza raportu. [Runbook](procurement-insights-end-to-end-delivery-plan-v1.md) · [PDR Oil](../proposals/bsdc/SG2/BSDC-20261128-SG2-PI-ANALYTICAL-REPORT-V1.md) · [X006](https://github.com/profitia/SG-dev/pull/1472) |
| **SRM X-Ray / Supplier Intelligence** | **SRM** producent, SG2 mount/BFF, ARCHITECTURE granica E1/Source. Historyczne #779 i niezależne delty #97/#1162. | W izolowanym workspace SRM porównać parę #779, live producentów i konsumentów oraz różnice #97/#1162. Wykonać najpierw krok potwierdzający producenta i AppShell w dopuszczonym scope. Na tej bazie odtworzyć pełny journey i wyszczególnić realne warunki FRESH, KYS i handoff ADP/PI. [Kanon mount](../v1.1-srm-modular-xray-mounting-amendment.md) · [#779](https://github.com/profitia/SG-dev/pull/779) · [#1162](https://github.com/profitia/SG-dev/pull/1162) |
| **Economic Runtime / Market Calendar** | **ARCHITECTURE** ECR i Hub, SG2 Calendar. Przyjęty kanon i kandydaci #1063/#1064. | Zawęzić przyczynę `ECR_STARTUP_REFUSED` do rzeczywistego odrzuconego warunku konfiguracji, zwykłej roli, ledgeru lub readiness. Równolegle SG2 rozlicza deltę #1064. Wynik to dokładny zakres naprawy, sposób sprawdzenia i plan pełnych 15 serii / czterech harmonogramów / opt-in email. [Kanon](../v1.2-economic-calendar-runtime-business-and-architecture-canon.md) · [#1063](https://github.com/profitia/SG-dev/pull/1063) · [#1064](https://github.com/profitia/SG-dev/pull/1064) |
| **Newsfeed** | **ARCHITECTURE** runtime / Source Hub, SG2 BFF. Istniejące kontrakty zapisanych wyszukiwań, #1223 i odcinek #1222. | Zawęzić `backend_configuration_refused` na istniejącym zakresie i opracować pojedyncze wznowienie usługi. Niezależnie przygotować właściwy exact candidate i ledger SQL005 tylko dla potrzebnej delty. Wynik to zakres QA dla search, zapisu, historii, uprawnionego share i recurring. [Kanon](../v1.2-newsfeed-saved-searches-ownership-sharing-history-canon.md) · [#1223](https://github.com/profitia/SG-dev/pull/1223) · [#1222](https://github.com/profitia/SG-dev/pull/1222) |
| **Staging & Integration** | **Koordynator programu** z właścicielami SG2, SRM, ARCHITECTURE, GSL i dostawcami. Praca przekrojowa w istniejących profilach. | Skompletować mapę minimalnych celów Staging zgodną z §5. Dla każdej rzeczywiście wymaganej usługi i bazy wskazać właściciela, istniejący target, brakującą deltę, zakres dostępu, odpowiedni DoD, LKG i termin. Koordynator przedstawia wyłącznie nierozstrzygnięte pozycje D2. [Kanon promocji](../v1.0-profitia-environment-and-release-promotion-canon.md) · [Topologia SG2](../registries/sg2-environment-topology-v1.json) · [Topologia SRM](../registries/srm-environment-topology-v1.json) |

### Projekty kontynuowane niezależnie

| Projekt | Punkt odniesienia | Wpływ obserwowany przez program |
|---|---|---|
| **ZSRIR / MRiRW** | SG2, `BSDC-20261122-ZSRIR-BENCHMARK-FINDER`. E2-T01 na zachowanym wejściu, bez przejmowania etapu. [PDR](../proposals/bsdc/SG2/BSDC-20261122-ZSRIR-BENCHMARK-FINDER.md) · [#1552](https://github.com/profitia/SG-dev/pull/1552) | Koordynować jedynie realne wspólne okna market-history, schema i izolację danych. |
| **Precomputed Forecasts** | SG2, `BSDC-20261123-SG2-PRECOMPUTED-FORECASTS`. Brent i przyjęty pilot z §8 PDR, zachowane dokładne dowody. [PDR](../proposals/bsdc/SG2/BSDC-20261123-SG2-PRECOMPUTED-FORECASTS.md) · [#1549](https://github.com/profitia/SG-dev/pull/1549) | Finder, PI lub odbiór PORR używają wyłącznie prognozy i dowodu wymaganych przez ich przyjęte kryteria. Szerszy portfel jest odrębnym zakresem. |
| **Platform Knowledge** | ARCHITECTURE, `BSDC-20261129-ARCH-PLATFORM-KNOWLEDGE`, E2-T07 R7 live na Dev na `e8d36d07…`. Ostatni trwały readback wskazuje otwarty odbiór z normalną sesją operatora. [PDR](../proposals/bsdc/ARCHITECTURE/platform-knowledge.md) · [PHR readback](https://github.com/profitia/project-history-repository/blob/986665c142f5e46baadf3948359d79b9de81aca9/reports/2026/12/14/ARCHITECTURE/ARCH-PK-E2-T07-20261213/E2-T07-DEVELOPMENT-ACTIVATION-READBACK.json) | Wątek produktowy kontynuuje własny mandat. Koordynować capacity oraz faktyczną zależność PI/ACG od dokumentów, jeżeli wymaga jej odbiór. |
| **Price Change Index** | SG2, `SG2-PRICE-CHANGE-INDEX`. #1551, istniejący Codespace, prywatny origin wymaga właściwego bindingu dla realnej pracy. [PDR](../proposals/bsdc/SG2/BSDC-20261201-SG2-PRICE-CHANGE-INDEX.md) · [#1551](https://github.com/profitia/SG-dev/pull/1551) | Finder koordynuje ewentualny rzeczywisty kontrakt danych i regresję PCI. Jeżeli przyjęty scenariusz PORR zależy od PCI, dostarcza go jego właściciel we własnym mandacie. |
| **Supplier & Category Pipelines** | SRM, `BSDC-20261117-SUPPLIER-CATEGORY-PIPELINES`. E1 wstrzymany w zapisanym zakresie. [PDR](../proposals/bsdc/SRM/supplier-category-pipelines.md) | Tylko rzeczywiste przecięcie SRM/ADP, SQL, Source albo workspace. Przypisanie SCP nie nadaje X-Ray uprawnień do tej przestrzeni. |

## 3. Statusy oraz pomiar

Stan źródłowy 14.12.2026. Przy ustalaniu baseline wykorzystano audyt bazowy i uzgodnienie, a przed przygotowaniem planu potwierdzono `SG-dev/main e8d36d0789055484871c6ae71116c224c31c682c` oraz `PHR/main 986665c142f5e46baadf3948359d79b9de81aca9`. Dowody historyczne mają właściwe im środowisko i zakres. Status `niepotwierdzony` oznacza brak pełnego dowodu, a `blokada` dotyczy wskazanej operacji. Termin z harmonogramu nie podnosi statusu.

| Strumień | Development | Functional Verification | Development Release | Staging Release | Business Acceptance |
|---|---|---|---|---|---|
| **Identity** | Gotowy do wznowienia reszty E1 po właściwym GO, zachowany R0 | Częściowy dowód rejestracji, OTP i self-service. Pełny invite i wariant B otwarte | `df970c78…` było live dla wcześniejszego zakresu | Brak wykazanego docelowego producenta pełnego onboardingu na Stage | Otwarte |
| **Finder** | C03/E2 ma oddzielne odcinki Discovery i Selection/Writer | Exact proof #1531 i poprzednie odebrane odczyty. Pełny nowy cykl otwarty | LKG `c51a89d8…`. Dwie próby `4aff43c9…` zatrzymane przez `dispatch` | Discovery ma Development-only target. Parę Stage i politykę źródła trzeba rozliczyć | Otwarte |
| **PI Platform** | Niezależny host może ruszyć po GO. Dotknięty checkout wymaga ochrony WIP | X006 częściowy. Osobno pełny journey raportu, dystrybucja, statystyki i asystent | Pełny release PI niepotwierdzony na wspólnym hoście | Parę hosta z producentem, bazą i delivery trzeba wykazać | Otwarte |
| **SRM X-Ray** | Ready po GO dla izolowanej delty. Potwierdzić właściwy workspace | Historyczne wybrane przyjęcia i #779. Pełna para tenant/FRESH aktualnego hosta otwarta | SRM Dev `a664de0c…` było live. Pełny wspólny journey niepotwierdzony | SRM Staging `45ea5ffb…` było live. Pełna para AppShell/SRM i prawa danych niepotwierdzone | Otwarte |
| **Calendar** | Ready po GO dla kodu producenta i konsumenta | Pełny pakiet #1063 miał exact CI FAIL. Funkcjonalne read/email wymagają odbioru | Web automatycznie zawieszony po `ECR_STARTUP_REFUSED`. Cron jest odrębny | Target producenta i właściwa baza/role niepotwierdzone | Otwarte |
| **Newsfeed** | Ready po GO dla kodu, w tym odrębnego SQL005 | Historyczne dowody mają wąski zakres. Saved search/share/monitoring do odbioru | Web automatycznie zawieszony po `backend_configuration_refused` | Branże Neon istnieją. Runtimes Newsfeed i Hub oraz bindingi Stage pozostają otwarte | Otwarte |
| **Staging & Integration** | Gotowy do przygotowania po GO, właściciele według §5 | Pokrycie wspólnego scenariusza do wykazania | Koordynować exact cut tylko dla kolidujących usług. Wydania produktowe pozostają w profilach | Istnieją workflow/reviewer SG2 i SRM. Brak zgodnego przekroju siedmiu zależności z §5 | Odbiór Ownera otwarty |

Przy kolejnej aktualizacji każda z pięciu kolumn dostaje status z konkretnego dowodu. Development wskazuje ostatni użyteczny kandydat, task i blocker. Functional Verification wskazuje scenariusz, dane i środowisko. Obie kolumny release wskazują exact SHA i deploy ID, a Business Acceptance przechowuje link do akceptacji lub zakres nadal otwarty. Dla częściowego odbioru wskazać konkretne kryterium niespełnione. CI i merge mogą uzupełnić zapis o kandydacie. Zatwierdzenie biznesowe wymaga rzeczywistego przebiegu.


### Statusy Legacy istotne dla programu

| Projekt | Development | Functional Verification | Development Release | Staging Release | Business Acceptance |
|---|---|---|---|---|---|
| ZSRIR | E2-T01 na zachowanym wejściu | Kwalifikacja produktowa E2-T01 otwarta | Aktualny release kandydata niepotwierdzony | Bez potwierdzenia w tym zakresie | Rozlicza właściciel ZSRIR |
| Forecasts | E1 częściowy. E2 ma odrębny mandat | Zachowany dowód pilota Brent i historyczny odczyt 3671 | Istniejący worker Development. Pełny odbiór portfela otwarty | Przyjęta para z aktualnym Finder Staging niepotwierdzona | Rozlicza właściciel Forecasts. Program sprawdza realnie wymagane wejścia |
| Platform Knowledge | E2-T07 R7 scalony | Trwały PHR wskazuje otwarty normalny test z sesją operatora | API i worker R7 potwierdzone live na Development | Poza przytoczonym dowodem R7 | Rozlicza właściciel PK |
| Price Change Index | Pilot i nowe przypisanie środowiska. F3/etap według Karty | Historyczny demonstrator, właściwy origin i ścieżka zintegrowana do potwierdzenia | Live samodzielny demonstrator w obserwowanym zakresie | Realny binding i przyjęty journey niepotwierdzone | Rozlicza właściciel PCI |
| Supplier & Category Pipelines | E1 wstrzymany w zapisanym zakresie | Częściowy dowód poprzedniego E1 | Nie monitoruje się release poza realną kolizją z programem | Brak wykazanej zależności premierowej | Rozlicza właściciel SCP |

## 4. Środowiska i praca równoległa

Odczyt z uzgodnienia z 14.12 obejmuje 15 Codespaces SG-dev, 1 Available, 14 Shutdown. Dawne odrzucenie drugiego startu jest udokumentowane. Aktualny limit aktywnych instancji pozostaje niepotwierdzony. Pole devcontainer w API pokazuje przypisanie, a stan worktree i port w danej sesji potwierdza właściciel przed użyciem. Dzisiejszy plan zakłada **4–5 dostępnych ról wykonawczych**, w tym operatora wspólnych celów, a nie taką samą liczbę aktywnych maszyn.

| Strumień | Istniejąca przestrzeń / konfiguracja | Stan i zasada działania |
|---|---|---|
| Identity | [54726273](https://arch-identity-r4jj9q55wq4q2xprw.github.dev), `.devcontainer/architecture/devcontainer.json` | Shutdown w baseline. 3203 i 3500 są profilowe. Port produktu ustalić po odzyskaniu R0. |
| Finder | [54882781](https://potential-space-succotash-x5jj67ggxg57fp5x9.github.dev), konfiguracja niepotwierdzona | Shutdown, historyczny 3001 Private. Sprawdzić profil SG2 i potrzebny binding przed rzeczywistym Preview. |
| PI | [54688872](https://c03-procurement-insights-private-6vpqr7qgx96345g6.github.dev), `.devcontainer/sg2/devcontainer.json` | Shutdown z WIP. Żadnego rebase ani rebuild dotkniętego checkoutu przed zabezpieczeniem zmian. 3001/3002 standardowe, właściwy Preview PI do potwierdzenia. |
| SRM X-Ray | [50839680 historyczny](https://srm-x-ray-development-x5jj67ggxjjxf6x5g.github.dev), konfiguracja niepotwierdzona | Shutdown, 4613 behind w API. Użyć właściwego izolowanego checkoutu SRM. Docelowy Codespace i port do potwierdzenia. |
| Calendar / Newsfeed | Dedykowane przestrzenie niepotwierdzone. ARCHITECTURE dla producentów, SG2 dla konsumentów | Właściwe odrębne lokalne checkouty wystarczają do pierwszej pracy. Port 3214 ECR jest domyślną wartością kodu. Przydział prywatnego Preview odnotować po rzeczywistym odczycie. |
| Staging & Integration | Chronione środowiska `sg2-staging` i `srm-staging` | Używać własnych executorów i istniejących procedur. Plan koordynacyjny nie wymaga osobnego wspólnego Codespace. |
| ZSRIR | [55293156](https://zsrir-mrirw-sg2-development-5gww6j775jgj3vp49.github.dev), `.devcontainer/sg2/devcontainer.json` | Shutdown. Zachować checkout E2-T01 i jego niezależne wejścia. |
| Forecasts | [54333336](https://improved-zebra-r4jj9q55w56jcx9wx.github.dev), `.devcontainer/sg2/devcontainer.json` | Shutdown, 3671 Private w historycznym odczycie. |
| Platform Knowledge | [55293573](https://super-duper-space-engine-97ppvrggx9g4397g4.github.dev), `.devcontainer/architecture/devcontainer.json` | Available w baseline, port 10000 w PHR. Ochronić aktywną pracę właściciela. |
| PCI | [55293411](https://jubilant-disco-v6xx49jjw47724q6.github.dev), `.devcontainer/sg2/devcontainer.json` | Shutdown, 3672 Private historycznie. Dopuszczenie właściwego originu w jego mandacie. |
| SCP | [50881773](https://srm-pmos-activation-jjxx6vpp9v4x2q9vr.github.dev), `.devcontainer/srm/devcontainer.json` | Shutdown. Koordynować wyłącznie faktyczne kolizje pracy i portów SRM. |

Owner organizacji lub uprawniony operator odczytuje limit i billing. Jeśli nadal brak dowodu, po właściwym GO jedna kontrolowana próba drugiego istniejącego Codespace bez zatrzymywania PK i bez przejmowania worktree. Przy ograniczeniu pojemności rezerwować wyłącznie potrzebne prywatne okna. Kod, wejścia syntetyczne, analiza kontraktów i odbiór odrębnych komponentów mogą biec w autoryzowanych izolowanych worktrees. Shared 53795024 z WIP zachowuje własnego właściciela. Decyzję o koszcie przedstawia się dopiero po wykazaniu braku pojemności w dostępnych zasobach.

## 5. Staging & Integration oraz zależności

| Wspólna pozycja | Właściciel wykonania | Wynik wymagany na właściwej granicy |
|---|---|---|
| **Staging SG2 i SRM** | SG2 release / SRM release | Uzgodniona para host–producent z exact SHA, ochroną branch i reviewerem. Aktualny readback artefaktu, usługi, zdrowia, danych i rollbacku. Workflow SG2 dostarcza własną część. [SG2 workflow](../../.github/workflows/sg2-staging-release.yml) |
| **Identity, E1 i minimalny Limits** | ARCH Identity, Package & Limits, konsumenci | Staging identity dla pełnego onboardingu, osobne role, audience i tenant. Użyć właściwej projekcji org access, entitlement i provisioning tylko gdy potrzebne. Limits Staging jest placeholderem z celowym exit. Wykonać minimalny dopuszczony target w trybie UNMETERED zachowując safety i koszty dostawców. |
| **Market / Finder** | SG2 Market Data, ARCH Foundation i Source | Stage Discovery, History i Writer z koniecznym schematem, Macrobond i zgodnym dispatch. Utrzymać kontrole granic pozyskania i zapisu. Brak trwałego ID lub źródła blokuje konkretną operację, a wątek SG2 nadal rozwija pozostałe elementy. |
| **ECR i Newsfeed z Source Hub** | ARCH właściciele producentów, SG2 BFF | Ustalić osobne Stage identities, ENV guardy, dozwolone źródła, ledgery, konfiguracje runtime i delivery, w tym branże Neon lub zatwierdzone cele równoważne. Current code ma Development-only ograniczenia. Niezależnie przywrócić Dev API, jeżeli wymaga tego zadanie. |
| **PI, raporty i delivery** | Insights Domain, SG2 host, owner danych | Właściwy runtime i store w Staging, autoryzowany zasilający Source, spójność z ECR/Newsfeed/SRM tam, gdzie wynika z DoD. Koszt generacji i realna dystrybucja tylko w uzgodnionych granicach. |
| **Wspólne migracje i cutoff** | Właściciele danych. koordynator porządkuje kolizje | Odczytać różnice schematu oraz skutek w każdej bazie, utrzymać addytywną kolejność i możliwość użycia poprzedniego artefaktu. Zabezpieczyć LKG i odtworzenie kompatybilnych danych. Publikować jeden wspólny host tylko tam, gdzie rzeczywiście kolidują zmiany. |
| **Source, dostęp i koszty** | Owner operacji, GSL, licencje i zaufanie | Jedno właściwe dopuszczenie dla exact zakresu w jego rzeczywistym terminie. Nie utożsamiać Source Admission z licencją, grantem live ani mandatem release. Uprawnione długie okno i zwykłe utrzymanie przez właściwego operatora ograniczają ponowne decyzje Ownera. |

**Ścieżka krytyczna** przebiega w tej kolejności. Cele Stage, ownerzy i prawa → gotowe role, konfiguracja i schemat producentów → uzgodniony cut SG2/SRM z działającymi peerami → zintegrowane E2E i dowód rollbacku → decyzja Ownera. Wspólna krytyczna zależność E1 dotyczy rzeczywistych operacji. Niezależna praca i kwalifikacja kodu nie czekają na live identity lub Limits. Projekty Legacy dostarczają zatwierdzone wejście do konkretnego kryterium w ramach własnych decyzji. Relacja z ADP, Prognozami, PK lub PCI powinna być przypięta do dowodu kryterium albo pozostaje obserwacją.

## 6. Harmonogram, kamienie milowe i STOP LOSS

Estymaty z uzgodnienia orientacyjnie dają 22–41 osobodni pracy produktowej bez rezerwy, 5–12 rezerwy i 5–9 współdzielonej pracy Stage. Nie sumować powtórnie tych samych czynności. Koordynator na D0 przypisuje rzeczywistych operatorów, potwierdza 4–5 nakładających się ról oraz wyprzedzająco rezerwuje okna krytyczne przed 24.12. Górna estymata, ograniczone sloty albo niedostępność Source mogą wymagać dodatkowej obsady lub decyzji Ownera.

| Dzień | Kamień milowy i dowód | Właściciel |
|---|---|---|
| **D0–D+1 · 14–15.12** | Niezależne zadania w istniejących profilach, ochrona WIP i mapa celów Stage z LKG, brakami i ownerami. Mandaty dopasowane do pierwszych czynności. | Koordynator oraz sześciu ownerów zakresów |
| **D+2–D+3 · 16–17.12** | Rozstrzygnięte dostępy i ścieżka zabezpieczenia ważności dla wymaganych źródeł. Przypisane targety/role Stage, znamy konkretny blocker obu Dev API i przygotowanie dispatch. | Stage/ARCH, GSL i właściciele usług |
| **D+4–D+6 · 18–20.12** | Producenci i konsumenci mają kompatybilne wejścia w izolowanej kwalifikacji. Rezultaty przenoszone po rzeczywistych dostępach. Są dokładne identyfikatory planowanych artefaktów i możliwy LKG rollback. | Producenci, SG2, SRM |
| **D+7–D+9 · 21–23.12** | Zintegrowany cut Stage i pierwszy pełny przebieg sześciu priorytetów albo jawna lista brakujących efektów z dowodami. Release ma exact readback, LKG i zgodność migracji. | Stage/operatorzy i ownerzy scenariuszy |
| **D+10–D+13 · 24–27.12** | Bufor na odwracalne korekty, weryfikację i kompletację dowodów. Poważne operacje wyłącznie w obsadzonych oknach. | Koordynator i właściciele dotkniętych usług |
| **D+14–D+15 · 28–29.12** | Końcowy odbiór pełnego przyjętego zakresu przez Ownera zgodnie z §8. Staging z działającymi scenariuszami i rozliczonym dowodem. | Owner, niezależny recenzent i wykonawcy |

- **STOP LOSS 17.12.** Jeżeli brakuje właściwego właściciela, targetu Stage, realnego dostępu lub licencji dla operacji na ścieżce krytycznej, przerwać powtarzanie tej zablokowanej operacji. Zachować dorobek, kontynuować niezależny kod, przedstawić jeden argumentowany wpływ i najwęższą decyzję. Prognoza **4–8.01.2027** służy analizie ryzyka. Obowiązuje **29.12.2026** aż do decyzji Ownera.
- **STOP LOSS 23.12.** Jeśli brakuje zgodnego producenta, wymaganej pary usług, dokładnego review lub wykonalnego rollbacku, wstrzymać promocję dotkniętego pakietu. Zachować LKG i materiał do rozmowy o dacie lub zakresie. Pozostałe dozwolone działania kontynuować w potwierdzonych oknach. Użytkowe etapy częściowe dokumentować jako częściowe.
- **Natychmiastowy STOP dla danej operacji.** Rozbieżność targetu/tenanta, odmowa ważnego Source lub utrata rollbacku. Nie powtarzać nieudanego deployu bez wykazania zmiany jego przyczyny. Dwa wcześniejsze update failed Finder już spełniają warunek wstrzymania automatycznych powtórek.

## 7. Materialne ryzyka

| Ryzyko | Właściciel i sposób kontroli |
|---|---|
| Development-only kontrakty i nieobsadzone targety Stage | Koordynator + ARCH/SG2/SRM. D2 i mapa celów w pierwszych dwóch dniach. Bez replikowania Dev identities lub wymyślonego infrastrukturalnego obejścia. |
| `dispatch` Finder i expiry | SG2/Source/GSL. Znane pominięte cut-overy, świeży readback instalacji i Source, dokładny pakiet D3. Pracę Selection prowadzić osobno. |
| Dwa zawieszone API i Limits placeholder | ARCH właściciele usług. Rozwiązać rzeczywisty warunek odmowy, wydać właściwą konfigurację i sprawdzić aplikację. Ograniczony Limits tylko w przyjętym zakresie. |
| WIP i capacity | Właściciele PI/SRM/PK i koordynator. Ochrona zmian i własności checkoutu, krótkie realne okna, plan bez oczekiwania na jeden wspólny slot. |
| Source, dostawcy i koszt | GSL / właściciele Source. Dopasować prawo do Stage per operacja, potwierdzić realny wpływ licencji i wpływ na budżet, zachować rozliczenie dostawcy. |
| Brak pełnego odbioru mimo live | Owner i niezależny recenzent. Zaliczać wyłącznie rzeczywiste scenariusze na zintegrowanym cut i jawnie rozliczać brakujący DoD. |

## 8. Kryteria odbioru Staging

Poniższa lista organizuje dowody. Zatwierdzone szczegółowe kryteria pozostają w źródłowych Kartach, kanonach i w mandatach.

| Obszar | Kryterium użytkowe |
|---|---|
| Identity | Świeża rejestracja i OTP, organizacja, realnie dostarczone i przyjęte zaproszenie, self-service, właściwy dostęp do AppShell, odwołanie i odmowa innej organizacji. Wariant B/PORR zgodnie z przyjętym DoD. |
| Finder | Uprawniony użytkownik wyszukuje nowy instrument z dopuszczonymi filtrami i metadanymi. Search nie wykonuje przedwczesnego zapisu. Świadomy wybór, odczyt, historia, wykres, aktualizacja, zapis i ponowne otwarcie korzystają z właściwych autoryzacji i mają rzeczywisty ślad. |
| PI Platform | Przyjęty raport przechodzi uprawnione zamówienie lub generację, przegląd i QA, PDF, publikację, zapis i dostęp z aplikacji. Ujęte funkcje subskrypcji, dystrybucji, statystyk, powiadomień i kontekstu asystenta działają. Przyjęty raport Oil & Asphalt ma własny dowód źródeł i treści. |
| SRM X-Ray | Wejście z AppShell i odczyt właściwego dostawcy, źródło i identyfikator, wymagane wskaźniki, FRESH, KYS/eksport i przekazania ADP/PI w granicach przyjętych scenariuszy. Właściwa odmowa poza tenantem także po odwołaniu. |
| Calendar | Przyjęty zakres rzeczywistych 15 serii i czterech harmonogramów, godziny/strefy, zmiany i proweniencja. Wymagana dostawa email po opt-in, idempotencja, opt-out i zweryfikowane odwołanie. |
| Newsfeed | Rzeczywiste wyszukanie przez dozwolony Source, zapis i odtworzenie historii, właściwy share/invite, monitoring i powiadomienia z zachowaniem retencji i kosztu. Odbiorca nie uzyskuje nieprzyznanego zapisu. |

Dla wspólnego odbioru przypiąć datę, wersje hosta i producentów, deploy IDs, właściwych aktorów obu tenantów, stan schematu, akceptowalne skutki i LKG. Użyć istniejących operatorów i workflow, dowodu ewentualnego rollbacku oraz niezależnej weryfikacji scenariuszy. Odczyt cached/retained może być wynikiem pośrednim. Kryteria, które wymagają nowego pozyskania lub trwałego efektu, mają własny dowód zgodny z mandatem.

## 9. Skonsolidowany pakiet mandatów dla Ownera

| Pozycja | Treść wymaganej decyzji | Moment |
|---|---|---|
| **D1 · GO wykonawcze** | Zlecić pozostały zakres Identity C01/E1 i Finder C03/E2 oraz nazwane prace PI, X-Ray, Calendar i Newsfeed z §2 tam, gdzie aktualna zgoda ich nie obejmuje. Wykorzystać obowiązujące mandaty i znane taski. Gdy poprzedni task jest terminalny, właściciel powiąże następny z jego R0 i istniejącą Kartą. | D0–D+1 |
| **D2 · Staging & Integration** | Upoważnić przypisanych właścicieli do przygotowania konkretnych targetów, ról, konfiguracji i migracji zgodnie z minimalną topologią. Przy odrębnych prawach zaufania, nowych zasobach lub kosztach zebrać wyłącznie uzasadnione pozycje z celem, środowiskiem i limitem. Rutynowe kroki rozlicza operator. | D0–D+1, wtedy gdy właściwa operacja tego wymaga |
| **D3 · Jedna kontrolowana próba Finder Dev** | Zatwierdzić po świeżym readbacku pakiet z exact SHA, przyjętym zakresem Source, cutover, zgodnym rollbackiem i aktualnym operatorem. Zgoda obejmuje wskazaną próbę w zaakceptowanym oknie. | Po usunięciu przyczyny odmowy, przed wydaniem |
| **D4 · Wydanie Staging i odbiór efektów** | Zatwierdzić właściwy pakiet SHA/usług i wymagane, jeszcze niedopuszczone skutki: koszt modelu lub rzeczywistego źródła, uprawniony tenant, mail/delivery, migracja i przywrócenie. Istniejące ważne mandaty pozostają podstawą operacji, które obejmują. | Przed releasem lub daną operacją z efektem |
| **D5 · Decyzja wyjątkowa** | Tylko gdy STOP LOSS potwierdzi materialną zmianę pojemności, terminu lub zakresu. Pokazać efekt dla sześciu ścieżek, właściciela i datę rozliczenia każdej luki. | 17.12, 23.12 albo po ujawnieniu rzeczywistej blokady |

DEC-01, DEC-02 i DEC-03 są wiążące. Owner nie musi wybierać branchy, procedury refaktoru ani ponownie zatwierdzać zachowanego dowodu bez materialnej zmiany. Powyższy pakiet wskazuje moment i zakres decyzji. Szczególne operacje wymagające exact inputs pozostają przedłożone po rzeczywistym odczycie.

## 10. Utrzymanie planu, odpowiedzialność i zamknięcie

**Owner** podejmuje decyzje o wyniku, kosztach, zaufaniu, zakresie i terminie oraz przyjmuje rezultat. **ChatGPT** koordynuje, opiniuje architekturę i prowadzi niezależny przegląd. **Codex** wykonuje autoryzowaną pracę i aktualizuje plan po materialnym zdarzeniu. **Ownerzy produktów** odpowiadają za dowody i karty w swoich profilach. **Nadrzędny wątek Staging & Integration** rezerwuje wyłącznie wspólne okna, decyzje i spójny cut. Ten wątek nie zmienia podziału własności.

Aktualizacja następuje po zmianie statusu, rzeczywistym rozwiązaniu blokady, zmianie ścieżki krytycznej, wydaniu, odbiorze lub decyzji Ownera. Aktualizujący wskazuje datę, podstawę i bieżący punkt wznowienia w odpowiednim wierszu, zachowując link do źródłowego PMOS, PHR, Karty lub rekordu dostawcy. Rutynowy commit, pojedynczy test i seria odczytów nie wymagają aktualizacji. Git dokumentuje kolejne wersje planu. Nie mnoży się kopii ani dodatkowych rejestrów.

Zamknięcie programu po wykazaniu przyjętych kryteriów pełnego Staging, odnotowaniu decyzji Ownera oraz przekazaniu środowiska i LKG właściwym ownerom. Każdy profil rozlicza własny closeout zgodnie z mandatem. Jeżeli Owner przyjmuje zakres częściowy, decyzja i konkretne braki pozostają jawne. W takim wariancie zaraportować ten zaakceptowany zakres, rzeczywiste dowody i dalszego właściciela otwartych pozycji.

## Podstawa źródłowa

- [Niezależny audyt techniczny](https://chatgpt.com/library?file_id=libfile_93ada044e1c08191be21902ee9963879&account_id=c295fd8b-1426-4b93-82b4-2dd4f388a82a) oraz [uzgodnienie audytu i gotowość do wykonania](https://chatgpt.com/library?file_id=libfile_d3159371527481919ec25f6f653b827d&account_id=c295fd8b-1426-4b93-82b4-2dd4f388a82a), 14.12.2026. Te dokumenty zawierają szerszą mapę dowodów, metodykę i ograniczenia.
- [Authority SG-dev](https://github.com/profitia/SG-dev/commit/e8d36d0789055484871c6ae71116c224c31c682c) · [Authority PHR](https://github.com/profitia/project-history-repository/commit/986665c142f5e46baadf3948359d79b9de81aca9) · [Owner Development Wrapper](https://github.com/profitia/pmos-starter-kit/blob/0a47b35072879ad3b779f061153cafa31e565b4e/owner-development-wrapper.md).
- [Manifest governance](../registries/governance-manifest-v2.json) · [Shared Development Execution Standard](../v3.0-profitia-agent-execution-canon.md#10-shared-development-execution-standard-v1) · [Parallel Development](parallel-development-workspaces-v1.md) · [BSDC v1.3](../v1.3-business-solution-design-and-canonization-canon.md).
- [Render SG2 Staging](https://dashboard.render.com/web/srv-daclno3m8hqs73bb7rrg) · [Render SRM Staging](https://dashboard.render.com/web/srv-db496b3tqb8s73eh5sfg) · [Calendar events](https://dashboard.render.com/web/srv-dbpfpm3bc2fs73a2t740/events) · [Newsfeed events](https://dashboard.render.com/web/srv-dbllnv8m7kps73btro5g/events) · [Limits Staging](https://dashboard.render.com/web/srv-dbi5eu0m7kps73bupujg/settings).
