# BuildZync `06_workflows/` — AI Agent / Developer Index

**Updated:** 18 November 2026  
**Artifact type:** Five Markdown workflow references for the BuildZync Second Brain separate Git repository. These are requirements/integration design references, **not executable code or a claim of completed development**.

## Folder index

| Folder | Markdown reference | Main source |
|---|---|---|
| `tender_to_agreement/` | [Tender to Agreement](tender_to_agreement/BuildZync_Tender_to_Agreement_Workflows_v1.0.md) | Owner URS `OWN-J01..08`; Contractor `WF-01..04` |
| `active_to_handover/` | [Active Project to Handover](active_to_handover/BuildZync_Active_Project_to_Handover_Workflows_v1.0.md) | Owner `OWN-J09..17`; Contractor `WF-06..15` |
| `admin_governance/` | [Admin Governance](admin_governance/BuildZync_Admin_Governance_Workflows_v1.0.md) | Admin `ADM-JRN-01..08` |
| `ai_integrations/` | [AI Integration: 14 Capabilities](ai_integrations/BuildZync_AI_Integration_Workflows_14_Features_v1.0.md) | Master BRD §10; API v2.4 §7 |
| `cross_app/` | [Cross-App Integration](cross_app/BuildZync_Cross_App_Integration_Workflows_v1.0.md) | Master BRD v2.2 and DFD v1.0 P1..P12 |

## Sources and precedence

1. Master BRD v2.2, role URS v2.2 and corrected Owner/Contractor/Admin UI handover v2.1 are the product workflow sources. Site Supervisor-specific historic URS v2.1 is superseded where Contractor URS v2.2 corrected scope conflicts; Supervisor works within Contractor Angular.
2. API v2.4 has **271 registered operations**, but only **10 key fully typed DTOs**; endpoint anchors appended to workflow documents must **not** be interpreted as implemented or ready DTOs.
3. Database v3.2 has **98 proposed tables**; executable EF Core migrations have not been completed.
4. Admin access excludes private construction finance/data by default; confidential exceptions are an OPEN security policy. Google Sign-in mandatory in Owner/Contractor; Admin uses privileged credentials + MFA.
5. Contractor-created private project owner-link and Site Engineer privileges remain **FEATURE-GATED** pending secure approved workflows. AI-12/13/14 require signed-off UX/permissions prior to activation.
6. Existing financial rule: LKR minor units for v3.2 design; exact tax/rounding policy requires sign-off. BuildZync only records **external** bank payments.

## Agent handling rules

- Read the workflow reference plus the source URS, relevant API register and actual code before changing application behaviour.
- Do not treat a proposed workflow status string as an implemented enum. Confirm it with the approved Database/API contract and current C# code.
- Never invent unauthorised routes, developer approvals, private file grants or missing typed DTOs.
- Attach PR/commit/test evidence in the corresponding `Dev_log/DevX/devwork.md` and `workHistory.md`, but verify actual merged code/tests before claiming `DONE`.
- Second Brain is documentation/coordination. Production source remains in the four app repositories.
