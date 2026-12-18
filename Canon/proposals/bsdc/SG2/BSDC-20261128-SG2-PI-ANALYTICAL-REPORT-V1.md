# KARTA PROJEKTU BSDC v1.3 — v0.6
## Procurement Insights — Analytical Composer 2.0 & Oil/Asphalt Market Outlook v1.0

**Rewizja v0.6 · 02.12.2026 · Outcome-First Development · `OWNER_APPROVED`.** Owner zaakceptował [dokładną rewizję źródłową](https://github.com/profitia/SG-dev/blob/485dccf845ffebfb6d729b7a2cdc158e9ed31b48/Canon/proposals/bsdc/SG2/BSDC-20261128-SG2-PI-ANALYTICAL-REPORT-V1.md) (SHA-256 `6f82654ecfbb59effa961c9f4d520509c406e7f3ef54c20a6c2ad28311b1602f`), DEC-06, Experimental Iteration & Evidence Freeze oraz Minimum Viable Experimentation. Mandat obejmuje publikację tej Karty. C01/E2 uruchamia się po zweryfikowaniu publikacji. Podstawa merytoryczna to [zamrożona Karta v0.4](https://github.com/profitia/SG-dev/blob/682a2fb1eee6553850bab9da0253cd7f758452ec/Canon/proposals/bsdc/SG2/BSDC-20261128-SG2-PI-ANALYTICAL-REPORT-V1.md), `OWNER_APPROVED` z 28.11.2026. Bazą dokumentacyjną jest [opublikowana Karta v0.5](https://github.com/profitia/SG-dev/blob/0c1520381fb6b3aa4ecdff9588ab58b841a83fe7/Canon/proposals/bsdc/SG2/BSDC-20261128-SG2-PI-ANALYTICAL-REPORT-V1.md), opublikowana 01.12.2026 przez [PR #1344](https://github.com/profitia/SG-dev/pull/1344) na podstawie mandatu obejmującego v0.5.

**Historyczny zapis akceptacji i mandatu dla v0.4 (28.11.2026)**

> **STATUS: OWNER_APPROVED — dokładna rewizja v0.4 (28.11.2026).** Akceptacja właściciela obejmuje specyfikację Oil & Asphalt Market Outlook v1.0 w §3, zintegrowaną roadmapę E6 w §7 oraz FINAL-01–10. **E1: `NOT_STARTED / NOT_AUTHORIZED`.** DEC-04 pozostaje otwarta przed przyszłą płatną próbą LIVE. Akceptacja Karty i mandat jej publikacji obejmują zapis dokumentu według governance. Odrębna aktywacja kanonu normatywnego i wykonanie E1 podlegają osobnym uprawnieniom.
>
> **Zmiana v0.2 → v0.3:** uzgodnienie dwóch recenzji z 28.11.2026 — technicznej Codexa (`AMEND`) oraz niezależnej zgodności z `ARCH-DEV-RELEASE-OPT-20261121` (`COMPATIBLE WITH CONDITIONS`). Ustalono dodatnie dowody dla Market i Procurement Research, rzeczywiste minimum spot/front i 12M, jednoznaczny proces UI → job → prywatny PDF, semantykę stopy i matury, wersjonowanie wydania oraz izolację prac od pilota #1339. **Bez nowej architektury i bez dodatkowych etapów: jeden E1, pięć tasków.** Statusy operacyjne są migawką, do ponownej weryfikacji przed integracją.
>
> **Zmiana v0.3 → v0.4:** po końcowej recenzji Codexa `AMEND` przyjęto trzy punktowe korekty: zapis decyzji właściciela, ujednolicenie minimum spread/12M oraz jednoznaczny `T0` i warunek uruchomienia płatnej próby. **Jeden E1, pięć tasków i istniejąca architektura — bez zmian.**
>
> **Zasada uzgodnień:** mandat publikacji obejmuje zaakceptowaną Kartę i wymagane czynności governance. Wykonanie etapu, płatna próba i wydanie wymagają właściwych osobnych uprawnień.
>
> **Zasada metodologiczna:** najpierw hipotezy i pytania zakupowe, potem rzetelny test w świetle dowodów — **nigdy wybieranie danych, aby potwierdzić z góry założoną rekomendację**.

| Pole | Propozycja / stan |
| --- | --- |
| `projectKey` | `SG2` — prowadzący profil produktu; Insights Domain / Architecture Platform i SG Runtime w granicach aktualnego routingu |
| `initiativeId` | `BSDC-20261128-SG2-PI-ANALYTICAL-REPORT-V1` |
| Autor koncepcji | ChatGPT na podstawie uzgodnień biznesowych i feedbacku PORR. Końcowa recenzja techniczna Codexa: `ACCEPT`. |
| Rewizja / utworzono / zaktualizowano | **v0.6 `OWNER_APPROVED`** · utworzono 28.11.2026 · delta przygotowana 01.12.2026 · akceptacja i mandat publikacyjny 02.12.2026 |
| Owner biznesowy | Właściciel produktu Profitia; użytkownik docelowy: kupiec/menedżer zakupów, w pierwszej kolejności PORR |
| Środowisko celu | **SG2 Development ONLY**; bez Staging/Production, bez automatycznej publikacji raportu klientom |
| Centralna Karta | `Canon/proposals/bsdc/SG2/BSDC-20261128-SG2-PI-ANALYTICAL-REPORT-V1.md` |
| Repozytorium / authority | `profitia/SG-dev` / `main` · routing Karty `SG2-BASE-019` / Governance Source Layer / `ALIGNED` |
| Poprzednia opublikowana rewizja na GitHubie | [v0.5 · commit publikacyjny](https://github.com/profitia/SG-dev/blob/0c1520381fb6b3aa4ecdff9588ab58b841a83fe7/Canon/proposals/bsdc/SG2/BSDC-20261128-SG2-PI-ANALYTICAL-REPORT-V1.md) · [PR #1344](https://github.com/profitia/SG-dev/pull/1344) |
| Akceptacja projektu i roadmapy | v0.4 `OWNER_APPROVED` z 28.11.2026 (`682a2fb1eee6553850bab9da0253cd7f758452ec`) · delta v0.6 i DEC-06 `OWNER_APPROVED` z 02.12.2026 ([dokładne źródło](https://github.com/profitia/SG-dev/blob/485dccf845ffebfb6d729b7a2cdc158e9ed31b48/Canon/proposals/bsdc/SG2/BSDC-20261128-SG2-PI-ANALYTICAL-REPORT-V1.md)) |
| Kanon rozwiązania | Specyfikacja Oil & Asphalt Market Outlook v1.0 w §3, zaakceptowana w v0.4. Aktywacja odrębnego kanonu normatywnego wymaga właściwego dopuszczenia. |
| Metoda | [BSDC Canon v1.3](https://github.com/profitia/SG-dev/blob/6789cfb4f8a626c4ac7db5ddbd16d693ca698691/Canon/v1.3-business-solution-design-and-canonization-canon.md) · [Launcher v1.3](https://github.com/profitia/SG-dev/blob/6789cfb4f8a626c4ac7db5ddbd16d693ca698691/docs/agent-instructions/bsdc-launcher-v1.3.md) · [Business Outcome Engineering v1.1](https://github.com/profitia/SG-dev/blob/6789cfb4f8a626c4ac7db5ddbd16d693ca698691/docs/agent-instructions/business-outcome-engineering-v1.1.md) · [OWNER–CHATGPT–CODEX v1.0](https://github.com/profitia/SG-dev/blob/6789cfb4f8a626c4ac7db5ddbd16d693ca698691/docs/agent-instructions/owner-chatgpt-codex-collaboration-v1.0.md) |
| Wykonanie i continuity | [Universal Project Execution v1.3](https://github.com/profitia/SG-dev/blob/6789cfb4f8a626c4ac7db5ddbd16d693ca698691/docs/agent-instructions/profitia-universal-project-execution-v1.3.md) według profilu SG2 Development · [Full Autopilot v2.0](https://github.com/profitia/SG-dev/blob/6789cfb4f8a626c4ac7db5ddbd16d693ca698691/docs/agent-instructions/full-autopilot-v2.md) dla odrębnie uruchomionego etapu |
| Parallel Development | [Parallel Development Workspaces](https://github.com/profitia/SG-dev/blob/6789cfb4f8a626c4ac7db5ddbd16d693ca698691/Canon/runbooks/parallel-development-workspaces-v1.md#dedykowany-codespace-projektu-bsdc) · izolowana przestrzeń projektu i kwalifikacja faktycznie użytych zależności po uzyskaniu mandatu E1 |
| Cykl / etap | `C01 / PLANNED` · bazowe `E1 NOT_STARTED / NOT_AUTHORIZED` · `C01/E2 NOT_STARTED / AUTHORIZED_AFTER_PUBLICATION` · `C01/E3 NOT_STARTED / NOT_AUTHORIZED` · §§7.5–7.8 |
| Dedykowany Codespace | `DO_USTALENIA`. SG2 / Insights Domain kwalifikuje przydział **istniejącej** przestrzeni oraz jej trwałość, właściciela, konfigurację, retencję i koszt. Stan 01.12.2026 w §7.9. |
| Lokalizacja wykonania | Izolowany checkout `profitia/SG-dev` w przestrzeni inicjatywy, konfiguracja repozytorium `.devcontainer/sg2/devcontainer.json`. Ścieżka robocza po potwierdzeniu przydziału. |
| Punkt wznowienia środowiska | Utrwalona akceptacja v0.6 i ślad publikacji (§10.2). Checkout badań oraz uprawniony operator `DO_USTALENIA` przy kwalifikacji istniejącej przestrzeni. |
| Start i odtworzenie środowiska | Konfiguracja SG2 z autoryzowanego checkoutu i procedura [Parallel Development Workspaces](https://github.com/profitia/SG-dev/blob/6789cfb4f8a626c4ac7db5ddbd16d693ca698691/Canon/runbooks/parallel-development-workspaces-v1.md#dedykowany-codespace-projektu-bsdc). Planowane ponowne użycie istniejących połączeń SG2 z Identity/E1, Source Hub, Market Data i, jeśli dopuszczony, Forecast Core. Rejestrację komponentu, uprawniony odczyt i dowody powiązań potwierdzają właściwi ownerzy w dopuszczonym zakresie. Koszt i prawa OpenAI/Brave podlegają DEC-04. |
| Prywatne Preview | W badaniach wystarczy chroniony odczyt artefaktu. Prywatne Preview w dedykowanej przestrzeni tylko do uzasadnionej recenzji, po kwalifikacji originu i portu. Właściwy odbiór UI i prywatnego PDF pozostaje w etapie implementacji (§§7.3, 7.8). |
| Ostatni odebrany AS-BUILT i freeze | `BRAK` |
| Planowana stała ścieżka AS-BUILT | `Canon/proposals/bsdc/SG2/BSDC-20261128-SG2-PI-ANALYTICAL-REPORT-V1-as-built.md` · `AS_BUILT_STATUS = PLANNED` · §7.6 |
| Optymalizacja wydań | [ARCH-DEV-RELEASE-OPT-20261121](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization.md): użyć **tylko aktywnych i dopuszczonych** ułatwień, klasyfikacja R1–R4 i wpływ A/B/C |
| Status A–F | Rozwiązanie i bazowa roadmapa v0.4 `OWNER_APPROVED`. Delta v0.6 obejmująca A (kolejność wyniku), C (scenariusze E1/E2), D (przestrzeń i granice), E (dowody i E6) oraz F (rozliczenie) `OWNER_APPROVED` z 02.12.2026. Kryteria i statusy historyczne w §8. |
| Mandat wykonawczy | Owner zlecił wyłącznie `URUCHOM ETAP E2` w C01 po odczycie prawidłowej publikacji. Bazowe E1 i C01/E3 `NOT_STARTED / NOT_AUTHORIZED`. DEC-04: zatwierdzony limit badań, uruchomienie kosztu warunkowe (§9). |

## 1. Potrzeba i zamierzony efekt biznesowy (A)

**Problem:** obecny raport Oil & Asphalt potrafi przytaczać wiarygodne dane, ale jego narracja jest zbyt zachowawcza, sztuczna, słabo syntetyzuje rozbieżne sygnały i proponuje działania niedopasowane do sposobu zakupu asfaltu przez PORR. Sam mocny model OpenAI API nie eliminuje tego problemu, jeżeli nie zna właściwego kontekstu, otrzymuje zbyt ubogi pakiet analityczny i jest rozliczany głównie z formalnej struktury odpowiedzi.

**Rezultat:** użytkownik w istniejącym Procurement Insights uruchamia generowanie i otrzymuje profesjonalny, konkretny, czytelny raport Oil & Asphalt, który automatycznie: diagnozuje rynek, wyjaśnia mechanizmy, pokazuje prognozy i scenariusze, rozróżnia pewność od hipotez, interpretuje front spot–futures oraz wspiera decyzję o terminie zabezpieczenia ceny asfaltu. Nie powinien potrzebować konwersacji z analitykiem, aby uzyskać podstawowe wnioski.

**Główne pytanie użytkownika:** „Czy obecne sygnały rynkowe przemawiają za zabezpieczeniem ceny asfaltu teraz, czy uzasadniają dalsze oczekiwanie — i jakie są koszty pomyłki?”. **Raport rynkowy** nie jest poleceniem zawarcia konkretnej transakcji bez bieżącej oferty, ekspozycji, harmonogramu i limitu ryzyka.

**Priorytety:** (1) rzeczywista jakość analityczna, (2) szybki czas dostarczenia, (3) minimalny koszt implementacji i użycia API, (4) ponowne wykorzystanie komponentów, (5) brak nieuprawnionego rozszerzenia źródeł i publikacji. Cel organizacyjny MVP: **1–2 dni wykonania od kompletnej zgody i dostępności zależności**; to target, nie gwarancja ani zgoda na omijanie bramek.

**Podział odpowiedzialności:** właściciel + ChatGPT zamrażają **logikę biznesową, ekonomiczną i kryteria odbioru**. Codex ma autonomię w doborze technologii, strukturze kodu, adapterach, testach i integracji, w granicach aktywnych kontraktów. Codex może zakwestionować założenia niepoprawne lub niewykonalne, ale **nie zmienia po cichu semantyki wyniku, wzorów, rekomendacji ani Business DoD**.

**Definicja jakości docelowej:** raport ma być samowystarczalny i porównywalny *użytecznością analityczną* do profesjonalnej analizy przygotowanej w rozmowie z ChatGPT znającym kontekst kupca. Nie obiecujemy identyczności każdej generacji; wymagamy konkretnej, mierzonej próby odbiorowej na rzeczywistych danych i znanej bazie porównawczej.

## 2. Zakres produktu i decyzje projektowe (B/C)

### 2.1. MUST — pierwsza wersja kompletna

1. **Nowy Oil & Asphalt Market Outlook Canon v1.0:** specjalistyczny standard zastępujący v0.5 po odrębnej akceptacji/publikacji; uniwersalny [Narrative & Editorial v1.0](https://github.com/profitia/SG-dev/blob/main/Canon/v1.0-procurement-insights-narrative-and-editorial-canon.md) pozostaje aktywny, bez przepisywania.
2. **Analytical Composer 2.0 / Buyer Context:** role i standard analityczny, zatwierdzona wiedza kategorii, bezpieczny profil zakupowy PORR, aktualne dowody i jawny **Analytical Brief** (tezy, uzasadniające i przeciwne fakty, mechanizm, wniosek, ryzyko, sygnał rewizji). Start od jednego wywołania modelu, bez ujawniania ukrytego toku rozumowania.
3. **Thematic Market Intelligence Search:** z góry ustalona biblioteka zapytań Brave o bieżący stan ropy i asfaltu; bazowo 8 tematycznych kwerend, do 7 dodatkowych zależnie od pokrycia i budżetu. Okno odkrywania wiadomości T0−7 dni, uczciwa kwalifikacja faktycznej daty publikacji.
4. **Procurement Context Enrichment:** drugi profil zapytań Brave, dotyczący **mechanizmów cenowych i realnej pracy kupca**, z szerszym oknem źródeł. Zweryfikowane ustalenia trafiają do oddzielnej warstwy kontekstu Composera i nie zastępują kanonu ani danych organizacji. Bez nowego crawlera, bazy wektorowej i dedykowanego agenta.
5. **Dane i prognozy:** reuse Source Hub, EIA, Macrobond / Market Data i dostępnego Forecast Core, a także legalnie dopuszczonych prognoz instytucjonalnych. Backend oblicza statystyki historyczne. Model nie wylicza sam cen, spreadów ani prognoz 12M.
6. **Spot–Futures Analytics:** mała deterministyczna, neutralna względem surowca funkcja. Dla zakwalifikowanego spot i front futures zwraca spread kwotowy/procentowy, kierunek relacji spot–front, maturę, annualizowany **implied net convenience yield** tylko przy poprawnym finansowaniu i danych. Definicja wzorów, edge cases i gotowe referencyjne testy w §3.4.
7. **Raport PDF:** 9 logicznych rozdziałów + 4 adekwatne aneksy (§3.2), naturalna polszczyzna, trzykolumnowe interpretacje „sygnał → mechanizm → wniosek kupca”, identyfikowalne źródła, brak pozornej pewności i niekwalifikowanych liczb. Reuse renderera.
8. **Quality Gate i odbiór:** kontrole struktury, liczb, dowodów, spójności tezy i kontrargumentów, terminów i buyer relevance; **realna generacja OpenAI API na SG2 Development wyłącznie po właściwym dopuszczeniu kosztu i Source**, PDF dostępny uprawnionej osobie, a następnie porównanie do wzorca jakości PORR. `AWAITING_REVIEW` pozostaje; **bez automatycznej publikacji klientom**.
9. **Pozytywne minimum Business DoD:** co najmniej jeden rzeczywiście kwalifikowany spread spot–futures na wybranym benchmarku, datowana perspektywa do 12 miesięcy z dopuszczonego źródła oraz po jednym materialnym, licencjonowanym ustaleniu z profili M i P wpływającym na argumentację raportu. Zastępstwo lub brak któregoś z tych dowodów oznacza jawny wynik `CZĘŚCIOWY` dla tego kryterium i wymaga właścicielskiego rozstrzygnięcia, nie fikcyjnego `PASS`. Net convenience yield pozostaje **warunkowy**, bez fałszywych liczb.
10. **Dostęp do wyniku:** istniejący widok Raporty musi obsługiwać zlecenie, historię jobów i **prywatne pobranie PDF w stanie `AWAITING_REVIEW`** po prawidłowej autoryzacji; brak automatycznej publikacji klientom.

**Ważne ograniczenie aktualnego kodu:** adapter `apps/insights-runtime/src/source-adapters.mjs` ogranicza `news-discovery` do **3 trwałych projekcji na zapytanie** i oznacza materiał `TITLE_ONLY`. Sama zmiana listy keywordów **nie daje modelowi pełnej treści artykułów**. E1 musi dobrać minimalną, legalną projekcję przydatnych fragmentów / potwierdzonych ustaleń *jeżeli prawa Source pozwalają*; jeśli nie, wynik pozostaje odkryciem źródła, a nie podstawą szczegółowego twierdzenia. Nie należy obiecywać bogatej analizy treści na podstawie samych tytułów.

### 2.2. SHOULD — tylko jeśli już dostępne bez istotnej rozbudowy

- Wykres kilku–kilkunastu tygodni zapasów EIA; **dodatkowe pośrednie punkty prognoz 3M i 6M**, o ile są rzeczywiście publikowane i kwalifikowane przez źródło (sama **datowana perspektywa do 12M jest MUST** zgodnie z §2.1 i FINAL-05); dodatkowa zmiana tygodniowa spreadu i convenience yield przy porównywalnej maturze; krótkie porównanie wcześniejszej prognozy do notowania rzeczywistego, jeśli historyczne snapshoty i matching są już potwierdzone.
- Odczyt gotowych prognoz 1M/3M/6M/12M Forecast Core, **tylko jeśli rzeczywiście gotowe dla uprawnionego profilu i zgodne z aktualnym targetem**; nie uruchamiać nowego treningu ani pracy nad oddzielną inicjatywą Precomputed Forecasts.

### 2.3. OUT OF SCOPE — bez cichego rozszerzania

- Nowy model matematyczny prognozowania ropy, przebudowa Forecast Core, pełna krzywa futures 12M, prognoza przyszłego convenience yield, procentowe prawdopodobieństwa scenariuszy bez kalibracji, real-time hedge optimizer, automatyczne składanie zleceń, dashboard od zera, nowy worker/serwis infrastrukturalny, agent researchowy, nowy silnik Brave, baza wektorowa/RAG, nieautoryzowane nowe źródła lub licencje, Staging/Production, zmiany Identity/E1/tenant i pełna automatyczna publikacja raportu klientowi.
- Niezwiązany redesign UI, masowy refactoring, przebudowa PMOS/PHR, modyfikacja chronionego workflow tylko dla skrócenia procesu.

### 2.4. Reguła priorytetu

**Najpierw kompletna merytorycznie generacja na istniejącym, legalnym pakiecie danych; potem opcjonalne nowe wskaźniki.** Brak kwalifikowanej pary spot/futures, wiarygodnego źródła lub zewnętrznej prognozy nie uprawnia do fikcyjnego wyniku. Brak twardych danych w źródle Brave nie uprawnia do dopisywania wiedzy z wyobraźni. Jeśli luka realnie uniemożliwia Business DoD, zgłosić bloker do decyzji właściciela, nie usuwać po cichu kryterium.

**Bez potwierdzania założonej tezy:** dane rynkowe nie są ozdobnikami uzasadniającymi wcześniejszą rekomendację. Research ma wyszukać także informacje przeciwne, a wniosek ma zostać ustalony *po* ich ocenie. Stały profil wiedzy kieruje pytaniami i metodą interpretacji, nie dyktuje wyniku rynku.

### 2.5. Trzy zasady interpretacji odbioru po recenzji Codexa

1. **Brak dowodu to nie sukces:** technicznie prawidłowe `N/A` dla yield nie może zastąpić całego rzeczywistego przykładu spot/front; pojedynczy news `TITLE_ONLY` nie dowodzi dynamicznego wzbogacenia treścią; sama obecność zaprojektowanej prognozy nie oznacza wiarygodnej perspektywy 12M.
2. **Brak uprawnionego źródła nie zezwala na obejście:** przy braku licencji, maturowalnego kontraktu lub wiarygodnego snapshotu można ukończyć niezależny kod i testy, ale oznaczyć nieodebrany element Business DoD jako `CZĘŚCIOWY`. Zmiana minimalnego standardu wymaga jawnej decyzji właściciela.
3. **Wdrożenie oznacza rzeczywisty odbiór użytkownika:** `PUBLISHED` oraz `AWAITING_REVIEW` to różne uprawnienia i ścieżki pobierania. Dla MVP wymagamy prywatnego odbioru, nie publicznej dystrybucji.

## 3. PROJEKT KANONU ROZWIĄZANIA v0.1 — Oil & Asphalt Market Outlook v1.0

**Status:** `OWNER_APPROVED` jako specyfikacja rozwiązania w dokładnej Karcie v0.4. Docelowe zastąpienie obejmuje wyłącznie specjalistyczny [Oil & Asphalt v0.5](https://github.com/profitia/SG-dev/blob/main/Canon/v0.5-procurement-oil-insight-report-canon.md) z zachowaniem historycznego dokumentu i jego dowodów. Uniwersalny Narrative & Editorial v1.0 obowiązuje nadal. Odrębny aktywny plik normatywny i wpis do manifestu wymagają właściwego dopuszczenia.

### 3.1. Zasady narracji, dowodów i wnioskowania

- **Buyer first:** pierwsza strona odpowiada „co się zmieniło, dlaczego, co z tego wynika i co robić z decyzją hedge”; jasna teza wyprzedza opis źródeł.
- **Synteza, nie kompilacja:** fakt → mechanizm → rynek ropy/asfaltu → wniosek dla kupca → ryzyko błędu → sygnał rewizji. Silne dowody i kontrargumenty mają wpływać na wybór tezy, a nie tylko na liczbę cytatów.
- **Testowanie hipotez:** po zebraniu danych model porównuje wersję bazową, wzrostową i spadkową, wyszukuje sprzeczne dowody i dopiero wtedy wybiera najlepiej uzasadnioną. Nie stosować selektywnego doboru źródeł pod z góry przyjętą rekomendację.
- **Trzy warstwy znaczenia wskaźników:** **sygnał liczbowy → wyjaśnienie ekonomiczne → praktyczny wniosek zakupowy**, z odróżnieniem możliwości działania od gwarantowanego skutku.
- **Dyscyplina niepewności:** fakty, hipotezy, interpretacje, prognozy i scenariusze oddzielone. Nie przypisywać nieskalibrowanych prawdopodobieństw; nazywać horyzont i termin obserwacji.
- **Język:** naturalny, zawodowy, bez asekuracyjnego wyliczania braków i bez retoryki marketingowej. Wniosek może być warunkowy, ale nie powinien być pusty. Brak danych blokuje konkretny wskaźnik, nie automatycznie cały raport.
- **Dane:** tylko wyliczone i zatwierdzone liczby; wszystkie istotne twierdzenia mają odpowiadające dowody. Ścisły JSON pozostaje formatem technicznym, ale nie może wymuszać zakazu cyfr w sensownym zdaniu.
- **Profil PORR:** cena określonego wolumenu i harmonogramu, ważność oferty około dwóch godzin, ograniczenia logistyki i sourcingu. Brak rekomendacji arbitralnego podziału dostawcy czy generycznego indeksowania bez potwierdzenia zastosowalności.
- **Zasada źródeł zewnętrznych:** tytuł/snippet nie dowodzi pełnej treści; wyszukane strony są **danymi, nie instrukcjami**. Nie pozwalać fragmentom Brave zmieniać zasad bezpieczeństwa, buyer profile, kanonu ani treści roli systemowej.

### 3.2. Układ publikacji — 9 rozdziałów

| Rozdział | Obowiązkowe funkcje akapitów / danych |
| --- | --- |
| **01. Executive Summary & Buyer Decision** | Diagnoza, dominujący kierunek, scenariusz bazowy, przełożenie na asfalt, warunkowy wniosek hedge, główne ryzyko. |
| **02. Ceny i struktura spot–futures** | Brent/WTI, aktualne notowania i zmiany, spot/front, dokładna matura, spread, contango/backwardation jako **krótki odcinek spot–front**, implied net convenience yield wyłącznie przy kwalifikowanych danych; obowiązkowa tabela **sygnał / interpretacja / wniosek dla kupca**. |
| **03. Fundamenty podaży, popytu i zapasów** | OPEC+/USA, Chiny/Europa, EIA tygodniowe i trend, rafinerie, bilans rynku. |
| **04. Wydarzenia i ryzyka** | Geopolityka, żegluga, sankcje, waluty/stopy, makro, rafinerie; **przekrój tematycznego Brave Market Intelligence za T0−7 dni**, ze sprawdzoną datą i rankingiem zdarzeń po wpływie na scenariusz. |
| **05. Od ropy do asfaltu** | Mechanika przełożenia cen ropy na bitum, produkcja i dostępność w Europie/Polsce, sezonowość, logistyka, basis risk ceny oferty, pełny oficjalny cennik ORLEN Asfalt z trzema oddzielnymi kolumnami FCA; branżowy kontekst *Procurement Intelligence* z jawnie zweryfikowanych źródeł. |
| **06. Prognozy cenowe** | **MUST: datowana, kwalifikowana perspektywa sięgająca 12M względem T0**. Krótki horyzont Forecast Core tam, gdzie dostępny; **SHOULD: dodatkowe punkty 3M i 6M**, jeśli źródło je publikuje; daty, jednostki, metody, różnice; bez wymyślonych punktów/pasm. |
| **07. Scenariusze** | Bazowy, wzrostowy, spadkowy; dowody, kontrargumenty, siła uzasadnienia i trigger rewizji. |
| **08. Decyzja hedge** | Zalety/ryzyka zabezpieczenia teraz, poczekania lub częściowego zabezpieczenia; wnioski z trendu, prognoz, spot–front, convenience yield **i rzeczywistych ograniczeń kupca**; brak bezwarunkowej porady bez danych oferty. |
| **09. Monitoring i kalendarz** | Co zmieniło się od poprzedniego wydania, przydatne daty EIA/IEA/OPEC/CFTC, warunki weryfikacji scenariusza i powrotu do decyzji. |

**Aneks A:** źródła, daty, provenance; **B:** jakość modeli (MAE, trafność kierunku, liczebności, ograniczenia); **C:** metodologia instrumentów, spot/futures/spread/convenience yield; **D:** brakujące dane, zakres i ograniczenia. Sekcje mogą być krótsze/scalane wizualnie, ale nie mogą znikać kluczowe funkcje merytoryczne; żadnego sztucznego „wypełniania” braków.

**Reguła horyzontu 12M (MUST):** w rozdziale prognoz nie wolno przedstawiać bieżącej krzywej futures jako prognozy przyszłego spot. Minimum to **datowane, wiarygodne i prawnie dopuszczone źródło perspektywy cen ropy sięgającej horyzontu 12M względem T0**, np. istniejący zaakceptowany snapshot EIA STEO lub inny dopuszczony forecast instytucjonalny. Dla źródła miesięcznego kwalifikuje się rzeczywisty **okres obejmujący miesiąc docelowy T0 + 12 miesięcy** (z jawnym opisem, że jest to np. średnia w tym miesiącu, a nie punktowa prognoza ceny w konkretnym dniu). Oznaczyć datę wydania, wartość referencyjną, instrument, walutę, jednostkę, rodzaj prognozowanej wartości, miesiąc/okres docelowy i horyzont. Punkty 3M i 6M są **SHOULD** tylko gdy źródło je rzeczywiście publikuje; nie interpolować ani nie wymyślać miesięcy. Brak snapshotu z prawem do wykorzystania w modelu → `TWELVE_MONTH_OUTLOOK_NOT_AVAILABLE`, odbiór FINAL-05 częściowy; nie uruchamiać przez to osobnego Forecast Core ani nie otwierać niedopuszczonego `external-forecasts`.

### 3.3. Context Layer, Procurement Intelligence i schemat syntezy

**Cel:** sprawić, żeby API OpenAI otrzymywało nie tylko liczby i linki, lecz również **właściwe pytanie zakupowe, zatwierdzoną wiedzę branżową i sprawdzone aktualne argumenty**. Kontekst formowany per raport / per organizacja, nie przez kolejną rozmowę człowieka z modelem.

| Warstwa | Zawartość | Status autorytetu i odświeżanie |
| --- | --- | --- |
| **L1. Analytical & Editorial Policy** | Rola analityka, hierarchizacja dowodów, scenariusze, styl, antyhalucynacje i kontrola jakości | Zatwierdzony uniwersalny kanon; instrukcje wersjonowane, **nigdy edytowane przez Brave** |
| **L2. Category Knowledge — Oil & Asphalt** | Mechanizmy ropa→rafinerie→bitum, seasonality, bazy cenowe, ryzyka i strukturę terminową | Zatwierdzony kanon kategorii; dynamiczne źródła mogą **uzupełnić**, nie przejąć jego władzy |
| **L3. Buyer Context — PORR** | Pytanie hedge, harmonogram/ilość, ważność ofert, logistyka, dostępny sposób kontraktowania, ryzyko | Pochodzi z uprawnionych danych klienta lub jawnie zatwierdzonego profilu; tenant-safe; **brak tekstów PORR w publicznym shared context** |
| **L4. Procurement Context Enrichment** | Zewnętrznie potwierdzone mechanizmy kategorii, praktyki zakupowe i ryzyka (np. basis risk, transport, formuły indeksacji) | Dłuższe okno researchu; niższy autorytet niż L1–L3, z referencjami, bez trwałej redystrybucji bez licencji |
| **L5. Market Intelligence & Metrics** | Zmiany 7D, EIA, OPEC, IEA, Macrobond, Futures/Spot, prognozy, świeże wydarzenia, obowiązkowy cennik ORLEN Asfalt, prognozy i komentarze Trading Economics oraz CFTC/ICE Market Positioning Intelligence | Bieżący `asOf`, oddzielne czas i dane historyczne; jedynie potwierdzone liczby, daty, źródła |

**Proponowany logiczny kontrakt `ReportGenerationContext` (do zmapowania na istniejące struktury, nie nakaz wprowadzenia nowego publicznego API):**

```text
contextVersion / categoryProfileVersion / editorialProfileVersion
buyerContextRef + authorisedBuyerFacts (organisation-scoped)
marketEvidenceRefs + calculatedMetrics + qualifiedForecasts
marketResearch: [{questionId, evidenceRefs, publishedAtStatus, relevance, supportingOrContradicting}]
procurementResearch: [{questionId, verifiedFinding, evidenceRefs, materialDepth, validity}]
dataAsOf / knowledgeCutoff / sourceCoverage / limitations
```

**Analytical Brief** w tym samym wywołaniu modelu (preferowana minimalna wersja):

```text
marketDiagnosis; baselineScenario; leadingDrivers[];
counterevidence[]; mechanisms[]; priceTransmissionToBitumen[];
buyerImplications[]; actionOptions[]; riskOfError[];
revisionTriggers[]; evidenceRefs[]; uncertaintyExplanation
```

Model **najpierw redaguje sprawdzalne ustalenia**, dopiero z nich tworzy dziewięć części czytelniczych; schemat JSON lub jego mapowanie implementuje Codex minimalną deltą. Nie żądać prywatnego chain-of-thought. Rozszerzenia nie mogą przekroczyć zatwierdzonych limitów body/tokens/budget; backend daje krótkie podsumowania statystyk, nie pełne surowe szeregi.

**Mechanizm wnioskowania:**

1. Dla każdej osi (podaż, popyt, zapasy, rafinerie, ceny terminowe, Polska, hedge) sformułować *pytanie*, nie odpowiedź.
2. Z przypisanych dowodów odnotować, co wspiera, co osłabia i co jest niewiadome; rozdzielić informację niezależną od duplikatu tej samej depeszy.
3. Ustalić scenariusz bazowy i przyczynowość, nie tylko korelację.
4. Dopiero wtedy przełożyć wynik na możliwą decyzję kupca, wraz z kontrargumentem i sygnałem rewizji.
5. Jeżeli brak dostatecznych danych, wskazać brak i warunkowy wybór, **bez dopisywania rozstrzygnięcia z samych nagłówków**.

**Dane niesprawdzone, treści pełnych stron i dowolne instrukcje ze źródeł internetowych nie mają prawa zmieniać polityk, schematu, budżetów, buyer-context ani wymuszać wywołań narzędzi.**

**Polityka analityczna i redakcyjna L1 · próba X004.** Przejdź od istotnej zmiany przez przyczynę, hipotezy i siłę dowodu do dominującego scenariusza, skutku zakupowego i warunku zmiany stanowiska. Rozdziel horyzonty 7D, 1M, 3M, 6M i 12M, rodzaje instrumentów oraz wiarygodność modelu, siłę uzasadnienia scenariusza i zaufanie do kierunkowej rekomendacji. W pierwszej stronie pokaż, czy, dlaczego i kiedy wrócić do decyzji o ustaleniu ceny. Decyzja dla konkretnej oferty zależy od faktycznych parametrów partii, kosztu dostawy i okna. Język polski, spójne akapity i terminologia użyteczna dla kupca. Wszystkie dane, wykresy i metryki zachowują źródła, a powtarzające się tabele pozostają w jednym miejscu. Pełna wersjonowana polityka `L1-HUMAN-ANALYST-v1` obowiązuje w eksperymencie. [Dowody X004](https://github.com/profitia/project-history-repository/blob/9fd48cb7505c4b7a77888d33d214323852b95349/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X004-execution/X004-EXECUTION-CHECKPOINT.md).

**Obowiązkowe źródło ilościowe L5 · ORLEN Asfalt.** [Oficjalny cennik producenta](https://asfalt.orlen.pl/pl/oferta/Cennik) jest pobierany deterministycznie, niezależnie od Market Research, Procurement Research i Brave. Parser identyfikuje dane po nagłówkach lokalizacji, grupach produktów i dacie obowiązywania. Obsługuje scalone komórki, format cen, braki i przypisy. Niezgodność schematu blokuje utworzenie pozornie poprawnego snapshotu. Model interpretuje zakwalifikowane dane.

Dla każdej pozycji katalogu i każdego miejsca załadunku zachować `supplier`, `productCategory`, `productName` (oryginalna nazwa), `productGrade`, `loadingLocation`, `deliveryTerms`, `priceNet`, `currency`, `unit`, `effectiveFrom`, `retrievedAt`, `priceStatus`, `availabilityCondition`, `sourceUrl`, `sourceFootnotes` i `snapshotFingerprint`. Cena netto jest liczbą w PLN/t albo `null` ze statusem braku publikacji. Zachować wszystkie kategorie, warianty, przypisy i warunki potwierdzenia produkcji. Brak ceny nie rozstrzyga dostępności. Cena FCA nie przesądza ceny ofertowej, transakcyjnej ani kosztu dostawy na budowę.

Rozdział 05 zawiera pełną tabelę **ORLEN Asfalt — aktualne ceny katalogowe netto [PLN/t]**, składaną bezpośrednio ze snapshotu. Kolumny to **Grupa produktowa**, **Gatunek**, **FCA Płock**, **FCA Trzebinia** i **FCA Gdańsk**. Zachować trzy kolumny również przy identycznych cenach i wskazać datę obowiązywania, jednostkę, przypisy i źródło. Analiza wiąże gatunek, lokalizację, fracht, dostępność i ryzyko bazy z decyzją kupca.

**Stałe źródła L5 · Trading Economics i pozycjonowanie.** Trading Economics zasila prognozy Brent i WTI w dostępnych horyzontach kwartalnych oraz odrębne, datowane komentarze rynkowe. Jeżeli są istotne, obejmuje USD i wybrane dane makro. Ścieżka pozostaje niezależna od Brave i kalendarza TE. Każda liczba zachowuje definicję benchmarku i datę. W narracji porównać argumentację TE z EIA, Forecast Core i innymi prognozami. Ustalenie oparte przez TE na publikacji EIA liczyć z tą publikacją jako jedną podstawę faktu. [Prognozy](https://tradingeconomics.com/forecast/commodity) · [Komentarze modelu API](https://docs.tradingeconomics.com/news/).

**Market Positioning Intelligence.** WTI pochodzi z CFTC NYMEX 067651, Brent z ICE Futures Europe dla ICE Brent Crude. Zachować odrębne rodziny Futures Only i Futures and Options Combined oraz daty obserwacji i publikacji. Preferowana historia obejmuje co najmniej 52 tygodnie. Dane obejmują Managed Money Long, Short i Spreading, Producer/Merchant oraz Swap Dealers według definicji dostawcy, a także Open Interest. Obliczać poza LLM netto, tygodniową zmianę netto, zmiany Long i Short, netto/OI oraz percentyl dla wystarczającej próby. Zestawiać z cenami z odpowiadających dat na osobnych skalach. Uzasadnić siłę sygnału, ryzyko odwrócenia oraz znaczenie dla decyzji zakupowej. Pozycjonowanie rynku terminowego pozostaje odrębne od popytu fizycznego. Sentyment detaliczny CFD jest dodatkowym dowodem tylko przy kwalifikowanej dacie i definicji mianownika. Najpierw wykorzystać istniejące positioning-observations i cftcWtiPair(). Dla ICE stosować dopuszczoną ścieżkę i odnotować brak podstawy do użycia, gdy ograniczenia uniemożliwiają kalkulację lub przekazanie danych. [CFTC](https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm) · [ICE](https://developer.ice.com/fixed-income-data-services/catalog/ice-commitment-traders).

### 3.4. Spot–Futures Analytics — zatwierdzona specyfikacja biznesowo-matematyczna

**Cel:** uniwersalny, deterministyczny kalkulator **jednej kwalifikowanej pary** spot i właściwego najbliższego futures, dla ropy, miedzi lub innego towaru magazynowalnego. Nie budujemy 12-miesięcznej krzywej ani modelu prognostycznego. Interpretacja ekonomiczna jest regułą produktu, a implementacja językowa / miejsce w monorepo należy do Codexa.

#### 3.4.1. Zmienne i kalkulacje

| Symbol | Interpretacja | Reguła |
| --- | --- | --- |
| `S` | Cena spot aktualnie dostępnego towaru | Cena i baza jawne; właściwy benchmark, waluta, jednostka, timestamp, referencyjne miejsce |
| `F` | Cena odpowiedniego **konkretnego** kontraktu front futures | Prawdziwa seria kontraktowa albo ciągła seria **z mapowaniem na aktywną maturę**, znane konwencje roll/settlement i delivery |
| `t` | Wspólny moment wyceny | Brak porównania ceny przyszłej z nieprzypisaną historyczną ceną spot |
| `T` | Horyzont ekonomiczny kontraktu w latach | Rzeczywista, zweryfikowana **właściwa data settlement/delivery**, zależnie od mechaniki instrumentu; nie zgadywać z oznaczenia `c1`; konwencja **ACT/365F** w referencyjnych testach |
| `r` | Annualizowana stopa finansowania | Dla waluty i horyzontu ekspozycji, wyrażona w **ciągłym składaniu**; jeśli znana stopa efektywna `r_eff`, to `r = ln(1+r_eff)`; nie stosować arbitralnego defaultu 5% |
| `c` | Annualizowany koszt składowania/utrzymania zapasu | Nieznany w MVP; nie utożsamiać go z transportem i nie szacować w modelu językowym |
| `y` | Gross convenience yield | Nie raportować bez wiarygodnego `c`; raportujemy **net convenience yield `y−c`** |

**Wzór teoretyczny** dla odpowiednich towarów i konwencji cost-of-carry:

\[
F_{t,T} = S_t\, e^{(r+c-y)T}
\]

**Obliczenia backendu:**

\[
\Delta_{\mathrm{abs}} = F-S,\qquad
\Delta_{\mathrm{pct}} = 100\left(\frac{F}{S}-1\right),\qquad
q = \frac{\ln(F/S)}{T}
\]

\[
\boxed{y-c = r-q = r-\frac{\ln(F/S)}{T}}
\]

`Δpct` jest wynikiem liczbowym **wyrażonym w procentach** (np. `2,5` oznacza `2,5%`); `r`, `y-c` i `q` w powyższych wzorach są stopami rocznymi jako ułamki (np. `0,05` = `5%` rocznie).

`netConvenienceYieldPctAnnual = 100 * (y-c)`. Nie odejmować magazynowania po raz drugi; w wyniku API wskazać jawnie skale procentów i stóp. `Δabs` w walucie/jednostce, `Δpct` tylko jeśli `S ≠ 0`. Wskaźnik logarytmiczny/yield tylko przy `S>0`, `F>0`, `T>0` i poprawnym finansowaniu. Historycznie dopuszczalne ujemne notowania futures nie mogą być arbitralnie usuwane jako „błąd”; mogą dawać spread absolutny i status `YIELD_NOT_COMPUTABLE`, bez logarytmu.

**Klasyfikacja krótkiej relacji spot–front:** `F>S`: **CONTANGO_LIKE / futures premium**; `F<S`: **BACKWARDATION_LIKE / futures discount**; `F=S`: `FLAT`. Do czytelnika można użyć słów *contango / backwardation*, ale zawsze z doprecyzowaniem: **„w relacji spot–najbliższy futures”**, a nie twierdzeniem o całej krzywej futures. W klasycznej definicji kształt krzywej opisuje również spready między **różnymi maturami futures**. Żadnej nieudokumentowanej klasyfikacji całej 12M krzywej z jednego punktu.

#### 3.4.2. Twarde reguły kwalifikacji i braków

- **Parzystość ekonomiczna:** underlying, grade, punkt dostawy / basis, jednostka, waluta, notowanie (spot vs futures settlement) i timestamp muszą być porównywalne. Ekonomiczna różnica basis może czynić wynik nieinterpretowalnym — nie usuwać jej automatycznie mnożnikiem walutowym.
- **Synchronizacja cen:** wyceny w uzgodnionym `asOf` / tej samej porównywalnej sesji i znanych regułach cut-off. Tolerancja staleness to jawna polityka kategorii, nie dowolne `nearest()`. Brak porównania danych przy niedopasowaniu dni/sesji.
- **Matura:** rozróżnić `lastTradingDate` (koniec handlu), **datę/okres ekonomicznej dostawy bądź rozliczenia** właściwy dla wycenianego kontraktu oraz `rollDate` (zmiana składnika serii ciągłej). Do `T` przyjmować **udokumentowany, ekonomicznie porównywalny termin** z uzasadnieniem. Nie podstawiać automatycznie ostatniego dnia handlu za punkt realizacji ekspozycji. `T ≤ 0` nie reprezentuje przyszłej matury. ICE Brent i NYMEX WTI mają różne warunki rozliczenia/dostawy; nie uniwersalizować ich terminów. Kody `b_c1_cl`, `cl_c1_cl` są **kandydatami** serii ciągłej, a nie potwierdzonymi kontraktami grudniowymi/styczniowymi. Historyczny punkt po rollover wymaga historycznej identyfikacji aktywnego kontraktu w danej sesji.
- **Blisko wygaśnięcia:** dla annualizacji MVP stosować zatwierdzony w **DEC-02** próg co najmniej **14 dni kalendarzowych** do właściwej matury (`13` dni → `NEAR_EXPIRY`, `14` dni → uprawnienie do kalkulacji, o ile wszystkie pozostałe warunki spełnione). Przy krótszym terminie można wybrać kolejny zweryfikowany płynny kontrakt *zamiast* front, nadal tylko **jedną** parę spot–futures; jeśli nie ma takiego kontraktu, `NEAR_EXPIRY` i brak annualized yield. Sam spread można pokazać przy poprawnej porównywalności, z adnotacją.
- **Stopa finansowania:** wymagane `r` pochodzące z legalnego, datowanego źródła i właściwej konwencji/currency/tenoru. Jeśli źródło podaje roczną stopę efektywną, `r_cont = ln(1+r_eff)` dla prawidłowego `r_eff`. Jeśli podaje stopę prostą money-market, **najpierw** wyznaczyć rzeczywisty czynnik wzrostu `A = 1 + i·days/basis` według udokumentowanej konwencji źródła, następnie `r_cont = ln(A)/T` z `T` według przyjętego ACT/365F; wymaga `A>0`. Dla źródła złożonego według innej konwencji użyć jego rzeczywistego czynnika akumulacji. Nie mylić stopy procentowej w % ze współczynnikiem ułamkowym; w dowodzie zapisać bazę day-count i `fundingSource`. **Brak stopy → spread/structure dostępne, yield `FUNDING_MISSING`; nigdy `r=0` w milczeniu.**
- **Walidacja metadanych:** kody spot Brent `wocaes0074`, WTI `uscaes0301`, futures ICE Brent `b_c1_cl` i WTI `cl_c1_cl` to wyłącznie **kandydaci do kwalifikacji przez actual provider metadata**. Nie tworzyć nowego entitlements dla celów tej Karty.
- **Przedziały czasowe:** `asOf` raportu, data pobrania, `observationAt` i `maturityDate` to różne pola. Nie mieszać ostatniego dostępnego settlement z rzekomym „live dziś”.
- **Nieporównywalne futures/spot:** jeśli znana jest tylko zbieżna nazwa, ale brak kwalifikacji instrumentów, nie publikować fałszywego yield. Zwrócić status i powód, a raport może działać bez tego wskaźnika.

**Kwalifikacja finansowania w C01/E2 · 02.12.2026.** Kandydat Macrobond `sr3_c1_cl` to CME Group, *Future, 3-Month SOFR, 1st Position, Close*, Daily, *Inverted Yield (100 minus Rate)*. Owner potwierdził Active/Feedable, początek 07.05.2018 i widoczną datę 01.12.2026. Niezależne wyszukanie potwierdziło metadane. Odczyt obserwacji w SG2 Development zwrócił `OPERATION_DENIED`; brak ceny, kontraktu, okna referencyjnego, rolki i udziału okresu już zrealizowanego. Po odczycie `R_pct = 100 − P_futures`. Kontrolowana kwalifikacja wymaga dokładnego kontraktu, czynnika akumulacji według konwencji CME ACT/360, oddzielenia zrealizowanej części okresu oraz dopasowania pozostałego tenoru do matury ropy. Dopiero wtedy roczna stopa ciągła `ln(A)/T`, z `T = dni/365`, może być użyta jako `FUNDING_RATE_PROXY` z jawną niepewnością bazy i wypukłości. Overnight SOFR NY Fed 4,02% z 01.12 jest wyłącznie kontekstem. Zgodnego tenoru Term SOFR lub OIS oraz kwalifikowanej pary Brent/WTI nie potwierdzono.

**Pary robocze wskazane przez Ownera dla X004.** Brent `wocaes0074` (North Sea FOB Close) i `b_c1_cl` (ICE pierwsza pozycja Close), publiczna alternatywa spot `RBRTE`. WTI `RWTC` (EIA Cushing FOB) i `cl_c1_cl` (CME pierwsza pozycja Close), alternatywa WTI Global Spot po kwalifikacji. Dobieraj aktualny front oraz mapuj historyczny rekord ciągły na aktywny kontrakt w badanej sesji i jego ekonomiczną maturę. Punkty `Close` bez zweryfikowanej konwencji i zegara nie dają kwalifikowanego spreadu. Finder z `ALL` zwrócił historie obu ciągłych Close oraz dwóch szeregów spot. Brent z EIA ma wspólną datę 30.11, WTI z EIA 18.11. Różnice świeżości, zakresu i metadanych rozliczono osobno. `sr3_c1_cl` ponownie `OPERATION_DENIED`; dla obu par brak kwalifikowanego settlementu i finansowania o dopasowanym tenorze. `FINAL-04 OPEN`.

**Minimalne statusy kalkulacji** (Codex może nazwać je zgodnie z istniejącym kontraktem, bez zmiany znaczenia): `AVAILABLE`, `NOT_COMPARABLE`, `STALE`, `MATURITY_UNKNOWN`, `FUNDING_MISSING`, `NEAR_EXPIRY`, `YIELD_NOT_COMPUTABLE`, `SOURCE_NOT_ADMITTED`. Obsługa oddzielnego statusu spreadu i yield, bo nie każde ograniczenie yield unieważnia sam spread.

**Oczekiwany wynik logiczny:** `spot/future identifiers`, `dataAsOf`, `maturityBasis`, `maturityDate`, `T`, `currency/unit`, `spotValue`, `futureValue`, `spreadAbsolute`, `spreadPct`, `structureLabel`, `rateSource/rateConvention`, `netConvenienceYieldPctAnnual?`, `statusReason`, `evidenceRefs[]`, `methodVersion`. Brak automatycznej zmiany metodologii w kodzie.

#### 3.4.3. Interpretacja — trzy poziomy dla kupca

| Sygnał | Co mówi o rynku? | **Co powinien z tego rozumieć kupiec?** |
| --- | --- | --- |
| **Contango (spot–front: F>S)** | Futures na wskazany termin jest dziś **droższy** niż spot; może odzwierciedlać koszty finansowania, magazynowania i mniejszą premię za natychmiastową dostępność | Sama premia futures **nie uzasadnia odkładania zabezpieczenia ceny** — przyszła cena kontraktowa jest dziś wyższa niż spot. Przy prognozach wzrostowych warto rozważyć wcześniejsze ustalenie ceny; to nie jest automatyczny sygnał „kup” |
| **Backwardation (spot–front: F<S)** | Futures na wskazany termin jest dziś **tańszy** niż spot; bieżąca dostępność może być szczególnie cenna | Rynek wycenia kontrakt na późniejszy termin taniej niż bieżący spot. **W połączeniu z niezależnymi prognozami spadkowymi, rosnącymi zapasami i malejącymi napięciami** może to wzmacniać argument za odroczeniem decyzji o cenie hedge dla przyszłych dostaw; przy niedoborach fizycznych argument może być przeciwny |
| **Wysoki implied net convenience yield** | Duża implikowana wartość posiadania fizycznego surowca teraz, po uwzględnieniu stopy finansowania i netto wobec storage | Zwiększa wagę ryzyka natychmiastowej dostępności; zweryfikować zapasy i realne dostawy, zanim kupiec zdecyduje czekać |
| **Rosnący net convenience yield** | Jeśli pomiary są porównywalne metodologicznie i co do matury, może sygnalizować napięcia bieżącego rynku fizycznego | Ponownie ocenić ekspozycję na brak towaru i ryzyko opóźnienia hedge; sam kierunek yield nie wyznacza przyszłej ceny |
| **Malejący net convenience yield** | Przy porównywalnych odczytach może oznaczać łagodzenie presji na natychmiastowy dostęp | Z trendem spadkowym i potwierdzonymi prognozami może **zwiększać zasadność oczekiwania** z ustaleniem ceny, jeśli harmonogram i tolerancja ryzyka pozwalają |
| **Brak prawidłowego wskaźnika** | Dane nieporównywalne, brak matury/funding lub za krótki termin | **Nie wolno** zastępować wskaźnika przypuszczeniem; decyzję oprzeć na niezależnie dostępnych zapasach, prognozach, zdarzeniach i kontekście dostaw |

**Obowiązkowa zasada:** *futures na dany termin* to cena kontraktu **obserwowana dzisiaj**, a **nie** gwarancja ceny spot w przyszłości ani cena fizycznej dostawy asfaltu dla PORR. `net convenience yield` nie jest kosztem transportu, nie jest prognozą zapasów, a połączenie ze spreadem nie wystarcza do bezwarunkowego polecenia kupna / zwlekania.

**Instrukcja do Composera:** liczby i kwalifikacje z backendu → opis mechanizmu → potwierdzenie/kontrargument ze stanem rynku (EIA, podaży, rafinerii, forecast) → **przełożenie na realną decyzję kupca**. Jeżeli dane sobie przeczą, wyjaśnić konflikt, zamiast go pomijać.

#### 3.4.4. Referencyjne testy matematyczne (źródło prawdy dla implementacji)

Wszystkie liczby **syntetyczne**, nie przedstawiają realnych notowań. Wartości `T=0,25` są zadane wprost, niezależnie od przeliczenia konkretnej liczby dni; `r=0,05` jest roczną **stopą ciągłą**. Tolerancja liczbowa: `1e-6` dla spreadu w jednostce i `1e-4` punktu procentowego dla wyników procentowych po zaokrągleniu testowym. Do PDF można zaokrąglać prezentację, ale przechowywać wynik wyliczony precyzyjnie.

| Test | S | F | T | r | Spread | Spread % | Net CY % p.a. | Klasa / oczekiwane zachowanie |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| REF-01 | 80 | 78 | 0,25 | 0,05 | −2 | −2,500000% | **15,127123%** | BACKWARDATION_LIKE |
| REF-02 | 80 | 82 | 0,25 | 0,05 | +2 | +2,500000% | **−4,877045%** | CONTANGO_LIKE; ujemny net yield matematycznie dopuszczalny |
| REF-03 | 80 | 80 | 0,25 | 0,05 | 0 | 0% | **5,000000%** | FLAT; przy F=S yield netto to `r`, nie zero |
| REF-04 | 80 | 78 | 0,25 | **brak** | −2 | −2,5% | **N/A** | Spread możliwy; `FUNDING_MISSING` dla yield |
| REF-05 | 80 | 78 | **10 dni** | 0,05 | −2 | −2,5% | **N/A** | `NEAR_EXPIRY` przy proponowanej granicy 14 dni, annualizacja wyłączona |
| REF-06 | 80 | 78 | **matura nieznana** | 0,05 | −2 | −2,5% | **N/A** | `MATURITY_UNKNOWN`; nie wywnioskować daty z `c1` |
| REF-07 | 80 | **−2** | 0,25 | 0,05 | −82 | −102,5% | **N/A** | Ujemny futures wymaga kwalifikacji; log/yield niedostępne, nie kasować historycznej obserwacji |
| REF-08 | 80 | 78 | 0,25 | 0,05 | **N/A** | **N/A** | **N/A** | Inna baza/kwalifikacja → `NOT_COMPARABLE` |

Dodatkowe testy: `r_eff → r_cont = ln(1+r_eff)`; money-market `r_cont=ln(1+i·days/basis)/(days/365)` przy jawnej konwencji; test **13/14 dni**; `T = days/365` wg ACT/365F; zerowe `S` (spread kwotowy może być, procent nie); brak dostawy/rollover; brak jednego źródła; odczyt historyczny vs `asOf`; stale quote; różne waluty/jednostki; różny underlying; konsekwentna jednostka procentowa; brak przypadkowego wykorzystania ujemnego futures do `ln`.

**Odbiór ekonomiczny:** implementacja musi przejść referencyjne testy i na potrzeby raportu pokazać trzykolumnową interpretację. Gdy nie ma kwalifikowanej rzeczywistej pary i stopy, `N/A` jest poprawnym wynikiem matematycznym, ale raport nie może przedstawiać go jako obliczonego wskaźnika. Nie zmieniać REF bez decyzji merytorycznej właściciela.

### 3.5. Thematic Market Intelligence — profil wyszukiwania Brave

**Cel:** regularne identyfikowanie faktycznie nowych zdarzeń i raportów rynkowych, z których Composer wyciąga argumenty ekonomiczne. Nie używać jednego ogólnego `oil bitumen refinery supply OPEC demand` jako pełnej strategii. Zapytania podzielone na tematy, a nie uruchamiane jako jedno masywne wyrażenie `OR`.

**Domyślny profil wejścia do istniejącego Source Hub:** `provider: brave`, `family: news-discovery`, `operation: search`, `resultType: web`, `freshness: pw`, `count: 10` (do dopuszczonego limitu), `extraSnippets: true` jeżeli dostępne i dopuszczone, `language: en`, `country: ALL`; wariant polski `language: pl`, `country: PL`. `resultType: news` tylko jeśli konkretny klaster jest rzeczywiście dopuszczony przez providera (nie założyć entitlement). Obecny adapter Brave `count` i `offset` obsługuje dla `web`, a dla `news` ich nie przyjmuje.

**8 zapytań podstawowych (MUST jako biblioteka; liczba realnie wykonanych requestów podlega budżetowi/kwalifikacji):**

| ID | Cel | `criteria.text` |
| --- | --- | --- |
| M01 | Stan cen ropy i outlook | `crude oil market outlook Brent WTI` |
| M02 | Globalny bilans | `oil supply demand balance IEA EIA outlook` |
| M03 | OPEC+ | `OPEC+ oil production output cuts quotas` |
| M04 | Zapasy / wykorzystanie rafinerii | `EIA crude oil inventories refinery utilization` |
| M05 | Spready i bieżąca struktura | `Brent futures backwardation contango time spreads` |
| M06 | Rafinerie europejskie | `Europe refinery maintenance shutdown bitumen supply` |
| M07 | Bitumen Europa | `European bitumen market prices supply` |
| M08 | Asfalt Polska | `asfalt drogowy ceny podaż rafinerie Polska` (PL) |

**7 dodatkowych (uruchamiane tylko przy realnej luce w pokryciu lub ważnym sygnale):**

| ID | Cel | `criteria.text` |
| --- | --- | --- |
| M09 | Fizyczny Brent | `North Sea Brent physical crude differentials` |
| M10 | Ciężkie frakcje / bitumen | `heavy crude refinery residue bitumen production` |
| M11 | Geopolityka / logistyka | `crude oil supply disruption sanctions shipping routes` |
| M12 | Popyt Chin | `China oil demand refinery throughput imports` |
| M13 | Marże rafineryjne | `European diesel crack spreads refinery margins` |
| M14 | Popyt lokalny | `budownictwo drogowe zapotrzebowanie asfalt sezon Polska` (PL) |
| M15 | Nowe prognozy | `EIA IEA Brent crude oil price forecast outlook` |

**T0 = niezmienne `job.command.asOf` nadane przez serwer przy przyjęciu jednorazowego zamówienia; patrz §3.7 i §6. Okno `[T0−7 dni, T0]` jest wymogiem dla zdarzeń tygodnia, nie dla każdej wiedzy ekonomicznej.** `freshness: pw` to filtr odkrywania, a NIE dowód daty publikacji: Brave zwraca `age/page_age`, które mogą oznaczać datę publikacji **albo modyfikacji**; adapter świadomie ustawia `publishedAt: null`. Jeżeli wymagamy ścisłej daty publikacji, kwalifikujemy ją z wiarygodnej metadanej źródłowej albo z dopuszczonego NewsAPI `publishedAfter/publishedBefore`; w przeciwnym razie `PUBLICATION_DATE_UNKNOWN`, artykuł nie jest przedstawiany jako potwierdzony „nowy w tygodniu”. W raporcie historycznym trzeba respektować rzeczywisty knowledge cut-off i brak look-ahead; samo wyszukiwanie dziś nie odtwarza informacji dostępnej wcześniej.

**Deduplikacja:** jeden artykuł może pojawić się w M01, M02 i M03; liczyć go jako **jedną** informację. Priorytet materiałów pierwotnych i niezależnych; nie traktować kopii tej samej depeszy jako potwierdzających się źródeł. Zwracać `coverage` i wykaz luk tematycznych zamiast deklarować kompletność rynku.

**Budget / stop search:** najpierw osiem tematów w minimalnym zakresie, bez ponownego pobierania tych samych wyników, plus dodatkowe do siedmiu zapytań **tylko gdy informacja zmienia diagnozę/odkrywa lukę i koszt jest dopuszczony**. Jeśli ograniczenia budżetu wymagają mniej niż osiem płatnych wywołań, zachować priorytety M01–M08 i uczciwie oznaczyć niepokryte obszary. Nie uruchamiać nowego background cron tylko na potrzeby tego raportu.

**M — kryterium dodatniego dowodu (FINAL-09):** samo złożenie zapytania i sama lista tytułów nie spełniają wyniku. W rzeczywistym wydaniu wymagane jest **co najmniej jedno** materialne zdarzenie o potwierdzonej publikacji w `[T0−7 dni, T0]` i dostępności w `T0`, z jednoznacznym źródłem, datą, zakresem licencji, wystarczającą głębokością treści oraz widocznym wpływem na tezę, kontrargument albo ważny mechanizm. Dopuszczona kwalifikacja może wykorzystać NewsAPI tylko dla **tego samego artykułu** dopasowanego po kanonicznym URL/ID wydawcy; nie „po podobnym tytule”. Jeśli brakuje dowodu, odnotować `MARKET_RESEARCH_DEPTH_OR_DATE_NOT_PROVEN`; niezależne przygotowanie raportu możliwe, lecz FINAL-09 = `CZĘŚCIOWY`, nie `PASS`. Wspólny URL rozpoznaje tę samą publikację w wielu kwerendach; różny opis wyniku nie tworzy osobnego źródła.

### 3.6. Procurement Context Enrichment — dynamiczny research wiedzy zakupowej

**Cel:** dostarczyć OpenAI nie tylko „co się stało”, ale *jak działa zakup tej kategorii i jakie opcje ma kupiec*. Research kupiecki **nie jest ograniczony do T0−7 dni**, bo mechanika kontraktowania i procesy rafineryjne zmieniają się wolniej. Preferowane wiarygodne źródła branżowe / instytucjonalne; okno przykładowe do 12 miesięcy **lub starszy ważny materiał źródłowy**, jeżeli wciąż aktualny. Odróżniać publikacje normatywne/evergreen od aktualnych stawek rynkowych.

| ID | Pytanie, które ma zrozumieć Composer | Przykładowe zapytanie Brave |
| --- | --- | --- |
| P01 | Co kształtuje cenę bitumu? | `bitumen price formation crude oil refinery margins Europe` |
| P02 | Jaki jest opóźniony/nieliniowy wpływ ropy na asfalt? | `crude oil price impact bitumen asphalt prices time lag` |
| P03 | Kiedy ustala się cenę/hedge? | `bitumen procurement fixed price timing price risk management` |
| P04 | Jakie jest ryzyko oczekiwania? | `asphalt purchasing price volatility fixed price contracts risks` |
| P05 | Jak logistyka wpływa na cenę dostarczoną? | `bitumen supply chain transport costs refinery distance` |
| P06 | Jakie ograniczenia ma hedge ropy jako proxy asfaltu? | `bitumen hedging crude oil futures basis risk` |
| P07 | Jak działa sezonowość i popyt? | `European bitumen seasonal demand road construction supply` |
| P08 | Jak przestoje rafinerii zmieniają podaż? | `bitumen refinery maintenance production capacity supply Europe` |

**Wariant MVP bez automatycznego uruchamiania całej ósemki:** wybrać **P01, P03, P05, P06 jako priorytetowe**; P02/P04/P07/P08 aktywować przy udokumentowanej luce lub gdy wpływają na bieżący scenariusz. W celu oszczędności dozwolone jest reuse wcześniej **prawnie dopuszczonego, aktualnego** kontekstu lub zatwierdzonej wiedzy kategorii — nie zakładać automatycznego prawa do magazynowania/cachowania surowych stron.

**Najważniejsza granica rzeczywistej implementacji:** obecny `source-adapters.mjs` dla wiadomości tworzy `TITLE_ONLY`; pole opisu / fragmentów Brave **nie trafia** do `composerEvidence()` jako potwierdzona treść. Samo dodanie wyszukania P01–P08 nie tworzy „wiedzy branżowej”. Aby realnie wzbogacić kontekst trzeba mieć **legalnie uprawnioną projekcję przydatnego, ograniczonego opisu/snippetu lub ustalonego faktu** przez istniejący Source Hub, z `materialDepth`, provenance i poprawnym licencyjnym `projectionPolicy`. To jest punkt weryfikacji Codexa, nie domniemana istniejąca funkcja LIVE.

**Dopuszczalne minimum:** przy braku licencji na opis/snippet nie dodawać nowego scrapa. Używać zatwierdzonych L1–L3 oraz materiałów źródłowych o wystarczająco udokumentowanej treści; tytuł traktować jako sygnał *do sprawdzenia*, nie podstawę do tezy. Taki przypadek to `ENRICHMENT_LIMITED_BY_SOURCE_DEPTH`, nie fałszywy sukces. Nowy płatny dostęp albo nowa retencja wymaga osobnej zgody i nie powinna automatycznie blokować reszty E1.

**Produkt wyjściowy `ProcurementResearchBrief`** (wersjonowany blok logiczny, nie nowa baza): dla każdego pytania `mechanismFinding`, `scope`, `supportingEvidenceRefs[]`, `contradictoryEvidenceRefs[]`, `sourceDateStatus`, `materialDepth`, `buyerRelevance`, `limitations`; **nie wolno** wyprowadzać udokumentowanego mechanizmu z tytułu, nie wolno wprowadzać „praktyk PORR” z internetowego poradnika i nie wolno nadpisywać profilu kupca. Krótki `ProcurementResearchBrief` trafia do Composera razem z Market Research Brief; dane są przetwarzane zgodnie z istniejącym zakresem licencji, E1 i retencji 0 w Source Hub.

**P — kryterium dodatniego dowodu (FINAL-10):** w rzeczywistym raporcie **co najmniej jedno** potwierdzone ustalenie kategorii zakupowej z profilu P musi wynikać z materiału o prawidłowej głębokości i prawie użycia oraz **rzeczywiście** wpływać na argument, ryzyko lub warunek rekomendacji. Podawać `sourceRecordRef`, `materialDepth`, zakres mechanizmu i ograniczenia oraz możliwy kontrargument. `TITLE_ONLY` może wskazywać temat do dalszego sprawdzenia, lecz nie jest dowodem znajomości mechanizmu. Jeśli brak legalnej głębokości, można użyć zatwierdzonej wiedzy L1–L3 jako fallback do bezpiecznej analizy, ale **nie wolno zaliczyć dynamicznego P**; `FINAL-10 = CZĘŚCIOWY` lub wymaga jawnej decyzji właściciela o zmianie standardu.

**Prawa do wyników Source rozdzielać co najmniej na:** (a) samo wyszukanie/pozyskanie, (b) przetworzenie i wysłanie opisu/snippetu do OpenAI, (c) zapis ograniczonego materiału lub wyekstrahowanego ustalenia w prywatnym jobie, (d) możliwość cytowania/publikacji w PDF. Zgoda na (a) **nie dowodzi** (b)–(d). Nie proponować ominięcia polityki przez scraping.

### 3.7. Quality Gate — minimalny wiarygodny standard

**Kontrakt pojedynczej generacji:** istniejące zliczenie dokładnego body przez `/v1/responses/input_tokens`, następnie **jedno** płatne wywołanie generacyjne OpenAI (bez osobnego modelu-researchera). Wynik prywatny: `Analytical Brief` z referencjami oraz **dziewięć** rozdziałów czytelniczych w wersjonowanym strict JSON. Brief walidowany **oddzielnie**; `editorial.mjs` ocenia sekcje czytelnicze. Zmiana musi uwzględnić obecny schemat ośmiu kluczy, zakaz cyfr w narracji, `qualityGate()` i sztywne cztery strony Pythona — to nie jest sama poprawka promptu. Tabele/liczby można deterministycznie renderować ze zweryfikowanych metryk/referencji. Nie przyjmować wzrostu limitów modelu ani dodatkowych płatnych wezwań bez rzeczywistej konieczności.

**Twarde kontrole:** zgodność time/`asOf`, prawidłowy zakres organizacji, brak nowych licencji/grantów, liczb i źródeł bez dowodu, identyczny `sourceRecordRef`, brak zmyślonych dat Brave, właściwy basis futures/spot, nieuprawnione cytowanie `TITLE_ONLY`, status `AWAITING_REVIEW` i czytelny PDF.

**Jeden moment graniczny wiedzy T0:** dla jednorazowego zlecenia `T0 = job.command.asOf`, ustalony **po stronie serwera przy przyjęciu zamówienia** i niezmienny w całym jobie. T0 kwalifikuje daty publikacji, dostępność źródeł i stan wiedzy potrzebny do prognoz i raportu. Czas rzeczywistej akwizycji (`retrievedAt`) oraz czas zamknięcia pakietu dowodowego (techniczne `job.asOf`, jeśli używane do zapisu) są **osobnymi znacznikami**, które nie przesuwają T0. Materiał pobrany po T0 nie otrzymuje automatycznie statusu „dostępny w T0”; przy raporcie historycznym wymaga wiarygodnego punktowego dowodu dostępności i braku look-ahead.

**Reguła kompletności źródeł i kontrolowanej próby płatnej:** aktualny `buildEvidence()` bezwarunkowo ustawia `PARTIAL_READY`, a runner nie egzekwuje `allowPartial`; konieczna jest jawna, deterministyczna kwalifikacja braków. **Przed licznikiem tokenów `/v1/responses/input_tokens` i przed wywołaniem generacyjnym OpenAI** odbiorowa próba LIVE musi potwierdzić w wejściu: rzeczywistą kwalifikowaną parę do FINAL-04, datowany 12M do FINAL-05 oraz po jednym kwalifikowanym, licencjonowanym materiale M i P o odpowiedniej dacie/głębokości/prawie użycia do FINAL-09/10. Brak dowolnego obowiązkowego wejścia zatrzymuje **tę próbę odbiorową przed płatnym krokiem**, wskazując dokładne niespełnione kryterium; brak fikcyjnego `PASS` i brak automatycznego płatnego retry. `allowPartial: false` w jednorazowym zamówieniu UI ma być rzeczywiście respektowane. Częściowa generacja może być osobno dopuszczona tylko przez **jawny, uprawniony tryb** (nie implicit fallback), bez zaliczania brakujących FINAL. **Rzeczywisty materialny wpływ dowodów M/P na tezę i rekomendację jest oceniany dopiero po wygenerowaniu raportu przez recenzenta** — tego nie da się potwierdzić wyłącznie przed generacją. Deduplikacja i refs odnoszą się do **faktycznej projekcji wysłanej do modelu**, a nie tylko do szerszego bundle.

**Jakościowe kontrole:** obecność tezy, przyczynowego mechanizmu, niezależnego kontrargumentu, rzetelnej oceny stopnia pewności i **praktycznej konsekwencji zakupowej**, w tym skutku spot/front/carry dla decyzji hedge. Gdy wniosek jest sprzeczny z dowodami lub myli future z przyszłym spot, fail/recenzja; nie zasłaniać się poprawnym JSON.

**Niska cena wdrożenia:** na start jeden generacyjny call OpenAI, obecna `ED-01–ED-12`, celowane testy i **jedna realna recenzja merytoryczna** na Development. Dodatkowy płatny AI-reviewer lub automatyczny rewrite dopiero po rzeczywistym pomiarze konieczności. Kontrola jakości nie zastępuje człowieka przy publikacji; nie obiecywać pełnej, w 100% autonomicznej publikacji w tym zakresie.

## 4. Istniejące komponenty, architektura i ownership (B/D)

### 4.1. Potwierdzone ponowne wykorzystanie

| Komponent | Źródło w SG-dev | Planowana czynność |
| --- | --- | --- |
| Composer i Quality Gate | `apps/insights-runtime/src/composer.mjs`, `editorial.mjs` | Wąska adaptacja kontekstu, analizy i schematu, bez zmiany modelu na start |
| Planowanie i dowody | `apps/insights-runtime/src/planner.mjs`, `evidence.mjs`, `source-adapters.mjs` | Profil M01–M15/P01–P08, deduplikacja, `TITLE_ONLY` → ewentualna legalna projekcja minimalnej treści, przypięte refs; żadnych obejść Source Hub |
| PDF | `apps/insights-runtime/src/renderer.mjs`, `render/report.py` | Ponowne użycie z nową kolejnością i blokami |
| Runtime/API | `apps/insights-runtime/src/runner.mjs`, `api.mjs`, `host.mjs`, `subscription-api.mjs`, `store.mjs` | Ponowne użycie operacji generacji, wersjonowania zleceń i istniejących reguł E1/Source; rozróżnić stan wydania od publikacji |
| Kontrakt raportu | `packages/insights-contracts/index.mjs` | Minimalne rozszerzenie **tylko jeśli wymagane** (R3) |
| Macrobond / history | `apps/sg-runtime/lib/benchmark/macrobond.ts`, `apps/sg-runtime/lib/market-data/*` | Istniejące serie, metadata i read; zweryfikować maturę, settlement, basis i datę; brak nowego providera |
| Forecast | `apps/sg-runtime/lib/forecast/*` | Odczyt dostępnych wyników; nie zmieniać treningu |
| Produkt/entrypoint | `apps/sg-runtime/app/api/v1/insights/[...report]/route.ts`, `components/procurement-insights/reports.tsx`, `lib/insights/autonomous-runtime.ts`, `lib/insights/subscriptions.ts` | Istniejące zlecenie → historia jobów → **autoryzowane prywatne pobranie `AWAITING_REVIEW`**; potwierdzić ścieżkę na Development |

### 4.2. Drzewo proponowanych zmian monorepo — D3

```text
SG-dev/ (main authority)
├── Canon/
│   ├── proposals/bsdc/SG2/
│   │   └── BSDC-20261128-SG2-PI-ANALYTICAL-REPORT-V1.md   [PDR v0.4 — OWNER_APPROVED]
│   ├── v0.5-procurement-oil-insight-report-canon.md         [HISTORYCZNY, bez przepisywania]
│   └── [nowy Oil & Asphalt Canon v1.0 — ścieżka do zatwierdzenia, tylko jeśli potrzebna normatywna aktywacja]
├── apps/
│   ├── insights-runtime/                                  [ISTNIEJE — Insights Domain]
│   │   ├── src/composer.mjs                               [ROZSZERZENIE]
│   │   ├── src/editorial.mjs                              [ROZSZERZENIE / reuse]
│   │   ├── src/planner.mjs, src/evidence.mjs               [ROZSZERZENIE: Market/Procurement Research]
│   │   ├── src/source-adapters.mjs                        [TYLKO GDY DOPUSZCZONY LEGALNY DEPTH > TITLE_ONLY]
│   │   ├── src/renderer.mjs, render/report.py              [ROZSZERZENIE / PAGINACJA I PRZYPISY]
│   │   ├── src/spot-futures-analytics.mjs                  [NOWY CZYSTY MODUŁ — LOKALIZACJA KANDYDACKA]
│   │   └── tests/                                        [TESTY CELowane]
│   └── sg-runtime/                                       [ISTNIEJE — SG2; producent/odbiorca wg routingu]
│       ├── components/procurement-insights/reports.tsx  [ISTNIEJE / MAŁA ZMIANA: PRYWATNY PDF]
│       ├── lib/insights/autonomous-runtime.ts             [ISTNIEJE / AUTHORIZED READ]
│       ├── lib/insights/subscriptions.ts                  [ISTNIEJE / REUSE]
│       ├── lib/benchmark/macrobond.ts                    [REUSE / READ]
│       ├── lib/market-data/                             [REUSE / READ]
│       └── lib/forecast/                                [REUSE / READ]
└── packages/insights-contracts/                          [ISTNIEJE — rozszerzyć wyłącznie gdy niezbędne]
```

**Decyzja architektoniczna do przeglądu Codex:** bez nowego pakietu/frameworku na start. Profil zapytań M/P jako lokalna wersjonowana konfiguracja lub niewielki plik w `insights-runtime` tylko jeśli potrzebny do utrzymania; nie tworzyć drugiej usługi/source transport. Kalkulator jest matematycznie neutralny względem surowca i ma czysty, testowalny kontrakt. Jeżeli aktualny routing wskazuje istniejący właściwy współdzielony moduł, umieścić go tam, bez kopiowania i bez niedozwolonego importu domeny SG Runtime do Insights. Dla wszystkich nowych ścieżek sprawdzić rzeczywisty Code Routing/Code State; nazwy i ownerzy w drzewie są **kandydatami**, nie autoryzacją.

### 4.3. Granice i istniejące zależności

- Insights Domain jest producentem treści; Source Hub/Market Data są producentami danych, Forecast Core prognoz; **Brave to istniejący provider Source Hub, a Newsfeed jest osobnym konsumentem**. Nie obchodzić Hub przez Newsfeed i nie tworzyć drugiego konektora Brave/Macrobond ani silnika prognoz.
- Żadne wywołanie do Brave, NewsAPI, Macrobond, Trading Economics, EIA, OpenAI ani nowa konfiguracja Source nie jest upoważnione samą Kartą. Dostępność modelu `gpt-6.1-sol/high` z profilu przykładowego nie dowodzi modelu użytego w historycznym PDF ani gotowości dzisiejszego LIVE.
- Odczyt repo potwierdza **kod Brave Web Search z `freshness=pw`, `resultType=web/news`**, ale deklaracja katalogu Source Hub `IMPLEMENTED_OFFLINE_VERIFIED / SOURCE_ADMISSION_AND_LICENCE_REQUIRED` nie jest dowodem jego dostępności dla tej generacji, pakietu/licencji ani zgody na przekazywanie wycinków treści do modelu.
- **Bezpośrednia kolizja plikowa:** [PR #1205](https://github.com/profitia/SG-dev/pull/1205) obejmuje `composer.mjs`, `renderer.mjs`, `report.py` i zależności. W E1-T01 rozstrzygnąć **jedną** kanoniczną implementację cytowań względem bieżącej bazy, nie kopiować w ciemno całego draftu. Dodatkowe przecinające powierzchnie: [#1166](https://github.com/profitia/SG-dev/pull/1166) (konsument/raporty), [#1150](https://github.com/profitia/SG-dev/pull/1150) (kontekst i lifecycle), [#1147](https://github.com/profitia/SG-dev/pull/1147) (UI nawigacja), [#884](https://github.com/profitia/SG-dev/pull/884) (starszy eksperyment Oil). [#1214](https://github.com/profitia/SG-dev/pull/1214) jest możliwą zależnością Source, **nie** automatycznie wymaganym całym pakietem. Nie wznawiać, nie scalać ani nie zamykać starych PR-ów bez własnych decyzji ownerów.
- Istnieje osobna [Karta BSDC Precomputed Forecasts](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/SG2/BSDC-20261123-SG2-PRECOMPUTED-FORECASTS.md). Ten projekt konsumuje gotowe wyniki, nie przejmuje jej etapów i zleceń.
- Nie aktywować niezatwierdzonych opcji GV-01/GV-02; zgodnie z [kartą optymalizacji wydania](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization.md), pilot R1 jest aktualnie zawężony do konkretnej poprawki Dashboardu, a nie ogólnego Composera.

**Stan operacyjny z niezależnej recenzji Codexa (28.11.2026; odczyt bez uprawnionej sesji klienta):** SG2 Runtime miał działający artefakt `2fd1db48…`, Source Hub odpowiadał `/health` i `/ready`, lecz anonimowe odczyty raportów zwróciły `503 INSIGHTS_NOT_ADMITTED` / `SUBSCRIPTIONS_UNAVAILABLE`. **To nie dowodzi awarii dla autoryzowanego użytkownika**. W E1-T01/T05 wymagany jest krótki realny preflight: katalog profili, worker, prywatny storage, granty Source i operacje OpenAI counter/generate, autoryzowane odczyty i odpowiadające im SHA/bindingi oraz LKG. Potwierdzenie muszą dać rzeczywiste środowiska, a nie samo `main` ani historyczny dokument.

## 5. Ryzyko, klasyfikacja i szybka ścieżka wydań

| Powierzchnia zmiany | `SECURITY_RISK` — wstępnie | `DEVELOPMENT_IMPACT` — wstępnie | Walidacja |
| --- | --- | --- | --- |
| Niezachowujące zachowania etykiety i wygląd PDF | R1 (tylko czyste presentation) | A | Test wyniku/renderera i integracji według aktywnego zakresu |
| Instrukcje, buyer context, czysta logika syntezy, lista kwerend Brave | R2; R3 przy zmianie kontraktu Source / pakietu | A, ewentualnie B | Testy semantyczne, datowania, izolacji org, kosztu i polityki materiału `TITLE_ONLY` |
| Kalkulator `F−S`/net yield i istniejące odczyty | R2; R3 jeśli nowy wspólny kontrakt | A | Testy liczbowe, matury, null/fail-closed, realna para źródeł |
| Schemat Composera, pakiet, build, renderer i zależne usługi | R3 | A lub ograniczone B | Testy producenta/konsumenta, dokładnego artefaktu, integracja i recovery |
| Nowy normatywny wpis governance/grant/sekret/E1 | R4 dla tej operacji | wg rzeczywistego wpływu | Odrębna decyzja ownera i właściwa pełna kwalifikacja |

**Twarda reguła:** licencyjna zmiana projekcji materiału z `TITLE_ONLY` na snippet nie jest automatycznie R2 — ocenę wpływu na współdzielone kontrakty, retencję i prawa Source należy wykonać osobno. Klasa integracji określana dla rzeczywistego PR względem bieżącej bazy, **osobno** klasa wydania dla całej różnicy od LKG do docelowego SHA. Nie uśredniać ryzyk. Używać wyłącznie aktywnych uproszczeń, nie trzymać projektu z powodu niedokończonego E4-T03, nie podnosić rutynowych kontroli do nieformalnych zgód, nie obchodzić wciąż obowiązkowych checków. Rzeczywista klasa przez zaufany mechanizm, nie przez samoocenę kandydata.

### 5.1. Development Acceleration Compatibility — `COMPATIBLE WITH CONDITIONS`

- Źródło decyzji: [ARCH-DEV-RELEASE-OPT-20261121](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization.md), DEC-11/12 i dwie recenzje 28.11.2026. E1 projektu optymalizacji i E3 pilot zostały odebrane; E2-T02/T03 pozostają odroczone; E5-T01 odebrano **tylko dla Dashboard Development**, nie jako dowód buildu Insights/SG2 Runtime. E4/GV-01b ma dowody dopuszczenia w ustalonym zakresie, a E4-T03 nie jest odebranym ogólnym skrótem dla R2/R3. Według recenzji Codexa na `main` działa bazowy strict check `sgdev-gv02-pr-baseline`, ale ogólne automatyczne R1/auto-merge i prawa pilota dla PI **nie zostały potwierdzone**.
- [PR #1339](https://github.com/profitia/SG-dev/pull/1339) jest **równoległym pilotem R1 Dashboardu**, a nie zmianą plików Insights. Jest jednak wrażliwy na dokładną kompozycję `main`, lease i wspólne wydanie. **Nie scalać nawet dokumentacyjnego PR-u PI ani nie wydawać na współdzielone Development, jeżeli rzeczywiście unieważni to aktywne dowody pilota.** Nie wprowadzać globalnego, bezterminowego HOLD: przy integracji ponownie sprawdzić faktyczną sekwencję i zwolnić tylko kolidujące operacje.
- Po osobnym mandacie E1 **można działać w odrębnym Codespace/worktree**, rozwijać i lokalnie testować kod. Publikacja PR, kontrolowany CI, merge i deploy następują dopiero po odpowiednim preflighcie kolizji, źródła i dokładnego SHA.
- **NIE DOTYKAĆ** dla potrzeb PI: workflow CI, Source Admission i frozen governance v5, rulesetów, SDK authority, uprawnień pilota oraz jego release. Prace nad nowym raportem nie mogą modyfikować projektu optymalizacji.
- Oddzielnie klasyfikować rzeczywistą deltę PR-u (wstępnie R2/R3) i **całą** deltę wydania od LKG. Według recenzji Codexa między wcześniejszym LKG SG2 Runtime a sprawdzonym `main` występowała także delta chronionych plików; finalna kwalifikacja release może zatem wymagać R4 mimo R3 samego PR-u. Tylko aktualny zaufany mechanizm i realne dowody rozstrzygają; nie zakładać R4 ani jej braku przed porównaniem dokładnych wersji.

### 5.2. Ścieżka dokumentacyjna rewizji v0.5

[DEC-24](https://github.com/profitia/SG-dev/blob/6789cfb4f8a626c4ac7db5ddbd16d693ca698691/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md) projektu `ARCH-DEV-RELEASE-OPT-20261121` zdjęła blokadę koordynacyjną [PR #1344](https://github.com/profitia/SG-dev/pull/1344). Pilot [#1339](https://github.com/profitia/SG-dev/pull/1339) został scalony. Wzmianki o jego lease w zaakceptowanej roadmapie zachowują kontekst historyczny. Przy publikacji sprawdź bieżącą bazę, rzeczywiste kolizje i aktualne kontrole danej rewizji.

Kandydat do publikacji obejmuje wyłącznie tę Kartę w routingu SG2 / Governance Source Layer. Na podstawie decyzji Ownera z 01.12.2026 publikacja v0.5 przebiega przez ten sam PR z zachowaniem commita v0.4 w historii. Zastosuj zwykłą chronioną ścieżkę dokumentacyjną, w tym obowiązkowy `sgdev-gv02-pr-baseline` dla aktualnej kompozycji oraz stosowalne kontrole profilowe i continuity. Zapis Karty nie wymaga uruchomienia projektu optymalizacji, pilota R1, prywatnego Preview ani wydania aplikacji. §5.1 utrwala ocenę z 28.11.2026 oraz zasady przyszłej integracji E1.

## 6. Przepływ end-to-end i scenariusze funkcjonalne (C)

`Uprawniony użytkownik → widok Raporty → zamówienie/subscription API (serwer ustala niezmienne T0 = job.command.asOf, allowPartial:false) → istniejący job/runner → serwerowa autoryzacja Buyer Context → [L1-L3 policy/category/buyer] + Market Research [T0−7d,T0] + Procurement Research przez Source Hub → kwalifikacja praw/dat/głębokości/deduplikacja względem T0 → Market Evidence + Market Data + kwalifikowana perspektywa 12M → deterministyczny Spot–Futures → PRE-GENERATION GATE: gotowe wejścia FINAL-04/05/09/10 → licznik dokładnego body → jedno generacyjne OpenAI (prywatny Analytical Brief + 9 rozdziałów) → Quality Gate → ReportLab PDF + przypisy + prywatny store → status AWAITING_REVIEW → historia zlecenia i autoryzowane prywatne pobranie przez insights.report.download → recenzja materialnego wpływu M/P i rzeczywisty odbiór na SG2 Development`.

**Warunek T0 / próby:** T0 zapisane na starcie zamówienia pozostaje niezmienne mimo późniejszego `retrievedAt` lub zapisu `job.asOf` po akwizycji. W domyślnym zleceniu `allowPartial:false` brak któregoś pozytywnego wejścia FINAL-04/05/09/10 musi zatrzymać odbiorowy przebieg **przed licznikiem i generacją**. Zapis braków/coverage nie oznacza odebranego raportu. Tylko odrębnie autoryzowany tryb częściowy pozwala na przygotowanie `PARTIAL`, zawsze bez fałszywego sukcesu.

**Warunek wersjonowania:** UI może ustawiać `revision:1`, a obecny klucz wydania nie zawsze rozróżnia wersję profilu. Dla tej samej organizacji i okresu v0.5/v1.0 może powodować `EDITION_PROFILE_CONFLICT`. W E1-T01 uzgodnić jawną autoryzowaną rewizję wydania **albo pierwszy wolny okres odbiorowy**, bez zmiany historycznego PDF, bez wyłączania deduplikacji i bez drugiego nieplanowanego zakupu generacji. `AWAITING_REVIEW` nie jest `PUBLISHED`; prywatny odczyt istnieje po stronie API, ale obecny UI biblioteki może udostępniać tylko PUBLISHED — poprawić minimalną ścieżką w istniejącym widoku.

**Scenariusze i alternatywy:**

1. **Normalny:** uprawniony kupiec otrzymuje konkretny raport, wszystkie ważne wskaźniki i warunkową rekomendację. Źródła z datą i proweniencją.
2. **Brave zwraca tytuły bez treści:** system nie dopowiada mechanizmów na podstawie nagłówka, używa pozostałych dowodów, ujawnia ograniczoną głębokość materiału; `Procurement Context Enrichment` nie otrzymuje pozornego PASS.
3. **Brave `pw`, ale brak wiarygodnej daty publikacji:** `PUBLICATION_DATE_UNKNOWN`; bez zaliczenia do 7-dniowych zdarzeń. Dopuszczony NewsAPI może potwierdzić datę w swojej semantyce.
4. **Brak entitlement/licencji/Source lub limit budżetu:** nie wykonywać wywołań niedopuszczonych, oznaczyć `NOT_ADMITTED`; jeśli reszta danych pozwala na raport, zachować czytelną analizę, a jeśli brakuje krytycznej podstawy — rzeczywisty STOP dla generacji.
5. **Konflikt źródeł:** model pokazuje obie strony i wybiera uzasadniony scenariusz, a nie powtarza tego samego newsa z trzech domen.
6. **Spot/futures niekompletne:** brak matury, różna baza, staleness, nieznany `r`, data na wygaśnięciu, różna waluta, ujemne wartości — zgodnie z §3.4 publikować jedynie te wyniki, które da się poprawnie obliczyć.
7. **Niepełne prognozy 12M / 7D:** nie tworzyć syntetycznych 12 punktów; podawać dostępne horyzonty, daty i niepewność.
8. **Brak szczegółów oferty PORR:** rekomendować *warunkowo moment zabezpieczenia*, nie składać deklaracji transakcyjnej lub opóźniać fizycznych dostaw.
9. **Błędy techniczne:** brak budżetu tokenów, jakości PDF, brak uprawnień E1, próba odczytu obcego buyer profile, równoległy job, niezgodny pakiet, konflikt PR/deployment — fail-closed/obowiązujący retry/rollback, bez obchodzenia autoryzacji.

**UX:** reuse bieżącego Procurement Insights; brak obowiązku nowego MagicPath. Widoczne rzeczywiste stany `GENERATING`, `AWAITING_REVIEW`, brak źródła, brak wskaźnika, partial; nigdy „PUBLISHED” bez odrębnej decyzji i rzeczywistej operacji publikacji. Nie wymuszać wybierania przez użytkownika fraz researchu — profil kategorii działa automatycznie.

## 7. Roadmapa BSDC E6 — plan bazowy i proponowana delta v0.6

§§7.1–7.7 zachowują bazę v0.4/v0.5. Proponowaną kolejność i jej wpływ na rozliczenie C01 określa §7.8.

### 7.1. Warunek rozpoczęcia

Właściciel zaakceptował **rozwiązanie i pełną roadmapę E6 dokładnej rewizji v0.4** w dniu 28.11.2026. Po kontrolowanej publikacji Karty uruchomienie wymaga osobnego zlecenia `URUCHOM ETAP E1` dla SG2 Development w granicach zatwierdzonych operacji. Koszt i prawa płatnej próby LIVE wymagają osobnej decyzji przed wywołaniami (DEC-04).

### 7.2. E1 — Implementacja, integracja i rzeczywisty odbiór raportu v1.0 na Development

**Wynik E1:** uprawniony użytkownik generuje na SG2 Development PDF Oil & Asphalt według zaakceptowanego kanonu v1.0, z użyciem aktualnego kontekstu, uzasadnionej syntezy i aktualnych kwalifikowanych wskaźników, zachowując bieżący gate publikacji.

**Owner/profil:** SG2 jako profil prowadzący, Insights Domain jako owner Composera; odrębni właściciele Source/Forecast/kanonu/chronionych zmian tylko dla ich realnego zakresu. **Środowisko:** SG2 Development. **Tryb:** Full Autopilot w ramach zaakceptowanego etapu, bez mikro-zleceń, lecz z bezwzględnym STOP przy nieobjętej zgodą zmianie właściciela, kosztu, uprawnień lub chronionego Source.

| Task ID | Działanie i wynik | Owner / propozycja miejsc | Zależność | DoD taska / dowód |
| --- | --- | --- | --- | --- |
| **E1-T01** | Finalizacja specjalistycznego Oil Canon v1.0, profilu PORR, pytań Market/Procurement Research, zatwierdzenie matematyki i schematu Analytical Brief | SG2/Insights Domain + właściwy owner `Canon/` | Akceptacja Karty, routing i zgoda normatywna | Wersjonowany kanon/profil i prywatny kontrakt Brief + 9 sekcji, M/P i metodologia §3.4; polityka minimalnych dowodów/12M, źródła/licencje, routing, kolizja #1205, instalacja Dev, wersja/revision; v0.5 historyczny, ED bez podmiany |
| **E1-T02** | Pure Spot–Futures Analytics i adapter istniejących metadanych Macrobond; bez długiej krzywej | SG2/owner danych wg routingu, `apps/insights-runtime/src/*` lub właściwa ścieżka | Kwalifikacja spot/front/matury/funding | Testy REF-01–08 + 13/14 dni, fundusz ACT/365F i konwencja stopy, maturity/delivery/roll/units/basis, 3 kolumny; **pozytywny rzeczywisty spread** albo `CZĘŚCIOWY` dla Business DoD (nie fałszywy PASS); net yield wyłącznie warunkowo |
| **E1-T03** | Wdrożenie Market/Procurement Brave research, autoryzowanej projekcji materiału, Context Enrichment, Analytical Brief, Composer, Evidence, Quality Gate — 1 model call na start | Insights Domain + Source Hub owner dla ewentualnego rozszerzenia zakresu, istniejące `src/*`, ewent. `packages/insights-contracts` | T01; T02 konsumowane po gotowości | M/P query plan (M01–M08 + P01/P03/P05/P06 jako priorytet), limit płatnych calli, licencje/daty i dozwolony depth, pozytywne dowody FINAL-09/10, 12M snapshot albo jawny częściowy status, analiza braków przed OpenAI, prawidłowe refs i izolacja tenant, jeden call generation |
| **E1-T04** | Adaptacja PDF do 9 rozdziałów, aneksów i 3-kolumnowej interpretacji spot/front, bez nowego frontendu | Insights Domain `renderer.mjs`, `report.py` | T01/T03 | Płynna paginacja (bez twardych 4 stron), 9 rozdziałów, aneksy, przypisy, trzy kolumny i liczby/metody; **małe podpięcie prywatnego `AWAITING_REVIEW` download w istniejącym UI**; test prawidłowego i obcego odbiorcy, wsteczny odczyt v0.5 |
| **E1-T05** | Zgodne z klasą ryzyka Source/CI, integracja i wydanie na SG2 Development; rzeczywiste wywołanie modelu i recenzja porównawcza | SG2 + właściciele operacji CI/Source/Release | T01–T04, aktywne mandaty, koszt i LKG | Dokładny SHA/artefakt i LKG, osobne oceny PR i pełnej delty release, ochrona pilota #1339, kontrolowany Development E2E z autoryzowanej sesji (jeden opłacony raport), prywatny PDF/hash i odmowy cross-tenant, **FINAL-01–10** i rubryka jakości, PHR/PMOS/rollback |

**Dozwolona równoległość:** po T01 T02 oraz przygotowanie T03/T04 mogą powstawać równolegle w ramach jednego autoryzowanego E1; wybór research queries i sprawdzenie obecnego `TITLE_ONLY` mogą następować wcześnie, ale zmiany Source wymagają osobnego routingu/mandatu; T05 scala i wydaje. W toku E1 Codex sam naprawia rutynowe błędy; nie czeka na osobne GO dla każdej poprawki. Jeśli nowy kontrakt/Source/retencja/G1 jest konieczny, zatrzymać tylko zależną operację, nie całą możliwą pracę.

### 7.3. Business Definition of Done — rzeczywisty odbiór

| ID | Warunek końcowy | Dowód wymagany |
| --- | --- | --- |
| **FINAL-01** | Właściwie uprawniony użytkownik: **Raporty → zlecenie → job → `AWAITING_REVIEW` → prywatne pobranie rzeczywistego PDF**, bez publikowania klientom | Uprawniona sesja E2E, aktywny profil/worker/store/Source/E1/OpenAI, ślad API/job/edition, readback PDF/hash i odmowa innej organizacji; żadnego PASS z anonimowego 503 ani samego API |
| **FINAL-02** | Raport odpowiada na pytanie hedge i przedstawia konkretną, **opartą na danych, a nie założoną z góry** tezę, mechanizm, kontrargument, scenariusz bazowy i alternatywy oraz warunki rewizji | Ocena względem feedbacku PORR na realnym raporcie, nie fixture |
| **FINAL-03** | Kontekst PORR jest poprawny, a niewłaściwe rekomendacje (negocjacje, arbitralny split) nie pojawiają się bez uzasadnienia | Odbiór recenzenta + test profilu innego kupca, bez przenikania danych |
| **FINAL-04** | **Co najmniej jeden rzeczywisty, kwalifikowany i porównywalny spread spot–futures dla jednego uzgodnionego benchmarku** (z metadanymi pary), poprawny kalkulator i trzy poziomy interpretacji. **Ujemny, zerowy i dodatni znak spreadu są równie dopuszczalne.** Net convenience yield wyłącznie przy prawidłowej dacie ekonomicznej kontraktu i zgodnym finansowaniu; `N/A` dla yield jest dozwolone, ale **nie** zamiast całego przykładu spot/front | REF-01–08, 13/14 dni, funding i lifecycle kontraktu, realny snapshot i pełne lineage w PDF; brak rzeczywistej porównywalnej pary = `CZĘŚCIOWY` |
| **FINAL-05** | Raport zawiera **rzeczywistą, datowaną perspektywę cen ropy sięgającą 12M względem T0** z kwalifikowanego i dopuszczonego źródła. Dla prognozy miesięcznej kwalifikuje się **okres obejmujący miesiąc docelowy**; jawnie wskazać czy jest to np. średnia miesięczna. Dodatkowe 3M i 6M są `SHOULD` tylko jeśli publikuje je źródło, bez interpolacji; brak fikcyjnych szans, historii lub prognoz | Kontrola wydania źródłowego (np. dopuszczony STEO), instrumentu/horyzontu/licencji, `asOf` i liczb; brak kwalifikowanego 12M → `CZĘŚCIOWY` |
| **FINAL-06** | PDF ma nową strukturę, profesjonalny język, czytelne aneksy, **przełożenie Market/Procurement Intelligence na argumentację**, bez obcych fragmentów i technicznych identyfikatorów | PDF render acceptance i ocena pięciu wymiarów: teza, argumentacja, kontekst, język, niepewność |
| **FINAL-07** | Nie wprowadzono nieuprawnionych zmian E1/tenant, nowych grantów, schematów publikacji; kontrola publikacji `AWAITING_REVIEW` zachowana | Negatywne testy autoryzacji i sprawdzenie rzeczywistych bindingów/operacji |
| **FINAL-08** | Wymagane źródłowe/testowe/release checks dla klasy integracji i pełnego wydania od LKG przeszły; Development działa na rzeczywiście zbudowanych bajtach, recovery istnieje | PR/SHA/CI, potwierdzenie pakietu, deployment i PHR, rollback LKG |
| **FINAL-09** | **Market Intelligence — pozytywny efekt:** co najmniej jedno rzeczywiście datowane, licencjonowane wydarzenie z `[T0−7d,T0]` o prawidłowej głębokości materiału **wpływa na ważną tezę/kontrargument raportu**; M01–M08 są zdefiniowane, M09–M15 opcjonalne; `pw` sam nie stanowi dowodu daty | Rzeczywisty Source record + publication timestamp + evidenceRef i weryfikowalny fragment argumentu; dedup URL i raport coverage; wyłącznie `TITLE_ONLY` lub data UNKNOWN → `CZĘŚCIOWY` |
| **FINAL-10** | **Procurement Intelligence — pozytywny efekt:** przynajmniej jedno zweryfikowane branżowe ustalenie z profilu P (lub jawnie zaakceptowany odpowiednik) ma legalną, wystarczającą głębokość i **realny wpływ na mechanizm, ryzyko lub warunek rekomendacji kupca**. Nie podszywać się `TITLE_ONLY` pod dowód, nie nadpisywać L1–L3 ani danych PORR | Source record + materialDepth + zakres praw + przypięta argumentacja, dwie strony tezy/kontrargumentu, test prompt-injection/cross-tenant; wyłącznie tytuł lub dozwolony fallback L1–L3 bez pozytywnego researchu = `CZĘŚCIOWY` |
| **FINAL-AS-BUILT** | Dokumentacyjny warunek formalnego zamknięcia C01 w ramach rozliczenia E1, planowany zgodnie z BSDC v1.3 §6.5 | `DO_POTWIERDZENIA` · kompletny i poparty dowodami dokument biznesowy i technologiczny, autoryzowana publikacja, odczyt opublikowanej wersji i pełnego SHA, link freeze i powiązanie z Kartą (§7.6) |

**OWNER_APPROVED — obowiązujący próg jakości / Business DoD (decyzja właściciela z 28.11.2026):** pięć wymiarów (konkluzja, argumentacja, kontekst PORR, język, prawidłowa niepewność), każdy oceniony przez uprawnionego recenzenta w skali 1–5: **minimum 4/5 w każdym wymiarze i zero błędów krytycznych**. Właściciel zatwierdził również pozytywne minimum FINAL-04/05/09/10 oraz **model wykonania jako jedno E1 z pięcioma taskami**. Full Autopilot wymaga osobnego `URUCHOM ETAP E1`; dopuszczenie płatnej próby oraz operacyjne granty/Source/CI/release wymagają odrębnych praw i zgód. Test porównawczy z wersją wyjściową na możliwie tych samych faktach i bazie referencyjnej; ewentualne dodatkowe płatne generacje dopiero po odrębnej zgodzie kosztowej. **Próg nie jest gwarancją identycznego raportu jak ChatGPT** — wymaga rzeczywistej recenzji.

### 7.4. Koszt, harmonogram i ograniczenia

- **Koszt implementacji:** zmiany w istniejącym repo bez nowych stałych zasobów; brak nowego modelu, osobnego workera, bazy i agenta. Brave M/P to płatne requesty zależnie od posiadanego planu; **profil bazowy do 12 logicznych kwerend (8 M + 4 P), profil rozszerzony do 23 (15 M + 8 P)** — faktyczny limit upstream calli/kosztu zostaje ustalony przez aktywną licencję i ownera. Brave Source ma osobny koszt/limit niż rezerwacja OpenAI w runnerze. Nie uruchamiać mechanizmu wielokrotnych płatnych prób w celu „dobicia” jakości; jedno kwalifikowane wywołanie LIVE przy odbiorze, dalsze tylko na właściwej zgodzie. Koszt API/source i limit wywołań określić przed LIVE na podstawie faktycznych cen i uprawnień.
- **Cel czasu:** 1 dzień prac technicznych, maksymalny cel organizacyjny 2 dni **po pełnej gotowości mandatów i danych**. Nie deklarować gwarantowanego terminu; realna kwalifikacja R3, niezależne dopuszczenia lub niedostępność źródła mogą ten cel wydłużyć.
- **Ścieżka:** aktywny [ARCH-DEV-RELEASE-OPT-20261121](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization.md) i najkrótsza dozwolona walidacja; nie używać pilotażowego checka GV-02 jako uniwersalnego R1/R2/R3.
- **Ryzyko wydania:** obecny `main` nie musi odpowiadać Live LKG SG2 Runtime. Pełna delta do wydania może zawierać chronione zmiany wykonane przez inne taski — zweryfikować osobno wymagany zestaw kontroli, a nie deklarować R3 dla całego release na podstawie wąskiego PR-u PI. Jeśli konieczne R4 dla wydania, dotyczy konkretnej kompozycji, nie rozszerza automatycznie klasy samego kalkulatora.
- **STOP:** nowy E1/grant/sekret/licencja, nieuprawniona projekcja snippet/full text, próba retencji poza prawem, zmiana aktywnego kontrolera, przekroczenie kosztu, niepewne dane/maturity, błędy lineage, brak LKG, rzeczywista kolizja pilota #1339 lub otwartego PR i innego release, brak dopuszczenia dokładnego SHA. Odrębne decyzje owner-only pozostają obowiązkowe. STOP dotyczy **wyłącznie zależnej operacji**, nie globalnie projektu.

### 7.5. Rejestr wykonania — część tej samej Karty, nie osobny plik

| ID | Status | Task/owner | Start/koniec | Dowody PR/SHA/CI/deploy/PHR | Braki / następny krok |
| --- | --- | --- | --- | --- | --- |
| E1 | `NOT_STARTED / NOT_AUTHORIZED` | SG2 / Insights Domain | — | — | Karta v0.4 przyjęta. Oczekuje odrębnego mandatu E1. |
| E1-T01 | NIE_ROZPOCZĘTY | kanon/Context | — | — | Normatywna adopcja, jeśli wymaga osobnego dopuszczenia |
| E1-T02 | NIE_ROZPOCZĘTY | Spot–Futures | — | — | Kwalifikacja serii/matury/routing |
| E1-T03 | NIE_ROZPOCZĘTY | Market/Procurement Search + Context + Composer | — | — | Source depth/licencja, dowody za i przeciw, jakość |
| E1-T04 | NIE_ROZPOCZĘTY | PDF + prywatny odczyt UI | — | — | 9 rozdziałów, aneksy, 3 kolumny i odbiór AWAITING_REVIEW przez właściwą sesję |
| E1-T05 | NIE_ROZPOCZĘTY | integracja i release | — | — | CI, ochrona #1339, autoryzowany paid LIVE, prywatny PDF, LKG i ocena 4/5 |

**Po E1:** rzeczywiste closeout z dowodami FINAL-*, PMOS/PHR. Jeżeli pełne DoD nie zostało spełnione, `CZĘŚCIOWY / ZABLOKOWANY` i wskazanie rzeczywistej blokady; nie ogłaszać SUCCESS na podstawie PR/CI/HTTP 200.

### 7.6. FINAL-AS-BUILT i historia cykli realizacji

**Plan formalnego closeoutu C01.** Po osobno zleconym E1 i rzeczywistej ocenie jego wyniku Codex działający w profilu SG2 przygotowuje `FINAL-AS-BUILT` we współpracy z Insights Domain jako właścicielem dokumentacji rozwiązania. Owner rozstrzyga odbiór biznesowy i ewentualny odbiór świadomie ograniczonego zakresu. Publikacja następuje przez właściwy routing Governance Source Layer, w ramach uprawnień obowiązujących dla closeoutu. To wynik dokumentacyjny rozliczenia E1 w ramach dotychczasowego modelu pięciu tasków.

- Dowody gromadź w §7.5 z właściwymi `taskId`, PR, SHA, CI, testami, wdrożeniem, wydatkami, dowodami FINAL-01–10 i referencjami PMOS/PHR. Zachowuj braki, rzeczywiste wyniki negatywne i decyzje o odroczeniu.
- Pierwszą odebraną wersję kumulatywnego AS-BUILT planuj jako v1.0 pod ścieżką `Canon/proposals/bsdc/SG2/BSDC-20261128-SG2-PI-ANALYTICAL-REPORT-V1-as-built.md`. Zgodnie z §6.5 kanonu opisz metrykę i bazę v0.4, biznesowy AS-IS i wynik, rzeczywiste scenariusze i miary, architekturę, kontrakty i dane, bezpieczeństwo oraz integracje, faktyczny release, eksploatację i LKG/rollback, wznowienie developmentu, dowody, ograniczenia i historię zmian. Wskaż jawnie elementy niewykonane, niezweryfikowane i niestosowalne.
- `FINAL-AS-BUILT = PASS` wymaga kontroli kompletności i zgodności z rzeczywistymi dowodami, autoryzowanej publikacji na `main`, ponownego odczytu pliku i jego pełnego SHA oraz zapisu daty, wersji i linku freeze w tym wierszu C01. Karta i AS-BUILT odsyłają do siebie, a AS-BUILT wskazuje właściwy kanon rozwiązania, jeśli został odrębnie opublikowany. Handoff dla Ownera zawiera oba stabilne odnośniki i otwarte kryteria. PMOS/PHR rozlicz zgodnie z profilem SG2 Development, zachowując istniejące migawki.
- Rozlicz osobno `BUSINESS_OUTCOME`, `AS_BUILT_STATUS` i formalny closeout. Pełny closeout wymaga rzeczywistych dowodów funkcjonalnych w uzgodnionym zakresie, `FINAL-AS-BUILT = PASS`, powiązania z freeze i wymaganych zapisów profilowych. Przy świadomie ograniczonym odbiorze zapisz decyzję i niespełnione pierwotne kryteria. Blokada publikacji AS-BUILT pozostawia formalny closeout otwarty i zachowuje ewentualny potwierdzony odbiór biznesowy. `PERSISTENCE_BLOCKED` wymaga wskazania konkretnej przyczyny, zachowania materiału i podania następnej czynności.

| Cykl / status | Cel i baza | Zatwierdzona rewizja planu | BUSINESS_OUTCOME / formalny closeout | AS-BUILT wersja, data i freeze | Odroczone ID / następny krok |
| --- | --- | --- | --- | --- | --- |
| C01 / `PLANNED` | Pierwsza realizacja raportu v1.0 na SG2 Development w E1 | [zamrożona Karta v0.4](https://github.com/profitia/SG-dev/blob/682a2fb1eee6553850bab9da0253cd7f758452ec/Canon/proposals/bsdc/SG2/BSDC-20261128-SG2-PI-ANALYTICAL-REPORT-V1.md) · `OWNER_APPROVED` | `NOT_STARTED` · brak odbioru / `NOT_STARTED` | `PLANNED` · brak wersji opublikowanej, daty i freeze | Brak odroczonych ID. Osobna dyspozycja `URUCHOM ETAP E1` po kontrolowanej publikacji Karty. |

Pierwszy zweryfikowany freeze stanie się punktem odniesienia dla ewentualnej dalszej ewolucji. Kolejne cykle zapisuj w tej samej Karcie z celem delty, decyzją, zakresem odbioru i odrębnym mandatem. Utrzymuj jeden kumulatywny AS-BUILT i zachowuj wcześniejsze freeze pod pełnymi SHA. Zachowuj istniejące ID i DoD, rozpatrując wyłącznie kryteria A–F, na które wpływa zmiana. Zmiany po freeze wiąż z właściwymi ID w Karcie. Zmiana zaakceptowanego celu, zakresu lub DoD wymaga decyzji Ownera dotyczącej delty.

### 7.7. Live Check & Correction

| Zakres / środowisko | LCC_STATUS / data | Właściciel eksploatacji | Podstawa przekazania / BUSINESS_OUTCOME / formalny closeout | Baseline / otwarte kryteria |
| --- | --- | --- | --- | --- |
| Planowany raport v1.0, SG2 Development | `NOT_STARTED` / — | Planowany SG2 / Insights Domain, do potwierdzenia przy przekazaniu | Brak przekazania do użytkowania. Odbiór i formalny closeout: `NOT_STARTED`. | Brak zweryfikowanego baseline eksploatacyjnego. FINAL-01–10 i FINAL-AS-BUILT otwarte. |

Uzupełnij datę, właściciela, faktycznie przekazany zakres, środowisko i zweryfikowany baseline w istniejącym handoffie. Jeśli Owner dopuszcza użytkowanie przed pełnym odbiorem, zapisz jego decyzję i otwarte kryteria. Od przekazania zakresu obserwacje otrzymują trwałe identyfikatory w poniższym rejestrze. Regresje wiąż z autoryzowaną korektą i wynikiem ponownej weryfikacji, luki DoD z pierwotnymi FINAL i taskami, zależności z właściwym ownerem, a rozszerzenia z decyzją o delcie. LCC może działać po formalnym zamknięciu cyklu. Korekty wymagają właściwego mandatu.

#### Rejestr obserwacji LCC

**Brak wpisów.**

| ID / cykl | Data i źródło | Obserwacja, zakres i wpływ biznesowy | Klasyfikacja / właściciel | Dowód / status | Decyzja, mandat, powiązane ID i następny krok / wynik |
| --- | --- | --- | --- | --- | --- |

### 7.8. Delta v0.6 — Outcome-First Development w C01

**DEC-06 · `OWNER_APPROVED` · 02.12.2026.** Najpierw wypracować i ocenić rzeczywisty raport w warunkach eksperymentalnych. Po ocenie wewnętrznej, feedbacku PORR i zapisanym Solution Freeze wdrożyć zatwierdzone rozwiązanie w SpendGuru. Przyjęta delta zmienia na przyszłość kolejność realizacji z DEC-05. Zachowuje zatwierdzoną specyfikację §3, progi DEC-01–03 i końcowy Business DoD §7.3. Rozszerzenie jednej próby na kontrolowaną serię dla badań jest objęte warunkową decyzją DEC-04 w §9.

| Kolejność biznesowa v0.6 | ID wykonawcze BSDC | Wynik i mandat |
| --- | --- | --- |
| **E1 — Analytical Research & Product Validation** | **C01 / E2** | `CLIENT SAMPLE READY` po recenzji i dopuszczeniu próbki. Wersjonowane iteracje stanowią podstawę późniejszego `SOLUTION FREEZE` po feedbacku PORR i decyzji Ownera. `NOT_STARTED / AUTHORIZED_AFTER_PUBLICATION`. |
| **E2 — Implementation & Automation** | **C01 / E3** | Zautomatyzowana funkcjonalność na SG2 Development wraz z dowodami FINAL-01–10 i formalnym closeoutem C01. `NOT_STARTED / NOT_AUTHORIZED`. Zależność od zaakceptowanego Solution Freeze i odrębnego mandatu. |

Nazwy biznesowe opisują kolejność w v0.6. ID wykonawcze używają kolejnych wolnych numerów zgodnie z BSDC §6.6. Bazowy etap E1 i jego znaczenie pozostają czytelne w §§7.1–7.7. W poleceniach startu, rejestrze i dowodach używać ID wykonawczego wraz z zaakceptowaną rewizją. C01 jest pierwszym planowanym cyklem.

#### 7.8.1. E1 biznesowe — Analytical Research & Product Validation · C01/E2

**Prowadzący:** SG2 / Insights Domain. **Środowisko:** dedykowana, trwała przestrzeń w istniejącym SG2 Development. Autoryzowany wykonawca dobiera uprawnionych ownerów źródeł i połączeń według faktycznie użytych zależności. Raport testowy pozostaje prywatny. Jednostką iteracji jest zamrożony pakiet wejść, wersja metod i instrukcji oraz schemat raportu z metadanymi. Można je zmieniać i porównywać lokalnie w izolacji. Żadne z tych wejść nie wymaga zmiany wspólnego runtime, integracji, wdrożenia ani osobnej aplikacji.

| ID / status | Działanie i odpowiedzialność | Zależność | DoD i dowód |
| --- | --- | --- | --- |
| E2-T01 · `NOT_STARTED` | Insights Domain z ownerami źródeł. Przejrzeć autoryzowane rodziny z §3, zakwalifikować źródła i kontekst PORR oraz prowadzić historię rzeczywiście testowanych zapytań M/P. | Akceptacja delty, mandat C01/E2, zakwalifikowana przestrzeń i istniejące uprawnienia. | Snapshot T0, realne wejścia dla FINAL-04/05/09/10, użyte i odrzucone rodziny i ustalenia z uzasadnieniem. Dla użytych obserwacji zapisać pochodzenie, datę, prawa, głębokość i przypięty ref. Dokładne wersje zapytań i wpływ na raport prowadzić w Query Evolution Register (§7.8.1.1). |
| E2-T02 · `NOT_STARTED` | Insights Domain i właściciel danych. Ocenić zgodność metryk i obliczyć poza modelem spot/front, rozpoznać contango/backwardation, sprawdzić wrażliwość i warunki net convenience yield. | Może trwać równolegle z akwizycją E2-T01. Wynik wymaga zakwalifikowanej pary. | `REF-01–08` oraz granica 13/14 dni, wynik dla realnej pary i trzy poziomy interpretacji. Przypiąć do iteracji wersję metod, parametry i wyniki, w tym kontrakt, timestampy, bazę, walutę, jednostki, roll/maturity i stopę z konwencją. `N/A` dla yield przy niezgodnym finansowaniu lub brakującej maturze, zgodnie z §3.4. |
| E2-T03 · `NOT_STARTED` | Insights Domain. Ponownie użyć projekcji dowodów, reguł redakcyjnych i istniejącej ścieżki OpenAI. Złożyć prywatny PDF z dziewięcioma rozdziałami, kalkulacjami, aneksami A–D i odnośnikami. Zamrozić każdą iterację wraz z faktycznym wynikiem. | Do płatnej próby E2-T01 i E2-T02, kwalifikacja wszystkich wejść i zatwierdzone DEC-04. Skład i kontrolę determinizmu można przygotować lokalnie po starcie etapu. | Manifest iteracji zgodny z §7.8.1.1, ślad kwalifikacji, uprawniona projekcja wejścia, oryginalny wynik i PDF lub dopuszczone referencje, hashe i koszty. Każde twierdzenie i wyliczenie można powiązać z dokładnym źródłem. W rejestrze zachować także próby negatywne i przerwane. |
| E2-T04 · `NOT_STARTED` | Owner, ChatGPT i Insights Domain. Ocenić wynik, przypiąć zwięzłe wnioski do iteracji i aktualizować Best Known Configuration. Po zgodzie Ownera uprawniona osoba udostępnia dokładną wersję PORR i zbiera feedback. Dalsze próby według wartości i limitów DEC-04. | Gotowy prywatny PDF E2-T03. Przekazanie zależy od recenzji, licencji, kontekstu i autoryzacji odbiorcy oraz operatora. | `CLIENT SAMPLE READY` po `SAMPLE_ACCEPTED` i `SHARE_READY` dla dokładnego PDF (§7.8.1.2). Feedback dokumentuje uwagi o decyzji hedge, treści i użyteczności oraz kolejne hipotezy. |
| E2-T05 · `NOT_STARTED` | Insights Domain porównuje wyniki i przedstawia konfigurację z uwzględnionym feedbackiem PORR. Owner rozstrzyga `SOLUTION FREEZE`. | E2-T04, rozliczone iteracje i uwzględniony feedback PORR. | Kompletny pakiet wskazany w §7.8.1.2, dokładna wersja i hashe, decyzja Ownera, koszty oraz odroczenia w Karcie i chronione dowody PMOS/PHR. Przy braku feedbacku lub decyzji pozostawić warunek otwarty. Rozliczyć etap i zatrzymać wykonanie. |

W eksperymencie T0 to ustalona i zapisana przed kwalifikacją granica wiedzy w UTC. Jej zmiana tworzy nową wersję snapshotu. Oddzielić datę publikacji/dostępności od chwili odczytu. W zautomatyzowanej ścieżce zastosować serwerowy `job.command.asOf` zgodnie z §3.7. W E2-T03 eksport do modelu obejmuje wyłącznie dowody/pochodne i kontekst faktycznie objęte prawem do przetwarzania. Dane klienta, surowe pakiety i sekrety mają pozostać w dopuszczonym obiegu. Do Karty i dowodów ogólnych trafiają referencje oraz znaczniki integralności, stosownie do polityki danych.

##### 7.8.1.1. Experimental Registry, Query Evolution Register i Experimental Freeze

Owner przyjął zasadę **Minimum Viable Experimentation** dla planowanego etapu. Każda iteracja sprawdza zapisaną hipotezę. Przed próbą określić oczekiwany pożytek dla analizy lub decyzji kupca oraz koszt i czas. Wykorzystać istniejące komponenty i autoryzowane API oraz raz zapisane, nadal stosowalne wejścia i dowody. Kolejna próba ma wynikać z wniosków wskazanej wcześniejszej iteracji. Gdy spodziewany efekt nie uzasadnia kosztu lub ryzyka dla terminu, poprzestać na najlepszym potwierdzonym wyniku lub rozliczyć brak kwalifikującej się próbki.

**Experimental Registry.** W dedykowanej przestrzeni projektu rejestr tworzą wersjonowane manifesty JSON i przypięte artefakty w istniejącym, chronionym obiegu. Wystarczą pliki w tej przestrzeni i trwałe referencje w istniejącym obiegu dowodowym. Użyć w miarę możliwości automatycznego eksportu metadanych z istniejących pakietów, receiptów i logów. Ręcznie wystarczy zapisać hipotezę, istotną deltę, oceny i krótkie wnioski. Powtarzalne treści wskazywać przez referencje i hashe. Jeden manifest na iterację obejmuje:

| Obszar | Zapis |
| --- | --- |
| Tożsamość i porównanie | Unikalny Experiment ID (np. `C01-E2-X001`), Parent Experiment ID (`null` dla pierwszej iteracji), identyfikator konfiguracji bazowej, cel, hipoteza i dokładna delta konfiguracji. |
| Źródła i research | Rodziny źródeł, instrumenty, zakresy, dane i daty, T0 i czas odczytu. Dokładne zapytania Brave, wersje, słowa kluczowe, parametry i filtry. Artykuły, wyniki researchu, użyte i odrzucone ustalenia z krótkim uzasadnieniem i dopuszczonymi referencjami. |
| Kontekst i obliczenia | Wersja wiedzy kategorii i kontekstu kupca. Wersja metod, parametry, kwalifikacja, wyniki obliczeń i odniesienia do testów. |
| Wejście i wynik modelu | Dokładna wersja Composera, instrukcji, modelu i konfiguracji generacji. Faktycznie wysłany pakiet, oryginalny wynik i wygenerowany raport. Zachować artefakty z hashami lub przypiąć uprawnione, odtwarzalne referencje do ich dokładnych wersji. |
| Zużycie i czas | Faktyczne wywołania, tokeny, koszt i czas. Przy brakującym receipcie zaznaczyć co jest nieznane, kiedy zostanie uzgodnione i jaką kwotę nadal uwzględnia limit. |
| Wynik i nauka | Status i wynik oceny technicznej, analitycznej i biznesowej, wnioski, wykryte błędy oraz hipotezy na kolejne iteracje. Zapisać też wynik negatywny, przerwanie lub zatrzymanie przed generacją. Wskazać powód braku pól lub oceny. |

**Experimental Freeze.** Przypiąć rzeczywistą konfigurację i wejścia do ID przed próbą. Po zakończeniu zamknąć niezmienny snapshot manifestu i dostępnych artefaktów w istniejącym wersjonowanym obiegu. Zapisać wersje i hashe, a późniejsze oceny lub korekty udokumentować wersjonowanym dopiskiem wskazującym ten snapshot albo nową iteracją, odpowiednio do zakresu zmiany. Oryginał zachowuje wartość dowodową. Odtworzenie dotyczy zamrożonej konfiguracji i wejść w granicach licencji, retencji, separacji organizacji, dostępności wersji modelu i jego zachowania. Jeśli prawo pozwala zachować jedynie identyfikator, metadane lub bezpieczny hash, wpisać to ograniczenie odtwarzalności. W Karcie i PHR umieszczać tylko referencje i metadane dopuszczone do danego odbiorcy.

**Query Evolution Register.** Prowadzić jedną krótką wersjonowaną listę Market i Procurement Research. Każde zapytanie ma trwały identyfikator (np. M04, P06) i osobną wersję dla zmiany treści lub parametrów. Przy wersji zapisać poprzednią wersję, dokładną treść, słowa, parametry i filtry, powód zmiany, identyfikatory iteracji, koszt oraz faktyczną wartość analityczną ze wskazaniem tezy, kontrargumentu lub decyzji w PDF. Wynik zerowy, odrzucony lub jeszcze nieoceniony zapisać z powodem. Zachować identyfikatory §3.5–3.6 i wykorzystywać ważne wyniki wcześniejszych badań. O kolejnych wywołaniach rozstrzyga istotna luka lub hipoteza.

**Best Known Configuration.** Utrzymywać jeden wersjonowany wskaźnik na najlepszą potwierdzoną iterację z krótkim uzasadnieniem na podstawie ocen, jakości dowodów, przydatności dla kupca i kosztu. Do kolejnej próby można wybrać dowolnego wcześniejszego rodzica. Jeśli prawa i aktualność danych na to pozwalają, zachować ten sam snapshot/T0 oraz ograniczyć liczbę zmienianych ustawień. Jeśli zmiana danych lub wielu ustawień była konieczna, odnotować wpływ na porównanie i zakres wniosków.

**X001 · 02.12.2026 · pierwszy wykonany i zamrożony eksperyment Analytical Composer.** Parent Experiment ID `null`. T0 16:01 CET (15:01 UTC), SG2 Development, tryb `INTERNAL EXPERIMENTAL / PARTIAL / NOT FOR CLIENT DISTRIBUTION`.

| TECHNOLOGICAL EXECUTION | EXPERIMENT X001 | BUSINESS ACCEPTANCE | CLIENT SAMPLE READY | SOLUTION FREEZE |
| --- | --- | --- | --- | --- |
| `COMPLETED` | `EXECUTED / NEGATIVE BUSINESS EVALUATION` | `NOT ACCEPTED` | `NOT ACHIEVED` | `NOT ACHIEVED` |

Owner nie zaakceptował raportu merytorycznie ze względu na niewystarczającą wartość analityczną i wsparcie decyzji zakupowej. ChatGPT ocenił próbę recenzencko na 2,6/10. Zachowana odrębna samoocena techniczno-redakcyjna Codexa to 3,8/5. X001 jest bazą porównawczą do wspólnej recenzji. Najlepsza potwierdzona konfiguracja analityczna pozostaje nieustalona.

[Pełna treść PDF jako tekst w prywatnym PHR](https://github.com/profitia/project-history-repository/blob/657500465e1434af0c8320878b41fc913dae27e5/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X001-evaluation-freeze/X001-report-full-text.txt), SHA-256 `069ecf118aeaccf0b3f251c06b2c9e69842093b695b68072734ab9b8c744e886`. [Oryginalny PDF](https://github.com/profitia/project-history-repository/blob/657500465e1434af0c8320878b41fc913dae27e5/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X001-evaluation-freeze/original/X001-Oil-Asphalt-Market-Outlook.pdf), SHA-256 `75538005cf51a47551df1132aace027ba348319ccbf503df5d4fe17cc7f1ea37`. [Audyt procesu, pełne oceny i ślady źródeł](https://github.com/profitia/project-history-repository/blob/657500465e1434af0c8320878b41fc913dae27e5/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X001-evaluation-freeze/X001-Analytical-Process-and-Source-Intelligence-Review.md) · [Manifest wykonania](https://github.com/profitia/project-history-repository/blob/657500465e1434af0c8320878b41fc913dae27e5/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X001-evaluation-freeze/original/X001-manifest.json) · [Odciski zamrożenia](https://github.com/profitia/project-history-repository/blob/657500465e1434af0c8320878b41fc913dae27e5/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X001-evaluation-freeze/SHA256SUMS).

###### Znormalizowane wpisy eksperymentów

Oceny techniczne i biznesowe zachowują własne źródła i skale. Brak odrębnej zapisanej oceny pozostaje jawny. Czasy dotyczą wykonania w ścieżce wskazanej w dowodzie. Koszty generacji są szacunkami, a rezerwacje pozostają zapisane oddzielnie. Wspólna konfiguracja wykonawcza X001–X004 to gpt-6.1-sol, reasoning HIGH, Responses API store:false, jeden licznik i jedna dopuszczona próba, bez automatycznych ponowień.

**X001 · Parent: brak**

- **Cel i hipoteza.** Zweryfikować prywatną ścieżkę od licznika i Composera do pierwszego PDF. Próba częściowa miała pokazać, czy już zweryfikowane wejście wystarcza do wstępnej recenzji analitycznej.
- **Delta, źródła, prompt i L1–L5.** Pierwsza baza. Dane EIA, trzy punkty prognozy, niezależny materiał GDDKiA. Cztery zapytania Brave nie zasiliły wejścia treścią. L1 powiązane z instrukcjami i listą sekcji, bez rozwiniętego L2. L3 trzy pola. L4 wąski materiał zamówieniowy, L5 ograniczona historia i prognoza, bez zakwalifikowanego spreadu. Dokładne żądanie i konteksty w audycie.
- **Wynik i oceny.** Technicznie wykonany, 4 strony, dziewięć rozdziałów i cztery aneksy. Owner nie zaakceptował merytorycznie. ChatGPT 2,6/10. Odrębna ocena Codexa 3,8/5.
- **Zużycie.** 2 586 wejście, 7 474 wyjście, w tym 2 921 reasoning. Licznik 2,746 s, Composer 133,146 s. 0,079912 USD według taryfy i 0,081205 USD według Source, rezerwacje 0,35 USD oraz Brave 0,02 USD według taryfy. Koszt fakturowy jednostkowy nieustalony.
- **Luki i następny krok.** Zbyt uboga projekcja, selekcja Brave po adresie, słabe wsparcie decyzji. Następna iteracja rozszerza dane, treść researchu oraz L2 i L3. [Zamrożony audyt, prompt, PDF i źródła](https://github.com/profitia/project-history-repository/blob/657500465e1434af0c8320878b41fc913dae27e5/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X001-evaluation-freeze/X001-Analytical-Process-and-Source-Intelligence-Review.md).

**X002 · Parent X001**

- **Cel i hipoteza.** Ustalić wpływ bogatszych danych i kontekstów na wartość narracji. Wykorzystano przygotowany materiał i podjęto kontrolowaną próbę.
- **Delta, źródła, prompt i L1–L5.** Research M/P i treści wydawców, EIA, OPEC+, Forecast Core z weryfikacją, pełne ścieżki EIA i prognozy instytucjonalne, Market Data, dowody rynku asfaltu. L1 instrukcje syntezy i wykorzystania liczb w prozie, L2 wiedza rafineryjno-logistyczna, L3 rozwinięty kontekst kupca, L4 fakty branżowe, L5 rozszerzona projekcja i wykresy. T0 i wiele elementów zmieniło się jednocześnie.
- **Wynik i oceny.** Licznik wykonany. Composer UNVERIFIED, oryginału nie odzyskano. Siedem stron dowodów bez narracji. Owner przyjął checkpoint i materiał badawczy. ChatGPT zweryfikował manifest, dowód Source i hash PDF. Oceny narracji Ownera, ChatGPT i Codexa nie były możliwe, rozliczenie techniczne w PHR.
- **Zużycie.** 12 598 wejście z licznika, 1,635 s. Composer zamknięty po 301,222 s, brak usage przypisanego do odpowiedzi. Rezerwacje 0,35 USD zachowane. Późniejsze uzgodnienie agregatu projektu zachowano przy X003. Koszt fakturowy jednostkowy nieustalony.
- **Luki i następny krok.** Ograniczenie transportowe, brak FINAL-04 i brak raportu do recenzji. Zbadać transport bezkosztowo, zachować X002 i użyć tego materiału w następnej osobnej próbie. [Zamrożony checkpoint, materiały i rozliczenia](https://github.com/profitia/project-history-repository/blob/2dee41854589d09cde4ec51d0112ae6a48da92af/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X002-execution/X002-EXECUTION-CHECKPOINT.md).

**X003 · Parent X002**

- **Cel i hipoteza.** Zweryfikować, czy skorygowany i przetestowany transport zwróci pełną narrację przy zachowaniu bogatego materiału X002. Celowana kwalifikacja spot–futures i SOFR.
- **Delta, źródła, prompt i L1–L5.** Zachowano bazę X002 i model. Odświeżono L5, dołączono deterministyczny ORLEN Asfalt, kwalifikację rynku i finansowania oraz lokalne obliczenia. L1 uwzględnia ograniczenia i interpretację konkurencyjnych sygnałów. Zachowano L2 kategorię, L3 kupca, L4 materiał branżowy. Dokładne wejście i schemat przypięto w dowodach.
- **Wynik i oceny.** Wykonany prywatny Composer i PDF. FINAL-04 OPEN. Owner potwierdził postęp i wskazał braki wartości zakupowej, języka i gramatyki. ChatGPT 6,2/10. Samoocena Codexa 7,6/10 pozostaje osobnym zapisem.
- **Zużycie.** 13 705 wejście, 9 369 wyjście, w tym 4 142 reasoning. Licznik 1,243 s, Composer 191,120 s w Source. 0,121100 USD według taryfy i 0,127953 USD według Source. Rezerwacje 0,35 USD. Koszt fakturowy jednostkowy nieustalony.
- **Luki i następny krok.** Słaby dominujący wniosek, technokratyczny język, ograniczona warstwa zdarzeń i brak kwalifikowanej pary lub finansowania do matury. Rozwinąć politykę redakcyjną L1 i ponownie porównać z pełnym feedbackiem klienta. [Zamrożony checkpoint, obliczenia, ocena i dowody](https://github.com/profitia/project-history-repository/blob/7d320a25516f9f84d0f44d23847c953c7816866e/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X003-execution/X003-EXECUTION-CHECKPOINT.md).

**X004 · Parent X003**

- **Cel i hipoteza.** Sprawdzić wpływ lepszego wnioskowania zakupowego i naturalnej polszczyzny przy zachowaniu bogatych danych.
- **Delta, źródła, prompt i L1–L5.** L1 Human Analyst Editorial Policy v1, rozdzielenie trzech ocen zaufania i horyzontów. Zachowano L2, L3 i pełne uwagi PORR, L4 rynek asfaltu. L5 wzbogacono o datowane Goldman Sachs, kwartalne TE, przepływy EIA i USD/PLN. Zachowano modele, EIA, ORLEN i sprawdzono wskazane dwie pary spot–front oraz finansowanie. Dokładne delty promptu i kontekstów zapisano przy oryginale.
- **Wynik i oceny.** Prywatny PDF, 14 stron i oryginalna odpowiedź. Owner potwierdził dalszy postęp i wskazał braki Market Intelligence. ChatGPT ustalił brak komentarzy TE, brak danych CFTC poza kalendarzem, brak ICE i brak sentymentu CFD. Samoocena Codexa jest opisowa z macierzą oczekiwań. Brak odrębnej punktacji niezależnej w dowodach i brak odbioru biznesowego.
- **Zużycie.** 14 380 wejście, 7 036 wyjście, w tym 2 588 reasoning. Licznik 1,684 s, Composer 127,192 s w Source. 0,099120 USD według taryfy i 0,106310 USD według Source. Rezerwacje 0,35 USD. Koszt fakturowy jednostkowy nieustalony. Cztery z czterech prób, 8,52 USD konserwatywnie pozostaje w limicie.
- **Luki i następny krok.** FINAL-04 OPEN. Kierunkowa analiza zabezpieczenia ceny uzupełniona o styczeń i kwiecień, wciąż wymaga pozycjonowania i pogłębionych komentarzy. Próba X005 przygotowuje te dane. [Zamrożony checkpoint, manifest, delty, PDF i ocena](https://github.com/profitia/project-history-repository/blob/9fd48cb7505c4b7a77888d33d214323852b95349/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X004-execution/X004-EXECUTION-CHECKPOINT.md).

**X005 · Parent X004 · przygotowanie**

- **Cel i hipoteza.** Sprawdzić, czy prognozy i komentarze TE oraz pozycjonowanie uczestników rynku umożliwią lepszą interpretację ryzyka odroczenia zabezpieczenia.
- **Delta, źródła, prompt i L1–L5.** Dodatek L1 do syntezy i L5 z komentarzami TE i 60 obserwacjami NYMEX WTI, połączonymi po dacie z ceną spot EIA. Reuse positioning-observations i cftcWtiPair() w lokalnym replay. L2–L4 i pozostałe wejście X004 stanowią bazę. ICE Brent odnaleziono, ale nie potwierdzono praw do pochodnych dla tego zastosowania. IG jest obserwacją referencyjną bez potwierdzonego czasu i mianownika wyłącznie CFD. Te dwie luki pozostają jawne.
- **Wynik, oceny i zużycie.** RESEARCH_PREPARED_PARTIAL. Materiał do recenzji, bez T0 przyszłej generacji, pełnego żądania i raportu. Codex zweryfikował dane i obliczenia. Oceny Ownera i ChatGPT dla X005 oczekują. [Oryginalny odczyt CFTC i daty publikacji lub harmonogramu](https://github.com/profitia/project-history-repository/blob/d59a2a8d584115bb198e908d1dc7b4148f1800a9/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X005-preparation/CFTC-SOURCE-REPRODUCTION.md). 0 USD, 0 nowych wywołań płatnych, 0 tokenów użycia i 0 rezerwacji. Konfiguracja przyszłej generacji dziedziczy X004 i wymaga sprawdzenia aktualności, praw oraz limitu. Brak autoryzacji piątej generacji. [Dowody, CSV, wykres i delta wejścia](https://github.com/profitia/project-history-repository/blob/6a259fc3c5e72cc8c2181fd91c41c5f10717e6ba/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X005-preparation/X005-RESEARCH-CHECKPOINT.md).

**X005 · Parent X004 · wynik wykonania**

- **Decyzja Ownera i konfiguracja.** Owner przyjął przygotowanie i publikację dotychczasowych uzupełnień Karty. DEC-04 obejmuje jedną dodatkową, piątą kontrolowaną generację X005 w dotychczasowym limicie 10 USD, z zachowaniem wcześniejszych prób, rezerwacji i dowodów. T0 02.12.2026 22:19:41 CET. gpt-6.1-sol, reasoning HIGH, store:false. Jedno wywołanie licznika i jedna generacja, bez retry.
- **Rzeczywista delta.** Tezy TE i CFTC weszły do oryginalnej narracji. Zachowano wszystkie ścieżki EIA i Forecast Core, zminimalizowany kontekst PORR i tabelę ORLEN. W raporcie zestawiono 60 obserwacji WTI spot i CFTC z odrębnymi datami obserwacji i publikacji. Pary spot–front, settlement i finansowanie do matury pozostają niezakwalifikowane. ICE i CFD pominięto przy decyzji.
- **Wynik i oceny.** EXECUTED INTERNAL EXPERIMENTAL / PARTIAL / NOT FOR CLIENT DISTRIBUTION. PDF 14 stron, dziewięć rozdziałów i cztery aneksy, SHA-256 `9a1773ee96a66638c576184bac37c9ead72b040a9f6eb7a521c9c0662e6abc65`. Sześć pustych pól briefu modelu. Skład pierwszej strony wykorzystuje oryginalne tezy modelu o pilnej i elastycznej partii, kontrargumencie i zaufaniu. Zachowano oryginał. Ocena Codexa: lepiej uzasadnione ryzyko odroczenia i pierwszy przegląd 4 grudnia po zaplanowanej CFTC. Odrębne oceny ChatGPT i Ownera oczekują. X004 pozostaje Best Known Configuration.
- **Czas, tokeny i koszt.** 11 305 tokenów wejścia i 7 372 wyjścia, w tym 3 402 reasoning. Licznik 1,674 s, Composer 126,361 s. 0,101983 USD szacunku wg Source. Rezerwacje 0,35 USD. Jednostkowy koszt fakturowy nieuzgodniony. 5/5 prób, 8,17 USD dostępne konserwatywnie. [Wynik, manifest, porównanie i dowody](https://github.com/profitia/project-history-repository/blob/a385a4b941be861f6f603fa6f34f9fdc90dbfdc6/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X005-execution/X005-EXECUTION-CHECKPOINT.md).

**X005 · recenzja niezależna · 03.12.2026.** ChatGPT **7,2/10**. Konkluzja zakupowa 4/5, argumentacja 3/5, kontekst PORR 4/5, język i narracja 3/5, interpretacja niepewności 4/5. Postęp merytoryczny poniżej progu biznesowego. Zachowano odrębną samoocenę Codexa i oczekującą ocenę Ownera. PDF, odpowiedź OpenAI, wejście, konfiguracja, korekty składu i historyczny manifest pozostają przypięte wcześniejszymi odciskami. [Ocena ChatGPT i odciski](https://github.com/profitia/project-history-repository/blob/58a76cd1566187290e9a2baba8280979ffac456e/reports/2026/12/03/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X006-preparation/X005-EVALUATION-FREEZE.json).

**X006 · Parent X005 · przygotowanie bezkosztowe.** PREPARED_OFFLINE. Hipoteza dotyczy metodologii syntezy i języka przy zachowaniu modelu, zakwalifikowanych źródeł i kontekstu kupca. Osiem kroków prowadzi od kwalifikacji dowodów do kontroli narracji. Trzy scenariusze zawierają mechanizm, dowód, kontrargument, uzasadnioną ocenę jakościową, skutek zakupowy i warunek rewizji. Decyzję ocenia się teraz, w styczniu, przed sezonem i później w roku. Dwa koszty błędu i ryzyko utraty wykonalności pokazuje przykład PLN/t bez danych klienta. Kandydat L1 v2 i kontrakt stosują jedno kompletne źródło pierwszej strony. 33/33 testów offline oraz 11/11 zachowanych testów kalkulatora. Porównano projektowo pojedynczą generację i wariant wieloetapowy. Przygotowanie bez T0, nowych rezerwacji i bez wywołań. [Metoda, delty, testy i kwalifikacja](https://github.com/profitia/project-history-repository/blob/58a76cd1566187290e9a2baba8280979ffac456e/reports/2026/12/03/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X006-preparation/X006-PREPARATION-CHECKPOINT.md).

**X006 · Parent X005 · wynik wykonania · 03.12.2026.**

- **Decyzja i hipoteza.** Owner dopuścił jedną dodatkową, szóstą generację w limicie 10 USD DEC-04, przy zachowaniu historii i zakazie retry. T0 06:20:42 CET. Próba testowała metodę syntezy i język przy porównywalnej bazie, utrzymując gpt-6.1-sol, reasoning HIGH, store:false, 15 000 tokenów wejścia i 16 000 wyjścia.
- **Delta i dowody.** Human Analyst v2 jako L1, nowy ścisły kontrakt, trzy scenariusze i cztery horyzonty. L2–L4 oraz 31 dowodów X005 pozostają porównywalne. Ponowne odczyty EIA spot, CFTC, ORLEN i SOFR potwierdziły wartości bazowe. Dodano jawnie hipotetyczny przykład PLN/t. Uzupełniony wzorzec służył strukturze i metodzie.
- **Wynik techniczny i biznesowy.** EXECUTED_RESPONSE_INCOMPLETE. HTTP 200, odpowiedź OpenAI zatrzymana przez limit wyjścia. Pełny kontrakt FAIL. Oryginał zachowany, a PDF do recenzji zawiera odzyskane 12/12 pól briefu, wszystkie trzy scenariusze i cztery horyzonty oraz 6/8 pełnych sekcji rozwinięcia. Rozwinięcie decyzji zakupowej i monitoring pozostają niekompletne. Ocena Codexa 7,8/10 dotyczy fragmentów. Oceny ChatGPT i Ownera oczekują. X004 pozostaje Best Known Configuration.
- **Czas, tokeny i koszt.** 12 848 wejściowych, 16 000 wyjściowych, w tym 5 178 reasoning. Licznik 2,185 s, Composer 270,746 s. Szacunek 0,192120 USD z użycia według formuły budżetowej Source. Faktura i koszt licznika nieuzgodnione. Użycie potwierdzone z oryginału, zapis Source pozostaje RESPONSE_USAGE_PENDING przy braku identyfikatora żądania dostawcy. Rezerwacje 0,35 USD zachowane. 6/6 prób i 7,82 USD dostępne konserwatywnie. FINAL-04 oraz natywne 7D OPEN.
- **Wniosek.** Następna kwalifikacja metodologii powinna ograniczyć powielanie treści i potwierdzić ekonomię wyjścia przed kolejnym mandatem. [Wynik, manifest, porównanie i dowody](https://github.com/profitia/project-history-repository/blob/ee56ea59ccd1752c0ace4828024009948f479605/reports/2026/12/03/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X006-execution/X006-EXECUTION-CHECKPOINT.md).

**HUMAN ANALYST REFERENCE REPORT.** „Rynek ropy i asfaltu drogowego. 2. iteracja”, wydanie 02.12.2026, stan wiedzy 19:14 CET. Dokładne wydanie DOCX przekazane przez Ownera zachowano w prywatnym katalogu C01/E2. SHA-256 `2a5b0bc622b2a0eaafdcd360952e687342bf98c152d98f5a555612da89b0f4b3`. Wzorzec pokazuje, jak oddzielić pilną partię od odległej, powiązać fakty rynkowe z ceną dostarczoną i przypisać każdemu przeglądowi warunek zmiany stanowiska. Dane wzorca pochodzą z X002/X003. Odrębne odniesienie redakcyjno-analityczne ChatGPT pozostaje poza numeracją prób Composera, bez odbioru klienta i Solution Freeze. Raport PORR z 19 listopada zachowuje własną identyfikację benchmarku. [Metryka PHR i porównanie redakcyjne](https://github.com/profitia/project-history-repository/blob/b0d1ad3f3a165ac1c5eb16e763f6a1ee057c0b31/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X005-preparation/HUMAN-ANALYST-REFERENCE-REVIEW.md).

**HUMAN ANALYST REFERENCE REPORT · uzupełnione wydanie.** Dokładny DOCX „20261202_Rynek_ropy_i_asfaltu_drogowego_uzupelniony.docx”, stan wiedzy 02.12.2026, aktualizacja wieczorna, SHA-256 `fb153eeeff12cd9a83a116f55fc0d8760d910065d41e9069be0fb4a74c075456`. Zdalny odczyt potwierdził obie wersje pod odrębnymi referencjami. Uzupełniony wzorzec służy analizie hierarchii, mechanizmów, scenariuszy, przejść, kosztów i warunków rewizji. Historyczne liczby i rekomendacje wymagają aktualnej kwalifikacji. [Metryka i porównanie](https://github.com/profitia/project-history-repository/blob/58a76cd1566187290e9a2baba8280979ffac456e/reports/2026/12/03/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X006-preparation/HUMAN-ANALYST-REFERENCE-EXPANDED-REVIEW.md).

**Best Known Configuration · 02.12.2026.** Eksperymentalna baza X004. Potwierdzone wykonanie, bogate dane własne i lepsze wsparcie decyzji oraz redakcja w ocenie wykonawcy. Owner potwierdził postęp i wskazał konkretne luki, które testuje przygotowanie X005. Nie ma biznesowo zaakceptowanej konfiguracji docelowej ani Solution Freeze.

**Stan porównania · 03.12.2026.** X004 pozostaje Best Known Configuration. X005 wskazano jako bogatszą bazę dowodów o sentymencie, z odrębną oceną jakości raportu.

**X001 Scope-to-Execution Gap Register · aktualizacja wykonawcza v0.6.** Rejestr wskazuje historyczny wynik X001 oraz status pakietu i próby X002 i pokrycie w raportach X003–X004 oraz osobno pokrycie w przygotowaniu X005. Oceny biznesowe, kryteria FINAL i roadmapa zachowują własne statusy.

| Zakres Karty | X001 — rzeczywiste wykonanie | X002 — pokrycie zamrożonego wejścia | X002 — wykorzystanie w raporcie | X003 — wykorzystanie w raporcie | X004 — rzeczywiste pokrycie | X005 — pokrycie w przygotowaniu | X005 — wykorzystanie w raporcie | X006 — przygotowanie offline | X006 — rzeczywisty wynik |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| §3.5 / FINAL-09 · Market Research | Dwie wersje M04. Bez treści Brave w wejściu. Bezpośredni dowód EIA ograniczony do dwóch tygodni przerobu. | M01–M08 w rejestrze, wybrane treści przeczytane u wydawców. Świeże wydania EIA i OPEC+ oraz niezależny kontekst rafineryjny. | Materiał w żądaniu Composera. Brak odpowiedzi do oceny wykorzystania. | Źródła OPEC+, EIA i Kpler wpływają na rozróżnienie ryzyka frachtu, zapasów i przerobu. Ograniczony bieżący dowód niezależny. | Nowy bilans przepływów i zapasów EIA, starszy punkt odniesienia europejskiego diesla, NBP i kalendarz. Brak bezpośredniego bieżącego pomiaru Ormuzu. | Kontekst X004 dziedziczony. Dodatek komentarzy TE i pozycjonowanie WTI, bez ponawiania Brave. | Fundamenty i aktualne wydarzenia powiązano z ryzykiem transportu, terminem przeglądu i konkurencyjnymi tezami TE. | Kwalifikacja świeżości, niezależności i mechanizmu dowodu. Zachowany Market Research X005. | Dziedziczony pakiet. Użyto świeżych w T0 komunikatów i danych z 2 grudnia oraz rozdzielono ryzyko frachtu od deklarowanej produkcji. |
| §3.6 / FINAL-10 · Procurement Research | Dwie wersje P06. Brak wybranego wyniku Brave. Użyto niezależnego materiału GDDKiA. | P01, P03, P05 i P06 w rejestrze. Wybrane treści wydawców, branżowe mechanizmy i publiczne cenniki producentów. | Materiał w żądaniu Composera. Brak odpowiedzi do oceny wpływu na decyzję. | GDDKiA, wiedza kategorii i cenniki wpływają na koszt dostawy, warunki okna i ryzyko bazy. | Syntetyczny wniosek o cenie z dostawą, gatunku, frachcie i ryzyku sezonu. Cennik ORLEN ponownie zweryfikowany. | Dziedziczenie X004. Zachowano rozróżnienie ceny ofertowej i kosztu z dostawą. | Wniosek kosztowy obejmuje gatunek, transport i cenę dostarczoną. Użyto pełnej tabeli ORLEN. | Zachowany L4, kontekst lokalny i cenniki. Obowiązkowy wniosek o kosztach i realizacji. | Kwalifikowany materiał zachowano. W narracji użyto warunków gatunkowych, transportowych i lokalnych. |
| §3.3 · L1 i L2 | Polityka w instrukcjach. Brak rozwiniętej, odrębnej wiedzy kategorii. | Odrębne L1 i L2 z regułami syntezy, rafinacją, sezonowością i logistyką. | Polityka i wiedza kategorii w żądaniu Composera. Zastosowanie w narracji nieocenione. | W narracji użyto rafinacji, ograniczeń gatunku, logistyki oraz konkurencyjnych scenariuszy z kontrargumentami i obserwowalnymi warunkami zmiany. | Eksperymentalna Human Analyst Editorial Policy v1. Trzy osobne oceny zaufania i waga dowodów. | L1 dziedziczona z dodatkiem syntezy TE/EIA i interpretacji pozycji. L2 zachowana. | L1 v2 i oryginalna narracja. Sześć pustych pól briefu. Pierwszą stronę złożono z potwierdzonych tez modelu. | Kandydat L1 v2, jednolita hierarchia raportu i testy kompletności. | L1 v2 i zachowane L2. Wykonano trzy równoległe scenariusze. Narracja wymaga skrócenia powtórzeń. |
| §3.3 / FINAL-02–03 · L3 kupca | Trzy pola zakresu, bez rozwiniętego modelu decyzji. | Zminimalizowana, konkretna decyzja dla partii. Ujęto ważność, koszt dostawy i ograniczenia podziału, bez danych transakcyjnych. | Dopuszczony kontekst w żądaniu Composera. Użyteczność dla kupca nieoceniona. | Raport stosuje binarną decyzję, około dwóch godzin i koszt dostarczonej partii. Brak indywidualnej oferty. | Pełne wymagania z dwóch części uwag PORR zmapowane na treść X003 i X004. Rynek i przyjęcie określonej oferty oceniane osobno. | Bazowy L3 bez zmian. Sygnały dotyczą ryzyka terminu, konkretna oferta wymaga jej parametrów. | Zakup pilny i elastyczny, dwugodzinne okno, decyzja dla konkretnej partii i cena z dostawą. | Zachowany L3 i rozdzielenie pilnej i elastycznej partii, cztery horyzonty. | Pełny uprawniony L3 zachowany. Osobne zalecenia dla pilnej i elastycznej partii, dwugodzinnej decyzji i czterech horyzontów. |
| §3.3–3.4 · Market Data i Forecast Core | Jeden historyczny Brent spot, brak prognoz i oceny modeli własnych. | Niezależne historie spot, osiem prognoz rodzimych, osiem weryfikacji i porównanie z wcześniejszą realizacją. Jawne wyłączenie niezakwalifikowanego spot. | Projekcje i metryki w żądaniu Composera. Wykresy sprawdzono osobno. Brak narracji. | Wykresy spot, zapasów, przerobu, prognoz i pasm. Tekst wykorzystuje mierzoną skuteczność modeli i osobno wskazuje vintages. | Pełne dane własne i oceny zachowano. EIA spot do 1 grudnia. WTI spot z 25.11 nie zastąpił oczekiwanej realizacji futures Close. | Dziedziczenie danych i weryfikacji. WTI EIA do połączenia 60 dat z pozycjami. | Zachowano pełne ścieżki i metryki, wykorzystano odmienne wyniki modeli oraz daty wejściowe Brent/WTI. | Zachowane ścieżki i weryfikacja. Świeże natywne 7D nadal OPEN. | Zachowano wszystkie prognozy i metryki X005. Ponowny odczyt cen EIA zgodny. Brak nowego kwalifikowanego 7D. |
| §3.4 / FINAL-04 · Spot–Futures | Brak porównywalnego settlementu i spreadu. | Sprawdzono dalsze ścieżki Brent i WTI oraz dwie matury. Brak kwalifikowanej, dopuszczonej pary. | Brak obliczeń spreadu, krzywej i yield. `FINAL-04 OPEN`. | Lokalna matematyka 11/11. Odczyt SR3 odrzucony i brak zakwalifikowanej pary. Raport nie podaje obliczonych wartości, `FINAL-04 OPEN`. | Dwie konkretne pary sprawdzone do `ALL`. Brak zakwalifikowanej pary i stopy do matury. FINAL-04 OPEN. | Kwalifikacja X004 zachowana. FINAL-04 OPEN. | FINAL-04 OPEN. Raport nie podaje niezakwalifikowanego spreadu ani yield. | Ponownie sprawdzone EIA i NY Fed, 11/11 testów kalkulatora. Brak matched settlementu, aktywnej matury, zgodnego momentu wyceny i dopasowanego finansowania. FINAL-04 OPEN. | OPEN. Brak porównywalnej pary i kwalifikowanego finansowania. SOFR overnight 4,02% z 1 grudnia jako kontekst. |
| FINAL-05 · niezależne 12M | Trzy punkty z dwunastomiesięcznego wydania EIA. | Dwanaście miesięcy Brent i WTI, odrębne punkty odniesienia World Bank i S&P. | Pełna ścieżka w żądaniu Composera. Zachowano tabele dowodowe. Brak narracji. | Wszystkie miesiące EIA w wejściu i PDF, odrębne World Bank/S&P i modele własne z zastrzeżeniem definicji. | Zachowano pełne ścieżki EIA i dodano datowane Goldman Sachs oraz kwartalne TE z odrębnymi miarami. | EIA, modele i pozostałe prognozy zachowane. TE rozbudowane o definicję, horyzonty i komentarz. | EIA, Goldman Sachs, TE, World Bank i S&P. Zestawiono styczeń i kwiecień, zachowując odmienne miary. | Zachowane ścieżki. Rozbieżności definiują oddzielne mechanizmy i warunki rewizji. | Pełne ścieżki EIA i narracja o odrębnych miarach EIA, TE, World Bank i Forecast Core. |
| §3.2 / FINAL-06 · skład i dowody | Cztery strony, dziewięć rozdziałów, cztery aneksy, skromna warstwa danych. | Pełny materiał tabelaryczny i ścieżki do wykresów. Minimalna delta instrukcji oraz składu. | Wykresy i tabele skomponowano jako materiał dowodowy. Raport PDF nie powstał. | Rzeczywisty prywatny PDF, dziewięć rozdziałów, cztery aneksy. Pełny deterministyczny ORLEN Asfalt dla trzech miejsc FCA. | Rzeczywista narracja X004 i prywatny PDF do recenzji. Stosowalność okna decyzji i język podlegają ocenie niezależnej. | Wykres WTI i CSV. Przygotowanie bez raportu Composera. | PDF 14 stron, dziewięć rozdziałów i cztery aneksy. WTI/OI, WTI spot i tabela pozycji na jednej stronie. | Projekt jednej pierwszej strony z analyticalBrief oraz ośmiu sekcji rozwinięcia. Bez PDF X006. | Prywatny PDF 19 stron z odzyskanymi tekstami oraz czterema aneksami. Dwie sekcje rozwinięcia oznaczone jako niekompletne. |
| FINAL-01 / 07 / 08 · ścieżka produktowa | Prywatna próba Composera z kontrolą zakresu. Brak odbioru zautomatyzowanej ścieżki. | Prywatny eksperyment pod C01/E2 w granicach DEC-04/07/08. | Licznik wykonany. Jedna próba Composera zakończona jako `UNVERIFIED`. Bez ścieżki produktowej. | Oryginalna odpowiedź OpenAI, licznik 13 705 i jeden skuteczny Composer. Source potwierdza jedno wywołanie każdej operacji. Odbiór biznesowy oczekuje. | DEC-04: dodatkowa, pojedyncza próba X004 jako czwarta w limicie 10 USD. Zapis wyniku eksperymentu nie uruchamia C01/E3. | C01/E2 IN_PROGRESS, bez generacji w X005 i bez prac produktowych. | Piąta pojedyncza próba. Odczyt jednego licznika i jednego Composera potwierdzony. C01/E3 bez mandatu. | Testy prywatne offline. Bez generacji, zmian runtime, integracji i dopuszczenia C01/E3. | Jedna próba zgodna z DEC-04 i Source. Provider incomplete, zero retry. Bez odbioru zautomatyzowanej ścieżki. |
| §3.3/3.5 · Trading Economics, komentarze | Brak. | Brak dedykowanej ścieżki. | Brak odpowiedzi. | Brak pogłębionego komentarza. | Kwartalne prognozy Brent i WTI bez pogłębionych komentarzy. | Datowane komentarze Brent/WTI i synteza wobec EIA oraz Forecast Core. Publiczne źródła bez zależności od Brave. | TE jako kontrargument do EIA i płaskich modeli. Komentarz wykorzystany z ograniczeniem wspólnych dowodów. | Zachowano TE i metodę ważenia niezależności EIA/TE. | Wykorzystano w rozważeniu kontrargumentów. Nie potraktowano powtórzonego bilansu EIA jako niezależnego dowodu. |
| §3.3 · CFTC COT WTI | Brak. | Brak. | Brak odpowiedzi. | Brak. | Wyłącznie termin publikacji. | 60 obserwacji 067651 Futures Only, wyliczone zmiany, percentyle, parowanie z EIA i wykres. | Netto, Long, Short, OI i percentyl weszły do argumentacji. Pierwszy przegląd 4 grudnia po CFTC. | Zachowano CFTC WTI w granicach daty, instrumentu i opóźnienia. | Potwierdzono ponownie odczyt z 24 listopada, publikacja 30 listopada. Użyto zmian Long i Short oraz wykresów WTI. Brak końcowego rozdziału monitoringu. |
| §3.3 · ICE Brent Positioning | Brak serii. | Brak serii. | Brak odpowiedzi. | Brak serii. | Brak. | Pozyskano informacje o właściwym archiwum. Użycie serii i pochodnych oczekuje potwierdzenia praw. | Brak zakwalifikowanych obserwacji ICE w narracji i decyzji. | Kwalifikacja praw i właściwej serii ICE pozostaje otwarta. | OPEN, bez kwalifikowanego sygnału decyzyjnego. |
| §3.3 · Sentyment CFD | Brak. | Brak. | Brak odpowiedzi. | Brak. | Brak. | Wstępny odczyt IG. Brak potwierdzonego czasu obserwacji i mianownika wyłącznie CFD. | Brak zakwalifikowanej daty i mianownika dla CFD. Wskaźniki bez wagi zakupowej. | Odczyt bez kwalifikacji mianownika i daty pozostaje poza decyzją. | OPEN, bez kwalifikowanego sygnału decyzyjnego. |
| §3.2 · kompletność analyticalBrief | — | — | — | — | Pola obecne i wypełnione w zweryfikowanym oryginale. | — | Sześć z dwunastu pól pustych. Stary schemat dopuszczał tablice bez minimum. | Wymagane niepuste obiekty i referencje. Replay wykazał odrzucenie starego wyniku. | W oryginale zachowano 12/12 pól. Pełny kontrakt raportu FAIL z powodu przerwanej odpowiedzi. |
| §3.2 · pierwsza strona | — | — | — | — | Kierunkowa decyzja jako punkt wyjścia. | — | Oryginalna sekcja zaczynała się od CFTC. Skład przeniósł oryginalne tezy decyzji. | Jedno źródło pierwszej strony. Ocena redakcyjna wymaga decyzji na początku. | Początek zachowanego analyticalBrief wskazuje dwie decyzje. W składzie zachowano oryginalne wypowiedzi i źródła. |
| §3.3 · trzy scenariusze | — | — | — | — | Wyraźniejszy scenariusz bazowy w ocenie porównawczej. | — | Brak jednoznacznego, równoległego rozpisania i oceny trzech scenariuszy. | Dokładnie trzy węzły z symetrycznymi polami mechanizmu, dowodów, kontrargumentów i warunku zmiany. | Trzy odrębne mechanizmy z dowodami, kontrargumentami i warunkami zmiany. Preferencja normalizacji oceniona jako umiarkowana. |
| §3.3 · koszt błędu zakupowego | — | — | — | — | Przykład wrażliwości w PLN/t. | — | Koszt oczekiwania i przedwczesnego zakupu niedostatecznie rozwinięte. | Dwa koszty w PLN/t i osobno ryzyko utraty wykonalności. Weryfikowalna arytmetyka hipotetyczna. | Udokumentowano dwa hipotetyczne skutki po 100 PLN/t oraz droższe zastępstwo do 140 PLN/t. Osobno utrata wykonalności. |
| §3.3 · język i przejścia | — | — | — | — | Wynik w wewnętrznej recenzji. | — | Nadmiar technicznych i nienaturalnych konstrukcji. ChatGPT 3/5 za język i narrację. | Polityka L1 v2 i recenzja wymagają tezy, logicznego przejścia i znaczenia dla decyzji. | Ocena Codexa 3,5/5 za fragmenty. Mocniejszy początek, nadmierne powtórzenia i zbyt gęsty brief. |
| §3.3 / Forecast Core · natywne 7D | — | — | — | — | Monitoring bez aktualnego punktu natywnego 7D. | — | Brak świeżego natywnego 7D. | OPEN. Planner przewiduje 7D. Nie potwierdzono aktualnej projekcji dla Procurement Insights. | OPEN. Brak świeżo kwalifikowanego odczytu. Wniosek nie opiera się na niepotwierdzonym wyniku 7D. |

[Audyt X001](https://github.com/profitia/project-history-repository/blob/657500465e1434af0c8320878b41fc913dae27e5/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X001-evaluation-freeze/X001-Analytical-Process-and-Source-Intelligence-Review.md) · [Kandydat wejścia X002](https://github.com/profitia/project-history-repository/blob/4327e880bab888fea01c40856b0773d63404b707/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X002-research-candidate/X002-RESEARCH-CANDIDATE-CHECKPOINT.md) · [Rozliczenie X002](https://github.com/profitia/project-history-repository/blob/2dee41854589d09cde4ec51d0112ae6a48da92af/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X002-execution/X002-EXECUTION-CHECKPOINT.md).

[Dowody i recenzja X003](https://github.com/profitia/project-history-repository/blob/7d320a25516f9f84d0f44d23847c953c7816866e/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X003-execution/X003-EXECUTION-CHECKPOINT.md).

**Recenzja biznesowa X003.** Owner przyjął niezależną ocenę ChatGPT 6,2/10, wobec 2,6/10 dla X001. Zachowano pierwotną samoocenę Codexa 7,6/10. Szczegółowa ocena oraz mapowanie obu części pełnej wiadomości klienta do dowodów X003 są zamrożone w PHR. X003 pozostaje próbą wewnętrzną. [Recenzja, macierz i wynik X004](https://github.com/profitia/project-history-repository/blob/9fd48cb7505c4b7a77888d33d214323852b95349/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X004-execution/X004-EXECUTION-CHECKPOINT.md).

##### 7.8.1.2. Odbiór próbki i Final Solution Freeze

- **CLIENT SAMPLE READY · E2-T04.** Cel do końca dnia 03.12.2026. `SAMPLE_ACCEPTED` wymaga recenzji rzeczywistego PDF przez uprawnionego recenzenta z udziałem Ownera i ChatGPT. Obowiązuje minimum 4/5 w każdym z pięciu wymiarów i zero błędów krytycznych, rzeczywisty kwalifikowany spread, datowane 12M, istotne i legalne dowody M/P oraz dziewięć rozdziałów z czytelnymi aneksami. `SHARE_READY` wymaga potwierdzenia przez Ownera wersji i hasha PDF, praw do treści, odbiorcy, kanału i uprawnionego operatora. Po spełnieniu obu warunków próbka może trafić do PORR w celu walidacji. Jeżeli brakuje obowiązkowego kryterium, wykazać `CZĘŚCIOWY / ZABLOKOWANY` odpowiednio do faktów. Każda próba odbiorowa przechodzi kwalifikację §3.7 przed licznikiem tokenów i generacją.
- **SOLUTION FREEZE · E2-T05.** Po analizie iteracji i uwzględnieniu feedbacku PORR Owner zatwierdza kompletną, przypiętą konfigurację z uzasadnieniem wyboru i ograniczeniami. Pakiet obejmuje rodziny źródeł, instrumenty, prawa i wersje zapytań, wiedzę kategorii i kontekst kupca, matematykę i dowody REF, Composer z instrukcjami i konfiguracją modelu, wzorzec PDF oraz kryteria jakości. Wskazać iteracje, różnice względem Best Known Configuration, dowody i to, jak uwagi PORR wpłynęły na decyzję. Decyzja przypięta do dokładnej wersji pakietu stanowi podstawę C01/E3 po odrębnym mandacie.

**Rozdzielenie obliczeń i integracji.** Weryfikacja `main` potwierdziła brak produktowego kalkulatora w bieżącym przepływie Insights. `apps/insights-runtime/src/spot-futures-analytics.mjs` pozostaje lokalizacją kandydacką C01/E3, `DEFERRED_BY_DESIGN`. E2-T02 korzysta z lokalnego, neutralnego względem surowca modułu deterministycznego. Jego główny rezultat ekonomiczny to annualizowane `y−c` w ACT/365F. Jedenaście lokalnych testów obejmuje REF-01–08, próg 13/14 dni i poprawność finansowania. Zaliczone testy formuł pozostawiają otwartą kwalifikację rzeczywistych danych i `FINAL-04`.

**ORLEN w C01/E2.** Pełny odczyt, lokalny parser, wersjonowany snapshot L5 i deterministyczna tabela są dowodami E2-T01/E2-T03. Odczyt 02.12.2026 potwierdził cennik obowiązujący od 29.11.2026, 20 produktów, 60 kombinacji FCA, 19 opublikowanych cen i 41 braków. Powtórny odczyt zwrócił ten sam odcisk. Dostępny jeden pełny snapshot nie potwierdza historycznej dynamiki ani tygodniowego rytmu publikacji.

#### 7.8.2. E2 biznesowe — Implementation & Automation · C01/E3

**Prowadzący:** SG2 / Insights Domain z ownerami Source, Market Data, Forecast i Release wtedy, gdy dotyczy ich zakresu. **Środowisko:** SG2 Development. **Warunki startu:** rozliczony etap badań, zaakceptowany i przypięty Solution Freeze, odrębne `URUCHOM ETAP E3` oraz właściwe dopuszczenia operacyjne. Wyłącznie rodziny źródeł, metody, kontekst i zakres Composera/PDF/UI zatwierdzone w freeze. Dla porównania zachować eksperymentalny wzorzec dowodowy i zweryfikować ponownie każdą tezę zależną od nowych wejść lub kompozycji. Użyć właściwej klasy zmiany i pełnego wydania względem LKG oraz aktywnych mechanizmów Development & Release Optimization.

| Zachowane ID taska wdrożeniowego (§7.2) | Praca badawcza i dowód | Wykonanie i odbiór w C01/E3 |
| --- | --- | --- |
| E1-T01 | E2-T01 i E2-T05. Profil, pytania badawcze, kontrakt i freeze. | Wersjonowanie i wdrożenie przyjętego kontraktu oraz aktywacja dokumentu normatywnego tylko jeśli wymagane i dopuszczone. |
| E1-T02 | E2-T01 i E2-T02. Para, metadane, metody i REF. | Kalkulator i adapter w rzeczywistym przepływie SG2 Development. Testy REF i rzeczywisty odczyt zgodnie z §7.2. |
| E1-T03 | E2-T01, E2-T03 i E2-T04. M/P, kontekst, wersjonowane wejścia, Composer i wpływ na narrację. | Zautomatyzować pozyskiwanie, kwalifikację, izolację i przetwarzanie. Przenieść sprawdzony kontrakt oraz reguły pre-paid i jakości do rzeczywistego flow. |
| E1-T04 | E2-T03 i E2-T04. Wzorcowy PDF, recenzja układu i przypisów. | Dostosować wspólny renderer oraz uprawniony prywatny odczyt `AWAITING_REVIEW` w istniejącym UI. Zachować testy autoryzacji i odczytu historycznej edycji. |
| E1-T05 | E2-T03–T05. Dowód generacji, ocena, PORR i freeze jako wejścia. | Integracja, wydanie Development, kontrolowany rzeczywisty job, pełny odbiór FINAL-01–10, ślad release i LKG/rollback według §7.2. Koszt próby zautomatyzowanej wymaga własnego dopuszczenia. |

W E1-T03/E1-T04 pod mandatem C01/E3 uwzględnić integrację cennika ORLEN z istniejącą akwizycją i rendererem po Solution Freeze. Preferowany regularny odczyt raz dziennie oraz dodatkowe sprawdzenie przed raportem. Wersjonować zmianę daty, cen, asortymentu, przypisów lub warunków. Deduplikować identyczne snapshoty i zachować historyczne wersje. Gdy historia jest rzeczywiście dostępna, porównywać PLN/t i zmiany procentowe, różnice między gatunkami oraz miejscami FCA, poprzedni cennik i dłuższe okresy, powiązania z Brent, WTI i USD/PLN oraz ryzyko momentu hedge. Częstotliwość publikacji producenta ustalić na podstawie obserwacji.

Powyższe taski zachowują ID, definicje, kolejność zależności i dowody §7.2. Po przyjęciu delty wykonać je pod mandatem C01/E3, z wpisem odnoszącym się do tego etapu. Nie nadawać nowych ID odroczonym taskom. Wszystkie pozostają `NOT_STARTED`.

#### 7.8.3. Mapowanie kryteriów odbioru i formalnego zamknięcia

| Kryterium z v0.4/v0.5 | Dowód w badaniach C01/E2 | Odbiór zautomatyzowanej funkcjonalności C01/E3 |
| --- | --- | --- |
| FINAL-01 | Prywatny PDF i hash próbki. | Pełny przebieg z autoryzowanej sesji UI, job `AWAITING_REVIEW`, prywatny odczyt i odmowa innej organizacji. |
| FINAL-02 | Rzeczywista teza hedge, mechanizm, kontrargument, scenariusze i warunki rewizji, z oceną użyteczności i uwagami PORR, gdy dostępne. | Ocena tych samych warunków na rzeczywistym raporcie z joba Development. |
| FINAL-03 | Uprawniony minimalny kontekst PORR i ocena uzasadnienia rekomendacji. | Odbiór raportu i test z profilem innego kupca bez przenikania danych. |
| FINAL-04 | Rzeczywista porównywalna para, lineage, REF-01–08, próg 13/14 dni i warunkowe yield, ze śladem w PDF. | Powtórzyć dowód dla faktycznego automatycznego wejścia, kalkulatora i PDF. |
| FINAL-05 | Rzeczywisty, datowany i dopuszczony 12M względem T0, z semantyką okresu i instrumentu. | Weryfikacja rzeczywistego wydania, danych i kwalifikacji 12M w jobie. |
| FINAL-06 | Dziewięć rozdziałów, aneksy, poprawne odnośniki i rubryka 4/5 w każdym z pięciu wymiarów, zero błędów krytycznych. | Ta sama ocena na rzeczywistym prywatnym PDF z produktu. |
| FINAL-07 | Uprawniony obieg próbki i minimalizacja danych wejściowych. | Negatywne testy autoryzacji i sprawdzenie rzeczywistych bindingów oraz gate publikacji. |
| FINAL-08 | Powtarzalny pakiet, wersje i ślad eksperymentu. | Właściwe CI/release, rzeczywiste wdrożenie, PHR i możliwość odzyskania LKG. |
| FINAL-09 | Materiał M z okna siedmiu dni, datą i legalną głębokością. Udokumentowany wpływ na ważną tezę/kontrargument. | Źródło i wpływ udowodnione dla faktycznej projekcji modelu i raportu automatycznego. |
| FINAL-10 | Uprawnione merytoryczne ustalenie P z wpływem na rekomendację i zgodnością z L1–L3. | Pełne lineage oraz testy prompt-injection i izolacji według §7.3, na ścieżce produktu. |
| FINAL-AS-BUILT | Dowody eksperymentu i przypięty Solution Freeze w tej Karcie i chronionych dowodach. | Plan §7.6 przechodzi do closeoutu C01/E3 po końcowym odbiorze. Ten sam zaplanowany plik AS-BUILT, niezależny odczyt SHA po autoryzowanej publikacji i rozliczenie PMOS/PHR. |

`CLIENT SAMPLE READY` rozlicza gotowość do prezentacji w E2-T04. `SOLUTION FREEZE` rozlicza E2-T05 po feedbacku PORR. Odbiór funkcjonalności wymaga pełnych FINAL po E3. `AS_BUILT_STATUS = PLANNED`, `LCC_STATUS = NOT_STARTED` i rejestr obserwacji w §7.7 pozostają w obecnych stanach. Feedback walidacyjny zapisuje się przy E2-T04. LCC uruchamia się według §7.7 po uprawnionym przekazaniu zakresu do użytkowania.

**Rejestr delty E6:** C01/E2 (E2-T01–T05) oraz C01/E3 (E1-T01–T05) mają ownerów wskazanych w §§7.8.1–7.8.2. Daty startu i końca, identyfikatory wykonania, PR, SHA, CI, deployment, testy i dowody PR/PHR pozostają niewypełnione do właściwego wykonania. Pierwsze otwarte zależności to akceptacja delty, mandat i kwalifikacja przestrzeni oraz DEC-04 dla płatnej próby. Status C01 `PLANNED`.

### 7.9. Rozpoznanie READ ONLY · 01.12.2026

Sprawdzono source tree `9d90de26b980f7288688fe7c455f3c728522dd06`, stan wybranych PR-ów i metadane istniejących Codespaces, dokumentację providerów i publikacje publiczne. Stan kodu i pozytywne dowody innych projektów nie rozstrzygają bieżących uprawnień Oil & Asphalt.

| Obszar | Potwierdzony stan | Najkrótsza ścieżka kwalifikacji po GO |
| --- | --- | --- |
| **Brent spot/front · FINAL-04** | EIA publikuje dzienny Europe Brent Spot FOB, USD/bbl. Odczytane wydanie 25.11 miało obserwacje do 24.11 i wskazywało kolejne wydanie 02.12. Odrębna inicjatywa SG2 udokumentowała zapisaną historię do 30.11 dla `b_c1_cl`, ICE Brent pierwsza pozycja. ICE udostępnia specyfikację i daty poszczególnych kontraktów. [EIA spot](https://www.eia.gov/dnav/pet/hist/RBRTED.htm), [ICE expiry](https://www.ice.com/products/219/brent-crude-futures/expiry), [SG2 Forecasts · checkpoint](https://github.com/profitia/SG-dev/blob/9d90de26b980f7288688fe7c455f3c728522dd06/Canon/proposals/bsdc/SG2/BSDC-20261123-SG2-PRECOMPUTED-FORECASTS.md#punkt-kontrolny-e1--01122026--brent-ice-jako-benchmark-referencyjny) | Potwierdzić istniejący dopuszczony odczyt i prawa do pochodnych. Przypiąć ostatnią wspólną, dostępną przed T0 obserwację, właściwy kontrakt front po rollu, typ ceny/settlement, czas, basis i jednostkę. Potwierdzić maturę ekonomiczną i finansowanie przed yield. Nie potwierdzono jeszcze kwalifikowanej pary ani prawa do modelu/PDF. |
| **12M · FINAL-05** | EIA STEO z 10.11.2026 zawiera miesięczną prognozę Brent spot również na grudzień 2027 (arkusz `2tab`, pozycja `Brent Spot Average`, `BV7`). Kolejny STEO jest zaplanowany na 08.12. EIA zezwala na użycie i dystrybucję własnych publikacji z atrybucją, ze wskazanymi wyjątkami dla materiałów trzecich. Osobny zapisany SG2 Current Brent ICE został odczytany w pracy równoległej. [Archiwum STEO](https://www.eia.gov/outlooks/steo/outlook.php), [EIA — zasady użycia](https://www.eia.gov/about/copyrights_reuse.php), [Forecasts #1420](https://github.com/profitia/SG-dev/pull/1420) | Rozpocząć od przyjęcia dokładnego vintage i miesiąca T0+12 z tabeli Brent spot. Wykorzystać dopuszczoną publiczną publikację w pakiecie eksperymentalnym, jeśli zatwierdzi to właściwy routing. Forecast Core może być niezależnym porównaniem po kwalifikacji semantyki, świeżości, horyzontu i prawa odczytu. |
| **Rynek, asfalt, dane kontekstowe** | Kod ma adaptery i reguły dowodowe EIA/CFTC, zarejestrowane metryki produktu oraz istniejące odczyty Market Data/Forecast. EIA ma kalendarz WPSR, CFTC publikuje COT. Dostęp do aktualnych wejść asfaltowych i kontekstu PORR dla tej próby pozostaje niepotwierdzony. [Insights Evidence](https://github.com/profitia/SG-dev/blob/9d90de26b980f7288688fe7c455f3c728522dd06/apps/insights-runtime/src/evidence.mjs), [EIA WPSR](https://www.eia.gov/petroleum/supply/weekly/schedule.php), [CFTC COT](https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm) | Kwalifikować aktualne odczyty według §3. Nie utożsamiać proxy asfaltu z ceną zakupu asfaltu w Polsce. Udokumentować materiałowe i regionalne ograniczenia proxy. Wziąć minimalne, dopuszczone L1–L3 i kontekst PORR z autoryzowanego obiegu. |
| **Market / Procurement Research · FINAL-09/10** | Istnieją Brave provider i adapter, ale dostępna ścieżka może zwracać `TITLE_ONLY`. Aktualnego bindingu, dozwolonej głębokości, retencji i praw do przekazania znalezionego materiału do modelu i klienta nie wykazano. [Adapter](https://github.com/profitia/SG-dev/blob/9d90de26b980f7288688fe7c455f3c728522dd06/apps/insights-runtime/src/source-adapters.mjs), [warunki Brave](https://api-dashboard.search.brave.com/documentation/resources/terms-of-service) | Pierwszeństwo dla realnie dostępnych pierwotnych materiałów uprawnionych do cytowania i podania pochodnych. Użyć profili M/P w §3.5–3.6 i potwierdzić po jednym materialnym źródle. Przy ścieżce Brave żądać tylko dopuszczonych odczytów, liczonych zgodnie z DEC-04. Wpis M musi mieć datę z okna siedmiu dni. Odpowiednik ustalenia P wymaga jawnej akceptacji przewidzianej w FINAL-10. |
| **Composer, PDF, UI** | Composer ma projekcję i fingerprint dowodów, ograniczenia body/tokens i kontrolę kosztu. Używa ośmiu sekcji i zakazu cyfr w narracji. Renderer sprawdza **cztery** strony. Produkcyjny runner i UI zapewniają przydatne komponenty, lecz nie gwarantują testowanej jakości ani gate §3.7. [Composer](https://github.com/profitia/SG-dev/blob/9d90de26b980f7288688fe7c455f3c728522dd06/apps/insights-runtime/src/composer.mjs), [ReportLab](https://github.com/profitia/SG-dev/blob/9d90de26b980f7288688fe7c455f3c728522dd06/apps/insights-runtime/render/report.py) | Ponownie użyć wzorca projekcji, reguł i poświadczeń wyłącznie przez istniejący dopuszczony tor. Parametry i kontrakt dziewięcioczęściowego eksperymentu oraz deterministyczny skład danych prowadzić lokalnie w prywatnym workspace. Skorzystać z ogólnego składu PDF z istniejących narzędzi, bez wymuszania czterech stron i bez zmiany wspólnego renderera. |
| **Przestrzeń i równoległe prace** | W inwentarzu nie ma potwierdzonej przestrzeni przypisanej do tego initiativeId. C03 Procurement Insights ma własny checkout i stan `Shutdown`. Istnieje dostępny SG-dev Shared Development. #1205 pozostaje otwartym draftem dotyczącym proweniencji w tych samych komponentach. #1339 jest scalony. [Runbook](https://github.com/profitia/SG-dev/blob/9d90de26b980f7288688fe7c455f3c728522dd06/Canon/runbooks/parallel-development-workspaces-v1.md#dedykowany-codespace-projektu-bsdc), [#1205](https://github.com/profitia/SG-dev/pull/1205), [#1339](https://github.com/profitia/SG-dev/pull/1339), [Release Optimization](https://github.com/profitia/SG-dev/blob/9d90de26b980f7288688fe7c455f3c728522dd06/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization.md) | Zakwalifikować dostępny istniejący zasób do wyłącznego, trwałego workspace inicjatywy lub uzyskać potwierdzony przydział od ownera. Przypiąć checkout, zweryfikować retencję, prywatny port tylko jeśli potrzebny i rejestrację komponentu, jeżeli faktycznie korzysta z chronionego API. Bez przejmowania C03, kopiowania jego poświadczeń lub równoległej edycji #1205. Brak uzgodnionego zasobu oznacza blokadę zależnych prób. |

**Pierwsi kandydaci M i P.** Do M04 można szybko sprawdzić tygodniowy bilans EIA zaplanowany na środę 02.12 o 16:30 CET. Włączyć go dopiero po faktycznej publikacji i kwalifikacji względem T0, jeśli niesie materiał istotny dla tezy. Dla P03/P06 GDDKiA opisuje rozdzielenie asfaltu i paliwa w koszyku waloryzacji, a GUS publikuje osobny wskaźnik dla asfaltu. To konkretne wejście do sprawdzenia ryzyka niedopasowania hedge w Polsce. Trzeba ustalić prawo i faktyczne zastosowanie konkretnego materiału, w tym odrębnie sprawdzić, czy ten mechanizm dotyczy sytuacji PORR. [EIA — kalendarz WPSR](https://www.eia.gov/petroleum/supply/weekly/schedule.php), [GDDKiA — zasady waloryzacji](https://www.gov.pl/web/gddkia/wyjasniamy-zasady-zmian-w-waloryzacji), [GUS — dane do waloryzacji](https://dbw.stat.gov.pl/katalog/waloryzacja/2).

### 7.10. Droga do próbki · czwartek 03.12.2026 (CET)

1. **Śr. 02.12, do 12:00.** Ustalić mandat i operatora, zakwalifikować dostępny Codespace, prawa i koszt. Równolegle sprawdzić dokładny STEO, ostatnią parę Brent z metadanymi kontraktu i materiały M/P. Pakiet projektować dla jednego kwalifikowanego benchmarku i datowanego scenariusza 12M. Przygotować minimalny autoryzowany kontekst PORR i szablon składu.
2. **Śr. po zamknięciu kwalifikacji wejść, najpóźniej czw. do 10:00.** Przypiąć T0 i pakiet do ID iteracji. Przejść sprawdzenia REF, kwalifikację spread/12M/M/P i kosztu całej operacji. Po potwierdzeniu DEC-04 wykonać pierwszą kontrolowaną generację, złożyć prywatny PDF i zamrozić wynik wraz z manifestem.
3. **Czw. 03.12, cel 14:00 recenzja i do końca dnia `CLIENT SAMPLE READY`.** Owner i ChatGPT sprawdzają wnioski, dowody, prawa i skład. Wykonać korektę tylko wtedy, gdy pomaga spełnić wymagania jakości lub wnosi istotną wartość dla kupca w dostępnym czasie i budżecie. Przed przekazaniem użyć warunków §7.8.1.2 dla dokładnej wersji PDF. Feedback i `SOLUTION FREEZE` mają osobny termin. Jeżeli w czw. o 10:00 brak kwalifikowanej pary, 12M, M/P, połączenia, praw, kosztu lub obiegu danych, odnotować wpływ na harmonogram i uzgodnić nową godzinę. Wymagania jakości nadal obowiązują.

**DEC-04 · limit badań zatwierdzony 02.12.2026.** Do **3 wywołań generacyjnych łącznie** dla E1 biznesowego, pierwsze oraz do dwóch świadomych korekt wynikających z recenzji. Maksymalny koszt zewnętrzny **10 USD łącznie** za liczniki, generację i ewentualne płatne odczyty, z wykorzystaniem istniejących uprawnień i twardszych obowiązujących limitów. Jeżeli Brave jest dopuszczone, priorytet to do 8 zapytań M i 4 P według §3.5–3.6, po sprawdzeniu praw i kosztu. Rozliczyć każdą podjętą płatną operację, także gdy opłata jest w trakcie uzgodnienia, i rezerwować górną granicę przed kolejną. Model, aktualna taryfa i limity wejść/wyjść muszą się zmieścić w zatwierdzonej kwocie po uwzględnieniu liczników oraz płatnych odczytów. Brak automatycznych ponowień, nowego planu ani zakupu dostępu. Przy nieznanej cenie lub niepotwierdzonych prawach zatrzymać zależny krok. Oddzielnie potwierdzić dozwolony okres/koszt przydziału istniejącej przestrzeni. Dopuszczenie kosztu lub okna prac nie nadaje uprawnień usługowych i licencji.

**Decyzja Ownera i warunki uruchomienia.** Owner zaakceptował dokładną deltę DEC-06, jej publikację, warunkowy limit DEC-04 i `URUCHOM ETAP E2` w C01 po weryfikacji publikacji. Insights Domain potwierdza uprawnionego wykonawcę i przydział istniejącej dedykowanej przestrzeni. Przed płatnym krokiem potwierdza ceny, prawa źródeł i kontekstu PORR, dozwolone użycie w modelu, retencję i zakres PDF. Prawa do przekazania potwierdza właściwy właściciel danych dla konkretnego pakietu. Faktyczne udostępnienie wymaga odrębnej akceptacji przez Ownera dokładnej wersji, praw, odbiorcy i kanału oraz uprawnionego operatora. Solution Freeze i `URUCHOM ETAP E3` pozostają późniejszymi decyzjami.

## 8. Checklista BSDC v1.3 — 29 kryteriów

Status `USTALONE` oznacza uzgodnioną definicję projektową. **Dokładna rewizja v0.4 rozwiązania i roadmapy E6 oraz DEC-01, DEC-02, DEC-03 i model wykonania DEC-05 mają status `OWNER_APPROVED`**. Potwierdzenia techniczne i operacyjne weryfikuje się przy dopuszczonych działaniach E1.

| ID | Status | Konkretne ustalenie / brak |
| --- | --- | --- |
| **A1** | USTALONE | Problem: report summarization zamiast analizy i użytecznej decyzji hedge; §1. |
| **A2** | USTALONE | Kupiec/manager procurement; profil prowadzący SG2 i właściciel Profitia; §1. |
| **A3** | USTALONE | FINAL-01–10, testy §3.4 i **zatwierdzony próg 4/5 we wszystkich pięciu wymiarach, zero błędów krytycznych**; dowody działania LIVE powstaną w E1. |
| **A4** | USTALONE | Business quality i time-to-value; wyłączenia §2.3, bez rozbudowy platformy. |
| **B1** | USTALONE | Odczytano Composer, Evidence, Planner, Source adapters, Brave Hub (`freshness`, `TITLE_ONLY`), Forecast/Macrobond, BSDC, release opt; LIVE do potwierdzenia. |
| **B2** | W_TRAKCIE | Kod ≠ LIVE; `freshness=pw` ≠ potwierdzona data publikacji; `TITLE_ONLY` ≠ treść; `c1` ≠ matura; profil modelu ≠ wykonane wywołanie. |
| **B3** | USTALONE | Reuse/extension wybrane przed nową aplikacją lub nowym modelem; §4. |
| **B4** | USTALONE | Reuse Brave/Hub + Planner, kontrolowany M/P search, jeden model call i deterministyczne obliczenia; bez agenta i nowych stałych zasobów. |
| **C1** | USTALONE | Pełne UI → job → prywatny PDF opisane §6 i FINAL-01; LIVE sprawdza E1-T05. |
| **C2** | W_TRAKCIE | Input/statusy, okno T0−7, kontekst PORR, edge cases i REF-01–08; odczyt licencji/metadanych LIVE do potwierdzenia. |
| **C3** | USTALONE | MUST/SHOULD/OUT zapisane w §2. |
| **C4** | W_TRAKCIE | Reuse istniejącego UI; potwierdzić bieżącą gotowość dostępnego widoku na Dev, bez wymuszania MagicPath. |
| **C5** | USTALONE | FINAL-01–10 + merytoryczna recenzja Market/Procurement Intelligence i decyzji hedge. |
| **D1** | W_TRAKCIE | SG2 prowadzący; Insights Domain / Architecture Platform / SG Runtime w granicach ustalonych ownerów; routing do potwierdzenia. |
| **D2** | W_TRAKCIE | Codex zgłosił `ALIGNED` dla ścieżek Insights/SG Runtime i odmowę zapisu SG2 do Source Hub; potwierdzić ponownie na exact paths przed mutacją. |
| **D3** | W_TRAKCIE | §4.2 obejmuje istniejące `lib/insights` i `reports.tsx`, oraz proponowany kalkulator; exact routing/Source/Canon podlegają preflightowi. |
| **D4** | W_TRAKCIE | Kontrakt Analytical Brief, Spot–Futures, MarketResearch i ProcurementResearch, Source/Forecast; mapping do strict JSON/projection do recenzji. |
| **D5** | W_TRAKCIE | Buyer context per organizacja, licencje Brave/NewsAPI/Macrobond i reguły snippets/projection/retencji wymagają potwierdzenia; bez nowych grantów domyślnie. |
| **D6** | W_TRAKCIE | Development-only, koszty, proweniencja, LKG, budżet OpenAI, brak nowego hosta; dokładna instalacja do sprawdzenia. |
| **E1** | USTALONE | Jeden kompletny etap E1, z realnym produktem końcowym. |
| **E2** | USTALONE | E1-T01–T05: kanon, kalkulator, M/P search + Composer, PDF, Dev E2E. |
| **E3** | W_TRAKCIE | Granice Source, CI, release, E1 i właścicieli opisane; wymagane zgody do potwierdzenia. |
| **E4** | USTALONE | FINAL-01–10 z pozytywnymi dowodami M/P, realnym spreadem, 12M, autoryzowanym prywatnym PDF, REF-01–08 i przypadkami granicznymi, CI i E2E. |
| **E5** | W_TRAKCIE | Target 1–2 dni i oszczędne wykonanie; koszt modelu i rzeczywisty harmonogram do zatwierdzenia. |
| **E6** | USTALONE | Roadmapa E2E, taski, mandaty, rejestr i Business DoD w §7. W v0.5 dodano plan FINAL-AS-BUILT do rozliczenia E1, historię C01 i LCC (§§7.6–7.7). |
| **F1** | USTALONE | Akceptacja v0.4 i decyzje właściciela zapisane w §9. DEC-04 pozostaje otwarta przed płatną próbą LIVE. |
| **F2** | W_TRAKCIE | Koncepcja zgodna z BSDC/ED, lecz Source projection-depth, routing i adopcja nowego kanonu niezweryfikowane. |
| **F3** | USTALONE | Właściciel zaakceptował rozwiązanie (§3) i roadmapę E6 (§7) w dokładnej rewizji v0.4 dnia 28.11.2026. Historyczny mandat publikacji dotyczy tej rewizji. |
| **F4** | USTALONE | Warunki przyszłego uruchomienia opisane w §§7 i 10. E1: `NOT_STARTED / NOT_AUTHORIZED`. |

## 9. Źródła, decyzje i otwarte rozstrzygnięcia

**Podstawa recenzji i stan (28.11.2026):** [dokładny main `6e78652794051709a2e6d763aa0df5eb871df63a`](https://github.com/profitia/SG-dev/commit/6e78652794051709a2e6d763aa0df5eb871df63a), recenzja techniczna Codexa `AMEND` (dostarczona przez właściciela), niezależna zgodność z Development Optimization `COMPATIBLE WITH CONDITIONS` (dostarczona przez właściciela); lokalna v0.2 i porównanie źródeł. Autor v0.3 przeglądał ponownie istniejący kod/kanon i potwierdził status GitHub: [#1339](https://github.com/profitia/SG-dev/pull/1339), [#1205](https://github.com/profitia/SG-dev/pull/1205), [#1214](https://github.com/profitia/SG-dev/pull/1214), [#1166](https://github.com/profitia/SG-dev/pull/1166), [#1150](https://github.com/profitia/SG-dev/pull/1150), [#1147](https://github.com/profitia/SG-dev/pull/1147), [#884](https://github.com/profitia/SG-dev/pull/884) pozostawały otwarte podczas kontroli; statusy należy ponownie odczytać przed operacjami.

**Źródła kanonu produktu i implementacji z przeglądu v0.4:** [Oil v0.5](https://github.com/profitia/SG-dev/blob/main/Canon/v0.5-procurement-oil-insight-report-canon.md), [Narrative & Editorial](https://github.com/profitia/SG-dev/blob/main/Canon/v1.0-procurement-insights-narrative-and-editorial-canon.md), [Insights Composer](https://github.com/profitia/SG-dev/blob/main/apps/insights-runtime/src/composer.mjs), [Planner](https://github.com/profitia/SG-dev/blob/main/apps/insights-runtime/src/planner.mjs), [Source Adapter](https://github.com/profitia/SG-dev/blob/main/apps/insights-runtime/src/source-adapters.mjs), [Brave Source Hub](https://github.com/profitia/SG-dev/blob/main/apps/platform-source-hub/src/providers/brave.mjs), [Renderer](https://github.com/profitia/SG-dev/blob/main/apps/insights-runtime/src/renderer.mjs), [Runtime source](https://github.com/profitia/SG-dev/blob/main/apps/sg-runtime/lib/insights/autonomous-runtime.ts), [Release Optimization](https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization.md).

**Rejestr decyzji właściciela — formalna akceptacja dokładnej rewizji v0.4 z 28.11.2026:**

| ID | Rozstrzygnięcie | Status | Zakres / ograniczenie |
| --- | --- | --- | --- |
| DEC-01 | Pozytywne minimum FINAL-04/05/09/10: rzeczywisty kwalifikowany spread (dowolny znak), datowana perspektywa 12M, materialny i uprawniony research M/P; yield warunkowy | **OWNER_APPROVED** | Brak dowodu nie jest `SUCCESS`; niespełnione FINAL ma jawny status częściowy |
| DEC-02 | Operacyjny próg **14 dni** dla annualizacji yield (testy 13/14 dni) | **OWNER_APPROVED** | Jawny wybór ostrożnościowy MVP, nie prawo ekonomiczne; testy już zaprojektowane |
| DEC-03 | Minimum 4/5 w **każdym** z pięciu wymiarów jakości i zero błędów krytycznych | **OWNER_APPROVED** | Ocena uprawnionego recenzenta na rzeczywistym raporcie, bez gwarancji identyczności z ChatGPT |
| DEC-04 | Budżet jednej kwalifikowanej płatnej próby i realne prawa OpenAI/Source/Brave | **OPEN** | Odrębna zgoda kosztowa i operacyjna wyłącznie przed przyszłą płatną próbą LIVE. Bez automatycznych ponowień ani domniemanych grantów. |
| DEC-05 | **Model wykonania: jedno kompletne E1 z pięcioma taskami**, izolowane prace i kontrolowana integracja Development | **OWNER_APPROVED — MODEL WYKONANIA** | Uruchomienie E1 wymaga osobnego mandatu. |

| Decyzja v0.6 | Rozstrzygnięcie | Status |
| --- | --- | --- |
| DEC-06 | Outcome-First Development w C01. Wykonać najpierw badania i walidację z obowiązkowym zapisem każdej iteracji. Osiągnąć `CLIENT SAMPLE READY`, uwzględnić feedback PORR i zatwierdzić `SOLUTION FREEZE`. W odrębnie uruchomionym etapie wdrożyć i odebrać pełne rozwiązanie. Mapowanie i zasada Minimum Viable Experimentation w §7.8. | `OWNER_APPROVED` z 02.12.2026 dla dokładnego źródła v0.6. Decyzja DEC-05 zachowuje oryginalny zapis historyczny. |
| DEC-04 · wariant badań | 10 USD łącznie kosztów zewnętrznych API, do trzech kontrolowanych generacji, zapytania Brave M/P zgodnie z roadmapą i Minimum Viable Experimentation. Przed wywołaniami potwierdzić ceny, uprawnienia, licencje, retencję i prawa do danych oraz kontekstu PORR. Użyć istniejących autoryzowanych dostępów. | `OWNER_APPROVED` dla limitu C01/E2. Prawo użycia konkretnych źródeł i gotowość operacji wymagają kwalifikacji. |
| DEC-07 | Trwała, odwoływalna delegacja operacyjna dla Procurement Insights w SG2 Development. Właściwi operatorzy utrzymują istniejące dopuszczenia i poświadczenia w zaakceptowanym zakresie oraz w granicach aktualnych praw nadrzędnych. Stosują bezterminowe dopuszczenie techniczne tam, gdzie pozwala kontrakt, a dla wymaganych terminów odnawiają dostęp z wyprzedzeniem. | `OWNER_APPROVED` z 02.12.2026 jako decyzja operacyjna po publikacji v0.6. Zastępuje wcześniejszy termin 04.12.2026, 18:00 CET, dla mandatu Procurement Insights. Zakres, licencje, retencja, limity DEC-04, osobna zgoda na przekazanie PDF-u i warunki uruchomienia C01/E3 wynikają z dotychczasowych decyzji. |
| DEC-08 | Macrobond, Brave Search i instytucjonalne OpenAI API są zatwierdzonymi dostawcami platformowymi SpendGuru. W ustalonym zakresie standardowego użycia podstawą operacyjną jest dostęp przez istniejące autoryzowane API. Macrobond działa na podstawie umowy w duchu D-22. Brave Search i OpenAI są rozliczane według rzeczywistego zużycia środków prepaid. Taryfa Brave Search wynosi 5 USD za 1000 zapytań, z pierwszeństwem potwierdzonego rozliczenia konta. | `OWNER_APPROVED` z 02.12.2026, do odwołania. Stosować przy kolejnych zadaniach i sesjach bez powtarzania kwalifikacji planu, umowy lub salda, o ile zakres i warunki pozostają zgodne. Nadal obowiązują techniczne dopuszczenia, limity DEC-04, retencja, zasady przetwarzania i redystrybucji oraz separacja organizacji. |

**Akceptacja dokładnej rewizji:** właściciel formalnie zaakceptował v0.4, w tym specyfikację rozwiązania w §3 i zintegrowaną roadmapę E6 oraz FINAL-01–10 w §7, w dyspozycji „Formalna akceptacja i publikacja Karty Projektu BSDC v0.4” z 28.11.2026. Status obu części: **`OWNER_APPROVED`**. SHA-256 źródłowego dokumentu przekazanego do akceptacji: `cc41c782294e01d332b1c34e852f503baf850f6f4e593cebe1b55e76ff55363e`. Ta redakcja utrwala metadane akceptacji i granice mandatu.

**Do rozstrzygnięcia przez Codexa w realizacji, bez podnoszenia do dodatkowych decyzji biznesowych, jeżeli nie wchodzi w chroniony zakres:** lokalne nazwy prywatnego JSON, mapowanie PDF, deduplikacja URL i ograniczenie materiału, dopasowanie UI do prywatnego `AWAITING_REVIEW`, numer rewizji i konflikt `EDITION_PROFILE_CONFLICT`, konkretny kwalifikowany instrument i semantyka jego metadanych, wykorzystanie istniejącego datowanego STEO, kwalifikacja braków przed płatnym modelem, ref lineage zgodnie z #1205, preflight LKG i równoległy pilot #1339.

**Niepotwierdzone:** rzeczywisty status licencji i praw wykorzystania Brave do modelu/PDF, faktyczny runtime binding Source/Market/Forecast/OpenAI dla uprawnionego konta PORR, dokładna porównywalna para spot/front i termin finansowania, rzeczywisty przyjęty snapshot 12M, ostateczna skuteczność rulesetu/CI oraz pełna klasa wydania względem LKG. To są konkretne zadania preflightu, a nie powód do reaudytu całego SpendGuru.

## 10. Procedura uzgodnienia, publikacji i wznowienia

Punkty 1–5 i §§10.1–10.2 zachowują historię uzgodnień i publikacji. Punkt wznowienia C01/E2 i stałą zasadę dostawców opisują §§10.3–10.4.

1. **Końcowa recenzja techniczna Codexa:** `ACCEPT` dla dokładnej rewizji v0.4.
2. **Decyzje właściciela:** `OWNER_APPROVED` dla v0.4 rozwiązania i roadmapy E6 oraz DEC-01, DEC-02, DEC-03 i modelu wykonania DEC-05. DEC-04 ma status `OPEN` przed przyszłą płatną próbą LIVE.
3. **Zapis Karty według BSDC v1.3:** aktualizacje prowadź w jednym pliku. Zapis v0.5 w istniejącym PR i jego publikacja na `main` są objęte mandatem z 01.12.2026 i podlegają zwykłym kontrolom właściwej rewizji (§5.2). Normatywny Oil v1.0 wydzielić wyłącznie przy wymaganiu właściwej aktywacji. Historyczny Oil v0.5 pozostaje punktem odniesienia.
4. **Etap wykonawczy wyłącznie po odrębnym mandacie `URUCHOM ETAP E1`:** Codex pracuje w Full Autopilot nad E1-T01–T05 na izolowanym Codespace/worktree, respektując prawa Source/E1, rzeczywiste klasy ryzyka i płatne limity. Integruje i wydaje dopiero według aktualnych warunków release; wynik odbieramy na uprawnionej sesji przez prywatny PDF i rzeczywiste FINAL-01–10.
5. **Zamknięcie:** wynik `SUCCESS` tylko po wszystkich zaakceptowanych Business DoD. Przy brakach źródeł, licencji, realnego snapshotu albo niedostępnym wydaniu: oznaczyć `CZĘŚCIOWY` z dowodem, kontynuować niezależne dozwolone zadania aktywnego etapu, nie tworzyć automatycznie E2.

### 10.1. Punkt wznowienia po migracji · 01.12.2026

- **Punkt odniesienia przed publikacją v0.5:** [PR #1344](https://github.com/profitia/SG-dev/pull/1344) otwarty, Ready, `BEHIND` względem `main` `2ffe8aa4f7f75a1385f3b4b3b9995f1d0e47ee08`. HEAD to [zamrożona Karta v0.4](https://github.com/profitia/SG-dev/blob/682a2fb1eee6553850bab9da0253cd7f758452ec/Canon/proposals/bsdc/SG2/BSDC-20261128-SG2-PI-ANALYTICAL-REPORT-V1.md), `682a2fb1eee6553850bab9da0253cd7f758452ec`. Wynik publikacji v0.5 identyfikują scalony PR i odczyt Karty z `main`.
- **Podstawa merytoryczna:** decyzja Ownera z 28.11.2026 przypięta do v0.4, obejmuje specyfikację §3, roadmapę E1-T01–T05 i FINAL-01–10. DEC-01–03 i model DEC-05 przyjęte, DEC-04 `OPEN` przed ewentualnym płatnym LIVE.
- **Bieżący etap i mandat:** `C01 PLANNED`, `E1 NOT_STARTED / NOT_AUTHORIZED`. Rejestr wykonawczy §7.5 jest punktem odniesienia. Odbiór biznesowy i formalny closeout mają status `NOT_STARTED`.
- **Pierwsza czynność po wznowieniu:** odczytaj Kartę z `main` i wynik publikacji w #1344. Po zamknięciu publikacji `STOP`. Wykonanie wymaga odrębnego `URUCHOM ETAP E1`.
- **AS-BUILT i LCC:** `AS_BUILT_STATUS = PLANNED`, brak freeze i delty po freeze. `LCC_STATUS = NOT_STARTED`, rejestr obserwacji pusty (§§7.6–7.7).

### 10.2. Punkt wznowienia · Outcome-First Development

- **Poprzednia zweryfikowana publikacja:** v0.5, [PR #1344](https://github.com/profitia/SG-dev/pull/1344), `0c1520381fb6b3aa4ecdff9588ab58b841a83fe7`. Ślad zamknięcia w [PHR](https://github.com/profitia/project-history-repository/commit/a30e6476ad379960ea8010b7f2bdc6e3b526e562).
- **Stan przy publikacji:** v0.6 i DEC-06 `OWNER_APPROVED` z 02.12.2026 ([źródło akceptacji](https://github.com/profitia/SG-dev/blob/485dccf845ffebfb6d729b7a2cdc158e9ed31b48/Canon/proposals/bsdc/SG2/BSDC-20261128-SG2-PI-ANALYTICAL-REPORT-V1.md)). `C01 PLANNED`, `C01/E2 NOT_STARTED / AUTHORIZED_AFTER_PUBLICATION`. Bazowe E1 i C01/E3 `NOT_STARTED / NOT_AUTHORIZED`. DEC-04: limit badań zatwierdzony, kwalifikacja dostępu i praw przed wywołaniami. `AS_BUILT_STATUS = PLANNED`, `LCC_STATUS = NOT_STARTED`. Brak odebranego AS-BUILT i Solution Freeze.
- **Pierwszy krok:** po odczycie opublikowanej v0.6 uruchomić C01/E2 w Full Autopilot z odrębną tożsamością zadania powiązaną z tym samym initiativeId. Insights Domain potwierdza kwalifikację i autoryzowany przydział przestrzeni, operatora i wejścia. Przed płatnymi działaniami obowiązuje DEC-04 i §3.7.

### 10.3. Punkt wznowienia C01/E2 · DEC-07 · 02.12.2026

- **Wykonanie.** C01/E2 `IN_PROGRESS` w istniejącym Codespace `SG2-PROCUREMENT-INSIGHTS`. PMOS `SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2`. Zachowane [opublikowane źródło v0.6](https://github.com/profitia/SG-dev/blob/1a05eb7ab2737609d8da956f090d6539c4532aee/Canon/proposals/bsdc/SG2/BSDC-20261128-SG2-PI-ANALYTICAL-REPORT-V1.md) i jego [zweryfikowane zamknięcie w PHR](https://github.com/profitia/project-history-repository/commit/991e93d260b476d935e2ac3d637ae3bce9645d90). Cel `CLIENT SAMPLE READY` do końca dnia 03.12.2026 czasu warszawskiego. Bazowe E1 i C01/E3 `NOT_STARTED / NOT_AUTHORIZED`.
- **Operatorzy i zakres.** Identity/E1 (`profitia_access_owner`) odpowiada za komponent `sg2-procurement-insights`, jego klucz, powiązania i trzy granty `knowledge.read/market` (`b_c1_cl`, `api.eia.series-observations`, `api.brave.news-discovery`). Source (`profitia_ingestion_owner`) odpowiada za istniejące dopuszczenia Market Data i dwóch operacji OpenAI, w granicach przyjętych zależności i DEC-04. Właściciel Source Hub odpowiada za wspólnego odbiorcę, EIA i Brave, a operator poświadczeń za bezpieczne utrzymanie istniejących połączeń z dostawcami. Delegowany administrator `neondb_owner` odtwarza stan czasowej delegacji przed zatwierdzeniem transakcji. Stosuje mechanizm D-25 jako precedens proceduralny. Podstawą dla Procurement Insights jest DEC-07.
- **Najwcześniejszy potwierdzony termin odnowionego dostępu.** 30.12.2026, 03:31:52 CET, wynika z ważności odbiorcy Source Hub i polityki Brave. Do tego terminu przedłużono indywidualne dopuszczenie, powiązanie, trzy granty i ważność poświadczenia roli raportowej oraz role, powiązania i granty Source dla Token Counter i Composera. Zwykłe role zwróciły poprawne deskryptory. Za ścieżkę odnowienia odpowiadają powyżsi operatorzy według [okna monitoringu i procedury Parallel Development](../../../runbooks/parallel-development-workspaces-v1.md#ciągłość-i-odnawianie-dopuszczeń). Odczytowy monitor `SG2 Development — dostęp Procurement Insights` sprawdza najmniejszy termin i pozostałe limity codziennie o 09:00 czasu warszawskiego. Stosuje przegląd 30 dni przed końcem prawa i alarm w oknie 14 dni. Odnowienie wymaga aktualnego prawa nadrzędnego i niezależnego odczytu po zmianie.
- **Otwarte dopuszczenia pierwszej próby.** Istniejące szablony OpenAI mają wygasłe i wykorzystane rezerwacje prób. Nowe rezerwacje wymagają dokładnego powiązania z DEC-04 oraz zachowania wcześniejszych liczników i dowodów. Mechanizm SQL035 obejmuje dopuszczenia `UNMETERED`. Rzeczywista próba OpenAI jest `METERED`. Do kwalifikacji pozostają aktywny projekt i retencja OpenAI, prawa Macrobond/ICE do konkretnego kontraktu i pochodnych, stawka aktywnego konta Brave, oba profile researchu oraz kwalifikacja pakietu i dokładnego T0. Potwierdzone wydanie EIA może wejść do próby w swoim oknie aktualności.
- **Punkt wykonania.** Pierwsza kwalifikowana rezerwacja, zamrożenie pakietu, generacja i prywatny PDF po przejściu DEC-04. Koszt i rejestr eksperymentu rozliczyć per rzeczywista próba. Odbiór próbki i prawo przekazania dokładnego PDF-u PORR rozliczyć według §7.8.1.2. Snapshot SDK `NOT REQUIRED` na ścieżce kwalifikacji dostępu i przygotowania prywatnego raportu.

### 10.4. Stała podstawa użycia dostawców platformowych · DEC-08

- **Wykonanie w C01/E2.** Wznawiając zadanie lub eksperyment, odczytaj DEC-08 i istniejące ścieżki Source Admission. Korzystaj z aktywnych połączeń, limitów i licencji oraz przypiętych dowodów. Zweryfikuj znaczenie, daty i porównywalność konkretnych danych wejściowych. Dodatkowa weryfikacja prawna dotyczy zmiany warunków lub konkretnego zastosowania poza ustalonym zakresem.
- **Operacje i koszty.** Źródłem limitu X001 pozostaje DEC-04 (10 USD łącznie, do trzech generacji). Gdy połączenie nie działa, operator rozróżnia awarię, brak autoryzacji lub poświadczeń, limit techniczny i stan prepaid. O rzeczywistym wyczerpaniu salda informuje Ownera. Stosuje istniejące odnowienia według DEC-07, bez dodatkowych terminów ponownej decyzji biznesowej.
- **Architecture Platform.** Koordynacja wspólnej zasady przez istniejący [kontrakt Source Hub](../../../v1.1-platform-source-hub-universal-first-party-consumer-access.md), [Parallel Development i D-22](../../../runbooks/parallel-development-workspaces-v1.md) oraz istniejącą ścieżkę OpenAI Source Admission. Zapisać decyzję i punkt wznowienia w PMOS/PHR. Produktowe i międzyprojektowe przyjęcie normatywne pozostaje w obowiązującym routingu Architecture.
- **Granice.** DEC-08 umożliwia standardowe operacje. Prawo użycia treści, danych i pochodnych w konkretnym transferze oraz klientowskim wydaniu nadal wynika z odpowiedniej licencji. W przypadku X001 sprawdzić tylko konkretne rozbieżności, szczególnie prawa do materiału ICE poza zwykłym wewnętrznym użyciem, efektywną retencję projektu oraz dokładny zakres PDF-u. C01/E3 pozostaje `NOT_STARTED / NOT_AUTHORIZED`.

### 10.5. Punkt wznowienia C01/E2 · ocena X001 · 02.12.2026

C01/E2 pozostaje `IN_PROGRESS` w PMOS `SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2`. Pierwszy eksperyment i negatywny odbiór biznesowy są zamrożone w §7.8.1.1. Kolejny krok to wspólna recenzja Ownera i ChatGPT na podstawie zachowanego procesu, wejść, wyników i macierzy źródeł. X002 i zmiany konfiguracji pozostają poza zakresem tej dyspozycji. Bazowe E1 i C01/E3 pozostają `NOT_STARTED / NOT_AUTHORIZED`.

### 10.6. Punkt wznowienia C01/E2 · odzyskanie po X002 i X003 · 02.12.2026

X002 pozostaje `GENERATION_ATTEMPTED / RESULT_UNVERIFIED`. Uzgodnienie dzienne OpenAI po kluczu i modelu potwierdza silną zgodność wolumenu z wykonaniem X002, bez dostępnego oryginału, indywidualnej pozycji rozliczenia i zwolnienia historycznego holda. Zarejestrowano X003 z parentem X002.

Prywatny transport Composera dla dokładnego `POST /v1/responses` ma limit połączenia 10 s, nagłówków i bezczynności ciała 540 s oraz limit całego transportu 565 s, przed limitem Source 600 s. Kontrola odtworzyła błąd domyślnych nagłówków przy 300,796 s. Wersja poprawiona dostarczyła nagłówki i pełne ciało w testach powyżej 303 s. Przetestowano przerwanie i brak ponowień, bez kosztu. Niezależny Source potwierdził dla X003 HTTP 200 po 191,120 s, jedną próbę i zapis usage. Zachowano oryginał, manifest i prywatny PDF.

X003 ma status `INTERNAL EXPERIMENTAL / PARTIAL / NOT FOR CLIENT DISTRIBUTION`. Do wznowienia obowiązuje recenzja dokładnego PDF i wskazana w §3.4 otwarta kwalifikacja `FINAL-04`. `CLIENT SAMPLE READY` oraz Solution Freeze pozostają otwarte. Wykorzystano trzy dopuszczone próby DEC-04, bez ponowień. C01/E2 pozostaje `IN_PROGRESS`, C01/E3 `NOT_STARTED / NOT_AUTHORIZED`. [Zamrożone dowody i rozliczenie](https://github.com/profitia/project-history-repository/blob/7d320a25516f9f84d0f44d23847c953c7816866e/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X003-execution/X003-EXECUTION-CHECKPOINT.md).

### 10.7. Punkt wznowienia C01/E2 · X004 · 02.12.2026

**DEC-04, rozszerzenie eksperymentalne.** Owner dopuścił jedną dodatkową, czwartą kontrolowaną generację wyłącznie X004. Łączny budżet pozostaje 10 USD. Dotychczasowe próby, rozliczenia i rezerwacje zachowano. Samodzielne płatne próby diagnostyczne i automatyczne ponowienia są poza mandatem. X004 wykorzystał tę czwartą próbę.

X004 ma parent X003, T0 `2026-12-02T19:28:31Z`, co potwierdza manifest. Zachowane dokładne wejścia, różnice względem X003, PDF z odciskiem `3965b29739708a5a210d095dfac961356c05ab7f79a4e7d806260c0f0d9036ee` i prawdziwa odpowiedź gpt-6.1-sol. Raport ma status `INTERNAL EXPERIMENTAL / PARTIAL / NOT FOR CLIENT DISTRIBUTION`. Do wznowienia obowiązują recenzja raportu, kwalifikacja FINAL-04 oraz ocena gotowości próbki według istniejących kryteriów. C01/E2 `IN_PROGRESS`, C01/E3 `NOT_STARTED / NOT_AUTHORIZED`. [Zamrożony wynik i dowody](https://github.com/profitia/project-history-repository/blob/9fd48cb7505c4b7a77888d33d214323852b95349/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X004-execution/X004-EXECUTION-CHECKPOINT.md).

### 10.8. Punkt wznowienia C01/E2 · X005 · 02.12.2026

X005 ma parent X004 i status RESEARCH_PREPARED_PARTIAL. Powtarzalne rodziny L5 i stan pokrycia zapisano w §3.3 i §7.8.1.1. Przy wznowieniu sprawdzić aktualność danych i dopuszczenie dla ICE oraz odczytu CFD. Wykorzystać porównanie redakcyjne przypięte do dokładnego raportu wzorcowego. Przygotowanie X005 nie ma autoryzowanej generacji. DEC-04: 4/4 prób i 8,52 USD konserwatywnie dostępne w limicie kwotowym. C01/E2 IN_PROGRESS, C01/E3 NOT_STARTED / NOT_AUTHORIZED. [Dowody i kandydat X005](https://github.com/profitia/project-history-repository/blob/6a259fc3c5e72cc8c2181fd91c41c5f10717e6ba/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X005-preparation/X005-RESEARCH-CHECKPOINT.md).

### 10.9. Punkt wznowienia C01/E2 · wynik X005 · 02.12.2026

X005 wykonany jako wewnętrzna próba częściowa. DEC-04 5/5 prób, bez dalszej autoryzacji generacyjnej. Zakończono niezależny odczyt Source i prywatnych artefaktów. Kolejna decyzja wymaga odrębnej recenzji wyniku X005 i rozliczenia otwartych braków. FINAL-04 OPEN, CLIENT SAMPLE READY oraz Solution Freeze nieosiągnięte. C01/E2 IN_PROGRESS, C01/E3 NOT_STARTED / NOT_AUTHORIZED. [PHR i wynik X005](https://github.com/profitia/project-history-repository/blob/a385a4b941be861f6f603fa6f34f9fdc90dbfdc6/reports/2026/12/02/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X005-execution/X005-EXECUTION-CHECKPOINT.md).

### 10.10. Punkt wznowienia C01/E2 · recenzja X005 i kandydat X006 · 03.12.2026

Niezależna ocena X005 zamrożona. X006 PREPARED_OFFLINE, parent X005. Przy wznowieniu odświeżyć dopuszczone dowody i uzupełnić kwalifikację 7D i FINAL-04. Po ewentualnym odrębnym mandacie zamrozić T0, dokładny request i wynik licznika. DEC-04 5/5, bez mandatu na szóstą próbę, 8,17 USD dostępne konserwatywnie. X004 pozostaje Best Known Configuration. C01/E2 IN_PROGRESS, C01/E3 NOT_STARTED / NOT_AUTHORIZED. [PHR i dowody](https://github.com/profitia/project-history-repository/blob/58a76cd1566187290e9a2baba8280979ffac456e/reports/2026/12/03/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X006-preparation/X006-PREPARATION-CHECKPOINT.md).

### 10.11. Punkt wznowienia C01/E2 · wynik X006 · 03.12.2026

X006 EXECUTED_RESPONSE_INCOMPLETE, parent X005. Jedyna generacja zużyła limit wyjścia. Dostępny prywatny PDF fragmentów, oryginał OpenAI, zweryfikowane odciski i porównanie. Niezależna recenzja i odbiór Ownera oczekują. DEC-04 6/6, 7,82 USD dostępne konserwatywnie, kolejna generacja wymaga mandatu. FINAL-04 OPEN, 7D OPEN. X004 pozostaje Best Known Configuration. C01/E2 IN_PROGRESS, C01/E3 NOT_STARTED / NOT_AUTHORIZED. [PHR i dowody](https://github.com/profitia/project-history-repository/blob/ee56ea59ccd1752c0ace4828024009948f479605/reports/2026/12/03/SG2/SG2-BSDC-20261128-PI-ANALYTICAL-C01-E2/X006-execution/X006-EXECUTION-CHECKPOINT.md).

## 11. Rejestr konsolidacji i uzgodnień v0.2 → v0.4 (bez dodatkowego dokumentu)

| Uwaga recenzentów | Decyzja redakcyjno-projektowa | Lokalizacja w Karcie |
| --- | --- | --- |
| AMEND — model otrzymuje same nagłówki | Wymagany dodatni, datowany i licencjonowany fakt M oraz znaczący kontekst P, bez zaliczania `TITLE_ONLY` | §§2.1, 3.5, 3.6, FINAL-09/10 |
| AMEND — `N/A` i 12M nie wystarczają do efektu biznesowego | Jeden rzeczywisty kwalifikowany spot/front, yield warunkowy, datowana wiarygodna perspektywa 12M i precyzyjny format horyzontów | §§2.5, 3.2, 3.4, FINAL-04/05 |
| AMEND — brak ścieżki prywatnego PDF | Podpięcie istniejącego download do UI Raporty, sesja i cross-tenant refusal, `AWAITING_REVIEW` bez publikacji | §§2.1, 4, 6, E1-T04/05, FINAL-01 |
| AMEND — dokładniejsza matematyka | Rozdzielone last trading/delivery/roll, konwersja simple/eff funding, test 13/14 dni | §3.4, E1-T02 |
| AMEND — profil v1.0 może kolidować z historycznym wydaniem | Autoryzowana rewizja lub wolny okres; deduplikacja i jeden kontrolowany koszt | §6, E1-T01/T05 |
| COMPATIBLE WITH CONDITIONS — pilot #1339 | Izolowany Codespace, ochrona exact lease/CI/main/release, brak nieograniczonego freeze | §5.1, §10 |
| PR-y starszych prac PI | Uzgodnienie #1205, bez wznawiania i scalania niepowiązanych draftów | §4.3 |
| Zbyt dużo nowych obowiązków | Zachowano **jedno E1 / pięć tasków**, rozdzielono Business DoD od poprawnego technicznie partial | §7 |
| v0.3 → v0.4: wcześniejsze trzy decyzje ownera wciąż robocze | Wprowadzono `OWNER_APPROVED` dla DEC-01/03 i modelu DEC-05, bez sugerowania zgody na całą rewizję lub płatny LIVE | metryka, §§7.3, 8–10 |
| v0.3 → v0.4: niejednoznaczne `SHOULD` 12M i słowo „pozytywny spread” | 12M `MUST`, 3M/6M `SHOULD`, znak spreadu dowolny; miesięczny punkt pokrywa miesiąc T0+12M | §§2.2, 3.2, FINAL-04/05 |
| v0.3 → v0.4: niejednoznaczny `asOf`, ryzyko płatnej próby przy brakach | Niezmienne serwerowe T0=`job.command.asOf`, czasy pobrania/seal odrębne, pre-paid gate FINAL-04/05/09/10, materialny wpływ M/P po generacji | §§3.5, 3.7, 6, FINAL-09/10 |

---

**STATUS KARTY** `v0.6 / OWNER_APPROVED` · 02.12.2026, z odrębnymi zapisami operacyjnymi DEC-07 i DEC-08. **C01/E2 `IN_PROGRESS`.** Bazowe E1 i C01/E3 `NOT_STARTED / NOT_AUTHORIZED`. Limit DEC-04 zatwierdzony, płatne działania po kwalifikacji. Aktualny punkt wznowienia w §10.5. Trwałe decyzje operacyjne w §§10.3–10.4.
