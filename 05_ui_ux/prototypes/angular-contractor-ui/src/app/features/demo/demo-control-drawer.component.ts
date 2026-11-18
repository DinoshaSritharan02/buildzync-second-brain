import { Component, computed, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { MockAuthService } from '../../mock-api/mock-auth.service';
import { MockCommercialGovernanceService } from '../../mock-api/mock-commercial-governance.service';
import { formatLkrCompact } from '../../core/formatters';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-demo-control-drawer',
  standalone: true,
  imports: [FormsModule, BzIconComponent, StatusBadgeComponent],
  template: `
    <div class="bz-overlay" (click)="close.emit()">
      <div class="bz-drawer" (click)="$event.stopPropagation()">
        <div class="bz-drawer-head">
          <div>
            <span class="bz-badge bz-badge--orange" style="margin-bottom: 4px;">PROTOTYPE SIMULATION ONLY</span>
            <div style="font-size: 16px; font-weight: 800;">Demo Role Switcher & Owner Simulator</div>
          </div>
          <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="color: #fff;" (click)="close.emit()">
            <app-bz-icon name="x" [size]="18" />
          </button>
        </div>

        <div class="bz-drawer-body">
          <div class="bz-banner bz-banner--warning mb-4">
            <app-bz-icon name="spark" [size]="18" />
            <div class="text-xs">
              <strong>Prototype Simulator Isolation:</strong> These controls are test harnesses simulating Owner Mobile App
              events and instant persona switching. They do not appear in production Tenant workflows.
            </div>
          </div>

          <h4 style="margin: 0 0 10px; color: var(--bz-navy);">1. Switch Active Logged-In Persona</h4>
          <div style="display: grid; gap: 8px;" class="mb-4">
            @for (u of demoAccounts(); track u.id) {
              <button
                type="button"
                class="bz-card-compact flex-between"
                [style.borderColor]="store.currentUserId() === u.id ? 'var(--bz-orange)' : 'var(--bz-border)'"
                [style.background]="store.currentUserId() === u.id ? 'var(--bz-orange-soft)' : '#fff'"
                style="text-align: left; cursor: pointer; width: 100%;"
                (click)="switchPersona(u.id)"
              >
                <div>
                  <div class="font-bold">{{ u.fullName }}</div>
                  <div class="text-xs text-muted">{{ u.titleLabel }} · {{ u.email }}</div>
                </div>
                <app-status-badge [status]="u.accountState" [label]="u.accountCategory" />
              </button>
            }
          </div>

          <h4 style="margin: 16px 0 10px; color: var(--bz-navy);">2. Simulate Owner Mobile App Actions</h4>
          <div style="display: grid; gap: 10px;">
            @if (pendingPrivateInvites().length > 0) {
              <div class="bz-card-compact">
                <div class="font-bold text-sm mb-2">Owner Accepts Private Project Link</div>
                @for (inv of pendingPrivateInvites(); track inv.id) {
                  <div class="flex-between">
                    <span class="text-xs">{{ inv.projectTitle }} -> {{ inv.invitedOwnerName }}</span>
                    <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="gov.simOwnerAcceptsPrivateLink(inv.id)">
                      Simulate Accept
                    </button>
                  </div>
                }
              </div>
            }

            @if (submittedQuotes().length > 0) {
              <div class="bz-card-compact">
                <div class="font-bold text-sm mb-2">Owner Awards Submitted Quotation</div>
                @for (q of submittedQuotes(); track q.id) {
                  <div class="flex-between mb-2">
                    <span class="text-xs">{{ q.contractorName }} (v{{ q.version }} · {{ formatCompact(q.totalAmountLkr) }})</span>
                    <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="gov.simOwnerAwardsQuotation(q.id)">
                      Award Quote
                    </button>
                  </div>
                }
              </div>
            }

            @if (reportedMilestones().length > 0) {
              <div class="bz-card-compact">
                <div class="font-bold text-sm mb-2">Owner Verifies & Accepts Milestone Progress</div>
                @for (ms of reportedMilestones(); track ms.id) {
                  <div class="flex-between mb-2">
                    <span class="text-xs">{{ ms.title }} ({{ ms.percentComplete }}% Reported)</span>
                    <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="gov.simOwnerAcceptsMilestone(ms.id)">
                      Accept Work
                    </button>
                  </div>
                }
              </div>
            }

            @if (submittedClaims().length > 0) {
              <div class="bz-card-compact">
                <div class="font-bold text-sm mb-2">Owner Logs External Bank Payment</div>
                <div class="bz-field mb-2">
                  <label class="bz-label text-xs">Simulated Sent Amount Mode</label>
                  <select class="bz-select" [(ngModel)]="paymentMode">
                    <option value="full">Exact Full Claim Amount (Matches Invoice)</option>
                    <option value="short">Short-Pay LKR 250,000 Less (Triggers Discrepancy Test)</option>
                  </select>
                </div>
                @for (c of submittedClaims(); track c.id) {
                  <div class="flex-between mb-2">
                    <span class="text-xs">{{ c.milestoneTitle }} ({{ formatCompact(c.claimAmountLkr) }})</span>
                    <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="triggerOwnerPay(c.id, c.claimAmountLkr)">
                      Mark PaidSent
                    </button>
                  </div>
                }
              </div>
            }

            @if (assessedVariations().length > 0) {
              <div class="bz-card-compact">
                <div class="font-bold text-sm mb-2">Owner Decides Assessed Variations</div>
                @for (v of assessedVariations(); track v.id) {
                  <div class="flex-between mb-2">
                    <span class="text-xs">{{ v.workItem }} ({{ formatCompact(v.assessedCostImpactLkr) }})</span>
                    <div class="flex-row">
                      <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="gov.simOwnerDecidesVariation(v.id, true)">
                        Approve
                      </button>
                      <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="gov.simOwnerDecidesVariation(v.id, false)">
                        Reject
                      </button>
                    </div>
                  </div>
                }
              </div>
            }

            @if (responseIssues().length > 0) {
              <div class="bz-card-compact">
                <div class="font-bold text-sm mb-2">Owner Closes or Reopens Issue</div>
                @for (iss of responseIssues(); track iss.id) {
                  <div class="flex-between mb-2">
                    <span class="text-xs">{{ iss.title }}</span>
                    <div class="flex-row">
                      <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="gov.simOwnerClosesOrReopensIssue(iss.id, true)">
                        Close
                      </button>
                      <button type="button" class="bz-btn bz-btn-danger-outline bz-btn-sm" (click)="gov.simOwnerClosesOrReopensIssue(iss.id, false, 'Reopened: minor blistering observed after rain.')">
                        Reopen
                      </button>
                    </div>
                  </div>
                }
              </div>
            }

            @if (submittedHandovers().length > 0) {
              <div class="bz-card-compact">
                <div class="font-bold text-sm mb-2">Owner Handover Sign-Off</div>
                @for (ho of submittedHandovers(); track ho.id) {
                  <div class="flex-between mb-2">
                    <span class="text-xs">{{ ho.projectId }} · {{ ho.version }}</span>
                    <div class="flex-row">
                      <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="gov.simOwnerDecidesHandover(ho.id, true)">
                        Accept Handover
                      </button>
                      <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="gov.simOwnerDecidesHandover(ho.id, false, 'Attach solar inverter commissioning log.')">
                        Return
                      </button>
                    </div>
                  </div>
                }
              </div>
            }

            <div class="bz-card-compact flex-between">
              <div>
                <div class="font-bold text-sm">Evaluate Mock Clock Expiry</div>
                <div class="text-xs text-muted">Checks overdue tender windows automatically.</div>
              </div>
              <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="gov.simExpirePendingTenders()">
                Run Clock Check
              </button>
            </div>
          </div>
        </div>

        <div class="bz-drawer-foot flex-between" style="justify-content: space-between;">
          <button type="button" class="bz-btn bz-btn-danger-outline" (click)="resetAll()">
            <app-bz-icon name="refresh" [size]="16" /> Reset Demo Data
          </button>
          <button type="button" class="bz-btn bz-btn-navy" (click)="close.emit()">Done</button>
        </div>
      </div>
    </div>
  `,
})
export class DemoControlDrawerComponent {
  readonly store = inject(BuildZyncStoreService);
  private readonly auth = inject(MockAuthService);
  readonly gov = inject(MockCommercialGovernanceService);

  readonly close = output<void>();
  paymentMode: 'full' | 'short' = 'full';
  readonly formatCompact = formatLkrCompact;

  readonly demoAccounts = computed(() =>
    this.store.state().users.filter((u) => u.accountCategory !== 'ProjectOwner'),
  );
  readonly pendingPrivateInvites = computed(() =>
    this.store.state().privateOwnerInvites.filter((i) => i.status === 'Pending'),
  );
  readonly submittedQuotes = computed(() =>
    this.store.state().quotations.filter((q) => q.status === 'Submitted'),
  );
  readonly reportedMilestones = computed(() =>
    this.store.state().milestones.filter((m) => m.status === 'Reported' || m.status === 'InProgress'),
  );
  readonly submittedClaims = computed(() =>
    this.store.state().claims.filter((c) => c.status === 'Submitted' || c.status === 'Approved'),
  );
  readonly assessedVariations = computed(() =>
    this.store.state().variations.filter((v) => v.status === 'Assessed'),
  );
  readonly responseIssues = computed(() =>
    this.store.state().issues.filter((i) => i.status === 'ResponseSubmitted'),
  );
  readonly submittedHandovers = computed(() =>
    this.store.state().handovers.filter((h) => h.status === 'Submitted'),
  );

  switchPersona(userId: string): void {
    const user = this.store.state().users.find((u) => u.id === userId);
    this.auth.switchDemoPersona(userId, user?.accountCategory === 'PlatformAdmin');
    this.close.emit();
  }

  triggerOwnerPay(claimId: string, fullAmt: number): void {
    const amt = this.paymentMode === 'short' ? Math.max(10000, fullAmt - 250000) : fullAmt;
    this.gov.simOwnerPaysClaim(claimId, amt, `LKP-${Date.now().toString().slice(-6)}`);
  }

  resetAll(): void {
    this.store.resetDemoData();
    this.close.emit();
  }
}

