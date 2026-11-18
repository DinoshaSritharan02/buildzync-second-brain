import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BuildZyncStoreService } from '../../../data/buildzync-store.service';
import { MockOperationsService } from '../../../mock-api/mock-operations.service';
import { MockCommercialGovernanceService } from '../../../mock-api/mock-commercial-governance.service';
import { formatDateShort, formatLkr, formatLkrCompact } from '../../../core/formatters';
import { ExecutionAiService, VisualMilestoneAssessment } from '../../../core/execution-ai.service';
import { BzIconComponent } from '../../../shared/bz-icon.component';
import { StatusBadgeComponent } from '../../../shared/status-badge.component';
import { ImageUploadDropzoneComponent } from '../../../shared/image-upload-dropzone.component';
import {
  ExternalPurchaseOrder,
  MaterialReceipt,
  MaterialRequest,
  Milestone,
  MilestoneStatus,
  OwnerDecisionItem,
  ProjectTask,
} from '../../../data/models';

@Component({
  selector: 'app-wbs-planning-tab',
  standalone: true,
  imports: [FormsModule, BzIconComponent, StatusBadgeComponent],
  template: `
    <div class="bz-grid bz-grid-1-2" style="align-items: start; gap: 16px;">
      <!-- LEFT COLUMN: Baseline Milestones List -->
      <div class="bz-card" style="padding: 18px;">
        <div class="bz-card-header mb-3">
          <div>
            <h3 class="bz-card-title">Baseline Milestones</h3>
            <p class="bz-card-subtitle">Click any milestone to view &amp; manage its tasks on the right.</p>
          </div>
          @if (isPm()) {
            <button
              type="button"
              class="bz-btn bz-btn-sm"
              [class.bz-btn-secondary]="!showAddMs()"
              [class.bz-btn-navy]="showAddMs()"
              (click)="showAddMs.set(!showAddMs())"
            >
              <app-bz-icon [name]="showAddMs() ? 'x' : 'plus'" [size]="14" />
              {{ showAddMs() ? 'Close' : 'Add Milestone' }}
            </button>
          }
        </div>

        @if (showAddMs()) {
          <div class="bz-card-compact mb-3" style="background: #FAFBFD; border: 1px solid var(--bz-border); border-radius: 12px; padding: 14px;">
            <div class="flex-between mb-2" style="border-bottom: 1px solid var(--bz-border); padding-bottom: 6px;">
              <strong style="font-size: 12.5px; color: var(--bz-navy);">New Baseline Milestone</strong>
              <span class="text-xs text-muted">Execution Target</span>
            </div>

            <div class="bz-field mb-2">
              <label class="bz-label">Milestone Title <span class="req">*</span></label>
              <input class="bz-input" [(ngModel)]="msTitle" placeholder="e.g., Roof Waterproofing & Screed" />
            </div>

            <div class="bz-grid bz-grid-2 mb-2">
              <div class="bz-field">
                <label class="bz-label">Execution Phase</label>
                <select class="bz-select" [(ngModel)]="msPhase">
                  <option value="Substructure">Substructure &amp; Foundation</option>
                  <option value="Superstructure">Superstructure &amp; Framing</option>
                  <option value="Services">Services (MEP &amp; Conduits)</option>
                  <option value="Finishes">Finishes &amp; Plastering</option>
                  <option value="Closeout">Handover &amp; Snagging</option>
                </select>
              </div>
              <div class="bz-field">
                <label class="bz-label">Target Date <span class="req">*</span></label>
                <input type="date" class="bz-input" [(ngModel)]="msDate" />
              </div>
            </div>

            <div class="flex-row" style="gap: 8px;">
              <button
                type="button"
                class="bz-btn bz-btn-primary bz-btn-sm"
                [disabled]="!msTitle.trim()"
                (click)="createMs()"
              >
                Save Milestone
              </button>
              <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="showAddMs.set(false)">
                Cancel
              </button>
            </div>
          </div>
        }

        <!-- Milestones Listing -->
        <div style="display: flex; flex-direction: column; gap: 10px;">
          @for (ms of milestones(); track ms.id) {
            <div
              class="bz-card-compact"
              style="border-radius: 12px; padding: 14px; cursor: pointer; transition: all 0.2s ease; position: relative;"
              [style.background]="(activeMilestone()?.id === ms.id) ? '#FFF8F1' : '#FFFFFF'"
              [style.borderColor]="(activeMilestone()?.id === ms.id) ? '#FF7A00' : 'var(--bz-border)'"
              [style.borderLeft]="(activeMilestone()?.id === ms.id) ? '5px solid #FF7A00' : '1px solid var(--bz-border)'"
              [style.boxShadow]="(activeMilestone()?.id === ms.id) ? '0 4px 12px rgba(255, 122, 0, 0.12)' : 'none'"
              (click)="selectMilestone(ms.id)"
            >
              <!-- Milestone Card Header -->
              <div class="flex-between mb-1" style="align-items: flex-start;">
                <div style="flex: 1; padding-right: 8px;">
                  <div class="flex-row" style="gap: 6px; align-items: center;">
                    <strong style="font-size: 14px; color: var(--bz-navy);">{{ ms.sequenceOrder }}. {{ ms.title }}</strong>
                  </div>
                  <div class="text-xs text-muted" style="margin-top: 2px;">
                    Phase: <strong>{{ ms.phaseName }}</strong> &middot; Target: {{ formatDt(ms.plannedDate) }}
                  </div>
                </div>
                <app-status-badge [status]="getEffectiveMilestoneStatus(ms)" />
              </div>

              <!-- Dual Progress Bar -->
              <div style="background: #F8FAFC; border: 1px solid var(--bz-border); border-radius: 8px; padding: 8px 10px; margin: 8px 0;">
                <div class="flex-between text-xs mb-1" style="font-size: 11px;">
                  <span>Reported: <strong style="color: var(--bz-orange);">{{ ms.percentComplete }}%</strong></span>
                  <span>Accepted: <strong style="color: #10B981;">{{ getMsAcceptedPercent(ms.id) }}%</strong></span>
                </div>
                <div style="height: 6px; background: #E2E8F0; border-radius: 99px; overflow: hidden; position: relative;">
                  <div
                    [style.width.%]="ms.percentComplete"
                    style="position: absolute; left: 0; top: 0; bottom: 0; background: #FF7A00; opacity: 0.55; border-radius: 99px; transition: width 0.35s ease;"
                  ></div>
                  <div
                    [style.width.%]="getMsAcceptedPercent(ms.id)"
                    style="position: absolute; left: 0; top: 0; bottom: 0; background: #10B981; border-radius: 99px; transition: width 0.35s ease;"
                  ></div>
                </div>
              </div>

              <!-- Click selection indicator footer -->
              <div class="flex-between text-xs text-muted" style="font-size: 11px;">
                <span>Tasks: <strong>{{ getMsAcceptedCount(ms.id) }}/{{ getMsTasks(ms.id).length }} Accepted</strong></span>
                @if (activeMilestone()?.id === ms.id) {
                  <span style="color: #EA580C; font-weight: 700; display: flex; align-items: center; gap: 3px;">
                    Viewing Tasks &rarr;
                  </span>
                } @else {
                  <span style="color: #64748B;">Click to view &rarr;</span>
                }
              </div>
            </div>
          }
          @if (milestones().length === 0) {
            <div class="text-xs text-muted" style="text-align: center; padding: 16px; background: #FAFBFD; border-radius: 8px; border: 1px dashed var(--bz-border);">
              No baseline milestones created yet. Click "+ Add Milestone" above.
            </div>
          }
        </div>
      </div>

      <!-- RIGHT COLUMN: Selected Milestone's Tasks & Execution Panel -->
      <div class="bz-card" style="padding: 18px;">
        @if (activeMilestone(); as selMs) {
          <!-- Selected Milestone Task Header -->
          <div class="bz-card-header mb-3" style="border-bottom: 1px solid var(--bz-border); padding-bottom: 12px;">
            <div>
              <div class="flex-row" style="gap: 8px; align-items: center;">
                <h3 class="bz-card-title" style="margin: 0; font-size: 16px;">
                  Tasks: {{ selMs.sequenceOrder }}. {{ selMs.title }}
                </h3>
                @if (getMsAcceptedPercent(selMs.id) === 100) {
                  <span class="bz-badge bz-badge--success" style="font-size: 10.5px;">
                    <app-bz-icon name="check" [size]="11" /> 100% Owner Accepted
                  </span>
                } @else if (selMs.percentComplete === 100) {
                  <span class="bz-badge bz-badge--orange" style="font-size: 10.5px;">
                    Pending Owner Acceptance
                  </span>
                }
              </div>
              <p class="bz-card-subtitle" style="margin-top: 3px;">
                Phase: <strong>{{ selMs.phaseName }}</strong> &middot; Target: {{ formatDt(selMs.plannedDate) }} &middot;
                Tasks: <strong>{{ getMsAcceptedCount(selMs.id) }}/{{ getMsTasks(selMs.id).length }} Accepted ({{ getMsAcceptedPercent(selMs.id) }}%)</strong>
              </p>
            </div>
            @if (isPm() || isEngineer()) {
              <button
                type="button"
                class="bz-btn bz-btn-primary bz-btn-sm"
                style="padding: 5px 12px; font-weight: 600;"
                (click)="toggleAddTaskForMs(selMs.id)"
              >
                <app-bz-icon [name]="activeAddTaskId() === selMs.id ? 'x' : 'plus'" [size]="13" />
                {{ activeAddTaskId() === selMs.id ? 'Cancel' : '+ Add Task to Milestone' }}
              </button>
            }
          </div>

          <!-- Inline Add Task Form for Selected Milestone -->
          @if (activeAddTaskId() === selMs.id) {
            <div class="bz-card-compact mb-3" style="background: #F1F5F9; border: 1px solid #CBD5E1; border-radius: 10px; padding: 14px;">
              <div style="font-size: 12.5px; font-weight: 700; color: var(--bz-navy); margin-bottom: 8px;">
                Create Child Task under "{{ selMs.title }}"
              </div>
              <div class="bz-field mb-2">
                <label class="bz-label">Task Title <span class="req">*</span></label>
                <input class="bz-input" [(ngModel)]="inlineTaskTitle" placeholder="e.g., Column Starter Rebar Lapping Check" />
              </div>
              <div class="bz-grid bz-grid-2 mb-2">
                <div class="bz-field">
                  <label class="bz-label">Assignee</label>
                  <select class="bz-select" [(ngModel)]="inlineTaskAssignee">
                    @for (st of staffUsers(); track st.id) {
                      <option [value]="st.id">{{ st.fullName }} ({{ st.accountCategory }})</option>
                    }
                  </select>
                </div>
                <div class="bz-field">
                  <label class="bz-label">Target Completion Date</label>
                  <input type="date" class="bz-input" [(ngModel)]="inlineTaskDue" />
                </div>
              </div>
              <div class="bz-field mb-3">
                <label class="bz-label">Site Instruction / Specification Ref</label>
                <input class="bz-input" [(ngModel)]="inlineTaskInstruction" placeholder="e.g., Inspect per Sheet S-03 before concrete pour." />
              </div>
              <div class="flex-row" style="gap: 8px;">
                <button
                  type="button"
                  class="bz-btn bz-btn-primary bz-btn-sm"
                  [disabled]="!inlineTaskTitle.trim()"
                  (click)="saveInlineTask(selMs.id)"
                >
                  Create &amp; Assign to Supervisor
                </button>
                <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="activeAddTaskId.set(null)">
                  Cancel
                </button>
              </div>
            </div>
          }

          <!-- Tasks Listing for Selected Milestone -->
          <div style="display: flex; flex-direction: column; gap: 10px;">
            @for (t of getMsTasks(selMs.id); track t.id) {
              <div
                style="background: #FAFBFD; border: 1px solid var(--bz-border); border-radius: 10px; padding: 14px;"
                [style.borderLeft]="t.isRectificationTask ? '4px solid #DC2626' : (t.ownerApprovalStatus === 'OwnerAccepted' ? '4px solid #10B981' : (t.ownerApprovalStatus === 'ChangesRequested' ? '4px solid #EF4444' : (t.ownerApprovalStatus === 'SubmittedForReview' ? '4px solid #3B82F6' : (hasSupervisorEvidence(t) ? '4px solid #FF7A00' : '4px solid #94A3B8'))))"
              >
                <div class="flex-between" style="align-items: flex-start;">
                  <div>
                    <div class="flex-row" style="gap: 6px; align-items: center;">
                      <strong style="color: var(--bz-navy); font-size: 14px;">{{ t.title }}</strong>
                      @if (t.isRectificationTask) {
                        <span class="bz-badge bz-badge--danger" style="font-size: 9.5px; font-weight: 700;">
                          🛠️ Rectification Task
                        </span>
                      }
                    </div>
                    <div class="text-xs text-muted" style="margin-top: 3px;">
                      Assigned: <strong>{{ t.assigneeName }}</strong> ({{ t.assigneeRole }}) &middot; Due: {{ formatDt(t.dueDate) }}
                    </div>
                  </div>

                  <!-- Task Status Badge -->
                  <div>
                    @if (t.ownerApprovalStatus === 'OwnerAccepted') {
                      <span class="bz-badge bz-badge--success" style="font-size: 10.5px; font-weight: 700;">
                        <app-bz-icon name="check" [size]="10" /> Owner Accepted
                      </span>
                    } @else if (t.ownerApprovalStatus === 'SubmittedForReview') {
                      <span class="bz-badge bz-badge--primary" style="font-size: 10.5px; font-weight: 700;">
                        <app-bz-icon name="eye" [size]="10" /> Visible to Owner
                      </span>
                    } @else if (t.ownerApprovalStatus === 'ChangesRequested') {
                      <span class="bz-badge bz-badge--danger" style="font-size: 10.5px; font-weight: 700;">
                        <app-bz-icon name="alert" [size]="10" /> Issue Flagged
                      </span>
                    } @else if (hasSupervisorEvidence(t)) {
                      <span class="bz-badge bz-badge--orange" style="font-size: 10.5px; font-weight: 700;">
                        📸 Photos Received &middot; Ready for PM Review
                      </span>
                    } @else {
                      <span class="bz-badge" style="font-size: 10.5px; background: #FEF3C7; color: #92400E; border: 1px solid #FDE68A;">
                        ⏳ In Progress on Site
                      </span>
                    }
                  </div>
                </div>

                @if (t.instructionText) {
                  <div class="text-xs text-muted mt-2" style="font-style: italic;">
                    "{{ t.instructionText }}"
                  </div>
                }

                <!-- State Notice: Waiting for Site Supervisor Execution -->
                @if (!hasSupervisorEvidence(t) && t.ownerApprovalStatus !== 'OwnerAccepted') {
                  <div style="background: #F8FAFC; border: 1px dashed #CBD5E1; border-radius: 8px; padding: 8px 10px; margin-top: 8px; font-size: 11.5px; color: #475569; display: flex; align-items: center; gap: 6px;">
                    <app-bz-icon name="clock" [size]="13" style="color: #64748B;" />
                    <span>Assigned to Site Supervisor (<strong>{{ t.assigneeName }}</strong>). Waiting for field execution, completion notes &amp; verification photos.</span>
                  </div>
                }

                <!-- 1. Supervisor Submitted Verification Photos -->
                @if (hasSupervisorEvidence(t)) {
                  <div class="mt-2 mb-2" style="background: #FFFFFF; border: 1px solid var(--bz-border); border-radius: 8px; padding: 10px 12px;">
                    <div class="flex-between mb-2">
                      <span style="font-size: 12px; font-weight: 700; color: var(--bz-navy); display: flex; align-items: center; gap: 5px;">
                        <app-bz-icon name="camera" [size]="13" style="color: var(--bz-orange);" />
                        Supervisor Site Evidence ({{ t.supervisorPhotoUrls?.length }} Photos)
                      </span>
                      <div class="flex-row" style="gap: 8px; align-items: center;">
                        <span class="text-xs" style="color: #16A34A; font-weight: 600;">
                          ✓ Field Photos Attached
                        </span>
                        <button
                          type="button"
                          class="bz-btn bz-btn-sm"
                          style="background: #EEF2FF; color: #4338CA; border: 1px solid #C7D2FE; font-size: 10.5px; padding: 3px 8px; font-weight: 700;"
                          (click)="runAiVisualCheck(t, selMs)"
                        >
                          <app-bz-icon name="spark" [size]="11" /> {{ getAiVisualCheck(t.id) ? 'Refresh Visual Check' : 'AI Visual Pre-Check' }}
                        </button>
                      </div>
                    </div>
                    <div class="flex-row" style="gap: 8px; flex-wrap: wrap;">
                      @for (photo of t.supervisorPhotoUrls; track photo) {
                        <div
                          style="width: 64px; height: 50px; border-radius: 6px; overflow: hidden; border: 1px solid var(--bz-border); cursor: pointer; position: relative;"
                          (click)="previewImg.set(photo)"
                          title="Click to inspect supervisor photo full size"
                        >
                          <img [src]="photo" style="width: 100%; height: 100%; object-fit: cover;" alt="Site photo" />
                          <div style="position: absolute; bottom: 0; inset-inline: 0; background: rgba(0,0,0,0.65); color: #fff; font-size: 8.5px; text-align: center; padding: 1px 0;">View</div>
                        </div>
                      }
                    </div>
                    @if (getAiVisualCheck(t.id); as assess) {
                      <div class="mt-2" style="background: linear-gradient(135deg, #EEF2FF 0%, #F8FAFC 100%); border: 1px solid #C7D2FE; border-radius: 8px; padding: 10px 12px;">
                        <div class="flex-between mb-2" style="gap: 8px; flex-wrap: wrap;">
                          <div class="flex-row" style="gap: 6px; align-items: center;">
                            <span class="bz-badge" style="background: #4338CA; color: #fff; font-size: 10px;">
                              <app-bz-icon name="spark" [size]="10" /> AI Visual Pre-Check
                            </span>
                            <strong style="font-size: 12px; color: #1E1B4B;">{{ assess.readinessScore }}% Readiness</strong>
                          </div>
                          <span
                            class="bz-badge"
                            style="font-size: 10px;"
                            [style.background]="assess.stageMatchStatus === 'Aligned' ? '#DCFCE7' : '#FEF3C7'"
                            [style.color]="assess.stageMatchStatus === 'Aligned' ? '#166534' : '#92400E'"
                          >
                            {{ assess.stageMatchLabel }}
                          </span>
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 6px;">
                          @for (chk of assess.checks; track chk.label) {
                            <div style="background: #fff; border: 1px solid #E0E7FF; border-radius: 6px; padding: 6px 8px;">
                              <div class="flex-between text-xs">
                                <strong style="color: #0F172A; font-size: 11px;">{{ chk.label }}</strong>
                                <span
                                  style="font-size: 10px; font-weight: 700;"
                                  [style.color]="chk.status === 'Pass' ? '#15803D' : '#B45309'"
                                >
                                  {{ chk.status === 'Pass' ? 'Pass' : 'Check' }}
                                </span>
                              </div>
                              <div style="font-size: 10.5px; color: #475569; margin-top: 2px;">{{ chk.detail }}</div>
                            </div>
                          }
                        </div>
                        @if (assess.suggestedRectificationNote) {
                          <div class="flex-between mt-2" style="gap: 8px; flex-wrap: wrap; background: #FFFBEB; border: 1px solid #FDE68A; border-radius: 6px; padding: 6px 8px;">
                            <span class="text-xs" style="color: #92400E;">{{ assess.suggestedRectificationNote }}</span>
                            <button
                              type="button"
                              class="bz-btn bz-btn-sm"
                              style="background: #D97706; color: #fff; border: none; font-size: 10.5px; padding: 3px 8px;"
                              (click)="startRectificationForTask(t.id, t.title, assess.suggestedRectificationNote)"
                            >
                              Create Rectification Task
                            </button>
                          </div>
                        }
                        <div class="text-xs mt-2" style="color: #6366F1; font-size: 10px; font-style: italic;">
                          {{ assess.disclaimer }}
                        </div>
                      </div>
                    }
                    @if (t.supervisorCompletionNotes) {
                      <div class="text-xs mt-2" style="background: #F8FAFC; border-radius: 6px; padding: 6px 10px; color: #334155;">
                        <strong>Site Supervisor Notes:</strong> "{{ t.supervisorCompletionNotes }}"
                      </div>
                    }
                    @if (t.ownerApprovalStatus === 'PendingSubmission' || !t.ownerApprovalStatus) {
                      <div class="text-xs text-muted mt-2" style="color: var(--bz-orange); font-size: 11px;">
                        👉 Inspect the supervisor's site photos above. Once verified, click <strong>"Approve &amp; Make Visible to Owner"</strong> to publish to the client.
                      </div>
                    }
                  </div>
                }

                <!-- 2. Project Owner Issue Alert & Rectification Task Creator -->
                @if (t.ownerApprovalStatus === 'ChangesRequested' && t.ownerFeedback) {
                  <div class="mt-2 mb-2" style="background: #FEF2F2; border: 1px solid #F87171; border-radius: 8px; padding: 10px 12px;">
                    <div class="flex-between mb-1">
                      <div class="flex-row" style="gap: 6px; align-items: center;">
                        <app-bz-icon name="alert" [size]="14" style="color: #DC2626;" />
                        <strong style="color: #991B1B; font-size: 12.5px;">Project Owner Flagged an Issue (Task Not Accepted)</strong>
                      </div>
                      <span class="bz-badge bz-badge--danger" style="font-size: 10px; font-weight: 700;">Issue Pending</span>
                    </div>
                    <div style="color: #7F1D1D; font-size: 12px; margin: 4px 0 8px; font-weight: 500;">
                      "{{ t.ownerFeedback }}"
                    </div>

                    @if (t.linkedRectificationTaskId) {
                      <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 6px; padding: 6px 10px; font-size: 11.5px; color: #166534; display: flex; align-items: center; gap: 6px;">
                        <app-bz-icon name="check" [size]="12" />
                        <span>Linked Rectification Task created under this milestone and assigned to Site Supervisor.</span>
                      </div>
                    } @else {
                      <div class="flex-between" style="border-top: 1px dashed #FCA5A5; padding-top: 8px;">
                        <button
                          type="button"
                          class="bz-btn bz-btn-sm"
                          style="background: #DC2626; color: #FFFFFF; font-size: 11px; padding: 4px 10px; font-weight: 700;"
                          (click)="startRectificationForTask(t.id, t.title, t.ownerFeedback)"
                        >
                          <app-bz-icon name="plus" [size]="11" /> + Create Rectification Task for Supervisor
                        </button>
                        @if (hasSupervisorEvidence(t)) {
                          <button
                            type="button"
                            class="bz-btn bz-btn-secondary bz-btn-sm"
                            style="font-size: 10.5px; padding: 3px 8px;"
                            (click)="ops.submitTaskToOwnerReview(t.id)"
                          >
                            Resubmit Directly to Owner
                          </button>
                        }
                      </div>
                    }
                  </div>

                  <!-- Inline Rectification Task Creator under SAME Milestone for Supervisor -->
                  @if (rectifyingTaskId() === t.id) {
                    <div class="bz-card-compact mb-2 mt-1" style="background: #FFF7ED; border: 1px solid #FDBA74; border-radius: 8px; padding: 12px;">
                      <div class="flex-between mb-2">
                        <strong style="font-size: 12.5px; color: #9A3412;">
                          Create Rectification Task under Milestone: "{{ selMs.title }}"
                        </strong>
                        <span class="bz-badge" style="font-size: 10px; background: #FFEDD5; color: #9A3412;">Same Milestone</span>
                      </div>
                      <div class="bz-field mb-2">
                        <label class="bz-label">Rectification Task Title <span class="req">*</span></label>
                        <input class="bz-input" [(ngModel)]="rectTaskTitle" />
                      </div>
                      <div class="bz-grid bz-grid-2 mb-2">
                        <div class="bz-field">
                          <label class="bz-label">Assigned Supervisor</label>
                          <select class="bz-select" [(ngModel)]="rectTaskAssignee">
                            @for (st of staffUsers(); track st.id) {
                              <option [value]="st.id">{{ st.fullName }} ({{ st.accountCategory }})</option>
                            }
                          </select>
                        </div>
                        <div class="bz-field">
                          <label class="bz-label">Target Completion Date</label>
                          <input type="date" class="bz-input" [(ngModel)]="rectTaskDue" />
                        </div>
                      </div>
                      <div class="bz-field mb-2">
                        <label class="bz-label">Supervisor Rectification Instruction <span class="req">*</span></label>
                        <input class="bz-input" [(ngModel)]="rectTaskInstruction" />
                      </div>
                      <div class="flex-row" style="gap: 6px;">
                        <button
                          type="button"
                          class="bz-btn bz-btn-primary bz-btn-sm"
                          [disabled]="!rectTaskTitle.trim()"
                          (click)="saveRectificationTask(t.id)"
                        >
                          Assign Rectification Task to Supervisor
                        </button>
                        <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="rectifyingTaskId.set(null)">
                          Cancel
                        </button>
                      </div>
                    </div>
                  }
                }

                <!-- 3. Task Client Communication & Clarification Chat Drawer -->
                @if (expandedChatTaskId() === t.id) {
                  <div class="mt-2 mb-2" style="background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 8px; padding: 10px 12px;">
                    <div class="flex-between mb-2">
                      <div class="flex-row" style="gap: 6px; align-items: center;">
                        <app-bz-icon name="chat" [size]="13" style="color: var(--bz-blue-dark);" />
                        <strong style="font-size: 12px; color: var(--bz-navy);">
                          Task Client Communication &amp; Clarification Chat
                        </strong>
                      </div>
                      <span class="text-xs text-muted">{{ t.clientChatThread?.length || 0 }} message(s)</span>
                    </div>

                    <!-- Messages Stream -->
                    <div style="max-height: 180px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; margin-bottom: 8px; padding-right: 4px;">
                      @for (msg of t.clientChatThread || []; track msg.id) {
                        <div
                          style="padding: 6px 10px; border-radius: 8px; font-size: 11.5px; max-width: 88%;"
                          [style.alignSelf]="msg.senderRole === 'ContractorPM' ? 'flex-end' : 'flex-start'"
                          [style.background]="msg.senderRole === 'ContractorPM' ? '#E0F2FE' : (msg.senderRole === 'ProjectOwner' ? '#FEF3C7' : '#F1F5F9')"
                          [style.color]="msg.senderRole === 'ContractorPM' ? '#0369A1' : (msg.senderRole === 'ProjectOwner' ? '#92400E' : '#334155')"
                          [style.border]="msg.senderRole === 'ContractorPM' ? '1px solid #BAE6FD' : (msg.senderRole === 'ProjectOwner' ? '1px solid #FDE68A' : '1px solid #E2E8F0')"
                        >
                          <div class="flex-between" style="font-size: 10px; opacity: 0.85; margin-bottom: 2px; gap: 8px;">
                            <strong>{{ msg.senderName }}</strong>
                            <span>{{ formatTimeOnly(msg.sentAt) }}</span>
                          </div>
                          <div>{{ msg.message }}</div>
                        </div>
                      }
                      @if (!t.clientChatThread?.length) {
                        <div class="text-xs text-muted" style="text-align: center; padding: 8px;">
                          No clarification messages yet for this task. Chat directly with the Project Owner below.
                        </div>
                      }
                    </div>

                    <!-- Chat Message Input -->
                    <div class="flex-row" style="gap: 6px;">
                      <input
                        class="bz-input"
                        style="flex: 1; font-size: 11.5px; padding: 5px 10px;"
                        [(ngModel)]="taskChatInputs[t.id]"
                        placeholder="Type clarification message to Project Owner..."
                        (keyup.enter)="sendTaskChat(t.id)"
                      />
                      <button
                        type="button"
                        class="bz-btn bz-btn-primary bz-btn-sm"
                        style="font-size: 11px; padding: 4px 10px;"
                        (click)="sendTaskChat(t.id)"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                }

                <!-- 4. Task Footer Controls & Review Gate -->
                <div class="flex-between mt-2 pt-2" style="border-top: 1px dashed #E2E8F0; font-size: 11px;">
                  <button
                    type="button"
                    class="bz-btn bz-btn-ghost bz-btn-sm"
                    style="font-size: 11px; padding: 3px 8px; color: var(--bz-blue-dark);"
                    (click)="toggleTaskChat(t.id)"
                  >
                    <app-bz-icon name="chat" [size]="12" />
                    Client Chat ({{ t.clientChatThread?.length || 0 }})
                  </button>

                  <div class="flex-row" style="gap: 6px; align-items: center;">
                    @if (t.ownerApprovalStatus === 'OwnerAccepted') {
                      <span class="text-xs" style="color: #166534; font-weight: 600; display: flex; align-items: center; gap: 4px;">
                        <app-bz-icon name="check" [size]="12" /> Verified &amp; Accepted by Owner
                      </span>
                    } @else if (t.ownerApprovalStatus === 'SubmittedForReview') {
                      <span class="text-xs" style="color: #0284C7; font-weight: 600; display: flex; align-items: center; gap: 4px;">
                        <app-bz-icon name="clock" [size]="12" /> Visible to Owner on Mobile App (Awaiting Sign-off)
                      </span>
                    } @else if (t.ownerApprovalStatus === 'ChangesRequested') {
                      @if (hasSupervisorEvidence(t)) {
                        <button
                          type="button"
                          class="bz-btn bz-btn-primary bz-btn-sm"
                          style="font-size: 11px; padding: 3px 8px;"
                          (click)="ops.submitTaskToOwnerReview(t.id)"
                        >
                          <app-bz-icon name="refresh" [size]="11" /> Rectify &amp; Resubmit to Owner
                        </button>
                      }
                    } @else if (hasSupervisorEvidence(t)) {
                      <button
                        type="button"
                        class="bz-btn bz-btn-primary bz-btn-sm"
                        style="font-size: 11px; padding: 4px 10px; font-weight: 700; background: var(--bz-orange);"
                        (click)="ops.submitTaskToOwnerReview(t.id)"
                      >
                        <app-bz-icon name="upload" [size]="11" /> Approve &amp; Make Visible to Owner
                      </button>
                    } @else {
                      <span class="text-xs text-muted" style="display: flex; align-items: center; gap: 4px;">
                        ⏳ Awaiting Supervisor Photos
                      </span>
                    }
                  </div>
                </div>
              </div>
            }
            @if (getMsTasks(selMs.id).length === 0) {
              <div class="text-xs text-muted" style="text-align: center; padding: 24px; background: #FAFBFD; border-radius: 10px; border: 1px dashed var(--bz-border);">
                <div style="font-size: 13px; font-weight: 600; color: var(--bz-navy); margin-bottom: 4px;">No tasks created for this milestone yet</div>
                <p style="margin: 0 0 10px; color: #64748B;">Click "+ Add Task to Milestone" above to break down work packages and assign to the Site Supervisor.</p>
              </div>
            }
          </div>
        } @else {
          <div class="text-xs text-muted" style="text-align: center; padding: 36px;">
            Select a milestone from the left to view and manage its tasks.
          </div>
        }
      </div>

      <!-- Supervisor Photo Full Preview Lightbox Modal -->
      @if (previewImg()) {
        <div
          style="position: fixed; inset: 0; background: rgba(15,23,42,0.85); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 20px;"
          (click)="previewImg.set(null)"
        >
          <div
            style="background: #fff; border-radius: 14px; max-width: 620px; width: 100%; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5);"
            (click)="$event.stopPropagation()"
          >
            <div class="flex-between" style="padding: 12px 16px; border-bottom: 1px solid var(--bz-border);">
              <div class="flex-row" style="gap: 6px;">
                <app-bz-icon name="shield" [size]="16" style="color: var(--bz-navy);" />
                <strong style="font-size: 13.5px; color: var(--bz-navy);">Supervisor Site Inspection Photo</strong>
              </div>
              <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" (click)="previewImg.set(null)">
                <app-bz-icon name="x" [size]="16" />
              </button>
            </div>
            <div style="background: #0B1120; display: flex; justify-content: center; align-items: center; min-height: 280px; max-height: 480px; overflow: hidden;">
              <img [src]="previewImg()" style="max-width: 100%; max-height: 460px; object-fit: contain;" alt="Supervisor inspection detail" />
            </div>
            <div style="padding: 12px 16px; background: #F8FAFC; border-top: 1px solid var(--bz-border);">
              <div class="flex-between text-xs mb-1">
                <span style="color: #334155;"><strong>Site Evidence:</strong> S. Tharindu Silva (Site Supervisor)</span>
                <span class="bz-badge" style="background: #E2E8F0; color: #334155;">🔒 Non-Removable Audit Evidence</span>
              </div>
              <p class="text-xs text-muted" style="margin: 0;">
                Internal site evidence &middot; Kept secure in contractor audit archive.
              </p>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class WbsPlanningTabComponent {
  readonly projectId = input.required<string>();
  readonly store = inject(BuildZyncStoreService);
  readonly ops = inject(MockOperationsService);
  readonly gov = inject(MockCommercialGovernanceService);
  readonly execAi = inject(ExecutionAiService);
  readonly formatDt = formatDateShort;

  readonly showAddMs = signal(false);
  readonly previewImg = signal<string | null>(null);
  readonly aiVisualAssessments = signal<Record<string, VisualMilestoneAssessment>>({});

  msTitle = '';
  msPhase = 'Finishes';
  msDate = '2026-12-30';
  msWeight: number | null = 15;

  readonly milestones = computed(() =>
    this.store.state().milestones.filter((m) => m.projectId === this.projectId()),
  );
  readonly workPackages = computed(() =>
    this.store.state().workPackages.filter((w) => w.projectId === this.projectId()),
  );
  readonly isPm = computed(() => this.store.currentRole() === 'ContractorPM');
  readonly isEngineer = computed(() => this.store.currentRole() === 'SiteEngineer');

  readonly selectedMilestoneId = signal<string | null>(null);

  readonly activeMilestone = computed(() => {
    const list = this.milestones();
    if (list.length === 0) return null;
    const selected = list.find((m) => m.id === this.selectedMilestoneId());
    return selected ?? list[0];
  });

  selectMilestone(id: string): void {
    this.selectedMilestoneId.set(id);
  }

  readonly allTasks = computed(() => this.store.state().tasks.filter((t) => t.projectId === this.projectId()));
  readonly activeAddTaskId = signal<string | null>(null);
  inlineTaskTitle = '';
  inlineTaskAssignee = 'usr_sup_tharindu';
  inlineTaskInstruction = '';
  inlineTaskDue = '2026-12-15';

  readonly rectifyingTaskId = signal<string | null>(null);
  rectTaskTitle = '';
  rectTaskAssignee = 'usr_sup_tharindu';
  rectTaskDue = '2026-11-20';
  rectTaskInstruction = '';

  readonly expandedChatTaskId = signal<string | null>(null);
  taskChatInputs: Record<string, string> = {};

  readonly staffUsers = computed(() =>
    this.store
      .state()
      .users.filter((u) => u.accountCategory === 'SiteEngineer' || u.accountCategory === 'SiteSupervisor'),
  );

  startRectificationForTask(taskId: string, parentTitle: string, feedback: string | null | undefined): void {
    this.rectifyingTaskId.set(taskId);
    this.rectTaskTitle = `Rectify: ${parentTitle}`;
    this.rectTaskAssignee = 'usr_sup_tharindu';
    this.rectTaskDue = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
    this.rectTaskInstruction = feedback
      ? `Rectify on site per Owner feedback: ${feedback}`
      : 'Correct site defects per client review before requesting acceptance.';
  }

  saveRectificationTask(parentTaskId: string): void {
    if (!this.rectTaskTitle.trim()) return;
    this.ops.createRectificationTask({
      parentTaskId,
      title: this.rectTaskTitle.trim(),
      instructionText: this.rectTaskInstruction.trim(),
      dueDate: this.rectTaskDue,
      assigneeUserId: this.rectTaskAssignee,
    });
    this.rectifyingTaskId.set(null);
  }

  toggleTaskChat(taskId: string): void {
    this.expandedChatTaskId.set(this.expandedChatTaskId() === taskId ? null : taskId);
  }

  sendTaskChat(taskId: string): void {
    const text = this.taskChatInputs[taskId]?.trim();
    if (!text) return;
    this.ops.sendTaskChatMessage(taskId, text, 'ContractorPM');
    this.taskChatInputs[taskId] = '';
  }

  hasSupervisorEvidence(t: ProjectTask): boolean {
    return !!(t.supervisorPhotoUrls && t.supervisorPhotoUrls.length > 0);
  }

  formatTimeOnly(iso: string | undefined): string {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  }

  getAiVisualCheck(taskId: string): VisualMilestoneAssessment | null {
    return this.aiVisualAssessments()[taskId] ?? null;
  }

  runAiVisualCheck(task: ProjectTask, milestone: Milestone): void {
    const result = this.execAi.evaluateMilestoneTaskVisualEvidence({
      taskId: task.id,
      taskTitle: task.title,
      milestoneTitle: milestone.title,
      phaseName: milestone.phaseName,
      photoCount: task.supervisorPhotoUrls?.length ?? 0,
      notes: task.supervisorCompletionNotes ?? undefined,
    });
    this.aiVisualAssessments.update((curr) => ({ ...curr, [task.id]: result }));
  }

  getMsTasks(milestoneId: string | undefined): ProjectTask[] {
    if (!milestoneId) return [];
    return this.allTasks().filter((t) => t.milestoneId === milestoneId);
  }

  getMsAcceptedCount(milestoneId: string | undefined): number {
    return this.getMsTasks(milestoneId).filter((t) => t.ownerApprovalStatus === 'OwnerAccepted').length;
  }

  getMsAcceptedPercent(milestoneId: string | undefined): number {
    const tasks = this.getMsTasks(milestoneId);
    if (tasks.length === 0) return 0;
    const accepted = tasks.filter((t) => t.ownerApprovalStatus === 'OwnerAccepted').length;
    return Math.round((accepted / tasks.length) * 100);
  }

  getEffectiveMilestoneStatus(ms: Milestone): MilestoneStatus {
    const acceptedPct = this.getMsAcceptedPercent(ms.id);
    const tasks = this.getMsTasks(ms.id);
    if (tasks.length > 0) {
      if (acceptedPct === 100) return 'Accepted';
      if (ms.percentComplete === 100) return 'Reported';
      return 'InProgress';
    }
    if (ms.status === 'Accepted' && (ms.percentComplete === 0 || acceptedPct === 0)) {
      return 'Planned';
    }
    return ms.status;
  }

  toggleAddTaskForMs(msId: string): void {
    if (this.activeAddTaskId() === msId) {
      this.activeAddTaskId.set(null);
    } else {
      this.activeAddTaskId.set(msId);
      this.inlineTaskTitle = '';
      this.inlineTaskInstruction = '';
    }
  }

  saveInlineTask(msId: string): void {
    if (!this.inlineTaskTitle.trim()) return;
    const wpId = this.workPackages()[0]?.id ?? 'wp_default';
    this.ops.addTaskWithDagValidation({
      projectId: this.projectId(),
      milestoneId: msId,
      workPackageId: wpId,
      title: this.inlineTaskTitle.trim(),
      description: this.inlineTaskInstruction.trim() || 'Execute per approved site drawing specifications.',
      assigneeUserId: this.inlineTaskAssignee,
      plannedStart: new Date().toISOString().slice(0, 10),
      dueDate: this.inlineTaskDue,
      predecessorTaskIds: [],
      linkedDocId: null,
      linkedDocRevision: 'Rev-2.0',
      instructionText: this.inlineTaskInstruction.trim() || 'Execute per approved site drawing specifications.',
    });
    this.inlineTaskTitle = '';
    this.inlineTaskInstruction = '';
    this.activeAddTaskId.set(null);
  }

  promptOwnerReject(taskId: string): void {
    const feedback = window.prompt(
      'Enter the issue or change request from Project Owner:',
      'Rebar binding wire spacing deviates from drawing S-02 at column C-03. Please rectify.',
    );
    if (feedback) {
      this.ops.ownerRequestsTaskChanges(taskId, feedback);
    }
  }

  createMs(): void {
    if (!this.msTitle.trim()) return;
    const wpId = this.workPackages()[0]?.id ?? 'wp_default';
    this.ops.createMilestone({
      projectId: this.projectId(),
      workPackageId: wpId,
      title: this.msTitle.trim(),
      phaseName: this.msPhase,
      plannedDate: this.msDate || new Date().toISOString().slice(0, 10),
      weightPct: Number(this.msWeight) || 10,
    });
    this.msTitle = '';
    this.msWeight = 10;
    this.showAddMs.set(false);
  }
}

@Component({
  selector: 'app-tasks-rfis-tab',
  standalone: true,
  imports: [FormsModule, BzIconComponent, StatusBadgeComponent],
  template: `
    <div class="bz-grid bz-grid-2">
      <!-- Tasks & Work Instructions (C-12) -->
      <div class="bz-card">
        <div class="bz-card-header">
          <div>
            <h3 class="bz-card-title">Tasks, Dependencies & Work Instructions</h3>
            <p class="bz-card-subtitle">Schedule dependencies validate automatically to prevent circular loops.</p>
          </div>
          @if (isPm()) {
            <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="showNewTask.set(!showNewTask())">
              <app-bz-icon name="plus" [size]="14" /> Assign Task
            </button>
          }
        </div>

        @if (taskError()) {
          <div class="bz-banner bz-banner--danger mb-3">{{ taskError() }}</div>
        }

        @if (showNewTask()) {
          <div class="bz-card-compact mb-3" style="background: var(--bz-surface-muted);">
            <div class="bz-field mb-2">
              <label class="bz-label">Target Baseline Milestone <span class="req">*</span></label>
              <select class="bz-select" [(ngModel)]="newTaskMilestoneId">
                @for (ms of milestones(); track ms.id) {
                  <option [value]="ms.id">{{ ms.sequenceOrder }}. {{ ms.title }}</option>
                }
              </select>
            </div>
            <div class="bz-field mb-2">
              <label class="bz-label">Task Title</label>
              <input class="bz-input" [(ngModel)]="newTaskTitle" placeholder="e.g., Inspect Balustrade Anchor Bolts" />
            </div>
            <div class="bz-grid bz-grid-2 mb-2">
              <div class="bz-field">
                <label class="bz-label">Assignee (Eng / Sup)</label>
                <select class="bz-select" [(ngModel)]="newTaskAssignee">
                  @for (st of staffUsers(); track st.id) {
                    <option [value]="st.id">{{ st.fullName }} ({{ st.accountCategory }})</option>
                  }
                </select>
              </div>
              <div class="bz-field">
                <label class="bz-label">Predecessor Task (Optional DAG)</label>
                <select class="bz-select" [(ngModel)]="newTaskPred">
                  <option value="">None</option>
                  @for (t of tasks(); track t.id) {
                    <option [value]="t.id">{{ t.title }}</option>
                  }
                </select>
              </div>
            </div>
            <div class="bz-field mb-2">
              <label class="bz-label">Work Instruction & Drawing Ref</label>
              <input class="bz-input" [(ngModel)]="newTaskInstruction" placeholder="Verify per Rev-2.0 Sheet A-04 before concrete pour." />
            </div>
            <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="createTask()">Create Task</button>
          </div>
        }

        <div style="display: grid; gap: 12px;">
          @for (t of tasks(); track t.id) {
            <div class="bz-card-compact" style="border-radius: 10px; border: 1px solid var(--bz-border); padding: 12px;" [style.borderLeft]="t.isRectificationTask ? '4px solid #DC2626' : (t.ownerApprovalStatus === 'OwnerAccepted' ? '4px solid #10B981' : (t.ownerApprovalStatus === 'ChangesRequested' ? '4px solid #EF4444' : (t.ownerApprovalStatus === 'SubmittedForReview' ? '4px solid #3B82F6' : (hasSupervisorEvidence(t) ? '4px solid #FF7A00' : '4px solid #94A3B8'))))">
              <div class="flex-between mb-2">
                <div>
                  <div class="flex-row" style="gap: 6px; align-items: center;">
                    <strong style="color: var(--bz-navy); font-size: 13.5px;">{{ t.title }}</strong>
                    @if (t.isRectificationTask) {
                      <span class="bz-badge bz-badge--danger" style="font-size: 9.5px; font-weight: 700;">
                        🛠️ Rectification
                      </span>
                    }
                    <span class="bz-badge" style="font-size: 10px; background: #EEF2F6; color: #334155;">
                      {{ getTaskMilestoneTitle(t.milestoneId) }}
                    </span>
                  </div>
                  <div class="text-xs text-muted" style="margin-top: 2px;">
                    Assigned: <strong>{{ t.assigneeName }}</strong> ({{ t.assigneeRole }}) &middot; Due {{ formatDt(t.dueDate) }}
                  </div>
                </div>
                <div class="flex-row" style="gap: 5px;">
                  @if (t.ownerApprovalStatus === 'OwnerAccepted') {
                    <span class="bz-badge bz-badge--success" style="font-size: 10.5px; font-weight: 700;">
                      <app-bz-icon name="check" [size]="10" /> Owner Accepted
                    </span>
                  } @else if (t.ownerApprovalStatus === 'SubmittedForReview') {
                    <span class="bz-badge bz-badge--primary" style="font-size: 10.5px; font-weight: 700;">
                      <app-bz-icon name="eye" [size]="10" /> Visible to Owner
                    </span>
                  } @else if (t.ownerApprovalStatus === 'ChangesRequested') {
                    <span class="bz-badge bz-badge--danger" style="font-size: 10.5px; font-weight: 700;">
                      <app-bz-icon name="alert" [size]="10" /> Issue Flagged
                    </span>
                  } @else if (hasSupervisorEvidence(t)) {
                    <span class="bz-badge bz-badge--orange" style="font-size: 10.5px; font-weight: 700;">
                      📸 Photos Received &middot; Ready for PM Review
                    </span>
                  } @else {
                    <span class="bz-badge" style="font-size: 10.5px; background: #FEF3C7; color: #92400E; border: 1px solid #FDE68A;">
                      ⏳ In Progress on Site
                    </span>
                  }
                  <app-status-badge [status]="t.status" />
                </div>
              </div>

              <div class="text-xs mb-2" style="background: var(--bz-surface-muted); padding: 8px; border-radius: 6px;">
                <strong>Instruction ({{ t.linkedDocRevision || 'General' }}):</strong> {{ t.instructionText }}
              </div>

              <!-- State Notice: Waiting for Site Supervisor Execution -->
              @if (!hasSupervisorEvidence(t) && t.ownerApprovalStatus !== 'OwnerAccepted') {
                <div style="background: #F8FAFC; border: 1px dashed #CBD5E1; border-radius: 8px; padding: 8px 10px; margin-bottom: 8px; font-size: 11.5px; color: #475569; display: flex; align-items: center; gap: 6px;">
                  <app-bz-icon name="clock" [size]="13" style="color: #64748B;" />
                  <span>Assigned to Site Supervisor (<strong>{{ t.assigneeName }}</strong>). Waiting for field execution &amp; site verification photos.</span>
                </div>
              }

              <!-- Supervisor Verification Photos -->
              @if (t.supervisorPhotoUrls && t.supervisorPhotoUrls.length > 0) {
                <div class="mb-2" style="background: #FAFBFD; border: 1px solid var(--bz-border); border-radius: 8px; padding: 8px 10px;">
                  <div class="flex-between mb-1">
                    <span style="font-size: 11.5px; font-weight: 700; color: var(--bz-navy); display: flex; align-items: center; gap: 4px;">
                      <app-bz-icon name="camera" [size]="12" /> Supervisor Site Evidence ({{ t.supervisorPhotoUrls.length }} Photos)
                    </span>
                    <span class="text-xs text-muted">Field Inspection</span>
                  </div>
                  <div class="flex-row" style="gap: 6px; flex-wrap: wrap;">
                    @for (photo of t.supervisorPhotoUrls; track photo) {
                      <div
                        style="width: 54px; height: 42px; border-radius: 6px; overflow: hidden; border: 1px solid var(--bz-border); cursor: pointer; position: relative;"
                        (click)="previewImg.set(photo)"
                        title="Click to inspect photo"
                      >
                        <img [src]="photo" style="width: 100%; height: 100%; object-fit: cover;" alt="Site photo" />
                        <div style="position: absolute; bottom: 0; inset-inline: 0; background: rgba(0,0,0,0.65); color: #fff; font-size: 8px; text-align: center;">View</div>
                      </div>
                    }
                  </div>
                  @if (t.supervisorCompletionNotes) {
                    <div class="text-xs text-muted mt-1" style="font-style: italic;">
                      Supervisor: "{{ t.supervisorCompletionNotes }}"
                    </div>
                  }
                  @if (t.ownerApprovalStatus === 'PendingSubmission' || !t.ownerApprovalStatus) {
                    <div class="text-xs text-muted mt-2" style="color: var(--bz-orange); font-size: 11px;">
                      👉 Inspect the supervisor's site photos above. Once verified, click <strong>"Approve &amp; Make Visible to Owner"</strong> to publish to the client.
                    </div>
                  }
                </div>
              }

              <!-- Project Owner Issue Flagged & Rectification Task Creator -->
              @if (t.ownerApprovalStatus === 'ChangesRequested' && t.ownerFeedback) {
                <div class="mb-2" style="background: #FEF2F2; border: 1px solid #F87171; border-radius: 8px; padding: 10px 12px;">
                  <div class="flex-between mb-1">
                    <div class="flex-row" style="gap: 6px; align-items: center;">
                      <app-bz-icon name="alert" [size]="14" style="color: #DC2626;" />
                      <strong style="color: #991B1B; font-size: 12.5px;">Owner Issue Flagged (Not Accepted)</strong>
                    </div>
                    <span class="bz-badge bz-badge--danger" style="font-size: 10px; font-weight: 700;">Issue Active</span>
                  </div>
                  <div style="color: #7F1D1D; font-size: 12px; margin: 4px 0 8px; font-weight: 500;">
                    "{{ t.ownerFeedback }}"
                  </div>

                  @if (t.linkedRectificationTaskId) {
                    <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 6px; padding: 6px 10px; font-size: 11.5px; color: #166534; display: flex; align-items: center; gap: 6px;">
                      <app-bz-icon name="check" [size]="12" />
                      <span>Linked Rectification Task created under same milestone and assigned to Supervisor.</span>
                    </div>
                  } @else {
                    <div class="flex-between" style="border-top: 1px dashed #FCA5A5; padding-top: 8px;">
                      <button
                        type="button"
                        class="bz-btn bz-btn-sm"
                        style="background: #DC2626; color: #FFFFFF; font-size: 11px; padding: 4px 10px; font-weight: 700;"
                        (click)="startRectificationForTask(t.id, t.title, t.ownerFeedback)"
                      >
                        <app-bz-icon name="plus" [size]="11" /> + Create Rectification Task for Supervisor
                      </button>
                      <button
                        type="button"
                        class="bz-btn bz-btn-secondary bz-btn-sm"
                        style="font-size: 10.5px; padding: 3px 8px;"
                        (click)="ops.submitTaskToOwnerReview(t.id)"
                      >
                        Resubmit Directly
                      </button>
                    </div>
                  }
                </div>

                @if (rectifyingTaskId() === t.id) {
                  <div class="bz-card-compact mb-2 mt-1" style="background: #FFF7ED; border: 1px solid #FDBA74; border-radius: 8px; padding: 12px;">
                    <div class="flex-between mb-2">
                      <strong style="font-size: 12.5px; color: #9A3412;">
                        Assign Rectification Task under Milestone: "{{ getTaskMilestoneTitle(t.milestoneId) }}"
                      </strong>
                      <span class="bz-badge" style="font-size: 10px; background: #FFEDD5; color: #9A3412;">Same Milestone</span>
                    </div>
                    <div class="bz-field mb-2">
                      <label class="bz-label">Task Title <span class="req">*</span></label>
                      <input class="bz-input" [(ngModel)]="rectTaskTitle" />
                    </div>
                    <div class="bz-grid bz-grid-2 mb-2">
                      <div class="bz-field">
                        <label class="bz-label">Assigned Supervisor</label>
                        <select class="bz-select" [(ngModel)]="rectTaskAssignee">
                          @for (st of staffUsers(); track st.id) {
                            <option [value]="st.id">{{ st.fullName }} ({{ st.accountCategory }})</option>
                          }
                        </select>
                      </div>
                      <div class="bz-field">
                        <label class="bz-label">Target Completion Date</label>
                        <input type="date" class="bz-input" [(ngModel)]="rectTaskDue" />
                      </div>
                    </div>
                    <div class="bz-field mb-2">
                      <label class="bz-label">Supervisor Rectification Instruction <span class="req">*</span></label>
                      <input class="bz-input" [(ngModel)]="rectTaskInstruction" />
                    </div>
                    <div class="flex-row" style="gap: 6px;">
                      <button
                        type="button"
                        class="bz-btn bz-btn-primary bz-btn-sm"
                        [disabled]="!rectTaskTitle.trim()"
                        (click)="saveRectificationTask(t.id)"
                      >
                        Assign to Supervisor
                      </button>
                      <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="rectifyingTaskId.set(null)">
                        Cancel
                      </button>
                    </div>
                  </div>
                }
              }

              <!-- Task Client Communication & Clarification Chat Drawer -->
              @if (expandedChatTaskId() === t.id) {
                <div class="mt-2 mb-2" style="background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 8px; padding: 10px 12px;">
                  <div class="flex-between mb-2">
                    <div class="flex-row" style="gap: 6px; align-items: center;">
                      <app-bz-icon name="chat" [size]="13" style="color: var(--bz-blue-dark);" />
                      <strong style="font-size: 12px; color: var(--bz-navy);">
                        Task Client Communication &amp; Clarification Chat
                      </strong>
                    </div>
                    <span class="text-xs text-muted">{{ t.clientChatThread?.length || 0 }} message(s)</span>
                  </div>

                  <!-- Messages Stream -->
                  <div style="max-height: 180px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; margin-bottom: 8px; padding-right: 4px;">
                    @for (msg of t.clientChatThread || []; track msg.id) {
                      <div
                        style="padding: 6px 10px; border-radius: 8px; font-size: 11.5px; max-width: 88%;"
                        [style.alignSelf]="msg.senderRole === 'ContractorPM' ? 'flex-end' : 'flex-start'"
                        [style.background]="msg.senderRole === 'ContractorPM' ? '#E0F2FE' : (msg.senderRole === 'ProjectOwner' ? '#FEF3C7' : '#F1F5F9')"
                        [style.color]="msg.senderRole === 'ContractorPM' ? '#0369A1' : (msg.senderRole === 'ProjectOwner' ? '#92400E' : '#334155')"
                        [style.border]="msg.senderRole === 'ContractorPM' ? '1px solid #BAE6FD' : (msg.senderRole === 'ProjectOwner' ? '1px solid #FDE68A' : '1px solid #E2E8F0')"
                      >
                        <div class="flex-between" style="font-size: 10px; opacity: 0.85; margin-bottom: 2px; gap: 8px;">
                          <strong>{{ msg.senderName }}</strong>
                          <span>{{ formatTimeOnly(msg.sentAt) }}</span>
                        </div>
                        <div>{{ msg.message }}</div>
                      </div>
                    }
                    @if (!t.clientChatThread?.length) {
                      <div class="text-xs text-muted" style="text-align: center; padding: 8px;">
                        No clarification messages yet for this task. Chat directly with the Project Owner below.
                      </div>
                    }
                  </div>

                  <!-- Chat Message Input (Clean - No Simulator Button) -->
                  <div class="flex-row" style="gap: 6px;">
                    <input
                      class="bz-input"
                      style="flex: 1; font-size: 11.5px; padding: 5px 10px;"
                      [(ngModel)]="taskChatInputs[t.id]"
                      placeholder="Type clarification message to Project Owner..."
                      (keyup.enter)="sendTaskChat(t.id)"
                    />
                    <button
                      type="button"
                      class="bz-btn bz-btn-primary bz-btn-sm"
                      style="font-size: 11px; padding: 4px 10px;"
                      (click)="sendTaskChat(t.id)"
                    >
                      Send
                    </button>
                  </div>
                </div>
              }

              @if (t.blockerNotes) {
                <div class="text-xs mb-2" style="color: var(--bz-danger);">Blocker: {{ t.blockerNotes }}</div>
              }

              <div class="flex-between" style="border-top: 1px dashed var(--bz-border); padding-top: 8px; margin-top: 6px;">
                <button
                  type="button"
                  class="bz-btn bz-btn-ghost bz-btn-sm"
                  style="font-size: 11px; padding: 3px 8px; color: var(--bz-blue-dark);"
                  (click)="toggleTaskChat(t.id)"
                >
                  <app-bz-icon name="chat" [size]="12" />
                  Client Chat ({{ t.clientChatThread?.length || 0 }})
                </button>

                <div class="flex-row" style="gap: 6px; align-items: center; flex-wrap: wrap;">
                  @if (!t.instructionAcknowledged) {
                    <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="ops.acknowledgeTaskInstruction(t.id)">
                      Acknowledge Instruction
                    </button>
                  }
                  @if (t.ownerApprovalStatus === 'OwnerAccepted') {
                    <span class="text-xs" style="color: #166534; font-weight: 600; display: flex; align-items: center; gap: 4px;">
                      <app-bz-icon name="check" [size]="12" /> Verified &amp; Accepted by Owner
                    </span>
                  } @else if (t.ownerApprovalStatus === 'SubmittedForReview') {
                    <span class="text-xs" style="color: #0284C7; font-weight: 600; display: flex; align-items: center; gap: 4px;">
                      <app-bz-icon name="clock" [size]="12" /> Visible to Owner on Mobile App (Awaiting Sign-off)
                    </span>
                  } @else if (t.ownerApprovalStatus === 'ChangesRequested') {
                    @if (hasSupervisorEvidence(t)) {
                      <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="ops.submitTaskToOwnerReview(t.id)">
                        <app-bz-icon name="refresh" [size]="11" /> Rectify &amp; Resubmit to Owner
                      </button>
                    }
                  } @else if (hasSupervisorEvidence(t)) {
                    <button
                      type="button"
                      class="bz-btn bz-btn-primary bz-btn-sm"
                      style="font-size: 11px; padding: 4px 10px; font-weight: 700; background: var(--bz-orange);"
                      (click)="ops.submitTaskToOwnerReview(t.id)"
                    >
                      <app-bz-icon name="upload" [size]="11" /> Approve &amp; Make Visible to Owner
                    </button>
                  } @else {
                    <span class="text-xs text-muted" style="display: flex; align-items: center; gap: 4px;">
                      ⏳ Awaiting Supervisor Photos
                    </span>
                  }
                </div>
              </div>
            </div>
          }
        </div>

        @if (previewImg()) {
          <div
            style="position: fixed; inset: 0; background: rgba(15,23,42,0.85); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 20px;"
            (click)="previewImg.set(null)"
          >
            <div style="background: #fff; border-radius: 12px; max-width: 540px; width: 100%; overflow: hidden;" (click)="$event.stopPropagation()">
              <div class="flex-between" style="padding: 10px 14px; border-bottom: 1px solid var(--bz-border);">
                <strong style="font-size: 13px; color: var(--bz-navy);">Supervisor Site Inspection Photo</strong>
                <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" (click)="previewImg.set(null)">
                  <app-bz-icon name="x" [size]="16" />
                </button>
              </div>
              <img [src]="previewImg()" style="width: 100%; max-height: 420px; object-fit: contain; background: #0F172A;" alt="Inspection photo" />
            </div>
          </div>
        }
      </div>

      <!-- Technical RFIs -->
      <div class="bz-card">
        <div class="bz-card-header">
          <h3 class="bz-card-title">Technical RFIs & Clarifications</h3>
        </div>

        <div class="bz-card-compact mb-3" style="background: var(--bz-surface-muted);">
          <div class="bz-field">
            <label class="bz-label">Subject</label>
            <input class="bz-input" [(ngModel)]="rfiSubject" placeholder="e.g., Staircase rebar starter bar overlap" />
          </div>
          <div class="bz-field">
            <label class="bz-label">Question (Linked to Active Drawing)</label>
            <textarea class="bz-textarea" [(ngModel)]="rfiQuestion" placeholder="Clarify slab reinforcement detail at grid B4..."></textarea>
          </div>
          <button type="button" class="bz-btn bz-btn-navy bz-btn-sm" (click)="raiseRfi()">Submit Technical RFI</button>
        </div>

        <div style="display: grid; gap: 10px;">
          @for (r of rfis(); track r.id) {
            <div class="bz-card-compact">
              <div class="flex-between">
                <strong>{{ r.subject }}</strong>
                <app-status-badge [status]="r.status" />
              </div>
              <div class="text-xs text-muted mt-2">{{ r.raisedByName }} · Ref {{ r.linkedDocRevision }}</div>
              <p class="text-xs mt-2">{{ r.question }}</p>
              @if (r.responseText) {
                <div class="bz-banner bz-banner--success text-xs mt-2">
                  <strong>Answer ({{ r.respondedBy }}):</strong> {{ r.responseText }}
                </div>
              } @else {
                <div class="flex-row mt-2">
                  <input class="bz-input" style="flex: 1;" [(ngModel)]="rfiReplies[r.id]" placeholder="Enter technical resolution..." />
                  <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="answerRfi(r.id)">Reply</button>
                </div>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class TasksRfisTabComponent {
  readonly projectId = input.required<string>();
  readonly store = inject(BuildZyncStoreService);
  readonly ops = inject(MockOperationsService);
  readonly formatDt = formatDateShort;

  readonly showNewTask = signal(false);
  readonly taskError = signal('');
  newTaskMilestoneId = '';
  newTaskTitle = '';
  newTaskAssignee = 'usr_eng_kavindu';
  newTaskPred = '';
  newTaskInstruction = '';

  rfiSubject = '';
  rfiQuestion = '';
  rfiReplies: Record<string, string> = {};

  readonly tasks = computed(() => this.store.state().tasks.filter((t) => t.projectId === this.projectId()));
  readonly rfis = computed(() => this.store.state().rfis.filter((r) => r.projectId === this.projectId()));
  readonly milestones = computed(() => this.store.state().milestones.filter((m) => m.projectId === this.projectId()));
  readonly isPm = computed(() => this.store.currentRole() === 'ContractorPM');
  readonly staffUsers = computed(() =>
    this.store
      .state()
      .users.filter((u) => u.accountCategory === 'SiteEngineer' || u.accountCategory === 'SiteSupervisor'),
  );

  readonly previewImg = signal<string | null>(null);
  readonly rectifyingTaskId = signal<string | null>(null);
  rectTaskTitle = '';
  rectTaskAssignee = 'usr_sup_tharindu';
  rectTaskDue = '2026-11-20';
  rectTaskInstruction = '';

  readonly expandedChatTaskId = signal<string | null>(null);
  taskChatInputs: Record<string, string> = {};

  startRectificationForTask(taskId: string, parentTitle: string, feedback: string | null | undefined): void {
    this.rectifyingTaskId.set(taskId);
    this.rectTaskTitle = `Rectify: ${parentTitle}`;
    this.rectTaskAssignee = 'usr_sup_tharindu';
    this.rectTaskDue = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
    this.rectTaskInstruction = feedback
      ? `Rectify on site per Owner feedback: ${feedback}`
      : 'Correct site defects per client review before requesting acceptance.';
  }

  saveRectificationTask(parentTaskId: string): void {
    if (!this.rectTaskTitle.trim()) return;
    this.ops.createRectificationTask({
      parentTaskId,
      title: this.rectTaskTitle.trim(),
      instructionText: this.rectTaskInstruction.trim(),
      dueDate: this.rectTaskDue,
      assigneeUserId: this.rectTaskAssignee,
    });
    this.rectifyingTaskId.set(null);
  }

  toggleTaskChat(taskId: string): void {
    this.expandedChatTaskId.set(this.expandedChatTaskId() === taskId ? null : taskId);
  }

  sendTaskChat(taskId: string): void {
    const text = this.taskChatInputs[taskId]?.trim();
    if (!text) return;
    this.ops.sendTaskChatMessage(taskId, text, 'ContractorPM');
    this.taskChatInputs[taskId] = '';
  }

  hasSupervisorEvidence(t: ProjectTask): boolean {
    return !!(t.supervisorPhotoUrls && t.supervisorPhotoUrls.length > 0);
  }

  formatTimeOnly(iso: string | undefined): string {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  }

  getTaskMilestoneTitle(milestoneId: string | null): string {
    if (!milestoneId) return 'General Task';
    const ms = this.milestones().find((m) => m.id === milestoneId);
    return ms ? `${ms.sequenceOrder}. ${ms.title}` : 'Milestone Task';
  }

  promptOwnerReject(taskId: string): void {
    const feedback = window.prompt(
      'Enter the issue or change request from Project Owner:',
      'Rebar binding wire spacing deviates from drawing S-02 at column C-03. Please rectify.',
    );
    if (feedback) {
      this.ops.ownerRequestsTaskChanges(taskId, feedback);
    }
  }

  createTask(): void {
    this.taskError.set('');
    const msId = this.newTaskMilestoneId || this.milestones()[0]?.id || '';
    const wpId = this.store.state().workPackages.find((w) => w.projectId === this.projectId())?.id ?? '';
    const res = this.ops.addTaskWithDagValidation({
      projectId: this.projectId(),
      milestoneId: msId,
      workPackageId: wpId,
      title: this.newTaskTitle,
      description: this.newTaskInstruction,
      assigneeUserId: this.newTaskAssignee,
      plannedStart: '2026-11-12',
      dueDate: '2026-12-05',
      predecessorTaskIds: this.newTaskPred ? [this.newTaskPred] : [],
      linkedDocId: null,
      linkedDocRevision: 'Rev-2.0',
      instructionText: this.newTaskInstruction,
    });
    if (!res.ok) {
      this.taskError.set(res.error || 'Task failed.');
      return;
    }
    this.newTaskTitle = '';
    this.showNewTask.set(false);
  }

  testSelfCycle(taskId: string): void {
    const res = this.ops.validateTaskDependencyCycle(taskId, taskId, this.projectId());
    if (!res.ok) this.taskError.set(res.error || 'Cycle blocked.');
  }

  raiseRfi(): void {
    const firstTask = this.tasks()[0]?.id ?? '';
    const res = this.ops.raiseTechnicalRfi({
      projectId: this.projectId(),
      taskId: firstTask,
      linkedDocRevision: 'Rev-2.0',
      subject: this.rfiSubject,
      question: this.rfiQuestion,
      evidenceFile: 'Site-RFI-Snap.jpg',
    });
    if (res.ok) {
      this.rfiSubject = '';
      this.rfiQuestion = '';
    }
  }

  answerRfi(rfiId: string): void {
    const text = this.rfiReplies[rfiId] || '';
    if (!text.trim()) return;
    this.ops.answerTechnicalRfi(rfiId, text);
    this.rfiReplies[rfiId] = '';
  }
}

@Component({
  selector: 'app-site-ops-workforce-tab',
  standalone: true,
  imports: [FormsModule, BzIconComponent],
  template: `
    <!-- Executive Operations Header & Synced Date Navigator -->
    <div class="siteops-header mb-3">
      <div class="siteops-header-title">
        <div class="siteops-icon-circle">
          <app-bz-icon name="hardhat" [size]="22" />
        </div>
        <div>
          <h3 class="siteops-title">Site Workforce &amp; Daily Progress Operations</h3>
          <p class="siteops-subtitle">
            Daily site labour muster roll, verified task execution &amp; field photo evidence.
          </p>
        </div>
      </div>

      <!-- Date Navigator Control -->
      <div class="date-navigator">
        <button type="button" class="date-nav-btn" (click)="changeDate(-1)" title="Previous Day">
          <app-bz-icon name="chevron-left" [size]="14" />
        </button>
        <div class="date-input-wrap">
          <app-bz-icon name="calendar" [size]="14" class="date-icon" />
          <input type="date" class="date-picker-input" [ngModel]="attDate()" (ngModelChange)="onDateChanged($event)" />
        </div>
        <button type="button" class="date-nav-btn" (click)="changeDate(1)" title="Next Day">
          <app-bz-icon name="chevron-right" [size]="14" />
        </button>
        <button type="button" class="date-today-btn" (click)="setToday()">
          Today
        </button>
        <div class="date-pill">
          <app-bz-icon name="calendar" [size]="12" />
          <span>{{ formattedDate() }}</span>
        </div>
      </div>
    </div>

    <!-- Metric KPI Ribbon -->
    <div class="kpi-grid mb-4">
      <div class="kpi-card">
        <div class="kpi-icon kpi-icon--navy">
          <app-bz-icon name="users" [size]="18" />
        </div>
        <div class="kpi-content">
          <span class="kpi-label">Registered Crew</span>
          <span class="kpi-value">{{ workers().length }} <small>Workers</small></span>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon kpi-icon--success">
          <app-bz-icon name="check" [size]="18" />
        </div>
        <div class="kpi-content">
          <span class="kpi-label">Present (8h Full)</span>
          <span class="kpi-value val--success">{{ presentFullCount() }} <small>on site</small></span>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon kpi-icon--warning">
          <app-bz-icon name="clock" [size]="18" />
        </div>
        <div class="kpi-content">
          <span class="kpi-label">Half Day (4h)</span>
          <span class="kpi-value val--warning">{{ halfDayCount() }}</span>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon kpi-icon--danger">
          <app-bz-icon name="x" [size]="18" />
        </div>
        <div class="kpi-content">
          <span class="kpi-label">Absent</span>
          <span class="kpi-value val--danger">{{ absentCount() }}</span>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon kpi-icon--info">
          <app-bz-icon name="chart" [size]="18" />
        </div>
        <div class="kpi-content">
          <span class="kpi-label">Labour Man-Hours</span>
          <span class="kpi-value val--info">{{ totalManHours() }} <small>hrs</small></span>
        </div>
      </div>

      @if (isPm()) {
        <div class="kpi-card">
          <div class="kpi-icon kpi-icon--orange">
            <app-bz-icon name="wallet" [size]="18" />
          </div>
          <div class="kpi-content">
            <span class="kpi-label">Est. Day Wages (PM)</span>
            <span class="kpi-value val--orange">LKR {{ dailyWageTotal().toLocaleString() }}</span>
          </div>
        </div>
      }
    </div>

    <!-- Main Operations Grid: Left (Workforce) + Right (Reports & Photos) -->
    <div class="bz-grid bz-grid-2">
      <!-- LEFT CARD: Site Workforce Attendance Muster Roll -->
      <div class="bz-card workforce-card">
        <div class="bz-card-header workforce-header">
          <div>
            <div class="flex-row" style="gap: 8px; align-items: center;">
              <h3 class="bz-card-title">Site Labour Muster Roll</h3>
              <span class="muster-count-badge">{{ workers().length }} Workers</span>
            </div>
            <p class="bz-card-subtitle">
              Attendance records for {{ formattedDate() }}. Retroactive modifications require an audit reason.
            </p>
          </div>
          <div class="flex-row" style="gap: 6px;">
            <button
              type="button"
              class="bz-btn bz-btn-sm"
              [class.bz-btn-navy]="!showAddWorker()"
              [class.bz-btn-secondary]="showAddWorker()"
              (click)="showAddWorker.set(!showAddWorker())"
            >
              <app-bz-icon [name]="showAddWorker() ? 'x' : 'plus'" [size]="13" />
              {{ showAddWorker() ? 'Cancel' : '+ Register Labour' }}
            </button>
            @if (unmarkedCount() > 0) {
              <button
                type="button"
                class="bz-btn bz-btn-sm bz-btn-ghost-success"
                (click)="markAllRemainingPresent()"
                title="Mark all unrecorded workers as Present (8h)"
              >
                <app-bz-icon name="check" [size]="13" />
                All Present ({{ unmarkedCount() }})
              </button>
            }
          </div>
        </div>

        @if (attError()) {
          <div class="audit-error-banner mb-3">
            <div class="flex-row" style="gap: 8px; align-items: center;">
              <app-bz-icon name="alert" [size]="16" style="color: #DC2626;" />
              <div>
                <strong>Attendance Audit Alert:</strong> {{ attError() }}
              </div>
            </div>
          </div>
        }

        <!-- PM Remote Attendance Verification & Auto-Purge Photo Gate -->
        @if (dayMuster(); as m) {
          @if (m.status === 'PendingPMVerification') {
            <div class="mb-3" style="background: #FFF7ED; border: 1px solid #FDBA74; border-radius: 10px; padding: 12px 14px;">
              <div class="flex-between mb-2" style="gap: 8px; flex-wrap: wrap;">
                <div style="display: flex; align-items: center; gap: 6px;">
                  <app-bz-icon name="camera" [size]="15" style="color: #EA580C;" />
                  <strong style="font-size: 13px; color: #9A3412;">Morning Crew Muster Photo — Pending PM Verification</strong>
                </div>
                <span class="bz-badge bz-badge--orange" style="font-size: 10px;">
                  Submitted: {{ m.presentCountAtSubmission }} Crew &middot; {{ m.submittedByName }}
                </span>
              </div>

              <div class="flex-row" style="gap: 12px; align-items: center; flex-wrap: wrap;">
                @if (m.musterPhotoUrl) {
                  <div
                    style="width: 88px; height: 62px; border-radius: 8px; overflow: hidden; border: 2px solid #FB923C; cursor: pointer; position: relative; flex-shrink: 0;"
                    (click)="openLightbox(m.musterPhotoUrl, 'Morning Crew Muster Photo (' + attDate() + ')')"
                    title="Click to zoom and count crew in photo"
                  >
                    <img [src]="m.musterPhotoUrl" style="width: 100%; height: 100%; object-fit: cover;" alt="Crew muster photo" />
                    <div style="position: absolute; bottom: 0; inset-inline: 0; background: rgba(0,0,0,0.68); color: #fff; font-size: 9px; text-align: center; padding: 1px 0;">
                      Inspect Crew
                    </div>
                  </div>
                }
                <div style="flex: 1; min-width: 200px;">
                  <div class="text-xs" style="color: #7C2D12; line-height: 1.45;">
                    Compare headcount in the photo against the <strong>{{ presentFullCount() + halfDayCount() }} marked worker(s)</strong> below.
                    Once verified, this photo is <strong>automatically deleted</strong>.
                  </div>
                  @if (isPm()) {
                    <div class="flex-row mt-2" style="gap: 8px; flex-wrap: wrap;">
                      <button
                        type="button"
                        class="bz-btn bz-btn-primary bz-btn-sm"
                        style="background: #16A34A; border-color: #16A34A; font-weight: 700;"
                        (click)="verifyMuster(m.id, true)"
                      >
                        <app-bz-icon name="check" [size]="12" /> Verify &amp; Lock Attendance (Auto-Delete Photo)
                      </button>
                      <button
                        type="button"
                        class="bz-btn bz-btn-danger-outline bz-btn-sm"
                        (click)="showFlagInput.set(!showFlagInput())"
                      >
                        <app-bz-icon name="alert" [size]="12" /> Flag Discrepancy
                      </button>
                    </div>
                  }
                </div>
              </div>

              @if (showFlagInput() && isPm()) {
                <div class="flex-row mt-2 pt-2" style="gap: 8px; border-top: 1px dashed #FDBA74;">
                  <input
                    class="bz-input"
                    style="flex: 1; font-size: 12px;"
                    [(ngModel)]="flagReason"
                    placeholder="Explain mismatch (e.g. Photo shows 5 workers, 7 marked present)..."
                  />
                  <button type="button" class="bz-btn bz-btn-danger bz-btn-sm" (click)="verifyMuster(m.id, false)">
                    Send Flag to Supervisor
                  </button>
                </div>
              }
            </div>
          } @else if (m.status === 'VerifiedLocked') {
            <div class="mb-3" style="background: #F0FDF4; border: 1px solid #86EFAC; border-radius: 10px; padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <app-bz-icon name="check" [size]="16" style="color: #16A34A;" />
                <div class="text-xs" style="color: #166534;">
                  <strong>Attendance Verified &amp; Locked</strong> by {{ m.verifiedByPmName }}
                  <div style="color: #15803D; font-size: 11px; margin-top: 1px;">
                    🗑️ Supervisor's muster verification photo was automatically deleted after PM approval.
                  </div>
                </div>
              </div>
              <span class="bz-badge bz-badge--success" style="font-size: 10px;">Payroll Locked</span>
            </div>
          } @else if (m.status === 'FlaggedDiscrepancy') {
            <div class="mb-3" style="background: #FEF2F2; border: 1px solid #FCA5A5; border-radius: 10px; padding: 10px 14px;">
              <div class="text-xs" style="color: #991B1B;">
                <strong>⚠ Muster Discrepancy Flagged by PM:</strong> "{{ m.pmNotes }}"
              </div>
              <div class="text-xs text-muted mt-1">Waiting for Site Supervisor to recount crew and submit a fresh muster photo.</div>
            </div>
          }
        } @else {
          <div class="mb-3" style="background: #F8FAFC; border: 1px dashed #CBD5E1; border-radius: 10px; padding: 10px 14px; font-size: 12px; color: #475569; display: flex; align-items: center; gap: 8px;">
            <app-bz-icon name="clock" [size]="14" style="color: #64748B;" />
            <span>Awaiting Site Supervisor's <strong>Morning Crew Muster Photo</strong> for {{ attDate() }} before PM payroll verification.</span>
          </div>
        }

        <!-- Collapsible Register Non-Login Worker Drawer -->
        @if (showAddWorker()) {
          <div class="register-drawer mb-3">
            <div class="register-drawer-title">
              <app-bz-icon name="user" [size]="14" style="color: var(--bz-orange);" />
              <strong>Register Non-Login Site Labourer</strong>
            </div>
            <div class="register-grid">
              <div class="reg-field">
                <label class="reg-label">Full Name <span class="req">*</span></label>
                <input class="bz-input" [(ngModel)]="workerName" placeholder="e.g. Sunil Perera" />
              </div>
              <div class="reg-field">
                <label class="reg-label">Trade / Skill Category</label>
                <input
                  class="bz-input"
                  [(ngModel)]="workerTrade"
                  placeholder="e.g. Mason / Bar Bender"
                  list="trade-options"
                />
                <datalist id="trade-options">
                  <option value="Head Mason"></option>
                  <option value="Mason"></option>
                  <option value="Plasterer / Tiler"></option>
                  <option value="Bar Bender / Steel Fixer"></option>
                  <option value="Carpenter / Formworker"></option>
                  <option value="Electrician"></option>
                  <option value="Plumber"></option>
                  <option value="Painter"></option>
                  <option value="General Labourer / Helper"></option>
                </datalist>
              </div>
              @if (isPm()) {
                <div class="reg-field">
                  <label class="reg-label">Daily Wage Rate (LKR)</label>
                  <input type="number" class="bz-input" [(ngModel)]="workerRate" placeholder="4800" />
                </div>
              }
            </div>
            <div class="flex-between mt-2 pt-2" style="border-top: 1px solid var(--bz-border);">
              <span class="text-xs text-muted">Worker will be immediately available in daily muster roll.</span>
              <button
                type="button"
                class="bz-btn bz-btn-primary bz-btn-sm"
                [disabled]="!workerName.trim()"
                (click)="addWorker()"
              >
                <app-bz-icon name="plus" [size]="13" /> Add to Site Muster
              </button>
            </div>
          </div>
        }

        <!-- Workers Attendance Cards List -->
        <div class="workers-list">
          @for (w of workers(); track w.id) {
            <div
              class="worker-row-card"
              [class.status--present]="attendanceStatusFor(w.id) === 'Present'"
              [class.status--halfday]="attendanceStatusFor(w.id) === 'HalfDay'"
              [class.status--absent]="attendanceStatusFor(w.id) === 'Absent'"
            >
              <div class="worker-card-main">
                <!-- Avatar with Trade Initials -->
                <div class="worker-avatar" [style.background]="getTradeBadge(w.trade).bg" [style.color]="getTradeBadge(w.trade).color">
                  {{ getInitials(w.fullName) }}
                </div>

                <!-- Worker Info -->
                <div class="worker-details">
                  <div class="flex-row" style="gap: 6px; align-items: center; flex-wrap: wrap;">
                    <strong class="worker-name">{{ w.fullName }}</strong>
                    <span class="trade-pill" [style.background]="getTradeBadge(w.trade).bg" [style.color]="getTradeBadge(w.trade).color">
                      {{ w.trade }}
                    </span>
                  </div>
                  <div class="worker-subtext">
                    <span class="badge-role-tag">No-Login Labour</span>
                    &middot;
                    @if (isPm()) {
                      <span class="wage-rate">Rate: LKR {{ w.dailyRateLkr.toLocaleString() }}/day</span>
                      @if (attendanceStatusFor(w.id) === 'Present') {
                        <span class="wage-earned wage-earned--full">&middot; Today: LKR {{ w.dailyRateLkr.toLocaleString() }} (8h)</span>
                      } @else if (attendanceStatusFor(w.id) === 'HalfDay') {
                        <span class="wage-earned wage-earned--half">&middot; Today: LKR {{ (w.dailyRateLkr / 2).toLocaleString() }} (4h)</span>
                      } @else if (attendanceStatusFor(w.id) === 'Absent') {
                        <span class="wage-earned wage-earned--zero">&middot; Absent (LKR 0)</span>
                      }
                    } @else {
                      <span class="text-muted">Daily Wage (PM Only)</span>
                    }
                  </div>
                </div>

                <!-- Current Status Pill -->
                <div class="worker-status-pill-wrap">
                  @switch (attendanceStatusFor(w.id)) {
                    @case ('Present') {
                      <span class="status-chip chip--present">
                        <span class="status-dot"></span> Present (8h)
                      </span>
                    }
                    @case ('HalfDay') {
                      <span class="status-chip chip--halfday">
                        <span class="status-dot"></span> Half Day (4h)
                      </span>
                    }
                    @case ('Absent') {
                      <span class="status-chip chip--absent">
                        <span class="status-dot"></span> Absent
                      </span>
                    }
                    @default {
                      <span class="status-chip chip--unmarked">
                        <span class="status-dot"></span> Unmarked
                      </span>
                    }
                  }
                </div>
              </div>

              <!-- Segmented Attendance Toggle Control -->
              <div class="worker-actions-bar">
                <div class="segmented-control">
                  <button
                    type="button"
                    class="seg-btn seg-btn--present"
                    [class.active]="attendanceStatusFor(w.id) === 'Present'"
                    (click)="markAttendance(w.id, 'Present', 8)"
                  >
                    <app-bz-icon name="check" [size]="12" /> Present (8h)
                  </button>
                  <button
                    type="button"
                    class="seg-btn seg-btn--halfday"
                    [class.active]="attendanceStatusFor(w.id) === 'HalfDay'"
                    (click)="markAttendance(w.id, 'HalfDay', 4)"
                  >
                    <app-bz-icon name="clock" [size]="12" /> Half Day (4h)
                  </button>
                  <button
                    type="button"
                    class="seg-btn seg-btn--absent"
                    [class.active]="attendanceStatusFor(w.id) === 'Absent'"
                    (click)="markAttendance(w.id, 'Absent', 0)"
                  >
                    <app-bz-icon name="x" [size]="12" /> Absent
                  </button>
                </div>

                <!-- Toggle Correction Reason Drawer -->
                <button
                  type="button"
                  class="btn-correction-toggle"
                  [class.has-note]="!!correctionReasons[w.id]"
                  (click)="toggleCorrection(w.id)"
                  title="Audit correction note for retroactive changes"
                >
                  <app-bz-icon name="edit" [size]="11" />
                  {{ expandedCorrections[w.id] ? 'Hide Note' : (correctionReasons[w.id] ? 'Edit Note' : 'Add Note') }}
                </button>
              </div>

              <!-- Collapsible Correction Reason Note Box -->
              @if (expandedCorrections[w.id]) {
                <div class="correction-note-box mt-2">
                  <div class="correction-header">
                    <span class="correction-badge">Audit Note</span>
                    <span class="text-xs text-muted">Mandatory if modifying an already recorded attendance entry</span>
                  </div>
                  <input
                    class="bz-input correction-input"
                    [(ngModel)]="correctionReasons[w.id]"
                    placeholder="Enter reason for modifying entry (e.g., Worker arrived at 1:00 PM for half-day session)..."
                  />
                </div>
              }
            </div>
          }
          @if (workers().length === 0) {
            <div class="empty-state-box">
              <app-bz-icon name="users" [size]="28" style="color: #94A3B8; margin-bottom: 6px;" />
              <p style="margin: 0; font-weight: 600; color: #475569;">No site labourers registered yet</p>
              <p style="font-size: 12px; color: #94A3B8; margin-top: 2px;">Click "+ Register Labour" above to create non-login workforce members.</p>
            </div>
          }
        </div>
      </div>

      <!-- RIGHT CARD: Daily Site Reports & Photo Evidence (Synced with Date) -->
      <div class="bz-card reports-card">
        <div class="bz-card-header reports-header">
          <div>
            <div class="flex-row" style="gap: 8px; align-items: center;">
              <h3 class="bz-card-title">Daily Site Reports &amp; Photo Evidence</h3>
              <span class="synced-date-tag">
                <app-bz-icon name="calendar" [size]="12" /> {{ attDate() }}
              </span>
            </div>
            <p class="bz-card-subtitle">
              Verified tasks, supervisor execution logs &amp; field site photos for {{ formattedDate() }}.
            </p>
          </div>
          <div class="flex-row" style="gap: 6px;">
            <span class="weather-pill" [class.weather--rain]="getActiveWeather() === 'Heavy Rain'">
              <app-bz-icon [name]="getActiveWeather() === 'Clear' ? 'sun' : 'cloud'" [size]="13" />
              {{ getActiveWeather() }}
            </span>
            <span class="manhours-pill">
              👷 {{ presentWorkers().length }} Crew &middot; {{ totalManHours() }}h
            </span>
          </div>
        </div>

        <!-- 1. Daily Work Progress Logs for Date -->
        <div class="tasks-section mb-4">
          <div class="section-banner">
            <div class="flex-row" style="gap: 6px; align-items: center;">
              <app-bz-icon name="clipboard" [size]="14" style="color: var(--bz-navy);" />
              <strong class="section-title">
                Daily Work Logs for {{ attDate() }} ({{ reportsForDate().length }})
              </strong>
            </div>
            <span class="text-xs text-muted">Site Progress &amp; Quantities</span>
          </div>

          <div class="tasks-stack mb-4">
            @for (r of reportsForDate(); track r.id) {
              <div class="site-task-card" style="border-left: 4px solid #3B82F6;">
                <div class="flex-between mb-1">
                  <strong class="task-title">{{ r.submittedByName }} ({{ r.submittedRole }})</strong>
                  <span class="bz-badge bz-badge--info" style="font-size: 10px;">{{ r.weather }} &middot; Delay {{ r.delayHours }}h</span>
                </div>
                <div class="text-xs" style="color: #334155; line-height: 1.45;">{{ r.workSummary }}</div>
                <div class="text-xs text-muted mt-1">
                  Quantities: <strong>{{ r.quantitiesCompleted }}</strong>
                  @if (r.blockerNotes) {
                    &middot; Blocker: <span style="color: #DC2626;">{{ r.blockerNotes }}</span>
                  }
                </div>
                @if (r.photoUrls.length > 0) {
                  <div class="photos-grid mt-2">
                    @for (p of r.photoUrls; track p) {
                      <div class="photo-thumbnail-card" (click)="openLightbox(p, 'Daily Report (' + r.reportDate + ')')">
                        <img [src]="p" class="thumbnail-img" alt="Daily progress photo" />
                        <div class="thumbnail-overlay"><app-bz-icon name="eye" [size]="14" /><span>Zoom</span></div>
                      </div>
                    }
                  </div>
                }
              </div>
            } @empty {
              <div class="empty-tasks-box" style="padding: 16px;">
                <div>No daily work log submitted for {{ attDate() }}.</div>
              </div>
            }
          </div>

          <!-- 2. Tasks Completed & Photo-Verified -->
          <div class="section-banner">
            <div class="flex-row" style="gap: 6px; align-items: center;">
              <app-bz-icon name="camera" [size]="14" style="color: var(--bz-orange);" />
              <strong class="section-title">
                Completed Tasks with Verification Photos ({{ completedTasksForDate().length }})
              </strong>
            </div>
            <span class="text-xs text-muted">Photos sent upon task completion</span>
          </div>

          <div class="tasks-stack">
            @for (t of completedTasksForDate(); track t.id) {
              <div
                class="site-task-card"
                [class.task--accepted]="t.ownerApprovalStatus === 'OwnerAccepted'"
                [class.task--evidence]="t.ownerApprovalStatus !== 'OwnerAccepted'"
              >
                <div class="flex-between mb-1" style="align-items: flex-start; gap: 8px;">
                  <div>
                    <strong class="task-title">{{ t.title }}</strong>
                    <div class="task-meta">
                      <span class="milestone-ref">Milestone: <strong>{{ getTaskMilestoneTitle(t.milestoneId) }}</strong></span>
                      &middot;
                      <span>Assigned: <strong>{{ t.assigneeName }}</strong> ({{ t.assigneeRole }})</span>
                    </div>
                  </div>
                  <div>
                    @if (t.ownerApprovalStatus === 'OwnerAccepted') {
                      <span class="task-chip chip--accepted">
                        <app-bz-icon name="check" [size]="11" /> Owner Accepted
                      </span>
                    } @else {
                      <span class="task-chip chip--evidence">
                        <app-bz-icon name="camera" [size]="11" /> Photos Attached
                      </span>
                    }
                  </div>
                </div>

                @if (t.supervisorPhotoUrls && t.supervisorPhotoUrls.length > 0) {
                  <div class="task-evidence-box">
                    <div class="flex-between mb-2">
                      <span class="evidence-title">
                        <app-bz-icon name="camera" [size]="13" style="color: var(--bz-orange);" />
                        Supervisor Completion Evidence ({{ t.supervisorPhotoUrls.length }} Photos)
                      </span>
                      <span class="evidence-tag">Task Completed</span>
                    </div>
                    <div class="photos-grid">
                      @for (p of t.supervisorPhotoUrls; track p) {
                        <div
                          class="photo-thumbnail-card"
                          (click)="openLightbox(p, t.title)"
                          title="Click to view full photo evidence"
                        >
                          <img [src]="p" class="thumbnail-img" alt="Task site photo" />
                          <div class="thumbnail-overlay">
                            <app-bz-icon name="eye" [size]="14" />
                            <span>Zoom</span>
                          </div>
                        </div>
                      }
                    </div>
                    @if (t.supervisorCompletionNotes) {
                      <div class="supervisor-notes-bubble">
                        <span class="notes-author">Supervisor Field Note:</span>
                        "{{ t.supervisorCompletionNotes }}"
                      </div>
                    }
                  </div>
                }
              </div>
            } @empty {
              <div class="empty-tasks-box">
                <app-bz-icon name="clipboard" [size]="20" style="color: #94A3B8; margin-bottom: 4px;" />
                <div>No tasks completed with verification photos on {{ attDate() }}.</div>
                <div class="text-xs text-muted mt-1">
                  {{ inProgressTasksCount() }} ongoing multi-day task(s) will attach photos once completed in WBS &amp; Milestones.
                </div>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Photo Full Lightbox Modal -->
      @if (previewImg()) {
        <div class="lightbox-backdrop" (click)="closeLightbox()">
          <div class="lightbox-dialog" (click)="$event.stopPropagation()">
            <div class="lightbox-header">
              <div class="flex-row" style="gap: 8px; align-items: center;">
                <span class="lightbox-icon-wrap">
                  <app-bz-icon name="camera" [size]="16" />
                </span>
                <div>
                  <strong class="lightbox-title">Site Photo Evidence</strong>
                  <div class="lightbox-sub">Recorded for {{ attDate() }}</div>
                </div>
              </div>
              <button type="button" class="lightbox-close-btn" (click)="closeLightbox()" title="Close (Esc)">
                <app-bz-icon name="x" [size]="18" />
              </button>
            </div>
            <div class="lightbox-body">
              <img [src]="previewImg()" class="lightbox-image" alt="Site photo inspection" />
            </div>
            <div class="lightbox-footer">
              <div class="flex-between text-xs">
                <span style="color: #64748B;">
                  <strong>Context:</strong> {{ previewCaption() || 'Field Verification Inspection Photo' }}
                </span>
                <span class="bz-badge bz-badge--success" style="font-size: 11px;">
                  ✓ High-Resolution Evidence
                </span>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class SiteOpsWorkforceTabComponent {
  readonly projectId = input.required<string>();
  readonly store = inject(BuildZyncStoreService);
  readonly ops = inject(MockOperationsService);
  readonly formatDt = formatDateShort;

  readonly attDate = signal('2026-11-12');
  readonly attError = signal('');
  readonly previewImg = signal<string | null>(null);
  readonly previewCaption = signal('');
  readonly showAddWorker = signal(false);
  readonly showFlagInput = signal(false);

  workerName = '';
  workerTrade = 'Mason';
  workerRate = 4800;
  flagReason = '';
  correctionReasons: Record<string, string> = {};
  expandedCorrections: Record<string, boolean> = {};

  readonly isPm = computed(() => this.store.currentRole() === 'ContractorPM');
  readonly workers = computed(() => this.store.state().workforce.filter((w) => w.projectId === this.projectId()));
  readonly reports = computed(() => this.store.state().dailyReports.filter((r) => r.projectId === this.projectId()));
  readonly allTasks = computed(() => this.store.state().tasks.filter((t) => t.projectId === this.projectId()));
  readonly milestones = computed(() => this.store.state().milestones.filter((m) => m.projectId === this.projectId()));
  readonly dayMuster = computed(() =>
    this.store.state().attendanceMusters?.find(
      (m) => m.projectId === this.projectId() && m.date === this.attDate(),
    ) ?? null,
  );

  readonly formattedDate = computed(() => {
    try {
      const d = new Date(this.attDate());
      if (isNaN(d.getTime())) return this.attDate();
      return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return this.attDate();
    }
  });

  readonly completedTasksForDate = computed(() => {
    const d = this.attDate();
    return this.allTasks().filter((t) => {
      if (!this.hasSupervisorEvidence(t)) return false;
      const sub = t.supervisorSubmittedAt ? t.supervisorSubmittedAt.slice(0, 10) : '';
      const due = t.dueDate ? t.dueDate.slice(0, 10) : '';
      return !sub || sub === d || due === d;
    });
  });

  readonly inProgressTasksCount = computed(() =>
    this.allTasks().filter((t) => !this.hasSupervisorEvidence(t) && t.ownerApprovalStatus !== 'OwnerAccepted').length,
  );

  verifyMuster(musterId: string, approve: boolean): void {
    this.attError.set('');
    const res = this.ops.verifyOrFlagAttendanceMuster({
      musterId,
      approve,
      pmNotes: approve ? undefined : this.flagReason,
    });
    if (!res.ok) {
      this.attError.set(res.error || 'Failed to update muster verification.');
    } else {
      this.showFlagInput.set(false);
      this.flagReason = '';
    }
  }

  readonly reportsForDate = computed(() => {
    return this.reports().filter((r) => r.reportDate === this.attDate());
  });

  readonly presentWorkers = computed(() => {
    return this.store
      .state()
      .attendance.filter(
        (a) => a.projectId === this.projectId() && a.date === this.attDate() && (a.status === 'Present' || a.status === 'HalfDay'),
      );
  });

  readonly presentFullCount = computed(() => {
    return this.store
      .state()
      .attendance.filter((a) => a.projectId === this.projectId() && a.date === this.attDate() && a.status === 'Present')
      .length;
  });

  readonly halfDayCount = computed(() => {
    return this.store
      .state()
      .attendance.filter((a) => a.projectId === this.projectId() && a.date === this.attDate() && a.status === 'HalfDay')
      .length;
  });

  readonly absentCount = computed(() => {
    return this.store
      .state()
      .attendance.filter((a) => a.projectId === this.projectId() && a.date === this.attDate() && a.status === 'Absent')
      .length;
  });

  readonly unmarkedCount = computed(() => {
    const total = this.workers().length;
    const marked = this.presentFullCount() + this.halfDayCount() + this.absentCount();
    return Math.max(0, total - marked);
  });

  readonly totalManHours = computed(() => {
    return this.presentWorkers().reduce((acc, a) => acc + (a.hoursWorked || 0), 0);
  });

  readonly dailyWageTotal = computed(() => {
    const workersMap = new Map(this.workers().map((w) => [w.id, w.dailyRateLkr || 0]));
    const atts = this.store.state().attendance.filter((a) => a.projectId === this.projectId() && a.date === this.attDate());
    let sum = 0;
    for (const a of atts) {
      const rate = workersMap.get(a.workerId) || 0;
      if (a.status === 'Present') sum += rate;
      else if (a.status === 'HalfDay') sum += Math.round(rate / 2);
    }
    return sum;
  });

  onDateChanged(newDate: string): void {
    this.attDate.set(newDate);
    this.attError.set('');
  }

  changeDate(deltaDays: number): void {
    try {
      const current = new Date(this.attDate());
      current.setDate(current.getDate() + deltaDays);
      const yyyy = current.getFullYear();
      const mm = String(current.getMonth() + 1).padStart(2, '0');
      const dd = String(current.getDate()).padStart(2, '0');
      this.attDate.set(`${yyyy}-${mm}-${dd}`);
      this.attError.set('');
    } catch {
      // fallback
    }
  }

  setToday(): void {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    this.attDate.set(`${yyyy}-${mm}-${dd}`);
    this.attError.set('');
  }

  getActiveWeather(): string {
    const reports = this.reportsForDate();
    if (reports.length > 0 && reports[0].weather) {
      return reports[0].weather;
    }
    return 'Clear';
  }

  getInitials(name: string): string {
    if (!name) return 'W';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  getTradeBadge(trade: string): { bg: string; color: string } {
    const t = (trade || '').toLowerCase();
    if (t.includes('mason')) return { bg: '#FEF3C7', color: '#92400E' };
    if (t.includes('bar') || t.includes('steel') || t.includes('bender')) return { bg: '#E0E7FF', color: '#3730A3' };
    if (t.includes('carpenter')) return { bg: '#F3E8FF', color: '#6B21A8' };
    if (t.includes('plaster') || t.includes('tile')) return { bg: '#E0F2FE', color: '#0369A1' };
    if (t.includes('paint')) return { bg: '#FCE7F3', color: '#9D174D' };
    if (t.includes('electric')) return { bg: '#FEF9C3', color: '#854D0E' };
    if (t.includes('plumb')) return { bg: '#CCFBF1', color: '#115E59' };
    return { bg: '#F1F5F9', color: '#475569' };
  }

  hasSupervisorEvidence(t: ProjectTask): boolean {
    return !!(t.supervisorPhotoUrls && t.supervisorPhotoUrls.length > 0);
  }

  getTaskMilestoneTitle(milestoneId: string | null | undefined): string {
    if (!milestoneId) return 'General Scope';
    const ms = this.milestones().find((m) => m.id === milestoneId);
    return ms ? `${ms.sequenceOrder}. ${ms.title}` : 'Milestone Task';
  }

  attendanceStatusFor(workerId: string): string {
    const rec = this.store
      .state()
      .attendance.find((a) => a.projectId === this.projectId() && a.workerId === workerId && a.date === this.attDate());
    return rec ? rec.status : 'Unmarked';
  }

  addWorker(): void {
    if (!this.workerName.trim()) return;
    const res = this.ops.addWorkforceMember(this.projectId(), this.workerName, this.workerTrade, this.workerRate);
    if (res.ok) {
      this.workerName = '';
      this.showAddWorker.set(false);
    }
  }

  toggleCorrection(workerId: string): void {
    this.expandedCorrections[workerId] = !this.expandedCorrections[workerId];
  }

  markAllRemainingPresent(): void {
    for (const w of this.workers()) {
      const status = this.attendanceStatusFor(w.id);
      if (status === 'Unmarked') {
        this.markAttendance(w.id, 'Present', 8);
      }
    }
  }

  markAttendance(workerId: string, status: 'Present' | 'HalfDay' | 'Absent', hours: number): void {
    this.attError.set('');
    const existing = this.store
      .state()
      .attendance.find((a) => a.projectId === this.projectId() && a.workerId === workerId && a.date === this.attDate());

    if (existing && existing.status !== status && !this.correctionReasons[workerId]?.trim()) {
      this.expandedCorrections[workerId] = true;
      this.attError.set('Modifying an already recorded attendance entry requires an audit correction reason.');
      return;
    }

    const res = this.ops.recordAttendance({
      projectId: this.projectId(),
      workerId,
      date: this.attDate(),
      status,
      hoursWorked: hours,
      correctionReason: this.correctionReasons[workerId],
    });
    if (!res.ok) {
      this.attError.set(res.error || 'Cannot update attendance.');
      this.expandedCorrections[workerId] = true;
    } else {
      if (this.correctionReasons[workerId]) {
        this.expandedCorrections[workerId] = false;
      }
    }
  }

  openLightbox(url: string, caption = ''): void {
    this.previewImg.set(url);
    this.previewCaption.set(caption);
  }

  closeLightbox(): void {
    this.previewImg.set(null);
    this.previewCaption.set('');
  }
}

@Component({
  selector: 'app-materials-purchasing-tab',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent, BzIconComponent, ImageUploadDropzoneComponent],
  template: `
    <!-- Top Operations Header -->
    <div class="mat-header mb-3">
      <div class="flex-row" style="gap: 12px; align-items: center;">
        <div class="mat-icon-circle">
          <app-bz-icon name="truck" [size]="22" />
        </div>
        <div>
          <h3 class="mat-title">Materials Procurement &amp; Finish Selections</h3>
          <p class="mat-subtitle">
            Commercial procurement, Owner finish selections &amp; advance payment governance. Field requisitions and physical gate receipts are logged by the Site Supervisor on-site.
          </p>
        </div>
      </div>

      <!-- Pipeline Filter Pills -->
      <div class="mat-pipeline-nav">
        <button
          type="button"
          class="mat-nav-pill"
          [class.active]="activeFilter() === 'requests'"
          (click)="setFilter('requests')"
        >
          <app-bz-icon name="clipboard" [size]="13" /> 1. Field Requisitions ({{ matRequests().length }})
        </button>
        <button
          type="button"
          class="mat-nav-pill"
          [class.active]="activeFilter() === 'decisions'"
          (click)="setFilter('decisions')"
        >
          <app-bz-icon name="spark" [size]="13" /> 2. Owner Choices &amp; Advances ({{ decisions().length }})
        </button>
        <button
          type="button"
          class="mat-nav-pill"
          [class.active]="activeFilter() === 'pos'"
          (click)="setFilter('pos')"
        >
          <app-bz-icon name="file" [size]="13" /> 3. Vendor POs ({{ purchaseOrders().length }})
        </button>
        <button
          type="button"
          class="mat-nav-pill"
          [class.active]="activeFilter() === 'receipts'"
          (click)="setFilter('receipts')"
        >
          <app-bz-icon name="truck" [size]="13" /> 4. Gate Receipts ({{ receipts().length }})
        </button>
      </div>
    </div>

    <!-- KPI Summary Ribbon (Clickable Stage Filters) -->
    <div class="kpi-grid mb-4">
      <div class="kpi-card" style="cursor: pointer;" [class.is-active-tab]="activeFilter() === 'requests'" (click)="setFilter('requests')">
        <div class="kpi-icon kpi-icon--navy">
          <app-bz-icon name="clipboard" [size]="18" />
        </div>
        <div class="kpi-content">
          <span class="kpi-label">Site Requisitions</span>
          <span class="kpi-value">{{ matRequests().length }} <small>({{ pendingReqs() }} Pending PM)</small></span>
        </div>
      </div>

      <div class="kpi-card" style="cursor: pointer;" [class.is-active-tab]="activeFilter() === 'decisions'" (click)="setFilter('decisions')">
        <div class="kpi-icon kpi-icon--orange">
          <app-bz-icon name="spark" [size]="18" />
        </div>
        <div class="kpi-content">
          <span class="kpi-label">Owner Selections</span>
          <span class="kpi-value val--orange">{{ decisions().length }} <small>({{ decidedDecisions() }} Confirmed)</small></span>
        </div>
      </div>

      <div class="kpi-card" style="cursor: pointer;" [class.is-active-tab]="activeFilter() === 'pos'" (click)="setFilter('pos')">
        <div class="kpi-icon kpi-icon--info">
          <app-bz-icon name="file" [size]="18" />
        </div>
        <div class="kpi-content">
          <span class="kpi-label">Purchase Orders</span>
          <span class="kpi-value val--info">{{ purchaseOrders().length }} <small>Active POs</small></span>
        </div>
      </div>

      <div class="kpi-card" style="cursor: pointer;" [class.is-active-tab]="activeFilter() === 'receipts'" (click)="setFilter('receipts')">
        <div class="kpi-icon kpi-icon--success">
          <app-bz-icon name="truck" [size]="18" />
        </div>
        <div class="kpi-content">
          <span class="kpi-label">Attested Receipts</span>
          <span class="kpi-value val--success">{{ receipts().length }} <small>Gate GRNs</small></span>
        </div>
      </div>

      @if (disputedReceipts() > 0) {
        <div class="kpi-card" style="border-color: #FECACA; cursor: pointer;" (click)="setFilter('receipts')">
          <div class="kpi-icon kpi-icon--danger">
            <app-bz-icon name="alert" [size]="18" />
          </div>
          <div class="kpi-content">
            <span class="kpi-label">Damaged / Disputed</span>
            <span class="kpi-value val--danger">{{ disputedReceipts() }} <small>Discrepancies</small></span>
          </div>
        </div>
      }
    </div>

    <!-- Active Stage Screen (Focused, Single-Stage View) -->
    <div style="display: flex; flex-direction: column; gap: 16px;">
      <!-- 1. Site Requisitions (Logged by Site Supervisor) -->
      @if (activeFilter() === 'requests') {
        <div class="mat-section-card">
          <div class="flex-between mb-3" style="border-bottom: 1px solid var(--bz-border); padding-bottom: 10px;">
              <div>
                <div class="flex-row" style="gap: 6px; align-items: center;">
                  <app-bz-icon name="clipboard" [size]="15" style="color: var(--bz-navy);" />
                  <strong style="font-size: 14px; color: var(--bz-navy);">1. Field Material Requisitions</strong>
                  <span class="bz-badge" style="background: #EFF6FF; color: #1D4ED8; font-size: 10px;">Logged by Site Supervisor</span>
                </div>
                <p class="text-xs text-muted" style="margin: 2px 0 0;">
                  Demands logged on-site by field supervisors. PM reviews technical spec and routes finishes for Owner decision.
                </p>
              </div>
            </div>

            <!-- Requisitions List -->
            <div style="display: flex; flex-direction: column; gap: 10px;">
              @for (mr of matRequests(); track mr.id) {
                <div
                  class="mat-item-card"
                  [class.type--finish]="mr.requiresOwnerSelection"
                  [class.type--standard]="!mr.requiresOwnerSelection"
                  [class.state--confirmed]="mr.selectionStatus === 'OwnerSelected'"
                >
                  <div class="flex-between mb-1" style="align-items: flex-start;">
                    <div>
                      <div class="flex-row" style="gap: 6px; align-items: center; flex-wrap: wrap;">
                        <strong style="font-size: 14px; color: var(--bz-navy);">
                          {{ mr.materialName }} ({{ mr.requestedQty }} {{ mr.unit }})
                        </strong>
                        @if (mr.requiresOwnerSelection) {
                          <span class="mat-badge-type mat-badge-type--finish">
                            <app-bz-icon name="spark" [size]="11" /> Client Choice Required
                          </span>
                        } @else {
                          <span class="mat-badge-type mat-badge-type--standard">
                            Standard Raw Material
                          </span>
                        }
                      </div>
                      <div class="text-xs text-muted mt-1">
                        Task: <strong>{{ mr.taskTitle }}</strong> &middot; Requested by <strong>{{ mr.requestedByName }} (Site Supervisor)</strong> &middot; Need by: {{ formatDt(mr.needByDate) }}
                      </div>
                    </div>
                    <app-status-badge [status]="mr.status" />
                  </div>

                  @if (mr.specification) {
                    <div class="text-xs text-muted mt-1" style="font-style: italic;">
                      Spec: {{ mr.specification }}
                    </div>
                  }

                  <!-- Selection & Approval Status Indicator (Owner Governed) -->
                  @if (mr.requiresOwnerSelection) {
                    <div class="mt-2 pt-2" style="border-top: 1px dashed var(--bz-border);">
                      @if (mr.selectionStatus === 'OwnerSelected') {
                        @if (getLinkedDecision(mr.id); as d) {
                          @if (d.claimStatus === 'PaymentReceived') {
                            <div class="flex-between text-xs" style="background: #ECFDF5; padding: 6px 10px; border-radius: 6px; border: 1px solid #A7F3D0;">
                              <div>
                                <span style="color: #065F46; font-weight: 700;">
                                  ✓ Owner Choice Confirmed: {{ mr.selectedOptionName }}
                                </span>
                                <div style="color: #15803D; margin-top: 2px;">
                                  ✓ Advance Payment Verified ({{ formatMoney(d.claimedAmountLkr) }}). Vendor PO unlocked!
                                </div>
                              </div>
                              @if (isPm() && mr.status !== 'Ordered' && mr.status !== 'Fulfilled') {
                                <button
                                  type="button"
                                  class="bz-btn bz-btn-primary bz-btn-sm"
                                  style="font-size: 11px; padding: 2px 8px; min-height: 26px;"
                                  (click)="goToStep3ToIssuePo(mr)"
                                >
                                  <app-bz-icon name="file" [size]="11" /> Proceed to Step 3 (Issue PO) &rarr;
                                </button>
                              }
                            </div>
                          } @else if (d.claimStatus === 'PaymentSent') {
                            <div class="flex-between text-xs" style="background: #EFF6FF; padding: 6px 10px; border-radius: 6px; border: 1px solid #93C5FD;">
                              <div>
                                <span style="color: #1E40AF; font-weight: 700;">
                                  💳 Owner Transferred Advance: {{ formatMoney(d.claimedAmountLkr) }} via {{ d.paymentBankName || 'Bank' }} (Ref: {{ d.paymentReferenceNumber }})
                                </span>
                                <div style="color: #1E3A8A; margin-top: 2px;">
                                  Contractor PM must verify bank statement credit before issuing vendor order.
                                </div>
                              </div>
                              @if (isPm()) {
                                <button
                                  type="button"
                                  class="bz-btn bz-btn-primary bz-btn-sm"
                                  style="font-size: 11px; padding: 2px 8px; min-height: 26px; background: #0D9488; border-color: #0D9488;"
                                  (click)="gov.verifyMaterialAdvancePayment(d.id)"
                                >
                                  <app-bz-icon name="check-circle" [size]="11" /> Verify Payment Received
                                </button>
                              }
                            </div>
                          } @else if (d.claimStatus === 'ClaimSubmitted') {
                            <div class="flex-between text-xs" style="background: #FFF7ED; padding: 6px 10px; border-radius: 6px; border: 1px solid #FDBA74;">
                              <div>
                                <span style="color: #065F46; font-weight: 700;">
                                  ✓ Owner Choice Confirmed: {{ mr.selectedOptionName }}
                                </span>
                                <div style="color: #9A3412; margin-top: 2px;">
                                  ⏳ Material Advance Claim of {{ formatMoney(d.claimedAmountLkr) }} Submitted. Awaiting Owner Bank Transfer.
                                </div>
                              </div>
                              <span class="bz-badge bz-badge--orange" style="font-size: 10px;">PO Locked (Awaiting Payment)</span>
                            </div>
                          } @else {
                            <div class="flex-between text-xs" style="background: #FFFBEB; padding: 6px 10px; border-radius: 6px; border: 1px solid #FDE68A;">
                              <div>
                                <span style="color: #065F46; font-weight: 700;">
                                  ✓ Owner Choice Confirmed: {{ mr.selectedOptionName }}
                                </span>
                                <div style="color: #92400E; margin-top: 2px;">
                                  🛡️ Cashflow Protection: Request material advance claim from Owner in Stage 2 before placing order.
                                </div>
                              </div>
                              @if (isPm()) {
                                <button
                                  type="button"
                                  class="bz-btn bz-btn-primary bz-btn-sm"
                                  style="font-size: 11px; padding: 2px 8px; min-height: 26px; background: #D97706; border-color: #D97706;"
                                  (click)="setFilter('decisions')"
                                >
                                  <app-bz-icon name="wallet" [size]="11" /> Go to Stage 2 (Claim Advance) &rarr;
                                </button>
                              }
                            </div>
                          }
                        } @else {
                          <div class="flex-between text-xs" style="background: #FFFBEB; padding: 6px 10px; border-radius: 6px; border: 1px solid #FDE68A;">
                            <div>
                              <span style="color: #065F46; font-weight: 700;">
                                ✓ Owner Choice Confirmed: {{ mr.selectedOptionName }}
                              </span>
                              <div style="color: #92400E; margin-top: 2px;">
                                🛡️ Proceed to Stage 2 to claim Material Advance before ordering.
                              </div>
                            </div>
                            @if (isPm()) {
                              <button
                                type="button"
                                class="bz-btn bz-btn-primary bz-btn-sm"
                                style="font-size: 11px; padding: 2px 8px; min-height: 26px; background: #D97706; border-color: #D97706;"
                                (click)="setFilter('decisions')"
                              >
                                <app-bz-icon name="wallet" [size]="11" /> Go to Stage 2 &rarr;
                              </button>
                            }
                          </div>
                        }
                      } @else if (mr.selectionStatus === 'PublishedToOwner') {
                        <div class="flex-between text-xs" style="background: #FFF7ED; padding: 6px 10px; border-radius: 6px; border: 1px solid #FFEDD5;">
                          <span style="color: #9A3412; font-weight: 600;">
                            ⏳ Sent to Project Owner Feed (Awaiting Mobile App Selection)
                          </span>
                          <span class="text-muted">Synced with Flutter App</span>
                        </div>
                      } @else {
                        <div class="flex-between text-xs" style="background: #FAF5FF; padding: 6px 10px; border-radius: 6px; border: 1px solid #F3E8FF;">
                          <span style="color: #6B21A8; font-weight: 600;">
                            ⚠️ Requires Contractor to curate specification options for Owner.
                          </span>
                          @if (isPm()) {
                            <button
                              type="button"
                              class="bz-btn bz-btn-navy bz-btn-sm"
                              style="font-size: 11px; padding: 3px 8px; min-height: 26px;"
                              (click)="openCurateDrawer(mr)"
                            >
                              <app-bz-icon name="spark" [size]="11" /> Curate Options &rarr;
                            </button>
                          }
                        </div>
                      }
                    </div>
                  } @else {
                    <!-- Standard Raw Material (No Finish Variants) - Still Requires Owner Confirmation Before Ordering -->
                    <div class="mt-2 pt-2" style="border-top: 1px dashed var(--bz-border);">
                      @if (mr.selectionStatus === 'OwnerConfirmed') {
                        @if (getLinkedDecision(mr.id); as d) {
                          @if (d.claimStatus === 'PaymentReceived') {
                            <div class="flex-between text-xs" style="background: #ECFDF5; padding: 6px 10px; border-radius: 6px; border: 1px solid #A7F3D0;">
                              <div>
                                <span style="color: #065F46; font-weight: 700;">
                                  ✓ Owner Approved Spec: {{ mr.materialName }} ({{ mr.requestedQty }} {{ mr.unit }})
                                </span>
                                <div style="color: #15803D; margin-top: 2px;">
                                  ✓ Advance Payment Verified ({{ formatMoney(d.claimedAmountLkr) }}). Ready to order!
                                </div>
                              </div>
                              @if (isPm() && mr.status !== 'Ordered' && mr.status !== 'Fulfilled') {
                                <button
                                  type="button"
                                  class="bz-btn bz-btn-primary bz-btn-sm"
                                  style="font-size: 11px; padding: 2px 8px; min-height: 26px;"
                                  (click)="goToStep3ToIssuePo(mr)"
                                >
                                  <app-bz-icon name="file" [size]="11" /> Proceed to Step 3 (Issue PO) &rarr;
                                </button>
                              }
                            </div>
                          } @else if (d.claimStatus === 'PaymentSent') {
                            <div class="flex-between text-xs" style="background: #EFF6FF; padding: 6px 10px; border-radius: 6px; border: 1px solid #93C5FD;">
                              <div>
                                <span style="color: #1E40AF; font-weight: 700;">
                                  💳 Owner Transferred Advance: {{ formatMoney(d.claimedAmountLkr) }} via {{ d.paymentBankName || 'Bank' }} (Ref: {{ d.paymentReferenceNumber }})
                                </span>
                                <div style="color: #1E3A8A; margin-top: 2px;">
                                  Contractor PM must verify bank statement credit before placing vendor order.
                                </div>
                              </div>
                              @if (isPm()) {
                                <button
                                  type="button"
                                  class="bz-btn bz-btn-primary bz-btn-sm"
                                  style="font-size: 11px; padding: 2px 8px; min-height: 26px; background: #0D9488; border-color: #0D9488;"
                                  (click)="gov.verifyMaterialAdvancePayment(d.id)"
                                >
                                  <app-bz-icon name="check-circle" [size]="11" /> Verify Payment Received
                                </button>
                              }
                            </div>
                          } @else if (d.claimStatus === 'ClaimSubmitted') {
                            <div class="flex-between text-xs" style="background: #FFF7ED; padding: 6px 10px; border-radius: 6px; border: 1px solid #FDBA74;">
                              <div>
                                <span style="color: #065F46; font-weight: 700;">
                                  ✓ Owner Approved Spec: {{ mr.materialName }} ({{ mr.requestedQty }} {{ mr.unit }})
                                </span>
                                <div style="color: #9A3412; margin-top: 2px;">
                                  ⏳ Material Advance Claim of {{ formatMoney(d.claimedAmountLkr) }} Submitted. Awaiting Owner Bank Transfer.
                                </div>
                              </div>
                              <span class="bz-badge bz-badge--orange" style="font-size: 10px;">PO Locked (Awaiting Payment)</span>
                            </div>
                          } @else {
                            <div class="flex-between text-xs" style="background: #FFFBEB; padding: 6px 10px; border-radius: 6px; border: 1px solid #FDE68A;">
                              <div>
                                <span style="color: #065F46; font-weight: 700;">
                                  ✓ Owner Approved Spec: {{ mr.materialName }} ({{ mr.requestedQty }} {{ mr.unit }})
                                </span>
                                <div style="color: #92400E; margin-top: 2px;">
                                  🛡️ Cashflow Protection: Request material advance claim from Owner in Stage 2 before placing order.
                                </div>
                              </div>
                              @if (isPm()) {
                                <button
                                  type="button"
                                  class="bz-btn bz-btn-primary bz-btn-sm"
                                  style="font-size: 11px; padding: 2px 8px; min-height: 26px; background: #D97706; border-color: #D97706;"
                                  (click)="setFilter('decisions')"
                                >
                                  <app-bz-icon name="wallet" [size]="11" /> Go to Stage 2 (Claim Advance) &rarr;
                                </button>
                              }
                            </div>
                          }
                        } @else {
                          <div class="flex-between text-xs" style="background: #FFFBEB; padding: 6px 10px; border-radius: 6px; border: 1px solid #FDE68A;">
                            <div>
                              <span style="color: #065F46; font-weight: 700;">
                                ✓ Owner Approved Spec: {{ mr.materialName }} ({{ mr.requestedQty }} {{ mr.unit }})
                              </span>
                              <div style="color: #92400E; margin-top: 2px;">
                                🛡️ Proceed to Stage 2 to claim Material Advance before ordering.
                              </div>
                            </div>
                            @if (isPm()) {
                              <button
                                type="button"
                                class="bz-btn bz-btn-primary bz-btn-sm"
                                style="font-size: 11px; padding: 2px 8px; min-height: 26px; background: #D97706; border-color: #D97706;"
                                (click)="setFilter('decisions')"
                              >
                                <app-bz-icon name="wallet" [size]="11" /> Go to Stage 2 &rarr;
                              </button>
                            }
                          </div>
                        }
                      } @else if (mr.selectionStatus === 'PublishedToOwner') {
                        <div class="flex-between text-xs" style="background: #FFF7ED; padding: 6px 10px; border-radius: 6px; border: 1px solid #FFEDD5;">
                          <span style="color: #9A3412; font-weight: 600;">
                            ⏳ Sent to Project Owner (Awaiting Spec Confirmation on Mobile App)
                          </span>
                          <span class="text-muted">Synced with Mobile App</span>
                        </div>
                      } @else {
                        <div class="flex-between text-xs" style="background: #F8FAFC; padding: 6px 10px; border-radius: 6px; border: 1px solid #E2E8F0;">
                          <span style="color: #475569; font-weight: 600;">
                            🔒 Requires Owner Confirmation before manual order can be placed.
                          </span>
                          @if (isPm()) {
                            <button
                              type="button"
                              class="bz-btn bz-btn-navy bz-btn-sm"
                              style="font-size: 11px; padding: 3px 8px; min-height: 26px;"
                              (click)="gov.publishStandardMaterialForOwnerApproval(mr.id)"
                            >
                              <app-bz-icon name="upload" [size]="11" /> Submit Spec to Owner
                            </button>
                          }
                        </div>
                      }
                    </div>
                  }
                </div>
              }
              @if (matRequests().length === 0) {
                <div class="text-center text-muted text-xs p-4" style="background: #FAFBFD; border: 1px dashed var(--bz-border); border-radius: 8px;">
                  No material requisitions logged by Site Supervisor yet. Field supervisors submit material requests directly from the site.
                </div>
              }
            </div>
          </div>
        }

        <!-- 2. Curate Options Drawer (Contractor PM -> Owner) -->
        @if (showCurateDrawer()) {
          <div class="mat-section-card" style="border: 2px solid #8B5CF6;">
            <div class="flex-between mb-3" style="border-bottom: 1px solid #E9D5FF; padding-bottom: 8px;">
              <div class="flex-row" style="gap: 6px; align-items: center;">
                <app-bz-icon name="spark" [size]="16" style="color: #7C3AED;" />
                <strong style="color: #6B21A8; font-size: 14px;">Curate Finish Options for Project Owner</strong>
              </div>
              <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" (click)="showCurateDrawer.set(false)">
                <app-bz-icon name="x" [size]="14" />
              </button>
            </div>

            <p class="text-xs text-muted mb-3">
              These options will be published directly into the <strong>BuildZync Project Owner Mobile App</strong>.
              The Owner will select their preferred material version before you issue the vendor PO.
            </p>

            <div class="bz-grid bz-grid-3 mb-2">
              <div class="bz-field">
                <label class="bz-label">Decision Title for Owner <span class="req">*</span></label>
                <input class="bz-input" [(ngModel)]="curateTitle" placeholder="e.g. Select Living Room Floor Tile Material" />
              </div>
              <div class="bz-field">
                <label class="bz-label">Category</label>
                <input class="bz-input" [(ngModel)]="curateCategory" placeholder="Flooring" />
              </div>
              <div class="bz-field">
                <label class="bz-label">Owner Action Due Date</label>
                <input type="date" class="bz-input" [(ngModel)]="curateDueDate" />
              </div>
            </div>

            <!-- Option 1 (Baseline) -->
            <div style="background: #F8FAFC; border: 1px solid var(--bz-border); border-radius: 8px; padding: 10px; margin-bottom: 10px;">
              <strong style="font-size: 12.5px; color: var(--bz-navy); display: block; margin-bottom: 6px;">
                Option 1: Base / Contract Specification (Baseline)
              </strong>
              <div class="bz-grid bz-grid-2 mb-2">
                <input class="bz-input" [(ngModel)]="opt1Name" placeholder="Option Name (e.g. Option A: Matte Porcelain Tile)" />
                <input class="bz-input" [(ngModel)]="opt1Spec" placeholder="Specification (e.g. 600x600mm Non-slip Grade 5)" />
              </div>
              <div class="bz-grid bz-grid-2">
                <div>
                  <label class="text-xs text-muted">Cost Impact (LKR)</label>
                  <input type="number" class="bz-input" [(ngModel)]="opt1Cost" placeholder="0" />
                </div>
                <div>
                  <label class="text-xs text-muted">Schedule Lead Time Impact (Days)</label>
                  <input type="number" class="bz-input" [(ngModel)]="opt1Days" placeholder="0" />
                </div>
              </div>
              <div class="mt-2">
                <app-image-upload-dropzone
                  label="Option 1 Reference Photo"
                  [multiple]="false"
                  [photos]="opt1ImageUrl ? [opt1ImageUrl] : []"
                  (photosChange)="opt1ImageUrl = $event[0] ?? ''"
                />
              </div>
            </div>

            <!-- Option 2 (Alternative / Upgrade) -->
            <div style="background: #F8FAFC; border: 1px solid var(--bz-border); border-radius: 8px; padding: 10px; margin-bottom: 12px;">
              <strong style="font-size: 12.5px; color: var(--bz-navy); display: block; margin-bottom: 6px;">
                Option 2: Alternative / Upgrade Specification
              </strong>
              <div class="bz-grid bz-grid-2 mb-2">
                <input class="bz-input" [(ngModel)]="opt2Name" placeholder="Option Name (e.g. Option B: Polished Italian Marble)" />
                <input class="bz-input" [(ngModel)]="opt2Spec" placeholder="Specification (e.g. 800x800mm High Gloss Carrara)" />
              </div>
              <div class="bz-grid bz-grid-2">
                <div>
                  <label class="text-xs text-muted">Cost Impact (LKR)</label>
                  <input type="number" class="bz-input" [(ngModel)]="opt2Cost" placeholder="450000" />
                </div>
                <div>
                  <label class="text-xs text-muted">Schedule Lead Time Impact (Days)</label>
                  <input type="number" class="bz-input" [(ngModel)]="opt2Days" placeholder="4" />
                </div>
              </div>
              <div class="mt-2">
                <app-image-upload-dropzone
                  label="Option 2 Reference Photo"
                  [multiple]="false"
                  [photos]="opt2ImageUrl ? [opt2ImageUrl] : []"
                  (photosChange)="opt2ImageUrl = $event[0] ?? ''"
                />
              </div>
            </div>

            <div class="flex-between">
              <span class="text-xs text-muted">Immediate sync to Owner Mobile App Decision Centre.</span>
              <button
                type="button"
                class="bz-btn bz-btn-primary bz-btn-sm"
                [disabled]="!curateTitle.trim() || !opt1Name.trim() || !opt2Name.trim()"
                (click)="publishCuratedOptions()"
              >
                <app-bz-icon name="spark" [size]="13" /> Publish to Project Owner
              </button>
            </div>
          </div>
        }

        <!-- 2. Owner Material & Finish Decisions (Synced with Flutter App!) -->
        @if (activeFilter() === 'decisions') {
          <div class="mat-section-card">
            <div class="flex-between mb-3" style="border-bottom: 1px solid var(--bz-border); padding-bottom: 10px;">
              <div>
                <div class="flex-row" style="gap: 6px; align-items: center;">
                  <app-bz-icon name="spark" [size]="15" style="color: #7C3AED;" />
                  <strong style="font-size: 14px; color: var(--bz-navy);">2. Owner Material &amp; Finish Selections</strong>
                </div>
                <p class="text-xs text-muted" style="margin: 2px 0 0;">
                  Live decisions submitted to Project Owner. The Project Owner confirms their choice before procurement.
                </p>
              </div>
              <span class="synced-date-tag" style="background: #F3E8FF; color: #6B21A8;">
                Mobile Sync Active
              </span>
            </div>

            <!-- Owner Governance Notice -->
            <div style="background: #FAF5FF; border: 1px solid #E9D5FF; border-radius: 8px; padding: 8px 12px; margin-bottom: 12px; font-size: 11.5px; color: #6B21A8; display: flex; align-items: center; gap: 6px;">
              <app-bz-icon name="spark" [size]="13" />
              <span><strong>Owner Decision Gateway:</strong> The Project Owner makes this selection on their mobile app. Contractor PM curates options and executes procurement only after Owner approval.</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 12px;">
              @for (d of decisions(); track d.id) {
                <div class="mat-item-card" [class.state--confirmed]="d.isDecided">
                  <div class="flex-between mb-2">
                    <div>
                      <span class="trade-pill" style="background: #F1F5F9; color: #334155;">{{ d.category }}</span>
                      <strong style="font-size: 14px; color: var(--bz-navy); margin-left: 6px;">{{ d.title }}</strong>
                      <div class="text-xs text-muted mt-1">Due: {{ formatDt(d.dueDate) }}</div>
                    </div>
                    <div>
                      @if (d.isDecided) {
                        <span class="task-chip chip--accepted">
                          <app-bz-icon name="check" [size]="11" /> Confirmed: {{ d.selectedOptionName }}
                        </span>
                      } @else {
                        <span class="task-chip chip--evidence">
                          <app-bz-icon name="clock" [size]="11" /> Awaiting Owner Choice
                        </span>
                      }
                    </div>
                  </div>

                  <!-- Options Grid (Read-Only Representation of Owner Choices) -->
                  <div class="mat-options-grid">
                    @for (opt of d.options; track opt.id) {
                      <div class="mat-option-card" [class.chosen]="d.selectedOptionId === opt.id">
                        <div class="flex-between mb-1">
                          <strong style="font-size: 12.5px; color: var(--bz-navy);">{{ opt.name }}</strong>
                          @if (d.selectedOptionId === opt.id) {
                            <span class="bz-badge bz-badge--success" style="font-size: 9.5px;">Owner Chosen</span>
                          }
                        </div>
                        <div class="text-xs text-muted mb-2">{{ opt.specification }}</div>
                        <div class="flex-row" style="gap: 4px; flex-wrap: wrap;">
                          <span class="bz-badge" style="font-size: 10px; background: #F1F5F9; color: #475569;">
                            {{ opt.costImpactLkr === 0 ? 'No Cost Impact' : '+ ' + formatMoney(opt.costImpactLkr) }}
                          </span>
                          <span class="bz-badge" style="font-size: 10px; background: #F1F5F9; color: #475569;">
                            +{{ opt.timeImpactDays }}d Lead Time
                          </span>
                        </div>
                      </div>
                    }
                  </div>

                  <!-- Decision Actions -->
                  <div class="mt-3 pt-2" style="border-top: 1px solid var(--bz-border);">
                    @if (d.isDecided) {
                      <div style="display: flex; flex-direction: column; gap: 8px;">
                        <div class="flex-between">
                          <span class="text-xs" style="color: #065F46; font-weight: 600;">
                            ✓ Choice Confirmed: Locked in "{{ d.selectedOptionName }}" by Project Owner.
                          </span>
                          <span
                            class="bz-badge"
                            [class.bz-badge--success]="d.claimStatus === 'PaymentReceived'"
                            [class.bz-badge--primary]="d.claimStatus === 'PaymentSent'"
                            [class.bz-badge--orange]="d.claimStatus === 'ClaimSubmitted'"
                            [class.bz-badge--warning]="!d.claimStatus || d.claimStatus === 'NotClaimed'"
                            style="font-size: 10px;"
                          >
                            {{ d.claimStatus === 'PaymentReceived' ? 'Payment Verified & Cleared' : (d.claimStatus === 'PaymentSent' ? 'Payment Sent (Awaiting PM Check)' : (d.claimStatus === 'ClaimSubmitted' ? 'Claim Awaiting Owner Payment' : 'Payment Not Claimed Yet')) }}
                          </span>
                        </div>

                        <!-- STAGE A: Not Claimed Yet - Prompt PM to Claim Advance Before Ordering -->
                        @if (!d.claimStatus || d.claimStatus === 'NotClaimed') {
                          <div style="background: #FFFBEB; border: 1px solid #FDE68A; border-radius: 8px; padding: 10px 12px;">
                            <div class="text-xs" style="color: #92400E; margin-bottom: 6px; line-height: 1.45;">
                              🛡️ <strong>Cashflow Protection:</strong> Request material advance payment claim from Project Owner before placing vendor PO, so contractor capital is not tied up out-of-pocket.
                            </div>

                            @if (claimingDecisionId() === d.id) {
                              <div style="background: #FFFFFF; border: 1px solid #FCD34D; border-radius: 6px; padding: 10px; margin-top: 6px;">
                                <div class="text-xs font-bold mb-2" style="color: #78350F;">
                                  Submit Material Advance Claim to Owner
                                </div>
                                <div class="bz-grid bz-grid-2 mb-2">
                                  <div>
                                    <label class="bz-label text-xs">Procurement Claim Amount (LKR) *</label>
                                    <input type="number" class="bz-input" [(ngModel)]="claimAmounts[d.id]" [placeholder]="getSelectedOptionCost(d)" />
                                  </div>
                                  <div>
                                    <label class="bz-label text-xs">Advance Claim Justification</label>
                                    <input class="bz-input" [(ngModel)]="claimNotes[d.id]" placeholder="Advance for owner-confirmed finish procurement" />
                                  </div>
                                </div>
                                <div class="flex-row" style="gap: 6px;">
                                  <button
                                    type="button"
                                    class="bz-btn bz-btn-primary bz-btn-sm"
                                    (click)="submitMaterialClaim(d)"
                                  >
                                    Submit Claim to Owner ({{ formatMoney(claimAmounts[d.id] || getSelectedOptionCost(d)) }})
                                  </button>
                                  <button
                                    type="button"
                                    class="bz-btn bz-btn-secondary bz-btn-sm"
                                    (click)="claimingDecisionId.set(null)"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            } @else {
                              <div class="flex-between flex-wrap" style="gap: 8px; margin-top: 4px;">
                                <button
                                  type="button"
                                  class="bz-btn bz-btn-primary bz-btn-sm"
                                  style="background: #D97706; border-color: #D97706; font-weight: 700;"
                                  (click)="openClaimInput(d)"
                                >
                                  <app-bz-icon name="wallet" [size]="12" /> Request Material Advance Claim from Owner
                                </button>
                                @if (isPm()) {
                                  <button
                                    type="button"
                                    class="bz-btn bz-btn-ghost bz-btn-sm text-xs text-muted"
                                    (click)="goToStep3ToIssuePo(d)"
                                    title="Skip advance claim and purchase directly on contractor working capital"
                                  >
                                    Order on Contractor Credit (Bypass Claim) &rarr;
                                  </button>
                                }
                              </div>
                            }
                          </div>
                        }

                        <!-- STAGE B: Claim Submitted - Waiting for Owner Payment Response -->
                        @if (d.claimStatus === 'ClaimSubmitted') {
                          <div style="background: #FFF7ED; border: 1px solid #FDBA74; border-radius: 8px; padding: 10px 12px;">
                            <div class="flex-between mb-1">
                              <span style="font-size: 12px; font-weight: 700; color: #9A3412;">
                                ⏳ Material Payment Claim Submitted: {{ formatMoney(d.claimedAmountLkr) }}
                              </span>
                              <span class="bz-badge bz-badge--orange" style="font-size: 10px;">Awaiting Owner Payment</span>
                            </div>
                            <div class="text-xs" style="color: #7C2D12; margin-bottom: 8px;">
                              🔒 Vendor Purchase Order is on hold until the Owner approves and transfers the payment. Contractor will not commit cash upfront.
                            </div>
                            <div class="text-xs text-muted">
                              Awaiting Owner bank transfer confirmation from Mobile App...
                            </div>
                          </div>
                        }

                        <!-- STAGE B2: Payment Sent by Owner - Awaiting PM Bank Statement Check -->
                        @if (d.claimStatus === 'PaymentSent') {
                          <div style="background: #EFF6FF; border: 1px solid #93C5FD; border-radius: 8px; padding: 12px 14px;">
                            <div class="flex-between mb-1">
                              <span style="font-size: 12.5px; font-weight: 700; color: #1E40AF;">
                                💳 Owner Transferred Advance: {{ formatMoney(d.claimedAmountLkr) }}
                              </span>
                              <span class="bz-badge bz-badge--primary" style="font-size: 10px;">Awaiting PM Check</span>
                            </div>
                            <div class="text-xs" style="color: #1E3A8A; margin-bottom: 6px;">
                              <strong>Bank:</strong> {{ d.paymentBankName || 'Commercial Bank of Ceylon' }} &nbsp;·&nbsp;
                              <strong>Ref / Receipt #:</strong> <code>{{ d.paymentReferenceNumber || 'TXN-TRANSFER' }}</code> &nbsp;·&nbsp;
                              <strong>Date:</strong> {{ d.paymentSentDate || 'Today' }}
                            </div>
                            <div class="text-xs" style="color: #475569; margin-bottom: 10px; line-height: 1.4;">
                              🛡️ Project Owner submitted this bank transfer reference. Before issuing the vendor order, Contractor PM must inspect company bank statement and verify funds.
                            </div>
                            @if (isPm()) {
                              <button
                                type="button"
                                class="bz-btn bz-btn-primary bz-btn-sm"
                                style="font-weight: 700; background: #0D9488; border-color: #0D9488;"
                                (click)="gov.verifyMaterialAdvancePayment(d.id)"
                              >
                                <app-bz-icon name="check-circle" [size]="12" /> Verify Bank Credit & Acknowledge Payment Received
                              </button>
                            }
                          </div>
                        }

                        <!-- STAGE C: Owner Payment Received - Funds Secured! PO Unlocked -->
                        @if (d.claimStatus === 'PaymentReceived') {
                          <div style="background: #F0FDF4; border: 1px solid #86EFAC; border-radius: 8px; padding: 10px 12px;">
                            <div class="flex-between mb-2">
                              <div>
                                <strong style="font-size: 12.5px; color: #166534;">
                                  ✓ Owner Payment Verified & Cleared: {{ formatMoney(d.claimedAmountLkr) }}
                                </strong>
                                <div class="text-xs" style="color: #15803D; margin-top: 2px;">
                                  Verified by PM via {{ d.paymentBankName || 'Commercial Bank' }} (Ref: {{ d.paymentReferenceNumber || 'TXN' }}). Ready to place vendor order without contractor financial risk!
                                </div>
                              </div>
                              <span class="bz-badge bz-badge--success" style="font-size: 10px;">Funds Cleared & Verified</span>
                            </div>
                            @if (isPm()) {
                              <button
                                type="button"
                                class="bz-btn bz-btn-primary bz-btn-sm"
                                style="font-weight: 700;"
                                (click)="goToStep3ToIssuePo(d)"
                              >
                                <app-bz-icon name="file" [size]="12" /> Proceed to Step 3: Issue Vendor PO &rarr;
                              </button>
                            }
                          </div>
                        }
                      </div>
                    } @else {
                      <div class="text-xs text-muted">
                        Awaiting Project Owner selection on Mobile App.
                      </div>
                    }
                  </div>
                </div>
              }
              @if (decisions().length === 0) {
                <div class="text-center text-muted text-xs p-4" style="background: #FAFBFD; border: 1px dashed var(--bz-border); border-radius: 8px;">
                  No finish selection decisions active. Use "Curate Options" from incoming requisitions above.
                </div>
              }
            </div>
          </div>
        }

        <!-- 3. Purchase Orders & Vendor Tracking (Step 3: Only Here POs are Placed!) -->
        @if (activeFilter() === 'pos') {
          <div class="mat-section-card">
            <div class="flex-between mb-3" style="border-bottom: 1px solid var(--bz-border); padding-bottom: 10px;">
              <div>
                <div class="flex-row" style="gap: 6px; align-items: center;">
                  <app-bz-icon name="file" [size]="15" style="color: var(--bz-navy);" />
                  <strong style="font-size: 14px; color: var(--bz-navy);">3. Vendor Purchase Orders &amp; Manual Order Entry ({{ purchaseOrders().length }})</strong>
                </div>
                <p class="text-xs text-muted" style="margin: 2px 0 0;">
                  Commercial vendor purchase orders issued after Owner advance payment is verified. Site Supervisor receives arriving shipments at gate.
                </p>
              </div>
              @if (isPm() && !showPoDrawer()) {
                <button
                  type="button"
                  class="bz-btn bz-btn-primary bz-btn-sm"
                  style="font-size: 11.5px; font-weight: 700;"
                  (click)="openNewBlankPoDrawer()"
                >
                  <app-bz-icon name="plus" [size]="12" /> Record Manual Order Placed
                </button>
              }
            </div>

            <!-- Ready for PO Issue Banner: Materials with Verified Owner Advance Payments -->
            @if (readyForPoItems().length > 0) {
              <div style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 10px; padding: 12px 14px; margin-bottom: 14px;">
                <div class="flex-between mb-2">
                  <div class="flex-row" style="gap: 6px; align-items: center;">
                    <app-bz-icon name="check-circle" [size]="16" style="color: #059669;" />
                    <strong style="font-size: 13.5px; color: #065F46;">
                      Materials Ready for Vendor PO Issue (Payment Verified &amp; Cleared)
                    </strong>
                  </div>
                  <span class="bz-badge bz-badge--success" style="font-size: 10px;">
                    {{ readyForPoItems().length }} Requisition(s) Ready to Order
                  </span>
                </div>
                <p class="text-xs" style="margin: 0 0 10px; color: #047857;">
                  Owner advance payments have been verified in the company bank account. Issue vendor orders below without contractor working capital risk.
                </p>

                <div style="display: flex; flex-direction: column; gap: 8px;">
                  @for (readyMr of readyForPoItems(); track readyMr.id) {
                    <div style="background: #FFFFFF; border: 1px solid #A7F3D0; border-radius: 8px; padding: 10px 12px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
                      <div>
                        <strong style="font-size: 13px; color: var(--bz-navy);">
                          {{ readyMr.materialName }} ({{ readyMr.requestedQty }} {{ readyMr.unit }})
                        </strong>
                        <div class="text-xs text-muted" style="margin-top: 2px;">
                          Spec: <strong>{{ readyMr.selectedOptionName || readyMr.specification }}</strong>
                          &nbsp;&middot;&nbsp; Need By: {{ formatDt(readyMr.needByDate) }}
                        </div>
                      </div>
                      <button
                        type="button"
                        class="bz-btn bz-btn-primary bz-btn-sm"
                        style="font-size: 11.5px; font-weight: 700;"
                        (click)="openPoDrawer(readyMr)"
                      >
                        <app-bz-icon name="file" [size]="12" /> Issue PO for This Material (Auto-Fill) &rarr;
                      </button>
                    </div>
                  }
                </div>
              </div>
            }

            <!-- Issue PO Drawer (Inside Step 3 Only) -->
            @if (showPoDrawer()) {
              <div class="mat-section-card mb-3" style="border: 2px solid #2563EB; background: #F8FAFC; border-radius: 10px; padding: 14px;">
                <div class="flex-between mb-3" style="border-bottom: 1px solid #DBEAFE; padding-bottom: 8px;">
                  <div class="flex-row" style="gap: 6px; align-items: center;">
                    <app-bz-icon name="file" [size]="16" style="color: #2563EB;" />
                    <strong style="color: #1E40AF; font-size: 14px;">Record Manual Material Order Placed</strong>
                  </div>
                  <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" (click)="showPoDrawer.set(false)">
                    <app-bz-icon name="x" [size]="14" />
                  </button>
                </div>

                <p class="text-xs text-muted mb-2">
                  Orders placed manually with the vendor (phone/visit). Recording here creates the delivery tracking record for the <strong>Site Supervisor</strong>.
                </p>

                <div class="bz-field mb-2">
                  <label class="bz-label">Target Material &amp; Specification (Owner Confirmed)</label>
                  <div style="font-weight: 700; color: var(--bz-navy); font-size: 13.5px; padding: 6px 10px; background: #EFF6FF; border-radius: 6px;">
                    {{ poTargetMaterialName }} &middot; {{ poTargetQty }} {{ poTargetUnit }}
                  </div>
                  <div class="text-xs text-muted mt-1">Confirmed Spec: {{ poTargetSpec }}</div>
                </div>

                <div class="bz-grid bz-grid-2 mb-2">
                  <div class="bz-field">
                    <label class="bz-label">Approved External Vendor <span class="req">*</span></label>
                    <select class="bz-select" [(ngModel)]="poVendorId" (change)="onVendorSelected($event)">
                      @for (v of vendors(); track v.id) {
                        <option [value]="v.id">{{ v.name }} ({{ v.specialty }})</option>
                      }
                    </select>
                  </div>
                  <div class="bz-field">
                    <label class="bz-label">Expected Gate Delivery Date</label>
                    <input type="date" class="bz-input" [(ngModel)]="poDeliveryDate" />
                  </div>
                </div>

                <div class="bz-grid bz-grid-2 mb-3">
                  <div class="bz-field">
                    <label class="bz-label">Contractor Unit Rate (LKR) <span class="req">*</span></label>
                    <input type="number" class="bz-input" [(ngModel)]="poUnitPrice" (input)="recalcPoTotal()" />
                  </div>
                  <div class="bz-field">
                    <label class="bz-label">Total Commercial PO Commitment</label>
                    <div class="bz-money font-bold" style="font-size: 18px; color: var(--bz-orange); padding-top: 6px;">
                      {{ formatMoney(poUnitPrice * poTargetQty) }}
                    </div>
                  </div>
                </div>

                <div class="flex-between">
                  <span class="text-xs text-muted">Visible to Site Supervisor as Expected Delivery. Commercial rates hidden from crew.</span>
                  <div class="flex-row" style="gap: 8px;">
                    <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="showPoDrawer.set(false)">
                      Cancel
                    </button>
                    <button
                      type="button"
                      class="bz-btn bz-btn-primary bz-btn-sm"
                      [disabled]="poUnitPrice <= 0"
                      (click)="confirmIssuePo()"
                    >
                      <app-bz-icon name="file" [size]="12" /> Confirm &amp; Record Order in System
                    </button>
                  </div>
                </div>
              </div>
            }

            <div style="display: flex; flex-direction: column; gap: 10px;">
              @for (po of purchaseOrders(); track po.id) {
                <div class="mat-po-card">
                  <div class="flex-between mb-1">
                    <div>
                      <strong style="font-size: 14px; color: var(--bz-navy);">
                        {{ po.poNumber }} &middot; {{ po.materialName }}
                      </strong>
                      <div class="text-xs text-muted mt-1">
                        Vendor: <strong>{{ po.vendorName }}</strong> &middot; Ordered: <strong>{{ po.orderedQty }} {{ po.unit }}</strong>
                      </div>
                    </div>
                    <app-status-badge [status]="po.status" />
                  </div>

                  @if (po.selectedSpecification) {
                    <div class="text-xs text-muted mb-2" style="font-style: italic;">
                      Spec: {{ po.selectedSpecification }}
                    </div>
                  }

                  <div class="flex-between text-xs mt-2 pt-2" style="border-top: 1px solid var(--bz-border);">
                    <div>
                      <span>ETA Gate: <strong>{{ formatDt(po.expectedDeliveryDate) }}</strong></span>
                      &middot;
                      @if (isPm()) {
                        <span class="bz-money font-bold" style="color: var(--bz-orange);">Total: {{ formatMoney(po.totalPoLkr) }}</span>
                      } @else {
                        <span class="text-muted">Pricing Redacted (PM Only)</span>
                      }
                    </div>
                    <div>
                      @if (po.status === 'Delivered') {
                        <span class="bz-badge bz-badge--success" style="font-size: 10.5px;">
                          ✓ Delivered &amp; Verified at Gate
                        </span>
                      } @else {
                        <span class="bz-badge bz-badge--orange" style="font-size: 10.5px;">
                          ⏳ Awaiting Gate Arrival (Supervisor will inspect)
                        </span>
                      }
                    </div>
                  </div>
                </div>
              }
              @if (purchaseOrders().length === 0) {
                <div class="text-center text-muted text-xs p-4" style="background: #FAFBFD; border: 1px dashed var(--bz-border); border-radius: 8px;">
                  No purchase orders issued yet.
                </div>
              }
            </div>
          </div>
        }

        <!-- 4. Site Gate Receipts & Attestation (Audited by PM, Logged by Site Supervisor) -->
        @if (activeFilter() === 'receipts') {
          <div class="mat-section-card">
            <div class="flex-between mb-3" style="border-bottom: 1px solid var(--bz-border); padding-bottom: 10px;">
              <div>
                <div class="flex-row" style="gap: 6px; align-items: center;">
                  <app-bz-icon name="truck" [size]="15" style="color: #059669;" />
                  <strong style="font-size: 14px; color: var(--bz-navy);">4. Physical Site Gate Receipts &amp; GRN Audit</strong>
                </div>
                <p class="text-xs text-muted" style="margin: 2px 0 0;">
                  Shipment verification records attested at gate by Site Supervisor. Contractor PM audits accepted counts for vendor payment.
                </p>
              </div>
              <span class="bz-badge bz-badge--success" style="font-size: 10px;">
                Field Gate Attestations
              </span>
            </div>

            <!-- Field Gate Attestation Notice -->
            <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 8px; padding: 8px 12px; margin-bottom: 12px; font-size: 11.5px; color: #166534; display: flex; align-items: center; gap: 6px;">
              <app-bz-icon name="truck" [size]="13" />
              <span><strong>Field Attestation Note:</strong> Delivery counting and photo proof are submitted in real-time by the Site Supervisor at the gate. Verified GRNs feed directly into commercial accounting.</span>
            </div>

            <!-- Attested Receipts History -->
            <div style="display: flex; flex-direction: column; gap: 10px;">
              @for (rcp of receipts(); track rcp.id) {
                <div class="mat-receipt-card" [class.is-disputed]="rcp.pmDisputed" [class.is-accepted]="!rcp.pmDisputed">
                  <div class="flex-between mb-1">
                    <div>
                      <strong style="font-size: 13.5px; color: var(--bz-navy);">
                        {{ rcp.deliveryNoteNo }} &middot; {{ rcp.materialName }}
                      </strong>
                      <div class="text-xs text-muted mt-1">
                        PO: <strong>{{ rcp.poNumber }}</strong> &middot; Received: {{ formatDt(rcp.receivedDate) }}
                      </div>
                    </div>
                    <app-status-badge [status]="rcp.pmDisputed ? 'Disputed' : 'Accepted'" />
                  </div>

                  <!-- Gate Receipt Photo Evidence & Details -->
                  <div class="flex-row mt-2" style="gap: 10px; align-items: center;">
                    @if (rcp.photoUrl) {
                      <img
                        [src]="rcp.photoUrl"
                        alt="Gate Receipt Evidence"
                        style="width: 54px; height: 40px; object-fit: cover; border-radius: 6px; border: 1px solid var(--bz-border);"
                      />
                    }
                    <div class="text-xs" style="flex: 1;">
                      <div class="flex-row" style="gap: 6px; flex-wrap: wrap;">
                        <span class="bz-badge bz-badge--success" style="font-size: 10.5px;">
                          ✓ Accepted: {{ rcp.acceptedQty }}
                        </span>
                        @if (rcp.damagedQty > 0) {
                          <span class="bz-badge bz-badge--danger" style="font-size: 10.5px;">
                            ✕ Damaged: {{ rcp.damagedQty }}
                          </span>
                        }
                      </div>
                      <div class="text-muted mt-1">
                        Attested at gate by <strong>{{ rcp.attestedByName }}</strong> ({{ rcp.attestedRole }})
                      </div>
                    </div>
                  </div>

                  @if (rcp.pmDisputed && isPm()) {
                    <div class="mt-2 pt-2 flex-between" style="border-top: 1px dashed #FECACA;">
                      <span class="text-xs" style="color: #DC2626; font-weight: 600;">
                        ⚠️ Discrepancy flagged: Damaged batch reported by Supervisor.
                      </span>
                      <button
                        type="button"
                        class="bz-btn bz-btn-secondary bz-btn-sm"
                        style="font-size: 10.5px; padding: 2px 8px; min-height: 24px;"
                        (click)="gov.resolveReceiptDiscrepancy(rcp.id, 'Vendor credited damaged batch on PO.')"
                      >
                        Resolve Discrepancy
                      </button>
                    </div>
                  }
                </div>
              }
              @if (receipts().length === 0) {
                <div class="text-center text-muted text-xs p-4" style="background: #FAFBFD; border: 1px dashed var(--bz-border); border-radius: 8px;">
                  No gate delivery receipts recorded yet. Deliveries will be attested by the Site Supervisor upon arrival at the gate.
                </div>
              }
            </div>
          </div>
        }
      </div>
  `,
})
export class MaterialsPurchasingTabComponent {
  readonly projectId = input.required<string>();
  readonly store = inject(BuildZyncStoreService);
  readonly gov = inject(MockCommercialGovernanceService);
  readonly formatDt = formatDateShort;
  readonly formatMoney = formatLkr;
  readonly formatCompact = formatLkrCompact;

  readonly activeFilter = signal<'requests' | 'decisions' | 'pos' | 'receipts'>('requests');
  readonly showCurateDrawer = signal(false);
  readonly showPoDrawer = signal(false);
  readonly curatingReqId = signal<string | null>(null);

  // Form State: Curate Options
  curateTitle = '';
  curateCategory = 'Flooring';
  curateDueDate = '2026-11-20';
  opt1Name = 'Option A: Matte Porcelain Tile (Grey Granite)';
  opt1Spec = '600x600mm Non-slip, Grade 5 abrasion rating';
  opt1Cost = 0;
  opt1Days = 0;
  opt1ImageUrl = '';
  opt2Name = 'Option B: Polished Italian Marble (Carrara White)';
  opt2Spec = '800x800mm High Gloss, Premium sealant included';
  opt2Cost = 450000;
  opt2Days = 4;
  opt2ImageUrl = '';

  // Form State: PO Generation
  poTargetMaterialRequestId = '';
  poTargetMaterialName = '';
  poTargetSpec = '';
  poTargetQty = 100;
  poTargetUnit = 'Units';
  poVendorId = 'ven_02';
  poVendorName = 'Kandy Building Depot';
  poUnitPrice = 3800;
  poDeliveryDate = '2026-11-22';

  readonly isPm = computed(() => this.store.currentRole() === 'ContractorPM');
  readonly tasks = computed(() => this.store.state().tasks.filter((t) => t.projectId === this.projectId()));
  readonly matRequests = computed(() => this.store.state().materialRequests.filter((m) => m.projectId === this.projectId()));
  readonly decisions = computed(() => this.store.state().ownerDecisions.filter((d) => d.projectId === this.projectId()));
  readonly purchaseOrders = computed(() => this.store.state().purchaseOrders.filter((p) => p.projectId === this.projectId()));
  readonly receipts = computed(() => this.store.state().materialReceipts.filter((r) => r.projectId === this.projectId()));
  readonly vendors = computed(() => this.store.state().externalVendors);

  readonly pendingReqs = computed(() => this.matRequests().filter((r) => r.status === 'PendingPM').length);
  readonly decidedDecisions = computed(() => this.decisions().filter((d) => d.isDecided).length);
  readonly disputedReceipts = computed(() => this.receipts().filter((r) => r.pmDisputed).length);

  readonly pendingDeliveryPos = computed(() =>
    this.purchaseOrders().filter((p) => p.status === 'IssuedExternal' || p.status === 'PartiallyDelivered'),
  );

  setFilter(stage: 'requests' | 'decisions' | 'pos' | 'receipts'): void {
    this.activeFilter.set(stage);
  }

  openCurateDrawer(req: MaterialRequest): void {
    this.curatingReqId.set(req.id);
    this.curateTitle = `Select ${req.materialName} Material Specification`;
    this.curateCategory = req.selectionCategory || 'Finishes';
    this.curateDueDate = req.needByDate || '2026-11-20';
    this.opt1Name = `Option A: Standard Grade ${req.materialName}`;
    this.opt1Spec = req.specification || 'Baseline Contract Specification';
    this.opt1Cost = 0;
    this.opt1Days = 0;
    this.opt1ImageUrl = '';
    this.opt2Name = `Option B: Premium Upgrade ${req.materialName}`;
    this.opt2Spec = 'High performance premium architectural finish';
    this.opt2Cost = 150000;
    this.opt2Days = 3;
    this.opt2ImageUrl = '';
    this.showCurateDrawer.set(true);
  }

  publishCuratedOptions(): void {
    const res = this.gov.publishOwnerMaterialDecision({
      projectId: this.projectId(),
      materialRequestId: this.curatingReqId() || undefined,
      title: this.curateTitle,
      category: this.curateCategory,
      dueDate: this.curateDueDate,
      options: [
        {
          name: this.opt1Name,
          specification: this.opt1Spec,
          costImpactLkr: this.opt1Cost,
          timeImpactDays: this.opt1Days,
          imageUrl: this.opt1ImageUrl || undefined,
        },
        {
          name: this.opt2Name,
          specification: this.opt2Spec,
          costImpactLkr: this.opt2Cost,
          timeImpactDays: this.opt2Days,
          imageUrl: this.opt2ImageUrl || undefined,
        },
      ],
    });
    if (res.ok) {
      this.showCurateDrawer.set(false);
      this.curatingReqId.set(null);
    }
  }

  readonly claimingDecisionId = signal<string | null>(null);
  claimAmounts: Record<string, number> = {};
  claimNotes: Record<string, string> = {};

  getSelectedOptionCost(d: OwnerDecisionItem): number {
    const selOpt = d.options.find((o) => o.id === d.selectedOptionId);
    if (selOpt && selOpt.costImpactLkr > 0) {
      return selOpt.costImpactLkr;
    }
    return 350000;
  }

  openClaimInput(d: OwnerDecisionItem): void {
    if (!this.claimAmounts[d.id]) {
      this.claimAmounts[d.id] = this.getSelectedOptionCost(d);
    }
    this.claimingDecisionId.set(d.id);
  }

  submitMaterialClaim(d: OwnerDecisionItem): void {
    const amt = this.claimAmounts[d.id] || this.getSelectedOptionCost(d);
    const note = this.claimNotes[d.id] || `Material procurement advance for ${d.selectedOptionName || d.title}`;
    const res = this.gov.requestMaterialProcurementClaim(d.id, amt, note);
    if (res.ok) {
      this.claimingDecisionId.set(null);
    }
  }

  getLinkedDecision(mrId: string): OwnerDecisionItem | undefined {
    return this.decisions().find((d) => d.linkedMaterialRequestId === mrId);
  }

  readonly readyForPoItems = computed(() => {
    return this.matRequests().filter((mr) => {
      if (mr.status === 'Ordered' || mr.status === 'Fulfilled') return false;
      const dec = this.getLinkedDecision(mr.id);
      return dec && dec.claimStatus === 'PaymentReceived';
    });
  });

  goToStep3ToIssuePo(target: MaterialRequest | OwnerDecisionItem): void {
    this.activeFilter.set('pos');
    if ('requestedQty' in target) {
      this.openPoDrawer(target);
    } else {
      this.openPoFromDecision(target);
    }
  }

  openNewBlankPoDrawer(): void {
    const readyFirst = this.readyForPoItems()[0];
    if (readyFirst) {
      this.openPoDrawer(readyFirst);
    } else {
      const firstReq = this.matRequests().find((r) => r.status !== 'Ordered' && r.status !== 'Fulfilled') || this.matRequests()[0];
      if (firstReq) {
        this.openPoDrawer(firstReq);
      } else {
        this.poTargetMaterialRequestId = '';
        this.poTargetMaterialName = 'General Construction Material';
        this.poTargetSpec = 'Standard SLS Certified Grade';
        this.poTargetQty = 50;
        this.poTargetUnit = 'Bags';
        this.poUnitPrice = 3800;
        this.poDeliveryDate = '2026-11-25';
        const firstVen = this.vendors()[0];
        if (firstVen) {
          this.poVendorId = firstVen.id;
          this.poVendorName = firstVen.name;
        }
        this.showPoDrawer.set(true);
      }
    }
  }

  openPoDrawer(req: MaterialRequest): void {
    this.activeFilter.set('pos');
    this.poTargetMaterialRequestId = req.id;
    this.poTargetMaterialName = req.materialName;
    this.poTargetSpec = req.selectedOptionName || req.specification;
    this.poTargetQty = req.requestedQty;
    this.poTargetUnit = req.unit;
    const linkedDec = this.getLinkedDecision(req.id);
    if (linkedDec && linkedDec.claimedAmountLkr && req.requestedQty > 0) {
      this.poUnitPrice = Math.round(linkedDec.claimedAmountLkr / req.requestedQty);
    } else {
      this.poUnitPrice = 3800;
    }
    this.poDeliveryDate = req.needByDate || '2026-11-22';
    const firstVen = this.vendors()[0];
    if (firstVen) {
      this.poVendorId = firstVen.id;
      this.poVendorName = firstVen.name;
    }
    this.showPoDrawer.set(true);
  }

  openPoFromDecision(decision: OwnerDecisionItem): void {
    this.activeFilter.set('pos');
    const linkedReq = this.matRequests().find((r) => r.id === decision.linkedMaterialRequestId);
    if (linkedReq) {
      this.openPoDrawer(linkedReq);
    } else {
      this.poTargetMaterialRequestId = this.matRequests()[0]?.id || '';
      this.poTargetMaterialName = decision.title.replace('Select ', '').replace('Confirm Specification: ', '');
      this.poTargetSpec = decision.selectedOptionName || 'Owner Selected Specification';
      this.poTargetQty = 100;
      this.poTargetUnit = 'Units';
      if (decision.claimedAmountLkr && this.poTargetQty > 0) {
        this.poUnitPrice = Math.round(decision.claimedAmountLkr / this.poTargetQty);
      } else {
        this.poUnitPrice = 3500;
      }
      this.poDeliveryDate = decision.dueDate || '2026-11-22';
      const firstVen = this.vendors()[0];
      if (firstVen) {
        this.poVendorId = firstVen.id;
        this.poVendorName = firstVen.name;
      }
      this.showPoDrawer.set(true);
    }
  }

  onVendorSelected(event: Event): void {
    const sel = (event.target as HTMLSelectElement).value;
    const v = this.vendors().find((ven) => ven.id === sel);
    if (v) {
      this.poVendorId = v.id;
      this.poVendorName = v.name;
    }
  }

  recalcPoTotal(): void {
    // live binding
  }

  confirmIssuePo(): void {
    const res = this.gov.issuePoFromMaterialRequest({
      materialRequestId: this.poTargetMaterialRequestId,
      vendorId: this.poVendorId,
      vendorName: this.poVendorName,
      unitPriceLkr: this.poUnitPrice,
      expectedDeliveryDate: this.poDeliveryDate,
    });
    if (res.ok) {
      this.showPoDrawer.set(false);
      this.activeFilter.set('pos');
    }
  }
}

