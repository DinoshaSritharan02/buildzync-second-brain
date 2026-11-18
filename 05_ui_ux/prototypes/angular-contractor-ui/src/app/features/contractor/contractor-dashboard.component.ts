import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { formatDateShort, formatLkrCompact } from '../../core/formatters';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { DualProgressBarComponent } from '../../shared/svg-charts.component';

@Component({
  selector: 'app-contractor-dashboard',
  standalone: true,
  imports: [RouterLink, BzIconComponent, StatusBadgeComponent, DualProgressBarComponent],
  template: `
    <!-- Modern Command Banner -->
    <div class="bz-cmd-banner mb-4">
      <div>
        <div class="bz-cmd-kicker">Operations Overview</div>
        <h1 class="bz-page-title" style="font-size: 26px;">Contractor Command Dashboard</h1>
        <p class="bz-page-sub" style="margin-top: 6px;">
          Welcome back, <strong>{{ store.currentUser()?.fullName }}</strong> &middot; Live execution, tenders &amp; milestone payments
        </p>
      </div>
    </div>

    <!-- Modern Icon-Badged KPI Grid -->
    <div class="bz-grid bz-grid-3 mb-4">
      <div class="bz-kpi-card bz-kpi-card--navy">
        <div class="flex-between" style="align-items: flex-start;">
          <span class="bz-kpi-label">Active Managed Projects</span>
          <span class="bz-kpi-icon navy"><app-bz-icon name="building" [size]="18" /></span>
        </div>
        <div class="bz-kpi-val">{{ activeProjects().length }}</div>
        <div class="bz-kpi-foot">
          {{ ownerLinkedCount() }} Owner-Linked &middot; {{ awaitingOwnerLinkCount() }} Awaiting App Link
        </div>
      </div>

      <div class="bz-kpi-card bz-kpi-card--orange">
        <div class="flex-between" style="align-items: flex-start;">
          <span class="bz-kpi-label">Open Tenders &amp; Requests</span>
          <span class="bz-kpi-icon orange"><app-bz-icon name="tender" [size]="18" /></span>
        </div>
        <div class="bz-kpi-val" style="color: var(--bz-orange-hover);">{{ pendingTenders().length }}</div>
        <div class="bz-kpi-foot">
          {{ pendingAgreements().length }} Agreement(s) awaiting confirmation
        </div>
      </div>

      <div class="bz-kpi-card bz-kpi-card--emerald">
        <div class="flex-between" style="align-items: flex-start;">
          <span class="bz-kpi-label">Site Team &amp; Open Issues</span>
          <span class="bz-kpi-icon emerald"><app-bz-icon name="users" [size]="18" /></span>
        </div>
        <div class="bz-kpi-val">
          {{ activeStaffCount() }} <span style="font-size: 13.5px; font-weight: 600; color: var(--bz-text-muted);">Staff</span>
        </div>
        <div class="bz-kpi-foot">
          {{ openIssuesCount() }} Open Issues &middot; {{ awaitingDiscrepancyCount() }} Receipt Alerts
        </div>
      </div>
    </div>

    <div class="bz-grid bz-grid-2-1">
      <!-- Active Projects & Dual Progress -->
      <div class="bz-card">
        <div class="bz-card-header">
          <div>
            <h2 class="bz-card-title">Project Execution Portfolio</h2>
            <p class="bz-card-subtitle">Contractor-reported completion vs. Owner-accepted progress tracked independently.</p>
          </div>
          <a routerLink="/contractor/projects" class="bz-btn bz-btn-secondary bz-btn-sm">View All Projects</a>
        </div>

        <div style="display: grid; gap: 14px;">
          @for (p of topProjects(); track p.id) {
            <div
              class="bz-project-tile"
              [style.borderLeftColor]="p.originType === 'ContractorOriginated' ? 'var(--bz-blue)' : 'var(--bz-orange)'"
            >
              <div class="bz-tile-thumb">
                <img [src]="p.coverImageUrl || '/projects/coastal_villa.jpg'" [alt]="p.title" />
              </div>

              <div class="bz-tile-body">
                <div>
                  <div class="flex-between mb-2">
                    <div>
                      <a [routerLink]="['/contractor/projects', p.id]" style="font-weight: 800; font-size: 16px; color: var(--bz-navy); letter-spacing: -0.01em;">
                        {{ p.title }}
                      </a>
                      <div class="flex-row mt-1" style="gap: 8px;">
                        <span class="text-xs text-muted">{{ p.district }}</span>
                        <span class="text-xs text-muted">&middot;</span>
                        <span class="text-xs font-bold" [style.color]="p.originType === 'ContractorOriginated' ? 'var(--bz-blue-dark)' : 'var(--bz-orange-hover)'">
                          {{ p.originType === 'ContractorOriginated' ? 'Contractor Originated' : 'Owner Project' }}
                        </span>
                      </div>
                    </div>
                    <app-status-badge [status]="p.status" />
                  </div>

                  <app-dual-progress-bar
                    [reported]="p.reportedProgressPercent"
                    [accepted]="p.acceptedProgressPercent"
                  />
                </div>

                <div class="flex-between mt-3 pt-2" style="border-top: 1px dashed var(--bz-border);">
                  <span class="text-xs text-muted bz-money">
                    Contract: <strong style="color: var(--bz-navy);">{{ formatCompact(p.approvedContractLkr ?? p.originalContractLkr) }}</strong> &middot; Target {{ formatDt(p.targetCompletionDate) }}
                  </span>
                  @if (p.status === 'Tendering' || p.status === 'DirectRequest' || p.status === 'AgreementPending') {
                    <a routerLink="/contractor/tenders" class="bz-btn bz-btn-primary bz-btn-sm">Manage Tender &rarr;</a>
                  } @else {
                    <a [routerLink]="['/contractor/projects', p.id]" class="bz-btn bz-btn-navy bz-btn-sm">Open Workspace &rarr;</a>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      </div>

      <!-- Action Queue & Recent Activity -->
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <div class="bz-card">
          <div class="bz-card-header">
            <h2 class="bz-card-title">Immediate Action Queue</h2>
            <span class="bz-badge bz-badge--orange">
              {{ pendingAgreements().length + unacknowledgedPayments().length + pendingTenders().length }}
            </span>
          </div>
          <div style="display: flex; flex-direction: column; gap: 10px;">
            @for (ag of pendingAgreements(); track ag.id) {
              <div class="bz-action-item info">
                <span class="bz-kpi-icon blue" style="width: 34px; height: 34px;"><app-bz-icon name="clipboard" [size]="16" /></span>
                <div style="flex: 1;">
                  <div class="font-bold text-sm" style="color: var(--bz-navy);">Agreement Pending: {{ ag.agreedTotalLkr.toLocaleString() }} LKR</div>
                  <div class="text-xs text-muted">Owner confirmed. Confirm to activate project.</div>
                  <a routerLink="/contractor/tenders" class="text-xs font-bold">Review Agreement &rarr;</a>
                </div>
              </div>
            }

            @for (pay of unacknowledgedPayments(); track pay.id) {
              <div class="bz-action-item warning">
                <span class="bz-kpi-icon orange" style="width: 34px; height: 34px;"><app-bz-icon name="wallet" [size]="16" /></span>
                <div style="flex: 1;">
                  <div class="font-bold text-sm" style="color: var(--bz-navy);">Payment Awaiting Confirmation</div>
                  <div class="text-xs text-muted bz-money">Owner sent LKR {{ pay.amountSentLkr.toLocaleString() }} ({{ pay.referenceNumber }})</div>
                  <a [routerLink]="['/contractor/projects', pay.projectId]" [queryParams]="{ tab: 'finance' }" class="text-xs font-bold">Verify &amp; Acknowledge &rarr;</a>
                </div>
              </div>
            }

            @for (inv of pendingTenders(); track inv.id) {
              <div class="bz-action-item success">
                <span class="bz-kpi-icon emerald" style="width: 34px; height: 34px;"><app-bz-icon name="tender" [size]="16" /></span>
                <div style="flex: 1;">
                  <div class="font-bold text-sm" style="color: var(--bz-navy);">
                    {{ inv.isDirectRequest ? 'Direct 1-on-1 Request' : 'Tender Invite' }}: {{ inv.projectTitle }}
                  </div>
                  <div class="text-xs text-muted">Scope v{{ inv.scopeVersion }} &middot; Closes {{ formatDt(inv.expiresAt) }}</div>
                  <a routerLink="/contractor/tenders" class="text-xs font-bold">Respond Now &rarr;</a>
                </div>
              </div>
            }

            @if (pendingAgreements().length === 0 && unacknowledgedPayments().length === 0 && pendingTenders().length === 0) {
              <div class="bz-card-compact" style="background: var(--bz-success-soft); border-color: var(--bz-success-border); text-align: center; padding: 18px;">
                <div class="font-bold text-sm" style="color: var(--bz-success);">All Approvals Up to Date</div>
                <div class="text-xs text-muted mt-1">No pending agreements, payments, or tender actions right now.</div>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ContractorDashboardComponent {
  readonly store = inject(BuildZyncStoreService);
  readonly formatCompact = formatLkrCompact;
  readonly formatDt = formatDateShort;

  readonly projects = computed(() => this.store.visibleContractorProjects());
  readonly activeProjects = computed(() =>
    this.projects().filter((p) => p.ownerLinked && p.status === 'Active'),
  );
  readonly topProjects = computed(() =>
    this.projects().filter((p) => p.ownerLinked).slice(0, 4),
  );
  readonly awaitingOwnerLinkCount = computed(() =>
    this.projects().filter((p) => !p.ownerLinked).length,
  );
  readonly ownerLinkedCount = computed(() => this.projects().filter((p) => p.ownerLinked).length);

  readonly pendingTenders = computed(() =>
    this.store
      .state()
      .tenderInvitations.filter(
        (t) =>
          t.contractorOrgId === this.store.currentOrganisation()?.id &&
          (t.status === 'PendingResponse' || t.status === 'Accepted'),
      ),
  );
  readonly pendingAgreements = computed(() =>
    this.store
      .state()
      .agreements.filter(
        (a) => a.contractorOrgId === this.store.currentOrganisation()?.id && !a.isActivated && !a.contractorConfirmed,
      ),
  );
  readonly unacknowledgedPayments = computed(() =>
    this.store.state().payments.filter((p) => !p.contractorAcknowledged && !p.isDiscrepancy),
  );
  readonly activeStaffCount = computed(() => {
    const activeIds = new Set(
      this.store
        .state()
        .staffAssignments.filter(
          (a) => a.orgId === this.store.currentOrganisation()?.id && a.status === 'Active',
        )
        .map((a) => a.userId),
    );
    return activeIds.size;
  });
  readonly openIssuesCount = computed(() =>
    this.store.state().issues.filter((i) => i.status !== 'ResolvedAccepted').length,
  );
  readonly awaitingDiscrepancyCount = computed(() =>
    this.store.state().materialReceipts.filter((r) => r.pmDisputed).length,
  );
}

