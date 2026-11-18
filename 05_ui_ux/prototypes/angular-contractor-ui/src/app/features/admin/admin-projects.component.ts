import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { formatDateShort } from '../../core/formatters';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { ADMIN_SHARED_STYLES } from './admin-shared';

@Component({
  selector: 'app-admin-projects',
  standalone: true,
  imports: [FormsModule, RouterLink, BzIconComponent],
  template: `
    <div class="ap-breadcrumb">
      <span>Platform Admin</span>
      <span>&rsaquo;</span>
      @if (selectedProjectId()) {
        <a style="cursor: pointer;" (click)="selectedProjectId.set(null)">Projects Overview</a>
        <span>&rsaquo;</span>
        <span class="ap-crumb-cur">{{ selectedProject()?.id?.toUpperCase() }}</span>
      } @else {
        <span class="ap-crumb-cur">Projects</span>
      }
    </div>

    <div class="ap-page-head">
      <div>
        <h1 class="ap-title">Projects Overview</h1>
        <p class="ap-sub">Privacy-limited overview of project status and permitted administrative references. Construction decisions remain with their authorised owners.</p>
      </div>
      @if (selectedProjectId()) {
        <button type="button" class="bz-btn bz-btn-secondary" (click)="selectedProjectId.set(null)">
          &larr; Back to Project Registry
        </button>
      }
    </div>

    <!-- Read-only Governance Lock Callout (Matches image 45 & 47) -->
    <div class="ap-banner ap-banner--blue">
      <div class="ap-banner-left">
        <app-bz-icon name="lock" [size]="16" />
        <span>
          <strong>Read-only project monitoring</strong> — Project IDs, lifecycle states and limited participant references only.
          Private quotations, BOQs, budgets, drawings and contracts are <strong>Privacy Redacted</strong>.
        </span>
      </div>
      <span class="ap-badge ap-badge--blue">Metadata Only</span>
    </div>

    @if (!selectedProjectId()) {
      <!-- REGISTRY LIST MODE (Matches image 45.png) -->
      <div class="ap-kpi-strip">
        <div class="ap-kpi-cell">
          <div class="ap-kpi-top"><span class="ap-icon-box ap-icon-box--orange"><app-bz-icon name="briefcase" [size]="17" /></span></div>
          <span class="ap-kpi-label">Registered Projects</span>
          <span class="ap-kpi-val">{{ counts().total }}</span>
        </div>
        <div class="ap-kpi-cell">
          <div class="ap-kpi-top"><span class="ap-icon-box ap-icon-box--orange"><app-bz-icon name="chart" [size]="17" /></span></div>
          <span class="ap-kpi-label">Active Projects</span>
          <span class="ap-kpi-val">{{ counts().active }}</span>
        </div>
        <div class="ap-kpi-cell">
          <div class="ap-kpi-top"><span class="ap-icon-box ap-icon-box--green"><app-bz-icon name="shield" [size]="17" /></span></div>
          <span class="ap-kpi-label">Completed / Handed Over</span>
          <span class="ap-kpi-val">{{ counts().completed }}</span>
        </div>
        <div class="ap-kpi-cell">
          <div class="ap-kpi-top"><span class="ap-icon-box ap-icon-box--amber"><app-bz-icon name="alert" [size]="17" /></span></div>
          <span class="ap-kpi-label">Draft / On Hold / Review</span>
          <span class="ap-kpi-val">{{ counts().holdOrDraft }}</span>
        </div>
      </div>

      <div class="ap-card" style="padding: 0; overflow: visible;">
        <div style="padding: 16px 20px; border-bottom: 1px solid var(--bz-border);">
          <div class="flex-between flex-wrap mb-3" style="gap: 10px;">
            <div>
              <h2 style="margin: 0; font-size: 16.5px; font-weight: 800; color: var(--bz-text);">Project registry</h2>
              <div class="text-xs text-muted">Authorised overview only. Select a record to inspect its permitted metadata.</div>
            </div>
            <span class="ap-badge ap-badge--slate">{{ filteredProjects().length }} total</span>
          </div>

          <div class="ap-toolbar" style="margin-bottom: 0;">
            <div class="ap-search-box">
              <span class="ap-search-icon"><app-bz-icon name="search" [size]="16" /></span>
              <input
                [ngModel]="searchQuery()"
                (ngModelChange)="searchQuery.set($event)"
                placeholder="Search by project ID or permitted name..."
              />
            </div>

            <div class="prj-filter-wrap">
              <button
                type="button"
                class="prj-filter-btn"
                [class.has-active]="activeFilterCount() > 0"
                (click)="filterMenuOpen.set(!filterMenuOpen())"
                aria-label="Filter projects by status and district"
              >
                <app-bz-icon name="filter" [size]="15" />
                <span>Filter</span>
                @if (activeFilterCount() > 0) {
                  <span class="prj-filter-badge">{{ activeFilterCount() }}</span>
                }
              </button>

              <div class="prj-filter-popover" [class.is-open]="filterMenuOpen()">
                <div class="flex-between mb-3">
                  <strong class="text-xs" style="letter-spacing: 0.04em; text-transform: uppercase; color: var(--bz-text-muted);">
                    Filter Projects
                  </strong>
                  @if (activeFilterCount() > 0) {
                    <button type="button" class="ap-action-link" style="font-size: 12px; padding: 2px 6px;" (click)="clearFilters()">
                      Reset
                    </button>
                  }
                </div>

                <div class="mb-3">
                  <div class="prj-filter-section-lbl">Lifecycle State</div>
                  <div class="prj-chip-group">
                    @for (tab of statusTabs; track tab.key) {
                      <button
                        type="button"
                        class="prj-chip-opt"
                        [class.is-active]="lifecycleFilter() === tab.key"
                        (click)="lifecycleFilter.set(tab.key)"
                      >
                        {{ tab.label }}
                      </button>
                    }
                  </div>
                </div>

                <div>
                  <div class="prj-filter-section-lbl">District</div>
                  <div class="prj-district-dropdown">
                    <button
                      type="button"
                      class="prj-district-trigger"
                      [class.is-open]="districtMenuOpen()"
                      (click)="districtMenuOpen.set(!districtMenuOpen())"
                    >
                      <span>{{ districtFilter() === 'ALL' ? 'All Districts' : districtFilter() }}</span>
                      <span class="prj-district-caret">{{ districtMenuOpen() ? '&#9652;' : '&#9662;' }}</span>
                    </button>
                    @if (districtMenuOpen()) {
                      <div class="prj-district-menu">
                        <button
                          type="button"
                          class="prj-district-opt"
                          [class.is-active]="districtFilter() === 'ALL'"
                          (click)="selectDistrict('ALL')"
                        >
                          All Districts
                        </button>
                        @for (d of districts(); track d) {
                          <button
                            type="button"
                            class="prj-district-opt"
                            [class.is-active]="districtFilter() === d"
                            (click)="selectDistrict(d)"
                          >
                            {{ d }}
                          </button>
                        }
                      </div>
                    }
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="ap-table-wrap" style="border-bottom-left-radius: var(--bz-radius-lg); border-bottom-right-radius: var(--bz-radius-lg);">
          <table class="ap-table">
            <thead>
              <tr>
                <th>Project ID</th>
                <th>Project Reference</th>
                <th>Lifecycle State</th>
                <th>District</th>
                <th>Commercial Data</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              @for (p of filteredProjects(); track p.id) {
                <tr>
                  <td>
                    <span class="ap-id-link" (click)="openPreviewModal(p.id)">{{ p.id.toUpperCase() }}</span>
                  </td>
                  <td>
                    <strong>{{ p.title }}</strong>
                    <div class="text-xs text-muted">Metadata only &middot; read-only</div>
                  </td>
                  <td>
                    <span [class]="lifecycleBadge(p.status)">{{ p.status }}</span>
                  </td>
                  <td>{{ p.district }}</td>
                  <td>
                    <span class="ap-badge ap-badge--slate">Privacy Redacted</span>
                  </td>
                  <td>
                    <button type="button" class="ap-action-link" (click)="openPreviewModal(p.id)">
                      View &rarr;
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    } @else if (selectedProject(); as proj) {
      <!-- METADATA DETAIL SCREEN (Matches image 47.png) -->
      <div class="ap-grid-detail">
        <div class="ap-card">
          <div class="flex-row mb-4" style="gap: 14px;">
            <span class="ap-icon-box ap-icon-box--orange" style="width: 48px; height: 48px;">
              <app-bz-icon name="briefcase" [size]="22" />
            </span>
            <div>
              <div class="text-xs font-bold" style="color: var(--bz-orange-hover);">PROJECT &middot; {{ proj.id.toUpperCase() }}</div>
              <h2 style="margin: 2px 0 0; font-size: 20px; font-weight: 800; color: #0F172A;">{{ proj.title }}</h2>
              <div class="text-xs text-muted">Selected project record &middot; metadata only &middot; last updated {{ formatDt(proj.createdAt) }}</div>
            </div>
          </div>

          <div class="ap-underline-tabs">
            <button type="button" class="ap-underline-tab" [class.is-active]="detailTab() === 'overview'" (click)="detailTab.set('overview')">
              Overview
            </button>
            <button type="button" class="ap-underline-tab" [class.is-active]="detailTab() === 'participants'" (click)="detailTab.set('participants')">
              Participants
            </button>
            <button type="button" class="ap-underline-tab" [class.is-active]="detailTab() === 'history'" (click)="detailTab.set('history')">
              Status History
            </button>
          </div>

          @if (detailTab() === 'overview') {
            <div class="flex-between mb-3">
              <strong style="color: #0F172A;">Project metadata summary</strong>
              <span class="text-xs text-muted">No project-edit capabilities</span>
            </div>
            <div class="ap-kv-grid mb-4">
              <div class="ap-kv-box">
                <div class="ap-kv-label">Project ID</div>
                <div class="ap-kv-val">{{ proj.id.toUpperCase() }}</div>
              </div>
              <div class="ap-kv-box">
                <div class="ap-kv-label">Lifecycle Status</div>
                <span [class]="lifecycleBadge(proj.status)">{{ proj.status }}</span>
              </div>
              <div class="ap-kv-box">
                <div class="ap-kv-label">Creation Date</div>
                <div class="ap-kv-val">{{ formatDt(proj.createdAt) }}</div>
              </div>
              <div class="ap-kv-box">
                <div class="ap-kv-label">District</div>
                <div class="ap-kv-val">{{ proj.district }}</div>
              </div>
              <div class="ap-kv-box">
                <div class="ap-kv-label">Category</div>
                <div class="ap-kv-val">{{ proj.category }}</div>
              </div>
              <div class="ap-kv-box">
                <div class="ap-kv-label">Private Street Address / Budget</div>
                <div class="ap-kv-val" style="color: #64748B;">Privacy Redacted</div>
              </div>
            </div>

            <div class="ap-banner ap-banner--blue" style="margin-bottom: 0;">
              <div class="ap-banner-left">
                <app-bz-icon name="lock" [size]="15" />
                <span>
                  <strong>Protected information:</strong> Private project files, drawings, quotes, BOQ, agreements, LKR budgets and chat remain inaccessible to Platform Admin.
                </span>
              </div>
            </div>
          } @else if (detailTab() === 'participants') {
            <div class="ap-kv-grid">
              <div class="ap-kv-box">
                <div class="ap-kv-label">Project Owner Reference</div>
                <div class="ap-kv-val">{{ proj.ownerName || 'Confidential Owner' }}</div>
                <div class="text-xs text-muted mt-1">Direct contact &amp; billing details hidden</div>
              </div>
              <div class="ap-kv-box">
                <div class="ap-kv-label">Assigned Contractor Org</div>
                <div class="ap-kv-val">{{ proj.awardedContractorName || 'Pending Assignment' }}</div>
                <div class="text-xs text-muted mt-1">Internal site team scoped by Contractor PM</div>
              </div>
            </div>
          } @else {
            @for (h of selectedProjectHistory(); track h.id) {
              <div class="usr-hist-row">
                <span class="ap-badge ap-badge--blue">{{ h.actionType }}</span>
                <div style="flex: 1;">
                  <div class="text-sm font-bold">{{ h.actorName }} ({{ h.actorRole }})</div>
                  <div class="text-xs text-muted">{{ h.details }}</div>
                </div>
                <span class="text-xs text-muted">{{ formatDt(h.timestamp) }}</span>
              </div>
            } @empty {
              <div class="text-xs text-muted">Initial registration status ({{ proj.status }}) logged on {{ formatDt(proj.createdAt) }}.</div>
            }
          }
        </div>

        <!-- Right Sidebar Card (Matches image 47.png) -->
        <div class="ap-card">
          <h3 style="margin: 0 0 12px; font-size: 16px; font-weight: 800; color: #0F172A;">Monitoring permissions</h3>
          <div class="ap-banner ap-banner--green" style="margin-bottom: 10px;">
            <span><strong>Allowed:</strong> project ID, lifecycle, district, permitted company/owner names.</span>
          </div>
          <div class="ap-banner ap-banner--red" style="margin-bottom: 16px;">
            <span><strong>Restricted:</strong> drawings, budgets, quotations, agreements, private messages.</span>
          </div>

          <h4 style="margin: 0 0 10px; font-size: 13.5px; font-weight: 800; color: #0F172A;">Quick links</h4>
          <a routerLink="/admin/audit" class="ap-kv-box flex-between" style="text-decoration: none;">
            <span class="flex-row text-sm font-bold" style="gap: 8px; color: #0F172A;">
              <app-bz-icon name="lock" [size]="15" /> Audit / Access Events
            </span>
            <span class="ap-id-link">View &rarr;</span>
          </a>
        </div>
      </div>
    }

    <!-- Project Metadata Preview Confirmation Modal (Matches image 12.png) -->
    @if (previewProjectId(); as pid) {
      @if (previewProject(); as p) {
        <div class="ap-modal-backdrop" (click)="previewProjectId.set(null)">
          <div class="ap-modal" (click)="$event.stopPropagation()">
            <div class="flex-between mb-2">
              <span class="text-xs font-bold" style="color: var(--bz-orange-hover);">BUILDZYNC - PROJECT OVERSIGHT</span>
              <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" (click)="previewProjectId.set(null)">
                <app-bz-icon name="x" [size]="16" />
              </button>
            </div>
            <h2 style="margin: 0 0 14px; font-size: 20px; font-weight: 800; color: #0F172A;">Project metadata preview</h2>

            <div class="ap-banner ap-banner--blue" style="margin-bottom: 14px;">
              <div class="ap-banner-left">
                <app-bz-icon name="shield" [size]="16" />
                <strong>{{ p.id.toUpperCase() }} &middot; {{ p.title }}</strong>
              </div>
            </div>

            <div class="ap-kv-box mb-3">
              <div class="ap-kv-label">Source record</div>
              <div class="text-sm font-bold" style="color: #0F172A;">
                Lifecycle: {{ p.status }} &middot; District: {{ p.district }} &middot; Commercial figures redacted
              </div>
            </div>

            <div class="text-xs text-muted mb-4">
              Only permitted metadata will be opened. Private Owner LKR budgets and site addresses remain restricted.
            </div>

            <div class="flex-between" style="justify-content: flex-end; gap: 10px;">
              <button type="button" class="bz-btn bz-btn-secondary" (click)="previewProjectId.set(null)">Cancel</button>
              <button type="button" class="bz-btn bz-btn-primary" (click)="confirmOpenMetadata(pid)">
                View Metadata
              </button>
            </div>
          </div>
        </div>
      }
    }
  `,
  styles: [
    ADMIN_SHARED_STYLES,
    `
      .usr-hist-row {
        display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #F1F5F9;
      }
      .usr-hist-row:last-child { border-bottom: none; }
      .prj-filter-wrap {
        position: relative; flex-shrink: 0; padding-bottom: 6px; margin-bottom: -6px;
      }
      .prj-filter-btn {
        height: 40px; padding: 0 14px; border-radius: var(--bz-radius-sm);
        border: 1px solid var(--bz-border-strong);
        background: rgba(255, 255, 255, 0.84); backdrop-filter: blur(10px);
        color: var(--bz-navy); font-size: 13.5px; font-weight: 700; cursor: pointer;
        display: inline-flex; align-items: center; gap: 8px;
        transition: all 0.15s var(--bz-ease);
      }
      .prj-filter-wrap:hover .prj-filter-btn,
      .prj-filter-btn:hover,
      .prj-filter-btn.has-active {
        background: rgba(255, 244, 232, 0.92); border-color: var(--bz-orange); color: var(--bz-orange-hover);
      }
      .prj-filter-badge {
        min-width: 19px; height: 19px; padding: 0 5px; border-radius: 999px;
        background: var(--bz-orange); color: #FFFFFF; font-size: 11px; font-weight: 800;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .prj-filter-popover {
        display: none; position: absolute; right: 0; top: 44px; width: 288px; z-index: 60;
        padding: 15px 16px; border-radius: var(--bz-radius-md);
        background: rgba(255, 255, 255, 0.95);
        backdrop-filter: blur(22px) saturate(170%);
        -webkit-backdrop-filter: blur(22px) saturate(170%);
        border: 1px solid rgba(255, 255, 255, 0.95);
        box-shadow: var(--bz-shadow-lg);
      }
      .prj-filter-wrap:hover .prj-filter-popover,
      .prj-filter-wrap:focus-within .prj-filter-popover,
      .prj-filter-popover.is-open {
        display: block;
      }
      .prj-filter-section-lbl {
        font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em;
        color: var(--bz-text-muted); margin-bottom: 7px;
      }
      .prj-chip-group { display: flex; flex-wrap: wrap; gap: 6px; }
      .prj-chip-opt {
        border: 1px solid var(--bz-border); background: rgba(248, 250, 252, 0.85);
        color: var(--bz-text-secondary); border-radius: 999px; padding: 5px 11px;
        font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.14s;
      }
      .prj-chip-opt:hover { border-color: var(--bz-orange-border); color: var(--bz-orange-hover); background: #FFFFFF; }
      .prj-chip-opt.is-active {
        background: linear-gradient(135deg, var(--bz-orange) 0%, #FF962E 100%);
        border-color: transparent; color: #FFFFFF; font-weight: 700;
        box-shadow: 0 3px 10px rgba(255, 122, 0, 0.24);
      }
      .prj-district-dropdown { position: relative; }
      .prj-district-trigger {
        width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 9px 12px; border-radius: var(--bz-radius-sm); font-size: 13px; font-weight: 600;
        color: var(--bz-navy); background: rgba(255, 255, 255, 0.88);
        border: 1px solid var(--bz-border); cursor: pointer; transition: border-color 0.15s, box-shadow 0.15s;
      }
      .prj-district-trigger:hover, .prj-district-trigger.is-open {
        border-color: var(--bz-orange-border); box-shadow: 0 0 0 3px rgba(255, 122, 0, 0.1);
      }
      .prj-district-caret { font-size: 11px; color: var(--bz-text-muted); }
      .prj-district-menu {
        margin-top: 6px; max-height: 170px; overflow-y: auto; display: flex; flex-direction: column; gap: 3px;
        padding: 6px; border-radius: var(--bz-radius-sm);
        background: rgba(255, 255, 255, 0.96); backdrop-filter: blur(16px);
        border: 1px solid var(--bz-border); box-shadow: var(--bz-shadow-sm);
      }
      .prj-district-opt {
        width: 100%; text-align: left; border: none; background: transparent;
        color: var(--bz-text-secondary); padding: 7px 10px; border-radius: 6px;
        font-size: 12.5px; font-weight: 500; cursor: pointer; transition: background 0.12s, color 0.12s;
      }
      .prj-district-opt:hover { background: var(--bz-orange-soft); color: var(--bz-orange-hover); }
      .prj-district-opt.is-active {
        background: linear-gradient(135deg, var(--bz-orange) 0%, #FF962E 100%);
        color: #FFFFFF; font-weight: 700;
      }
    `,
  ],
})
export class AdminProjectsComponent {
  readonly store = inject(BuildZyncStoreService);
  readonly formatDt = formatDateShort;

  readonly selectedProjectId = signal<string | null>(null);
  readonly previewProjectId = signal<string | null>(null);
  readonly detailTab = signal<'overview' | 'participants' | 'history'>('overview');
  readonly lifecycleFilter = signal<'ALL' | 'Draft' | 'Active' | 'OnHold' | 'Completed'>('ALL');
  readonly filterMenuOpen = signal(false);
  readonly districtMenuOpen = signal(false);

  readonly searchQuery = signal('');
  readonly districtFilter = signal('ALL');
  readonly activeFilterCount = computed(
    () => (this.lifecycleFilter() !== 'ALL' ? 1 : 0) + (this.districtFilter() !== 'ALL' ? 1 : 0),
  );

  readonly statusTabs = [
    { key: 'ALL', label: 'All Projects' },
    { key: 'Draft', label: 'Draft' },
    { key: 'Active', label: 'Active' },
    { key: 'OnHold', label: 'On Hold' },
    { key: 'Completed', label: 'Completed' },
  ] as const;

  readonly projects = computed(() => this.store.state().projects);
  readonly districts = computed(() => Array.from(new Set(this.projects().map((p) => p.district))).sort());

  readonly counts = computed(() => {
    const list = this.projects();
    return {
      total: list.length,
      active: list.filter((p) => p.status === 'Active').length,
      completed: list.filter((p) => p.status === 'Completed' || p.status === 'HandedOver').length,
      holdOrDraft: list.filter((p) => p.status === 'Draft' || p.status === 'OnHold' || p.status === 'TenderReady').length,
    };
  });

  readonly filteredProjects = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const lf = this.lifecycleFilter();
    const df = this.districtFilter();
    return this.projects().filter((p) => {
      if (lf !== 'ALL' && p.status !== lf) return false;
      if (df !== 'ALL' && p.district !== df) return false;
      if (!q) return true;
      return p.id.toLowerCase().includes(q) || p.title.toLowerCase().includes(q) || p.district.toLowerCase().includes(q);
    });
  });

  selectDistrict(value: string): void {
    this.districtFilter.set(value);
    this.districtMenuOpen.set(false);
  }

  clearFilters(): void {
    this.lifecycleFilter.set('ALL');
    this.districtFilter.set('ALL');
    this.districtMenuOpen.set(false);
  }

  readonly previewProject = computed(() => this.projects().find((p) => p.id === this.previewProjectId()) ?? null);
  readonly selectedProject = computed(() => this.projects().find((p) => p.id === this.selectedProjectId()) ?? null);
  readonly selectedProjectHistory = computed(() => {
    const pid = this.selectedProjectId();
    if (!pid) return [];
    return this.store.state().auditEvents.filter((ev) => ev.targetRecordId === pid);
  });

  openPreviewModal(projectId: string): void {
    this.previewProjectId.set(projectId);
  }

  confirmOpenMetadata(projectId: string): void {
    this.previewProjectId.set(null);
    this.detailTab.set('overview');
    this.selectedProjectId.set(projectId);
  }

  lifecycleBadge(status: string): string {
    if (status === 'Active') return 'ap-badge ap-badge--green';
    if (status === 'Completed' || status === 'HandedOver') return 'ap-badge ap-badge--blue';
    if (status === 'OnHold' || status === 'Cancelled') return 'ap-badge ap-badge--amber';
    return 'ap-badge ap-badge--slate';
  }
}
