# Price Change Index — Karta Projektu BSDC

| Pole | Wartość |
| --- | --- |
| Inicjatywa | SG2-PRICE-CHANGE-INDEX |
| Profil / właściciel biznesowy | SG2 / SG2 Product Governance |
| Authority | `profitia/SG-dev`, `main` |
| Wersja / aktualizacja | v0.1 · 01.12.2026 |
| Status | Formalizacja potwierdzonego zakresu PCI i pilota Development. Wcześniejsze decyzje o rozwoju i dostępie pozostają wiążące. |
| Karta | `Canon/proposals/bsdc/SG2/BSDC-20261201-SG2-PRICE-CHANGE-INDEX.md` |

## Cel, odbiorcy i granice

Kupujący zaczyna od zweryfikowanego benchmarku w Finderze, uzupełnia strukturę kategorii, rzeczywistą datę i cenę zakupu, a następnie otrzymuje wyjaśniony wynik dla kwalifikowanych danych. Przy ścisłym odniesieniu może uzyskać modelowaną cenę, a przy wcześniejszym odniesieniu wyłącznie indeks rynku. Zastosowanie, metoda, waluty, jednostki i luki w danych pozostają widoczne. Daną wejściową pozostaje rzeczywista data zakupu, a historia i wagi zachowują oryginalne znaczenie.

Zakres formalizacji obejmuje istniejący konsument PCI, utrzymanie dedykowanego Codespace i prywatnego Preview, odczyt dopuszczonych źródeł oraz odwracalne próby Development w mandacie C03/E7. Przyszłe decyzje produktowe zachowują tę Kartę. Metodologia, API, model danych, uprawnienia, udostępnianie i kontrakty pozostają w istniejących kanonach. Historyczna symulacja PCI i zintegrowany produkt mają odrębne ścieżki oraz dowody.

[Aktywny kanon PCI](../../../v1.0-pci-smart-preparation-and-reference-methodology-business-and-architecture-canon.md) · [Kanon BQL](../../../v1.0-benchmark-qualification-layer-business-and-architecture-canon.md) · [Kontrakt zintegrowanego procesu](../../../../apps/sg-runtime/docs/integrated-buyer-journey-contract.md) · [Historyczny host demonstracyjny](../../../../apps/sg2-price-change-index-demo/README.md).

## Architektura i wykonanie

```text
apps/sg-runtime/components/price-change-index/    konsument produktowy SG Runtime
apps/sg-runtime/lib/cost-analysis/                przygotowanie i walidacja źródeł PCI
packages/sg2-price-change-index-ui/               UI współdzielone przez właściwy host i demonstrację
apps/sg2-price-change-index-demo/                  odrębna demonstracja historyczna
Canon/proposals/bsdc/SG2/                         jedna Karta dla tej funkcjonalności
```

SG Runtime odpowiada za sesję aplikacji, granice organizacji, obsługę odmów i publikację właściwego hosta. Platforma dostarcza kanoniczną historię i transport Source Hub z własnymi uprawnieniami. PCI zachowuje identyfikatory źródeł, odmowy integralności i operatorów samej usługi. Lokalny scenariusz pilota wykorzystuje osobny prywatny port i tożsamość komponentu. Kanoniczny zapis konsekwencji wykonania należy do aktualnego profilu, bez udostępniania poświadczeń.

**Rzeczywisty baseline.** C05 udokumentował PCI w dedykowanym `sg2-pci-c01-q7wwrj556rrrfxwg7`, prywatny Preview 3672, rewizja `71868a389cb3e0d6465328a2a6e34ce0105ec618`. Oryginalny zapis potwierdza historyczny odczyt Brent ICE, izolowane zachowanie po odwołaniu dostępu i zachowanie wejść. Aktualny odczyt należy każdorazowo potwierdzić w danym kontekście. Produktowe wydanie musi mieć bieżący dowód Source, exact SHA, wskazany zasób, potwierdzony rollback i żywy odbiór. Dwa wcześniejsze profile dostępu pozostają odrębne.

[Instrukcja wznowienia](../../../runbooks/parallel-development-workspaces-v1.md) · [Karta i dowody C05](../ARCHITECTURE/arch-parallel-development-20261129.md) · [Dowód PHR](https://github.com/profitia/project-history-repository/commit/249f3a0f4a6fce3cc78d35c2f00adc02de1a8c41).

## Roadmapa, rejestr i Business DoD

| Zakres / task | Mandat i wykonawca | Odbiór i zapis wykonania |
| --- | --- | --- |
| C01 / PCI-T01 · Karta i własne środowisko | SG2, mandat pilota C03/E7 z 01.12.2026, odczyt i następca istniejącego Codespace tylko gdy konieczne | Trwała Karta, dedykowany prywatny port, dokładna rewizja, świeży odczyt na autoryzowanym kontekście. Status: środowisko istnieje, świeży odczyt pozostaje do odbioru. |
| C01 / PCI-T02 · Odwracalna iteracja PCI | SG2 po PCI-T01, ten sam ograniczony mandat. Tylko potwierdzona potrzeba w istniejącym zakresie | Działająca zmiana na prywatnym Preview, porównanie wyniku bazowego, odmowy poza zakresem, brak zapisu do wspólnych danych. Status: otwarty. |
| C01 / PCI-T03 · Kwalifikacja i odbiór | W ramach aktywnego C03 i obowiązującej ścieżki Source oraz zakresu release Development dla faktycznego kandydata | Powtarzalny dowód funkcjonalny oraz ślad CI i decyzji. Przy zmianie wynikowej: kumulatywny AS-BUILT obok tej Karty, odczyt na main i PMOS/PHR według profilu. Status: otwarty. |

Business DoD jest spełniony, gdy dedykowane prywatne Preview jest użyteczne po ponownym uruchomieniu, odczytuje dopuszczone rzeczywiste dane, a niezależna zmiana może być rozwijana i sprawdzana bez dotykania pracy pozostałych projektów. Odbiór PCI zachowuje rozróżnienie między kwalifikacją danych, indeksem rynku i ceną odniesienia. Każde rzeczywiste wydanie wymaga własnych dowodów exact i odbioru. Wstrzymane lub nieprzyjęte historyczne PR-y zachowują swoje stany, w tym [#780](https://github.com/profitia/SG-dev/pull/780).

## Checklista BSDC v1.2

| Kryterium | Status i ustalenie |
| --- | --- |
| A1 | USTALONE · Kupujący potrzebuje wyjaśnionej zmiany kosztu kategorii. |
| A2 | USTALONE · Użytkownicy zakupowi, w ramach swojej organizacji. Właściciel SG2 Product Governance. |
| A3 | USTALONE · Rezultaty i pomiary określa Business DoD powyżej. |
| A4 | USTALONE · Użyteczna analiza bez zmiany historii, zakres decyzji w aktywnym kanonie. |
| B1 | USTALONE · Istnieją produkt SG Runtime, pakiet, demonstracja, kanon i PHR C05. |
| B2 | USTALONE · Dowód historycznego odczytu i bieżący odbiór są osobno. |
| B3 | USTALONE · Wykorzystanie zalegalizowanego Codespace, transportu SG2 i istniejącego repozytorium. |
| B4 | USTALONE · Utrzymanie istniejącego PCI zamiast drugiej implementacji lub dodatkowej usługi. |
| C1 | USTALONE · Finder, struktura, zakup, kwalifikacja, wynik i odmowy. |
| C2 | USTALONE · Walidacje daty, podstawy, wag i braków danych w kanonie PCI. |
| C3 | USTALONE · Zakres bieżący to istniejące PCI oraz pilot C03 Development. |
| C4 | USTALONE · Produkt i odrębny demonstrator według ich istniejącej dokumentacji. |
| C5 | USTALONE · Kryteria użyteczności Preview i odbioru opisano w Business DoD. |
| D1 | USTALONE · SG2 prowadzi PCI, Platforma utrzymuje źródło, GSL prowadzi governance. |
| D2 | W TRAKCIE · Karta jest w kanonicznym katalogu SG2. Dokładne kontrole źródła każdego przyszłego kandydata pozostają po stronie jego wykonawcy. |
| D3 | USTALONE · Istniejące ścieżki i ich rozdzielenie podano powyżej. |
| D4 | USTALONE · Kanon i kontrakt określają metodologię, dane, provenance i granicę konsumenta. |
| D5 | USTALONE · Sesja i kontekst organizacji są odrębne od kwalifikacji danych i dostępu aplikacji. |
| D6 | W TRAKCIE · Istniejący host, oddzielny port, koszty C03 i rollback konkretnego ewentualnego wydania. |
| E1 | USTALONE · Trzy taski ograniczonego C01. |
| E2 | USTALONE · Karta i środowisko, iteracja i odbiór. |
| E3 | USTALONE · SG2, źródła platformowe oraz istniejące mechanizmy dopuszczenia. |
| E4 | USTALONE · Reprezentatywny test i granice odmów plus exact przy wydaniu. |
| E5 | USTALONE · Reuse działającego Codespace, limit i termin C03, krótka walidacja przed pełnym CI. |
| E6 | USTALONE · Kolejność, DoD, odpowiedzialność, rejestr, continuity oraz kumulatywny AS-BUILT są w tej Karcie. |
| F1 | USTALONE · Mandat Ownera oraz decyzje, dowody i ograniczenia C05 wskazano w Karcie. |
| F2 | USTALONE · Obowiązują kanony PCI, BQL, E1 i bieżący routing. |
| F3 | USTALONE · 01.12.2026 Owner dopuścił formalizację istniejącego PCI i niezależny pilot C03, w dotychczasowych granicach. |
| F4 | USTALONE · PCI-T01–03 i istniejąca ścieżka continuity. Kolejne wyniki aktualizują tę samą Kartę. |

Historyczny zakres pozostaje dostępny z wcześniejszymi odbiorami i identyfikatorami. Każdy kolejny rozwój PCI aktualizuje jeden rejestr oraz jeden kumulatywny AS-BUILT, z zachowaniem historii iteracji.
