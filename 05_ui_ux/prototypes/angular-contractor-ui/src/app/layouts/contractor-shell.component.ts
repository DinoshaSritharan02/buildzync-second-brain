import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { BuildZyncStoreService } from '../data/buildzync-store.service';
import { MockAuthService } from '../mock-api/mock-auth.service';
import { AppNotification } from '../data/models';
import { formatDateTime } from '../core/formatters';
import { BzIconComponent } from '../shared/bz-icon.component';

interface NavLinkItem {
  label: string;
  route: string;
  icon: string;
  badgeCount?: number;
}

@Component({
  selector: 'app-contractor-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    BzIconComponent,
  ],
  host: {
    '(document:click)': 'closeMenus()',
  },
  template: `
    <div class="bz-shell">
      @if (mobileMenuOpen()) {
        <div class="bz-mobile-backdrop" (click)="mobileMenuOpen.set(false)"></div>
      }

      <aside class="bz-sidebar" [class.is-open]="mobileMenuOpen()">
        <div class="bz-sidebar-brand">
          <a routerLink="/" class="bz-brand-lockup" title="Visit BuildZync Home">
            <span class="bz-brand-mark">
              <img src="/assets/brand/buildzync_logo.png" alt="BuildZync" style="height: 30px; width: auto; flex-shrink: 0;" />
            </span>
            <span class="bz-brand-firm">{{ store.currentOrganisation()?.legalName || 'BuildZync Workspace' }}</span>
          </a>
        </div>

        <div class="bz-nav-section-label">Workspace Navigation</div>

        <nav class="bz-nav" aria-label="Primary Workspace Navigation">
          @for (item of navItems(); track item.route) {
            <a
              [routerLink]="item.route"
              routerLinkActive="is-active"
              class="bz-nav-link"
              (click)="mobileMenuOpen.set(false)"
            >
              <span class="bz-nav-icon-wrap"><app-bz-icon [name]="item.icon" [size]="16" /></span>
              <span style="flex: 1;">{{ item.label }}</span>
              @if (item.badgeCount && item.badgeCount > 0) {
                <span class="bz-nav-pill">{{ item.badgeCount }}</span>
              }
            </a>
          }
        </nav>
      </aside>

      <div class="bz-main-wrap bz-workspace-bg">
        <header class="bz-topbar bz-glass">
          <div class="flex-row" style="gap: 12px;">
            <button
              type="button"
              class="bz-btn bz-btn-secondary bz-btn-sm bz-mobile-menu-btn"
              aria-label="Toggle Menu"
              (click)="mobileMenuOpen.set(!mobileMenuOpen())"
            >
              <app-bz-icon name="menu" [size]="18" />
            </button>
            <div>
              <div style="font-weight: 800; color: var(--bz-navy); font-size: 15px; letter-spacing: -0.015em; line-height: 1.25;">{{ portalTitle() }}</div>
              <div class="text-xs text-muted">{{ portalSubtitle() }}</div>
            </div>
          </div>

          <div class="flex-row" style="gap: 8px; position: relative;" (click)="$event.stopPropagation()">
            <button
              type="button"
              class="bz-icon-notif-btn"
              (click)="notifOpen.set(!notifOpen()); profileMenuOpen.set(false)"
              aria-label="Open Notifications"
            >
              <app-bz-icon name="bell" [size]="18" />
              @if (store.unreadNotificationsCount() > 0) {
                <span class="bz-notif-count">{{ store.unreadNotificationsCount() }}</span>
              }
            </button>

            <span class="bz-topbar-divider" aria-hidden="true"></span>

            <button
              type="button"
              class="bz-icon-profile-btn"
              (click)="profileMenuOpen.set(!profileMenuOpen()); notifOpen.set(false)"
              aria-label="Open Profile Menu"
              title="Account Profile"
            >
              <span class="bz-avatar-chip orange" style="width: 30px; height: 30px; font-size: 11px;">{{ userInitials() }}</span>
              <span class="bz-profile-name">{{ store.currentUser()?.fullName }}</span>
            </button>

            @if (profileMenuOpen()) {
              <div class="bz-profile-menu" (click)="$event.stopPropagation()">
                <div class="flex-row" style="gap: 10px; padding-bottom: 10px; border-bottom: 1px solid var(--bz-border);">
                  <span class="bz-avatar-chip orange">{{ userInitials() }}</span>
                  <div style="min-width: 0;">
                    <div style="font-weight: 700; font-size: 13px; color: var(--bz-navy); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                      {{ store.currentUser()?.fullName }}
                    </div>
                    <div class="text-xs text-muted">{{ roleBadgeLabel() }}</div>
                  </div>
                </div>
                <div style="display: grid; gap: 4px; padding-top: 8px;">
                  @if (store.currentRole() === 'ContractorPM') {
                    <a routerLink="/contractor/verification" class="bz-profile-item" (click)="profileMenuOpen.set(false)">
                      <app-bz-icon name="shield" [size]="15" /> Profile &amp; Verification
                    </a>
                  }
                  <a routerLink="/contractor/settings" class="bz-profile-item" (click)="profileMenuOpen.set(false)">
                    <app-bz-icon name="settings" [size]="15" /> Settings &amp; Policies
                  </a>
                  <button type="button" class="bz-profile-item danger" (click)="profileMenuOpen.set(false); auth.signOut(false)">
                    <app-bz-icon name="logout" [size]="15" /> Sign Out
                  </button>
                </div>
              </div>
            }
          </div>
        </header>

        <main class="bz-content">
          <router-outlet />
        </main>
      </div>
    </div>

    @if (notifOpen()) {
      <div class="bz-overlay" (click)="notifOpen.set(false)">
        <div class="bz-drawer" style="width: min(440px, 100vw);" (click)="$event.stopPropagation()">
          <div class="bz-drawer-head">
            <div class="flex-row">
              <app-bz-icon name="bell" [size]="18" />
              <strong>Notifications Inbox ({{ store.unreadNotificationsCount() }} unread)</strong>
            </div>
            <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="color: #fff;" (click)="notifOpen.set(false)">
              <app-bz-icon name="x" [size]="18" />
            </button>
          </div>
          <div class="bz-drawer-body">
            <div class="flex-between mb-3">
              <span class="text-xs text-muted">Role-filtered operational & announcement updates</span>
              <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="store.markAllNotificationsRead()">
                Mark All Read
              </button>
            </div>
            @for (n of store.visibleNotifications(); track n.id) {
              <div
                class="bz-card-compact mb-2"
                [style.borderLeft]="n.isRead ? '1px solid var(--bz-border)' : '4px solid var(--bz-orange)'"
                style="cursor: pointer;"
                (click)="openNotification(n)"
              >
                <div class="flex-between">
                  <span class="bz-badge bz-badge--neutral">{{ n.category }}</span>
                  <span class="text-xs text-muted">{{ formatDt(n.timestamp) }}</span>
                </div>
                <div class="font-bold mt-2" style="font-size: 13px; color: var(--bz-navy);">{{ n.title }}</div>
                <div class="text-xs text-muted mt-1">{{ n.message }}</div>
                <div class="text-xs font-bold mt-2" style="color: var(--bz-orange-hover); text-align: right;">
                  Open Related Screen &rarr;
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .bz-shell { display: flex; min-height: 100vh; }
      .bz-sidebar {
        width: 268px; flex-shrink: 0; color: #E2E8F0;
        background: linear-gradient(180deg, #0B1120 0%, #111827 52%, #172030 100%);
        border-right: 1px solid rgba(255, 255, 255, 0.08);
        box-shadow: 6px 0 32px rgba(15, 23, 42, 0.16);
        display: flex; flex-direction: column;
        position: fixed; top: 0; left: 0; bottom: 0; height: 100vh; z-index: 40;
      }
      .bz-sidebar-brand {
        padding: 18px 16px; display: flex; align-items: center;
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.04) 0%, transparent 100%);
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      .bz-brand-lockup {
        display: flex; align-items: center; gap: 11px; min-width: 0; text-decoration: none;
      }
      .bz-brand-mark {
        padding: 5px 8px; border-radius: 10px; flex-shrink: 0;
        background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.12);
        display: inline-flex; align-items: center; justify-content: center;
      }
      .bz-brand-firm {
        font-size: 12.5px; font-weight: 700; color: #F8FAFC; line-height: 1.3; letter-spacing: -0.01em;
        overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
      }
      .bz-nav-section-label {
        padding: 16px 18px 6px; font-size: 10px; font-weight: 700;
        letter-spacing: 0.09em; text-transform: uppercase; color: #64748B;
      }
      .bz-nav { padding: 4px 12px 16px; display: flex; flex-direction: column; gap: 4px; overflow-y: auto; flex: 1; }
      .bz-nav-link {
        display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 11px;
        color: #CBD5E1; font-size: 13.5px; font-weight: 600; min-height: 42px;
        transition: background 0.16s ease, color 0.16s ease, transform 0.14s ease;
      }
      .bz-nav-icon-wrap {
        width: 28px; height: 28px; border-radius: 8px; flex-shrink: 0;
        display: inline-flex; align-items: center; justify-content: center;
        background: rgba(255, 255, 255, 0.05); color: #94A3B8;
        transition: background 0.16s ease, color 0.16s ease;
      }
      .bz-nav-link:hover { background: rgba(255, 255, 255, 0.07); color: #fff; transform: translateX(2px); }
      .bz-nav-link:hover .bz-nav-icon-wrap { background: rgba(255, 255, 255, 0.10); color: #FFFFFF; }
      .bz-nav-link.is-active {
        background: linear-gradient(135deg, #FF7A00 0%, #FF962E 100%);
        color: #fff; box-shadow: 0 8px 20px rgba(255, 122, 0, 0.30);
      }
      .bz-nav-link.is-active .bz-nav-icon-wrap {
        background: rgba(255, 255, 255, 0.22); color: #FFFFFF;
      }
      .bz-nav-pill {
        background: rgba(255, 255, 255, 0.22); color: #fff; font-size: 11px; font-weight: 700;
        padding: 1px 8px; border-radius: 99px;
      }
      .bz-main-wrap { margin-left: 268px; flex: 1; min-width: 0; min-height: 100vh; display: flex; flex-direction: column; }
      .bz-topbar {
        border-bottom: 1px solid rgba(218, 226, 236, 0.85); padding: 12px 24px;
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        position: sticky; top: 0; z-index: 30;
      }
      .bz-topbar-divider { width: 1px; height: 22px; background: var(--bz-border-strong); opacity: 0.6; }
      .bz-profile-name {
        font-size: 12.5px; font-weight: 700; color: var(--bz-navy);
        max-width: 140px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      @media (max-width: 680px) { .bz-profile-name { display: none; } }
      .bz-content { padding: 24px; flex: 1; max-width: 1440px; width: 100%; margin: 0 auto; }
      .bz-mobile-menu-btn { display: none; }
      .bz-mobile-backdrop { display: none; }
      @media (max-width: 960px) {
        .bz-sidebar { left: -280px; transition: left 0.22s var(--bz-ease); }
        .bz-sidebar.is-open { left: 0; }
        .bz-main-wrap { margin-left: 0; }
        .bz-mobile-menu-btn { display: inline-flex; }
        .bz-mobile-backdrop {
          display: block; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.55); z-index: 35;
        }
        .bz-topbar { padding: 10px 14px; }
        .bz-content { padding: 14px; }
      }
    `,
  ],
})
export class ContractorShellComponent {
  readonly store = inject(BuildZyncStoreService);
  readonly auth = inject(MockAuthService);
  private readonly router = inject(Router);

  readonly mobileMenuOpen = signal(false);
  readonly notifOpen = signal(false);
  readonly profileMenuOpen = signal(false);
  readonly formatDt = formatDateTime;

  readonly userInitials = computed(() => {
    const raw = (this.store.currentUser()?.fullName || 'BZ').replace(/^Eng\.\s+|^S\.\s+/i, '').trim();
    const parts = raw.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return raw.slice(0, 2).toUpperCase() || 'BZ';
  });

  readonly roleBadgeLabel = computed(() => {
    const r = this.store.currentRole();
    if (r === 'SiteSupervisor' || r === 'SiteEngineer') return 'Site Supervisor';
    return 'Contractor PM';
  });

  readonly portalTitle = computed(() => {
    const r = this.store.currentRole();
    if (r === 'SiteSupervisor' || r === 'SiteEngineer') return 'Site Operations & Execution Portal';
    return 'Contractor Commercial & Operations Portal';
  });

  readonly portalSubtitle = computed(() => {
    const r = this.store.currentRole();
    if (r === 'SiteSupervisor' || r === 'SiteEngineer') {
      return 'Assigned site execution, work tasks, crew attendance, daily logs & gate material receipts';
    }
    return 'Sri Lankan LKR commercial tenders, project execution, staff management & claims';
  });

  readonly navItems = computed<NavLinkItem[]>(() => {
    const role = this.store.currentRole();
    const s = this.store.state();
    if (role === 'SiteSupervisor' || role === 'SiteEngineer') {
      const assigned = this.store.assignedProjectIdsForStaff();
      return [
        { label: 'Field Dashboard', route: '/supervisor/dashboard', icon: 'dashboard' },
        { label: 'Assigned Projects', route: '/supervisor/sites', icon: 'building', badgeCount: assigned.length },
      ];
    }
    const pendingInvites = s.tenderInvitations.filter((t) => t.status === 'PendingResponse').length;
    return [
      { label: 'Contractor Dashboard', route: '/contractor/dashboard', icon: 'dashboard' },
      { label: 'Projects Portfolio', route: '/contractor/projects', icon: 'building' },
      { label: 'Tenders & Direct Req', route: '/contractor/tenders', icon: 'tender', badgeCount: pendingInvites },
      { label: 'Company AI Vault', route: '/contractor/ai-vault', icon: 'spark' },
      { label: 'Staff Management', route: '/contractor/staff', icon: 'users' },
      { label: 'Clients', route: '/contractor/clients', icon: 'briefcase' },
    ];
  });

  openNotification(n: AppNotification): void {
    this.store.markNotificationRead(n.id);
    this.notifOpen.set(false);
    const dest = this.store.resolveNotificationRoute(n);
    void this.router.navigateByUrl(dest);
  }

  closeMenus(): void {
    if (this.profileMenuOpen()) {
      this.profileMenuOpen.set(false);
    }
  }
}

