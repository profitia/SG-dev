# SpendGuru Parallel Development & Environment Isolation — AS-BUILT

## v1.0 · C01 Minimal Parallel Development · 29.11.2026

| Pole | Wartość |
|---|---|
| Inicjatywa | `ARCH-PARALLEL-DEVELOPMENT-20261129` |
| Owner i profile | Właściciel Profitia. ARCHITECTURE odpowiada za rozwiązanie i rozliczenie, SG2 za wykonanie i dowody pilota. |
| Wynik biznesowy | **Odebrany ograniczony zakres.** D-15 obejmuje dwie niezależne powierzchnie demonstracyjne Forecasts i PCI. FINAL-01 zachowuje jawne odstępstwo. |
| Authority i baseline | `profitia/SG-dev/main`. [Karta](arch-parallel-development-20261129.md) · [Zaakceptowany projekt D-13](https://github.com/profitia/SG-dev/blob/dd9d353d96acae49a0eef1c57c0924236e6acf54/Canon/proposals/bsdc/ARCHITECTURE/arch-parallel-development-20261129.md) · [Karta przed decyzją zamykającą](https://github.com/profitia/SG-dev/blob/a9735929564e5babd8822adbd653852ec2d44065/Canon/proposals/bsdc/ARCHITECTURE/arch-parallel-development-20261129.md) |
| Środowiska | Istniejący prywatny Codespace Forecasts [`dda2ff91`](https://github.com/profitia/SG-dev/tree/dda2ff9124d9d747bbcff410e57f5c4bc6b418d7) oraz osobny prywatny Codespace PCI [`c20338f2`](https://github.com/profitia/SG-dev/tree/c20338f2c3ff6c88bdf593731eddde974ff9ca0d). Identyfikatory i adresy w prywatnym PHR. |
| Wydanie produktu | `NOT_APPLICABLE`. Dowód z prywatnych portów na odrębnych gałęziach pilota. Dokumentacja publikowana na `main`. |
| Wersjonowanie | Pierwszy freeze opisuje odebrany zakres C01. Kolejna wersja tego pliku ma zawierać faktyczny wynik ostatniego rozszerzenia po osobnym wykonaniu i odbiorze. |

### Rezultat i wartość

Przed pilotem niezależna praca na Git worktrees była możliwa, lecz projekty mogły dzielić maszynę, stan wykonania i środowisko integracyjne. W C01 dwie prywatne powierzchnie działały równolegle. Zatrzymanie jednego Codespace pozwalało kontynuować pracę na drugim. Dla długoterminowego projektu BSDC docelową jednostką pozostaje dedykowany Codespace i krótkie gałęzie zadaniowe.

| Próba | Dowód wykonawczy |
|---|---|
| Forecasts → PCI | Miedź i Naive zmieniły Current ze 112 na 117 pkt z zachowaniem działającego PCI, jego builda i syntetycznej ceny zakupu 1000 PLN/mb. W odrębnej próbie Aluminium i Damped Holt zwróciły Current 89 pkt oraz dostępne Verification z odchyleniem 2 pkt. |
| PCI → Forecasts | Fixture PCI zmienił cenę zakupu z 1000 na 1020 PLN/mb. Cena referencyjna dla czerwca 2024 wyniosła 1122 PLN/mb. Forecasts zachował rewizję i wynik 117 pkt. |
| Wznowienie i odtworzenie | Po zatrzymaniu każdego z dwóch hostów drugi zachował dostępność. Oba wróciły pod te same prywatne adresy po jednym poleceniu. Świeże lokalne katalogi i cache potwierdziły odtworzenie z Git oraz wyniki 89 i 1122. |

Zmiana lokalnej rewizji Forecasts od jej pobrania do potwierdzenia wyniku zajęła 2 s. Build PCI trwał 3,3 s, a rozruch po dopasowaniu blokady gałęzi 1 s. Po ponownym uruchomieniu maszyny, od gotowego terminala, polecenie startowało Forecasts w 3 s i PCI w 2 s. Czasy dotyczą tych konkretnych prób. Obie iteracje obyły się bez oczekiwania na współdzielone CI, scalenie z `main` i wdrożenie Render. Porównywalny długoterminowy baseline, skalowanie do pięciu równoległych projektów i przyspieszenie całego procesu pozostają `NOT_VERIFIED`.

### Zakres odbioru i odchylenia

- **Owner** potwierdził samodzielne otwarcie PCI i działanie analizy ceny w bazowej wersji. Następnie potwierdził samodzielne otwarcie Forecasts i przyjął dwa modele w pilocie. Obliczenia 89, 117 i 1122 w zaktualizowanych wersjach pozostają dowodami wykonawczymi Codex.
- **FINAL-01 — niespełnione, jawne odstępstwo D-15.** Dwa niezależne Codespaces służyły Forecasts i PCI. PCI pozostaje powierzchnią demonstracyjną bez odrębnej Karty BSDC. Odstępstwo obowiązuje przy odbiorze C01, a zasada dedykowanego Codespace dla długoterminowego projektu BSDC zachowuje moc.
- **FINAL-02/03/06** mają potwierdzone dowody w zakresie pilota z danymi syntetycznymi. **FINAL-04** rozliczono według rzeczywistych czynności Ownera. **FINAL-05** ma potwierdzony stop/start i odtwarzalność, z ograniczeniem retencji PCI. **FINAL-07** ma ścieżkę wznowienia i szacunek kosztu z otwartym rachunkiem rzeczywistym i skalowaniem.

### Implementacja, dane i bezpieczeństwo

Forecasts serwuje stronę testową na porcie 3671 z `apps/dashboard-preview/tests/c01-preview/server.ts`. Serwer wykorzystuje istniejący adapter `buildForecastPortfolioPayload` oraz dwa modele i dwie serie syntetyczne. Użytkownik wybiera serię i model. `Current` i `Verification` wynikają z adaptera Dashboard. Wejście spoza listy zwraca 400, zapis 405. PCI używa istniejącego `apps/sg2-price-change-index-demo`, pakietu `packages/sg2-price-change-index-ui` i serwera na porcie 3672. W pilocie korekta dotyczyła wyłącznie demonstracyjnej ceny zakupu w `src/fixtures/pci3.ts`.

Przeglądarka z autoryzowaną sesją właściciela łączy się z prywatnym portem danego Codespace. Oba porty odmówiły anonimowego HEAD (401). Procesy korzystają z syntetycznych danych bez backendów produktowych i połączeń do źródeł. E1/Source, Identity produktu, tenant isolation, dane Macrobond i odczyt prognoz Neon mają `NOT_APPLICABLE` w wykonanej próbie. Prywatny port nie nadaje praw do danych. Nie wykonano migracji ani zmian polityk i dostępów.

### Eksploatacja, odtworzenie i koszt

W razie zatrzymania otwórz odpowiedni host jako właściciel, użyj **Restart codespace** i w terminalu uruchom `bash /workspaces/c01-preview`. W **Ports** użyj istniejącego portu z widocznością **Private**. Dla PCI otwórz ścieżkę `/v3`. Po utracie hosta odtwórz właściwy checkout z przypiętej rewizji Git i istniejącego devcontainera SG2. Forecasts uruchamia `bash apps/dashboard-preview/tests/c01-preview/start.sh`. Dla PCI użyj blokady zależności, `npm ci --install-links --include=dev --no-audit --no-fund`, `npm run build` i `PORT=3672 node server.mjs` w katalogu hosta. Wyczyść środowisko procesu z sekretów. Odtworzenie i powrót do wcześniej sprawdzonego builda nie wymagają odczytów danych użytkownika. [Instrukcja w Karcie](arch-parallel-development-20261129.md#samodzielny-dostęp-restart-i-odtworzenie) · [Runbook profili](../../../runbooks/parallel-development-workspaces-v1.md)

Oba użyteczne hosty to 2 rdzenie, 8 GB RAM i 32 GB dysku z auto-stop po 30 min. Forecasts ma wyłączone automatyczne usuwanie. PCI ma włączone auto-usuwanie po 30 dniach nieaktywności. Pierwszy egzemplarz PCI z wadliwym przekierowaniem jest zatrzymany i może naliczać storage do wygaśnięcia. Konserwatywny szacunek dla maks. trzech przydziałów 32 GB przez miesiąc i maks. 4 h compute na każdy wyniósł 8,88 USD przed przydziałem i podatkami, w ramach limitu 50 USD. Rachunek C01 i krańcowe koszty istniejącego zaplecza PMOS/Memoros to `NOT_VERIFIED`. Dłuższa płatna retencja PCI wymaga osobnej decyzji. Przy transferze repozytorium sprawdź płatnika, politykę Codespaces i właściciela prywatnych portów. [Cennik GitHub](https://docs.github.com/en/billing/concepts/product-billing/github-codespaces#pricing)

### Dowody i historia

- 29.11.2026 · C01 · v1.0. Odbiór ograniczonego pilota na danych syntetycznych. D-13 projekt, D-14 analiza PCI, D-15 oba samodzielne otwarcia i świadome odstępstwo od FINAL-01. [Rejestr w Karcie](arch-parallel-development-20261129.md#55-końcowy-odbiór-end-to-end)
- Próby funkcjonalne, negatywne i cykl życia oraz taski SG2 są powiązane przez [prywatny handoff E1](https://github.com/profitia/project-history-repository/blob/8ea9f82da33c73cba0010c61b98fbea8f7c3837a/history/2026/11/29/2026-11-29-17-03-55Z__architecture-arch-parallel-development-20261129-e1-resume/handoff.md).
- Real Market Data Integration pozostaje osobnym zakresem do akceptacji i uruchomienia. Dane, połączenia i rzeczywisty wynik pojawią się w tym pliku po jego wykonaniu i odbiorze.

## v1.1 · C04 Real Market Data Integration · 30.11.2026

**Odbiór biznesowy D-19.** Owner otworzył prywatny Forecasts Preview i potwierdził historię Brent ICE z Macrobond, zapisany Current/Naive z Neon oraz wynik lokalny 0% i 5%. Ostatnia dostępna obserwacja pochodzi z 18.11.2026. Current zapisano 19.11.2026. Odbiór obejmuje odczyt zapisanych danych. Pozyskiwanie nowych pozostaje zadaniem E2. [Decyzja w Karcie](arch-parallel-development-20261129.md#61-decyzje--założenia-i-rozbieżności) · [Dowody wykonawcze](https://github.com/profitia/project-history-repository/commit/c75d15a2fa24253e5f5fd4ef2225a0d7e25a5da1)

| Element | Potwierdzony wynik |
|---|---|
| SG2 Development | Zakwalifikowany `640ab126bdd7807c29aa405aaf59024819ce9dac`; Dispatch v61 i Source v63. Polityka kontekstu organizacji v3 do 5.12.2026 05:38:46 CET. [Wdrożenie](https://dashboard.render.com/web/srv-dapa3tid0e5s73f8bc5g/deploys/dep-dc6tmut9fdbs7399oiqg) · [Kwalifikacja](https://github.com/profitia/SG-dev/actions/runs/46490011396) |
| Dostęp | HUMAN przez dwie chronione projekcje. `knowledge.read` i `forecast.read` mają pozytywne zdarzenia E1 dla tej samej organizacji. Odczyt bez sesji zwraca 401. Test Preview 4/4. Brak płatnych wywołań providerów w tej próbie. |
| Lokalna iteracja | Baza `bcef3b72dad512d926cb797439251fe3d81a405b`, bloby `b9bf43b56f8707e63646e0053785593e86cfb524` i `be2a8f755530a8112ba91faf12ded04aa33ec45e`. Oba odczyty miały identyczny identyfikator wejść i zachowały wartość źródłowej prognozy. Zmiana reguły obliczenia nie wymagała merge ani wdrożenia Render. |
| Odnowienie Preview | W istniejącym Codespace Forecasts uruchom `bash /workspaces/.c04-market-preview-20261129/start.sh` i otwórz prywatny port 3671. Metadane jednostki i waluty pochodzą z powiązanej historii, gdy zapis Current pomija te pola. Pilot ma dopuszczenie do 1.12.2026 21:24 CET. Adres prywatny pozostaje w przekazaniu dla Ownera. |
| Koszt i utrzymanie | Zachowano istniejący 2-rdzeniowy Codespace. Odczyt 30.11 potwierdził limit bezczynności 30 min i deklarowaną retencję 30 dni. Rachunek płatnika C04 pozostaje niezweryfikowany. E2 ma osobny budżet D-19. |
## v1.2 · C05 / E2 · pakiet do odbioru · 1.12.2026

**Stan odbioru.** Dwa prywatne Codespaces i wspólna ścieżka dostępu mają dowody techniczne. Odbiór Ownera i automatyzacja odnowień technicznych writera pozostają otwarte. [Karta i kryteria E2](arch-parallel-development-20261129.md#66-c05--e2--complete-end-to-end-development-connectivity)

| Obszar | Potwierdzony wynik |
|---|---|
| Wspólne wydanie SG2 | `71868a389cb3e0d6465328a2a6e34ce0105ec618` uzyskało natywny dowód `15450718572`. Forecasts i PCI odczytują dane przez wspólny rejestr po wycofaniu pilota C04. [CI](https://github.com/profitia/SG-dev/actions/runs/46568136420) · [Wdrożenie](https://dashboard.render.com/web/srv-dapa3tid0e5s73f8bc5g/deploys/dep-dc74hitg1s2s73afgeog) |
| Odczyt i lokalna iteracja | Oba Preview odczytały historię Brent ICE w USD/Barrel i zgodny zapis Current/Naive z Neon. Forecasts pozostał na 0%, gdy zmiana lokalna w PCI dała 5% na tym samym odcisku wejść. Czasowe odwołanie rejestracji PCI przerwało jego odczyt i pozostawiło działający Forecasts. Przywrócenie tych samych praw potwierdził ponowny odczyt. [Dowody rejestru](https://github.com/profitia/project-history-repository/commit/225a0107f3dd46e77bb3357184fb3025290bc672) |
| Macrobond LIVE | D-22 umożliwiła odświeżenie przez istniejący History Writer. Odczyt `b_c1_cl` z 1.12 zarejestrowano jako `arch-parallel-c05-e2-brent-20261201-r1`, z efektem `ad8cab3a-9d1e-4ca1-a4f6-ebe84f3ea553`. Osiem zmienionych obserwacji, 10 012 zapisanych, najnowsza z 30.11.2026. Writer wykonał operację w 5,871 s. Forecasts i PCI wykazały świeżą historię na tym samym odcisku `458dd19283706a942ead5d935614e1084562c1bfd639709d865ad2267f995ef9`. Podglądy rozdzielają świeżą historię od oczekiwania na zgodny Current. [Dowód Source, zapis i podglądy](https://github.com/profitia/project-history-repository/commit/249f3a0f4a6fce3cc78d35c2f00adc02de1a8c41) |
| Source Hub | Forecasts 13/13 w HUMAN i SERVICE. PCI potwierdził EIA w obu kontekstach oraz niezależną iterację 0,27% → 5,28% na tych samych danych. Niewłaściwa organizacja została odrzucona. Kalendarz ekonomiczny Trading Economics jest wyłączony decyzją D-21. [Matryca](https://github.com/profitia/project-history-repository/commit/6a50e8f0421b6184ad550fa934ae363d98ddc58b) · [Dowody PCI](https://github.com/profitia/project-history-repository/commit/b666c0289f14ffee76113f90da6447849d287154) |
| Reużycie i skala | Dwa realne Codespaces z odrębnymi rejestracjami, prywatnymi portami, auto-stop 30 min i retencją 30 dni. Lokalna projekcja rejestru dla 2/5/15 klientów nie miała błędów transakcji i nie wywoływała dostawców. Średnie opóźnienie wyniosło 0,191/0,330/0,764 ms. Ostatnie trzy liczby dotyczą pomiaru projekcji, a użycie chmurowe potwierdzono na dwóch hostach. [Instrukcja kolejnego projektu](../../../runbooks/parallel-development-workspaces-v1.md#dedykowany-codespace-projektu-bsdc) |

**Utrzymanie.** D-22 oddziela autoryzowany Macrobond objęty aktualnym abonamentem od budżetu i okna E2. OAuth automatycznie pozyskuje i odnawia krótkie tokeny. Wiarogodność pochodzenia zapewniają istniejące potwierdzenia Source, zapis historii i niezależny odczyt. Binding writera v4 jest zgodny z wydaniem SG2 Development. Bieżące granty i natywne polityki writera są aktywne do 1.11.2027 23:59:59 UTC. SQL035 jest dostępny w zweryfikowanym źródle, a jego funkcja odnowienia i rejestr są nadal nieobecne w Market Data Development. Zautomatyzowane przedłużanie grantów i automatyczna rotacja sekretu dostawcy pozostają niepotwierdzone. Dwie rejestracje Codespaces i kontekst organizacji v4 mają osobny termin 30.12.2026 03:31:52 CET. [Zasady odnowienia i odwołania](../../../runbooks/parallel-development-workspaces-v1.md#dedykowany-codespace-projektu-bsdc)

**Koszty E2.** D-19 zachowuje 13/30 zarezerwowanych operacji innych dostawców, z 12 odpowiedziami i jedną odmową. Rzeczywista kwota tych naliczeń pozostała niepotwierdzona. Macrobond w aktualnym abonamencie podlega D-22. Widok GitHub około 05:24 CET wykazywał dla Codespaces 0,16 USD brutto i 0,00 USD naliczone na koncie 1.12.2026. To odczyt na poziomie konta. Model obliczeniowy dla 2, 5 i 15 działających hostów to odpowiednio 0,36, 0,90 i 2,70 USD/h przed przydziałem, storage i podatkami. [Rozliczenie E2](https://github.com/profitia/project-history-repository/commit/a3b5b1e8a35c0c28f5d59e04f0db1b95448825c3)

**Próba odbiorowa.** Wznów istniejące Forecasts i PCI według instrukcji. Otwórz prywatne podglądy z własną sesją, odczytaj historię i porównaj źródło, datę oraz odcisk. Lokalną zmianę obliczenia bez publikacji można odtworzyć po udostępnieniu Current dla zgodnego zestawu wejść. Otwórz `/connectivity` dla integracji Source Hub. Zapis decyzji Ownera i zamrożenie FINAL AS-BUILT następują po rzeczywistym odbiorze. [Instrukcja podglądów](../../../runbooks/parallel-development-workspaces-v1.md#dedykowany-codespace-projektu-bsdc)


## v1.3 · C05 / E2 · checkpoint techniczny · 1.12.2026

**Status** `IN_PROGRESS`. Dowody v1.2 pozostają w mocy dla danych i konfiguracji użytych w tamtych próbach. Aktualizacja dokumentacji utrwala dalsze ustalenia i warunki uruchomienia końcowej próby.

| Obszar | Stan zweryfikowany |
|---|---|
| Brent ICE | Historia `b_c1_cl`, dzienna, USD/Barrel, do 30.11.2026. Po odświeżeniu oba istniejące podglądy pokazały ten sam odcisk historii i oczekiwanie na zgodny Current/Naive. Istniejący zapis Current używa wcześniejszej historii. [Dowód historii](https://github.com/profitia/project-history-repository/commit/249f3a0f4a6fce3cc78d35c2f00adc02de1a8c41) |
| Przygotowanie prognozy | Zakwalifikowane Runtime, istniejący Dashboard i worker `CURRENT_ONLY` działają w Development z włączonym transportem zleceń. W sprawdzonej sesji Benchmark Finder ustawienia konta działały, jednak brak członkostwa organizacji zatrzymał analitykę przed `knowledge.read` i `forecast.request`. W kolejce brak przyjętego zlecenia dla nowej historii Brent ICE. Ostatni zaplanowany przebieg zaliczył kontrolę konfiguracji, następnie `npm ci` zgłosiło braki w lockfile. Lista harmonogramu pomija Brent ICE. [Kontrakt Runtime](../../../../apps/sg-runtime/lib/platform/organisation-context.ts) · [Przebieg Actions](https://github.com/profitia/SG-dev/actions/runs/46373930486) |
| Ciągłość | Odczyt kontrolny wykrył ważność kontekstu organizacji v4 do 30.12.2026 03:31:52 CET. Taki sam termin odnotowano dla obu rejestracji. Instalacja writera, jego binding, 3 granty API/Token/Persist oraz 2 natywne polityki są aktywne do 2.11.2027 00:59:59 CET. Źródłowe polityki API i Token mają aktywne kontrole zewnętrzne bez własnej daty końcowej. Działające OAuth odświeża tokeny. Trwała rotacja sekretu i aktywny harmonogram odnowień pozostają otwarte. |
| SQL035 | Funkcja i rejestr SQL035 są nieobecne w Market Data Development. Uprawnienie `EXECUTE` dla istniejącego writera naruszyłoby jego zamkniętą listę funkcji, a odnowienie nie obejmuje własnego terminu instalacji writera. Zastany writer i Last Known Good zachowano. |
| Start BSDC | Aktywna instrukcja przestrzeni łączy czynności od Karty BSDC do lokalnej iteracji. Manifest ładuje ją dla tych samych trzech profili przed aktywnym Launcherem i Universal Project Execution. [Instrukcja operacyjna](../../../runbooks/parallel-development-workspaces-v1.md#dedykowany-codespace-projektu-bsdc) |

**Próba końcowa.** Po przyjęciu i przetworzeniu zlecenia oba Preview mają pokazać tę samą historię oraz zgodny Current/Naive na świeżych wejściach. Zapisz jednostkę, walutę, kadencję, datę historii i odcisk Current. Potwierdź zmianę lokalnej reguły w jednym Codespace bez wpływu na drugi oraz bez nowego wdrożenia. Końcowy odbiór obejmuje również operacyjny dowód odnawiania lub uruchomionego nadzoru właściwego operatora, według specyfiki każdej warstwy.


## v1.4 · C05 / E2 · odzyskanie operacyjne · 1.12.2026

**Status** `IN_PROGRESS`. Transakcje w SG2 Development odnowiły trzy dopuszczenia do 15.01.2027, 12:11:30 CET zgodnie z D-23. Pierwotne delegacje ról zostały przywrócone przed zatwierdzeniem obu transakcji. Zachowano historię i wykorzystanie limitów. [Dowód techniczny](https://github.com/profitia/project-history-repository/commit/8a2d67f28cf1ff74a91bdcfe65eb1a5e9e31a7fa)

| Granica | Potwierdzony stan |
|---|---|
| Market Data i odczyt zapisanego Current | Odczyty obu podglądów pozostają udokumentowane dla wcześniej zgodnych wejść. Po odświeżeniu historii oba pokazały obserwacje do 30.11 i oczekiwanie na zgodny Current. C03 samodzielnie diagnozuje własne odczyty i otrzymał wcześniejsze dowody C05. |
| Przyjęcie nowego Current | O 07:15 CET E1 przyjął jedno natywne zlecenie dziennego Naive Brent ICE. Następca polityki `forecast.request` pozostał `FIXED` z pułapem 100 i przeniesionym zużyciem 11. Po przyjęciu zlecenia pozostało 88. |
| Wykonanie i publikacja | Odnowione Source queue i worker CURRENT zachowały zużycie 35/1000 i 4684/20000. Dyspozytor działa i nie widzi tego zlecenia. `PORR_SUITE` na wiązaniu v1 wymaga organizacji statycznej. Istniejące SG2 ma dynamiczny kontekst. Zlecenie pozostaje `PENDING` z zerem prób. Dowód świeżej publikacji i iteracji pozostaje otwarty. |
| Monitoring | Aktywna codzienna kontrola odczytowa w Codex obejmuje pozostałe pule i terminy SG2 Development. Pierwsze zaplanowane wykonanie pozostaje do weryfikacji. Kalkulacja limitu oraz odczyt terminów wykonano doraźnie po transakcji. [Instrukcja utrzymania](../../../runbooks/parallel-development-workspaces-v1.md#aktualność-current-i-utrzymanie-dostępu) |

### Materiał przyszłej inicjatywy Package & Limits Integration

- **Decyzja docelowa.** Wariant B. Istniejący panel pozostaje miejscem konfiguracji i przypisania pakietu Internal Unlimited. Wszystkie funkcjonalności i wewnętrzne metryki produktowe mają jawne `UNMETERED` w tym pakiecie. Utrzymać liczniki, audyt, E1, izolację i ograniczenia dostawców. D-23 pozwala dziś odnowić dotychczasowe limity dla odzyskania developmentu. W E2 oba warianty B i C są odłożone.
- **Zweryfikowana podstawa.** Panel w Development działa i obsługuje wersjonowane przypisania. Katalog miał siedem funkcjonalności i piętnaście metryk SpendGuru. SQL007 i SQL010 są obecne. Flagi połączenia i projekcji są wyłączone, endpoint entitlementów zwraca `503`, polityka projekcji wygasła 25.11, a grant obecnej organizacji powstał niezależnie od projektora. SQL007 zwraca funkcjonalności i rewizję przypisania bez metryk. SQL010 obsługuje uprawnienia do operacji, w tym `forecast.request`, i chroni niezależne granty przez `RECONCILIATION_REQUIRED`.
- **Najmniejsza delta.** Przywrócić istniejącą ścieżkę Limits–Identity i uzgodnić obsługę istniejących niezależnych grantów bez ich nadpisywania. W pierwszym wycinku rozszerzyć podpisany odczyt aktualnego przypisania o tryb `FORECAST_REQUESTS`. Egzekwować tryb dla właściwej organizacji w istniejącym rejestrze żądań. Przyjąć mapę rzeczywistych konsumentów kolejnych metryk na podstawie kodu i danych. Budżety Source kolejki i workera są powiązane z usługą i źródłem. Zachowują własne granice techniczne i operacyjne terminy.
- **Zależności i dowody.** Uzgodnić zakres u właścicieli Limits, Identity/E1 i SG2. Wykazać aktualność rewizji, odwołanie pakietu i grantu, zachowane rozliczenia i izolację wobec drugiej organizacji, zmianę przypisania bez modyfikacji kodu, faktyczne przyjęcie i wykonanie referencyjnego zlecenia. Zamknąć pierwszy wycinek w istniejących komponentach. [Runbook Package & Limits](../../../runbooks/package-limits-development-v1.md) · [Punkt startowy synchronizacji](../../../evidence/2026-11-12-registration-entitlement-synchronisation.md)


## v1.5 · C05 / E2 · odzyskano Forecast Core · 1.12.2026

**Status E2** `IN_PROGRESS`. Przywrócono pełną operacyjną ścieżkę ręcznego zlecenia i publikacji Current w SG2 Development. Końcowy odbiór §6.6 i trwała automatyzacja dostępu oraz aktualizacji prognozy pozostają otwarte. [Dowód operacyjny w PHR](https://github.com/profitia/project-history-repository/commit/0befff12dec8940739bf07efa39d78dca2f945be)

| Etap | Zweryfikowany wynik |
|---|---|
| Preflight i D-24 | Potwierdzono sesję HUMAN oraz zgodność instalacji, ról, kontraktów, kontekstu organizacji, progów i zakresów od E1 do obu podglądów. Zmiana jednego wiązania `9e98f1b1-333e-4965-9ddd-6215aa9e13b0` na `SPENDGURU_SAAS` v2 zachowała jedyny grant dla dotychczasowej organizacji. Odczyt po zapisie potwierdził wycofanie delegacji administracyjnej i niezmienione uprawnienia. |
| Historyczne zlecenie v1 | Przyjęte zlecenie `7ce5a538-c4f0-4b9f-9edf-729359fb77f8` zachowano z oryginalnym statusem i delegacją v1. Dyspozytor odrzuca tę delegację po zmianie wersji. Zero prób, zachowany licznik, pierwotna ważność do 08:15:07 CET. |
| Nowe zlecenie, wykonanie i publikacja | O 07:46:15 CET E1 przyjął jedno zlecenie `3ec10fa4-aa08-490c-81c3-49961b738ef6` na v2. Dyspozytor potwierdził zapis w kolejce za pierwszą próbą. Worker `cmx4c2txk00a8w4v7udbprhh4` zakończył pracę `SUCCEEDED`. Opublikowany `AVAILABLE` Current `cmx4c2xhq00ajw4v7omnvui71` używa tego samego odcisku historii co zlecenie: `dd8b5973e21c8e75d7983208aa4037227b46c4480573ac26808088e65108679e`. |
| Dane i lokalne iteracje | Brent ICE `b_c1_cl`, dzienny Naive, USD/Barrel, ostatnia obserwacja 30.11.2026. Dwa prywatne podglądy przyjęły ten sam zapis z Neon i identyczny odcisk wejść `c430330cc757790614835238612575d9be95c0f146fe36910c4b9c2db6ddd1ad`. Kolejne wartości **Forecasts / PCI**: **0% / 0%**, **2% / 0%**, **2% / 5%**. Stan do odbioru **0% / 5%**. Wszystkie próby na Runtime `71868a389cb3e0d6465328a2a6e34ce0105ec618` bez scalenia kodu produktowego, deploymentu lub pobrania nowych danych. |
| Monitoring | Odczyt po wykonaniu wykazał **87/100** pozostałych zleceń, **964/1000** jednostek kolejki i **15 301/20 000** jednostek workera CURRENT. Najwcześniejszy potwierdzony termin rejestracji, kontekstu organizacji i części dopuszczeń Source Hub wypada 30.12.2026 o 03:31:52 CET. Kontrola odczytowa objęła 13 rodzin Source Hub i termin instalacji History Writer. Codzienny monitor Codex jest ustawiony na 09:00, a pierwsze wykonanie z harmonogramu wymaga potwierdzenia. |
| Ciągłość | Krótkie tokeny OAuth obsługuje działający klient Macrobond. Odnawianie grantów, bindingów i instalacji pozostaje zadaniem uprawnionego operatora. SQL035 wymaga zgodności z ograniczeniami writera i osobną instalacją. Działający worker rozlicza dostarczone zlecenia. Automatyczne zlecanie Brent ICE po przyszłym odświeżeniu historii pozostaje otwarte. [Instrukcja utrzymania](../../../runbooks/parallel-development-workspaces-v1.md#aktualność-current-i-utrzymanie-dostępu) |

### Samodzielna weryfikacja odzyskanego Forecast Core

Otwórz istniejące prywatne podglądy Forecasts i PCI. W obu wybierz **Odczytaj historię i prognozę**. Oczekuj serii `b_c1_cl`, historii do 30.11.2026, zapisanego Current/Naive i identycznego odcisku wejść. Forecasts pokazuje wynik bazowy 0%. Działający podgląd PCI pokazuje lokalny scenariusz 5%. Po automatycznym zatrzymaniu Codespace wznowienie i ustawienie scenariusza opisuje [instrukcja operacyjna](../../../runbooks/parallel-development-workspaces-v1.md#codespaces). Wynik potwierdza gotowość do niezależnego developmentu korzystającego z odzyskanej ścieżki. Odbiór całości E2 pozostaje osobną decyzją.
