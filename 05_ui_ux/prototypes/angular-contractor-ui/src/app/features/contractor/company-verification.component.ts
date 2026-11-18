import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { MockOperationsService } from '../../mock-api/mock-operations.service';
import { formatDateShort } from '../../core/formatters';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-company-verification',
  standalone: true,
  imports: [FormsModule, BzIconComponent, StatusBadgeComponent],
  template: `
    <div class="bz-page-head">
      <div>
        <h1 class="bz-page-title">Company Profile &amp; Business Verification</h1>
        <p class="bz-page-sub">
          Manage the public profile &amp; portfolio displayed to Project Owners in the BuildZync Mobile App, and submit verification evidence.
        </p>
      </div>
      @if (org(); as o) {
        <div class="flex-row">
          <app-status-badge [status]="o.verificationState" />
          <span class="bz-badge bz-badge--info">
            <app-bz-icon name="lock" [size]="12" /> {{ o.cidaGrade }}
          </span>
        </div>
      }
    </div>

    @if (org(); as o) {
      <!-- Live Mobile App Public Profile Hero Preview -->
      <div
        class="bz-visual-hero mb-4"
        [style.backgroundImage]="'url(' + (coverImageUrl || o.coverImageUrl || '/projects/coastal_villa.jpg') + ')'"
      >
        <div class="flex-between" style="align-items: flex-end; gap: 20px;">
          <div style="max-width: 620px;">
            <div class="flex-row mb-2" style="gap: 8px;">
              <span class="bz-badge bz-badge--orange">Owner Mobile App Profile</span>
              <span class="bz-badge bz-badge--neutral">
                <app-bz-icon name="shield" [size]="12" /> {{ o.verificationState }}
              </span>
            </div>
            <h2 style="margin: 0; font-size: 24px; font-weight: 800;">{{ tradingName || o.tradingName }}</h2>
            <div class="text-xs bz-hero-sub mt-1">
              {{ o.legalName }} &middot; ROC Reg: <strong>{{ o.businessRegNo }}</strong> &middot; {{ headOfficeAddress || o.headOfficeAddress || locationSummary || o.locationSummary }}
            </div>

            <div class="flex-row mt-3" style="gap: 8px;">
              <input
                #orgCoverInput
                type="file"
                accept="image/png,image/jpeg,image/webp"
                style="display: none;"
                (change)="onOrgCoverUpload($event)"
              />
              <button
                type="button"
                class="bz-btn bz-btn-sm"
                style="background: rgba(255,255,255,0.16); color: #fff; border-color: rgba(255,255,255,0.3); backdrop-filter: blur(8px);"
                (click)="orgCoverInput.click()"
              >
                <app-bz-icon name="upload" [size]="14" /> Update Cover Photo
              </button>
            </div>
          </div>

          <!-- Strictly Read-Only Platform Trust Metrics -->
          <div class="bz-hero-stats">
            <div class="bz-hero-stat">
              <div class="bz-hero-stat-lbl"><app-bz-icon name="lock" [size]="10" /> Owner Rating</div>
              <strong>&#9733; {{ o.ratingAvg.toFixed(1) }}</strong>
              <span>{{ o.reviewCount }} reviews</span>
            </div>
            <div class="bz-hero-stat">
              <div class="bz-hero-stat-lbl"><app-bz-icon name="lock" [size]="10" /> On-Time</div>
              <strong>{{ o.onTimeRatePct }}%</strong>
              <span>Milestone record</span>
            </div>
            <div class="bz-hero-stat">
              <div class="bz-hero-stat-lbl"><app-bz-icon name="lock" [size]="10" /> Completed</div>
              <strong>{{ o.portfolio.length + (o.completedBuildsCount ?? 8) }}</strong>
              <span>Delivered builds</span>
            </div>
          </div>
        </div>
      </div>

      <div class="bz-grid bz-grid-2-1 mb-4">
        <!-- Left: Editable Public Profile + Locked Credentials -->
        <div class="bz-card">
          <div class="bz-card-header">
            <div>
              <h2 class="bz-card-title">Public Directory Profile (Synced to Mobile App)</h2>
              <p class="bz-card-subtitle">Edit firm summary, service trades, and districts shown to Project Owners.</p>
            </div>
            <span class="bz-badge bz-badge--info">Editable</span>
          </div>

          <div class="bz-grid bz-grid-2">
            <div class="bz-field">
              <label class="bz-label">Trading Name <span class="req">*</span></label>
              <input class="bz-input" [(ngModel)]="tradingName" />
            </div>
            <div class="bz-field">
              <label class="bz-label">Experience (Years)</label>
              <input type="number" min="0" class="bz-input" [(ngModel)]="experienceYears" />
            </div>
          </div>

          <div class="bz-field">
            <label class="bz-label">Operating Regions Summary</label>
            <input class="bz-input" [(ngModel)]="locationSummary" placeholder="e.g., Colombo, Kandy & Western/Central Provinces" />
          </div>

          <div class="bz-field">
            <label class="bz-label">Company Bio / Overview</label>
            <textarea class="bz-textarea" [(ngModel)]="bio"></textarea>
          </div>

          <div class="bz-field">
            <label class="bz-label">Service Categories (Shown on Owner Discovery)</label>
            <div class="flex-row" style="gap: 6px;">
              @for (cat of activeCategories(); track cat.id) {
                <button
                  type="button"
                  class="bz-tab"
                  [class.is-active]="selectedCats().includes(cat.nameEn)"
                  (click)="toggleCategory(cat.nameEn)"
                >
                  {{ cat.nameEn }}
                </button>
              }
            </div>
          </div>

          <div class="bz-field">
            <label class="bz-label">Construction Main Office Address <span class="req">*</span></label>
            <input
              class="bz-input"
              [(ngModel)]="headOfficeAddress"
              placeholder="e.g., No. 145 Nawala Road, Narahenpita, Colombo 05"
            />
          </div>

          <button type="button" class="bz-btn bz-btn-primary" (click)="saveProfile()">
            Save Public Profile Changes
          </button>
        </div>

        <!-- Right: Verification Case & Evidence Submission -->
        <div class="bz-card">
          <div class="bz-card-header">
            <div>
              <h2 class="bz-card-title">Verification Case</h2>
              <p class="bz-card-subtitle">{{ verCase()?.id || 'New Submission' }}</p>
            </div>
            <app-status-badge [status]="o.verificationState" />
          </div>

          <div class="bz-card-compact mb-3" style="background: var(--bz-surface-muted);">
            <div class="flex-row text-xs font-bold" style="gap: 6px; color: var(--bz-navy);">
              <app-bz-icon name="lock" [size]="13" /> Verified Scope Label (Admin Set)
            </div>
            <div class="text-sm mt-2">{{ o.verifiedScopeLabel }}</div>
            @if (o.verificationExpiresAt) {
              <div class="text-xs text-muted mt-2">Expires: {{ formatDt(o.verificationExpiresAt) }}</div>
            }
          </div>

          <h4 style="margin: 0 0 8px; font-size: 13.5px;">Upload Verification Documents</h4>
          <div class="bz-field">
            <label class="bz-label">Document Type (for next upload)</label>
            <select class="bz-select" [(ngModel)]="uploadDocType">
              <option value="CIDA Renewal Certificate">CIDA Renewal Certificate</option>
              <option value="Company Registrar Form 1">Company Registrar Form 1</option>
              <option value="Director ID & Authorization">Director ID &amp; Authorization</option>
              <option value="Public Liability Insurance">Public Liability Insurance</option>
            </select>
          </div>
          <div class="bz-field">
            <label class="bz-label">Add Documents (Maximum 3 Files) <span class="req">*</span></label>
            <input
              #evidenceFileInput
              type="file"
              multiple
              accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/*"
              style="display: none;"
              (change)="onEvidenceFileChange($event)"
            />
            <div
              class="bz-doc-drop"
              [class.has-file]="stagedFiles().length > 0"
              (click)="openEvidencePicker(evidenceFileInput)"
              (dragover)="$event.preventDefault()"
              (drop)="onEvidenceFileDrop($event)"
            >
              <span class="bz-doc-icon">
                <app-bz-icon name="upload" [size]="18" />
              </span>
              <div style="flex: 1; min-width: 0;">
                <div class="font-bold text-xs" style="color: var(--bz-navy);">
                  Click or drop PDF, PNG, JPG files here
                </div>
                <div class="text-xs text-muted">
                  Attach up to 3 certificates (max 10 MB per file) &middot; {{ stagedFiles().length }}/3 selected
                </div>
              </div>
              <button
                type="button"
                class="bz-btn bz-btn-secondary bz-btn-sm"
                [disabled]="stagedFiles().length >= 3"
                (click)="$event.stopPropagation(); openEvidencePicker(evidenceFileInput)"
              >
                Add Files
              </button>
            </div>

            @if (stagedFiles().length > 0) {
              <div style="display: grid; gap: 6px;" class="mt-2">
                @for (sf of stagedFiles(); track $index) {
                  <div class="bz-sub-doc-row">
                    <div style="min-width: 0; flex: 1;">
                      <div class="text-xs font-bold" style="color: var(--bz-navy); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                        {{ sf.fileName }}
                      </div>
                      <div class="text-xs text-muted">{{ sf.docType }} &middot; {{ sf.sizeLabel }}</div>
                    </div>
                    <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="padding: 2px 6px; min-height: auto;" (click)="removeStagedFile($index)">
                      <app-bz-icon name="x" [size]="14" />
                    </button>
                  </div>
                }
              </div>
            }
          </div>
          @if (o.verificationState === 'Rejected' || o.verificationState === 'Revoked') {
            <div class="bz-field">
              <label class="bz-label">Appeal Explanation Statement <span class="req">*</span></label>
              <textarea class="bz-textarea" [(ngModel)]="appealStatement" placeholder="Explain corrective evidence for Admin appeal..."></textarea>
            </div>
          }
          <button type="button" class="bz-btn bz-btn-navy w-full mb-3" (click)="submitEvidence()">
            <app-bz-icon name="upload" [size]="16" />
            Submit Evidence v{{ (verCase()?.currentEvidenceVersion || 0) + 1 }}
            {{ stagedFiles().length > 0 ? '(' + stagedFiles().length + ' docs)' : '' }} to Admin
          </button>

          @if (submittedFiles().length > 0) {
            <div class="pt-2" style="border-top: 1px dashed var(--bz-border);">
              <div class="flex-between mb-2">
                <strong class="text-xs" style="color: var(--bz-navy); text-transform: uppercase; letter-spacing: 0.04em;">
                  Submitted Documents ({{ submittedFiles().length }})
                </strong>
              </div>
              <div style="display: grid; gap: 6px; max-height: 220px; overflow-y: auto;">
                @for (doc of submittedFiles(); track doc.version + '_' + doc.fileName) {
                  <div class="bz-sub-doc-row">
                    <app-bz-icon name="file" [size]="15" />
                    <div style="min-width: 0; flex: 1;">
                      <div class="text-xs font-bold" style="color: var(--bz-navy); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                        {{ doc.fileName }}
                      </div>
                      <div class="text-xs text-muted">
                        {{ doc.docType }} &middot; {{ doc.sizeLabel }} &middot; v{{ doc.version }} ({{ formatDt(doc.uploadedAt) }})
                      </div>
                    </div>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      </div>

      <!-- Bottom Showcase Matching Mobile App Tabs: Portfolio (Editable) | Verified Reviews (Read-Only) -->
      <div class="bz-card">
        <div class="flex-between mb-3" style="gap: 12px; border-bottom: 1px solid var(--bz-border); padding-bottom: 14px;">
          <div class="bz-tabs" style="margin-bottom: 0; border-bottom: none; padding-bottom: 0;">
            <button
              type="button"
              class="bz-tab"
              [class.is-active]="showcaseTab() === 'PORTFOLIO'"
              (click)="showcaseTab.set('PORTFOLIO')"
            >
              Completed Projects Portfolio ({{ o.portfolio.length }})
            </button>
            <button
              type="button"
              class="bz-tab"
              [class.is-active]="showcaseTab() === 'REVIEWS'"
              (click)="showcaseTab.set('REVIEWS')"
            >
              <app-bz-icon name="lock" [size]="13" /> Verified Client Reviews ({{ (o.verifiedReviews ?? []).length }})
            </button>
          </div>

          @if (showcaseTab() === 'PORTFOLIO') {
            <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="showPortfolioForm.set(!showPortfolioForm())">
              <app-bz-icon name="plus" [size]="15" /> Add Portfolio Build
            </button>
          } @else {
            <span class="bz-badge bz-badge--neutral">
              <app-bz-icon name="lock" [size]="12" /> Read-Only Owner Feedback
            </span>
          }
        </div>

        @if (showcaseTab() === 'PORTFOLIO') {
          @if (showPortfolioForm()) {
            <div class="bz-card-compact mb-4" style="background: var(--bz-surface-muted);">
              <div class="bz-grid bz-grid-4 mb-2" style="gap: 10px;">
                <input class="bz-input" [(ngModel)]="pfTitle" placeholder="Project Title" />
                <select class="bz-select" [(ngModel)]="pfCategory">
                  @for (cat of activeCategories(); track cat.id) {
                    <option [value]="cat.nameEn">{{ cat.nameEn }}</option>
                  }
                </select>
                <input class="bz-input" [(ngModel)]="pfYear" placeholder="Year (e.g. 2026)" />
                <input class="bz-input" [(ngModel)]="pfSize" placeholder="Area (e.g. 3,400 sq.ft)" />
              </div>
              <div class="flex-row" style="gap: 10px;">
                <input class="bz-input" style="flex: 1;" [(ngModel)]="pfDesc" placeholder="Key engineering highlights..." />
                <input
                  #pfFileInput
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  style="display: none;"
                  (change)="onPortfolioImageUpload($event)"
                />
                <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="pfFileInput.click()">
                  <app-bz-icon name="upload" [size]="14" /> {{ pfImageName() || 'Upload Photo' }}
                </button>
                <button type="button" class="bz-btn bz-btn-primary" (click)="addPortfolio()">Add Showcase</button>
              </div>
            </div>
          }

          <div class="bz-grid bz-grid-3">
            @for (item of o.portfolio; track item.id) {
              <div class="bz-pf-card">
                <div class="bz-pf-media">
                  <img [src]="item.imageUrl" [alt]="item.title" />
                  <span class="bz-pf-tag">{{ item.year }} &middot; {{ item.category }}</span>
                </div>
                <div class="bz-pf-body">
                  <div>
                    <div class="flex-between">
                      <strong style="font-size: 14.5px; color: var(--bz-navy);">{{ item.title }}</strong>
                      <span class="text-xs text-muted">{{ item.size }}</span>
                    </div>
                    <p class="text-xs text-muted mt-2" style="line-height: 1.5; margin-bottom: 0;">{{ item.description }}</p>
                  </div>
                  <div class="flex-between mt-3 pt-2" style="border-top: 1px dashed var(--bz-border);">
                    <span class="text-xs text-muted">Visible on Mobile App</span>
                    <button type="button" class="bz-btn bz-btn-danger-outline bz-btn-sm" (click)="ops.removePortfolioProject(o.id, item.id)">
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            } @empty {
              <div class="text-sm text-muted">No completed portfolio builds added yet.</div>
            }
          </div>
        } @else {
          <!-- Strictly Read-Only Verified Client Reviews -->
          <div class="bz-review-summary mb-4">
            <div class="flex-row" style="gap: 14px;">
              <div class="bz-rating-big">{{ o.ratingAvg.toFixed(1) }}</div>
              <div>
                <div class="bz-stars" aria-label="Average Star Rating">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
                <div class="text-xs text-muted mt-1">Based on <strong>{{ o.reviewCount }}</strong> verified client reviews &middot; {{ o.onTimeRatePct }}% On-Time Record</div>
              </div>
            </div>
          </div>

          <div class="bz-grid bz-grid-2">
            @for (rev of o.verifiedReviews ?? []; track rev.id) {
              <div class="bz-review-card">
                <div class="flex-between mb-2">
                  <div class="flex-row" style="gap: 10px;">
                    <span class="bz-avatar-chip orange">{{ rev.author.slice(0, 1).toUpperCase() }}</span>
                    <div>
                      <div class="font-bold text-sm" style="color: var(--bz-navy);">{{ rev.author }}</div>
                      <div class="text-xs text-muted">{{ rev.project }} &middot; {{ rev.date }}</div>
                    </div>
                  </div>
                  <span class="bz-badge bz-badge--warning">&#9733; {{ rev.rating.toFixed(1) }}</span>
                </div>
                <p class="text-sm" style="margin: 0; color: var(--bz-text); line-height: 1.55;">"{{ rev.comment }}"</p>
              </div>
            } @empty {
              <div class="text-sm text-muted">No verified owner reviews recorded yet.</div>
            }
          </div>
        }
      </div>
    }
  `,
  styles: [
    `
      .bz-hero-stats {
        display: flex; gap: 10px; flex-wrap: wrap;
      }
      .bz-hero-stat {
        min-width: 112px; padding: 10px 13px; border-radius: 12px;
        background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(255, 255, 255, 0.22);
        backdrop-filter: blur(12px); color: #fff;
      }
      .bz-hero-stat-lbl {
        display: flex; align-items: center; gap: 4px; font-size: 9.5px; font-weight: 700;
        text-transform: uppercase; letter-spacing: 0.05em; color: #FDBA74;
      }
      .bz-hero-stat strong { display: block; font-size: 18px; font-weight: 800; line-height: 1.2; margin-top: 2px; }
      .bz-hero-stat span { font-size: 10.5px; color: #E2E8F0; }
      .bz-pf-card {
        border: 1px solid var(--bz-border); border-radius: 14px; overflow: hidden;
        background: #fff; display: flex; flex-direction: column; box-shadow: var(--bz-shadow-sm);
      }
      .bz-pf-media { position: relative; height: 155px; overflow: hidden; background: #0F172A; }
      .bz-pf-media img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .bz-pf-tag {
        position: absolute; bottom: 10px; left: 10px; padding: 3px 9px; border-radius: 999px;
        font-size: 10.5px; font-weight: 700; color: #fff;
        background: rgba(15, 23, 42, 0.75); backdrop-filter: blur(6px);
      }
      .bz-pf-body { padding: 14px; flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
      .bz-review-summary {
        padding: 14px 18px; border-radius: 14px; background: #FFFBEB;
        border: 1px solid var(--bz-warning-border);
      }
      .bz-rating-big { font-size: 30px; font-weight: 800; color: var(--bz-navy); line-height: 1; }
      .bz-stars { color: #F59E0B; font-size: 16px; letter-spacing: 2px; }
      .bz-review-card {
        padding: 15px 16px; border-radius: 14px; background: #F8FAFC;
        border: 1px solid var(--bz-border);
      }
      .bz-doc-drop {
        display: flex; align-items: center; gap: 10px; padding: 11px 12px;
        border: 1.5px dashed var(--bz-border-strong); border-radius: 12px;
        background: var(--bz-surface-muted); cursor: pointer;
        transition: border-color 0.15s ease, background-color 0.15s ease;
      }
      .bz-doc-drop:hover { border-color: var(--bz-orange); background: #FFFBF7; }
      .bz-doc-drop.has-file { border-style: solid; border-color: var(--bz-success-border); background: var(--bz-success-soft); }
      .bz-doc-icon {
        width: 34px; height: 34px; border-radius: 9px; flex-shrink: 0;
        display: inline-flex; align-items: center; justify-content: center;
        background: #fff; color: var(--bz-navy); border: 1px solid var(--bz-border);
      }
      .bz-sub-doc-row {
        display: flex; align-items: center; gap: 8px; padding: 7px 10px;
        border-radius: 9px; background: #F8FAFC; border: 1px solid var(--bz-border);
      }
    `,
  ],
})
export class CompanyVerificationComponent implements OnInit {
  readonly store = inject(BuildZyncStoreService);
  readonly ops = inject(MockOperationsService);
  readonly formatDt = formatDateShort;

  readonly org = computed(() => this.store.currentOrganisation());
  readonly verCase = computed(() =>
    this.store.state().verificationRequests.find((v) => v.orgId === this.org()?.id) ?? null,
  );
  readonly activeCategories = computed(() =>
    this.store.state().serviceCategories.filter((c) => c.status === 'Active'),
  );

  readonly showcaseTab = signal<'PORTFOLIO' | 'REVIEWS'>('PORTFOLIO');
  readonly submittedFiles = computed(() => {
    const history = this.verCase()?.evidenceHistory ?? [];
    return [...history]
      .reverse()
      .flatMap((ev) =>
        ev.files.map((f) => ({
          ...f,
          version: ev.version,
          uploadedAt: ev.uploadedAt,
        })),
      );
  });

  tradingName = '';
  locationSummary = '';
  headOfficeAddress = '';
  bio = '';
  experienceYears = 10;
  coverImageUrl = '';
  readonly selectedCats = signal<string[]>([]);

  uploadDocType = 'CIDA Renewal Certificate';
  readonly stagedFiles = signal<{ docType: string; fileName: string; sizeLabel: string }[]>([]);
  appealStatement = '';
  readonly showPortfolioForm = signal(false);

  pfTitle = '';
  pfCategory = 'Residential';
  pfYear = '2026';
  pfSize = '3,200 sq.ft';
  pfDesc = '';
  pfImageUrl = '/projects/hillside_residence.jpg';
  readonly pfImageName = signal('');

  ngOnInit(): void {
    const o = this.org();
    if (o) {
      this.tradingName = o.tradingName;
      this.locationSummary = o.locationSummary;
      this.headOfficeAddress = o.headOfficeAddress || '';
      this.bio = o.bio;
      this.experienceYears = o.experienceYears;
      this.coverImageUrl = o.coverImageUrl || '/projects/coastal_villa.jpg';
      this.selectedCats.set([...o.serviceCategories]);
      if (o.serviceCategories.length > 0) {
        this.pfCategory = o.serviceCategories[0];
      }
    }
  }

  toggleCategory(name: string): void {
    this.selectedCats.update((list) =>
      list.includes(name) ? list.filter((i) => i !== name) : [...list, name],
    );
  }

  onOrgCoverUpload(event: Event): void {
    this.readUploadedImage(event, (dataUrl) => {
      this.coverImageUrl = dataUrl;
    });
  }

  onPortfolioImageUpload(event: Event): void {
    this.readUploadedImage(event, (dataUrl, fileName) => {
      this.pfImageUrl = dataUrl;
      this.pfImageName.set(fileName);
    });
  }

  private readUploadedImage(event: Event, onSuccess: (dataUrl: string, name: string) => void): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      this.store.showToast('warning', 'Invalid Image', 'Select a PNG, JPG, or WEBP file under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSuccess(reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
  }

  saveProfile(): void {
    const o = this.org();
    if (!o) return;
    this.ops.updateOrganisationProfile(o.id, {
      tradingName: this.tradingName,
      locationSummary: this.locationSummary,
      headOfficeAddress: this.headOfficeAddress,
      bio: this.bio,
      serviceCategories: this.selectedCats(),
      serviceDistricts: o.serviceDistricts,
      experienceYears: this.experienceYears,
      coverImageUrl: this.coverImageUrl,
    });
  }

  openEvidencePicker(input: HTMLInputElement): void {
    if (this.stagedFiles().length >= 3) {
      this.store.showToast('warning', 'File Limit Reached', 'Maximum 3 files allowed per verification submission.');
      return;
    }
    input.click();
  }

  onEvidenceFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.appendEvidenceFiles(Array.from(input.files));
      input.value = '';
    }
  }

  onEvidenceFileDrop(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer?.files?.length) {
      this.appendEvidenceFiles(Array.from(event.dataTransfer.files));
    }
  }

  private appendEvidenceFiles(files: File[]): void {
    const currentCount = this.stagedFiles().length;
    if (currentCount >= 3) {
      this.store.showToast('warning', 'File Limit Reached', 'Maximum 3 files allowed per verification submission.');
      return;
    }
    const availableSlots = 3 - currentCount;
    const valid: { docType: string; fileName: string; sizeLabel: string }[] = [];
    let skippedLimit = 0;
    for (const file of files) {
      const isValidType =
        file.type === 'application/pdf' || file.type.startsWith('image/') || /\.(pdf|png|jpe?g|webp)$/i.test(file.name);
      if (!isValidType || file.size > 10 * 1024 * 1024) {
        this.store.showToast('warning', 'Invalid Document', `${file.name} must be a PDF or image under 10 MB.`);
        continue;
      }
      if (valid.length >= availableSlots) {
        skippedLimit++;
        continue;
      }
      const sizeLabel =
        file.size >= 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.max(1, Math.round(file.size / 1024))} KB`;
      valid.push({ docType: this.uploadDocType, fileName: file.name, sizeLabel });
    }
    if (skippedLimit > 0) {
      this.store.showToast('warning', 'File Limit Exceeded', `Maximum 3 files allowed. ${skippedLimit} extra file(s) skipped.`);
    }
    if (valid.length > 0) {
      this.stagedFiles.update((curr) => [...curr, ...valid]);
    }
  }

  removeStagedFile(index: number): void {
    this.stagedFiles.update((curr) => curr.filter((_, i) => i !== index));
  }

  submitEvidence(): void {
    const o = this.org();
    if (!o) return;
    const files = this.stagedFiles();
    if (files.length === 0) {
      this.store.showToast('warning', 'Documents Required', 'Attach at least one document (max 3 files) before submitting.');
      return;
    }
    if (files.length > 3) {
      this.store.showToast('warning', 'File Limit Exceeded', 'Maximum 3 files allowed per verification submission.');
      return;
    }
    this.ops.submitVerificationEvidence(o.id, files, this.appealStatement);
    this.stagedFiles.set([]);
    this.appealStatement = '';
  }

  addPortfolio(): void {
    const o = this.org();
    if (!o || !this.pfTitle.trim()) return;
    this.ops.addPortfolioProject(o.id, {
      title: this.pfTitle,
      category: this.pfCategory || this.selectedCats()[0] || 'Residential',
      year: this.pfYear,
      size: this.pfSize,
      imageUrl: this.pfImageUrl || '/projects/hillside_residence.jpg',
      description: this.pfDesc || 'Delivered on schedule with full structural compliance.',
    });
    this.pfTitle = '';
    this.pfDesc = '';
    this.pfImageUrl = '/projects/hillside_residence.jpg';
    this.pfImageName.set('');
    this.showPortfolioForm.set(false);
  }
}
