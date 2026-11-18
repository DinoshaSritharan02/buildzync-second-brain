import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { BuildZyncStoreService } from '../data/buildzync-store.service';
import { MockAuthService } from '../mock-api/mock-auth.service';
import { BzIconComponent } from '../shared/bz-icon.component';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BzIconComponent],
  host: {
    '(document:click)': 'profileMenuOpen.set(false)',
  },
  template: `
    <div class="adm-shell">
      @if (mobileOpen()) {
        <div class="adm-backdrop" (click)="mobileOpen.set(false)"></div>
      }

      <!-- Left Deep-Navy Governance Sidebar (Matches Reference Mockup) -->
      <aside class="adm-sidebar" [class.is-open]="mobileOpen()">
        <div class="adm-brand">
          <a routerLink="/admin/dashboard" class="adm-brand-link" (click)="mobileOpen.set(false)">
            <span class="adm-logo-pill">
              <img src="/assets/brand/buildzync_logo.png" alt="BuildZync" />
            </span>
            <span>
              <span class="adm-brand-title">BuildZync</span>
              <span class="adm-brand-sub">PLATFORM ADMINISTRATION</span>
            </span>
          </a>
        </div>

        <nav class="adm-nav" aria-label="Admin Portal Navigation">
          <a routerLink="/admin/dashboard" routerLinkActive="is-active" class="adm-link" (click)="mobileOpen.set(false)">
            <app-bz-icon name="dashboard" [size]="17" />
            <span>Dashboard</span>
          </a>
          <a routerLink="/admin/users" routerLinkActive="is-active" class="adm-link" (click)="mobileOpen.set(false)">
            <app-bz-icon name="users" [size]="17" />
            <span>Users</span>
          </a>
          <a routerLink="/admin/projects" routerLinkActive="is-active" class="adm-link" (click)="mobileOpen.set(false)">
            <app-bz-icon name="briefcase" [size]="17" />
            <span>Projects</span>
          </a>
          <a routerLink="/admin/verification" routerLinkActive="is-active" class="adm-link" (click)="mobileOpen.set(false)">
            <app-bz-icon name="shield" [size]="17" />
            <span>Verification</span>
            @if (pendingVerifications() > 0) {
              <span class="adm-nav-count">{{ pendingVerifications() }}</span>
            }
          </a>
          <a routerLink="/admin/notifications" routerLinkActive="is-active" class="adm-link" (click)="mobileOpen.set(false)">
            <app-bz-icon name="bell" [size]="17" />
            <span>Notifications</span>
            @if (unreadCount() > 0) {
              <span class="adm-orange-dot" aria-label="Unread notifications"></span>
            }
          </a>
          <a routerLink="/admin/audit" routerLinkActive="is-active" class="adm-link" (click)="mobileOpen.set(false)">
            <app-bz-icon name="file" [size]="17" />
            <span>Audit Log</span>
          </a>
          <a routerLink="/admin/settings" routerLinkActive="is-active" class="adm-link" (click)="mobileOpen.set(false)">
            <app-bz-icon name="settings" [size]="17" />
            <span>Settings</span>
          </a>
        </nav>

        <!-- Subtle Architectural Building Skyline Artwork + Sign Out -->
        <div class="adm-sidebar-bottom">
          <svg class="adm-skyline" viewBox="0 0 220 110" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="bzTowerA" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#3B82F6" stop-opacity="0.7" />
                <stop offset="100%" stop-color="#0F172A" stop-opacity="0.9" />
              </linearGradient>
              <linearGradient id="bzTowerB" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.78" />
                <stop offset="100%" stop-color="#1E3A8A" stop-opacity="0.85" />
              </linearGradient>
            </defs>
            <rect x="26" y="42" width="38" height="62" rx="4" fill="url(#bzTowerA)" />
            <rect x="74" y="18" width="52" height="86" rx="5" fill="url(#bzTowerB)" />
            <rect x="134" y="34" width="44" height="70" rx="4" fill="url(#bzTowerA)" />
            <rect x="85" y="28" width="8" height="10" rx="1.5" fill="#93C5FD" fill-opacity="0.55" />
            <rect x="98" y="28" width="8" height="10" rx="1.5" fill="#93C5FD" fill-opacity="0.55" />
            <rect x="85" y="44" width="8" height="10" rx="1.5" fill="#93C5FD" fill-opacity="0.55" />
            <rect x="98" y="44" width="8" height="10" rx="1.5" fill="#93C5FD" fill-opacity="0.55" />
            <ellipse cx="110" cy="104" rx="88" ry="8" fill="#1D4ED8" fill-opacity="0.22" />
          </svg>

          <button type="button" class="adm-signout-btn" (click)="signOutModalOpen.set(true)">
            <app-bz-icon name="logout" [size]="16" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <!-- Main Column -->
      <div class="adm-main">
        <header class="adm-topbar">
          <div class="adm-top-left">
            <button type="button" class="adm-menu-btn" (click)="mobileOpen.set(!mobileOpen())" aria-label="Toggle menu">
              <app-bz-icon name="menu" [size]="18" />
            </button>
          </div>

          <div class="adm-top-right">
            <div class="adm-profile-wrap" (click)="$event.stopPropagation()">
              <button type="button" class="adm-profile-trigger" (click)="profileMenuOpen.set(!profileMenuOpen())">
                <span class="adm-top-avatar">{{ adminInitial() }}</span>
                <span class="adm-top-user">
                  <strong>{{ store.currentUser()?.fullName || 'Admin' }}</strong>
                  <small>Administrator</small>
                </span>
                <span class="adm-caret">&#9662;</span>
              </button>

              @if (profileMenuOpen()) {
                <div class="adm-profile-dropdown">
                  <button type="button" class="adm-drop-item" (click)="openMyProfile()">
                    <app-bz-icon name="user" [size]="15" />
                    <span>My Profile</span>
                  </button>
                  <button type="button" class="adm-drop-item adm-drop-danger" (click)="profileMenuOpen.set(false); signOutModalOpen.set(true)">
                    <app-bz-icon name="logout" [size]="15" />
                    <span>Sign Out</span>
                  </button>
                </div>
              }
            </div>
          </div>
        </header>

        <main class="adm-content">
          <div class="adm-container">
            <router-outlet />
          </div>
        </main>
      </div>
    </div>

    <!-- Sign Out Confirmation Modal (Matches Reference Screen image 60.png) -->
    @if (signOutModalOpen()) {
      <div class="adm-modal-backdrop" (click)="signOutModalOpen.set(false)">
        <div class="adm-signout-modal" (click)="$event.stopPropagation()">
          <div class="adm-door-emblem">
            <app-bz-icon name="logout" [size]="28" />
          </div>
          <h2>Sign Out of BuildZync?</h2>
          <p>You will be logged out of the platform and need to sign in again to access your account.</p>
          <div class="adm-signout-actions">
            <button type="button" class="adm-btn-cancel" (click)="signOutModalOpen.set(false)">Cancel</button>
            <button type="button" class="adm-btn-confirm" (click)="confirmSignOut()">
              <app-bz-icon name="logout" [size]="15" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .adm-shell {
        display: flex; min-height: 100vh; font-family: var(--bz-font);
        background:
          radial-gradient(circle at 18% 8%, rgba(255, 122, 0, 0.08), transparent 34%),
          radial-gradient(circle at 86% 22%, rgba(0, 168, 255, 0.09), transparent 38%),
          radial-gradient(circle at 60% 88%, rgba(255, 122, 0, 0.05), transparent 36%),
          var(--bz-bg);
      }

      .adm-sidebar {
        width: 256px; flex-shrink: 0; color: #E2E8F0;
        background: linear-gradient(180deg, #0B1120 0%, #111827 52%, #172030 100%);
        border-right: 1px solid rgba(255, 255, 255, 0.08);
        box-shadow: 6px 0 32px rgba(15, 23, 42, 0.16);
        display: flex; flex-direction: column; position: sticky; top: 0; height: 100vh; z-index: 40;
      }
      .adm-brand {
        padding: 18px 16px;
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.04) 0%, transparent 100%);
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      .adm-brand-link { display: flex; align-items: center; gap: 11px; text-decoration: none; }
      .adm-logo-pill {
        height: 38px; padding: 5px 8px; border-radius: 10px;
        background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.14);
        display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .adm-logo-pill img { height: 26px; width: auto; object-fit: contain; }
      .adm-brand-title { display: block; color: #FFFFFF; font-size: 15px; font-weight: 800; line-height: 1.15; }
      .adm-brand-sub { display: block; color: var(--bz-orange); font-size: 9px; font-weight: 700; letter-spacing: 0.09em; margin-top: 2px; }

      .adm-nav { padding: 14px 12px; display: flex; flex-direction: column; gap: 5px; flex: 1; }
      .adm-link {
        display: flex; align-items: center; gap: 11px; padding: 10px 14px; border-radius: 11px;
        color: #CBD5E1; text-decoration: none; font-size: 13.5px; font-weight: 600;
        transition: background 0.16s ease, color 0.16s ease, transform 0.14s ease;
      }
      .adm-link:hover { background: rgba(255, 255, 255, 0.07); color: #FFFFFF; transform: translateX(2px); }
      .adm-link.is-active {
        background: linear-gradient(135deg, var(--bz-orange) 0%, #FF962E 100%);
        color: #FFFFFF; font-weight: 700;
        box-shadow: 0 8px 20px rgba(255, 122, 0, 0.30);
      }
      .adm-nav-count {
        margin-left: auto; background: rgba(255, 255, 255, 0.16); color: #FFFFFF;
        padding: 1px 8px; border-radius: var(--bz-radius-pill); font-size: 11px; font-weight: 700;
      }
      .adm-link.is-active .adm-nav-count { background: rgba(255, 255, 255, 0.26); }
      .adm-orange-dot {
        margin-left: auto; width: 7px; height: 7px; border-radius: 50%; background: var(--bz-orange);
        box-shadow: 0 0 8px rgba(255, 122, 0, 0.75);
      }
      .adm-link.is-active .adm-orange-dot { background: #FFFFFF; box-shadow: none; }

      .adm-sidebar-bottom { padding: 8px 14px 18px; margin-top: auto; }
      .adm-skyline { width: 100%; height: 92px; display: block; opacity: 0.92; margin-bottom: 6px; }
      .adm-signout-btn {
        width: 100%; display: flex; align-items: center; gap: 10px; padding: 10px 14px;
        border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 10px;
        background: rgba(255, 255, 255, 0.04); color: #CBD5E1;
        font-size: 13.5px; font-weight: 600; cursor: pointer; transition: all 0.15s ease;
      }
      .adm-signout-btn:hover { background: rgba(255, 255, 255, 0.10); color: #FFFFFF; }

      .adm-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
      .adm-topbar {
        height: 62px;
        background: rgba(255, 255, 255, 0.74);
        backdrop-filter: blur(18px) saturate(165%);
        -webkit-backdrop-filter: blur(18px) saturate(165%);
        border-bottom: 1px solid rgba(218, 226, 236, 0.78);
        box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
        padding: 0 26px; display: flex; align-items: center; justify-content: space-between;
        position: sticky; top: 0; z-index: 30;
      }
      .adm-top-left { display: flex; align-items: center; gap: 12px; }

      .adm-top-right { display: flex; align-items: center; gap: 14px; }

      .adm-profile-wrap { position: relative; }
      .adm-profile-trigger {
        display: flex; align-items: center; gap: 9px;
        border: 1px solid rgba(218, 226, 236, 0.65); background: rgba(255, 255, 255, 0.58);
        cursor: pointer; padding: 4px 10px 4px 5px; border-radius: var(--bz-radius-pill);
        transition: all 0.15s;
      }
      .adm-profile-trigger:hover { background: rgba(255, 255, 255, 0.92); border-color: var(--bz-border-strong); }
      .adm-top-avatar {
        width: 32px; height: 32px; border-radius: 50%;
        background: var(--bz-blue-soft); color: var(--bz-blue-dark);
        font-size: 13px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center;
      }
      .adm-top-user { text-align: left; line-height: 1.15; }
      .adm-top-user strong { display: block; font-size: 13px; font-weight: 700; color: var(--bz-text); }
      .adm-top-user small { display: block; font-size: 11px; color: var(--bz-text-muted); }
      .adm-caret { font-size: 11px; color: var(--bz-text-muted); }

      .adm-profile-dropdown {
        position: absolute; right: 0; top: 46px; width: 185px;
        background: rgba(255, 255, 255, 0.90);
        backdrop-filter: blur(20px) saturate(165%);
        -webkit-backdrop-filter: blur(20px) saturate(165%);
        border: 1px solid rgba(255, 255, 255, 0.95); border-radius: 14px; padding: 6px;
        box-shadow: var(--bz-shadow-lg); z-index: 60;
      }
      .adm-drop-item {
        width: 100%; display: flex; align-items: center; gap: 9px; padding: 9px 11px;
        border: none; border-radius: 9px; background: transparent; font-size: 13px;
        font-weight: 600; color: var(--bz-navy); cursor: pointer; text-align: left;
      }
      .adm-drop-item:hover { background: var(--bz-navy-soft); }
      .adm-drop-danger { color: var(--bz-danger); }

      .adm-content { flex: 1; padding: 26px 28px; }
      .adm-container { max-width: 1360px; margin: 0 auto; }

      .adm-modal-backdrop {
        position: fixed; inset: 0; background: rgba(11, 17, 32, 0.52);
        backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
        display: flex; align-items: center; justify-content: center; padding: 18px; z-index: 100;
      }
      .adm-signout-modal {
        width: min(400px, 100%);
        background: rgba(255, 255, 255, 0.90);
        backdrop-filter: blur(22px) saturate(170%);
        -webkit-backdrop-filter: blur(22px) saturate(170%);
        border: 1px solid rgba(255, 255, 255, 0.95);
        border-radius: var(--bz-radius-lg); padding: 30px 28px; text-align: center;
        box-shadow: var(--bz-shadow-lg);
      }
      .adm-door-emblem {
        width: 64px; height: 64px; border-radius: 50%; margin: 0 auto 14px;
        background: var(--bz-orange-soft); color: var(--bz-orange);
        border: 1px solid var(--bz-orange-border);
        display: inline-flex; align-items: center; justify-content: center;
      }
      .adm-signout-modal h2 { margin: 0 0 8px; font-size: 20px; font-weight: 800; color: var(--bz-text); }
      .adm-signout-modal p { margin: 0 0 22px; font-size: 13.5px; color: var(--bz-text-muted); line-height: 1.5; }
      .adm-signout-actions { display: flex; justify-content: center; gap: 10px; }
      .adm-btn-cancel {
        height: 40px; padding: 0 20px; border-radius: var(--bz-radius-sm);
        border: 1px solid var(--bz-border-strong); background: rgba(255, 255, 255, 0.85);
        font-size: 13.5px; font-weight: 700; color: var(--bz-navy); cursor: pointer;
      }
      .adm-btn-confirm {
        height: 40px; padding: 0 20px; border-radius: var(--bz-radius-sm); border: none;
        background: linear-gradient(135deg, var(--bz-orange) 0%, #FF962E 100%);
        box-shadow: 0 4px 14px rgba(255, 122, 0, 0.25);
        font-size: 13.5px; font-weight: 700; color: #FFFFFF; cursor: pointer;
        display: inline-flex; align-items: center; gap: 6px;
      }

      .adm-menu-btn { display: none; border: 1px solid var(--bz-border-strong); background: rgba(255,255,255,0.8); border-radius: 8px; padding: 6px; cursor: pointer; }
      .adm-backdrop { display: none; }
      @media (max-width: 960px) {
        .adm-sidebar { position: fixed; left: -270px; transition: left 0.22s var(--bz-ease); }
        .adm-sidebar.is-open { left: 0; }
        .adm-menu-btn { display: inline-flex; }
        .adm-backdrop { display: block; position: fixed; inset: 0; background: rgba(11, 17, 32, 0.52); backdrop-filter: blur(4px); z-index: 35; }
        .adm-content { padding: 16px; }
      }
    `,
  ],
})
export class AdminShellComponent {
  readonly store = inject(BuildZyncStoreService);
  readonly auth = inject(MockAuthService);
  private readonly router = inject(Router);

  readonly mobileOpen = signal(false);
  readonly profileMenuOpen = signal(false);
  readonly signOutModalOpen = signal(false);

  readonly adminInitial = computed(() => {
    const n = this.store.currentUser()?.fullName?.trim() || 'A';
    return n.charAt(0).toUpperCase();
  });

  readonly pendingVerifications = computed(
    () =>
      this.store
        .state()
        .verificationRequests.filter((v) => v.verificationState === 'Pending Review' || v.verificationState === 'Appealed')
        .length,
  );

  readonly unreadCount = computed(
    () => this.store.visibleNotifications().filter((n) => !n.isRead).length,
  );

  openMyProfile(): void {
    this.profileMenuOpen.set(false);
    void this.router.navigate(['/admin/settings'], { queryParams: { section: 'profile' } });
  }

  confirmSignOut(): void {
    this.signOutModalOpen.set(false);
    this.auth.signOut(true);
  }
}
