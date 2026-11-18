import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { MockCommercialGovernanceService } from '../../mock-api/mock-commercial-governance.service';
import { BusinessVerificationState, UserAccountState, VerificationRequest } from '../../data/models';
import { formatDateShort, formatDateTime } from '../../core/formatters';
import { BzIconComponent } from '../../shared/bz-icon.component';
import {
  ADMIN_SHARED_STYLES,
  accountBadgeClass,
  avatarToneClass,
  nameInitials,
  triggerCsvDownload,
  verificationBadgeClass,
} from './admin-shared';

type ReviewTab = 'overview' | 'evidence' | 'appeals' | 'history';
type DecisionModal = null | 'Approve' | 'Needs Information' | 'Rejected' | 'Revoked';

@Component({
  selector: 'app-admin-verification',
  standalone: true,
  imports: [FormsModule, BzIconComponent],
  template: `
    <div class="ap-breadcrumb">
      <span>Platform Admin</span>
      <span>&rsaquo;</span>
      @if (selectedReq()) {
        <a style="cursor: pointer;" (click)="selectedId.set(null)">Verification</a>
        <span>&rsaquo;</span>
        <span class="ap-crumb-cur">Verification Review</span>
      } @else {
        <span class="ap-crumb-cur">Verification</span>
      }
    </div>

    @if (!selectedReq()) {
      <!-- VERIFICATION QUEUE VIEW (Matches image 48.png) -->
      <div class="ap-page-head">
        <div>
          <h1 class="ap-title">Verification Management</h1>
          <p class="ap-sub">Review incoming company evidence and monitor verification decisions without modifying user login privileges.</p>
        </div>
        <div class="flex-row flex-wrap" style="gap: 8px;">
          <button type="button" class="bz-btn bz-btn-secondary" (click)="policyModalOpen.set(true)">
            <app-bz-icon name="file" [size]="15" /> Policy &amp; Checklist
          </button>
          <button type="button" class="bz-btn bz-btn-secondary" (click)="exportQueue()">
            <app-bz-icon name="download" [size]="15" /> Export Queue
          </button>
        </div>
      </div>

      <!-- 7-State Clickable KPI Strip (Matches image 48.png) -->
      <div class="ap-kpi-strip">
        @for (k of statusKpis(); track k.state) {
          <div
            class="ap-kpi-cell is-clickable"
            [class.is-selected]="stateFilter() === k.state"
            (click)="toggleStateFilter(k.state)"
          >
            <div class="ap-kpi-top">
              <span [class]="'ap-icon-box ' + k.boxClass"><app-bz-icon [name]="k.icon" [size]="17" /></span>
            </div>
            <span class="ap-kpi-label">{{ k.label }}</span>
            <span class="ap-kpi-val">{{ k.count }}</span>
          </div>
        }
      </div>

      <div class="ap-toolbar">
        <div class="ap-search-box">
          <span class="ap-search-icon"><app-bz-icon name="search" [size]="16" /></span>
          <input
            [ngModel]="searchQuery()"
            (ngModelChange)="searchQuery.set($event)"
            placeholder="Search request ID, company or contractor..."
          />
        </div>

        <div class="ver-filter-wrap">
          <button
            type="button"
            class="ver-filter-btn"
            [class.has-active]="activeFilterCount() > 0"
            (click)="filterMenuOpen.set(!filterMenuOpen())"
            aria-label="Filter verification requests by status and account state"
          >
            <app-bz-icon name="filter" [size]="15" />
            <span>Filter</span>
            @if (activeFilterCount() > 0) {
              <span class="ver-filter-badge">{{ activeFilterCount() }}</span>
            }
          </button>

          <div class="ver-filter-popover" [class.is-open]="filterMenuOpen()">
            <div class="flex-between mb-3">
              <strong class="text-xs" style="letter-spacing: 0.04em; text-transform: uppercase; color: var(--bz-text-muted);">
                Filter Verification
              </strong>
              @if (activeFilterCount() > 0) {
                <button type="button" class="ap-action-link" style="font-size: 12px; padding: 2px 6px;" (click)="clearFilters()">
                  Reset
                </button>
              }
            </div>

            <div class="mb-3">
              <div class="ver-filter-section-lbl">Verification Status</div>
              <div class="ver-chip-group">
                @for (opt of verificationOptions; track opt.key) {
                  <button
                    type="button"
                    class="ver-chip-opt"
                    [class.is-active]="stateFilter() === opt.key"
                    (click)="stateFilter.set(opt.key)"
                  >
                    {{ opt.label }}
                  </button>
                }
              </div>
            </div>

            <div>
              <div class="ver-filter-section-lbl">Account State</div>
              <div class="ver-chip-group">
                @for (opt of accountStateOptions; track opt.key) {
                  <button
                    type="button"
                    class="ver-chip-opt"
                    [class.is-active]="accountFilter() === opt.key"
                    (click)="accountFilter.set(opt.key)"
                  >
                    {{ opt.label }}
                  </button>
                }
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="ap-card" style="padding: 0; overflow: hidden;">
        <div style="padding: 16px 20px; border-bottom: 1px solid #F1F5F9; display: flex; justify-content: space-between; align-items: center;">
          <h2 style="margin: 0; font-size: 16.5px; font-weight: 800; color: #0F172A;">Verification Requests</h2>
          <span class="text-xs text-muted">Showing {{ filteredQueue().length }} of {{ queue().length }} requests</span>
        </div>

        <div class="ap-table-wrap">
          <table class="ap-table">
            <thead>
              <tr>
                <th>Request</th>
                <th>Company / Person</th>
                <th>Registration</th>
                <th>Verification</th>
                <th>Account</th>
                <th>Submitted</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              @for (req of filteredQueue(); track req.id) {
                <tr>
                  <td><span class="ap-id-link" (click)="openReview(req.id)">{{ req.id.toUpperCase() }}</span></td>
                  <td>
                    <div class="flex-row" style="gap: 10px;">
                      <span [class]="'ap-avatar ' + avatarTone(req.id)">{{ initials(req.companyName) }}</span>
                      <div>
                        <div class="font-bold">{{ req.companyName }}</div>
                        <div class="text-xs text-muted">{{ req.applicantName }} &middot; Evidence v{{ req.currentEvidenceVersion }}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="ap-badge ap-badge--blue">{{ req.cidaGrade }}</span>
                  </td>
                  <td><span [class]="verBadge(req.verificationState)">{{ req.verificationState }}</span></td>
                  <td><span [class]="acctBadge(req.accountStateSnapshot)">{{ req.accountStateSnapshot }}</span></td>
                  <td class="text-xs text-muted">{{ formatDt(req.submittedAt) }}</td>
                  <td>
                    <button type="button" class="ap-action-link" (click)="openReview(req.id)">View &rarr;</button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="text-center text-muted" style="padding: 32px;">No verification cases match your filter.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    } @else if (selectedReq(); as req) {
      <!-- VERIFICATION REVIEW DETAIL SCREEN (Matches image 50, 51, 52) -->
      <div class="ap-page-head">
        <div>
          <h1 class="ap-title">Verification Review</h1>
          <p class="ap-sub">Review the exact submission, checklist and history before recording an accountable decision.</p>
        </div>
        <button type="button" class="bz-btn bz-btn-secondary" (click)="selectedId.set(null)">
          &larr; Back to Queue
        </button>
      </div>

      @if (feedbackBanner()) {
        <div class="ap-banner ap-banner--green mb-3">
          <div class="ap-banner-left">
            <app-bz-icon name="check" [size]="16" />
            <span>{{ feedbackBanner() }}</span>
          </div>
        </div>
      }

      <!-- Top Applicant Banner Card -->
      <div class="ap-card mb-4">
        <div class="flex-between flex-wrap" style="gap: 12px;">
          <div class="flex-row" style="gap: 14px;">
            <span [class]="'ap-avatar ' + avatarTone(req.id)" style="width: 48px; height: 48px; font-size: 16px;">
              {{ initials(req.companyName) }}
            </span>
            <div>
              <div class="text-xs font-bold" style="color: #64748B;">APPLICATION {{ req.id.toUpperCase() }}</div>
              <h2 style="margin: 2px 0; font-size: 20px; font-weight: 800; color: #0F172A;">{{ req.companyName }}</h2>
              <div class="text-xs text-muted">
                Main Contractor &middot; Reg: {{ req.businessRegNo }} &middot; Submitted {{ formatDt(req.submittedAt) }}
              </div>
            </div>
          </div>
          <span [class]="verBadge(req.verificationState)">{{ req.verificationState }}</span>
        </div>
      </div>

      <div class="ap-underline-tabs">
        <button type="button" class="ap-underline-tab" [class.is-active]="reviewTab() === 'overview'" (click)="reviewTab.set('overview')">
          Overview
        </button>
        <button type="button" class="ap-underline-tab" [class.is-active]="reviewTab() === 'evidence'" (click)="reviewTab.set('evidence')">
          Evidence ({{ totalFilesCount(req) }})
        </button>
        <button type="button" class="ap-underline-tab" [class.is-active]="reviewTab() === 'appeals'" (click)="reviewTab.set('appeals')">
          Appeals
        </button>
        <button type="button" class="ap-underline-tab" [class.is-active]="reviewTab() === 'history'" (click)="reviewTab.set('history')">
          Decision History ({{ req.decisionHistory.length }})
        </button>
      </div>

      <div class="ap-grid-detail mb-4">
        <!-- Left Tab Body -->
        <div class="ap-card">
          @if (reviewTab() === 'overview') {
            <h3 style="margin: 0 0 4px; font-size: 16.5px; font-weight: 800; color: #0F172A;">Business registration details</h3>
            <p class="text-xs text-muted mb-3">Submitted application details are for evidence review, not a legal certification.</p>

            <div class="ap-kv-grid mb-4">
              <div class="ap-kv-box">
                <div class="ap-kv-label">Legal / Trading Name</div>
                <div class="ap-kv-val">{{ req.companyName }}</div>
              </div>
              <div class="ap-kv-box">
                <div class="ap-kv-label">CIDA Grade</div>
                <div class="ap-kv-val">{{ req.cidaGrade }}</div>
              </div>
              <div class="ap-kv-box">
                <div class="ap-kv-label">Organisation Reference</div>
                <div class="ap-kv-val">{{ req.orgId.toUpperCase() }}</div>
              </div>
              <div class="ap-kv-box">
                <div class="ap-kv-label">Business Reg No.</div>
                <div class="ap-kv-val">{{ req.businessRegNo }}</div>
              </div>
              <div class="ap-kv-box">
                <div class="ap-kv-label">Primary Applicant</div>
                <div class="ap-kv-val">{{ req.applicantName }}</div>
              </div>
              <div class="ap-kv-box">
                <div class="ap-kv-label">Submitted On</div>
                <div class="ap-kv-val">{{ formatDt(req.submittedAt) }}</div>
              </div>
            </div>

            <div class="ap-banner ap-banner--amber" style="margin-bottom: 0;">
              <div class="ap-banner-left">
                <app-bz-icon name="alert" [size]="16" />
                <span>Evidence checks confirm only the approved verification scope; they do not certify land ownership, workmanship or statutory licence validity.</span>
              </div>
            </div>
          } @else if (reviewTab() === 'evidence') {
            <h3 style="margin: 0 0 12px; font-size: 16.5px; font-weight: 800; color: #0F172A;">Submitted Evidence Packages</h3>
            @for (ev of req.evidenceHistory; track ev.version) {
              <div class="ap-kv-box mb-3">
                <div class="flex-between mb-2">
                  <strong class="text-sm">Evidence Version v{{ ev.version }}</strong>
                  <span class="ap-badge ap-badge--blue">{{ formatDt(ev.uploadedAt) }}</span>
                </div>
                @for (f of ev.files; track f.fileName) {
                  <div class="ver-file-row">
                    <div>
                      <strong class="text-xs">{{ f.docType }}</strong>
                      <div class="text-xs text-muted">{{ f.fileName }} &middot; {{ f.sizeLabel }}</div>
                    </div>
                    <span class="ap-badge ap-badge--green">Readable</span>
                  </div>
                }
              </div>
            }
          } @else if (reviewTab() === 'appeals') {
            <h3 style="margin: 0 0 8px; font-size: 16.5px; font-weight: 800; color: #0F172A;">Applicant Appeals &amp; Resubmissions</h3>
            @if (req.appealStatement) {
              <div class="ap-banner ap-banner--blue">
                <div class="ap-banner-left">
                  <app-bz-icon name="chat" [size]="15" />
                  <span><strong>Appeal Statement:</strong> {{ req.appealStatement }}</span>
                </div>
              </div>
            } @else {
              <div class="ap-kv-box text-xs text-muted">
                No formal appeal lodged for this application.
              </div>
            }
          } @else {
            <h3 style="margin: 0 0 4px; font-size: 16.5px; font-weight: 800; color: #0F172A;">Decision History</h3>
            <p class="text-xs text-muted mb-3">History is preserved across resubmissions and status changes.</p>

            @for (d of req.decisionHistory; track d.id) {
              <div class="ver-history-row">
                <span [class]="'ap-icon-box ' + (d.decision === 'Verified' ? 'ap-icon-box--green' : 'ap-icon-box--orange')">
                  <app-bz-icon [name]="d.decision === 'Verified' ? 'check' : 'file'" [size]="15" />
                </span>
                <div style="flex: 1;">
                  <div class="flex-between">
                    <strong class="text-sm">{{ d.decision }} (Evidence v{{ d.evidenceVersion }})</strong>
                    <span class="text-xs text-muted">{{ formatTs(d.timestamp) }}</span>
                  </div>
                  <div class="text-xs text-muted mt-1">{{ d.reason }}</div>
                  <div class="text-xs mt-1" style="color: #64748B;">Reviewed by {{ d.adminName }}</div>
                </div>
              </div>
            } @empty {
              <div class="ap-kv-box text-xs text-muted">Awaiting initial review decision for Evidence v{{ req.currentEvidenceVersion }}.</div>
            }
          }
        </div>

        <!-- Right Column: Review Readiness + Interactive Reviewer Checklist -->
        <div style="display: flex; flex-direction: column; gap: 16px;">
          <div class="ap-card">
            <h3 style="margin: 0 0 4px; font-size: 15.5px; font-weight: 800; color: #0F172A;">Review readiness</h3>
            <p class="text-xs text-muted mb-3">Current application and independent account state.</p>

            <div class="ver-meta-row">
              <div>
                <div class="text-xs font-bold">Business evidence</div>
                <div class="text-xs text-muted">Current verification outcome</div>
              </div>
              <span [class]="verBadge(req.verificationState)">{{ req.verificationState }}</span>
            </div>
            <div class="ver-meta-row">
              <div>
                <div class="text-xs font-bold">Platform account</div>
                <div class="text-xs text-muted">Login/access is a separate decision</div>
              </div>
              <span [class]="acctBadge(req.accountStateSnapshot)">{{ req.accountStateSnapshot }}</span>
            </div>
            <div class="ver-meta-row" style="border-bottom: none; padding-bottom: 0;">
              <div>
                <div class="text-xs font-bold">Evidence version</div>
                <div class="text-xs text-muted">Current submitted package</div>
              </div>
              <strong class="text-sm">v{{ req.currentEvidenceVersion }}</strong>
            </div>
          </div>

          <div class="ap-card">
            <h3 style="margin: 0 0 4px; font-size: 15.5px; font-weight: 800; color: #0F172A;">Reviewer checklist</h3>
            <p class="text-xs text-muted mb-3">All items must be checked before approving verification.</p>

            @for (chk of req.checklist; track chk.code) {
              <label class="ver-check-row">
                <input
                  type="checkbox"
                  [checked]="chk.checked"
                  (change)="toggleCheck(req, chk.code, $any($event.target).checked, chk.notes)"
                />
                <div>
                  <div class="text-xs font-bold" style="color: #0F172A;">{{ chk.label }}</div>
                  <div class="text-xs text-muted">{{ chk.notes || 'Confirm against submitted PDF/image evidence.' }}</div>
                </div>
              </label>
            }
          </div>
        </div>
      </div>

      <!-- Bottom Action Bar (Matches image 52.png) -->
      <div class="ap-card flex-between flex-wrap" style="gap: 10px; padding: 14px 20px;">
        <div class="flex-row flex-wrap" style="gap: 8px;">
          <button
            type="button"
            class="bz-btn bz-btn-primary"
            (click)="openDecisionModal('Approve')"
          >
            <app-bz-icon name="check" [size]="15" /> Approve Verification
          </button>
          <button type="button" class="bz-btn bz-btn-secondary" (click)="openDecisionModal('Needs Information')">
            <app-bz-icon name="chat" [size]="15" /> Request Information
          </button>
          <button type="button" class="bz-btn bz-btn-danger-outline" (click)="openDecisionModal('Rejected')">
            <app-bz-icon name="alert" [size]="15" /> Reject with Reason
          </button>
          @if (req.verificationState === 'Verified') {
            <button type="button" class="bz-btn bz-btn-danger-outline" (click)="openDecisionModal('Revoked')">
              Revoke Verification
            </button>
          }
        </div>
        <button type="button" class="bz-btn bz-btn-secondary" (click)="reviewTab.set('history')">
          <app-bz-icon name="clock" [size]="15" /> Decision History
        </button>
      </div>
    }

    <!-- Decision Confirmation Modal (Matches image 50.png) -->
    @if (decisionModal(); as mode) {
      @if (selectedReq(); as req) {
        <div class="ap-modal-backdrop" (click)="decisionModal.set(null)">
          <div class="ap-modal" (click)="$event.stopPropagation()">
            @if (modalErr()) {
              <div class="ap-banner ap-banner--red mb-3">{{ modalErr() }}</div>
            }

            <span [class]="'ap-icon-box ' + (mode === 'Approve' ? 'ap-icon-box--orange' : 'ap-icon-box--red')">
              <app-bz-icon [name]="mode === 'Approve' ? 'shield' : 'alert'" [size]="20" />
            </span>
            <h2 style="margin: 10px 0 4px; font-size: 20px; font-weight: 800; color: #0F172A;">
              {{ mode === 'Approve' ? 'Approve business verification' : 'Record decision: ' + mode }}
            </h2>
            <p class="text-xs text-muted mb-3">Review the exact applicant, version and permitted decision before saving.</p>

            <div class="ap-kv-box mb-3">
              <div class="ap-kv-label">Decision target</div>
              <div class="ap-kv-val">{{ req.companyName }}</div>
              <div class="text-xs text-muted mt-1">
                {{ req.id.toUpperCase() }} &middot; {{ req.orgId.toUpperCase() }} &middot; Evidence v{{ req.currentEvidenceVersion }}
              </div>
            </div>

            @if (mode === 'Approve') {
              <div class="bz-field">
                <label class="bz-label">Verified Scope Label</label>
                <input class="bz-input" [(ngModel)]="verifiedScopeInput" />
              </div>
              <div class="bz-field">
                <label class="bz-label">Verification Expiry Date</label>
                <input type="date" class="bz-input" [(ngModel)]="expiryInput" />
              </div>
            }

            <div class="bz-field">
              <label class="bz-label">Audit Reason / Decision Note <span class="req">*</span></label>
              <textarea
                class="bz-textarea"
                [(ngModel)]="decisionReason"
                placeholder="Document evidence verification outcome or requested clarifications..."
              ></textarea>
            </div>

            <div class="flex-between" style="justify-content: flex-end; gap: 10px;">
              <button type="button" class="bz-btn bz-btn-secondary" (click)="decisionModal.set(null)">Cancel</button>
              <button
                type="button"
                class="bz-btn bz-btn-primary"
                (click)="submitDecision(mode)"
              >
                <app-bz-icon name="check" [size]="15" /> Confirm {{ mode === 'Approve' ? 'Verification' : mode }}
              </button>
            </div>
          </div>
        </div>
      }
    }

    <!-- Policy & Checklist Reference Modal -->
    @if (policyModalOpen()) {
      <div class="ap-modal-backdrop" (click)="policyModalOpen.set(false)">
        <div class="ap-modal" (click)="$event.stopPropagation()">
          <h2 style="margin: 0 0 8px; font-size: 19px; font-weight: 800; color: #0F172A;">Verification Policy &amp; Review Standards</h2>
          <p class="text-xs text-muted mb-3">Checks validate legal business registration &amp; CIDA documentation only.</p>
          <div class="ap-kv-box text-xs mb-4" style="line-height: 1.55;">
            1. Company name matches submitted Business Registration certificate.<br />
            2. Registration number &amp; CIDA grade are legible and valid.<br />
            3. Evidence version aligns with current applicant submission.<br />
            4. Verification badge never alters login access or guarantees workmanship.
          </div>
          <div style="text-align: right;">
            <button type="button" class="bz-btn bz-btn-primary" (click)="policyModalOpen.set(false)">Close</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    ADMIN_SHARED_STYLES,
    `
      .ver-file-row {
        display: flex; align-items: center; justify-content: space-between;
        padding: 8px 10px; background: rgba(255, 255, 255, 0.84); border: 1px solid var(--bz-border); border-radius: 8px; margin-top: 8px;
      }
      .ver-history-row {
        display: flex; align-items: flex-start; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--bz-border);
      }
      .ver-history-row:last-child { border-bottom: none; }
      .ver-meta-row {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 10px 0; border-bottom: 1px solid var(--bz-border);
      }
      .ver-check-row {
        display: flex; align-items: flex-start; gap: 10px; padding: 9px 10px;
        border: 1px solid var(--bz-border); border-radius: 10px; background: rgba(248, 250, 252, 0.72);
        margin-bottom: 8px; cursor: pointer;
      }
      .ver-check-row input { margin-top: 3px; accent-color: var(--bz-orange); }
      .ver-filter-wrap { position: relative; flex-shrink: 0; padding-bottom: 6px; margin-bottom: -6px; }
      .ver-filter-btn {
        height: 40px; padding: 0 14px; border-radius: var(--bz-radius-sm);
        border: 1px solid var(--bz-border-strong);
        background: rgba(255, 255, 255, 0.82); backdrop-filter: blur(10px);
        color: var(--bz-navy); font-size: 13.5px; font-weight: 700; cursor: pointer;
        display: inline-flex; align-items: center; gap: 8px;
        transition: all 0.15s var(--bz-ease);
      }
      .ver-filter-btn:hover { background: #FFFFFF; border-color: var(--bz-orange); color: var(--bz-orange-hover); }
      .ver-filter-btn.has-active {
        border-color: var(--bz-orange); background: rgba(255, 244, 232, 0.9); color: var(--bz-orange-hover);
      }
      .ver-filter-badge {
        min-width: 19px; height: 19px; padding: 0 5px; border-radius: 999px;
        background: var(--bz-orange); color: #FFFFFF; font-size: 11px; font-weight: 800;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .ver-filter-popover {
        position: absolute; right: 0; top: 44px; width: 320px; z-index: 60;
        padding: 16px; border-radius: var(--bz-radius-md);
        background: rgba(255, 255, 255, 0.94);
        backdrop-filter: blur(20px) saturate(170%);
        -webkit-backdrop-filter: blur(20px) saturate(170%);
        border: 1px solid rgba(255, 255, 255, 0.95);
        box-shadow: var(--bz-shadow-lg);
        opacity: 0; visibility: hidden; transform: translateY(-6px); pointer-events: none;
        transition: opacity 0.16s var(--bz-ease), transform 0.16s var(--bz-ease), visibility 0.16s;
      }
      .ver-filter-wrap:hover .ver-filter-popover,
      .ver-filter-wrap:focus-within .ver-filter-popover,
      .ver-filter-popover.is-open {
        opacity: 1; visibility: visible; transform: translateY(0); pointer-events: auto;
      }
      .ver-filter-section-lbl {
        font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em;
        color: var(--bz-text-muted); margin-bottom: 7px;
      }
      .ver-chip-group { display: flex; flex-wrap: wrap; gap: 6px; }
      .ver-chip-opt {
        border: 1px solid var(--bz-border); background: rgba(248, 250, 252, 0.85);
        color: var(--bz-text-secondary); border-radius: 999px; padding: 5px 11px;
        font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.14s;
      }
      .ver-chip-opt:hover { border-color: var(--bz-orange-border); color: var(--bz-orange-hover); background: #FFFFFF; }
      .ver-chip-opt.is-active {
        background: linear-gradient(135deg, var(--bz-orange) 0%, #FF962E 100%);
        border-color: transparent; color: #FFFFFF; font-weight: 700;
        box-shadow: 0 3px 10px rgba(255, 122, 0, 0.24);
      }
    `,
  ],
})
export class AdminVerificationComponent {
  readonly store = inject(BuildZyncStoreService);
  private readonly gov = inject(MockCommercialGovernanceService);

  readonly selectedId = signal<string | null>(null);
  readonly stateFilter = signal<'ALL' | BusinessVerificationState>('ALL');
  readonly accountFilter = signal<'ALL' | UserAccountState>('ALL');
  readonly filterMenuOpen = signal(false);
  readonly reviewTab = signal<ReviewTab>('overview');
  readonly decisionModal = signal<DecisionModal>(null);
  readonly policyModalOpen = signal(false);
  readonly feedbackBanner = signal('');
  readonly modalErr = signal('');

  readonly searchQuery = signal('');
  readonly activeFilterCount = computed(
    () => (this.stateFilter() !== 'ALL' ? 1 : 0) + (this.accountFilter() !== 'ALL' ? 1 : 0),
  );
  readonly verificationOptions = [
    { key: 'ALL', label: 'All' },
    { key: 'Pending Review', label: 'Pending Review' },
    { key: 'Needs Information', label: 'Needs Info' },
    { key: 'Verified', label: 'Verified' },
    { key: 'Unverified', label: 'Unverified' },
    { key: 'Rejected', label: 'Rejected' },
    { key: 'Expired', label: 'Expired' },
    { key: 'Revoked', label: 'Revoked' },
    { key: 'Appealed', label: 'Appealed' },
  ] as const;
  readonly accountStateOptions = [
    { key: 'ALL', label: 'All' },
    { key: 'Active', label: 'Active' },
    { key: 'Pending', label: 'Pending' },
    { key: 'Suspended', label: 'Suspended' },
  ] as const;
  decisionReason = '';
  verifiedScopeInput = 'Business Registration & CIDA Grade Documented (Not Workmanship Guarantee)';
  expiryInput = '2027-11-30';

  readonly avatarTone = avatarToneClass;
  readonly initials = nameInitials;
  readonly verBadge = verificationBadgeClass;
  readonly acctBadge = accountBadgeClass;
  readonly formatDt = formatDateShort;
  readonly formatTs = formatDateTime;

  readonly queue = computed(() => this.store.state().verificationRequests);

  readonly statusKpis = computed(() => {
    const q = this.queue();
    const countOf = (st: BusinessVerificationState) => q.filter((x) => x.verificationState === st).length;
    return [
      { state: 'Pending Review' as const, label: 'Pending Review', count: countOf('Pending Review'), icon: 'clock', boxClass: 'ap-icon-box--orange' },
      { state: 'Needs Information' as const, label: 'Needs Info', count: countOf('Needs Information'), icon: 'file', boxClass: 'ap-icon-box--blue' },
      { state: 'Verified' as const, label: 'Verified', count: countOf('Verified'), icon: 'check', boxClass: 'ap-icon-box--green' },
      { state: 'Rejected' as const, label: 'Rejected', count: countOf('Rejected'), icon: 'x', boxClass: 'ap-icon-box--red' },
      { state: 'Expired' as const, label: 'Expired', count: countOf('Expired'), icon: 'clock', boxClass: 'ap-icon-box--purple' },
      { state: 'Revoked' as const, label: 'Revoked', count: countOf('Revoked'), icon: 'alert', boxClass: 'ap-icon-box--red' },
      { state: 'Appealed' as const, label: 'Appealed', count: countOf('Appealed'), icon: 'shield', boxClass: 'ap-icon-box--purple' },
    ];
  });

  readonly filteredQueue = computed(() => {
    const sf = this.stateFilter();
    const af = this.accountFilter();
    const q = this.searchQuery().trim().toLowerCase();
    return this.queue().filter((r) => {
      if (sf !== 'ALL' && r.verificationState !== sf) return false;
      if (af !== 'ALL' && r.accountStateSnapshot !== af) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.companyName.toLowerCase().includes(q) ||
        r.applicantName.toLowerCase().includes(q) ||
        r.businessRegNo.toLowerCase().includes(q)
      );
    });
  });

  readonly selectedReq = computed<VerificationRequest | null>(
    () => this.queue().find((v) => v.id === this.selectedId()) ?? null,
  );

  toggleStateFilter(st: BusinessVerificationState): void {
    this.stateFilter.set(this.stateFilter() === st ? 'ALL' : st);
  }

  clearFilters(): void {
    this.stateFilter.set('ALL');
    this.accountFilter.set('ALL');
    this.filterMenuOpen.set(false);
  }

  openReview(id: string): void {
    this.selectedId.set(id);
    this.reviewTab.set('overview');
    this.feedbackBanner.set('');
  }

  totalFilesCount(req: VerificationRequest): number {
    return req.evidenceHistory.reduce((acc, ev) => acc + ev.files.length, 0);
  }

  toggleCheck(req: VerificationRequest, code: string, checked: boolean, notes: string): void {
    this.gov.adminUpdateVerificationChecklist(req.id, code, checked, notes);
  }

  openDecisionModal(mode: DecisionModal): void {
    this.modalErr.set('');
    this.decisionReason =
      mode === 'Approve' ? 'Verified registration documents and CIDA grade against company evidence.' : '';
    this.decisionModal.set(mode);
  }

  submitDecision(mode: Exclude<DecisionModal, null>): void {
    const req = this.selectedReq();
    if (!req) return;
    const targetDecision: Extract<BusinessVerificationState, 'Verified' | 'Needs Information' | 'Rejected' | 'Revoked'> =
      mode === 'Approve' ? 'Verified' : mode;
    const res = this.gov.adminDecideVerification(
      req.id,
      targetDecision,
      this.decisionReason,
      this.verifiedScopeInput,
      this.expiryInput,
    );
    if (!res.ok) {
      this.modalErr.set(res.error || 'Could not record decision.');
      return;
    }
    this.decisionModal.set(null);
    this.feedbackBanner.set(`Business verification updated to ${targetDecision}; applicant notified and audit preserved.`);
  }

  exportQueue(): void {
    triggerCsvDownload(
      'buildzync-verification-queue.csv',
      ['Request ID', 'Company Name', 'Reg No', 'CIDA Grade', 'Verification State', 'Account State', 'Evidence Version', 'Submitted'],
      this.filteredQueue().map((r) => [
        r.id.toUpperCase(),
        r.companyName,
        r.businessRegNo,
        r.cidaGrade,
        r.verificationState,
        r.accountStateSnapshot,
        `v${r.currentEvidenceVersion}`,
        r.submittedAt,
      ]),
    );
    this.store.showToast('success', 'Queue Exported', `${this.filteredQueue().length} request(s) exported.`);
  }
}
