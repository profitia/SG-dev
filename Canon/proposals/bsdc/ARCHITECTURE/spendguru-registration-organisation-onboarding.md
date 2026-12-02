# Karta Projektu BSDC — SpendGuru Registration & Organisation Onboarding

**Rewizja v0.2 · 2026-12-01 · projekt i roadmapa zaakceptowane przez Ownera**

**Metodologia: BSDC Canon v1.3, §9 · Launcher v1.3 · OWNER_APPROVED**

> Retrospektywna formalizacja i wznowienie istniejącej inicjatywy. Owner zaakceptował projekt oraz kompletną roadmapę END-TO-END w rewizji v0.2 i upoważnił do publikacji Karty. C01/E1 oraz odrębna dostawa PORR w Staging wymagają własnych dyspozycji wykonawczych.

| Pole | Wartość |
| --- | --- |
| initiativeId | `ARCH-REGISTRATION-ORGANISATION-STAGE-I-20261110` — zachowanie historycznej tożsamości; PMOS parent `cmwb5rbpa000012rdxjs5g20i` (REPORTED przez Codexa); historyczna rejestracja Stage I, ta sama Karta obejmuje także plan Stage II z kanonu produktu. |
| projectKey | `ARCHITECTURE` (zarejestrowany aktywny profil) |
| Profil prowadzący / współpracujący | ARCHITECTURE — Architecture Platform; SG2 — SG Runtime/AppShell i konsumenci; SRM — adapter Registry/MGBI i konsumenci; CIC — własny profil/authority dla Etapu II |
| Repozytorium / authority ref | `profitia/SG-dev/main`; CIC: `profitia/conversational-intelligence-core/main` zgodnie z własnym governance |
| Kanoniczna ścieżka Karty | `Canon/proposals/bsdc/ARCHITECTURE/spendguru-registration-organisation-onboarding.md` · ARCHITECTURE, `RESOLVED / ALIGNED / ALLOWED`, powierzchnia `SG2-BASE-019` wg odczytu resolvera. |
| Owner biznesowy | Owner SpendGuru / Profitia |
| Status projektu / etap BSDC | `OWNER_APPROVED` dla projektu i roadmapy · C01/E1 `W_TRAKCIE` · historyczny wynik Stage I PARTIAL/BLOCKED. |
| Utworzono / zaktualizowano | 2026-12-01 / 2026-12-01; historyczne rozpoczęcie 2026-11-10 |
| Ostatnia zweryfikowana rewizja Karty | Zamrożona rewizja wejściowa v0.2 [`a338f902c90a4467b26816d0b77232e39bff8c8b`](https://github.com/profitia/SG-dev/blob/a338f902c90a4467b26816d0b77232e39bff8c8b/Canon/proposals/bsdc/ARCHITECTURE/spendguru-registration-organisation-onboarding.md). Wynik odczytu publikacji z `main` jest w handoffie publikacyjnym. |
| Akceptacja projektu i roadmapy | `OWNER_APPROVED` · 01.12.2026 · DEC-APPROVAL-01 · dokładna zaakceptowana rewizja v0.2 [`a338f902c90a4467b26816d0b77232e39bff8c8b`](https://github.com/profitia/SG-dev/blob/a338f902c90a4467b26816d0b77232e39bff8c8b/Canon/proposals/bsdc/ARCHITECTURE/spendguru-registration-organisation-onboarding.md). |
| Kanon rozwiązania | [Registration & Organisation Onboarding v1.0][ONB]; historyczne decyzje [OWNER-DEC][DEC]; kanon w manifeście, nie dowód adopcji runtime |
| Cykl realizacji / aktualny etap | `C01` — pierwszy formalny cykl BSDC, kontynuacja prac historycznych; E1 w Development, odnotowany OWNER GO |
| Dedykowany Codespace | `VERIFIED` — `ARCH-IDENTITY`, własny checkout, Profitia, 2 vCPU/8 GB, auto-stop 30 min, automatyczne usuwanie wyłączone. Po próbie host zatrzymany przy zachowanej retencji. Szczegóły [PHR-READY]. |
| Lokalizacja wykonania | Repozytorium SG-dev; istniejący `.devcontainer/architecture/devcontainer.json` jako baza, konfiguracja faktyczna dla ARCH-IDENTITY do weryfikacji; zakresy ścieżek §4 |
| Punkt wznowienia środowiska | Historyczny `sgdev-shared`, stan pracy wg [PHR-HANDOFF][H13] i [PHR-E2E][E2E]; aktywny checkout nowego workspace DO_USTALENIA; nie zakładać, że lokalne WIP trafiło do main |
| Start i odtworzenie środowiska | [Runbook Parallel Development][PD-RUN], [Adapter ARCHITECTURE][ARCH-AD]; docelowa konfiguracja odtwarzalna z repo i bezpiecznych bindingów; stan połączeń DO_USTALENIA |
| Prywatne Preview | `VERIFIED_HEALTH` — Identity na prywatnym porcie 3600, odczyt `/healthz` przez GitHub zwrócił `ok`. Start z czystym środowiskiem procesu i bez danych Development. AppShell/Clerk i pełna kompozycja do adopcji w potrzebnym zakresie. [PHR-READY]. |
| Ostatni odebrany AS-BUILT i jego freeze | BRAK zidentyfikowanego odebranego dokumentu tej inicjatywy; istnieją historyczne dowody, nie zastępują AS-BUILT |
| Stała ścieżka AS-BUILT / AS_BUILT_STATUS | `Canon/proposals/bsdc/ARCHITECTURE/spendguru-registration-organisation-onboarding-as-built.md` — resolver `RESOLVED / ALIGNED / ALLOWED` (REPORTED); `PLANNED`; uzgodniony pierwszy freeze po pełnym odbiorze C01 Stage I, następnie kumulatywna rewizja Stage II. |

### Ciągłość środowiska projektu — ARCH-IDENTITY

**Koncepcja uzgodniona z Ownerem 2026-12-01 (DEC-NEW-01):** trwała przestrzeń developerska obejmuje docelowo całą domenę Identity: rejestrację i logowanie, Clerk/OTP, cykl życia konta, zdarzenia IdP, przypomnienie/zmianę hasła, sesje i profil, onboarding organizacji, membership, zaproszenia i kontekst organizacyjny. Pierwszą adopcją jest dokończenie obecnego onboardingu. Pozostałe funkcjonalności włączamy do lokalnego środowiska przy rzeczywistych zmianach biznesowych (**Incremental Adoption — On Demand**), nie przez osobny projekt migracji działającego Identity.

- Checkout monorepo obejmuje istniejący kod; nie przenosimy go z Render, nie duplikujemy, nie tworzymy drugiego Identity Runtime, osobnego źródła kodu ani permanentnego brancha integracyjnego. `main` pozostaje authority.
- Uruchamiamy minimalny spójny lokalny zestaw hostów/kontraktów potrzebny dla wiarygodnego przebiegu onboardingu; istniejące auth i rejestracja są wejściem i zakresem odpowiedniej regresji, nie nakazem przebudowy. Współdzielone API używane tylko w rzeczywiście dopuszczonym zakresie. Lokalna izolacja procesu nie gwarantuje izolacji zewnętrznych zapisów, cookies, webhooków, danych ani budżetów.
- START: po mandacie etapu Codex potwierdza istniejące workspace i WIP, wybiera odtwarzalny wariant, przydziela zasób tylko w granicach dopuszczenia, ustala tożsamość/płatnika/retencję/auto-stop, profil, repo, PHR, połączenia, porty i prywatne Preview. Devcontainer obecnie definiuje porty 3203 (PMOS) i 3500 (Architecture Lab); nie są one dowodem gotowości portów Identity/AppShell. Nie kopiować sekretów, bindingów lub delegacji PCI/Forecasts/PORR.
- RESUME: potwierdzać tożsamość hosta, checkout, stan lokalnych zmian i zależności. Nie wymuszać pełnej ponownej kwalifikacji z powodu ruchu main. Nie nadpisywać pracy innych sesji.
- RECOVERY: kod, konfiguracja niesekretna i dowody w trwałych autoryzowanych źródłach; odtworzenie hosta + readback rejestracji, origin, praw, połączeń i preview. Zmiana hosta nie odnawia automatycznie grantów. Zachować historię wymiany hosta i unieważnić nieaktualne dopuszczenia właściwą procedurą.
- Trwałość po zamknięciu onboardingu jest intencją Ownera. ARCH-IDENTITY służy bieżącej inicjatywie oraz kolejnym cyklom tej samej funkcjonalności; pozostałe funkcje Identity adoptowane na żądanie. Dla przyszłej odrębnej inicjatywy lub pracy równoległej ponownie rozstrzygnąć dedykację zgodnie z runbookiem i zapewnić izolację. Fizyczny host może zostać wymieniony z zachowaniem tożsamości i odtwarzalności. Codex raportuje widoczne `SG-dev Shared Development` i `Architecture PMOS`, brak ARCH-IDENTITY; stan historycznego WIP niepotwierdzony. Nie jest to wyjątek od runbooka ani zgoda na tworzenie zasobów.

## 1. Potrzeba użytkownika i oczekiwany rezultat

**Potrzeba.** Nowy użytkownik SpendGuru po utworzeniu konta i uwierzytelnieniu powinien móc samodzielnie przygotować przestrzeń swojej firmy, wskazać obszary zakupowe, opcjonalnie zaprosić współpracowników, a po aktywacji pakietu rzeczywiście korzystać z funkcji w poprawnym kontekście organizacji. Zespół ma otrzymać dostęp bez ręcznej konfiguracji każdego konta i bez powielania tożsamości. W kolejnej części tego samego programu asystent używa uprawnionego kontekstu profilu i pomaga wrócić do ostatniej pracy.

**Odbiorcy.** Pierwszy użytkownik zakładający polską spółkę (PORR to pierwszy klient, odrębny przypadek istniejącej organizacji), zaproszeni członkowie, istniejący użytkownicy wielu organizacji, Owner konfigurujący ofertę w Package & Limits, operatorzy właściwych usług. Identity jest wspólną zdolnością platformy, nie modułem specjalnym dla PORR.

**Miara sukcesu.** Dwa komplementarne przebiegi w Development: A — nowa, autoryzowana organizacja testowa: konto/OTP → jedna trwała organizacja → profil i kategorie → zaproszony członek z własnym kontekstem → rzeczywisty pakiet i dostęp → AppShell właściwej organizacji. B — istniejący PORR: jednoznaczne powiązanie kanonicznego ID z istniejącymi wdrożeniami, członkostwem i pakietem; odbiór assignmentu i dostępu bez tworzenia duplikatu. Dla Etapu II: faktyczna odpowiedź asystenta korzystająca z profilu, nowe logowanie → powitanie i dozwolony powrót. Odbiór obejmuje przypadki negatywne, regresję istniejących kont oraz izolację przynajmniej dwóch zakresów użytkownik–organizacja. Kryteria FINAL w §5.5.

**Priorytet i granice.** Najpierw dokończyć Etap I istniejącego kanonu. Nie czekać na pełny rozwój ACG/CIC, Findera, Forecasts ani PCI, chyba że wykazana zostanie rzeczywista zależność konkretnego taska. Etap II pozostaje w tej samej Karcie jako C02 po pełnym odbiorze Stage I i pierwszym AS-BUILT C01 (DEC-PENDING-01: OWNER_APPROVED, 01.12.2026). Odrębny mandat C02 po rozliczeniu C01. JDG, płatności, trial, automatyczna oferta, pełny claim/join bez zaproszenia, rozbudowana historia aktywności, pełne zarządzanie cyklem życia organizacji poza wymaganym zakresem i nowe funkcjonalności hasłowe są wyłączone. Zachować historyczne cztery korekty auth; poprawiać wykazane braki, nie odtwarzać gotowego logowania. Staging/Production, DNS produkcyjny, nowe granty, zasoby i płatne wywołania nie są autoryzowane tą Kartą.

### Ciągłość biznesowa — PORR Manual Onboarding Fallback (DEC-NEW-04)

**Termin biznesowy przekazania aplikacji PORR: 11.12.2026** (10 dni od decyzji Ownera 01.12.2026). Automatyczny onboarding pozostaje scenariuszem podstawowym i celem C01. Na wypadek ryzyka niedotrzymania terminu Owner rezerwuje możliwość kontrolowanego ręcznego przeprowadzenia pełnego onboardingu PORR i jego użytkowników. Celem jest stan równoważny temu, jaki powstałby po prawidłowym przejściu docelowego automatycznego mechanizmu, bez konieczności ponownego onboardingu po jego uruchomieniu.

Scenariusz awaryjny obejmuje pełną weryfikację organizacji i danych rejestrowych z właściwym pochodzeniem, uzgodnienie kanonicznego Organisation ID PORR (zachowanie istniejącego rekordu i powiązań; utworzenie wyłącznie po wykluczeniu duplikatu i w ramach dopuszczenia), kompletne dane i profil organizacji, slug/adres, branżę, zespół i kategorie, zweryfikowane konta Clerk i poprawne User ID, membership, role i osobiste kategorie, właściwy pakiet w Package & Limits, projekcję i aktualne prawa E1, prawidłową sesję, kontekst organizacji i rzeczywiste korzystanie z uprawnionych funkcji SG2/SRM. Weryfikacja obejmuje również wymagane stany zakończenia procesu i jego trwałość po ponownym logowaniu. Użytkownik zachowuje normalne uwierzytelnianie, wymagane potwierdzenia tożsamości i kontrolę dostępu; nie oznacza to ręcznego ustawiania fikcyjnych dowodów OTP, zaproszeń ani zdarzeń dostawców.

Wykorzystać wyłącznie istniejące autorytatywne modele danych, obowiązujące kontrakty i dopuszczone operacje administracyjne. Bez hardcode PORR, dublowania systemu Identity, obchodzenia RLS/E1/Clerk, nadawania nieuzasadnionych ról, współdzielenia sekretów ani naruszania izolacji innych organizacji. Zachować idempotencję, audyt, pochodzenie i integralność danych, kontrolę spójności skutków między usługami, recovery oraz dowód równoważności końcowego stanu. Jeżeli dopuszczona ścieżka administracyjna nie istnieje lub nie zapewnia pełnej równoważności, jawnie wskazać lukę, potrzebną autoryzację, koszt i bezpieczną alternatywę; nie deklarować gotowości na podstawie samego planu.

**Wykonalność: NOT VERIFIED / RESERVED, nie gotowy plan wykonawczy.** Druga recenzja Codexa nie znalazła dopuszczonej operacji uzupełniającej pełny profil i powiązanie podatkowe pod istniejącym UUID PORR oraz wszystkie wymagane członkostwa. ChatGPT niezależnie odczytał [DIR-BOOT], [ORG-CREATE], [ENT-SYNC] i [ID-HTTP]: historyczny bootstrap dotyczył jednej wewnętrznej organizacji Profitia z wyłączonymi aplikacjami; `organisation.create` wymaga bieżącej autoryzacji BOOTSTRAP, kompletnego zweryfikowanego szkicu i przy nowym utworzeniu generuje UUID; assignment nie zastępuje aktualnej projekcji E1. Nie udowodniono braku każdej możliwej operacji w całym repozytorium ani aktualnej gotowości runtime. Nie stosować historycznego bootstrapa jako gotowej procedury PORR, nie zmieniać UUID i nie tworzyć drugiej ścieżki zapisu. Brak dopuszczonej operacji dla niezbędnego stanu lub nierozstrzygnięta tożsamość PORR = NO-GO dla fallbacku do usunięcia blokera.

**Środowisko przekazania PORR — STAGING (DEC-PENDING-04: OWNER_APPROVED, 01.12.2026):** adres docelowy `https://porr.spendguru.app`, termin 11.12.2026. C01 i dotychczasowe dowody dotyczą Development; [ID-HTTP] ma jawne ograniczenie `ORGANISATION_BOOTSTRAP_DEVELOPMENT_ONLY`. Decyzja o Staging ustanawia cel biznesowy, nie rozszerza automatycznie wykonawczego zakresu C01 ani nie potwierdza istniejącego mapowania domeny. Przekazanie w Staging wymaga odrębnej kwalifikacji rzeczywistej topologii, kompatybilności usług, danych, tożsamości, pakietu i E1, właściwych originów Clerk, domeny, sposobu promocji/wydania, recovery oraz odrębnego mandatu środowiskowego. Nie wyłączać ograniczenia Development-only, nie kopiować konfiguracji, grantów, danych lub tożsamości między środowiskami przez analogię. Nie traktować aliasu usługi jako dowodu jej tożsamości. Production poza zakresem.

**Zakres biznesowy przekazania PORR (wskazany przez Ownera; gotowość poszczególnych modułów niepotwierdzona):**

| Moduł / zdolność | Priorytet i stan wskazany przez Ownera | Odpowiedzialność / warunek odbioru Staging |
| --- | --- | --- |
| Benchmark Finder + Precomputed Forecasts | MUST HAVE; rozwijane w odrębnym zadaniu | Właściwe inicjatywy Finder/Forecasts; rzeczywisty dostęp w kontekście PORR i działające wcześniej obliczone prognozy. |
| Price Change Index (PCI) | Zdefiniowane kategorie; zakres jeszcze nierozpoczęty wg Ownera | Właściwa inicjatywa PCI; ustalić listę kategorii, wynik i ownera odrębnego zakresu; bez implementacji PCI w Karcie Identity. |
| X-Ray | W zakresie przekazania | Właściwy owner SRM/X-Ray; dostęp i działanie w kontekście PORR. |
| ADP | W zakresie przekazania | Właściwy owner ADP; dostęp i działanie uzgodnionego zakresu. |
| Procurement Insight — raport ropy i asfaltu | MUST HAVE dla raportu; rozwijany w odrębnym zadaniu | Właściwa inicjatywa Procurement Insight; dostęp i działający raport ropy i asfaltu w Staging. |

Powyższe są wymaganiami przekazania aplikacji PORR, nie nowymi taskami implementacyjnymi Identity. Odpowiedzialności konkretnych zadań, zakres gotowości oraz ich dowody/release potwierdzić u właściwych ownerów. Nie przejmować ich PR, mandatów ani implementacji. Brak gotowości któregoś modułu nie blokuje niezależnego rozwoju/odbioru self-service w Development, ale wpływa na rzeczywistą gotowość dostawy PORR. Dwa MUST HAVE nie mogą być uznane za odebrane na podstawie samego dostępu do menu. Pozostałe wskazane moduły również pozostają w zakresie przekazania, chyba że Owner jawnie zmieni zakres. PCI wymaga osobnego uzgodnienia z uwagi na nierozpoczęty zakres kategorii. Nie deklarować gotowości któregokolwiek modułu bez dowodu z właściwego środowiska.

**Wynik kwalifikacji konsultacyjnej 01.12.2026 — PORR DELIVERY: NO-GO dla potwierdzenia pełnej gotowości dziś; termin 11.12 pozostaje celem Ownera.** Nie jest to dowód niemożliwości dostawy ani decyzja o zmianie zakresu. C01/Development i dostawa Staging pozostają osobnymi rezultatami, z własnymi mandatami, dowodami i warunkami STOP. Przygotowania Staging nie uzależniać od ukończenia ARCH-IDENTITY, T02 ani pełnego odbioru C01. Nie tworzyć drugiego systemu Identity ani sztucznego etapu BSDC dla koordynacji dostawy.

| Obszar | Stan na 01.12.2026 / status dowodu | Właściciel zależności i warunek gotowości |
| --- | --- | --- |
| Domena i wydanie SG2/SRM | REPORTED: `porr.spendguru.app` NXDOMAIN; istniejące hosty demo działają do ekranu logowania. Render: SG2 Runtime `88c9e0a…`, Dashboard/workery `518f1ad…`, SRM `45ea5ff…`; różnice deploy ID SG2 względem rejestru przy zgodnym SHA. | SG2/SRM oraz operator domeny: readback LKG, dokładne mapowanie hosta, TLS, sesja HUMAN, origin/redirect Clerk i deep linki. Demo login nie jest odbiorem klienta. [SG2-TOP], [SRM-TOP], [PROMOTION]. |
| Wspólna tożsamość i E1 | VERIFIED: [ARCH-TOP] staging RESERVED/NOT_ONBOARDED; [ID-HTTP], [SG2-SESSION], [SRM-BOOT], [LIMITS-ACCESS] mają ograniczenia Development lub powiązania specyficzne dla Development. REPORTED: brak Identity Runtime Staging i gałęzi platform_private Staging; SG2/SRM gałęzie ready. Nie potwierdzono sesji, uprawnień ani tożsamości PORR w Staging. | ARCHITECTURE + SG2/SRM: odrębna kwalifikacja i dopuszczenie topologii, właściwy autorytet danych, issuer/origin/receiver, zwykłe role, E1, izolacja, recovery; żadnego przenoszenia grantów przez analogię. |
| Package & Limits | REPORTED: limits-staging build_failed, placeholder build/start, health 502, gałąź Limits Staging archived. VERIFIED historyczny inwentarz [LIMITS-INV] dokumentuje zasób i wcześniejszy build_failed, nie aktualny stan gałęzi ani 502. | ARCHITECTURE / owner Limits: działający właściwy magazyn i panel, assignment → projekcja → aktualna decyzja E1, zwykła rola, dopuszczona aktywacja. |
| Finder / Precomputed Forecasts | VERIFIED [DISCOVERY]: wymaga środowiska i konkretnego service ID Development. REPORTED #1413 merged, dowód Brent ICE w Development; starsze Staging Dashboard/workery nie dowodzą gotowości. | Właściwe projekty Finder/Forecasts: kwalifikowalna kompozycja Staging, rzeczywiste wyszukiwanie i uzgodniony zakres zapisanych prognoz, pochodzenie, aktualność, licencje i dostęp PORR. [P1413], [FORECAST-CARD]. |
| Oil & Asphalt | VERIFIED [INSIGHTS-RUNTIME] DEVELOPMENT_ONLY i [OIL-CARD] v0.5 E1 NOT_STARTED / NOT_AUTHORIZED, brak zakresu Staging/publikacji klientowi. REPORTED wdrożony SG2 Staging nie zawiera ścieżki raportu. | Właściwi ownerzy PI/Oil: rekomendacja do uzgodnienia — jedno rzeczywiste zrecenzowane i dopuszczone wydanie raportu dostępne PORR w aplikacji, jeśli kontrakt na to pozwala. Nie wymagać całego schedulera ani self-service raportów tylko dla tej dostawy. Nie zmieniać zakresu Karty Oil bez decyzji. |
| PCI, X-Ray, ADP | NOT VERIFIED dla wymaganego zakresu Staging; PCI kategorie wg decyzji Ownera, zakres jeszcze nierozpoczęty. | Odrębni ownerzy modułów: rzeczywisty wynik w kontekście PORR albo jawna decyzja Ownera o zmianie zakresu; żaden moduł nie jest automatycznie odroczony. |

**Odrębna ścieżka operacyjna dostawy Staging (plan koordynacji, nie dodatkowy etap ani mandat C01):**

1. Natychmiast po właściwym GO do przygotowania: równoległa kwalifikacja wspólnych zależności i kanonicznej tożsamości PORR w Staging (ARCHITECTURE, SG2/SRM, Limits); domena/TLS/Clerk i sesje (właściwi operatorzy); gotowość kandydatów obu MUST HAVE i pozostałych modułów (ich ownerzy). Wykorzystać istniejące środowiska, aktualne dowody i rzeczywistą deltę. Sprawdzić LKG przed każdą chronioną promocją; nie zakładać, że identyczny SHA lub działający demo host dowodzi gotowości nowego adresu. Właściciele ustalają krytyczny łańcuch, dostępność operatorów i okna, plan kosztów oraz skonsolidowane dopuszczenia. Nie opóźniać niezależnych prac czekaniem na pełny C01.
2. Po zbiegu kwalifikowanych zależności: właściwa gotowość Staging, dopuszczone aktywacje/promocje kandydatów, poprawna tożsamość środowiskowa i autorytet danych. Automatyczny wariant wymaga odrębnie zatwierdzonej adaptacji istniejących kontraktów/bindingów i odbioru w Staging; promocja samego SHA zachowuje ograniczenia Development-only. Wariant ręczny może pominąć rozmowę, lookup i wysyłkę zaproszeń tylko jeśli stan docelowy jest osiągany dopuszczonymi operacjami i zachowuje semantykę lifecycle; brak autoryzowanej ścieżki uzupełnienia istniejącego UUID pozostaje blokerem. Oba warianty dzielą wspólne blokery środowiska, dostępu i modułów. Przy fallbacku: lista stan → operacja → operator → dopuszczenie → dowód; kanoniczny UUID potwierdzić przed przypisaniem. Nie symulować tożsamości ani receiptów.
3. Dane, profile, zweryfikowane konta, membership, assignment i aktualna projekcja E1 we właściwym Staging → skoordynowany odbiór po ponownym logowaniu na `https://porr.spendguru.app`: izolacja, sesja, deep linki, oba MUST HAVE i wszystkie pozostałe uzgodnione moduły → przekazanie z dowodami i właścicielem utrzymania. Oddzielne dowody Staging wg [PROMOTION], bez PMOS/PHR lifecycle dla operacji o celu Staging; zadania przygotowawcze Development zachowują własne zasady continuity. Brak gotowości nie jest zgodą na demo bypass, podłączenie danych Development ani ograniczenie zakresu dostawy.

**Lead time = DO_OSZACOWANIA.** Historyczna rekomendacja 08.12 (09–10.12 na fallback) zostaje zastąpiona propozycją planistyczną Codexa i ChatGPT: **07.12.2026, 12:00 CET, najpóźniejszy Go/No-Go dla pełnej dostawy 11.12**, z oknem 08–10.12 na uzgodniony odbiór i korekty. To rekomendacja, nie zatwierdzona data ani gwarancja. Przygotowanie i uzyskanie mandatów musi rozpocząć się odpowiednio wcześniej, a wynik najdłuższego łańcucha może wymagać decyzji przed 07.12. GO tylko przy operacyjnie gotowych wspólnych zależnościach, potwierdzonym UUID, dopuszczonym wariancie onboardingu, obu MUST HAVE na kwalifikowalnych wersjach, wiarygodnym planie gotowości pozostałego zakresu oraz dostępnym oknie i operatorach odbioru. Jeżeli nadal trzeba uruchomić Identity/Limits Staging lub dopiero uzyskać kwalifikowalny MUST HAVE, rekomendacja NO-GO pełnej dostawy; Owner rozstrzyga zakres/termin, nie agent. Nie czekać do punktu decyzji przy ujawnieniu wcześniejszego blokera. Brak pomiaru porównywalnego pełnego uruchomienia.

**Mandat:** decyzja Ownera rezerwuje wariant awaryjny, nie uruchamia go. Ewentualna realizacja wymaga odrębnego wyraźnego GO oraz właściwych aktualnych dopuszczeń do konkretnych operacji, środowiska, danych, kont i kosztów. C01 zachowuje zakres wykonawczy Development; docelowe środowisko przekazania PORR to Staging, a wszystkie operacje w Staging (w tym fallback, wydanie i ewentualne zmiany domeny) wymagają odrębnego zakresu i autoryzacji. Sam wybór Staging nie jest mandatem. Nie rozszerzać istniejącego mandatu, nie wykonywać teraz prób ani zapisów. Odbiór PORR w wariancie ręcznym rozliczyć oddzielnie od odbioru self-service: równoważny stan biznesowy nie dowodzi działania automatycznego flow ani nie zamyka niespełnionych FINAL C01.

## 2. Aktualne rozwiązanie i kluczowe ustalenia

### 2.1. Retrospektywny baseline (przed C01)

Poniższy zapis rekonstruuje istniejący projekt, nie nadaje mu wstecznie etapów BSDC, PASS, mandatów ani odbioru. Nie rozpoczynamy od nowa i nie tworzymy fikcyjnego cyklu C00.

| Data / zakres | Stan i dowód | Znaczenie dla wznowienia |
| --- | --- | --- |
| 10–13.11 | Kanon v1.0, [PR #967][P967], [decyzje Ownera][DEC], zaakceptowany projekt UX [#976][P976]; [issue #1079][I1079] — otwarty Etap I: aktywacja Development i odbiór | Wymagania i uzgodnione UX zachować. Nie utożsamiać issue z PDR. |
| 13–17.11 | [Handoff 13.11][H13], [resume-v2][RESUME], [checkpoint kontynuacji][CHECKPOINT]; historyczny status IN_PROGRESS_NOT_DEPLOYED, praca i dowody zachowane; PR #1078 polityka, #1075 [anulowany CI][CI1075]; 206/345 testów wg evidence | Dowody historyczne z konkretnych wejść, nie nowy PASS; potwierdzić aktualną stosowalność. |
| 18–23.11 | Kontynuacja Stage I i naprawy auth #1191 / #1193; [PR #1268][P1268] Source264 — zintegrowany zakres 264 plików (143 ARCH, 72 SG2, 49 SRM); 0a095bcd46c51fb4ca20290990144215458f1977; zamrożone źródło 4cfa2928581eb31ef24b21e5b087571ff4a07b09. [Handoff SG2][SG2-H] | Implementacja i wybrane CI potwierdzone; nie dowód aktywnego onboardingu. Source264: PHR raportuje prywatną regresję 139/139 dla zamrożonego źródła; [CI PASS][CI1268] oraz [późniejszy CI FAIL][CI1268FAIL] dotyczą odrębnych przebiegów. Nie uogólniać PASS na main. Nie zakładać adopcji Source274 ani ważności starych dopuszczeń. Finder odrębny HOLD. |
| 24.11 | [PR #1306][P1306] i [kwalifikacja AF29][CIAF29]; [Identity AF29][ID-H] — live 24.11, pasywne sprawdzenie health/account; [Fresh user E2E partial][E2E] — PHR dokumentuje rzeczywiste nowe konto, HUMAN OTP, awatar, wejście do dashboard i sesję; onboarding nie wystąpił; snapshot pasywnie zwracał `ONBOARDING_UNAVAILABLE` | Ostatni udokumentowany odbiór częściowy. `REGISTRATION_AND_HUMAN_OTP=VERIFIED`, `DASHBOARD_ENTRY=VERIFIED`, `ORGANISATION_ONBOARDING_E2E=BLOCKED` wg raportu, nie nowa osobista próba ChatGPT. |
| 24.11 | [Test A read02][READ02] — wygasła zgoda na szczególny odczyt, stwierdzony problem bindingu/odzyskania; brak potwierdzenia aktywnego MGBI end-to-end | Jednorazowe dopuszczenie zużyte/wygasłe wg recenzji. Nie przenosić zgody; recovery TEST_A dotyczy starego konta, nie blokuje nowego użytkownika, chyba że faktycznie wymaga tego samego bindingu. |
| 29.11–01.12 | [Parallel Development][PD] i [Development & Release Optimization][OPT]; BSDC v1.3 [manifest 3.56.0][MANIFEST] | Nowe aktywne możliwości wykorzystać przy wznowieniu; bez ponownego projektowania produktu i bez aktywowania pilotów poza zakresem. |

**Tożsamość i ciągłość.** Zachowujemy `ARCH-REGISTRATION-ORGANISATION-STAGE-I-20261110`. Codex odczytał historyczny parent PMOS `cmwb5rbpa000012rdxjs5g20i` oraz statusy `running` dla aktywacji 13.11 (`ARCH-REGISTRATION-STAGE-I-DEVELOPMENT-ACTIVATION-20261113`, `cmwepib3b000076a3f6bcjy5q`), kontynuacji 17.11 (`ARCHITECTURE-REGISTRATION-STAGE-I-CONT-20261117`), naprawy Auth (`ARCH-REGISTRATION-AUTH-REPAIR-20261118`) oraz powiązanych kontynuacji SG2/SRM; przekazanie Codespace i konsultacyjna kontynuacja SG2 13.11 `completed`. Źródło [H13-REVIEW] i recenzja Codexa; statusy PMOS REPORTED (nie odczytano ponownie chronionych rekordów przez ChatGPT). `running` nie oznacza aktualnego mandatu. Powiązać przy wznowieniu, nie powielać i nie otwierać zamkniętych tasków.

**PDR/AS-BUILT:** wcześniejszy niezależny research ChatGPT nie wykazał Karty w drzewie BSDC. Codex poszerzył sprawdzenie o pełne drzewa [SG-REVIEW] i [PHR-REVIEW], wyszukiwanie po historycznym ID i nazwie; nie znalazł wcześniejszego trwałego PDR ani odebranego AS-BUILT. To zakres wykonanego wyszukiwania, nie gwarancja braku każdego nieopublikowanego WIP. Jeden PDR, pierwszy formalny C01; bez C00. Jeżeli znajdzie się istniejący PDR, kontynuować go zgodnie z §6.6. Po zakończeniu konsultacji Owner dopuścił publikację jednej Karty pod wskazaną ścieżką (DEC-APPROVAL-01).

**PORR:** historyczny [audyt PORR][PORR-BASE] z 11.11 niezależnie odczytany przez ChatGPT ma status `CANONICAL_PORR_ID_UNRESOLVED`, brak jednoznacznego dopasowania po nazwie/slug. Nie dowodzi braku organizacji. Ustalić rzeczywiste powiązania wdrożeń, członkostwa, pakietu i rejestrowej tożsamości przed aktywacją/assignmentem; bez duplikacji.

### 2.2. Stan rozpoznany na 01.12.2026

Źródła: wcześniejszy niezależny research ChatGPT na `SG-dev/main` `30e2f6d0f117b7ad5ed9a793411f3c8c39b4ac51` i `PHR/main` `d8ff0558b6b720c2e16bc11d7c5e33b0de0a86f3`, następnie aktualny odczyt kanonu, manifestu, wzorca §9, rejestru routingu i devcontainer na `main` przy sporządzaniu Karty. To punkt odniesienia, nie freeze wdrożeniowy ani deklaracja, że main nie zmienił się od audytu.

| Usługa Development | Ostatni live odczytany w researchu 01.12 — SHA skrócony, deployment ID | Zakres wniosku |
| --- | --- | --- |
| [Identity Runtime](https://dashboard.render.com/web/srv-dbcse6jrjlhs73eib3sg) | `af29e43c…` · `dep-dc2i1q3ncjis73d1rd10` | Live od 24.11; nie potwierdzono aktualnych flag organizacyjnych |
| [SG2 Runtime](https://dashboard.render.com/web/srv-dapa3tid0e5s73f8bc5g) | `71868a38…` · `dep-dc74hitg1s2s73afgeog` | Live 01.12; stan funkcjonalny konkretnego flow do weryfikacji |
| [SRM Runtime](https://dashboard.render.com/web/srv-db1vu6gm7kps73d0e3r0) | `fe57599e…` · `dep-dc0vqebl550s73cubj80` | Live; nie dowodzi aktywnego MGBI BOOTSTRAP |
| [Package & Limits](https://dashboard.render.com/web/srv-dbi5at9srm7s73da7ol0) | `fe57599e…` · `dep-dc0vnpajnfac73f7idu0` | Live; nie dowodzi projekcji praw dla nowej organizacji |
| [SG2 Dashboard](https://dashboard.render.com/web/srv-dapa3ujm8hqs73a9t2og) | `677ace58…` · `dep-dc5efhp5efls73f7k1eg` | Live; Finder nie jest kryterium Stage I |
| [Source Hub](https://dashboard.render.com/web/srv-dbllmk0n74is73c2eptg) | `22ad6f86…` · `dep-dbpm8gp5efls73dkomhg` | Live; nie dowód licencji/admission MGBI |

W researchu wszystkie powyższe miały auto-deploy wyłączony. Porównano 10 wybranych blobów Git między wdrożonymi SHA a audytowanym main: zgodne pliki Identity (main, organisation-http/store/onboarding), SG2 (organisation-access/context, account-session), SRM (organisation-bootstrap, organisation context) i Limits (workspace-access). Wniosek: warto najpierw zbadać aktywację i brakujące wiązania, nie zakładać konieczności nowej implementacji wszystkich tych modułów. To nie pełne porównanie grafu builda, dowód rzeczywiście uruchomionych bajtów ani zgoda na deploy.

**VERIFIED — kod:** moduły organizacyjne i migracje są w repo; zgodność wybranych blobów oraz powyższe metadane odczytane niezależnie. **REPORTED — runtime funkcjonalny:** PHR 24.11 dokumentuje rejestrację/OTP i blokadę organizacji; nie powtórzono rzeczywistego E2E. **NOT VERIFIED:** aktualna konfiguracja niesekretna/aktywne flagi, rzeczywiste schematy/granty, bieżące bindingi, dopuszczenia MGBI i Mailgun, świeży PMOS, działanie Preview, domeny i Clerk redirects, pełny stan ACG/CIC oraz faktyczny ewentualny WIP. Neon project metadata potwierdza platform_private `spring-bread-28217539`, Limits `lingering-thunder-05075810`, SRM `snowy-breeze-40315151`, Source Hub non-prod `delicate-queen-44677134`; nie wykonano SQL ani świeżego odczytu branchy. Nie zakładać właściwości konkretnej bazy z nazwy projektu.

**Uzupełnienie recenzji v0.2:** Codex odczytał [SG-REVIEW] (`6789cfb4…`) i [PHR-REVIEW] (`9bbec19d…`), 6 dalszych zgodnych blobów live, Neon branch `development` dla platform_private, Render (te same SHA), Governance PASS i [Platform CI][CI-REVIEW] w toku w chwili odczytu. Pasywne GET bez sesji: healthz 200, account 401 ACCOUNT_REQUIRED, draft/snapshot 503 ONBOARDING_UNAVAILABLE. Są to datowane wyniki REPORTED; nie wykonano ponownego live E2E ani odczytu chronionych danych przez ChatGPT w tej iteracji. Wcześniejszy stan branchy z §2.2 uzupełnia ten odczyt, nie jest on readbackiem schematów i grantów.

**Niezależna kontrola v0.2 (VERIFIED, źródło `6789cfb4…`):** [handler][ID-HANDLER] zwraca 503 przy braku surface/boundary/account i [organisation-http][ID-HTTP] również mapuje błędy backendu na 503. Nie identyfikuje to konkretnej wyłączonej flagi. [store][ID-STORE] sprawdza duplikat i zapisany company record przed pobraniem, a aktywacja generuje `?organisation=<slug>` na dozwolonym originie po decyzji READY; [SG2 access][SG2-ACCESS] zależy m.in. od selection i aktualnej projekcji. [worker][INV-DELIVERY] rozróżnia ACCEPTED/REJECTED/UNKNOWN, nie dowodzi dostarczenia. [migracja 009][LIFECYCLE] zawiera CANCELLED/EXPIRED i outbox, ale w sprawdzonych handlerach/store nie znaleziono jawnej ścieżki odwołania i ponowienia przez uprawnionego zapraszającego. To konkretne potencjalne luki, nie dowód braku implementacji w całym systemie; kwalifikować w T01/T02. [PORR-BASE] potwierdza historyczny nierozstrzygnięty ID. [WRAPPER] odczytany bezpośrednio w SG-dev. Szczegóły w §4, FINAL-02/04/05/06/07.

**Najmniejsza uzasadniona delta:** najpierw ustalić dostępność istniejącej ścieżki, następnie domknąć wyłącznie wykazane luki. Nie zakładać ani pełnego redevelopmentu, ani samej aktywacji flag. Prywatny Preview umożliwia niezależny rozwój bez dublowania pełnego E2E; finalny odbiór pozostaje w Development.

### 2.3. Docelowy proces i warianty (istniejący kanon, nie nowa decyzja produktowa)

1. Rejestracja istniejącym Identity/Clerk, potwierdzony e-mail, User ID, profil, avatar; nowa sesja bez ponownego logowania. Przy kolejnych logowaniach pamiętany awatar, preferencja awatara ≠ płeć osoby, pojedyncze pole OTP, jedna automatyczna próba po kompletnym kodzie; bez zbędnego „Konto gotowe”. Zachować challenge i busy/deduplikację.
2. Brak odpowiedniej organizacji: rozmowa powitalna → NIP PL (normalizacja, checksum) → istniejący rekord/rejestr lub wąski MGBI General → karta danych spółki (nazwa, strukturalny adres z kodem, NIP, KRS/REGON tylko jeśli dostępne) → potwierdzenie/zmiana/niezgodność. Nie uzupełniać danych domysłem, nie używać KYS/Financial. Istniejący aktywny NIP nie nadaje członkostwa. Uprawnienie zakładającego nową firmę wg istniejącej polityki, bez checkboxa/oświadczenia i bez twierdzenia o zweryfikowanym umocowaniu.
3. Proponowany edytowalny slug, kolizje i rezerwacje; branża (Budownictwo / Przemysł i produkcja / Żywność i napoje / Inna), osobiste kategorie oraz własny katalog organizacji (nie analityczny Category Builder), liczba zespołu (1–5, 6–10, 11+; nie licencje), podsumowanie, możliwość poprawy i wznowienia. Atomowy i idempotentny zapis organizacja + tax binding + pierwszy aktywny owner; szkic ≠ organizacja.
4. Zaproszenia lub pominięcie; walidacja adresów/duplikatów, domyślny członek, 7 dni, odwołanie/ponowienie, GET nie konsumuje, zweryfikowany adres docelowy i aktywne prawa zapraszającego. Istniejący użytkownik innej organizacji dołącza na swoim koncie; brak automatycznej reaktywacji i dziedziczenia kategorii. Jednorazowe i idempotentne przyjęcie. Status maila: przygotowanie, kolejka, przyjęcie przez provider, dostarczenie, błąd lub UNKNOWN. Warianty szablonów i wołacz wg kanonu, bez twardego logo PORR dla SaaS.
5. Nowa organizacja testowa otrzymuje własny kontrolowany assignment; niezależnie po jednoznacznym potwierdzeniu istniejącego PORR ID Owner ręcznie konfiguruje/publikuje/przypisuje właściwy pełny pakiet PORR w istniejącym panelu. Nie zakładać, że ID jest znany i nie tworzyć duplikatu. Bez pakietu czytelny stan oczekującej aktywacji, bez ukrytych uprawnień. E1 kontroluje operacje, Package & Limits jest źródłem pakietu; revocation musi działać.
6. AppShell właściwej organizacji, zachowanie sesji i deep linków, jedno aktywne membership — wejście, wiele — wybór, brak — właściwy onboarding, prawa zawieszone — adekwatna odmowa. Slug/Host nie jest grantem. Obecne przekazanie `?organisation=<slug>` na dozwolonym host Development jest wariantem zaakceptowanym przez Ownera do odbioru wyłącznie w Development (DEC-PENDING-02); kanoniczny docelowy adres subdomenowy pozostaje wymaganiem produktu, nie jest zastąpiony bez decyzji. Rzeczywiste adresy Development i Clerk origins/redirects do odbioru; nie kopiować cookies/tokenów i nie wprowadzać własnego tokenu w URL.
7. Etap II: profile z uprawnionej projekcji Identity → ACG → CIC/host; kontekst profilu plus bieżący ekran, nie pełna wiedza o użytkowniku w modelu. Po rzeczywistym nowym logowaniu 2–3 potwierdzone aktywności (kategorie, X-Ray, zakończona rozmowa wg kontraktu), uprawniony powrót. Bez ponawiania na refresh/renewal, bez dodatkowego płatnego model call, bez blokowania AppShell przez awarię AI.

**UX/UI.** Wzorzec zaakceptowany historycznie; [MagicPath Kanon SpendGuru][MAGIC], [projekt Rejestracja i logowanie][MAGIC-REG] (historyczna zaakceptowana rewizja `471024743705894912` wg recenzji #976, mobile/motywy i symulacje), [projekt Logowanie PORR][MAGIC-LOGIN] dla zaproszeń, [rejestr prototypu][PROTO], [szablony zaproszeń][INV-T], [theme toggle][THEME]. Bieżące live binding i konkretne warianty, responsywność, fokus/klawiatura, reduced motion i klasyfikację PRODUKT / TYLKO PROJEKT / SYMULACJA należy zweryfikować proporcjonalnie do delty. Nie powtarzać już zaakceptowanego projektu tylko dla nowego Codespace. Ujednolicona kontrolka motywu nie resetuje rozmowy; brak nowego AppShella. Widoki ze sztucznymi odpowiedziami nie są dowodem integracji.

**Wybór rozwiązania.** Reuse/extension istniejącego Identity i kontraktów zamiast nowej usługi lub odtworzenia produktu. Rozwój w ARCH-IDENTITY, ukierunkowany lokalny dowód delty, jeden rzeczywisty odbiór wspólnego Development; bez wymagania podwójnego pełnego E2E. Gotowość istniejącej ścieżki sprawdzana od początku, bez zbędnego oczekiwania na Preview. Alternatywa — wyłącznie Render Dev — zwiększa zależności i ryzyko regresji; pełny klon platformy od razu zwiększa koszty, nie jest uzasadniony. Wąskie kontrolowane integracje i izolowane fixtures zamiast szerokiego kopiowania danych. Buy/new build nieuzasadnione dla już istniejących komponentów.

## 3. Checklista BSDC A–F (29 kryteriów)

Statusy dotyczą kompletności ustaleń DESIGN, nie dowodów wykonania. `USTALONE` nie oznacza odbioru Karty ani PASS runtime.

| ID | Status | Ustalenie / dowód / przyczyna |
| --- | --- | --- |
| A1 | USTALONE | Potrzeba od konta do przestrzeni zespołu, [ONB] §1, §15; §1 Karty. |
| A2 | USTALONE | Odbiorcy i Owner; §1, [ONB]. |
| A3 | USTALONE | Dwa mierzalne przebiegi C01 i osobne kryteria dostawy PORR, §1 i §5.1/5.5. Granice cyklu i adresu utrwalono decyzjami Ownera. |
| A4 | USTALONE | Priorytet Stage I, zakres Stage II, jawne wyłączenia; termin PORR 11.12 i rezerwowy manual fallback, §1, DEC-NEW-01/04. |
| B1 | W_TRAKCIE | Kod, kontrakty, [SG-REVIEW], [PHR-REVIEW], [PORR-BASE], bieżące dowody Codexa; aktualne flagi, schematy, granty i E2E nadal otwarte. |
| B2 | USTALONE | §2.2 oddziela VERIFIED od REPORTED; 503 nie identyfikuje przyczyny, luki invite i handoff, PORR ID nierozstrzygnięty. |
| B3 | USTALONE | Reuse/extension/integration wybrane zamiast nowej usługi; §2.3, [ONB] §3. |
| B4 | USTALONE | Owner przyjął ścieżkę readiness → minimalna delta → Development E2E → rozliczenie. Preview do iteracji, koszt i czas do oszacowania w T01, §5.2. |
| C1 | USTALONE | Główny scenariusz, invite, multi-org, powrót; §2.3, [ONB] §6–12. |
| C2 | USTALONE | NIP, slug, dane i pochodzenie, negatywne ścieżki, atomowość; §2.3/4. |
| C3 | USTALONE | Etap I i II oraz wyłączenia, adopcja Identity tylko na potrzebę; §1. |
| C4 | W_TRAKCIE | [P976], [MAGIC-REG], rewizja 471024743705894912 wg Codexa; mobile/motywy i symulacje historyczne; aktualny Canon Live Binding otwarty. |
| C5 | USTALONE | Warunki funkcjonalnego odbioru A/B i FINAL-01–08 określono w §5.5. Odbiorcy i limity operacji oraz dowody wykonania pozostają otwarte. |
| D1 | USTALONE | Własności i profile z [ONB] i rejestru; §4. CIC osobny authority. |
| D2 | W_TRAKCIE | Resolver potwierdził obecny routing PDR i planowanej ścieżki AS-BUILT dla ARCHITECTURE. Exact routing ścieżek przyszłej delty produktowej pozostaje do weryfikacji. |
| D3 | W_TRAKCIE | §4 rzeczywiste ścieżki i granice producentów; exact ścieżki zmian/G1 po ustaleniu delty. |
| D4 | W_TRAKCIE | §4.2 kolejność readiness, kontrakty bootstrap/lifecycle/peer/selection i delivery; rzeczywiste instalacje i prawa niepotwierdzone. |
| D5 | USTALONE | §4.2–4.3: dane prywatne, IdP, tenant, BOOTSTRAP HUMAN, E1, izolacja zapisów i źródeł; dowód adopcji pozostaje otwarty. |
| D6 | W_TRAKCIE | §4.3 izolacja DB/Clerk/outbox/assignment, koszty, LKG i recovery; faktyczna gotowość ARCH-IDENTITY niepotwierdzona. |
| E1 | USTALONE | Jeden etap E1 dla pełnego Stage I w Development i pierwszy FINAL-AS-BUILT. C02 zachowuje Stage II w tej samej Karcie, §5.2 i DEC-PENDING-01. |
| E2 | USTALONE | Cztery taski rezultatowe C01, warunki zakończenia i planowane dowody w §5.2. T01 ustala rzeczywistą deltę wykonawczą. |
| E3 | W_TRAKCIE | §5.2–5.4 profile, granice i zależności. OWNER GO C01/E1 utrwalony. Szczególne dopuszczenia operacyjne otwarte. |
| E4 | USTALONE | Plan dowodów obejmuje oba rzeczywiste przebiegi, odmowy, regresje, stosowalność CI oraz odczyt uruchomionej wersji, §5.2–5.5. Wyniki wykonania pozostają otwarte. |
| E5 | W_TRAKCIE | Skrócona ścieżka Stage I; czas i koszt DO_OSZACOWANIA. Termin PORR 11.12; lead time fallback od ostatniej zależności przez najdłuższy łańcuch operacji, odbiór i bufor; 07.12 godz. 12:00 CET — proponowany najpóźniejszy Go/No-Go pełnej dostawy Staging, 08–10.12 okno odbioru/korekt; wcześniejsza decyzja przy dłuższym łańcuchu, warunki §1. Brak pomiaru pełnego przebiegu. |
| E6 | USTALONE | Owner przyjął zintegrowaną roadmapę C01/C02 z Business DoD, zależnościami, numerowanymi taskami, rejestrem, FINAL-AS-BUILT, LCC, osobnymi GO i STOP, §5 i DEC-APPROVAL-01. |
| F1 | USTALONE | Decyzje, ograniczenia i niepewności zapisano w §6–7. Gotowość Staging, przewidywane koszty i wykonawcze dopuszczenia pozostają otwarte. |
| F2 | W_TRAKCIE | §9 BSDC v1.3, routing i E6 uzupełnione; następna recenzja tylko rzeczywistej delty. |
| F3 | USTALONE | Owner zaakceptował projekt i roadmapę 01.12.2026, DEC-APPROVAL-01. Dokładna rewizja v0.2 [`a338f902c90a4467b26816d0b77232e39bff8c8b`](https://github.com/profitia/SG-dev/blob/a338f902c90a4467b26816d0b77232e39bff8c8b/Canon/proposals/bsdc/ARCHITECTURE/spendguru-registration-organisation-onboarding.md). |
| F4 | USTALONE | §8 wskazuje uruchomiony C01/E1, prowadzący profil, mandat, aktywne taski, otwarte zależności, wrappery i rejestr §5.4. |

Bilans DESIGN: 20 USTALONE, 9 W_TRAKCIE, 0 DO_USTALENIA, 0 NIE_DOTYCZY, 0 ZABLOKOWANE. Bilans dotyczy ustaleń projektowych. Dowody wykonania pozostają w §5.4–5.5.

## 4. Architektura i drzewo monorepo

### 4.1. Granice odpowiedzialności i routing

Odczyt [current-architecture-baseline][ROUTING] na `main` 01.12 wykazał następujące **istniejące** surfaces `ALIGNED`: `IDENTITY-BASE-001`, `ARCH-BASE-001`, `LIMITS-BASE-001`, `SG2-BASE-001`, `SG2-BASE-016`, `ACG-BASE-001`, `ACG-BASE-002`. ChatGPT niezależnie odczytał rejestr; Codex dodatkowo raportuje resolver `RESOLVED / ALIGNED / ALLOWED` dla obu ścieżek PDR/AS-BUILT przez SG2-BASE-019 i próbki istniejących ścieżek zgodnie z ownerami. Wynik resolvera REPORTED; przyszłą exact deltę sprawdzić w obowiązującym routingu, a dopuszczenie publikacji rozliczyć odrębnie. Kod istniejący oznaczony ACTUAL; nie domniemywać klasy zmiany TRANSITIONAL ani nowych uprawnień. Własności zgodne z [ARCH-AD].

```text
profitia/SG-dev (main)
├── .devcontainer/architecture/devcontainer.json [ACTUAL; baza konfiguracji]
├── apps/
│   ├── identity-runtime/ [ACTUAL; ARCHITECTURE, IDENTITY-BASE-001]
│   │   ├── src/main.ts
│   │   ├── src/http-handler.ts
│   │   ├── src/organisation-onboarding.ts
│   │   ├── src/organisation-draft.ts
│   │   ├── src/organisation-http.ts
│   │   ├── src/organisation-store.ts
│   │   ├── src/invitation-email.ts
│   │   ├── src/organisation-invitation-delivery.ts
│   │   └── scripts/install-organisation-lifecycle.mjs
│   ├── package-limits/ [ACTUAL; ARCHITECTURE, LIMITS-BASE-001]
│   │   ├── src/workspace-access.ts
│   │   └── migrations/ [005-workspace-access, 006-workspace-identity-read,
│   │                    007-workspace-entitlements]
│   ├── sg-runtime/ [ACTUAL; SG2, SG2-BASE-001]
│   │   └── lib/platform/ [organisation-access.ts, organisation-context.ts,
│   │                     account-session.ts]
│   └── srm/ [ACTUAL; SRM, SG2-BASE-016]
│       ├── src/server/organisation-bootstrap.ts
│       └── db/private-store/035-organisation-registration.sql
├── packages/
│   ├── platform-contracts/ [ACTUAL; ARCHITECTURE, ARCH-BASE-001]
│   │   └── migrations/profile/ [007-organisation-onboarding,
│   │       008-organisation-create, 009-organisation-lifecycle,
│   │       010-organisation-access-projection, 011-application-organisation-context,
│   │       012-organisation-context-selection]
│   ├── assistant-context-contracts/ [ACTUAL; ARCHITECTURE, ACG-BASE-001]
│   └── assistant-context-gateway/ [ACTUAL; ARCHITECTURE, ACG-BASE-002]
└── Canon/
    ├── v1.0-spendguru-registration-and-organisation-onboarding-canon.md [ACTUAL]
    └── proposals/bsdc/ARCHITECTURE/
        ├── spendguru-registration-organisation-onboarding.md [PROPOSED, PDR]
        └── spendguru-registration-organisation-onboarding-as-built.md [PROPOSED, final]

profitia/conversational-intelligence-core (main)
└── CIC — istniejący osobny producent/konsument semantyki;
    exact paths Etapu II do weryfikacji przez właściwy profil
```

Ścieżki migracji w nawiasach są nazwami bazowymi SQL w odpowiednim katalogu; przed zmianą potwierdzić pełną nazwę i checksum. Drzewo wskazuje powierzchnie do reuse/oceny, nie listę plików do obowiązkowej edycji. Nie proponujemy nowych modułów kodu bez rozpoznania realnej luki. Codex sprawdza aktualny exact routing/Code State i G1 tylko dla rzeczywiście potrzebnych ścieżek, w tym PDR/AS-BUILT. ARCHITECTURE nie edytuje kodu SG2/SRM/CIC na podstawie własnej rejestracji; osobne zadania w odpowiednich profilach, wspólne powiązanie initiativeId. Nie zmieniać globalnego rejestru ownership bez wymaganego dopuszczenia. Współdzielone kontrakty i publikacja zmian konsumentów według aktywnych reguł integracji.

### 4.2. Przepływy, dane i bezpieczeństwo

| Granica | Odpowiedzialność i kontrakt |
| --- | --- |
| Clerk → Identity | Clerk IdP, prawdziwy HUMAN, stabilny User ID, sesja i eventy; brak przechwytywania OTP/hasła; aktywny user i kontekst potwierdzane przy operacji. |
| Identity → Registry/MGBI (SRM) | Autoryzowany BOOTSTRAP: `organisationId=null`, aktualny HUMAN i platformowy budżet; źródło `srm.provider.mgbi-onboarding` / `srm-provider:mgbi-onboarding` istniejące w kodzie; reuse ważnego receipt; bez cudzego grantu, Financial/KYS ani nieautoryzowanego fallbacku. |
| Identity → platform_private | Szkic konta, tax binding PL+NIP, kanoniczna organizacja, profil, osobiste kategorie, membership, invite, slug. Atomowość i idempotencja w granicy bazy; niezależne stany poczty/pakietu. Brak globalnej deduplikacji NIP supplier entities. |
| Identity → Mailgun | Istniejący renderer/outbox i kontrolowany recipient; token jednorazowy; nie logować e-mail/tokenów. Provider acceptance ≠ delivered. |
| Package & Limits ↔ Identity/E1 | Ręczny assignment na rzeczywisty Organisation ID, aktualna wersja, projekcja entitlement; brak hardcode PORR, fail closed, cofnięcie dostępu, odrębne prawa operatora. |
| Identity → SG2/SRM | Uprawnione snapshot/access i kontekst organizacji, spójny account session/renewal; AppShell wybiera i weryfikuje aktywny kontekst, API niezależnie autoryzuje. |
| Identity/profile → ACG → CIC/SG2 | Uprawniona minimalna projekcja wersjonowana, nie kopia danych do modelu; zmiana organizacji/revocation unieważnia stary kontekst i spóźnione odpowiedzi. |
| Aktywność → host | Potwierdzone zdarzenie od producenta, ograniczona retencja/ilość do przyjęcia w kontrakcie, idempotencja, uprawniony powrót; nie PostHog jako osobista historia. |

**Kolejność diagnozy gotowości (nie narzucona kolejność deployów):** szkic → pełny bootstrap/lifecycle → rejestr i poczta → projekcja pakietu → SG2/SRM context i selection. Dla każdej warstwy macierz kod → faktyczne wydanie → konfiguracja bez sekretów → schema i zwykła rola → dowód biznesowy. Oddzielić integrację od wydania; wykazane luki invite (revoke/resend/delivery) i session handoff sprawdzić w całej kompozycji przed decyzją o zmianie.

Kod Identity wskazuje flagi `IDENTITY_ORGANISATION_DRAFT_ENABLED`, `IDENTITY_ORGANISATION_BOOTSTRAP_ENABLED`, `IDENTITY_ORGANISATION_WORKSPACE_PEER_ENABLED` oraz odpowiednie digesty schematów; Limits `LIMITS_WORKSPACE_ACCESS_ENABLED`, `LIMITS_WORKSPACE_ENTITLEMENTS_ENABLED`; SRM `PROFITIA_ORGANISATION_BOOTSTRAP_ENABLED`; SG Runtime `PROFITIA_ORGANISATION_ACCESS_ENABLED` i właściwe peer bindings. To identyfikatory wymagań odczytane z kodu, **nie aktualne wartości, instrukcja ich włączenia ani uprawnienie do zmiany**. Zależności i actual/expected oraz kompatybilność wersji potwierdzić bez sekretów. Brak powierzchni ma fail closed, nie fallback do cudzej organizacji.

Granice danych: jedna osoba może mieć wiele membershipów; profil osobisty nie staje się automatycznie dostępny administratorowi; org categories ≠ granty; brak tenant leak przy zmianie kontekstu, cache, zaproszeniach, revocation i błędach. Dedykowane lokalne fixtures/izolowane schematy lub dopuszczone testowe zasoby, nie kopiowanie rekordów klientów. Nie wykonywać zapisów do współdzielonego Development z Preview bez wyraźnie dopuszczonego zakresu i koordynacji. Kontrolowany realny Clerk/MGBI/Mailgun/E1 dopiero w odpowiednim etapie/mandacie; symulacje oznaczyć, nie używać jako final proof.

### 4.3. Środowiska, wydajność, obserwowalność i odzyskanie

**Granice zapisu Preview (proponowany model, nie potwierdzona konfiguracja):**

| Dane / operacja | Izolacja i owner |
| --- | --- |
| Profil, szkic, organizacja, kategorie, membership | Identity/Platform Contracts (ARCH), izolowany lokalny/testowy schemat lub dopuszczona odseparowana baza; żadnego współdzielonego zapisu przez sam fakt uruchomienia Preview. |
| Clerk account/session/events | Odseparowany kontekst IdP, właściwy origin, redirect i webhook; tylko autoryzowane testowe konta, bez wysyłania zdarzeń do żywego środowiska lub wpływu na istniejących użytkowników. |
| Zaproszenia/outbox | Izolowany outbox i fixture lub kontrolowana wysyłka do dozwolonych odbiorców, bez automatycznych ponowień UNKNOWN. |
| Assignment, projekcja i dostęp | Izolowany fixture/kontrakt Limits/E1 lub jawnie dopuszczony testowy zakres; żadnego realnego assignmentu PORR z Preview. |
| Rejestr/MGBI i inne API | Fixture lub ważny receipt; realna operacja tylko według właściwego source admission, budżetu i praw, bez kopiowania delegacji PCI/Forecasts/C05. |

Private i origin nie zastępują izolacji usług i danych. Dla Development kontrolować odrębność nowej organizacji od istniejącego PORR, nie zmieniać realnych praw w negatywnym teście poza dokładnym mandatem.

ARCH-IDENTITY: lokalny Identity + minimalny host AppShell i potrzebne kontrakty/adaptery; pozostałe usługi przez lokalne izolowane zależności lub istniejące autoryzowane API. Wybór metody do Codexa po sprawdzeniu kodu i wymagań sesji; nie zakładać od razu nowego Render preview ani Neon projektu. Staging/Production zamknięte dla wykonania w obecnym zakresie. Staging wskazano jako cel dostawy PORR (DEC-PENDING-04); odrębna kwalifikacja i mandat, bez automatycznego rozszerzenia C01. Kontrolować pojemność dysku, auto-stop, instalację i dostęp do Packages, koszty Clerk/Neon/Render, płatne MGBI/Mailgun/model i limity. Używać rzeczywistych kosztów, nie proponować fikcyjnych kwot; w E1-T01 wskazać istotne nowe koszty i potrzebne dopuszczenia. Nie mnożyć Clerk/E1/provider reads, zachować freshness i wymaganą rewalidację. Obserwować wyniki/czasy rejestracji, OTP, NIP, create, invitation, activation, AppShell i kontekstu istniejącym Sentry/telemetrią właściwego środowiska; bez OTP, tokenów, cookies, NIP, e-maili, treści rozmów i danych klientów. Awaria telemetrii nie blokuje produktu. Przed mutacją wspólnego środowiska: realny LKG build/SHA/deploy, niesekretna konfiguracja, schema compatibility i właściwy recovery danych. Rollback kodu nie oznacza rollbacku wspólnej bazy. Żadnego automatycznego globalnego resetu.

**Stage II — projekt kontraktu aktywności (do doprecyzowania w C02 DESIGN).** Zapis zmiany kategorii: Identity/ARCH, tylko potwierdzony zapis użytkownika. X-Ray: właściwy producent SRM, odróżnić otwarcie od wykonania analizy; zdarzenie nie może przypisać użytkownikowi niepotwierdzonej czynności. Zakończenie rozmowy: właściwy host/CIC według kontraktu, bez pełnego transkryptu. Każde zdarzenie: User ID + Organisation ID + typ + referencja + czas + idempotency key, minimalny zakres, wersjonowana retencja i limit `DO_USTALENIA` przed instalacją. Host SG2 rozpoznaje rzeczywiste nowe logowanie i aktualną organizację, nie renewal/refresh; max 2–3 czynności, uprawnienie do zasobu ponownie sprawdzane przy powrocie. CIC osobne repo/governance; [CIC-ADOPT] jest dowodem kierunku integracji, nie adopcji nowego profilu. Brak AI nie blokuje wejścia.

## 5. Roadmapa realizacji END-TO-END

**Uzgodniona granica cykli v0.2 (PROP-02-R2, DEC-PENDING-01 OWNER_APPROVED):** C01 = jeden etap wykonawczy E1 kończący pełny Stage I w Development i pierwszy FINAL-AS-BUILT; C02 = planowany Stage II, ta sama Karta i ten sam kumulatywny AS-BUILT. Historyczny Etap 0 i prace Stage I pozostają baseline §2.1, nie C00. Dotychczasowe ID tasków roboczej v0.1 nie były uruchomione ani zaakceptowane; zastępuje je poniższa propozycja, z mapą delty §6. Odrębny cel przekazania PORR w Staging §1 i §5.5 nie zmienia automatycznie granic cyklu. Akceptację Karty i roadmapy utrwalono w DEC-APPROVAL-01. C01/E1 i C02 wymagają odrębnych dyspozycji wykonawczych.

### 5.1. Cel końcowy i Business Definition of Done

C01: dwa komplementarne realne przebiegi — nowa organizacja testowa (konto/OTP → NIP → profil → organizacja → członek → pakiet → właściwa przestrzeń) oraz istniejący PORR (zweryfikowana tożsamość, zachowane powiązania, właściwy ręczny assignment i realny dostęp). FINAL-01–08, odpowiednia izolacja, regresje, rzeczywiste działanie w Development, formalne rozliczenie i FINAL-AS-BUILT. ARCH-IDENTITY umożliwia niezależne iteracje, ukierunkowany odbiór delty i wznowienie; nie zastępuje Development i nie wymaga drugiego pełnego E2E. C02 zachowuje pełny zakres Stage II [ONB] §11–12/15, FINAL-09–12, aktualizację tego samego AS-BUILT i LCC. Nie utożsamiać PASS CI, merge, lokalnego wyniku ani publikacji dokumentacji z odbiorem. Szczegółowe kryteria §5.5.

### 5.2. Etapy i taski wykonawcze

#### C01 / E1. Stage I — działająca organizacja i zespół w Development

- **Cel i wynik:** istniejący onboarding rzeczywiście działa od konta do przestrzeni organizacji; zachowane działające Identity i PORR, minimalna delta, trwały ARCH-IDENTITY z prywatnym Preview do iteracji. Jeden skoordynowany odbiór Development.
- **Owner/profil/środowisko:** ARCHITECTURE prowadzi; SG2 i SRM własne zadania/PR; operatorzy właściwych zasobów; Owner odbiera i ręcznie przypisuje pakiet PORR po potwierdzeniu ID. Development, izolowany Preview; żadnego Staging/Production w bieżącym mandacie. Środowisko dostawy PORR: Staging, `https://porr.spendguru.app`, moduły wg §1 (DEC-PENDING-04 zaakceptowane); poza Development odrębna kwalifikacja i autoryzacja. Koszt i czas DO_OSZACOWANIA po T01; bez nowych grantów/zasobów/kosztów poza właściwym mandatem.
- **Zależności:** zaakceptowana i trwale zapisana rewizja Karty, odrębny GO E1, realna kwalifikacja pierwszej operacji. Exact dopuszczenia danych, kosztu, źródła, migracji, konfiguracji i wydania w odpowiednim momencie; nie przenosić wygasłych zgód. Wykorzystać istniejące ważne dowody. Lokalny blocker nie zatrzymuje niezależnych autoryzowanych prac.
- **DoD:** FINAL-01–08, FINAL-AS-BUILT C01, odtwarzalne środowisko i dowód rozliczenia/continuity. STOP po rozliczeniu E1 również przy częściowym wyniku.

| Task ID | Zakres i rezultat | Owner / exact paths lub granice | Zależności i kolejność | DoD i wymagany dowód |
| --- | --- | --- | --- | --- |
| E1-T01 | Ustalenie rzeczywistej delty i gotowości istniejącej ścieżki; macierz kod/live/config/schema/zwykła rola/dowód, PORR ID, LKG, WIP, PMOS/PHR, koszty i ważność dopuszczeń. Odnośnik do odrębnej ścieżki dostawy Staging §1; ocena delty gotowości manual fallback PORR w docelowym Staging (§1, DEC-NEW-04 i DEC-PENDING-04; odczyty wyłącznie w dopuszczonym zakresie, bez mutacji Staging): najpierw tożsamość i stan zastany, następnie lista brakujących stanów z istniejącą operacją, operatorem, dopuszczeniem i dowodem; lead time, równoważność, termin Go/No-Go, odrębna ścieżka dostawy Staging i zależności modułów §1; wykorzystać wcześniejszą kwalifikację konsultacyjną, odświeżyć tylko rzeczywistą deltę. Przygotowanie odtwarzalnego ARCH-IDENTITY z prywatnym Preview w granicach mandatu, niezależnie od kwalifikacji fallbacku. | ARCH `apps/identity-runtime`, `packages/platform-contracts`, `apps/package-limits`, `.devcontainer/architecture/devcontainer.json`; SG2/SRM wg §4; operatorzy zasobów | Pierwszy task po GO; równoległe dozwolone odczyty i przydział/konfiguracja workspace, jeśli autoryzowane; kwalifikacja fallbacku nie czeka na Preview; nie powtarzać pełnego audytu | Udokumentowana delta i źródła dowodów, rzeczywiste zależności/koszt/ważność, plan recovery i bezpieczna izolacja; PORR ID potwierdzony lub jawny bloker; lista stanów/operacji/operatorów/dopuszczeń/dowodów, udokumentowana gotowość lub konkretne braki fallback (brak mechanizmu lub nierozstrzygnięta tożsamość = NO-GO); oszacowanie najdłuższego łańcucha, rezerwa i rekomendowany Go/No-Go przed 11.12 (bez uruchamiania fallback); metryka rzeczywistego ARCH-IDENTITY, Private, checkout/origin i odtwarzalny start w dopuszczonym zakresie. |
| E1-T02 | Domknięcie wykazanych luk i aktywacja wymaganej kompozycji. W szczególności sprawdzić szkic/bootstrap/lifecycle, NIP, invite revoke/resend/delivery, projekcję i session handoff. Reuse istniejących usług; Preview i ukierunkowane testy tylko dla rzeczywistej delty. | ARCH Identity/Contracts/Limits, SG2 `apps/sg-runtime/lib/platform/**`, SRM `organisation-bootstrap.ts` i właściwe ścieżki; exact routing po T01 | Po odpowiedniej kwalifikacji T01; niezależne prace producenta/konsumentów mogą trwać równolegle. Integracja ≠ wydanie; exact migracje/config/release po dopuszczeniu. | Wykazane luki zamknięte lub jawnie rozliczone; wymagane kontrole, dowody stosowalności, właściwe live SHA/deploy/config/schema i smoke, zachowany LKG i kompatybilność rollback z addytywnym stanem danych; brak regresji auth; bez niepotrzebnego deployu, jeżeli istniejąca kompozycja wystarcza. |
| E1-T03 | Jeden skoordynowany rzeczywisty odbiór Development: A nowa organizacja testowa i członek, B istniejący PORR/assignment. Kontrolowane konta i źródła; pending, retry, odmowa i revocation, izolacja, deep links, session renewal; adres Development `?organisation=` wg DEC-PENDING-02. Jeżeli Owner odrębnie uruchomi dostawę Staging (auto lub fallback), T03 odsyła do jej własnych dowodów §1 i §5.5; nie wykonuje Staging pod mandatem C01 i nie uzależnia jego odbioru od dostawy. Nie uznawać automatycznego flow za ukończone na podstawie ręcznej dostawy. | ARCH + SG2/SRM; Owner — biznesowy odbiór i ręczny assignment PORR; providerzy wyłącznie w mandacie | Self-service: gotowość stosowalnych elementów T01–T02. Część A niezależna od czynności Ownera dla B. Fallback: osobny GO i gotowość jego własnych wspólnych komponentów, kanoniczna tożsamość, potwierdzony stan, środowisko i operacje; nie czeka na ukończenie całego T02 ani Preview. Dokładny PORR ID przed assignmentem | FINAL-01–08 z dowodami obu przebiegów; kontrolowana skrzynka potwierdza delivery oddzielnie od acceptance; dwa konta i dwie organizacje, w tym użytkownik z dwoma membershipami; odmowa i aktualność E1; brak duplikacji/wycieku, UX i istniejące funkcje bez regresji. W fallbacku oddzielny dowód PORR: SG2/SRM, aktualne członkostwo/E1 po ponownym logowaniu i rozpoznanie tego samego tenantu przez docelowy lifecycle; niespełnione self-service FINAL nadal otwarte. |
| E1-T04 | Rozliczenie Stage I, formalny closeout C01 i przekazanie do LCC; pierwszy kumulatywny FINAL-AS-BUILT v1.0 po pełnym odbiorze C01. | ARCH prowadzący, SG2/SRM dowody, Owner odbiór, właściwi operatorzy utrzymania | Po T03 lub rzeczywistym zatrzymaniu; rozliczyć braki, nie fałszować wyniku; freeze po odbiorze | §5.4–5.7 aktualne, PMOS/PHR, koszty, wersje live i zakres, decyzja o odbiorze, odpowiedzialność utrzymania, publikacja/readback AS-BUILT i immutable freeze po właściwym dopuszczeniu; otwarte FINAL jawne. STOP przed C02/Stage II. |

#### C02 (planowany) / E1. Stage II — AI Context, Last Activity & odbiór końcowy programu

- **Cel:** rzeczywista personalizacja asystenta dla właściwej organizacji/użytkownika oraz powrót do ostatniej pracy. W tej samej Karcie i z kumulatywnym AS-BUILT; zakres wynika z istniejącego kanonu, nie nowej autoryzacji.
- **Owner/profil/środowisko:** ARCHITECTURE, SG2, SRM jako producent odpowiednich zdarzeń, CIC w osobnym repo i governance; Development. Aktualne kontrakty, exact paths, retencja, koszt i czas DO_OSZACOWANIA przy wznowieniu C02. Nie przygotowywać wykonawczo przed odrębnym GO.
- **Zależności:** rozliczony Stage I, zaakceptowana delta roadmapy i nowy mandat; ważne kontrakty ACG/CIC i właściwe dopuszczenia; korzystać z aktualnego baseline C01, nie z nieaktualnych założeń. Nie blokuje Stage I bez wykazanej zależności.
- **DoD:** FINAL-09–12, brak regresji FINAL-01–08, aktualizacja jednego AS-BUILT, formalny closeout i LCC.

| Task ID (w C02) | Zakres i rezultat | Owner / granice | Zależności | DoD i dowód |
| --- | --- | --- | --- | --- |
| E1-T01 | Uprawniona wersjonowana projekcja profilu, ACG/CIC i host. | ARCH Identity, `packages/assistant-context-{contracts,gateway}/**`, SG2 host, CIC własne repo | Nowy GO C02/E1, uzgodniony kontrakt | FINAL-09–10: realna odpowiedź, zmiana profilu/org, revocation i brak wycieku/niepotwierdzonych faktów. |
| E1-T02 | Ostatnia aktywność, zdarzenia producentów i jednorazowe powitanie; doprecyzować retencję/limit w kontrakcie. | ARCH/Identity, SG2 host, SRM/X-Ray, CIC wg §4.3 | Właściwe kontrakty, możliwa równoległość z T01 | FINAL-11; rzeczywiste nowe logowanie, 2–3 potwierdzone czynności, uprawniony powrót, brak dodatkowego model call i powtórek refresh/renewal. |
| E1-T03 | Właściwe wydanie i końcowy odbiór Development całego scenariusza z regresjami. | ARCH/SG2/SRM/CIC, Owner | T01/T02, dokładne dopuszczenia, LKG | FINAL-09–12 i adekwatne regresje FINAL-01–08; readback, runtime i biznesowy dowód. |
| E1-T04 | Aktualizacja jednego kumulatywnego AS-BUILT, freeze, PMOS/PHR i LCC. | ARCH z dowodami profili, Owner | T03 i właściwy odbiór | FINAL-AS-BUILT C02, zachowany immutable freeze C01, nowa wersja i link po readback; koszty, utrzymanie i odroczenia. STOP. |

**Rozstrzygnięcie DEC-PENDING-01:** Owner zaakceptował dwa cykle: Stage I w C01, Stage II w C02. Nie przenosić Stage II do C01 bez nowej decyzji. Oba cykle mają odrębne mandaty.

**Równoległa ścieżka PORR Delivery / Staging:** §1 definiuje kolejność i właścicieli zależności, §5.5 odrębne kryteria przekazania. Nie jest piątym taskiem E1 ani dodatkowym etapem C01; realizacja po odrębnej dyspozycji i właściwych dopuszczeniach. Kwalifikacja nie czeka na C01. T01/T03 odwołują się do istniejących dowodów dostawy, nie powielają ich.

### 5.3. Ustalenia wykonawcze · Development First

Obowiązują aktualny [AGENTS][AGENTS], [manifest][MANIFEST], [BSDC Canon][BSDC], [Launcher][LAUNCHER], [Agent Execution][EXEC], [BOE][BOE], [Universal v1.3][UNIVERSAL], [Full Autopilot v2][AUTOPILOT], [UX/UI Canon][UX], [PD-RUN], [OPT], [ARCH-AD] i aktywne profile innych ownerów. Model konsultacji [Owner–ChatGPT–Codex v1.0][WRAPPER] nie zmienia governance ani uprawnień. Dla CIC zweryfikować jego własne instrukcje. Codex odpowiada za metodę inżynieryjną; ChatGPT za konsultację i niezależną ocenę; Owner za decyzje biznesowe i wymagane dopuszczenia. Nie narzucać technicznego rozwiązania, jeśli istnieje bezpieczniejsza i krótsza droga do uzgodnionego wyniku.

| Ustalenie | Zapis dla etapu lub odnośnik |
| --- | --- |
| Mandat etapu i granice | OWNER GO C01/E1 z 01.12.2026 uruchomił E1-T01–T04 w Development. Koszty, nowe połączenia i prawa, dostęp do danych, migracje, konfiguracja oraz wydanie wymagają stosowalnych dopuszczeń. DEC-NEW-04 pozostaje rezerwą warunkową. C02/Stage II i operacje Staging są poza mandatem. |
| Krytyczna kolejność i równoległość | §5.2; wewnątrz aktualnie autoryzowanego etapu tylko dopuszczone taski, inne projekty niezależne; wspólne kontrakty, main/CI, Render, Neon, Clerk, provider i limity koordynowane w rzeczywistych punktach kolizji. |
| Ryzyko i ścieżka kwalifikacji | Klasyfikacja realnej delty przez Codexa według aktywnych reguł. Oddzielić integrację od wydania/config/schema. Nie klasyfikować sztucznie jako R1 i nie aktywować HOLD. Dokładne kontrole w obowiązującym governance, bez dodatkowych gate'ów. |
| Dowody do ponownego użycia | §2.1–2.2: Source264, #1268, testy auth, PHR 24.11, 10 zgodnych blobów, aktualne kwalifikacje gdy stosowalne. Test Once — Verify Many — Reuse Valid: sprawdzić wejścia, zakres, SHA, politykę, pochodzenie, ważność i wymagane kontrole, nie przenosić wyniku na nieobjętą kompozycję. |
| Gotowość przed długą lub kosztowną operacją | W istniejącym preflighcie sprawdzić Source Admission, GSL, granty, bindingi, mandaty, ważność i limity przez czas kwalifikacji, publikacji, aktywacji i odbioru. Przed wygaśnięciem dopuszczone odnowienie/rekwalifikacja; nie wykonywać kosztownego pełnego CI skazanego na nieważny dowód. |
| Ciągłość operacyjna | ARCH-IDENTITY: trwała tożsamość, start/resume/recovery; owner rzeczywistych grantów/providerów/zasobów do potwierdzenia. Rozdzielić cykl mandatu, admission i dostępu runtime. Nie kopiować pilota odnowień D-25 z Parallel Development. |

**Stan optymalizacji odczytany w researchu:** C02/E6 pełny kontrolowany SG2 28 min 12 s (wcześniej 5 h 13 min 46 s; dowód historyczny, nie SLA); koordynator #1388 zintegrowany w `56c5bd03…`, obserwacja kompozycji i propozycje transportu, nie uniwersalny automatyczny merge/deploy. C03/E7 batch release nadal do rozliczenia; nie zakładać gotowości dowolnego reużycia CI. Parallel Development C05/E2/D26: core implementation complete, LCC ACTIVE, final business acceptance pending; C01 i C04 dostarczyły ograniczone dowody modelu, Codex raportuje #1362 MERGED i odzyskanie/odbiór Brent Verification [#1418][P1418]. To stan recenzji, nie uprawnienie Identity. Koordynacja tylko przy rzeczywistej kolizji SDK, schematu, zwykłych ról/peer bindings, żywej usługi lub limitu; Forecasts/PCI/Finder/CIC mogą kontynuować własne zadania. LCC i aktywne runbooki informują o możliwości pracy, nie przyznają nowych uprawnień. Stosować wyłącznie aktywne, kwalifikowalne mechanizmy; jeśli szybsza ścieżka nie jest dopuszczona, użyć zwykłej. Nie czekać na zamknięcie całej optymalizacji, jeżeli konkretny task może bezpiecznie działać teraz.

**STOP:** po rozliczeniu każdego osobno autoryzowanego etapu, również przy niepełnym DoD. Full Autopilot obejmuje wszystkie dopuszczone taski aktywnego etapu oraz rutynowe testy/korekty/integracje w granicach mandatu. Nie uruchamia kolejnego etapu ani jego przygotowania wykonawczego. Zatrzymuje się tylko zależna ryzykowna operacja przy rzeczywistym blokerze, nie inne autoryzowane prace. Brak zgody na Staging/Production, DNS prod, zmianę globalnej polityki, nowe szerokie granty, koszt lub mutację poza mandatem. Owner nie zarządza PR, CI, branchami, migracjami ani zwykłymi decyzjami technicznymi.

### 5.4. Rejestr realizacji tasków i etapów

Rejestr dotyczy nowej formalnej roadmapy, nie kasuje wykonania historycznego §2.1. Nowe rejestracje C01 są powiązane z historycznym parentem `cmwb5rbpa000012rdxjs5g20i`. Powiązać istniejące rekordy PMOS wg §2.1 i [H13-REVIEW], zamiast zakładać nowe dla każdego wiersza; nowe rejestracje tylko zgodnie z rzeczywistym mandatem/profilem. Czas/koszt DO_OSZACOWANIA po T01, rzeczywiste wydatki rozliczyć w T04. Nie przenosić starych mandatów.

| Cykl / ID | Status | Początek / koniec | taskId / owner / mandat | Referencje PR, SHA, CI, runtime, odbiór i rejestry profilowe | Brak / następny krok |
| --- | --- | --- | --- | --- | --- |
| C01 / E1 | W_TRAKCIE | 2026-12-01 / — | ARCH / OWNER GO C01/E1 | parent historyczny `cmwb5rbpa000012rdxjs5g20i`, [I1079], §2.1 | Odbiory A/B, FINAL-01–08, FINAL-AS-BUILT i LCC pozostają otwarte. |
| C01 / E1-T01 | W_TRAKCIE | 2026-12-01 / — | ARCH + SG2/SRM / OWNER GO C01/E1 i dopuszczenie odczytu | `ARCH-REGISTRATION-ORGANISATION-C01-E1-T01-20261201` · PMOS `cmx5656pp0000141pp2yxm7ex` · ARCH-IDENTITY/Private Health i odczyt Development zapisane w [PHR-READY] | ARCH-IDENTITY z izolowaną bazą PostgreSQL i TLS. Połączenia uwierzytelnionego Preview wymagają profilu odrębnego od wspólnych usług. [PHR-C01-ACTIVATION] |
| C01 / E1-T02 | W_TRAKCIE | 2026-12-01 / — | ARCH + SG2/SRM / OWNER GO C01/E1 | PMOS `cmx568i5600009hnmcyphxr7s` i wykonanie lifecycle `cmx576izv0000x0q9m6qhjbw2` · [kandydat zaproszeń](https://github.com/profitia/SG-dev/commit/3d2033c8bc66d332daaf9f9d95ab54f58c871964) · build/lint i 28/28 prób Identity z lokalnym PostgreSQL PASS, [PHR-READY] | Kod zakwalifikowany na `39bcd24078f7ff179308fa07d32bef8c025821c9`. MGBI Source aktywny w Development. Wspólne polityki 008–010 i wydanie Identity pozostają przed warunkiem izolacji kohorty A. [PHR-C01-ACTIVATION] |
| C01 / E1-T03 | NIE_ROZPOCZĘTY | — | ARCH + SG2/SRM + Owner / OWNER GO C01/E1 | [E2E] częściowy historyczny; [PORR-BASE] | Dwa realne przebiegi FINAL-01–08; warunkowy odbiór PORR w manual fallback odrębnie |
| C01 / E1-T04 | NIE_ROZPOCZĘTY | — | ARCH + Owner / OWNER GO C01/E1 | §5.5–5.7 | Odbiór, AS-BUILT wg decyzji, LCC, STOP |
| C02 / E1 (plan) | NIE_ROZPOCZĘTY | — | ARCH / BRAK | [ONB] §15 | Rozliczenie C01 i nowy GO |
| C02 / E1-T01 | NIE_ROZPOCZĘTY | — | ARCH + CIC + SG2 / BRAK | [CIC-ADOPT] | Profil i kontekst |
| C02 / E1-T02 | NIE_ROZPOCZĘTY | — | ARCH + SG2 + producenci / BRAK | §4.3 | Aktywność i powitanie |
| C02 / E1-T03 | NIE_ROZPOCZĘTY | — | ARCH + profile + Owner / BRAK | — | Realny E2E Stage II |
| C02 / E1-T04 | NIE_ROZPOCZĘTY | — | ARCH / BRAK | — | Kumulatywny FINAL-AS-BUILT, closeout |

**Checkpoint E1-T01 · 01.12.2026 · Development.** Odczyt Render potwierdził Identity `af29e43c…` / `dep-dc2i1q3ncjis73d1rd10`, SG2 `c51a89d8…` / `dep-dc7ipntg1s2s73e3vsg0`, SRM `fe57599e…` / `dep-dc0vqebl550s73cubj80` i Limits `fe57599e…` / `dep-dc0vnpajnfac73f7idu0`. Zmiana wydania SG2 od §2.2 nie zmieniła kodu w `apps/sg-runtime/lib/platform`. Bez sesji Identity odpowiada `healthz 200`, konto `401`, szkic i snapshot `503 ONBOARDING_UNAVAILABLE`. Przyczyna 503, prawa zwykłych ról i zachowany artefakt LKG wymagają osobnego dowodu.

| Zależność | Stan i następny krok |
| --- | --- |
| Identity i Neon | Kod ma oddzielne domyślnie wyłączone ścieżki szkicu, bootstrapu/workerów i projekcji. [Plan instalacji](https://github.com/profitia/SG-dev/blob/d7f8c5dc1f2dee2c3e72b62c2cebf34bf9ffb628/apps/identity-runtime/scripts/install-organisation-lifecycle.mjs) wyliczony bez połączenia z bazą. ARCH w istniejącym `platform_private` porównuje flagi i instalacje 007–012 z zakresem zwykłych ról po dopuszczeniu. Dopiero wtedy ustalić brakujące addytywne operacje. |
| SRM/MGBI, Limits i SG2 | SRM ma przygotowany, wyłączony domyślnie zakres MGBI General z odrębnymi licencją i budżetem platformy. Limits jest źródłem assignmentu, Identity projektuje aktywny dostęp, SG2 wybiera zweryfikowany kontekst. Pasywny odczyt gotowości: Limits Workspace `503 WORKSPACE_ACCESS_UNAVAILABLE`; trasa SRM `401` bez sesji, gotowość MGBI niezweryfikowana. Reuse właściwych originów, połączeń i kontrole właściwych operatorów. Zero płatnych wywołań w tej kwalifikacji. |
| Zaproszenia | Klient zna stan `ENQUEUED`, oddzielny od przyjęcia przez Mailgun i odebrania w skrzynce. Poprawkę przygotowano lokalnie i zachowano na dedykowanej gałęzi. W obecnym kontrakcie i handlerach brak jawnej ścieżki odwołania/ponowienia przez uprawnionego zapraszającego. Wymaga uzupełnienia w istniejącym lifecycle, z zachowaniem atomowości i polityki UNKNOWN. |
| PORR | Kanoniczny identyfikator w Development nadal nierozstrzygnięty. Operatorzy ARCH/SG2/SRM/Limits łączą dowody istniejącego wdrożenia, członkostwa i assignmentu przed akcją Ownera. Historyczne dopuszczenie TEST_A wykorzystane i wygasłe. Kwalifikacja fallback odsyła do §1/OPEN-09. |
| ARCH-IDENTITY | Dedykowany host nie występuje w sprawdzonej liście. Baza odtworzenia to istniejący devcontainer Architecture, Node 24, lokalny Identity i minimalny AppShell z wyłącznie prywatnym portem. Własny checkout i izolowane fixtures. Maszyna 2 vCPU/8 GB jest dostępna do wyboru. Czeka na płatnika i limit, a połączenia z usługami dopiero po dopuszczeniu. |

**Kontynuacja po zatwierdzonym odczycie 01.12.2026.** W Render flagi szkicu, bootstrapu i projekcji Identity oraz Workspace Access i Entitlements Limits są wyłączone. W Neońskim Development działają definicje i odpowiednie ACL 007–012 oraz deskryptor Entitlements Limits. Cztery wpisy polityk 008–010 wygasły 25.11 o 23:59 CET. Ponowna instalacja 007–012 nie jest potrzebna na podstawie tego odczytu. Do pełnego C01 potrzebne są właściwe odnowienie polityk, dopuszczona aktywacja istniejących zależności oraz 014 i release odpowiednich wejść Identity dla zarządzania zaproszeniami. Aktualne dowody i warunki kolejności [PHR-READY]. Wykonanie Staging i fallback pozostają w §1.

**Checkpoint E1-T01/T02 · 02.12.2026 · Development.** Owner przyjął zakres exact GSL, horyzont odnowienia 008–010 do 02.03.2027, zakres 014 i budżet odbioru A. Po scaleniu Forecasts #1421 obowiązujący `main` zmienił bazę kwalifikacji #1434. Przygotowano [następcę](https://github.com/profitia/SG-dev/commit/89a13289912ca9fe8eca4fec69c32868b62b065d) z dwoma zaakceptowanymi hashami Forecasts w podstawie SDK. Dziesięć wejść produktu zachowano. Dokładna transakcja 008–010/014 przeszła próbę na syntetycznej bazie, w tym rollback i odtworzenie roli. Owner ciągłości: Architecture Platform / Identity E1, dla Registry we współpracy z SRM. Przegląd do 16.02.2027 lub wcześniej według faktycznych terminów zależności. MGBI wymaga potwierdzenia aktualnej licencji i istniejącego bindingu SRM. ARCH-IDENTITY oczekuje na dopuszczenie dokładnego originu Clerk i izolowanego zapisu. Brak autorytatywnego przypisania PORR w Development. Profitia legacy jest wykluczony. A niezależny od B. [PHR-QUALIFICATION].

### 5.5. Końcowy odbiór rozwiązania

Wszystkie kryteria są DO_POTWIERDZENIA: FINAL-01–08 dla C01, FINAL-09–12 dla planowanego C02; FINAL-AS-BUILT rozliczany w każdym zamykanym cyklu. Granica cyklu rozstrzygnięta DEC-PENDING-01. Dowody historyczne mogą częściowo wspierać warunek, bez ponownego uruchomienia identycznej, ważnej próby, ale nie oznaczają spełnienia całego kryterium w bieżącym kontekście. Kryteria odpowiadają §15 [ONB]; brak nowych sztucznych bramek. Manual fallback DEC-NEW-04 zabezpiecza termin PORR 11.12, lecz nie zastępuje kryteriów automatycznego onboardingu. Testy bezpieczeństwa/negatywne prowadzić z autoryzowanymi danymi i kontami, bez dostępu do realnych cudzych rekordów.

| ID | Warunek, środowisko i sposób odbioru | Status | Dowód |
| --- | --- | --- | --- |
| FINAL-01 | Development: rzeczywista rejestracja i OTP/awatar, pamiętanie profilu, cztery korekty auth, brak zbędnego re-login/ekranu, poprawne istniejące logowanie. | DO_POTWIERDZENIA | [E2E] częściowy historyczny |
| FINAL-02 | Development: NIP, pochodzenie i aktualność danych, ważny adekwatny receipt lub rzeczywisty dopuszczony MGBI General lookup; osobno dowód BOOTSTRAP HUMAN organisationId=null i platformowego budżetu. Świeże połączenie z MGBI sprawdzić, jeśli istniejący dowód go nie obejmuje. Brak syntetycznych podstawowych danych, duplikat NIP, timeout/brak wyniku/UNKNOWN bez przyznania praw i duplikatów. | DO_POTWIERDZENIA | [ID-STORE], [ONB] §5; kod nie jest dowodem realnego lookup |
| FINAL-03 | Nowa organizacja testowa: trwałe dane, PL+NIP binding, owner, slug, branża, kategorie i zespół, atomowość/race/retry i wznowienie. Istniejący PORR: jednoznacznie ustalony kanoniczny ID i zachowane powiązania; brak duplikatu. | DO_POTWIERDZENIA | [PORR-BASE] — nierozstrzygnięty historycznie |
| FINAL-04 | Rzeczywisty mail otrzymany w kontrolowanej skrzynce (nie tylko ACCEPTED providera), oddzielny dowód przyjęcia przez właściwego odbiorcę, własne kategorie i zachowane inne membershipy. GET nie konsumuje, expiry, odwołanie/ponowienie przez uprawnionego zapraszającego, błędny adres/duplikaty i stany wysyłki, w tym UNKNOWN bez niejawnego ponawiania. | DO_POTWIERDZENIA | [INV-DELIVERY], [LIFECYCLE], [ONB] §8; luka do potwierdzenia |
| FINAL-05 | A: nowa organizacja testowa przechodzi pending i kontrolowany assignment. B: istniejący PORR, potwierdzony ID, Owner w istniejącym panelu ręcznie tworzy/publikuje/przypisuje właściwy pakiet. Rzeczywista projekcja i pozytywny dostęp, odmowa po cofnięciu prawa zgodnie z kontraktem aktualności; negatywne testy w uprawnionym zakresie, bez ingerencji w żywe prawa PORR poza mandatem. Brak hardcode/ukrytego dostępu. | DO_POTWIERDZENIA | [PORR-BASE]; [ONB] §9 |
| FINAL-06 | AppShell właściwej organizacji, ciągłość rzeczywistej sesji na faktycznych originach, powrót do konkretnego modułu/deep link, multi-org selection, slug nie nadaje praw, brak duplikacji przy zawieszeniu. Wariant Development `?organisation=` zaakceptowany warunkowo DEC-PENDING-02; nie przenosić tego odstępstwa na Staging. Docelowy adres dostawy PORR `https://porr.spendguru.app` ma odrębny odbiór wg §1 i §5.5. DNS i wydanie poza Development wymagają własnego mandatu. | DO_POTWIERDZENIA | [ID-STORE], [SG2-ACCESS], [E2E] częściowy |
| FINAL-07 | Co najmniej dwa autoryzowane konta i dwie organizacje, w tym użytkownik z dwoma membershipami: zmiana kontekstu, utrata prawa, renewal, właściwe SG2 i właściwy moduł SRM, prywatne kategorie, serwerowy dostęp/odmowa i brak demo bypass. Istniejące konta, membershipy i funkcje PORR bez regresji. | DO_POTWIERDZENIA | [ONB] §4, §8–10, §15 |
| FINAL-08 | Odbiór UI Stage I wg zaakceptowanego projektu, Canon Live Binding w aktualnym produkcie, stany błędów i dostępność; potwierdzony runtime/release/config/schema, monitoring/recovery, PMOS/PHR, oba scenariusze Development. Odtwarzalny ARCH-IDENTITY i Private Preview do rozwoju, dowody delty bez obowiązku powtórzenia całego E2E lokalnie. | DO_POTWIERDZENIA | [P976] historyczne UX, [ID-H] deploy; Preview niepotwierdzony |
| FINAL-09 | Stage II: rzeczywista odpowiedź asystenta korzysta z aktualnego profilu, także bez raportu; zmiana kategorii i kontekstu odzwierciedlona, nie psuje istniejących źródeł ACG. | DO_POTWIERDZENIA | — |
| FINAL-10 | Stage II: revocation, izolacja i spóźnione odpowiedzi, brak danych nie wymyśla faktów; awaria AI nie blokuje zapisu/onboardingu/logowania. | DO_POTWIERDZENIA | — |
| FINAL-11 | Stage II: po rzeczywistym nowym logowaniu raz max 2–3 potwierdzone czynności, uprawniony powrót, brak ponawiania na refresh/renewal i brak dodatkowego płatnego model call; właściwy fallback. | DO_POTWIERDZENIA | — |
| FINAL-12 | Końcowy E2E konto → organizacja → zespół → użycie → nowe logowanie → podsumowanie → kontynuacja, bez regresji Stage I i ACG; aktualny release, monitoring i continuity, rzeczywisty odbiór Ownera. | DO_POTWIERDZENIA | — |
| FINAL-AS-BUILT | ARCHITECTURE: jeden kumulatywny dokument wg §6.5 BSDC, w planowanej ścieżce z metryki po potwierdzeniu routingu; rzeczywisty opis biznesowy i technologiczny, zakres/DoD i ograniczenia, SHA/release, architektura, dane, bezpieczeństwo, integracje, testy, koszty, operacje, utrzymanie/recovery; publikacja authority, readback, pełny SHA freeze i link w PDR. | DO_POTWIERDZENIA | `AS_BUILT_STATUS=PLANNED`; nie tworzyć pustego pliku |

**Stan syntetyczny:** historyczny BUSINESS_OUTCOME = PARTIAL (konto/OTP/dashboard udokumentowane, org zablokowany); C01 BUSINESS_OUTCOME = DO_POTWIERDZENIA / NIE_ROZPOCZĘTY; `AS_BUILT_STATUS=PLANNED`; formalny closeout otwarty. Pełny odbiór Stage I po C01/E1 zamyka zakres biznesowy C01; formalny closeout wymaga FINAL-AS-BUILT i właściwego rozliczenia. Stage II pozostaje otwarty w planowanym C02 (DEC-PENDING-01), nie unieważnia odbioru Stage I. Brak AS-BUILT pozostawia formalny closeout otwarty, nie unieważnia potwierdzonego rezultatu biznesowego. Odroczone kryteria pozostają jawne.

**Odrębne rozliczenie ciągłości biznesowej PORR (DEC-NEW-04, nie zastępuje FINAL-01–08):**

- `PORR_DELIVERY_STATUS = NOT_READY / NO-GO_CONFIRMATION_2026-12-01` (pełna dostawa dziś niepotwierdzona; termin nieanulowany); `MANUAL_FALLBACK_STATUS = RESERVED / NOT_STARTED`, gotowość techniczna niepotwierdzona. Termin 11.12.2026; Staging, `https://porr.spendguru.app`, moduły wg §1 (DEC-PENDING-04). Gotowość ścieżki Staging i modułów: rzeczywiste blokery i dowody §1. Warunkowe Go/No-Go 07.12 godz. 12:00 CET; nie zastępuje kryteriów odbioru. Ścieżka podstawowa albo awaryjna wskazana w dowodzie odbioru. Brak dopuszczonej operacji lub nierozstrzygnięta tożsamość = NO-GO.
- Przy ewentualnym GO fallback: udokumentowane uprawnienia i środowisko, pełna weryfikacja danych i tożsamości, kanoniczny Organisation ID bez duplikatu, komplet profilu i członkostw zweryfikowanych użytkowników, kategorie, pakiet, E1, izolacja, prawdziwa sesja oraz działające właściwe moduły, sprawdzenie stanu po ponownym logowaniu. Dowody rzeczywistych operacji i końcowy readback bez sekretów lub danych osobowych w Karcie. Stan i zachowanie muszą być równoważne prawidłowemu zakończeniu automatycznego procesu, bez fikcyjnych receiptów i bez późniejszego ponownego onboardingu PORR.
- Niezależnie od wariantu onboardingu: rzeczywisty odbiór Staging na `https://porr.spendguru.app`, w prawidłowym kontekście PORR, po ponownym logowaniu i z aktualną projekcją E1, izolacją, zweryfikowanym zakresem modułów §1, w tym działającymi Finder + Precomputed Forecasts oraz raportem ropy i asfaltu (MUST HAVE), PCI z uzgodnionymi kategoriami, X-Ray i ADP. Potwierdzić wersje i dowody od właściwych ownerów; dostęp do menu nie zastępuje działania funkcji. Nie deklarować pełnej dostawy przy niespełnionym zakresie bez jawnej decyzji Ownera. Odbiór przez Ownera/PORR, właściwy handoff i właściciel utrzymania. Zachować otwarte kryteria self-service (w tym faktyczny automatyczny NIP/bootstrap, rozmowa, zaproszenia, aktywacja i ich przypadki negatywne), jeśli nie mają własnego dowodu. `PORR_DELIVERY_STATUS` nie ustala `BUSINESS_OUTCOME` C01, nie oznacza FINAL-AS-BUILT całego C01 ani formalnego closeout. LCC tylko dla rzeczywiście przekazanego zakresu, z podstawą i otwartymi FINAL według §5.7.

### 5.6. AS-BUILT i historia cykli realizacji

| Cykl | Cel / zmiana i baza | Zatwierdzona rewizja planu | BUSINESS_OUTCOME / formalny closeout | AS-BUILT wersja, data i link do freeze | Odroczone ID / następny krok |
| --- | --- | --- | --- | --- | --- |
| C01 | Wznowienie historycznego Stage I, ARCH-IDENTITY, realny odbiór Development | v0.2 [`a338f902c90a4467b26816d0b77232e39bff8c8b`](https://github.com/profitia/SG-dev/blob/a338f902c90a4467b26816d0b77232e39bff8c8b/Canon/proposals/bsdc/ARCHITECTURE/spendguru-registration-organisation-onboarding.md) · DEC-APPROVAL-01 | Brak nowego odbioru / W_TRAKCIE; historyczny częściowy wynik §2.1 | PLANNED v1.0 po właściwym odbiorze; BRAK freeze | FINAL-01–08, FINAL-AS-BUILT; DEC-PENDING-01 rozstrzygnięta |
| C02 (plan, granica uzgodniona) | Stage II, rozszerzenie o AI Context i Last Activity na bazie C01 | BRAK | NIE_ROZPOCZĘTY | Aktualizacja tego samego pliku, kolejna wersja po odbiorze; BRAK freeze | FINAL-09–12 i FINAL-AS-BUILT |

Historyczne dowody sprzed formalizacji pozostają w źródłowym PHR, kodzie i kanonach. Nie wprowadzamy retrospektywnego FINAL-AS-BUILT bez decyzji. Po właściwym odbiorze sporządzić dokument zgodny z §6.5: metryka/freeze, użycie biznesowe, architektura i routing, interfejsy/dane i bezpieczeństwo, stan wdrożenia i kontraktów, uruchomienie/utrzymanie/recovery, dowody i ograniczenia. Kolejne cykle tej samej funkcjonalności zachowują jeden plik, każda wersja ma immutable commit link w Karcie. Nie powtarzać całej checklisty, tylko dotkniętą deltę. ARCH-IDENTITY pozostaje trwałą przestrzenią bieżącej inicjatywy i kolejnych cykli tej samej funkcjonalności, z docelową adopcją pozostałego Identity na żądanie, bez przebudowy działających funkcji. Dla przyszłej odrębnej inicjatywy lub pracy równoległej ponownie rozstrzygnąć dedykację zgodnie z runbookiem i zachować izolację, jak w metryce Karty i DEC-NEW-01; fizyczny host może być odtworzony. Nie zmienia to authority.

### 5.7. Live Check & Correction

LCC nie jest dodatkowym etapem, bramką ani mandatem do zmian. Nie oznaczamy obecnie historycznej blokady onboardingu jako LCC odebranego zakresu, ponieważ brakuje potwierdzonej podstawy przekazania. Otwarte braki Stage I są w §2 i §5.5. W momencie rzeczywistego odbioru/świadomego przekazania uzupełnić odpowiednie wiersze z dowodem i właścicielem eksploatacji.

| Zakres / środowisko | LCC_STATUS / data | Właściciel eksploatacji | Podstawa przekazania i BUSINESS_OUTCOME / closeout | AS-BUILT lub zweryfikowany baseline / otwarte kryteria |
| --- | --- | --- | --- | --- |
| Organisation Onboarding / Development — Stage I | NOT_STARTED / — | Architecture Platform + SG2/SRM w ich granicach; konkretna odpowiedzialność do potwierdzenia | BRAK potwierdzonego przekazania całego Stage I; historycznie PARTIAL | [E2E] historyczny checkpoint, FINAL-01–08 otwarte |
| AI Context & Last Activity / Development — Stage II | NOT_STARTED / — | ARCH + SG2 + CIC; potwierdzić przy handoff | BRAK | FINAL-09–12 otwarte; AS-BUILT PLANNED |

**Rejestr obserwacji LCC:** brak wpisów dla przekazanego zakresu tej Karty. Wprowadzać trwałe LCC-xxx dopiero dla rzeczywistej obserwacji po przekazaniu, z datą, źródłem, wpływem, klasyfikacją, ownerem, dowodem, statusem i decyzją/taskiem. Korekta istniejącego DoD pozostaje naprawą w granicach mandatu; nowy cel wymaga właściwej decyzji i ewentualnego cyklu. Nie aktualizować historycznego freeze po każdej obserwacji ani automatycznie otwierać prac w innych profilach. Przy C01/E1-T04 oraz planowanym C02/E1-T04 przypisać ownera ciągłości, podstawę, źródło stanu oraz znane odroczenia; LCC może trwać po formalnym closeout.

## 6. Decyzje, założenia i źródła

ID poniżej są lokalnymi odnośnikami Karty do udokumentowanych decyzji, a nie rzekomymi historycznymi identyfikatorami autoryzacji. Nie zamieniać rekomendacji w decyzję Ownera. Historyczne zgody runtime nie są przenoszone.

| ID | Decyzja, założenie lub ograniczenie | Owner / data | Zakres, rewizja i źródło |
| --- | --- | --- | --- |
| HIST-01 | Centralny Identity, jedno źródło organizacji/profilu, reuse usług; brak nowego runtime tylko dla onboardingu. | Owner / 10.11.2026 | Zatwierdzone wymagania, [ONB] §2–4 i [DEC]. |
| HIST-02 | PL NIP i antyduplikacja; domniemanie uprawnienia pierwszego ownera bez checkboxa, nie dowód reprezentacji; brak automatycznego claim/join. | Owner / 10.11.2026 | [ONB] §2, §5. |
| HIST-03 | MGBI General, aktualny HUMAN i BOOTSTRAP bez org, platformowy budżet; bez Financial/KYS; nie przenosić grantów klienta. | Owner / 10.11.2026 | [ONB] §5; szczególny dostęp wymaga aktualnego dopuszczenia. |
| HIST-04 | Cztery korekty auth, konwersacyjny onboarding, edytowalny slug, kategorie i zespół, zaproszenia i skrócony flow. | Owner / 10–13.11.2026 | [ONB] §6–8, [P976]; stan realizacji odrębny. |
| HIST-05 | Pełna wersja z ręcznym pakietem PORR w istniejącym panelu, brak trial/płatności/hardcode; realny assignment i E1. | Owner / 10.11.2026 | [ONB] §9. |
| HIST-06 | Kontekst profilu ACG/CIC i ostatnia aktywność po nowym login, bez dodatkowego model call, AI nie blokuje wejścia. | Owner / 10.11.2026 | [ONB] §11–12, §15 Stage II. |
| HIST-07 | Ostatni częściowy odbiór 24.11: konto/OTP/dashboard działały wg PHR, organizacja zablokowana. | PHR / 24.11.2026 | [E2E], [READ02]; fakt historyczny, nie decyzja o odbiorze całości. |
| DEC-NEW-01 | ARCH-IDENTITY jako trwała domenowa przestrzeń, onboarding jako pierwszy zakres; pozostałe Identity adoptowane na żądanie, bez przebudowy działających funkcji. | Owner / 01.12.2026 | Ustalenie w konsultacji; zgodność z runbookiem i konkretna metryka jeszcze do potwierdzenia. Nie jest mandatem do utworzenia zasobu. |
| DEC-NEW-02 | Retrospektywna formalizacja i iteracyjne konsultacje Karty z Codexem, bez implementacji i bez publikacji tej roboczej rewizji przed uzgodnieniem. | Owner / 01.12.2026 | Ustalenie w konsultacji; opóźnia trwały zapis PDR, nie obniża standardu §9. |
| DEC-NEW-03 | Model współpracy Owner–ChatGPT–Codex v1.0, minimum owner action, engineering autonomy, niezależna weryfikacja. | Owner / 01.12.2026 | [WRAPPER] OWNER_ACCEPTED, nie governance ani mandat. |
| DEC-NEW-04 | Business Continuity — PORR Manual Onboarding Fallback. Termin przekazania 11.12.2026; rezerwacja kontrolowanej ręcznej ścieżki, równoważnej końcowemu stanowi automatycznego onboardingu. | Owner / 01.12.2026 | Ustalenie w konsultacji, §1, §5.2/5.5. Warunkowa rezerwa; wykonalność NOT VERIFIED. Kwalifikacja w odrębnej ścieżce Staging §1, T01/T03 odsyłają do jej dowodów, niezależnie od Preview i odrębny GO. 07.12 godz. 12:00 CET proponowany najpóźniejszy punkt decyzji dla pełnej dostawy Staging, lead time DO_OSZACOWANIA; brak dopuszczonej operacji lub nierozstrzygnięta tożsamość = NO-GO. Środowisko przekazania DEC-PENDING-04. Odbiór PORR nie zastępuje DoD self-service. |
| PROP-01 | Zachować historyczne initiativeId i ARCHITECTURE; jeden PDR; obie ścieżki rozpoznane przez resolver wg recenzji. | ChatGPT / 01.12.2026 | Tożsamość potwierdzona w recenzji Codexa, PMOS REPORTED; publikacja odroczona. |
| PROP-02 | v0.1: C01 E1 Preview, E2 Stage I, E3 Stage II — pierwotna propozycja przed akceptacją. | ChatGPT / 01.12.2026 | Zastąpiona w projekcie v0.2 przez PROP-02-R2; nigdy nieuruchomiona. |
| PROP-03 | Aktywacja i integracja przed nową implementacją, gdzie kod jest już gotowy; izolowane lokalne zapisy, kontrolowane realne źródła. | ChatGPT / 01.12.2026 | Hipoteza i preferencja architektoniczna, §2–4; nie zakładać braku potrzeby release. |
| PROP-02-R2 | Jeden E1 Stage I, cztery taski rezultatowe, Preview do delty, realny odbiór Development i proponowany freeze C01; Stage II w planowanym C02. | Codex + ChatGPT / 01.12.2026 | Granica cykli zaakceptowana przez Ownera w DEC-PENDING-01; formalna akceptacja całej rewizji nadal odrębna; §5. |
| DEC-PENDING-01 | OWNER_APPROVED — zamknięcie C01 po pełnym Stage I i pierwszym AS-BUILT v1.0; Stage II w C02 tej samej Karty. | Owner / 01.12.2026 | Jawna decyzja w konsultacji; osobny mandat C02. Nie oznacza akceptacji całej Karty ani uruchomienia E1. |
| DEC-PENDING-02 | OWNER_APPROVED — `?organisation=` wyłącznie w Development po dowodzie właściwego kontekstu, sesji, izolacji i deep link. | Owner / 01.12.2026 | Nie zmienia docelowego kanonu subdomenowego ani adresu przekazania Staging. |
| DEC-PENDING-03 | OWNER_APPROVED — dwa scenariusze pilota: nowa organizacja testowa i istniejący PORR; ręczny assignment po potwierdzeniu ID. | Owner / 01.12.2026 | Konkretne dane, konta/odbiorcy, koszty, limity i exact dopuszczenia w T01 przed chronionymi operacjami; żaden ogólny grant. |
| DEC-PENDING-04 | OWNER_APPROVED — przekazanie PORR 11.12.2026 w Staging, `https://porr.spendguru.app`: Benchmark Finder + Precomputed Forecasts (MUST HAVE, osobne zadanie), PCI (zdefiniowane kategorie, nierozpoczęty zakres), X-Ray, ADP, Procurement Insight (raport ropy i asfaltu MUST HAVE, osobne zadanie). | Owner / 01.12.2026 | §1 i §5.5: zakres biznesowy dostawy, nie nowy mandat ani dowód gotowości. C01 obejmuje Development; Staging wymaga pilnej odrębnej kwalifikacji i autoryzacji. Produkcja poza zakresem. |
| DEC-APPROVAL-01 | `OWNER_APPROVED` · projekt rozwiązania i kompletna roadmapa END-TO-END · v0.2 [`a338f902c90a4467b26816d0b77232e39bff8c8b`](https://github.com/profitia/SG-dev/blob/a338f902c90a4467b26816d0b77232e39bff8c8b/Canon/proposals/bsdc/ARCHITECTURE/spendguru-registration-organisation-onboarding.md). | Owner / 01.12.2026 | SHA-256 załącznika Ownera `4954a18d99c91715da5e4c27c3a061410f99fbd15b03b8bfacb7cc96c46d2618`. Mandat obejmuje formalne utrwalenie i kontrolowaną publikację Karty oraz handoff dla odrębnego PORR Staging Delivery Readiness. Decyzja obejmuje układ dwóch strumieni. E1 i operacje Staging oczekują na odrębne zlecenia. |

**Druga recenzja v0.2 — 01.12.2026:** Codex rekomenduje akceptację po korektach DEC-NEW-04 i decyzjach Ownera. ChatGPT zweryfikował [DIR-BOOT], [ORG-CREATE], [ENT-SYNC], [ID-HTTP]; wprowadzono korekty §1, §3/E5, §5.2 T01/T03, §5.5–5.6, §6–8. Nie potwierdzono operacyjnej wykonalności fallbacku, aktualnego stanu PORR, środowiska dostawy ani czasu wykonania. Numer v0.2 zachowany. Następnie Owner jawnie rozstrzygnął wszystkie DEC-PENDING-01–04 (01.12.2026); zapis powyżej zachowuje ID i historię. Kwalifikacja techniczna Staging jest nową materialną deltą; gotowość pozostaje niepotwierdzona.

**Recenzja delty PORR Staging 01.12.2026:** wprowadzono §1, E5, T01/T03, §5.5, OPEN-09 i §8. Niezależny odczyt ChatGPT potwierdza ograniczenia kodu i rejestru ARCHITECTURE, historyczny inwentarz Limits i stan Karty Oil; bieżące DNS, Render, Neon, E2E i statusy wdrożonych modułów pochodzą z handoffu Codexa (REPORTED). Nie przeprowadzono nowych odczytów runtime/baz ani testów. Propozycja 07.12 godz. 12:00 CET pozostaje rekomendacją, nie decyzją Ownera. Bez zmiany numeracji, DoD C01 i dotychczasowych decyzji.

**Mapa rewizji v0.1 → v0.2 (robocze ID, bez historycznych mandatów):** C01/E1-T01–02 oraz E2-T01 → nowe C01/E1-T01; E1-T03–04 oraz E2-T02 → E1-T02; E1-T05 (dowód delty) i E2-T03–05 (odbiór) → E1-T03/T04, bez podwójnego pełnego przebiegu; E3-T01–04 → planowany C02/E1-T01–04. Zachowano wszystkie kryteria FINAL; doprecyzowano ich treść. Brak wykonania w obu rewizjach.

### Źródła i dowody (nawigacja)

- Normatywne: [BSDC], [LAUNCHER], [MANIFEST] (3.56.0, odczyt 01.12.2026), [AGENTS], [EXEC], [BOE], [UNIVERSAL], [AUTOPILOT], [UX], [ONB], [DEC], [ROUTING], [PROJECTS], [ARCH-AD], [PD-RUN]. Wersje odświeżać proporcjonalnie i używać aktywnych następców. Nie zastępować kanonu produktu Kartą.
- Historyczne: [P967], [P976], [I1079], [P1268], [H13], [RESUME], [CHECKPOINT], [SG2-H], [ID-H], [E2E], [READ02]; baseline audytu §2.2. Źródła PHR są zapisami historycznych prób, nie nowym odczytem runtime.
- Optymalizacja i równoległość: [PD], [OPT], [P1362], [P1418], [OPT-ASBUILT], [#1388](https://github.com/profitia/SG-dev/pull/1388), [PR #1410](https://github.com/profitia/SG-dev/pull/1410); wdrożenia i statusy odczytane w wcześniejszym researchu.
- UX: [MAGIC], [MAGIC-REG], [MAGIC-LOGIN], [PROTO], [INV-T], [THEME]. Bieżące stany i live binding jeszcze do weryfikacji.

## 7. Otwarte kwestie i blokery

| ID | Kwestia / wpływ | Owner rozstrzygnięcia i najmniejszy następny krok |
| --- | --- | --- |
| OPEN-01 | Historyczne ID zachowane. Dokładna ścieżka jednej Karty rozpoznana przez resolver i objęta DEC-APPROVAL-01. | Obowiązujące ścieżki przyszłej delty produktu zweryfikować we właściwym tasku. |
| OPEN-02 | ARCH-IDENTITY utworzony, trwała retencja i start Private Health zweryfikowane. | ARCH: Incremental Adoption — On Demand. Połączenia i pełne prywatne Preview tylko po właściwej kwalifikacji. [PHR-READY]. |
| OPEN-03 | Odczyt Development wykazał wyłączone flagi Identity i Limits oraz brak aktualnej ważności polityk bootstrapu, lifecycle i projekcji. Wymagane kontrakty 007–012 istnieją. | C01/E1-T02: dopuszczenia i skoordynowana aktywacja istniejących usług, jedna addytywna migracja 014 dla kandydata zaproszeń. [PHR-READY]. |
| OPEN-04 | MGBI General, Clerk origin/redirect, Mailgun, realne konta/odbiorcy, ważność Source Admission i grantów, koszt. | Właściciele usług/profili: określić konkretny zakres i dopuszczenia w odpowiednim etapie; historyczny READ02 wygasł, nie przenosić. |
| OPEN-05 | Operacyjny legacy ID potwierdzony w konfiguracji i polityce SG2, z istniejącym rekordem i assignmentem. Profil nie potwierdził nazwy/slugu PORR. | ARCH i Owner: udokumentować przypisanie biznesowe do istniejącego rekordu przed czynnością B. Bez tworzenia duplikatu. [PHR-READY]. |
| OPEN-06 | Aktualne MagicPath wzorce/live binding, dokładne UI i alternatywne stany, potwierdzenie adopcji historycznych czterech korekt. | Codex + ChatGPT: ukierunkowany odczyt realnej delty; bez odtwarzania zaakceptowanego projektu. |
| OPEN-07 | Aktualne ACG/CIC, właściciele zdarzeń, retencja i cross-repo DoD. | ARCH/CIC/SG2/SRM: §4.3, plan C02; nie blokuje Stage I bez wykazanej zależności. |
| OPEN-08 | DEC-APPROVAL-01, OWNER GO C01/E1 oraz dopuszczenia ARCH-IDENTITY i odczytu wykorzystane. Otwarte są powiązane dopuszczenia Source/grafu SDK, odnowienia polityk, 014, konfiguracji i wydania. | Szczegóły jednego pakietu oraz kroki współpracy i kryteria odbioru w [PHR-READY]. |
| OPEN-09 | Dostawa PORR 11.12 w Staging, `https://porr.spendguru.app`, zakres DEC-PENDING-04. NO-GO dla potwierdzenia pełnej gotowości 01.12. Blokery wspólne: ARCH Staging NOT_ONBOARDED, Identity/E1/Limits, UUID i operacje, DNS/TLS/Clerk, MUST HAVE i reszta modułów; szczegóły i rozróżnienie VERIFIED/REPORTED §1. | Właściwi ownerzy prowadzą odrębną równoległą ścieżkę §1 po GO i aktualnych dopuszczeniach; T01/T03 odsyłają do dowodów. Nie czekać na C01. Rekomendowany najpóźniejszy Go/No-Go 07.12 godz. 12:00 CET, wcześniej gdy lead time tego wymaga; brak dopuszczonej operacji lub nierozstrzygnięte ID = NO-GO fallback; niedostępne wspólne warstwy / brak kwalifikowalnego MUST HAVE = NO-GO pełnej dostawy; zmiana terminu/zakresu wyłącznie Owner. |

## 8. Punkt wznowienia — handoff ChatGPT / Codex

**Checkpoint wykonania · 02.12.2026 · Development.** Owner warunkowo zatwierdził operacje C01/E1. Transakcja MGBI Source została zatwierdzona. Pięć wpisów jest aktywnych, binding SRM ma wersję 60, a zwykła rola SRM potwierdziła dopuszczony zakres i odmowę poza nim. Żadne wywołanie MGBI nie zużyło budżetu tego dopuszczenia w odczycie po operacji. Wspólny zapis Identity wymaga serwerowej izolacji A. W prywatnym ARCH-IDENTITY działa odseparowana baza; wymagane pozostają zgodne połączenia SRM i Limits oraz poświadczenie Clerk właściwe dla tego Preview. Odbiory A i B, FINAL-01–08, FINAL-AS-BUILT i LCC pozostają otwarte. [PHR-C01-ACTIVATION]

- **Gdzie skończyliśmy:** historyczny częściowy E2E 24.11, zintegrowany kod i potwierdzona obecność usług w poprzednim audycie. Recenzja Codexa 01.12: 503, PMOS i runtime jako REPORTED; ChatGPT potwierdził wybrane fragmenty kodu, historical PORR ID unresolved i wrapper. Karta v0.2 konsoliduje deltę, §2–7. Nie powtarzać całego audytu.
- **Akceptacja projektu i roadmapy** — `OWNER_APPROVED` · DEC-APPROVAL-01 · 01.12.2026 · v0.2 [`a338f902c90a4467b26816d0b77232e39bff8c8b`](https://github.com/profitia/SG-dev/blob/a338f902c90a4467b26816d0b77232e39bff8c8b/Canon/proposals/bsdc/ARCHITECTURE/spendguru-registration-organisation-onboarding.md). DEC-PENDING-01–04 pozostają w historii. Stan gotowości PORR Staging rozliczono w §1 i OPEN-09.
- **Aktualny etap, task i mandat** — C01/E1 `W_TRAKCIE` na podstawie OWNER GO z 01.12.2026. Rejestry PMOS i wyniki §5.4. STOP po rozliczeniu E1. C02/Stage II i Staging mają odrębny mandat.
- **Punkt wykonania:** ARCH-IDENTITY z zachowaną retencją i sprawdzonym prywatnym startem Identity. Kandydat zaproszeń zachowany na osobnej gałęzi wykonawczej. [PHR-READY].
- **Następny krok** — niezależnie dopuścić wymagane exact Source i warunki operacyjne wg [PHR-READY]. Po aktywacji i readbacku przeprowadzić jeden odbiór A/B w Development. PORR Staging Delivery Readiness korzysta z osobnego zakresu i mandatów wg §1/OPEN-09.
- **Ostatni AS-BUILT i LCC:** brak odebranego AS-BUILT, PLANNED, LCC NOT_STARTED. Uzgodniony pierwszy freeze po pełnym odbiorze C01 Stage I; nie tworzyć pustego pliku ani fikcyjnego linku. Otwarte FINAL i historyczne dowody §2/5.5.

---

[ONB]: https://github.com/profitia/SG-dev/blob/main/Canon/v1.0-spendguru-registration-and-organisation-onboarding-canon.md
[DEC]: https://github.com/profitia/SG-dev/blob/main/Canon/evidence/2026-11-10-registration-organisation-onboarding-owner-decisions.md
[BSDC]: https://github.com/profitia/SG-dev/blob/main/Canon/v1.3-business-solution-design-and-canonization-canon.md
[LAUNCHER]: https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/bsdc-launcher-v1.3.md
[MANIFEST]: https://github.com/profitia/SG-dev/blob/main/Canon/registries/governance-manifest-v2.json
[AGENTS]: https://github.com/profitia/SG-dev/blob/main/AGENTS.md
[EXEC]: https://github.com/profitia/SG-dev/blob/main/Canon/v3.0-profitia-agent-execution-canon.md
[BOE]: https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/business-outcome-engineering-v1.1.md
[UNIVERSAL]: https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/profitia-universal-project-execution-v1.3.md
[AUTOPILOT]: https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/full-autopilot-v2.md
[UX]: https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/ux-ui-design-canon.md
[WRAPPER]: https://github.com/profitia/SG-dev/blob/main/docs/agent-instructions/owner-chatgpt-codex-collaboration-v1.0.md
[ROUTING]: https://github.com/profitia/SG-dev/blob/main/Canon/registries/current-architecture-baseline-v1.json
[PROJECTS]: https://github.com/profitia/SG-dev/blob/main/Canon/registries/profitia-projects-v1.json
[ARCH-AD]: https://github.com/profitia/SG-dev/blob/main/Canon/adapters/architecture-project-adapter-v1.md
[PD-RUN]: https://github.com/profitia/SG-dev/blob/main/Canon/runbooks/parallel-development-workspaces-v1.md
[PD]: https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/ARCHITECTURE/arch-parallel-development-20261129.md
[OPT]: https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization.md
[OPT-ASBUILT]: https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/ARCHITECTURE/spendguru-development-release-optimization-as-built-v1.0-2026-11-28.md
[P967]: https://github.com/profitia/SG-dev/pull/967
[P976]: https://github.com/profitia/SG-dev/pull/976
[I1079]: https://github.com/profitia/SG-dev/issues/1079
[P1268]: https://github.com/profitia/SG-dev/pull/1268
[H13]: https://github.com/profitia/project-history-repository/tree/main/handoffs/2026-11-13-registration-stage-i-codespace
[RESUME]: https://github.com/profitia/SG-dev/blob/main/Canon/evidence/2026-11-13-registration-stage-i-resume-v2.md
[CHECKPOINT]: https://github.com/profitia/project-history-repository/blob/main/reports/2026/11/17/ARCHITECTURE/ARCHITECTURE-REGISTRATION-STAGE-I-CONT-20261117/CHECKPOINT.md
[SG2-H]: https://github.com/profitia/project-history-repository/blob/main/reports/2026/11/17/ARCHITECTURE/ARCHITECTURE-REGISTRATION-STAGE-I-CONT-20261117/SOURCE9-MAIN2712-DEVELOPMENT-STARTUP-LIVE-HANDOFF-20261123.md
[ID-H]: https://github.com/profitia/project-history-repository/blob/main/reports/2026/11/17/ARCHITECTURE/ARCHITECTURE-REGISTRATION-STAGE-I-CONT-20261117/IDENTITY-AF29-DEVELOPMENT-RUNTIME-HANDOFF-20261124.md
[E2E]: https://github.com/profitia/project-history-repository/blob/main/reports/2026/11/17/ARCHITECTURE/ARCHITECTURE-REGISTRATION-STAGE-I-CONT-20261117/FRESH-USER-REGISTRATION-AND-ORGANISATION-E2E-PARTIAL-20261124.md
[READ02]: https://github.com/profitia/project-history-repository/blob/main/reports/2026/11/17/ARCHITECTURE/ARCHITECTURE-REGISTRATION-STAGE-I-CONT-20261117/TEST-A-READ02-DIAGNOSTIC-HANDOFF-20261124.md
[MAGIC]: https://www.magicpath.ai/files/460628300646219776
[MAGIC-LOGIN]: https://www.magicpath.ai/files/460980331948945408
[PROTO]: https://github.com/profitia/SG-dev/blob/main/Canon/proposals/registration-stage-i-20261110/prototype-source.json
[INV-T]: https://github.com/profitia/SG-dev/blob/main/Canon/proposals/registration-stage-i-20261110/invitation-template-sources.json
[THEME]: https://github.com/profitia/SG-dev/blob/main/Canon/proposals/registration-stage-i-20261110/theme-toggle-sources.json

[SG-REVIEW]: https://github.com/profitia/SG-dev/tree/6789cfb4f8a626c4ac7db5ddbd16d693ca698691
[PHR-REVIEW]: https://github.com/profitia/project-history-repository/tree/9bbec19d5ad902d820d290f1702e65d7b8ed9713
[H13-REVIEW]: https://github.com/profitia/project-history-repository/tree/9bbec19d5ad902d820d290f1702e65d7b8ed9713/handoffs/2026-11-13-registration-stage-i-codespace
[CI1075]: https://github.com/profitia/SG-dev/actions/runs/43394992412
[CI1268]: https://github.com/profitia/SG-dev/actions/runs/44722856460
[CI1268FAIL]: https://github.com/profitia/SG-dev/actions/runs/44880654601
[P1306]: https://github.com/profitia/SG-dev/pull/1306
[CIAF29]: https://github.com/profitia/SG-dev/actions/runs/45263945156
[CI-REVIEW]: https://github.com/profitia/SG-dev/actions/runs/46718303473
[PORR-BASE]: https://github.com/profitia/SG-dev/blob/646dac60ca6860c0c55ad4879174b1f0ef95c80e/Canon/evidence/2026-11-11-registration-legacy-porr-readiness.md
[ID-HANDLER]: https://github.com/profitia/SG-dev/blob/6789cfb4f8a626c4ac7db5ddbd16d693ca698691/apps/identity-runtime/src/http-handler.ts
[ID-HTTP]: https://github.com/profitia/SG-dev/blob/6789cfb4f8a626c4ac7db5ddbd16d693ca698691/apps/identity-runtime/src/organisation-http.ts
[ID-STORE]: https://github.com/profitia/SG-dev/blob/6789cfb4f8a626c4ac7db5ddbd16d693ca698691/apps/identity-runtime/src/organisation-store.ts
[INV-DELIVERY]: https://github.com/profitia/SG-dev/blob/6789cfb4f8a626c4ac7db5ddbd16d693ca698691/apps/identity-runtime/src/organisation-invitation-delivery.ts
[LIFECYCLE]: https://github.com/profitia/SG-dev/blob/6789cfb4f8a626c4ac7db5ddbd16d693ca698691/packages/platform-contracts/migrations/profile/009-organisation-lifecycle.sql
[SG2-ACCESS]: https://github.com/profitia/SG-dev/blob/6789cfb4f8a626c4ac7db5ddbd16d693ca698691/apps/sg-runtime/lib/platform/organisation-access.ts
[MAGIC-REG]: https://www.magicpath.ai/files/463393726950178816
[CIC-ADOPT]: https://github.com/profitia/conversational-intelligence-core/blob/c0053dcd55a3ed9f74584733627f6e9c130d4b49/docs/Assistant-Context-and-Capability-Integration-Final-Adoption-2026-11-07.md
[P1362]: https://github.com/profitia/SG-dev/pull/1362
[P1418]: https://github.com/profitia/SG-dev/pull/1418

[DIR-BOOT]: https://github.com/profitia/SG-dev/blob/main/Canon/evidence/2026-10-17-initial-profitia-directory-preparation.md
[ORG-CREATE]: https://github.com/profitia/SG-dev/blob/main/packages/platform-contracts/migrations/profile/008-organisation-create.sql#L119-L181
[ENT-SYNC]: https://github.com/profitia/SG-dev/blob/main/Canon/evidence/2026-11-12-registration-entitlement-synchronisation.md

[ARCH-TOP]: https://github.com/profitia/SG-dev/blob/main/Canon/registries/architecture-environment-topology-v1.json
[SG2-TOP]: https://github.com/profitia/SG-dev/blob/main/Canon/registries/sg2-environment-topology-v1.json
[SRM-TOP]: https://github.com/profitia/SG-dev/blob/main/Canon/registries/srm-environment-topology-v1.json
[PROMOTION]: https://github.com/profitia/SG-dev/blob/main/Canon/v1.0-profitia-environment-and-release-promotion-canon.md
[SG2-SESSION]: https://github.com/profitia/SG-dev/blob/main/apps/sg-runtime/lib/platform/account-session.ts
[SRM-BOOT]: https://github.com/profitia/SG-dev/blob/main/apps/srm/src/server/organisation-bootstrap.ts
[LIMITS-ACCESS]: https://github.com/profitia/SG-dev/blob/main/apps/package-limits/src/workspace-access.ts
[LIMITS-INV]: https://github.com/profitia/SG-dev/blob/main/Canon/evidence/2026-10-30-package-limits-infrastructure-inventory.md
[DISCOVERY]: https://github.com/profitia/SG-dev/blob/main/apps/sg-runtime/lib/benchmark/discovery-runtime.ts
[P1413]: https://github.com/profitia/SG-dev/pull/1413
[FORECAST-CARD]: https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/SG2/BSDC-20261123-SG2-PRECOMPUTED-FORECASTS.md
[INSIGHTS-RUNTIME]: https://github.com/profitia/SG-dev/blob/main/apps/insights-runtime/src/runtime.mjs
[OIL-CARD]: https://github.com/profitia/SG-dev/blob/main/Canon/proposals/bsdc/SG2/BSDC-20261128-SG2-PI-ANALYTICAL-REPORT-V1.md

[PHR-READY]: https://github.com/profitia/project-history-repository/blob/main/reports/2026/12/01/ARCHITECTURE/ARCH-REGISTRATION-ORGANISATION-STAGE-I-20261110/C01-E1-DEVELOPMENT-READINESS-20261201.md

[PHR-QUALIFICATION]: https://github.com/profitia/project-history-repository/blob/e1d9c082754a14a3a009e2dcceea4b429df89023/reports/2026/12/02/ARCHITECTURE/ARCH-REGISTRATION-ORGANISATION-STAGE-I-20261110/C01-E1-DEVELOPMENT-QUALIFICATION.md#owner-go-i-rzeczywista-zmiana-bazy--02122026

[PHR-C01-ACTIVATION]: https://github.com/profitia/project-history-repository/blob/1868e27f562e494f0cba7271d357a2d7573701c3/reports/2026/12/02/ARCHITECTURE/ARCH-REGISTRATION-ORGANISATION-STAGE-I-20261110/C01-E1-DEVELOPMENT-QUALIFICATION.md#aktywacja-mgbi-source--02122026
