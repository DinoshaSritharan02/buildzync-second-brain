import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { MockCommercialGovernanceService } from '../../mock-api/mock-commercial-governance.service';
import { UserAccount } from '../../data/models';
import { formatDateShort, formatDateTime } from '../../core/formatters';
import { BzIconComponent } from '../../shared/bz-icon.component';
import {
  ADMIN_SHARED_STYLES,
  accountBadgeClass,
  avatarToneClass,
  nameInitials,
  roleDisplayLabel,
  triggerCsvDownload,
  verificationBadgeClass,
} from './admin-shared';

type UsersViewMode = 'directory' | 'details' | 'restrictions';
type ActionModalMode = null | 'choose-suspend' | 'suspend-reason' | 'reactivate';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [FormsModule, RouterLink, BzIconComponent],
  template: `
    <div class="ap-breadcrumb">
      <span>Platform Admin</span>
      <span>&rsaquo;</span>
      @if (viewMode() === 'directory') {
        <span class="ap-crumb-cur">Users</span>
      } @else {
        <a style="cursor: pointer;" (click)="backToDirectory()">Users</a>
        <span>&rsaquo;</span>
        <span class="ap-crumb-cur">{{ viewMode() === 'details' ? 'User Details' : 'User Account Restrictions' }}</span>
      }
    </div>

    @if (viewMode() === 'directory') {
      <!-- DIRECTORY LIST VIEW (Matches image 39.png) -->
      <div class="ap-page-head">
        <div>
          <h1 class="ap-title">User Management</h1>
          <p class="ap-sub">Find and review registered BuildZync accounts without changing contractor-owned project or staff permissions.</p>
        </div>
        <button type="button" class="bz-btn bz-btn-primary" (click)="exportUsersCsv()">
          <app-bz-icon name="download" [size]="15" /> Export
        </button>
      </div>

      <!-- 6-Metric Ribbon -->
      <div class="ap-kpi-strip">
        <div class="ap-kpi-cell">
          <div class="ap-kpi-top"><span class="ap-icon-box ap-icon-box--orange"><app-bz-icon name="shield" [size]="17" /></span></div>
          <span class="ap-kpi-label">Project Owners</span>
          <span class="ap-kpi-val">{{ counts().owners }}</span>
        </div>
        <div class="ap-kpi-cell">
          <div class="ap-kpi-top"><span class="ap-icon-box ap-icon-box--blue"><app-bz-icon name="hardhat" [size]="17" /></span></div>
          <span class="ap-kpi-label">Contractors</span>
          <span class="ap-kpi-val">{{ counts().contractors }}</span>
        </div>
        <div class="ap-kpi-cell">
          <div class="ap-kpi-top"><span class="ap-icon-box ap-icon-box--purple"><app-bz-icon name="users" [size]="17" /></span></div>
          <span class="ap-kpi-label">Contractor Staff</span>
          <span class="ap-kpi-val">{{ counts().staff }}</span>
        </div>
        <div class="ap-kpi-cell">
          <div class="ap-kpi-top"><span class="ap-icon-box ap-icon-box--green"><app-bz-icon name="check" [size]="17" /></span></div>
          <span class="ap-kpi-label">Active Users</span>
          <span class="ap-kpi-val">{{ counts().active }}</span>
        </div>
        <div class="ap-kpi-cell">
          <div class="ap-kpi-top"><span class="ap-icon-box ap-icon-box--purple"><app-bz-icon name="clock" [size]="17" /></span></div>
          <span class="ap-kpi-label">Pending Accounts</span>
          <span class="ap-kpi-val">{{ counts().pending }}</span>
        </div>
        <div class="ap-kpi-cell">
          <div class="ap-kpi-top"><span class="ap-icon-box ap-icon-box--red"><app-bz-icon name="alert" [size]="17" /></span></div>
          <span class="ap-kpi-label">Suspended Accounts</span>
          <span class="ap-kpi-val">{{ counts().suspended }}</span>
        </div>
      </div>

      <!-- Search + Filter Toolbar -->
      <div class="ap-toolbar">
        <div class="ap-search-box">
          <span class="ap-search-icon"><app-bz-icon name="search" [size]="16" /></span>
          <input
            [ngModel]="searchQuery()"
            (ngModelChange)="searchQuery.set($event)"
            placeholder="Search name, email, user ID or organisation..."
          />
        </div>

        <div class="usr-filter-wrap">
          <button
            type="button"
            class="usr-filter-btn"
            [class.has-active]="activeFilterCount() > 0"
            (click)="filterMenuOpen.set(!filterMenuOpen())"
            aria-label="Filter users by category and state"
          >
            <app-bz-icon name="filter" [size]="15" />
            <span>Filter</span>
            @if (activeFilterCount() > 0) {
              <span class="usr-filter-badge">{{ activeFilterCount() }}</span>
            }
          </button>

          @if (filterMenuOpen()) {
            <div class="usr-filter-popover" (click)="$event.stopPropagation()">
              <div class="flex-between mb-3">
                <strong class="text-xs" style="letter-spacing: 0.04em; text-transform: uppercase; color: var(--bz-text-muted);">
                  Filter Users
                </strong>
                @if (activeFilterCount() > 0) {
                  <button type="button" class="ap-action-link" style="font-size: 12px; padding: 2px 6px;" (click)="clearFilters()">
                    Reset
                  </button>
                }
              </div>

              <div class="bz-field">
                <label class="bz-label">Category</label>
                <select
                  class="bz-select"
                  [ngModel]="roleFilter()"
                  (ngModelChange)="roleFilter.set($event)"
                  aria-label="Filter by role"
                >
                  <option value="ALL">All Categories</option>
                  <option value="ProjectOwner">Project Owner</option>
                  <option value="ContractorPM">Main Contractor</option>
                  <option value="STAFF">Contractor Staff</option>
                  <option value="PlatformAdmin">Platform Admin</option>
                </select>
              </div>

              <div class="bz-field" style="margin-bottom: 12px;">
                <label class="bz-label">Status</label>
                <select
                  class="bz-select"
                  [ngModel]="stateFilter()"
                  (ngModelChange)="stateFilter.set($event)"
                  aria-label="Filter by state"
                >
                  <option value="ALL">All States</option>
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>

              <button type="button" class="bz-btn bz-btn-primary bz-btn-sm w-full" (click)="filterMenuOpen.set(false)">
                Apply Filters
              </button>
            </div>
          }
        </div>
      </div>

      <!-- Directory Table Card -->
      <div class="ap-card" style="padding: 0; overflow: hidden;">
        <div style="padding: 16px 20px; border-bottom: 1px solid #F1F5F9; display: flex; justify-content: space-between; align-items: center;">
          <h2 style="margin: 0; font-size: 16.5px; font-weight: 800; color: #0F172A;">User Directory</h2>
          <span class="text-xs text-muted">Showing {{ filteredUsers().length }} of {{ allUsers().length }} accounts</span>
        </div>

        <div class="ap-table-wrap">
          <table class="ap-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>Name / Contact</th>
                <th>Account Category</th>
                <th>Account State</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              @for (u of filteredUsers(); track u.id) {
                <tr>
                  <td><span class="ap-id-link" (click)="openUserDetails(u.id)">{{ u.id.toUpperCase() }}</span></td>
                  <td>
                    <div class="flex-row" style="gap: 10px;">
                      <span [class]="'ap-avatar ' + avatarTone(u.id)">{{ initials(u.fullName) }}</span>
                      <div>
                        <div class="font-bold" style="color: #0F172A;">{{ u.fullName }}</div>
                        <div class="text-xs text-muted">{{ u.email }}</div>
                      </div>
                    </div>
                  </td>
                  <td>{{ roleLabel(u.accountCategory) }}</td>
                  <td>
                    <span [class]="acctBadge(u.accountState)">{{ u.accountState }}</span>
                  </td>
                  <td>
                    <button type="button" class="ap-action-link" (click)="openUserDetails(u.id)">
                      View &rarr;
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="text-center text-muted" style="padding: 32px;">No user accounts match the current search filter.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    } @else if (viewMode() === 'details' && selectedUser(); as user) {
      <!-- USER DETAILS SCREEN (Matches image 40.png) -->
      <div class="ap-page-head">
        <div>
          <h1 class="ap-title">User Details</h1>
          <p class="ap-sub">{{ user.id.toUpperCase() }} &middot; Account identity, status and authorised action history</p>
        </div>
        <button type="button" class="bz-btn bz-btn-secondary" (click)="backToDirectory()">
          &larr; Back to Users
        </button>
      </div>

      <div class="ap-banner ap-banner--amber">
        <div class="ap-banner-left">
          <app-bz-icon name="shield" [size]="16" />
          <span>Account authentication/authorisation and business verification remain strictly independent status models.</span>
        </div>
      </div>

      <div class="ap-grid-detail">
        <!-- Left Identity Card -->
        <div class="ap-card">
          <div class="flex-row mb-4" style="gap: 14px;">
            <span [class]="'ap-avatar ' + avatarTone(user.id)" style="width: 48px; height: 48px; font-size: 16px;">
              {{ initials(user.fullName) }}
            </span>
            <div>
              <h2 style="margin: 0; font-size: 20px; font-weight: 800; color: #0F172A;">{{ user.fullName }}</h2>
              <div class="text-xs text-muted">{{ user.id.toUpperCase() }} &middot; {{ roleLabel(user.accountCategory) }} account</div>
            </div>
          </div>

          <div class="ap-kv-grid">
            <div class="ap-kv-box">
              <div class="ap-kv-label">User ID</div>
              <div class="ap-kv-val">{{ user.id.toUpperCase() }}</div>
            </div>
            <div class="ap-kv-box">
              <div class="ap-kv-label">Registered Name</div>
              <div class="ap-kv-val">{{ user.fullName }}</div>
            </div>
            <div class="ap-kv-box">
              <div class="ap-kv-label">Account Category</div>
              <div class="ap-kv-val">{{ roleLabel(user.accountCategory) }}</div>
            </div>
            <div class="ap-kv-box">
              <div class="ap-kv-label">Email Address</div>
              <div class="ap-kv-val">{{ user.email }}</div>
            </div>
            <div class="ap-kv-box">
              <div class="ap-kv-label">Organisation</div>
              <div class="ap-kv-val">{{ user.organisationName || 'Independent / Platform' }}</div>
            </div>
            <div class="ap-kv-box">
              <div class="ap-kv-label">Registration Date</div>
              <div class="ap-kv-val">{{ formatDt(user.registeredAt) }}</div>
            </div>
            <div class="ap-kv-box">
              <div class="ap-kv-label">Account State</div>
              <div class="ap-kv-val">{{ user.accountState }}</div>
            </div>
            <div class="ap-kv-box">
              <div class="ap-kv-label">Company Verification</div>
              <div class="ap-kv-val">{{ userOrgVerification() || 'N/A (Non-Business Account)' }}</div>
            </div>
          </div>
        </div>

        <!-- Right Column: Two Independent Status Models + Administrative Actions -->
        <div style="display: flex; flex-direction: column; gap: 16px;">
          <div class="ap-card">
            <h3 style="margin: 0 0 6px; font-size: 16px; font-weight: 800; color: #0F172A;">Two independent status models</h3>
            <p class="text-xs text-muted mb-3">
              Account authentication/authorisation and business verification are never merged into one badge.
            </p>
            <div class="ap-kv-grid">
              <div class="ap-kv-box">
                <div class="ap-kv-label">Account State</div>
                <span [class]="acctBadge(user.accountState)">{{ user.accountState }}</span>
              </div>
              <div class="ap-kv-box">
                <div class="ap-kv-label">Business Verification</div>
                @if (userOrgVerification(); as verState) {
                  <span [class]="verBadge(verState)">{{ verState }}</span>
                } @else {
                  <span class="ap-badge ap-badge--slate">Not Applicable</span>
                }
              </div>
            </div>
          </div>

          <div class="ap-card">
            <h3 style="margin: 0 0 6px; font-size: 16px; font-weight: 800; color: #0F172A;">Administrative actions</h3>
            <p class="text-xs text-muted mb-3">High-impact actions require permission, reason, confirmation and full audit.</p>

            <div class="usr-action-row">
              <div>
                <strong>Account restriction</strong>
                <div class="text-xs text-muted">Suspend or restore when justified</div>
              </div>
              <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="viewMode.set('restrictions')">
                Review action
              </button>
            </div>

            <div class="usr-action-row" style="border-bottom: none; padding-bottom: 0;">
              <div>
                <strong>Account history</strong>
                <div class="text-xs text-muted">Previous decisions are retained</div>
              </div>
              <a routerLink="/admin/audit" class="bz-btn bz-btn-secondary bz-btn-sm">
                View audit
              </a>
            </div>
          </div>
        </div>
      </div>
    } @else if (selectedUser(); as user) {
      <!-- USER ACCOUNT RESTRICTIONS SUB-VIEW (Matches image 41.png) -->
      <div class="ap-page-head">
        <div>
          <h1 class="ap-title">User Account Restrictions</h1>
          <p class="ap-sub">{{ user.id.toUpperCase() }} &middot; Session revocation &amp; access control management</p>
        </div>
        <div class="flex-row" style="gap: 8px;">
          <button type="button" class="bz-btn bz-btn-secondary" (click)="viewMode.set('details')">Back to Details</button>
          <button type="button" class="bz-btn bz-btn-secondary" (click)="backToDirectory()">&larr; Back to User Directory</button>
        </div>
      </div>

      <div class="ap-banner ap-banner--blue">
        <div class="ap-banner-left">
          <app-bz-icon name="shield" [size]="16" />
          <span>Account suspension and business verification are independent. Historical account restrictions remain visible after reinstatement.</span>
        </div>
      </div>

      <div class="ap-grid-detail">
        <!-- Left Access Overview & Controls -->
        <div class="ap-card">
          <div class="flex-row mb-4" style="gap: 12px;">
            <span [class]="'ap-avatar ' + avatarTone(user.id)" style="width: 44px; height: 44px;">
              {{ initials(user.fullName) }}
            </span>
            <div>
              <h2 style="margin: 0; font-size: 18px; font-weight: 800; color: #0F172A;">{{ user.fullName }}</h2>
              <div class="flex-row mt-1" style="gap: 6px;">
                <span [class]="acctBadge(user.accountState)">{{ user.accountState }}</span>
                @if (userOrgVerification(); as verState) {
                  <span [class]="verBadge(verState)">Business {{ verState }}</span>
                }
              </div>
            </div>
          </div>

          <h3 style="margin: 0 0 4px; font-size: 15px; font-weight: 800; color: #0F172A;">Access overview</h3>
          <p class="text-xs text-muted mb-3">Review account and session impacts before a high-risk change.</p>

          <div class="usr-action-row">
            <span class="text-sm">Active sessions</span>
            <span class="ap-badge ap-badge--amber">{{ user.activeSessionCount }} session(s)</span>
          </div>
          <div class="usr-action-row">
            <span class="text-sm">Token generation version</span>
            <span class="ap-badge ap-badge--slate">v{{ user.tokenVersion }}</span>
          </div>
          <div class="usr-action-row mb-4" style="border-bottom: none;">
            <span class="text-sm">Permission restrictions recorded</span>
            <span class="ap-badge ap-badge--blue">{{ userRestrictions().length }} event(s)</span>
          </div>

          <div class="flex-row flex-wrap" style="gap: 10px;">
            @if (user.accountState !== 'Suspended') {
              <button
                type="button"
                class="bz-btn bz-btn-primary"
                [disabled]="user.id === store.currentUser()?.id"
                (click)="openActionModal('choose-suspend')"
              >
                <app-bz-icon name="lock" [size]="15" /> Suspend account
              </button>
            } @else {
              <button
                type="button"
                class="bz-btn bz-btn-primary"
                (click)="openActionModal('reactivate')"
              >
                <app-bz-icon name="check" [size]="15" /> Reactivate account
              </button>
            }
            <a routerLink="/admin/audit" class="bz-btn bz-btn-secondary">
              <app-bz-icon name="file" [size]="15" /> Restriction history
            </a>
          </div>
        </div>

        <!-- Right Recent Account Activity Timeline -->
        <div class="ap-card">
          <h3 style="margin: 0 0 4px; font-size: 16px; font-weight: 800; color: #0F172A;">Recent account activity</h3>
          <p class="text-xs text-muted mb-3">Attribution is permanent; no destructive editing.</p>

          @for (r of userRestrictions(); track r.id) {
            <div class="usr-timeline-item">
              <span [class]="'ap-icon-box ' + (r.action === 'Restrict' ? 'ap-icon-box--red' : 'ap-icon-box--green')">
                <app-bz-icon [name]="r.action === 'Restrict' ? 'lock' : 'check'" [size]="15" />
              </span>
              <div style="flex: 1;">
                <div class="flex-between">
                  <strong class="text-sm">{{ r.action === 'Restrict' ? 'Account Suspended' : 'Account Reactivated' }}</strong>
                  <span class="text-xs text-muted">{{ formatDt(r.timestamp) }}</span>
                </div>
                <div class="text-xs text-muted mt-1">{{ r.reason }}</div>
                <div class="text-xs mt-1" style="color: #64748B;">By {{ r.actingAdminName }}</div>
              </div>
            </div>
          } @empty {
            <div class="ap-kv-box text-xs text-muted">
              No account suspensions recorded for {{ user.fullName }}. Access currently operates normally.
            </div>
          }
        </div>
      </div>
    }

    <!-- Multi-Step Modals Matching Reference Screens image 42, 43, 44.png -->
    @if (modalMode() && selectedUser(); as user) {
      <div class="ap-modal-backdrop" (click)="closeModal()">
        <div class="ap-modal" (click)="$event.stopPropagation()">
          @if (modalErr()) {
            <div class="ap-banner ap-banner--red mb-3">{{ modalErr() }}</div>
          }

          @if (modalMode() === 'choose-suspend') {
            <span class="ap-icon-box ap-icon-box--red mb-3"><app-bz-icon name="alert" [size]="20" /></span>
            <h2 style="margin: 0 0 6px; font-size: 20px; font-weight: 800; color: #0F172A;">Choose account action</h2>
            <p class="text-xs text-muted mb-4">Current state: Active. Suspension requires justification and session invalidation.</p>

            <div class="ap-kv-box mb-4">
              <div class="flex-between mb-2">
                <span class="text-xs text-muted">Target</span>
                <strong class="text-sm">{{ user.id.toUpperCase() }}</strong>
              </div>
              <div class="flex-between mb-2">
                <span class="text-xs text-muted">Access state</span>
                <span [class]="acctBadge(user.accountState)">{{ user.accountState }}</span>
              </div>
              <div class="flex-between">
                <span class="text-xs text-muted">Action</span>
                <span class="ap-badge ap-badge--red">Suspend</span>
              </div>
            </div>

            <div class="flex-between" style="justify-content: flex-end; gap: 10px;">
              <button type="button" class="bz-btn bz-btn-secondary" (click)="closeModal()">Cancel</button>
              <button type="button" class="bz-btn bz-btn-primary" (click)="modalMode.set('suspend-reason')">
                Continue to reason
              </button>
            </div>
          } @else if (modalMode() === 'suspend-reason') {
            <span class="ap-icon-box ap-icon-box--red mb-3"><app-bz-icon name="alert" [size]="20" /></span>
            <h2 style="margin: 0 0 6px; font-size: 20px; font-weight: 800; color: #0F172A;">Suspend this account?</h2>
            <p class="text-xs text-muted mb-3">The user will lose access and all active sessions will be revoked immediately.</p>

            <div class="bz-field">
              <label class="bz-label">Account to restrict</label>
              <input class="bz-input" [value]="user.fullName + ' · ' + user.id.toUpperCase()" disabled />
            </div>
            <div class="bz-field">
              <label class="bz-label">Suspension reason <span class="req">*</span></label>
              <textarea class="bz-textarea" [(ngModel)]="actionReason" placeholder="Document policy or security justification (min 8 chars)..."></textarea>
            </div>
            <div class="bz-field">
              <label class="bz-label">Policy / support reference</label>
              <input class="bz-input" [(ngModel)]="policyRef" placeholder="e.g., SEC-008 / TKT-0060" />
            </div>

            <div class="ap-banner ap-banner--amber mb-4">
              <span>Suspending this user blocks login access immediately but does <strong>not</strong> revoke company verification.</span>
            </div>

            <div class="flex-between" style="justify-content: flex-end; gap: 10px;">
              <button type="button" class="bz-btn bz-btn-secondary" (click)="closeModal()">Cancel</button>
              <button type="button" class="bz-btn bz-btn-primary" (click)="confirmSuspend()">
                Confirm suspension
              </button>
            </div>
          } @else if (modalMode() === 'reactivate') {
            <span class="ap-icon-box ap-icon-box--green mb-3"><app-bz-icon name="check" [size]="20" /></span>
            <h2 style="margin: 0 0 6px; font-size: 20px; font-weight: 800; color: #0F172A;">Reactivate suspended account</h2>
            <p class="text-xs text-muted mb-3">Restoring access is a separate decision and preserves previous restriction logs.</p>

            <div class="ap-kv-box mb-3">
              <div class="flex-between mb-2">
                <span class="text-xs text-muted">Before</span>
                <span class="ap-badge ap-badge--red">Suspended</span>
              </div>
              <div class="flex-between">
                <span class="text-xs text-muted">After</span>
                <span class="ap-badge ap-badge--green">Active</span>
              </div>
            </div>

            <div class="bz-field">
              <label class="bz-label">Reinstatement reason <span class="req">*</span></label>
              <textarea class="bz-textarea" [(ngModel)]="actionReason" placeholder="Confirm documented clearance / resolution..."></textarea>
            </div>

            <div class="flex-between" style="justify-content: flex-end; gap: 10px;">
              <button type="button" class="bz-btn bz-btn-secondary" (click)="closeModal()">Cancel</button>
              <button type="button" class="bz-btn bz-btn-primary" (click)="confirmReactivate()">
                Confirm reactivation
              </button>
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [
    ADMIN_SHARED_STYLES,
    `
      .usr-action-row {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding: 12px 0; border-bottom: 1px solid #F1F5F9;
      }
      .usr-timeline-item {
        display: flex; align-items: flex-start; gap: 12px; padding: 10px 0; border-bottom: 1px solid #F1F5F9;
      }
      .usr-timeline-item:last-child { border-bottom: none; }
      .usr-filter-wrap { position: relative; flex-shrink: 0; }
      .usr-filter-btn {
        height: 40px; padding: 0 14px; border-radius: var(--bz-radius-sm);
        border: 1px solid var(--bz-border-strong);
        background: rgba(255, 255, 255, 0.82); backdrop-filter: blur(10px);
        color: var(--bz-navy); font-size: 13.5px; font-weight: 700; cursor: pointer;
        display: inline-flex; align-items: center; gap: 8px;
        transition: all 0.15s var(--bz-ease);
      }
      .usr-filter-btn:hover { background: #FFFFFF; border-color: var(--bz-orange); color: var(--bz-orange-hover); }
      .usr-filter-btn.has-active {
        border-color: var(--bz-orange); background: rgba(255, 244, 232, 0.9); color: var(--bz-orange-hover);
      }
      .usr-filter-badge {
        min-width: 19px; height: 19px; padding: 0 5px; border-radius: 999px;
        background: var(--bz-orange); color: #FFFFFF; font-size: 11px; font-weight: 800;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .usr-filter-popover {
        position: absolute; right: 0; top: 46px; width: 256px; z-index: 50;
        padding: 16px; border-radius: var(--bz-radius-md);
        background: rgba(255, 255, 255, 0.94);
        backdrop-filter: blur(20px) saturate(170%);
        -webkit-backdrop-filter: blur(20px) saturate(170%);
        border: 1px solid rgba(255, 255, 255, 0.95);
        box-shadow: var(--bz-shadow-lg);
      }
    `,
  ],
})
export class AdminUsersComponent {
  readonly store = inject(BuildZyncStoreService);
  private readonly gov = inject(MockCommercialGovernanceService);

  readonly viewMode = signal<UsersViewMode>('directory');
  readonly selectedUserId = signal<string | null>(null);
  readonly modalMode = signal<ActionModalMode>(null);
  readonly modalErr = signal('');
  readonly filterMenuOpen = signal(false);

  readonly searchQuery = signal('');
  readonly roleFilter = signal('ALL');
  readonly stateFilter = signal('ALL');
  actionReason = '';
  policyRef = 'SEC-2026-001';

  readonly avatarTone = avatarToneClass;
  readonly initials = nameInitials;
  readonly acctBadge = accountBadgeClass;
  readonly verBadge = verificationBadgeClass;
  readonly roleLabel = roleDisplayLabel;
  readonly formatDt = formatDateShort;

  readonly allUsers = computed(() => this.store.state().users);
  readonly activeFilterCount = computed(
    () => (this.roleFilter() !== 'ALL' ? 1 : 0) + (this.stateFilter() !== 'ALL' ? 1 : 0),
  );

  readonly counts = computed(() => {
    const list = this.allUsers();
    return {
      owners: list.filter((u) => u.accountCategory === 'ProjectOwner').length,
      contractors: list.filter((u) => u.accountCategory === 'ContractorPM').length,
      staff: list.filter((u) => u.accountCategory === 'SiteEngineer' || u.accountCategory === 'SiteSupervisor').length,
      active: list.filter((u) => u.accountState === 'Active').length,
      pending: list.filter((u) => u.accountState === 'Pending').length,
      suspended: list.filter((u) => u.accountState === 'Suspended').length,
    };
  });

  readonly filteredUsers = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const rf = this.roleFilter();
    const sf = this.stateFilter();
    return this.allUsers().filter((u) => {
      if (rf === 'STAFF') {
        if (u.accountCategory !== 'SiteEngineer' && u.accountCategory !== 'SiteSupervisor') return false;
      } else if (rf !== 'ALL' && u.accountCategory !== rf) {
        return false;
      }
      if (sf !== 'ALL' && u.accountState !== sf) return false;
      if (!q) return true;
      return (
        u.id.toLowerCase().includes(q) ||
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.organisationName ?? '').toLowerCase().includes(q)
      );
    });
  });

  clearFilters(): void {
    this.roleFilter.set('ALL');
    this.stateFilter.set('ALL');
  }

  readonly selectedUser = computed<UserAccount | null>(
    () => this.allUsers().find((u) => u.id === this.selectedUserId()) ?? null,
  );

  readonly userOrgVerification = computed<string | null>(() => {
    const u = this.selectedUser();
    if (!u?.organisationId) return null;
    return this.store.state().organisations.find((o) => o.id === u.organisationId)?.verificationState ?? null;
  });

  readonly userRestrictions = computed(() => {
    const id = this.selectedUserId();
    return id ? this.store.state().restrictionHistory.filter((r) => r.targetUserId === id) : [];
  });

  openUserDetails(userId: string): void {
    this.selectedUserId.set(userId);
    this.viewMode.set('details');
  }

  backToDirectory(): void {
    this.viewMode.set('directory');
    this.selectedUserId.set(null);
  }

  openActionModal(mode: ActionModalMode): void {
    this.modalErr.set('');
    this.actionReason = '';
    this.modalMode.set(mode);
  }

  closeModal(): void {
    this.modalMode.set(null);
    this.modalErr.set('');
  }

  confirmSuspend(): void {
    const user = this.selectedUser();
    if (!user) return;
    const reason = this.policyRef.trim() ? `${this.actionReason.trim()} [Ref: ${this.policyRef.trim()}]` : this.actionReason;
    const res = this.gov.adminRestrictUser(user.id, reason);
    if (!res.ok) {
      this.modalErr.set(res.error || 'Could not suspend user.');
      return;
    }
    this.closeModal();
  }

  confirmReactivate(): void {
    const user = this.selectedUser();
    if (!user) return;
    const res = this.gov.adminReactivateUser(user.id, this.actionReason);
    if (!res.ok) {
      this.modalErr.set(res.error || 'Could not reactivate user.');
      return;
    }
    this.closeModal();
  }

  exportUsersCsv(): void {
    triggerCsvDownload(
      'buildzync-users-directory.csv',
      ['User ID', 'Full Name', 'Email', 'Category', 'Organisation', 'Account State', 'Registered At'],
      this.filteredUsers().map((u) => [
        u.id.toUpperCase(),
        u.fullName,
        u.email,
        this.roleLabel(u.accountCategory),
        u.organisationName || '-',
        u.accountState,
        formatDateTime(u.registeredAt),
      ]),
    );
    this.store.showToast('success', 'Directory Exported', `${this.filteredUsers().length} user record(s) downloaded.`);
  }
}
