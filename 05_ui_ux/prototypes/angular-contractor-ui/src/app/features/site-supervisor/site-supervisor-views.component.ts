import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { AttendanceRecord, ProjectTask } from '../../data/models';
import { MockOperationsService } from '../../mock-api/mock-operations.service';
import { MockCommercialGovernanceService } from '../../mock-api/mock-commercial-governance.service';
import { formatDateTime } from '../../core/formatters';
import {
  ChatReadLang,
  ExecutionAiService,
  ParsedVoiceDailyLog,
  TrilingualLang,
} from '../../core/execution-ai.service';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { DocumentPreviewModalComponent } from '../../shared/document-preview-modal.component';
import { ImageUploadDropzoneComponent } from '../../shared/image-upload-dropzone.component';

const TODAY_ISO = () => new Date().toISOString().slice(0, 10);
const TECHNICAL_DOC_CATEGORIES = new Set(['Architectural', 'Structural', 'MEP']);

/* ------------------------------------------------------------------ *
 * 1. FIELD SUPERVISOR DASHBOARD
 * ------------------------------------------------------------------ */
@Component({
  selector: 'app-supervisor-dashboard',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent, EmptyStateComponent],
  template: `
    <div class="bz-page-head">
      <div>
        <h1 class="bz-page-title">Site Supervisor Field Dashboard</h1>
        <p class="bz-page-sub">
          Daily site execution for <strong>{{ store.currentUser()?.fullName }}</strong> &middot; Assigned tasks, crew attendance, gate deliveries &amp; PM updates.
        </p>
      </div>
    </div>

    @if (assignedProjects().length === 0) {
      <app-empty-state
        icon="hardhat"
        title="No Active Site Assigned"
        description="Your Contractor PM has not granted active site access to your account yet."
      />
    } @else {
      <!-- Top Action Queue KPIs -->
      <div class="bz-grid bz-grid-4 mb-4">
        <a
          [routerLink]="assignedProjects()[0] ? ['/supervisor/sites', assignedProjects()[0].id] : ['/supervisor/sites']"
          [queryParams]="{ tab: 'tasks' }"
          class="bz-card-compact"
          style="border-left: 4px solid var(--bz-blue); text-decoration: none;"
        >
          <div class="text-xs text-muted font-bold">OPEN WORK TASKS</div>
          <div style="font-size: 24px; font-weight: 800; color: var(--bz-navy); margin: 4px 0;">
            {{ pendingTasks().length }} Pending
          </div>
          <div class="text-xs font-bold" style="color: var(--bz-blue);">
            {{ unackedTasksCount() }} awaiting acknowledgement &rarr;
          </div>
        </a>

        <a
          [routerLink]="assignedProjects()[0] ? ['/supervisor/sites', assignedProjects()[0].id] : ['/supervisor/sites']"
          [queryParams]="{ tab: 'receipts' }"
          class="bz-card-compact"
          style="border-left: 4px solid var(--bz-orange); text-decoration: none;"
        >
          <div class="text-xs text-muted font-bold">GATE DELIVERIES</div>
          <div style="font-size: 24px; font-weight: 800; color: var(--bz-navy); margin: 4px 0;">
            {{ expectedDeliveries().length }} Expected
          </div>
          <div class="text-xs font-bold" style="color: var(--bz-orange-hover);">
            Verify incoming POs &rarr;
          </div>
        </a>

        <a
          [routerLink]="assignedProjects()[0] ? ['/supervisor/sites', assignedProjects()[0].id] : ['/supervisor/sites']"
          [queryParams]="{ tab: 'attendance' }"
          class="bz-card-compact"
          style="border-left: 4px solid #10B981; text-decoration: none;"
        >
          <div class="text-xs text-muted font-bold">TODAY'S CREW</div>
          <div style="font-size: 24px; font-weight: 800; color: var(--bz-navy); margin: 4px 0;">
            {{ presentTodayCount() }} / {{ assignedWorkforceCount() }} Present
          </div>
          <div class="text-xs font-bold" style="color: #047857;">
            Update muster &amp; hours &rarr;
          </div>
        </a>

        <a
          [routerLink]="assignedProjects()[0] ? ['/supervisor/sites', assignedProjects()[0].id] : ['/supervisor/sites']"
          [queryParams]="{ tab: 'reports' }"
          class="bz-card-compact"
          style="border-left: 4px solid #6366F1; text-decoration: none;"
        >
          <div class="text-xs text-muted font-bold">DAILY SITE LOGS</div>
          <div style="font-size: 24px; font-weight: 800; color: var(--bz-navy); margin: 4px 0;">
            {{ todayReportsCount() }} Logged Today
          </div>
          <div class="text-xs font-bold" style="color: #4338CA;">
            {{ pendingReqsCount() }} material reqs pending PM &rarr;
          </div>
        </a>
      </div>

      <div class="bz-grid bz-grid-2">
        <!-- Priority Work Queue -->
        <div class="bz-card">
          <div class="flex-between mb-3">
            <div>
              <h2 class="bz-card-title">Priority Site Tasks &amp; Instructions</h2>
              <p class="text-xs text-muted" style="margin: 2px 0 0;">Tasks assigned by Contractor PM requiring acknowledgement or completion evidence.</p>
            </div>
            <a routerLink="/supervisor/sites" class="bz-btn bz-btn-secondary bz-btn-sm">Projects</a>
          </div>

          @if (pendingTasks().length === 0) {
            <div class="text-sm text-muted" style="padding: 18px 0;">All assigned site work instructions are currently completed.</div>
          } @else {
            @for (t of pendingTasks().slice(0, 4); track t.id) {
              <div class="bz-card-compact mb-2" [style.borderLeft]="t.isRectificationTask ? '4px solid #DC2626' : '4px solid var(--bz-blue)'">
                <div class="flex-between mb-1">
                  <strong style="color: var(--bz-navy); font-size: 13.5px;">{{ t.title }}</strong>
                  <app-status-badge [status]="t.isRectificationTask ? 'Overdue' : t.status" />
                </div>
                <div class="text-xs text-muted mb-2">
                  {{ projectTitle(t.projectId) }} &middot; Due {{ t.dueDate }} &middot; Drawing {{ t.linkedDocRevision || 'N/A' }}
                </div>
                <div class="flex-between">
                  <span class="text-xs" [style.color]="t.instructionAcknowledged ? '#047857' : '#B45309'">
                    {{ t.instructionAcknowledged ? 'Instruction Acknowledged' : 'Needs Instruction Acknowledgement' }}
                  </span>
                  <a [routerLink]="['/supervisor/sites', t.projectId]" [queryParams]="{ tab: 'tasks' }" class="bz-btn bz-btn-primary bz-btn-sm">
                    Open Task &rarr;
                  </a>
                </div>
              </div>
            }
          }
        </div>

        <!-- Assigned Sites & Incoming Gate Deliveries -->
        <div style="display: grid; gap: 16px; align-content: start;">
          <div class="bz-card">
            <div class="flex-between mb-3">
              <h2 class="bz-card-title">Expected Gate Deliveries</h2>
              <a routerLink="/supervisor/sites" class="bz-btn bz-btn-secondary bz-btn-sm">Projects</a>
            </div>
            @if (expectedDeliveries().length === 0) {
              <div class="text-sm text-muted">No pending deliveries awaiting gate verification.</div>
            } @else {
              @for (po of expectedDeliveries().slice(0, 3); track po.id) {
                <div class="bz-card-compact mb-2 flex-between">
                  <div>
                    <strong>{{ po.poNumber }} &middot; {{ po.materialName }}</strong>
                    <div class="text-xs text-muted">
                      {{ projectTitle(po.projectId) }} &middot; Expected {{ po.orderedQty }} {{ po.unit }} (ETA {{ po.expectedDeliveryDate }})
                    </div>
                  </div>
                  <a [routerLink]="['/supervisor/sites', po.projectId]" [queryParams]="{ tab: 'receipts' }" class="bz-btn bz-btn-primary bz-btn-sm">
                    Attest
                  </a>
                </div>
              }
            }
          </div>

          <div class="bz-card">
            <div class="flex-between mb-3">
              <h2 class="bz-card-title">Assigned Projects</h2>
              <a routerLink="/supervisor/sites" class="bz-btn bz-btn-secondary bz-btn-sm">All Projects</a>
            </div>
            @for (p of assignedProjects(); track p.id) {
              <div class="bz-card-compact mb-2 flex-between" style="flex-wrap: wrap; gap: 8px;">
                <div>
                  <strong>{{ p.title }}</strong>
                  <div class="text-xs text-muted">{{ p.district }} &middot; {{ scopeFor(p.id) }}</div>
                </div>
                <a [routerLink]="['/supervisor/sites', p.id]" class="bz-btn bz-btn-primary bz-btn-sm">
                  Open Project &rarr;
                </a>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class SupervisorDashboardComponent {
  readonly store = inject(BuildZyncStoreService);
  readonly today = TODAY_ISO();

  readonly assignedIds = computed(() => new Set(this.store.assignedProjectIdsForStaff()));
  readonly assignedProjects = computed(() => this.store.visibleContractorProjects());
  readonly scopedTasks = computed(() =>
    this.store.state().tasks.filter((t) => this.assignedIds().has(t.projectId)),
  );
  readonly pendingTasks = computed(() => this.scopedTasks().filter((t) => t.status !== 'Completed'));
  readonly unackedTasksCount = computed(() => this.scopedTasks().filter((t) => !t.instructionAcknowledged).length);

  readonly expectedDeliveries = computed(() =>
    this.store
      .state()
      .purchaseOrders.filter((po) => this.assignedIds().has(po.projectId) && po.status !== 'Delivered' && po.status !== 'Closed'),
  );
  readonly assignedWorkforceCount = computed(() =>
    this.store.state().workforce.filter((w) => this.assignedIds().has(w.projectId) && w.active).length,
  );
  readonly presentTodayCount = computed(() => {
    const todays = this.store
      .state()
      .attendance.filter((a) => this.assignedIds().has(a.projectId) && a.date === this.today);
    if (todays.length > 0) {
      return todays.filter((a) => a.status === 'Present' || a.status === 'HalfDay').length;
    }
    return this.store
      .state()
      .attendance.filter((a) => this.assignedIds().has(a.projectId) && (a.status === 'Present' || a.status === 'HalfDay')).length;
  });
  readonly todayReportsCount = computed(() =>
    this.store.state().dailyReports.filter((r) => this.assignedIds().has(r.projectId) && r.reportDate === this.today).length,
  );
  readonly pendingReqsCount = computed(() =>
    this.store.state().materialRequests.filter((m) => this.assignedIds().has(m.projectId) && m.status === 'PendingPM').length,
  );

  projectTitle(projectId: string): string {
    return this.assignedProjects().find((p) => p.id === projectId)?.title ?? 'Assigned Site';
  }

  scopeFor(projectId: string): string {
    const uid = this.store.currentUserId();
    return (
      this.store.state().staffAssignments.find((a) => a.projectId === projectId && a.userId === uid && a.status === 'Active')
        ?.packageScope ?? 'Site Supervision'
    );
  }
}

/* ------------------------------------------------------------------ *
 * 2. ASSIGNED PROJECTS (PROJECT CARDS -> PROJECT EXECUTION WORKSPACE)
 * ------------------------------------------------------------------ */
@Component({
  selector: 'app-supervisor-sites',
  standalone: true,
  imports: [RouterLink, BzIconComponent, StatusBadgeComponent, EmptyStateComponent],
  template: `
    <div class="bz-page-head">
      <div>
        <h1 class="bz-page-title">Assigned Projects</h1>
        <p class="bz-page-sub">
          Select an assigned project below to open its site execution workspace and view the daily tasks, crew attendance, deliveries, and drawings you need to handle.
        </p>
      </div>
    </div>

    @if (projects().length === 0) {
      <app-empty-state icon="building" title="No Assigned Projects" description="Ask your Contractor PM to assign your Site Supervisor account to an active project." />
    } @else {
      <div class="bz-grid bz-grid-2">
        @for (p of projects(); track p.id) {
          <div class="bz-card" style="padding: 0; overflow: hidden; display: flex; flex-direction: column;">
            <div
              style="height: 126px; background-size: cover; background-position: center; position: relative;"
              [style.backgroundImage]="'linear-gradient(180deg, rgba(15,23,42,0.18) 0%, rgba(15,23,42,0.72) 100%), url(' + (p.coverImageUrl || '/projects/hillside_residence.jpg') + ')'"
            >
              <div style="position: absolute; top: 12px; left: 14px; right: 14px; display: flex; justify-content: space-between; align-items: center;">
                <span class="bz-badge bz-badge--info" style="backdrop-filter: blur(8px);">{{ p.district }}</span>
                <app-status-badge [status]="p.status" />
              </div>
              <div style="position: absolute; bottom: 12px; left: 14px; right: 14px; color: #FFFFFF;">
                <h2 style="margin: 0; font-size: 18px; font-weight: 800;">{{ p.title }}</h2>
                <div style="font-size: 12px; color: rgba(241,245,249,0.88); margin-top: 2px;">{{ p.privateSiteAddress }}</div>
              </div>
            </div>

            <div style="padding: 16px; display: grid; gap: 12px; flex: 1;">
              <div class="bz-card-compact" style="background: var(--bz-surface-muted);">
                <div class="text-xs text-muted font-bold">ASSIGNED PACKAGE SCOPE</div>
                <div class="text-sm font-bold mt-1" style="color: var(--bz-navy);">
                  {{ assignmentFor(p.id)?.packageScope || 'Site Supervision & Physical Verification' }}
                </div>
              </div>

              <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; text-align: center;">
                <div class="bz-card-compact">
                  <div class="text-xs text-muted">Open Tasks</div>
                  <strong style="font-size: 17px; color: var(--bz-navy);">{{ openTasksFor(p.id) }}</strong>
                </div>
                <div class="bz-card-compact">
                  <div class="text-xs text-muted">Expected Deliveries</div>
                  <strong style="font-size: 17px; color: var(--bz-orange-hover);">{{ pendingPosFor(p.id) }}</strong>
                </div>
                <div class="bz-card-compact">
                  <div class="text-xs text-muted">Site Progress</div>
                  <strong style="font-size: 17px; color: #047857;">{{ p.reportedProgressPercent }}%</strong>
                </div>
              </div>

              <div style="padding-top: 4px;">
                <a [routerLink]="['/supervisor/sites', p.id]" class="bz-btn bz-btn-primary bz-btn-touch w-full" style="justify-content: center;">
                  <app-bz-icon name="building" [size]="16" /> Open Project Workspace &rarr;
                </a>
              </div>
            </div>
          </div>
        }
      </div>
    }
  `,
})
export class SupervisorSitesComponent {
  readonly store = inject(BuildZyncStoreService);
  readonly projects = computed(() => this.store.visibleContractorProjects());

  assignmentFor(projectId: string) {
    const uid = this.store.currentUserId();
    return this.store.state().staffAssignments.find((a) => a.projectId === projectId && a.userId === uid && a.status === 'Active');
  }

  openTasksFor(projectId: string): number {
    return this.store.state().tasks.filter((t) => t.projectId === projectId && t.status !== 'Completed').length;
  }

  pendingPosFor(projectId: string): number {
    return this.store
      .state()
      .purchaseOrders.filter((po) => po.projectId === projectId && po.status !== 'Delivered' && po.status !== 'Closed').length;
  }
}

/* ------------------------------------------------------------------ *
 * 3. WORK TASKS & PM INSTRUCTIONS
 * ------------------------------------------------------------------ */
@Component({
  selector: 'app-supervisor-tasks',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent, BzIconComponent, EmptyStateComponent, ImageUploadDropzoneComponent],
  template: `
    @if (!lockedProjectId()) {
      <div class="bz-page-head">
        <div>
          <h1 class="bz-page-title">Work Tasks &amp; Instructions</h1>
          <p class="bz-page-sub">
            Review Contractor PM work instructions, acknowledge readiness, flag field blockers, and upload completion photo evidence for PM inspection.
          </p>
        </div>
      </div>
    }

    <!-- Filters -->
    <div class="bz-card-compact mb-4 flex-between" style="flex-wrap: wrap; gap: 10px;">
      <div class="flex-row" style="gap: 6px; flex-wrap: wrap;">
        @for (opt of filterOptions; track opt.key) {
          <button
            type="button"
            class="bz-btn bz-btn-sm"
            [class.bz-btn-primary]="statusFilter() === opt.key"
            [class.bz-btn-secondary]="statusFilter() !== opt.key"
            (click)="statusFilter.set(opt.key)"
          >
            {{ opt.label }}
          </button>
        }
      </div>
      @if (!lockedProjectId()) {
        <select class="bz-select" style="max-width: 260px;" [ngModel]="siteFilter()" (ngModelChange)="siteFilter.set($event)">
          <option value="ALL">All Assigned Sites</option>
          @for (p of projects(); track p.id) {
            <option [value]="p.id">{{ p.title }}</option>
          }
        </select>
      }
    </div>

    @if (filteredTasks().length === 0) {
      <app-empty-state icon="clipboard" title="No Matching Work Tasks" description="Change your filter or wait for your Contractor PM to assign site work items." />
    } @else {
      <div style="display: grid; gap: 14px;">
        @for (t of filteredTasks(); track t.id) {
          <div
            class="bz-card"
            [style.borderLeft]="t.isRectificationTask ? '4px solid #DC2626' : (t.status === 'Completed' ? '4px solid #10B981' : '4px solid var(--bz-blue)')"
          >
            <div class="flex-between mb-2" style="flex-wrap: wrap; gap: 8px;">
              <div>
                <div class="flex-row" style="gap: 8px; align-items: center; flex-wrap: wrap;">
                  <h3 style="margin: 0; font-size: 16px; color: var(--bz-navy);">{{ t.title }}</h3>
                  @if (t.isRectificationTask) {
                    <span class="bz-badge bz-badge--danger" style="font-size: 10.5px; font-weight: 700;">
                      <app-bz-icon name="alert" [size]="11" /> Rectification Required
                    </span>
                  }
                </div>
                <div class="text-xs text-muted mt-1">
                  <strong>{{ projectTitle(t.projectId) }}</strong> &middot;
                  Milestone: <strong>{{ getMilestoneName(t.milestoneId) }}</strong> &middot;
                  Drawing: {{ t.linkedDocRevision || 'N/A' }} &middot;
                  Due {{ t.dueDate }}
                </div>
              </div>
              <div class="flex-row" style="gap: 6px; flex-wrap: wrap;">
                @if (t.ownerApprovalStatus === 'OwnerAccepted') {
                  <span class="bz-badge bz-badge--success" style="font-size: 11px; font-weight: 700;">
                    <app-bz-icon name="check" [size]="11" /> Owner Verified
                  </span>
                } @else if (t.ownerApprovalStatus === 'SubmittedForReview') {
                  <span class="bz-badge bz-badge--primary" style="font-size: 11px;">Submitted to PM / Owner Review</span>
                }
                <app-status-badge [status]="t.readinessState" />
                <app-status-badge [status]="t.status" />
              </div>
            </div>

            <div class="bz-card-compact mb-3" style="background: var(--bz-surface-muted); border-radius: 8px; padding: 10px 14px;">
              <strong style="color: var(--bz-navy); font-size: 12.5px;">PM Work Instruction:</strong>
              <p style="margin: 4px 0 0; font-size: 12.5px; color: #334155;">{{ t.instructionText }}</p>
            </div>

            @if (t.ownerApprovalStatus === 'ChangesRequested' && t.ownerFeedback) {
              <div class="mb-3" style="background: #FEF2F2; border: 1px solid #FCA5A5; border-radius: 8px; padding: 10px 12px; font-size: 12px; color: #991B1B;">
                <strong>PM / Review Feedback:</strong> {{ t.ownerFeedback }}
              </div>
            }

            @if (t.blockerNotes) {
              <div class="mb-3" style="background: #FFFBEB; border: 1px solid #FCD34D; border-radius: 8px; padding: 8px 12px; font-size: 12px; color: #92400E;">
                <strong>Reported Field Blocker:</strong> {{ t.blockerNotes }}
              </div>
            }

            @if (t.supervisorPhotoUrls && t.supervisorPhotoUrls.length > 0) {
              <div class="mb-3" style="background: #FAFBFD; border: 1px solid var(--bz-border); border-radius: 8px; padding: 10px 12px;">
                <div class="flex-between mb-2">
                  <span style="font-size: 12px; font-weight: 700; color: var(--bz-navy);">
                    Site Evidence Photos ({{ t.supervisorPhotoUrls.length }})
                  </span>
                  <span class="text-xs text-muted">Submitted to Contractor PM</span>
                </div>
                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                  @for (photo of t.supervisorPhotoUrls; track photo) {
                    <div
                      style="width: 78px; height: 60px; border-radius: 6px; overflow: hidden; border: 1px solid var(--bz-border); cursor: pointer; position: relative;"
                      (click)="previewImg.set(photo)"
                    >
                      <img [src]="photo" style="width: 100%; height: 100%; object-fit: cover;" alt="Site verification photo" />
                      <div style="position: absolute; bottom: 0; inset-inline: 0; background: rgba(0,0,0,0.6); color: #fff; font-size: 9px; text-align: center;">
                        Inspect
                      </div>
                    </div>
                  }
                </div>
                @if (t.supervisorCompletionNotes) {
                  <div class="text-xs text-muted mt-2" style="font-style: italic;">"{{ t.supervisorCompletionNotes }}"</div>
                }
              </div>
            }

            <!-- Flag Blocker Inline Panel -->
            @if (activeBlockerTaskId() === t.id) {
              <div class="bz-card-compact mb-3" style="background: #FFFBEB; border: 1px solid #FCD34D; border-radius: 10px; padding: 12px;">
                <strong style="color: #92400E; font-size: 13px;">Report Field Blocker to Contractor PM</strong>
                <div class="bz-grid bz-grid-2 mt-2">
                  <select class="bz-select" [(ngModel)]="blockerType">
                    <option value="BlockedMaterial">Waiting for Material Delivery</option>
                    <option value="BlockedDesign">Drawing / Detail Clarification Needed</option>
                    <option value="BlockedLabor">Crew / Trade Shortage</option>
                  </select>
                  <input class="bz-input" [(ngModel)]="blockerReason" placeholder="Explain site blocker clearly for PM..." />
                </div>
                <div class="flex-row mt-2" style="gap: 8px;">
                  <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="submitBlocker(t.id)">Send Blocker Alert to PM</button>
                  <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="activeBlockerTaskId.set(null)">Cancel</button>
                </div>
              </div>
            }

            <!-- Inline Complete Work & Attach Photos Panel -->
            @if (activeCompleteTaskId() === t.id) {
              <div class="bz-card-compact mb-3" style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 10px; padding: 14px;">
                <div class="flex-between mb-2">
                  <strong style="color: #166534; font-size: 13.5px;">Complete Work &amp; Submit Site Verification Photos</strong>
                  <span class="bz-badge bz-badge--success" style="font-size: 10px;">Internal PM Review</span>
                </div>
                <p class="text-xs text-muted mb-3">
                  Attach physical site proof and field check notes. Only the Contractor PM reviews and curates these before Owner publication.
                </p>

                <app-image-upload-dropzone
                  label="Site Verification Photos"
                  [required]="true"
                  [multiple]="true"
                  [photos]="selectedPhotosFor(t.id)"
                  (photosChange)="setPhotosForTask(t.id, $event)"
                />

                <div class="bz-field mb-3">
                  <label class="bz-label">Supervisor Field Execution Notes <span class="req">*</span></label>
                  <textarea
                    class="bz-textarea"
                    [ngModel]="completionNoteFor(t.id)"
                    (ngModelChange)="setCompletionNote(t.id, $event)"
                    placeholder="Record site measurements, level checks, and execution details..."
                  ></textarea>
                </div>

                <div class="flex-row" style="gap: 8px;">
                  <button
                    type="button"
                    class="bz-btn bz-btn-primary bz-btn-sm"
                    [disabled]="selectedPhotosFor(t.id).length === 0"
                    (click)="submitTaskWork(t.id)"
                  >
                    <app-bz-icon name="upload" [size]="13" /> Submit Work &amp; Photos to PM
                  </button>
                  <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="activeCompleteTaskId.set(null)">
                    Cancel
                  </button>
                </div>
              </div>
            }

            <!-- Card Footer Actions -->
            <div class="flex-between mt-2 pt-2" style="border-top: 1px dashed var(--bz-border); flex-wrap: wrap; gap: 8px;">
              <span class="text-xs text-muted">
                Instruction Ack:
                <strong>{{ t.instructionAcknowledged ? 'Acknowledged' : 'Pending Acknowledgement' }}</strong>
                @if (t.instructionAcknowledgedAt) {
                  <span> &middot; {{ formatDtTime(t.instructionAcknowledgedAt) }}</span>
                }
              </span>
              <div class="flex-row" style="gap: 8px; flex-wrap: wrap;">
                @if (!t.instructionAcknowledged) {
                  <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm bz-btn-touch" (click)="ack(t.id)">
                    Acknowledge Instruction
                  </button>
                }
                @if (t.status !== 'Completed') {
                  <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm bz-btn-touch" (click)="openBlocker(t.id)">
                    <app-bz-icon name="alert" [size]="13" /> Flag Blocker
                  </button>
                }
                @if (t.status !== 'Completed' && activeCompleteTaskId() !== t.id) {
                  <button type="button" class="bz-btn bz-btn-primary bz-btn-sm bz-btn-touch" (click)="openCompleteForm(t.id)">
                    <app-bz-icon name="camera" [size]="14" /> Complete &amp; Attach Photos
                  </button>
                } @else if (t.status === 'Completed' && activeCompleteTaskId() !== t.id) {
                  <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="openCompleteForm(t.id)">
                    <app-bz-icon name="plus" [size]="12" /> Add More Photos
                  </button>
                }
              </div>
            </div>
          </div>
        }
      </div>
    }

    @if (previewImg()) {
      <div
        style="position: fixed; inset: 0; background: rgba(15,23,42,0.85); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 20px;"
        (click)="previewImg.set(null)"
      >
        <div style="background: #fff; border-radius: 12px; max-width: 560px; width: 100%; overflow: hidden;" (click)="$event.stopPropagation()">
          <div class="flex-between" style="padding: 10px 14px; border-bottom: 1px solid var(--bz-border);">
            <strong style="font-size: 13.5px; color: var(--bz-navy);">Site Inspection Photo</strong>
            <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" (click)="previewImg.set(null)">
              <app-bz-icon name="x" [size]="16" />
            </button>
          </div>
          <img [src]="previewImg()" style="width: 100%; max-height: 440px; object-fit: contain; background: #0F172A;" alt="Inspection detail" />
        </div>
      </div>
    }
  `,
})
export class SupervisorTasksComponent implements OnInit {
  readonly store = inject(BuildZyncStoreService);
  readonly ops = inject(MockOperationsService);
  private readonly route = inject(ActivatedRoute);
  readonly formatDtTime = formatDateTime;
  readonly lockedProjectId = input<string | null>(null);

  readonly filterOptions: { key: 'ACTIVE' | 'DONE'; label: string }[] = [
    { key: 'ACTIVE', label: 'Active' },
    { key: 'DONE', label: 'Completed' },
  ];

  readonly siteFilter = signal<string>('ALL');
  readonly statusFilter = signal<'ACTIVE' | 'DONE'>('ACTIVE');
  readonly previewImg = signal<string | null>(null);
  readonly activeCompleteTaskId = signal<string | null>(null);
  readonly activeBlockerTaskId = signal<string | null>(null);

  blockerType: ProjectTask['readinessState'] = 'BlockedMaterial';
  blockerReason = '';

  private readonly taskPhotos: Record<string, string[]> = {};
  private readonly taskNotes: Record<string, string> = {};

  readonly projects = computed(() => this.store.visibleContractorProjects());
  readonly assignedIds = computed(() => new Set(this.store.assignedProjectIdsForStaff()));
  readonly milestones = computed(() => this.store.state().milestones);

  readonly filteredTasks = computed(() => {
    const sf = this.lockedProjectId() || this.siteFilter();
    const st = this.statusFilter();
    return this.store
      .state()
      .tasks.filter((t) => this.assignedIds().has(t.projectId))
      .filter((t) => sf === 'ALL' || t.projectId === sf)
      .filter((t) => (st === 'DONE' ? t.status === 'Completed' : t.status !== 'Completed'));
  });

  ngOnInit(): void {
    const site = this.route.snapshot.queryParamMap.get('site');
    if (site) this.siteFilter.set(site);
  }

  projectTitle(projectId: string): string {
    return this.projects().find((p) => p.id === projectId)?.title ?? 'Assigned Site';
  }

  getMilestoneName(milestoneId: string | null): string {
    if (!milestoneId) return 'General Tasks';
    const ms = this.milestones().find((m) => m.id === milestoneId);
    return ms ? `${ms.sequenceOrder}. ${ms.title}` : 'Milestone Task';
  }

  selectedPhotosFor(taskId: string): string[] {
    return this.taskPhotos[taskId] ?? [];
  }

  setPhotosForTask(taskId: string, urls: string[]): void {
    this.taskPhotos[taskId] = urls;
  }

  completionNoteFor(taskId: string): string {
    return (
      this.taskNotes[taskId] ??
      'Completed site execution and checked levels, tolerances, and finishes.'
    );
  }

  setCompletionNote(taskId: string, val: string): void {
    this.taskNotes[taskId] = val;
  }

  ack(id: string): void {
    this.ops.acknowledgeTaskInstruction(id);
  }

  openBlocker(taskId: string): void {
    this.activeCompleteTaskId.set(null);
    this.activeBlockerTaskId.set(taskId);
    this.blockerReason = '';
  }

  submitBlocker(taskId: string): void {
    const t = this.store.state().tasks.find((x) => x.id === taskId);
    if (!t) return;
    this.ops.updateTaskProgressState(taskId, t.status, this.blockerType, this.blockerReason || 'Site condition requires PM action.');
    this.activeBlockerTaskId.set(null);
  }

  openCompleteForm(taskId: string): void {
    this.activeBlockerTaskId.set(null);
    this.activeCompleteTaskId.set(taskId);
    if (!this.taskPhotos[taskId]) {
      this.taskPhotos[taskId] = [];
    }
    if (!this.taskNotes[taskId]) {
      this.taskNotes[taskId] = 'Completed site execution and checked levels, tolerances, and finishes.';
    }
  }

  submitTaskWork(taskId: string): void {
    this.ops.supervisorSubmitTaskWork({
      taskId,
      photoUrls: this.selectedPhotosFor(taskId),
      notes: this.completionNoteFor(taskId),
    });
    this.activeCompleteTaskId.set(null);
  }
}

/* ------------------------------------------------------------------ *
 * 4. WORKFORCE & ATTENDANCE (+ PM MUSTER VERIFICATION)
 * ------------------------------------------------------------------ */
@Component({
  selector: 'app-supervisor-attendance',
  standalone: true,
  imports: [FormsModule, BzIconComponent, StatusBadgeComponent, EmptyStateComponent, ImageUploadDropzoneComponent],
  template: `
    @if (!lockedProjectId()) {
      <div class="bz-page-head">
        <div>
          <h1 class="bz-page-title">Workforce Roll Call &amp; Attendance</h1>
          <p class="bz-page-sub">
            Log daily crew attendance per work stage and submit the morning muster photo to Contractor PM. Crew wage rates remain strictly confidential to PM.
          </p>
        </div>
      </div>
    }

    @if (projects().length === 0) {
      <app-empty-state icon="users" title="No Assigned Site" description="Attendance becomes available once a site is assigned to you." />
    } @else {
      <div class="bz-card mb-4">
        <div class="bz-grid" [class.bz-grid-3]="!lockedProjectId()" [class.bz-grid-2]="!!lockedProjectId()">
          @if (!lockedProjectId()) {
            <div class="bz-field" style="margin: 0;">
              <label class="bz-label">Assigned Project Site</label>
              <select class="bz-select" [(ngModel)]="selectedProjId" (ngModelChange)="onContextChange()">
                @for (p of projects(); track p.id) {
                  <option [value]="p.id">{{ p.title }}</option>
                }
              </select>
            </div>
          }
          <div class="bz-field" style="margin: 0;">
            <label class="bz-label">Attendance Date</label>
            <input type="date" class="bz-input" [(ngModel)]="selectedDate" (ngModelChange)="onContextChange()" />
          </div>
          <div class="bz-field" style="margin: 0;">
            <label class="bz-label">Active Work Stage (Milestone)</label>
            <select class="bz-select" [(ngModel)]="selectedStageId">
              <option value="">Auto-detect Active Stage</option>
              @for (m of projectMilestones(); track m.id) {
                <option [value]="m.id">{{ m.sequenceOrder }}. {{ m.title }}</option>
              }
            </select>
          </div>
        </div>
      </div>

      <!-- Morning Crew Muster Photo Submission -->
      <div class="bz-card mb-4" [style.borderLeft]="dayMuster()?.status === 'VerifiedLocked' ? '4px solid #10B981' : (dayMuster()?.status === 'FlaggedDiscrepancy' ? '4px solid #DC2626' : '4px solid var(--bz-orange)')">
        <div class="flex-between mb-2" style="flex-wrap: wrap; gap: 8px;">
          <div>
            <h2 class="bz-card-title" style="margin: 0;">Morning Crew Muster Proof ({{ selectedDate }})</h2>
            <p class="text-xs text-muted" style="margin: 2px 0 0;">
              Contractor PM verifies this crew photo before locking daily attendance for payroll claims.
            </p>
          </div>
          @if (dayMuster(); as dm) {
            <app-status-badge [status]="dm.status" />
          } @else {
            <span class="bz-badge bz-badge--muted">Not Submitted Yet</span>
          }
        </div>

        @if (dayMuster()?.status === 'VerifiedLocked') {
          <div class="bz-card-compact mt-2" style="background: #F0FDF4; border: 1px solid #BBF7D0; color: #166534; font-size: 12.5px;">
            Verified and locked by Contractor PM ({{ dayMuster()?.verifiedByPmName }}). Muster photo auto-purged after verification; attendance rows are locked.
          </div>
        } @else {
          @if (dayMuster()?.status === 'FlaggedDiscrepancy') {
            <div class="bz-card-compact mt-2 mb-3" style="background: #FEF2F2; border: 1px solid #FCA5A5; color: #991B1B; font-size: 12.5px;">
              <strong>PM Discrepancy Flag:</strong> {{ dayMuster()?.pmNotes || 'Please recount site crew and resubmit a clear muster photo.' }}
            </div>
          }

          <div class="mt-3">
            <app-image-upload-dropzone
              label="Morning Site Muster Photo"
              [required]="true"
              [multiple]="false"
              [photos]="musterPhotoUrl ? [musterPhotoUrl] : []"
              (photosChange)="onMusterPhotoChange($event)"
            />
            <div class="flex-between mt-3" style="justify-content: flex-end;">
              <button type="button" class="bz-btn bz-btn-navy bz-btn-touch" (click)="submitMuster()">
                <app-bz-icon name="camera" [size]="15" /> Submit Crew Muster to PM
              </button>
            </div>
          </div>
        }
      </div>

      @if (errorMsg()) {
        <div class="bz-card-compact mb-3" style="background: #FEF2F2; border: 1px solid #FCA5A5; color: #991B1B;">
          {{ errorMsg() }}
        </div>
      }

      <!-- Crew Attendance Grid (Zero Daily Wage Rates) -->
      @if (projectCrew().length === 0) {
        <app-empty-state icon="users" title="No Crew Assigned to Site" description="Contractor PM manages crew roster assignments for each site." />
      } @else {
        @for (w of projectCrew(); track w.id) {
          <div class="bz-card mb-2">
            <div class="flex-between" style="flex-wrap: wrap; gap: 10px;">
              <div>
                <strong style="color: var(--bz-navy); font-size: 14.5px;">{{ w.fullName }}</strong>
                <span class="bz-badge bz-badge--info" style="margin-left: 8px; font-size: 11px;">{{ w.trade }}</span>
                <div class="text-xs text-muted mt-1">
                  Today's Status:
                  @if (recordFor(w.id); as rec) {
                    <strong>{{ rec.status }} ({{ rec.hoursWorked }}h)</strong>
                    &middot; Logged by {{ rec.recordedByName }}
                  } @else {
                    <span>Not marked yet for {{ selectedDate }}</span>
                  }
                </div>
              </div>

              <div class="flex-row" style="gap: 6px; flex-wrap: wrap;">
                @if (recordFor(w.id)) {
                  <input
                    class="bz-input"
                    style="max-width: 190px; font-size: 12px; padding: 6px 10px;"
                    [(ngModel)]="correctionReasons[w.id]"
                    placeholder="Reason if changing..."
                    [disabled]="isDayLocked()"
                  />
                }
                <button
                  type="button"
                  class="bz-btn bz-btn-sm bz-btn-touch"
                  [class.bz-btn-primary]="recordFor(w.id)?.status === 'Present'"
                  [class.bz-btn-secondary]="recordFor(w.id)?.status !== 'Present'"
                  [disabled]="isDayLocked()"
                  (click)="mark(w.id, 'Present', 8)"
                >
                  Present (8h)
                </button>
                <button
                  type="button"
                  class="bz-btn bz-btn-sm bz-btn-touch"
                  [class.bz-btn-primary]="recordFor(w.id)?.status === 'HalfDay'"
                  [class.bz-btn-secondary]="recordFor(w.id)?.status !== 'HalfDay'"
                  [disabled]="isDayLocked()"
                  (click)="mark(w.id, 'HalfDay', 4)"
                >
                  Half Day (4h)
                </button>
                <button
                  type="button"
                  class="bz-btn bz-btn-sm bz-btn-touch"
                  [class.bz-btn-danger]="recordFor(w.id)?.status === 'Absent'"
                  [class.bz-btn-secondary]="recordFor(w.id)?.status !== 'Absent'"
                  [disabled]="isDayLocked()"
                  (click)="mark(w.id, 'Absent', 0)"
                >
                  Absent
                </button>
              </div>
            </div>
          </div>
        }
      }
    }
  `,
})
export class SupervisorAttendanceComponent implements OnInit {
  readonly store = inject(BuildZyncStoreService);
  readonly ops = inject(MockOperationsService);
  private readonly route = inject(ActivatedRoute);
  readonly lockedProjectId = input<string | null>(null);

  selectedProjId = '';
  selectedDate = TODAY_ISO();
  selectedStageId = '';
  musterPhotoUrl = '';
  correctionReasons: Record<string, string> = {};
  readonly errorMsg = signal('');

  onMusterPhotoChange(urls: string[]): void {
    this.musterPhotoUrl = urls[0] ?? '';
  }

  readonly projects = computed(() => this.store.visibleContractorProjects());
  readonly effectiveProjId = computed(() => this.lockedProjectId() || this.selectedProjId || this.projects()[0]?.id || '');

  readonly projectMilestones = computed(() =>
    this.store
      .state()
      .milestones.filter((m) => m.projectId === this.effectiveProjId())
      .sort((a, b) => a.sequenceOrder - b.sequenceOrder),
  );

  readonly projectCrew = computed(() =>
    this.store.state().workforce.filter((w) => w.projectId === this.effectiveProjId() && w.active),
  );

  readonly dayMuster = computed(() =>
    this.store
      .state()
      .attendanceMusters?.find((m) => m.projectId === this.effectiveProjId() && m.date === this.selectedDate) ?? null,
  );

  readonly isDayLocked = computed(() => this.dayMuster()?.status === 'VerifiedLocked');

  ngOnInit(): void {
    const site = this.route.snapshot.queryParamMap.get('site');
    if (site) this.selectedProjId = site;
  }

  onContextChange(): void {
    this.errorMsg.set('');
  }

  recordFor(workerId: string): AttendanceRecord | undefined {
    return this.store
      .state()
      .attendance.find(
        (a) => a.projectId === this.effectiveProjId() && a.workerId === workerId && a.date === this.selectedDate,
      );
  }

  mark(workerId: string, status: AttendanceRecord['status'], hoursWorked: number): void {
    this.errorMsg.set('');
    const pid = this.effectiveProjId();
    if (!pid) return;
    const existing = this.recordFor(workerId);
    const reason =
      existing && existing.status !== status
        ? this.correctionReasons[workerId]?.trim() || `Updated by Site Supervisor from ${existing.status} to ${status}`
        : undefined;

    const res = this.ops.recordAttendance({
      projectId: pid,
      workerId,
      date: this.selectedDate,
      status,
      hoursWorked,
      milestoneId: this.selectedStageId || undefined,
      correctionReason: reason,
    });
    if (!res.ok) {
      this.errorMsg.set(res.error || 'Could not update attendance.');
    }
  }

  submitMuster(): void {
    this.errorMsg.set('');
    const pid = this.effectiveProjId();
    if (!pid) return;
    const res = this.ops.submitAttendanceMuster({
      projectId: pid,
      date: this.selectedDate,
      musterPhotoUrl: this.musterPhotoUrl,
      milestoneId: this.selectedStageId || undefined,
    });
    if (!res.ok) {
      this.errorMsg.set(res.error || 'Failed to submit crew muster photo.');
    }
  }
}

/* ------------------------------------------------------------------ *
 * 5. DAILY SITE REPORTS
 * ------------------------------------------------------------------ */
@Component({
  selector: 'app-supervisor-reports',
  standalone: true,
  imports: [FormsModule, BzIconComponent, StatusBadgeComponent, EmptyStateComponent, ImageUploadDropzoneComponent],
  template: `
    @if (!lockedProjectId()) {
      <div class="bz-page-head">
        <div>
          <h1 class="bz-page-title">Daily Site Reports</h1>
          <p class="bz-page-sub">
            Submit daily progress quantities, weather impact, site blockers, and field photos to your Contractor PM for review.
          </p>
        </div>
      </div>
    }

    <div class="bz-grid bz-grid-2">
      <!-- Report Submission Form -->
      <div class="bz-card">
        <h2 class="bz-card-title mb-3">Log Daily Field Report</h2>

        @if (errorMsg()) {
          <div class="bz-card-compact mb-3" style="background: #FEF2F2; border: 1px solid #FCA5A5; color: #991B1B;">
            {{ errorMsg() }}
          </div>
        }

        <div class="bz-grid" [class.bz-grid-2]="!lockedProjectId()">
          @if (!lockedProjectId()) {
            <div class="bz-field">
              <label class="bz-label">Assigned Site <span class="req">*</span></label>
              <select class="bz-select" [(ngModel)]="projId">
                @for (p of projects(); track p.id) {
                  <option [value]="p.id">{{ p.title }}</option>
                }
              </select>
            </div>
          }
          <div class="bz-field">
            <label class="bz-label">Report Date <span class="req">*</span></label>
            <input type="date" class="bz-input" [(ngModel)]="reportDate" />
          </div>
        </div>

        <div class="bz-field">
          <label class="bz-label">Linked Work Task (Optional)</label>
          <select class="bz-select" [(ngModel)]="taskId">
            <option value="">General Site Activities</option>
            @for (t of siteTasks(); track t.id) {
              <option [value]="t.id">{{ t.title }}</option>
            }
          </select>
        </div>

        <!-- Trilingual Voice-to-Daily-Log Co-Pilot -->
        <div
          class="mb-3"
          style="background: linear-gradient(135deg, #EEF2FF 0%, #F8FAFC 100%); border: 1px solid #C7D2FE; border-radius: 10px; padding: 12px;"
        >
          <div class="flex-between mb-2" style="gap: 8px; flex-wrap: wrap;">
            <div class="flex-row" style="gap: 6px; align-items: center;">
              <span class="bz-badge" style="background: #4338CA; color: #fff; border-color: #4338CA; font-size: 10px;">
                <app-bz-icon name="mic" [size]="11" /> VOICE-TO-LOG BRIDGE
              </span>
              <span class="text-xs font-bold" style="color: #1E1B4B;">Speak in தமிழ் / සිංහල / EN</span>
            </div>
            <div class="flex-row" style="gap: 4px;">
              @for (lang of voiceLanguages; track lang) {
                <button
                  type="button"
                  class="bz-btn bz-btn-sm"
                  style="padding: 3px 9px; font-size: 11px; border-radius: 999px;"
                  [style.background]="voiceLang === lang ? '#4338CA' : '#FFFFFF'"
                  [style.color]="voiceLang === lang ? '#FFFFFF' : '#312E81'"
                  [style.border]="'1px solid ' + (voiceLang === lang ? '#4338CA' : '#C7D2FE')"
                  (click)="voiceLang = lang"
                >
                  {{ lang }}
                </button>
              }
            </div>
          </div>

          <input
            class="bz-input w-full mb-2"
            style="font-size: 12px; background: #fff;"
            [(ngModel)]="voiceSpokenText"
            [placeholder]="voicePlaceholder()"
          />

          <div class="flex-between" style="gap: 8px; flex-wrap: wrap;">
            <button
              type="button"
              class="bz-btn bz-btn-sm"
              [style.background]="isRecordingVoice() ? '#DC2626' : '#FFFFFF'"
              [style.color]="isRecordingVoice() ? '#FFFFFF' : '#312E81'"
              [style.border]="'1px solid ' + (isRecordingVoice() ? '#DC2626' : '#C7D2FE')"
              (click)="toggleVoiceRecording()"
            >
              <app-bz-icon name="mic" [size]="13" />
              {{ isRecordingVoice() ? 'Stop & Capture Voice' : 'Record Voice Note' }}
            </button>

            <button
              type="button"
              class="bz-btn bz-btn-sm"
              style="background: #4338CA; color: #fff; border: none; white-space: nowrap;"
              (click)="applyTrilingualVoiceLog()"
            >
              <app-bz-icon name="spark" [size]="13" /> Convert to Structured Log
            </button>
          </div>

          @if (lastParsedVoice(); as pv) {
            <div class="mt-2" style="background: #fff; border: 1px solid #E0E7FF; border-radius: 8px; padding: 8px 10px;">
              <div class="flex-between text-xs mb-1" style="color: #312E81;">
                <strong>Auto-Extracted Crew &amp; Materials</strong>
                <span class="bz-badge bz-badge--success" style="font-size: 9.5px;">Review &amp; Submit Below</span>
              </div>
              <div class="flex-row" style="gap: 6px; flex-wrap: wrap;">
                <span class="bz-badge" style="background: #F1F5F9; color: #0F172A; font-size: 10.5px;">Crew: {{ pv.crewSummary }}</span>
                <span class="bz-badge" style="background: #F1F5F9; color: #0F172A; font-size: 10.5px;">Materials: {{ pv.materialsMentioned }}</span>
              </div>
            </div>
          }
        </div>

        <div class="bz-field">
          <label class="bz-label">Work Summary <span class="req">*</span></label>
          <textarea class="bz-textarea" [(ngModel)]="summary" placeholder="Describe site work completed today..."></textarea>
        </div>

        <div class="bz-grid bz-grid-3">
          <div class="bz-field">
            <label class="bz-label">Quantities Completed <span class="req">*</span></label>
            <input class="bz-input" [(ngModel)]="qty" placeholder="e.g., 42 sq.m Plastering" />
          </div>
          <div class="bz-field">
            <label class="bz-label">Weather Condition</label>
            <select class="bz-select" [(ngModel)]="weather">
              <option value="Clear">Clear</option>
              <option value="Cloudy">Cloudy</option>
              <option value="Heavy Rain">Heavy Rain</option>
            </select>
          </div>
          <div class="bz-field">
            <label class="bz-label">Weather Delay (Hours)</label>
            <input type="number" min="0" class="bz-input" [(ngModel)]="delayHrs" />
          </div>
        </div>

        <div class="bz-field">
          <label class="bz-label">Site Blocker / Safety Notes (Optional)</label>
          <input class="bz-input" [(ngModel)]="blockerNotes" placeholder="Note access restrictions, tool shortages, or safety checks..." />
        </div>

        <div class="bz-field">
          <app-image-upload-dropzone
            label="Field Progress Photos"
            [multiple]="true"
            [photos]="selectedPhotos"
            (photosChange)="selectedPhotos = $event"
          />
        </div>

        <button type="button" class="bz-btn bz-btn-primary bz-btn-touch w-full" (click)="submit()">
          <app-bz-icon name="upload" [size]="15" /> Submit Daily Report to PM
        </button>
      </div>

      <!-- Recent Logs Feed -->
      <div class="bz-card">
        <h2 class="bz-card-title mb-3">Submitted Site Logs</h2>
        @if (reports().length === 0) {
          <app-empty-state icon="audit" title="No Daily Reports Yet" description="Submit today's site work log to notify your Contractor PM." />
        } @else {
          @for (r of reports(); track r.id) {
            <div class="bz-card-compact mb-2">
              <div class="flex-between mb-1">
                <strong>{{ r.reportDate }} &middot; {{ projectTitle(r.projectId) }}</strong>
                <app-status-badge [status]="r.pmReviewStatus" />
              </div>
              <div class="text-xs text-muted mb-1">
                Weather: {{ r.weather }} ({{ r.delayHours }}h delay) &middot; By {{ r.submittedByName }}
              </div>
              <div class="text-sm">{{ r.workSummary }}</div>
              <div class="text-xs font-bold mt-1" style="color: var(--bz-navy);">Qty: {{ r.quantitiesCompleted }}</div>
              @if (r.blockerNotes) {
                <div class="text-xs mt-1" style="color: #B45309;">Blocker Note: {{ r.blockerNotes }}</div>
              }
              @if (r.pmComment) {
                <div class="text-xs mt-2" style="background: #F8FAFC; border-left: 3px solid var(--bz-blue); padding: 6px 8px;">
                  <strong>PM Review Note:</strong> {{ r.pmComment }}
                </div>
              }
            </div>
          }
        }
      </div>
    </div>
  `,
})
export class SupervisorDailyReportsComponent implements OnInit {
  readonly store = inject(BuildZyncStoreService);
  readonly ops = inject(MockOperationsService);
  readonly execAi = inject(ExecutionAiService);
  private readonly route = inject(ActivatedRoute);
  readonly lockedProjectId = input<string | null>(null);

  readonly voiceLanguages: TrilingualLang[] = ['தமிழ்', 'සිංහල', 'EN'];
  voiceLang: TrilingualLang = 'தமிழ்';
  voiceSpokenText = '';
  readonly isRecordingVoice = signal(false);
  readonly lastParsedVoice = signal<ParsedVoiceDailyLog | null>(null);

  projId = '';
  taskId = '';
  reportDate = TODAY_ISO();
  summary = '';
  qty = '';
  weather: 'Clear' | 'Cloudy' | 'Heavy Rain' = 'Clear';
  delayHrs = 0;
  blockerNotes = '';
  selectedPhotos: string[] = [];
  readonly errorMsg = signal('');

  voicePlaceholder(): string {
    if (this.voiceLang === 'தமிழ்') return 'தமிழ் voice note / text type or press Record Voice Note...';
    if (this.voiceLang === 'සිංහල') return 'සිංහල voice note / text type or press Record Voice Note...';
    return 'Press Record Voice Note or type short site update...';
  }

  toggleVoiceRecording(): void {
    const next = !this.isRecordingVoice();
    this.isRecordingVoice.set(next);
    if (!next) {
      if (!this.voiceSpokenText.trim()) {
        this.voiceSpokenText = this.execAi.parseTrilingualDailyVoice(this.voiceLang, '').originalTranscript;
      }
      this.applyTrilingualVoiceLog();
    }
  }

  applyTrilingualVoiceLog(): void {
    const parsed = this.execAi.parseTrilingualDailyVoice(this.voiceLang, this.voiceSpokenText);
    this.summary = parsed.workSummary;
    this.qty = parsed.quantitiesCompleted;
    this.weather = parsed.weather;
    this.delayHrs = parsed.delayHours;
    this.lastParsedVoice.set(parsed);
  }

  readonly projects = computed(() => this.store.visibleContractorProjects());
  readonly assignedIds = computed(() => new Set(this.store.assignedProjectIdsForStaff()));
  readonly effectiveProjId = computed(() => this.lockedProjectId() || this.projId || this.projects()[0]?.id || '');
  readonly siteTasks = computed(() =>
    this.store.state().tasks.filter((t) => t.projectId === this.effectiveProjId()),
  );
  readonly reports = computed(() => {
    const lp = this.lockedProjectId();
    return this.store
      .state()
      .dailyReports.filter((r) => this.assignedIds().has(r.projectId) && (!lp || r.projectId === lp));
  });

  ngOnInit(): void {
    const site = this.route.snapshot.queryParamMap.get('site');
    if (site) this.projId = site;
  }

  projectTitle(projectId: string): string {
    return this.projects().find((p) => p.id === projectId)?.title ?? 'Assigned Site';
  }

  submit(): void {
    this.errorMsg.set('');
    const targetProj = this.effectiveProjId();
    if (!targetProj) return;
    const res = this.ops.submitDailySiteReport({
      projectId: targetProj,
      taskId: this.taskId || null,
      reportDate: this.reportDate || TODAY_ISO(),
      workSummary: this.summary,
      quantitiesCompleted: this.qty || 'General Site Execution',
      weather: this.weather,
      delayHours: Number(this.delayHrs) || 0,
      blockerNotes: this.blockerNotes.trim() || null,
      photoUrls: this.selectedPhotos,
    });
    if (res.ok) {
      this.summary = '';
      this.qty = '';
      this.blockerNotes = '';
      this.delayHrs = 0;
      this.selectedPhotos = [];
    } else {
      this.errorMsg.set(res.error || 'Could not submit daily report.');
    }
  }
}

/* ------------------------------------------------------------------ *
 * 6. MATERIALS & SITE GATE RECEIPTS (STRICT COMMERCIAL REDACTION)
 * ------------------------------------------------------------------ */
interface GateDeliveryFormState {
  deliveryNoteNo: string;
  acceptedQty: number;
  damagedQty: number;
  photoUrl: string;
  notes: string;
}

@Component({
  selector: 'app-supervisor-gate-receipts',
  standalone: true,
  imports: [FormsModule, BzIconComponent, StatusBadgeComponent, EmptyStateComponent, ImageUploadDropzoneComponent],
  template: `
    @if (!lockedProjectId()) {
      <div class="bz-page-head">
        <div>
          <h1 class="bz-page-title">Site Gate Material Receipts</h1>
          <p class="bz-page-sub">
            Verify physical deliveries against expected Purchase Order quantities with photo proof, and raise material requests to your Contractor PM.
          </p>
        </div>
        <select class="bz-select" style="max-width: 260px;" [ngModel]="siteFilter()" (ngModelChange)="siteFilter.set($event)">
          <option value="ALL">All Assigned Sites</option>
          @for (p of assignedProjects(); track p.id) {
            <option [value]="p.id">{{ p.title }}</option>
          }
        </select>
      </div>
    }

    <!-- Confidentiality Banner -->
    <div class="bz-card-compact mb-4" style="background: #EFF6FF; border: 1px solid #BFDBFE; color: #1E3A8A; display: flex; gap: 10px; align-items: center;">
      <app-bz-icon name="shield" [size]="17" />
      <span class="text-xs">
        <strong>Commercial Redaction Enforced:</strong> Supplier pricing, rates, and PO totals are confidential to Contractor PM &amp; Finance. Verify physical quantities, delivery notes, and damaged stock only.
      </span>
    </div>

    <!-- Clean 2-Tab Execution Bar -->
    <div class="flex-row mb-4" style="gap: 8px;">
      <button
        type="button"
        class="bz-btn bz-btn-touch"
        [class.bz-btn-primary]="activeSubTab() === 'deliveries'"
        [class.bz-btn-secondary]="activeSubTab() !== 'deliveries'"
        (click)="activeSubTab.set('deliveries')"
      >
        <app-bz-icon name="truck" [size]="15" /> Gate Deliveries ({{ expectedPos().length }})
      </button>
      <button
        type="button"
        class="bz-btn bz-btn-touch"
        [class.bz-btn-primary]="activeSubTab() === 'requests'"
        [class.bz-btn-secondary]="activeSubTab() !== 'requests'"
        (click)="activeSubTab.set('requests')"
      >
        <app-bz-icon name="plus" [size]="15" /> Material Requisitions ({{ matReqs().length }})
      </button>
    </div>

    @if (err()) {
      <div class="bz-card-compact mb-3" style="background: #FEF2F2; border: 1px solid #FCA5A5; color: #991B1B;">
        {{ err() }}
      </div>
    }

    @if (activeSubTab() === 'deliveries') {
      @if (expectedPos().length === 0) {
        <app-empty-state icon="truck" title="No Pending Gate Deliveries" description="All active Purchase Orders for your assigned sites have been delivered or are awaiting PM issuance." />
      } @else {
        @for (po of expectedPos(); track po.id) {
          <div class="bz-card mb-3" style="border-left: 4px solid var(--bz-orange);">
            <div class="flex-between mb-2" style="flex-wrap: wrap; gap: 8px;">
              <div>
                <strong style="font-size: 15px; color: var(--bz-navy);">{{ po.poNumber }} &middot; {{ po.materialName }}</strong>
                <div class="text-xs text-muted mt-1">
                  {{ projectTitle(po.projectId) }} &middot;
                  Vendor: {{ po.vendorName }} &middot;
                  Ordered: <strong>{{ po.orderedQty }} {{ po.unit }}</strong> &middot;
                  Received So Far: <strong>{{ receivedForPo(po.id) }} {{ po.unit }}</strong> &middot;
                  Remaining: <strong>{{ remainingForPo(po.id, po.orderedQty) }} {{ po.unit }}</strong> &middot;
                  ETA {{ po.expectedDeliveryDate }}
                </div>
                @if (po.selectedSpecification) {
                  <div class="text-xs mt-1" style="color: #0369A1;">
                    Spec to Verify: <strong>{{ po.selectedSpecification }}</strong>
                  </div>
                }
              </div>
              <app-status-badge [status]="po.status" />
            </div>

            <div class="bz-grid bz-grid-4 mt-3">
              <div class="bz-field" style="margin: 0;">
                <label class="bz-label">Delivery Note No <span class="req">*</span></label>
                <input
                  class="bz-input"
                  [ngModel]="formFor(po.id, po.orderedQty).deliveryNoteNo"
                  (ngModelChange)="updateForm(po.id, po.orderedQty, { deliveryNoteNo: $event })"
                  placeholder="e.g., DN-9042"
                />
              </div>
              <div class="bz-field" style="margin: 0;">
                <label class="bz-label">Accepted Qty ({{ po.unit }}) <span class="req">*</span></label>
                <input
                  type="number"
                  min="0"
                  class="bz-input"
                  [ngModel]="formFor(po.id, po.orderedQty).acceptedQty"
                  (ngModelChange)="updateForm(po.id, po.orderedQty, { acceptedQty: +$event })"
                />
              </div>
              <div class="bz-field" style="margin: 0;">
                <label class="bz-label">Damaged / Short Qty</label>
                <input
                  type="number"
                  min="0"
                  class="bz-input"
                  [ngModel]="formFor(po.id, po.orderedQty).damagedQty"
                  (ngModelChange)="updateForm(po.id, po.orderedQty, { damagedQty: +$event })"
                />
              </div>
              <div class="bz-field" style="margin: 0;">
                <label class="bz-label">Gate Inspection Notes</label>
                <input
                  class="bz-input"
                  [ngModel]="formFor(po.id, po.orderedQty).notes"
                  (ngModelChange)="updateForm(po.id, po.orderedQty, { notes: $event })"
                  placeholder="Condition / shortage note..."
                />
              </div>
            </div>

            <div class="mt-3">
              <app-image-upload-dropzone
                label="Gate Delivery / Weighbridge Photo"
                [required]="true"
                [multiple]="false"
                [photos]="formFor(po.id, po.orderedQty).photoUrl ? [formFor(po.id, po.orderedQty).photoUrl] : []"
                (photosChange)="updateForm(po.id, po.orderedQty, { photoUrl: $event[0] ?? '' })"
              />
              <div class="flex-between mt-3" style="justify-content: flex-end;">
                <button type="button" class="bz-btn bz-btn-primary bz-btn-touch" (click)="attest(po.id, po.orderedQty)">
                  <app-bz-icon name="check" [size]="15" /> Confirm Gate Delivery Receipt
                </button>
              </div>
            </div>
          </div>
        }
      }

      <!-- Receipt Audit Ledger -->
      <div class="bz-card mt-4">
        <h2 class="bz-card-title mb-3">Verified Physical Gate Receipts</h2>
        @if (receipts().length === 0) {
          <div class="text-sm text-muted">No physical receipts verified yet.</div>
        } @else {
          @for (r of receipts(); track r.id) {
            <div class="bz-card-compact mb-2 flex-between" style="flex-wrap: wrap; gap: 8px;">
              <div>
                <strong>{{ r.poNumber }} &middot; DN: {{ r.deliveryNoteNo }}</strong> ({{ r.materialName }})
                <div class="text-xs text-muted">
                  Accepted: <strong>{{ r.acceptedQty }}</strong> &middot; Damaged/Rejected: <strong>{{ r.damagedQty + r.rejectedQty }}</strong> &middot;
                  {{ r.receivedDate }} &middot; By {{ r.attestedByName }}
                </div>
              </div>
              <app-status-badge [status]="r.pmDisputed ? 'Disputed' : 'Approved'" />
            </div>
          }
        }
      </div>
    } @else {
      <!-- Material Request Submission & Tracking -->
      <div class="bz-grid bz-grid-2">
        <div class="bz-card">
          <h2 class="bz-card-title mb-3">Request Site Materials from PM</h2>
          <p class="text-xs text-muted mb-3">
            PM reviews site requisitions, obtains vendor quotes, handles any Owner finish choices, and issues the Purchase Order.
          </p>

          @if (!lockedProjectId()) {
            <div class="bz-field">
              <label class="bz-label">Assigned Site <span class="req">*</span></label>
              <select class="bz-select" [(ngModel)]="reqProjId">
                @for (p of assignedProjects(); track p.id) {
                  <option [value]="p.id">{{ p.title }}</option>
                }
              </select>
            </div>
          }
          <div class="bz-field">
            <label class="bz-label">Linked Work Task</label>
            <select class="bz-select" [(ngModel)]="reqTaskId">
              <option value="">General Site Consumption</option>
              @for (t of tasksForReqProj(); track t.id) {
                <option [value]="t.id">{{ t.title }}</option>
              }
            </select>
          </div>
          <div class="bz-field">
            <label class="bz-label">Material Description <span class="req">*</span></label>
            <input class="bz-input" [(ngModel)]="reqMatName" placeholder="e.g., Tokyo Super OPC Cement (50kg Bags)" />
          </div>
          <div class="bz-grid bz-grid-3">
            <div class="bz-field">
              <label class="bz-label">Quantity <span class="req">*</span></label>
              <input type="number" min="1" class="bz-input" [(ngModel)]="reqQty" />
            </div>
            <div class="bz-field">
              <label class="bz-label">Unit</label>
              <input class="bz-input" [(ngModel)]="reqUnit" placeholder="Bags / Tons / Cubes" />
            </div>
            <div class="bz-field">
              <label class="bz-label">Need By Date</label>
              <input type="date" class="bz-input" [(ngModel)]="reqNeedByDate" />
            </div>
          </div>
          <div class="bz-field">
            <label class="bz-label">Technical Specification / Grade Notes</label>
            <input class="bz-input" [(ngModel)]="reqNotes" placeholder="Grade, brand preference, or site storage notes..." />
          </div>
          <button type="button" class="bz-btn bz-btn-primary bz-btn-touch w-full" (click)="submitMatReq()">
            Send Requisition to Contractor PM
          </button>
        </div>

        <div class="bz-card">
          <h2 class="bz-card-title mb-3">Site Material Requisition Tracker</h2>
          @if (matReqs().length === 0) {
            <app-empty-state icon="truck" title="No Requisitions Submitted" description="Submit a site material request for your assigned package." />
          } @else {
            @for (mr of matReqs(); track mr.id) {
              <div class="bz-card-compact mb-2">
                <div class="flex-between mb-1">
                  <strong>{{ mr.materialName }} ({{ mr.requestedQty }} {{ mr.unit }})</strong>
                  <app-status-badge [status]="mr.status" />
                </div>
                <div class="text-xs text-muted">
                  {{ projectTitle(mr.projectId) }} &middot; Task: {{ mr.taskTitle }} &middot; Need by {{ mr.needByDate }}
                </div>
                @if (mr.selectedOptionName) {
                  <div class="text-xs mt-1" style="color: #047857; font-weight: 600;">
                    Approved Finish Spec: {{ mr.selectedOptionName }}
                  </div>
                }
                @if (mr.pmDecisionNotes) {
                  <div class="text-xs mt-1 text-muted">PM Note: {{ mr.pmDecisionNotes }}</div>
                }
              </div>
            }
          }
        </div>
      </div>
    }
  `,
})
export class SupervisorGateReceiptsComponent implements OnInit {
  readonly store = inject(BuildZyncStoreService);
  readonly gov = inject(MockCommercialGovernanceService);
  private readonly route = inject(ActivatedRoute);
  readonly lockedProjectId = input<string | null>(null);

  readonly activeSubTab = signal<'deliveries' | 'requests'>('deliveries');
  readonly siteFilter = signal<string>('ALL');
  readonly err = signal('');

  private readonly forms: Record<string, GateDeliveryFormState> = {};

  reqProjId = '';
  reqTaskId = '';
  reqMatName = '';
  reqQty = 20;
  reqUnit = 'Bags';
  reqNeedByDate = TODAY_ISO();
  reqNotes = '';

  readonly assignedProjects = computed(() => this.store.visibleContractorProjects());
  readonly assignedIds = computed(() => new Set(this.store.assignedProjectIdsForStaff()));
  readonly effectiveSiteFilter = computed(() => this.lockedProjectId() || this.siteFilter());

  readonly expectedPos = computed(() => {
    const sf = this.effectiveSiteFilter();
    return this.store
      .state()
      .purchaseOrders.filter((po) => this.assignedIds().has(po.projectId) && po.status !== 'Delivered' && po.status !== 'Closed')
      .filter((po) => sf === 'ALL' || po.projectId === sf);
  });

  readonly receipts = computed(() => {
    const sf = this.effectiveSiteFilter();
    return this.store
      .state()
      .materialReceipts.filter((r) => this.assignedIds().has(r.projectId))
      .filter((r) => sf === 'ALL' || r.projectId === sf);
  });

  readonly matReqs = computed(() => {
    const sf = this.effectiveSiteFilter();
    return this.store
      .state()
      .materialRequests.filter((m) => this.assignedIds().has(m.projectId))
      .filter((m) => sf === 'ALL' || m.projectId === sf);
  });

  readonly tasksForReqProj = computed(() => {
    const pid = this.lockedProjectId() || this.reqProjId || this.assignedProjects()[0]?.id || '';
    return this.store.state().tasks.filter((t) => t.projectId === pid);
  });

  ngOnInit(): void {
    const site = this.route.snapshot.queryParamMap.get('site');
    if (site) {
      this.siteFilter.set(site);
      this.reqProjId = site;
    }
  }

  projectTitle(projectId: string): string {
    return this.assignedProjects().find((p) => p.id === projectId)?.title ?? 'Assigned Site';
  }

  receivedForPo(poId: string): number {
    return this.store
      .state()
      .materialReceipts.filter((r) => r.poId === poId)
      .reduce((sum, r) => sum + r.acceptedQty, 0);
  }

  remainingForPo(poId: string, orderedQty: number): number {
    return Math.max(0, orderedQty - this.receivedForPo(poId));
  }

  formFor(poId: string, orderedQty: number): GateDeliveryFormState {
    if (!this.forms[poId]) {
      this.forms[poId] = {
        deliveryNoteNo: '',
        acceptedQty: this.remainingForPo(poId, orderedQty) || orderedQty,
        damagedQty: 0,
        photoUrl: '',
        notes: 'Checked quantity and condition at site gate.',
      };
    }
    return this.forms[poId];
  }

  updateForm(poId: string, orderedQty: number, patch: Partial<GateDeliveryFormState>): void {
    const cur = this.formFor(poId, orderedQty);
    this.forms[poId] = { ...cur, ...patch };
  }

  attest(poId: string, orderedQty: number): void {
    this.err.set('');
    const f = this.formFor(poId, orderedQty);
    const dmg = Math.max(0, Number(f.damagedQty) || 0);
    const acc = Math.max(0, Number(f.acceptedQty) || 0);
    const res = this.gov.attestPhysicalMaterialReceipt({
      poId,
      deliveryNoteNo: f.deliveryNoteNo,
      acceptedQty: acc,
      rejectedQty: 0,
      damagedQty: dmg,
      photoUrl: f.photoUrl,
      notes: f.notes || (dmg > 0 ? `Site Supervisor reported ${dmg} damaged/short units.` : 'Gate inspection passed with photo evidence.'),
    });
    if (res.ok) {
      delete this.forms[poId];
    } else {
      this.err.set(res.error || 'Gate receipt verification failed.');
    }
  }

  submitMatReq(): void {
    this.err.set('');
    const projId = this.lockedProjectId() || this.reqProjId || this.assignedProjects()[0]?.id;
    if (!projId) return;
    const res = this.gov.createMaterialRequest({
      projectId: projId,
      taskId: this.reqTaskId || (this.tasksForReqProj()[0]?.id ?? ''),
      materialName: this.reqMatName,
      specification: this.reqNotes || 'Standard Grade SLS Certified',
      unit: this.reqUnit,
      requestedQty: Number(this.reqQty) || 0,
      needByDate: this.reqNeedByDate || TODAY_ISO(),
      requiresOwnerSelection: false,
    });
    if (res.ok) {
      this.reqMatName = '';
      this.reqNotes = '';
    } else {
      this.err.set(res.error || 'Failed to submit material requisition.');
    }
  }
}

/* ------------------------------------------------------------------ *
 * 7. SITE DRAWINGS (READ-ONLY TECHNICAL VIEWER — NO CONTRACTS/BOQ)
 * ------------------------------------------------------------------ */
@Component({
  selector: 'app-supervisor-drawings-view',
  standalone: true,
  imports: [FormsModule, BzIconComponent, StatusBadgeComponent, EmptyStateComponent, DocumentPreviewModalComponent],
  template: `
    @if (!lockedProjectId()) {
      <div class="bz-page-head">
        <div>
          <h1 class="bz-page-title">Site Drawings &amp; Technical Sheets (Read-Only)</h1>
          <p class="bz-page-sub">
            Inspect active architectural, structural, and MEP site drawings. Only Contractor PM can upload, revise, or publish project documents.
          </p>
        </div>
        <select class="bz-select" style="max-width: 260px;" [ngModel]="siteFilter()" (ngModelChange)="siteFilter.set($event)">
          <option value="ALL">All Assigned Sites</option>
          @for (p of projects(); track p.id) {
            <option [value]="p.id">{{ p.title }}</option>
          }
        </select>
      </div>
    }

    @if (docs().length === 0) {
      <app-empty-state icon="file" title="No Technical Drawings Found" description="Your Contractor PM has not uploaded site construction sheets for this site yet." />
    } @else {
      @for (doc of docs(); track doc.id) {
        <div class="bz-card mb-3">
          <div class="flex-between mb-2">
            <div>
              <strong>{{ doc.title }}</strong>
              <div class="text-xs text-muted">{{ projectTitle(doc.projectId) }}</div>
            </div>
            <span class="bz-badge bz-badge--info">{{ doc.category }}</span>
          </div>
          @for (rev of doc.revisions; track rev.id) {
            <div class="bz-card-compact mb-2 flex-between" style="flex-wrap: wrap; gap: 8px;">
              <div>
                <strong>{{ rev.revision }}</strong> &middot; {{ rev.fileName }}
                <div class="text-xs text-muted">Uploaded {{ rev.uploadedAt }} by {{ rev.uploadedByName }}</div>
              </div>
              <div class="flex-row" style="gap: 8px;">
                <app-status-badge [status]="rev.isWithdrawn ? 'Withdrawn' : rev.isSuperseded ? 'Expired' : 'Active'" />
                <button
                  type="button"
                  class="bz-btn bz-btn-secondary bz-btn-sm bz-btn-touch"
                  [disabled]="rev.isWithdrawn"
                  (click)="previewName.set(rev.fileName)"
                >
                  <app-bz-icon name="eye" [size]="15" /> View Sheet
                </button>
              </div>
            </div>
          }
        </div>
      }
    }

    @if (previewName()) {
      <app-document-preview-modal [title]="previewName()" [fileName]="previewName()" (close)="previewName.set('')" />
    }
  `,
})
export class SupervisorDrawingsViewComponent implements OnInit {
  readonly store = inject(BuildZyncStoreService);
  private readonly route = inject(ActivatedRoute);
  readonly lockedProjectId = input<string | null>(null);

  readonly previewName = signal('');
  readonly siteFilter = signal('ALL');
  readonly projects = computed(() => this.store.visibleContractorProjects());
  readonly assignedIds = computed(() => new Set(this.store.assignedProjectIdsForStaff()));

  readonly docs = computed(() => {
    const sf = this.lockedProjectId() || this.siteFilter();
    return this.store
      .state()
      .documents.filter((d) => this.assignedIds().has(d.projectId) && TECHNICAL_DOC_CATEGORIES.has(d.category))
      .filter((d) => sf === 'ALL' || d.projectId === sf);
  });

  ngOnInit(): void {
    const site = this.route.snapshot.queryParamMap.get('site');
    if (site) this.siteFilter.set(site);
  }

  projectTitle(projectId: string): string {
    return this.projects().find((p) => p.id === projectId)?.title ?? 'Assigned Site';
  }
}

/* ------------------------------------------------------------------ *
 * 8. INTERNAL TEAM CHAT (PM & SITE SUPERVISOR ONLY)
 * ------------------------------------------------------------------ */
@Component({
  selector: 'app-supervisor-team-chat',
  standalone: true,
  imports: [FormsModule, BzIconComponent, EmptyStateComponent],
  template: `
    @if (!lockedProjectId()) {
      <div class="bz-page-head">
        <div>
          <h1 class="bz-page-title">Internal Site Team Chat</h1>
          <p class="bz-page-sub">
            Private internal coordination channel with your Contractor PM. Project Owners cannot view messages posted here.
          </p>
        </div>
      </div>
    }

    @if (projects().length === 0) {
      <app-empty-state icon="chat" title="No Active Site Channel" description="Internal team chat unlocks once a site is assigned to you." />
    } @else {
      <div class="bz-card">
        <div class="flex-between mb-3" style="flex-wrap: wrap; gap: 10px;">
          @if (!lockedProjectId()) {
            <div class="bz-field" style="margin: 0; min-width: 260px; flex: 1;">
              <label class="bz-label">Assigned Site Internal Channel</label>
              <select class="bz-select" [(ngModel)]="selectedProjId">
                @for (p of projects(); track p.id) {
                  <option [value]="p.id">{{ p.title }} (Internal PM &amp; Supervisor Channel)</option>
                }
              </select>
            </div>
          } @else {
            <strong>Internal PM &amp; Supervisor Channel</strong>
          }
          <div class="flex-row" style="gap: 6px; flex-wrap: wrap;">
            <div class="flex-row" style="gap: 4px; align-items: center;">
              <span class="text-xs text-muted font-bold">Read:</span>
              @for (lang of readLangs; track lang) {
                <button
                  type="button"
                  class="bz-btn bz-btn-sm"
                  style="padding: 2px 8px; font-size: 10.5px; border-radius: 999px;"
                  [style.background]="readLang() === lang ? '#4338CA' : '#FFFFFF'"
                  [style.color]="readLang() === lang ? '#FFFFFF' : '#312E81'"
                  [style.border]="'1px solid ' + (readLang() === lang ? '#4338CA' : '#CBD5E1')"
                  (click)="readLang.set(lang)"
                >
                  {{ lang }}
                </button>
              }
            </div>
            <span class="bz-badge bz-badge--success">Internal Only &middot; Owner Hidden</span>
          </div>
        </div>

        <div style="display: grid; gap: 8px; max-height: 380px; overflow-y: auto; margin-bottom: 12px;">
          @if (messages().length === 0) {
            <div class="text-sm text-muted" style="padding: 18px 0;">
              No internal messages yet for this site. Send an operational update or site delivery question to your Contractor PM.
            </div>
          } @else {
            @for (m of messages(); track m.id) {
              <div class="bz-card-compact" style="background: var(--bz-surface-muted);">
                <div class="flex-between text-xs">
                  <strong>{{ m.senderName }} ({{ m.senderRole }})</strong>
                  <span class="text-muted">{{ formatDtTime(m.timestamp) }}</span>
                </div>
                <div class="text-sm mt-2">{{ m.text }}</div>
                @if (readLang() !== 'Original') {
                  <div class="text-xs mt-1" style="color: #4338CA; background: #EEF2FF; border-radius: 6px; padding: 4px 8px;">
                    {{ translatedPreview(m.text) }}
                  </div>
                }
              </div>
            }
          }
        </div>

        <div class="flex-row" style="gap: 8px; flex-wrap: wrap;">
          <input class="bz-input" style="flex: 1; min-width: 220px;" [(ngModel)]="chatText" placeholder="Message Contractor PM about site tasks, crew, or gate deliveries..." (keyup.enter)="send()" />
          <button
            type="button"
            class="bz-btn bz-btn-secondary bz-btn-sm"
            [style.background]="chatVoiceRecording() ? '#DC2626' : '#EEF2FF'"
            [style.color]="chatVoiceRecording() ? '#FFFFFF' : '#4338CA'"
            [style.borderColor]="chatVoiceRecording() ? '#DC2626' : '#C7D2FE'"
            (click)="toggleChatVoice()"
          >
            <app-bz-icon name="mic" [size]="13" /> {{ chatVoiceRecording() ? 'Stop & Capture' : 'Voice' }}
          </button>
          <button
            type="button"
            class="bz-btn bz-btn-secondary bz-btn-sm"
            style="border-color: #C7D2FE; color: #4338CA; background: #EEF2FF;"
            (click)="translateDraftToEnglish()"
          >
            <app-bz-icon name="spark" [size]="13" /> Translate EN
          </button>
          <button type="button" class="bz-btn bz-btn-primary bz-btn-touch" (click)="send()">
            <app-bz-icon name="chat" [size]="16" /> Send to PM
          </button>
        </div>
      </div>
    }
  `,
})
export class SupervisorTeamChatComponent {
  readonly store = inject(BuildZyncStoreService);
  readonly gov = inject(MockCommercialGovernanceService);
  readonly execAi = inject(ExecutionAiService);
  readonly formatDtTime = formatDateTime;
  readonly lockedProjectId = input<string | null>(null);

  readonly readLangs: ChatReadLang[] = ['Original', 'EN', 'தமிழ்', 'සිංහල'];
  readonly readLang = signal<ChatReadLang>('Original');
  readonly chatVoiceRecording = signal(false);

  selectedProjId = '';
  chatText = '';

  toggleChatVoice(): void {
    const next = !this.chatVoiceRecording();
    this.chatVoiceRecording.set(next);
    if (!next) {
      const currentRead = this.readLang();
      const lang: TrilingualLang = currentRead === 'Original' ? 'தமிழ்' : currentRead;
      this.chatText = this.execAi.parseTrilingualDailyVoice(lang, this.chatText).englishExecutiveSummary;
    }
  }

  translatedPreview(text: string): string {
    const lang = this.readLang();
    if (lang === 'Original') return text;
    return this.execAi.translateAndFormalizeMessage(text, lang, 'Translate').translatedText;
  }

  translateDraftToEnglish(): void {
    if (!this.chatText.trim()) return;
    this.chatText = this.execAi.translateAndFormalizeMessage(this.chatText, 'EN', 'Translate').translatedText;
  }

  readonly projects = computed(() => this.store.visibleContractorProjects());
  readonly effectiveProjId = computed(() => this.lockedProjectId() || this.selectedProjId || this.projects()[0]?.id || '');
  readonly messages = computed(() =>
    this.store
      .state()
      .chatMessages.filter((c) => c.projectId === this.effectiveProjId() && c.channel === 'InternalTeam'),
  );

  send(): void {
    const pid = this.effectiveProjId();
    if (!pid || !this.chatText.trim()) return;
    this.gov.sendProjectChat(pid, 'InternalTeam', this.chatText);
    this.chatText = '';
  }
}

/* ------------------------------------------------------------------ *
 * 9. SCOPED PROJECT EXECUTION WORKSPACE (/supervisor/sites/:projectId)
 * ------------------------------------------------------------------ */
type SupervisorProjectTabKey = 'tasks' | 'attendance' | 'reports' | 'receipts' | 'drawings' | 'chat';

@Component({
  selector: 'app-supervisor-project-workspace',
  standalone: true,
  imports: [
    RouterLink,
    BzIconComponent,
    StatusBadgeComponent,
    EmptyStateComponent,
    SupervisorTasksComponent,
    SupervisorAttendanceComponent,
    SupervisorDailyReportsComponent,
    SupervisorGateReceiptsComponent,
    SupervisorDrawingsViewComponent,
    SupervisorTeamChatComponent,
  ],
  template: `
    @if (project(); as p) {
      <!-- Scoped Project Execution Hero -->
      <div
        class="bz-visual-hero mb-4"
        style="padding: 20px 24px; border: 1px solid rgba(255,255,255,0.14);"
        [style.backgroundImage]="'url(' + (p.coverImageUrl || '/projects/hillside_residence.jpg') + ')'"
      >
        <div class="flex-between" style="align-items: flex-start; gap: 16px; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 260px;">
            <div class="flex-row mb-2" style="gap: 8px; flex-wrap: wrap;">
              <a
                routerLink="/supervisor/sites"
                class="bz-btn bz-btn-sm"
                style="border-radius: 999px; padding: 4px 12px; background: rgba(255,255,255,0.16); color: #FFFFFF; border-color: rgba(255,255,255,0.28); backdrop-filter: blur(8px);"
              >
                &larr; Assigned Projects
              </a>
              <span class="bz-badge bz-badge--info">{{ p.district }}</span>
              <app-status-badge [status]="p.status" />
            </div>
            <h1 style="margin: 6px 0 0; font-size: 25px; font-weight: 800; letter-spacing: -0.02em; color: #FFFFFF;">
              {{ p.title }}
            </h1>
            <div class="text-xs mt-1" style="color: rgba(226,232,240,0.9);">
              {{ p.privateSiteAddress }} &middot; Scope: <strong style="color: #FFFFFF;">{{ scopeLabel() }}</strong>
            </div>
          </div>

          <div
            style="padding: 12px 16px; border-radius: 12px; background: rgba(15,23,42,0.75); border: 1px solid rgba(255,255,255,0.2); backdrop-filter: blur(10px); color: #FFFFFF; min-width: 150px; text-align: right;"
          >
            <div style="font-size: 10.5px; font-weight: 700; letter-spacing: 0.06em; color: #FDBA74;">SITE PROGRESS</div>
            <div style="font-size: 24px; font-weight: 800; margin-top: 2px;">{{ p.reportedProgressPercent }}%</div>
          </div>
        </div>
      </div>

      <!-- What Supervisor Must Handle On This Project Today -->
      <div class="bz-grid bz-grid-4 mb-4">
        <button
          type="button"
          class="bz-card-compact"
          style="text-align: left; cursor: pointer; border-left: 4px solid var(--bz-blue);"
          (click)="activeTab.set('tasks')"
        >
          <div class="text-xs text-muted font-bold">1. WORK TASKS TO EXECUTE</div>
          <div style="font-size: 20px; font-weight: 800; color: var(--bz-navy); margin: 3px 0;">
            {{ openTasks().length }} Pending
          </div>
          <div class="text-xs" style="color: var(--bz-blue);">{{ unackedCount() }} awaiting ack &middot; Upload photos</div>
        </button>

        <button
          type="button"
          class="bz-card-compact"
          style="text-align: left; cursor: pointer; border-left: 4px solid #10B981;"
          (click)="activeTab.set('attendance')"
        >
          <div class="text-xs text-muted font-bold">2. CREW ATTENDANCE &amp; MUSTER</div>
          <div style="font-size: 20px; font-weight: 800; color: var(--bz-navy); margin: 3px 0;">
            {{ presentCrewCount() }} / {{ totalCrewCount() }} Logged
          </div>
          <div class="text-xs" style="color: #047857;">Mark roll call &amp; submit muster</div>
        </button>

        <button
          type="button"
          class="bz-card-compact"
          style="text-align: left; cursor: pointer; border-left: 4px solid var(--bz-orange);"
          (click)="activeTab.set('receipts')"
        >
          <div class="text-xs text-muted font-bold">3. GATE DELIVERIES TO VERIFY</div>
          <div style="font-size: 20px; font-weight: 800; color: var(--bz-navy); margin: 3px 0;">
            {{ pendingDeliveriesCount() }} Expected
          </div>
          <div class="text-xs" style="color: var(--bz-orange-hover);">Confirm DN &amp; physical stock</div>
        </button>

        <button
          type="button"
          class="bz-card-compact"
          style="text-align: left; cursor: pointer; border-left: 4px solid #6366F1;"
          (click)="activeTab.set('reports')"
        >
          <div class="text-xs text-muted font-bold">4. DAILY SITE LOG</div>
          <div style="font-size: 20px; font-weight: 800; color: var(--bz-navy); margin: 3px 0;">
            {{ todayLogsCount() }} Today
          </div>
          <div class="text-xs" style="color: #4338CA;">Submit progress &amp; weather to PM</div>
        </button>
      </div>

      <!-- Clean Scoped Execution Tabs -->
      <div class="flex-row mb-4" style="gap: 8px; flex-wrap: wrap;">
        @for (t of tabs; track t.key) {
          <button
            type="button"
            class="bz-btn bz-btn-touch"
            [class.bz-btn-primary]="activeTab() === t.key"
            [class.bz-btn-secondary]="activeTab() !== t.key"
            (click)="activeTab.set(t.key)"
          >
            <app-bz-icon [name]="t.icon" [size]="15" /> {{ t.label }}
          </button>
        }
      </div>

      @switch (activeTab()) {
        @case ('tasks') {
          <app-supervisor-tasks [lockedProjectId]="p.id" />
        }
        @case ('attendance') {
          <app-supervisor-attendance [lockedProjectId]="p.id" />
        }
        @case ('reports') {
          <app-supervisor-reports [lockedProjectId]="p.id" />
        }
        @case ('receipts') {
          <app-supervisor-gate-receipts [lockedProjectId]="p.id" />
        }
        @case ('drawings') {
          <app-supervisor-drawings-view [lockedProjectId]="p.id" />
        }
        @case ('chat') {
          <app-supervisor-team-chat [lockedProjectId]="p.id" />
        }
      }
    } @else {
      <app-empty-state
        icon="lock"
        title="Project Not Assigned"
        description="You do not have active Site Supervisor access for this project."
        ctaLabel="Back to Assigned Projects"
        ctaRoute="/supervisor/sites"
      />
    }
  `,
})
export class SupervisorProjectWorkspaceComponent implements OnInit {
  readonly store = inject(BuildZyncStoreService);
  private readonly route = inject(ActivatedRoute);
  readonly today = TODAY_ISO();

  readonly projectId = signal('');
  readonly activeTab = signal<SupervisorProjectTabKey>('tasks');

  readonly tabs: { key: SupervisorProjectTabKey; label: string; icon: string }[] = [
    { key: 'tasks', label: 'Work Tasks', icon: 'clipboard' },
    { key: 'attendance', label: 'Crew & Attendance', icon: 'users' },
    { key: 'reports', label: 'Daily Site Report', icon: 'audit' },
    { key: 'receipts', label: 'Gate Material Receipts', icon: 'truck' },
    { key: 'drawings', label: 'Site Drawings (View)', icon: 'file' },
    { key: 'chat', label: 'PM Team Chat', icon: 'chat' },
  ];

  readonly project = computed(() =>
    this.store.visibleContractorProjects().find((p) => p.id === this.projectId()) ?? null,
  );

  readonly scopeLabel = computed(() => {
    const uid = this.store.currentUserId();
    return (
      this.store
        .state()
        .staffAssignments.find((a) => a.projectId === this.projectId() && a.userId === uid && a.status === 'Active')
        ?.packageScope ?? 'Site Supervision & Execution'
    );
  });

  readonly openTasks = computed(() =>
    this.store.state().tasks.filter((t) => t.projectId === this.projectId() && t.status !== 'Completed'),
  );
  readonly unackedCount = computed(() =>
    this.store.state().tasks.filter((t) => t.projectId === this.projectId() && !t.instructionAcknowledged).length,
  );
  readonly totalCrewCount = computed(() =>
    this.store.state().workforce.filter((w) => w.projectId === this.projectId() && w.active).length,
  );
  readonly presentCrewCount = computed(() => {
    const todayRows = this.store
      .state()
      .attendance.filter((a) => a.projectId === this.projectId() && a.date === this.today);
    return todayRows.filter((a) => a.status === 'Present' || a.status === 'HalfDay').length;
  });
  readonly pendingDeliveriesCount = computed(() =>
    this.store
      .state()
      .purchaseOrders.filter((po) => po.projectId === this.projectId() && po.status !== 'Delivered' && po.status !== 'Closed').length,
  );
  readonly todayLogsCount = computed(() =>
    this.store.state().dailyReports.filter((r) => r.projectId === this.projectId() && r.reportDate === this.today).length,
  );

  ngOnInit(): void {
    this.route.paramMap.subscribe((pm) => {
      const id = pm.get('projectId');
      if (id) this.projectId.set(id);
    });
    this.route.queryParamMap.subscribe((qm) => {
      const tab = qm.get('tab') as SupervisorProjectTabKey | null;
      if (tab && this.tabs.some((t) => t.key === tab)) {
        this.activeTab.set(tab);
      }
    });
  }
}
