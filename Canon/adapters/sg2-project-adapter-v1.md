# SG2 Project Adapter v1

> **SG-dev Development:** use ordinary protected GitHub PRs and the current `AGENTS.md` source scope. Profile identity, actual module boundaries and environment-specific data/service permissions remain intact. PMOS/PHR continuity (and MEMOROS where enabled) is not an authorization or dependency for source development.

Status: ACTIVE_ADAPTER

Use project key `SG2`. Canonical repository: `profitia/SG-dev`; authority branch: `main`; workspace profile: `SG-dev`; routing registry: `Canon/registries/current-architecture-baseline-v1.json`.

PMOS, MEMOROS, and PHR are required according to `Canon/registries/profitia-projects-v1.json` only for SG2 tasks with `TARGET_ENVIRONMENT = development`. SG2 binds the complete continuity control plane to `development`. The PMOS runtime, PMOS database, PMOS credentials, PMOS write path, task history, and closeout lifecycle must not be duplicated into, redirected to, or created for Staging or Production. Database identity must match the registered SG2 PMOS Neon project, database, and endpoint. This adapter adds no lifecycle rules beyond the registered SG2 environment binding.

Short selector wrapper: `Pracujesz nad SG2 w repozytorium GitHub profitia/SG-dev. Użyj repozytoryjnego AGENTS.md, aktywnego manifestu, profilu SG2 oraz natywnych kontroli GitHub w Development. Nie używaj lokalnej nazwy folderu jako źródła authority.`

Shared Development execution inherits `Canon/runbooks/cloud-development-execution-v1.md` through CORE and selects the SG2 adapter in `development-execution-profiles-v1.json`. This adds no resource, credential, environment or continuity authority. Existing task registrations and exact decisions remain intact.
