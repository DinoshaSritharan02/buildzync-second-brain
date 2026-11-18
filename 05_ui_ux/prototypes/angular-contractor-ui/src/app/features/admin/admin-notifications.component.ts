import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { MockCommercialGovernanceService } from '../../mock-api/mock-commercial-governance.service';
import { AppNotification, PlatformAnnouncement } from '../../data/models';
import { formatDateTime } from '../../core/formatters';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { ADMIN_SHARED_STYLES } from './admin-shared';

@Component({
  selector: 'app-admin-notifications',
  standalone: true,
  imports: [FormsModule, BzIconComponent],
  template: `
    <div class="ap-breadcrumb">
      <span>Platform Admin</span>
      <span>&rsaquo;</span>
      <span>Notifications</span>
      <span>&rsaquo;</span>
      <span class="ap-crumb-cur">{{ activeTabLabel() }}</span>
    </div>

    <div class="ap-page-head">
      <div>
        <h1 class="ap-title">Notifications &amp; Announcements</h1>
        <p class="ap-sub">Review role-authorised notifications, send platform announcements, and inspect source-linked delivery attempts.</p>
      </div>
      @if (activeTab() === 'announcements') {
        <button
          type="button"
          class="bz-btn bz-btn-primary"
          (click)="composeMode.set(!composeMode())"
        >
          <app-bz-icon [name]="composeMode() ? 'x' : 'plus'" [size]="15" />
          {{ composeMode() ? 'Back to Announcements' : 'New Announcement' }}
        </button>
      }
    </div>

    <!-- Top Context Strip (Matches image 53, 55, 56) -->
    @if (activeTab() === 'inbox') {
      <div class="ap-kpi-strip">
        <div class="ap-kpi-cell">
          <div class="ap-kpi-top"><span class="ap-icon-box ap-icon-box--orange"><app-bz-icon name="bell" [size]="17" /></span></div>
          <span class="ap-kpi-label">Unread Alerts</span>
          <span class="ap-kpi-val">{{ unreadCount() }}</span>
          <span class="ap-kpi-meta">Actionable role-authorised notices</span>
        </div>
        <div class="ap-kpi-cell">
          <div class="ap-kpi-top"><span class="ap-icon-box ap-icon-box--blue"><app-bz-icon name="file" [size]="17" /></span></div>
          <span class="ap-kpi-label">Total Inbox Notices</span>
          <span class="ap-kpi-val">{{ inboxItems().length }}</span>
          <span class="ap-kpi-meta">Linked to governance source records</span>
        </div>
      </div>
    } @else if (activeTab() === 'announcements') {
      <div class="ap-kpi-strip">
        <div class="ap-kpi-cell">
          <span class="ap-kpi-label">Published Notices</span>
          <span class="ap-kpi-val">{{ annCounts().published }}</span>
        </div>
        <div class="ap-kpi-cell">
          <span class="ap-kpi-label">Scheduled / Draft</span>
          <span class="ap-kpi-val">{{ annCounts().queued }}</span>
        </div>
        <div class="ap-kpi-cell">
          <span class="ap-kpi-label">Permitted Audiences</span>
          <span class="ap-kpi-val">3</span>
        </div>
      </div>
    } @else {
      <div class="ap-kpi-strip">
        <div class="ap-kpi-cell">
          <span class="ap-kpi-label">Recorded Attempts</span>
          <span class="ap-kpi-val">{{ deliveryCounts().total }}</span>
        </div>
        <div class="ap-kpi-cell">
          <span class="ap-kpi-label">Delivered / Sent</span>
          <span class="ap-kpi-val">{{ deliveryCounts().sent }}</span>
        </div>
        <div class="ap-kpi-cell">
          <span class="ap-kpi-label">Queued / Pending</span>
          <span class="ap-kpi-val">{{ deliveryCounts().queued }}</span>
        </div>
        <div class="ap-kpi-cell">
          <span class="ap-kpi-label">Failed</span>
          <span class="ap-kpi-val ap-kpi-val--orange">{{ deliveryCounts().failed }}</span>
        </div>
      </div>
    }

    <!-- 3 Sub-Tabs Pill Bar -->
    <div class="ap-pill-bar mb-4">
      <button type="button" class="ap-pill-tab" [class.is-active]="activeTab() === 'inbox'" (click)="activeTab.set('inbox')">
        <app-bz-icon name="bell" [size]="15" /> Inbox
      </button>
      <button type="button" class="ap-pill-tab" [class.is-active]="activeTab() === 'announcements'" (click)="activeTab.set('announcements'); composeMode.set(false)">
        <app-bz-icon name="spark" [size]="15" /> Announcements
      </button>
      <button type="button" class="ap-pill-tab" [class.is-active]="activeTab() === 'delivery'" (click)="activeTab.set('delivery')">
        <app-bz-icon name="chart" [size]="15" /> Delivery Logs
      </button>
    </div>

    <!-- TAB 1: INBOX (Matches image 53 & 54) -->
    @if (activeTab() === 'inbox') {
      <div class="ap-toolbar">
        <div class="ntf-toolbar-left">
          <div class="ap-search-box">
            <span class="ap-search-icon"><app-bz-icon name="search" [size]="16" /></span>
            <input
              [ngModel]="inboxQuery()"
              (ngModelChange)="inboxQuery.set($event)"
              placeholder="Search by title, category, linked record..."
            />
          </div>

          <div class="ntf-filter-wrap">
            <button
              type="button"
              class="ntf-filter-btn"
              [class.has-active]="activeFilterCount() > 0"
              (click)="filterMenuOpen.set(!filterMenuOpen())"
              aria-label="Filter inbox notifications by status and category"
            >
              <app-bz-icon name="filter" [size]="15" />
              <span>Filter</span>
              @if (activeFilterCount() > 0) {
                <span class="ntf-filter-badge">{{ activeFilterCount() }}</span>
              }
            </button>

            <div class="ntf-filter-popover" [class.is-open]="filterMenuOpen()">
              <div class="flex-between mb-3">
                <strong class="text-xs" style="letter-spacing: 0.04em; text-transform: uppercase; color: var(--bz-text-muted);">
                  Filter Notifications
                </strong>
                @if (activeFilterCount() > 0) {
                  <button type="button" class="ap-action-link" style="font-size: 12px; padding: 2px 6px;" (click)="clearFilters()">
                    Reset
                  </button>
                }
              </div>

              <div class="mb-3">
                <div class="ntf-filter-section-lbl">Status</div>
                <div class="ntf-chip-group">
                  @for (opt of readStateOptions; track opt.key) {
                    <button
                      type="button"
                      class="ntf-chip-opt"
                      [class.is-active]="readFilter() === opt.key"
                      (click)="readFilter.set(opt.key)"
                    >
                      {{ opt.label }}
                    </button>
                  }
                </div>
              </div>

              <div>
                <div class="ntf-filter-section-lbl">Category</div>
                <div class="ntf-cat-dropdown">
                  <button
                    type="button"
                    class="ntf-cat-trigger"
                    [class.is-open]="categoryMenuOpen()"
                    (click)="categoryMenuOpen.set(!categoryMenuOpen())"
                  >
                    <span>{{ categoryFilter() === 'ALL' ? 'All Categories' : categoryFilter() }}</span>
                    <span class="ntf-cat-caret">{{ categoryMenuOpen() ? '&#9652;' : '&#9662;' }}</span>
                  </button>
                  @if (categoryMenuOpen()) {
                    <div class="ntf-cat-menu">
                      <button
                        type="button"
                        class="ntf-cat-opt"
                        [class.is-active]="categoryFilter() === 'ALL'"
                        (click)="selectCategory('ALL')"
                      >
                        All Categories
                      </button>
                      @for (cat of inboxCategories(); track cat) {
                        <button
                          type="button"
                          class="ntf-cat-opt"
                          [class.is-active]="categoryFilter() === cat"
                          (click)="selectCategory(cat)"
                        >
                          {{ cat }}
                        </button>
                      }
                    </div>
                  }
                </div>
              </div>
            </div>
          </div>
        </div>

        <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="store.markAllNotificationsRead()">
          Mark all read
        </button>
      </div>

      @if (!selectedNotif()) {
        <div class="ap-card">
          @for (n of filteredInbox(); track n.id) {
            <div class="ntf-row" (click)="openNotifDetail(n)">
              <span [class]="'ap-icon-box ' + (n.isRead ? 'ap-icon-box--slate' : 'ap-icon-box--orange')">
                <app-bz-icon name="bell" [size]="16" />
              </span>
              <div style="flex: 1; min-width: 0;">
                <div class="flex-row" style="gap: 8px;">
                  <strong class="text-sm">{{ n.title }}</strong>
                  @if (!n.isRead) {
                    <span class="ntf-dot"></span>
                  }
                </div>
                <div class="text-xs text-muted mt-1">{{ n.message }}</div>
                <div class="text-xs mt-1" style="color: #64748B;">{{ n.id.toUpperCase() }} &middot; {{ n.category }} &middot; {{ formatDt(n.timestamp) }}</div>
              </div>
              <span [class]="'ap-badge ' + (n.isRead ? 'ap-badge--slate' : 'ap-badge--amber')">
                {{ n.isRead ? 'Read' : 'Unread' }}
              </span>
            </div>
          } @empty {
            <div class="text-center text-muted text-sm p-4">No notifications match the current search.</div>
          }
        </div>
      } @else if (selectedNotif(); as detail) {
        <div class="ap-card">
          <div class="flex-between mb-3">
            <div>
              <h2 style="margin: 0; font-size: 18px; font-weight: 800; color: #0F172A;">Notification Details</h2>
              <div class="text-xs text-muted">Exact event and authorised source context</div>
            </div>
            <span [class]="'ap-badge ' + (detail.isRead ? 'ap-badge--slate' : 'ap-badge--amber')">
              {{ detail.isRead ? 'Read' : 'Unread' }}
            </span>
          </div>

          <div class="text-xs font-bold mb-1" style="color: var(--bz-orange-hover);">{{ detail.id.toUpperCase() }} &middot; {{ detail.category.toUpperCase() }}</div>
          <h3 style="margin: 0 0 6px; font-size: 18px; font-weight: 800; color: var(--bz-text);">{{ detail.title }}</h3>
          <p class="text-sm text-muted mb-3">{{ detail.message }}</p>

          <div class="ap-kv-box mb-4">
            <div class="flex-between mb-2"><span class="text-xs text-muted">Source route</span><strong class="text-xs">{{ detail.targetRoute }}</strong></div>
            <div class="flex-between mb-2"><span class="text-xs text-muted">Created</span><strong class="text-xs">{{ formatDt(detail.timestamp) }}</strong></div>
            <div class="flex-between"><span class="text-xs text-muted">Audience</span><strong class="text-xs">Authorised platform administrators</strong></div>
          </div>

          <div class="flex-row flex-wrap" style="gap: 10px;">
            <button type="button" class="bz-btn bz-btn-secondary" (click)="selectedNotifId.set(null)">&larr; Back to Inbox</button>
            <button type="button" class="bz-btn bz-btn-primary" (click)="navigateToSource(detail)">
              Open Source Record &rarr;
            </button>
          </div>
        </div>
      }
    }

    <!-- TAB 2: ANNOUNCEMENTS (Matches image 17 & 55) -->
    @if (activeTab() === 'announcements') {
      @if (composeMode()) {
        <div class="ap-grid-detail">
          <div class="ap-card">
            <div class="flex-between mb-3">
              <div>
                <h2 style="margin: 0; font-size: 17px; font-weight: 800; color: #0F172A;">Compose Platform Announcement</h2>
                <div class="text-xs text-muted">Authorised notice broadcast to selected BuildZync cohorts</div>
              </div>
              <span class="ap-badge ap-badge--slate">New Notice</span>
            </div>

            <div class="ap-banner ap-banner--blue mb-3">
              <span>Audience, wording and templates should follow approved platform policy. System notices are not construction approvals.</span>
            </div>

            @if (annError()) {
              <div class="ap-banner ap-banner--red mb-3">{{ annError() }}</div>
            }

            <div class="bz-field">
              <label class="bz-label">Announcement Title <span class="req">*</span></label>
              <input class="bz-input" [(ngModel)]="annTitle" placeholder="Enter approved announcement title" />
            </div>

            <div class="bz-field">
              <label class="bz-label">Recipient Groups <span class="req">*</span></label>
              <div class="flex-row flex-wrap" style="gap: 8px;">
                @for (aud of audiences; track aud) {
                  <button
                    type="button"
                    class="bz-btn bz-btn-sm"
                    [class.bz-btn-primary]="annAudience === aud"
                    [class.bz-btn-secondary]="annAudience !== aud"
                    (click)="annAudience = aud"
                  >
                    {{ annAudience === aud ? '✓ ' : '' }}{{ aud }}
                  </button>
                }
              </div>
            </div>

            <div class="bz-field">
              <label class="bz-label">Message Body <span class="req">*</span></label>
              <textarea class="bz-textarea" rows="4" [(ngModel)]="annBody" placeholder="Type the approved announcement body..."></textarea>
            </div>

            <div class="bz-field">
              <label class="bz-label">Optional Scheduled Publish Time (Leave blank for immediate)</label>
              <input type="datetime-local" class="bz-input" [(ngModel)]="annSchedule" />
            </div>

            <div class="flex-between" style="justify-content: flex-end; gap: 10px;">
              <button type="button" class="bz-btn bz-btn-secondary" (click)="composeMode.set(false)">Cancel</button>
              <button type="button" class="bz-btn bz-btn-primary" (click)="publishAnnouncement()">
                Publish Announcement &rarr;
              </button>
            </div>
          </div>

          <div class="ap-card">
            <h3 style="margin: 0 0 4px; font-size: 16px; font-weight: 800; color: #0F172A;">Delivery Scope</h3>
            <p class="text-xs text-muted mb-3">Review the target audience</p>

            <div class="ap-banner ap-banner--amber mb-3">
              <div>
                <strong>Audience confirmation</strong>
                <div class="text-xs mt-1">Target selected: <strong>{{ annAudience }}</strong></div>
              </div>
            </div>

            <div class="ap-kv-box text-xs mb-3" style="line-height: 1.6;">
              <strong>Notification type:</strong> Platform announcement<br />
              <strong>Business actions:</strong> None (Broadcast only)<br />
              <strong>Audit:</strong> Logged with actor &amp; audience
            </div>

            <div class="ap-banner ap-banner--amber" style="margin-bottom: 0;">
              <span>Do not use platform announcements to replace formal project agreements, Owner approvals, or technical site instructions.</span>
            </div>
          </div>
        </div>
      } @else {
        <div class="ap-card">
          <div class="flex-between mb-3">
            <div>
              <h2 style="margin: 0; font-size: 16.5px; font-weight: 800; color: #0F172A;">Published &amp; queued announcements</h2>
              <div class="text-xs text-muted">Approved system messages; not contractual instructions or project approvals.</div>
            </div>
          </div>

          @for (a of store.state().announcements; track a.id) {
            <div class="ntf-row" style="cursor: default;">
              <span class="ap-icon-box ap-icon-box--orange"><app-bz-icon name="spark" [size]="16" /></span>
              <div style="flex: 1;">
                <div class="flex-row" style="gap: 8px; flex-wrap: wrap;">
                  <strong class="text-sm">{{ a.title }}</strong>
                  <span [class]="'ap-badge ' + (a.status === 'Published' ? 'ap-badge--blue' : 'ap-badge--amber')">{{ a.status }}</span>
                </div>
                <div class="text-xs text-muted mt-1">{{ a.messageBody }}</div>
                <div class="text-xs mt-1" style="color: #64748B;">
                  {{ a.id.toUpperCase() }} &middot; Audience: {{ a.targetAudience }} &middot; By {{ a.createdByAdmin }}
                </div>
              </div>
            </div>
          }
        </div>
      }
    }

    <!-- TAB 3: DELIVERY LOGS (Matches image 56.png — enforces QA-18 retry only on Failed) -->
    @if (activeTab() === 'delivery') {
      <div class="ap-card" style="padding: 0; overflow: hidden;">
        <div style="padding: 16px 20px; border-bottom: 1px solid #F1F5F9;">
          <h2 style="margin: 0; font-size: 16.5px; font-weight: 800; color: #0F172A;">Notification Delivery Log</h2>
          <p class="text-xs text-muted" style="margin: 3px 0 0;">
            One delivery record per source event, recipient and channel; retry sends ONLY the transport layer without duplicating business notices (QA-18).
          </p>
        </div>

        <div class="ap-table-wrap">
          <table class="ap-table">
            <thead>
              <tr>
                <th>Notification ID</th>
                <th>Recipient</th>
                <th>Type / Channel</th>
                <th>Outcome</th>
                <th>Updated</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              @for (d of store.state().deliveryRecords; track d.id) {
                <tr>
                  <td><strong style="color: var(--bz-orange-hover);">{{ d.id.toUpperCase() }}</strong></td>
                  <td>
                    <strong>{{ d.recipientName }}</strong>
                    <div class="text-xs text-muted">{{ d.recipientCategory }}</div>
                  </td>
                  <td>
                    <div>{{ d.title }}</div>
                    <div class="text-xs text-muted">{{ d.channel }} (Attempt #{{ d.attemptCount }})</div>
                  </td>
                  <td>
                    <span
                      class="ap-badge"
                      [class.ap-badge--green]="d.deliveryState === 'Sent'"
                      [class.ap-badge--red]="d.deliveryState === 'Failed'"
                      [class.ap-badge--amber]="d.deliveryState === 'Queued' || d.deliveryState === 'Pending'"
                    >
                      {{ d.deliveryState }}
                    </span>
                    @if (d.errorCode) {
                      <div class="text-xs" style="color: #B91C1C; margin-top: 2px;">{{ d.errorCode }}</div>
                    }
                  </td>
                  <td class="text-xs text-muted">{{ formatDt(d.lastAttemptAt) }}</td>
                  <td>
                    @if (d.deliveryState === 'Failed') {
                      <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="gov.adminRetryDeliveryRecord(d.id)">
                        <app-bz-icon name="refresh" [size]="13" /> Retry Transport
                      </button>
                    } @else {
                      <span class="text-xs text-muted">Complete</span>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="ap-banner ap-banner--amber" style="margin: 14px 18px;">
          <span>Delivery confirmation is independent of verification decision status. Retry is only enabled for eligible failed deliveries.</span>
        </div>
      </div>
    }
  `,
  styles: [
    ADMIN_SHARED_STYLES,
    `
      .ntf-row {
        display: flex; align-items: flex-start; gap: 14px; padding: 14px 4px;
        border-bottom: 1px solid var(--bz-border); cursor: pointer;
      }
      .ntf-row:hover { background: rgba(255, 255, 255, 0.72); }
      .ntf-row:last-child { border-bottom: none; }
      .ntf-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--bz-orange); display: inline-block; }
      .ntf-toolbar-left { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 260px; }
      .ntf-toolbar-left .ap-search-box { flex: 1; max-width: 400px; }
      .ntf-filter-wrap { position: relative; flex-shrink: 0; padding-bottom: 6px; margin-bottom: -6px; }
      .ntf-filter-btn {
        height: 40px; padding: 0 14px; border-radius: var(--bz-radius-sm);
        border: 1px solid var(--bz-border-strong);
        background: rgba(255, 255, 255, 0.82); backdrop-filter: blur(10px);
        color: var(--bz-navy); font-size: 13.5px; font-weight: 700; cursor: pointer;
        display: inline-flex; align-items: center; gap: 8px;
        transition: all 0.15s var(--bz-ease);
      }
      .ntf-filter-btn:hover { background: #FFFFFF; border-color: var(--bz-orange); color: var(--bz-orange-hover); }
      .ntf-filter-btn.has-active {
        border-color: var(--bz-orange); background: rgba(255, 244, 232, 0.9); color: var(--bz-orange-hover);
      }
      .ntf-filter-badge {
        min-width: 19px; height: 19px; padding: 0 5px; border-radius: 999px;
        background: var(--bz-orange); color: #FFFFFF; font-size: 11px; font-weight: 800;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .ntf-filter-popover {
        position: absolute; left: 0; top: 44px; width: 290px; max-width: calc(100vw - 48px); z-index: 60;
        padding: 16px; border-radius: var(--bz-radius-md);
        background: rgba(255, 255, 255, 0.94);
        backdrop-filter: blur(20px) saturate(170%);
        -webkit-backdrop-filter: blur(20px) saturate(170%);
        border: 1px solid rgba(255, 255, 255, 0.95);
        box-shadow: var(--bz-shadow-lg);
        opacity: 0; visibility: hidden; transform: translateY(-6px); pointer-events: none;
        transition: opacity 0.16s var(--bz-ease), transform 0.16s var(--bz-ease), visibility 0.16s;
      }
      .ntf-filter-wrap:hover .ntf-filter-popover,
      .ntf-filter-wrap:focus-within .ntf-filter-popover,
      .ntf-filter-popover.is-open {
        opacity: 1; visibility: visible; transform: translateY(0); pointer-events: auto;
      }
      .ntf-filter-section-lbl {
        font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em;
        color: var(--bz-text-muted); margin-bottom: 7px;
      }
      .ntf-chip-group { display: flex; flex-wrap: wrap; gap: 6px; }
      .ntf-chip-opt {
        border: 1px solid var(--bz-border); background: rgba(248, 250, 252, 0.85);
        color: var(--bz-text-secondary); border-radius: 999px; padding: 5px 11px;
        font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.14s;
      }
      .ntf-chip-opt:hover { border-color: var(--bz-orange-border); color: var(--bz-orange-hover); background: #FFFFFF; }
      .ntf-chip-opt.is-active {
        background: linear-gradient(135deg, var(--bz-orange) 0%, #FF962E 100%);
        border-color: transparent; color: #FFFFFF; font-weight: 700;
        box-shadow: 0 3px 10px rgba(255, 122, 0, 0.24);
      }
      .ntf-cat-dropdown { position: relative; }
      .ntf-cat-trigger {
        width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 9px 12px; border-radius: var(--bz-radius-sm); font-size: 13px; font-weight: 600;
        color: var(--bz-navy); background: rgba(255, 255, 255, 0.88);
        border: 1px solid var(--bz-border); cursor: pointer; transition: border-color 0.15s, box-shadow 0.15s;
      }
      .ntf-cat-trigger:hover, .ntf-cat-trigger.is-open {
        border-color: var(--bz-orange-border); box-shadow: 0 0 0 3px rgba(255, 122, 0, 0.1);
      }
      .ntf-cat-caret { font-size: 11px; color: var(--bz-text-muted); }
      .ntf-cat-menu {
        margin-top: 6px; max-height: 160px; overflow-y: auto; display: flex; flex-direction: column; gap: 3px;
        padding: 6px; border-radius: var(--bz-radius-sm);
        background: rgba(255, 255, 255, 0.96); backdrop-filter: blur(16px);
        border: 1px solid var(--bz-border); box-shadow: var(--bz-shadow-sm);
      }
      .ntf-cat-opt {
        width: 100%; text-align: left; border: none; background: transparent;
        color: var(--bz-text-secondary); padding: 7px 10px; border-radius: 6px;
        font-size: 12.5px; font-weight: 500; cursor: pointer; transition: background 0.12s, color 0.12s;
      }
      .ntf-cat-opt:hover { background: var(--bz-orange-soft); color: var(--bz-orange-hover); }
      .ntf-cat-opt.is-active {
        background: linear-gradient(135deg, var(--bz-orange) 0%, #FF962E 100%);
        color: #FFFFFF; font-weight: 700;
      }
    `,
  ],
})
export class AdminNotificationsComponent {
  readonly store = inject(BuildZyncStoreService);
  readonly gov = inject(MockCommercialGovernanceService);
  private readonly router = inject(Router);
  readonly formatDt = formatDateTime;

  readonly activeTab = signal<'inbox' | 'announcements' | 'delivery'>('inbox');
  readonly composeMode = signal(false);
  readonly selectedNotifId = signal<string | null>(null);
  readonly annError = signal('');
  readonly filterMenuOpen = signal(false);
  readonly categoryMenuOpen = signal(false);
  readonly readFilter = signal<'ALL' | 'UNREAD' | 'READ'>('ALL');
  readonly categoryFilter = signal('ALL');
  readonly inboxQuery = signal('');

  readonly readStateOptions = [
    { key: 'ALL', label: 'All' },
    { key: 'UNREAD', label: 'Unread' },
    { key: 'READ', label: 'Read' },
  ] as const;

  readonly activeFilterCount = computed(
    () => (this.readFilter() !== 'ALL' ? 1 : 0) + (this.categoryFilter() !== 'ALL' ? 1 : 0),
  );

  annTitle = '';
  annBody = '';
  annAudience: PlatformAnnouncement['targetAudience'] = 'All Users';
  annSchedule = '';
  readonly audiences: PlatformAnnouncement['targetAudience'][] = ['All Users', 'Project Owners', 'Contractors'];

  readonly inboxItems = computed(() => this.store.state().notifications);
  readonly inboxCategories = computed(() => Array.from(new Set(this.inboxItems().map((n) => n.category))).sort());
  readonly unreadCount = computed(() => this.inboxItems().filter((n) => !n.isRead).length);

  readonly filteredInbox = computed(() => {
    const q = this.inboxQuery().trim().toLowerCase();
    const rf = this.readFilter();
    const cf = this.categoryFilter();
    return this.inboxItems().filter((n) => {
      if (rf === 'UNREAD' && n.isRead) return false;
      if (rf === 'READ' && !n.isRead) return false;
      if (cf !== 'ALL' && n.category !== cf) return false;
      if (!q) return true;
      return (
        n.id.toLowerCase().includes(q) ||
        n.title.toLowerCase().includes(q) ||
        n.message.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q)
      );
    });
  });

  selectCategory(cat: string): void {
    this.categoryFilter.set(cat);
    this.categoryMenuOpen.set(false);
  }

  clearFilters(): void {
    this.readFilter.set('ALL');
    this.categoryFilter.set('ALL');
    this.categoryMenuOpen.set(false);
    this.filterMenuOpen.set(false);
  }

  readonly selectedNotif = computed(
    () => this.inboxItems().find((n) => n.id === this.selectedNotifId()) ?? null,
  );

  readonly annCounts = computed(() => {
    const list = this.store.state().announcements;
    return {
      published: list.filter((a) => a.status === 'Published').length,
      queued: list.filter((a) => a.status !== 'Published').length,
    };
  });

  readonly deliveryCounts = computed(() => {
    const list = this.store.state().deliveryRecords;
    return {
      total: list.length,
      sent: list.filter((d) => d.deliveryState === 'Sent').length,
      queued: list.filter((d) => d.deliveryState === 'Queued' || d.deliveryState === 'Pending').length,
      failed: list.filter((d) => d.deliveryState === 'Failed').length,
    };
  });

  activeTabLabel(): string {
    if (this.activeTab() === 'announcements') return 'Announcements';
    if (this.activeTab() === 'delivery') return 'Delivery Logs';
    return 'Inbox';
  }

  openNotifDetail(n: AppNotification): void {
    this.store.markNotificationRead(n.id);
    this.selectedNotifId.set(n.id);
  }

  navigateToSource(n: AppNotification): void {
    const route = n.targetRoute.startsWith('/admin') ? n.targetRoute : '/admin/verification';
    void this.router.navigate([route]);
  }

  publishAnnouncement(): void {
    this.annError.set('');
    const res = this.gov.adminPublishAnnouncement({
      title: this.annTitle,
      messageBody: this.annBody,
      targetAudience: this.annAudience,
      scheduleDateTime: this.annSchedule || null,
    });
    if (!res.ok) {
      this.annError.set(res.error || 'Could not publish announcement.');
      return;
    }
    this.annTitle = '';
    this.annBody = '';
    this.annSchedule = '';
    this.composeMode.set(false);
  }
}
