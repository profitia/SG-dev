# PMOS Access Recovery Runbook v1

**Status:** Instrukcja operacyjna. Stosowanie po przyjęciu przez Governance Source Layer (GSL).
**Data:** 2026-12-17. **Repozytorium docelowe:** `profitia/SG-dev`, authority `main`.
**Ścieżka docelowa:** `Canon/runbooks/pmos-access-recovery-v1.md`.
**Właściciel powierzchni:** Governance Source Layer (`SG2-BASE-019`, `Canon/**`).

## 1. Cel i granice

Przywrócić rzeczywisty dostęp do własnego PMOS oraz wznowić pierwszą niewykonaną operację istniejącego zadania możliwie w jednym przebiegu, przy minimalnym udziale Ownera. Brak `DATABASE_URL`, niedziałające powiązanie sekretu lub utrata kontekstu wykonawczego nie oznacza automatycznie potrzeby nowej bazy, roli, sekretu, Codespace ani nowej decyzji biznesowej.

Runbook jest instrukcją pomocniczą dla uprawnionego wykonawcy. Nie jest nowym kanonem, profilem, rejestrem uprawnień, mechanizmem trwałego przechowywania sekretów ani autonomicznym grantem. Nie zastępuje `AGENTS.md`, aktywnego manifestu, Canon v3, routingu, mandatu, GSL, preflightu ani kanonicznego lifecycle PMOS/PHR/MEMOROS. Stosuje się go tylko do środowiska, w którym aktualny profil wymaga PMOS, i tylko w zakresie już udzielonej autoryzacji. Nie wolno wybierać innego projektu lub środowiska po to, aby ominąć bramkę.

## 2. Rozpoznanie przed działaniem

1. Odczytaj aktualne `AGENTS.md`, dokumenty CORE/projektu, właściwy adapter oraz rejestry profili, routingu i środowisk z authority. Potwierdź actual repository/remote, branch, HEAD, worktree i tożsamość bieżącego dedykowanego Codespace. Nie utożsamiaj nazwy katalogu z rzeczywistym profilem.
2. Potwierdź właściwy projekt, środowisko, bazę PMOS, rolę runtime, dozwolony endpoint, TLS, właściciela powierzchni oraz scope zadania. Użyj rejestrów i aktualnego readbacku dostawcy zamiast kopiować historyczne wartości. Nie odczytuj ani nie wyświetlaj sekretu na potrzeby diagnostyki.
3. Odtwórz pierwotny mandat, taskId, hostConversationId (albo jego jawny brak), checkpoint, dokładne target paths, ważność zgód i stan istniejącego wykonawcy. Zidentyfikuj, czy rejestracja PMOS już istnieje, czy zatrzymanie nastąpiło przed `pmos:begin`. Nie twórz duplikatu, nie otwieraj zakończonych rekordów, nie zmieniaj identity zadania.
4. Ustal rzeczywisty proces, który wykonuje polecenia PMOS. Sprawdź jedynie obecność wymaganych zmiennych i status powiązania, bez wartości, pełnych connection strings, dumpów env ani logów z sekretami. Rozróżnij brak sekretu, brak w procesie, nieprawidłowy profil, niepoprawne poświadczenie, brak sieci/TLS, awarię dostawcy i błąd kontekstu/lifecycle.
5. Odczytaj ostatnie skuteczne recovery w PHR. Sprawdź dostępność dotychczasowego zatwierdzonego mechanizmu i nie powtarzaj diagnostyki, której aktualne dowody nie podważają.

## 3. Kolejność odzyskania (reuse first)

| Priorytet | Metoda | Warunek i wynik |
| --- | --- | --- |
| A | Istniejący natywny binding | Odtwórz zatwierdzone powiązanie w tym samym profilu i dedykowanym workspace. Preferowane rozwiązanie trwałe. |
| B | Poprzedni autoryzowany mechanizm bezpiecznego transferu | Odszukaj wcześniejszą procedurę, potwierdź uprawnienia, źródło, dokładny cel, ochronę transmisji i kluczy; użyj tylko istniejącego uprawnionego poświadczenia. |
| C | Interaktywny terminal lub zatwierdzony kanał wprowadzania sekretu | Jeżeli nie da się wykonać A/B autonomicznie, wykonawca przygotowuje jeden bezpieczny krok Ownera dla właściwego procesu. Wprowadzana wartość nie może trafić do narzędzi rejestrujących wejście, transkryptu, historii poleceń, zrzutów ekranu ani rozmowy. |
| D | Rzeczywista blokada | Jeżeli brakuje uprawnień, istniejącego poświadczenia lub zatwierdzonego kanału, zatrzymaj tylko operację zależną i wskaż konkretny warunek oraz właściwego decydenta. Niezależne prace kontynuuj w ich mandacie. |

Metody A–C nie są automatycznym upoważnieniem do pobrania sekretu z innego systemu lub profilu. Sprawdź przed użyciem, czy dany dostęp, transfer i instalacja są zatwierdzone. Nie konstruuj poświadczenia z historycznych fragmentów. Nie resetuj istniejącego hasła w celu jego pozyskania. Nie eksportuj sekretu do szerszego zakresu dostępu niż wymagany (w tym account/repository/organization Codespaces secrets, jeżeli zapewniają dostęp także innym instancjom). Nie przesyłaj go przez GitHub, PHR, PMOS, komentarze PR, czat, e-mail, clipboard synchronizowany z innymi urządzeniami ani niezatwierdzoną usługę. W razie wątpliwości o ochronę kanału wybierz bezpośrednią obsługę przez Ownera lub uprawnionego operatora.

### 3.1 Historyczny precedens — ARCH-IDENTITY, 2026-12-14

PHR odnotowuje, że browser clipboard delivery nie dostarczyło połączenia. Wykonawca wykorzystał szyfrowany transfer dokładnie zatwierdzonego, istniejącego poświadczenia Neon do chronionego dedykowanego checkoutu; klucz deszyfrujący pozostał w procesie Codespace. Potwierdzono bazę `architecture_pmos`, zwykłą rolę `architecture_pmos_runtime`, `pmos:context` i `pmos:verify-runtime` (exit 0), preflight z `--require-begin` oraz dostęp do własnego PHR.

Źródło: [Identity Access Recovery — handoff PHR](https://github.com/profitia/project-history-repository/blob/62016b7a8a8a05ab2b51081e0114128493d97360/history/2026/12/14/2026-12-14-21-14-27Z__architecture-arch-registration-organisation-c01-e1-t02-d1-access-recovery-20261214/handoff.md).

Historyczny zapis dowodzi wyniku i ogólnej metody, nie zawiera kompletnej recepty kryptograficznej ani dowodu, że identyczny kanał jest dostępny dzisiaj. Nie rekonstruuj ad hoc mechanizmu transferu kluczy. Użyj wyłącznie aktualnie zatwierdzonego mechanizmu, zachowując istniejący model zaufania. Nie traktuj dawnego sukcesu jako zgody na przyszły odczyt sekretu.

### 3.2 Jednorazowy krok Ownera — jeżeli niezbędny

- Przygotuj właściwy terminal w zweryfikowanym dedykowanym Codespace oraz zaufaną, aktualną komendę/procedurę, która oczekuje na ukryte wprowadzenie `DATABASE_URL` i kontynuuje operację w tym samym procesie lub jego procesie potomnym. W Bash istnieje np. tryb `read -r -s`, ale brak echo nie zabezpiecza przed rejestrowaniem wejścia przez hosta; użyj kanału, który tego nie robi. Nie umieszczaj wartości sekretu w argumentach komendy, historii, zmiennej wydrukowanej w output ani w skopiowanym poleceniu.
- Owner kopiuje istniejącą wartość z zatwierdzonego źródła i wkleja ją bezpośrednio do chronionego wejścia terminala, nie do konwersacji. Nie wymagaj ponownego logowania, jeżeli ważna sesja i dostęp już istnieją. Przekaż instrukcję dla jednego kroku: konkretna karta/terminal, oczekiwane zachowanie i sposób potwierdzenia bez wartości sekretu.
- Wyłącz śledzenie komend i inne mechanizmy przechwytujące poświadczenie w zaufanej procedurze. Ogranicz jego obecność do uprawnionego procesu i workspace; inne terminale i już uruchomione niezależne procesy nie otrzymują zmiennej automatycznie. Jeżeli potrzebny jest trwały binding, użyj zatwierdzonego mechanizmu profilu. Nie zapisuj sekretu do nowego pliku tekstowego, repozytorium lub mechanizmu trwałego bez podstawy w polityce. Zachowaj istniejące chronione konfiguracje.
- Po zakończeniu operacji usuń tymczasowy sekret z procesu i kontrolowane nośniki transferu według właściwej polityki. Nie usuwaj istniejącego, zatwierdzonego źródła, plików potrzebnych do resume, kluczy innych operacji ani historii. W przypadku podejrzenia ekspozycji zatrzymaj zależne użycie i uruchom istniejący proces incident/secret recovery; rotacja wymaga właściwego mandatu.

## 4. Weryfikacja rzeczywista i wznowienie

Wszystkie czynności wykonuj w prawidłowym checkout i kontekście uprawnionego procesu. Samo `DATABASE_URL=present`, HTTP 200 panelu dostawcy, udany odczyt listy ról ani zielony statyczny preflight nie stanowią dowodu połączenia.

1. Potwierdź rzeczywiste połączenie do oczekiwanej bazy oraz ordinary runtime role, właściwego endpointu i wymaganej ochrony TLS, w sposób zwracający jedynie niesekretne dane. Użyj kanonicznej kontroli identity profilu. Nie dopuszczaj konta owner/superuser, innej bazy lub roli jako fallbacku.
2. Zweryfikuj własny runtime/context oraz stan pending/lock i PHR. Jeżeli trzeba odtworzyć kontekst, użyj `npm run pmos:context` w `apps/pmos` według aktualnej procedury profilu; potwierdź `npm run pmos:verify-runtime`. Nie wymuszaj naprawy archiwum, resetu pending slotu lub locków, nie usuwaj cudzej pracy. Weryfikuj, że rzeczywiste dowody są dla tego profilu, nie jedynie poprawnym cache.
3. Uruchom kanoniczny manifest i scoped governance preflight z repozytoryjnego root, według aktualnego `AGENTS.md` i bridge. Użyj rzeczywistych wartości taskId, target paths i host ID lub odpowiednika `--host-conversation-unavailable` tylko gdy jest to zgodne ze stanem rejestracji. Nie używaj `--ci`, `--offline`, `--skip-pmos-runtime`, `--allow-dirty` ani przełączenia środowiska jako substytutu gotowości do mutacji.
4. Jeśli zadanie było przed rejestracją, wykonaj w `apps/pmos` kanoniczne `npm run pmos:begin -- --input <ścieżka-do-zweryfikowanego-inputu>`, zgodne z schemaVersion 2.0. Jeżeli już istnieje, wykorzystaj i odczytaj tę samą rejestrację; nie zmieniaj jej identity. Gdy recovery wymaga odrębnego zadania, powiąż jego taskId z zadaniem nadrzędnym zgodnie z obowiązującymi regułami, bez retroaktywnego wpisu.
5. Powtórz dokładny scoped preflight z `--require-begin`; używaj jego rzeczywistego wyniku. Dopiero PASS wszystkich stosowalnych bramek pozwala na mutację. Przed kolejną operacją zweryfikuj aktualność pierwotnego mandatu, wymaganych exact SHAs, Source Admission, właściciela, deadline i skutki wcześniejszego wykonania. Nie aktywuj wygasłej lub nieadekwatnej zgody; nie utożsamiaj SOURCE_VALIDATION_ONLY z integracją lub release.
6. Wznów pierwszą niewykonaną operację bez ponawiania zakończonych działań. W ramach ważnego mandatu przejdź do właściwych kwalifikacji, publikacji lub innych działań; nie twórz dodatkowej bramki wyłącznie z powodu wykonanego recovery. Przy współdzielonym źródle zachowaj jednego właściciela/writer i obowiązujące reguły integracji.
7. Dla rzeczywiście wykonanej pracy zastosuj kanoniczny `pmos:save` oraz wymagane PHR/MEMOROS według profilu. Potwierdź readback rejestracji i closeoutu oraz zdalną publikację, jeśli jest wymagana. Nie raportuj SUCCESS całego zadania na podstawie samego odzyskania dostępu.

## 5. Kryteria odbioru recovery

| Kryterium | Dowód bez sekretów |
| --- | --- |
| Właściwe środowisko i tożsamość | Project key, target environment, dedykowany workspace ID, repo/authority, oczekiwana baza i zwykła rola, potwierdzone readbackiem. |
| Bezpieczny binding | Metoda A/B/C, autoryzowane źródło i zakres, status tymczasowy/trwały, brak ekspozycji i rozszerzenia dostępu. |
| Runtime i bramki | Rzeczywisty status `pmos:verify-runtime`, właściwy kontekst, wyniki preflight i `--require-begin`. |
| Lifecycle | Własny taskId, rzeczywista rejestracja/receipt, powiązanie z nadrzędnym checkpointem, zachowany status pending/lock/closeout. |
| Wznowienie | Pierwsza niewykonana operacja i rezultat w dozwolonym mandacie; wyraźnie wskazane pozostałe blokady. |
| Dowód końcowy | Sanitized status i linki do PMOS/PHR (oraz MEMOROS, gdy wymagany); bez poświadczeń, tokenów i prywatnych danych. |

`RECOVERY PASS` oznacza rzeczywisty binding, poprawną tożsamość i gotowość wymaganych bramek dla tego taska. Jeżeli połączenie działa jedynie w pojedynczej sesji, wynik oznacz jako `SESSION_ONLY`; nie nazywaj go trwałym rozwiązaniem. `DURABLE` wymaga udowodnionej dostępności bindingu w zatwierdzonej konfiguracji oraz ponownej weryfikacji po bezpiecznym wznowieniu procesu/workspace, jeżeli taki test jest dozwolony. Nie zatrzymuj lub restartuj cudzego aktywnego workspace w celu uzyskania tego dowodu. `PARTIAL/BLOCKED` podaje rzeczywisty niedokończony krok i warunek umożliwiający jego wykonanie. Statusy opisowe nie zmieniają enumów ani modelu danych PMOS.

## 6. Wznowienie bez zbędnych eskalacji

Przed pytaniem Ownera sprawdź wcześniejszy skuteczny mechanizm, istniejące delegacje oraz możliwość autoryzowanego odzyskania w tym samym profilu. Gdy wymagana jest rzeczywista interwencja, poproś o jeden konkretny krok i wyjaśnij dlaczego jest niezbędny. Nie przekazuj zadań operatorskich (branch, CI, standardowy preflight, closeout) Ownerowi, jeśli uprawniony wykonawca może je wykonać.

Nie wysyłaj wiadomości, e-maili ani próśb do innych osób bez osobnej uprzedniej zgody Ownera na tę wysyłkę; uzgodnienie techniczne lub FULL AUTOPILOT nie jest taką zgodą. Nie kontaktuj ponownie Mariusza w sprawie skrzynek QA Identity/Exchange. Runbook nie autoryzuje wiadomości transakcyjnych poza zatwierdzonymi adresami testowymi lub zakresem. Brak kanału komunikacji nie blokuje niezależnych prac.

## 7. Źródła i utrzymanie

- [AGENTS.md](../../AGENTS.md) — aktualny entrypoint governance.
- [Profitia Agent Execution Canon v3](../v3.0-profitia-agent-execution-canon.md) — routing, bramki, lifecycle, autoryzacja i recovery.
- [Rejestr projektów](../registries/profitia-projects-v1.json), [current architecture baseline](../registries/current-architecture-baseline-v1.json) — właściwe profile, bazy i ownership; nie dubluj danych.
- [Architecture Project Adapter](../adapters/architecture-project-adapter-v1.md) — przykład profilu; inne profile stosują swoje adaptery.
- [Parallel development startup / bridge](parallel-development-startup-and-architecture-bridge-v1.md), [parallel development workspaces](parallel-development-workspaces-v1.md), [architecture reporting](architecture-reporting-v1.md) — istniejące narzędzia i ścieżka closeoutu.
- [PMOS CLI scripts](../../apps/pmos/package.json), [governance preflight](../../scripts/governance/governance-preflight.mjs) — aktualne komendy i kontrola wykonawcza.
- [Full Autopilot v2](../../docs/agent-instructions/full-autopilot-v2.md) — granice mandatu i minimalizacja eskalacji.
- [GitHub: Codespaces secrets](https://docs.github.com/en/codespaces/managing-your-codespaces/managing-your-account-specific-secrets-for-github-codespaces) — scope i uprawnienia sekretów.
- [Bash reference manual](https://www.gnu.org/software/bash/manual/bash.html) — zachowanie `read` i dziedziczenie środowiska.

Dokument podlega standardowej kwalifikacji i publikacji GSL. Przed przyjęciem należy sprawdzić aktualną wersję dokumentów, exact target routing oraz brak kolizji z istniejącą procedurą. Nie zmieniaj manifestu, AGENTS, polityk sekretów, chronionych deskryptorów SDK ani wykonawczych skryptów bez ustalonej konieczności i właściwego mandatu. Nie przypisuj temu dokumentowi statusu ACTIVE tylko dlatego, że jest zapisany w gałęzi lub PR.
