# BuildZync — Git, Shared Files, Handoffs & Developer Log Rules

**Rule ID:** `BZ-RULE-GIT-001` · **Version:** 1.0 · **Applies to:** 7 developers + all coding agents.  
**Intended layout:** one Second Brain documentation repository and four separate application source repositories.

## 1. Five-repository workspace

```text
buildzync-workspace/
├── buildzync-second-brain/      # docs/contracts/rules/workflows/Dev_log
├── buildzync-backend-dotnet/    # Dev1 + Dev2
├── buildzync-web-contractor/   # Dev3 + Dev4 (includes Supervisor)
├── buildzync-web-admin/        # Dev7
└── buildzync-mobile-flutter/   # Dev5 + Dev6
```

A commit to **Second Brain does not pull or merge code** in the four application repos. Record each changed code repo, PR and commit SHA in handoffs/logs. Do not place running application source code, `.env`, payment proofs or personal secrets inside Second Brain.

## 2. Branch + PR policy

1. Pull latest protected integration branch for the **specific application repository** and the relevant Second Brain documents. Verify clean working tree and dependencies.
2. Use one short-lived, task-scoped feature branch per logical slice (e.g. `feature/m5-report-publication`); no independent competing copies of root config.
3. Review contract/readiness: URS IDs, DTO revision, role/state requirements, own files/shared files, test fixture and migration impact.
4. Implement a narrowly scoped change and tests. Run formatter/linter/static analysis, unit/widget/component test; run DB/API integration where available.
5. Open PR with affected modules and contracts, acceptance/test results, security notes, and receiver/reviewer. Protected main: **no direct pushes**; require CI and review.
6. After merge, receiver pulls **application repo** latest, acknowledges actual commit, runs consumer/targeted regression, then marks integration/acceptance evidence in their own log.
7. Separately commit the Dev-owned log changes and dependency handoff records in **Second Brain**. Never equate “log updated” with “code merged” or “tests passed”.

Branch names and exact integration branch (`main` vs `develop`) should be fixed as a repo policy in M0; do **not** assume a `develop` branch exists.

## 3. Primary shared-file owners / review gates

| Repository | Shared/hotspot files or areas | Primary coordinator | Other contributor action |
|---|---|---|---|
| Backend | `.sln`, `Program.cs`, composition/DI, shared Auth/IDs, shared OpenAPI conventions | Dev1 | Dev2 creates feature-local modules; shared PR gets Dev1 review |
| Backend | `DbContext`, EF configs registry, migration snapshot, `Migrations/`, seed/extension config | **Dev1 only merges migrations** | Dev2 proposes entity/configuration changes; Dev1 generates migration |
| Contractor Angular | `app.routes.ts`, `app.config.ts`, HTTP/auth core, global theme/tokens, dependency lockfile | Dev3 | Dev4 exports child routes, requests shared changes via PR |
| Owner Flutter | root router, app shell, providers/DI, ThemeData, `pubspec.*` | Dev5 | Dev6 exports feature routes/providers, requests shared changes |
| Admin Angular | root router, DI, Admin Auth, styling tokens, package lockfile | Dev7 | Dev2/Dev1 send API/Auth contracts, not direct unrelated frontend edits |
| Second Brain | BRD/URS canonical copies, contracts, cross-role rule changes, decisions | source/contract reviewer relevant to module | scoped PR with references; avoid simultaneous edit to same canonical file |

**One owner/merger is a coordination rule, not a restriction preventing code review or feature-owned types.** Do not use blanket repository write locks: parallel feature folders are the default.

## 4. Auth-independent parallel work: minimum handoff

- Dev1 → Dev2: backend solution compiles, canonical User/Org/Project/status/money primitives, DbContext/initial migration plan, synthetic `ACTIVE`/principal test interfaces; full Google OIDC NOT required to begin independent domain tests.
- Dev3 → Dev4: Angular bootstrap PR, shell/routes, HTTP/error adapters, SCSS tokens, typed mock `ACTIVE` API models, role-aware route interface. Dev4 begins feature-local code after this **specific** merge.
- Dev5 → Dev6: Flutter bootstrap PR, Riverpod/GoRouter/Dio pattern, ThemeData tokens, feature extension points, synthetic Owner `ACTIVE` fixture. Dev6 begins child-feature work after this **specific** merge.
- Dev1 → Dev7: Admin credential/MFA typed Auth API contract; Dev2 → Dev7: verification/registry/settings versioned governance DTOs.
- Dev1 → Dev2/4/6: real exact-version Project ACTIVE event/fixture replaces synthetic data only for authenticated integration. Dev2 → Dev4/6: secure Active APIs and role-filtered publication projections.

No team waits for full M0 or full M1 if its own small foundation/fixture dependency has merged. A **real Auth gate** remains mandatory for integration/acceptance.

## 5. Second Brain `Dev_log/` conventions

```text
Dev_log/
├── Dev1/{devwork.md,workHistory.md}
├── Dev2/{devwork.md,workHistory.md}
├── Dev3/{devwork.md,workHistory.md}
├── Dev4/{devwork.md,workHistory.md}
├── Dev5/{devwork.md,workHistory.md}
├── Dev6/{devwork.md,workHistory.md}
└── Dev7/{devwork.md,workHistory.md}
```

**`devwork.md` — current state (edit/replace per task):** task ID, milestone, current status (`PLANNED`, `CONTRACT_READY`, `MOCKED`, `UNIT_VERIFIED`, `API_READY`, `INTEGRATED`, `ACCEPTED`, `BLOCKED`), repository, branch/last commit, owned files, shared-file intent, dependencies, tests actually run, next action, handoff links and open decisions.

**`workHistory.md` — append-only completion history:** date/time UTC, feature ID, PR URL + merged commit SHA, affected API/DTO/schema revision, unit/widget/API/regression test **actual results**, reviewers, receiver acknowledgment, known regressions and any later correction reference. No credential, personal data or pretend “PASS”.

**Minimal entry (adapt as needed):**

```markdown
### M5-04 — PM publication flow
- Dev: Dev4 | Repo: buildzync-web-contractor | Branch: feature/m5-publish
- Contract: API/PUBLISH-v3 (status: CONTRACT_READY) | Fixture: active-project-v2
- Code PR: <real URL when created> | Merge SHA: NOT_MERGED
- Tests: Angular component PASS (command + run); live API NOT_RUN
- Dependency: Dev2 publication API; Dev6 Owner projection
- Status: UNIT_VERIFIED | Next: replace mock adapter when API_READY
```

Never fabricate PR links, SHAs, or test commands; the sample fields above are examples, not completed evidence.

## 6. Cross-developer handoffs

Every producer/consumer change uses a **handoff record**, ideally in `08_team_coordination/handoffs/`:

```text
Handoff ID / producer Dev / receiver Dev(s):
Task / milestone / repository / branch / merged PR / commit SHA:
Changed contract, method/path, DTO version or shared files:
DB migration ID (if any), applied to test DB? (evidence):
Security/project role/status impacts and test fixture:
Required consumer action + earliest safe integration gate:
CI/unit/contract/security test status with evidence:
Receiver ACK + consumer PR / regression outcome:
Unresolved policy decisions:
```

A shared contract modification needs **producer test + consumer test** before integration Done; receiving developer verifies real code rather than trusting log text. Second Brain logs may lag behind live app merges; if mismatched, log discrepancy and inspect source.

## 7. Merge conflict / rebase / schema safety

- Assign one coordinator for shared hotspots, but make small feature PRs in parallel. No force push to shared protected branches; no hidden migration rewrite.
- EF Core: Dev2 adds feature-owned configurations; Dev1 reviews and publishes one ordered migration; run migration-from-zero, upgrade path, FK/index, old-data preservation and version smoke checks.
- Breaking API changes require consumer ACK/revision or compatible transition window; never silently rename JSON fields and call it an internal refactor.
- Prefer atomic commits for each feature and test scope; review upstream changes before rebasing/cherry-picking; re-run tests post-merge.
- Never use mass formatting, generated file churn or destructive reset to “resolve conflicts” without approval and data impact review.

## 8. Milestone and QA interpretation

- **M0**: foundation readiness; **M1/M4/M7** parallel; then **M2/M5/M7**, **M3/M6/M7** overlap; **M8** final acceptance. These are not promises of calendar duration.
- A feature can be `UNIT_VERIFIED` while producer endpoint is `API_READY` or missing; only real UI→API→DB + positive/negative security evidence is `INTEGRATED`. `ACCEPTED` additionally requires applicable cross-role/regression approval.
- Keep separate QA evidence for (a) Tender→ACTIVE, (b) Supervisor→PM Publish→Owner, (c) Finance/variations, (d) Admin governance, (e) Handover. Never make tender acceptance depend on unrelated Active/Admin UI completion.

**Related:** [`../global/global_rules.md`](../global/global_rules.md), [`../ai_agent/ai_agent_rules.md`](../ai_agent/ai_agent_rules.md), [`../../03_contracts/README.md`](../../03_contracts/README.md).
