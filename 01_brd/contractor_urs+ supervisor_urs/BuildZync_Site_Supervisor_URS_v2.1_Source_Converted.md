*Field operations, project-scoped access, workforce records, reports, material requests and physical receipts*

**BuildZync \| Architecture-ready source baseline \| Version 2.1 \| 15 November 2026**

Status: Consolidated working baseline for architecture and database design. Items explicitly marked OPEN or CONDITIONAL require stakeholder confirmation before implementation.

# 1. Role and application boundary

Role: Site Supervisor. Application: Restricted workspace inside Main Contractor / Project Manager web application. This specification is governed by Master BRD v2.1. It contains only the currently approved user category; legacy roles and supplier-side portal functions are excluded.

# 2. Responsibilities

- Operates only as a restricted internal Contractor-app user.

- Accesses only projects assigned by Contractor and only permitted functions.

- Records worker register/allocation and attendance; workers have no individual login.

- Submits site progress, daily reports, photos and issues for Contractor review.

- Raises material requests; does not choose supplier, approve purchase or issue PO.

- Records actual physical delivery receipt at site; cannot attest for unreceived goods.

# 3. End-to-end user journeys

## Journey 01 — Invitation activation and secure access

1.  Supervisor receives Contractor invitation by email.

2.  Supervisor opens invitation link and activates account.

3.  Supervisor sets password and completes required profile information.

4.  Contractor assigns the Supervisor to one or more permitted projects and defines permissions.

5.  Supervisor signs in and sees only assigned project workspaces.

## Journey 02 — Assigned project and daily work

6.  Supervisor opens Field Dashboard and assigned project list.

7.  Supervisor selects an assigned project and reviews daily plan, tasks and instructions.

8.  Supervisor updates task progress and records blockers/constraints.

9.  Supervisor communicates issues or clarification needs to Contractor.

## Journey 03 — Workforce and attendance

10. Supervisor opens worker register for assigned project.

11. Supervisor records worker details without creating individual worker login accounts.

12. Supervisor allocates workers to work activities and records attendance/roll call.

13. Supervisor submits daily workforce and progress information to Contractor.

## Journey 04 — Daily report and evidence submission

14. Supervisor creates daily site report.

15. Supervisor records progress, work completed, delays/issues and supporting photos.

16. Supervisor submits report to Contractor for review.

17. Contractor reviews and either returns for correction or publishes.

18. Supervisor can view review outcome and respond to correction request.

## Journey 05 — Material request and physical receipt

19. Supervisor raises material request with item, quantity, unit, required date and reason.

20. Contractor evaluates and decides procurement action.

21. When a delivery arrives, Supervisor records actual received quantities and condition, including accepted/rejected/damaged quantities where required.

22. Supervisor submits receipt evidence to Contractor; it remains internal until publication is explicitly approved.

## Journey 06 — Documents, issues and closeout support

23. Supervisor views permitted drawings and technical documents in read-only mode.

24. Supervisor reports site issues and attaches evidence.

25. Supervisor tracks Contractor response and updates assigned tasks.

26. Supervisor supports site completion and handover evidence collection where assigned.

# 4. Functional workflow and business rules

- Supervisor account is invited by Contractor through email link and activated by setting a password.

- Project membership and permissions must be checked on every protected request, not only in navigation.

- Supervisor cannot view unassigned projects, Contractor private margins, supplier quotations or Owner-only decisions.

- Report submission does not equal Contractor review, publication or Owner acceptance.

- Supervisor receipt records actual site facts; Supplier/driver statements are not accepted as Supervisor receipt evidence.

- Supervisor may request material; Contractor alone decides procurement and supplier engagement.

- Drawings/technical documents are read-only unless a specific permission is granted.

# 5. Screen / page inventory

| Screen group                    | Purpose / expected actions                                         | Navigation relationship            |
|---------------------------------|--------------------------------------------------------------------|------------------------------------|
| Invitation activation           | Email invitation, account activation and password setup            | Email link → Activation → Sign in  |
| Field dashboard                 | Assigned project summary, daily priorities and pending submissions | Dashboard → Assigned Projects      |
| Assigned projects               | Only assigned projects and project context                         | Assigned Projects → Site Workspace |
| Tasks & instructions            | Daily plan, tasks, due dates, instructions and progress updates    | Workspace → Tasks                  |
| Worker register & allocation    | Worker records and allocation; no worker accounts                  | Workspace → Workforce              |
| Attendance                      | Daily roll call and attendance records                             | Workspace → Attendance             |
| Daily site reports              | Report form, progress notes and photo evidence                     | Workspace → Reports → Submit       |
| Submission status               | Submitted / In Review / Returned / Published status and comments   | Reports → Submission Detail        |
| Material requests               | Material need request and status                                   | Workspace → Material Requests      |
| Gate receipts                   | Actual received quantity, condition, damage/rejection and evidence | Workspace → Receipts               |
| Drawings & documents            | Read-only permitted drawings and revisions                         | Workspace → Drawings               |
| Issues & internal communication | Site issue reporting and Contractor communication                  | Workspace → Issues / Team Chat     |
| Profile & security              | Own profile and password/security settings                         | Header → Profile                   |

# 6. Use-case specification pattern

For every implementation use case, preserve the following contract: Use Case ID; Goal; Primary Actor; Supporting Actor; Trigger; Preconditions; Main Success Flow; Alternate Flows; Error/Recovery Flows; Data Created/Updated; Permission Check; Notifications; Audit Event; Postconditions; Acceptance Criteria; linked requirement IDs; linked screen IDs.

# 7. Acceptance criteria baseline

- Every action is available only to the authorised role and, where relevant, assigned project membership.

- The UI displays the correct current state and does not imply an action succeeded until the server confirms it.

- A record submitted for review is not automatically published or accepted.

- Errors, validation failures, empty states, loading states and recoverable network failures are represented.

- Every critical decision or status transition records actor, timestamp and reason where required.

- Navigation preserves project context and returns users to the originating record after completion.

# 8. Source-derived detailed requirements (preserved)

The following appendix is transcribed from the supplied source document: BuildZync Site Supervisor 30 Use Cases, User Journeys and Screen Mapping. It is retained to preserve source terminology and requirement detail. Where a line conflicts with the canonical v2.1 product boundary, the Master BRD takes precedence and the conflict is not an active requirement.

MAIN CONTRACTOR STAFF WORKSPACE

SITE SUPERVISOR

30 Use Cases \| End-to-End User Journeys \| Complete Screen Mapping

Production-oriented responsive web UI specification for Google Stitch and development.

DOCUMENT STATUS: WORKING DESIGN PROPOSAL • 07 NOV 2026

Design tokens: Inter / Primary \#FF7A00 / Charcoal \#1F2937 / Neutral \#F8F9FB

1\. Purpose, source alignment and role boundaries

This document translates the previously agreed 30 Site Supervisor use cases into connected end-to-end user journeys and a reusable screen inventory. It is a design and QA handoff for the existing BuildZync contractor web application, not a new official URS or evidence that UI actions are implemented.

Source-to-design trace

Main Contractor / Project Manager Full User Requirements v1.2, particularly UR-MC-065–077 (workforce/daily operations), UR-MC-078, UR-MC-087–090 (material requests/deliveries/receipts), UR-MC-172–175 and UR-MC-185–188 (communication and escalation).

Main Contractor PM Complete Use Case Catalogue v1.0: UC-MC-061–068, UC-MC-072–073, UC-MC-082–084 and UC-MC-168 are relevant canonical cross-role touchpoints; PM-only cases are not Supervisor actions.

PM User Journey, Screen Mapping & Stitch Design Standards v1.0: J28–J32; J29 attendance and J31 receiving are Supervisor-only recording touchpoints. PM screen references are read/review destinations rather than permissions for PM to enter records.

Four-Member UI Integration Guide v1.0: exactly five internal login roles; no worker login; PM-only supplier procurement and Site Supervisor-only physical receipt attestation.

The SS-01–SS-30 list comes from the previously agreed role breakdown in this project conversation. The 24 SS-S screen IDs are a NEW staff workspace design proposal, not canonical source IDs.

Not part of the Supervisor role

Do not design company/staff administration, tender/quotation creation, contractor project creation, supplier discovery, external supplier RFQs, quotation comparison, Purchase Orders, substitution/return/credit authorisation, supplier invoice approval, payments, company budget, Owner scope decisions, professional technical certification, staff payroll, labourer login or Platform Admin pages.

Cross-cutting access and data integrity rules

Every project, task, worker, attendance record, delivery and message is limited to the authenticated Supervisor’s assigned project and applicable work-package scope.

Workers are workforce records with private attendance data, never login users; private worker data is hidden from unrelated roles and Owner users.

Supervisor alone may enter and correct workforce attendance and physical goods receipt; corrections require an attributable reason and old/new values.

Dispatch or delivery arrival ≠ accepted usable material. Store ordered, arrived, received, rejected, damaged, returned and outstanding quantities without double counting.

Supervisor material requests are internal needs; PM alone authorises supplier procurement and related financial decisions.

Read instruction ≠ explicit acknowledgement; submitted progress ≠ inspected/accepted work; PM review ≠ qualified technical certification.

A supervisor can communicate authorised daily instructions but does not independently change approved scope, drawings, contract price or PM-owned priority decisions.

2\. Screen inventory and proposed navigation

The 30 user goals are implemented by 24 reusable views, not 30 unrelated pages. Shared add/edit modes, confirmation dialogs, details drawers and standard states belong to the corresponding view. Highlight Site Operations for workforce and receiving, and use the shared application shell for tasks/messages.

UX optimisation: SS-S05 combines view/acknowledge/record instruction modes; SS-S10 combines attendance entry and audit correction; SS-S19 handles receipt entry and evidence; SS-S20 is a controlled correction mode rather than another receipt creation page.

Suggested sidebar for the Site Supervisor

Sidebar labels are a proposed role-limited navigation arrangement. Do not add new top-level contractor modules unless confirmed by the team; existing shared sidebar grouping may be reused.

3\. Complete Site Supervisor user journeys

Journey A • First access & assigned project

User path PM staff invite → activate/sign in → dashboard → choose assigned project → project overview

Screens SS-S01 → S02 → S03

Permission / alternate flow Expired invite, suspension or absent project assignment: block private records and show a safe recovery/contact PM route.

Journey B • Plan daily work & communicate instructions

User path Dashboard → today’s work plan → review PM priorities → allocate eligible workers → view/acknowledge current instructions

Screens SS-S02 → S04 → S08 → S05

Permission / alternate flow Supervisor can allocate workforce; PM owns changes to task priorities/assignments, and superseded instructions cannot be treated as current.

Journey C • Worker register & attendance

User path Assigned project → worker register → add/update workforce record → mark date-based attendance → review → save/correct with reason

Screens SS-S03 → S06 → S07 → S09 → S10

Permission / alternate flow Workers have no app login. Corrected attendance preserves historical values and worker privacy.

Journey D • Daily progress & evidence

User path Daily work plan → select task → record completed quantity/unit and photos → flag blockers → review daily progress

Screens SS-S04 → S11 → S22

Permission / alternate flow Progress is a site record; it does not independently mean technical acceptance or formal milestone closure.

Journey E • Submit daily site report to PM

User path Daily progress + attendance + issues → prepare report → validate day/project → submit → PM review → response or correction request

Screens SS-S11/S09 → S12 → S13 → S14

Permission / alternate flow Submit is not approval. PM may return for correction but does not directly overwrite Supervisor attendance.

Journey F • Internal material need

User path Daily task reveals shortfall → new material request → task/spec/unit/quantity/need date → submit → follow PM decision

Screens SS-S04 → S16 → S15

Permission / alternate flow No supplier RFQ, quote price comparison, PO or invoice management inside Supervisor access.

Journey G • Delivery and goods receipt

User path Delivery notification → permitted delivery lines → record actual arrival → inspect/count accepted/rejected/damaged → evidence → attest receipt

Screens SS-S24/S17 → S18 → S19 → S20

Permission / alternate flow Supervisor-only attestation. Dispatch/ETA ≠ physical receipt; damaged/rejected quantities are not accepted usable stock.

Journey H • Receipt discrepancy & correction

User path Recorded shortage/damage → report discrepancy → PM coordinates supplier resolution → Supervisor corrects physical facts if permitted

Screens SS-S20 → S21 → S23/S24

Permission / alternate flow Supervisor can describe physical discrepancy; PM alone approves replacements, returns, PO amendments and supplier credits.

Journey I • Site issue / safety escalation

User path Work plan or field observation → raise issue/blocker → attach evidence → submit → PM/competent reviewer acts → track outcome

Screens SS-S04 → S22 → S23/S24

Permission / alternate flow Urgent safety alerts must route promptly; no automatic closure or technical certification.

Journey J • Daily handoffs & notifications

User path Notifications or messages → open linked attendance/report/receipt/material request → reply/correct where authorised → review outcome

Screens SS-S24 → S13/14 / S15/16 / S20/21 / S23

Permission / alternate flow Preserve exact record/version, avoid replying on wrong project; read state is distinct from formal acknowledgement.

4\. Detailed 30-use-case catalogue

For each use case, the sequence specifies what the Supervisor actually does. The UI must follow these actions and states; not every use case requires a distinct page. “PM handoff” means the contractor can review the submitted record or decide on PM-owned follow-up, without acquiring Supervisor-only edit rights.

SS-01 \| Accept Staff Invitation & Login

Trigger PM invites or creates Supervisor account.

Precondition Valid role-based invitation or active Supervisor account.

Main user journey Open invitation → activate account → sign in → load assigned-project permissions → open Supervisor Dashboard.

Screens SS-S01 → SS-S02

Primary actions Activate, Sign In, Forgot Password, Sign Out

Validation / alternate states Expired/used invite, invalid credentials, suspended user, MFA if enabled, no project assignment.

PM handoff / authority Secure login uses the existing BuildZync shared identity flow; no public registration or worker accounts.

SS-02 \| View Supervisor Dashboard

Trigger Supervisor begins shift or returns to system.

Precondition Signed in with one or more assigned projects.

Main user journey Open Dashboard → select project → view today’s tasks, workforce records, expected deliveries, daily reports and urgent blockers.

Screens SS-S02 → SS-S03/SS-S04/SS-S17/SS-S22

Primary actions Select Project, Open Work Plan, Attendance, Deliveries, Reports

Validation / alternate states No projects, loading, stale KPI, access revoked, partial data unavailable.

PM handoff / authority Counts and activities are real recorded project data; no PM company-wide finances or supplier pricing.

SS-03 \| View Assigned Projects

Trigger Need to switch projects or see active assignment.

Precondition Project membership already provided by PM.

Main user journey Open My Projects → search/filter own projects → choose project → retain project context across site records.

Screens SS-S03 → SS-S04

Primary actions Search, Select Project, Back to Dashboard

Validation / alternate states Project removed, no assignment, invalid deep link, filter-empty.

PM handoff / authority Other contractor companies’ projects and unassigned project records never appear.

SS-04 \| View Daily Work Plan

Trigger Start of workday or PM modifies tasks.

Precondition Assigned project with current authorised task schedule.

Main user journey Open Work Plan → choose date → review tasks, locations, due dates, PM priorities and prerequisites → open daily allocation.

Screens SS-S04 → SS-S08/SS-S05/SS-S11

Primary actions Choose Date, Open Task, Allocate Crew, View Instruction

Validation / alternate states No tasks today, task blocked, revised plan, missing work-package access.

PM handoff / authority Supervisor may manage daily crews, but PM owns task priority and planned assignment changes.

SS-05 \| View Daily Work Instructions

Trigger New or existing instructions affect site execution.

Precondition Authorised project instruction is visible.

Main user journey Open Instructions → filter current only → read exact instruction and linked task/document version → follow instruction details.

Screens SS-S05

Primary actions Open Instruction, View Linked Task/Document, Acknowledge

Validation / alternate states Superseded or withdrawn instruction, restricted document, pending acknowledgement.

PM handoff / authority Reading alone does not acknowledge; do not execute withdrawn or unapproved instructions.

SS-06 \| Acknowledge Instructions

Trigger Explicit instruction acknowledgement required.

Precondition Current version accessible; user may acknowledge.

Main user journey Open exact instruction → review source/date → click Acknowledge → confirm → retain actor/time/version.

Screens SS-S05 confirmation

Primary actions Acknowledge, Confirm, Cancel

Validation / alternate states Already acknowledged, outdated instruction, failed save, revision conflict.

PM handoff / authority Acknowledgement confirms receipt/reading, not formal technical or Owner approval.

SS-07 \| View Worker Register

Trigger Need current project workforce list.

Precondition Supervisor assigned to this project.

Main user journey Open Worker Register → view authorised worker records → search/filter active/inactive workers → open record.

Screens SS-S06 → SS-S07

Primary actions Search, Filter, View Worker, Add Worker

Validation / alternate states No registered workers, private fields restricted, inactive worker, wrong project.

PM handoff / authority Labourers are workforce resources without login accounts; keep private attendance information confidential.

SS-08 \| Add / Update Worker Records

Trigger New worker joins site or existing details change.

Precondition Supervisor has worker-register edit privilege.

Main user journey New Worker → enter minimum identity/contact/project association and relevant role → validate → save; edit existing worker when required.

Screens SS-S06 → SS-S07 → SS-S06

Primary actions Add Worker, Edit, Save, Cancel

Validation / alternate states Missing required details, duplicate workforce entry, invalid worker status, save conflict.

PM handoff / authority Do not create staff accounts or payroll; preserve relevant worker-record audit.

SS-09 \| Allocate Workers to Daily Tasks

Trigger Daily plan needs workforce resources.

Precondition Current workers and authorised tasks exist in assigned project.

Main user journey Open Daily Allocation → choose date and task → select project worker/crew → set allocation → save → review per-task allocation.

Screens SS-S04 → SS-S08

Primary actions Allocate, Edit Allocation, Remove Draft, Save

Validation / alternate states Duplicate/conflicting shift, unavailable worker, out-of-project task, save failure.

PM handoff / authority Worker allocation is a site staffing record, not PM-level schedule/priority approval.

SS-10 \| Record Worker Attendance

Trigger On-site presence or workday needs recording.

Precondition Assigned project, date and worker register; Supervisor permission.

Main user journey Attendance Register → select date → mark worker present/absent and configured times/workday → review → submit/save.

Screens SS-S09 → SS-S10

Primary actions Mark Attendance, Save Attendance, Back

Validation / alternate states Missing date, end before start, duplicate date-worker entry, offline retry.

PM handoff / authority Only assigned Supervisor records attendance; no worker login and no PM edit action.

SS-11 \| Correct Attendance

Trigger Incorrect worker/date/time was recorded.

Precondition Existing attendance; authorised correction allowed.

Main user journey Open attendance entry → choose Correct → inspect old values → enter corrected values and mandatory reason → confirm → show history.

Screens SS-S09 → SS-S10 correction

Primary actions Correct, Confirm Change, Cancel, View History

Validation / alternate states Missing reason, locked period, conflicting update, wrong project/worker.

PM handoff / authority Preserve old/new, actor, timestamp and PM review visibility; no silent overwrite.

SS-12 \| Record Daily Site Instructions

Trigger PM-issued instruction must be communicated to crew.

Precondition Current authorised instruction and active assigned work.

Main user journey Open Daily Instructions → select linked task/crew → enter/record permitted site briefing/instruction delivery → save.

Screens SS-S05 → SS-S04

Primary actions Record Briefing, Link Task, Save, View History

Validation / alternate states Missing source instruction, stale version, unassigned crew, failed save.

PM handoff / authority Supervisor documents communication; may not independently create a scope-changing technical directive.

SS-13 \| Record Daily Work Progress

Trigger Site task progresses or stops during day.

Precondition Assigned project/task and actual work evidence.

Main user journey Open Daily Work Progress → select task/date → enter completed quantity/unit, status and notes → attach where relevant → save/submit.

Screens SS-S04 → SS-S11

Primary actions Update Progress, Save, View Task

Validation / alternate states Negative quantity, inconsistent unit, excessive claim, inactive task, duplicate update.

PM handoff / authority Reported physical progress is not automatically inspected or accepted.

SS-14 \| Attach Daily Progress Evidence

Trigger Photo or field note supports progress update.

Precondition Permitted progress/task record and file upload.

Main user journey Open progress record → Add Evidence → upload site photo/file → add caption/time/location → review upload → save with record.

Screens SS-S11 evidence panel

Primary actions Add Photo, Preview, Remove Draft, Save

Validation / alternate states Unsupported/oversize file, failed upload, wrong project, missing caption when required.

PM handoff / authority Evidence is attributable to the selected task/day; no automatic quality approval.

SS-15 \| Prepare Daily Site Report

Trigger End-of-day reporting is due.

Precondition Daily plan, attendance, progress and issue records available.

Main user journey Open Report Editor → select project/date → pull related workforce/progress/receipts/issues → add narrative and evidence → review draft.

Screens SS-S11/SS-S09 → SS-S12

Primary actions Create Report, Attach Evidence, Save Draft if supported, Review

Validation / alternate states Duplicate date report, missing summary, unrecorded attendance, unsaved draft.

PM handoff / authority Use actual site data and identify pending information; avoid inventing completed work.

SS-16 \| Submit Daily Site Report

Trigger Prepared daily report ready for PM review.

Precondition Valid report and responsible Supervisor.

Main user journey Open report → check totals/evidence → Submit → confirm → processing → view submitted read-only version and PM review status.

Screens SS-S12 → SS-S13

Primary actions Submit Report, Confirm, Back to Reports

Validation / alternate states Missing required section, duplicate submit, network timeout, version conflict.

PM handoff / authority Submission routes to PM review; it does not imply PM acceptance or certified progress.

SS-17 \| Respond to Report Correction Request

Trigger PM returns report for clarification/correction.

Precondition Existing report and allowed correction window.

Main user journey Open review notification → read PM reason → inspect original values → make permitted changes → explain correction → resubmit for PM.

Screens SS-S13 → SS-S14 → SS-S13

Primary actions Review Feedback, Edit Correctable Fields, Resubmit

Validation / alternate states Locked report, missing reason, stale version, corrected attendance requires attendance correction path.

PM handoff / authority Do not allow PM or Supervisor to silently overwrite attested attendance/receipt values through a report.

SS-18 \| Submit Material Request

Trigger Upcoming assigned work lacks materials.

Precondition Assigned project/task and staff material-request permission.

Main user journey Open Material Requests → New → select task/package → enter specification, unit, quantity, need-by date and reason → submit to PM.

Screens SS-S15 → SS-S16 → SS-S15

Primary actions New Request, Add Material, Submit, Cancel

Validation / alternate states Invalid/nonpositive qty, missing unit, duplicate request, wrong work package.

PM handoff / authority Internal request only. PM decides procurement; Supervisor cannot issue supplier RFQ or PO.

SS-19 \| Track Material Request Status

Trigger Need to know whether internal request progressed.

Precondition Supervisor-authored/project-permitted request exists.

Main user journey Open My Material Requests → select request → view PM decision, comments and allowed fulfilment statuses → clarify if returned.

Screens SS-S15 → SS-S16

Primary actions View Status, Reply to PM, Back

Validation / alternate states Clarification required, rejected, partial receipt, stale data or revoked permission.

PM handoff / authority Status is read-only outside permitted request correction; no supplier price/invoice exposure.

SS-20 \| View Incoming Delivery Notifications

Trigger Supplier dispatch or ETA is recorded.

Precondition Supervisor assigned to receiving project.

Main user journey Open Notifications → incoming delivery → open delivery list with supplier-provided permitted ETA/quantities.

Screens SS-S24 → SS-S17

Primary actions Open Delivery, View ETA, View PO Lines

Validation / alternate states Delay, cancellation, ETA unknown, no matching project.

PM handoff / authority Notification does not attest arrival/receipt; price and terms remain PM-only.

SS-21 \| View Permitted Delivery Details

Trigger Need to prepare to inspect expected site goods.

Precondition Authorised delivery notice/PO lines for assigned site.

Main user journey Open delivery → review PO line ID, material description/specification, ordered/expected quantity/unit, delivery site and ETA.

Screens SS-S17 → SS-S18

Primary actions View Lines, Start Receipt, Back to Deliveries

Validation / alternate states Missing PO line, partial dispatch, wrong site, restricted commercial data.

PM handoff / authority Show only necessary operational details; hide quote comparison, unit price, payment terms and invoices.

SS-22 \| Record Physical Material Arrival

Trigger Truck/delivery physically arrives at site.

Precondition Assigned Supervisor and valid delivery/site reference.

Main user journey Open Delivery → Start Receipt → enter arrival time, delivery reference and actual received quantities by PO line → save draft/continue.

Screens SS-S18 → SS-S19

Primary actions Start Receipt, Save Draft if supported, Continue

Validation / alternate states No physical arrival, duplicate delivery reference, line mismatch, unknown material.

PM handoff / authority Supplier dispatched ≠ physical arrival. Only Supervisor attests site delivery facts.

SS-23 \| Inspect & Record Receipt Quantities

Trigger Delivered goods need physical check.

Precondition Actual on-site goods, matching authorised PO lines.

Main user journey For each line, record received, accepted, rejected/damaged and outstanding quantities; add inspection notes; validate reconciliation.

Screens SS-S19

Primary actions Add Line Result, Check Totals, Continue

Validation / alternate states Negative counts, inconsistent unit, accepted exceeds usable received, double counting rejected/damaged.

PM handoff / authority Accepted usable stock excludes damaged/rejected goods. Final disposition/PO decision remains PM-owned.

SS-24 \| Attach Goods Receipt Evidence

Trigger Receipt includes physical condition/exception photos.

Precondition Draft goods receipt open for the correct project.

Main user journey Open evidence section → attach delivery note/photo and exception evidence → preview and associate each to receipt/PO line.

Screens SS-S19 evidence panel

Primary actions Upload Proof, Preview, Remove Draft

Validation / alternate states Missing damaged-goods photo if policy requires, upload fail, corrupt file, no access.

PM handoff / authority Evidence accompanies actual receipt attestation, not supplier invoice or payment authorisation.

SS-25 \| Submit Goods Receipt Record

Trigger All physical quantities reviewed.

Precondition Assigned Supervisor; valid line-level data and evidence.

Main user journey Review receipt summary → confirm physical attestation → submit once → see receipt ID and PM read-only review status.

Screens SS-S19 → SS-S20

Primary actions Review, Attest Receipt, Submit, View Receipt

Validation / alternate states Quantity conflict, duplicate submit, expired session, server processing uncertainty.

PM handoff / authority PM can review/request correction but cannot submit a replacement Supervisor receipt.

SS-26 \| Correct Goods Receipt Record

Trigger Recorded physical quantity or condition was wrong.

Precondition Existing receipt and specific correction authority.

Main user journey Open receipt → Correct → compare old/new quantities → enter mandatory reason/evidence → confirm → show immutable audit trail.

Screens SS-S20 correction mode

Primary actions Request/Make Correction, Confirm, View History

Validation / alternate states Missing reason, locked reconciliation, conflicting PM review, duplicate correction.

PM handoff / authority Preserve original and revised values, actor/date and PM visibility. Do not silently amend PO or supplier credit.

SS-27 \| Report Delivery Shortage / Damage

Trigger Actual delivery differs from expected/accepted quantities.

Precondition Matched delivery/receipt record and evidence.

Main user journey Open Receipt/Delivery → Report Discrepancy → select shortage/damage/incorrect item → enter quantities, narrative/photos → submit to PM.

Screens SS-S20 → SS-S21

Primary actions Report Discrepancy, Attach Photos, Submit

Validation / alternate states Missing affected line, negative amount, duplicate exception, misclassified usable quantity.

PM handoff / authority PM alone coordinates supplier replacement/return/credit or PO amendment; Supervisor submits site facts.

SS-28 \| Report Site Issues / Blockers

Trigger Site delay, unsafe condition or work obstruction appears.

Precondition Assigned project, task/location and reporting permission.

Main user journey Open Site Issues → new issue → select affected task, type/severity, description and evidence → submit/escalate → track resolution.

Screens SS-S04 → SS-S22

Primary actions Raise Issue, Mark Urgent, Submit, View Status

Validation / alternate states Missing location/severity, urgent safety escalation, network retry, owner/private access.

PM handoff / authority PM/competent person handles decisions; Supervisor does not auto-close critical issues.

SS-29 \| Send Internal Messages

Trigger Need to contact PM about task/site/report/receipt.

Precondition Permitted project-linked thread and recipient.

Main user journey Open Messages → choose linked record/recipient → write note and permitted attachment → send → track response.

Screens SS-S23

Primary actions New Message, Send, Attach, Open Linked Record

Validation / alternate states Unassigned recipient, blocked private file, offline, duplicate send.

PM handoff / authority Messages support handoff but do not stand in for Owner, technical or procurement approval.

SS-30 \| View Notifications

Trigger Assigned work, report correction, delivery or safety alert occurs.

Precondition Role-based notification audience.

Main user journey Open notification centre → filter all/unread → select alert → open correct task/report/delivery/issue → mark read.

Screens SS-S24 → relevant source

Primary actions Open Source, Mark Read, Filter, Profile

Validation / alternate states No alerts, stale link, permission revoked, session expiry, partial loading.

PM handoff / authority Read is separate from explicit acknowledgement; notification cannot bypass source permissions.

5\. Screen-by-screen UI creation specification

Design each view once. Use existing company/project context, same BuildZync web shell and reusable modals. Fields must come from real assigned records; invented example data can be used for UI mockups only and clearly remain illustrative.

SS-S01 \| Shared Sign-in / Invitation Activation

Main UI content Invite status, email/password, first-use setup, recovery link

Actions / routes Sign In → S02; account recovery → existing shared recovery

Must-design states Invite expired, invalid credentials, suspended, no project assigned

SS-S02 \| Supervisor Dashboard

Main UI content Selected project, today’s work, attendance status, delivery ETA, report due and blockers

Actions / routes Project → S03; Work Plan → S04; Attendance → S09; Deliveries → S17

Must-design states Loading, no project, no work today, partial service error

SS-S03 \| My Assigned Projects / Project Overview

Main UI content Project cards/list, location, assigned Supervisor role, work-area/task links

Actions / routes Select Project → S04; Back → S02

Must-design states No assigned projects, filter empty, access removed

SS-S04 \| Daily Work Plan

Main UI content Date picker; task/location/PM priority/dependency/assignment status

Actions / routes Allocate Crew → S08; Instruction → S05; Progress → S11; Issue → S22

Must-design states No tasks, changed assignment, work blocked, offline

SS-S05 \| Daily Instructions & Acknowledgement

Main UI content Current instruction/source version, task/crew, record briefing, acknowledgement record

Actions / routes Open Detail; Acknowledge → confirmation; Record Briefing → note form

Must-design states Superseded/withdrawn, already acknowledged, failed save

SS-S06 \| Worker Register

Main UI content Search/filter, worker ID, active status, role/type, assigned project; private fields

Actions / routes New Worker → S07; View/Edit → S07

Must-design states No workers, duplicate, privacy restriction, inactive

SS-S07 \| Worker Record Add / Edit

Main UI content Minimum worker details, project association, active state; no login/password form

Actions / routes Save → S06; Cancel → S06

Must-design states Missing required identity, duplicate, save error

SS-S08 \| Worker & Crew Daily Allocation

Main UI content Select project/date/task, available worker or crew, allocation summary

Actions / routes Add/Edit Allocation, Save → S04; View Worker → S06

Must-design states Double-book, inactive worker, unassigned task

SS-S09 \| Worker Attendance Register

Main UI content Date/worker list, present/absent and configured shift/workday values, totals

Actions / routes Mark Attendance → S10; Correct → S10; View History

Must-design states No workers, incomplete entries, network loading

SS-S10 \| Attendance Entry / Correction

Main UI content Worker/date, configured attendance/time fields; old/new values and mandatory correction reason

Actions / routes Save Entry; Confirm Correction → S09; Cancel

Must-design states Invalid times, duplicate entry, missing reason, lock/conflict

SS-S11 \| Daily Work Progress & Evidence

Main UI content Task, daily quantity/unit, site notes, blocker, photos/files; reported status

Actions / routes Add Evidence, Save/Submit; Open Issue → S22; Report → S12

Must-design states Invalid qty/unit, missing file, upload error, repeated submit

SS-S12 \| Daily Site Report Editor

Main UI content Date, tasks, workforce summary, progress, material receipt references, issues, narrative

Actions / routes Review, Submit → S13; Cancel; Save Draft if approved

Must-design states Missing report data, duplicate day, evidence upload issue

SS-S13 \| Daily Site Reports List / Detail

Main UI content Report list, submitted version, PM review status and linked evidence

Actions / routes Open Report; View PM Feedback → S14; Create → S12

Must-design states No reports, pending review, correction returned

SS-S14 \| Report Clarification / Correction

Main UI content Original report and PM feedback side by side; editable permitted sections; version trail

Actions / routes Resubmit → S13; Cancel; Open Attendance → S10 or Receipt → S20

Must-design states Locked source, stale version, incorrect source record

SS-S15 \| My Material Requests

Main UI content My requests and status; PM comments; fulfilment where permitted

Actions / routes New Request → S16; Open → S16

Must-design states No request, PM rejection, partial status, permission changed

SS-S16 \| Material Request Create / Detail

Main UI content Project/task/package, material/specification, unit, qty, need-by, reason; PM decision

Actions / routes Submit → S15; Reply Clarification; Cancel

Must-design states Missing material/unit, invalid quantity, duplicate request

SS-S17 \| Incoming Deliveries

Main UI content Dispatch alerts, project/site, expected date/time and line counts

Actions / routes View Delivery → S18; Open Receipt → S20

Must-design states ETA unknown, delayed, cancelled, empty

SS-S18 \| Delivery Details (No Prices)

Main UI content Delivery note and authorised PO line IDs, material, ordered/expected units, site, ETA

Actions / routes Start Receipt → S19; Back → S17

Must-design states Wrong site, unavailable PO line, restricted price fields hidden

SS-S19 \| Physical Goods Receipt Entry

Main UI content Arrival info, PO lines, received/accepted/rejected/damaged/returned/outstanding, photos

Actions / routes Save Draft if approved, Review & Attest → S20, Cancel

Must-design states Overaccepted qty, double-count, negative values, duplicate dispatch

SS-S20 \| Goods Receipt Detail / Correction

Main UI content Attested receipt, evidence, previous/new values, reason and actor/history

Actions / routes Correct → audited dialog; View Discrepancy → S21; Back → S17

Must-design states Locked receipt, missing reason, network uncertainty, no permission

SS-S21 \| Delivery Discrepancy Report

Main UI content Affected line/receipt, shortage/damage type, qty, photo and explanation, PM status

Actions / routes Submit to PM, View Receipt → S20, Message → S23

Must-design states No line, missing evidence, duplicate discrepancy

SS-S22 \| Site Issues & Blockers

Main UI content Project/task, category, severity, location, description, photos, status

Actions / routes Raise Issue, Submit, View Linked Task, Message

Must-design states Critical safety, missing location, cannot close without authority

SS-S23 \| Internal Project Messages

Main UI content Authorised recipients, project-linked thread, source record, attachments

Actions / routes Send, Reply, Open Source, Back

Must-design states Invalid recipient, blocked attachment, send failure

SS-S24 \| Notifications, Profile & Security

Main UI content Role-limited inbox, source links, mark read, account/profile and session controls

Actions / routes Open Source, Mark Read, Profile, Sign Out

Must-design states No alerts, expired session, stale source, access revoked

6\. Cross-screen navigation & handoff map

7\. Modals, UI states and validation checklist

8\. QA acceptance matrix

9\. Recommended Google Stitch screen creation order

Build the 24 reusable views in the EXISTING BuildZync Stitch project, using already approved PM/Site Operations screens as exact visual references. Do not design 30 unrelated full pages for 30 use cases. Add only necessary modal and error variants for each screen.

One reusable Stitch design-continuity instruction

Continue the EXISTING BuildZync Main Contractor responsive web app and preserve the exact approved Orbit logo, Inter typography/font sizes, charcoal sidebar and topbar, white cards, form/table components, spacing, orange primary buttons and responsive grid. Show the signed-in Site Supervisor and ONLY assigned projects and permitted operations. Highlight Site Operations for worker and site flows. Use no new design system. Add working UI navigation and every necessary field, modal, loading, empty, validation, confirmation, permission and network-error state. Workers do not have logins. Only the assigned Supervisor may enter attendance and physical goods receipt; the PM only reviews those records. Hide supplier prices, RFQs, POs, invoices, payments and company finance from Supervisor accounts.

10\. Open product decisions / safe UI defaults

Document source index

1\. BuildZync_Main_Contractor_Project_Manager_Full_User_Requirements_v1_2.docx — worker register, Supervisor-only attendance and material receipt, site reports, internal material requests and communication.  
2. BuildZync_Main_Contractor_PM_Complete_Use_Case_Catalogue_v1_0.docx — canonical UC-MC-061–068 and procurement/daily coordination touchpoints.  
3. BuildZync_PM_User_Journey_Screen_Mapping_and_Stitch_Design_Standards_v1_0.docx — J28–J32, MC-36–40, MC-52–55 and UI design continuity rules.  
4. BuildZync_Four_Member_UI_Integration_Guide_v1_0.docx — role/permission and cross-member status conventions.  
5. Previously agreed Site Supervisor 30-use-case list in this project conversation — SS-01 through SS-30 staff-role decomposition.

Prepared for UI design and QA review. Proposed staff screen IDs and unconfirmed validation policies must be agreed with the product team before implementation. UI mockups do not establish backend access control.

Source table 1

Item \| Decision

Primary actor \| Main-Contractor-invited Site Supervisor; assigned projects only

Use case IDs \| SS-01 to SS-30 (working staff-role UI IDs, NOT canonical UC-MC IDs)

Proposed screen inventory \| 24 reusable screens (SS-S01 to SS-S24), plus modal and error states

Role-specific core \| Daily plans; worker register/allocation/attendance; progress; daily reporting; delivery/physical goods receipt; issues

Permitted handoffs \| Internal material requests, supplier-dispatch visibility without prices, PM correction requests, messages and notifications

Design target \| One existing responsive BuildZync web application: desktop-first and fully usable on mobile browser

Visual rules \| Approved Orbit logo, Inter, \#FF7A00 orange, \#1F2937 charcoal, existing BuildZync sidebar/topbar

Key authority boundary \| ONLY assigned Supervisor records physical receipts and workforce attendance; PM reviews but does not attest them

Source table 2

Screen \| User-facing screen \| Responsibility / use cases

SS-S01 \| Shared Sign-in / Invitation Activation \| Invitation, first login, secure sign-in and recovery \| SS-01

SS-S02 \| Supervisor Dashboard \| Today’s assigned tasks, workers, deliveries, report/issue alerts \| SS-02

SS-S03 \| My Assigned Projects / Project Overview \| Project switcher; project work areas, permitted task links \| SS-03

SS-S04 \| Daily Work Plan \| Today’s assigned tasks, scheduled locations, priority/readiness \| SS-04

SS-S05 \| Daily Instructions & Acknowledgement \| Current instruction, instruction log, explicit acknowledgement, permitted notes \| SS-05, SS-06, SS-12

SS-S06 \| Worker Register \| Private project worker records, search, active/inactive \| SS-07

SS-S07 \| Worker Record Add / Edit \| Minimum worker identity / project metadata; no account creation \| SS-08

SS-S08 \| Worker & Crew Daily Allocation \| Project/task/date/crew allocation and changes \| SS-09

SS-S09 \| Worker Attendance Register \| Date-based attendance summary and worker rows \| SS-10, SS-11

SS-S10 \| Attendance Entry / Correction \| Mark attendance; corrected old/new and reason \| SS-10, SS-11

SS-S11 \| Daily Work Progress & Evidence \| Quantity, unit, task, photos, blockers, evidence review \| SS-13, SS-14

SS-S12 \| Daily Site Report Editor \| Compile daily work, labour, progress, issues, evidence; submit \| SS-15, SS-16

SS-S13 \| Daily Site Reports List / Detail \| Submitted reports, PM review status and audit trail \| SS-16

SS-S14 \| Report Clarification / Correction \| Review PM feedback, edit permitted values, resubmit \| SS-17

SS-S15 \| My Material Requests \| Internal requests, PM decision, permitted status \| SS-18, SS-19

SS-S16 \| Material Request Create / Detail \| Task, material spec/unit/qty, need date, reason; no purchasing \| SS-18, SS-19

SS-S17 \| Incoming Deliveries \| ETA/dispatch notifications for assigned project only \| SS-20

SS-S18 \| Delivery Details (No Prices) \| Permitted PO line references and expected quantities; no financials \| SS-21

SS-S19 \| Physical Goods Receipt Entry \| Arrival, line-level received/accepted/rejected/damaged counts \| SS-22, SS-23, SS-24, SS-25

SS-S20 \| Goods Receipt Detail / Correction \| Read attested receipt; correct with reason and history \| SS-26

SS-S21 \| Delivery Discrepancy Report \| Shortage/damage/return observations and evidence; PM resolution \| SS-27

SS-S22 \| Site Issues & Blockers \| Report and follow site/safety/task blockers \| SS-28

SS-S23 \| Internal Project Messages \| Project/record-linked PM communication and replies \| SS-29

SS-S24 \| Notifications, Profile & Security \| Project alerts, status, current session/profile links \| SS-30

Source table 3

Primary navigation \| Destination / behaviour

Dashboard \| SS-S02 Supervisor Dashboard

My Projects \| SS-S03 (assigned projects only)

Site Operations \| SS-S04 Work Plan; SS-S05 Instructions; SS-S06 Worker Register; SS-S08 Daily Allocation; SS-S09 Attendance; SS-S11 Progress; SS-S13 Reports; SS-S22 Issues

Material Requests \| SS-S15/16 (internal requests only)

Deliveries & Receiving \| SS-S17/18/19/20/21 (physical receipt by assigned Supervisor)

Messages \| SS-S23

Notifications & Settings \| SS-S24

Source table 4

Source \| Button / event \| Destination \| Expected result

S01 Sign-in \| Sign In \| S02 Dashboard \| Only Supervisor and assigned projects load

S02 Dashboard \| Choose Project \| S03 → S04 Work Plan \| Correct project and site context retained

S04 Work Plan \| Allocate Crew \| S08 Daily Allocation \| Only project workers and tasks selectable

S04 Work Plan \| View Instruction \| S05 Instructions \| Exact current instruction version

S05 Instructions \| Acknowledge \| S05 Confirmation \| Read and acknowledged states remain distinct

S06 Worker Register \| Add / Edit \| S07 → S06 \| Worker record saved; no login created

S09 Attendance \| Mark / Correct \| S10 → S09 \| Supervisor-only; corrected history preserved

S04 Work Plan \| Update Progress \| S11 \| Reported quantity and evidence recorded

S11 Progress \| Prepare Daily Report \| S12 → S13 \| Submission goes to PM review

S13 Report Detail \| PM Correction Request \| S14 → S13 \| Versioned correction; linked attendance stays separate

S15 Material Requests \| New Material Request \| S16 → S15 \| Internal PM request only

S24 Notifications \| Incoming Delivery \| S17 → S18 \| Operational delivery data; no prices

S18 Delivery Details \| Start Receipt \| S19 → S20 \| Supervisor-only physical receipt attestation

S20 Receipt Detail \| Correct Quantities \| S20 Correct Mode \| Old/new/reason and actor retained

S20 Receipt Detail \| Report Shortage/Damage \| S21 → S23 \| PM coordinates supplier resolution

S04 Work Plan \| Raise Site Issue \| S22 \| Safety/technical route to authorised actor

S23 Messages \| Open Linked Record \| Relevant Snn source \| Source-version and project context preserved

S24 Notifications \| Open Source \| S05/S13/S15/S17/S20/S22 \| Permissions rechecked at destination

Source table 5

UI pattern \| Screens \| Distinct states / modals

Authentication \| S01 \| Invite activation, expired token, invalid sign-in, recovery, suspended, no assignment

Lists/search \| S03/S06/S09/S13/S15/S17/S24 \| Default, loading, true empty, filter empty, no access, network error, clear filters

Daily plan / instruction \| S04/S05 \| No tasks, revised priority, stale instruction, acknowledge confirmation/success/failure

Worker record \| S06/S07 \| New/edit, duplicate worker, inactive worker, required-field error, save conflict

Worker allocation \| S08 \| No available worker, conflicting allocation, duplicate shift, cancel/reassign

Attendance \| S09/S10 \| Blank/filled, partial, invalid time, duplicate, correction reason, audit history

Progress/evidence \| S11 \| Draft/report, missing quantity, wrong unit, image preview, file failed/too large

Daily report \| S12/S13/S14 \| Draft, review/submit confirmation, submitted, PM correction, resubmit, locked version

Material request \| S15/S16 \| Requested, clarification, approved/rejected, ordered/partial/fulfilled status; no purchase UI

Deliveries \| S17/S18 \| ETA delayed, cancelled, partial, wrong project, pricing redacted

Goods receipt \| S19/S20 \| Arrival only, partial, qty mismatch, attest confirmation, duplicate prevention, correction audit

Discrepancy \| S21 \| Shortage, damage, wrong item, supporting photo, submitted to PM, resolution pending

Site issue \| S22 \| Normal/critical, escalated, evidence missing, failed save, restricted closure

Messages / alerts \| S23/S24 \| Send, retry, forbidden attachment, no messages, stale linked record, read vs acknowledged

Universal \| All screens \| 403/404, expired session, network timeout, loading, save retry, mobile viewport states

Source table 6

Area \| QA scenario \| Expected result

Identity \| Expired invite \| Activation blocked; no project records displayed

Identity \| Supervisor assignment revoked \| Existing deep link denied; no cached worker data disclosed

Scope \| Supervisor opens another project \| 403 / no cross-project data

Scope \| Supervisor tries supplier marketplace \| Denied; no quote prices or suppliers exposed

Dashboard \| No assigned projects \| True empty state; no fictional site data

Daily plan \| PM reassigns task \| Supervisor sees latest assignment, not stale plan

Instructions \| Read without Acknowledge \| Read may update; acknowledgement remains pending

Instructions \| Open superseded instruction \| Superseded warning and current link; no silent use

Workers \| Add duplicate worker \| Duplicate warning; no duplicate workforce identity

Workers \| Add worker \| Worker record saved without login account

Workers \| Another role opens private worker register \| Private worker fields inaccessible

Allocation \| Allocate one worker to conflicting shift \| Validation or permitted conflict resolution

Allocation \| Save allocation \| Correct task, work area, date and worker linked

Attendance \| PM opens attendance edit endpoint \| Denied; PM review only

Attendance \| Enter end time before start time \| Inline validation; no invalid save

Attendance \| Correct submitted attendance \| Old/new, reason, actor, time preserved

Attendance \| Change worker/project context during edit \| No cross-project write

Progress \| Record completed quantity \| Reported progress, not accepted status

Progress \| Attach oversize/unsupported image \| Upload blocked with clear error; draft retained

Daily report \| Prepare report without mandatory date \| Inline error and safe return

Daily report \| Submit same report twice rapidly \| One recorded report; safe retry

Daily report \| PM returns report for correction \| Supervisor sees reason and can resubmit permitted fields

Daily report \| Correct underlying attendance via report \| Direct attendance edit blocked; link to S10

Material \| New material request \| PM review queue; no RFQ/PO created

Material \| Supplier price URL attempted \| Forbidden; zero supplier financial leakage

Material \| PM rejects request \| Supervisor sees status/reason, no purchasing action

Delivery \| Supplier dispatch issued \| Supervisor sees permitted ETA, not received/accepted status

Delivery \| Supervisor records 90 received, 5 rejected \| Accepted usable quantity = 85 only if those are the recorded totals

Delivery \| Entered accepted exceeds usable received \| Inline reconciliation error; cannot attest

Delivery \| Different assigned Supervisor attempts receipt \| Forbidden unless actually authorised for that project

Delivery \| Receipt submit retried \| No duplicate receipt attestation

Delivery \| Correct physical receipt quantities \| Version history old/new, reason, actor/time visible to PM

Discrepancy \| Shortage/damage submitted \| PM sees issue; Supervisor does not authorise supplier return/credit

Issues \| Raise high-severity safety blocker \| Correct priority escalation; no automatic closure

Messages \| Attach restricted QS document to thread \| Upload/send denied; access not widened

Notifications \| Open stale notification \| Graceful missing-record state with no data leak

Mobile \| Attendance form at narrow viewport \| Accessible worker rows/actions; no horizontal overflow

Mobile \| Goods receipt modal at narrow viewport \| All quantity fields and submit/cancel usable

Security \| Session expires mid-save \| No falsely confirmed submission; safe re-login/retry

Audit \| View corrected receipt history \| Original, corrected and attribution accessible to authorised viewers

Source table 7

Build sequence \| Screens to create

Phase 1 • Access \| S01 Sign-in → S02 Dashboard → S03 My Projects

Phase 2 • Daily planning \| S04 Work Plan → S05 Instructions → S08 Worker/Crew Allocation

Phase 3 • Workforce \| S06 Worker Register → S07 Worker Editor → S09 Attendance → S10 Attendance Entry/Correction

Phase 4 • Progress and reports \| S11 Daily Progress → S12 Report Editor → S13 Reports List/Detail → S14 PM Correction

Phase 5 • Material needs \| S15 Material Requests → S16 Create/Status Detail

Phase 6 • Delivery receiving \| S17 Incoming Deliveries → S18 Delivery Details → S19 Goods Receipt → S20 Receipt Detail/Correction → S21 Discrepancy

Phase 7 • Coordination \| S22 Site Issues → S23 Messages → S24 Notifications/Profile

Source table 8

Policy gap requiring stakeholder approval \| Recommended safe current design interpretation

Can a project have multiple assigned Supervisors and divided site zones? \| Current source says assigned Site Supervisor; show only their authorised projects. Do not assume co-supervisor edit rights.

Exact required worker identity and attendance fields? \| Use minimal configurable fields; avoid collecting statutory payroll or unnecessary personal details.

Shift/overtime/payroll calculations? \| Not included in current scope; attendance supports configured presence/workday evidence only.

Can returned reports/receipts be edited after PM review? \| Only in authorised correction flow with old/new values, reason, actor and version history.

Receipt reconciliation for damaged vs rejected vs returned goods? \| Keep line-level categories distinct and prevent double counting; formulas need approved policy/PO configuration.

Can Supervisor issue site-level clarifications? \| Record/communicate only authorised daily instructions; changes to technical design/Owner scope route to PM/competent reviewer.

Are worker photos mandatory and what is retention policy? \| Evidence upload only as required by site policy and consent; retention not specified by current URS.
