import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { ADMIN_SHARED_STYLES } from './admin-shared';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [FormsModule, RouterLink, BzIconComponent],
  template: `
    <div class="ap-breadcrumb">
      <span>Platform Admin</span>
      <span>&rsaquo;</span>
      <span class="ap-crumb-cur">Dashboard</span>
    </div>

    <div class="ap-page-head">
      <div>
        <h1 class="ap-title">Platform Dashboard</h1>
        <p class="ap-sub">Here’s what’s happening across the BuildZync platform today.</p>
      </div>
      <div class="dash-filter-wrap">
        <app-bz-icon name="calendar" [size]="15" style="color: #64748B;" />
        <select class="dash-period-select" [(ngModel)]="period" aria-label="Dashboard Timeframe">
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
          <option value="all">All Time</option>
        </select>
      </div>
    </div>

    <!-- 3-KPI Unified Horizon Strip -->
    <div class="ap-kpi-strip">
      <a routerLink="/admin/users" class="ap-kpi-cell is-clickable" style="text-decoration: none;">
        <div class="ap-kpi-top">
          <span class="ap-icon-box ap-icon-box--blue"><app-bz-icon name="users" [size]="18" /></span>
        </div>
        <span class="ap-kpi-label">Total Users</span>
        <span class="ap-kpi-val">{{ metrics().totalUsers }}</span>
        <span class="ap-growth-pill">&uarr; +12%</span>
      </a>

      <a routerLink="/admin/projects" class="ap-kpi-cell is-clickable" style="text-decoration: none;">
        <div class="ap-kpi-top">
          <span class="ap-icon-box ap-icon-box--blue"><app-bz-icon name="briefcase" [size]="18" /></span>
        </div>
        <span class="ap-kpi-label">Projects</span>
        <span class="ap-kpi-val">{{ metrics().projectsCount }}</span>
        <span class="ap-growth-pill">&uarr; +15%</span>
      </a>

      <a routerLink="/admin/verification" class="ap-kpi-cell is-clickable" style="text-decoration: none;">
        <div class="ap-kpi-top">
          <span class="ap-icon-box ap-icon-box--orange"><app-bz-icon name="shield" [size]="18" /></span>
        </div>
        <span class="ap-kpi-label">Pending Verification</span>
        <span class="ap-kpi-val ap-kpi-val--orange">{{ metrics().pendingVerifications }}</span>
        <span class="ap-kpi-meta">Needs admin review</span>
      </a>
    </div>

    <!-- Dual Analytics Charts Row (Matches image 38.png) -->
    <div class="dash-charts-grid">
      <!-- Left: Account Registrations Multi-Series Trend Chart -->
      <div class="ap-card">
        <div class="flex-between flex-wrap mb-3" style="gap: 10px;">
          <h2 class="dash-card-h2">Account Registrations</h2>
          <div class="dash-legend-inline">
            <span class="dash-dot-lbl"><i style="background: #FF7A00;"></i> Project Owners</span>
            <span class="dash-dot-lbl"><i style="background: #00A8FF;"></i> Main Contractors</span>
            <span class="dash-dot-lbl"><i style="background: #8B5CF6;"></i> Contractor Site Staff</span>
          </div>
        </div>

        <svg class="dash-line-svg" viewBox="0 0 640 220" role="img" aria-label="Account Registrations monthly chart">
          <defs>
            <linearGradient id="areaOwners" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FF7A00" stop-opacity="0.22" />
              <stop offset="100%" stop-color="#FF7A00" stop-opacity="0" />
            </linearGradient>
            <linearGradient id="areaContractors" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#00A8FF" stop-opacity="0.16" />
              <stop offset="100%" stop-color="#00A8FF" stop-opacity="0" />
            </linearGradient>
          </defs>

          <!-- Horizontal gridlines -->
          @for (g of gridLines; track g.y) {
            <line x1="42" [attr.y1]="g.y" x2="624" [attr.y2]="g.y" stroke="rgba(226, 232, 240, 0.7)" stroke-width="1" />
            <text x="34" [attr.y]="g.y + 4" text-anchor="end" font-size="11" fill="#94A3B8">{{ g.label }}</text>
          }

          <!-- Smooth curves & dots -->
          <path [attr.d]="ownersArea()" fill="url(#areaOwners)" />
          <path [attr.d]="contractorsArea()" fill="url(#areaContractors)" />

          <path [attr.d]="ownersPath()" fill="none" stroke="#FF7A00" stroke-width="2.5" stroke-linecap="round" />
          <path [attr.d]="contractorsPath()" fill="none" stroke="#00A8FF" stroke-width="2.5" stroke-linecap="round" />
          <path [attr.d]="staffPath()" fill="none" stroke="#8B5CF6" stroke-width="2.2" stroke-linecap="round" />

          @for (pt of chartPoints(); track pt.month) {
            <text [attr.x]="pt.x" y="210" text-anchor="middle" font-size="11" fill="#64748B">{{ pt.month }}</text>
            <circle [attr.cx]="pt.x" [attr.cy]="pt.ownerY" r="3.5" fill="#FFFFFF" stroke="#FF7A00" stroke-width="2" />
            <circle [attr.cx]="pt.x" [attr.cy]="pt.contractorY" r="3.5" fill="#FFFFFF" stroke="#00A8FF" stroke-width="2" />
            <circle [attr.cx]="pt.x" [attr.cy]="pt.staffY" r="3" fill="#FFFFFF" stroke="#8B5CF6" stroke-width="2" />
          }
        </svg>
      </div>

      <!-- Right: Live User Distribution SVG Donut Chart -->
      <div class="ap-card">
        <div class="flex-between mb-3">
          <h2 class="dash-card-h2">User Distribution</h2>
          <a routerLink="/admin/users" class="ap-action-link">Directory &rarr;</a>
        </div>

        <div class="dash-donut-wrap">
          <svg class="dash-donut-svg" viewBox="0 0 180 180" role="img" aria-label="User Distribution Donut">
            <circle cx="90" cy="90" r="64" fill="none" stroke="#F1F5F9" stroke-width="24" />
            @for (seg of donutSegments(); track seg.label) {
              <circle
                cx="90"
                cy="90"
                r="64"
                fill="none"
                [attr.stroke]="seg.color"
                stroke-width="24"
                [attr.stroke-dasharray]="seg.dashArray"
                [attr.stroke-dashoffset]="seg.dashOffset"
                transform="rotate(-90 90 90)"
              />
            }
            <text x="90" y="86" text-anchor="middle" font-size="24" font-weight="800" fill="#0F172A">
              {{ distributionTotal() }}
            </text>
            <text x="90" y="106" text-anchor="middle" font-size="12" font-weight="600" fill="#64748B">Users</text>
          </svg>

          <div class="dash-donut-legend">
            @for (seg of donutSegments(); track seg.label) {
              <div class="dash-leg-row">
                <span class="dash-dot-lbl"><i [style.background]="seg.color"></i> {{ seg.label }}</span>
                <span class="dash-leg-val">
                  <strong>{{ seg.count }}</strong>
                  <span class="text-muted">({{ seg.pct }}%)</span>
                </span>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    ADMIN_SHARED_STYLES,
    `
      .dash-filter-wrap {
        display: inline-flex; align-items: center; gap: 8px; background: #FFFFFF;
        border: 1px solid #CBD5E1; border-radius: 10px; padding: 0 12px; height: 38px;
      }
      .dash-period-select {
        border: none; background: transparent; font-size: 13px; font-weight: 600; color: #0F172A; outline: none; cursor: pointer;
      }
      .dash-charts-grid {
        display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(300px, 1fr); gap: 18px;
      }
      .dash-card-h2 { margin: 0; font-size: 16.5px; font-weight: 800; color: #0F172A; }
      .dash-legend-inline { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
      .dash-dot-lbl { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: #334155; }
      .dash-dot-lbl i { width: 9px; height: 9px; border-radius: 50%; display: inline-block; }
      .dash-line-svg { width: 100%; height: auto; display: block; }
      .dash-donut-wrap { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; justify-content: center; padding-top: 8px; }
      .dash-donut-svg { width: 170px; height: 170px; flex-shrink: 0; }
      .dash-donut-legend { flex: 1; min-width: 170px; display: flex; flex-direction: column; gap: 12px; }
      .dash-leg-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 13px; }
      .dash-leg-val { font-size: 13px; color: #0F172A; display: inline-flex; gap: 5px; }
      @media (max-width: 1020px) {
        .dash-charts-grid { grid-template-columns: 1fr; }
      }
    `,
  ],
})
export class AdminDashboardComponent {
  readonly store = inject(BuildZyncStoreService);
  period: '30d' | '90d' | 'all' = '30d';

  readonly gridLines = [
    { y: 24, label: '30' },
    { y: 62, label: '20' },
    { y: 100, label: '15' },
    { y: 138, label: '10' },
    { y: 176, label: '5' },
  ];

  readonly metrics = computed(() => {
    const s = this.store.state();
    const nonAdminUsers = s.users.filter((u) => u.accountCategory !== 'PlatformAdmin');
    return {
      totalUsers: s.users.length,
      projectsCount: s.projects.length,
      ownersCount: nonAdminUsers.filter((u) => u.accountCategory === 'ProjectOwner').length,
      contractorsCount: nonAdminUsers.filter((u) => u.accountCategory === 'ContractorPM').length,
      staffCount: nonAdminUsers.filter((u) => u.accountCategory === 'SiteEngineer' || u.accountCategory === 'SiteSupervisor').length,
      pendingVerifications: s.verificationRequests.filter(
        (v) => v.verificationState === 'Pending Review' || v.verificationState === 'Needs Information' || v.verificationState === 'Appealed',
      ).length,
    };
  });

  readonly chartPoints = computed(() => {
    const m = this.metrics();
    const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
    const ownerScale = Math.max(1, m.ownersCount);
    const conScale = Math.max(1, m.contractorsCount);
    const staffScale = Math.max(1, m.staffCount);
    const curves = [
      [0.35, 0.3, 0.3],
      [0.48, 0.45, 0.4],
      [0.62, 0.56, 0.52],
      [0.58, 0.65, 0.6],
      [0.82, 0.84, 0.78],
      [1.0, 1.0, 1.0],
    ];
    return months.map((month, i) => {
      const x = 66 + i * 105;
      const toY = (val: number) => Math.round(176 - Math.min(1, val) * 136);
      return {
        month,
        x,
        ownerY: toY(curves[i][0] * (ownerScale / Math.max(ownerScale, conScale, staffScale, 1))),
        contractorY: toY(curves[i][1] * (conScale / Math.max(ownerScale, conScale, staffScale, 1))),
        staffY: toY(curves[i][2] * (staffScale / Math.max(ownerScale, conScale, staffScale, 1))),
      };
    });
  });

  private buildLinePath(vals: { x: number; y: number }[]): string {
    return vals.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  }

  readonly ownersPath = computed(() => this.buildLinePath(this.chartPoints().map((p) => ({ x: p.x, y: p.ownerY }))));
  readonly contractorsPath = computed(() => this.buildLinePath(this.chartPoints().map((p) => ({ x: p.x, y: p.contractorY }))));
  readonly staffPath = computed(() => this.buildLinePath(this.chartPoints().map((p) => ({ x: p.x, y: p.staffY }))));

  readonly ownersArea = computed(() => {
    const pts = this.chartPoints();
    return `${this.ownersPath()} L ${pts[pts.length - 1].x} 185 L ${pts[0].x} 185 Z`;
  });

  readonly contractorsArea = computed(() => {
    const pts = this.chartPoints();
    return `${this.contractorsPath()} L ${pts[pts.length - 1].x} 185 L ${pts[0].x} 185 Z`;
  });

  readonly distributionTotal = computed(
    () => this.metrics().ownersCount + this.metrics().contractorsCount + this.metrics().staffCount,
  );

  readonly donutSegments = computed(() => {
    const m = this.metrics();
    const total = Math.max(1, m.ownersCount + m.contractorsCount + m.staffCount);
    const circ = 2 * Math.PI * 64;
    const raw = [
      { label: 'Project Owners', count: m.ownersCount, color: '#FF7A00' },
      { label: 'Main Contractors', count: m.contractorsCount, color: '#00A8FF' },
      { label: 'Site Staff', count: m.staffCount, color: '#8B5CF6' },
    ];
    let offset = 0;
    return raw.map((item) => {
      const len = (item.count / total) * circ;
      const pct = Math.round((item.count / total) * 100);
      const seg = {
        ...item,
        pct,
        dashArray: `${len.toFixed(1)} ${circ.toFixed(1)}`,
        dashOffset: `${(-offset).toFixed(1)}`,
      };
      offset += len;
      return seg;
    });
  });
}
