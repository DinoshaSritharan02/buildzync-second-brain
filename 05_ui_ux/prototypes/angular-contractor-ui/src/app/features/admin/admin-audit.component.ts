import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { MockCommercialGovernanceService } from '../../mock-api/mock-commercial-governance.service';
import { formatDateTime } from '../../core/formatters';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { ADMIN_SHARED_STYLES, triggerCsvDownload } from './admin-shared';

@Component({
  selector: 'app-admin-audit',
  standalone: true,
  imports: [FormsModule, BzIconComponent],
  template: `
    <div class="ap-breadcrumb">
      <span>Platform Admin</span>
      <span>&rsaquo;</span>
      @if (selectedEvent()) {
        <a style="cursor: pointer;" (click)="selectedEventId.set(null)">Audit Logs</a>
        <span>&rsaquo;</span>
        <span class="ap-crumb-cur">{{ selectedEvent()?.id?.toUpperCase() }}</span>
      } @else {
        <span class="ap-crumb-cur">Audit Logs</span>
      }
    </div>

    <div class="ap-page-head">
      <div>
        <h1 class="ap-title">Immutable Governance Audit Log</h1>
        <p class="ap-sub">Immutable activity history for privileged access and administrative decisions.</p>
      </div>
      <button type="button" class="bz-btn bz-btn-secondary" (click)="exportCsv()">
        <app-bz-icon name="download" [size]="15" /> Export (authorised)
      </button>
    </div>

    @if (!selectedEvent()) {
      <div class="ap-card" style="padding: 0; overflow: visible;">
        <div style="padding: 16px 20px 0;">
          <div class="ap-underline-tabs" style="margin-bottom: 14px;">
            <button type="button" class="ap-underline-tab" [class.is-active]="tab() === 'activity'" (click)="tab.set('activity')">
              Activity log
            </button>
            <button type="button" class="ap-underline-tab" [class.is-active]="tab() === 'signin'" (click)="tab.set('signin')">
              Sign-in events
            </button>
            <button type="button" class="ap-underline-tab" [class.is-active]="tab() === 'access'" (click)="tab.set('access')">
              Access decisions
            </button>
          </div>

          <div class="ap-toolbar">
            <div class="aud-toolbar-left">
              <div class="ap-search-box">
                <span class="ap-search-icon"><app-bz-icon name="search" [size]="16" /></span>
                <input
                  [ngModel]="searchQuery()"
                  (ngModelChange)="searchQuery.set($event)"
                  placeholder="Search by actor / action / event ID..."
                />
              </div>

              <div class="aud-filter-wrap">
                <button
                  type="button"
                  class="aud-filter-btn"
                  [class.has-active]="activeFilterCount() > 0"
                  (click)="filterMenuOpen.set(!filterMenuOpen())"
                  aria-label="Filter audit events by outcome and entity"
                >
                  <app-bz-icon name="filter" [size]="15" />
                  <span>Filter</span>
                  @if (activeFilterCount() > 0) {
                    <span class="aud-filter-badge">{{ activeFilterCount() }}</span>
                  }
                </button>

                <div class="aud-filter-popover" [class.is-open]="filterMenuOpen()">
                  <div class="flex-between mb-3">
                    <strong class="text-xs" style="letter-spacing: 0.04em; text-transform: uppercase; color: var(--bz-text-muted);">
                      Filter Audit Log
                    </strong>
                    @if (activeFilterCount() > 0) {
                      <button type="button" class="ap-action-link" style="font-size: 12px; padding: 2px 6px;" (click)="clearFilters()">
                        Reset
                      </button>
                    }
                  </div>

                  <div class="mb-3">
                    <div class="aud-filter-section-lbl">Outcome</div>
                    <div class="aud-chip-group">
                      @for (opt of outcomeOptions; track opt.key) {
                        <button
                          type="button"
                          class="aud-chip-opt"
                          [class.is-active]="outcomeFilter() === opt.key"
                          (click)="outcomeFilter.set(opt.key)"
                        >
                          {{ opt.label }}
                        </button>
                      }
                    </div>
                  </div>

                  <div>
                    <div class="aud-filter-section-lbl">Target Entity</div>
                    <div class="aud-ent-dropdown">
                      <button
                        type="button"
                        class="aud-ent-trigger"
                        [class.is-open]="entityMenuOpen()"
                        (click)="entityMenuOpen.set(!entityMenuOpen())"
                      >
                        <span>{{ entityFilter() === 'ALL' ? 'All Entities' : entityFilter() }}</span>
                        <span class="aud-ent-caret">{{ entityMenuOpen() ? '&#9652;' : '&#9662;' }}</span>
                      </button>
                      @if (entityMenuOpen()) {
                        <div class="aud-ent-menu">
                          <button
                            type="button"
                            class="aud-ent-opt"
                            [class.is-active]="entityFilter() === 'ALL'"
                            (click)="selectEntity('ALL')"
                          >
                            All Entities
                          </button>
                          @for (ent of targetEntities(); track ent) {
                            <button
                              type="button"
                              class="aud-ent-opt"
                              [class.is-active]="entityFilter() === ent"
                              (click)="selectEntity(ent)"
                            >
                              {{ ent }}
                            </button>
                          }
                        </div>
                      }
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <span class="ap-badge ap-badge--slate">Read-only records</span>
          </div>
        </div>

        <div class="ap-table-wrap">
          <table class="ap-table">
            <thead>
              <tr>
                <th>Audit ID</th>
                <th>Action</th>
                <th>Actor</th>
                <th>Target</th>
                <th>Outcome</th>
                <th>Recorded</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              @for (ev of filteredEvents(); track ev.id) {
                <tr>
                  <td><span class="ap-id-link" (click)="selectedEventId.set(ev.id)">{{ ev.id.toUpperCase() }}</span></td>
                  <td><strong>{{ ev.actionType }}</strong></td>
                  <td>{{ ev.actorName }}</td>
                  <td class="text-xs text-muted">{{ ev.targetEntity }} &middot; {{ ev.targetRecordId }}</td>
                  <td>
                    <span
                      class="ap-badge"
                      [class.ap-badge--green]="ev.outcome === 'Success'"
                      [class.ap-badge--red]="ev.outcome !== 'Success'"
                    >
                      {{ ev.outcome === 'Success' ? 'Succeeded' : ev.outcome }}
                    </span>
                  </td>
                  <td class="text-xs text-muted">{{ formatDt(ev.timestamp) }}</td>
                  <td>
                    <button type="button" class="ap-action-link" (click)="selectedEventId.set(ev.id)">View &rarr;</button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="text-center text-muted" style="padding: 32px;">No audit events match your filter.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    } @else if (selectedEvent(); as ev) {
      <!-- IMMUTABLE DETAIL VIEW (Matches image 20.png) -->
      <div class="ap-card">
        <div class="flex-between mb-4">
          <div>
            <h2 style="margin: 0; font-size: 20px; font-weight: 800; color: #0F172A;">Audit event {{ ev.id.toUpperCase() }}</h2>
            <div class="text-xs text-muted">A non-editable security &amp; governance action record</div>
          </div>
          <button type="button" class="bz-btn bz-btn-secondary" (click)="selectedEventId.set(null)">&larr; Back to Audit Log</button>
        </div>

        <div class="aud-kv-list mb-4">
          <div class="aud-kv-row">
            <span class="text-muted">Event Action</span>
            <strong>{{ ev.actionType }}</strong>
          </div>
          <div class="aud-kv-row">
            <span class="text-muted">Actor</span>
            <strong>{{ ev.actorName }} / {{ ev.actorRole }}</strong>
          </div>
          <div class="aud-kv-row">
            <span class="text-muted">Target</span>
            <strong>{{ ev.targetEntity }} &middot; {{ ev.targetRecordId }}</strong>
          </div>
          <div class="aud-kv-row">
            <span class="text-muted">Correlation Ref</span>
            <strong><code>{{ ev.correlationId }}</code></strong>
          </div>
          <div class="aud-kv-row">
            <span class="text-muted">Outcome</span>
            <span class="ap-badge" [class.ap-badge--green]="ev.outcome === 'Success'" [class.ap-badge--red]="ev.outcome !== 'Success'">
              {{ ev.outcome }}
            </span>
          </div>
          <div class="aud-kv-row">
            <span class="text-muted">Details / Reason</span>
            <strong>{{ ev.details }}</strong>
          </div>
          <div class="aud-kv-row" style="border-bottom: none;">
            <span class="text-muted">Recorded at</span>
            <strong>{{ formatDt(ev.timestamp) }}</strong>
          </div>
        </div>

        <div class="ap-banner ap-banner--blue" style="margin-bottom: 0;">
          <div class="ap-banner-left">
            <app-bz-icon name="lock" [size]="15" />
            <span>Audit events are append-only and cannot be modified or deleted by administrators.</span>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    ADMIN_SHARED_STYLES,
    `
      .aud-kv-list { border: 1px solid #F1F5F9; border-radius: 10px; overflow: hidden; }
      .aud-kv-row {
        display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
        padding: 13px 16px; border-bottom: 1px solid #F1F5F9; font-size: 13.5px;
      }
      .aud-toolbar-left { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 260px; }
      .aud-toolbar-left .ap-search-box { flex: 1; max-width: 400px; }
      .aud-filter-wrap { position: relative; flex-shrink: 0; padding-bottom: 6px; margin-bottom: -6px; }
      .aud-filter-btn {
        height: 40px; padding: 0 14px; border-radius: var(--bz-radius-sm);
        border: 1px solid var(--bz-border-strong);
        background: rgba(255, 255, 255, 0.82); backdrop-filter: blur(10px);
        color: var(--bz-navy); font-size: 13.5px; font-weight: 700; cursor: pointer;
        display: inline-flex; align-items: center; gap: 8px;
        transition: all 0.15s var(--bz-ease);
      }
      .aud-filter-btn:hover { background: #FFFFFF; border-color: var(--bz-orange); color: var(--bz-orange-hover); }
      .aud-filter-btn.has-active {
        border-color: var(--bz-orange); background: rgba(255, 244, 232, 0.9); color: var(--bz-orange-hover);
      }
      .aud-filter-badge {
        min-width: 19px; height: 19px; padding: 0 5px; border-radius: 999px;
        background: var(--bz-orange); color: #FFFFFF; font-size: 11px; font-weight: 800;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .aud-filter-popover {
        position: absolute; left: 0; top: 44px; width: 296px; max-width: calc(100vw - 48px); z-index: 60;
        padding: 16px; border-radius: var(--bz-radius-md);
        background: rgba(255, 255, 255, 0.94);
        backdrop-filter: blur(20px) saturate(170%);
        -webkit-backdrop-filter: blur(20px) saturate(170%);
        border: 1px solid rgba(255, 255, 255, 0.95);
        box-shadow: var(--bz-shadow-lg);
        opacity: 0; visibility: hidden; transform: translateY(-6px); pointer-events: none;
        transition: opacity 0.16s var(--bz-ease), transform 0.16s var(--bz-ease), visibility 0.16s;
      }
      .aud-filter-wrap:hover .aud-filter-popover,
      .aud-filter-wrap:focus-within .aud-filter-popover,
      .aud-filter-popover.is-open {
        opacity: 1; visibility: visible; transform: translateY(0); pointer-events: auto;
      }
      .aud-filter-section-lbl {
        font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em;
        color: var(--bz-text-muted); margin-bottom: 7px;
      }
      .aud-chip-group { display: flex; flex-wrap: wrap; gap: 6px; }
      .aud-chip-opt {
        border: 1px solid var(--bz-border); background: rgba(248, 250, 252, 0.85);
        color: var(--bz-text-secondary); border-radius: 999px; padding: 5px 11px;
        font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.14s;
      }
      .aud-chip-opt:hover { border-color: var(--bz-orange-border); color: var(--bz-orange-hover); background: #FFFFFF; }
      .aud-chip-opt.is-active {
        background: linear-gradient(135deg, var(--bz-orange) 0%, #FF962E 100%);
        border-color: transparent; color: #FFFFFF; font-weight: 700;
        box-shadow: 0 3px 10px rgba(255, 122, 0, 0.24);
      }
      .aud-ent-dropdown { position: relative; }
      .aud-ent-trigger {
        width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 9px 12px; border-radius: var(--bz-radius-sm); font-size: 13px; font-weight: 600;
        color: var(--bz-navy); background: rgba(255, 255, 255, 0.88);
        border: 1px solid var(--bz-border); cursor: pointer; transition: border-color 0.15s, box-shadow 0.15s;
      }
      .aud-ent-trigger:hover, .aud-ent-trigger.is-open {
        border-color: var(--bz-orange-border); box-shadow: 0 0 0 3px rgba(255, 122, 0, 0.1);
      }
      .aud-ent-caret { font-size: 11px; color: var(--bz-text-muted); }
      .aud-ent-menu {
        margin-top: 6px; max-height: 160px; overflow-y: auto; display: flex; flex-direction: column; gap: 3px;
        padding: 6px; border-radius: var(--bz-radius-sm);
        background: rgba(255, 255, 255, 0.96); backdrop-filter: blur(16px);
        border: 1px solid var(--bz-border); box-shadow: var(--bz-shadow-sm);
      }
      .aud-ent-opt {
        width: 100%; text-align: left; border: none; background: transparent;
        color: var(--bz-text-secondary); padding: 7px 10px; border-radius: 6px;
        font-size: 12.5px; font-weight: 500; cursor: pointer; transition: background 0.12s, color 0.12s;
      }
      .aud-ent-opt:hover { background: var(--bz-orange-soft); color: var(--bz-orange-hover); }
      .aud-ent-opt.is-active {
        background: linear-gradient(135deg, var(--bz-orange) 0%, #FF962E 100%);
        color: #FFFFFF; font-weight: 700;
      }
    `,
  ],
})
export class AdminAuditComponent {
  readonly store = inject(BuildZyncStoreService);
  private readonly gov = inject(MockCommercialGovernanceService);
  readonly formatDt = formatDateTime;

  readonly tab = signal<'activity' | 'signin' | 'access'>('activity');
  readonly selectedEventId = signal<string | null>(null);
  readonly filterMenuOpen = signal(false);
  readonly entityMenuOpen = signal(false);
  readonly outcomeFilter = signal<'ALL' | 'Success' | 'Failed'>('ALL');
  readonly entityFilter = signal('ALL');
  readonly searchQuery = signal('');

  readonly outcomeOptions = [
    { key: 'ALL', label: 'All' },
    { key: 'Success', label: 'Succeeded' },
    { key: 'Failed', label: 'Failed / Denied' },
  ] as const;

  readonly targetEntities = computed(() =>
    Array.from(new Set(this.store.state().auditEvents.map((e) => e.targetEntity))).sort(),
  );

  readonly activeFilterCount = computed(
    () => (this.outcomeFilter() !== 'ALL' ? 1 : 0) + (this.entityFilter() !== 'ALL' ? 1 : 0),
  );

  readonly filteredEvents = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const t = this.tab();
    const of = this.outcomeFilter();
    const ef = this.entityFilter();
    return this.store.state().auditEvents.filter((ev) => {
      if (t === 'signin' && !ev.actionType.includes('MFA') && !ev.actionType.includes('SIGN') && !ev.actionType.includes('LOGIN')) {
        return false;
      }
      if (
        t === 'access' &&
        !ev.actionType.includes('RESTRICT') &&
        !ev.actionType.includes('DENIED') &&
        !ev.actionType.includes('VERIFICATION') &&
        !ev.actionType.includes('REACTIVAT')
      ) {
        return false;
      }
      if (of === 'Success' && ev.outcome !== 'Success') return false;
      if (of === 'Failed' && ev.outcome === 'Success') return false;
      if (ef !== 'ALL' && ev.targetEntity !== ef) return false;
      if (!q) return true;
      return (
        ev.id.toLowerCase().includes(q) ||
        ev.actorName.toLowerCase().includes(q) ||
        ev.actionType.toLowerCase().includes(q) ||
        ev.details.toLowerCase().includes(q)
      );
    });
  });

  selectEntity(ent: string): void {
    this.entityFilter.set(ent);
    this.entityMenuOpen.set(false);
  }

  clearFilters(): void {
    this.outcomeFilter.set('ALL');
    this.entityFilter.set('ALL');
    this.entityMenuOpen.set(false);
    this.filterMenuOpen.set(false);
  }

  readonly selectedEvent = computed(
    () => this.store.state().auditEvents.find((e) => e.id === this.selectedEventId()) ?? null,
  );

  exportCsv(): void {
    const rows = this.filteredEvents();
    this.gov.adminRecordAuditExport('CSV', rows.length);
    triggerCsvDownload(
      'buildzync-audit-log.csv',
      ['Audit ID', 'Timestamp', 'Actor', 'Role', 'Action', 'Entity', 'Target ID', 'Outcome', 'Details'],
      rows.map((e) => [e.id, e.timestamp, e.actorName, e.actorRole, e.actionType, e.targetEntity, e.targetRecordId, e.outcome, e.details]),
    );
  }
}
