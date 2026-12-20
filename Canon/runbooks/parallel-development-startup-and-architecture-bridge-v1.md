# Start trzech torów i most ARCHITECTURE

> **SG-dev Development — GitHub Native Governance Only (Owner GO 19.12.2026).** W SG-dev Development wybór profilu i izolowany Codespace pozostają mechanizmem technicznym. Most nie wymaga PMOS, dopuszczenia źródła ani routingowego pozwolenia; historyczna ścieżka --require-begin służy wyłącznie świadomemu wznowieniu/recovery. Native Snapshot SDK materializuje dokładne fizyczne wejścia Git. Obowiązują zasady zakresu z AGENTS.md; historyczne procedury poniżej nie stanowią dodatkowego dopuszczenia developmentu. Poza tym zakresem obowiązują istniejące zabezpieczenia.


Status: ACTIVE_RUNBOOK po odbiorzeE0-A-09. Jedno źródło profitia/SG-dev/main i jeden PMOS lifecycle; osobne checkouty, konfiguracje, artefakty i klony PHR.

## Zweryfikowane miejsca pracy

Lokalny parent: /Users/tomaszuscinski/Documents/Visual Code Studio/profitia-development. Tory: sg2, srm, architecture; ich osobne klony historii: sg2-phr, srm-phr, architecture-phr. Te nazwy katalogów nie są authority; authority/profil/baza muszą być potwierdzone.

| Projekt | Workspace | PMOS port | Pozostałe |
| --- | --- | --- | --- |
| SG2 | SG-dev | 3201 | runtime3001/dashboard3002 |
| SRM | SG-dev Codespaces SRM | 3202 | runtime3400 |
| ARCHITECTURE | SG-dev Architecture | 3203 | technicznyCLI;3500 reserved |

Nie współdziel node_modules, .next, .context, .pmos lub roboczego PHR clone. Każdy task ma nowy taskId i actual hostConversationId. CIC zachowuje własne repo/tor/PMOS; nie jest czwartym checkoutem SG-dev.

## Start i izolacja Development

Z właściwego checkoutu uruchom, jeśli potrzebujesz informacji o profilu:

```bash
node scripts/governance/development-bridge.mjs select --project ARCHITECTURE
```

Wybierz istniejący dedykowany Codespace albo osobny checkout, odśwież `origin/main` i zachowaj cudze branche oraz workspace. Przeczytaj AGENTS.md i stosowalne rzeczywiste kontrakty produktu. Pracuj w granicach mandatu Ownera. Nie potrzebujesz GSL, Source Admission, autoryzacyjnego routingu ani dostępnej bazy PMOS.

Do opcjonalnego odtworzenia kontekstu zadania i logicznej tożsamości SDK:

```bash
node scripts/governance/development-bridge.mjs preflight --project ARCHITECTURE --task-id ARCHITECTURE-NAZWA-ZADANIA --title 'Rzeczywisty tytuł' --scope architecture --host-conversation-unavailable --target DOKLADNA-SCIEZKA
```

Jeżeli host udostępnia ID wątku, podaj je zamiast opcji unavailable. Wynik może posłużyć do rejestracji continuity w PMOS, jeśli jest dostępny. Wznawiaj istniejące rekordy i nie duplikuj historycznych identyfikatorów. `--require-begin` zachowano dla świadomego odczytu/recovery historycznej rejestracji, nie jest wymagany do source work.

## Native Snapshot SDK

Ustal fizyczny commit kandydata i bazę Git. SDK samodzielnie rekonstruuje wejścia, nie wystawia żadnego dopuszczenia:

```bash
git fetch origin main
node scripts/governance/native-snapshot-ci.mjs materialize "$PWD" ARCHITECTURE NAZWA-ZADANIA "$(git merge-base origin/main HEAD)" "$(git rev-parse HEAD)" /tmp/native-snapshot.json
node scripts/governance/native-snapshot-ci.mjs verify "$PWD" ARCHITECTURE NAZWA-ZADANIA "$(git merge-base origin/main HEAD)" "$(git rev-parse HEAD)" /tmp/native-snapshot.json
```

Nazwa wyjściowego pliku musi być nowa; nie nadpisuj istniejącego dowodu. Powtarzalność wejść wynika z Git. W CI używany jest rzeczywisty test merge GitHub i jego dokładni rodzice. Historyczne deskryptory, receipty oraz dowody GSL pozostają w Git/PHR. Nie kwalifikuj ich ponownie dla nowego PR-a.

Dla testów korzystających z fizycznych wejść SDK także lokalnie (bez PMOS i bez GitHub Actions) uruchom np.:

```bash
node scripts/governance/native-snapshot-ci.mjs test "$PWD" ARCHITECTURE NAZWA-ZADANIA "$(git merge-base origin/main HEAD)" "$(git rev-parse HEAD)" -- node --test packages/platform-contracts/test/sdk-source-context.test.mjs
```

Mechanizm weryfikuje dokładny commit i jego fizyczne wejścia; nie nadaje uprawnień, a zwykłe testy niewymagające snapshotu nie potrzebują tego polecenia.

## Zależności i bezpieczne wznowienie

Po zmianie main sprawdź status i HEAD. Nie resetuj dirty checkout. Lokalna zależność `file:` może być zainstalowaną kopią: po zmianie shared package odśwież właściwy lockfile przez `npm ci --install-links`. SG2 wymaga własnego uprawnionego dostępu do prywatnych pakietów; nie kopiuj NPM_TOKEN poza jego autoryzowany kontekst i nie zapisuj go w Canon/PMOS/PHR. Rzeczywiste wymagania runtime, granty, tenancy, RLS i izolacja środowisk pozostają bez zmian. Rozpoznaj tracked outputs przed build i nie usuwaj pracy innych zadań. PMOS/PHR retry zachowuje pending/recovery i ukończoną historię.

## Integracja

Otwórz zwykły PR do aktualnego main i uruchom właściwe testy. Respektuj natywne wymagane kontrole GitHub, bez obchodzenia ochrony. Po integracji zweryfikuj wynikowy main. Nie uruchamiaj automatycznie wydania Staging/Production, migracji lub zmian uprawnień. PMOS i PHR mogą rejestrować rzeczywisty wynik niezależnie od integracji.

## Historyczne odtworzenie

Poprzedni pełny runbook, historyczne reguły kwalifikacji i związane testy zachowano w commicie `3b9c3a36dd7836e5cf271d4954f7f5ab9938b7e0`. Do odtworzenia tamtej wersji testów użyj odrębnego checkoutu tego commita wraz z pełnymi obiektami Git; nie wykonuj ich jako kontroli bieżącego kandydata.
