import { Injectable, inject } from '@angular/core';
import { BuildZyncStoreService } from '../data/buildzync-store.service';
import {
  BusinessVerificationState,
  ContractorExpense,
  DocumentRevisionItem,
  ExternalPaymentRecord,
  ExternalPurchaseOrder,
  ExternalVendorQuote,
  MaterialReceipt,
  MaterialRequest,
  MilestoneClaim,
  NotificationTemplate,
  OwnerDecisionItem,
  PlatformAnnouncement,
  PolicyHelpDoc,
  Project,
  ProjectDocument,
  QualityInspection,
  ServiceCategory,
  SiteIssue,
  TenderInvitation,
  VariationRequest,
} from '../data/models';
import { OpResult } from './mock-operations.service';

@Injectable({ providedIn: 'root' })
export class MockCommercialGovernanceService {
  private readonly store = inject(BuildZyncStoreService);

  /* ========================================================================
     1. MATERIALS, MANUAL VENDOR PURCHASING & SITE RECEIPTS (QA-04 / AT-05)
     ======================================================================== */

  createMaterialRequest(input: {
    projectId: string;
    taskId: string;
    materialName: string;
    specification: string;
    unit: string;
    requestedQty: number;
    needByDate: string;
    requiresOwnerSelection?: boolean;
    selectionCategory?: string;
  }): OpResult<MaterialRequest> {
    const user = this.store.currentUser();
    const task = this.store.state().tasks.find((t) => t.id === input.taskId);
    if (!user) return { ok: false, error: 'Authentication required.' };
    if (!input.materialName.trim() || input.requestedQty <= 0) {
      return { ok: false, error: 'Material name and positive quantity are required.' };
    }

    const req: MaterialRequest = {
      id: `mreq_${Date.now()}`,
      projectId: input.projectId,
      taskId: input.taskId,
      taskTitle: task?.title ?? 'Site Requirement',
      materialName: input.materialName.trim(),
      specification: input.specification.trim() || 'Standard Sri Lankan Grade',
      unit: input.unit.trim() || 'Units',
      requestedQty: Number(input.requestedQty),
      needByDate: input.needByDate || new Date().toISOString().slice(0, 10),
      requestedByUserId: user.id,
      requestedByName: user.fullName,
      status: 'PendingPM',
      createdAt: new Date().toISOString(),
      requiresOwnerSelection: !!input.requiresOwnerSelection,
      selectionCategory: input.selectionCategory || (input.requiresOwnerSelection ? 'Finishes' : undefined),
      selectionStatus: input.requiresOwnerSelection ? 'PendingCuration' : 'NotRequired',
      linkedDecisionId: null,
      selectedOptionName: null,
    };

    this.store.mutate(
      (d) => {
        d.materialRequests = [req, ...d.materialRequests];
        return d;
      },
      {
        actionType: 'MATERIAL_REQUEST_CREATED',
        targetEntity: 'MaterialRequest',
        targetRecordId: req.id,
        details: `${user.fullName} requested ${req.requestedQty} ${req.unit} of ${req.materialName}${req.requiresOwnerSelection ? ' (Requires Client Finish Selection)' : ''}.`,
      },
    );
    return { ok: true, data: req };
  }

  publishOwnerMaterialDecision(input: {
    projectId: string;
    materialRequestId?: string;
    title: string;
    category: string;
    dueDate: string;
    options: {
      name: string;
      specification: string;
      costImpactLkr: number;
      timeImpactDays: number;
      imageUrl?: string;
    }[];
  }): OpResult<OwnerDecisionItem> {
    const user = this.store.currentUser();
    if (this.store.currentRole() !== 'ContractorPM') {
      return { ok: false, error: 'Only Contractor PM can curate and publish material finish decisions to Project Owner.' };
    }
    if (!input.title.trim() || input.options.length < 2) {
      return { ok: false, error: 'Title and at least 2 specification options are required for Owner Selection.' };
    }

    const decId = `dec_${Date.now()}`;
    const decision: OwnerDecisionItem = {
      id: decId,
      projectId: input.projectId,
      linkedMaterialRequestId: input.materialRequestId || null,
      title: input.title.trim(),
      category: input.category.trim() || 'Finishes',
      dueDate: input.dueDate || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      version: 1,
      isDecided: false,
      decisionResult: 'Pending',
      selectedOptionId: null,
      selectedOptionName: null,
      options: input.options.map((opt, i) => ({
        id: `opt_${Date.now()}_${i + 1}`,
        name: opt.name.trim(),
        specification: opt.specification.trim(),
        costImpactLkr: Number(opt.costImpactLkr) || 0,
        timeImpactDays: Number(opt.timeImpactDays) || 0,
        imageUrl: opt.imageUrl || (i === 0 ? '/assets/images/site_photo_1.jpg' : '/assets/images/site_photo_2.jpg'),
      })),
    };

    this.store.mutate(
      (d) => {
        d.ownerDecisions = [decision, ...d.ownerDecisions];
        if (input.materialRequestId) {
          d.materialRequests = d.materialRequests.map((r) =>
            r.id === input.materialRequestId
              ? { ...r, linkedDecisionId: decId, selectionStatus: 'PublishedToOwner' }
              : r,
          );
        }
        return d;
      },
      {
        actionType: 'OWNER_FINISH_DECISION_PUBLISHED',
        targetEntity: 'OwnerDecisionItem',
        targetRecordId: decId,
        details: `Contractor PM published material options for "${decision.title}" to Project Owner mobile app.`,
      },
    );

    this.store.pushNotification({
      recipientUserId: 'OWNERS',
      title: `Action Required: Material Selection for ${decision.category}`,
      message: `Contractor submitted ${decision.options.length} options for "${decision.title}". Due: ${decision.dueDate}.`,
      category: 'Approvals',
      targetRoute: '/approvals/decisions',
    });

    this.store.showToast('success', 'Published to Project Owner', `Material options for "${decision.title}" sent to Owner Mobile App.`);
    return { ok: true, data: decision };
  }

  recordOwnerMaterialChoice(decisionId: string, optionId: string): OpResult {
    const decision = this.store.state().ownerDecisions.find((d) => d.id === decisionId);
    if (!decision) return { ok: false, error: 'Decision item not found.' };
    const chosenOption = decision.options.find((o) => o.id === optionId);
    if (!chosenOption) return { ok: false, error: 'Option not found.' };

    this.store.mutate(
      (d) => {
        d.ownerDecisions = d.ownerDecisions.map((item) =>
          item.id === decisionId
            ? {
                ...item,
                isDecided: true,
                decisionResult: 'Approved',
                selectedOptionId: optionId,
                selectedOptionName: chosenOption.name,
              }
            : item,
        );
        if (decision.linkedMaterialRequestId) {
          d.materialRequests = d.materialRequests.map((r) =>
            r.id === decision.linkedMaterialRequestId
              ? {
                  ...r,
                  selectionStatus: 'OwnerSelected',
                  selectedOptionName: chosenOption.name,
                  specification: `${chosenOption.name} (${chosenOption.specification})`,
                }
              : r,
          );
        }
        return d;
      },
      {
        actionType: 'OWNER_MATERIAL_CHOICE_CONFIRMED',
        targetEntity: 'OwnerDecisionItem',
        targetRecordId: decisionId,
        details: `Project Owner confirmed selection: "${chosenOption.name}" for ${decision.title}.`,
      },
    );

    this.store.pushNotification({
      recipientUserId: 'CONTRACTORS',
      title: `Owner Selection Confirmed: ${decision.title}`,
      message: `Owner chose "${chosenOption.name}". Ready for vendor purchase order generation.`,
      category: 'Approvals',
      targetRoute: `/contractor/projects/${decision.projectId}?tab=materials`,
    });

    this.store.showToast('success', 'Selection Confirmed', `Owner selected: ${chosenOption.name}`);
    return { ok: true };
  }

  issuePoFromMaterialRequest(input: {
    materialRequestId: string;
    vendorId: string;
    vendorName: string;
    unitPriceLkr: number;
    expectedDeliveryDate: string;
  }): OpResult<ExternalPurchaseOrder> {
    const user = this.store.currentUser();
    if (this.store.currentRole() !== 'ContractorPM') {
      return { ok: false, error: 'Only Contractor PM can approve and issue external Purchase Orders.' };
    }
    const req = this.store.state().materialRequests.find((r) => r.id === input.materialRequestId);
    if (!req) return { ok: false, error: 'Material request not found.' };
    if (input.unitPriceLkr <= 0) return { ok: false, error: 'Unit price must be positive.' };

    const poNumber = `PO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const po: ExternalPurchaseOrder = {
      id: `po_${Date.now()}`,
      projectId: req.projectId,
      materialRequestId: req.id,
      vendorId: input.vendorId,
      vendorName: input.vendorName,
      poNumber,
      materialName: req.materialName,
      selectedSpecification: req.selectedOptionName || req.specification,
      unit: req.unit,
      orderedQty: req.requestedQty,
      unitPriceLkr: input.unitPriceLkr,
      totalPoLkr: input.unitPriceLkr * req.requestedQty,
      expectedDeliveryDate: input.expectedDeliveryDate || new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
      linkedVariationId: null,
      status: 'IssuedExternal',
      approvedByPmName: user?.fullName || 'Contractor PM',
      createdAt: new Date().toISOString(),
    };

    this.store.mutate(
      (d) => {
        d.purchaseOrders = [po, ...d.purchaseOrders];
        d.materialRequests = d.materialRequests.map((r) =>
          r.id === req.id ? { ...r, status: 'Ordered' } : r,
        );
        return d;
      },
      {
        actionType: 'PURCHASE_ORDER_ISSUED',
        targetEntity: 'ExternalPurchaseOrder',
        targetRecordId: po.id,
        details: `Issued ${po.poNumber} to ${po.vendorName} for ${po.orderedQty} ${po.unit} of ${po.materialName} (LKR ${po.totalPoLkr.toLocaleString()}).`,
      },
    );

    this.store.pushNotification({
      recipientUserId: 'CONTRACTORS',
      title: `PO Issued: ${po.materialName}`,
      message: `${po.vendorName} delivery expected on ${po.expectedDeliveryDate} (${po.orderedQty} ${po.unit}).`,
      category: 'Tasks',
      targetRoute: `/supervisor/sites/${po.projectId}?tab=receipts`,
    });

    this.store.showToast('success', 'Purchase Order Issued', `${po.poNumber} created for ${po.vendorName}.`);
    return { ok: true, data: po };
  }

  publishStandardMaterialForOwnerApproval(reqId: string): OpResult {
    const req = this.store.state().materialRequests.find((r) => r.id === reqId);
    if (!req) return { ok: false, error: 'Material request not found.' };

    const decId = `dec_std_${Date.now()}`;
    const newDecision: OwnerDecisionItem = {
      id: decId,
      projectId: req.projectId,
      linkedMaterialRequestId: req.id,
      title: `Confirm Specification: ${req.materialName} (${req.requestedQty} ${req.unit})`,
      category: req.selectionCategory || 'Raw Materials',
      dueDate: req.needByDate || new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
      version: 1,
      isDecided: false,
      decisionResult: 'Pending',
      selectedOptionId: null,
      selectedOptionName: null,
      options: [],
      claimStatus: 'NotClaimed',
    };

    this.store.mutate(
      (d) => {
        d.materialRequests = d.materialRequests.map((r) =>
          r.id === reqId ? { ...r, selectionStatus: 'PublishedToOwner' } : r,
        );
        d.ownerDecisions = [newDecision, ...d.ownerDecisions];
        return d;
      },
      {
        actionType: 'STANDARD_MATERIAL_SUBMITTED_FOR_OWNER_CONFIRMATION',
        targetEntity: 'MaterialRequest',
        targetRecordId: reqId,
        details: `Submitted specification for "${req.materialName}" (${req.requestedQty} ${req.unit}) to Project Owner for confirmation.`,
      },
    );

    this.store.pushNotification({
      recipientUserId: 'OWNERS',
      title: `Specification Approval: ${req.materialName}`,
      message: `Contractor submitted standard specification for "${req.materialName}" (${req.requestedQty} ${req.unit}) for your approval before ordering.`,
      category: 'Approvals',
      targetRoute: '/approvals/decisions',
    });

    this.store.showToast('success', 'Submitted to Owner', `Material spec for "${req.materialName}" sent to Project Owner.`);
    return { ok: true };
  }

  recordOwnerStandardApproval(reqId: string): OpResult {
    const req = this.store.state().materialRequests.find((r) => r.id === reqId);
    if (!req) return { ok: false, error: 'Material request not found.' };

    this.store.mutate(
      (d) => {
        d.materialRequests = d.materialRequests.map((r) =>
          r.id === reqId ? { ...r, selectionStatus: 'OwnerConfirmed', status: 'ApprovedForQuote' } : r,
        );
        d.ownerDecisions = d.ownerDecisions.map((dec) =>
          dec.linkedMaterialRequestId === reqId
            ? {
                ...dec,
                isDecided: true,
                decisionResult: 'Approved',
                selectedOptionName: req.specification || req.materialName,
                claimStatus: 'NotClaimed',
              }
            : dec,
        );
        return d;
      },
      {
        actionType: 'OWNER_STANDARD_MATERIAL_CONFIRMED',
        targetEntity: 'MaterialRequest',
        targetRecordId: reqId,
        details: `Project Owner confirmed specification and requirement for "${req.materialName}". Advance claim required before order.`,
      },
    );

    this.store.pushNotification({
      recipientUserId: 'CONTRACTORS',
      title: `Owner Confirmed: ${req.materialName}`,
      message: `Project Owner confirmed specification for "${req.materialName}". Request advance payment in Stage 2 to proceed.`,
      category: 'Approvals',
      targetRoute: `/contractor/projects/${req.projectId}?tab=materials`,
    });

    this.store.showToast('success', 'Confirmed by Owner', `Owner approved specification for ${req.materialName}. Please request advance before ordering.`);
    return { ok: true };
  }

  disbursePaymentForGateReceipt(input: {
    projectId: string;
    receiptId: string;
    amountLkr: number;
    paymentMethod: string;
    referenceNumber: string;
    paymentDate?: string;
  }): OpResult<ContractorExpense> {
    const user = this.store.currentUser();
    if (this.store.currentRole() !== 'ContractorPM') {
      return { ok: false, error: 'Only Contractor PM can disburse payments and record finance ledger entries.' };
    }
    const receipt = this.store.state().materialReceipts.find((r) => r.id === input.receiptId);
    if (!receipt) return { ok: false, error: 'Material receipt not found.' };
    const po = this.store.state().purchaseOrders.find((p) => p.id === receipt.poId);
    const matReq = po ? this.store.state().materialRequests.find((m) => m.id === po.materialRequestId) : undefined;
    const linkedTask = matReq ? this.store.state().tasks.find((t) => t.id === matReq.taskId) : undefined;
    const resolvedMilestoneId = linkedTask?.milestoneId ?? null;

    const expense: ContractorExpense = {
      id: `exp_${Date.now()}`,
      projectId: input.projectId,
      milestoneId: resolvedMilestoneId,
      category: 'Materials',
      description: `Payment for Gate Receipt ${receipt.deliveryNoteNo}: ${receipt.materialName} (${receipt.acceptedQty} units from ${po?.vendorName || 'Supplier'})`,
      poId: po?.id || null,
      vendorInvoiceNo: receipt.deliveryNoteNo,
      amountLkr: input.amountLkr,
      paidStatus: 'PaidExternal',
      paymentRef: input.referenceNumber || `CHK-${Math.floor(1000 + Math.random() * 9000)}`,
      receiptFileName: `DN-${receipt.deliveryNoteNo}.pdf`,
      date: input.paymentDate || new Date().toISOString().slice(0, 10),
      isManualEntryOnly: true,
    };

    this.store.mutate(
      (d) => {
        d.expenses = [expense, ...d.expenses];
        d.materialReceipts = d.materialReceipts.map((r) =>
          r.id === input.receiptId ? { ...r, isPaymentDisbursed: true, expenseId: expense.id } : r,
        );
        if (po) {
          d.purchaseOrders = d.purchaseOrders.map((p) =>
            p.id === po.id
              ? {
                  ...p,
                  paymentStatus: 'PaidDisbursed',
                  paymentRef: expense.paymentRef,
                  paidAt: expense.date,
                }
              : p,
          );
        }
        const plan = d.costPlanByProject[input.projectId] ?? [];
        d.costPlanByProject[input.projectId] = plan.map((line) => {
          if (line.category !== 'Materials' && !line.category.includes('Materials')) return line;
          const updatedCommitted = po ? Math.max(0, line.committedPoLkr - input.amountLkr) : line.committedPoLkr;
          return {
            ...line,
            actualSpentLkr: line.actualSpentLkr + input.amountLkr,
            committedPoLkr: updatedCommitted,
          };
        });
        return d;
      },
      {
        actionType: 'GATE_RECEIPT_PAYMENT_DISBURSED',
        targetEntity: 'ContractorExpense',
        targetRecordId: expense.id,
        details: `Disbursed LKR ${input.amountLkr.toLocaleString()} for gate delivery ${receipt.deliveryNoteNo} (${receipt.materialName}).`,
      },
    );

    this.store.showToast('success', 'Payment Disbursed', `LKR ${input.amountLkr.toLocaleString()} recorded in Finance for ${receipt.materialName}.`);
    return { ok: true, data: expense };
  }

  pmDecisionMaterialRequest(reqId: string, decision: 'ApprovedForQuote' | 'Rejected', notes?: string): OpResult {
    const user = this.store.currentUser();
    if (user?.accountCategory !== 'ContractorPM') {
      return { ok: false, error: 'Only Contractor PM can approve or reject material requisitions.' };
    }
    this.store.mutate(
      (d) => {
        d.materialRequests = d.materialRequests.map((r) =>
          r.id === reqId ? { ...r, status: decision, pmDecisionNotes: notes?.trim() } : r,
        );
        return d;
      },
      {
        actionType: 'MATERIAL_REQUEST_DECIDED',
        targetEntity: 'MaterialRequest',
        targetRecordId: reqId,
        details: `PM set Material Request ${reqId} -> ${decision}.`,
      },
    );
    return { ok: true };
  }

  recordManualVendorQuote(input: {
    projectId: string;
    materialRequestId: string;
    vendorId: string;
    quoteRefNo: string;
    unitPriceLkr: number;
    qty: number;
    taxLkr: number;
    deliveryEtaDays: number;
    attachmentName: string;
  }): OpResult<ExternalVendorQuote> {
    const user = this.store.currentUser();
    const vendor = this.store.state().externalVendors.find((v) => v.id === input.vendorId);
    if (user?.accountCategory !== 'ContractorPM') {
      return { ok: false, error: 'Vendor quotes are PM-only manual procurement records.' };
    }
    if (!vendor || !input.quoteRefNo.trim() || input.unitPriceLkr <= 0 || input.qty <= 0) {
      return { ok: false, error: 'Select vendor, quote reference, positive qty & unit price.' };
    }
    const totalLkr = Math.round(input.unitPriceLkr * input.qty + (input.taxLkr || 0));
    const quote: ExternalVendorQuote = {
      id: `vq_${Date.now()}`,
      projectId: input.projectId,
      materialRequestId: input.materialRequestId,
      vendorId: vendor.id,
      vendorName: vendor.name,
      quoteRefNo: input.quoteRefNo.trim(),
      unitPriceLkr: Number(input.unitPriceLkr),
      qty: Number(input.qty),
      taxLkr: Number(input.taxLkr) || 0,
      totalLkr,
      validUntil: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      deliveryEtaDays: Number(input.deliveryEtaDays) || 3,
      attachmentName: input.attachmentName.trim() || `${input.quoteRefNo.trim()}.pdf`,
      selected: false,
      recordedByPmName: user.fullName,
      createdAt: new Date().toISOString(),
    };
    this.store.mutate(
      (d) => {
        d.vendorQuotes = [quote, ...d.vendorQuotes];
        return d;
      },
      {
        actionType: 'MANUAL_VENDOR_QUOTE_RECORDED',
        targetEntity: 'ExternalVendorQuote',
        targetRecordId: quote.id,
        details: `Recorded manual offline vendor quote ${quote.quoteRefNo} from ${vendor.name} (LKR ${totalLkr.toLocaleString()}).`,
      },
    );
    return { ok: true, data: quote };
  }

  issueManualPurchaseOrder(quoteId: string, expectedDeliveryDate: string, linkedVariationId: string | null): OpResult<ExternalPurchaseOrder> {
    const user = this.store.currentUser();
    if (user?.accountCategory !== 'ContractorPM') {
      return { ok: false, error: 'Only Contractor PM can approve and issue external Purchase Orders.' };
    }
    const quote = this.store.state().vendorQuotes.find((q) => q.id === quoteId);
    const req = quote ? this.store.state().materialRequests.find((r) => r.id === quote.materialRequestId) : undefined;
    if (!quote || !req) return { ok: false, error: 'Vendor quote or linked material request not found.' };

    const poNumber = `PO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const po: ExternalPurchaseOrder = {
      id: `po_${Date.now()}`,
      projectId: quote.projectId,
      materialRequestId: req.id,
      vendorId: quote.vendorId,
      vendorName: quote.vendorName,
      poNumber,
      materialName: req.materialName,
      unit: req.unit,
      orderedQty: quote.qty,
      unitPriceLkr: quote.unitPriceLkr,
      totalPoLkr: quote.totalLkr,
      expectedDeliveryDate: expectedDeliveryDate || new Date(Date.now() + quote.deliveryEtaDays * 86400000).toISOString().slice(0, 10),
      linkedVariationId,
      status: 'IssuedExternal',
      approvedByPmName: user.fullName,
      createdAt: new Date().toISOString(),
    };

    this.store.mutate(
      (d) => {
        d.purchaseOrders = [po, ...d.purchaseOrders];
        d.vendorQuotes = d.vendorQuotes.map((vq) =>
          vq.materialRequestId === req.id ? { ...vq, selected: vq.id === quote.id } : vq,
        );
        d.materialRequests = d.materialRequests.map((mr) =>
          mr.id === req.id ? { ...mr, status: 'Ordered' } : mr,
        );
        const lines = d.costPlanByProject[po.projectId] ?? [];
        d.costPlanByProject[po.projectId] = lines.map((l) =>
          l.category === 'Materials' ? { ...l, committedPoLkr: l.committedPoLkr + po.totalPoLkr } : l,
        );
        return d;
      },
      {
        actionType: 'MANUAL_EXTERNAL_PO_ISSUED',
        targetEntity: 'ExternalPurchaseOrder',
        targetRecordId: po.id,
        details: `Issued external ${po.poNumber} to ${po.vendorName} (LKR ${po.totalPoLkr.toLocaleString()}). Notice: No Supplier login portal used.`,
      },
    );
    this.store.showToast('success', `${poNumber} Issued`, 'Expected delivery schedule synced to Site Supervisor.');
    return { ok: true, data: po };
  }

  attestPhysicalMaterialReceipt(input: {
    poId: string;
    deliveryNoteNo: string;
    acceptedQty: number;
    rejectedQty: number;
    damagedQty: number;
    photoUrl: string;
    notes: string;
  }): OpResult<MaterialReceipt> {
    const user = this.store.currentUser();
    const po = this.store.state().purchaseOrders.find((p) => p.id === input.poId);
    if (!user || !po) return { ok: false, error: 'Purchase Order or user session not found.' };

    // Strict AT-05 / QA-04 enforcement:
    const hasSupervisor = this.store.hasActiveSupervisorForProject(po.projectId);
    if (user.accountCategory !== 'SiteSupervisor' && hasSupervisor) {
      this.store.mutate((d) => d, {
        actionType: 'MATERIAL_RECEIPT_ATTESTATION_BLOCKED',
        targetEntity: 'ExternalPurchaseOrder',
        targetRecordId: po.id,
        outcome: 'Denied',
        details: `${user.fullName} (${user.accountCategory}) blocked from attesting site gate delivery while active Site Supervisor is assigned.`,
      });
      return {
        ok: false,
        error:
          'Delivery Attestation Policy: An active Site Supervisor is assigned to this site. Physical gate receipts must be confirmed by the assigned Site Supervisor.',
      };
    }
    if (!input.deliveryNoteNo.trim()) {
      return { ok: false, error: 'Physical delivery note number is mandatory.' };
    }
    if (input.acceptedQty + input.rejectedQty + input.damagedQty <= 0) {
      return { ok: false, error: 'Enter accepted, rejected, or damaged quantities.' };
    }

    const receipt: MaterialReceipt = {
      id: `rcp_${Date.now()}`,
      projectId: po.projectId,
      poId: po.id,
      poNumber: po.poNumber,
      materialName: po.materialName,
      deliveryNoteNo: input.deliveryNoteNo.trim(),
      receivedDate: new Date().toISOString().slice(0, 10),
      acceptedQty: Number(input.acceptedQty),
      rejectedQty: Number(input.rejectedQty) || 0,
      damagedQty: Number(input.damagedQty) || 0,
      photoUrl: input.photoUrl || '/assets/images/site_photo_1.jpg',
      notes: input.notes.trim() || 'Verified at site gate.',
      attestedByUserId: user.id,
      attestedByName: user.fullName,
      attestedRole: user.accountCategory === 'ContractorPM' ? 'ContractorPM' : 'SiteSupervisor',
      pmDisputed: input.rejectedQty > 0 || input.damagedQty > 0,
    };

    const existingAccepted = this.store
      .state()
      .materialReceipts.filter((r) => r.poId === po.id)
      .reduce((sum, r) => sum + r.acceptedQty, 0);
    const totalAcceptedNow = existingAccepted + receipt.acceptedQty;
    const nextPoStatus = totalAcceptedNow >= po.orderedQty ? 'Delivered' : 'PartiallyDelivered';

    this.store.mutate(
      (d) => {
        d.materialReceipts = [receipt, ...d.materialReceipts];
        d.purchaseOrders = d.purchaseOrders.map((p) => (p.id === po.id ? { ...p, status: nextPoStatus } : p));
        if (nextPoStatus === 'Delivered') {
          d.materialRequests = d.materialRequests.map((mr) =>
            mr.id === po.materialRequestId ? { ...mr, status: 'Fulfilled' } : mr,
          );
          d.tasks = d.tasks.map((t) =>
            t.projectId === po.projectId && t.readinessState === 'BlockedMaterial'
              ? { ...t, readinessState: 'Ready', blockerNotes: `Material delivered (${po.poNumber})` }
              : t,
          );
        }
        return d;
      },
      {
        actionType: 'PHYSICAL_MATERIAL_RECEIPT_ATTESTED',
        targetEntity: 'MaterialReceipt',
        targetRecordId: receipt.id,
        details: `${user.fullName} attested delivery note ${receipt.deliveryNoteNo} for ${po.poNumber}: ${receipt.acceptedQty} accepted, ${receipt.rejectedQty} rejected, ${receipt.damagedQty} damaged.`,
      },
    );

    if (receipt.pmDisputed) {
      const pm = this.store.state().users.find((u) => u.accountCategory === 'ContractorPM');
      if (pm) {
        this.store.pushNotification({
          recipientUserId: pm.id,
          title: `Delivery Discrepancy on ${po.poNumber}`,
          message: `${receipt.damagedQty} damaged / ${receipt.rejectedQty} rejected reported at site gate.`,
          category: 'Tasks',
          targetRoute: `/contractor/projects/${po.projectId}?tab=materials`,
        });
      }
    }
    this.store.showToast('success', 'Delivery Attested', `${po.poNumber} status -> ${nextPoStatus}.`);
    return { ok: true, data: receipt };
  }

  resolveReceiptDiscrepancy(receiptId: string, resolutionNotes: string): OpResult {
    if (!resolutionNotes.trim()) return { ok: false, error: 'Resolution notes are required.' };
    this.store.mutate(
      (d) => {
        d.materialReceipts = d.materialReceipts.map((r) =>
          r.id === receiptId ? { ...r, pmDisputed: false, disputeResolutionNotes: resolutionNotes.trim() } : r,
        );
        return d;
      },
      {
        actionType: 'RECEIPT_DISCREPANCY_RESOLVED',
        targetEntity: 'MaterialReceipt',
        targetRecordId: receiptId,
        details: `PM resolved material receipt discrepancy: ${resolutionNotes.trim()}`,
      },
    );
    return { ok: true };
  }

  /* ========================================================================
     2. FINANCE, EXPENSES (NO DOUBLE COUNT), 3-CATEGORY CLAIMS & ACK (AT-10)
     ======================================================================== */

  addManualExpense(input: {
    projectId: string;
    milestoneId?: string | null;
    category: ContractorExpense['category'];
    description: string;
    poId: string | null;
    vendorInvoiceNo: string | null;
    equipmentVendor?: string;
    rentalDays?: number;
    dailyRateLkr?: number;
    amountLkr: number;
    paidStatus: ContractorExpense['paidStatus'];
    paymentRef: string | null;
    receiptFileName: string | null;
  }): OpResult<ContractorExpense> {
    if (this.store.currentRole() !== 'ContractorPM') {
      return { ok: false, error: 'Internal company cost ledger is restricted to Main Contractor / PM.' };
    }
    if (!input.description.trim() || input.amountLkr <= 0) {
      return { ok: false, error: 'Description and positive LKR amount are required.' };
    }

    const exp: ContractorExpense = {
      id: `exp_${Date.now()}`,
      projectId: input.projectId,
      milestoneId: input.milestoneId ?? null,
      category: input.category,
      description: input.description.trim(),
      poId: input.poId,
      vendorInvoiceNo: input.vendorInvoiceNo?.trim() || null,
      equipmentVendor: input.equipmentVendor?.trim() || undefined,
      rentalDays: input.rentalDays,
      dailyRateLkr: input.dailyRateLkr,
      amountLkr: Number(input.amountLkr),
      paidStatus: input.paidStatus,
      paymentRef: input.paymentRef?.trim() || null,
      receiptFileName: input.receiptFileName?.trim() || null,
      date: new Date().toISOString().slice(0, 10),
      isManualEntryOnly: true,
    };

    const planCategory = input.category === 'VendorInvoice' ? 'Materials' : input.category;

    this.store.mutate(
      (d) => {
        d.expenses = [exp, ...d.expenses];
        const plan = d.costPlanByProject[input.projectId] ?? [];
        d.costPlanByProject[input.projectId] = plan.map((line) => {
          if (line.category !== planCategory) return line;
          // QA-13: Converting PO commitment into actual VendorInvoice avoids double counting committedPoLkr + actualSpentLkr
          const updatedCommitted = input.poId
            ? Math.max(0, line.committedPoLkr - exp.amountLkr)
            : line.committedPoLkr;
          return {
            ...line,
            actualSpentLkr: line.actualSpentLkr + exp.amountLkr,
            committedPoLkr: updatedCommitted,
          };
        });
        return d;
      },
      {
        actionType: 'MANUAL_INTERNAL_EXPENSE_RECORDED',
        targetEntity: 'ContractorExpense',
        targetRecordId: exp.id,
        details: `Recorded ${exp.category} cost LKR ${exp.amountLkr.toLocaleString()}${exp.poId ? ` (reconciled against PO ${exp.poId}, no double count)` : ''}.`,
      },
    );
    return { ok: true, data: exp };
  }

  submitSalaryDrawClaim(input: {
    projectId: string;
    milestoneId: string;
    attendanceIds: string[];
    totalAmountLkr: number;
    note?: string;
  }): OpResult<MilestoneClaim> {
    if (this.store.currentRole() !== 'ContractorPM') {
      return { ok: false, error: 'Only Contractor PM can request labour draw claims from the Owner.' };
    }
    const ms = this.store.state().milestones.find((m) => m.id === input.milestoneId);
    if (!ms) return { ok: false, error: 'Target work stage (milestone) not found.' };
    if (input.attendanceIds.length === 0 || input.totalAmountLkr <= 0) {
      return { ok: false, error: 'Select at least one accrued salary entry with a positive LKR total.' };
    }

    const claimId = `clm_lab_${Date.now()}`;
    const claim: MilestoneClaim = {
      id: claimId,
      projectId: input.projectId,
      milestoneId: ms.id,
      milestoneTitle: `${ms.title} — Crew Salary Draw (${input.attendanceIds.length} shifts)`,
      claimCategory: 'LabourDraw',
      linkedAttendanceIds: [...input.attendanceIds],
      claimAmountLkr: Math.round(input.totalAmountLkr),
      plannedBaseCostLkr: Math.round(input.totalAmountLkr),
      variationExtraCostLkr: 0,
      unforeseenExtraCostLkr: 0,
      extraCostReason:
        input.note?.trim() ||
        `Progress labour advance draw against agreed ${ms.title} contract allocation (deducted from milestone balance; zero extra charge).`,
      supportingEvidenceTitle: `Verified Crew Attendance Muster (${input.attendanceIds.length} shifts)`,
      evidenceFiles: ['Crew-Muster-Log.pdf'],
      status: 'Submitted',
      submittedAt: new Date().toISOString().slice(0, 10),
    };

    const idSet = new Set(input.attendanceIds);
    this.store.mutate(
      (d) => {
        d.claims = [claim, ...d.claims];
        d.attendance = d.attendance.map((a) =>
          idSet.has(a.id)
            ? { ...a, salaryClaimStatus: 'ClaimSubmitted', linkedClaimId: claimId, milestoneId: ms.id }
            : a,
        );
        return d;
      },
      {
        actionType: 'LABOUR_DRAW_CLAIM_SUBMITTED',
        targetEntity: 'MilestoneClaim',
        targetRecordId: claimId,
        details: `Requested LKR ${claim.claimAmountLkr.toLocaleString()} Crew Salary Draw against ${ms.title} (${input.attendanceIds.length} attendance logs).`,
      },
    );

    this.store.pushNotification({
      recipientUserId: 'OWNERS',
      category: 'Finance',
      title: `Labour Progress Draw: LKR ${claim.claimAmountLkr.toLocaleString()}`,
      message: `Contractor submitted a crew salary progress draw under ${ms.title} (within agreed budget). Please review and transfer funds.`,
      targetRoute: `/project/${input.projectId}/finance/claim/${claimId}`,
    });
    this.store.showToast(
      'success',
      'Salary Claim Sent to Owner',
      `LKR ${claim.claimAmountLkr.toLocaleString()} Labour Draw submitted under ${ms.title}.`,
    );
    return { ok: true, data: claim };
  }

  reassignAttendanceStage(attendanceIds: string[], milestoneId: string): OpResult {
    if (this.store.currentRole() !== 'ContractorPM') {
      return { ok: false, error: 'Only Contractor PM can assign salary logs to work stages.' };
    }
    const idSet = new Set(attendanceIds);
    this.store.mutate(
      (d) => {
        d.attendance = d.attendance.map((a) => (idSet.has(a.id) ? { ...a, milestoneId } : a));
        return d;
      },
      {
        actionType: 'ATTENDANCE_STAGE_REASSIGNED',
        targetEntity: 'AttendanceRecord',
        targetRecordId: milestoneId,
        details: `PM reassigned ${attendanceIds.length} attendance wage record(s) to stage ${milestoneId}.`,
      },
    );
    return { ok: true };
  }

  markCrewSalariesPaid(projectId: string, milestoneId: string, attendanceIds: string[], totalLkr: number, paymentRef: string): OpResult {
    if (this.store.currentRole() !== 'ContractorPM') {
      return { ok: false, error: 'Only Contractor PM can record crew wage disbursements.' };
    }
    if (attendanceIds.length === 0 || totalLkr <= 0) {
      return { ok: false, error: 'No unpaid wage entries selected.' };
    }
    const ms = this.store.state().milestones.find((m) => m.id === milestoneId);
    const idSet = new Set(attendanceIds);
    const exp: ContractorExpense = {
      id: `exp_lab_${Date.now()}`,
      projectId,
      milestoneId: milestoneId || null,
      category: 'Labor',
      description: `Crew Wage Payout (${attendanceIds.length} shifts${ms ? ` — ${ms.title}` : ''})`,
      poId: null,
      vendorInvoiceNo: null,
      amountLkr: Math.round(totalLkr),
      paidStatus: 'PaidExternal',
      paymentRef: paymentRef.trim() || `PAY-CREW-${Math.floor(1000 + Math.random() * 9000)}`,
      receiptFileName: 'Crew-Payroll-Voucher.pdf',
      date: new Date().toISOString().slice(0, 10),
      isManualEntryOnly: true,
    };

    this.store.mutate(
      (d) => {
        d.attendance = d.attendance.map((a) => (idSet.has(a.id) ? { ...a, paidToCrew: true } : a));
        d.expenses = [exp, ...d.expenses];
        return d;
      },
      {
        actionType: 'CREW_SALARIES_DISBURSED',
        targetEntity: 'ContractorExpense',
        targetRecordId: exp.id,
        details: `Paid crew LKR ${exp.amountLkr.toLocaleString()} for ${attendanceIds.length} daily shifts (${exp.paymentRef}).`,
      },
    );
    this.store.showToast('success', 'Crew Wages Paid', `Recorded LKR ${exp.amountLkr.toLocaleString()} crew salary payout.`);
    return { ok: true };
  }

  submitMilestoneClaim(input: {
    projectId: string;
    milestoneId: string;
    plannedBaseCostLkr: number;
    variationExtraCostLkr: number;
    unforeseenExtraCostLkr: number;
    extraCostReason: string | null;
    supportingEvidenceTitle: string;
    evidenceFiles: string[];
  }): OpResult<MilestoneClaim> {
    if (this.store.currentRole() !== 'ContractorPM') {
      return { ok: false, error: 'Only Contractor PM can submit Owner milestone claims.' };
    }
    const ms = this.store.state().milestones.find((m) => m.id === input.milestoneId);
    if (!ms) return { ok: false, error: 'Milestone not found.' };

    const planned = Math.max(0, Number(input.plannedBaseCostLkr) || 0);
    const variation = Math.max(0, Number(input.variationExtraCostLkr) || 0);
    const unforeseen = Math.max(0, Number(input.unforeseenExtraCostLkr) || 0);
    const total = planned + variation + unforeseen;

    if (total <= 0) {
      return { ok: false, error: 'Total claim amount must exceed LKR 0.' };
    }
    if ((variation > 0 || unforeseen > 0) && !input.extraCostReason?.trim()) {
      return {
        ok: false,
        error: 'An Extra Cost Justification Reason is mandatory whenever Scope Variation or Unforeseen Contingency > LKR 0.',
      };
    }

    const claim: MilestoneClaim = {
      id: `clm_${Date.now()}`,
      projectId: input.projectId,
      milestoneId: ms.id,
      milestoneTitle: ms.title,
      claimAmountLkr: total,
      plannedBaseCostLkr: planned,
      variationExtraCostLkr: variation,
      unforeseenExtraCostLkr: unforeseen,
      extraCostReason: variation + unforeseen > 0 ? input.extraCostReason?.trim() || null : null,
      supportingEvidenceTitle: input.supportingEvidenceTitle.trim() || `${ms.title} Completion & Sign-Off Pack`,
      evidenceFiles: input.evidenceFiles.length > 0 ? input.evidenceFiles : ['Site-Measurement-Sheet.pdf'],
      status: 'Submitted',
      submittedAt: new Date().toISOString().slice(0, 10),
    };

    this.store.mutate(
      (d) => {
        d.claims = [claim, ...d.claims];
        return d;
      },
      {
        actionType: 'THREE_CATEGORY_CLAIM_SUBMITTED',
        targetEntity: 'MilestoneClaim',
        targetRecordId: claim.id,
        details: `Submitted claim ${claim.id} for LKR ${total.toLocaleString()} (Base: ${planned.toLocaleString()}, Var: ${variation.toLocaleString()}, Unforeseen: ${unforeseen.toLocaleString()}).`,
      },
    );
    this.store.showToast('success', 'Milestone Claim Submitted', `3-category claim (LKR ${total.toLocaleString()}) sent to Owner.`);
    return { ok: true, data: claim };
  }

  acknowledgeExternalPayment(
    paymentId: string,
    receivedAmountLkr: number,
    disputeNotes?: string,
  ): OpResult {
    if (this.store.currentRole() !== 'ContractorPM') {
      return { ok: false, error: 'Only Contractor PM can acknowledge incoming external Owner payments.' };
    }
    const payment = this.store.state().payments.find((p) => p.id === paymentId);
    if (!payment) return { ok: false, error: 'Payment record not found.' };

    const received = Math.max(0, Number(receivedAmountLkr) || 0);
    const hasMismatch = received !== payment.amountSentLkr || Boolean(disputeNotes?.trim());
    const now = new Date().toISOString().slice(0, 10);

    if (received !== payment.amountSentLkr && !disputeNotes?.trim()) {
      return {
        ok: false,
        error: `Received LKR ${received.toLocaleString()} differs from Owner-logged LKR ${payment.amountSentLkr.toLocaleString()}. Add discrepancy notes.`,
      };
    }

    this.store.mutate(
      (d) => {
        d.payments = d.payments.map((p) =>
          p.id === paymentId
            ? {
                ...p,
                amountAcknowledgedLkr: received,
                acknowledgedAt: now,
                contractorAcknowledged: !hasMismatch,
                isDiscrepancy: hasMismatch,
                disputeNotes: hasMismatch ? disputeNotes?.trim() || 'Amount mismatch reported.' : undefined,
              }
            : p,
        );
        d.claims = d.claims.map((c) =>
          c.id === payment.claimId
            ? { ...c, status: hasMismatch ? 'Disputed' : 'PaidAcknowledged' }
            : c,
        );
        if (!hasMismatch) {
          d.attendance = d.attendance.map((a) =>
            a.linkedClaimId === payment.claimId
              ? { ...a, salaryClaimStatus: 'PaidReceived' }
              : a,
          );
          d.ownerDecisions = d.ownerDecisions.map((od) =>
            od.claimId === payment.claimId
              ? { ...od, claimStatus: 'PaymentReceived' }
              : od,
          );
        }
        return d;
      },
      {
        actionType: hasMismatch ? 'PAYMENT_DISCREPANCY_FLAGGED' : 'PAYMENT_RECEIPT_ACKNOWLEDGED',
        targetEntity: 'ExternalPaymentRecord',
        targetRecordId: paymentId,
        outcome: hasMismatch ? 'Failed' : 'Success',
        details: hasMismatch
          ? `Discrepancy flagged! Owner marked LKR ${payment.amountSentLkr.toLocaleString()}, Contractor recorded LKR ${received.toLocaleString()}. Note: ${disputeNotes}`
          : `Contractor confirmed receipt of LKR ${received.toLocaleString()} (Ref ${payment.referenceNumber}).`,
      },
    );

    if (hasMismatch) {
      this.store.showToast('warning', 'Payment Mismatch Flagged (Disputed)', 'Owner and Admin audit notified of discrepancy.');
    } else {
      this.store.showToast('success', 'Payment Receipt Confirmed', 'Milestone claim reconciled as PaidAcknowledged.');
    }
    return { ok: true };
  }

  /* ========================================================================
     3. DOCUMENTS, VARIATIONS, FINISH DECISIONS, ISSUES, QA, HANDOVER & CHAT
     ======================================================================== */

  uploadDocumentRevision(input: {
    projectId: string;
    docId?: string;
    title: string;
    category: ProjectDocument['category'];
    fileName: string;
    revision: string;
    requiresAcknowledgement: boolean;
    publishImmediately: boolean;
  }): OpResult {
    const user = this.store.currentUser();
    if (!user || !input.fileName.trim() || !input.title.trim()) {
      return { ok: false, error: 'Document title and file name are required.' };
    }
    const now = new Date().toISOString().slice(0, 10);
    const revItem: DocumentRevisionItem = {
      id: `rev_${Date.now()}`,
      revision: input.revision.trim() || 'Rev-1.0',
      fileName: input.fileName.trim(),
      fileUrl: '/assets/images/blueprint_bg.jpg',
      uploadedByName: user.fullName,
      uploadedAt: now,
      techReviewerName: user.accountCategory === 'SiteEngineer' ? user.fullName : null,
      techReviewDate: user.accountCategory === 'SiteEngineer' ? now : null,
      techReviewOutcome: user.accountCategory === 'SiteEngineer' ? 'Technical upload prepared' : null,
      isPublishedToOwner: input.publishImmediately && user.accountCategory === 'ContractorPM',
      isSuperseded: false,
      isWithdrawn: false,
      requiresAcknowledgement: input.requiresAcknowledgement,
      isAcknowledgedByOwner: false,
      acknowledgedAt: null,
    };

    this.store.mutate(
      (d) => {
        if (input.docId) {
          d.documents = d.documents.map((doc) =>
            doc.id === input.docId
              ? {
                  ...doc,
                  revisions: [
                    revItem,
                    ...doc.revisions.map((r) => ({ ...r, isSuperseded: !r.isWithdrawn })),
                  ],
                }
              : doc,
          );
        } else {
          const newDoc: ProjectDocument = {
            id: `doc_${Date.now()}`,
            projectId: input.projectId,
            title: input.title.trim(),
            category: input.category,
            revisions: [revItem],
            comments: [],
          };
          d.documents = [newDoc, ...d.documents];
        }
        return d;
      },
      {
        actionType: 'DOCUMENT_REVISION_UPLOADED',
        targetEntity: 'ProjectDocument',
        targetRecordId: input.docId ?? input.projectId,
        details: `${user.fullName} uploaded ${revItem.revision} (${revItem.fileName}).`,
      },
    );
    return { ok: true };
  }

  reviewOrPublishDocumentRevision(
    docId: string,
    revisionId: string,
    action: 'TechReview' | 'Publish' | 'Withdraw',
  ): OpResult {
    const user = this.store.currentUser();
    if (!user) return { ok: false, error: 'Authentication required.' };
    if ((action === 'Publish' || action === 'Withdraw') && user.accountCategory !== 'ContractorPM') {
      return { ok: false, error: 'Only Contractor PM can publish or withdraw client-facing document revisions.' };
    }
    const now = new Date().toISOString().slice(0, 10);

    this.store.mutate(
      (d) => {
        d.documents = d.documents.map((doc) =>
          doc.id === docId
            ? {
                ...doc,
                revisions: doc.revisions.map((rev) => {
                  if (rev.id !== revisionId) return rev;
                  if (action === 'TechReview') {
                    return {
                      ...rev,
                      techReviewerName: user.fullName,
                      techReviewDate: now,
                      techReviewOutcome: 'Technical drawing verification completed',
                    };
                  }
                  if (action === 'Publish') {
                    return { ...rev, isPublishedToOwner: true, isWithdrawn: false };
                  }
                  return { ...rev, isPublishedToOwner: false, isWithdrawn: true };
                }),
              }
            : doc,
        );
        return d;
      },
      {
        actionType: `DOCUMENT_REVISION_${action.toUpperCase()}`,
        targetEntity: 'DocumentRevisionItem',
        targetRecordId: revisionId,
        details: `${user.fullName} executed ${action} on document revision ${revisionId}.`,
      },
    );
    return { ok: true };
  }

  postDocumentComment(docId: string, revision: string, text: string): OpResult {
    const user = this.store.currentUser();
    if (!user || !text.trim()) return { ok: false, error: 'Comment cannot be empty.' };
    this.store.mutate((d) => {
      d.documents = d.documents.map((doc) =>
        doc.id === docId
          ? {
              ...doc,
              comments: [
                ...doc.comments,
                {
                  id: `dc_${Date.now()}`,
                  authorRole: user.accountCategory,
                  authorName: user.fullName,
                  text: text.trim(),
                  revision,
                  timestamp: new Date().toISOString(),
                },
              ],
            }
          : doc,
      );
      return d;
    });
    return { ok: true };
  }

  proposeOrAssessVariation(input: {
    projectId: string;
    variationId?: string;
    workItem: string;
    description: string;
    reason: string;
    assessedCostImpactLkr: number;
    assessedScheduleDays: number;
    contractorNotes: string;
  }): OpResult<VariationRequest> {
    if (this.store.currentRole() !== 'ContractorPM') {
      return { ok: false, error: 'Variations and commercial impact assessments belong to Contractor PM.' };
    }
    const now = new Date().toISOString();
    let resultVar!: VariationRequest;

    if (input.variationId) {
      const existing = this.store.state().variations.find((v) => v.id === input.variationId);
      if (!existing) return { ok: false, error: 'Variation not found.' };
      resultVar = {
        ...existing,
        status: 'Assessed',
        assessmentVersion: existing.assessmentVersion + 1,
        assessedCostImpactLkr: Number(input.assessedCostImpactLkr),
        assessedScheduleDays: Number(input.assessedScheduleDays),
        contractorNotes: input.contractorNotes.trim(),
        assessedAt: now,
      };
      this.store.mutate(
        (d) => {
          d.variations = d.variations.map((v) => (v.id === input.variationId ? resultVar : v));
          return d;
        },
        {
          actionType: 'VARIATION_IMPACT_ASSESSED',
          targetEntity: 'VariationRequest',
          targetRecordId: resultVar.id,
          details: `Assessed "${resultVar.workItem}": LKR ${resultVar.assessedCostImpactLkr?.toLocaleString()}, +${resultVar.assessedScheduleDays} days (Awaiting Owner approval).`,
        },
      );
    } else {
      resultVar = {
        id: `var_${Date.now()}`,
        projectId: input.projectId,
        originRole: 'ContractorPM',
        workItem: input.workItem.trim(),
        workPackageId: null,
        description: input.description.trim(),
        reason: input.reason.trim(),
        status: 'Assessed',
        assessmentVersion: 1,
        assessedCostImpactLkr: Number(input.assessedCostImpactLkr),
        assessedScheduleDays: Number(input.assessedScheduleDays),
        contractorNotes: input.contractorNotes.trim(),
        appliedToBaseline: false,
        createdAt: now,
        assessedAt: now,
        decidedAt: null,
      };
      this.store.mutate(
        (d) => {
          d.variations = [resultVar, ...d.variations];
          return d;
        },
        {
          actionType: 'CONTRACTOR_VARIATION_PROPOSED',
          targetEntity: 'VariationRequest',
          targetRecordId: resultVar.id,
          details: `Proposed variation "${resultVar.workItem}" (+LKR ${resultVar.assessedCostImpactLkr?.toLocaleString()}).`,
        },
      );
    }
    this.store.showToast('success', 'Variation Assessment Published', 'Pending Project Owner sign-off before baseline update.');
    return { ok: true, data: resultVar };
  }

  createIssue(input: {
    projectId: string;
    title: string;
    category: string;
    priority: SiteIssue['priority'];
    location: string;
    description: string;
    photoUrl?: string;
  }): OpResult<SiteIssue> {
    const user = this.store.currentUser();
    if (!user || !input.title.trim() || !input.description.trim()) {
      return { ok: false, error: 'Issue title and description are required.' };
    }
    const issue: SiteIssue = {
      id: `iss_${Date.now()}`,
      projectId: input.projectId,
      title: input.title.trim(),
      category: input.category || 'Site Operations',
      priority: input.priority,
      location: input.location.trim() || 'General Site',
      description: input.description.trim(),
      status: 'Open',
      reportedByContractor: true,
      reporterName: `${user.fullName} (${user.accountCategory})`,
      photoUrl: input.photoUrl || '/assets/images/site_photo_1.jpg',
      attachedEvidenceFiles: ['Field-Inspection-Photo.jpg'],
      discussionThread: [
        {
          id: `msg_${Date.now()}`,
          senderRole: 'Contractor',
          senderName: user.fullName,
          text: input.description.trim(),
          timestamp: new Date().toISOString(),
        },
      ],
      contractorResolutionText: null,
      contractorResolutionPhoto: null,
      reopenReason: null,
      createdAt: new Date().toISOString().slice(0, 10),
      resolvedAt: null,
    };

    this.store.mutate(
      (d) => {
        d.issues = [issue, ...d.issues];
        return d;
      },
      {
        actionType: 'SITE_ISSUE_CREATED',
        targetEntity: 'SiteIssue',
        targetRecordId: issue.id,
        details: `${user.fullName} logged issue "${issue.title}" (${issue.priority}).`,
      },
    );
    return { ok: true, data: issue };
  }

  addIssueReply(issueId: string, text: string, senderRole: 'Contractor' | 'Owner' = 'Contractor'): OpResult {
    const user = this.store.currentUser();
    if (!text.trim()) return { ok: false, error: 'Reply text cannot be empty.' };
    const senderName =
      senderRole === 'Owner' ? 'Charan Perera (Owner Sim)' : `${user?.fullName ?? 'Contractor'}`;
    this.store.mutate((d) => {
      d.issues = d.issues.map((iss) =>
        iss.id === issueId
          ? {
              ...iss,
              discussionThread: [
                ...iss.discussionThread,
                {
                  id: `imsg_${Date.now()}`,
                  senderRole,
                  senderName,
                  text: text.trim(),
                  timestamp: new Date().toISOString(),
                },
              ],
            }
          : iss,
      );
      return d;
    });
    return { ok: true };
  }

  submitContractorIssueResponse(issueId: string, resolutionText: string): OpResult {
    const user = this.store.currentUser();
    const issue = this.store.state().issues.find((i) => i.id === issueId);
    if (!user || !issue) return { ok: false, error: 'Issue not found.' };
    if (!resolutionText.trim()) return { ok: false, error: 'Provide corrective action notes before submitting response.' };

    // Enforce QA-15 / AT-06: Contractor NEVER self-closes Owner issue as ResolvedAccepted -> transitions to ResponseSubmitted only!
    this.store.mutate(
      (d) => {
        d.issues = d.issues.map((iss) =>
          iss.id === issueId
            ? {
                ...iss,
                status: 'ResponseSubmitted',
                contractorResolutionText: resolutionText.trim(),
                contractorResolutionPhoto: '/assets/images/site_photo_1.jpg',
                discussionThread: [
                  ...iss.discussionThread,
                  {
                    id: `imsg_${Date.now()}`,
                    senderRole: 'Contractor',
                    senderName: user.fullName,
                    text: `Submitted Resolution Proposal: ${resolutionText.trim()}`,
                    timestamp: new Date().toISOString(),
                  },
                ],
              }
            : iss,
        );
        return d;
      },
      {
        actionType: 'CONTRACTOR_ISSUE_RESPONSE_SUBMITTED',
        targetEntity: 'SiteIssue',
        targetRecordId: issueId,
        details: `${user.fullName} submitted resolution for "${issue.title}" -> status ResponseSubmitted (Owner sign-off required to close).`,
      },
    );
    this.store.showToast('success', 'Resolution Submitted', 'Status -> Response Submitted. Project Owner acceptance closes issue.');
    return { ok: true };
  }

  recordQualityInspection(input: {
    projectId: string;
    milestoneId: string;
    checklistSummary: string;
    outcome: QualityInspection['outcome'];
    findings: string;
    initialDefectDesc?: string;
    initialDefectSeverity?: 'Minor' | 'Major';
  }): OpResult {
    const user = this.store.currentUser();
    const ms = this.store.state().milestones.find((m) => m.id === input.milestoneId);
    if (!user || !ms) return { ok: false, error: 'Milestone not found.' };
    if (user.accountCategory === 'SiteSupervisor') {
      return { ok: false, error: 'QA Inspections & Reinspection pass authority requires Site Engineer or Contractor PM.' };
    }
    const qa: QualityInspection = {
      id: `qa_${Date.now()}`,
      projectId: input.projectId,
      milestoneId: ms.id,
      milestoneTitle: ms.title,
      inspectorName: user.fullName,
      qualificationRef: user.accountCategory === 'SiteEngineer' ? 'IESL / Struct. Eng' : 'PM Sign-off',
      checklistSummary: input.checklistSummary.trim() || 'Standard Sri Lankan Civil QA Checklist',
      outcome: input.outcome,
      findings: input.findings.trim() || 'Site inspection documented.',
      openDefects: input.initialDefectDesc?.trim()
        ? [
            {
              id: `def_${Date.now()}`,
              description: input.initialDefectDesc.trim(),
              severity: input.initialDefectSeverity ?? 'Minor',
              status: 'Open',
            },
          ]
        : [],
      inspectedAt: new Date().toISOString().slice(0, 10),
    };
    this.store.mutate(
      (d) => {
        d.inspections = [qa, ...d.inspections];
        return d;
      },
      {
        actionType: 'QUALITY_INSPECTION_RECORDED',
        targetEntity: 'QualityInspection',
        targetRecordId: qa.id,
        details: `${user.fullName} logged QA ${qa.outcome} on ${ms.title}.`,
      },
    );
    return { ok: true };
  }

  updateDefectStatus(
    inspectionId: string,
    defectId: string,
    nextStatus: 'Rectified' | 'ReinspectedPass',
  ): OpResult {
    const user = this.store.currentUser();
    if (!user) return { ok: false, error: 'Not authenticated.' };
    if (nextStatus === 'ReinspectedPass' && user.accountCategory === 'SiteSupervisor') {
      return { ok: false, error: 'Only Site Engineer or Contractor PM can confirm ReinspectedPass.' };
    }
    this.store.mutate(
      (d) => {
        d.inspections = d.inspections.map((qa) =>
          qa.id === inspectionId
            ? {
                ...qa,
                openDefects: qa.openDefects.map((df) =>
                  df.id === defectId ? { ...df, status: nextStatus } : df,
                ),
              }
            : qa,
        );
        return d;
      },
      {
        actionType: 'QA_DEFECT_UPDATED',
        targetEntity: 'QualityInspection',
        targetRecordId: inspectionId,
        details: `${user.fullName} updated defect ${defectId} -> ${nextStatus}.`,
      },
    );
    return { ok: true };
  }

  submitHandoverPackage(handoverId: string): OpResult {
    if (this.store.currentRole() !== 'ContractorPM') {
      return { ok: false, error: 'Only Contractor PM can publish formal Digital Handover packages.' };
    }
    const ho = this.store.state().handovers.find((h) => h.id === handoverId);
    if (!ho) return { ok: false, error: 'Handover record not found.' };
    const now = new Date().toISOString().slice(0, 10);

    this.store.mutate(
      (d) => {
        d.handovers = d.handovers.map((h) =>
          h.id === handoverId ? { ...h, status: 'Submitted', submissionDate: now } : h,
        );
        d.projects = d.projects.map((p) =>
          p.id === ho.projectId && p.status === 'Active' ? { ...p, status: 'Completed' } : p,
        );
        return d;
      },
      {
        actionType: 'DIGITAL_HANDOVER_SUBMITTED',
        targetEntity: 'DigitalHandover',
        targetRecordId: handoverId,
        details: `Submitted Handover ${ho.version} for Owner review & formal acceptance.`,
      },
    );
    this.store.showToast('success', 'Handover Submitted', `Package ${ho.version} awaiting Owner sign-off.`);
    return { ok: true };
  }

  sendProjectChat(
    projectId: string,
    channel: 'OwnerContractor' | 'InternalTeam',
    text: string,
    attachmentName?: string,
    linkedRecordType?: 'Quotation' | 'Document' | 'Progress' | 'Claim' | 'Variation' | 'Issue',
    linkedRecordId?: string,
  ): OpResult {
    const user = this.store.currentUser();
    if (!user || !text.trim()) return { ok: false, error: 'Message text is required.' };
    // Enforce AT-11 / QA-06: Restricted staff ONLY post to InternalTeam
    if (channel === 'OwnerContractor' && user.accountCategory !== 'ContractorPM') {
      return {
        ok: false,
        error: 'Channel Restriction: Site Engineers and Supervisors communicate via the Internal Site Team channel.',
      };
    }

    this.store.mutate(
      (d) => {
        d.chatMessages = [
          ...d.chatMessages,
          {
            id: `chat_${Date.now()}`,
            projectId,
            channel,
            senderName: user.fullName,
            senderRole: user.accountCategory,
            text: text.trim(),
            attachmentName: attachmentName?.trim() || undefined,
            linkedRecordType,
            linkedRecordId,
            timestamp: new Date().toISOString(),
          },
        ];
        return d;
      },
      {
        actionType: 'PROJECT_CHAT_SENT',
        targetEntity: 'ChatMessage',
        targetRecordId: projectId,
        details: `${user.fullName} sent message in ${channel} channel.`,
      },
    );
    return { ok: true };
  }

  /* ========================================================================
     4. PLATFORM ADMIN GOVERNANCE ACTIONS (58 Use Cases: USER / VER / NOT / AUD / SET)
     ======================================================================== */

  adminRestrictUser(targetUserId: string, reason: string): OpResult {
    const admin = this.store.currentUser();
    const target = this.store.state().users.find((u) => u.id === targetUserId);
    if (!admin || admin.accountCategory !== 'PlatformAdmin') {
      return { ok: false, error: 'Platform Admin MFA session required.' };
    }
    if (!target) return { ok: false, error: 'Target user not found.' };
    if (target.id === admin.id) {
      return { ok: false, error: 'Administrators cannot suspend their own active session.' };
    }
    if (reason.trim().length < 8) {
      return { ok: false, error: 'Provide an explicit governance reason (minimum 8 characters).' };
    }
    const now = new Date().toISOString();

    this.store.mutate(
      (d) => {
        d.users = d.users.map((u) =>
          u.id === targetUserId
            ? {
                ...u,
                accountState: 'Suspended',
                tokenVersion: u.tokenVersion + 1,
                activeSessionCount: 0,
              }
            : u,
        );
        // Sync accountStateSnapshot in VerificationRequests WITHOUT mutating verificationState (QA-17)
        d.verificationRequests = d.verificationRequests.map((vr) =>
          vr.applicantEmail === target.email ? { ...vr, accountStateSnapshot: 'Suspended' } : vr,
        );
        d.restrictionHistory = [
          {
            id: `rst_${Date.now()}`,
            targetUserId: target.id,
            targetUserName: target.fullName,
            action: 'Restrict',
            previousState: target.accountState,
            newState: 'Suspended',
            reason: reason.trim(),
            actingAdminName: admin.fullName,
            timestamp: now,
          },
          ...d.restrictionHistory,
        ];
        return d;
      },
      {
        actionType: 'USER_ACCOUNT_RESTRICTED',
        targetEntity: 'UserAccount',
        targetRecordId: target.id,
        details: `Suspended ${target.fullName}; token_version incremented (sessions terminated). Verification badge status untouched. Reason: ${reason.trim()}`,
      },
    );
    this.store.showToast('warning', 'Account Suspended', `${target.fullName} active tokens revoked.`);
    return { ok: true };
  }

  adminReactivateUser(targetUserId: string, reason: string): OpResult {
    const admin = this.store.currentUser();
    const target = this.store.state().users.find((u) => u.id === targetUserId);
    if (!admin || admin.accountCategory !== 'PlatformAdmin' || !target) {
      return { ok: false, error: 'Invalid Admin operation.' };
    }
    if (reason.trim().length < 5) return { ok: false, error: 'Reactivation reason required.' };
    const now = new Date().toISOString();

    this.store.mutate(
      (d) => {
        d.users = d.users.map((u) =>
          u.id === targetUserId ? { ...u, accountState: 'Active' } : u,
        );
        d.verificationRequests = d.verificationRequests.map((vr) =>
          vr.applicantEmail === target.email ? { ...vr, accountStateSnapshot: 'Active' } : vr,
        );
        d.restrictionHistory = [
          {
            id: `rst_${Date.now()}`,
            targetUserId: target.id,
            targetUserName: target.fullName,
            action: 'Reactivate',
            previousState: target.accountState,
            newState: 'Active',
            reason: reason.trim(),
            actingAdminName: admin.fullName,
            timestamp: now,
          },
          ...d.restrictionHistory,
        ];
        return d;
      },
      {
        actionType: 'USER_ACCOUNT_REACTIVATED',
        targetEntity: 'UserAccount',
        targetRecordId: target.id,
        details: `Reactivated ${target.fullName}. Reason: ${reason.trim()}`,
      },
    );
    this.store.showToast('success', 'User Reactivated', `${target.fullName} restored to Active access.`);
    return { ok: true };
  }

  adminUpdateVerificationChecklist(verId: string, code: string, checked: boolean, notes: string): void {
    this.store.mutate((d) => {
      d.verificationRequests = d.verificationRequests.map((v) =>
        v.id === verId
          ? {
              ...v,
              checklist: v.checklist.map((item) =>
                item.code === code ? { ...item, checked, notes } : item,
              ),
            }
          : v,
      );
      return d;
    });
  }

  adminDecideVerification(
    verId: string,
    decision: Extract<BusinessVerificationState, 'Needs Information' | 'Verified' | 'Rejected' | 'Revoked'>,
    reason: string,
    verifiedScope?: string,
    expiresAt?: string,
  ): OpResult {
    const admin = this.store.currentUser();
    const ver = this.store.state().verificationRequests.find((v) => v.id === verId);
    if (!admin || admin.accountCategory !== 'PlatformAdmin' || !ver) {
      return { ok: false, error: 'Verification case not found.' };
    }
    if (!reason.trim()) return { ok: false, error: 'Decision reason is mandatory for Admin audit trail.' };
    if (decision === 'Verified') {
      const incomplete = ver.checklist.filter((c) => !c.checked);
      if (incomplete.length > 0) {
        return {
          ok: false,
          error: `Complete all ${incomplete.length} remaining Admin verification checklist item(s) before approving.`,
        };
      }
    }

    const now = new Date().toISOString();
    const scopeLabel =
      decision === 'Verified'
        ? verifiedScope?.trim() || 'Business Registration & CIDA Grade Documented (Not Workmanship Guarantee)'
        : `${decision}: ${reason.trim()}`;

    this.store.mutate(
      (d) => {
        d.verificationRequests = d.verificationRequests.map((v) =>
          v.id === verId
            ? {
                ...v,
                verificationState: decision,
                decisionHistory: [
                  {
                    id: `vd_${Date.now()}`,
                    evidenceVersion: v.currentEvidenceVersion,
                    decision,
                    verifiedScope: scopeLabel,
                    expiresAt: decision === 'Verified' ? expiresAt || '2027-11-30' : null,
                    reason: reason.trim(),
                    adminName: admin.fullName,
                    timestamp: now,
                  },
                  ...v.decisionHistory,
                ],
              }
            : v,
        );
        d.organisations = d.organisations.map((o) =>
          o.id === ver.orgId
            ? {
                ...o,
                verificationState: decision,
                verifiedScopeLabel: scopeLabel,
                verificationExpiresAt: decision === 'Verified' ? expiresAt || '2027-11-30' : null,
              }
            : o,
        );
        return d;
      },
      {
        actionType: `VERIFICATION_DECISION_${decision.toUpperCase().replace(/\s+/g, '_')}`,
        targetEntity: 'VerificationRequest',
        targetRecordId: verId,
        details: `Admin set ${ver.companyName} verification -> ${decision}. Account access state unchanged (QA-17).`,
      },
    );

    const org = this.store.state().organisations.find((o) => o.id === ver.orgId);
    if (org) {
      this.store.pushNotification({
        recipientUserId: org.ownerPmUserId,
        title: `Verification Status Updated: ${decision}`,
        message: `${org.legalName}: ${reason.trim()}`,
        category: 'Verification',
        targetRoute: '/contractor/verification',
      });
    }
    this.store.showToast('success', `Verification Marked ${decision}`, `${ver.companyName} updated.`);
    return { ok: true };
  }

  adminPublishAnnouncement(input: {
    title: string;
    messageBody: string;
    targetAudience: PlatformAnnouncement['targetAudience'];
    scheduleDateTime?: string | null;
  }): OpResult {
    const admin = this.store.currentUser();
    if (!admin || admin.accountCategory !== 'PlatformAdmin') return { ok: false, error: 'Admin required.' };
    if (!input.title.trim() || !input.messageBody.trim()) {
      return { ok: false, error: 'Announcement title and body are required.' };
    }
    const isScheduled = Boolean(input.scheduleDateTime?.trim());
    const now = new Date().toISOString();
    const ann: PlatformAnnouncement = {
      id: `ann_${Date.now()}`,
      title: input.title.trim(),
      messageBody: input.messageBody.trim(),
      targetAudience: input.targetAudience,
      status: isScheduled ? 'Scheduled' : 'Published',
      scheduledAt: isScheduled ? input.scheduleDateTime ?? null : null,
      publishedAt: isScheduled ? null : now,
      createdByAdmin: admin.fullName,
    };

    const recipientScope =
      input.targetAudience === 'Contractors'
        ? 'CONTRACTORS'
        : input.targetAudience === 'Project Owners'
          ? 'OWNERS'
          : 'ALL_ACTIVE';

    this.store.mutate(
      (d) => {
        d.announcements = [ann, ...d.announcements];
        if (!isScheduled) {
          d.notifications = [
            {
              id: `ntf_${Date.now()}`,
              recipientUserId: recipientScope,
              title: ann.title,
              message: ann.messageBody,
              category: 'Announcement',
              targetRoute: '/contractor/notifications',
              isRead: false,
              timestamp: now,
            },
            ...d.notifications,
          ];
          d.deliveryRecords = [
            {
              id: `del_${Date.now()}_inapp`,
              notificationId: ann.id,
              title: ann.title,
              recipientName: `${input.targetAudience} Cohort`,
              recipientCategory: input.targetAudience,
              channel: 'InApp',
              deliveryState: 'Sent',
              attemptCount: 1,
              errorCode: null,
              lastAttemptAt: now,
            },
            ...d.deliveryRecords,
          ];
        }
        return d;
      },
      {
        actionType: isScheduled ? 'ANNOUNCEMENT_SCHEDULED' : 'ANNOUNCEMENT_PUBLISHED',
        targetEntity: 'PlatformAnnouncement',
        targetRecordId: ann.id,
        details: `${ann.status} announcement "${ann.title}" to ${ann.targetAudience}.`,
      },
    );
    this.store.showToast('success', isScheduled ? 'Announcement Scheduled' : 'Announcement Published', ann.title);
    return { ok: true };
  }

  /** QA-18: Retries ONLY transport delivery record without duplicating business event or notification record. */
  adminRetryDeliveryRecord(recordId: string): OpResult {
    const rec = this.store.state().deliveryRecords.find((r) => r.id === recordId);
    if (!rec) return { ok: false, error: 'Delivery record not found.' };
    const now = new Date().toISOString();

    this.store.mutate(
      (d) => {
        d.deliveryRecords = d.deliveryRecords.map((item) =>
          item.id === recordId
            ? {
                ...item,
                deliveryState: 'Sent',
                attemptCount: item.attemptCount + 1,
                errorCode: null,
                lastAttemptAt: now,
              }
            : item,
        );
        return d;
      },
      {
        actionType: 'DELIVERY_TRANSPORT_RETRIED',
        targetEntity: 'NotificationDeliveryRecord',
        targetRecordId: recordId,
        details: `Retried transport delivery (${rec.channel}) -> Sent on attempt #${rec.attemptCount + 1}. No duplicate business event emitted (QA-18).`,
      },
    );
    this.store.showToast('success', 'Transport Retry Succeeded', `Record ${recordId} delivered without duplicating business notice.`);
    return { ok: true };
  }

  adminRecordAuditExport(format: 'CSV' | 'JSON', count: number): void {
    this.store.mutate((d) => d, {
      actionType: 'AUDIT_LOG_EXPORTED',
      targetEntity: 'AuditEvent',
      targetRecordId: format,
      details: `Exported ${count} immutable audit records as ${format}.`,
    });
    this.store.showToast('success', `Audit ${format} Exported`, `${count} entries downloaded.`);
  }

  adminUpsertServiceCategory(input: {
    id?: string;
    nameEn: string;
    nameTa: string;
    nameSi: string;
    status: ServiceCategory['status'];
  }): OpResult {
    if (!input.nameEn.trim()) return { ok: false, error: 'English category label is required.' };
    const adminName = this.store.currentUser()?.fullName ?? 'Admin';
    const slug = input.nameEn.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const now = new Date().toISOString();

    this.store.mutate(
      (d) => {
        if (input.id) {
          d.serviceCategories = d.serviceCategories.map((c) =>
            c.id === input.id
              ? { ...c, nameEn: input.nameEn.trim(), nameTa: input.nameTa.trim(), nameSi: input.nameSi.trim(), status: input.status, slug }
              : c,
          );
        } else {
          d.serviceCategories = [
            ...d.serviceCategories,
            {
              id: `cat_${Date.now()}`,
              slug,
              nameEn: input.nameEn.trim(),
              nameTa: input.nameTa.trim() || input.nameEn.trim(),
              nameSi: input.nameSi.trim() || input.nameEn.trim(),
              status: input.status,
            },
          ];
        }
        d.configChangeHistory = [
          {
            id: `cfg_${Date.now()}`,
            configArea: 'Category',
            itemChanged: input.nameEn.trim(),
            previousValue: input.id ? 'Modified' : 'New',
            newValue: `${input.nameEn.trim()} (${input.status})`,
            actorAdminName: adminName,
            timestamp: now,
          },
          ...d.configChangeHistory,
        ];
        return d;
      },
      {
        actionType: 'SERVICE_CATEGORY_UPDATED',
        targetEntity: 'ServiceCategory',
        targetRecordId: slug,
        details: `Updated service taxonomy: ${input.nameEn.trim()} [${input.status}]. Synced across Contractor & Owner dropdowns.`,
      },
    );
    return { ok: true };
  }

  adminSaveNotificationTemplate(tpl: NotificationTemplate): OpResult {
    // Validate balanced {{variables}}
    const openBraces = (tpl.subject + tpl.body).match(/\{\{/g)?.length ?? 0;
    const closeBraces = (tpl.subject + tpl.body).match(/\}\}/g)?.length ?? 0;
    if (openBraces !== closeBraces) {
      return { ok: false, error: 'Template syntax error: Unclosed {{variable}} placeholder detected.' };
    }
    const adminName = this.store.currentUser()?.fullName ?? 'Admin';
    const now = new Date().toISOString();
    const exists = this.store.state().notificationTemplates.some((t) => t.id === tpl.id);
    this.store.mutate(
      (d) => {
        if (exists) {
          d.notificationTemplates = d.notificationTemplates.map((t) =>
            t.id === tpl.id ? { ...tpl, version: t.version + 1, updatedAt: now } : t,
          );
        } else {
          d.notificationTemplates = [
            {
              ...tpl,
              id: tpl.id || `tpl_${Date.now()}`,
              version: 1,
              updatedAt: now,
            },
            ...d.notificationTemplates,
          ];
        }
        d.configChangeHistory = [
          {
            id: `cfg_${Date.now()}`,
            configArea: 'Template',
            itemChanged: tpl.templateKey,
            previousValue: exists ? `v${tpl.version}` : 'New',
            newValue: exists ? `v${tpl.version + 1} (${tpl.status})` : `v1 (${tpl.status})`,
            actorAdminName: adminName,
            timestamp: now,
          },
          ...d.configChangeHistory,
        ];
        return d;
      },
      {
        actionType: exists ? 'NOTIFICATION_TEMPLATE_SAVED' : 'NOTIFICATION_TEMPLATE_CREATED',
        targetEntity: 'NotificationTemplate',
        targetRecordId: tpl.id || tpl.templateKey,
        details: `${exists ? 'Saved' : 'Created'} template ${tpl.templateKey} (${tpl.status}).`,
      },
    );
    this.store.showToast('success', 'Template Saved', `${tpl.name} (${tpl.status}) recorded.`);
    return { ok: true };
  }

  adminSavePolicyDoc(doc: PolicyHelpDoc): OpResult {
    if (!doc.title.trim() || !doc.content.trim()) {
      return { ok: false, error: 'Policy title and text are required.' };
    }
    const adminName = this.store.currentUser()?.fullName ?? 'Admin';
    const now = new Date().toISOString();
    const exists = this.store.state().policies.some((p) => p.id === doc.id);
    const nextStatus = doc.status ?? 'Published';
    this.store.mutate(
      (d) => {
        if (exists) {
          d.policies = d.policies.map((p) =>
            p.id === doc.id ? { ...doc, status: nextStatus, publishedAt: now.slice(0, 10) } : p,
          );
        } else {
          d.policies = [
            {
              ...doc,
              id: doc.id || `pol_${Date.now()}`,
              status: nextStatus,
              publishedAt: now.slice(0, 10),
            },
            ...d.policies,
          ];
        }
        d.configChangeHistory = [
          {
            id: `cfg_${Date.now()}`,
            configArea: 'Policy',
            itemChanged: doc.docType,
            previousValue: exists ? doc.version : 'New',
            newValue: `${doc.version} (${nextStatus})`,
            actorAdminName: adminName,
            timestamp: now,
          },
          ...d.configChangeHistory,
        ];
        return d;
      },
      {
        actionType: 'PLATFORM_POLICY_PUBLISHED',
        targetEntity: 'PolicyHelpDoc',
        targetRecordId: doc.id || doc.title,
        details: `Saved ${doc.docType} ${doc.version} (${nextStatus}).`,
      },
    );
    this.store.showToast('success', 'Policy Record Saved', `${doc.title} (${nextStatus}).`);
    return { ok: true };
  }

  adminUpdateProfile(input: { fullName: string; email: string; phone: string }): OpResult {
    const admin = this.store.currentUser();
    if (!admin || admin.accountCategory !== 'PlatformAdmin') {
      return { ok: false, error: 'Platform Admin authentication required.' };
    }
    if (!input.fullName.trim() || !input.email.trim()) {
      return { ok: false, error: 'Administrator name and email are required.' };
    }
    const now = new Date().toISOString();
    this.store.mutate(
      (d) => {
        d.users = d.users.map((u) =>
          u.id === admin.id
            ? {
                ...u,
                fullName: input.fullName.trim(),
                email: input.email.trim(),
                phone: input.phone.trim(),
              }
            : u,
        );
        d.configChangeHistory = [
          {
            id: `cfg_${Date.now()}`,
            configArea: 'AdminProfile',
            itemChanged: admin.email,
            previousValue: admin.fullName,
            newValue: input.fullName.trim(),
            actorAdminName: input.fullName.trim(),
            timestamp: now,
          },
          ...d.configChangeHistory,
        ];
        return d;
      },
      {
        actionType: 'ADMIN_PROFILE_UPDATED',
        targetEntity: 'UserAccount',
        targetRecordId: admin.id,
        details: `Updated administrator profile details (${input.fullName.trim()} / ${input.email.trim()}).`,
      },
    );
    this.store.showToast('success', 'Profile Updated', 'Administrator profile details saved.');
    return { ok: true };
  }

  adminRevokeSessions(): OpResult {
    const admin = this.store.currentUser();
    if (!admin || admin.accountCategory !== 'PlatformAdmin') {
      return { ok: false, error: 'Platform Admin authentication required.' };
    }
    this.store.mutate(
      (d) => {
        d.users = d.users.map((u) =>
          u.id === admin.id ? { ...u, activeSessionCount: 1, tokenVersion: u.tokenVersion + 1 } : u,
        );
        return d;
      },
      {
        actionType: 'ADMIN_OTHER_SESSIONS_REVOKED',
        targetEntity: 'AdminSession',
        targetRecordId: admin.id,
        details: `${admin.fullName} terminated secondary sessions while retaining active verified console.`,
      },
    );
    this.store.showToast('success', 'Sessions Cleaned', 'Other administrator sessions invalidated.');
    return { ok: true };
  }

  adminUpdatePrivacyControl(key: string, value: string): OpResult {
    const adminName = this.store.currentUser()?.fullName ?? 'Admin';
    const now = new Date().toISOString();
    this.store.mutate(
      (d) => {
        const existing = d.privacyControls.find((p) => p.key === key);
        d.privacyControls = d.privacyControls.map((p) => (p.key === key ? { ...p, value } : p));
        d.configChangeHistory = [
          {
            id: `cfg_${Date.now()}`,
            configArea: 'Privacy',
            itemChanged: key,
            previousValue: existing?.value ?? '',
            newValue: value,
            actorAdminName: adminName,
            timestamp: now,
          },
          ...d.configChangeHistory,
        ];
        return d;
      },
      {
        actionType: 'PRIVACY_CONTROL_UPDATED',
        targetEntity: 'PrivacyControlSetting',
        targetRecordId: key,
        details: `Updated privacy/security setting ${key} = ${value}.`,
      },
    );
    return { ok: true };
  }

  /* ========================================================================
     5. PROTOTYPE DEMO SIMULATOR (OWNER MOBILE ACTIONS — EXPLICIT DEMO TOOLS)
     ======================================================================== */

  simOwnerAcceptsPrivateLink(inviteId: string): OpResult {
    const inv = this.store.state().privateOwnerInvites.find((i) => i.id === inviteId);
    if (!inv) return { ok: false, error: 'Owner invite not found.' };
    const now = new Date().toISOString();
    this.store.mutate(
      (d) => {
        d.privateOwnerInvites = d.privateOwnerInvites.map((item) =>
          item.id === inviteId ? { ...item, status: 'Accepted', respondedAt: now } : item,
        );
        d.projects = d.projects.map((p) =>
          p.id === inv.projectId
            ? {
                ...p,
                ownerUserId: 'usr_owner_charan',
                ownerName: inv.invitedOwnerName,
                ownerLinked: true,
                status: p.status === 'PrivateInternal' ? 'Active' : p.status,
                lastUpdatedAt: now,
              }
            : p,
        );
        return d;
      },
      {
        actionType: 'SIM_OWNER_ACCEPTED_PRIVATE_LINK',
        targetEntity: 'PrivateOwnerInvite',
        targetRecordId: inviteId,
        details: `[Demo Simulator] Owner ${inv.invitedOwnerName} accepted link to private project "${inv.projectTitle}".`,
      },
    );
    this.store.showToast('info', 'Owner Accepted Private Link (Simulated)', `${inv.projectTitle} is now Owner-linked.`);
    return { ok: true };
  }

  simOwnerAwardsQuotation(quotationId: string): OpResult {
    const quote = this.store.state().quotations.find((q) => q.id === quotationId);
    if (!quote) return { ok: false, error: 'Quotation not found.' };
    const project = this.store.state().projects.find((p) => p.id === quote.projectId);
    const org = this.store.state().organisations.find((o) => o.id === quote.contractorOrgId);
    const now = new Date().toISOString();
    const agrDocName = `${(project?.title || quote.projectId).replace(/[^a-zA-Z0-9]+/g, '-')}-CIDA-Agreement-v1.pdf`;

    this.store.mutate(
      (d) => {
        d.quotations = d.quotations.map((q) => {
          if (q.projectId !== quote.projectId) return q;
          if (q.id === quote.id) return { ...q, status: 'Selected' };
          return q.status === 'Submitted' ? { ...q, status: 'NotSelected' } : q;
        });
        const existingAg = d.agreements.find((a) => a.projectId === quote.projectId);
        if (!existingAg) {
          d.agreements = [
            {
              id: `agr_${Date.now()}`,
              projectId: quote.projectId,
              quotationId: quote.id,
              quoteVersion: quote.version,
              contractorOrgId: quote.contractorOrgId,
              contractorName: quote.contractorName,
              version: 1,
              agreedTotalLkr: quote.totalAmountLkr,
              agreementDocumentName: agrDocName,
              ownerConfirmed: true,
              ownerConfirmedAt: now,
              contractorConfirmed: false,
              contractorConfirmedAt: null,
              isActivated: false,
            },
            ...d.agreements,
          ];
        }
        d.projects = d.projects.map((p) =>
          p.id === quote.projectId ? { ...p, status: 'AgreementPending', lastUpdatedAt: now } : p,
        );
        d.projectStatusHistory = [
          {
            id: `psh_${Date.now()}`,
            projectId: quote.projectId,
            oldStatus: project?.status ?? 'Tendering',
            newStatus: 'AgreementPending',
            changedByRole: `ProjectOwner (${project?.ownerName || 'Owner'})`,
            note: `Owner selected Quotation v${quote.version} (LKR ${quote.totalAmountLkr.toLocaleString()}) & confirmed CIDA Agreement.`,
            timestamp: now,
          },
          ...d.projectStatusHistory,
        ];
        return d;
      },
      {
        actionType: 'SIM_OWNER_SELECTED_QUOTATION',
        targetEntity: 'Quotation',
        targetRecordId: quote.id,
        details: `[Owner App Flow] Selected Quotation v${quote.version} (LKR ${quote.totalAmountLkr.toLocaleString()}) -> AgreementPending.`,
      },
    );

    if (org) {
      this.store.pushNotification({
        recipientUserId: org.ownerPmUserId,
        title: `Agreement Ready: ${project?.title || quote.projectId}`,
        message: `${project?.ownerName || 'Owner'} confirmed Quotation v${quote.version} (LKR ${quote.totalAmountLkr.toLocaleString()}). Review & confirm CIDA Agreement to activate site.`,
        category: 'Tender',
        targetRoute: '/contractor/tenders',
      });
    }
    this.store.showToast('info', 'Owner Awarded Quotation', 'CIDA Agreement confirmed by Owner — awaiting Contractor PM sign-off.');
    return { ok: true };
  }

  /** Bridges Flutter Mobile App Project Creation -> Tender Composer / Direct Request directly into Contractor Inbox. */
  simulateOwnerProjectDispatch(input: {
    title: string;
    category: string;
    district: string;
    privateSiteAddress: string;
    sizeDescription: string;
    scopeSummary: string;
    ownerName: string;
    ownerBudgetLkr: number;
    isBudgetDisclosed: boolean;
    requestedStartDate: string;
    targetCompletionDate: string;
    flowMode: 'CompetitiveTender' | 'DirectRequest';
    submissionWindowDays: number;
    acceptanceValidityDays: number;
    sharedDocumentName: string;
    privateNoteDocName?: string;
  }): OpResult<{ projectId: string; invitationId: string }> {
    const org = this.store.currentOrganisation();
    if (!org) return { ok: false, error: 'Active Contractor organization required.' };
    if (!input.title.trim() || !input.scopeSummary.trim()) {
      return { ok: false, error: 'Project title and scope summary are required.' };
    }

    const now = new Date().toISOString();
    const projectId = `proj_mob_${Date.now()}`;
    const invitationId = `inv_mob_${Date.now()}`;
    const isDirect = input.flowMode === 'DirectRequest';
    const expiresDate = new Date(Date.now() + Math.max(1, input.submissionWindowDays) * 86400000).toISOString();
    const awardDate = new Date(Date.now() + (Math.max(1, input.submissionWindowDays) + Math.max(1, input.acceptanceValidityDays)) * 86400000).toISOString();

    const attachments: Project['attachments'] = [];
    if (input.sharedDocumentName.trim()) {
      attachments.push({
        id: `att_sh_${Date.now()}`,
        name: input.sharedDocumentName.trim(),
        type: 'document',
        url: '/assets/images/blueprint_bg.jpg',
        sizeLabel: '2.2 MB',
        isSharedWithContractors: true,
      });
    }
    if (input.privateNoteDocName?.trim()) {
      attachments.push({
        id: `att_prv_${Date.now()}`,
        name: input.privateNoteDocName.trim(),
        type: 'document',
        url: '/assets/images/blueprint_bg.jpg',
        sizeLabel: '0.5 MB',
        isSharedWithContractors: false,
      });
    }

    const newProject: Project = {
      id: projectId,
      title: input.title.trim(),
      category: input.category || 'Residential',
      district: input.district.trim() || 'Kandy, Sri Lanka',
      privateSiteAddress: 'Confidential (Revealed Post-Award)',
      unlockedSiteAddress: input.privateSiteAddress.trim() || `Plot 14, ${input.district.trim() || 'Kandy'}`,
      sizeDescription: input.sizeDescription.trim() || '2,800 sq.ft (2 Floors)',
      scopeSummary: input.scopeSummary.trim(),
      ownerUserId: 'usr_owner_charan',
      ownerName: input.ownerName.trim() || 'Charan Perera',
      awardedOrgId: null,
      awardedContractorName: null,
      originType: 'OwnerOriginated',
      ownerLinked: true,
      ownerBudgetLkr: Math.max(0, Number(input.ownerBudgetLkr) || 18500000),
      isBudgetDisclosed: input.isBudgetDisclosed,
      originalContractLkr: null,
      approvedContractLkr: null,
      requestedStartDate: input.requestedStartDate || '2026-12-15',
      targetCompletionDate: input.targetCompletionDate || '2027-09-15',
      status: isDirect ? 'DirectRequest' : 'Tendering',
      coverImageUrl: '/projects/coastal_villa.jpg',
      attachments,
      scopeVersion: 1,
      agreementVersion: 0,
      reportedProgressPercent: 0,
      acceptedProgressPercent: 0,
      lastUpdatedAt: now,
      createdAt: now,
    };

    const newInvitation: TenderInvitation = {
      id: invitationId,
      projectId,
      projectTitle: newProject.title,
      projectDistrict: newProject.district,
      projectCategory: newProject.category,
      contractorOrgId: org.id,
      contractorName: org.legalName,
      isDirectRequest: isDirect,
      scopeVersion: 1,
      acknowledgedScopeVersion: 1,
      submissionWindowDays: Math.max(1, input.submissionWindowDays || 5),
      acceptanceValidityDays: Math.max(1, input.acceptanceValidityDays || 10),
      sentAt: now,
      expiresAt: expiresDate,
      awardClosesAt: awardDate,
      status: 'PendingResponse',
      ownerBudgetDisclosedLkr: input.isBudgetDisclosed ? newProject.ownerBudgetLkr : null,
      addendumNotes: [],
    };

    this.store.mutate(
      (d) => {
        d.projects = [newProject, ...d.projects];
        d.tenderInvitations = [newInvitation, ...d.tenderInvitations];
        d.projectStatusHistory = [
          {
            id: `psh_mob_${Date.now()}`,
            projectId,
            oldStatus: 'TenderReady',
            newStatus: newProject.status,
            changedByRole: `ProjectOwner (${newProject.ownerName})`,
            note: `${isDirect ? 'Direct 1-on-1 request' : 'Competitive tender invitation'} created via Owner Mobile App.`,
            timestamp: now,
          },
          ...d.projectStatusHistory,
        ];
        return d;
      },
      {
        actionType: isDirect ? 'OWNER_DIRECT_REQUEST_DISPATCHED' : 'OWNER_TENDER_DISPATCHED',
        targetEntity: 'TenderInvitation',
        targetRecordId: invitationId,
        details: `Owner ${newProject.ownerName} created "${newProject.title}" (${newProject.district}) -> ${org.legalName}.`,
      },
    );

    this.store.pushNotification({
      recipientUserId: org.ownerPmUserId,
      title: `${isDirect ? 'Direct 1-on-1 Request' : 'Tender Invitation'}: ${newProject.title}`,
      message: `${newProject.ownerName} shared ${newProject.sizeDescription} (${newProject.district}) scope brief. Respond within ${newInvitation.submissionWindowDays} days.`,
      category: 'Tender',
      targetRoute: '/contractor/tenders',
    });

    this.store.showToast(
      'success',
      isDirect ? 'Direct Request Received' : 'Tender Invitation Received',
      `"${newProject.title}" synced from Owner intake.`,
    );
    return { ok: true, data: { projectId, invitationId } };
  }

  simOwnerAcceptsMilestone(milestoneId: string): OpResult {
    const ms = this.store.state().milestones.find((m) => m.id === milestoneId);
    if (!ms) return { ok: false, error: 'Milestone not found.' };
    const now = new Date().toISOString();
    this.store.mutate(
      (d) => {
        d.milestones = d.milestones.map((m) =>
          m.id === milestoneId
            ? { ...m, status: 'Accepted', percentComplete: 100, acceptedDate: now.slice(0, 10) }
            : m,
        );
        const list = d.milestones.filter((m) => m.projectId === ms.projectId);
        const totalWeight = list.reduce((s, m) => s + m.weightPct, 0) || 100;
        const acceptedPct = Math.round(
          list.reduce((s, m) => s + (m.status === 'Accepted' ? (100 * m.weightPct) / totalWeight : 0), 0),
        );
        const reportedPct = Math.round(
          list.reduce((s, m) => s + (m.percentComplete * m.weightPct) / totalWeight, 0),
        );
        d.projects = d.projects.map((p) =>
          p.id === ms.projectId
            ? {
                ...p,
                acceptedProgressPercent: Math.min(100, acceptedPct),
                reportedProgressPercent: Math.max(acceptedPct, Math.min(100, reportedPct)),
                lastUpdatedAt: now,
              }
            : p,
        );
        return d;
      },
      {
        actionType: 'SIM_OWNER_ACCEPTED_MILESTONE',
        targetEntity: 'Milestone',
        targetRecordId: milestoneId,
        details: `[Demo Simulator] Owner verified & accepted "${ms.title}". Accepted Progress updated.`,
      },
    );
    return { ok: true };
  }

  simOwnerPaysClaim(claimId: string, amountSentLkr: number, refNo: string): OpResult {
    const clm = this.store.state().claims.find((c) => c.id === claimId);
    if (!clm) return { ok: false, error: 'Claim not found.' };
    const now = new Date().toISOString().slice(0, 10);
    const pay: ExternalPaymentRecord = {
      id: `pay_${Date.now()}`,
      projectId: clm.projectId,
      claimId: clm.id,
      amountSentLkr: Number(amountSentLkr),
      dateSent: now,
      paymentMethod: 'Commercial Bank LankaPay Transfer',
      referenceNumber: refNo.trim() || `LKP-${Math.floor(10000 + Math.random() * 89999)}`,
      amountAcknowledgedLkr: null,
      acknowledgedAt: null,
      contractorAcknowledged: false,
      isDiscrepancy: false,
    };

    this.store.mutate(
      (d) => {
        d.claims = d.claims.map((c) => (c.id === claimId ? { ...c, status: 'PaidSent' } : c));
        d.payments = [pay, ...d.payments];
        return d;
      },
      {
        actionType: 'SIM_OWNER_LOGGED_EXTERNAL_PAYMENT',
        targetEntity: 'ExternalPaymentRecord',
        targetRecordId: pay.id,
        details: `[Demo Simulator] Owner marked PaidSent LKR ${pay.amountSentLkr.toLocaleString()} for claim ${clm.id}. Contractor ack pending.`,
      },
    );
    this.store.showToast('info', 'Owner Logged External Payment (Sim)', `Confirm or dispute receipt in Finance tab.`);
    return { ok: true };
  }

  requestMaterialProcurementClaim(decisionId: string, amountLkr: number, justification?: string): OpResult {
    const user = this.store.currentUser();
    if (!user || user.accountCategory !== 'ContractorPM') {
      return { ok: false, error: 'Only the Contractor PM can submit material procurement claims.' };
    }
    const dec = this.store.state().ownerDecisions.find((d) => d.id === decisionId);
    if (!dec) return { ok: false, error: 'Selection decision item not found.' };
    if (!dec.isDecided) {
      return { ok: false, error: 'Project Owner must first confirm the material selection before a claim can be submitted.' };
    }
    const amount = Math.max(0, Number(amountLkr) || 0);
    if (amount <= 0) {
      return { ok: false, error: 'Please enter a valid material procurement claim amount in LKR.' };
    }

    const ms = this.store.state().milestones.find((m) => m.projectId === dec.projectId) ?? this.store.state().milestones[0];
    const claimId = `clm_mat_${Date.now()}`;
    const claim: MilestoneClaim = {
      id: claimId,
      projectId: dec.projectId,
      milestoneId: ms?.id ?? 'ms_01',
      milestoneTitle: `${ms?.title ?? 'Active Milestone'} (Material Advance: ${dec.selectedOptionName || dec.title})`,
      claimAmountLkr: amount,
      plannedBaseCostLkr: amount,
      variationExtraCostLkr: 0,
      unforeseenExtraCostLkr: 0,
      extraCostReason: justification?.trim() || `Procurement advance for confirmed material: ${dec.selectedOptionName || dec.title}`,
      supportingEvidenceTitle: `Material Procurement Spec: ${dec.selectedOptionName || dec.title}`,
      evidenceFiles: ['Material-Specification-Signoff.pdf'],
      status: 'Submitted',
      submittedAt: new Date().toISOString(),
    };

    this.store.mutate(
      (d) => {
        d.claims = [claim, ...d.claims];
        d.ownerDecisions = d.ownerDecisions.map((item) =>
          item.id === decisionId
            ? {
                ...item,
                claimId,
                claimStatus: 'ClaimSubmitted',
                claimedAmountLkr: amount,
              }
            : item,
        );
        return d;
      },
      {
        actionType: 'MATERIAL_PROCUREMENT_CLAIM_SUBMITTED',
        targetEntity: 'MilestoneClaim',
        targetRecordId: claimId,
        details: `Contractor PM requested material procurement advance of LKR ${amount.toLocaleString()} for "${dec.selectedOptionName || dec.title}". Vendor PO will wait for Owner funding.`,
      },
    );

    this.store.pushNotification({
      recipientUserId: 'OWNERS',
      category: 'Approvals',
      title: `Material Advance Claim (LKR ${amount.toLocaleString()})`,
      message: `Contractor submitted a material advance claim for "${dec.selectedOptionName || dec.title}". Please approve and release payment to unlock vendor procurement.`,
      targetRoute: `/contractor/projects/${dec.projectId}?tab=finance`,
    });
    this.store.showToast('success', 'Material Advance Claim Sent', `Claim of LKR ${amount.toLocaleString()} sent to Owner. Order will be placed once payment is received.`);
    return { ok: true };
  }

  simOwnerTransfersMaterialAdvance(
    decisionId: string,
    bankName: string = 'Commercial Bank of Ceylon',
    referenceNumber?: string,
  ): OpResult {
    const dec = this.store.state().ownerDecisions.find((d) => d.id === decisionId);
    if (!dec || !dec.claimId) return { ok: false, error: 'Claimed decision not found.' };
    const amount = dec.claimedAmountLkr || 450000;
    const now = new Date().toISOString().slice(0, 10);
    const payRef = referenceNumber?.trim() || `TXN-${Math.floor(100000 + Math.random() * 899999)}`;

    const pay: ExternalPaymentRecord = {
      id: `pay_${Date.now()}`,
      projectId: dec.projectId,
      claimId: dec.claimId,
      amountSentLkr: amount,
      dateSent: now,
      paymentMethod: bankName,
      referenceNumber: payRef,
      amountAcknowledgedLkr: null,
      acknowledgedAt: null,
      contractorAcknowledged: false, // PM must check statement before verifying!
      isDiscrepancy: false,
    };

    this.store.mutate(
      (d) => {
        d.claims = d.claims.map((c) => (c.id === dec.claimId ? { ...c, status: 'PaidSent' } : c));
        d.payments = [pay, ...d.payments];
        d.ownerDecisions = d.ownerDecisions.map((item) =>
          item.id === decisionId
            ? {
                ...item,
                claimStatus: 'PaymentSent',
                paymentBankName: bankName,
                paymentReferenceNumber: payRef,
                paymentSentDate: now,
              }
            : item,
        );
        return d;
      },
      {
        actionType: 'OWNER_TRANSFERRED_MATERIAL_ADVANCE',
        targetEntity: 'ExternalPaymentRecord',
        targetRecordId: pay.id,
        details: `Owner transferred advance LKR ${amount.toLocaleString()} via ${bankName} (Ref: ${payRef}) for "${dec.selectedOptionName || dec.title}". Awaiting PM bank ledger verification.`,
      },
    );

    this.store.pushNotification({
      recipientUserId: 'CONTRACTORS',
      category: 'Finance',
      title: `Advance Payment Sent: LKR ${amount.toLocaleString()}`,
      message: `Owner transferred advance payment via ${bankName} (Ref: ${payRef}) for "${dec.selectedOptionName || dec.title}". Please verify bank statement credit.`,
      targetRoute: `/contractor/projects/${dec.projectId}?tab=materials`,
    });

    this.store.showToast('info', 'Owner Advance Transferred', `Owner sent LKR ${amount.toLocaleString()} via ${bankName} (${payRef}). Please verify company bank statement.`);
    return { ok: true };
  }

  verifyMaterialAdvancePayment(decisionId: string): OpResult {
    const user = this.store.currentUser();
    if (user?.accountCategory !== 'ContractorPM') {
      return { ok: false, error: 'Only Contractor PM can verify external bank receipts.' };
    }
    const dec = this.store.state().ownerDecisions.find((d) => d.id === decisionId);
    if (!dec || !dec.claimId) return { ok: false, error: 'Claimed decision not found.' };
    const amount = dec.claimedAmountLkr || 450000;
    const now = new Date().toISOString().slice(0, 10);

    this.store.mutate(
      (d) => {
        d.claims = d.claims.map((c) => (c.id === dec.claimId ? { ...c, status: 'PaidAcknowledged' } : c));
        d.payments = d.payments.map((p) =>
          p.claimId === dec.claimId
            ? {
                ...p,
                contractorAcknowledged: true,
                acknowledgedAt: now,
                amountAcknowledgedLkr: p.amountSentLkr,
              }
            : p,
        );
        d.ownerDecisions = d.ownerDecisions.map((item) =>
          item.id === decisionId
            ? {
                ...item,
                claimStatus: 'PaymentReceived',
              }
            : item,
        );
        return d;
      },
      {
        actionType: 'PM_VERIFIED_MATERIAL_ADVANCE',
        targetEntity: 'ExternalPaymentRecord',
        targetRecordId: dec.claimId,
        details: `Contractor PM verified bank credit of LKR ${amount.toLocaleString()} for "${dec.selectedOptionName || dec.title}". Funds cleared. Vendor PO unlocked.`,
      },
    );

    this.store.pushNotification({
      recipientUserId: 'OWNERS',
      category: 'Finance',
      title: 'Material Advance Payment Verified',
      message: `Contractor PM verified receipt of LKR ${amount.toLocaleString()} in company bank account. Vendor order has been released.`,
      targetRoute: `/project/${dec.projectId}/actions/decisions`,
    });

    this.store.showToast('success', 'Payment Verified & Cleared', `LKR ${amount.toLocaleString()} verified in bank account. Vendor PO is now unlocked!`);
    return { ok: true };
  }

  simOwnerPaysMaterialClaim(decisionId: string): OpResult {
    return this.simOwnerTransfersMaterialAdvance(decisionId);
  }

  simOwnerDecidesVariation(variationId: string, approve: boolean): OpResult {
    const v = this.store.state().variations.find((item) => item.id === variationId);
    if (!v) return { ok: false, error: 'Variation not found.' };
    const now = new Date().toISOString();

    this.store.mutate(
      (d) => {
        const shouldApplyBaseline = approve && !v.appliedToBaseline && v.assessedCostImpactLkr !== null;
        d.variations = d.variations.map((item) =>
          item.id === variationId
            ? {
                ...item,
                status: approve ? 'Approved' : 'Rejected',
                appliedToBaseline: approve ? true : item.appliedToBaseline,
                decidedAt: now,
              }
            : item,
        );
        if (shouldApplyBaseline) {
          d.projects = d.projects.map((p) =>
            p.id === v.projectId
              ? {
                  ...p,
                  approvedContractLkr: (p.approvedContractLkr ?? p.originalContractLkr ?? 0) + (v.assessedCostImpactLkr ?? 0),
                  lastUpdatedAt: now,
                }
              : p,
          );
        }
        return d;
      },
      {
        actionType: approve ? 'SIM_OWNER_APPROVED_VARIATION' : 'SIM_OWNER_REJECTED_VARIATION',
        targetEntity: 'VariationRequest',
        targetRecordId: variationId,
        details: `[Demo Simulator] Owner ${approve ? 'approved' : 'rejected'} variation "${v.workItem}".`,
      },
    );
    return { ok: true };
  }

  simOwnerClosesOrReopensIssue(issueId: string, acceptResolution: boolean, reopenReason?: string): OpResult {
    const iss = this.store.state().issues.find((i) => i.id === issueId);
    if (!iss) return { ok: false, error: 'Issue not found.' };
    const now = new Date().toISOString();

    this.store.mutate(
      (d) => {
        d.issues = d.issues.map((item) =>
          item.id === issueId
            ? {
                ...item,
                status: acceptResolution ? 'ResolvedAccepted' : 'Reopened',
                reopenReason: acceptResolution ? null : reopenReason?.trim() || 'Reopened by Owner inspection.',
                resolvedAt: acceptResolution ? now.slice(0, 10) : null,
                discussionThread: [
                  ...item.discussionThread,
                  {
                    id: `imsg_${Date.now()}`,
                    senderRole: 'Owner',
                    senderName: 'Charan Perera (Owner Sim)',
                    text: acceptResolution
                      ? 'Verified on site and accepted resolution.'
                      : `Reopened issue: ${reopenReason?.trim() || 'Additional rectification needed.'}`,
                    timestamp: now,
                  },
                ],
              }
            : item,
        );
        return d;
      },
      {
        actionType: acceptResolution ? 'SIM_OWNER_CLOSED_ISSUE' : 'SIM_OWNER_REOPENED_ISSUE',
        targetEntity: 'SiteIssue',
        targetRecordId: issueId,
        details: `[Demo Simulator] Owner marked issue "${iss.title}" -> ${acceptResolution ? 'ResolvedAccepted' : 'Reopened'}.`,
      },
    );
    return { ok: true };
  }

  simOwnerDecidesHandover(handoverId: string, accept: boolean, returnReason?: string): OpResult {
    const ho = this.store.state().handovers.find((h) => h.id === handoverId);
    if (!ho) return { ok: false, error: 'Handover package not found.' };
    const now = new Date().toISOString().slice(0, 10);

    this.store.mutate(
      (d) => {
        d.handovers = d.handovers.map((h) =>
          h.id === handoverId
            ? {
                ...h,
                status: accept ? 'Acknowledged' : 'ReturnedForCompletion',
                acknowledgedAt: accept ? now : null,
                returnReason: accept ? null : returnReason?.trim() || 'Pending warranty item.',
              }
            : h,
        );
        if (accept) {
          d.projects = d.projects.map((p) =>
            p.id === ho.projectId ? { ...p, status: 'HandedOver' } : p,
          );
        }
        return d;
      },
      {
        actionType: accept ? 'SIM_OWNER_ACCEPTED_HANDOVER' : 'SIM_OWNER_RETURNED_HANDOVER',
        targetEntity: 'DigitalHandover',
        targetRecordId: handoverId,
        details: `[Demo Simulator] Owner ${accept ? 'accepted handover -> HandedOver' : 'returned handover for completion'}.`,
      },
    );
    return { ok: true };
  }

  simExpirePendingTenders(): void {
    this.store.mutate(
      (d) => {
        d.tenderInvitations = d.tenderInvitations.map((t) =>
          t.status === 'PendingResponse' && new Date(t.expiresAt).getTime() < Date.now()
            ? { ...t, status: 'Expired' }
            : t,
        );
        return d;
      },
      {
        actionType: 'SIM_MOCK_CLOCK_EXPIRY_RUN',
        targetEntity: 'TenderInvitation',
        targetRecordId: 'batch',
        details: '[Demo Simulator] Checked tender submission windows and expired overdue invitations.',
      },
    );
    this.store.showToast('info', 'Mock Clock Evaluated', 'Checked tender windows & updated overdue invitations.');
  }
}

