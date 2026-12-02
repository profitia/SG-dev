# Start trzech torów i most ARCHITECTURE

Status: ACTIVE_RUNBOOK po odbiorzeE0-A-09. Jedno źródło profitia/SG-dev/main i jeden PMOS lifecycle; osobne checkouty, konfiguracje, artefakty i klony PHR.

## Zweryfikowane miejsca pracy

Lokalny parent: /Users/tomaszuscinski/Documents/Visual Code Studio/profitia-development. Tory: sg2, srm, architecture; ich osobne klony historii: sg2-phr, srm-phr, architecture-phr. Te nazwy katalogów nie są authority; authority/profil/baza muszą być potwierdzone.

| Projekt | Workspace | PMOS port | Pozostałe |
| --- | --- | --- | --- |
| SG2 | SG-dev | 3201 | runtime3001/dashboard3002 |
| SRM | SG-dev Codespaces SRM | 3202 | runtime3400 |
| ARCHITECTURE | SG-dev Architecture | 3203 | technicznyCLI;3500 reserved |

Nie współdziel node_modules, .next, .context, .pmos lub roboczego PHR clone. Każdy task ma nowy taskId i actual hostConversationId. CIC zachowuje własne repo/tor/PMOS; nie jest czwartym checkoutem SG-dev.

## Selektor i pełna bramka

Z właściwego checkoutu uruchom np.:

```bash
node scripts/governance/development-bridge.mjs select --project ARCHITECTURE
```

Selektor weryfikuje właściwy workspace/config i pokazuje profile, Development, porty i uporządkowaną listę aktualnego Canon. Nie jest GO do mutacji. Przeczytaj AGENTS.md, aktywne dokumenty oraz nested AGENTS dla każdego target.

```bash
node scripts/governance/development-bridge.mjs preflight --project ARCHITECTURE --task-id ARCHITECTURE-NAZWA-ZADANIA --title 'Rzeczywisty tytuł' --scope architecture --host-conversation-id RZECZYWISTE-ID-CZATU --target DOKLADNA-SCIEZKA
```

Podstaw rzeczywiste wartości i powtórz --target dla każdej ścieżki. Gdy host nie udostępnia ID, użyj jawnie --host-conversation-unavailable. Po PASS output zawiera template beginInput; uzupełnij pełny rzeczywisty request, zachowaj oryginalne ID/środowisko/gates i zapisz w ignored lokalnym miejscu. W apps/pmos użyj npm run pmos:begin -- --input /absolute/input.json. Następnie powtórz bridge preflight z tymi samymi danymi oraz --require-begin. Dopiero PASS zezwala na mutację. Brak --ci/--offline/--skip-runtime/--allow-dirty w moście jest świadomy; wyjątki techniczne mają własną kontrolowaną ścieżkę kanonu, nie bypass tego selektora.

Most jedynie wybiera istniejący profil i deleguje pełny governance-preflight. Nie pisze bezpośrednio do DB/PHR, nie wdraża, nie tworzy runtime lub drugiego lifecycle. Wyświetlone porty pochodzą z rejestru. Do lokalnego widoku PMOS po bramkach: z apps/pmos załaduj własny .env.local i uruchom Next na wskazanym PMOSporcie, np. node_modules/.bin/dotenv -e .env.local -- node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3203. PrivateRenderArchitecturePMOS nie ma publicznego URL.

## Krótki prompt mostu do pracy architektonicznej

> Pracujesz nad ARCHITECTURE w profitia/SG-dev, authority main, workspace SG-dev Architecture, TARGET_ENVIRONMENT development. Użyj repozytoryjnego AGENTS.md, aktualnego manifestu i pełnego Canon CORE/ARCHITECTURE. Przed mutacją sprawdź Git/main/istniejącą pracę, dokładne targety, pełny preflight, canonical pmos:begin i require-begin z rzeczywistym hostConversationId. Scope musi być kanoniczny. Korzystaj wyłącznie z własnej konfiguracji/PMOS/context/lock/PHR. Nie zmieniaj bezpośrednio produktówSG2/SRM; ich przyjęcie jest osobnym zadaniem właściwego projektu z referencją PR/SHA. Chroniony runtime ma ograniczone role własnych nowych baz. Zakończ canonical pmos:save i niezależną weryfikacją PMOS/remotePHR. Nie uruchamiaj E0–E4, Staging/Production, billing/domen lub nowych uprawnień poza odrębnie autoryzowanym zakresem. Most jest selektorem; nie zastępuje tych zasad.

SG2/SRM używają tych samych poleceń z własnym --project/workspace. Nadwzorowanie tej samej wspólnej ścieżki/kontraktu wymaga kontrolowanej integracji i świeżego main, nie blokady całego biznesowego developmentu.

## Rezerwacja kontekstu SDK dla Karty i taska

Po pozytywnym preflight most zwraca logiczne identyfikatory SDK. Dla tworzonej Karty podaj jej istniejący identyfikator inicjatywy przez `--initiative-id`. Jeżeli plik Karty już istnieje, most odczytuje identyfikator z metryki. Gdy task pracuje poza ścieżką Karty, wskaż jej repozytoryjną ścieżkę przez `--sdk-card`. Identyfikator taska pozostaje stabilny przy powiązaniu z Kartą. Zadania dokumentacyjne i audytowe nie rezerwują taska SDK.

PMOS zapisuje identyfikator rezerwacji przy zwykłym `pmos:begin`. Odczyt kwalifikującej się starszej rejestracji odtwarza tę samą tożsamość z istniejącego taska. Zmiana tekstu Karty nie zmienia rezerwacji inicjatywy. Fizyczna kompozycja może powstać po ustaleniu dokładnej rewizji kandydata.

Po przyjęciu mechanizmu przez Governance odrębny przebieg na `main` odtwarza dane SDK z fizycznych obiektów Git. Uruchom go dla wewnętrznego PR, oczekiwanego SHA i ważnego rekordu Source Admission. Przy odczycie scalonego PR użyj dokładnego pierwotnego SHA rekordu, obecnego w historii przyjętego merge.

```bash
gh workflow run platform-contracts-ci.yml --repo profitia/SG-dev --ref main \
  -f mode=validate-task-sdk-snapshot -f candidate_pr=NUMER_PR -f expected_sha=PELNY_SHA \
  -f source_admission_id=ID_REKORDU
```

Weryfikacja w drugiej instancji runnera odtwarza tę samą kompozycję z zatwierdzonych obiektów i sprawdza aktualny zakres dopuszczenia. Wynik `QUALIFIED_TASK_SDK_INPUTS_ONLY` wiąże integralność danych z zamrożoną podstawą i dokładnym kandydatem. Wynik `HISTORICAL_TASK_SDK_COMPARISON` służy wyłącznie porównaniu zamrożonego źródła już przyjętego przez właściwą ścieżkę. Kwalifikacja produktu, integracja i release zachowują własne kontrole. Wspólny SDK Core oraz jego zmiany podlegają dotychczasowym regułom.

## Autonomia w mandacie i wznowienie

Przy wznowieniu odczytaj Kartę, aktywny mandat, aktualne wejścia i ostatni checkpoint zadania. Zachowaj pierwotny limit, termin i rejestrację PMOS. Sprawdź wymagane kontrole tylko w zakresie rzeczywistej zmiany. Wybór metody, standardowy preflight, operacje Git, odwracalne korekty, kwalifikacja oraz integracja i wydanie objęte ważnym mandatem należą do uprawnionego wykonawcy. Stosuj [klasy decyzji Full Autopilot](../../docs/agent-instructions/full-autopilot-v2.md#3-trzy-klasy-decyzji--podejmuj-je-właściwie) i [reguły mandatu oraz zaufanego Source](../v3.0-profitia-agent-execution-canon.md#101-mandat-i-ponowne-używanie-zgód).

Przed eskalacją ustal konkretny warunek, uprawnionego decydenta i dostępność istniejącej delegacji, niezależnej kwalifikacji lub recovery. Odśwież bajtowo identyczny transport samodzielnie, jeśli aktualna reguła oraz wiązania danej decyzji na to pozwalają. Kwalifikacja techniczna i decyzja wymagają odrębnego potwierdzenia tam, gdzie przewiduje to reguła zaufania. Zapisz podstawę, właściwe dowody i pierwszą niewykonaną operację obok istniejącego checkpointu PMOS. W Kartach z BR-09 odnotuj rodzaj rzeczywistej interwencji i przyczynę możliwej do uniknięcia eskalacji. Wyłącz z oczekiwania niezależne zadania.

Ustal stosowalność ścieżki Source na podstawie rzeczywistego wpływu i aktywnych reguł. Narzędzie odczytowe i działający kontroler zaufania mogą mieć wspólny katalog. Wybierz kwalifikację wynikającą z użycia kodu, rejestru własności i aktualnych kanonów. Odmowę zapisz z zakresem operacji, dla której wystąpiła. Gdy obowiązują szczególne dopuszczenia, wykonuj je właściwym mechanizmem niezależnej kwalifikacji.

Przed ponownym uruchomieniem kontrolowanego SG2 odczytaj identyfikator oryginalnego runu z checkpointu zadania oraz bieżący stan workflow na `main`. Ręczny dispatch z kandydatem w wejściu może mieć HEAD workflow równy `main`, bez powiązania z listą checków commita PR. Jeżeli aktywny przebieg może dotyczyć tego samego kandydata, rozstrzygnij jego zakres w istniejącym śladzie wykonania i poczekaj na oryginalny dowód. Weryfikuj go natywnie dla dokładnej kompozycji. W tym czasie koordynuj pozostałe niezależne zadania.

## Źródła, zależności i powrót

Po każdej zmianie main sprawdź status/branch/HEAD i zachowaj cudzą pracę. Nie resetuj dirty checkout. Pracuj w osobnej gałęzi task; uzgodnij main przed merge/closeout. Każdy release ma własny zaakceptowany source SHA. Merge tooling nie wdraża SG2/SRM produktów.

Lokalna zależność file może być zainstalowaną kopią: po zmianie packages/srm-xray odśwież SRM npm ci --install-links z obecnego lockfile. Nie polegaj na samym version label. Installer development-workspace install --project SRM --root /absolute/srm --product używa tej opcji. SG2 instalacja wymaga własnego autoryzowanego dostępu do prywatnych pakietów; zakończony jednorazowy odczyt NPM_TOKEN nie jest zgodą na przyszłe ponowne odczyty. Nigdy nie zapisuj go w Canon/PMOS/PHR.

Build może wygenerować tracked outputs (SG2market-client lub SRMnext-env). Rozpoznaj istniejące zmiany przed build; zachowaj output i uzgodnij wyłącznie własne artefakty. Nie usuwaj pracy innego zadania. PHR retry zachowuje pending/recovery na niepowodzenie; wracaj przez kanoniczną ścieżkę, bez force-push i bez zmiany completed historii.

Codespaces/devcontainers są przygotowanymi receptami, nie potwierdzonym chmurowym wykonaniem. Pełne role/tenancy/auth/billing produktu i pełne userE2E pozostają poza odbioremE0-A. Konfiguracja runtime różni się od szerszego dostępu administracyjnego właściciela/agentów.
