import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { MockAuthService } from '../../mock-api/mock-auth.service';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-restricted-states',
  standalone: true,
  imports: [RouterLink, BzIconComponent, StatusBadgeComponent],
  template: `
    <div class="rst-wrap">
      <div class="bz-card" style="width: min(540px, 100%); text-align: center; padding: 34px 26px;">
        <div
          style="width: 60px; height: 60px; border-radius: 50%; margin: 0 auto 14px; display: flex; align-items: center; justify-content: center; background: var(--bz-danger-soft); color: var(--bz-danger);"
        >
          <app-bz-icon name="lock" [size]="28" />
        </div>

        @if (variant() === 'suspended') {
          <app-status-badge status="Suspended" label="Account Access Restricted" />
          <h2 style="margin: 12px 0 8px; color: var(--bz-navy);">Account Suspended by Platform Admin</h2>
          <p class="text-sm text-muted">
            Your BuildZync login access is currently <strong>Suspended</strong>. Active tokens have been invalidated.
            Historical project audits and company records remain preserved.
          </p>
          @if (latestReason()) {
            <div class="bz-banner bz-banner--danger mb-4" style="text-align: left;">
              <app-bz-icon name="alert" [size]="18" />
              <div><strong>Governance Reason:</strong> {{ latestReason() }}</div>
            </div>
          }
        } @else if (variant() === 'project') {
          <app-status-badge status="Revoked" label="Project Scope Restricted" />
          <h2 style="margin: 12px 0 8px; color: var(--bz-navy);">Project Workspace Access Denied</h2>
          <p class="text-sm text-muted">
            You do not hold an active scoped assignment or organisation ownership for project
            <code>{{ projectId() }}</code>. Deep-link access has been blocked and audited.
          </p>
        } @else {
          <app-status-badge status="Denied" label="Role Permission Required" />
          <h2 style="margin: 12px 0 8px; color: var(--bz-navy);">Role Access Denied</h2>
          <p class="text-sm text-muted">
            Your active account role (<strong>{{ store.currentRole() }}</strong>) is not authorized for that route.
          </p>
        }

        <div class="flex-row" style="justify-content: center; margin-top: 20px;">
          <a [routerLink]="homeRoute()" class="bz-btn bz-btn-navy">Return to My Workspace</a>
          <button type="button" class="bz-btn bz-btn-primary" (click)="auth.switchDemoPersona('usr_pm_nimal', false)">
            Switch to Active PM Demo
          </button>
          <button type="button" class="bz-btn bz-btn-secondary" (click)="auth.signOut(false)">
            Sign Out
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .rst-wrap {
        min-height: 100vh; display: flex; align-items: center; justify-content: center;
        padding: 20px; background: var(--bz-bg);
      }
    `,
  ],
})
export class RestrictedStatesComponent {
  readonly store = inject(BuildZyncStoreService);
  readonly auth = inject(MockAuthService);
  private readonly route = inject(ActivatedRoute);

  readonly variant = computed(() => {
    const seg = this.route.snapshot.url[1]?.path ?? '';
    if (seg === 'suspended') return 'suspended';
    if (seg === 'project') return 'project';
    return 'denied';
  });

  readonly projectId = computed(() => this.route.snapshot.paramMap.get('projectId') ?? '');

  readonly latestReason = computed(() => {
    const uid = this.store.currentUserId();
    return (
      this.store.state().restrictionHistory.find((r) => r.targetUserId === uid && r.action === 'Restrict')?.reason ??
      ''
    );
  });

  readonly homeRoute = computed(() => {
    const u = this.store.currentUser();
    if (!u || u.accountState === 'Suspended') return '/auth';
    return this.auth.routeForUser(u);
  });
}

