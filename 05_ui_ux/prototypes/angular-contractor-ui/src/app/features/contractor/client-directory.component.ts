import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { Project } from '../../data/models';
import { formatDateShort, formatLkr, formatLkrCompact } from '../../core/formatters';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { DualProgressBarComponent } from '../../shared/svg-charts.component';
import { DocumentPreviewModalComponent } from '../../shared/document-preview-modal.component';

interface ClientSummary {
  key: string;
  ownerUserId: string;
  fullName: string;
  initials: string;
  email: string;
  phone: string;
  classification: string;
  accountState: string;
  preferredLocale: string;
  projects: Project[];
  activeCount: number;
  completedCount: number;
  totalContractLkr: number;
  acknowledgedPaidLkr: number;
  pendingPaymentLkr: number;
  pendingDecisionsCount: number;
  primaryDistrict: string;
}

const MANAGED_OWNER_PROJECT_STATUSES = new Set([
  'Active',
  'OnHold',
  'Completed',
  'HandedOver',
  'Closed',
]);

@Component({
  selector: 'app-client-directory',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    BzIconComponent,
    StatusBadgeComponent,
    DualProgressBarComponent,
    DocumentPreviewModalComponent,
  ],
  template: `
    <div class="bz-page-head">
      <div>
        <h1 class="bz-page-title">Clients &amp; Project Owners</h1>
        <p class="bz-page-sub">
          Inspect verified Project Owners linked via the BuildZync Owner Mobile App across active builds and completed handovers.
        </p>
      </div>
    </div>

    <!-- Top Portfolio Client KPIs -->
    <div class="bz-grid bz-grid-3 mb-4">
      <div class="bz-kpi-card bz-kpi-card--navy">
        <div class="flex-between" style="align-items: flex-start;">
          <span class="bz-kpi-label">Verified Clients</span>
          <span class="bz-kpi-icon navy"><app-bz-icon name="briefcase" [size]="18" /></span>
        </div>
        <div class="bz-kpi-val">{{ allClients().length }}</div>
        <div class="bz-kpi-foot">Owner Mobile App linked accounts</div>
      </div>

      <div class="bz-kpi-card bz-kpi-card--orange">
        <div class="flex-between" style="align-items: flex-start;">
          <span class="bz-kpi-label">Active Client Sites</span>
          <span class="bz-kpi-icon orange"><app-bz-icon name="building" [size]="18" /></span>
        </div>
        <div class="bz-kpi-val" style="color: var(--bz-orange-hover);">{{ totalActiveBuilds() }}</div>
        <div class="bz-kpi-foot">Currently under live site execution</div>
      </div>

      <div class="bz-kpi-card bz-kpi-card--emerald">
        <div class="flex-between" style="align-items: flex-start;">
          <span class="bz-kpi-label">Completed &amp; Handed Over</span>
          <span class="bz-kpi-icon emerald"><app-bz-icon name="check" [size]="18" /></span>
        </div>
        <div class="bz-kpi-val" style="color: var(--bz-success);">{{ totalCompletedBuilds() }}</div>
        <div class="bz-kpi-foot">Past builds with client sign-off history</div>
      </div>
    </div>

    <!-- Filter Tabs & Search -->
    <div class="flex-between mb-3">
      <div class="bz-tabs" style="margin-bottom: 0; border-bottom: none; padding-bottom: 0;">
        <button type="button" class="bz-tab" [class.is-active]="filterMode() === 'ALL'" (click)="filterMode.set('ALL')">
          All Clients <span class="bz-tab-count">{{ allClients().length }}</span>
        </button>
        <button type="button" class="bz-tab" [class.is-active]="filterMode() === 'ACTIVE'" (click)="filterMode.set('ACTIVE')">
          Active Builds
        </button>
        <button type="button" class="bz-tab" [class.is-active]="filterMode() === 'COMPLETED'" (click)="filterMode.set('COMPLETED')">
          Completed / Handover
        </button>
      </div>

      <div class="bz-search-box" style="width: min(330px, 100%);">
        <app-bz-icon name="search" [size]="15" />
        <input
          class="bz-input"
          [(ngModel)]="searchQuery"
          placeholder="Search client, phone, project or district..."
        />
      </div>
    </div>

    @if (filteredClients().length === 0) {
      <div class="bz-card">
        <div class="text-sm text-muted">
          No verified client records match your current filter. Clients appear here once the Project Owner links and activates a project via the BuildZync Owner Mobile App.
        </div>
      </div>
    } @else {
      <div class="bz-grid bz-grid-1-2">
        <!-- Left Master Client List -->
        <div style="display: flex; flex-direction: column; gap: 12px;">
          @for (client of filteredClients(); track client.key) {
            <div
              class="bz-list-card"
              [class.is-selected]="activeClient()?.key === client.key"
              (click)="selectedClientKey.set(client.key)"
            >
              <div class="flex-between mb-2">
                <div class="flex-row" style="gap: 10px; min-width: 0; flex: 1;">
                  <span
                    class="bz-avatar-chip orange"
                    style="width: 36px; height: 36px; font-size: 12px;"
                  >
                    {{ client.initials }}
                  </span>
                  <div style="min-width: 0;">
                    <div class="font-bold" style="font-size: 14.5px; color: var(--bz-navy); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                      {{ client.fullName }}
                    </div>
                    <div class="text-xs text-muted">{{ client.primaryDistrict }}</div>
                  </div>
                </div>
              </div>

              <div class="text-xs text-muted mb-2">
                {{ client.phone }} &middot; {{ client.email }}
              </div>

              <div class="flex-between text-xs pt-2" style="border-top: 1px dashed var(--bz-border);">
                <span>
                  <strong style="color: var(--bz-navy);">{{ client.projects.length }}</strong>
                  {{ client.projects.length === 1 ? 'Project' : 'Projects' }}
                  ({{ client.activeCount }} Active &middot; {{ client.completedCount }} Done)
                </span>
                <strong class="bz-money" style="color: var(--bz-orange-hover);">{{ formatCompact(client.totalContractLkr) }}</strong>
              </div>
            </div>
          }
        </div>

        <!-- Right Client Relationship & Projects Inspector -->
        @if (activeClient(); as cl) {
          <div class="bz-card">
            <!-- Client Header Card -->
            <div class="flex-between mb-3" style="padding-bottom: 14px; border-bottom: 1px solid var(--bz-border);">
              <div class="flex-row" style="gap: 14px;">
                <span
                  class="bz-avatar-chip orange"
                  style="width: 48px; height: 48px; font-size: 16px;"
                >
                  {{ cl.initials }}
                </span>
                <div>
                  <div class="flex-row" style="gap: 8px;">
                    <h2 class="bz-card-title" style="font-size: 19px;">{{ cl.fullName }}</h2>
                    <app-status-badge [status]="cl.accountState" [label]="cl.classification" />
                  </div>
                  <div class="text-xs text-muted mt-1">
                    Preferred Language: <strong>{{ localeLabel(cl.preferredLocale) }}</strong> &middot;
                    {{ cl.projects.length }} Managed {{ cl.projects.length === 1 ? 'Build' : 'Builds' }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Contact Info Strip -->
            <div class="bz-brief-grid mb-4">
              <div>
                <div class="text-xs text-muted">Primary Mobile</div>
                <div class="text-xs font-bold">{{ cl.phone }}</div>
              </div>
              <div>
                <div class="text-xs text-muted">Registered Email</div>
                <div class="text-xs font-bold">{{ cl.email }}</div>
              </div>
              <div>
                <div class="text-xs text-muted">Primary Location</div>
                <div class="text-xs font-bold">{{ cl.primaryDistrict }}</div>
              </div>
            </div>

            <!-- Commercial & Payment Relationship Summary -->
            <div class="bz-grid bz-grid-4 mb-4" style="gap: 10px;">
              <div class="bz-card-compact" style="background: var(--bz-surface-muted);">
                <div class="text-xs text-muted">Contract Value</div>
                <div class="font-bold bz-money mt-1" style="font-size: 15px; color: var(--bz-navy);">
                  {{ formatCompact(cl.totalContractLkr) }}
                </div>
              </div>
              <div class="bz-card-compact" style="background: var(--bz-surface-muted);">
                <div class="text-xs text-muted">Payments Received</div>
                <div class="font-bold bz-money mt-1" style="font-size: 15px; color: var(--bz-success);">
                  {{ formatCompact(cl.acknowledgedPaidLkr) }}
                </div>
              </div>
              <div class="bz-card-compact" style="background: var(--bz-surface-muted);">
                <div class="text-xs text-muted">Awaiting Confirm</div>
                <div class="font-bold bz-money mt-1" style="font-size: 15px; color: var(--bz-orange-hover);">
                  {{ formatCompact(cl.pendingPaymentLkr) }}
                </div>
              </div>
              <div class="bz-card-compact" style="background: var(--bz-surface-muted);">
                <div class="text-xs text-muted">Pending Decisions</div>
                <div class="font-bold mt-1" style="font-size: 15px; color: var(--bz-navy);">
                  {{ cl.pendingDecisionsCount }}
                </div>
              </div>
            </div>

            <!-- Managed Projects List (Active + Worked On) -->
            <h3 style="margin: 0 0 12px; font-size: 15px; color: var(--bz-navy);">
              Active &amp; Completed Projects for {{ cl.fullName }}
            </h3>

            <div style="display: grid; gap: 14px;">
              @for (p of cl.projects; track p.id) {
                <div
                  class="bz-project-tile"
                  [style.borderLeftColor]="p.status === 'Active' ? 'var(--bz-orange)' : 'var(--bz-success)'"
                >
                  <div class="bz-tile-thumb">
                    <img [src]="p.coverImageUrl || '/projects/hillside_residence.jpg'" [alt]="p.title" />
                  </div>

                  <div class="bz-tile-body">
                    <div>
                      <div class="flex-between mb-2">
                        <div>
                          <a [routerLink]="['/contractor/projects', p.id]" style="font-weight: 800; font-size: 16px; color: var(--bz-navy);">
                            {{ p.title }}
                          </a>
                          <div class="text-xs text-muted mt-1">
                            {{ p.category }} &middot; {{ p.sizeDescription }} &middot; Site: <strong>{{ p.privateSiteAddress }}</strong>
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
                      <div class="text-xs text-muted bz-money">
                        Contract: <strong style="color: var(--bz-navy);">{{ formatMoney(p.approvedContractLkr ?? p.originalContractLkr) }}</strong>
                        &middot; Target {{ formatDt(p.targetCompletionDate) }}
                      </div>
                      <div class="flex-row" style="gap: 6px;">
                        @if (agreementDocFor(p.id); as docName) {
                          <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="previewDoc.set(docName)">
                            <app-bz-icon name="file" [size]="13" /> Agreement
                          </button>
                        }
                        <a [routerLink]="['/contractor/projects', p.id]" [queryParams]="{ tab: 'finance' }" class="bz-btn bz-btn-secondary bz-btn-sm">
                          Finance
                        </a>
                        <a [routerLink]="['/contractor/projects', p.id]" [queryParams]="{ tab: 'quality' }" class="bz-btn bz-btn-secondary bz-btn-sm">
                          Client Chat
                        </a>
                        <a [routerLink]="['/contractor/projects', p.id]" class="bz-btn bz-btn-navy bz-btn-sm">
                          Open Workspace &rarr;
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>
        }
      </div>
    }

    @if (previewDoc()) {
      <app-document-preview-modal [title]="previewDoc()" [fileName]="previewDoc()" (close)="previewDoc.set('')" />
    }
  `,
})
export class ClientDirectoryComponent {
  readonly store = inject(BuildZyncStoreService);
  readonly formatDt = formatDateShort;
  readonly formatMoney = formatLkr;
  readonly formatCompact = formatLkrCompact;

  readonly filterMode = signal<'ALL' | 'ACTIVE' | 'COMPLETED'>('ALL');
  readonly selectedClientKey = signal<string>('');
  readonly previewDoc = signal('');
  searchQuery = '';

  /** Only Owner-linked Active & Completed projects have active Client relationships (unlinked offline projects require Owner Mobile App linking first). */
  readonly managedProjects = computed(() =>
    this.store
      .visibleContractorProjects()
      .filter((p) => p.ownerLinked && !!p.ownerUserId && MANAGED_OWNER_PROJECT_STATUSES.has(p.status)),
  );

  readonly allClients = computed<ClientSummary[]>(() => {
    const s = this.store.state();
    const groups = new Map<string, Project[]>();

    for (const p of this.managedProjects()) {
      const uid = p.ownerUserId!;
      const list = groups.get(uid) ?? [];
      list.push(p);
      groups.set(uid, list);
    }

    const result: ClientSummary[] = [];
    for (const [uid, projs] of groups.entries()) {
      const first = projs[0];
      const user = s.users.find((u) => u.id === uid);
      const fullName = user?.fullName || first.ownerName || 'Verified Project Owner';
      const parts = fullName.trim().split(/\s+/).filter(Boolean);
      const initials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
          : fullName.slice(0, 2).toUpperCase() || 'PO';

      const projIds = new Set(projs.map((p) => p.id));
      const projectPayments = s.payments.filter((pay) => projIds.has(pay.projectId));
      const acknowledgedPaidLkr = projectPayments
        .filter((pay) => pay.contractorAcknowledged)
        .reduce((sum, pay) => sum + (pay.amountAcknowledgedLkr ?? pay.amountSentLkr), 0);
      const pendingPaymentLkr = projectPayments
        .filter((pay) => !pay.contractorAcknowledged && !pay.isDiscrepancy)
        .reduce((sum, pay) => sum + pay.amountSentLkr, 0);
      const pendingDecisionsCount = s.ownerDecisions.filter(
        (d) => projIds.has(d.projectId) && d.decisionResult === 'Pending',
      ).length;

      const activeCount = projs.filter((p) => p.status === 'Active' || p.status === 'OnHold').length;
      const completedCount = projs.filter((p) => p.status === 'Completed' || p.status === 'HandedOver' || p.status === 'Closed').length;

      result.push({
        key: uid,
        ownerUserId: uid,
        fullName,
        initials,
        email: user?.email || 'owner@buildzync.lk',
        phone: user?.phone || '+94 77 000 0000',
        classification: user?.titleLabel || 'Verified Project Owner',
        accountState: user?.accountState || 'Active',
        preferredLocale: user?.preferredLocale || 'en',
        projects: projs,
        activeCount,
        completedCount,
        totalContractLkr: projs.reduce((sum, p) => sum + (p.approvedContractLkr ?? p.originalContractLkr ?? 0), 0),
        acknowledgedPaidLkr,
        pendingPaymentLkr,
        pendingDecisionsCount,
        primaryDistrict: first.district,
      });
    }

    return result.sort((a, b) => b.activeCount - a.activeCount || b.totalContractLkr - a.totalContractLkr);
  });

  readonly filteredClients = computed(() => {
    const mode = this.filterMode();
    const q = this.searchQuery.trim().toLowerCase();
    return this.allClients().filter((c) => {
      if (mode === 'ACTIVE' && c.activeCount === 0) return false;
      if (mode === 'COMPLETED' && c.completedCount === 0) return false;
      if (!q) return true;
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.primaryDistrict.toLowerCase().includes(q) ||
        c.projects.some((p) => p.title.toLowerCase().includes(q) || p.district.toLowerCase().includes(q))
      );
    });
  });

  readonly activeClient = computed(
    () =>
      this.filteredClients().find((c) => c.key === this.selectedClientKey()) ??
      this.filteredClients()[0] ??
      null,
  );

  readonly totalActiveBuilds = computed(() =>
    this.managedProjects().filter((p) => p.status === 'Active' || p.status === 'OnHold').length,
  );
  readonly totalCompletedBuilds = computed(() =>
    this.managedProjects().filter((p) => p.status === 'Completed' || p.status === 'HandedOver' || p.status === 'Closed').length,
  );

  agreementDocFor(projectId: string): string | null {
    const ag = this.store.state().agreements.find((a) => a.projectId === projectId);
    return ag?.agreementDocumentName ?? null;
  }

  localeLabel(code: string): string {
    if (code === 'ta') return 'தமிழ் (Tamil)';
    if (code === 'si') return 'සිංහල (Sinhala)';
    return 'English';
  }
}
