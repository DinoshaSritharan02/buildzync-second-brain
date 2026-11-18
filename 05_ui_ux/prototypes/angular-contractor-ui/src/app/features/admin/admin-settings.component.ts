import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { MockCommercialGovernanceService } from '../../mock-api/mock-commercial-governance.service';
import { NotificationTemplate, PolicyHelpDoc } from '../../data/models';
import { formatDateShort, formatDateTime } from '../../core/formatters';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { ADMIN_SHARED_STYLES, nameInitials } from './admin-shared';

type SettingsSection = 'hub' | 'templates' | 'policies' | 'profile' | 'taxonomy';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [FormsModule, BzIconComponent],
  template: `
    <div class="ap-breadcrumb">
      <span>Platform Admin</span>
      <span>&rsaquo;</span>
      @if (section() === 'hub') {
        <span class="ap-crumb-cur">Settings</span>
      } @else {
        <a style="cursor: pointer;" (click)="section.set('hub')">Settings</a>
        <span>&rsaquo;</span>
        <span class="ap-crumb-cur">{{ sectionTitle() }}</span>
      }
    </div>

    @if (section() === 'hub') {
      <!-- HUB OVERVIEW SCREEN (Matches Frame 1.png) -->
      <div class="ap-page-head">
        <div>
          <h1 class="ap-title">Platform Configuration &amp; Settings</h1>
          <p class="ap-sub">Controlled configuration for BuildZync platform operations.</p>
        </div>
      </div>

      <div class="ap-banner ap-banner--blue" style="margin-bottom: 0;">
        <div class="ap-banner-left">
          <app-bz-icon name="lock" [size]="16" />
          <span><strong>Platform configuration:</strong> Control platform services, templates, access policies and administrative settings.</span>
        </div>
      </div>

      <div class="set-hub-grid">
        <button type="button" class="ap-card set-hub-card" (click)="openSection('templates')">
          <div class="flex-row" style="gap: 16px; align-items: center;">
            <span class="ap-icon-box ap-icon-box--orange" style="width: 48px; height: 48px; border-radius: 12px;"><app-bz-icon name="bell" [size]="21" /></span>
            <div>
              <h2 class="set-card-h2">Notification Templates</h2>
              <div class="set-card-big">{{ store.state().notificationTemplates.length }}</div>
              <div class="text-xs text-muted">{{ tplCounts().published }} published &middot; {{ tplCounts().draft }} draft</div>
            </div>
          </div>
          <span class="set-card-arrow">&rsaquo;</span>
        </button>

        <button type="button" class="ap-card set-hub-card" (click)="openSection('policies')">
          <div class="flex-row" style="gap: 16px; align-items: center;">
            <span class="ap-icon-box ap-icon-box--blue" style="width: 48px; height: 48px; border-radius: 12px;"><app-bz-icon name="file" [size]="21" /></span>
            <div>
              <h2 class="set-card-h2">Policy &amp; Help Records</h2>
              <div class="set-card-big">{{ store.state().policies.length }}</div>
              <div class="text-xs text-muted">{{ polCounts().published }} published &middot; {{ polCounts().draft }} draft</div>
            </div>
          </div>
          <span class="set-card-arrow">&rsaquo;</span>
        </button>
      </div>

      <div class="ap-banner ap-banner--amber" style="margin-bottom: 0;">
        <div class="ap-banner-left">
          <app-bz-icon name="alert" [size]="16" />
          <span>Access to private project records is disabled by default, even for Platform Admin. Exceptional access requires separate explicit approval.</span>
        </div>
      </div>
    } @else if (section() === 'templates') {
      <!-- NOTIFICATION TEMPLATES SPLIT VIEW (Matches image 63.png) -->
      <div class="ap-page-head">
        <div>
          <h1 class="ap-title">Notification Templates</h1>
          <p class="ap-sub">Edit approved communication wording used in platform notices and alerts.</p>
        </div>
        <button type="button" class="bz-btn bz-btn-secondary" (click)="section.set('hub')">&larr; Back to Settings</button>
      </div>

      <div class="ap-kpi-strip">
        <div class="ap-kpi-cell">
          <span class="ap-kpi-label">Templates</span>
          <span class="ap-kpi-val">{{ store.state().notificationTemplates.length }}</span>
        </div>
        <div class="ap-kpi-cell">
          <span class="ap-kpi-label">Published</span>
          <span class="ap-kpi-val">{{ tplCounts().published }}</span>
        </div>
        <div class="ap-kpi-cell">
          <span class="ap-kpi-label">Draft</span>
          <span class="ap-kpi-val">{{ tplCounts().draft }}</span>
        </div>
      </div>

      <div class="ap-grid-detail">
        <div class="ap-card" style="padding: 0; overflow: hidden;">
          <div style="padding: 16px 20px; border-bottom: 1px solid #F1F5F9; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
            <h2 style="margin: 0; font-size: 16px; font-weight: 800; color: #0F172A;">Template Library</h2>
            <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="startNewTemplate()">
              <app-bz-icon name="plus" [size]="14" /> Create Template
            </button>
          </div>
          <div class="ap-table-wrap">
            <table class="ap-table">
              <thead>
                <tr>
                  <th>Template ID</th>
                  <th>Template Name</th>
                  <th>Channel</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                @for (t of store.state().notificationTemplates; track t.id) {
                  <tr [class.is-selected]="editTpl().id === t.id" style="cursor: pointer;" (click)="selectTemplate(t)">
                    <td><strong style="color: #0F172A;">{{ t.id.toUpperCase() }}</strong></td>
                    <td>{{ t.name }}</td>
                    <td>{{ t.channel || 'Email' }}</td>
                    <td>
                      <span [class]="'ap-badge ' + (t.status === 'Published' ? 'ap-badge--green' : 'ap-badge--amber')">{{ t.status }}</span>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="ap-card">
          <div class="flex-between mb-3" style="gap: 10px; flex-wrap: wrap;">
            <h3 style="margin: 0; font-size: 16px; font-weight: 800; color: #0F172A;">Selected Template Editor</h3>
            <span class="ap-badge ap-badge--slate">{{ editTpl().id ? editTpl().id.toUpperCase() : 'NEW' }}</span>
          </div>
          @if (tplErr()) {
            <div class="ap-banner ap-banner--red mb-3">{{ tplErr() }}</div>
          }
          <div class="bz-field">
            <label class="bz-label">Select Template</label>
            <select
              class="bz-select set-tpl-select"
              [ngModel]="editTpl().id || '__NEW__'"
              (ngModelChange)="onTemplateDropdownChange($event)"
              aria-label="Select notification template"
            >
              @for (t of store.state().notificationTemplates; track t.id) {
                <option [value]="t.id">{{ t.id.toUpperCase() }} &mdash; {{ t.name }}</option>
              }
              <option value="__NEW__">+ Create New Template</option>
            </select>
          </div>
          <div class="bz-field">
            <label class="bz-label">Template Name</label>
            <input class="bz-input" [(ngModel)]="editTpl().name" />
          </div>
          <div class="bz-field">
            <label class="bz-label">Subject</label>
            <input class="bz-input" [(ngModel)]="editTpl().subject" />
          </div>
          <div class="bz-field">
            <label class="bz-label">Message Body</label>
            <textarea class="bz-textarea" rows="5" [(ngModel)]="editTpl().body"></textarea>
          </div>
          <div class="bz-field">
            <label class="bz-label">Status</label>
            <select class="bz-select" [(ngModel)]="editTpl().status">
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
          <button type="button" class="bz-btn bz-btn-primary w-full" (click)="saveTemplate()">
            Save Template
          </button>
        </div>
      </div>
    } @else if (section() === 'policies') {
      <!-- POLICIES & HELP SPLIT VIEW (Matches image 64.png) -->
      <div class="ap-page-head">
        <div>
          <h1 class="ap-title">Policies &amp; Help</h1>
          <p class="ap-sub">Update authorised public help content and platform policy records.</p>
        </div>
        <button type="button" class="bz-btn bz-btn-secondary" (click)="section.set('hub')">&larr; Back to Settings</button>
      </div>

      <div class="ap-kpi-strip">
        <div class="ap-kpi-cell"><span class="ap-kpi-label">Records</span><span class="ap-kpi-val">{{ store.state().policies.length }}</span></div>
        <div class="ap-kpi-cell"><span class="ap-kpi-label">Published</span><span class="ap-kpi-val">{{ polCounts().published }}</span></div>
        <div class="ap-kpi-cell"><span class="ap-kpi-label">Draft</span><span class="ap-kpi-val">{{ polCounts().draft }}</span></div>
      </div>

      <div class="ap-grid-detail">
        <div class="ap-card" style="padding: 0; overflow: hidden;">
          <div style="padding: 16px 20px; border-bottom: 1px solid #F1F5F9; display: flex; justify-content: space-between; align-items: center;">
            <h2 style="margin: 0; font-size: 16px; font-weight: 800; color: #0F172A;">Policy &amp; Help Records</h2>
            <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="startNewPolicy()">
              <app-bz-icon name="plus" [size]="14" /> New Record
            </button>
          </div>
          <div class="ap-table-wrap">
            <table class="ap-table">
              <thead>
                <tr>
                  <th>Record ID</th>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                @for (p of store.state().policies; track p.id) {
                  <tr [class.is-selected]="editPol().id === p.id" style="cursor: pointer;" (click)="selectPolicy(p)">
                    <td><strong>{{ p.id.toUpperCase() }}</strong></td>
                    <td><strong>{{ p.title }}</strong></td>
                    <td><span class="ap-badge ap-badge--blue">{{ p.docType }}</span></td>
                    <td><span [class]="'ap-badge ' + ((p.status ?? 'Published') === 'Published' ? 'ap-badge--green' : 'ap-badge--amber')">{{ p.status ?? 'Published' }}</span></td>
                    <td class="text-xs text-muted">{{ p.publishedAt }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="ap-card">
          <div class="flex-between mb-3">
            <div>
              <h3 style="margin: 0; font-size: 16px; font-weight: 800; color: #0F172A;">{{ editPol().title || 'New Policy Record' }}</h3>
              <div class="text-xs text-muted">{{ editPol().docType }} &middot; {{ editPol().version }}</div>
            </div>
            <span [class]="'ap-badge ' + ((editPol().status ?? 'Published') === 'Published' ? 'ap-badge--green' : 'ap-badge--amber')">
              {{ editPol().status ?? 'Published' }}
            </span>
          </div>

          <div class="bz-field">
            <label class="bz-label">Title</label>
            <input class="bz-input" [(ngModel)]="editPol().title" />
          </div>
          <div class="bz-grid bz-grid-2">
            <div class="bz-field">
              <label class="bz-label">Document Type</label>
              <select class="bz-select" [(ngModel)]="editPol().docType">
                <option value="Terms of Service">Terms of Service</option>
                <option value="Privacy Policy">Privacy Policy</option>
                <option value="Verification Disclaimer">Verification Disclaimer</option>
                <option value="Field Operations FAQ">Field Operations FAQ</option>
              </select>
            </div>
            <div class="bz-field">
              <label class="bz-label">Version</label>
              <input class="bz-input" [(ngModel)]="editPol().version" />
            </div>
          </div>
          <div class="bz-field">
            <label class="bz-label">Summary / Legal Text</label>
            <textarea class="bz-textarea" rows="5" [(ngModel)]="editPol().content"></textarea>
          </div>

          <div class="flex-row" style="gap: 8px;">
            <button type="button" class="bz-btn bz-btn-secondary" (click)="savePolicy('Draft')">Save Draft</button>
            <button type="button" class="bz-btn bz-btn-primary" style="flex: 1;" (click)="savePolicy('Published')">
              Publish Record
            </button>
          </div>
        </div>
      </div>
    } @else if (section() === 'profile') {
      <!-- MY PROFILE & SETTINGS VIEW (Matches image 61 & 62) -->
      <div class="ap-page-head">
        <div>
          <h1 class="ap-title">My Profile &amp; Settings</h1>
          <p class="ap-sub">View your administrator profile, update approved contact details, and manage your session.</p>
        </div>
        <button type="button" class="bz-btn bz-btn-secondary" (click)="section.set('hub')">&larr; Back to Settings</button>
      </div>

      <div class="ap-grid-detail">
        <div class="ap-card">
          <div class="flex-row mb-4" style="gap: 14px;">
            <span class="set-prof-avatar">{{ initials(store.currentUser()?.fullName || 'Admin') }}</span>
            <div>
              <h2 style="margin: 0; font-size: 19px; font-weight: 800; color: #0F172A;">{{ store.currentUser()?.fullName }}</h2>
              <div class="text-xs text-muted">Platform Admin &middot; {{ store.currentUser()?.accountState }} account</div>
            </div>
          </div>

          <div class="ap-underline-tabs">
            <button type="button" class="ap-underline-tab" [class.is-active]="profileTab() === 'info'" (click)="profileTab.set('info')">
              Personal information
            </button>
            <button type="button" class="ap-underline-tab" [class.is-active]="profileTab() === 'security'" (click)="profileTab.set('security')">
              Security
            </button>
            <button type="button" class="ap-underline-tab" [class.is-active]="profileTab() === 'sessions'" (click)="profileTab.set('sessions')">
              Sessions
            </button>
          </div>

          @if (profileTab() === 'info') {
            @if (!editingProfile()) {
              <div class="set-kv-row"><span>Full name</span><strong>{{ store.currentUser()?.fullName }}</strong></div>
              <div class="set-kv-row"><span>Email</span><strong>{{ store.currentUser()?.email }}</strong></div>
              <div class="set-kv-row"><span>Contact phone</span><strong>{{ store.currentUser()?.phone }}</strong></div>
              <div class="set-kv-row"><span>Role</span><span class="ap-badge ap-badge--amber">Platform Admin</span></div>
              <div class="set-kv-row mb-4" style="border-bottom: none;">
                <span>Account state</span>
                <span class="ap-badge ap-badge--green">{{ store.currentUser()?.accountState }}</span>
              </div>
              <button type="button" class="bz-btn bz-btn-primary" (click)="startEditProfile()">
                <app-bz-icon name="edit" [size]="15" /> Edit profile
              </button>
            } @else {
              <div class="bz-field">
                <label class="bz-label">Full name <span class="req">*</span></label>
                <input class="bz-input" [(ngModel)]="profName" />
              </div>
              <div class="bz-field">
                <label class="bz-label">Contact email <span class="req">*</span></label>
                <input class="bz-input" [(ngModel)]="profEmail" />
              </div>
              <div class="bz-field">
                <label class="bz-label">Contact phone <span class="req">*</span></label>
                <input class="bz-input" [(ngModel)]="profPhone" />
              </div>
              <div class="flex-row" style="gap: 10px;">
                <button type="button" class="bz-btn bz-btn-secondary" (click)="editingProfile.set(false)">Cancel changes</button>
                <button type="button" class="bz-btn bz-btn-primary" (click)="saveProfile()">
                  <app-bz-icon name="check" [size]="15" /> Save changes
                </button>
              </div>
            }
          } @else if (profileTab() === 'security') {
            <div class="ap-banner ap-banner--green mb-3">
              <span>Mandatory 6-digit MFA authenticator verification is enforced on every sign-in.</span>
            </div>
            <div class="set-kv-row"><span>Token Version</span><strong>v{{ store.currentUser()?.tokenVersion }}</strong></div>
            <div class="set-kv-row" style="border-bottom: none;"><span>Failed Login Attempts</span><strong>{{ store.currentUser()?.failedLoginAttempts }}</strong></div>
          } @else {
            <div class="set-kv-row">
              <div>
                <strong>Current Admin Console Session</strong>
                <div class="text-xs text-muted">Active MFA-verified session &middot; Last login {{ formatTs(store.currentUser()?.lastLoginAt || '') }}</div>
              </div>
              <span class="ap-badge ap-badge--green">Active</span>
            </div>
            <button type="button" class="bz-btn bz-btn-secondary mt-3" (click)="gov.adminRevokeSessions()">
              Revoke Other Active Sessions
            </button>
          }
        </div>

        <div class="ap-card">
          <h3 style="margin: 0 0 12px; font-size: 16px; font-weight: 800; color: #0F172A;">Account security</h3>
          <div class="ap-banner ap-banner--green mb-3">
            <div class="ap-banner-left"><app-bz-icon name="shield" [size]="15" /><strong>Multi-factor enabled</strong></div>
          </div>
          <div class="set-kv-row"><span>Last sign-in</span><strong>{{ formatDt(store.currentUser()?.lastLoginAt || '') }}</strong></div>
          <div class="set-kv-row"><span>Active sessions</span><strong>{{ store.currentUser()?.activeSessionCount }} recognised</strong></div>
          <div class="set-kv-row mb-3" style="border-bottom: none;"><span>Password</span><strong>Protected</strong></div>
          <button type="button" class="bz-btn bz-btn-secondary w-full" (click)="profileTab.set('sessions')">
            Manage sessions
          </button>
        </div>
      </div>
    } @else {
      <!-- SERVICE CATEGORIES & PRIVACY CONTROLS VIEW -->
      <div class="ap-page-head">
        <div>
          <h1 class="ap-title">Service Categories &amp; Privacy Isolation</h1>
          <p class="ap-sub">Manage standardized trade taxonomy and strict RBAC metadata boundaries.</p>
        </div>
        <button type="button" class="bz-btn bz-btn-secondary" (click)="section.set('hub')">&larr; Back to Settings</button>
      </div>

      <div class="ap-grid-detail">
        <div class="ap-card">
          <h3 style="margin: 0 0 12px; font-size: 16px; font-weight: 800; color: #0F172A;">Platform Service Categories</h3>
          @for (cat of store.state().serviceCategories; track cat.id) {
            <div class="set-kv-row">
              <div>
                <strong>{{ cat.nameEn }}</strong>
                <div class="text-xs text-muted">{{ cat.nameTa }} &middot; {{ cat.nameSi }}</div>
              </div>
              <button
                type="button"
                class="bz-btn bz-btn-secondary bz-btn-sm"
                (click)="toggleCategoryStatus(cat)"
              >
                {{ cat.status }}
              </button>
            </div>
          }
        </div>

        <div class="ap-card">
          <h3 style="margin: 0 0 12px; font-size: 16px; font-weight: 800; color: #0F172A;">Privacy Isolation Rules</h3>
          @for (ctrl of store.state().privacyControls; track ctrl.key) {
            <div class="ap-kv-box mb-3">
              <div class="flex-between mb-1">
                <strong class="text-sm">{{ ctrl.label }}</strong>
                <span class="ap-badge ap-badge--green">{{ ctrl.value }}</span>
              </div>
              <div class="text-xs text-muted">{{ ctrl.description }}</div>
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [
    ADMIN_SHARED_STYLES,
    `
      .set-hub-grid {
        display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 22px; margin: 22px 0; align-items: stretch;
      }
      .set-hub-card {
        width: 100%; min-height: 132px; padding: 26px 24px;
        display: flex; align-items: center; justify-content: space-between; gap: 16px;
        text-align: left; cursor: pointer;
        transition: border-color 0.16s, box-shadow 0.16s, transform 0.16s var(--bz-ease);
      }
      .set-hub-card:hover {
        border-color: var(--bz-orange); transform: translateY(-2px);
        box-shadow: 0 14px 32px rgba(15, 23, 42, 0.09);
      }
      .set-card-arrow {
        width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;
        display: inline-flex; align-items: center; justify-content: center;
        background: rgba(241, 245, 249, 0.78); color: var(--bz-text-secondary);
        font-size: 18px; font-weight: 600; transition: background 0.16s, color 0.16s, transform 0.16s;
      }
      .set-hub-card:hover .set-card-arrow {
        background: var(--bz-orange-soft); color: var(--bz-orange-hover); transform: translateX(2px);
      }
      .set-card-h2 { margin: 0 0 6px; font-size: 16.5px; font-weight: 800; color: var(--bz-text); }
      .set-card-big { font-size: 28px; font-weight: 800; color: var(--bz-text); line-height: 1.1; margin-bottom: 4px; font-variant-numeric: tabular-nums; }
      .set-prof-avatar {
        width: 52px; height: 52px; border-radius: 50%;
        background: linear-gradient(135deg, var(--bz-orange) 0%, #FF962E 100%);
        color: #FFFFFF; box-shadow: 0 6px 16px rgba(255, 122, 0, 0.25);
        font-size: 18px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center;
      }
      .set-kv-row {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding: 11px 0; border-bottom: 1px solid #F1F5F9; font-size: 13.5px;
      }
      .set-kv-row span:first-child { color: #64748B; }
      @media (max-width: 820px) {
        .set-hub-grid { grid-template-columns: 1fr; }
      }
    `,
  ],
})
export class AdminSettingsComponent implements OnInit {
  readonly store = inject(BuildZyncStoreService);
  readonly gov = inject(MockCommercialGovernanceService);
  private readonly route = inject(ActivatedRoute);

  readonly section = signal<SettingsSection>('hub');
  readonly profileTab = signal<'info' | 'security' | 'sessions'>('info');
  readonly editingProfile = signal(false);
  readonly tplErr = signal('');

  readonly initials = nameInitials;
  readonly formatDt = formatDateShort;
  readonly formatTs = formatDateTime;

  readonly editTpl = signal<NotificationTemplate>({
    id: '',
    templateKey: 'NEW_TEMPLATE',
    name: '',
    subject: '',
    body: '',
    version: 1,
    status: 'Draft',
    channel: 'Email',
  });

  readonly editPol = signal<PolicyHelpDoc>({
    id: '',
    docType: 'Privacy Policy',
    title: '',
    version: 'v1.0',
    content: '',
    publishedAt: new Date().toISOString().slice(0, 10),
    status: 'Published',
  });

  profName = '';
  profEmail = '';
  profPhone = '';

  readonly tplCounts = computed(() => {
    const list = this.store.state().notificationTemplates;
    return {
      published: list.filter((t) => t.status === 'Published').length,
      draft: list.filter((t) => t.status === 'Draft').length,
    };
  });

  readonly polCounts = computed(() => {
    const list = this.store.state().policies;
    return {
      published: list.filter((p) => (p.status ?? 'Published') === 'Published').length,
      draft: list.filter((p) => p.status === 'Draft').length,
    };
  });

  ngOnInit(): void {
    const firstTpl = this.store.state().notificationTemplates[0];
    if (firstTpl) this.selectTemplate(firstTpl);
    const firstPol = this.store.state().policies[0];
    if (firstPol) this.selectPolicy(firstPol);

    this.route.queryParamMap.subscribe((q) => {
      if (q.get('section') === 'profile') {
        this.section.set('profile');
      }
    });
  }

  sectionTitle(): string {
    switch (this.section()) {
      case 'templates':
        return 'Notification Templates';
      case 'policies':
        return 'Policies & Help';
      case 'profile':
        return 'My Profile & Settings';
      case 'taxonomy':
        return 'Categories & Privacy';
      default:
        return 'Settings';
    }
  }

  openSection(target: SettingsSection): void {
    this.section.set(target);
  }

  selectTemplate(t: NotificationTemplate): void {
    this.tplErr.set('');
    this.editTpl.set({ ...t });
  }

  onTemplateDropdownChange(selectedId: string): void {
    if (selectedId === '__NEW__') {
      this.startNewTemplate();
      return;
    }
    const found = this.store.state().notificationTemplates.find((t) => t.id === selectedId);
    if (found) {
      this.selectTemplate(found);
    }
  }

  startNewTemplate(): void {
    this.tplErr.set('');
    this.editTpl.set({
      id: '',
      templateKey: `TPL_${Date.now().toString().slice(-4)}`,
      name: '',
      subject: '',
      body: 'Hello {{user_name}},\n\n',
      version: 1,
      status: 'Draft',
      channel: 'Email',
    });
  }

  saveTemplate(): void {
    this.tplErr.set('');
    const current = this.editTpl();
    const res = this.gov.adminSaveNotificationTemplate(current);
    if (!res.ok) {
      this.tplErr.set(res.error || 'Could not save template.');
      return;
    }
    if (!current.id) {
      const saved = this.store.state().notificationTemplates.find((t) => t.name === current.name.trim());
      if (saved) this.selectTemplate(saved);
    }
  }

  selectPolicy(p: PolicyHelpDoc): void {
    this.editPol.set({ ...p });
  }

  startNewPolicy(): void {
    this.editPol.set({
      id: '',
      docType: 'Field Operations FAQ',
      title: '',
      version: 'v1.0',
      content: '',
      publishedAt: new Date().toISOString().slice(0, 10),
      status: 'Draft',
    });
  }

  savePolicy(status: 'Published' | 'Draft'): void {
    this.gov.adminSavePolicyDoc({ ...this.editPol(), status });
  }

  startEditProfile(): void {
    const u = this.store.currentUser();
    if (!u) return;
    this.profName = u.fullName;
    this.profEmail = u.email;
    this.profPhone = u.phone;
    this.editingProfile.set(true);
  }

  saveProfile(): void {
    const res = this.gov.adminUpdateProfile({
      fullName: this.profName,
      email: this.profEmail,
      phone: this.profPhone,
    });
    if (res.ok) {
      this.editingProfile.set(false);
    }
  }

  toggleCategoryStatus(cat: { id: string; nameEn: string; nameTa: string; nameSi: string; status: 'Active' | 'Inactive' }): void {
    this.gov.adminUpsertServiceCategory({
      ...cat,
      status: cat.status === 'Active' ? 'Inactive' : 'Active',
    });
  }
}
