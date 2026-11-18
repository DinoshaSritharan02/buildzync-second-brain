import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { MockOperationsService } from '../../mock-api/mock-operations.service';
import { formatDateShort } from '../../core/formatters';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { ConfirmModalComponent } from '../../shared/confirm-modal.component';

interface DispatchedCredentialBanner {
  fullName: string;
  email: string;
  temporaryPassword: string;
  emailSummary: string;
}

@Component({
  selector: 'app-staff-management',
  standalone: true,
  imports: [FormsModule, BzIconComponent, StatusBadgeComponent, ConfirmModalComponent],
  template: `
    <div class="bz-page-head">
      <div>
        <h1 class="bz-page-title">Site Staff &amp; Team Access</h1>
        <p class="bz-page-sub">
          Register <strong>Site Supervisors</strong>, dispatch login credentials via email, and enforce first-time password activation.
        </p>
      </div>
      <div class="flex-row">
        <button type="button" class="bz-btn bz-btn-primary bz-btn-touch" (click)="openRegisterDrawer()">
          <app-bz-icon name="plus" [size]="16" /> Register Site Supervisor
        </button>
      </div>
    </div>

    <!-- Dispatched Email Credential Confirmation Card -->
    @if (dispatchedNotice(); as cred) {
      <div
        class="bz-card mb-4"
        style="border-left: 5px solid #059669; background: linear-gradient(135deg, #ECFDF5 0%, #F0FDF4 100%);"
      >
        <div class="flex-between flex-wrap" style="gap: 12px; align-items: flex-start;">
          <div>
            <div class="flex-row" style="gap: 8px; align-items: center;">
              <app-bz-icon name="check" [size]="18" style="color: #059669;" />
              <strong style="font-size: 14.5px; color: #065F46;">
                Login Credentials Emailed to {{ cred.fullName }} ({{ cred.email }})
              </strong>
            </div>
            <p class="text-xs mt-1" style="color: #047857; margin-bottom: 8px;">
              {{ cred.emailSummary }}
            </p>
            <div class="flex-row flex-wrap" style="gap: 14px; font-size: 12.5px; color: #064E3B;">
              <span>Login Email: <strong>{{ cred.email }}</strong></span>
              <span>
                Temporary Password:
                <code style="background: #FFFFFF; padding: 2px 8px; border-radius: 6px; border: 1px solid #A7F3D0; font-weight: 800; color: #065F46;">
                  {{ cred.temporaryPassword }}
                </code>
              </span>
              <span class="bz-badge bz-badge--warning" style="font-size: 10.5px;">
                Password change required on first login
              </span>
            </div>
          </div>
          <div class="flex-row flex-wrap" style="gap: 8px;">
            <button type="button" class="bz-btn bz-btn-navy bz-btn-sm" (click)="testSupervisorFirstLogin(cred.email)">
              Sign Out &amp; Test First Login &rarr;
            </button>
            <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="dispatchedNotice.set(null)">
              Dismiss
            </button>
          </div>
        </div>
      </div>
    }

    <!-- Registered Site Supervisors & Credential Activation Status -->
    <div class="bz-card mb-4">
      <div class="bz-card-header">
        <div>
          <h2 class="bz-card-title">Registered Site Supervisors ({{ supervisorAccounts().length }})</h2>
          <p class="bz-card-subtitle">
            Each supervisor signs in with their emailed temporary password and sets a personal password on first login.
          </p>
        </div>
      </div>

      <div class="bz-table-wrap">
        <table class="bz-table">
          <thead>
            <tr>
              <th>Site Supervisor</th>
              <th>Role</th>
              <th>Assigned Projects</th>
              <th>Login &amp; Activation Status</th>
              <th>Last Login</th>
              <th>Credential Action</th>
            </tr>
          </thead>
          <tbody>
            @for (sup of supervisorAccounts(); track sup.id) {
              <tr>
                <td>
                  <div class="flex-row" style="gap: 10px;">
                    <span class="bz-avatar-chip orange">
                      {{ sup.fullName.slice(0, 2).toUpperCase() }}
                    </span>
                    <div>
                      <strong>{{ sup.fullName }}</strong>
                      <div class="text-xs text-muted">{{ sup.email }} &middot; {{ sup.phone }}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="bz-badge bz-badge--orange">Site Supervisor</span>
                </td>
                <td class="text-xs">
                  <strong>{{ activeAssignmentCountForUser(sup.id) }} active site(s)</strong>
                </td>
                <td>
                  @if (sup.mustChangePassword) {
                    <span class="bz-badge bz-badge--warning">Pending First Login (Temp Password)</span>
                  } @else {
                    <span class="bz-badge bz-badge--success">Active &amp; Password Set</span>
                  }
                </td>
                <td class="text-xs text-muted">
                  {{ sup.mustChangePassword ? 'Awaiting activation' : formatDt(sup.lastLoginAt) }}
                </td>
                <td>
                  <button
                    type="button"
                    class="bz-btn bz-btn-secondary bz-btn-sm"
                    (click)="reissueTempPassword(sup.id, sup.fullName, sup.email)"
                  >
                    Resend Temp Password
                  </button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="6" class="text-xs text-muted text-center p-4">
                  No Site Supervisors registered yet. Click "Register Site Supervisor" to create a login account.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    <!-- Active Project & Package Assignments Table -->
    <div class="bz-card">
      <div class="bz-card-header">
        <div>
          <h2 class="bz-card-title">Project &amp; Gate Access Matrix</h2>
          <p class="bz-card-subtitle">Revoking an assignment removes supervisor access to that project workspace immediately.</p>
        </div>
      </div>

      <div class="bz-table-wrap">
        <table class="bz-table">
          <thead>
            <tr>
              <th>Site Supervisor</th>
              <th>Assigned Project</th>
              <th>Package Scope</th>
              <th>Gate Receipt Access</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            @for (a of supervisorAssignments(); track a.id) {
              <tr>
                <td>
                  <div class="flex-row" style="gap: 10px;">
                    <span class="bz-avatar-chip orange">
                      {{ a.userName.slice(0, 2).toUpperCase() }}
                    </span>
                    <div>
                      <strong>{{ a.userName }}</strong>
                      <div class="text-xs text-muted">{{ a.userEmail }}</div>
                    </div>
                  </div>
                </td>
                <td><strong>{{ a.projectTitle }}</strong></td>
                <td class="text-xs">{{ a.packageScope }}</td>
                <td>
                  <span class="bz-badge" [class]="a.canAttestReceipt ? 'bz-badge--success' : 'bz-badge--neutral'">
                    {{ a.canAttestReceipt ? 'Attest Authorized' : 'Read Only' }}
                  </span>
                </td>
                <td><app-status-badge [status]="a.status" /></td>
                <td>
                  @if (a.status === 'Active') {
                    <button type="button" class="bz-btn bz-btn-danger-outline bz-btn-sm" (click)="revokeTargetId.set(a.id)">
                      Revoke Access
                    </button>
                  } @else {
                    <span class="text-xs text-muted">{{ a.revokedReason || 'Revoked' }}</span>
                  }
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="6" class="text-xs text-muted text-center p-4">
                  No project assignments found for Site Supervisors.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    <!-- Register Site Supervisor Drawer -->
    @if (registerOpen()) {
      <div class="bz-overlay" (click)="registerOpen.set(false)">
        <div class="bz-drawer" (click)="$event.stopPropagation()">
          <div class="bz-drawer-head">
            <strong>Register Site Supervisor &amp; Create Login</strong>
            <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="color: #fff;" (click)="registerOpen.set(false)">
              <app-bz-icon name="x" [size]="18" />
            </button>
          </div>
          <div class="bz-drawer-body">
            @if (formError()) {
              <div class="bz-banner bz-banner--danger mb-3">{{ formError() }}</div>
            }

            <div class="bz-banner bz-banner--info mb-3" style="font-size: 12px;">
              Role: <strong>Site Supervisor</strong> &middot; Attendance, Daily Logs, Material Requests &amp; Gate Delivery Receipts.
            </div>

            <div class="bz-field">
              <label class="bz-label">Full Name <span class="req">*</span></label>
              <input class="bz-input" [(ngModel)]="supName" placeholder="e.g., K. Ruwan Kumara" />
            </div>
            <div class="bz-grid bz-grid-2">
              <div class="bz-field">
                <label class="bz-label">Login Email <span class="req">*</span></label>
                <input type="email" class="bz-input" [(ngModel)]="supEmail" placeholder="ruwan.sup@apexbuild.lk" />
              </div>
              <div class="bz-field">
                <label class="bz-label">Mobile Number</label>
                <input class="bz-input" [(ngModel)]="supPhone" placeholder="+94 77 450 9901" />
              </div>
            </div>

            <div class="bz-field">
              <div class="flex-between">
                <label class="bz-label">Temporary Login Password <span class="req">*</span></label>
                <button
                  type="button"
                  class="bz-btn bz-btn-ghost bz-btn-sm"
                  style="padding: 0; color: var(--bz-orange-hover);"
                  (click)="regenerateTempPassword()"
                >
                  Generate New
                </button>
              </div>
              <input class="bz-input" [(ngModel)]="supTempPassword" placeholder="e.g., BzSup#4821" />
              <span class="bz-help-text">
                Emailed to the supervisor. First-time login requires setting a personal password.
              </span>
            </div>

            <div class="bz-field">
              <label class="bz-label">Site Scope</label>
              <input class="bz-input" [(ngModel)]="supScope" />
            </div>

            <div class="bz-field">
              <label class="bz-label">Assign To Active Projects <span class="req">*</span></label>
              <div style="display: grid; gap: 6px;">
                @for (p of assignableProjects(); track p.id) {
                  <label class="bz-card-compact flex-row" style="cursor: pointer;">
                    <input type="checkbox" [checked]="selectedProjIds().includes(p.id)" (change)="toggleProj(p.id)" />
                    <span><strong>{{ p.title }}</strong> &middot; {{ p.district }}</span>
                  </label>
                }
              </div>
            </div>
          </div>
          <div class="bz-drawer-foot">
            <button type="button" class="bz-btn bz-btn-secondary" (click)="registerOpen.set(false)">Cancel</button>
            <button type="button" class="bz-btn bz-btn-primary" (click)="submitRegisterSupervisor()">
              Create Login &amp; Email Credentials
            </button>
          </div>
        </div>
      </div>
    }

    @if (revokeTargetId()) {
      <app-confirm-modal
        title="Revoke Supervisor Project Access"
        message="This immediately removes the Site Supervisor from this project workspace and logs the revocation."
        confirmLabel="Revoke Project Access"
        tone="danger"
        [requireReason]="true"
        (confirm)="confirmRevoke($event)"
        (cancel)="revokeTargetId.set('')"
      />
    }
  `,
})
export class StaffManagementComponent {
  readonly store = inject(BuildZyncStoreService);
  readonly ops = inject(MockOperationsService);
  readonly router = inject(Router);
  readonly formatDt = formatDateShort;

  readonly registerOpen = signal(false);
  readonly revokeTargetId = signal('');
  readonly formError = signal('');
  readonly dispatchedNotice = signal<DispatchedCredentialBanner | null>(null);

  supName = '';
  supEmail = '';
  supPhone = '+94 77 321 8844';
  supTempPassword = this.generateTempCode();
  supScope = 'Site Attendance, Daily Logs & Gate Material Receipts';
  readonly selectedProjIds = signal<string[]>(['proj_hillside']);

  readonly orgId = computed(() => this.store.currentOrganisation()?.id ?? '');

  // Strictly Site Supervisors only (no SiteEngineer staff role)
  readonly supervisorAccounts = computed(() =>
    this.store
      .state()
      .users.filter((u) => u.organisationId === this.orgId() && u.accountCategory === 'SiteSupervisor'),
  );

  readonly supervisorAssignments = computed(() =>
    this.store
      .state()
      .staffAssignments.filter((a) => a.orgId === this.orgId() && a.role === 'SiteSupervisor'),
  );

  readonly assignableProjects = computed(() =>
    this.store.visibleContractorProjects().filter((p) => p.awardedOrgId === this.orgId()),
  );

  generateTempCode(): string {
    return `BzSup#${Math.floor(1000 + Math.random() * 9000)}`;
  }

  regenerateTempPassword(): void {
    this.supTempPassword = this.generateTempCode();
  }

  openRegisterDrawer(): void {
    this.formError.set('');
    this.regenerateTempPassword();
    this.registerOpen.set(true);
  }

  activeAssignmentCountForUser(userId: string): number {
    return this.supervisorAssignments().filter((a) => a.userId === userId && a.status === 'Active').length;
  }

  toggleProj(id: string): void {
    this.selectedProjIds.update((list) =>
      list.includes(id) ? list.filter((p) => p !== id) : [...list, id],
    );
  }

  submitRegisterSupervisor(): void {
    this.formError.set('');
    const res = this.ops.registerSiteSupervisorAccount({
      fullName: this.supName,
      email: this.supEmail,
      phone: this.supPhone,
      assignedProjectIds: this.selectedProjIds(),
      packageScope: this.supScope,
      temporaryPassword: this.supTempPassword,
    });
    if (!res.ok || !res.data) {
      this.formError.set(res.error || 'Could not register Site Supervisor.');
      return;
    }
    this.dispatchedNotice.set({
      fullName: res.data.user.fullName,
      email: res.data.user.email,
      temporaryPassword: res.data.temporaryPassword,
      emailSummary: res.data.emailBodyPreview,
    });
    this.supName = '';
    this.supEmail = '';
    this.registerOpen.set(false);
  }

  reissueTempPassword(userId: string, fullName: string, email: string): void {
    const res = this.ops.resetSupervisorTemporaryPassword(userId);
    if (res.ok && res.data) {
      this.dispatchedNotice.set({
        fullName,
        email,
        temporaryPassword: res.data.temporaryPassword,
        emailSummary: `Fresh temporary password generated and emailed to ${email}. First-time password change will be required on next login.`,
      });
    }
  }

  testSupervisorFirstLogin(email: string): void {
    this.store.signOut();
    void this.router.navigate(['/auth'], { queryParams: { email } });
  }

  confirmRevoke(reason: string): void {
    const id = this.revokeTargetId();
    if (!id) return;
    this.ops.revokeStaffAssignment(id, reason);
    this.revokeTargetId.set('');
  }
}
