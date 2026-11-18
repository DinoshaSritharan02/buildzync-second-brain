import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CompanyAiService } from '../../core/company-ai.service';
import { formatDateShort, formatLkr, formatLkrCompact } from '../../core/formatters';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { CompanyAiDocType, CompanyAiPricingStyle, CompanyAiProfile } from '../../data/models';
import { BzIconComponent } from '../../shared/bz-icon.component';

@Component({
  selector: 'app-company-ai-vault',
  standalone: true,
  imports: [FormsModule, RouterLink, BzIconComponent],
  template: `
    <div class="bz-page-head">
      <div>
        <div class="flex-row mb-2" style="gap: 8px;">
          <span class="bz-badge" style="background: #EEF2FF; color: #4338CA; border: 1px solid #C7D2FE;">
            <app-bz-icon name="spark" [size]="12" /> PRIVATE COMPANY AI VAULT
          </span>
          <span class="bz-badge bz-badge--success">
            <app-bz-icon name="lock" [size]="12" /> Tenant Isolated ({{ orgName() }})
          </span>
        </div>
        <h1 class="bz-page-title">Company AI Pricing &amp; Knowledge Vault</h1>
        <p class="bz-page-sub">
          Train BuildZync AI strictly on <strong>your company&rsquo;s</strong> rate card, labour costs, supplier discounts, and historical BOQs so every tender quote reflects your real cost advantage &mdash; never generic industry numbers.
        </p>
      </div>
      <a routerLink="/contractor/tenders" class="bz-btn bz-btn-navy bz-btn-sm">
        Open Tenders &amp; Quote Composer &rarr;
      </a>
    </div>

    <!-- Isolation & Non-Sharing Guarantee Banner -->
    <div class="bz-banner mb-4" style="background: #EEF2FF; border: 1px solid #C7D2FE; color: #1E1B4B;">
      <app-bz-icon name="shield" [size]="18" />
      <div class="text-xs" style="line-height: 1.45;">
        <strong>Competitive Confidentiality Guarantee:</strong> Documents, margins, and labour day-rates saved here belong exclusively to
        <strong>{{ orgName() }}</strong> (<code>{{ orgId() }}</code>). Other invited contractors never share or see your pricing logic, preventing identical AI quotes when 2&ndash;3 firms bid on the same project.
      </div>
    </div>

    <!-- Top Live Calibration Summary KPIs -->
    <div class="bz-grid bz-grid-4 mb-4">
      <div class="bz-card-compact">
        <div class="bz-micro-lbl">Company Base Rate</div>
        <div class="font-bold bz-money" style="font-size: 20px; color: var(--bz-navy);">
          {{ formatMoney(baseRatePerSqFtLkr) }}<span class="text-xs text-muted">/sq.ft</span>
        </div>
        <div class="text-xs text-muted mt-1">{{ pricingStyleLabel() }}</div>
      </div>

      <div class="bz-card-compact">
        <div class="bz-micro-lbl">Target Overhead + Margin</div>
        <div class="font-bold bz-money" style="font-size: 20px; color: var(--bz-orange);">
          {{ overheadPct }}% + {{ targetProfitMarginPct }}%
        </div>
        <div class="text-xs text-muted mt-1">Net Margin Strategy</div>
      </div>

      <div class="bz-card-compact">
        <div class="bz-micro-lbl">Indexed Company Docs</div>
        <div class="font-bold bz-money" style="font-size: 20px; color: #4338CA;">
          {{ activeVault().documents.length }} Files
        </div>
        <div class="text-xs text-muted mt-1">Past BOQs &amp; Rate Cards</div>
      </div>

      <div class="bz-card-compact" style="background: #F8FAFC;">
        <div class="bz-micro-lbl">Sample 2,500 sq.ft Draft</div>
        <div class="font-bold bz-money" style="font-size: 20px; color: var(--bz-success);">
          {{ formatCompact(sampleQuotePreviewLkr()) }}
        </div>
        <div class="text-xs text-muted mt-1">Live Vault Estimate</div>
      </div>
    </div>

    <div class="bz-grid bz-grid-2" style="align-items: start;">
      <!-- LEFT: Company Rate Card & Commercial Rules -->
      <div class="bz-card">
        <div class="flex-between mb-3">
          <div>
            <h2 class="bz-card-title">1. Firm Rate Card &amp; Margin Rules</h2>
            <p class="bz-card-subtitle">Calibrate how AI calculates BOQ trade packages for your company.</p>
          </div>
          <span class="bz-badge" [class]="activeVault().isConfigured ? 'bz-badge--success' : 'bz-badge--warning'">
            {{ activeVault().isConfigured ? 'Vault Active' : 'Needs Setup' }}
          </span>
        </div>

        <div class="bz-field">
          <label class="bz-label">Company Market Positioning</label>
          <select class="bz-input" [(ngModel)]="pricingStyle">
            <option value="ValueFocused">Value-Focused (Competitive Spec &amp; Tight Margin)</option>
            <option value="Balanced">Balanced Turnkey (Standard CIDA Benchmarks)</option>
            <option value="LuxuryTurnkey">Luxury Custom / Eco Architecture</option>
          </select>
        </div>

        <div class="bz-grid bz-grid-3 mb-3" style="gap: 10px;">
          <div class="bz-field" style="margin-bottom: 0;">
            <label class="bz-label">Base Rate (LKR / sq.ft)</label>
            <input type="number" class="bz-input" [(ngModel)]="baseRatePerSqFtLkr" />
          </div>
          <div class="bz-field" style="margin-bottom: 0;">
            <label class="bz-label">Overhead (%)</label>
            <input type="number" min="2" max="25" class="bz-input" [(ngModel)]="overheadPct" />
          </div>
          <div class="bz-field" style="margin-bottom: 0;">
            <label class="bz-label">Target Margin (%)</label>
            <input type="number" min="3" max="45" class="bz-input" [(ngModel)]="targetProfitMarginPct" />
          </div>
        </div>

        <div class="bz-grid bz-grid-3 mb-3" style="gap: 10px;">
          <div class="bz-field" style="margin-bottom: 0;">
            <label class="bz-label">Mason Day Rate (LKR)</label>
            <input type="number" class="bz-input" [(ngModel)]="masonDailyRateLkr" />
          </div>
          <div class="bz-field" style="margin-bottom: 0;">
            <label class="bz-label">Helper Day Rate (LKR)</label>
            <input type="number" class="bz-input" [(ngModel)]="helperDailyRateLkr" />
          </div>
          <div class="bz-field" style="margin-bottom: 0;">
            <label class="bz-label">Workmanship Warranty (Mo)</label>
            <input type="number" min="3" max="60" class="bz-input" [(ngModel)]="warrantyMonths" />
          </div>
        </div>

        <div class="bz-field">
          <label class="bz-label">Preferred Material Brands &amp; Supplier Specs</label>
          <input
            class="bz-input"
            [(ngModel)]="preferredFinishBrands"
            placeholder="e.g., Tokyo Super, Lanwa Steel, Rocell Porcelain..."
          />
        </div>

        <div class="bz-field">
          <label class="bz-label">Company Cost Advantage &amp; Mobilization Notes</label>
          <textarea
            class="bz-input"
            rows="3"
            [(ngModel)]="costNotes"
            placeholder="Describe owned plant/mixers, quarry/supplier bulk discounts, or district constraints..."
          ></textarea>
        </div>

        <!-- Default Inclusions & Exclusions -->
        <div class="bz-grid bz-grid-2 mb-4" style="gap: 12px;">
          <div class="bz-card-compact" style="background: #F8FAFC;">
            <div class="text-xs font-bold mb-2" style="color: var(--bz-success);">DEFAULT INCLUSIONS</div>
            <div style="display: grid; gap: 6px;" class="mb-2">
              @for (inc of standardInclusions(); track $index) {
                <div class="bz-chip-row">
                  <span style="font-size: 11.5px;">&bull; {{ inc }}</span>
                  <button
                    type="button"
                    class="bz-btn bz-btn-ghost bz-btn-sm"
                    style="padding: 2px 6px; min-height: auto;"
                    (click)="removeInclusion($index)"
                  >
                    <app-bz-icon name="x" [size]="12" />
                  </button>
                </div>
              }
            </div>
            <div class="flex-row" style="gap: 6px;">
              <input class="bz-input" style="flex: 1; min-height: 34px; font-size: 12px;" [(ngModel)]="newInclusion" placeholder="Add standard inclusion..." />
              <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="addInclusion()">Add</button>
            </div>
          </div>

          <div class="bz-card-compact" style="background: #F8FAFC;">
            <div class="text-xs font-bold mb-2" style="color: var(--bz-danger);">DEFAULT EXCLUSIONS</div>
            <div style="display: grid; gap: 6px;" class="mb-2">
              @for (exc of standardExclusions(); track $index) {
                <div class="bz-chip-row">
                  <span style="font-size: 11.5px;">&bull; {{ exc }}</span>
                  <button
                    type="button"
                    class="bz-btn bz-btn-ghost bz-btn-sm"
                    style="padding: 2px 6px; min-height: auto;"
                    (click)="removeExclusion($index)"
                  >
                    <app-bz-icon name="x" [size]="12" />
                  </button>
                </div>
              }
            </div>
            <div class="flex-row" style="gap: 6px;">
              <input class="bz-input" style="flex: 1; min-height: 34px; font-size: 12px;" [(ngModel)]="newExclusion" placeholder="Add standard exclusion..." />
              <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="addExclusion()">Add</button>
            </div>
          </div>
        </div>

        <button type="button" class="bz-btn bz-btn-primary w-full" (click)="saveProfile()">
          <app-bz-icon name="check" [size]="16" /> Save &amp; Recalibrate Company AI Vault
        </button>
      </div>

      <!-- RIGHT: Company Past BOQs, Rate Sheets & AI Indexing -->
      <div style="display: grid; gap: 16px;">
        <div class="bz-card">
          <div class="flex-between mb-3">
            <div>
              <h2 class="bz-card-title">2. Feed Past Company BOQs &amp; Cost Sheets</h2>
              <p class="bz-card-subtitle">
                Upload historical winning quotations, supplier rate cards, or crew wage sheets to ground AI drafts in actual past projects.
              </p>
            </div>
          </div>

          <div class="bz-card-compact mb-4" style="background: #F8FAFC; border: 1px dashed #C7D2FE;">
            <div class="bz-grid bz-grid-2 mb-2" style="gap: 10px;">
              <div class="bz-field" style="margin-bottom: 0;">
                <label class="bz-label">Document Title *</label>
                <input
                  class="bz-input"
                  [(ngModel)]="docTitle"
                  placeholder="e.g., 2026 Colombo 05 Two-Storey Final BOQ"
                />
              </div>
              <div class="bz-field" style="margin-bottom: 0;">
                <label class="bz-label">Knowledge Type</label>
                <select class="bz-input" [(ngModel)]="docType">
                  <option value="PastBOQ">Historical Winning BOQ (PDF / XLSX)</option>
                  <option value="SupplierRateCard">Supplier Material Rate Card</option>
                  <option value="LabourCostSheet">Subcontractor / Labour Cost Sheet</option>
                  <option value="StandardTerms">Company Contract &amp; Warranty Policy</option>
                </select>
              </div>
            </div>

            <div class="bz-field mb-2">
              <label class="bz-label">Select File (PDF, XLSX, CSV)</label>
              <div class="flex-row" style="gap: 8px; flex-wrap: wrap;">
                <input type="file" accept=".pdf,.xlsx,.xls,.csv,.docx" (change)="onFileSelected($event)" />
                @if (selectedFileName()) {
                  <span class="bz-badge bz-badge--info">{{ selectedFileName() }} ({{ selectedFileSize() }})</span>
                }
              </div>
            </div>

            <div class="bz-field mb-3">
              <label class="bz-label">Key Pricing Takeaways (Optional Hint for AI)</label>
              <input
                class="bz-input"
                [(ngModel)]="docCustomNotes"
                placeholder="e.g., Substructure LKR 1,280/sq.ft using own excavator; 10% steel rebate"
              />
            </div>

            <button type="button" class="bz-btn bz-btn-navy bz-btn-sm" (click)="uploadTrainingDoc()">
              <app-bz-icon name="upload" [size]="15" /> Upload &amp; Index into Company AI
            </button>
          </div>

          <div class="bz-micro-lbl mb-2">Indexed Company Knowledge Documents ({{ activeVault().documents.length }})</div>
          <div style="display: grid; gap: 10px;">
            @for (doc of activeVault().documents; track doc.id) {
              <div class="bz-card-compact" style="border-left: 3px solid #4338CA;">
                <div class="flex-between mb-1">
                  <div class="flex-row" style="gap: 8px;">
                    <span class="bz-badge" style="background: #EEF2FF; color: #4338CA;">{{ doc.docType }}</span>
                    <strong style="font-size: 13.5px; color: var(--bz-navy);">{{ doc.title }}</strong>
                  </div>
                  <div class="flex-row" style="gap: 6px;">
                    <span class="bz-badge bz-badge--success">Indexed</span>
                    <button
                      type="button"
                      class="bz-btn bz-btn-ghost bz-btn-sm"
                      style="padding: 3px 6px; min-height: auto;"
                      title="Remove from AI Vault"
                      (click)="removeDoc(doc.id)"
                    >
                      <app-bz-icon name="x" [size]="14" />
                    </button>
                  </div>
                </div>
                <div class="text-xs text-muted mb-1">
                  {{ doc.fileName }} &middot; {{ doc.sizeLabel }} &middot; Indexed {{ formatDt(doc.uploadedAt) }}
                </div>
                <div class="text-xs" style="color: var(--bz-text-secondary); line-height: 1.4;">
                  {{ doc.parsedSummary }}
                </div>
              </div>
            } @empty {
              <div class="bz-card-compact text-xs text-muted" style="text-align: center; padding: 22px;">
                No historical BOQs or supplier rate sheets uploaded yet. Upload your first document above to personalize tender quotes beyond the base rate card.
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .bz-micro-lbl {
        font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
        color: var(--bz-text-muted); margin-bottom: 4px;
      }
      .bz-chip-row {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 6px 10px; border-radius: 8px; background: #fff; border: 1px solid var(--bz-border);
        color: var(--bz-navy);
      }
    `,
  ],
})
export class CompanyAiVaultComponent {
  readonly store = inject(BuildZyncStoreService);
  readonly ai = inject(CompanyAiService);

  readonly formatMoney = formatLkr;
  readonly formatCompact = formatLkrCompact;
  readonly formatDt = formatDateShort;

  readonly orgId = computed(() => this.store.currentOrganisation()?.id || 'org_apex');
  readonly orgName = computed(() => this.store.currentOrganisation()?.legalName || 'Your Contracting Firm');
  readonly activeVault = computed(() => this.ai.getProfileForOrg(this.orgId()));

  pricingStyle: CompanyAiPricingStyle = 'Balanced';
  baseRatePerSqFtLkr = 7450;
  targetProfitMarginPct = 14;
  overheadPct = 8;
  masonDailyRateLkr = 4600;
  helperDailyRateLkr = 3100;
  preferredFinishBrands = '';
  warrantyMonths = 12;
  costNotes = '';
  readonly standardInclusions = signal<string[]>([]);
  readonly standardExclusions = signal<string[]>([]);

  newInclusion = '';
  newExclusion = '';

  docTitle = '';
  docType: CompanyAiDocType = 'PastBOQ';
  docCustomNotes = '';
  readonly selectedFileName = signal('');
  readonly selectedFileSize = signal('');

  readonly pricingStyleLabel = computed(() => {
    if (this.pricingStyle === 'ValueFocused') return 'Value-Focused Tier';
    if (this.pricingStyle === 'LuxuryTurnkey') return 'Luxury Custom Tier';
    return 'Balanced Turnkey Tier';
  });

  readonly sampleQuotePreviewLkr = computed(() => {
    return Math.round((2500 * (Number(this.baseRatePerSqFtLkr) || 7200)) / 25000) * 25000;
  });

  constructor() {
    effect(() => {
      const v = this.activeVault();
      this.pricingStyle = v.pricingStyle;
      this.baseRatePerSqFtLkr = v.baseRatePerSqFtLkr;
      this.targetProfitMarginPct = v.targetProfitMarginPct;
      this.overheadPct = v.overheadPct;
      this.masonDailyRateLkr = v.masonDailyRateLkr;
      this.helperDailyRateLkr = v.helperDailyRateLkr;
      this.preferredFinishBrands = v.preferredFinishBrands;
      this.warrantyMonths = v.warrantyMonths;
      this.costNotes = v.costNotes;
      this.standardInclusions.set([...v.standardInclusions]);
      this.standardExclusions.set([...v.standardExclusions]);
    });
  }

  addInclusion(): void {
    if (!this.newInclusion.trim()) return;
    this.standardInclusions.update((list) => [...list, this.newInclusion.trim()]);
    this.newInclusion = '';
  }

  removeInclusion(idx: number): void {
    this.standardInclusions.update((list) => list.filter((_, i) => i !== idx));
  }

  addExclusion(): void {
    if (!this.newExclusion.trim()) return;
    this.standardExclusions.update((list) => [...list, this.newExclusion.trim()]);
    this.newExclusion = '';
  }

  removeExclusion(idx: number): void {
    this.standardExclusions.update((list) => list.filter((_, i) => i !== idx));
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.selectedFileName.set(file.name);
    const kb = Math.max(12, Math.round(file.size / 1024));
    this.selectedFileSize.set(kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);
    if (!this.docTitle.trim()) {
      this.docTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
    }
  }

  saveProfile(): void {
    const current = this.activeVault();
    const updated: CompanyAiProfile = {
      ...current,
      orgId: this.orgId(),
      isConfigured: true,
      pricingStyle: this.pricingStyle,
      baseRatePerSqFtLkr: Number(this.baseRatePerSqFtLkr),
      targetProfitMarginPct: Number(this.targetProfitMarginPct),
      overheadPct: Number(this.overheadPct),
      masonDailyRateLkr: Number(this.masonDailyRateLkr),
      helperDailyRateLkr: Number(this.helperDailyRateLkr),
      preferredFinishBrands: this.preferredFinishBrands,
      warrantyMonths: Number(this.warrantyMonths),
      standardInclusions: this.standardInclusions(),
      standardExclusions: this.standardExclusions(),
      costNotes: this.costNotes,
    };
    this.ai.saveCompanyAiProfile(updated);
  }

  uploadTrainingDoc(): void {
    const fileName =
      this.selectedFileName().trim() ||
      `${(this.docTitle.trim() || 'Company_Past_BOQ').replace(/\s+/g, '_')}.pdf`;
    this.ai.uploadTrainingDocument({
      orgId: this.orgId(),
      title: this.docTitle.trim() || fileName,
      docType: this.docType,
      fileName,
      sizeLabel: this.selectedFileSize() || '1.4 MB',
      customNotes: this.docCustomNotes,
    });
    this.docTitle = '';
    this.docCustomNotes = '';
    this.selectedFileName.set('');
    this.selectedFileSize.set('');
  }

  removeDoc(docId: string): void {
    this.ai.removeTrainingDocument(this.orgId(), docId);
  }
}
