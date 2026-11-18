# BuildZync — Global Engineering & Product Safety Rules

**Rule ID:** `BZ-RULE-GLOBAL-001` · **Version:** 1.0 · **Applies:** Dev1–Dev7, all app repositories, AI agents.  
**Maturity:** Team policy aligned to source product design; unresolved decisions remain `OPEN_POLICY`.

## 1. Product footprint — never expand silently

- Exactly **3 user-facing applications**: Owner Flutter (Android/iOS), Contractor Angular (Contractor PM **and assigned Site Supervisor**), separate Admin Angular. One C# ASP.NET Core backend, PostgreSQL, private files, optional .NET Worker.
- Recognized authority categories: Owner, Contractor PM, assigned Site Supervisor, Platform Admin. A worker or supplier **does not get an account/portal**. Site Engineer has no unrestricted permissions and stays `FEATURE_GATED`.
- Keep one canonical `projectId` throughout Draft, Tender, ACTIVE, Execution, Handover and Completion. One company/contractor ownership and project membership check per protected operation.
- Do not add public tender marketplace, contractor-created project linking, separate Snag List, in-app money transfer or AI auto-approval through inferred requirements. Contractor-created private-project Owner linking is `FEATURE_GATED` until complete Owner acceptance/security journey is signed off.
- Direct RFQ to **exactly 1 firm**; competitive private tender to **2–3 firms**. Invitation accepted is not quote submitted; quote selected is not project ACTIVE.

## 2. Required business state and authority invariants

| Boundary | Mandatory behavior | Do not do |
|---|---|---|
| Agreement | Owner and authorized PM confirm **the same immutable agreement version**; backend atomically activates exactly once | activate on one signature, invite acceptance or selected bid |
| Daily evidence | Assigned Supervisor submits; PM may return/review; **PM explicitly publishes an exact revision** for Owner | expose draft/reviewed records to Owner |
| Quality | Owner accepts/flags a **task-linked** issue; corrective work → republish → reinspect; milestone sign-off separate | replace with standalone snag list or conflate physical % and accepted % |
| Procurement | PM orders/approves purchases; **assigned Supervisor** attests physical goods receipt/GRN | allow PM to impersonate physical attestation |
| Payments | Track claims, Owner proof of **external** bank transfer, PM confirmation of actual receipt and allocations | call evidence a settled transfer or execute payments |
| Variations | Only authorized exact-version Owner decision may apply approved baseline delta **once** | AI auto-award, invisible change or duplicate adjustment |
| Admin | Governance, verification, metadata-only project registry with audit | access PM commercial rates, chats, private files/bank proofs, Company Vault by default |
| AI | Advisory predictions/drafts with provenance, role filters, human checks | autonomous contract signing, payment, acceptance, publishing or cross-firm retrieval |

Policy details such as agreement evidence, deadlines, some finance thresholds, admin metadata allowlist, retention and conditional AI consent are unresolved: **do not implement a guessed rule**.

## 3. Source of truth and traceability

1. Read the latest approved scope in Master BRD v2.2 and matching Owner/Contractor/Admin URS v2.2, with Supervisor URS v2.1 where consistent.
2. Use corrected UI/UX handovers for approved look/feel and interactions, not as proof of backend behavior.
3. Use the v1.0 architecture designs for intended layering. Use `03_contracts/` for integration boundaries and `06_workflows/` for transitions.
4. API v2.4: **271 method/path entries**, only **10 full typed DTO flows**. Do not invent route/payload fields; freeze consumed endpoint schemas per feature.
5. Database v3.2: **98 proposed tables**; Dev1 must prove actual EF migrations and deployed constraints, not simply cite a design count.
6. The signed-off business rule prevails over mocks and old prototypes. For source conflict: capture both citations and request a decision before irreversible code.
7. Every implementation task retains a requirement/use-case reference, owner, API/DTO status, migration impact, unit and integration tests, PR/commit and OPEN items.

## 4. Cross-repository and developer boundaries

| Developer | Feature ownership | Shared-file policy |
|---|---|---|
| Dev1 | Database/EF migrations; identity, OIDC/Admin MFA; pre-active backend and related AI | exclusive migration coordinator; shared backend root owner |
| Dev2 | Active/Execution/Handover backend; Admin business APIs and related AI | proposes EF mappings; Dev1 generates migration |
| Dev3 | Contractor Angular bootstrap, shell, Auth/Pre-active | root router/theme owner, Dev4 child-route handoffs |
| Dev4 | Contractor PM Active + Supervisor restricted views | feature-local routes/components, avoid root-file conflicts |
| Dev5 | Owner Flutter bootstrap, shell, Auth/Pre-active | root router/theme owner, Dev6 child-route handoffs |
| Dev6 | Owner Flutter Active/Finance/Inspection/Handover | feature-local modules and mock providers |
| Dev7 | standalone Admin Angular app | sole Admin frontend integration coordinator |

**No cross-repo source duplication:** Second Brain stores docs/contracts/logs and references; app code and test results live in their app repositories. Cross-repo API or status change requires producer and consumer review.

## 5. Security, privacy and data rules

- Backend authorizes **every request** by authenticated identity, account state, organisation membership, project membership/assignment, action permission, record version and project workflow state. Angular guards and Flutter route redirects are UX only.
- Google OIDC sign-in/up is a mandatory **real** Owner/Contractor UI option, validated server-side (`issuer` + `subject`, audience, state/nonce, expiry). No email-based automatic identity merge.
- Admin: independent privileged credentials + **server-verified MFA**; Admin is not a Google social-login client. Supervisor: invited/assigned restricted user, not self-granted site access.
- Secrets, signing keys, payment proofs, private personal info and raw production data never go in Git, logs, fixtures or screenshots.
- Private objects/file grants are actor/resource/revision scoped; never place public permanent URLs in clients.
- Company AI Vault retrieval requires organisation-specific authorization and retrieval filtering; prompt contents and embeddings are not global-readable.
- Monetary representation is a **proposed** signed 64-bit minor-unit LKR contract with decimal string at JSON boundary. Legacy whole-LKR representation and tax/rounding/partial-payment policies require validation/sign-off; forbid floats for persisted money.

## 6. Definition of Done and testing rule

Each feature has **five gates**:

1. **CONTRACT_READY** — source rule, role, status, exact DTO, fixture and negative case agreed.
2. **UNIT_VERIFIED** — domain / unit / widget / component tests pass; defects fixed.
3. **API_READY** — backend endpoint & database migration actually exist, contract tests pass where relevant.
4. **INTEGRATED** — real app → API → DB succeeds under real auth + appropriate project state; wrong roles/tenants and stale versions fail.
5. **ACCEPTED** — positive + negative + regression + applicable accessibility/security/AI checks and evidence recorded.

Mocks and synthetic `ACTIVE` projects may satisfy initial gates only in dev/test; no protected feature accepted on a fake session. Preserve test command, run outcome and commit ID. If not executed write `NOT_RUN`, not `PASS`.

## 7. Milestones are parallel integration checkpoints

- **M0:** foundational DB, codebases, contracts, fixtures; **all seven** work on safe tasks. Dev2/4/6 start when **their relevant foundation** merges, not when all Auth completes.
- **M1/M4/M7 concurrently**, then **M2/M5/M7**, then **M3/M6/M7** with overlap. This is a dependency guide, **not fixed dates or sequential waterfall**.
- Complete business acceptance only after live M1 auth (when relevant), exact M3 agreement activation, PM publication and other domain prerequisites; independent unit tests run much earlier.
- Handover coding can overlap execution modules; **M8** is full cross-app release acceptance, not the first test phase.
- AI 01–14 are accounted for in the milestone plan; AI 12–14 are `FEATURE_GATED` pending UI, permissions, thresholds and privacy approval.

## 8. Escalate / stop conditions

Stop the unsafe action, document the missing decision and continue only independent safe work when: no approved DTO or permission rule; migration conflicting with another branch; a proposed feature reveals other companies' private records; legal confirmation/finance thresholds are assumed; AI output directly commits commercial/legal outcomes; a UI mock is about to be labelled delivered; a production test bypass is proposed.

**Related:** [`../backend/backend_rules.md`](../backend/backend_rules.md), [`../git_workflow/git_workflow_rules.md`](../git_workflow/git_workflow_rules.md), [`../ai_agent/ai_agent_rules.md`](../ai_agent/ai_agent_rules.md), [`../../03_contracts/README.md`](../../03_contracts/README.md).
