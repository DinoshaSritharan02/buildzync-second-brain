import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BuildZyncStoreService } from '../../../data/buildzync-store.service';
import { MockCommercialGovernanceService } from '../../../mock-api/mock-commercial-governance.service';
import { formatDateShort, formatDateTime, formatLkr } from '../../../core/formatters';
import { BzIconComponent } from '../../../shared/bz-icon.component';
import { StatusBadgeComponent } from '../../../shared/status-badge.component';
import { DocumentPreviewModalComponent } from '../../../shared/document-preview-modal.component';
import {
  AttendanceRecord,
  ContractorExpense,
  DocumentRevisionItem,
  ExternalPaymentRecord,
  ExternalPurchaseOrder,
  MaterialReceipt,
  Milestone,
  MilestoneClaim,
  ProjectDocument,
} from '../../../data/models';

type FinanceSubTab = 'stages' | 'claims' | 'history' | 'expenses';
type ExpenseFilterCategory = 'ALL' | 'Materials' | 'Labor' | 'Equipment' | 'Overhead';

interface StageCostSummary {
  milestone: Milestone;
  agreedPriceLkr: number;
  materialsDisbursedLkr: number;
  materialsCommittedPoLkr: number;
  materialsTotalLkr: number;
  salariesPaidLkr: number;
  salariesAccruedLkr: number;
  salariesTotalLkr: number;
  machineryLkr: number;
  overheadLkr: number;
  totalCostLkr: number;
  burnPct: number;
  remainingBudgetLkr: number;
  ownerVerifiedReceivedLkr: number;
  ownerClaimedInFlightLkr: number;
  healthTone: 'healthy' | 'warning' | 'overrun';
}

interface EnrichedPaymentRow {
  payment: ExternalPaymentRecord;
  claim: MilestoneClaim | undefined;
  categoryLabel: string;
  purposeTitle: string;
  stageTitle: string;
}

@Component({
  selector: 'app-finance-claims-tab',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent, BzIconComponent],
  styles: [
    `
      .fin-progress-track {
        width: 100%;
        height: 8px;
        background: #e2e8f0;
        border-radius: 999px;
        overflow: hidden;
      }
      .fin-progress-fill {
        height: 100%;
        border-radius: 999px;
        transition: width 0.25s ease;
      }
      .fin-fill-healthy {
        background: linear-gradient(90deg, #10b981, #059669);
      }
      .fin-fill-warning {
        background: linear-gradient(90deg, #f59e0b, #d97706);
      }
      .fin-fill-overrun {
        background: linear-gradient(90deg, #ef4444, #dc2626);
      }
      .fin-stage-card {
        border: 1px solid var(--bz-border);
        border-radius: 12px;
        background: #ffffff;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .fin-stage-card--overrun {
        border-left: 4px solid #dc2626;
      }
      .fin-stage-card--warning {
        border-left: 4px solid #d97706;
      }
      .fin-stage-card--healthy {
        border-left: 4px solid #059669;
      }
      .fin-cost-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
      }
      @media (max-width: 900px) {
        .fin-cost-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      .fin-cost-tile {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        padding: 8px 10px;
      }
      .fin-verify-box {
        background: #eff6ff;
        border: 1px solid #93c5fd;
        border-radius: 10px;
        padding: 12px;
      }
      .fin-pool-banner {
        background: linear-gradient(135deg, #fff7ed 0%, #fffbeb 100%);
        border: 1px solid #fed7aa;
        border-radius: 12px;
        padding: 16px;
      }
      .fin-machinery-box {
        background: #f0fdf4;
        border: 1px solid #bbf7d0;
        border-radius: 12px;
        padding: 16px;
      }
      .fin-pill-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
      }
    `,
  ],
  template: `
    <!-- Executive Commercial Command Header -->
    <div class="fin-sector-header mb-4">
      <div
        class="flex-between flex-wrap mb-3"
        style="gap: 12px; border-bottom: 1px solid rgba(255,255,255,0.14); padding-bottom: 12px;"
      >
        <div>
          <div class="flex-row" style="gap: 8px; align-items: center;">
            <app-bz-icon name="wallet" [size]="20" style="color: var(--bz-orange);" />
            <h3 style="margin: 0; font-size: 17px; font-weight: 700; color: #FFFFFF;">
              Commercial Finance, Stage Budget Control &amp; Owner Claims
            </h3>
          </div>
          <p style="margin: 4px 0 0; font-size: 12px; color: #CBD5E1;">
            Tracks agreed stage budgets against actual materials, crew payroll, machinery rentals &amp; verified owner receipts.
          </p>
        </div>
        <div class="flex-row flex-wrap" style="gap: 8px;">
          <span class="fin-owner-tag">Internal Cost Splits · PM Only</span>
          <span
            class="synced-date-tag"
            style="background: #1E293B; color: #38BDF8; border: 1px solid #334155;"
          >
            Live Stage &amp; Payroll Sync
          </span>
        </div>
      </div>

      <!-- 4 Executive Commercial KPIs -->
      <div class="bz-grid bz-grid-4" style="gap: 12px;">
        <!-- KPI 1: Revised Contract Value -->
        <div class="fin-metric-chip">
          <div class="flex-between text-xs" style="color: #94A3B8; margin-bottom: 4px;">
            <span>REVISED CONTRACT VALUE</span>
            <span style="color: #38BDF8;">Owner Agreed</span>
          </div>
          <div class="bz-money" style="font-size: 19px; font-weight: 800; color: #FFFFFF;">
            {{ formatMoney(revisedContractValue()) }}
          </div>
          <div class="text-xs" style="color: #CBD5E1; margin-top: 6px; font-size: 11px;">
            Base: <strong>{{ formatMoney(quotationBaselineTotal()) }}</strong> &middot; Add-ons:
            <strong style="color: #C4B5FD;">+{{ formatMoney(ownerDecisionAddons()) }}</strong>
          </div>
        </div>

        <!-- KPI 2: Owner Payments Verified -->
        <div class="fin-metric-chip" style="background: rgba(16, 185, 129, 0.12); border-color: rgba(16, 185, 129, 0.3);">
          <div class="flex-between text-xs" style="color: #A7F3D0; margin-bottom: 4px;">
            <span>OWNER CASH VERIFIED</span>
            @if (inTransitVerificationCount() > 0) {
              <span style="background: #F59E0B; color: #0F172A; padding: 1px 6px; border-radius: 999px; font-weight: 700; font-size: 10px;">
                {{ inTransitVerificationCount() }} To Verify
              </span>
            } @else {
              <span style="color: #34D399;">Cleared</span>
            }
          </div>
          <div class="bz-money" style="font-size: 19px; font-weight: 800; color: #34D399;">
            {{ formatMoney(totalVerifiedReceived()) }}
          </div>
          <div class="text-xs" style="color: #A7F3D0; margin-top: 6px; font-size: 11px;">
            @if (totalInTransitPayments() > 0) {
              In-Transit: <strong>{{ formatMoney(totalInTransitPayments()) }}</strong> &middot;
            }
            Balance Due: <strong>{{ formatMoney(balanceReceivable()) }}</strong>
          </div>
        </div>

        <!-- KPI 3: Actual Cost + Accrued Burn -->
        <div class="fin-metric-chip" style="background: rgba(245, 158, 11, 0.12); border-color: rgba(245, 158, 11, 0.3);">
          <div class="flex-between text-xs" style="color: #FDE68A; margin-bottom: 4px;">
            <span>ACTUAL COST + ACCRUED</span>
            <span style="color: #FBBF24;">{{ overallBurnPct() }}% of Base</span>
          </div>
          <div class="bz-money" style="font-size: 19px; font-weight: 800; color: #FCD34D;">
            {{ formatMoney(totalActualAndAccruedCost()) }}
          </div>
          <div class="text-xs" style="color: #FDE68A; margin-top: 6px; font-size: 11px;">
            Paid: <strong>{{ formatMoney(totalActualSpent()) }}</strong> &middot; Unpaid Pool/PO:
            <strong>{{ formatMoney(totalAccruedSalaryPool() + totalUnpaidCommittedPo()) }}</strong>
          </div>
        </div>

        <!-- KPI 4: Projected Contractor Margin -->
        <div
          class="fin-metric-chip"
          [style.background]="projectedNetMargin() >= 0 ? 'rgba(56, 189, 248, 0.12)' : 'rgba(239, 68, 68, 0.16)'"
          [style.border-color]="projectedNetMargin() >= 0 ? 'rgba(56, 189, 248, 0.3)' : 'rgba(239, 68, 68, 0.4)'"
        >
          <div class="flex-between text-xs" style="color: #E2E8F0; margin-bottom: 4px;">
            <span>PROJECTED NET MARGIN</span>
            <span
              style="font-weight: 700;"
              [style.color]="projectedNetMargin() >= 0 ? '#38BDF8' : '#FCA5A5'"
            >
              {{ projectedMarginPct() }}%
            </span>
          </div>
          <div
            class="bz-money"
            style="font-size: 19px; font-weight: 800;"
            [style.color]="projectedNetMargin() >= 0 ? '#7DD3FC' : '#FCA5A5'"
          >
            {{ formatMoney(projectedNetMargin()) }}
          </div>
          <div class="text-xs" style="color: #CBD5E1; margin-top: 6px; font-size: 11px;">
            Accrued Salary Pool: <strong>{{ pendingSalaryPool().length }}</strong> shift(s) pending
          </div>
        </div>
      </div>
    </div>

    <!-- 4-Section Finance Navigation Bar -->
    <div class="mat-pipeline-nav mb-4">
      <button
        type="button"
        class="mat-nav-pill"
        [class.active]="activeSection() === 'stages'"
        (click)="activeSection.set('stages')"
      >
        <app-bz-icon name="chart" [size]="14" />
        <span>1. Stage Budget &amp; Cost Control</span>
        <span class="mat-nav-count">{{ stageSummaries().length }}</span>
      </button>
      <button
        type="button"
        class="mat-nav-pill"
        [class.active]="activeSection() === 'claims'"
        (click)="activeSection.set('claims')"
      >
        <app-bz-icon name="clipboard" [size]="14" />
        <span>2. Pending Claims &amp; Salary Pool</span>
        @if (pendingClaimsAndPoolCount() > 0) {
          <span class="mat-nav-count">{{ pendingClaimsAndPoolCount() }}</span>
        }
      </button>
      <button
        type="button"
        class="mat-nav-pill"
        [class.active]="activeSection() === 'history'"
        (click)="activeSection.set('history')"
      >
        <app-bz-icon name="shield" [size]="14" />
        <span>3. Owner Payment History</span>
        <span class="mat-nav-count">{{ payments().length }}</span>
      </button>
      <button
        type="button"
        class="mat-nav-pill"
        [class.active]="activeSection() === 'expenses'"
        (click)="activeSection.set('expenses')"
      >
        <app-bz-icon name="truck" [size]="14" />
        <span>4. Machinery &amp; Site Expenses</span>
        @if (pendingPaymentReceipts().length > 0) {
          <span class="mat-nav-count">{{ pendingPaymentReceipts().length }} Due</span>
        }
      </button>
    </div>

    @if (actionFeedback()) {
      <div class="bz-banner bz-banner--success mb-3 flex-between">
        <span>{{ actionFeedback() }}</span>
        <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="actionFeedback.set('')">Dismiss</button>
      </div>
    }

    <!-- ====================================================================== -->
    <!-- TAB 1: STAGE BUDGET & COST CONTROL                                     -->
    <!-- ====================================================================== -->
    @if (activeSection() === 'stages') {
      <div class="bz-card mb-4" style="padding: 18px;">
        <div class="flex-between flex-wrap mb-3" style="gap: 10px; border-bottom: 1px solid var(--bz-border); padding-bottom: 10px;">
          <div>
            <h3 class="bz-card-title" style="margin: 0;">Agreed Stage Budget vs Actual Cost Burn</h3>
            <p class="bz-card-subtitle" style="margin-top: 3px;">
              Each work stage tracks its Owner-agreed cap against real-time Materials, Attendance Crew Salaries, Machinery Rentals &amp; Overheads.
            </p>
          </div>
          <div class="flex-row" style="gap: 8px;">
            <span class="fin-pill-badge" style="background: #ECFDF5; color: #065F46;">&lt;80% On Track</span>
            <span class="fin-pill-badge" style="background: #FEF3C7; color: #92400E;">80-100% Watch</span>
            <span class="fin-pill-badge" style="background: #FEE2E2; color: #991B1B;">&gt;100% Overrun</span>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 14px;">
          @for (st of stageSummaries(); track st.milestone.id) {
            <div
              class="fin-stage-card"
              [class.fin-stage-card--healthy]="st.healthTone === 'healthy'"
              [class.fin-stage-card--warning]="st.healthTone === 'warning'"
              [class.fin-stage-card--overrun]="st.healthTone === 'overrun'"
            >
              <div class="flex-between flex-wrap" style="gap: 10px; align-items: flex-start;">
                <div>
                  <div class="flex-row flex-wrap" style="gap: 8px; align-items: center;">
                    <strong style="font-size: 15px; color: var(--bz-navy);">{{ st.milestone.title }}</strong>
                    <app-status-badge [status]="st.milestone.status" />
                    <span class="fin-pill-badge" style="background: #F1F5F9; color: #334155;">
                      Weight: {{ st.milestone.weightPct }}% &middot; Work: {{ st.milestone.percentComplete }}%
                    </span>
                  </div>
                  <div class="text-xs text-muted mt-1">
                    Agreed Stage Cap: <strong style="color: var(--bz-navy);">{{ formatMoney(st.agreedPriceLkr) }}</strong>
                    &middot; Owner Verified Paid: <strong style="color: #059669;">{{ formatMoney(st.ownerVerifiedReceivedLkr) }}</strong>
                    @if (st.ownerClaimedInFlightLkr > 0) {
                      &middot; Active Claims: <strong style="color: #0284C7;">{{ formatMoney(st.ownerClaimedInFlightLkr) }}</strong>
                    }
                  </div>
                </div>

                <div style="text-align: right;">
                  <div class="text-xs text-muted">Remaining Stage Margin</div>
                  <div
                    class="bz-money font-bold"
                    style="font-size: 16px;"
                    [style.color]="st.remainingBudgetLkr >= 0 ? '#059669' : '#DC2626'"
                  >
                    {{ formatMoney(st.remainingBudgetLkr) }}
                  </div>
                  <div
                    class="text-xs font-bold"
                    [style.color]="st.healthTone === 'overrun' ? '#DC2626' : st.healthTone === 'warning' ? '#D97706' : '#059669'"
                  >
                    {{ st.burnPct }}% Budget Burned
                  </div>
                </div>
              </div>

              <!-- Progress Bar -->
              <div>
                <div class="fin-progress-track">
                  <div
                    class="fin-progress-fill"
                    [class.fin-fill-healthy]="st.healthTone === 'healthy'"
                    [class.fin-fill-warning]="st.healthTone === 'warning'"
                    [class.fin-fill-overrun]="st.healthTone === 'overrun'"
                    [style.width.%]="Math.min(100, st.burnPct)"
                  ></div>
                </div>
              </div>

              <!-- 4 Cost Breakdown Tiles -->
              <div class="fin-cost-grid">
                <div class="fin-cost-tile">
                  <div class="text-xs text-muted">Materials (PO + Paid)</div>
                  <div class="bz-money font-bold mt-1" style="color: var(--bz-navy);">{{ formatMoney(st.materialsTotalLkr) }}</div>
                  <div class="text-xs text-muted" style="font-size: 10.5px;">
                    Paid: {{ formatMoney(st.materialsDisbursedLkr) }}
                    @if (st.materialsCommittedPoLkr > 0) {
                      &middot; Open PO: {{ formatMoney(st.materialsCommittedPoLkr) }}
                    }
                  </div>
                </div>

                <div class="fin-cost-tile">
                  <div class="text-xs text-muted">Worker Salaries</div>
                  <div class="bz-money font-bold mt-1" style="color: #C2410C;">{{ formatMoney(st.salariesTotalLkr) }}</div>
                  <div class="text-xs text-muted" style="font-size: 10.5px;">
                    Paid: {{ formatMoney(st.salariesPaidLkr) }} &middot; Accrued: {{ formatMoney(st.salariesAccruedLkr) }}
                  </div>
                </div>

                <div class="fin-cost-tile">
                  <div class="text-xs text-muted">Machinery &amp; Plant Hire</div>
                  <div class="bz-money font-bold mt-1" style="color: #0369A1;">{{ formatMoney(st.machineryLkr) }}</div>
                  <div class="text-xs text-muted" style="font-size: 10.5px;">External Equipment Rentals</div>
                </div>

                <div class="fin-cost-tile">
                  <div class="text-xs text-muted">Overheads &amp; Misc</div>
                  <div class="bz-money font-bold mt-1" style="color: #475569;">{{ formatMoney(st.overheadLkr) }}</div>
                  <div class="text-xs text-muted" style="font-size: 10.5px;">Total Burn: {{ formatMoney(st.totalCostLkr) }}</div>
                </div>
              </div>
            </div>
          }

          @if (unassignedCostTotal() > 0) {
            <div class="bz-card-compact" style="background: #F8FAFC; border: 1px dashed #94A3B8;">
              <div class="flex-between">
                <div>
                  <strong style="font-size: 13px; color: var(--bz-navy);">Unassigned / General Project Costs</strong>
                  <div class="text-xs text-muted">Expenses or attendance records not yet tagged to a specific Work Stage.</div>
                </div>
                <div class="bz-money font-bold" style="color: var(--bz-navy);">{{ formatMoney(unassignedCostTotal()) }}</div>
              </div>
            </div>
          }
        </div>
      </div>

      <!-- Owner Decision Upgrades & Approved Variations (Separated Above Baseline) -->
      <div class="bz-grid bz-grid-2" style="gap: 16px;">
        <div class="bz-card" style="padding: 16px;">
          <div class="flex-between mb-2">
            <h4 class="bz-card-title" style="margin: 0; color: #6B21A8;">Owner Finish Upgrades (Above Baseline)</h4>
            <span class="fin-owner-tag">Client Decisions</span>
          </div>
          <p class="text-xs text-muted mb-3">
            Extra material/finish costs chosen by the Owner sit above your original quotation so stage efficiency is protected.
          </p>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            @for (dec of decidedOwnerUpgrades(); track dec.id) {
              <div class="bz-card-compact" style="background: #FAF5FF; border-color: #E9D5FF;">
                <div class="flex-between">
                  <strong style="font-size: 13px; color: #581C87;">{{ dec.title }}</strong>
                  <span class="bz-money font-bold" style="color: #7C3AED;">+ {{ formatMoney(dec.costImpactLkr) }}</span>
                </div>
                <div class="flex-between text-xs text-muted mt-1">
                  <span>Choice: {{ dec.selectedLabel }}</span>
                  @if (dec.claimStatus) {
                    <app-status-badge [status]="dec.claimStatus" />
                  }
                </div>
              </div>
            }
            @if (decidedOwnerUpgrades().length === 0) {
              <div class="text-xs text-muted text-center p-3">No paid Owner finish upgrades recorded yet.</div>
            }
          </div>
        </div>

        <div class="bz-card" style="padding: 16px;">
          <div class="flex-between mb-2">
            <h4 class="bz-card-title" style="margin: 0; color: var(--bz-navy);">Approved Site Variations &amp; Extras</h4>
            <span class="bz-badge bz-badge--primary">{{ approvedVariations().length }} Approved</span>
          </div>
          <p class="text-xs text-muted mb-3">
            Additional structural or scope changes formally approved by the Owner beyond baseline contract.
          </p>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            @for (v of approvedVariations(); track v.id) {
              <div class="bz-card-compact">
                <div class="flex-between">
                  <strong style="font-size: 13px; color: var(--bz-navy);">{{ v.workItem }}</strong>
                  <span class="bz-money font-bold" style="color: var(--bz-orange);">+ {{ formatMoney(v.assessedCostImpactLkr || 0) }}</span>
                </div>
                <div class="text-xs text-muted mt-1">{{ v.description }}</div>
              </div>
            }
            @if (approvedVariations().length === 0) {
              <div class="text-xs text-muted text-center p-3">No approved scope variations on this project.</div>
            }
          </div>
        </div>
      </div>
    }

    <!-- ====================================================================== -->
    <!-- TAB 2: PENDING CLAIMS & ACCRUED SALARY POOL                            -->
    <!-- ====================================================================== -->
    @if (activeSection() === 'claims') {
      <!-- SECTION A: ACCRUED WORKFORCE SALARY POOL -->
      <div class="fin-pool-banner mb-4">
        <div class="flex-between flex-wrap mb-3" style="gap: 12px; border-bottom: 1px solid #FDBA74; padding-bottom: 10px;">
          <div>
            <div class="flex-row" style="gap: 8px; align-items: center;">
              <app-bz-icon name="users" [size]="18" style="color: #C2410C;" />
              <h3 class="bz-card-title" style="margin: 0; color: #9A3412;">
                Accrued Workforce Salary Pool ({{ pendingSalaryPool().length }} Pending Shifts)
              </h3>
            </div>
            <p class="text-xs mt-1" style="color: #7C2D12; margin-bottom: 0;">
              Daily attendance auto-calculates wages (PM-only). Request a <strong>Labour Advance Draw</strong> against a Stage Budget when funds are needed, or mark paid directly to crew.
            </p>
          </div>
          <div style="text-align: right;">
            <div class="text-xs" style="color: #9A3412;">Total Pending Pool Wages</div>
            <div class="bz-money font-bold" style="font-size: 18px; color: #C2410C;">
              {{ formatMoney(totalAccruedSalaryPool()) }}
            </div>
          </div>
        </div>

        @if (poolError()) {
          <div class="bz-banner bz-banner--danger mb-3">{{ poolError() }}</div>
        }

        @if (pendingSalaryPool().length > 0) {
          <!-- Batch Toolbar -->
          <div class="bz-card-compact mb-3" style="background: #FFFFFF; border-color: #FED7AA;">
            <div class="bz-grid bz-grid-4 mb-2" style="gap: 10px; align-items: end;">
              <div class="bz-field" style="margin: 0;">
                <label class="bz-label text-xs">Target Work Stage (Deducts from Stage Budget)</label>
                <select class="bz-select" [(ngModel)]="salaryDrawStageId">
                  @for (ms of milestones(); track ms.id) {
                    <option [value]="ms.id">{{ ms.title }} ({{ ms.percentComplete }}%)</option>
                  }
                </select>
              </div>
              <div class="bz-field" style="margin: 0;">
                <label class="bz-label text-xs">Draw Note / Payroll Reference</label>
                <input
                  class="bz-input"
                  [(ngModel)]="salaryDrawNote"
                  placeholder="e.g. Masonry & Reinforcement Payroll Draw"
                />
              </div>
              <div class="bz-field" style="margin: 0;">
                <label class="bz-label text-xs">Crew Direct Payout Ref (If paying now)</label>
                <input class="bz-input" [(ngModel)]="crewPayRef" placeholder="e.g. PAYROLL-WK46" />
              </div>
              <div class="flex-row" style="gap: 6px; justify-content: flex-end;">
                <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="selectAllPool()">
                  Select All ({{ pendingSalaryPool().length }})
                </button>
                <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="reassignSelectedStage()" [disabled]="selectedAttendanceIds().length === 0">
                  Re-Tag Stage
                </button>
              </div>
            </div>

            <div class="flex-between flex-wrap pt-2" style="gap: 10px; border-top: 1px dashed #E2E8F0;">
              <div class="text-xs" style="color: #334155;">
                Selected: <strong>{{ selectedPoolRecords().length }}</strong> attendance shift(s) &middot; Selected Wages:
                <strong class="bz-money" style="color: #C2410C; font-size: 13px;">{{ formatMoney(selectedPoolWageTotal()) }}</strong>
              </div>
              <div class="flex-row flex-wrap" style="gap: 8px;">
                <button
                  type="button"
                  class="bz-btn bz-btn-primary bz-btn-sm"
                  [disabled]="selectedPoolRecords().length === 0"
                  (click)="requestOwnerSalaryDraw()"
                >
                  <app-bz-icon name="wallet" [size]="13" />
                  Request Labour Draw from Owner ({{ formatMoney(selectedPoolWageTotal()) }})
                </button>
                <button
                  type="button"
                  class="bz-btn bz-btn-navy bz-btn-sm"
                  [disabled]="selectedPoolRecords().length === 0"
                  (click)="payCrewOutOfPocket()"
                >
                  <app-bz-icon name="check" [size]="13" />
                  Mark Paid to Crew Internally
                </button>
              </div>
            </div>
          </div>

          <!-- Attendance Pool Table -->
          <div class="bz-table-wrap" style="background: #FFFFFF; border-radius: 8px; border: 1px solid #FED7AA;">
            <table class="bz-table" style="min-width: 620px;">
              <thead>
                <tr>
                  <th style="width: 36px;">Sel</th>
                  <th>Date</th>
                  <th>Worker &amp; Trade</th>
                  <th>Tagged Work Stage</th>
                  <th>Shift</th>
                  <th>Calculated Wage</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                @for (rec of pendingSalaryPool(); track rec.id) {
                  <tr>
                    <td>
                      <input
                        type="checkbox"
                        [checked]="isAttendanceSelected(rec.id)"
                        (change)="toggleAttendanceSelection(rec.id)"
                      />
                    </td>
                    <td class="text-xs">{{ rec.date }}</td>
                    <td>
                      <strong style="color: var(--bz-navy); font-size: 13px;">{{ rec.workerName }}</strong>
                      <div class="text-xs text-muted">{{ rec.trade }}</div>
                    </td>
                    <td>
                      <span class="fin-pill-badge" style="background: #EFF6FF; color: #1D4ED8;">
                        {{ getMilestoneTitle(rec.milestoneId) }}
                      </span>
                    </td>
                    <td>
                      <app-status-badge [status]="rec.status" />
                    </td>
                    <td class="bz-money font-bold" style="color: #C2410C;">{{ formatMoney(getAttendanceWage(rec)) }}</td>
                    <td>
                      @if (rec.paidToCrew) {
                        <span class="fin-pill-badge" style="background: #DCFCE7; color: #166534;">Paid to Crew</span>
                      } @else {
                        <span class="fin-pill-badge" style="background: #FEF3C7; color: #92400E;">Pending Payroll</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <div class="text-xs text-center p-3" style="background: #FFFFFF; border-radius: 8px; border: 1px dashed #FDBA74; color: #9A3412;">
            All recorded site attendance shifts have already been claimed or settled with crew.
          </div>
        }
      </div>

      <!-- SECTION B: CLAIMS PIPELINE & PM BANK VERIFICATION -->
      <div class="bz-card" style="padding: 18px;">
        <div class="flex-between flex-wrap mb-3" style="gap: 10px; border-bottom: 1px solid var(--bz-border); padding-bottom: 10px;">
          <div>
            <h3 class="bz-card-title" style="margin: 0;">Owner Claims Pipeline &amp; PM Bank Verification</h3>
            <p class="bz-card-subtitle" style="margin-top: 3px;">
              Milestone Progress Claims, Labour Advance Draws &amp; synced Material Advances. Verify bank transfers before clearing.
            </p>
          </div>
          <button
            type="button"
            class="bz-btn bz-btn-primary bz-btn-sm"
            (click)="showCustomClaimForm.set(!showCustomClaimForm())"
          >
            <app-bz-icon [name]="showCustomClaimForm() ? 'x' : 'plus'" [size]="13" />
            {{ showCustomClaimForm() ? 'Hide Claim Composer' : 'New Milestone / Extra Claim' }}
          </button>
        </div>

        @if (claimError()) {
          <div class="bz-banner bz-banner--danger mb-3">{{ claimError() }}</div>
        }
        @if (payError()) {
          <div class="bz-banner bz-banner--danger mb-3">{{ payError() }}</div>
        }

        @if (showCustomClaimForm()) {
          <div class="bz-card-compact mb-4" style="background: var(--bz-surface-muted); border: 1px solid var(--bz-border);">
            <div class="text-xs font-bold mb-2">Submit 3-Category Milestone / Unforeseen Claim to Owner</div>
            <div class="bz-field">
              <label class="bz-label text-xs">Target Milestone</label>
              <select class="bz-select" [(ngModel)]="claimMsId">
                @for (ms of milestones(); track ms.id) {
                  <option [value]="ms.id">{{ ms.title }} ({{ ms.percentComplete }}%)</option>
                }
              </select>
            </div>
            <div class="bz-grid bz-grid-3">
              <div class="bz-field">
                <label class="bz-label text-xs">1. Planned Base (LKR)</label>
                <input type="number" class="bz-input" [(ngModel)]="plannedBaseLkr" />
              </div>
              <div class="bz-field">
                <label class="bz-label text-xs">2. Variation Extra (LKR)</label>
                <input type="number" class="bz-input" [(ngModel)]="variationExtraLkr" />
              </div>
              <div class="bz-field">
                <label class="bz-label text-xs">3. Unforeseen Extra (LKR)</label>
                <input type="number" class="bz-input" [(ngModel)]="unforeseenExtraLkr" />
              </div>
            </div>
            @if (variationExtraLkr > 0 || unforeseenExtraLkr > 0) {
              <div class="bz-field">
                <label class="bz-label text-xs">Mandatory Extra Cost Justification <span class="req">*</span></label>
                <input class="bz-input" [(ngModel)]="extraReason" placeholder="Explain approved variation or unforeseen site event..." />
              </div>
            }
            <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="submitClaim()">
              Submit Claim ({{ formatMoney(plannedBaseLkr + variationExtraLkr + unforeseenExtraLkr) }})
            </button>
          </div>
        }

        <div style="display: grid; gap: 12px;">
          @for (c of claims(); track c.id) {
            <div class="bz-card-compact" style="padding: 14px;">
              <div class="flex-between flex-wrap" style="gap: 8px; align-items: flex-start;">
                <div>
                  <div class="flex-row flex-wrap" style="gap: 6px; align-items: center;">
                    <span class="fin-pill-badge" style="background: #E0F2FE; color: #0369A1;">
                      {{ formatClaimCategory(c.claimCategory) }}
                    </span>
                    <strong style="font-size: 14px; color: var(--bz-navy);">{{ c.milestoneTitle }}</strong>
                  </div>
                  <div class="text-xs text-muted mt-1">{{ c.supportingEvidenceTitle }}</div>
                </div>
                <div class="flex-row" style="gap: 8px; align-items: center;">
                  <div class="bz-money font-bold" style="color: var(--bz-orange-hover); font-size: 15px;">
                    {{ formatMoney(c.claimAmountLkr) }}
                  </div>
                  <app-status-badge [status]="c.status" />
                </div>
              </div>

              <div class="text-xs text-muted mt-2">
                Base: {{ formatMoney(c.plannedBaseCostLkr) }} &middot; Variation: {{ formatMoney(c.variationExtraCostLkr) }} &middot;
                Unforeseen: {{ formatMoney(c.unforeseenExtraCostLkr) }} &middot; Submitted {{ formatDt(c.submittedAt) }}
              </div>
              @if (c.extraCostReason) {
                <div class="text-xs mt-1" style="color: #475569;">Notes: {{ c.extraCostReason }}</div>
              }

              <!-- PM Bank Verification Panel when Owner Sent Funds -->
              @if (c.status === 'PaidSent') {
                @if (getPaymentForClaim(c.id); as pay) {
                  @if (!pay.contractorAcknowledged) {
                    <div class="fin-verify-box mt-3">
                      <div class="flex-between flex-wrap mb-2" style="gap: 8px;">
                        <div class="flex-row" style="gap: 6px; align-items: center;">
                          <app-bz-icon name="clock" [size]="15" style="color: #1D4ED8;" />
                          <strong style="font-size: 13px; color: #1E3A8A;">
                            Owner Transfer Logged — Awaiting PM Bank Verification
                          </strong>
                        </div>
                        <span class="text-xs font-bold" style="color: #1D4ED8;">
                          {{ pay.paymentMethod }} &middot; Ref: {{ pay.referenceNumber }}
                        </span>
                      </div>
                      <div class="bz-grid bz-grid-3 mb-2" style="gap: 10px; align-items: end;">
                        <div class="bz-field" style="margin: 0;">
                          <label class="bz-label text-xs">Owner Sent Amount</label>
                          <div class="bz-money font-bold" style="padding: 7px 0; color: #1E3A8A;">
                            {{ formatMoney(pay.amountSentLkr) }}
                          </div>
                        </div>
                        <div class="bz-field" style="margin: 0;">
                          <label class="bz-label text-xs">Actual Cleared in Bank (LKR) <span class="req">*</span></label>
                          <input
                            type="number"
                            class="bz-input"
                            [ngModel]="getVerifyAmount(pay)"
                            (ngModelChange)="setVerifyAmount(pay.id, $event)"
                          />
                        </div>
                        <div class="bz-field" style="margin: 0;">
                          <label class="bz-label text-xs">Verification / Discrepancy Note</label>
                          <input
                            class="bz-input"
                            [ngModel]="getVerifyNote(pay.id)"
                            (ngModelChange)="setVerifyNote(pay.id, $event)"
                            placeholder="Optional if amount differs..."
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        class="bz-btn bz-btn-primary bz-btn-sm"
                        (click)="acknowledgePayment(pay)"
                      >
                        <app-bz-icon name="check" [size]="13" />
                        Verify &amp; Acknowledge Payment Received
                      </button>
                    </div>
                  }
                }
              }

              @if (c.status === 'Submitted' || c.status === 'Approved') {
                <div class="text-xs text-muted mt-2">
                  Awaiting Project Owner bank remittance via Mobile App.
                </div>
              }
            </div>
          }
          @if (claims().length === 0) {
            <div class="text-xs text-muted text-center p-4">No claims submitted yet for this project.</div>
          }
        </div>
      </div>
    }

    <!-- ====================================================================== -->
    <!-- TAB 3: OWNER PAYMENT RECEIVED HISTORY                                  -->
    <!-- ====================================================================== -->
    @if (activeSection() === 'history') {
      <div class="bz-card mb-4" style="padding: 18px;">
        <div class="flex-between flex-wrap mb-3" style="gap: 12px;">
          <div>
            <h3 class="bz-card-title" style="margin: 0;">Owner Payment Collection Summary</h3>
            <p class="bz-card-subtitle" style="margin-top: 3px;">
              Complete audit trail of every LKR received from Project Owner and exactly what milestone, material advance, or payroll draw it settled.
            </p>
          </div>
          <div style="text-align: right;">
            <div class="text-xs text-muted">Collection Progress</div>
            <div class="bz-money font-bold" style="font-size: 16px; color: #059669;">
              {{ collectionProgressPct() }}% Verified ({{ formatMoney(totalVerifiedReceived()) }} / {{ formatMoney(revisedContractValue()) }})
            </div>
          </div>
        </div>
        <div class="fin-progress-track mb-2">
          <div
            class="fin-progress-fill fin-fill-healthy"
            [style.width.%]="Math.min(100, collectionProgressPct())"
          ></div>
        </div>
      </div>

      <div class="bz-card" style="padding: 18px;">
        <div class="flex-between mb-3">
          <h3 class="bz-card-title" style="margin: 0;">Chronological Owner Receipt Ledger ({{ enrichedPayments().length }})</h3>
          @if (inTransitVerificationCount() > 0) {
            <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="activeSection.set('claims')">
              Verify {{ inTransitVerificationCount() }} Pending Transfer(s) &rarr;
            </button>
          }
        </div>

        <div class="bz-table-wrap">
          <table class="bz-table" style="min-width: 760px;">
            <thead>
              <tr>
                <th>Date</th>
                <th>Purpose / What Payment Was For</th>
                <th>Type &amp; Stage</th>
                <th>Bank &amp; Reference #</th>
                <th>Owner Sent</th>
                <th>PM Verified</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (row of enrichedPayments(); track row.payment.id) {
                <tr>
                  <td class="text-xs">{{ formatDt(row.payment.dateSent) }}</td>
                  <td>
                    <strong style="font-size: 13px; color: var(--bz-navy);">{{ row.purposeTitle }}</strong>
                    @if (row.payment.disputeNotes) {
                      <div class="text-xs" style="color: #B91C1C;">Dispute Note: {{ row.payment.disputeNotes }}</div>
                    }
                  </td>
                  <td>
                    <span class="fin-pill-badge" style="background: #F1F5F9; color: #334155;">{{ row.categoryLabel }}</span>
                    <div class="text-xs text-muted mt-1">{{ row.stageTitle }}</div>
                  </td>
                  <td class="text-xs">
                    <strong>{{ row.payment.paymentMethod }}</strong>
                    <div class="text-muted">Ref: {{ row.payment.referenceNumber }}</div>
                  </td>
                  <td class="bz-money font-bold" style="color: var(--bz-navy);">
                    {{ formatMoney(row.payment.amountSentLkr) }}
                  </td>
                  <td class="bz-money font-bold" style="color: #059669;">
                    @if (row.payment.contractorAcknowledged) {
                      {{ formatMoney(row.payment.amountAcknowledgedLkr ?? row.payment.amountSentLkr) }}
                    } @else {
                      <span class="text-xs text-muted">Pending Check</span>
                    }
                  </td>
                  <td>
                    @if (row.payment.contractorAcknowledged && !row.payment.isDiscrepancy) {
                      <span class="fin-pill-badge" style="background: #DCFCE7; color: #166534;">Verified &amp; Cleared</span>
                    } @else if (row.payment.isDiscrepancy) {
                      <span class="fin-pill-badge" style="background: #FEE2E2; color: #991B1B;">Discrepancy</span>
                    } @else {
                      <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="activeSection.set('claims')">
                        Verify Now
                      </button>
                    }
                  </td>
                </tr>
              }
              @if (enrichedPayments().length === 0) {
                <tr>
                  <td colspan="7" class="text-xs text-muted text-center p-4">
                    No owner payments recorded yet for this project.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }

    <!-- ====================================================================== -->
    <!-- TAB 4: MACHINERY RENTALS & DIRECT SITE EXPENSES                        -->
    <!-- ====================================================================== -->
    @if (activeSection() === 'expenses') {
      <!-- Panel A: Dedicated External Machinery / Plant Hire Logger -->
      <div class="fin-machinery-box mb-4">
        <div class="flex-between flex-wrap mb-3" style="gap: 10px; border-bottom: 1px solid #86EFAC; padding-bottom: 10px;">
          <div>
            <div class="flex-row" style="gap: 8px; align-items: center;">
              <app-bz-icon name="hardhat" [size]="18" style="color: #15803D;" />
              <h3 class="bz-card-title" style="margin: 0; color: #14532D;">
                External Machinery &amp; Equipment Rental Tracker
              </h3>
            </div>
            <p class="text-xs mt-1" style="color: #166534; margin-bottom: 0;">
              Log outside machinery hires (Excavators, Concrete Mixers, Scaffolding, Generators) directly against the Work Stage Budget.
            </p>
          </div>
          <div style="text-align: right;">
            <div class="text-xs" style="color: #166534;">Total Equipment Hires Logged</div>
            <div class="bz-money font-bold" style="font-size: 16px; color: #15803D;">
              {{ formatMoney(totalEquipmentCost()) }}
            </div>
          </div>
        </div>

        <div class="bz-grid bz-grid-3 mb-2" style="gap: 10px;">
          <div class="bz-field" style="margin: 0;">
            <label class="bz-label text-xs">Machinery / Equipment Name <span class="req">*</span></label>
            <input class="bz-input" [(ngModel)]="rentalDesc" placeholder="e.g. JCB 3CX Backhoe Excavator Hire" />
          </div>
          <div class="bz-field" style="margin: 0;">
            <label class="bz-label text-xs">Rental Vendor / Supplier <span class="req">*</span></label>
            <input class="bz-input" [(ngModel)]="rentalVendor" placeholder="e.g. Kandy Heavy Plant Hire" />
          </div>
          <div class="bz-field" style="margin: 0;">
            <label class="bz-label text-xs">Target Work Stage (Milestone)</label>
            <select class="bz-select" [(ngModel)]="rentalStageId">
              @for (ms of milestones(); track ms.id) {
                <option [value]="ms.id">{{ ms.title }}</option>
              }
            </select>
          </div>
        </div>

        <div class="bz-grid bz-grid-4 mb-2" style="gap: 10px; align-items: end;">
          <div class="bz-field" style="margin: 0;">
            <label class="bz-label text-xs">Rental Days</label>
            <input type="number" class="bz-input" [(ngModel)]="rentalDays" min="1" />
          </div>
          <div class="bz-field" style="margin: 0;">
            <label class="bz-label text-xs">Daily Rate (LKR)</label>
            <input type="number" class="bz-input" [(ngModel)]="rentalDailyRateLkr" min="0" />
          </div>
          <div class="bz-field" style="margin: 0;">
            <label class="bz-label text-xs">Payment / Hire Voucher Ref</label>
            <input class="bz-input" [(ngModel)]="rentalPaymentRef" placeholder="e.g. HIRE-882" />
          </div>
          <div>
            <div class="text-xs text-muted">Calculated Total</div>
            <div class="bz-money font-bold" style="font-size: 15px; color: #15803D;">
              {{ formatMoney(Math.max(0, rentalDays) * Math.max(0, rentalDailyRateLkr)) }}
            </div>
          </div>
        </div>

        <div class="flex-between flex-wrap pt-2" style="gap: 10px; border-top: 1px dashed #86EFAC;">
          <label class="flex-row text-xs" style="gap: 6px; align-items: center; color: #14532D; cursor: pointer;">
            <input type="checkbox" [(ngModel)]="rentalRaiseUnforeseenClaim" />
            <span>Also raise as Unforeseen Extra Claim to Owner (e.g. rock breaking / dewatering)</span>
          </label>
          <button
            type="button"
            class="bz-btn bz-btn-navy bz-btn-sm"
            [disabled]="!rentalDesc.trim() || rentalDays <= 0 || rentalDailyRateLkr <= 0"
            (click)="recordMachineryRental()"
          >
            <app-bz-icon name="plus" [size]="13" />
            Log Machinery Rental in Stage Ledger
          </button>
        </div>
      </div>

      <!-- Panel B: Gate-Received Material Deliveries Awaiting Supplier Payment -->
      <div class="bz-card mb-4" style="padding: 18px; border-left: 5px solid #F59E0B;">
        <div class="flex-between flex-wrap mb-3" style="gap: 10px; border-bottom: 1px solid var(--bz-border); padding-bottom: 10px;">
          <div>
            <div class="flex-row" style="gap: 8px; align-items: center;">
              <app-bz-icon name="truck" [size]="16" style="color: #D97706;" />
              <h3 class="bz-card-title" style="margin: 0; color: #92400E;">
                Gate-Received Material Deliveries Awaiting Supplier Payment ({{ pendingPaymentReceipts().length }})
              </h3>
            </div>
            <p class="bz-card-subtitle" style="margin-top: 3px;">
              Supervisor-verified gate deliveries ready for commercial supplier payout and automatic Work Stage allocation.
            </p>
          </div>
          <span class="fin-pill-badge" style="background: #FEF3C7; color: #92400E;">Supervisor Photo Verified</span>
        </div>

        <div style="display: flex; flex-direction: column; gap: 10px;">
          @for (rcp of pendingPaymentReceipts(); track rcp.id) {
            <div class="fin-disburse-card">
              <div class="flex-between flex-wrap" style="gap: 12px; align-items: flex-start;">
                <div class="flex-row" style="gap: 12px; align-items: center;">
                  @if (rcp.photoUrl) {
                    <img
                      [src]="rcp.photoUrl"
                      style="width: 60px; height: 46px; object-fit: cover; border-radius: 6px; border: 1px solid var(--bz-border);"
                      alt="Gate Delivery Photo"
                    />
                  }
                  <div>
                    <div class="flex-row flex-wrap" style="gap: 6px; align-items: center;">
                      <strong style="color: var(--bz-navy); font-size: 14px;">{{ rcp.materialName }}</strong>
                      <span class="bz-badge bz-badge--success" style="font-size: 10px;">DN: {{ rcp.deliveryNoteNo }}</span>
                      <span class="bz-badge" style="font-size: 10px; background: #F1F5F9; color: #475569;">{{ rcp.poNumber }}</span>
                    </div>
                    <div class="text-xs text-muted mt-1">
                      Accepted Qty: <strong>{{ rcp.acceptedQty }}</strong> &middot; Received: {{ formatDt(rcp.receivedDate) }} &middot;
                      Supervisor: <strong>{{ rcp.attestedByName }}</strong>
                    </div>
                  </div>
                </div>

                <div class="flex-row" style="gap: 8px; align-items: center;">
                  <div style="text-align: right;">
                    <div class="text-xs text-muted">Invoice Amount</div>
                    <div class="bz-money font-bold" style="color: var(--bz-orange); font-size: 15px;">
                      {{ formatMoney(getPoAmount(rcp.poId)) }}
                    </div>
                  </div>
                  <button
                    type="button"
                    class="bz-btn bz-btn-primary bz-btn-sm"
                    (click)="openDisburseModal(rcp)"
                  >
                    Disburse Payment
                  </button>
                </div>
              </div>

              @if (activeDisburseReceiptId() === rcp.id) {
                <div class="mt-3 pt-3" style="border-top: 1px dashed #CBD5E1; background: #FFFBEB; padding: 12px; border-radius: 8px;">
                  <div style="font-size: 12.5px; font-weight: 700; color: #92400E; margin-bottom: 8px;">
                    Disburse Supplier Payment for {{ rcp.materialName }} (Delivery Note: {{ rcp.deliveryNoteNo }})
                  </div>
                  <div class="bz-grid bz-grid-3 mb-2">
                    <div class="bz-field">
                      <label class="bz-label">Payment Amount (LKR) <span class="req">*</span></label>
                      <input type="number" class="bz-input" [(ngModel)]="disburseAmount" />
                    </div>
                    <div class="bz-field">
                      <label class="bz-label">Payment Method</label>
                      <select class="bz-select" [(ngModel)]="disburseMethod">
                        <option value="Cheque">Bank Cheque</option>
                        <option value="BankTransfer">Online Bank Transfer</option>
                        <option value="Cash">Cash Voucher</option>
                      </select>
                    </div>
                    <div class="bz-field">
                      <label class="bz-label">Reference # <span class="req">*</span></label>
                      <input class="bz-input" [(ngModel)]="disburseRef" placeholder="e.g. CHK-2026-904" />
                    </div>
                  </div>
                  <div class="flex-row" style="gap: 8px;">
                    <button
                      type="button"
                      class="bz-btn bz-btn-primary bz-btn-sm"
                      [disabled]="disburseAmount <= 0 || !disburseRef.trim()"
                      (click)="confirmDisbursePayment(rcp)"
                    >
                      Confirm &amp; Record in Stage Finance Ledger
                    </button>
                    <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="activeDisburseReceiptId.set(null)">
                      Cancel
                    </button>
                  </div>
                </div>
              }
            </div>
          }
          @if (pendingPaymentReceipts().length === 0) {
            <div class="text-xs text-muted text-center p-3" style="background: #FFFDF5; border-radius: 8px; border: 1px dashed #FDE68A;">
              All gate-received material deliveries have been reconciled and paid in Finance.
            </div>
          }
        </div>
      </div>

      <!-- Panel C: Filtered Direct Outflow Ledger + Manual Site Expense Logger -->
      <div class="bz-card" style="padding: 18px;">
        <div class="flex-between flex-wrap mb-3" style="gap: 10px;">
          <div>
            <h3 class="bz-card-title" style="margin: 0;">Disbursed Expense Ledger (All Site Outflows)</h3>
            <p class="bz-card-subtitle" style="margin-top: 3px;">
              Filter expenditures by category across Materials, Crew Payroll, Equipment Hires &amp; Overheads.
            </p>
          </div>
          <div class="flex-row flex-wrap" style="gap: 6px;">
            <button
              type="button"
              class="bz-btn bz-btn-sm"
              [class.bz-btn-navy]="expenseFilter() === 'ALL'"
              [class.bz-btn-secondary]="expenseFilter() !== 'ALL'"
              (click)="expenseFilter.set('ALL')"
            >
              All ({{ projectExpenses().length }})
            </button>
            <button
              type="button"
              class="bz-btn bz-btn-sm"
              [class.bz-btn-navy]="expenseFilter() === 'Materials'"
              [class.bz-btn-secondary]="expenseFilter() !== 'Materials'"
              (click)="expenseFilter.set('Materials')"
            >
              Materials
            </button>
            <button
              type="button"
              class="bz-btn bz-btn-sm"
              [class.bz-btn-navy]="expenseFilter() === 'Labor'"
              [class.bz-btn-secondary]="expenseFilter() !== 'Labor'"
              (click)="expenseFilter.set('Labor')"
            >
              Salaries
            </button>
            <button
              type="button"
              class="bz-btn bz-btn-sm"
              [class.bz-btn-navy]="expenseFilter() === 'Equipment'"
              [class.bz-btn-secondary]="expenseFilter() !== 'Equipment'"
              (click)="expenseFilter.set('Equipment')"
            >
              Machinery
            </button>
            <button
              type="button"
              class="bz-btn bz-btn-sm"
              [class.bz-btn-navy]="expenseFilter() === 'Overhead'"
              [class.bz-btn-secondary]="expenseFilter() !== 'Overhead'"
              (click)="expenseFilter.set('Overhead')"
            >
              Overhead
            </button>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 8px; max-height: 400px; overflow-y: auto;" class="mb-4">
          @for (exp of filteredExpenses(); track exp.id) {
            <div class="bz-card-compact" style="border-radius: 8px; padding: 10px 12px;">
              <div class="flex-between flex-wrap" style="gap: 8px;">
                <div class="flex-row flex-wrap" style="gap: 6px; align-items: center;">
                  @if (exp.category === 'Materials' || exp.category === 'VendorInvoice') {
                    <span class="bz-badge bz-badge--primary" style="font-size: 10px;">Materials</span>
                  } @else if (exp.category === 'Labor') {
                    <span class="bz-badge bz-badge--orange" style="font-size: 10px;">Workforce Salary</span>
                  } @else if (exp.category === 'Equipment') {
                    <span class="bz-badge bz-badge--success" style="font-size: 10px;">Machinery Hire</span>
                  } @else {
                    <span class="bz-badge" style="font-size: 10px; background: #F1F5F9; color: #475569;">{{ exp.category }}</span>
                  }
                  <span class="fin-pill-badge" style="background: #EFF6FF; color: #1D4ED8;">
                    {{ getMilestoneTitle(exp.milestoneId) }}
                  </span>
                  <strong style="font-size: 13px; color: var(--bz-navy);">{{ exp.description }}</strong>
                </div>
                <div class="bz-money font-bold" style="color: var(--bz-navy);">{{ formatMoney(exp.amountLkr) }}</div>
              </div>
              <div class="flex-between flex-wrap text-xs text-muted mt-1" style="gap: 8px;">
                <span>
                  Ref: <strong>{{ exp.paymentRef || 'N/A' }}</strong> &middot; {{ exp.date }}
                  @if (exp.equipmentVendor) {
                    &middot; Vendor: <strong>{{ exp.equipmentVendor }}</strong>
                    @if (exp.rentalDays && exp.dailyRateLkr) {
                      ({{ exp.rentalDays }}d &times; {{ formatMoney(exp.dailyRateLkr) }}/d)
                    }
                  }
                </span>
                <span style="color: #166534; font-weight: 600;">&#10003; Disbursed</span>
              </div>
            </div>
          }
          @if (filteredExpenses().length === 0) {
            <div class="text-xs text-muted text-center p-4">No expenditures match this category filter yet.</div>
          }
        </div>

        <!-- Quick Manual Disbursement Logger -->
        <div class="bz-card-compact" style="background: var(--bz-surface-muted);">
          <div class="text-xs font-bold mb-2">Log Other Direct Site Expense (Utilities / Transport / Overhead / Cash)</div>
          <div class="bz-grid bz-grid-4" style="gap: 8px;">
            <select class="bz-select" [(ngModel)]="expCategory">
              <option value="Overhead">Site Overhead</option>
              <option value="Materials">Materials &amp; Hardware</option>
              <option value="Labor">Workforce Salary / Bonus</option>
              <option value="Equipment">Equipment Hire</option>
            </select>
            <select class="bz-select" [(ngModel)]="expStageId">
              @for (ms of milestones(); track ms.id) {
                <option [value]="ms.id">{{ ms.title }}</option>
              }
            </select>
            <input class="bz-input" [(ngModel)]="expDesc" placeholder="Description (e.g. Site water & power)" />
            <input type="number" class="bz-input" [(ngModel)]="expAmt" placeholder="LKR Amount" />
          </div>
          <button type="button" class="bz-btn bz-btn-navy bz-btn-sm mt-2" (click)="addExpense()">
            Record Manual Disbursement
          </button>
        </div>
      </div>
    }
  `,
})
export class FinanceClaimsTabComponent {
  readonly projectId = input.required<string>();
  readonly store = inject(BuildZyncStoreService);
  readonly gov = inject(MockCommercialGovernanceService);
  readonly formatMoney = formatLkr;
  readonly formatDt = formatDateShort;
  readonly Math = Math;

  readonly activeSection = signal<FinanceSubTab>('stages');
  readonly expenseFilter = signal<ExpenseFilterCategory>('ALL');
  readonly showCustomClaimForm = signal(false);

  readonly claimError = signal('');
  readonly payError = signal('');
  readonly poolError = signal('');
  readonly actionFeedback = signal('');
  readonly activeDisburseReceiptId = signal<string | null>(null);

  readonly selectedAttendanceIds = signal<string[]>([]);
  readonly verifyAmounts = signal<Record<string, number>>({});
  readonly verifyNotes = signal<Record<string, string>>({});

  claimMsId = '';
  plannedBaseLkr = 3200000;
  variationExtraLkr = 0;
  unforeseenExtraLkr = 0;
  extraReason = '';

  salaryDrawStageId = '';
  salaryDrawNote = 'Site Crew Progress Payroll Draw';
  crewPayRef = 'PAYROLL-WK46';

  disburseAmount = 0;
  disburseMethod = 'Cheque';
  disburseRef = 'CHK-2026-904';

  rentalDesc = '';
  rentalVendor = '';
  rentalStageId = '';
  rentalDays = 2;
  rentalDailyRateLkr = 35000;
  rentalPaymentRef = 'HIRE-2026-01';
  rentalRaiseUnforeseenClaim = false;

  expCategory: ContractorExpense['category'] = 'Overhead';
  expStageId = '';
  expDesc = '';
  expAmt = 85000;

  readonly project = computed(() => this.store.state().projects.find((p) => p.id === this.projectId()));
  readonly milestones = computed(() => this.store.state().milestones.filter((m) => m.projectId === this.projectId()));
  readonly claims = computed(() => this.store.state().claims.filter((c) => c.projectId === this.projectId()));
  readonly payments = computed(() => this.store.state().payments.filter((p) => p.projectId === this.projectId()));
  readonly decisions = computed(() => this.store.state().ownerDecisions.filter((d) => d.projectId === this.projectId()));
  readonly variations = computed(() => this.store.state().variations.filter((v) => v.projectId === this.projectId()));
  readonly purchaseOrders = computed(() => this.store.state().purchaseOrders.filter((p) => p.projectId === this.projectId()));
  readonly receipts = computed(() => this.store.state().materialReceipts.filter((r) => r.projectId === this.projectId()));
  readonly projectExpenses = computed(() => this.store.state().expenses.filter((e) => e.projectId === this.projectId()));
  readonly projectAttendance = computed(() => this.store.state().attendance.filter((a) => a.projectId === this.projectId()));
  readonly projectWorkforce = computed(() => this.store.state().workforce.filter((w) => w.projectId === this.projectId()));

  readonly workerRateMap = computed(() => {
    const map = new Map<string, number>();
    for (const w of this.projectWorkforce()) {
      map.set(w.id, w.dailyRateLkr);
    }
    return map;
  });

  readonly defaultActiveStageId = computed(() => {
    const list = this.milestones();
    return (
      list.find((m) => m.status === 'InProgress' || m.status === 'Reported')?.id ||
      list[0]?.id ||
      ''
    );
  });

  readonly quotationBaselineTotal = computed(() => this.project()?.originalContractLkr ?? 14100000);

  readonly ownerDecisionAddons = computed(() => {
    const finishUpgrades = this.decisions()
      .filter((d) => d.isDecided)
      .reduce((sum, d) => {
        const chosen = d.options.find((o) => o.id === d.selectedOptionId);
        return sum + (chosen?.costImpactLkr || 0);
      }, 0);
    const approvedVars = this.variations()
      .filter((v) => v.status === 'Approved')
      .reduce((sum, v) => sum + (v.assessedCostImpactLkr || 0), 0);
    return finishUpgrades + approvedVars;
  });

  readonly revisedContractValue = computed(() => this.quotationBaselineTotal() + this.ownerDecisionAddons());

  readonly totalVerifiedReceived = computed(() =>
    this.payments()
      .filter((p) => p.contractorAcknowledged)
      .reduce((sum, p) => sum + (p.amountAcknowledgedLkr ?? p.amountSentLkr), 0),
  );

  readonly inTransitPayments = computed(() => this.payments().filter((p) => !p.contractorAcknowledged));
  readonly inTransitVerificationCount = computed(() => this.inTransitPayments().length);
  readonly totalInTransitPayments = computed(() =>
    this.inTransitPayments().reduce((sum, p) => sum + p.amountSentLkr, 0),
  );
  readonly balanceReceivable = computed(() =>
    Math.max(0, this.revisedContractValue() - this.totalVerifiedReceived()),
  );
  readonly collectionProgressPct = computed(() =>
    this.revisedContractValue() > 0
      ? Math.round((this.totalVerifiedReceived() / this.revisedContractValue()) * 100)
      : 0,
  );

  readonly pendingSalaryPool = computed(() =>
    this.projectAttendance().filter(
      (a) =>
        (a.status === 'Present' || a.status === 'HalfDay') &&
        (a.salaryClaimStatus ?? 'PendingPool') === 'PendingPool' &&
        !a.paidToCrew,
    ),
  );

  readonly selectedPoolRecords = computed(() => {
    const picked = new Set(this.selectedAttendanceIds());
    return this.pendingSalaryPool().filter((a) => picked.has(a.id));
  });

  readonly selectedPoolWageTotal = computed(() =>
    this.selectedPoolRecords().reduce((sum, r) => sum + this.getAttendanceWage(r), 0),
  );

  // Sum of unpaid crew attendance across the project (already accrued as project liability; avoids double count after markCrewSalariesPaid)
  readonly totalAccruedSalaryPool = computed(() =>
    this.projectAttendance()
      .filter((a) => !a.paidToCrew && (a.status === 'Present' || a.status === 'HalfDay'))
      .reduce((sum, a) => sum + this.getAttendanceWage(a), 0),
  );

  readonly totalActualSpent = computed(() =>
    this.projectExpenses().reduce((sum, e) => sum + e.amountLkr, 0),
  );

  readonly totalUnpaidCommittedPo = computed(() =>
    this.purchaseOrders()
      .filter((p) => p.paymentStatus !== 'PaidDisbursed' && p.status !== 'Closed')
      .reduce((sum, p) => sum + p.totalPoLkr, 0),
  );

  readonly totalCommittedPo = computed(() => this.totalUnpaidCommittedPo());

  readonly totalActualAndAccruedCost = computed(
    () => this.totalActualSpent() + this.totalAccruedSalaryPool() + this.totalUnpaidCommittedPo(),
  );

  readonly overallBurnPct = computed(() =>
    this.quotationBaselineTotal() > 0
      ? Math.round((this.totalActualAndAccruedCost() / this.quotationBaselineTotal()) * 100)
      : 0,
  );

  readonly projectedNetMargin = computed(
    () => this.revisedContractValue() - this.totalActualAndAccruedCost(),
  );

  readonly projectedMarginPct = computed(() =>
    this.revisedContractValue() > 0
      ? Math.round((this.projectedNetMargin() / this.revisedContractValue()) * 100)
      : 0,
  );

  readonly totalEquipmentCost = computed(() =>
    this.projectExpenses()
      .filter((e) => e.category === 'Equipment')
      .reduce((sum, e) => sum + e.amountLkr, 0),
  );

  readonly pendingPaymentReceipts = computed(() =>
    this.receipts().filter((r) => !r.isPaymentDisbursed),
  );

  readonly pendingClaimsAndPoolCount = computed(
    () =>
      this.pendingSalaryPool().length +
      this.claims().filter((c) => c.status !== 'PaidAcknowledged' && c.status !== 'Rejected').length,
  );

  readonly stageSummaries = computed<StageCostSummary[]>(() => {
    const msList = this.milestones();
    const baseTotal = this.quotationBaselineTotal();
    const expenses = this.projectExpenses();
    const pos = this.purchaseOrders();
    const attendance = this.projectAttendance();
    const claims = this.claims();
    const payments = this.payments();

    return msList.map((ms) => {
      const agreedPriceLkr = ms.budgetLkr ?? Math.round(baseTotal * (ms.weightPct / 100));
      const msExpenses = expenses.filter((e) => e.milestoneId === ms.id);

      const materialsDisbursedLkr = msExpenses
        .filter((e) => e.category === 'Materials' || e.category === 'VendorInvoice')
        .reduce((s, e) => s + e.amountLkr, 0);

      const materialsCommittedPoLkr = pos
        .filter(
          (po) =>
            po.paymentStatus !== 'PaidDisbursed' &&
            po.status !== 'Closed' &&
            this.resolvePoMilestoneId(po) === ms.id,
        )
        .reduce((s, po) => s + po.totalPoLkr, 0);

      const materialsTotalLkr = materialsDisbursedLkr + materialsCommittedPoLkr;

      const salariesPaidLkr = msExpenses
        .filter((e) => e.category === 'Labor')
        .reduce((s, e) => s + e.amountLkr, 0);

      const salariesAccruedLkr = attendance
        .filter(
          (a) =>
            a.milestoneId === ms.id &&
            !a.paidToCrew &&
            (a.status === 'Present' || a.status === 'HalfDay'),
        )
        .reduce((s, a) => s + this.getAttendanceWage(a), 0);

      const salariesTotalLkr = salariesPaidLkr + salariesAccruedLkr;

      const machineryLkr = msExpenses
        .filter((e) => e.category === 'Equipment')
        .reduce((s, e) => s + e.amountLkr, 0);

      const overheadLkr = msExpenses
        .filter((e) => e.category === 'Overhead')
        .reduce((s, e) => s + e.amountLkr, 0);

      const totalCostLkr = materialsTotalLkr + salariesTotalLkr + machineryLkr + overheadLkr;
      const burnPct = agreedPriceLkr > 0 ? Math.round((totalCostLkr / agreedPriceLkr) * 100) : 0;
      const remainingBudgetLkr = agreedPriceLkr - totalCostLkr;
      const healthTone: StageCostSummary['healthTone'] =
        burnPct > 100 ? 'overrun' : burnPct >= 80 ? 'warning' : 'healthy';

      const msClaimIds = new Set(claims.filter((c) => c.milestoneId === ms.id).map((c) => c.id));
      const ownerVerifiedReceivedLkr = payments
        .filter((p) => p.contractorAcknowledged && msClaimIds.has(p.claimId))
        .reduce((s, p) => s + (p.amountAcknowledgedLkr ?? p.amountSentLkr), 0);

      const ownerClaimedInFlightLkr = claims
        .filter(
          (c) =>
            c.milestoneId === ms.id &&
            (c.status === 'Submitted' || c.status === 'Approved' || c.status === 'PaidSent'),
        )
        .reduce((s, c) => s + c.claimAmountLkr, 0);

      return {
        milestone: ms,
        agreedPriceLkr,
        materialsDisbursedLkr,
        materialsCommittedPoLkr,
        materialsTotalLkr,
        salariesPaidLkr,
        salariesAccruedLkr,
        salariesTotalLkr,
        machineryLkr,
        overheadLkr,
        totalCostLkr,
        burnPct,
        remainingBudgetLkr,
        ownerVerifiedReceivedLkr,
        ownerClaimedInFlightLkr,
        healthTone,
      };
    });
  });

  readonly unassignedCostTotal = computed(() => {
    const validStageIds = new Set(this.milestones().map((m) => m.id));
    const unlinkedExpenses = this.projectExpenses()
      .filter((e) => !e.milestoneId || !validStageIds.has(e.milestoneId))
      .reduce((s, e) => s + e.amountLkr, 0);
    const unlinkedPos = this.purchaseOrders()
      .filter((po) => {
        if (po.paymentStatus === 'PaidDisbursed' || po.status === 'Closed') return false;
        const msId = this.resolvePoMilestoneId(po);
        return !msId || !validStageIds.has(msId);
      })
      .reduce((s, po) => s + po.totalPoLkr, 0);
    const unlinkedAttendance = this.projectAttendance()
      .filter(
        (a) =>
          !a.paidToCrew &&
          (a.status === 'Present' || a.status === 'HalfDay') &&
          (!a.milestoneId || !validStageIds.has(a.milestoneId)),
      )
      .reduce((s, a) => s + this.getAttendanceWage(a), 0);
    return unlinkedExpenses + unlinkedPos + unlinkedAttendance;
  });

  readonly decidedOwnerUpgrades = computed(() =>
    this.decisions()
      .filter((d) => d.isDecided)
      .map((d) => {
        const chosen = d.options.find((o) => o.id === d.selectedOptionId);
        return {
          id: d.id,
          title: d.title,
          selectedLabel: chosen?.name || d.selectedOptionId || 'Confirmed',
          costImpactLkr: chosen?.costImpactLkr || 0,
          claimStatus: d.claimStatus,
        };
      })
      .filter((item) => item.costImpactLkr !== 0),
  );

  readonly approvedVariations = computed(() =>
    this.variations().filter((v) => v.status === 'Approved'),
  );

  readonly enrichedPayments = computed<EnrichedPaymentRow[]>(() => {
    const claimsMap = new Map(this.claims().map((c) => [c.id, c]));
    const rows = this.payments().map((payment) => {
      const claim = claimsMap.get(payment.claimId);
      const categoryLabel = this.formatClaimCategory(claim?.claimCategory);
      const purposeTitle =
        claim?.supportingEvidenceTitle || claim?.milestoneTitle || `Payment Ref ${payment.referenceNumber}`;
      const stageTitle = claim?.milestoneTitle || 'Project Stage';
      return { payment, claim, categoryLabel, purposeTitle, stageTitle };
    });
    return rows.sort((a, b) => b.payment.dateSent.localeCompare(a.payment.dateSent));
  });

  readonly filteredExpenses = computed(() => {
    const cat = this.expenseFilter();
    const list = this.projectExpenses();
    const filtered =
      cat === 'ALL'
        ? list
        : cat === 'Materials'
          ? list.filter((e) => e.category === 'Materials' || e.category === 'VendorInvoice')
          : list.filter((e) => e.category === cat);
    return [...filtered].sort((a, b) => b.date.localeCompare(a.date));
  });

  getAttendanceWage(rec: AttendanceRecord): number {
    if (rec.status === 'Absent') return 0;
    const rate = this.workerRateMap().get(rec.workerId) ?? 0;
    return rec.status === 'HalfDay' ? Math.round(rate * 0.5) : rate;
  }

  getMilestoneTitle(msId?: string | null): string {
    if (!msId) return 'General / Unassigned';
    return this.milestones().find((m) => m.id === msId)?.title || 'General Stage';
  }

  formatClaimCategory(cat?: MilestoneClaim['claimCategory']): string {
    switch (cat) {
      case 'LabourDraw':
        return 'Labour Draw';
      case 'MaterialAdvance':
        return 'Material Advance';
      case 'MachineryExtra':
        return 'Machinery Extra';
      default:
        return 'Milestone Claim';
    }
  }

  resolvePoMilestoneId(po: ExternalPurchaseOrder): string | null {
    const req = this.store.state().materialRequests.find((m) => m.id === po.materialRequestId);
    if (!req) return null;
    const task = this.store.state().tasks.find((t) => t.id === req.taskId);
    return task?.milestoneId || null;
  }

  getPaymentForClaim(claimId: string): ExternalPaymentRecord | undefined {
    return this.payments().find((p) => p.claimId === claimId);
  }

  getVerifyAmount(pay: ExternalPaymentRecord): number {
    const custom = this.verifyAmounts()[pay.id];
    return custom !== undefined ? custom : pay.amountSentLkr;
  }

  setVerifyAmount(payId: string, val: number): void {
    this.verifyAmounts.update((m) => ({ ...m, [payId]: Number(val) || 0 }));
  }

  getVerifyNote(payId: string): string {
    return this.verifyNotes()[payId] || '';
  }

  setVerifyNote(payId: string, note: string): void {
    this.verifyNotes.update((m) => ({ ...m, [payId]: note }));
  }

  acknowledgePayment(pay: ExternalPaymentRecord): void {
    this.payError.set('');
    const amt = this.getVerifyAmount(pay);
    const note = this.getVerifyNote(pay.id).trim();
    const res = this.gov.acknowledgeExternalPayment(pay.id, amt, note || undefined);
    if (!res.ok) {
      this.payError.set(res.error || 'Could not verify payment.');
      return;
    }
    this.actionFeedback.set(
      amt === pay.amountSentLkr
        ? `Verified receipt of ${this.formatMoney(amt)} (Ref: ${pay.referenceNumber}). Stage cashflow & history updated.`
        : `Recorded short-pay / discrepancy for Ref: ${pay.referenceNumber} (${this.formatMoney(amt)} vs ${this.formatMoney(pay.amountSentLkr)}).`,
    );
  }

  isAttendanceSelected(id: string): boolean {
    return this.selectedAttendanceIds().includes(id);
  }

  toggleAttendanceSelection(id: string): void {
    this.selectedAttendanceIds.update((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
    );
  }

  selectAllPool(): void {
    this.selectedAttendanceIds.set(this.pendingSalaryPool().map((a) => a.id));
  }

  reassignSelectedStage(): void {
    this.poolError.set('');
    const targetStageId = this.salaryDrawStageId || this.defaultActiveStageId();
    const ids = this.selectedAttendanceIds();
    if (!targetStageId || ids.length === 0) return;
    const res = this.gov.reassignAttendanceStage(ids, targetStageId);
    if (!res.ok) {
      this.poolError.set(res.error || 'Failed to reassign stage.');
      return;
    }
    this.actionFeedback.set(
      `Reassigned ${ids.length} attendance record(s) to stage "${this.getMilestoneTitle(targetStageId)}".`,
    );
  }

  requestOwnerSalaryDraw(): void {
    this.poolError.set('');
    const targetStageId = this.salaryDrawStageId || this.defaultActiveStageId();
    const recs = this.selectedPoolRecords();
    const total = this.selectedPoolWageTotal();
    if (!targetStageId || recs.length === 0 || total <= 0) {
      this.poolError.set('Select at least one worked shift with a valid daily wage and target Work Stage.');
      return;
    }
    const res = this.gov.submitSalaryDrawClaim({
      projectId: this.projectId(),
      milestoneId: targetStageId,
      attendanceIds: recs.map((r) => r.id),
      totalAmountLkr: total,
      note: this.salaryDrawNote.trim() || undefined,
    });
    if (!res.ok) {
      this.poolError.set(res.error || 'Could not submit Labour Advance Draw.');
      return;
    }
    this.selectedAttendanceIds.set([]);
    this.actionFeedback.set(
      `Submitted Labour Advance Draw (${this.formatMoney(total)}) against "${this.getMilestoneTitle(targetStageId)}" budget.`,
    );
  }

  payCrewOutOfPocket(): void {
    this.poolError.set('');
    const targetStageId = this.salaryDrawStageId || this.defaultActiveStageId();
    const recs = this.selectedPoolRecords();
    const total = this.selectedPoolWageTotal();
    if (!targetStageId || recs.length === 0 || total <= 0) {
      this.poolError.set('Select worked shift(s) to pay crew internally.');
      return;
    }
    const ref = this.crewPayRef.trim() || `PAY-${Math.floor(1000 + Math.random() * 9000)}`;
    const res = this.gov.markCrewSalariesPaid(
      this.projectId(),
      targetStageId,
      recs.map((r) => r.id),
      total,
      ref,
    );
    if (!res.ok) {
      this.poolError.set(res.error || 'Failed to record internal crew wage payout.');
      return;
    }
    this.selectedAttendanceIds.set([]);
    this.actionFeedback.set(
      `Marked ${recs.length} shift(s) paid to crew (${this.formatMoney(total)}) and logged in Stage Ledger (Ref: ${ref}).`,
    );
  }

  getPoAmount(poId: string): number {
    const po = this.purchaseOrders().find((p) => p.id === poId);
    return po?.totalPoLkr || 0;
  }

  openDisburseModal(rcp: MaterialReceipt): void {
    this.activeDisburseReceiptId.set(rcp.id);
    const amt = this.getPoAmount(rcp.poId);
    this.disburseAmount = amt > 0 ? amt : 180000;
    this.disburseRef = `CHK-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  confirmDisbursePayment(rcp: MaterialReceipt): void {
    const res = this.gov.disbursePaymentForGateReceipt({
      projectId: this.projectId(),
      receiptId: rcp.id,
      amountLkr: this.disburseAmount,
      paymentMethod: this.disburseMethod,
      referenceNumber: this.disburseRef,
    });
    this.activeDisburseReceiptId.set(null);
    if (res.ok) {
      this.actionFeedback.set(
        `Disbursed ${this.formatMoney(this.disburseAmount)} for ${rcp.materialName} and allocated to its Work Stage.`,
      );
    }
  }

  recordMachineryRental(): void {
    const targetStageId = this.rentalStageId || this.defaultActiveStageId();
    const days = Math.max(1, Number(this.rentalDays) || 1);
    const rate = Math.max(0, Number(this.rentalDailyRateLkr) || 0);
    const total = days * rate;
    if (!this.rentalDesc.trim() || total <= 0) return;

    const vendor = this.rentalVendor.trim() || 'External Plant Supplier';
    const ref = this.rentalPaymentRef.trim() || `HIRE-${Math.floor(1000 + Math.random() * 9000)}`;

    const expRes = this.gov.addManualExpense({
      projectId: this.projectId(),
      milestoneId: targetStageId || null,
      category: 'Equipment',
      description: this.rentalDesc.trim(),
      poId: null,
      vendorInvoiceNo: null,
      equipmentVendor: vendor,
      rentalDays: days,
      dailyRateLkr: rate,
      amountLkr: total,
      paidStatus: 'PaidExternal',
      paymentRef: ref,
      receiptFileName: 'Plant-Hire-Voucher.pdf',
    });

    if (expRes.ok && this.rentalRaiseUnforeseenClaim && targetStageId) {
      this.gov.submitMilestoneClaim({
        projectId: this.projectId(),
        milestoneId: targetStageId,
        plannedBaseCostLkr: 0,
        variationExtraCostLkr: 0,
        unforeseenExtraCostLkr: total,
        extraCostReason: `External Machinery Rental: ${this.rentalDesc.trim()} (${vendor}, ${days}d × ${this.formatMoney(rate)})`,
        supportingEvidenceTitle: `Plant Hire Invoice ${ref}`,
        evidenceFiles: ['Plant-Hire-Voucher.pdf'],
      });
    }

    if (expRes.ok) {
      this.actionFeedback.set(
        `Logged machinery rental "${this.rentalDesc.trim()}" (${this.formatMoney(total)}) under ${this.getMilestoneTitle(targetStageId)}.`,
      );
      this.rentalDesc = '';
      this.rentalVendor = '';
      this.rentalRaiseUnforeseenClaim = false;
    }
  }

  submitClaim(): void {
    this.claimError.set('');
    const msId = this.claimMsId || this.defaultActiveStageId();
    const res = this.gov.submitMilestoneClaim({
      projectId: this.projectId(),
      milestoneId: msId,
      plannedBaseCostLkr: this.plannedBaseLkr,
      variationExtraCostLkr: this.variationExtraLkr,
      unforeseenExtraCostLkr: this.unforeseenExtraLkr,
      extraCostReason: this.extraReason,
      supportingEvidenceTitle: 'Milestone Measurement & Quality Sign-Off',
      evidenceFiles: ['Engineer-SignOff.pdf'],
    });
    if (!res.ok) {
      this.claimError.set(res.error || 'Failed to submit claim.');
    } else {
      this.showCustomClaimForm.set(false);
      this.actionFeedback.set(
        `Submitted claim for ${this.formatMoney(this.plannedBaseLkr + this.variationExtraLkr + this.unforeseenExtraLkr)} to Project Owner.`,
      );
    }
  }

  addExpense(): void {
    const stageId = this.expStageId || this.defaultActiveStageId();
    const res = this.gov.addManualExpense({
      projectId: this.projectId(),
      milestoneId: stageId || null,
      category: this.expCategory,
      description: this.expDesc || 'Direct site disbursement',
      poId: null,
      vendorInvoiceNo: null,
      amountLkr: this.expAmt,
      paidStatus: 'PaidExternal',
      paymentRef: `EXP-${Math.floor(1000 + Math.random() * 9000)}`,
      receiptFileName: 'Receipt.pdf',
    });
    if (res.ok) {
      this.actionFeedback.set(
        `Recorded ${this.expCategory} expense (${this.formatMoney(this.expAmt)}) under ${this.getMilestoneTitle(stageId)}.`,
      );
      this.expDesc = '';
    }
  }
}

@Component({
  selector: 'app-documents-drawings-tab',
  standalone: true,
  imports: [FormsModule, BzIconComponent, StatusBadgeComponent, DocumentPreviewModalComponent],
  styles: [
    `
      .doc-hub-shell {
        display: grid;
        grid-template-columns: 360px minmax(0, 1fr);
        gap: 16px;
        align-items: start;
      }
      @media (max-width: 980px) {
        .doc-hub-shell {
          grid-template-columns: 1fr;
        }
      }
      .doc-list-item {
        width: 100%;
        text-align: left;
        background: #ffffff;
        border: 1px solid var(--bz-border);
        border-radius: 10px;
        padding: 12px 14px;
        cursor: pointer;
        transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .doc-list-item:hover {
        border-color: #94a3b8;
        background: #f8fafc;
      }
      .doc-list-item--active {
        border-color: var(--bz-navy);
        border-left: 4px solid var(--bz-orange);
        background: #f8fafc;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
      }
      .doc-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
      }
      .doc-rev-card {
        border: 1px solid var(--bz-border);
        border-radius: 10px;
        padding: 12px 14px;
        background: #ffffff;
      }
      .doc-rev-card--active {
        border-left: 4px solid #10b981;
      }
      .doc-rev-card--muted {
        background: #f8fafc;
        opacity: 0.88;
      }
      .doc-comment-bubble {
        padding: 10px 12px;
        border-radius: 8px;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-left: 3px solid var(--bz-orange);
      }
    `,
  ],
  template: `
    <!-- Top Document Control Command Header -->
    <div class="fin-sector-header mb-4">
      <div
        class="flex-between flex-wrap mb-3"
        style="gap: 12px; border-bottom: 1px solid rgba(255,255,255,0.14); padding-bottom: 12px;"
      >
        <div>
          <div class="flex-row" style="gap: 8px; align-items: center;">
            <app-bz-icon name="file" [size]="20" style="color: var(--bz-orange);" />
            <h3 style="margin: 0; font-size: 17px; font-weight: 700; color: #FFFFFF;">
              Drawings, Revisions &amp; Document Control
            </h3>
          </div>
          <p style="margin: 4px 0 0; font-size: 12px; color: #CBD5E1;">
            Controlled blueprint register with technical review checks, Owner publishing, superseded version tracking &amp; revision notes.
          </p>
        </div>
        @if (!isSupervisor()) {
          <button
            type="button"
            class="bz-btn bz-btn-primary bz-btn-sm"
            (click)="openNewDocumentForm()"
          >
            <app-bz-icon [name]="showUploadPanel() && !uploadTargetDocId() ? 'x' : 'plus'" [size]="14" />
            {{ showUploadPanel() && !uploadTargetDocId() ? 'Close Upload Form' : 'Upload New Document' }}
          </button>
        }
      </div>

      <!-- 4 KPI Metrics -->
      <div class="bz-grid bz-grid-4" style="gap: 12px;">
        <div class="fin-metric-chip">
          <div class="text-xs" style="color: #94A3B8; margin-bottom: 4px;">CONTROLLED DOC SETS</div>
          <div class="bz-money" style="font-size: 19px; font-weight: 800; color: #FFFFFF;">{{ docs().length }}</div>
          <div class="text-xs" style="color: #CBD5E1; margin-top: 4px; font-size: 11px;">
            {{ totalRevisionsCount() }} total version file(s)
          </div>
        </div>
        <div class="fin-metric-chip" style="background: rgba(16, 185, 129, 0.12); border-color: rgba(16, 185, 129, 0.3);">
          <div class="text-xs" style="color: #A7F3D0; margin-bottom: 4px;">PUBLISHED TO OWNER</div>
          <div class="bz-money" style="font-size: 19px; font-weight: 800; color: #34D399;">{{ publishedDocsCount() }}</div>
          <div class="text-xs" style="color: #A7F3D0; margin-top: 4px; font-size: 11px;">
            Active client-visible sheets
          </div>
        </div>
        <div class="fin-metric-chip" style="background: rgba(245, 158, 11, 0.12); border-color: rgba(245, 158, 11, 0.3);">
          <div class="text-xs" style="color: #FDE68A; margin-bottom: 4px;">INTERNAL / TECH REVIEW</div>
          <div class="bz-money" style="font-size: 19px; font-weight: 800; color: #FCD34D;">{{ internalOnlyCount() }}</div>
          <div class="text-xs" style="color: #FDE68A; margin-top: 4px; font-size: 11px;">
            Awaiting review or release
          </div>
        </div>
        <div class="fin-metric-chip" style="background: rgba(56, 189, 248, 0.12); border-color: rgba(56, 189, 248, 0.3);">
          <div class="text-xs" style="color: #BAE6FD; margin-bottom: 4px;">OWNER SIGN-OFFS</div>
          <div class="bz-money" style="font-size: 19px; font-weight: 800; color: #7DD3FC;">{{ ownerAckCount() }}</div>
          <div class="text-xs" style="color: #BAE6FD; margin-top: 4px; font-size: 11px;">
            Confirmed by Project Owner
          </div>
        </div>
      </div>
    </div>

    @if (docFeedback()) {
      <div class="bz-banner bz-banner--success mb-3 flex-between">
        <span>{{ docFeedback() }}</span>
        <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="docFeedback.set('')">Dismiss</button>
      </div>
    }

    <!-- Collapsible Upload New Document or New Revision Panel -->
    @if (showUploadPanel() && !isSupervisor()) {
      <div class="bz-card mb-4" style="border-left: 4px solid var(--bz-orange); background: #FFFBEB;">
        <div class="flex-between mb-3">
          <div>
            <h4 class="bz-card-title" style="margin: 0;">
              @if (uploadTargetDocId()) {
                Upload Next Revision for "{{ getDocTitleById(uploadTargetDocId()!) }}"
              } @else {
                Upload New Drawing Set or Controlled Document
              }
            </h4>
            <p class="text-xs text-muted" style="margin: 2px 0 0;">
              @if (uploadTargetDocId()) {
                Previous active revision will automatically be marked as Superseded to keep site crews on the latest version.
              } @else {
                Assign the engineering discipline, revision tag, and optional immediate publish to Owner.
              }
            </p>
          </div>
          <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="closeUploadPanel()">Cancel</button>
        </div>

        @if (uploadError()) {
          <div class="bz-banner bz-banner--danger mb-3">{{ uploadError() }}</div>
        }

        <div class="bz-grid bz-grid-4 mb-3" style="gap: 10px;">
          @if (!uploadTargetDocId()) {
            <div class="bz-field" style="margin: 0;">
              <label class="bz-label text-xs">Document / Drawing Title <span class="req">*</span></label>
              <input class="bz-input" [(ngModel)]="docTitle" placeholder="e.g. Ground Floor Electrical Layout" />
            </div>
            <div class="bz-field" style="margin: 0;">
              <label class="bz-label text-xs">Discipline</label>
              <select class="bz-select" [(ngModel)]="docCategory">
                <option value="Architectural">Architectural</option>
                <option value="Structural">Structural</option>
                <option value="MEP">MEP (Electrical / Plumbing)</option>
                <option value="QS / BOQ">QS / BOQ</option>
                <option value="Contracts">Contracts</option>
              </select>
            </div>
          }
          <div class="bz-field" style="margin: 0;">
            <label class="bz-label text-xs">Revision Tag <span class="req">*</span></label>
            <input class="bz-input" [(ngModel)]="docRev" placeholder="e.g. v2.0 or Rev-3.0" />
          </div>
          <div class="bz-field" style="margin: 0;">
            <label class="bz-label text-xs">Upload Document / Drawing File (PDF, CAD, Image) <span class="req">*</span></label>
            <input
              type="file"
              class="bz-input"
              style="padding: 6px 8px;"
              accept=".pdf,.dwg,.dxf,.png,.jpg,.jpeg,.webp"
              (change)="onDocFileSelected($event)"
            />
            @if (docFile) {
              <div class="text-xs mt-1" style="color: var(--bz-navy); font-weight: 600;">
                Selected: {{ docFile }}
              </div>
            }
          </div>
        </div>

        <div class="flex-between flex-wrap" style="gap: 12px;">
          <div class="flex-row flex-wrap" style="gap: 16px;">
            <label class="flex-row text-xs" style="gap: 6px; align-items: center; cursor: pointer;">
              <input type="checkbox" [(ngModel)]="docRequiresAck" />
              <span>Require Owner Sign-Off Acknowledgement</span>
            </label>
            @if (isPm()) {
              <label class="flex-row text-xs" style="gap: 6px; align-items: center; cursor: pointer;">
                <input type="checkbox" [(ngModel)]="docPublishNow" />
                <span>Publish Immediately to Owner App</span>
              </label>
            }
          </div>
          <button type="button" class="bz-btn bz-btn-navy bz-btn-sm" (click)="upload()">
            <app-bz-icon name="upload" [size]="14" />
            {{ uploadTargetDocId() ? 'Save New Revision' : 'Create Document Set' }}
          </button>
        </div>
      </div>
    }

    <!-- Discipline Filter Pills & Search Toolbar -->
    <div class="bz-card mb-4" style="padding: 12px 16px;">
      <div class="flex-between flex-wrap" style="gap: 10px;">
        <div class="flex-row flex-wrap" style="gap: 6px;">
          <button
            type="button"
            class="bz-btn bz-btn-sm"
            [class.bz-btn-navy]="filterCategory() === 'ALL'"
            [class.bz-btn-secondary]="filterCategory() !== 'ALL'"
            (click)="filterCategory.set('ALL')"
          >
            All ({{ docs().length }})
          </button>
          <button
            type="button"
            class="bz-btn bz-btn-sm"
            [class.bz-btn-navy]="filterCategory() === 'Architectural'"
            [class.bz-btn-secondary]="filterCategory() !== 'Architectural'"
            (click)="filterCategory.set('Architectural')"
          >
            Architectural
          </button>
          <button
            type="button"
            class="bz-btn bz-btn-sm"
            [class.bz-btn-navy]="filterCategory() === 'Structural'"
            [class.bz-btn-secondary]="filterCategory() !== 'Structural'"
            (click)="filterCategory.set('Structural')"
          >
            Structural
          </button>
          <button
            type="button"
            class="bz-btn bz-btn-sm"
            [class.bz-btn-navy]="filterCategory() === 'MEP'"
            [class.bz-btn-secondary]="filterCategory() !== 'MEP'"
            (click)="filterCategory.set('MEP')"
          >
            MEP
          </button>
          <button
            type="button"
            class="bz-btn bz-btn-sm"
            [class.bz-btn-navy]="filterCategory() === 'QS / BOQ'"
            [class.bz-btn-secondary]="filterCategory() !== 'QS / BOQ'"
            (click)="filterCategory.set('QS / BOQ')"
          >
            QS / BOQ
          </button>
          <button
            type="button"
            class="bz-btn bz-btn-sm"
            [class.bz-btn-navy]="filterCategory() === 'Contracts'"
            [class.bz-btn-secondary]="filterCategory() !== 'Contracts'"
            (click)="filterCategory.set('Contracts')"
          >
            Contracts &amp; Agreements
          </button>
        </div>
        <div style="min-width: 240px; flex: 0 1 280px;">
          <input
            class="bz-input"
            style="font-size: 12.5px;"
            [ngModel]="searchTerm()"
            (ngModelChange)="searchTerm.set($event)"
            placeholder="Search drawing title or file..."
          />
        </div>
      </div>
    </div>

    <!-- Master-Detail Drawing Workspace -->
    <div class="doc-hub-shell">
      <!-- LEFT PANE: Document Register -->
      <div class="bz-card" style="padding: 14px;">
        <div class="flex-between mb-3">
          <strong style="font-size: 13.5px; color: var(--bz-navy);">
            Document Register ({{ filteredDocs().length }})
          </strong>
          <span class="text-xs text-muted">Click to inspect</span>
        </div>

        <div style="display: flex; flex-direction: column; gap: 8px; max-height: 620px; overflow-y: auto;">
          @for (doc of filteredDocs(); track doc.id) {
            @let latest = doc.revisions[0];
            <button
              type="button"
              class="doc-list-item"
              [class.doc-list-item--active]="selectedDoc()?.id === doc.id"
              (click)="selectDoc(doc.id)"
            >
              <div class="flex-between" style="width: 100%; gap: 6px;">
                <span class="doc-pill" style="background: #EFF6FF; color: #1D4ED8;">{{ doc.category }}</span>
                @if (latest) {
                  <span class="doc-pill" style="background: #F1F5F9; color: #334155;">{{ latest.revision }}</span>
                }
              </div>
              <div style="font-weight: 700; font-size: 13.5px; color: var(--bz-navy); line-height: 1.35;">
                {{ doc.title }}
              </div>
              <div class="flex-between text-xs text-muted" style="width: 100%; gap: 6px;">
                @if (latest?.isWithdrawn) {
                  <span style="color: #DC2626; font-weight: 600;">Withdrawn</span>
                } @else if (latest?.isPublishedToOwner) {
                  <span style="color: #059669; font-weight: 600;">Published to Owner</span>
                } @else {
                  <span style="color: #D97706; font-weight: 600;">Internal Review</span>
                }
                <span>{{ doc.comments.length }} note(s)</span>
              </div>
            </button>
          } @empty {
            <div class="text-xs text-muted text-center p-4">
              No drawings or documents match the current filter.
            </div>
          }
        </div>
      </div>

      <!-- RIGHT PANE: Selected Document Inspector + Revisions + Discussion -->
      @if (selectedDoc(); as doc) {
        <div style="display: flex; flex-direction: column; gap: 16px;">
          <!-- Document Header & Revision Timeline -->
          <div class="bz-card">
            <div class="flex-between flex-wrap mb-3" style="gap: 10px; border-bottom: 1px solid var(--bz-border); padding-bottom: 12px;">
              <div>
                <div class="flex-row flex-wrap" style="gap: 8px; align-items: center;">
                  <span class="doc-pill" style="background: #EFF6FF; color: #1D4ED8;">{{ doc.category }}</span>
                  <h3 class="bz-card-title" style="margin: 0;">{{ doc.title }}</h3>
                </div>
                <div class="text-xs text-muted mt-1">
                  {{ doc.revisions.length }} controlled revision(s) tracked for site &amp; client governance
                </div>
              </div>
              @if (!isSupervisor()) {
                <button
                  type="button"
                  class="bz-btn bz-btn-navy bz-btn-sm"
                  (click)="openNewRevisionForDoc(doc)"
                >
                  <app-bz-icon name="plus" [size]="13" />
                  Upload New Revision
                </button>
              }
            </div>

            <div style="display: flex; flex-direction: column; gap: 10px;">
              @for (rev of doc.revisions; track rev.id) {
                <div
                  class="doc-rev-card"
                  [class.doc-rev-card--active]="!rev.isSuperseded && !rev.isWithdrawn"
                  [class.doc-rev-card--muted]="rev.isSuperseded || rev.isWithdrawn"
                >
                  <div class="flex-between flex-wrap mb-2" style="gap: 8px;">
                    <div>
                      <div class="flex-row flex-wrap" style="gap: 6px; align-items: center;">
                        <strong style="font-size: 14px; color: var(--bz-navy);">{{ rev.revision }}</strong>
                        <span class="text-xs" style="color: #475569;">{{ rev.fileName }}</span>
                      </div>
                      <div class="text-xs text-muted mt-1">
                        Uploaded by <strong>{{ rev.uploadedByName }}</strong> on {{ formatDt(rev.uploadedAt) }}
                      </div>
                    </div>
                    <div class="flex-row flex-wrap" style="gap: 6px;">
                      @if (rev.isWithdrawn) {
                        <app-status-badge status="Withdrawn" />
                      } @else if (rev.isSuperseded) {
                        <app-status-badge status="Expired" label="Superseded" />
                      } @else if (rev.isPublishedToOwner) {
                        <app-status-badge status="Published" label="Published to Owner" />
                      } @else {
                        <app-status-badge status="Draft" label="Internal Review" />
                      }
                    </div>
                  </div>

                  <!-- Technical Review & Owner Sign-Off Strip -->
                  <div
                    class="flex-between flex-wrap text-xs mb-2"
                    style="gap: 8px; padding: 6px 10px; background: #F8FAFC; border-radius: 6px; border: 1px solid #E2E8F0;"
                  >
                    <div>
                      @if (rev.techReviewerName) {
                        <span style="color: #059669; font-weight: 600;">
                          &#10003; Tech Checked: {{ rev.techReviewerName }}
                        </span>
                      } @else {
                        <span style="color: #B45309; font-weight: 600;">Pending Technical Check</span>
                      }
                    </div>
                    @if (rev.requiresAcknowledgement) {
                      <div>
                        @if (rev.isAcknowledgedByOwner) {
                          <span style="color: #059669; font-weight: 600;">&#10003; Owner Signed Off</span>
                        } @else if (rev.isPublishedToOwner && !rev.isSuperseded && !rev.isWithdrawn) {
                          <span style="color: #0284C7; font-weight: 600;">Awaiting Owner Acknowledgement</span>
                        }
                      </div>
                    }
                  </div>

                  <!-- Revision Actions -->
                  <div class="flex-row flex-wrap" style="gap: 8px;">
                    <button
                      type="button"
                      class="bz-btn bz-btn-secondary bz-btn-sm"
                      (click)="previewRevision(doc, rev)"
                    >
                      <app-bz-icon name="eye" [size]="14" /> View &amp; Download
                    </button>
                    @if (!rev.techReviewerName && !isSupervisor() && !rev.isWithdrawn) {
                      <button
                        type="button"
                        class="bz-btn bz-btn-navy bz-btn-sm"
                        (click)="runRevisionAction(doc.id, rev.id, 'TechReview')"
                      >
                        <app-bz-icon name="check" [size]="13" /> Tech Check
                      </button>
                    }
                    @if (isPm() && !rev.isPublishedToOwner && !rev.isWithdrawn && !rev.isSuperseded) {
                      <button
                        type="button"
                        class="bz-btn bz-btn-primary bz-btn-sm"
                        (click)="runRevisionAction(doc.id, rev.id, 'Publish')"
                      >
                        Publish to Owner
                      </button>
                    }
                    @if (isPm() && rev.isPublishedToOwner && !rev.isWithdrawn) {
                      <button
                        type="button"
                        class="bz-btn bz-btn-danger-outline bz-btn-sm"
                        (click)="runRevisionAction(doc.id, rev.id, 'Withdraw')"
                      >
                        Withdraw
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Revision Markup Notes & Clarification Thread -->
          <div class="bz-card">
            <div class="flex-between mb-3">
              <div>
                <h4 class="bz-card-title" style="margin: 0;">Drawing Clarification &amp; Markup Notes</h4>
                <p class="bz-card-subtitle" style="margin-top: 2px;">
                  Revision-linked technical notes shared with Engineers, Site Supervisors &amp; Project Owner.
                </p>
              </div>
              <span class="doc-pill" style="background: #F1F5F9; color: #334155;">
                {{ doc.comments.length }} comment(s)
              </span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px; max-height: 280px; overflow-y: auto;" class="mb-3">
              @for (c of doc.comments; track c.id) {
                <div class="doc-comment-bubble">
                  <div class="flex-between text-xs mb-1">
                    <span>
                      <strong style="color: var(--bz-navy);">{{ c.authorName }}</strong>
                      <span class="text-muted"> ({{ c.authorRole }})</span>
                    </span>
                    <span class="doc-pill" style="background: #FFF7ED; color: #C2410C;">{{ c.revision }}</span>
                  </div>
                  <div class="text-xs" style="color: #334155; line-height: 1.45;">{{ c.text }}</div>
                  <div class="text-xs text-muted mt-1" style="font-size: 10.5px;">{{ formatDtTime(c.timestamp) }}</div>
                </div>
              } @empty {
                <div class="text-xs text-muted text-center p-3" style="background: var(--bz-surface-muted); border-radius: 8px;">
                  No revision notes recorded yet for "{{ doc.title }}". Add one below.
                </div>
              }
            </div>

            <div class="flex-row flex-wrap" style="gap: 8px;">
              <select class="bz-select" style="width: 120px;" [(ngModel)]="commentRevision">
                @for (rev of doc.revisions; track rev.id) {
                  <option [value]="rev.revision">{{ rev.revision }}</option>
                }
              </select>
              <input
                class="bz-input"
                style="flex: 1; min-width: 200px;"
                [(ngModel)]="docComments[doc.id]"
                placeholder="Post clarification or site markup note..."
              />
              <button
                type="button"
                class="bz-btn bz-btn-navy bz-btn-sm"
                [disabled]="!(docComments[doc.id] || '').trim()"
                (click)="postComment(doc.id, commentRevision || doc.revisions[0]?.revision || 'v1.0')"
              >
                Post Note
              </button>
            </div>
          </div>
        </div>
      } @else {
        <div class="bz-card text-center p-4">
          <app-bz-icon name="file" [size]="28" />
          <div class="text-sm font-bold mt-2" style="color: var(--bz-navy);">No Document Selected</div>
          <div class="text-xs text-muted mt-1">
            Select a drawing from the register or upload a new document set to manage revisions.
          </div>
        </div>
      }
    </div>

    @if (previewItem()) {
      <app-document-preview-modal [title]="previewItem()!.title" [fileName]="previewItem()!.file" (close)="previewItem.set(null)" />
    }
  `,
})
export class DocumentsDrawingsTabComponent {
  readonly projectId = input.required<string>();
  readonly store = inject(BuildZyncStoreService);
  readonly gov = inject(MockCommercialGovernanceService);
  readonly formatDt = formatDateShort;
  readonly formatDtTime = formatDateTime;

  readonly showUploadPanel = signal(false);
  readonly uploadTargetDocId = signal<string | null>(null);
  readonly selectedDocId = signal<string | null>(null);
  readonly filterCategory = signal<string>('ALL');
  readonly searchTerm = signal('');
  readonly uploadError = signal('');
  readonly docFeedback = signal('');
  readonly previewItem = signal<{ title: string; file: string } | null>(null);

  docTitle = '';
  docCategory: ProjectDocument['category'] = 'Architectural';
  docRev = 'v2.0';
  docFile = 'Structural-Detail-v2.0.pdf';
  docRequiresAck = true;
  docPublishNow = false;
  commentRevision = '';
  docComments: Record<string, string> = {};

  readonly docs = computed(() => this.store.state().documents.filter((d) => d.projectId === this.projectId()));
  readonly isPm = computed(() => this.store.currentRole() === 'ContractorPM');
  readonly isSupervisor = computed(() => this.store.currentRole() === 'SiteSupervisor');

  readonly totalRevisionsCount = computed(() =>
    this.docs().reduce((sum, d) => sum + d.revisions.length, 0),
  );

  readonly publishedDocsCount = computed(() =>
    this.docs().filter((d) =>
      d.revisions.some((r) => r.isPublishedToOwner && !r.isSuperseded && !r.isWithdrawn),
    ).length,
  );

  readonly internalOnlyCount = computed(() =>
    this.docs().filter((d) => {
      const top = d.revisions[0];
      return top && !top.isPublishedToOwner && !top.isWithdrawn;
    }).length,
  );

  readonly ownerAckCount = computed(() =>
    this.docs().filter((d) => d.revisions.some((r) => r.isAcknowledgedByOwner)).length,
  );

  readonly filteredDocs = computed(() => {
    const cat = this.filterCategory();
    const q = this.searchTerm().trim().toLowerCase();
    return this.docs().filter((d) => {
      const catMatch =
        cat === 'ALL'
          ? true
          : cat === 'Contracts'
            ? d.category === 'Contracts' || d.category === 'Agreement'
            : d.category === cat;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.revisions.some((r) => r.fileName.toLowerCase().includes(q) || r.revision.toLowerCase().includes(q))
      );
    });
  });

  readonly selectedDoc = computed(() => {
    const list = this.filteredDocs();
    const currentId = this.selectedDocId();
    return list.find((d) => d.id === currentId) ?? list[0] ?? null;
  });

  selectDoc(docId: string): void {
    this.selectedDocId.set(docId);
    const found = this.docs().find((d) => d.id === docId);
    this.commentRevision = found?.revisions[0]?.revision || '';
  }

  getDocTitleById(docId: string): string {
    return this.docs().find((d) => d.id === docId)?.title || 'Selected Document';
  }

  openNewDocumentForm(): void {
    this.uploadError.set('');
    if (this.showUploadPanel() && !this.uploadTargetDocId()) {
      this.showUploadPanel.set(false);
      return;
    }
    this.uploadTargetDocId.set(null);
    this.docTitle = '';
    this.docRev = 'v1.0';
    this.docFile = '';
    this.showUploadPanel.set(true);
  }

  openNewRevisionForDoc(doc: ProjectDocument): void {
    this.uploadError.set('');
    this.uploadTargetDocId.set(doc.id);
    this.docTitle = doc.title;
    this.docCategory = doc.category;
    this.docRev = `v${doc.revisions.length + 1}.0`;
    this.docFile = '';
    this.showUploadPanel.set(true);
  }

  closeUploadPanel(): void {
    this.showUploadPanel.set(false);
    this.uploadTargetDocId.set(null);
    this.uploadError.set('');
  }

  onDocFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.docFile = file.name;
    this.uploadError.set('');
  }

  upload(): void {
    this.uploadError.set('');
    const targetDocId = this.uploadTargetDocId();
    const res = this.gov.uploadDocumentRevision({
      projectId: this.projectId(),
      docId: targetDocId ?? undefined,
      title: this.docTitle,
      category: this.docCategory,
      fileName: this.docFile,
      revision: this.docRev,
      requiresAcknowledgement: this.docRequiresAck,
      publishImmediately: this.docPublishNow,
    });
    if (!res.ok) {
      this.uploadError.set(res.error || 'Could not upload document revision.');
      return;
    }
    this.docFeedback.set(
      targetDocId
        ? `Uploaded revision ${this.docRev} for "${this.docTitle}". Prior active revision marked Superseded.`
        : `Created controlled document set "${this.docTitle}" (${this.docRev}).`,
    );
    this.closeUploadPanel();
  }

  runRevisionAction(docId: string, revisionId: string, action: 'TechReview' | 'Publish' | 'Withdraw'): void {
    const res = this.gov.reviewOrPublishDocumentRevision(docId, revisionId, action);
    if (res.ok) {
      const msg =
        action === 'TechReview'
          ? 'Technical review sign-off recorded.'
          : action === 'Publish'
            ? 'Revision published to Project Owner.'
            : 'Revision withdrawn from Owner view.';
      this.docFeedback.set(msg);
    }
  }

  previewRevision(doc: ProjectDocument, rev: DocumentRevisionItem): void {
    this.previewItem.set({ title: `${doc.title} (${rev.revision})`, file: rev.fileName });
  }

  postComment(docId: string, rev: string): void {
    const text = this.docComments[docId] || '';
    if (!text.trim()) return;
    const res = this.gov.postDocumentComment(docId, rev, text);
    if (res.ok) {
      this.docComments[docId] = '';
    }
  }
}

@Component({
  selector: 'app-variations-decisions-tab',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent],
  template: `
    <!-- Variations & Impact Assessment (C-27 / QA-12) -->
    <div class="bz-card">
      <div class="bz-card-header">
        <div>
          <h3 class="bz-card-title">Scope Variations &amp; Impact Assessment</h3>
          <p class="bz-card-subtitle">Approved contract baseline updates upon formal Project Owner sign-off.</p>
        </div>
      </div>

      <div class="bz-card-compact mb-3" style="background: var(--bz-surface-muted);">
        <div class="text-xs font-bold mb-2">Propose Contractor Variation</div>
        <div class="bz-grid bz-grid-2" style="gap: 10px;">
          <div class="bz-field" style="margin: 0;">
            <label class="bz-label text-xs">Work Item Title <span class="req">*</span></label>
            <input class="bz-input" [(ngModel)]="varTitle" placeholder="e.g. Extended Terrace Waterproofing" />
          </div>
          <div class="bz-field" style="margin: 0;">
            <label class="bz-label text-xs">Cost Impact (LKR)</label>
            <input type="number" class="bz-input" [(ngModel)]="varCost" placeholder="Cost Impact LKR" />
          </div>
          <div class="bz-field" style="margin: 0;">
            <label class="bz-label text-xs">Schedule Impact (Days)</label>
            <input type="number" class="bz-input" [(ngModel)]="varDays" placeholder="Schedule Days" />
          </div>
          <div class="bz-field" style="margin: 0;">
            <label class="bz-label text-xs">Reason &amp; Assessment Note</label>
            <input class="bz-input" [(ngModel)]="varNotes" placeholder="Engineering reason & scope note..." />
          </div>
        </div>
        <button type="button" class="bz-btn bz-btn-primary bz-btn-sm mt-3" (click)="proposeVariation()">Submit Assessment</button>
      </div>

      @for (v of variations(); track v.id) {
        <div class="bz-card-compact mb-2">
          <div class="flex-between mb-2">
            <strong>{{ v.workItem }}</strong>
            <app-status-badge [status]="v.status" />
          </div>
          <div class="text-xs">{{ v.description }}</div>
          <div class="text-xs bz-money mt-2">
            Assessed: <strong>{{ formatMoney(v.assessedCostImpactLkr) }}</strong> · +{{ v.assessedScheduleDays || 0 }} days ·
            Baseline Applied: <strong>{{ v.appliedToBaseline ? 'Yes (Once)' : 'Pending Approval' }}</strong>
          </div>
          @if (v.status === 'Assessed') {
            <div class="text-xs text-muted mt-2">
              Awaiting Project Owner approval on Mobile App.
            </div>
          }
        </div>
      } @empty {
        <div class="text-xs text-muted text-center p-4">No scope variations proposed on this project yet.</div>
      }
    </div>
  `,
})
export class VariationsDecisionsTabComponent {
  readonly projectId = input.required<string>();
  readonly store = inject(BuildZyncStoreService);
  readonly gov = inject(MockCommercialGovernanceService);
  readonly formatMoney = formatLkr;

  varTitle = '';
  varCost = 180000;
  varDays = 4;
  varNotes = '';

  readonly variations = computed(() => this.store.state().variations.filter((v) => v.projectId === this.projectId()));

  proposeVariation(): void {
    const res = this.gov.proposeOrAssessVariation({
      projectId: this.projectId(),
      workItem: this.varTitle,
      description: this.varNotes || 'Contractor engineering scope adjustment.',
      reason: this.varNotes || 'Site condition modification.',
      assessedCostImpactLkr: this.varCost,
      assessedScheduleDays: this.varDays,
      contractorNotes: this.varNotes || 'Submitted for Owner review.',
    });
    if (res.ok) {
      this.varTitle = '';
      this.varNotes = '';
    }
  }
}

@Component({
  selector: 'app-quality-issues-handover-chat-tab',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent, BzIconComponent],
  template: `
    <!-- Handover Package -->
    <div class="bz-card">
      <div class="bz-card-header">
        <div>
          <h3 class="bz-card-title">Digital Handover &amp; Closeout</h3>
          <p class="bz-card-subtitle">Closeout checklist, as-built drawings, warranties, and formal Owner acceptance package.</p>
        </div>
      </div>

      @for (ho of handovers(); track ho.id) {
        <div class="bz-card-compact mb-3" style="border: 1px solid #E2E8F0; border-radius: 8px;">
          <div class="flex-between mb-2">
            <strong style="font-size: 14px; color: var(--bz-navy);">Handover Package {{ ho.version }}</strong>
            <app-status-badge [status]="ho.status" />
          </div>

          <div class="text-xs mb-3" style="color: #475569; line-height: 1.5;">
            <div>Checklist Items Completed: <strong>{{ ho.completedChecklist.length }} / {{ ho.checklistItems.length }}</strong></div>
            <div>Warranty Certificates: <strong>{{ ho.warrantyDocuments.length }} documents</strong></div>
            <div>As-Built Drawing Sets: <strong>{{ ho.asBuiltDocuments.length }} published</strong></div>
          </div>

          @if (ho.returnReason) {
            <div class="bz-banner bz-banner--danger text-xs mb-2">Returned Reason: {{ ho.returnReason }}</div>
          }

          <div class="flex-row" style="gap: 8px;">
            @if (isPm() && ho.status !== 'Acknowledged') {
              <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="gov.submitHandoverPackage(ho.id)">
                Publish Handover to Owner
              </button>
            }
            @if (ho.status === 'Submitted') {
              <span class="text-xs text-muted">Awaiting Owner formal acceptance via Mobile App.</span>
            }
          </div>
        </div>
      } @empty {
        <div class="bz-card-compact" style="text-align: center; padding: 32px 16px; background: var(--bz-surface-muted);">
          <app-bz-icon name="clipboard" [size]="28" />
          <div class="text-sm font-bold mt-2" style="color: var(--bz-navy);">Handover Package Staged</div>
          <div class="text-xs text-muted mt-1">
            Final digital handover closeout package unlocks when all superstructure &amp; finishing milestones reach completion.
          </div>
        </div>
      }
    </div>
  `,
})
export class QualityIssuesHandoverChatTabComponent {
  readonly projectId = input.required<string>();
  readonly store = inject(BuildZyncStoreService);
  readonly gov = inject(MockCommercialGovernanceService);

  readonly isPm = computed(() => this.store.currentRole() === 'ContractorPM');
  readonly handovers = computed(() => this.store.state().handovers.filter((h) => h.projectId === this.projectId()));
}

