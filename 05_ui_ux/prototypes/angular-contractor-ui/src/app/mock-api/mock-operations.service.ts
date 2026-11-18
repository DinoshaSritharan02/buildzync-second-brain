import { Injectable, inject } from '@angular/core';
import { BuildZyncStoreService } from '../data/buildzync-store.service';
import { BuildZyncStateSnapshot } from '../data/seed-data';
import {
  AttendanceMusterVerification,
  AttendanceRecord,
  DailySiteReport,
  Milestone,
  MilestoneSnapshot,
  NotificationDeliveryRecord,
  PortfolioBuildItem,
  PrivateOwnerInvite,
  Project,
  ProjectTask,
  Quotation,
  QuotationLineItem,
  StaffAssignment,
  StaffInvitation,
  TaskChatMessage,
  TechnicalRfi,
  UserAccount,
  WorkPackage,
  WorkforceMember,
} from '../data/models';

export interface OpResult<T = void> {
  ok: boolean;
  error?: string;
  data?: T;
}

@Injectable({ providedIn: 'root' })
export class MockOperationsService {
  private readonly store = inject(BuildZyncStoreService);

  /* ---------------- C-03: Company Profile & Verification ---------------- */

  updateOrganisationProfile(
    orgId: string,
    patch: {
      tradingName: string;
      locationSummary: string;
      headOfficeAddress?: string;
      bio: string;
      serviceCategories: string[];
      serviceDistricts: string[];
      experienceYears: number;
      coverImageUrl?: string;
    },
  ): OpResult {
    if (!patch.tradingName.trim()) {
      return { ok: false, error: 'Trading name is required.' };
    }
    this.store.mutate(
      (d) => {
        d.organisations = d.organisations.map((o) =>
          o.id === orgId
            ? {
                ...o,
                tradingName: patch.tradingName.trim(),
                locationSummary: patch.locationSummary.trim(),
                headOfficeAddress: patch.headOfficeAddress?.trim() || o.headOfficeAddress,
                bio: patch.bio.trim(),
                serviceCategories: patch.serviceCategories,
                serviceDistricts: patch.serviceDistricts,
                experienceYears: Math.max(0, Number(patch.experienceYears) || 0),
                coverImageUrl: patch.coverImageUrl ?? o.coverImageUrl,
              }
            : o,
        );
        return d;
      },
      {
        actionType: 'ORG_PROFILE_UPDATED',
        targetEntity: 'Organisation',
        targetRecordId: orgId,
        details: `Updated public directory profile (${patch.tradingName.trim()}) and service taxonomy.`,
      },
    );
    this.store.showToast('success', 'Company Profile Saved', 'Changes synced to Contractor profile.');
    return { ok: true };
  }

  addPortfolioProject(orgId: string, item: Omit<PortfolioBuildItem, 'id'>): OpResult {
    if (!item.title.trim()) return { ok: false, error: 'Portfolio project title is required.' };
    const newItem: PortfolioBuildItem = { ...item, id: `pf_${Date.now()}` };
    this.store.mutate(
      (d) => {
        d.organisations = d.organisations.map((o) =>
          o.id === orgId ? { ...o, portfolio: [newItem, ...o.portfolio] } : o,
        );
        return d;
      },
      {
        actionType: 'ORG_PORTFOLIO_ADDED',
        targetEntity: 'Organisation',
        targetRecordId: orgId,
        details: `Added portfolio showcase "${newItem.title}".`,
      },
    );
    return { ok: true };
  }

  removePortfolioProject(orgId: string, portfolioId: string): void {
    this.store.mutate(
      (d) => {
        d.organisations = d.organisations.map((o) =>
          o.id === orgId
            ? { ...o, portfolio: o.portfolio.filter((p) => p.id !== portfolioId) }
            : o,
        );
        return d;
      },
      {
        actionType: 'ORG_PORTFOLIO_REMOVED',
        targetEntity: 'Organisation',
        targetRecordId: orgId,
        details: `Removed portfolio item ${portfolioId}.`,
      },
    );
  }

  submitVerificationEvidence(
    orgId: string,
    files: { docType: string; fileName: string; sizeLabel: string }[],
    appealStatement?: string,
  ): OpResult {
    if (files.length === 0) {
      return { ok: false, error: 'Attach at least one registration or CIDA document.' };
    }
    const org = this.store.state().organisations.find((o) => o.id === orgId);
    const pm = this.store.currentUser();
    if (!org || !pm) return { ok: false, error: 'Organisation context missing.' };

    const now = new Date().toISOString();
    const isAppeal = org.verificationState === 'Rejected' || org.verificationState === 'Revoked';
    const nextVerState = isAppeal ? 'Appealed' : 'Pending Review';

    this.store.mutate(
      (d) => {
        const existing = d.verificationRequests.find((v) => v.orgId === orgId);
        if (existing) {
          const nextVersion = existing.currentEvidenceVersion + 1;
          d.verificationRequests = d.verificationRequests.map((v) =>
            v.orgId === orgId
              ? {
                  ...v,
                  verificationState: nextVerState,
                  currentEvidenceVersion: nextVersion,
                  evidenceHistory: [
                    { version: nextVersion, uploadedAt: now, files },
                    ...v.evidenceHistory,
                  ],
                  appealStatement: appealStatement?.trim() || v.appealStatement,
                  submittedAt: now,
                }
              : v,
          );
        } else {
          d.verificationRequests = [
            {
              id: `VER-${Date.now().toString().slice(-6)}`,
              orgId,
              companyName: org.legalName,
              applicantName: pm.fullName,
              applicantEmail: pm.email,
              businessRegNo: org.businessRegNo,
              cidaGrade: org.cidaGrade,
              accountStateSnapshot: pm.accountState,
              verificationState: nextVerState,
              currentEvidenceVersion: 1,
              evidenceHistory: [{ version: 1, uploadedAt: now, files }],
              checklist: [
                { code: 'CHK-REG', label: 'Legal name & Registrar No. match uploaded ROC certificate', checked: false, notes: '' },
                { code: 'CHK-CIDA', label: 'CIDA grade & expiry date valid within active cycle', checked: false, notes: '' },
                { code: 'CHK-DIR', label: 'Primary PM signatory identity matches company authority', checked: false, notes: '' },
              ],
              decisionHistory: [],
              appealStatement: appealStatement?.trim(),
              submittedAt: now,
            },
            ...d.verificationRequests,
          ];
        }
        d.organisations = d.organisations.map((o) =>
          o.id === orgId ? { ...o, verificationState: nextVerState } : o,
        );
        return d;
      },
      {
        actionType: isAppeal ? 'VERIFICATION_APPEAL_SUBMITTED' : 'VERIFICATION_EVIDENCE_SUBMITTED',
        targetEntity: 'VerificationRequest',
        targetRecordId: orgId,
        details: `${org.legalName} submitted evidence bundle (${files.length} file(s)) -> ${nextVerState}.`,
      },
    );

    const admin = this.store.state().users.find((u) => u.accountCategory === 'PlatformAdmin');
    if (admin) {
      this.store.pushNotification({
        recipientUserId: admin.id,
        title: `Verification Submission: ${org.legalName}`,
        message: `${nextVerState} — ${files.length} document(s) uploaded for Admin review.`,
        category: 'Verification',
        targetRoute: '/admin/verification',
      });
    }
    this.store.showToast('success', 'Submitted for Verification', `Status updated to ${nextVerState}.`);
    return { ok: true };
  }

  /* ---------------- C-14 & STAFF-J01..05: Internal Staff Lifecycle ---------------- */

  registerSiteSupervisorAccount(input: {
    fullName: string;
    email: string;
    phone: string;
    assignedProjectIds: string[];
    packageScope: string;
    temporaryPassword?: string;
  }): OpResult<{ user: UserAccount; temporaryPassword: string; emailBodyPreview: string }> {
    const pm = this.store.currentUser();
    const org = this.store.currentOrganisation();
    if (!pm || !org || pm.accountCategory !== 'ContractorPM') {
      return { ok: false, error: 'Only Main Contractor / PM can register Site Supervisors.' };
    }
    const cleanEmail = input.email.trim().toLowerCase();
    if (!input.fullName.trim() || !cleanEmail) {
      return { ok: false, error: 'Supervisor full name and login email are required.' };
    }
    if (input.assignedProjectIds.length === 0) {
      return { ok: false, error: 'Assign at least one active project site for workspace access.' };
    }
    const existing = this.store.state().users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      return { ok: false, error: `An account with email "${cleanEmail}" is already registered.` };
    }

    const tempPassword =
      input.temporaryPassword?.trim() || `BzSup#${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();
    const newUserId = `usr_sup_${Date.now()}`;
    const newUser: UserAccount = {
      id: newUserId,
      fullName: input.fullName.trim(),
      email: cleanEmail,
      phone: input.phone.trim() || '+94 77 000 0000',
      accountCategory: 'SiteSupervisor',
      accountState: 'Active',
      organisationId: org.id,
      organisationName: org.legalName,
      registeredAt: now,
      lastLoginAt: now,
      mfaEnabled: false,
      tokenVersion: 1,
      preferredLocale: 'en',
      avatarUrl: null,
      activeSessionCount: 0,
      failedLoginAttempts: 0,
      titleLabel: 'Site Supervisor (Field Operations)',
      tempPassword,
      mustChangePassword: true,
      passwordValue: tempPassword,
    };

    const projectMap = new Map(this.store.state().projects.map((p) => [p.id, p]));
    const newAssignments: StaffAssignment[] = [];
    for (let idx = 0; idx < input.assignedProjectIds.length; idx++) {
      const proj = projectMap.get(input.assignedProjectIds[idx]);
      if (!proj) continue;
      newAssignments.push({
        id: `asgn_${Date.now()}_${idx}`,
        orgId: org.id,
        userId: newUserId,
        userName: newUser.fullName,
        userEmail: newUser.email,
        role: 'SiteSupervisor',
        projectId: proj.id,
        projectTitle: proj.title,
        packageScope: input.packageScope.trim() || 'Site Attendance, Daily Logs & Gate Receipts',
        canAttestReceipt: true,
        canSubmitDailyReport: true,
        status: 'Active',
        assignedAt: now,
      });
    }

    const emailBodyPreview = `Hello ${newUser.fullName}, your Site Supervisor login for ${org.legalName} has been created. Sign in at BuildZync Portal using Email: ${newUser.email} and Temporary Password: ${tempPassword}. You will be required to change this password on your first login to activate your account.`;

    const notifId = `ntf_sup_${Date.now()}`;
    const deliveryRec: NotificationDeliveryRecord = {
      id: `dlv_staff_${Date.now()}`,
      notificationId: notifId,
      title: `Login Credentials Sent to ${newUser.fullName} (${newUser.email})`,
      recipientName: `${newUser.fullName} (${newUser.email})`,
      recipientCategory: 'SiteSupervisor',
      channel: 'Email',
      deliveryState: 'Sent',
      attemptCount: 1,
      errorCode: null,
      lastAttemptAt: now,
    };

    this.store.mutate(
      (d) => {
        d.users = [...d.users, newUser];
        d.staffAssignments = [...newAssignments, ...d.staffAssignments];
        d.deliveryRecords = [deliveryRec, ...d.deliveryRecords];
        d.notifications = [
          {
            id: notifId,
            recipientUserId: newUserId,
            title: 'Your Site Supervisor Account is Ready',
            message: `Temporary password sent to ${newUser.email}. Change password on first login.`,
            category: 'Governance',
            targetRoute: '/auth',
            isRead: false,
            timestamp: now,
          },
          ...d.notifications,
        ];
        return d;
      },
      {
        actionType: 'STAFF_SUPERVISOR_REGISTERED',
        targetEntity: 'UserAccount',
        targetRecordId: newUserId,
        details: `PM ${pm.fullName} registered Site Supervisor ${newUser.fullName} (${newUser.email}) across ${newAssignments.length} project(s) and dispatched temporary login credentials.`,
      },
    );

    this.store.showToast(
      'success',
      'Supervisor Account & Credentials Sent',
      `Login and temporary password emailed to ${newUser.email}.`,
    );
    return { ok: true, data: { user: newUser, temporaryPassword: tempPassword, emailBodyPreview } };
  }

  resetSupervisorTemporaryPassword(userId: string): OpResult<{ temporaryPassword: string }> {
    const pm = this.store.currentUser();
    const target = this.store.state().users.find((u) => u.id === userId);
    if (!pm || pm.accountCategory !== 'ContractorPM' || !target || target.accountCategory !== 'SiteSupervisor') {
      return { ok: false, error: 'Only Contractor PM can reset Site Supervisor temporary credentials.' };
    }
    const newTemp = `BzSup#${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();
    this.store.mutate(
      (d) => {
        d.users = d.users.map((u) =>
          u.id === userId
            ? {
                ...u,
                tempPassword: newTemp,
                passwordValue: newTemp,
                mustChangePassword: true,
                tokenVersion: u.tokenVersion + 1,
              }
            : u,
        );
        d.deliveryRecords = [
          {
            id: `dlv_rst_${Date.now()}`,
            notificationId: `ntf_rst_${Date.now()}`,
            title: `Fresh Temporary Password Sent to ${target.email}`,
            recipientName: `${target.fullName} (${target.email})`,
            recipientCategory: 'SiteSupervisor',
            channel: 'Email',
            deliveryState: 'Sent',
            attemptCount: 1,
            errorCode: null,
            lastAttemptAt: now,
          },
          ...d.deliveryRecords,
        ];
        return d;
      },
      {
        actionType: 'STAFF_TEMP_PASSWORD_REISSUED',
        targetEntity: 'UserAccount',
        targetRecordId: userId,
        details: `Re-issued temporary password to Site Supervisor ${target.fullName} (${target.email}).`,
      },
    );
    this.store.showToast('info', 'Temporary Password Sent', `Fresh temporary password emailed to ${target.email}.`);
    return { ok: true, data: { temporaryPassword: newTemp } };
  }

  inviteStaffMember(input: {
    inviteeName: string;
    inviteeEmail: string;
    inviteePhone: string;
    role: 'SiteEngineer' | 'SiteSupervisor';
    assignedProjectIds: string[];
    packageScope: string;
  }): OpResult<StaffInvitation> {
    const pm = this.store.currentUser();
    const org = this.store.currentOrganisation();
    if (!pm || !org || pm.accountCategory !== 'ContractorPM') {
      return { ok: false, error: 'Only Main Contractor / PM can invite internal technical or supervisory staff.' };
    }
    if (!input.inviteeName.trim() || !input.inviteeEmail.trim()) {
      return { ok: false, error: 'Invitee name and email are required.' };
    }
    if (input.assignedProjectIds.length === 0) {
      return { ok: false, error: 'Assign at least one project site for scoped access.' };
    }

    const now = new Date();
    const exp = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const tokenPrefix = input.role === 'SiteEngineer' ? 'ENG' : 'SUP';
    const token = `INV-${tokenPrefix}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    const invitation: StaffInvitation = {
      id: `stinv_${Date.now()}`,
      orgId: org.id,
      orgName: org.legalName,
      inviteeName: input.inviteeName.trim(),
      inviteeEmail: input.inviteeEmail.trim().toLowerCase(),
      inviteePhone: input.inviteePhone.trim() || '+94 77 000 0000',
      role: input.role,
      assignedProjectIds: input.assignedProjectIds,
      packageScope: input.packageScope.trim() || 'Assigned site scope & field coordination',
      canAttestReceipt: input.role === 'SiteSupervisor',
      status: 'PendingInvite',
      invitedByPmName: pm.fullName,
      invitedAt: now.toISOString(),
      expiresAt: exp.toISOString(),
      token,
    };

    this.store.mutate(
      (d) => {
        d.staffInvitations = [invitation, ...d.staffInvitations];
        return d;
      },
      {
        actionType: 'STAFF_INVITATION_CREATED',
        targetEntity: 'StaffInvitation',
        targetRecordId: invitation.id,
        details: `Invited ${invitation.inviteeName} as ${invitation.role} (Token: ${token}) for ${input.assignedProjectIds.length} project(s).`,
      },
    );

    this.store.showToast('success', 'Staff Invitation Issued', `Share token ${token} or open onboarding link directly.`);
    return { ok: true, data: invitation };
  }

  manageStaffInvitation(inviteId: string, action: 'Resend' | 'Revoke'): OpResult {
    this.store.mutate(
      (d) => {
        const exp = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
        d.staffInvitations = d.staffInvitations.map((inv) => {
          if (inv.id !== inviteId) return inv;
          if (action === 'Revoke') {
            return { ...inv, status: 'Revoked' };
          }
          return { ...inv, status: 'PendingInvite', expiresAt: exp };
        });
        return d;
      },
      {
        actionType: action === 'Revoke' ? 'STAFF_INVITE_REVOKED' : 'STAFF_INVITE_RESENT',
        targetEntity: 'StaffInvitation',
        targetRecordId: inviteId,
        details: `${action} action performed on staff invitation ${inviteId}.`,
      },
    );
    return { ok: true };
  }

  assignStaffToProject(input: {
    userId: string;
    projectId: string;
    packageScope: string;
    canAttestReceipt: boolean;
  }): OpResult {
    const user = this.store.state().users.find((u) => u.id === input.userId);
    const project = this.store.state().projects.find((p) => p.id === input.projectId);
    if (!user || !project || (user.accountCategory !== 'SiteEngineer' && user.accountCategory !== 'SiteSupervisor')) {
      return { ok: false, error: 'Select an active Site Engineer or Site Supervisor and valid project.' };
    }
    const existing = this.store.state().staffAssignments.find(
      (a) => a.userId === user.id && a.projectId === project.id && a.status === 'Active',
    );
    if (existing) {
      return { ok: false, error: `${user.fullName} already holds an active assignment on ${project.title}.` };
    }

    const assignment: StaffAssignment = {
      id: `asgn_${Date.now()}`,
      orgId: user.organisationId ?? 'org_apex',
      userId: user.id,
      userName: user.fullName,
      userEmail: user.email,
      role: user.accountCategory,
      projectId: project.id,
      projectTitle: project.title,
      packageScope: input.packageScope.trim() || 'General site execution',
      canAttestReceipt: user.accountCategory === 'SiteSupervisor' ? input.canAttestReceipt : false,
      canSubmitDailyReport: true,
      status: 'Active',
      assignedAt: new Date().toISOString(),
    };

    this.store.mutate(
      (d) => {
        d.staffAssignments = [assignment, ...d.staffAssignments];
        return d;
      },
      {
        actionType: 'STAFF_PROJECT_ASSIGNED',
        targetEntity: 'StaffAssignment',
        targetRecordId: assignment.id,
        details: `Assigned ${user.fullName} (${user.accountCategory}) to ${project.title}.`,
      },
    );

    this.store.pushNotification({
      recipientUserId: user.id,
      title: `Assigned to ${project.title}`,
      message: `Scope: ${assignment.packageScope}.`,
      category: 'Tasks',
      targetRoute: user.accountCategory === 'SiteEngineer' ? '/engineer/projects' : '/supervisor/dashboard',
    });
    return { ok: true };
  }

  revokeStaffAssignment(assignmentId: string, reason: string): OpResult {
    if (!reason.trim()) {
      return { ok: false, error: 'Provide an explicit reason when revoking staff project access.' };
    }
    const target = this.store.state().staffAssignments.find((a) => a.id === assignmentId);
    if (!target) return { ok: false, error: 'Assignment not found.' };

    const now = new Date().toISOString();
    this.store.mutate(
      (d) => {
        d.staffAssignments = d.staffAssignments.map((a) =>
          a.id === assignmentId
            ? { ...a, status: 'Revoked', revokedAt: now, revokedReason: reason.trim() }
            : a,
        );
        d.users = d.users.map((u) =>
          u.id === target.userId ? { ...u, tokenVersion: u.tokenVersion + 1 } : u,
        );
        return d;
      },
      {
        actionType: 'STAFF_ACCESS_REVOKED',
        targetEntity: 'StaffAssignment',
        targetRecordId: assignmentId,
        details: `Revoked ${target.userName} access from ${target.projectTitle}. Reason: ${reason.trim()}`,
      },
    );

    this.store.pushNotification({
      recipientUserId: target.userId,
      title: `Project Access Revoked: ${target.projectTitle}`,
      message: `Your assignment was revoked by Project Manager (${reason.trim()}).`,
      category: 'Governance',
      targetRoute: target.role === 'SiteEngineer' ? '/engineer/projects' : '/supervisor/sites',
    });
    this.store.showToast('warning', 'Staff Access Revoked', `${target.userName} removed from ${target.projectTitle}.`);
    return { ok: true };
  }

  /* ---------------- C-05 / C-06: Contractor Private Projects & Owner Link ---------------- */

  createPrivateProject(input: {
    title: string;
    category: string;
    district: string;
    privateSiteAddress: string;
    sizeDescription: string;
    scopeSummary: string;
    contractEstimateLkr: number;
    requestedStartDate: string;
    targetCompletionDate: string;
    coverImageUrl?: string;
  }): OpResult<Project> {
    const pm = this.store.currentUser();
    const org = this.store.currentOrganisation();
    if (!pm || !org || pm.accountCategory !== 'ContractorPM') {
      return { ok: false, error: 'Only Main Contractor / PM can create private contractor-originated projects.' };
    }
    if (!input.title.trim() || !input.district.trim()) {
      return { ok: false, error: 'Project title and district are required.' };
    }

    const now = new Date().toISOString();
    const projId = `proj_priv_${Date.now()}`;
    const est = Math.max(0, Number(input.contractEstimateLkr) || 0);

    const project: Project = {
      id: projId,
      title: input.title.trim(),
      category: input.category || 'Residential',
      district: input.district.trim(),
      privateSiteAddress: input.privateSiteAddress.trim() || 'Private Client Site',
      sizeDescription: input.sizeDescription.trim() || 'Custom Scope',
      scopeSummary: input.scopeSummary.trim() || 'Contractor-originated managed build.',
      ownerUserId: null,
      ownerName: null,
      awardedOrgId: org.id,
      awardedContractorName: org.legalName,
      originType: 'ContractorOriginated',
      ownerLinked: false,
      ownerBudgetLkr: 0,
      isBudgetDisclosed: false,
      originalContractLkr: est,
      approvedContractLkr: est,
      requestedStartDate: input.requestedStartDate || '2026-11-15',
      targetCompletionDate: input.targetCompletionDate || '2027-06-30',
      status: 'PrivateInternal',
      coverImageUrl: input.coverImageUrl || '/projects/hillside_residence.jpg',
      attachments: [],
      scopeVersion: 1,
      agreementVersion: 1,
      reportedProgressPercent: 0,
      acceptedProgressPercent: 0,
      lastUpdatedAt: now,
      createdAt: now,
    };

    const wp: WorkPackage = {
      id: `wp_${Date.now()}`,
      projectId: projId,
      code: 'WP-01',
      title: 'Preliminary Mobilisation & Substructure',
      agreementVersion: 1,
      linkedDocRevision: 'Internal-Rev-A',
      status: 'Active',
    };

    this.store.mutate(
      (d) => {
        d.projects = [project, ...d.projects];
        d.workPackages = [wp, ...d.workPackages];
        d.costPlanByProject[projId] = [
          { category: 'Materials', internalEstimateLkr: Math.round(est * 0.45), actualSpentLkr: 0, committedPoLkr: 0 },
          { category: 'Labor', internalEstimateLkr: Math.round(est * 0.28), actualSpentLkr: 0, committedPoLkr: 0 },
          { category: 'Equipment', internalEstimateLkr: Math.round(est * 0.1), actualSpentLkr: 0, committedPoLkr: 0 },
          { category: 'Overhead', internalEstimateLkr: Math.round(est * 0.07), actualSpentLkr: 0, committedPoLkr: 0 },
        ];
        d.projectStatusHistory = [
          {
            id: `psh_${Date.now()}`,
            projectId: projId,
            oldStatus: 'New',
            newStatus: 'PrivateInternal',
            changedByRole: 'ContractorPM',
            note: 'Created contractor-originated private project.',
            timestamp: now,
          },
          ...d.projectStatusHistory,
        ];
        return d;
      },
      {
        actionType: 'PRIVATE_PROJECT_CREATED',
        targetEntity: 'Project',
        targetRecordId: projId,
        details: `Created private project "${project.title}" in ${project.district}.`,
      },
    );

    this.store.showToast('success', 'Private Project Created', `${project.title} is now active in internal tracking.`);
    return { ok: true, data: project };
  }

  sendOwnerLinkInvite(
    projectId: string,
    ownerEmail: string,
    ownerName: string,
    sharedScopeNote: string,
  ): OpResult<PrivateOwnerInvite> {
    const project = this.store.state().projects.find((p) => p.id === projectId);
    const org = this.store.currentOrganisation();
    if (!project || !org) return { ok: false, error: 'Project not found.' };
    if (!ownerEmail.trim() || !ownerName.trim()) {
      return { ok: false, error: 'Enter the Project Owner name and email address.' };
    }

    const now = new Date();
    const invite: PrivateOwnerInvite = {
      id: `poinv_${Date.now()}`,
      projectId: project.id,
      projectTitle: project.title,
      orgId: org.id,
      orgName: org.legalName,
      invitedOwnerEmail: ownerEmail.trim().toLowerCase(),
      invitedOwnerName: ownerName.trim(),
      sharedScopeNote: sharedScopeNote.trim() || 'Shared project schedule, curated milestones and payment claims.',
      token: `OWN-LINK-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      status: 'Pending',
      sentAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + 14 * 86400000).toISOString(),
    };

    this.store.mutate(
      (d) => {
        d.privateOwnerInvites = [invite, ...d.privateOwnerInvites];
        return d;
      },
      {
        actionType: 'PRIVATE_OWNER_LINK_INVITE_SENT',
        targetEntity: 'PrivateOwnerInvite',
        targetRecordId: invite.id,
        details: `Invited Project Owner ${invite.invitedOwnerName} (${invite.invitedOwnerEmail}) to link "${project.title}".`,
      },
    );

    this.store.showToast('success', 'Owner Link Invite Sent', `Use Demo Simulator if you want to simulate Owner acceptance.`);
    return { ok: true, data: invite };
  }

  /* ---------------- C-07 .. C-10: Tenders, Quotations & Agreement ---------------- */

  respondToTenderInvitation(
    invitationId: string,
    decision: 'Accept' | 'Decline',
    declineReason?: string,
  ): OpResult {
    const inv = this.store.state().tenderInvitations.find((t) => t.id === invitationId);
    if (!inv) return { ok: false, error: 'Invitation not found.' };
    if (inv.status === 'Expired' || inv.status === 'Cancelled') {
      return { ok: false, error: `Cannot respond to ${inv.status} invitation.` };
    }
    if (decision === 'Decline' && !declineReason?.trim()) {
      return { ok: false, error: 'Provide a reason when declining a tender/direct invitation.' };
    }

    const now = new Date().toISOString();
    this.store.mutate(
      (d) => {
        d.tenderInvitations = d.tenderInvitations.map((t) =>
          t.id === invitationId
            ? {
                ...t,
                status: decision === 'Accept' ? 'Accepted' : 'Declined',
                acknowledgedScopeVersion: t.scopeVersion,
                declineReason: decision === 'Decline' ? declineReason?.trim() : undefined,
              }
            : t,
        );
        if (decision === 'Accept') {
          const hasQuote = d.quotations.some((q) => q.invitationId === invitationId);
          if (!hasQuote) {
            const newQuote: Quotation = {
              id: `qt_${Date.now()}`,
              projectId: inv.projectId,
              invitationId: inv.id,
              contractorOrgId: inv.contractorOrgId,
              contractorName: inv.contractorName,
              version: 1,
              scopeVersion: inv.scopeVersion,
              totalAmountLkr: 0,
              durationMonths: 6,
              proposedStartDate: now.slice(0, 10),
              proposedEndDate: '2027-06-30',
              validityDate: '2026-12-30',
              lineItems: [
                { id: `ql_${Date.now()}_1`, title: 'Preliminaries & Site Setup', description: 'Mobilisation and site hoarding', amountLkr: 450000 },
                { id: `ql_${Date.now()}_2`, title: 'Core Structural & Masonry Scope', description: 'Reinforced concrete and masonry per brief', amountLkr: null },
              ],
              inclusions: ['Standard CIDA supervision and weekly progress photography'],
              exclusions: ['Municipal utility connection fees and Statutory CEB deposits'],
              attachments: [],
              clarifications: [],
              status: 'Draft',
              submittedAt: null,
            };
            d.quotations = [newQuote, ...d.quotations];
          }
        }
        return d;
      },
      {
        actionType: decision === 'Accept' ? 'TENDER_INVITATION_ACCEPTED' : 'TENDER_INVITATION_DECLINED',
        targetEntity: 'TenderInvitation',
        targetRecordId: invitationId,
        details: `${decision}ed invitation for ${inv.projectTitle}.`,
      },
    );
    return { ok: true };
  }

  acknowledgeAddendum(invitationId: string): OpResult {
    const inv = this.store.state().tenderInvitations.find((t) => t.id === invitationId);
    if (!inv) return { ok: false, error: 'Invitation not found.' };
    this.store.mutate(
      (d) => {
        d.tenderInvitations = d.tenderInvitations.map((t) =>
          t.id === invitationId ? { ...t, acknowledgedScopeVersion: t.scopeVersion } : t,
        );
        return d;
      },
      {
        actionType: 'SCOPE_ADDENDUM_ACKNOWLEDGED',
        targetEntity: 'TenderInvitation',
        targetRecordId: invitationId,
        details: `Acknowledged Scope v${inv.scopeVersion} for ${inv.projectTitle}.`,
      },
    );
    this.store.showToast('success', 'Addendum Acknowledged', `Confirmed Scope v${inv.scopeVersion}.`);
    return { ok: true };
  }

  saveOrSubmitQuotation(input: {
    quotationId?: string;
    projectId: string;
    invitationId: string;
    durationMonths: number;
    proposedStartDate: string;
    proposedEndDate: string;
    validityDate: string;
    lineItems: QuotationLineItem[];
    inclusions: string[];
    exclusions: string[];
    mode: 'Draft' | 'Submit' | 'Revise';
  }): OpResult<Quotation> {
    const inv = this.store.state().tenderInvitations.find((t) => t.id === input.invitationId);
    const org = this.store.currentOrganisation();
    if (!inv || !org) return { ok: false, error: 'Invitation or organisation context missing.' };

    if (input.lineItems.length === 0) {
      return { ok: false, error: 'Add at least one BOQ line item before saving.' };
    }
    if (inv.acknowledgedScopeVersion < inv.scopeVersion && input.mode !== 'Draft') {
      return { ok: false, error: `Acknowledge Scope Addendum v${inv.scopeVersion} before submitting your quotation.` };
    }

    // Strict QA-10 rule: Unpriced items remain null, NEVER summed as 0. Total sums only numeric priced lines.
    const pricedTotal = input.lineItems.reduce((sum, li) => (li.amountLkr !== null ? sum + Number(li.amountLkr) : sum), 0);
    if (input.mode !== 'Draft' && pricedTotal <= 0) {
      return { ok: false, error: 'At least one priced BOQ item (> LKR 0) is required to submit a quotation.' };
    }

    const now = new Date().toISOString();
    const existing = input.quotationId
      ? this.store.state().quotations.find((q) => q.id === input.quotationId)
      : undefined;

    let resultQuote: Quotation;

    if (input.mode === 'Revise' && existing) {
      resultQuote = {
        ...existing,
        id: `qt_${Date.now()}`,
        version: existing.version + 1,
        scopeVersion: inv.scopeVersion,
        totalAmountLkr: pricedTotal,
        durationMonths: input.durationMonths,
        proposedStartDate: input.proposedStartDate,
        proposedEndDate: input.proposedEndDate,
        validityDate: input.validityDate,
        lineItems: input.lineItems,
        inclusions: input.inclusions,
        exclusions: input.exclusions,
        status: 'Submitted',
        submittedAt: now,
      };
      this.store.mutate(
        (d) => {
          d.quotations = [
            resultQuote,
            ...d.quotations.map((q) => (q.id === existing.id ? { ...q, status: 'Superseded' as const } : q)),
          ];
          return d;
        },
        {
          actionType: 'QUOTATION_REVISED_SUBMITTED',
          targetEntity: 'Quotation',
          targetRecordId: resultQuote.id,
          details: `Submitted revised Quotation v${resultQuote.version} (LKR ${pricedTotal.toLocaleString()}) for ${inv.projectTitle}.`,
        },
      );
    } else if (existing) {
      resultQuote = {
        ...existing,
        scopeVersion: inv.scopeVersion,
        totalAmountLkr: pricedTotal,
        durationMonths: input.durationMonths,
        proposedStartDate: input.proposedStartDate,
        proposedEndDate: input.proposedEndDate,
        validityDate: input.validityDate,
        lineItems: input.lineItems,
        inclusions: input.inclusions,
        exclusions: input.exclusions,
        status: input.mode === 'Submit' ? 'Submitted' : 'Draft',
        submittedAt: input.mode === 'Submit' ? now : existing.submittedAt,
      };
      this.store.mutate(
        (d) => {
          d.quotations = d.quotations.map((q) => (q.id === existing.id ? resultQuote : q));
          return d;
        },
        {
          actionType: input.mode === 'Submit' ? 'QUOTATION_SUBMITTED' : 'QUOTATION_DRAFT_SAVED',
          targetEntity: 'Quotation',
          targetRecordId: resultQuote.id,
          details: `${input.mode} Quotation v${resultQuote.version} (LKR ${pricedTotal.toLocaleString()}) for ${inv.projectTitle}.`,
        },
      );
    } else {
      resultQuote = {
        id: `qt_${Date.now()}`,
        projectId: input.projectId,
        invitationId: input.invitationId,
        contractorOrgId: org.id,
        contractorName: org.legalName,
        version: 1,
        scopeVersion: inv.scopeVersion,
        totalAmountLkr: pricedTotal,
        durationMonths: input.durationMonths,
        proposedStartDate: input.proposedStartDate,
        proposedEndDate: input.proposedEndDate,
        validityDate: input.validityDate,
        lineItems: input.lineItems,
        inclusions: input.inclusions,
        exclusions: input.exclusions,
        attachments: [],
        clarifications: [],
        status: input.mode === 'Submit' ? 'Submitted' : 'Draft',
        submittedAt: input.mode === 'Submit' ? now : null,
      };
      this.store.mutate(
        (d) => {
          d.quotations = [resultQuote, ...d.quotations];
          return d;
        },
        {
          actionType: input.mode === 'Submit' ? 'QUOTATION_SUBMITTED' : 'QUOTATION_DRAFT_SAVED',
          targetEntity: 'Quotation',
          targetRecordId: resultQuote.id,
          details: `Created Quotation v1 (LKR ${pricedTotal.toLocaleString()}) for ${inv.projectTitle}.`,
        },
      );
    }

    if (input.mode !== 'Draft' && inv.status === 'PendingResponse') {
      this.store.mutate((d) => {
        d.tenderInvitations = d.tenderInvitations.map((t) =>
          t.id === inv.id ? { ...t, status: 'Accepted', acknowledgedScopeVersion: t.scopeVersion } : t,
        );
        return d;
      });
    }

    const unpricedCount = resultQuote.lineItems.filter((l) => l.amountLkr === null).length;
    this.store.showToast(
      input.mode === 'Draft' ? 'info' : 'success',
      input.mode === 'Draft' ? 'Quote Draft Saved' : `Quotation v${resultQuote.version} Submitted`,
      unpricedCount > 0 ? `${unpricedCount} line item(s) marked explicitly Unpriced (null).` : 'All items priced and stamped.',
    );
    return { ok: true, data: resultQuote };
  }

  postQuotationClarification(
    quotationId: string,
    senderRole: 'Owner' | 'ContractorPM',
    senderName: string,
    message: string,
  ): OpResult {
    if (!message.trim()) return { ok: false, error: 'Clarification message cannot be empty.' };
    const q = this.store.state().quotations.find((x) => x.id === quotationId);
    if (!q) return { ok: false, error: 'Quotation not found.' };

    this.store.mutate(
      (d) => {
        d.quotations = d.quotations.map((item) =>
          item.id === quotationId
            ? {
                ...item,
                clarifications: [
                  ...item.clarifications,
                  {
                    id: `clr_${Date.now()}`,
                    senderRole,
                    senderName,
                    message: message.trim(),
                    scopeVersion: item.scopeVersion,
                    timestamp: new Date().toISOString(),
                  },
                ],
              }
            : item,
        );
        return d;
      },
      {
        actionType: 'QUOTATION_CLARIFICATION_POSTED',
        targetEntity: 'Quotation',
        targetRecordId: quotationId,
        details: `${senderRole} posted clarification on quote v${q.version}.`,
      },
    );
    return { ok: true };
  }

  confirmAgreementAsContractor(agreementId: string, accept: boolean, declineReason?: string): OpResult {
    const ag = this.store.state().agreements.find((a) => a.id === agreementId);
    if (!ag) return { ok: false, error: 'Agreement record not found.' };
    if (!accept && !declineReason?.trim()) {
      return { ok: false, error: 'Provide a reason when returning or declining an agreement.' };
    }

    const now = new Date().toISOString();
    const becomesActive = accept && ag.ownerConfirmed;
    const acceptedQuote = this.store.state().quotations.find((q) => q.id === ag.quotationId);

    this.store.mutate(
      (d) => {
        d.agreements = d.agreements.map((a) =>
          a.id === agreementId
            ? {
                ...a,
                contractorConfirmed: accept,
                contractorConfirmedAt: accept ? now : null,
                isActivated: becomesActive,
                declineReason: accept ? undefined : declineReason?.trim(),
              }
            : a,
        );
        if (becomesActive) {
          d.projects = d.projects.map((p) =>
            p.id === ag.projectId
              ? {
                  ...p,
                  status: 'Active',
                  ownerLinked: true,
                  privateSiteAddress: p.unlockedSiteAddress ?? p.privateSiteAddress,
                  awardedOrgId: ag.contractorOrgId,
                  awardedContractorName: ag.contractorName,
                  originalContractLkr: ag.agreedTotalLkr,
                  approvedContractLkr: ag.agreedTotalLkr,
                  requestedStartDate: acceptedQuote?.proposedStartDate ?? p.requestedStartDate,
                  targetCompletionDate: acceptedQuote?.proposedEndDate ?? p.targetCompletionDate,
                  agreementVersion: ag.version,
                  lastUpdatedAt: now,
                }
              : p,
          );
          d.projectStatusHistory = [
            {
              id: `psh_${Date.now()}`,
              projectId: ag.projectId,
              oldStatus: 'AgreementPending',
              newStatus: 'Active',
              changedByRole: 'DualConfirmed (Owner + ContractorPM)',
              note: `Agreement v${ag.version} dual-confirmed (LKR ${ag.agreedTotalLkr.toLocaleString()}); Site unlocked & Project Activated.`,
              timestamp: now,
            },
            ...d.projectStatusHistory,
          ];
          if (!d.costPlanByProject[ag.projectId]) {
            d.costPlanByProject[ag.projectId] = [
              { category: 'Materials', internalEstimateLkr: Math.round(ag.agreedTotalLkr * 0.45), actualSpentLkr: 0, committedPoLkr: 0 },
              { category: 'Labor', internalEstimateLkr: Math.round(ag.agreedTotalLkr * 0.25), actualSpentLkr: 0, committedPoLkr: 0 },
              { category: 'Equipment', internalEstimateLkr: Math.round(ag.agreedTotalLkr * 0.1), actualSpentLkr: 0, committedPoLkr: 0 },
              { category: 'Overhead', internalEstimateLkr: Math.round(ag.agreedTotalLkr * 0.08), actualSpentLkr: 0, committedPoLkr: 0 },
            ];
          }
          // Ensure a base Work Package and starter Milestones exist from accepted Quotation BOQ
          const baseWpId = `wp_${ag.projectId}_1`;
          if (!d.workPackages.some((w) => w.projectId === ag.projectId)) {
            d.workPackages = [
              ...d.workPackages,
              {
                id: baseWpId,
                projectId: ag.projectId,
                code: 'WP-01',
                title: 'Main Construction Contract Scope',
                agreementVersion: ag.version,
                linkedDocRevision: `v${ag.version}.0`,
                status: 'Active',
              },
            ];
          }
          if (!d.milestones.some((m) => m.projectId === ag.projectId)) {
            const phases = acceptedQuote?.lineItems.filter((li) => li.amountLkr !== null) ?? [];
            const weightEach = phases.length > 0 ? Math.floor(100 / phases.length) : 100;
            const starterMilestones: Milestone[] =
              phases.length > 0
                ? phases.map((li, idx) => ({
                    id: `ms_${ag.projectId}_${idx + 1}`,
                    projectId: ag.projectId,
                    workPackageId: baseWpId,
                    title: li.title,
                    phaseName: `Stage ${idx + 1}`,
                    sequenceOrder: idx + 1,
                    weightPct: idx === phases.length - 1 ? 100 - weightEach * (phases.length - 1) : weightEach,
                    status: idx === 0 ? ('InProgress' as const) : ('Planned' as const),
                    percentComplete: 0,
                    plannedDate: acceptedQuote?.proposedEndDate ?? '2027-08-30',
                    reportedDate: null,
                    acceptedDate: null,
                    delayReason: null,
                    requiresOwnerAcceptance: true,
                    progressNotes: li.description || 'Scheduled per executed CIDA Agreement.',
                    photoUrls: [],
                    technicalReports: [],
                    defects: [],
                    snapshots: [],
                  }))
                : [
                    {
                      id: `ms_${ag.projectId}_1`,
                      projectId: ag.projectId,
                      workPackageId: baseWpId,
                      title: 'Site Mobilisation & Substructure',
                      phaseName: 'Stage 1',
                      sequenceOrder: 1,
                      weightPct: 100,
                      status: 'InProgress',
                      percentComplete: 0,
                      plannedDate: acceptedQuote?.proposedEndDate ?? '2027-08-30',
                      reportedDate: null,
                      acceptedDate: null,
                      delayReason: null,
                      requiresOwnerAcceptance: true,
                      progressNotes: 'Initial site mobilisation upon dual confirmation.',
                      photoUrls: [],
                      technicalReports: [],
                      defects: [],
                      snapshots: [],
                    },
                  ];
            d.milestones = [...d.milestones, ...starterMilestones];
          }
          // Register signed CIDA Agreement PDF in Project Documents
          if (!d.documents.some((doc) => doc.projectId === ag.projectId && doc.category === 'Agreement')) {
            d.documents = [
              {
                id: `doc_agr_${ag.projectId}`,
                projectId: ag.projectId,
                title: ag.agreementDocumentName,
                category: 'Agreement',
                comments: [],
                revisions: [
                  {
                    id: `rev_agr_${ag.projectId}`,
                    revision: `v${ag.version}.0`,
                    fileName: ag.agreementDocumentName,
                    fileUrl: '/assets/images/blueprint_bg.jpg',
                    uploadedByName: `Mutual Execution (${ag.contractorName})`,
                    uploadedAt: now,
                    techReviewerName: ag.contractorName,
                    techReviewDate: now,
                    techReviewOutcome: 'Signed & Activated',
                    isPublishedToOwner: true,
                    isSuperseded: false,
                    isWithdrawn: false,
                    requiresAcknowledgement: false,
                    isAcknowledgedByOwner: true,
                    acknowledgedAt: now,
                  },
                ],
              },
              ...d.documents,
            ];
          }
        }
        return d;
      },
      {
        actionType: becomesActive ? 'AGREEMENT_DUAL_ACTIVATED' : 'AGREEMENT_CONTRACTOR_RESPONSE',
        targetEntity: 'Agreement',
        targetRecordId: agreementId,
        details: becomesActive
          ? `Both parties confirmed Agreement v${ag.version} (LKR ${ag.agreedTotalLkr.toLocaleString()}) -> Project Active.`
          : `Contractor declined/returned Agreement v${ag.version}: ${declineReason}`,
      },
    );

    if (becomesActive) {
      this.store.showToast('success', 'Agreement Activated!', 'Project transitioned from Agreement Pending to Active.');
    }
    return { ok: true };
  }

  /* ---------------- C-11 / C-12 / C-13: Planning, DAG Tasks & RFIs ---------------- */

  createWorkPackage(projectId: string, code: string, title: string, linkedDocRevision: string): OpResult {
    if (!code.trim() || !title.trim()) {
      return { ok: false, error: 'Work package code and title are required.' };
    }
    const wp: WorkPackage = {
      id: `wp_${Date.now()}`,
      projectId,
      code: code.trim(),
      title: title.trim(),
      agreementVersion: 1,
      linkedDocRevision: linkedDocRevision.trim() || 'Rev-1.0',
      status: 'Active',
    };
    this.store.mutate(
      (d) => {
        d.workPackages = [...d.workPackages, wp];
        return d;
      },
      {
        actionType: 'WORK_PACKAGE_CREATED',
        targetEntity: 'WorkPackage',
        targetRecordId: wp.id,
        details: `Created Work Package ${wp.code}: ${wp.title}.`,
      },
    );
    return { ok: true };
  }

  createMilestone(input: {
    projectId: string;
    workPackageId: string;
    title: string;
    phaseName: string;
    plannedDate: string;
    weightPct: number;
  }): OpResult {
    if (!input.title.trim()) return { ok: false, error: 'Milestone title is required.' };
    const existing = this.store.state().milestones.filter((m) => m.projectId === input.projectId);
    const ms: Milestone = {
      id: `ms_${Date.now()}`,
      projectId: input.projectId,
      workPackageId: input.workPackageId,
      title: input.title.trim(),
      phaseName: input.phaseName.trim() || 'Execution',
      sequenceOrder: existing.length + 1,
      weightPct: Math.max(1, input.weightPct || 10),
      status: 'Planned',
      percentComplete: 0,
      plannedDate: input.plannedDate || '2026-12-30',
      reportedDate: null,
      acceptedDate: null,
      delayReason: null,
      progressNotes: 'Planned baseline milestone.',
      photoUrls: [],
      technicalReports: [],
      defects: [],
      requiresOwnerAcceptance: true,
      snapshots: [],
    };
    this.store.mutate(
      (d) => {
        d.milestones = [...d.milestones, ms];
        return d;
      },
      {
        actionType: 'MILESTONE_CREATED',
        targetEntity: 'Milestone',
        targetRecordId: ms.id,
        details: `Added baseline milestone "${ms.title}" (${ms.weightPct}%).`,
      },
    );
    return { ok: true };
  }

  addTaskWithDagValidation(input: {
    projectId: string;
    milestoneId: string;
    workPackageId: string;
    title: string;
    description: string;
    assigneeUserId: string;
    plannedStart: string;
    dueDate: string;
    predecessorTaskIds: string[];
    linkedDocId: string | null;
    linkedDocRevision: string | null;
    instructionText: string;
  }): OpResult<ProjectTask> {
    if (!input.title.trim()) return { ok: false, error: 'Task title is required.' };
    const assignee = this.store.state().users.find((u) => u.id === input.assigneeUserId);
    if (!assignee || (assignee.accountCategory !== 'SiteEngineer' && assignee.accountCategory !== 'SiteSupervisor')) {
      return { ok: false, error: 'Assign task to an active Site Engineer or Site Supervisor.' };
    }

    const newTaskId = `tsk_${Date.now()}`;
    const projectTasks = this.store.state().tasks.filter((t) => t.projectId === input.projectId);

    // Cycle check (QA-11)
    if (this.hasDependencyCycle(newTaskId, input.predecessorTaskIds, projectTasks)) {
      return {
        ok: false,
        error: 'Schedule Validation Error: Circular task dependencies are not permitted.',
      };
    }

    const task: ProjectTask = {
      id: newTaskId,
      projectId: input.projectId,
      milestoneId: input.milestoneId,
      workPackageId: input.workPackageId,
      title: input.title.trim(),
      description: input.description.trim() || input.instructionText.trim(),
      assigneeUserId: assignee.id,
      assigneeName: assignee.fullName,
      assigneeRole: assignee.accountCategory,
      plannedStart: input.plannedStart || new Date().toISOString().slice(0, 10),
      dueDate: input.dueDate || '2026-12-20',
      predecessorTaskIds: input.predecessorTaskIds,
      linkedDocId: input.linkedDocId,
      linkedDocRevision: input.linkedDocRevision,
      instructionText: input.instructionText.trim() || 'Follow issued construction drawing revision.',
      instructionAcknowledged: false,
      instructionAcknowledgedAt: null,
      readinessState: 'Ready',
      blockerNotes: null,
      status: 'Assigned',
    };

    this.store.mutate(
      (d) => {
        d.tasks = [task, ...d.tasks];
        this.recalculateMilestoneFromTasks(d, task.milestoneId);
        return d;
      },
      {
        actionType: 'TASK_ASSIGNED_TO_STAFF',
        targetEntity: 'ProjectTask',
        targetRecordId: task.id,
        details: `Assigned "${task.title}" to ${assignee.fullName} (${assignee.accountCategory}).`,
      },
    );

    this.store.pushNotification({
      recipientUserId: assignee.id,
      title: `New Work Instruction: ${task.title}`,
      message: `Linked doc: ${task.linkedDocRevision || 'None'}. Acknowledge instruction before start.`,
      category: 'Tasks',
      targetRoute: `/supervisor/sites/${task.projectId}?tab=tasks`,
    });
    return { ok: true, data: task };
  }

  validateTaskDependencyCycle(taskId: string, candidatePredecessorId: string, projectId: string): OpResult {
    if (taskId === candidatePredecessorId) {
      return { ok: false, error: 'A task cannot depend on itself (DAG cycle rejected).' };
    }
    const projectTasks = this.store.state().tasks.filter((t) => t.projectId === projectId);
    const updatedTasks = projectTasks.map((t) =>
      t.id === taskId ? { ...t, predecessorTaskIds: [...t.predecessorTaskIds, candidatePredecessorId] } : t,
    );
    if (this.hasDependencyCycle(candidatePredecessorId, [taskId], updatedTasks)) {
      return { ok: false, error: 'Circular predecessor chain detected! Update rejected.' };
    }
    this.store.mutate(
      (d) => {
        d.tasks = d.tasks.map((t) =>
          t.id === taskId && !t.predecessorTaskIds.includes(candidatePredecessorId)
            ? { ...t, predecessorTaskIds: [...t.predecessorTaskIds, candidatePredecessorId] }
            : t,
        );
        return d;
      },
      {
        actionType: 'TASK_DEPENDENCY_ADDED',
        targetEntity: 'ProjectTask',
        targetRecordId: taskId,
        details: `Linked predecessor ${candidatePredecessorId} to task ${taskId}.`,
      },
    );
    return { ok: true };
  }

  private hasDependencyCycle(startId: string, directPredecessors: string[], existing: ProjectTask[]): boolean {
    const map = new Map<string, string[]>();
    for (const t of existing) {
      map.set(t.id, t.predecessorTaskIds);
    }
    map.set(startId, directPredecessors);

    const visiting = new Set<string>();
    const visited = new Set<string>();

    const dfs = (node: string): boolean => {
      if (visiting.has(node)) return true;
      if (visited.has(node)) return false;
      visiting.add(node);
      for (const pred of map.get(node) ?? []) {
        if (dfs(pred)) return true;
      }
      visiting.delete(node);
      visited.add(node);
      return false;
    };

    for (const id of map.keys()) {
      if (dfs(id)) return true;
    }
    return false;
  }

  acknowledgeTaskInstruction(taskId: string): OpResult {
    const user = this.store.currentUser();
    const task = this.store.state().tasks.find((t) => t.id === taskId);
    if (!user || !task) return { ok: false, error: 'Task not found.' };
    const now = new Date().toISOString();

    this.store.mutate(
      (d) => {
        d.tasks = d.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                instructionAcknowledged: true,
                instructionAcknowledgedAt: now,
                status: t.status === 'Assigned' || t.status === 'Planned' ? 'InProgress' : t.status,
              }
            : t,
        );
        return d;
      },
      {
        actionType: 'WORK_INSTRUCTION_ACKNOWLEDGED',
        targetEntity: 'ProjectTask',
        targetRecordId: taskId,
        details: `${user.fullName} acknowledged work instruction for "${task.title}" (${task.linkedDocRevision ?? 'No revision'}).`,
      },
    );
    this.store.showToast('success', 'Instruction Acknowledged', `Timestamp recorded at ${now.slice(11, 16)}.`);
    return { ok: true };
  }

  updateTaskProgressState(
    taskId: string,
    status: ProjectTask['status'],
    readinessState: ProjectTask['readinessState'],
    blockerNotes?: string,
  ): OpResult {
    if (readinessState !== 'Ready' && !blockerNotes?.trim()) {
      return { ok: false, error: 'Provide blocker notes when marking a task as Blocked.' };
    }
    const targetTask = this.store.state().tasks.find((t) => t.id === taskId);
    this.store.mutate(
      (d) => {
        d.tasks = d.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status,
                readinessState,
                blockerNotes: readinessState === 'Ready' ? null : blockerNotes?.trim() || null,
              }
            : t,
        );
        if (targetTask?.milestoneId) {
          this.recalculateMilestoneFromTasks(d, targetTask.milestoneId);
        }
        return d;
      },
      {
        actionType: 'TASK_STATUS_UPDATED',
        targetEntity: 'ProjectTask',
        targetRecordId: taskId,
        details: `Task updated -> ${status} (${readinessState}).`,
      },
    );
    return { ok: true };
  }

  submitTaskToOwnerReview(taskId: string): OpResult {
    const task = this.store.state().tasks.find((t) => t.id === taskId);
    if (!task) return { ok: false, error: 'Task not found.' };
    const now = new Date().toISOString();

    this.store.mutate(
      (d) => {
        d.tasks = d.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: 'Completed',
                ownerApprovalStatus: 'SubmittedForReview',
                submittedToOwnerAt: now,
              }
            : t,
        );
        this.recalculateMilestoneFromTasks(d, task.milestoneId);
        return d;
      },
      {
        actionType: 'TASK_SUBMITTED_TO_OWNER',
        targetEntity: 'ProjectTask',
        targetRecordId: taskId,
        details: `Task "${task.title}" submitted for Project Owner review.`,
      },
    );
    this.store.showToast('success', 'Submitted for Owner Review', `"${task.title}" is now awaiting Owner acceptance.`);
    return { ok: true };
  }

  ownerAcceptsTask(taskId: string): OpResult {
    const task = this.store.state().tasks.find((t) => t.id === taskId);
    if (!task) return { ok: false, error: 'Task not found.' };
    const now = new Date().toISOString();

    this.store.mutate(
      (d) => {
        d.tasks = d.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: 'Completed',
                ownerApprovalStatus: 'OwnerAccepted',
                ownerAcceptedAt: now,
                ownerFeedback: null,
              }
            : t,
        );
        this.recalculateMilestoneFromTasks(d, task.milestoneId);
        return d;
      },
      {
        actionType: 'TASK_OWNER_ACCEPTED',
        targetEntity: 'ProjectTask',
        targetRecordId: taskId,
        details: `Project Owner accepted task "${task.title}".`,
      },
    );
    this.store.showToast('success', 'Task Accepted by Owner', `"${task.title}" verified and accepted.`);
    return { ok: true };
  }

  ownerRequestsTaskChanges(taskId: string, feedback: string): OpResult {
    const task = this.store.state().tasks.find((t) => t.id === taskId);
    if (!task) return { ok: false, error: 'Task not found.' };
    if (!feedback.trim()) return { ok: false, error: 'Provide feedback notes describing the issue.' };
    const now = new Date().toISOString();

    const ownerMsg: TaskChatMessage = {
      id: `tmsg_issue_${Date.now()}`,
      senderId: 'usr_owner_nimal',
      senderName: 'Nimal Jayawardena (Project Owner)',
      senderRole: 'ProjectOwner',
      message: `[Issue Flagged - Not Accepted]: ${feedback.trim()}`,
      sentAt: now,
    };

    this.store.mutate(
      (d) => {
        d.tasks = d.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: 'InProgress',
                ownerApprovalStatus: 'ChangesRequested',
                ownerFeedback: feedback.trim(),
                clientChatThread: [...(t.clientChatThread || []), ownerMsg],
              }
            : t,
        );
        this.recalculateMilestoneFromTasks(d, task.milestoneId);
        return d;
      },
      {
        actionType: 'TASK_CHANGES_REQUESTED',
        targetEntity: 'ProjectTask',
        targetRecordId: taskId,
        details: `Project Owner requested changes for "${task.title}": ${feedback.trim()}`,
      },
    );
    this.store.showToast('warning', 'Changes Requested by Owner', `Task flagged with issue: ${feedback.slice(0, 30)}...`);
    return { ok: true };
  }

  supervisorSubmitTaskWork(input: {
    taskId: string;
    photoUrls: string[];
    notes: string;
  }): OpResult {
    const task = this.store.state().tasks.find((t) => t.id === input.taskId);
    if (!task) return { ok: false, error: 'Task not found.' };
    const now = new Date().toISOString();

    const chosenPhotos = input.photoUrls.length > 0
      ? input.photoUrls
      : (task.supervisorPhotoUrls && task.supervisorPhotoUrls.length > 0
          ? task.supervisorPhotoUrls
          : ['/assets/images/site_photo_2.jpg']);

    const actor = this.store.currentUser();
    const actorId = actor?.id || 'usr_sup_tharindu';
    const actorLabel = actor ? `${actor.fullName} (Site Supervisor)` : 'Site Supervisor';

    const supervisorMsg: TaskChatMessage = {
      id: `tmsg_sup_${Date.now()}`,
      senderId: actorId,
      senderName: actorLabel,
      senderRole: 'SiteSupervisor',
      message: `Work executed on site. Uploaded ${chosenPhotos.length} site verification photo(s). Notes: ${input.notes.trim() || 'Work inspected and complete.'}`,
      sentAt: now,
    };

    this.store.mutate(
      (d) => {
        d.tasks = d.tasks.map((t) =>
          t.id === input.taskId
            ? {
                ...t,
                status: 'Completed',
                supervisorPhotoUrls: chosenPhotos,
                supervisorCompletionNotes: input.notes.trim() || 'Work inspected & verified by Site Supervisor.',
                supervisorSubmittedAt: now,
                clientChatThread: [...(t.clientChatThread || []), supervisorMsg],
              }
            : t,
        );
        this.recalculateMilestoneFromTasks(d, task.milestoneId);
        return d;
      },
      {
        actionType: 'SUPERVISOR_TASK_COMPLETED',
        targetEntity: 'ProjectTask',
        targetRecordId: input.taskId,
        details: `${actorLabel} completed "${task.title}" with ${chosenPhotos.length} site photo(s).`,
      },
    );
    this.store.showToast('success', 'Work & Site Photos Submitted', `"${task.title}" submitted to Contractor PM.`);
    return { ok: true };
  }

  sendTaskChatMessage(
    taskId: string,
    message: string,
    role: 'ContractorPM' | 'ProjectOwner' = 'ContractorPM',
  ): OpResult {
    const task = this.store.state().tasks.find((t) => t.id === taskId);
    if (!task) return { ok: false, error: 'Task not found.' };
    if (!message.trim()) return { ok: false, error: 'Message cannot be empty.' };

    const senderName =
      role === 'ContractorPM'
        ? (this.store.currentUser()?.fullName || 'Sanjeewa Perera (Contractor PM)')
        : 'Nimal Jayawardena (Project Owner)';

    const newMsg: TaskChatMessage = {
      id: `tmsg_${Date.now()}`,
      senderId: role === 'ContractorPM' ? (this.store.currentUserId() || 'usr_pm_sanjeewa') : 'usr_owner_nimal',
      senderName,
      senderRole: role,
      message: message.trim(),
      sentAt: new Date().toISOString(),
    };

    this.store.mutate(
      (d) => {
        d.tasks = d.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                clientChatThread: [...(t.clientChatThread || []), newMsg],
              }
            : t,
        );
        return d;
      },
      {
        actionType: 'TASK_CHAT_MESSAGE_SENT',
        targetEntity: 'ProjectTask',
        targetRecordId: taskId,
        details: `Task clarification sent by ${senderName}: "${message.slice(0, 35)}..."`,
      },
    );
    return { ok: true };
  }

  createRectificationTask(input: {
    parentTaskId: string;
    title: string;
    instructionText: string;
    dueDate?: string;
    assigneeUserId?: string;
  }): OpResult<{ newTaskId: string }> {
    const parentTask = this.store.state().tasks.find((t) => t.id === input.parentTaskId);
    if (!parentTask) return { ok: false, error: 'Original task not found.' };

    const newTaskId = `tsk_rect_${Date.now()}`;
    const assignee = this.store.state().users.find(
      (u) => u.id === (input.assigneeUserId || 'usr_sup_tharindu'),
    ) ?? { id: 'usr_sup_tharindu', fullName: 'S. Tharindu Silva', accountCategory: 'SiteSupervisor' };

    const rectTask: ProjectTask = {
      id: newTaskId,
      projectId: parentTask.projectId,
      milestoneId: parentTask.milestoneId, // Strict rule: under the SAME milestone!
      workPackageId: parentTask.workPackageId,
      title: input.title.trim() || `Rectify: ${parentTask.title}`,
      description: `Rectification task assigned to resolve Owner issue: "${parentTask.ownerFeedback || ''}"`,
      assigneeUserId: assignee.id,
      assigneeName: assignee.fullName,
      assigneeRole: 'SiteSupervisor',
      plannedStart: new Date().toISOString().slice(0, 10),
      dueDate: input.dueDate || new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
      predecessorTaskIds: [parentTask.id],
      linkedDocId: parentTask.linkedDocId,
      linkedDocRevision: parentTask.linkedDocRevision,
      instructionText: input.instructionText.trim() || `Rectify site issue: ${parentTask.ownerFeedback || 'Follow site supervisor instructions.'}`,
      instructionAcknowledged: false,
      instructionAcknowledgedAt: null,
      readinessState: 'Ready',
      blockerNotes: null,
      status: 'Assigned',
      ownerApprovalStatus: 'PendingSubmission',
      isRectificationTask: true,
      originalIssueTaskId: parentTask.id,
      clientChatThread: [
        {
          id: `tmsg_r_${Date.now()}`,
          senderId: 'usr_pm_sanjeewa',
          senderName: 'Sanjeewa Perera (Contractor PM)',
          senderRole: 'ContractorPM',
          message: `Created rectification task assigned to ${assignee.fullName} to address owner issue.`,
          sentAt: new Date().toISOString(),
        },
      ],
    };

    this.store.mutate(
      (d) => {
        d.tasks = [
          rectTask,
          ...d.tasks.map((t) =>
            t.id === parentTask.id
              ? { ...t, linkedRectificationTaskId: newTaskId }
              : t,
          ),
        ];
        this.recalculateMilestoneFromTasks(d, parentTask.milestoneId);
        return d;
      },
      {
        actionType: 'RECTIFICATION_TASK_CREATED',
        targetEntity: 'ProjectTask',
        targetRecordId: newTaskId,
        details: `Created rectification task "${rectTask.title}" under milestone ${parentTask.milestoneId} assigned to ${assignee.fullName}.`,
      },
    );

    this.store.showToast(
      'success',
      'Rectification Task Assigned',
      `Assigned to ${assignee.fullName} under the same milestone.`,
    );
    return { ok: true, data: { newTaskId } };
  }

  recalculateMilestoneFromTasks(d: BuildZyncStateSnapshot, milestoneId: string): void {
    const ms = d.milestones.find((m) => m.id === milestoneId);
    if (!ms) return;
    const msTasks = d.tasks.filter((t) => t.milestoneId === milestoneId);
    if (msTasks.length === 0) return;

    const acceptedCount = msTasks.filter((t) => t.ownerApprovalStatus === 'OwnerAccepted').length;
    const reportedDoneCount = msTasks.filter(
      (t) =>
        t.status === 'Completed' ||
        t.ownerApprovalStatus === 'SubmittedForReview' ||
        t.ownerApprovalStatus === 'OwnerAccepted',
    ).length;

    const acceptedPct = Math.round((acceptedCount / msTasks.length) * 100);
    const reportedPct = Math.round((reportedDoneCount / msTasks.length) * 100);

    const now = new Date().toISOString();
    const isFullyAccepted = msTasks.length > 0 && acceptedPct === 100;
    const nextStatus = isFullyAccepted
      ? 'Accepted'
      : reportedPct === 100
        ? 'Reported'
        : (reportedPct > 0 || msTasks.length > 0)
          ? 'InProgress'
          : 'Planned';

    d.milestones = d.milestones.map((m) =>
      m.id === milestoneId
        ? {
            ...m,
            percentComplete: reportedPct,
            status: nextStatus,
            acceptedDate: isFullyAccepted ? (m.acceptedDate || now.slice(0, 10)) : null,
            reportedDate: reportedPct === 100 ? (m.reportedDate || now.slice(0, 10)) : m.reportedDate,
          }
        : m,
    );

    const projMilestones = d.milestones.filter((m) => m.projectId === ms.projectId);
    const totalWeight = projMilestones.reduce((acc, m) => acc + m.weightPct, 0) || 100;
    const projReported = Math.round(
      projMilestones.reduce((acc, m) => acc + (m.percentComplete * m.weightPct) / totalWeight, 0),
    );
    const projAccepted = Math.round(
      projMilestones.reduce(
        (acc, m) =>
          acc +
          ((m.status === 'Accepted'
            ? 100
            : m.status === 'Reported'
              ? Math.max(0, m.percentComplete - 10)
              : m.percentComplete * 0.5) *
            m.weightPct) /
            totalWeight,
        0,
      ),
    );

    d.projects = d.projects.map((p) =>
      p.id === ms.projectId
        ? {
            ...p,
            reportedProgressPercent: Math.min(100, projReported),
            acceptedProgressPercent: Math.min(100, projAccepted),
            lastUpdatedAt: now,
          }
        : p,
    );
  }

  raiseTechnicalRfi(input: {
    projectId: string;
    taskId: string;
    linkedDocRevision: string;
    subject: string;
    question: string;
    evidenceFile: string | null;
  }): OpResult<TechnicalRfi> {
    const user = this.store.currentUser();
    if (!user) return { ok: false, error: 'Not signed in.' };
    if (!input.subject.trim() || !input.question.trim()) {
      return { ok: false, error: 'Subject and technical question are required.' };
    }
    const rfi: TechnicalRfi = {
      id: `rfi_${Date.now()}`,
      projectId: input.projectId,
      taskId: input.taskId,
      linkedDocRevision: input.linkedDocRevision || 'Rev-1.0',
      subject: input.subject.trim(),
      question: input.question.trim(),
      evidenceFile: input.evidenceFile,
      raisedByUserId: user.id,
      raisedByName: user.fullName,
      status: 'Open',
      createdAt: new Date().toISOString(),
    };
    this.store.mutate(
      (d) => {
        d.rfis = [rfi, ...d.rfis];
        return d;
      },
      {
        actionType: 'TECHNICAL_RFI_RAISED',
        targetEntity: 'TechnicalRfi',
        targetRecordId: rfi.id,
        details: `${user.fullName} raised RFI "${rfi.subject}" on ${rfi.linkedDocRevision}.`,
      },
    );
    return { ok: true, data: rfi };
  }

  answerTechnicalRfi(rfiId: string, responseText: string): OpResult {
    const user = this.store.currentUser();
    if (!user || !responseText.trim()) return { ok: false, error: 'Enter a response resolution.' };
    this.store.mutate(
      (d) => {
        d.rfis = d.rfis.map((r) =>
          r.id === rfiId
            ? { ...r, status: 'Answered', responseText: responseText.trim(), respondedBy: user.fullName }
            : r,
        );
        return d;
      },
      {
        actionType: 'TECHNICAL_RFI_ANSWERED',
        targetEntity: 'TechnicalRfi',
        targetRecordId: rfiId,
        details: `${user.fullName} answered RFI ${rfiId}.`,
      },
    );
    return { ok: true };
  }

  /* ---------------- C-15 / C-16 / C-17: Workforce (Non-Login), Attendance, Daily Reports & Curated Progress ---------------- */

  addWorkforceMember(projectId: string, fullName: string, trade: string, dailyRateLkr: number): OpResult {
    if (!fullName.trim() || !trade.trim()) {
      return { ok: false, error: 'Worker name and trade classification are required.' };
    }
    const orgId = this.store.currentUser()?.organisationId ?? 'org_apex';
    const member: WorkforceMember = {
      id: `wf_${Date.now()}`,
      orgId,
      projectId,
      fullName: fullName.trim(),
      trade: trade.trim(),
      dailyRateLkr: Math.max(500, Number(dailyRateLkr) || 3500),
      active: true,
      loginAccountEnabled: false, // STRICT Scope Lock QA-02
    };
    this.store.mutate(
      (d) => {
        d.workforce = [member, ...d.workforce];
        return d;
      },
      {
        actionType: 'WORKFORCE_WORKER_ADDED',
        targetEntity: 'WorkforceMember',
        targetRecordId: member.id,
        details: `Added non-login site worker ${member.fullName} (${member.trade}).`,
      },
    );
    return { ok: true };
  }

  private resolveDefaultStageId(projectId: string): string | undefined {
    const projectMilestones = this.store.state().milestones.filter((m) => m.projectId === projectId);
    const active =
      projectMilestones.find((m) => m.status === 'InProgress' || m.status === 'Reported' || m.status === 'Inspected') ??
      projectMilestones.find((m) => m.status === 'Planned') ??
      projectMilestones[projectMilestones.length - 1];
    return active?.id;
  }

  recordAttendance(input: {
    projectId: string;
    workerId: string;
    date: string;
    status: AttendanceRecord['status'];
    hoursWorked: number;
    milestoneId?: string;
    correctionReason?: string;
  }): OpResult {
    const user = this.store.currentUser();
    const worker = this.store.state().workforce.find((w) => w.id === input.workerId);
    if (!user || !worker) return { ok: false, error: 'Worker or user session missing.' };

    const existing = this.store.state().attendance.find(
      (a) => a.projectId === input.projectId && a.workerId === input.workerId && a.date === input.date,
    );

    const dayMuster = this.store.state().attendanceMusters?.find(
      (m) => m.projectId === input.projectId && m.date === input.date,
    );
    if (dayMuster?.status === 'VerifiedLocked' && user.accountCategory !== 'ContractorPM') {
      return {
        ok: false,
        error: 'Attendance for this date has been verified and locked by the Contractor PM.',
      };
    }

    if (existing && existing.status !== input.status && !input.correctionReason?.trim()) {
      return {
        ok: false,
        error: 'Modifying an existing attendance record requires a correction reason.',
      };
    }

    const stageId = input.milestoneId || dayMuster?.milestoneId || this.resolveDefaultStageId(input.projectId);
    const now = new Date().toISOString();
    this.store.mutate(
      (d) => {
        if (existing) {
          d.attendance = d.attendance.map((a) =>
            a.id === existing.id
              ? {
                  ...a,
                  status: input.status,
                  hoursWorked: input.hoursWorked,
                  milestoneId: input.milestoneId || a.milestoneId || stageId,
                  correctionHistory:
                    existing.status !== input.status || existing.hoursWorked !== input.hoursWorked
                      ? [
                          {
                            previousStatus: `${existing.status} (${existing.hoursWorked}h)`,
                            newStatus: `${input.status} (${input.hoursWorked}h)`,
                            reason: input.correctionReason?.trim() || 'Adjusted hours',
                            actorName: user.fullName,
                            timestamp: now,
                          },
                          ...a.correctionHistory,
                        ]
                      : a.correctionHistory,
                }
              : a,
          );
        } else {
          const rec: AttendanceRecord = {
            id: `att_${Date.now()}_${worker.id.slice(-3)}`,
            projectId: input.projectId,
            workerId: worker.id,
            workerName: worker.fullName,
            trade: worker.trade,
            date: input.date,
            status: input.status,
            hoursWorked: input.hoursWorked,
            recordedByUserId: user.id,
            recordedByName: user.fullName,
            pmReviewed: user.accountCategory === 'ContractorPM',
            milestoneId: stageId,
            salaryClaimStatus: 'PendingPool',
            paidToCrew: false,
            correctionHistory: [],
          };
          d.attendance = [rec, ...d.attendance];
        }
        return d;
      },
      {
        actionType: existing ? 'ATTENDANCE_CORRECTED' : 'ATTENDANCE_RECORDED',
        targetEntity: 'AttendanceRecord',
        targetRecordId: existing?.id ?? input.workerId,
        details: `${user.fullName} marked ${worker.fullName} = ${input.status} on ${input.date}${input.correctionReason ? ` (Reason: ${input.correctionReason})` : ''}.`,
      },
    );
    return { ok: true };
  }

  submitAttendanceMuster(input: {
    projectId: string;
    date: string;
    musterPhotoUrl: string;
    milestoneId?: string;
  }): OpResult {
    const user = this.store.currentUser();
    if (!user) return { ok: false, error: 'User session missing.' };
    if (!input.musterPhotoUrl.trim()) {
      return { ok: false, error: 'Morning crew muster photo is required to submit attendance for PM verification.' };
    }

    const presentCount = this.store.state().attendance.filter(
      (a) =>
        a.projectId === input.projectId &&
        a.date === input.date &&
        (a.status === 'Present' || a.status === 'HalfDay'),
    ).length;

    const existing = this.store.state().attendanceMusters?.find(
      (m) => m.projectId === input.projectId && m.date === input.date,
    );
    if (existing?.status === 'VerifiedLocked') {
      return { ok: false, error: 'This date is already verified and locked by the PM.' };
    }

    const stageId = input.milestoneId || existing?.milestoneId || this.resolveDefaultStageId(input.projectId);
    const now = new Date().toISOString();
    const musterId = existing?.id ?? `must_${Date.now()}`;

    this.store.mutate(
      (d) => {
        const rec: AttendanceMusterVerification = {
          id: musterId,
          projectId: input.projectId,
          date: input.date,
          milestoneId: stageId,
          musterPhotoUrl: input.musterPhotoUrl,
          photoPurgedAfterVerification: false,
          submittedByUserId: user.id,
          submittedByName: user.fullName,
          submittedAt: now,
          presentCountAtSubmission: presentCount,
          status: 'PendingPMVerification',
        };
        const current = d.attendanceMusters ?? [];
        d.attendanceMusters = existing
          ? current.map((m) => (m.id === existing.id ? rec : m))
          : [rec, ...current];

        d.attendance = d.attendance.map((a) =>
          a.projectId === input.projectId && a.date === input.date
            ? { ...a, pmReviewed: false, milestoneId: stageId || a.milestoneId }
            : a,
        );
        return d;
      },
      {
        actionType: 'ATTENDANCE_MUSTER_SUBMITTED',
        targetEntity: 'AttendanceMusterVerification',
        targetRecordId: musterId,
        details: `${user.fullName} submitted morning crew muster photo (${presentCount} workers) for ${input.date}.`,
      },
    );

    this.store.pushNotification({
      recipientUserId: 'CONTRACTORS',
      category: 'Approvals',
      title: `Muster Photo Pending Verification (${input.date})`,
      message: `${user.fullName} submitted morning crew roll-call photo for ${presentCount} workers. Verify to lock attendance & auto-purge photo.`,
      targetRoute: `/contractor/projects/${input.projectId}?tab=siteops`,
    });
    this.store.showToast('success', 'Muster Photo Submitted', 'Sent to Contractor PM for attendance verification.');
    return { ok: true };
  }

  verifyOrFlagAttendanceMuster(input: {
    musterId: string;
    approve: boolean;
    pmNotes?: string;
  }): OpResult {
    const user = this.store.currentUser();
    if (!user || user.accountCategory !== 'ContractorPM') {
      return { ok: false, error: 'Only the Contractor PM can verify or flag daily attendance musters.' };
    }
    const existing = this.store.state().attendanceMusters?.find((m) => m.id === input.musterId);
    if (!existing) return { ok: false, error: 'Muster submission not found.' };
    if (!input.approve && !input.pmNotes?.trim()) {
      return { ok: false, error: 'Please specify the discrepancy reason (e.g., headcount mismatch in photo).' };
    }

    const now = new Date().toISOString();
    this.store.mutate(
      (d) => {
        d.attendanceMusters = (d.attendanceMusters ?? []).map((m) =>
          m.id === existing.id
            ? {
                ...m,
                status: input.approve ? 'VerifiedLocked' : 'FlaggedDiscrepancy',
                // Auto-delete supervisor's verification photo once PM approves!
                musterPhotoUrl: input.approve ? null : m.musterPhotoUrl,
                photoPurgedAfterVerification: input.approve ? true : false,
                verifiedByPmName: user.fullName,
                verifiedAt: now,
                pmNotes: input.pmNotes?.trim() || undefined,
              }
            : m,
        );

        if (input.approve) {
          d.attendance = d.attendance.map((a) =>
            a.projectId === existing.projectId && a.date === existing.date
              ? { ...a, pmReviewed: true }
              : a,
          );
        }
        return d;
      },
      {
        actionType: input.approve ? 'ATTENDANCE_VERIFIED_PHOTO_PURGED' : 'ATTENDANCE_FLAGGED',
        targetEntity: 'AttendanceMusterVerification',
        targetRecordId: existing.id,
        details: input.approve
          ? `PM ${user.fullName} verified attendance for ${existing.date} and auto-deleted the muster verification photo.`
          : `PM ${user.fullName} flagged attendance discrepancy for ${existing.date}: ${input.pmNotes}`,
      },
    );

    if (input.approve) {
      this.store.showToast(
        'success',
        'Attendance Verified & Photo Deleted',
        `Payroll attendance locked for ${existing.date}. Verification photo has been automatically deleted.`,
      );
    } else {
      this.store.pushNotification({
        recipientUserId: existing.submittedByUserId,
        category: 'Approvals',
        title: `Attendance Flagged (${existing.date})`,
        message: `PM flagged a muster discrepancy: ${input.pmNotes}. Please recount and resubmit.`,
        targetRoute: `/supervisor/sites/${existing.projectId}?tab=attendance`,
      });
      this.store.showToast('warning', 'Discrepancy Flagged', 'Site Supervisor notified to recount & resubmit.');
    }
    return { ok: true };
  }

  submitDailySiteReport(input: {
    projectId: string;
    taskId: string | null;
    reportDate: string;
    workSummary: string;
    quantitiesCompleted: string;
    weather: DailySiteReport['weather'];
    delayHours: number;
    blockerNotes: string | null;
    photoUrls: string[];
  }): OpResult<DailySiteReport> {
    const user = this.store.currentUser();
    if (!user || (user.accountCategory !== 'SiteEngineer' && user.accountCategory !== 'SiteSupervisor' && user.accountCategory !== 'ContractorPM')) {
      return { ok: false, error: 'Unauthorized role.' };
    }
    if (!input.workSummary.trim() || !input.quantitiesCompleted.trim()) {
      return { ok: false, error: 'Work summary and quantities completed are required.' };
    }

    const rpt: DailySiteReport = {
      id: `dsr_${Date.now()}`,
      projectId: input.projectId,
      taskId: input.taskId,
      reportDate: input.reportDate || new Date().toISOString().slice(0, 10),
      workSummary: input.workSummary.trim(),
      quantitiesCompleted: input.quantitiesCompleted.trim(),
      weather: input.weather,
      delayHours: Math.max(0, Number(input.delayHours) || 0),
      blockerNotes: input.blockerNotes?.trim() || null,
      photoUrls: input.photoUrls.length > 0 ? input.photoUrls : ['/assets/images/site_photo_1.jpg'],
      submittedByUserId: user.id,
      submittedByName: user.fullName,
      submittedRole: user.accountCategory === 'SiteEngineer' ? 'SiteEngineer' : 'SiteSupervisor',
      pmReviewStatus: 'Submitted',
      createdAt: new Date().toISOString(),
    };

    this.store.mutate(
      (d) => {
        d.dailyReports = [rpt, ...d.dailyReports];
        return d;
      },
      {
        actionType: 'DAILY_SITE_REPORT_SUBMITTED',
        targetEntity: 'DailySiteReport',
        targetRecordId: rpt.id,
        details: `${user.fullName} logged Daily Site Report for ${rpt.reportDate} (${rpt.weather}).`,
      },
    );
    this.store.showToast('success', 'Daily Report Logged', 'Report added to PM internal review stream.');
    return { ok: true, data: rpt };
  }

  reviewDailyReport(reportId: string, status: DailySiteReport['pmReviewStatus'], pmComment?: string): OpResult {
    this.store.mutate(
      (d) => {
        d.dailyReports = d.dailyReports.map((r) =>
          r.id === reportId ? { ...r, pmReviewStatus: status, pmComment: pmComment?.trim() } : r,
        );
        return d;
      },
      {
        actionType: 'DAILY_SITE_REPORT_REVIEWED',
        targetEntity: 'DailySiteReport',
        targetRecordId: reportId,
        details: `PM marked daily report ${reportId} as ${status}.`,
      },
    );
    return { ok: true };
  }

  publishCuratedMilestoneProgress(input: {
    milestoneId: string;
    percentComplete: number;
    notes: string;
    isDelayed: boolean;
    delayReason: string | null;
    photoUrls: string[];
  }): OpResult {
    const user = this.store.currentUser();
    const ms = this.store.state().milestones.find((m) => m.id === input.milestoneId);
    if (!user || !ms) return { ok: false, error: 'Milestone not found.' };
    if (user.accountCategory === 'SiteSupervisor') {
      return { ok: false, error: 'Only Contractor PM or assigned Site Engineer may publish milestone updates.' };
    }
    if (!input.notes.trim()) {
      return { ok: false, error: 'Enter progress inspection notes before publishing.' };
    }
    if (input.isDelayed && !input.delayReason?.trim()) {
      return {
        ok: false,
        error: 'A delay reason is required whenever a milestone is marked behind schedule.',
      };
    }

    const now = new Date().toISOString();
    const pct = Math.min(100, Math.max(0, Number(input.percentComplete)));
    const nextSnapshot: MilestoneSnapshot = {
      id: `snap_${Date.now()}`,
      version: ms.snapshots.length + 1,
      percentComplete: pct,
      notes: input.notes.trim(),
      delayReason: input.isDelayed ? input.delayReason?.trim() || null : null,
      photoUrls: input.photoUrls ?? [],
      publishedBy: user.fullName,
      publishedAt: now,
    };

    const nextStatus = input.isDelayed ? 'Delayed' : pct === 100 ? 'Reported' : 'InProgress';

    this.store.mutate(
      (d) => {
        d.milestones = d.milestones.map((m) =>
          m.id === input.milestoneId
            ? {
                ...m,
                percentComplete: pct,
                status: nextStatus,
                progressNotes: input.notes.trim(),
                reportedDate: now.slice(0, 10),
                delayReason: nextSnapshot.delayReason,
                // Internal supervisor site photo audit trail is preserved and immutable
                photoUrls: ms.photoUrls && ms.photoUrls.length > 0 ? ms.photoUrls : input.photoUrls,
                snapshots: [nextSnapshot, ...m.snapshots],
              }
            : m,
        );

        const projMilestones = d.milestones.filter((m) => m.projectId === ms.projectId);
        const totalWeight = projMilestones.reduce((acc, m) => acc + m.weightPct, 0) || 100;
        const reportedWeighted = Math.round(
          projMilestones.reduce((acc, m) => acc + (m.percentComplete * m.weightPct) / totalWeight, 0),
        );
        const acceptedWeighted = Math.round(
          projMilestones.reduce(
            (acc, m) => acc + ((m.status === 'Accepted' ? 100 : m.status === 'Reported' ? Math.max(0, m.percentComplete - 10) : m.percentComplete * 0.5) * m.weightPct) / totalWeight,
            0,
          ),
        );

        d.projects = d.projects.map((p) =>
          p.id === ms.projectId
            ? {
                ...p,
                reportedProgressPercent: Math.min(100, reportedWeighted),
                acceptedProgressPercent: Math.min(p.acceptedProgressPercent, Math.min(100, acceptedWeighted)),
                lastUpdatedAt: now,
              }
            : p,
        );
        return d;
      },
      {
        actionType: 'CURATED_PROGRESS_PUBLISHED',
        targetEntity: 'Milestone',
        targetRecordId: ms.id,
        details: `Published Milestone Snapshot v${nextSnapshot.version} for "${ms.title}" (${pct}% — ${nextStatus}). Accepted progress kept distinct.`,
      },
    );

    this.store.showToast(
      'success',
      'Progress Published to Owner',
      `${ms.title}: ${pct}% Reported (Accepted awaits Owner verification).`,
    );
    return { ok: true };
  }
}

