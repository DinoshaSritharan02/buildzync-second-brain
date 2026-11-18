import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { MockOperationsService } from '../../mock-api/mock-operations.service';
import { formatDateShort, formatLkrCompact } from '../../core/formatters';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-projects-portfolio',
  standalone: true,
  imports: [FormsModule, RouterLink, BzIconComponent, StatusBadgeComponent],
  template: `
    <div class="bz-page-head">
      <div>
        <h1 class="bz-page-title">Projects Portfolio</h1>
        <p class="bz-page-sub">
          Manage Owner-linked active builds, completed handovers, or initiate a project and invite the Owner via the BuildZync Mobile App.
        </p>
      </div>
      <button type="button" class="bz-btn bz-btn-primary bz-btn-touch" (click)="createDrawerOpen.set(true)">
        <app-bz-icon name="plus" [size]="16" /> New Project &amp; Invite Owner
      </button>
    </div>

    <div class="flex-between mb-3" style="gap: 12px;">
      <div class="bz-tabs" style="margin-bottom: 0; border-bottom: none; padding-bottom: 0;">
        @for (t of tabs; track t.key) {
          <button type="button" class="bz-tab" [class.is-active]="activeTab() === t.key" (click)="activeTab.set(t.key)">
            {{ t.label }}
          </button>
        }
      </div>
      <div class="bz-search-box" style="width: min(320px, 100%);">
        <app-bz-icon name="search" [size]="15" />
        <input class="bz-input" [(ngModel)]="searchTerm" placeholder="Filter by title or Sri Lankan district..." />
      </div>
    </div>

    <div class="bz-portfolio-grid">
      @for (p of filteredProjects(); track p.id) {
        <article class="bz-portfolio-card">
          <div class="bz-portfolio-media">
            <img [src]="p.coverImageUrl || '/projects/hillside_residence.jpg'" [alt]="p.title" />
            <div class="bz-portfolio-scrim"></div>
            <div class="bz-portfolio-top">
              <span class="bz-origin-chip">
                {{ p.originType === 'ContractorOriginated' ? 'Contractor Originated' : 'Owner Project' }}
              </span>
              <app-status-badge [status]="p.status" />
            </div>
          </div>

          <div class="bz-portfolio-body">
            <div>
              @if (p.ownerLinked) {
                <a [routerLink]="['/contractor/projects', p.id]" class="bz-portfolio-title">
                  {{ p.title }}
                </a>
              } @else {
                <h3 class="bz-portfolio-title" style="margin: 0;">{{ p.title }}</h3>
              }
              <div class="text-xs text-muted mt-1">{{ p.district }} &middot; {{ p.category }}</div>

              @if (!p.ownerLinked) {
                <div class="bz-portfolio-lock mt-3">
                  <app-bz-icon name="lock" [size]="14" />
                  <span>Invite Project Owner via Mobile App to unlock</span>
                </div>
              }
            </div>

            <div class="bz-portfolio-foot">
              <div>
                <div class="bz-portfolio-meta-lbl">Contract</div>
                <div class="bz-money font-bold" style="font-size: 14.5px; color: var(--bz-navy);">
                  {{ formatCompact(p.approvedContractLkr ?? p.originalContractLkr) }}
                </div>
              </div>

              @if (!p.ownerLinked) {
                <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="openInviteOwner(p.id, p.title)">
                  <app-bz-icon name="users" [size]="14" /> Invite Owner via Mobile App
                </button>
              } @else if (p.status === 'Tendering' || p.status === 'DirectRequest' || p.status === 'AgreementPending') {
                <a routerLink="/contractor/tenders" class="bz-btn bz-btn-primary bz-btn-sm">Manage Tender</a>
              } @else {
                <a [routerLink]="['/contractor/projects', p.id]" class="bz-btn bz-btn-navy bz-btn-sm">Open Workspace &rarr;</a>
              }
            </div>
          </div>
        </article>
      }
    </div>

    <!-- Initiate Project & Invite Owner Drawer -->
    @if (createDrawerOpen()) {
      <div class="bz-overlay" (click)="createDrawerOpen.set(false)">
        <div class="bz-drawer" (click)="$event.stopPropagation()">
          <div class="bz-drawer-head">
            <strong>New Project &amp; Owner Mobile App Link</strong>
            <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="color: #fff;" (click)="createDrawerOpen.set(false)">
              <app-bz-icon name="x" [size]="18" />
            </button>
          </div>
          <div class="bz-drawer-body">
            <div class="bz-banner bz-banner--info mb-3">
              <div class="text-xs">
                Offline projects cannot be executed directly. After creating the project brief, invite the Project Owner via the BuildZync Owner Mobile App to unlock workspace management.
              </div>
            </div>
            @if (formError()) {
              <div class="bz-banner bz-banner--danger mb-3">{{ formError() }}</div>
            }
            <div class="bz-field">
              <label class="bz-label">Project Title <span class="req">*</span></label>
              <input class="bz-input" [(ngModel)]="newTitle" placeholder="e.g., Dehiwala Boutique Apartment Annex" />
            </div>
            <div class="bz-grid bz-grid-2">
              <div class="bz-field">
                <label class="bz-label">Category</label>
                <select class="bz-select" [(ngModel)]="newCategory">
                  @for (c of store.state().serviceCategories; track c.id) {
                    <option [value]="c.nameEn">{{ c.nameEn }}</option>
                  }
                </select>
              </div>
              <div class="bz-field">
                <label class="bz-label">District <span class="req">*</span></label>
                <input class="bz-input" [(ngModel)]="newDistrict" placeholder="Colombo, Western Province" />
              </div>
            </div>
            <div class="bz-field">
              <label class="bz-label">Site Address</label>
              <input class="bz-input" [(ngModel)]="newAddress" placeholder="No. 15 Station Road, Dehiwala" />
            </div>
            <div class="bz-grid bz-grid-2">
              <div class="bz-field">
                <label class="bz-label">Estimated Contract Value (LKR)</label>
                <input type="number" class="bz-input" [(ngModel)]="newEstimateLkr" />
              </div>
              <div class="bz-field">
                <label class="bz-label">Size Description</label>
                <input class="bz-input" [(ngModel)]="newSize" placeholder="2,400 sq.ft" />
              </div>
            </div>
            <div class="bz-field">
              <label class="bz-label">Scope Summary</label>
              <textarea class="bz-textarea" [(ngModel)]="newScope"></textarea>
            </div>
            <div class="bz-field">
              <label class="bz-label">Project Concept / Building Visual</label>
              <input
                #visualFileInput
                type="file"
                accept="image/png,image/jpeg,image/webp"
                style="display: none;"
                (change)="onProjectVisualUpload($event)"
              />
              <div class="bz-upload-drop" (click)="visualFileInput.click()">
                <img [src]="newCoverUrl" alt="Selected project visual" class="bz-upload-thumb" />
                <div style="flex: 1; min-width: 0;">
                  <div class="font-bold text-sm" style="color: var(--bz-navy); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                    {{ uploadedCoverName() || 'Upload Building / House Visual Image' }}
                  </div>
                  <div class="text-xs text-muted mt-1">
                    PNG, JPG or WEBP (max 5 MB) &middot; Used as card background across your workspace
                  </div>
                </div>
                <div class="flex-row" style="gap: 6px;" (click)="$event.stopPropagation()">
                  <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="visualFileInput.click()">
                    <app-bz-icon name="upload" [size]="14" /> Upload Image
                  </button>
                  @if (uploadedCoverName()) {
                    <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" (click)="resetUploadedVisual(visualFileInput)">
                      Reset
                    </button>
                  }
                </div>
              </div>
            </div>
          </div>
          <div class="bz-drawer-foot">
            <button type="button" class="bz-btn bz-btn-secondary" (click)="createDrawerOpen.set(false)">Cancel</button>
            <button type="button" class="bz-btn bz-btn-primary" (click)="createPrivateProject()">Save &amp; Invite Owner</button>
          </div>
        </div>
      </div>
    }

    <!-- Invite Owner via Mobile App Drawer -->
    @if (inviteProjId()) {
      <div class="bz-overlay" (click)="inviteProjId.set('')">
        <div class="bz-drawer" (click)="$event.stopPropagation()">
          <div class="bz-drawer-head">
            <strong>Invite Project Owner via Mobile App</strong>
            <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="color: #fff;" (click)="inviteProjId.set('')">
              <app-bz-icon name="x" [size]="18" />
            </button>
          </div>
          <div class="bz-drawer-body">
            <div class="bz-banner bz-banner--info mb-3">
              <div class="text-xs">
                Send an Owner Link Invitation to the client's BuildZync Mobile App email. Once accepted, project execution unlocks cleanly.
              </div>
            </div>
            <h4 style="margin: 0 0 10px;">{{ inviteProjTitle() }}</h4>
            <div class="bz-field">
              <label class="bz-label">Owner Full Name <span class="req">*</span></label>
              <input class="bz-input" [(ngModel)]="ownerInviteName" placeholder="Charan Perera" />
            </div>
            <div class="bz-field">
              <label class="bz-label">Owner Mobile App Email <span class="req">*</span></label>
              <input class="bz-input" [(ngModel)]="ownerInviteEmail" placeholder="charan.owner@buildzync.com" />
            </div>
            <div class="bz-field">
              <label class="bz-label">Shared Scope &amp; Visibility Summary</label>
              <textarea class="bz-textarea" [(ngModel)]="ownerInviteNote"></textarea>
            </div>

            <h4 style="margin: 18px 0 8px;">Issued Mobile App Invites</h4>
            @for (inv of projectLinkInvites(); track inv.id) {
              <div class="bz-card-compact mb-2">
                <div class="flex-between">
                  <strong>{{ inv.invitedOwnerName }} ({{ inv.invitedOwnerEmail }})</strong>
                  <app-status-badge [status]="inv.status" />
                </div>
                <div class="text-xs text-muted mt-2">Invite Token: <code>{{ inv.token }}</code> &middot; Sent {{ formatDt(inv.sentAt) }}</div>
              </div>
            }
          </div>
          <div class="bz-drawer-foot">
            <button type="button" class="bz-btn bz-btn-secondary" (click)="inviteProjId.set('')">Close</button>
            <button type="button" class="bz-btn bz-btn-primary" (click)="sendOwnerLinkInvite()">Send Mobile App Invite</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .bz-portfolio-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
      @media (max-width: 1120px) { .bz-portfolio-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      @media (max-width: 680px) { .bz-portfolio-grid { grid-template-columns: 1fr; } }
      .bz-portfolio-card {
        background: var(--bz-surface); border: 1px solid var(--bz-border); border-radius: 18px;
        overflow: hidden; box-shadow: var(--bz-shadow-sm); display: flex; flex-direction: column;
        transition: transform 0.24s var(--bz-ease), box-shadow 0.24s var(--bz-ease), border-color 0.24s ease;
      }
      .bz-portfolio-card:hover { transform: translateY(-4px); box-shadow: var(--bz-shadow-lg); border-color: var(--bz-border-strong); }
      .bz-portfolio-media { position: relative; height: 196px; overflow: hidden; background: #0F172A; }
      .bz-portfolio-media img {
        width: 100%; height: 100%; object-fit: cover; display: block;
        transition: transform 0.45s var(--bz-ease);
      }
      .bz-portfolio-card:hover .bz-portfolio-media img { transform: scale(1.05); }
      .bz-portfolio-scrim {
        position: absolute; inset: 0; pointer-events: none;
        background: linear-gradient(180deg, rgba(15, 23, 42, 0.36) 0%, transparent 45%, rgba(15, 23, 42, 0.14) 100%);
      }
      .bz-portfolio-top {
        position: absolute; top: 12px; left: 12px; right: 12px;
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
      }
      .bz-origin-chip {
        padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; color: #FFFFFF;
        background: rgba(15, 23, 42, 0.62); border: 1px solid rgba(255, 255, 255, 0.22); backdrop-filter: blur(8px);
      }
      .bz-portfolio-body {
        padding: 16px 18px 18px; flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 14px;
      }
      .bz-portfolio-title {
        display: block; font-size: 17px; font-weight: 800; color: var(--bz-navy);
        letter-spacing: -0.015em; line-height: 1.25; text-decoration: none;
      }
      .bz-portfolio-title:hover { color: var(--bz-orange-hover); }
      .bz-portfolio-lock {
        display: flex; align-items: center; gap: 7px; padding: 7px 10px; border-radius: 9px;
        background: var(--bz-warning-soft); border: 1px solid var(--bz-warning-border);
        font-size: 11.5px; font-weight: 600; color: #92400E;
      }
      .bz-portfolio-foot {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding-top: 12px; border-top: 1px solid var(--bz-border);
      }
      .bz-portfolio-meta-lbl { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--bz-text-muted); }
      .bz-upload-drop {
        display: flex; align-items: center; gap: 12px; padding: 10px 12px;
        border: 1.5px dashed var(--bz-border-strong); border-radius: 12px;
        background: var(--bz-surface-muted); cursor: pointer;
        transition: border-color 0.16s ease, background-color 0.16s ease;
      }
      .bz-upload-drop:hover { border-color: var(--bz-orange); background: #FFFBF7; }
      .bz-upload-thumb {
        width: 72px; height: 50px; border-radius: 8px; object-fit: cover; flex-shrink: 0;
        border: 1px solid var(--bz-border); background: #fff;
      }
    `,
  ],
})
export class ProjectsPortfolioComponent {
  readonly store = inject(BuildZyncStoreService);
  readonly ops = inject(MockOperationsService);
  readonly formatCompact = formatLkrCompact;
  readonly formatDt = formatDateShort;

  readonly tabs = [
    { key: 'ALL', label: 'All Projects' },
    { key: 'ACTIVE', label: 'Active Builds' },
    { key: 'PRIVATE', label: 'Awaiting Owner Link' },
    { key: 'HANDOVER', label: 'Completed & Handover' },
  ] as const;

  readonly activeTab = signal<'ALL' | 'ACTIVE' | 'PRIVATE' | 'HANDOVER'>('ALL');
  searchTerm = '';

  readonly createDrawerOpen = signal(false);
  readonly formError = signal('');
  newTitle = '';
  newCategory = 'Residential';
  newDistrict = 'Colombo, Western Province';
  newAddress = '';
  newEstimateLkr = 8500000;
  newSize = '2,400 sq.ft';
  newScope = 'Turnkey reinforced concrete residential build with waterproofing and interior finishes.';
  newCoverUrl = '/projects/hillside_residence.jpg';
  readonly uploadedCoverName = signal('');

  onProjectVisualUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.formError.set('Please choose a valid PNG, JPG, or WEBP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.formError.set('Project visual image must be 5 MB or smaller.');
      return;
    }
    this.formError.set('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.newCoverUrl = reader.result;
        this.uploadedCoverName.set(file.name);
      }
    };
    reader.readAsDataURL(file);
  }

  resetUploadedVisual(fileInput: HTMLInputElement): void {
    fileInput.value = '';
    this.newCoverUrl = '/projects/hillside_residence.jpg';
    this.uploadedCoverName.set('');
  }

  readonly inviteProjId = signal('');
  readonly inviteProjTitle = signal('');
  ownerInviteName = 'Charan Perera';
  ownerInviteEmail = 'charan.owner@buildzync.com';
  ownerInviteNote = 'Includes milestone schedule, curated photo updates, variations and claim receipts (internal costs private).';

  readonly filteredProjects = computed(() => {
    const q = this.searchTerm.trim().toLowerCase();
    const tab = this.activeTab();
    return this.store.visibleContractorProjects().filter((p) => {
      if (p.status === 'Tendering' || p.status === 'DirectRequest' || p.status === 'AgreementPending') return false;
      if (q && !p.title.toLowerCase().includes(q) && !p.district.toLowerCase().includes(q)) return false;
      if (tab === 'ACTIVE') return p.ownerLinked && p.status === 'Active';
      if (tab === 'PRIVATE') return !p.ownerLinked;
      if (tab === 'HANDOVER') return p.ownerLinked && (p.status === 'Completed' || p.status === 'HandedOver');
      return true;
    });
  });

  readonly projectLinkInvites = computed(() =>
    this.store.state().privateOwnerInvites.filter((i) => i.projectId === this.inviteProjId()),
  );

  createPrivateProject(): void {
    this.formError.set('');
    const res = this.ops.createPrivateProject({
      title: this.newTitle,
      category: this.newCategory,
      district: this.newDistrict,
      privateSiteAddress: this.newAddress,
      sizeDescription: this.newSize,
      scopeSummary: this.newScope,
      contractEstimateLkr: this.newEstimateLkr,
      requestedStartDate: '2026-11-20',
      targetCompletionDate: '2027-07-30',
      coverImageUrl: this.newCoverUrl,
    });
    if (!res.ok) {
      this.formError.set(res.error || 'Validation failed.');
      return;
    }
    const created = this.store.visibleContractorProjects()[0];
    this.newTitle = '';
    this.createDrawerOpen.set(false);
    if (created && !created.ownerLinked) {
      this.openInviteOwner(created.id, created.title);
    }
  }

  openInviteOwner(projectId: string, title: string): void {
    this.inviteProjId.set(projectId);
    this.inviteProjTitle.set(title);
  }

  sendOwnerLinkInvite(): void {
    if (!this.inviteProjId()) return;
    this.ops.sendOwnerLinkInvite(this.inviteProjId(), this.ownerInviteEmail, this.ownerInviteName, this.ownerInviteNote);
  }
}

