# E0-A-04: trzy odrębne przestrzenie Development

**Status:** ACTIVE_RUNBOOK — przygotowanie przestrzeni nie zastępuje aktywacji profilu ani odbioru równoległości.

**Wersja:** 1.1, 13 października 2026.

Źródłem konfiguracji jest [rejestr przestrzeni](../registries/development-workspaces-v1.json). Każda przestrzeń korzysta z osobnego checkoutu SG-dev, instalacji zależności, lokalnych konfiguracji, katalogów PMOS i klonu profitia/project-history-repository na main. Implementacja PMOS pozostaje wspólna.

## Przygotowanie lokalne

Z aktualnego checkoutu profitia/SG-dev uruchom dla każdego klucza SG2, SRM i ARCHITECTURE:

```bash
node scripts/governance/development-workspace.mjs prepare --project SG2 --parent /absolute/path/to/development
```

Polecenie pobiera świeży main, tworzy nowy checkout na odłączonym HEAD i własny klon PHR. Nie resetuje istniejącego katalogu, nie nadpisuje konfiguracji ani pracy. Istniejąca przestrzeń musi mieć właściwe repozytorium, aktualny main i brak zmian. Przygotowanie ARCHITECTURE było dozwolone przed aktywacją05; zwykłe zadanie nadal wymaga ACTIVE profilu i pełnych bramek.

Zależności instaluje się osobno w danej przestrzeni:

```bash
node scripts/governance/development-workspace.mjs install --project SG2 --root /absolute/path/to/development/sg2
node scripts/governance/development-workspace.mjs install --project SG2 --root /absolute/path/to/development/sg2 --product
```

Pierwsza wersja instaluje PMOS i generuje jego klienta. `--product` dodatkowo instaluje wskazane aplikacje; SG2 wymaga dostępu do istniejących prywatnych pakietów Profitia. Nie współdzieli się node_modules, katalogów buildu ani połączeń między przestrzeniami. Dane uwierzytelniające pozostają w chronionej konfiguracji, nigdy w rejestrze lub raporcie.

## Tożsamość i połączenia

Root `.env.local` przechowuje niesekretne powiązanie przestrzeni z kluczem projektu, Development i dedykowanym klonem PHR. `apps/pmos/.env.local` otrzymuje wyłącznie połączenia właściwe dla PMOS wybranego profilu, jego nazwę projektu/przestrzeni, TARGET_ENVIRONMENT i politykę Memoros. Konfiguracji innego profilu nie kopiuje się jako szablonu sekretów.

```bash
node scripts/governance/development-workspace.mjs check --project SG2 --root /absolute/path/to/development/sg2 --require-config
```

Pełne sprawdzenie odrzuca błędny projekt, środowisko, host lub nazwę bazy, niewłaściwy klon PHR i nieaktywny profil. Jeżeli profil deklaruje ograniczoną rolę runtime, jest ona również egzekwowana. Bez `--require-config` sprawdza się przygotowanie, nie gotowość do zapisu.

| Tor | PMOS lokalnie | Aplikacja/laboratorium |
| --- | --- | --- |
| SG2 | 3201 | runtime 3001, dashboard 3002 |
| SRM | 3202 | runtime 3400 |
| ARCHITECTURE | 3203 | techniczny CLI;3500 reserved |

Port PMOS należy przekazać jawnie do Next (`node node_modules/next/dist/bin/next dev --port 3201` z apps/pmos). Dotychczasowe skrypty produktu zachowują swoje porty. Most09 development-bridge.mjs wybiera port/kontekst z rejestru i deleguje pełny preflight; nie uruchamia nowego lifecycle lub automatycznie pomija begin. [Instrukcja startowa](parallel-development-startup-and-architecture-bridge-v1.md).

## Codespaces

Wybierz właściwy devcontainer: `.devcontainer/sg2`, istniejący `.devcontainer/srm` albo `.devcontainer/architecture`. Każdy Codespace jest odrębnym wykonawcą. Po uruchomieniu wykonaj `bind --project <KEY> --parent /workspaces/history` i instalację z powyższych poleceń. Wymagany zapis PHR korzysta z permissions contents:write w konfiguracji Codespaces.

Konfiguracja devcontainer jest receptą uruchomienia. Sam plik lub lokalna próba nie potwierdza utworzenia i działania chmurowego Codespace. Źródła i wdrożenia cloud mają odrębne dowody.


### Dedykowany Codespace projektu BSDC

1. Wskaż projekt, profil i potrzebne zasoby w zatwierdzonej Karcie BSDC. Użyj dedykowanego Codespace i osobnego checkoutu. Przekieruj wyłącznie wymagany port z widocznością **Private**. Ustal bezczynność, retencję i płatnika przed długim uruchomieniem. Zapisuj kod, rewizje i dowody poza dyskiem roboczym.
2. Aplikacja używa [wspólnego klienta Source Hub](../../apps/platform-source-hub/docs/first-party-consumers.pl.md) po stronie serwera. Ownerzy Identity i Source rejestrują rzeczywisty komponent z dokładnym originem, organizacją, kluczem publicznym, konfiguracją i najwęższym zakresem. Klucz prywatny zostaje w chronionym magazynie tego komponentu. Użyj istniejącego [runbooka aktywacji](source-hub-first-party-development-v1.md). Kod i wdrożenie Hub pozostają wspólne dla następnych konsumentów.
3. HUMAN przekazuje aktualną sesję własnej aplikacji, a E1 ustala użytkownika i członkostwo. SERVICE używa osobnego wykonawcy i aktualnego grantu do konkretnej operacji. Po rejestracji wykonaj jeden reprezentatywny odczyt na kontekst, zachowaj receipt i pochodzenie, sprawdź odmowę poza zakresem. Katalog i połączenie z dostawcą nie dowodzą prawa do każdej rodziny. Decyzje D-20 i D-21 obowiązują w pilocie E2.
4. Market Data i Forecast Core używają chronionych odczytów SG2 `/api/benchmark/analytics-series` oraz `/api/benchmark/forecast/current`. Odczyt historii i zapisanej prognozy jest osobny od płatnego pozyskania i zapisu nowych danych Macrobond. Włącz rejestr nowych odbiorców dopiero po kwalifikacji, publikacji i weryfikacji wspólnego wydania. Do tego czasu C04 ma własny ograniczony dostęp tylko dla zatwierdzonego Forecasts Preview.
5. Ustal właściciela odnowienia i najwcześniejszą datę ograniczającą dostęp. Oddziel mandat zadania oraz dopuszczenie CI od sesji HUMAN, klucza komponentu, bindingów, grantów, receivera i polityk dostawcy. Przed końcem najkrótszego okresu właściciel odpowiedniej warstwy ocenia bieżące prawa i budżet. Użyj istniejącej procedury Source/E1, zachowaj zakres i historię oraz sprawdź odczyt zwykłą rolą po odnowieniu. W przypadku utraty warunków dostęp wygasa.
6. Rotuj klucz per komponent. Zarejestruj nowy `keyId` z kluczem publicznym w obrębie tego samego dopuszczonego komponentu, zweryfikuj podpis i jeden odczyt, potem odwołaj stary `keyId`. Odwołanie całego dostępu obejmuje potrzebne klucze i granty komponentu oraz jego binding, z kontrolą odmowy dla niego i odczytu dla niezależnego odbiorcy. Zachowaj istniejące automatyczne odświeżanie tokenów dostawców. [Kontrakt first-party](../v1.1-platform-source-hub-universal-first-party-consumer-access.md)

**Wznowienie E2.** Otwórz ten sam Codespace i zachowaj istniejący prywatny port. W Forecasts uruchom `bash /workspaces/.spendguru-connectivity/start-forecast-e2.sh --foreground`, w PCI `cd /workspaces/.spendguru-connectivity && node e2-preview.mjs`. Jeżeli port jest aktywny, użyj bieżącego procesu. Otwórz `/connectivity` z własną sesją. Polecenia dotyczą istniejących lokalnych podglądów pilota. Po utracie hosta odtwórz checkout z zaakceptowanego Git i rejestruj nową tożsamość, dokładny origin oraz nowy klucz. Odwołaj poprzedni dostęp. Nigdy nie przenoś sesji, klucza prywatnego ani poświadczeń dostawcy między projektem i hostem.

## Granice

PMOS `.pmos`, `.context`, pending, closeout i lock są lokalne dla checkoutu. Żaden workspace nie jest właścicielem wszystkich projektów tylko dlatego, że zawiera całe monorepo. Przed zadaniem trzeba utworzyć krótki branch, załadować kanon, wykonać pełny preflight i zarejestrować własny taskId. Trzy przestrzenie i ich porty nie są Organisation ID ani User ID produktu.

Stan po odbiorze09: profil ARCHITECTURE aktywowany05, rzeczywiste własne zapisy i PHR potwierdzone05–08, trzy procesy zapisu i publikacje wykonane równolegle08. [Końcowy odbiór](../evidence/2026-10-13-e0-a-04-09-final-acceptance.md). Istniejące bazy produktu, Staging/Production, CIC i historyczny freeze są zachowane.

Po aktualizacji źródeł lokalnego file dependency odśwież jego zainstalowaną kopię z istniejącego lockfile. SRM: npm ci --install-links; polecenie install --project SRM --product również stosuje tę opcję. Build może wytworzyć tracked generated outputs; nie myl ich z własną zmianą funkcji i zachowaj/uzgodnij je przed commit.
