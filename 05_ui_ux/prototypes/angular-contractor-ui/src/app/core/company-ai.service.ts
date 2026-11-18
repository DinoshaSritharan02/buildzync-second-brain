import { Injectable, inject } from '@angular/core';
import { BuildZyncStoreService } from '../data/buildzync-store.service';
import {
  CompanyAiDocType,
  CompanyAiDocument,
  CompanyAiProfile,
  Project,
  QuotationLineItem,
  TenderInvitation,
} from '../data/models';
import { formatLkrCompact } from './formatters';
import { OpResult } from '../mock-api/mock-operations.service';

export type BidStrategyMode = 'Conservative' | 'StandardVault' | 'CompetitiveWin';

export interface GeneratedCompanyQuoteDraft {
  orgId: string;
  companyName: string;
  bidStrategy: BidStrategyMode;
  estimatedSqFt: number;
  directCostLkr: number;
  overheadAmountLkr: number;
  profitMarginAmountLkr: number;
  recommendedTotalLkr: number;
  effectiveMarginPct: number;
  recommendedMonths: number;
  lineItems: QuotationLineItem[];
  inclusions: string[];
  exclusions: string[];
  companyDnaSummary: string;
  budgetComparisonNote: string | null;
  suggestedClarificationQuestion: string;
}

@Injectable({ providedIn: 'root' })
export class CompanyAiService {
  private readonly store = inject(BuildZyncStoreService);

  /** Strictly retrieves ONLY the given contractor organisation's private AI Vault. */
  getProfileForOrg(orgId: string): CompanyAiProfile {
    const existing = this.store.state().companyAiProfiles.find((p) => p.orgId === orgId);
    if (existing) return existing;
    return {
      orgId,
      isConfigured: false,
      pricingStyle: 'Balanced',
      baseRatePerSqFtLkr: 7200,
      targetProfitMarginPct: 12,
      overheadPct: 8,
      masonDailyRateLkr: 4400,
      helperDailyRateLkr: 2950,
      preferredFinishBrands: 'Tokyo Super Cement, Lanwa Steel, Lanka Tiles',
      warrantyMonths: 12,
      standardInclusions: ['CIDA Qualified Site Supervision', 'Cube Testing Certificates'],
      standardExclusions: ['Municipal Approvals & Statutory Deposits'],
      costNotes: '',
      documents: [],
      lastTrainedAt: new Date().toISOString(),
    };
  }

  saveCompanyAiProfile(profile: CompanyAiProfile): OpResult<CompanyAiProfile> {
    const user = this.store.currentUser();
    if (!user || user.accountCategory !== 'ContractorPM' || user.organisationId !== profile.orgId) {
      return { ok: false, error: 'Only an authorised Contractor PM of this firm can modify its AI Vault.' };
    }

    const updated: CompanyAiProfile = {
      ...profile,
      isConfigured: true,
      baseRatePerSqFtLkr: Math.max(2500, Number(profile.baseRatePerSqFtLkr) || 7200),
      targetProfitMarginPct: Math.min(45, Math.max(3, Number(profile.targetProfitMarginPct) || 12)),
      overheadPct: Math.min(25, Math.max(2, Number(profile.overheadPct) || 8)),
      masonDailyRateLkr: Math.max(2000, Number(profile.masonDailyRateLkr) || 4400),
      helperDailyRateLkr: Math.max(1500, Number(profile.helperDailyRateLkr) || 2950),
      warrantyMonths: Math.min(60, Math.max(3, Number(profile.warrantyMonths) || 12)),
      lastTrainedAt: new Date().toISOString(),
    };

    this.store.mutate(
      (d) => {
        const idx = d.companyAiProfiles.findIndex((p) => p.orgId === updated.orgId);
        if (idx >= 0) {
          d.companyAiProfiles[idx] = updated;
        } else {
          d.companyAiProfiles = [...d.companyAiProfiles, updated];
        }
        return d;
      },
      {
        actionType: 'COMPANY_AI_VAULT_UPDATED',
        targetEntity: 'CompanyAiProfile',
        targetRecordId: updated.orgId,
        details: `${user.fullName} updated Company AI Vault (LKR ${updated.baseRatePerSqFtLkr}/sq.ft · ${updated.targetProfitMarginPct}% margin).`,
      },
    );
    this.store.showToast('success', 'Company AI Vault Saved', 'Future tender BOQ drafts will price strictly from your firm rate card & documents.');
    return { ok: true, data: updated };
  }

  uploadTrainingDocument(input: {
    orgId: string;
    title: string;
    docType: CompanyAiDocType;
    fileName: string;
    sizeLabel: string;
    customNotes?: string;
  }): OpResult<CompanyAiDocument> {
    const user = this.store.currentUser();
    if (!user || user.accountCategory !== 'ContractorPM' || user.organisationId !== input.orgId) {
      return { ok: false, error: 'Only Contractor PM can upload firm training documents.' };
    }

    const summaryByType: Record<CompanyAiDocType, string> = {
      PastBOQ: 'Indexed historical unit rates, preliminaries %, and waste allowance benchmarks from past tender.',
      SupplierRateCard: 'Extracted preferred supplier trade discounts, bulk steel/cement pricing & delivery terms.',
      LabourCostSheet: 'Captured masonry/carpentry gang productivity norms & daily overtime multipliers.',
      StandardTerms: 'Loaded standard defect liability terms, exclusions checklist & payment schedule clauses.',
    };

    const newDoc: CompanyAiDocument = {
      id: `aidoc_${Date.now()}`,
      orgId: input.orgId,
      title: input.title.trim() || input.fileName,
      docType: input.docType,
      fileName: input.fileName,
      sizeLabel: input.sizeLabel || '1.2 MB',
      uploadedAt: new Date().toISOString(),
      parsedSummary: input.customNotes?.trim() ? input.customNotes.trim() : summaryByType[input.docType],
      isIndexed: true,
    };

    const current = this.getProfileForOrg(input.orgId);
    const updatedProfile: CompanyAiProfile = {
      ...current,
      isConfigured: true,
      documents: [newDoc, ...current.documents],
      lastTrainedAt: new Date().toISOString(),
    };

    this.store.mutate(
      (d) => {
        const idx = d.companyAiProfiles.findIndex((p) => p.orgId === input.orgId);
        if (idx >= 0) {
          d.companyAiProfiles[idx] = updatedProfile;
        } else {
          d.companyAiProfiles = [...d.companyAiProfiles, updatedProfile];
        }
        return d;
      },
      {
        actionType: 'COMPANY_AI_DOC_INDEXED',
        targetEntity: 'CompanyAiDocument',
        targetRecordId: newDoc.id,
        details: `Indexed "${newDoc.fileName}" into ${input.orgId} private AI Vault.`,
      },
    );
    this.store.showToast('success', 'Document Indexed in AI Vault', `${newDoc.fileName} is now active for your firm's BOQ drafts.`);
    return { ok: true, data: newDoc };
  }

  removeTrainingDocument(orgId: string, docId: string): OpResult<void> {
    const user = this.store.currentUser();
    if (!user || user.accountCategory !== 'ContractorPM' || user.organisationId !== orgId) {
      return { ok: false, error: 'Unauthorized.' };
    }
    this.store.mutate(
      (d) => {
        d.companyAiProfiles = d.companyAiProfiles.map((p) =>
          p.orgId === orgId
            ? {
                ...p,
                documents: p.documents.filter((doc) => doc.id !== docId),
                lastTrainedAt: new Date().toISOString(),
              }
            : p,
        );
        return d;
      },
      {
        actionType: 'COMPANY_AI_DOC_REMOVED',
        targetEntity: 'CompanyAiDocument',
        targetRecordId: docId,
        details: `Removed document ${docId} from ${orgId} private AI Vault.`,
      },
    );
    return { ok: true };
  }

  /**
   * Generates a company-unique BOQ quotation draft combining:
   * (1) Owner's incoming Tender brief / size / district
   * (2) Strictly this company's private AI Vault (rate card, margin, brands, indexed BOQs)
   */
  generatePersonalizedBoqDraft(input: {
    orgId: string;
    companyName: string;
    invitation: TenderInvitation;
    project: Project | null;
    bidStrategy: BidStrategyMode;
    flagAmbiguousAsUnpriced: boolean;
  }): GeneratedCompanyQuoteDraft {
    const vault = this.getProfileForOrg(input.orgId);
    const org = this.store.state().organisations.find((o) => o.id === input.orgId);
    const proj = input.project;

    const sizeText = proj?.sizeDescription || '2,600 sq.ft';
    const sqFtMatch = sizeText.match(/([\d,]+)\s*(sq\.?\s*ft|sqft|sf)/i);
    let sqFt = 2600;
    if (sqFtMatch) {
      sqFt = Math.min(20000, Math.max(500, Number(sqFtMatch[1].replace(/,/g, '')) || 2600));
    } else if ((proj?.category || '').toLowerCase().includes('renovat')) {
      sqFt = 1450;
    }

    const district = proj?.district || input.invitation.projectDistrict || 'Colombo';
    const scopeText = (proj?.scopeSummary || '').toLowerCase();
    const isHomeTurf = (org?.serviceDistricts || []).some((d) =>
      district.toLowerCase().includes(d.toLowerCase()),
    );

    // Strategy multiplier adjusts profit margin ONLY (keeping firm's unique base costs intact)
    const marginDelta =
      input.bidStrategy === 'CompetitiveWin' ? -3 : input.bidStrategy === 'Conservative' ? 3 : 0;
    const effectiveMarginPct = Math.max(4, vault.targetProfitMarginPct + marginDelta);

    // Category & site adjustment derived from firm's own base rate
    let categoryFactor = 1.0;
    if ((proj?.category || '').toLowerCase().includes('renovat')) categoryFactor = 0.68;
    if ((proj?.category || '').toLowerCase().includes('eco') || scopeText.includes('slope')) {
      categoryFactor = isHomeTurf ? 1.02 : 1.11; // e.g., Ceylon Habitat Kandy advantage vs Colombo mobilization
    }
    if (!isHomeTurf) categoryFactor += 0.04;

    const roundTo25k = (n: number) => Math.max(100000, Math.round(n / 25000) * 25000);

    // Compute Total Target Price from Firm's Base Rate -> Back-solve Direct Cost + Overhead + Margin cleanly
    const rawRate = vault.baseRatePerSqFtLkr * categoryFactor;
    const baseScaleTotal = sqFt * rawRate;
    const markupMultiplier =
      (1 + (vault.overheadPct + effectiveMarginPct) / 100) /
      (1 + (vault.overheadPct + vault.targetProfitMarginPct) / 100);
    const quotedGrandEstimate = roundTo25k(baseScaleTotal * markupMultiplier);

    const directShare = 1 / (1 + (vault.overheadPct + effectiveMarginPct) / 100);
    const directCostLkr = Math.round(quotedGrandEstimate * directShare);
    const overheadAmountLkr = Math.round(directCostLkr * (vault.overheadPct / 100));
    const profitMarginAmountLkr = Math.max(0, quotedGrandEstimate - directCostLkr - overheadAmountLkr);

    // Distinct trade breakdown shaped by this company's pricing DNA & brands
    const nowTag = Date.now();
    const isRenovation = (proj?.category || '').toLowerCase().includes('renovat');
    const subPct = isRenovation ? 0.16 : 0.24;
    const superPct = isRenovation ? 0.28 : 0.36;
    const roofPct = isRenovation ? 0.18 : 0.15;
    const finishPct = isRenovation ? 0.26 : 0.16;
    const mepPct = 1 - (subPct + superPct + roofPct + finishPct);

    const primaryBrands = vault.preferredFinishBrands || 'Standard SLS Specs';
    const docHint = vault.documents.length > 0 ? `Calibrated from ${vault.documents[0].title}` : 'Calibrated from Firm Rate Card';

    const lineItems: QuotationLineItem[] = [
      {
        id: `ql_${nowTag}_1`,
        title: isRenovation ? 'Demolition, Preparation & Structural Repairs' : 'Preliminaries, Site Mobilization & Substructure',
        description: `${isHomeTurf ? 'Zero outstation mobilization fee (local crew).' : 'Includes outstation crew & equipment mobilization.'} Mason rate LKR ${vault.masonDailyRateLkr}/day · ${docHint}.`,
        amountLkr: roundTo25k(quotedGrandEstimate * subPct),
      },
      {
        id: `ql_${nowTag}_2`,
        title: isRenovation ? 'Masonry Modifications, Slab & Waterproofing' : 'Superstructure Concrete Frame & Brick Masonry',
        description: `Reinforced Grade 25 concrete & masonry per ${org?.tradingName || input.companyName} QA norms.${vault.costNotes ? ' ' + vault.costNotes : ''}`,
        amountLkr: roundTo25k(quotedGrandEstimate * superPct),
      },
      {
        id: `ql_${nowTag}_3`,
        title: 'Roofing Structure, Ceiling & Drainage Works',
        description: `Complete insulated roof assembly, rainwater gutters & weatherproofing (${vault.warrantyMonths}-month warranty coverage).`,
        amountLkr: roundTo25k(quotedGrandEstimate * roofPct),
      },
      {
        id: `ql_${nowTag}_4`,
        title: 'Architectural Finishes, Tiling & Painting',
        description: `Specified using company standard brands: ${primaryBrands}.`,
        amountLkr: roundTo25k(quotedGrandEstimate * finishPct),
      },
      {
        id: `ql_${nowTag}_5`,
        title: input.flagAmbiguousAsUnpriced
          ? 'Specialized MEP / Client-Selected Light & Sanitary Fixtures'
          : 'Complete MEP First & Second Fix Installation',
        description: input.flagAmbiguousAsUnpriced
          ? 'Marked Unpriced until Owner confirms exact sanitaryware / light fixture allowance on clarification chat.'
          : `Concealed SLS copper wiring, DB board & pressure-tested plumbing lines.`,
        amountLkr: input.flagAmbiguousAsUnpriced ? null : roundTo25k(quotedGrandEstimate * mepPct),
      },
    ];

    const recommendedTotalLkr = lineItems.reduce(
      (sum, li) => (li.amountLkr !== null ? sum + li.amountLkr : sum),
      0,
    );

    const activeProjectsCount = this.store
      .state()
      .projects.filter((p) => p.awardedOrgId === input.orgId && p.status === 'Active').length;
    let ownerTargetMonths = 0;
    if (proj?.requestedStartDate && proj?.targetCompletionDate) {
      const s = new Date(proj.requestedStartDate).getTime();
      const e = new Date(proj.targetCompletionDate).getTime();
      if (!Number.isNaN(s) && !Number.isNaN(e) && e > s) {
        ownerTargetMonths = Math.max(3, Math.round((e - s) / (1000 * 60 * 60 * 24 * 30.4)));
      }
    }
    const baseMonths = Math.max(4, Math.min(24, Math.round(sqFt / (isRenovation ? 340 : 250))));
    const recommendedMonths = Math.max(
      ownerTargetMonths > 0 ? Math.round((ownerTargetMonths + baseMonths) / 2) : baseMonths,
      baseMonths + (activeProjectsCount >= 3 ? 1 : 0),
    );

    let budgetComparisonNote: string | null = null;
    if (proj?.isBudgetDisclosed && proj.ownerBudgetLkr > 0) {
      const diffPct = Math.round(((recommendedTotalLkr - proj.ownerBudgetLkr) / proj.ownerBudgetLkr) * 100);
      if (diffPct > 8) {
        budgetComparisonNote = `Your firm draft (${formatLkrCompact(recommendedTotalLkr)}) sits ${diffPct}% above Owner target (${formatLkrCompact(proj.ownerBudgetLkr)}). Consider switching to Competitive Win (-3% margin) or proposing value-engineered brands.`;
      } else if (diffPct < -8) {
        budgetComparisonNote = `Your firm draft sits ${Math.abs(diffPct)}% below Owner target — strong margin room with your ${vault.pricingStyle} cost base.`;
      } else {
        budgetComparisonNote = `Aligned within ${Math.abs(diffPct)}% of Owner disclosed target (${formatLkrCompact(proj.ownerBudgetLkr)}).`;
      }
    }

    const companyDnaSummary =
      `${org?.tradingName || input.companyName} Vault: LKR ${vault.baseRatePerSqFtLkr.toLocaleString()}/sq.ft base · ` +
      `${effectiveMarginPct}% target margin · ${vault.overheadPct}% overhead · ` +
      `${vault.documents.length} private doc(s) indexed`;

    const suggestedClarificationQuestion = input.flagAmbiguousAsUnpriced
      ? `We have priced civil & structural works per ${org?.tradingName || input.companyName} standards. Could you confirm your preferred brand allowance for sanitaryware & light fittings so we can lock the MEP item?`
      : `Could you share any soil bearing test report or topographic levels for ${district} so we can finalize foundation assumptions in Quote v1?`;

    return {
      orgId: input.orgId,
      companyName: org?.tradingName || input.companyName,
      bidStrategy: input.bidStrategy,
      estimatedSqFt: sqFt,
      directCostLkr,
      overheadAmountLkr,
      profitMarginAmountLkr,
      recommendedTotalLkr,
      effectiveMarginPct,
      recommendedMonths,
      lineItems,
      inclusions: [...vault.standardInclusions],
      exclusions: [...vault.standardExclusions],
      companyDnaSummary,
      budgetComparisonNote,
      suggestedClarificationQuestion,
    };
  }
}
