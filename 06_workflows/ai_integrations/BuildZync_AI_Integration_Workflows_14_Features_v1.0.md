# BuildZync — AI Integration Workflows (All 14 Capabilities)

> **Second Brain workflow reference v1.0** · 18 November 2026  
> **Sources:** Master BRD v2.2 §10; Owner URS v2.2 §6; Contractor URS v2.2 §6; API v2.4 §7; Database v3.2; Backend Architecture v1.0; corrected Owner/Contractor UI handovers.  
> **Scope:** 11 AI capabilities with designed UI + 3 additional AI capabilities with **feature-gated UI/policy dependencies**.  
> **Implementation:** C# ASP.NET Core AI Gateway, .NET background worker, approved LLM/vision/speech provider adapters, PostgreSQL/pgvector and private object storage. RAG does **not** require custom model training; ML.NET predictive training is optional.

## 1. AI system-wide flow

```mermaid
flowchart TD
  U[Authorised Owner / PM / Supervisor action] --> A[ASP.NET Core Identity & Project Policy]
  A --> B[Input validation / source version / consent]
  B --> C[AI Orchestrator / Job]
  C --> D{Needs retrieval?}
  D -->|Yes| E[Tenant-scoped RAG / PostgreSQL pgvector]
  D -->|No| F[Model provider adapter]
  E --> F
  F --> G[Structured output/schema + safety validation]
  G --> H[Store AI output, sources, model/prompt version, usage]
  H --> I[Preview / human correction]
  I --> J{Authorised human submits?}
  J -->|No| K[Keep draft / discard]
  J -->|Yes| L[Existing domain command with audit]
```

**No direct frontend→AI-provider API calls.** No LLM owns authentication, RBAC, DB mutations, legal sign-off, quotation submission, financial settlement, variation application, milestone acceptance or Owner handover acknowledgement.

## 2. 14-capability inventory and ownership

| # | AI workflow | Primary UI | Primary human reviewer | Design state |
|---|---|---|---|---|
| AI-01 | Contractor Matchmaker | `OWN-SCR-006` | Owner | UI-designed |
| AI-02 | Trilingual Scope Writer | `OWN-SCR-008`, `010` | Owner | UI-designed |
| AI-03 | Budget Sanity Check | `OWN-SCR-008`, `011` | Owner | UI-designed |
| AI-04 | Quotation Comparator | `OWN-SCR-015` | Owner | UI-designed |
| AI-05 | BOQ Risk Detector | `OWN-SCR-016` | Owner | UI-designed |
| AI-06 | Agreement Explainer | `OWN-SCR-017` | Owner | UI-designed |
| AI-07 | Company AI Vault / RAG | `CON-SCR-031` | Contractor PM | UI-designed |
| AI-08 | Personalized BOQ Drafter | `CON-SCR-012` | Contractor PM | UI-designed |
| AI-09 | Trilingual Voice Daily Log | `CON-SCR-030` | Assigned Supervisor | UI-designed |
| AI-10 | Chat Translation/Formalization | `OWN-SCR-030`, `CON-SCR-017`,`030` | Message author | UI-designed |
| AI-11 | Visual Milestone Pre-Check | `OWN-SCR-019`,`020`; `CON-SCR-018` | Owner/PM by authority | UI-designed |
| AI-12 | Silent Scope-Creep Detection + Variation Draft | Chat/daily reports → proposed PM alert | Contractor PM | **FEATURE-GATED** alert/review UX |
| AI-13 | Cost-Overrun Prediction | PM commercial cost controls | Contractor PM | **FEATURE-GATED** forecast UX |
| AI-14 | Schedule-Slippage Prediction | PM planning/milestones | Contractor PM | **FEATURE-GATED** forecast UX |

**Developer workstreams:** Dev1 backend AI around discovery/tendering/BOQ/agreement + Company Vault; Dev2 backend AI around active project/voice/translation/vision/scope change/forecasts. Dev3+Dev5 integrate pre-active AI; Dev4+Dev6 active AI. Dev7 does not gain access to Contractor-private AI content. AI feature ownership by source entity takes precedence if a cross-workstream call needs coordination.

## 3. AI-01 — Contractor Matchmaker

**Input:** Owner/public approved project category, district/location, scope and directory eligibility; Guest preview limited to public data.  
**Flow:** request → filter verified public contractor records → AI ranks/explains suggestions → display eligible firms and evidence → Owner chooses directory/profile/tender action.  
**Output:** Advisory ranked recommendations with grounded public attributes; **not** invitation or award.  
**Deny:** Use another firm's private margins or artificially mark contractor Verified; do not fabricate verified badge/rating.

## 4. AI-02 — Scope Writer (English/Tamil/Sinhala)

**Input:** Owner typed description or approved voice recording, project category, basic dimensions/needs.  
**Flow:** transcribe if needed → generate structured draft scope → show sections/exclusions/uncertainties → Owner edits, approves saving to draft.  
**Output:** Owner-owned editable text; version/source preserved.  
**Deny:** Send automatically to invited firms, convert free speech directly into contract change, claim legal/engineering certification.

## 5. AI-03 — Budget Sanity Check

**Input:** Owner scope, approximate scale, location and indicative target budget; provider/context data as approved.  
**Flow:** validate fields and currency → compute/adapt indicative estimate/range and assumptions → return risks/caveats → Owner decides whether to modify own draft budget.  
**Output:** Non-binding guidance; stable LKR representation consistent with v3.2 minor units.  
**Deny:** Replace Contractor's signed quotation, use undisclosed competitor rates, silently revise contract sum.

## 6. AI-04 — Quotation Comparator

**Input:** Owner-authorised submitted immutable quotation versions for own tender.  
**Flow:** fetch exact quotes → normalize BOQ categories/durations/exclusions → model creates comparison and flags missing elements → display side-by-side evidence → Owner makes explicit selection.  
**Output:** Comparison and source references only; no draft or competitor bid disclosure to Contractor PM.  
**Deny:** Auto-award, edit PM-authored quote or read another Owner's tender.

## 7. AI-05 — BOQ Risk Detector

**Input:** Exact submitted quotation version and authorized line items/unpriced fields.  
**Flow:** detect unpriced/missing/ambiguous elements, exclusions and assumption mismatches → cite BOQ source lines → Owner asks clarification or evaluates manually.  
**Output:** Risk flags and source-linked explanation; no automated disqualification.  
**Deny:** Treat AI confidence as engineering verification or overwrite original quote.

## 8. AI-06 — Agreement Explainer

**Input:** Exact proposed agreement version and Owner-authorised sections.  
**Flow:** secure retrieval → plain-language summary of scope, responsibilities, timing, payment/change clauses and uncertainties → Owner reads and separately confirms/rejects agreement.  
**Output:** Informational explanation, not a digital signature or legal advice.  
**Deny:** AI-confirm agreement, mix old/new versions, silently accept contractual amendment.

## 9. AI-07 — Company AI Pricing & Knowledge Vault (RAG)

**Input:** PM-uploaded own-company documents, pricing history, BOQs, drawings and own scoped query.  
**Ingestion:** authorised private upload → metadata/malware checks → extract text (scanned documents may need OCR) → split into versioned chunks → obtain embeddings → write private vectors and source refs → index with approved dimension.

**Query:** PM identity + organisation authorization → query embedding → **server-side org/permission filter before retrieving** chunks → top relevant sources → LLM answer with citations → validate citations still authorised → PM reviews result.  
**Output:** Grounded draft answer with citation document/version IDs and uncertainty when evidence insufficient.  
**Data boundaries:** Other firms, Owner, Supervisor and Admin cannot retrieve Vault internal rates/margins through this path. Deletion/retention must remove or logically revoke original file/chunks/vectors as applicable.  
**OPEN:** model/embedding provider, dimension and reindex plan, quotas and retention. Database design mentions `company_ai_vaults`, `company_ai_knowledge_docs`, `company_ai_doc_chunks`, `ai_job_runs`.

```mermaid
flowchart LR
  PM[Verified Contractor PM] --> AUTH[Org Auth & Quota]
  AUTH --> Q[Query embeddings]
  Q --> PG[(pgvector scoped by org)]
  PG --> SRC[Authorised chunks and version citations]
  SRC --> LLM[LLM grounded prompt]
  LLM --> V[Output and citation validation]
  V --> PM
```

## 10. AI-08 — Personalized BOQ Drafter

**Input:** Tender scope, authorized drawings, own company rate knowledge and PM-provided quotation assumptions.  
**Flow:** retrieve private Vault chunks and project context → build structured BOQ draft (stage/item/unit/qty/rate/assumptions/missing) → validate arithmetic, LKR units and source references → PM edits → PM separately saves/submits versioned quote.  
**Output:** Draft items; preserve distinction between AI-proposed rates and PM-approved rates.  
**Deny:** Automatically publish quotation, trust unsourced quantities or leak firm margin in Owner responses.

## 11. AI-09 — Trilingual Voice-to-Daily-Log

**Input:** Assigned Supervisor-authorised English/Tamil/Sinhala voice clip and project ID.  
**Flow:** upload to private storage → speech-to-text → detect relevant language/uncertain spans → map into crew/work/material/weather/progress daily-report *draft* → show original transcript/structured values → Supervisor corrects and submits → PM reviews/publishes under usual rules.  
**Output:** `ai_voice_transcripts` and report draft/source version; no automatic Worker salary modification or PM publication.  
**Deny:** Supervisor outside project, hidden voice recording, misrecognized quantity saved without confirmation.

## 12. AI-10 — Chat Translation & Formalization

**Input:** Message author chooses project thread, text or voice draft and desired language/style.  
**Flow:** confirm channel permissions (Owner↔PM vs internal PM↔Supervisor) → preserve original → AI produces translated/formalized *preview* → author edits/explicitly sends → backend stores source and published version according to chat policy.  
**Output:** Message content with language/source trace.  
**Deny:** auto-send, read across internal/private channels, infer variation approval from translated suggestion.

## 13. AI-11 — Visual Milestone Pre-Check

**Input:** Authorized task/milestone photos and stage context; Owner must see **PM-published evidence** only.  
**Flow:** fetch permitted photo versions → check photo clarity, construction-stage context alignment, visible surface/safety observations, readiness advisory → return caveats and citations to permitted images → Owner/PM reviews actual evidence manually.  
**Output:** Advisory observations/score; not certified quality/structural inspection.  
**Deny:** AI accepts Owner task, PM publishes on behalf of human, or claims hidden site photos available to Owner.

## 14. AI-12 — Silent Scope-Creep Detector + Variation Drafter [FEATURE-GATED]

**Input:** Permissioned Owner–PM messages and/or PM-reviewed daily logs; approved opt-in/consent and sensitivity policy.  
**Proposed flow:** detect potential extra-work request → `ai_detection_events` candidate with source references, confidence and false-positive feedback → **PM-only** review → optional draft variation with cost/day impact (private cost basis) → PM manually edits/submits exact formal variation → Owner separately approves/rejects → existing at-most-once baseline rule.  
**Must not:** read hidden channels without authority, automatically raise signed variation, charge Owner, or change tasks/budget.  
**OPEN:** alert UI, confidence thresholds, false-positive workflow, access/consent policy and typed DTO integration. Architecture scope included; production enablement gated.

## 15. AI-13 — Cost-Overrun Prediction [FEATURE-GATED]

**Input:** Contractor PM-only approved cost plan, actuals, verified external receipt allocations, approved variations and completed historical projects (only with lawful tenant scope).  
**Proposed flow:** build snapshot/feature vector → rule-based or validated ML forecast → produce time-stamped risk and uncertainty → PM-only dashboard/alert → feedback/evaluation.  
**Output:** `ai_prediction_snapshots`, model version and audit; never automatically post a claim/contract delta.  
**OPEN:** model training data sufficiency, target variable, budget/risk thresholds, measurement metrics, alert UX, private finance permissions. **ML.NET training is optional**, and no trained model is claimed to exist.

## 16. AI-14 — Schedule-Slippage Prediction [FEATURE-GATED]

**Input:** Versioned milestones, WBS dependencies, real PM-reviewed progress, blocked task records, dates and history.  
**Proposed flow:** evaluate critical path/date risk from current version → forecast delay probability/days and uncertainty → store snapshot with evidence/model version → PM reviews rescheduling actions through normal human workflow.  
**Output:** Advisory forecast; project finish date and agreement milestone baseline remain unchanged unless authorised manual variation/planning actions occur.  
**OPEN:** model/rules, acceptance metrics, impact thresholds, UI alert permissions, owner-facing visibility policy.

## 17. AI persistence and service control matrix

| Component / record | Intended responsibility |
|---|---|
| `ai_job_runs` | AI job lifecycle, error, model/usage and source linkage |
| `ai_generated_outputs` | Draft outputs and structured suggestions; source/version |
| `ai_detection_events` | Possible scope change event and reviewer feedback |
| `ai_prediction_snapshots` | Cost/schedule forecast snapshots and model versions |
| `ai_voice_transcripts` | Speech result and corrected transcription trail |
| `ai_feedback_records` | Human accept/edit/reject, quality feedback |
| `ai_feature_configs` | Feature gating and provider/runtime configuration |
| `company_ai_doc_chunks` | Org-scoped source chunks/vectors; RAG citations |
| `ai_dataset_snapshots`, `ai_training_runs`, `ai_model_versions` | **Optional** ML.NET training/evaluation/model registry, not required by RAG |

**AI job lifecycle:** `Requested → Queued/Running → Completed/Failed` (implementation-level conceptual labels; confirm exact database status definitions), with retries bounded and idempotent; do not mutate signed business records from a job retry.

## 18. Required AI security and validation tests

| ID | Expected result |
|---|---|
| AI-T01 | Owner AI only receives own/public-authorised project, quote and agreement versions. |
| AI-T02 | Company B query cannot retrieve a Company A chunk, citation, rates or embeddings. |
| AI-T03 | Prompt-injection text in uploaded PDF cannot override server policies or execute tools. |
| AI-T04 | Deleted/withdrawn document cannot be cited as active after reindex/revoke. |
| AI-T05 | Malformed/unstructured provider response rejected and safe error returned. |
| AI-T06 | Provider timeout/retry does not post duplicate variation or quote. |
| AI-T07 | Voice transcription requires Supervisor correction/confirmation before submission. |
| AI-T08 | Visual check never sets Owner Accepted or milestone quality state. |
| AI-T09 | Chat translation never auto-sends or crosses chat channel boundaries. |
| AI-T10 | Scope-creep detector cannot auto-approve or post contract adjustments. |
| AI-T11 | Cost/schedule forecasts cannot modify finance ledger or baseline. |
| AI-T12 | AI logs redact secrets/PII and preserve project/organisation correlation. |
| AI-T13 | Model/embedding dimensions match pgvector schema/index. |
| AI-T14 | Unreviewed feature-gated AI UI returns safe disabled state, no hidden unauthorized call. |

## 19. Implementation dependencies and exact scope statement

All **14 features are included in product architecture and development planning**. First 11 have designed user entry points; **AI-12..14 need signed-off UI, human-review and permission behaviour before live production enablement**. This is not a removal of their planned scope. AI model provider, speech/vision services, embedding dimension, data retention, training data governance and quotas are OPEN.

**Documents:** Master BRD v2.2 §10; API v2.4 §7/route register; Database v3.2 schema; Owner/Contractor URS v2.2; Backend architecture v1.0; DFD P11 and P1/P4/P5. Concrete API paths must be checked against API v2.4 endpoint register; missing typed DTOs are not inferred as approved.


---

## Appendix — Exact registered API v2.4 workflow anchors

These **method/path/actor scope** combinations are copied from the current API v2.4 endpoint register. They indicate **registered design contracts only**, not implemented endpoints or fully typed request/response DTOs. The executing team must use the up-to-date OpenAPI/DTO change register and security tests before integration.

| HTTP method | Registered path | Actor scope |
|---|---|---|
| `POST` | `/v1/owner/ai/match-contractors` | `OWNER` |
| `POST` | `/v1/owner/ai/scope-draft` | `OWNER` |
| `POST` | `/v1/owner/ai/budget-sanity` | `OWNER` |
| `POST` | `/v1/owner/projects/{projectId}/ai/compare-quotations` | `OWNER` |
| `POST` | `/v1/owner/quotations/{quotationId}/ai/boq-risks` | `OWNER` |
| `POST` | `/v1/owner/agreements/{agreementId}/ai/explain` | `OWNER` |
| `POST` | `/v1/contractor/company/ai-vault/query` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/company/ai-vault/documents` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/ai-estimator/generate-boq` | `CONTRACTOR_PM` |
| `POST` | `/v1/supervisor/projects/{projectId}/ai/daily-log-transcribe` | `SITE_SUPERVISOR` |
| `POST` | `/v1/projects/{projectId}/chat/threads/{threadId}/ai/translate` | `PROJECT_MEMBER_SCOPED` |
| `POST` | `/v1/owner/projects/{projectId}/milestones/{milestoneId}/ai/visual-precheck` | `OWNER` |
| `POST` | `/v1/contractor/projects/{projectId}/ai/scope-creep/detect` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/ai/cost-overrun/forecast` | `CONTRACTOR_PM` |
| `POST` | `/v1/contractor/projects/{projectId}/ai/schedule-slippage/forecast` | `CONTRACTOR_PM` |
| `GET` | `/v1/ai/jobs/{jobId}` | `AUTHENTICATED_SCOPED` |
| `POST` | `/v1/ai/jobs/{jobId}/feedback` | `AUTHENTICATED_SCOPED` |

