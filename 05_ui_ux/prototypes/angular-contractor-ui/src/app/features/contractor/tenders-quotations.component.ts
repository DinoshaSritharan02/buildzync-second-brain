import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { MockOperationsService } from '../../mock-api/mock-operations.service';
import { BidStrategyMode, CompanyAiService, GeneratedCompanyQuoteDraft } from '../../core/company-ai.service';
import { QuotationLineItem, TenderInvitation } from '../../data/models';
import { formatDateShort, formatDateTime, formatLkr, formatLkrCompact } from '../../core/formatters';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { DocumentPreviewModalComponent } from '../../shared/document-preview-modal.component';

@Component({
  selector: 'app-tenders-quotations',
  standalone: true,
  imports: [FormsModule, RouterLink, BzIconComponent, StatusBadgeComponent, DocumentPreviewModalComponent],
  template: `
    <div class="bz-page-head">
      <div>
        <h1 class="bz-page-title">Tenders, Direct Requests &amp; Agreements</h1>
        <p class="bz-page-sub">
          Inspect project briefs, acknowledge scope addenda, compose itemized BOQ quotes, and confirm binding agreements.
        </p>
      </div>
    </div>

    <div class="bz-tabs">
      <button type="button" class="bz-tab" [class.is-active]="filterType() === 'ALL'" (click)="filterType.set('ALL')">
        All Invitations <span class="bz-tab-count">{{ invitations().length }}</span>
      </button>
      <button type="button" class="bz-tab" [class.is-active]="filterType() === 'TENDER'" (click)="filterType.set('TENDER')">
        Competitive Tenders
      </button>
      <button type="button" class="bz-tab" [class.is-active]="filterType() === 'DIRECT'" (click)="filterType.set('DIRECT')">
        Direct 1-on-1 Requests
      </button>
    </div>

    <div class="bz-grid bz-grid-1-2">
      <!-- Left Invitations Inbox -->
      <div style="display: flex; flex-direction: column; gap: 12px;">
        @for (inv of filteredInvitations(); track inv.id) {
          <div
            class="bz-list-card bz-inv-card"
            [class.is-selected]="selectedInvId() === inv.id"
            (click)="selectInvitation(inv.id)"
          >
            <div class="flex-between mb-2">
              <span class="bz-badge" [class]="inv.isDirectRequest ? 'bz-badge--info' : 'bz-badge--orange'">
                {{ inv.isDirectRequest ? 'Direct Request' : 'Competitive Tender' }}
              </span>
              <app-status-badge [status]="inv.status" />
            </div>

            <div class="bz-inv-head">
              <img [src]="projectCoverUrl(inv.projectId)" [alt]="inv.projectTitle" class="bz-inv-thumb" />
              <div style="min-width: 0; flex: 1;">
                <div class="font-bold" style="font-size: 15px; color: var(--bz-navy); line-height: 1.3;">{{ inv.projectTitle }}</div>
                <div class="text-xs text-muted mt-1">{{ inv.projectCategory }} &middot; {{ inv.projectDistrict }}</div>
              </div>
            </div>

            <div class="bz-inv-foot">
              <span class="text-xs text-muted">Scope v{{ inv.scopeVersion }} &middot; Due {{ formatDt(inv.expiresAt) }}</span>
              <strong class="text-xs bz-money" style="color: var(--bz-navy);">
                {{ inv.ownerBudgetDisclosedLkr ? formatCompact(inv.ownerBudgetDisclosedLkr) : 'Budget Protected' }}
              </strong>
            </div>

            @if (inv.acknowledgedScopeVersion < inv.scopeVersion) {
              <div class="text-xs mt-2" style="color: var(--bz-danger); font-weight: 700;">
                Addendum Pending Acknowledgement (v{{ inv.scopeVersion }})
              </div>
            }
          </div>
        }
      </div>

      <!-- Right End-to-End Flow Workspace -->
      @if (activeInv(); as inv) {
        <div class="bz-card">
          <div
            class="bz-visual-hero flex-between mb-4"
            [style.backgroundImage]="'url(' + projectCoverUrl(inv.projectId) + ')'"
          >
            <div>
              <div class="flex-row mb-2" style="gap: 8px;">
                <span class="bz-badge" [class]="inv.isDirectRequest ? 'bz-badge--info' : 'bz-badge--orange'">
                  {{ inv.isDirectRequest ? 'Direct 1-on-1 Request' : 'Competitive Tender' }}
                </span>
                <span class="bz-badge bz-badge--neutral">Scope v{{ inv.scopeVersion }}</span>
              </div>
              <h2 class="bz-card-title" style="font-size: 20px;">{{ inv.projectTitle }}</h2>
              <p class="bz-card-subtitle" style="margin-top: 4px;">
                Window: {{ inv.submissionWindowDays }}d &middot; Quote Validity: {{ inv.acceptanceValidityDays }}d &middot; Closes {{ formatDt(inv.expiresAt) }}
              </p>
            </div>
            <app-status-badge [status]="activeProject()?.status || inv.status" />
          </div>

          <!-- 4-Stage End-to-End Flow Indicator -->
          <div class="bz-stepper mb-4">
            <div class="bz-step" [class.is-done]="lifecycleStage() > 1" [class.is-current]="lifecycleStage() === 1">
              <span class="bz-step-num">1</span>
              <span>Owner Brief</span>
            </div>
            <div class="bz-step" [class.is-done]="lifecycleStage() > 2" [class.is-current]="lifecycleStage() === 2">
              <span class="bz-step-num">2</span>
              <span>BOQ Quote</span>
            </div>
            <div class="bz-step" [class.is-done]="lifecycleStage() > 3" [class.is-current]="lifecycleStage() === 3">
              <span class="bz-step-num">3</span>
              <span>Agreement</span>
            </div>
            <div class="bz-step" [class.is-done]="lifecycleStage() >= 4" [class.is-current]="lifecycleStage() === 4">
              <span class="bz-step-num">4</span>
              <span>Active Site</span>
            </div>
          </div>

          <!-- Owner Intake Project Details -->
          @if (activeProject(); as proj) {
            <div class="bz-section-panel mb-4">
              <div class="flex-between mb-2">
                <div class="bz-panel-kicker">Project Brief &amp; Scope Details</div>
                <span class="bz-badge bz-badge--neutral">Owner: {{ proj.ownerName || 'Project Owner' }}</span>
              </div>

              <p class="text-sm mb-3" style="margin-top: 0; color: var(--bz-text); line-height: 1.55;">{{ proj.scopeSummary }}</p>

              <div class="bz-brief-grid mb-3">
                <div>
                  <div class="bz-micro-lbl">Category</div>
                  <div class="text-xs font-bold">{{ proj.category }}</div>
                </div>
                <div>
                  <div class="bz-micro-lbl">District / Region</div>
                  <div class="text-xs font-bold">{{ proj.district }}</div>
                </div>
                <div>
                  <div class="bz-micro-lbl">Structure Size</div>
                  <div class="text-xs font-bold">{{ proj.sizeDescription }}</div>
                </div>
                <div>
                  <div class="bz-micro-lbl">Requested Start</div>
                  <div class="text-xs font-bold">{{ formatDt(proj.requestedStartDate) }}</div>
                </div>
                <div>
                  <div class="bz-micro-lbl">Target Handover</div>
                  <div class="text-xs font-bold">{{ formatDt(proj.targetCompletionDate) }}</div>
                </div>
                <div>
                  <div class="bz-micro-lbl">Owner Budget</div>
                  <div class="text-xs font-bold bz-money">
                    {{ proj.isBudgetDisclosed ? formatMoney(proj.ownerBudgetLkr) : 'Undisclosed (Protected)' }}
                  </div>
                </div>
              </div>

              <div class="bz-addr-strip">
                <app-bz-icon name="lock" [size]="14" />
                <span>Site Street Address:</span>
                <strong>{{ proj.status === 'Active' ? proj.privateSiteAddress : 'Protected until Agreement Dual Confirmation' }}</strong>
              </div>

              @if (sharedAttachments().length > 0) {
                <div class="mt-3">
                  <div class="bz-micro-lbl mb-2">Shared Tender Drawings &amp; Documents</div>
                  <div class="flex-row" style="gap: 8px;">
                    @for (att of sharedAttachments(); track att.id) {
                      <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="previewDoc.set(att.name)">
                        <app-bz-icon name="eye" [size]="14" /> {{ att.name }} ({{ att.sizeLabel }})
                      </button>
                    }
                  </div>
                </div>
              }

              @if (inv.addendumNotes.length > 0) {
                <div class="mt-3 pt-2" style="border-top: 1px dashed var(--bz-border);">
                  <div class="text-xs font-bold" style="color: var(--bz-navy);">Scope Addenda History:</div>
                  @for (ad of inv.addendumNotes; track ad.version) {
                    <div class="text-xs text-muted mt-1">
                      <strong>v{{ ad.version }}</strong> ({{ formatDt(ad.issuedAt) }}): {{ ad.note }}
                    </div>
                  }
                </div>
              }
            </div>
          }

          @if (inv.acknowledgedScopeVersion < inv.scopeVersion) {
            <div class="bz-banner bz-banner--warning mb-3">
              <app-bz-icon name="alert" [size]="18" />
              <div class="flex-between w-full">
                <span>
                  <strong>Addendum Alert:</strong> Owner updated project scope to v{{ inv.scopeVersion }}.
                  Acknowledge addendum before submitting/revising quote.
                </span>
                <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="ops.acknowledgeAddendum(inv.id)">
                  Acknowledge v{{ inv.scopeVersion }}
                </button>
              </div>
            </div>
          }

          @if (inv.status === 'PendingResponse') {
            <div class="bz-banner bz-banner--info mb-4">
              <div class="w-full">
                <div class="flex-between">
                  <span>Accept this invitation to lock scope v{{ inv.scopeVersion }} and prepare your itemized BOQ quotation.</span>
                  <div class="flex-row">
                    <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="ops.respondToTenderInvitation(inv.id, 'Accept')">
                      Accept &amp; Open BOQ
                    </button>
                    <button type="button" class="bz-btn bz-btn-danger-outline bz-btn-sm" (click)="decliningInv.set(!decliningInv())">
                      Decline
                    </button>
                  </div>
                </div>
                @if (decliningInv()) {
                  <div class="flex-row mt-2">
                    <input class="bz-input" style="flex: 1;" [(ngModel)]="declineReasonText" placeholder="Enter mandatory decline reason..." />
                    <button type="button" class="bz-btn bz-btn-danger bz-btn-sm" (click)="submitDecline(inv.id)">
                      Confirm Decline
                    </button>
                  </div>
                }
              </div>
            </div>
          }

          <!-- Agreement Review & Dual Confirmation Card -->
          @if (activeAgreement(); as ag) {
            <div
              class="bz-card-compact mb-4"
              [style.border]="ag.isActivated ? '2px solid var(--bz-success)' : '2px solid var(--bz-blue)'"
              [style.background]="ag.isActivated ? 'var(--bz-success-soft)' : 'var(--bz-info-soft)'"
            >
              <div class="flex-between mb-3">
                <div>
                  <span class="bz-badge" [class]="ag.isActivated ? 'bz-badge--success' : 'bz-badge--info'">
                    {{ ag.isActivated ? 'Mutual Agreement Activated' : 'CIDA Agreement Pending Contractor Sign-Off' }}
                  </span>
                  <h3 style="margin: 6px 0 0; color: var(--bz-navy);">
                    Agreed Contract Value: <span class="bz-money">{{ formatMoney(ag.agreedTotalLkr) }}</span>
                  </h3>
                  <div class="text-xs text-muted mt-1">
                    Linked to Quotation v{{ ag.quoteVersion }} &middot; Agreement v{{ ag.version }}
                  </div>
                </div>
                <app-status-badge [status]="ag.isActivated ? 'Active' : 'AgreementPending'" />
              </div>

              <div class="bz-grid bz-grid-4 mb-3" style="gap: 8px;">
                <div class="bz-chip-row">
                  <span>1. Quote Selected</span>
                  <app-bz-icon name="check" [size]="14" />
                </div>
                <div class="bz-chip-row">
                  <span>2. CIDA &amp; Tax Verified</span>
                  <app-bz-icon name="shield" [size]="14" />
                </div>
                <div class="bz-chip-row">
                  <span>3. Owner Signed</span>
                  <strong>{{ ag.ownerConfirmed ? 'Yes' : 'Wait' }}</strong>
                </div>
                <div class="bz-chip-row">
                  <span>4. Contractor Signed</span>
                  <strong>{{ ag.contractorConfirmed ? 'Yes' : 'Pending' }}</strong>
                </div>
              </div>

              @if (ag.isActivated && activeProject(); as actProj) {
                <div class="bz-banner bz-banner--success mb-3">
                  <app-bz-icon name="check" [size]="18" />
                  <div class="flex-between w-full">
                    <div>
                      <strong>Site Address Unlocked &amp; Milestones Active:</strong>
                      {{ actProj.privateSiteAddress }}
                    </div>
                    <a [routerLink]="['/contractor/projects', actProj.id]" class="bz-btn bz-btn-navy bz-btn-sm">
                      Open Active Project Workspace &rarr;
                    </a>
                  </div>
                </div>
              }

              <div class="flex-row">
                <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="previewDoc.set(ag.agreementDocumentName)">
                  <app-bz-icon name="file" [size]="14" /> Inspect {{ ag.agreementDocumentName }}
                </button>
                @if (!ag.isActivated && !ag.contractorConfirmed) {
                  <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="confirmAgreement(ag.id)">
                    <app-bz-icon name="check" [size]="14" /> Confirm &amp; Activate Project
                  </button>
                  <button type="button" class="bz-btn bz-btn-danger-outline bz-btn-sm" (click)="returningAgreement.set(!returningAgreement())">
                    Return for Amendment
                  </button>
                }
              </div>

              @if (returningAgreement() && !ag.isActivated) {
                <div class="flex-row mt-2">
                  <input class="bz-input" style="flex: 1;" [(ngModel)]="agreementReturnReason" placeholder="Specify contract revision requested from Owner..." />
                  <button type="button" class="bz-btn bz-btn-danger bz-btn-sm" (click)="returnAgreement(ag.id)">
                    Send Back
                  </button>
                </div>
              }
            </div>
          }

          <!-- Structured BOQ Quotation Composer -->
          <div class="bz-boq-head mb-3">
            <div>
              <div class="bz-panel-kicker">
                Itemized BOQ Quotation {{ activeQuote() ? '(v' + activeQuote()!.version + ' · ' + activeQuote()!.status + ')' : '' }}
              </div>
              <div class="text-xs text-muted mt-1">
                Items without confirmed pricing should be marked <strong>Unpriced</strong> so owners see an explicit unpriced flag instead of LKR 0.
              </div>
            </div>
            <div class="bz-total-pill bz-money">
              <span>Priced Total</span>
              <strong>{{ formatMoney(computedQuoteTotal()) }}</strong>
            </div>
          </div>

          @if (quoteError()) {
            <div class="bz-banner bz-banner--danger mb-3">{{ quoteError() }}</div>
          }

          <!-- Per-Company Private AI Quote Generator Card -->
          <div class="bz-ai-panel mb-3">
            <div class="flex-between mb-2" style="gap: 10px; flex-wrap: wrap;">
              <div class="flex-row" style="gap: 8px;">
                <span class="bz-badge" style="background: #4338CA; color: #fff; border-color: #4338CA;">
                  <app-bz-icon name="spark" [size]="12" /> COMPANY AI BOQ DRAFTER
                </span>
                <span class="text-xs font-bold" style="color: #1E1B4B;">
                  {{ companyVault().documents.length }} Private Doc(s) &middot; {{ formatMoney(companyVault().baseRatePerSqFtLkr) }}/sq.ft &middot; {{ companyVault().targetProfitMarginPct }}% Margin
                </span>
              </div>
              <a routerLink="/contractor/ai-vault" class="text-xs font-bold" style="color: #4338CA;">
                Configure Company AI Vault &rarr;
              </a>
            </div>

            <div class="text-xs mb-3" style="color: #312E81; line-height: 1.4;">
              Generates a bespoke BOQ strictly from <strong>{{ store.currentOrganisation()?.tradingName || 'your firm' }}</strong>&rsquo;s rate card &amp; indexed past projects &mdash; never shared with competing bidders. Review and adjust figures before saving or submitting.
            </div>

            <div class="flex-between" style="gap: 10px; flex-wrap: wrap;">
              <div class="flex-row" style="gap: 10px; flex-wrap: wrap;">
                <select class="bz-input" style="min-height: 36px; width: auto; font-size: 12px;" [(ngModel)]="aiBidStrategy">
                  <option value="CompetitiveWin">Competitive Win (-3% Margin)</option>
                  <option value="StandardVault">Standard Company Vault Rate</option>
                  <option value="Conservative">Conservative Buffer (+3% Margin)</option>
                </select>
                <label class="flex-row text-xs" style="gap: 6px; cursor: pointer; color: #1E1B4B; font-weight: 600;">
                  <input type="checkbox" [(ngModel)]="aiFlagUnpriced" />
                  Mark unclear client fixtures as Unpriced
                </label>
              </div>
              <button
                type="button"
                class="bz-btn bz-btn-sm"
                style="background: #4338CA; color: #fff; border: none;"
                (click)="generateAiCompanyDraft(inv)"
              >
                <app-bz-icon name="spark" [size]="14" /> Generate Personalized BOQ Draft
              </button>
            </div>

            @if (lastAiDraft(); as draft) {
              <div class="bz-ai-breakdown mt-3">
                <div class="flex-between mb-2" style="gap: 8px; flex-wrap: wrap;">
                  <strong class="text-xs" style="color: #1E1B4B;">{{ draft.companyDnaSummary }}</strong>
                  <span class="bz-badge bz-badge--success">Editable Draft Loaded</span>
                </div>
                <div class="bz-grid bz-grid-4" style="gap: 8px;">
                  <div class="bz-ai-stat">
                    <div class="bz-micro-lbl">Est. Direct Cost</div>
                    <strong class="text-xs bz-money">{{ formatCompact(draft.directCostLkr) }}</strong>
                  </div>
                  <div class="bz-ai-stat">
                    <div class="bz-micro-lbl">Firm Overhead</div>
                    <strong class="text-xs bz-money">{{ formatCompact(draft.overheadAmountLkr) }}</strong>
                  </div>
                  <div class="bz-ai-stat">
                    <div class="bz-micro-lbl">Projected Margin ({{ draft.effectiveMarginPct }}%)</div>
                    <strong class="text-xs bz-money" style="color: var(--bz-success);">{{ formatCompact(draft.profitMarginAmountLkr) }}</strong>
                  </div>
                  <div class="bz-ai-stat">
                    <div class="bz-micro-lbl">Recommended Timeline</div>
                    <strong class="text-xs">{{ draft.recommendedMonths }} Months</strong>
                  </div>
                </div>
                @if (draft.budgetComparisonNote) {
                  <div class="text-xs mt-2" style="color: #312E81; font-weight: 600;">
                    Target Benchmark: {{ draft.budgetComparisonNote }}
                  </div>
                }
              </div>
            }
          </div>

          <!-- Schedule & Validity Dates -->
          <div class="bz-schedule-bar bz-grid bz-grid-4 mb-3">
            <div class="bz-field" style="margin-bottom: 0;">
              <label class="bz-label">Duration (Months)</label>
              <input type="number" min="1" class="bz-input" [(ngModel)]="quoteDurationMonths" (ngModelChange)="syncEndDateFromDuration()" />
            </div>
            <div class="bz-field" style="margin-bottom: 0;">
              <label class="bz-label">Proposed Start Date</label>
              <input type="date" class="bz-input" [(ngModel)]="quoteStart" (ngModelChange)="syncEndDateFromDuration()" />
            </div>
            <div class="bz-field" style="margin-bottom: 0;">
              <label class="bz-label">Estimated Handover</label>
              <input type="date" class="bz-input" [(ngModel)]="quoteEndDate" />
            </div>
            <div class="bz-field" style="margin-bottom: 0;">
              <label class="bz-label">Bid Valid Until</label>
              <input type="date" class="bz-input" [(ngModel)]="quoteValidity" />
            </div>
          </div>

          <!-- Itemized BOQ Line Items with Title + Description + Unpriced Null Support -->
          <div style="display: grid; gap: 10px;" class="mb-3">
            @for (li of draftLines(); track li.id; let idx = $index) {
              <div class="bz-boq-row" [class.is-unpriced]="li.amountLkr === null">
                <div class="flex-between mb-2">
                  <span class="bz-line-num">BOQ #{{ idx + 1 }}</span>
                  <span class="bz-badge" [class]="li.amountLkr === null ? 'bz-badge--danger' : 'bz-badge--neutral'">
                    {{ li.amountLkr === null ? 'Unpriced (null)' : 'Priced Line' }}
                  </span>
                </div>
                <div class="bz-grid bz-grid-2 mb-2" style="gap: 10px;">
                  <div>
                    <label class="bz-label text-xs">Trade / Package Title</label>
                    <input class="bz-input" [(ngModel)]="li.title" placeholder="e.g., Substructure & Foundation" />
                  </div>
                  <div>
                    <label class="bz-label text-xs">LKR Amount</label>
                    <div class="flex-row" style="gap: 6px;">
                      @if (li.amountLkr === null) {
                        <div class="bz-input" style="flex: 1; display: flex; align-items: center; color: var(--bz-danger); font-weight: 700;">
                          Unpriced (null)
                        </div>
                      } @else {
                        <input type="number" class="bz-input" style="flex: 1;" [(ngModel)]="li.amountLkr" />
                      }
                      <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="toggleUnpriced(li)">
                        {{ li.amountLkr === null ? 'Set Price' : 'Unpriced' }}
                      </button>
                      <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" (click)="removeLine(idx)">
                        <app-bz-icon name="x" [size]="15" />
                      </button>
                    </div>
                  </div>
                </div>
                <div>
                  <label class="bz-label text-xs">Work Description &amp; Specification</label>
                  <input class="bz-input" [(ngModel)]="li.description" placeholder="Specify materials, standards, concrete grade, or pending fixture spec..." />
                </div>
              </div>
            }
          </div>

          <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm mb-4" (click)="addLine()">
            <app-bz-icon name="plus" [size]="14" /> Add BOQ Trade Line
          </button>

          <!-- Inclusions & Exclusions Specification -->
          <div class="bz-grid bz-grid-2 mb-4">
            <div class="bz-card-compact" style="background: #F8FAFC; border-top: 3px solid var(--bz-success);">
              <div class="text-xs font-bold mb-2" style="color: var(--bz-success);">INCLUDED IN THIS BID</div>
              <div style="display: grid; gap: 6px;" class="mb-2">
                @for (inc of inclusions(); track $index) {
                  <div class="bz-chip-row">
                    <span>&bull; {{ inc }}</span>
                    <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="padding: 2px 6px; min-height: auto;" (click)="removeInclusion($index)">
                      <app-bz-icon name="x" [size]="13" />
                    </button>
                  </div>
                }
              </div>
              <div class="flex-row" style="gap: 6px;">
                <input class="bz-input" style="flex: 1; min-height: 36px;" [(ngModel)]="newInclusionText" placeholder="Add inclusion (e.g., Cube test lab reports)" />
                <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="addInclusion()">Add</button>
              </div>
            </div>

            <div class="bz-card-compact" style="background: #F8FAFC; border-top: 3px solid var(--bz-danger);">
              <div class="text-xs font-bold mb-2" style="color: var(--bz-danger);">EXPLICIT EXCLUSIONS &amp; GAPS</div>
              <div style="display: grid; gap: 6px;" class="mb-2">
                @for (exc of exclusions(); track $index) {
                  <div class="bz-chip-row">
                    <span>&bull; {{ exc }}</span>
                    <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="padding: 2px 6px; min-height: auto;" (click)="removeExclusion($index)">
                      <app-bz-icon name="x" [size]="13" />
                    </button>
                  </div>
                }
              </div>
              <div class="flex-row" style="gap: 6px;">
                <input class="bz-input" style="flex: 1; min-height: 36px;" [(ngModel)]="newExclusionText" placeholder="Add exclusion (e.g., Solar PV panels)" />
                <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="addExclusion()">Add</button>
              </div>
            </div>
          </div>

          <!-- Quote Submission Actions -->
          <div class="bz-boq-actions mb-4">
            <button type="button" class="bz-btn bz-btn-secondary" (click)="saveQuote('Draft')">Save Draft</button>
            <div class="flex-row">
              @if (activeQuote()?.status === 'Submitted') {
                <button type="button" class="bz-btn bz-btn-primary" (click)="saveQuote('Revise')">
                  Submit Revision v{{ (activeQuote()?.version || 1) + 1 }}
                </button>
              } @else if (activeQuote()?.status !== 'Selected') {
                <button type="button" class="bz-btn bz-btn-primary" (click)="saveQuote('Submit')">Submit Quotation to Owner</button>
              }
            </div>
          </div>

          <!-- Version-Bound Clarifications Thread -->
          @if (activeQuote(); as q) {
            <div class="bz-thread-card">
              <div class="bz-thread-head">
                <div class="flex-row" style="gap: 8px;">
                  <app-bz-icon name="chat" [size]="16" />
                  <strong style="font-size: 13.5px; color: var(--bz-navy);">Version-Bound Clarifications Thread</strong>
                </div>
                <div class="flex-row" style="gap: 6px;">
                  <span class="bz-badge bz-badge--info">Scope v{{ q.scopeVersion }}</span>
                  <span class="bz-badge bz-badge--neutral">{{ q.clarifications.length }} msgs</span>
                </div>
              </div>

              <div class="bz-thread-feed">
                @for (c of q.clarifications; track c.id) {
                  <div class="bz-msg" [class.is-contractor]="c.senderRole !== 'Owner'">
                    <div class="flex-between mb-1" style="gap: 10px;">
                      <div class="flex-row" style="gap: 6px;">
                        <span class="bz-avatar-chip" [class.blue]="c.senderRole === 'Owner'" [class.orange]="c.senderRole !== 'Owner'" style="width: 22px; height: 22px; font-size: 9px;">
                          {{ c.senderRole === 'Owner' ? 'OW' : 'PM' }}
                        </span>
                        <strong class="text-xs" style="color: var(--bz-navy);">{{ c.senderName }}</strong>
                        <span class="text-xs text-muted">({{ c.senderRole }})</span>
                      </div>
                      <span class="text-xs text-muted">v{{ c.scopeVersion }} &middot; {{ formatTime(c.timestamp) }}</span>
                    </div>
                    <div class="text-sm" style="color: var(--bz-text); line-height: 1.5;">{{ c.message }}</div>
                  </div>
                } @empty {
                  <div class="text-xs text-muted" style="text-align: center; padding: 14px 0;">
                    No scope clarifications yet for Scope v{{ q.scopeVersion }}. Use the composer below to message the Project Owner.
                  </div>
                }
              </div>

              <div class="bz-thread-compose">
                <input
                  class="bz-input"
                  style="flex: 1; border: none; box-shadow: none; min-height: 38px; background: transparent;"
                  [(ngModel)]="clarificationText"
                  (keydown.enter)="sendClarification(q.id)"
                  placeholder="Send formal clarification response to Owner..."
                />
                <button
                  type="button"
                  class="bz-btn bz-btn-secondary bz-btn-sm"
                  style="color: #4338CA; border-color: #C7D2FE;"
                  (click)="draftClarificationFromVault(inv)"
                >
                  <app-bz-icon name="spark" [size]="13" /> AI Draft Query
                </button>
                <button
                  type="button"
                  class="bz-btn bz-btn-navy bz-btn-sm"
                  [disabled]="!clarificationText.trim()"
                  (click)="sendClarification(q.id)"
                >
                  Send Reply
                </button>
              </div>
            </div>
          }
        </div>
      }
    </div>

    @if (previewDoc()) {
      <app-document-preview-modal [title]="previewDoc()" [fileName]="previewDoc()" (close)="previewDoc.set('')" />
    }
  `,
  styles: [
    `
      .bz-inv-head { display: flex; align-items: center; gap: 11px; margin: 6px 0 10px; }
      .bz-inv-thumb { width: 58px; height: 50px; border-radius: 10px; object-fit: cover; flex-shrink: 0; border: 1px solid var(--bz-border); }
      .bz-inv-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 8px; border-top: 1px dashed var(--bz-border); }
      .bz-stepper {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px;
        padding: 10px; border-radius: 14px; background: #F8FAFC; border: 1px solid var(--bz-border);
      }
      .bz-step {
        display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-radius: 10px;
        font-size: 11.5px; font-weight: 700; color: var(--bz-text-muted); background: transparent;
      }
      .bz-step.is-done { background: var(--bz-success-soft); color: var(--bz-success); }
      .bz-step.is-current { background: var(--bz-navy); color: #fff; box-shadow: var(--bz-shadow-sm); }
      .bz-step-num {
        width: 20px; height: 20px; border-radius: 999px; flex-shrink: 0;
        display: inline-flex; align-items: center; justify-content: center;
        font-size: 10.5px; font-weight: 800; background: rgba(148, 163, 184, 0.22);
      }
      .bz-step.is-done .bz-step-num { background: var(--bz-success); color: #fff; }
      .bz-step.is-current .bz-step-num { background: var(--bz-orange); color: #fff; }
      .bz-section-panel {
        padding: 16px 18px; border-radius: 14px; background: #F8FAFC; border: 1px solid var(--bz-border);
      }
      .bz-panel-kicker { font-size: 14px; font-weight: 800; color: var(--bz-navy); letter-spacing: -0.01em; }
      .bz-micro-lbl {
        font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
        color: var(--bz-text-muted); margin-bottom: 2px;
      }
      .bz-addr-strip {
        display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 12px;
        padding: 8px 11px; border-radius: 9px; background: #fff; border: 1px solid var(--bz-border);
      }
      .bz-boq-head {
        display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
        padding-bottom: 12px; border-bottom: 1px solid var(--bz-border);
      }
      .bz-total-pill {
        display: flex; flex-direction: column; align-items: flex-end; padding: 7px 14px;
        border-radius: 12px; background: var(--bz-orange-soft); border: 1px solid var(--bz-orange-border);
      }
      .bz-total-pill span { font-size: 10px; font-weight: 700; text-transform: uppercase; color: var(--bz-orange-hover); }
      .bz-total-pill strong { font-size: 17px; color: var(--bz-navy); }
      .bz-schedule-bar {
        padding: 12px 14px; border-radius: 12px; background: #F8FAFC; border: 1px solid var(--bz-border);
      }
      .bz-boq-row {
        padding: 13px 15px; border-radius: 12px; background: #fff; border: 1px solid var(--bz-border);
        border-left: 3px solid var(--bz-orange); box-shadow: var(--bz-shadow-sm);
      }
      .bz-boq-row.is-unpriced { border-left-color: var(--bz-danger); background: #FFFDFD; }
      .bz-line-num { font-size: 11px; font-weight: 800; color: var(--bz-navy); letter-spacing: 0.04em; }
      .bz-boq-actions {
        display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
        padding: 12px 16px; border-radius: 12px; background: #F8FAFC; border: 1px solid var(--bz-border);
      }
      .bz-chip-row {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 7px 10px; border-radius: 9px; background: #fff; border: 1px solid var(--bz-border);
        font-size: 12px; color: var(--bz-navy);
      }
      .bz-thread-card {
        border: 1px solid var(--bz-border); border-radius: 14px; overflow: hidden; background: #fff;
      }
      .bz-thread-head {
        display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
        padding: 12px 16px; background: #F8FAFC; border-bottom: 1px solid var(--bz-border);
      }
      .bz-thread-feed {
        display: flex; flex-direction: column; gap: 10px; padding: 14px 16px;
        background: #F8FAFC; max-height: 290px; overflow-y: auto;
      }
      .bz-msg {
        align-self: flex-start; max-width: 86%; padding: 10px 13px; border-radius: 12px;
        background: #fff; border: 1px solid var(--bz-border); border-left: 3px solid var(--bz-blue);
        box-shadow: var(--bz-shadow-sm);
      }
      .bz-msg.is-contractor {
        align-self: flex-end; background: #FFF9F2; border-color: var(--bz-orange-border);
        border-left: 1px solid var(--bz-orange-border); border-right: 3px solid var(--bz-orange);
      }
      .bz-thread-compose {
        display: flex; align-items: center; gap: 8px; padding: 8px 12px;
        background: #fff; border-top: 1px solid var(--bz-border);
      }
      .bz-ai-panel {
        background: linear-gradient(135deg, #EEF2FF 0%, #F8FAFC 100%);
        border: 1px solid #C7D2FE;
        border-radius: var(--bz-radius);
        padding: 14px 16px;
      }
      .bz-ai-breakdown {
        background: #fff;
        border: 1px solid #E0E7FF;
        border-radius: 10px;
        padding: 10px 12px;
      }
      .bz-ai-stat {
        background: #F8FAFF;
        border: 1px solid #E0E7FF;
        border-radius: 8px;
        padding: 8px 10px;
      }
      @media (max-width: 780px) { .bz-stepper { grid-template-columns: 1fr 1fr; } }
    `,
  ],
})
export class TendersQuotationsComponent {
  readonly store = inject(BuildZyncStoreService);
  readonly ops = inject(MockOperationsService);
  readonly ai = inject(CompanyAiService);

  readonly formatDt = formatDateShort;
  readonly formatTime = formatDateTime;
  readonly formatMoney = formatLkr;
  readonly formatCompact = formatLkrCompact;

  readonly filterType = signal<'ALL' | 'TENDER' | 'DIRECT'>('ALL');
  readonly selectedInvId = signal<string>('inv_apex_lakeside');
  readonly previewDoc = signal('');
  readonly quoteError = signal('');
  readonly decliningInv = signal(false);
  readonly returningAgreement = signal(false);
  readonly lastAiDraft = signal<GeneratedCompanyQuoteDraft | null>(null);

  aiBidStrategy: BidStrategyMode = 'StandardVault';
  aiFlagUnpriced = true;

  quoteDurationMonths = 8;
  quoteStart = '2026-12-15';
  quoteEndDate = '2027-08-15';
  quoteValidity = '2026-12-30';
  clarificationText = '';
  declineReasonText = '';
  agreementReturnReason = '';
  newInclusionText = '';
  newExclusionText = '';

  readonly draftLines = signal<QuotationLineItem[]>([]);
  readonly companyVault = computed(() =>
    this.ai.getProfileForOrg(this.store.currentOrganisation()?.id || 'org_apex'),
  );
  readonly inclusions = signal<string[]>([
    'CIDA CS-1 Qualified Site Supervision',
    'All Structural Cube Testing & Steel Tensile Certificates',
  ]);
  readonly exclusions = signal<string[]>([
    'Municipal Building Permit Fees & Statutory Utility Deposits',
    'Loose Furniture & Solar PV Panels',
  ]);

  readonly invitations = computed(() =>
    this.store
      .state()
      .tenderInvitations.filter((t) => t.contractorOrgId === this.store.currentOrganisation()?.id),
  );

  readonly filteredInvitations = computed(() => {
    const f = this.filterType();
    return this.invitations().filter((t) => {
      if (f === 'TENDER') return !t.isDirectRequest;
      if (f === 'DIRECT') return t.isDirectRequest;
      return true;
    });
  });

  readonly activeInv = computed(
    () => this.invitations().find((t) => t.id === this.selectedInvId()) ?? this.filteredInvitations()[0] ?? null,
  );

  readonly activeProject = computed(() => {
    const inv = this.activeInv();
    return inv ? this.store.state().projects.find((p) => p.id === inv.projectId) ?? null : null;
  });

  projectCoverUrl(projectId: string): string {
    return (
      this.store.state().projects.find((p) => p.id === projectId)?.coverImageUrl ||
      '/projects/coastal_villa.jpg'
    );
  }

  readonly sharedAttachments = computed(() =>
    (this.activeProject()?.attachments ?? []).filter((att) => att.isSharedWithContractors),
  );

  readonly activeQuote = computed(() => {
    const inv = this.activeInv();
    if (!inv) return null;
    return (
      this.store
        .state()
        .quotations.find((q) => q.invitationId === inv.id && q.status !== 'Superseded') ?? null
    );
  });

  readonly activeAgreement = computed(() => {
    const inv = this.activeInv();
    if (!inv) return null;
    return this.store.state().agreements.find((a) => a.projectId === inv.projectId) ?? null;
  });

  readonly lifecycleStage = computed(() => {
    const ag = this.activeAgreement();
    if (ag?.isActivated) return 4;
    if (ag || this.activeProject()?.status === 'AgreementPending') return 3;
    const q = this.activeQuote();
    if (q || this.activeInv()?.status === 'Accepted') return 2;
    return 1;
  });

  readonly computedQuoteTotal = computed(() =>
    this.draftLines().reduce((s, li) => (li.amountLkr !== null ? s + Number(li.amountLkr) : s), 0),
  );

  constructor() {
    effect(() => {
      const q = this.activeQuote();
      if (q) {
        this.quoteDurationMonths = q.durationMonths;
        this.quoteStart = q.proposedStartDate;
        this.quoteEndDate = q.proposedEndDate;
        this.quoteValidity = q.validityDate;
        this.draftLines.set(q.lineItems.map((l) => ({ ...l })));
        this.inclusions.set([...q.inclusions]);
        this.exclusions.set([...q.exclusions]);
      } else {
        this.quoteDurationMonths = 8;
        this.quoteStart = this.activeProject()?.requestedStartDate || '2026-12-15';
        this.syncEndDateFromDuration();
        this.draftLines.set([
          { id: `ql_${Date.now()}_1`, title: 'Substructure & Foundation Works', description: 'Earthworks, anti-termite treatment & reinforced concrete footings', amountLkr: 3800000 },
          { id: `ql_${Date.now()}_2`, title: 'Superstructure & Masonry Frame', description: 'Grade 25 concrete columns, beams, slab & masonry', amountLkr: 6400000 },
          { id: `ql_${Date.now()}_3`, title: 'Specialized MEP / Unconfirmed Fixture Spec', description: 'Marked Unpriced until final Owner fixture schedule', amountLkr: null },
        ]);
        this.inclusions.set([
          'CIDA CS-1 Qualified Site Supervision',
          'All Structural Testing & Cube Strength Reports',
        ]);
        this.exclusions.set([
          'Municipal Approvals & Statutory Utility Meters',
        ]);
      }
    });
  }

  selectInvitation(id: string): void {
    this.selectedInvId.set(id);
    this.quoteError.set('');
    this.decliningInv.set(false);
    this.returningAgreement.set(false);
    this.lastAiDraft.set(null);
  }

  syncEndDateFromDuration(): void {
    const start = new Date(this.quoteStart);
    if (!Number.isNaN(start.getTime())) {
      const d = new Date(start);
      d.setMonth(d.getMonth() + Math.max(1, Number(this.quoteDurationMonths) || 6));
      this.quoteEndDate = d.toISOString().slice(0, 10);
    }
  }

  toggleUnpriced(li: QuotationLineItem): void {
    li.amountLkr = li.amountLkr === null ? 500000 : null;
    this.draftLines.set([...this.draftLines()]);
  }

  addLine(): void {
    this.draftLines.update((list) => [
      ...list,
      { id: `ql_${Date.now()}`, title: 'New BOQ Trade Line', description: 'Specify material grade and scope', amountLkr: 350000 },
    ]);
  }

  removeLine(index: number): void {
    this.draftLines.update((list) => list.filter((_, i) => i !== index));
  }

  addInclusion(): void {
    if (!this.newInclusionText.trim()) return;
    this.inclusions.update((list) => [...list, this.newInclusionText.trim()]);
    this.newInclusionText = '';
  }

  removeInclusion(idx: number): void {
    this.inclusions.update((list) => list.filter((_, i) => i !== idx));
  }

  addExclusion(): void {
    if (!this.newExclusionText.trim()) return;
    this.exclusions.update((list) => [...list, this.newExclusionText.trim()]);
    this.newExclusionText = '';
  }

  removeExclusion(idx: number): void {
    this.exclusions.update((list) => list.filter((_, i) => i !== idx));
  }

  submitDecline(invitationId: string): void {
    const res = this.ops.respondToTenderInvitation(
      invitationId,
      'Decline',
      this.declineReasonText || 'Current site capacity allocated.',
    );
    if (res.ok) {
      this.decliningInv.set(false);
      this.declineReasonText = '';
    }
  }

  confirmAgreement(agreementId: string): void {
    this.ops.confirmAgreementAsContractor(agreementId, true);
  }

  returnAgreement(agreementId: string): void {
    const res = this.ops.confirmAgreementAsContractor(agreementId, false, this.agreementReturnReason);
    if (res.ok) {
      this.returningAgreement.set(false);
      this.agreementReturnReason = '';
    }
  }

  saveQuote(mode: 'Draft' | 'Submit' | 'Revise'): void {
    const inv = this.activeInv();
    if (!inv) return;
    this.quoteError.set('');
    const res = this.ops.saveOrSubmitQuotation({
      quotationId: this.activeQuote()?.id,
      projectId: inv.projectId,
      invitationId: inv.id,
      durationMonths: this.quoteDurationMonths,
      proposedStartDate: this.quoteStart,
      proposedEndDate: this.quoteEndDate,
      validityDate: this.quoteValidity,
      lineItems: this.draftLines(),
      inclusions: this.inclusions(),
      exclusions: this.exclusions(),
      mode,
    });
    if (!res.ok) this.quoteError.set(res.error || 'Unable to save quote.');
  }

  generateAiCompanyDraft(inv: TenderInvitation): void {
    const org = this.store.currentOrganisation();
    if (!org) return;
    const draft = this.ai.generatePersonalizedBoqDraft({
      orgId: org.id,
      companyName: org.tradingName,
      invitation: inv,
      project: this.activeProject(),
      bidStrategy: this.aiBidStrategy,
      flagAmbiguousAsUnpriced: this.aiFlagUnpriced,
    });
    this.draftLines.set(draft.lineItems.map((li) => ({ ...li })));
    this.quoteDurationMonths = draft.recommendedMonths;
    this.syncEndDateFromDuration();
    this.inclusions.set([...draft.inclusions]);
    this.exclusions.set([...draft.exclusions]);
    this.lastAiDraft.set(draft);
    this.store.showToast(
      'info',
      'Company AI BOQ Draft Loaded',
      `${org.tradingName} priced ${draft.lineItems.length} BOQ lines using your private vault (${this.formatCompact(draft.recommendedTotalLkr)}).`,
    );
  }

  draftClarificationFromVault(inv: TenderInvitation): void {
    const org = this.store.currentOrganisation();
    if (!org) return;
    const draft = this.ai.generatePersonalizedBoqDraft({
      orgId: org.id,
      companyName: org.tradingName,
      invitation: inv,
      project: this.activeProject(),
      bidStrategy: this.aiBidStrategy,
      flagAmbiguousAsUnpriced: this.aiFlagUnpriced,
    });
    this.clarificationText = draft.suggestedClarificationQuestion;
  }

  sendClarification(quoteId: string): void {
    const pm = this.store.currentUser();
    if (!pm || !this.clarificationText.trim()) return;
    this.ops.postQuotationClarification(quoteId, 'ContractorPM', pm.fullName, this.clarificationText);
    this.clarificationText = '';
  }
}
