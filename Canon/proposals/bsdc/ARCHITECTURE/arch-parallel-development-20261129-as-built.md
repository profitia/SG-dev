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


## v1.2 · C05 / E2 · potwierdzone wyniki techniczne · 30.11.2026

**E2 W TOKU.** Poniższe wyniki rozliczają wykonane próby. Zakończenie wymaga pełnych dowodów §6.6, w tym wspólnej ścieżki Market Data / Forecast Core, pozyskania nowych obserwacji Macrobond oraz końcowego odbioru Ownera. [Karta i DoD](arch-parallel-development-20261129.md#66-c05--e2--complete-end-to-end-development-connectivity)

| Dostawca | Rodziny z rzeczywistym odczytem w Forecasts | HUMAN i SERVICE |
|---|---|---|
| Brave | `news-discovery` | 1/1 w obu kontekstach |
| NewsAPI | `news-discovery` | 1/1 w obu kontekstach |
| Trading Economics | `external-forecasts`, `indicators`, `market-observations`, `news-discovery` | 4/4 w obu. `economic-calendar` wyłączony decyzją D-21, zachowano odmowę dostawcy. |
| EIA | `data-catalog`, `publication-calendar`, `series-observations` | 3/3 w obu. W PCI także pozytywny HUMAN katalogu i serii oraz SERVICE katalogu. |
| CFTC | `data-catalog`, `positioning-observations` | 2/2 w obu kontekstach |
| commodities.sh | `data-catalog`, `publication-calendar` | 2/2 w obu kontekstach |

Dwa odrębne podpisy i autoryzacje pozwoliły na równoczesne odczyty. Użycie niewłaściwej organizacji przez PCI odrzucono przed wywołaniem dostawcy. W PCI sesja HUMAN odczytała dwie obserwacje EIA z 13 i 20 listopada w MBBL. Ta sama para i ten sam receipt dały lokalnie 0,27% dla reguły bazowej oraz 5,28% dla scenariusza zwiększenia ostatniej obserwacji o 5%. Wcześniejszy stan `UNCERTAIN` rozliczono przed pojedynczą bezpłatną próbą. [Matryca Forecasts i wcześniejszy dowód PCI](https://github.com/profitia/project-history-repository/commit/6a50e8f0421b6184ad550fa934ae363d98ddc58b) · [Odczyt HUMAN w PCI, dwie reguły i dopuszczenia](https://github.com/profitia/project-history-repository/commit/b666c0289f14ffee76113f90da6447849d287154)

Oba Codespaces mają auto-stop po 30 minutach bezczynności i retencję 30 dni. Rejestracje i odczytane licencje dla 13 rodzin są ważne do 30.12.2026 03:31:52 CET. Ręczne odnowienie w kontrolowanym procesie i rotacja per komponent są opisane w instrukcji. Automatyzacja odnowień obu komponentów nie została potwierdzona. [Instrukcja uruchomienia, odtwarzania i wycofania](../../../runbooks/parallel-development-workspaces-v1.md#dedykowany-codespace-projektu-bsdc)

Lokalna próba dokładnej projekcji E1 z 15 rejestracjami obsłużyła połączenia 2, 5 i 15 klientów, bez błędów transakcji i bez odczytów dostawców. Średnie opóźnienie wyniosło 0,191 ms, 0,330 ms i 0,764 ms. Współbieżność 15 dała 0,255% transakcji powyżej 50 ms. Cofnięcie jednej testowej rejestracji nie odebrało dostępu drugiej. Wynik dotyczy lokalnej projekcji PostgreSQL. Obciążenie zewnętrzne ogranicza transport Hub, liczba równoległych projektów nie zdwaja przepustowości dostawców. Koszt compute przy obecnej stawce przed przydziałem to model 0,36 USD/h przy 2, 0,90 USD/h przy 5 i 2,70 USD/h przy 15 równocześnie pracujących Codespaces.

Użycie komercyjne zarezerwowano dla 13 wykonanych prób przy limicie 30. Rozliczenie dostawców i koszt nowego pobrania Macrobond wymagają potwierdzenia aktualnej puli lub taryfy. Na ekranie GitHub za 30.11 dla Codespaces obserwowano dzienny koszt 0,79 USD i wykorzystanie budżetu konta w 100%. Kwota dzienna obejmuje również użycie inne niż E2. Limity D-19 zachowują moc.

Zapis historii Macrobond ma własną, zainstalowaną ścieżkę w Development. Jej binding obecnie wskazuje starsze wydanie Runtime. Przed pojedynczą próbą odświeżenia należy potwierdzić pulę dostawcy, zachować dokładny binding i zsynchronizować go z kwalifikowanym wydaniem. Próba jednej serii używa odczytu metadanych i serii oraz wymiany tokenu w razie potrzeby. [Kontrakt zapisu historii](../../../../apps/sg-runtime/docs/market-history-ingestion.md)
