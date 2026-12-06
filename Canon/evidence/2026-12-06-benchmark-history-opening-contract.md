# DEC-B — native HUMAN Benchmark opening producer source

Status: **QUALIFIED SOURCE PROPOSAL / GSL ADOPTION PENDING / NO RUNTIME ACTIVATION**.

Owner directive was independently read as an original user message in `Act. BSDC 1.3 Benchmark Finder 1`: thread `01a241f5-aec6-7281-905b-c907ec6a63f2`, turn `01a24c9e-b348-7362-a62d-b6a645e240af`, message `01a24c9e-b3a3-7532-9f37-4add2679b490`. It authorizes preparation, implementation and qualification of the missing producer contract and cooperation with GSL/SG Runtime. It does not transfer protected operational approvals or create a GitHub approval.

Authority base: `profitia/SG-dev/main` at `db5f7233a8ed332834f6744f4cc1dff1515036a6`. Project ARCHITECTURE, Development. Task `ARCH-DEC-B-BENCHMARK-OPENING-CONTRACT-20261206`, registration `cmxc6mh5v0000cd18wxsaslw8`; source implementation checkpoint `d1cae3252de2e76bcf09a0048dc842f8198ad6e3`, tree `3a507a759cec0173a90da9bb1add97db5488f96a`. This checkpoint pins the nine code/type/test files; the final proposal additionally contains this evidence and the two normative documents.

## Exact source contract

| Item | Proposed source value |
|---|---|
| Contract | `profitia.benchmark-history-opening@1.0.0` |
| Operation / matrix row | `benchmark.history.open` / AM-48 |
| Native Root | `profitia.operation-context@1.0.0`, implementation `1.0.0-candidate.26` |
| Native host | `profitia.private-operation-host@1.17.0` |
| Explicit adoption | `benchmarkOpening: {contractVersion: '1.0.0'}` |
| Feature / product | `benchmark` / `SPENDGURU` |
| Local effect | `WRITE` of the SG Runtime-owned cycle receipt, no external acquisition |
| Resource | `benchmark_history_opening`, `OPERATION_AUDIT`, current org and HUMAN owners |
| Resource ID | `benchmark-opening:<finder_UUIDv4>` |
| Resource version / projection | `benchmark-opening-intent-v1` / `benchmark-opening-receipt-v1` |
| Input | Exact `{openingId, seriesId, range}` matching the original POST JSON |
| Output | Exact `{actorId, organisationId, seriesId, openingId, runId}`; server UUIDv4 runId |

The public helpers/types are exported through the existing `operation-context` entry point; no new package export or dependency is required. The opening module and types are included in the Root source fingerprint. Default Root candidate.16, host1.11 and existing optional contracts retain their behavior. The new operation is absent from the default implemented-operation catalogue and cannot be enabled implicitly.

## Responsibility and boundaries

Architecture Platform supplies the closed Root/native-host adoption and validation. GSL owns formal normative/SDK acceptance. SG Runtime owns durable cycle, idempotency, binding to the Root decision, native receiver and actual same-cycle/version readback. The independent SERVICE Writer retains its existing scoped Source authority and performs provider I/O outside HUMAN.

Current identity, membership, application/environment, module and product are resolved by existing adapters and real SQL scope. For AM-48 only, current Finder module/product entitlement supplies the operation permission without a new business grant; explicit DENY, revocation and expiry still deny. The local operation has no quota, capacity, window or business-expiry policy. Source/Writer UNMETERED remains its own accepted contract.

No provider, request-ledger, dispatch, migration, SQL authority extension or new infrastructure was added. Native publication remains a separate fresh `knowledge.read`; its receipt/version helper validates data lineage only and never creates authority. The native SG Runtime adapter must obtain the actual cycle and confirmed stored version from its own server-side read.

## Qualification

- Root plus new producer unit cases: **215/215 PASS**, zero failures/skips. Includes default-contract preservation, explicit adoption, no new operation grant/quota, GET/prefetch denial, SERVICE rejection, current membership/product/module, explicit DENY, foreign actor/org/resource, original-request mutation, closed payload/receipt, expiry, audit rollback and separate publication identity/version checks.
- PostgreSQL16.14: **5/5 native scenarios PASS** (**6/6 Node tests including the parent**), zero failures/skips. Actual ordinary SQL role, existing Identity adapter with a controlled official-SDK fixture, current access/module SQL and private RLS cycle table. Proves commit without an operation-grant row, no rows outside scope plus denied INSERT, foreign scope/banned account denial, physical OUTCOME failure rollback, module expiry rollback and a fresh publication read that rejects mismatched version/revoked membership. This is isolated producer evidence, not live Clerk or Neon acceptance.
- TypeScript: **PASS** for the existing type fixtures plus the new opening contract fixture.
- Historical first integration FAIL is retained: one test incorrectly expected an exception for an out-of-scope SELECT. RLS correctly filtered to zero rows. The assertion was corrected to require zero rows and denial of INSERT without scope; no security policy or production implementation was weakened.
- Consumer reported an independent four-case smoke with SG Runtime `33043dccb81bb69eaafda08b667442f1fc9b8413`; that is separate controlled-dependency evidence and is not substituted for the native PostgreSQL proof above.

Original command logs, input hashes, Owner readback, begin and full preflights are under `/private/tmp/identity-deca-finder-20261205/decb-opening-implementation-20261206`. PMOS/PHR closeout and exact final source are recorded at handoff after final checks. No full protected CI, Source acceptance or resulting-main qualification is claimed by this local evidence.

## GSL handoff

Review the exact final source/tree/diff, the narrow AM-48 derived-permission exception and additive SDK fingerprints through the applicable protected Source/canonical SDK path. Do not copy #1512, Discovery or older SDK approval. Existing default fingerprints deliberately remain guarded; no test assertion or canonical descriptor is weakened to make an unaccepted SDK appear accepted. No merge, installation, ACL, migration, deployment, #1500, SDK-01 or C03/E3 is authorized by this source proposal.
