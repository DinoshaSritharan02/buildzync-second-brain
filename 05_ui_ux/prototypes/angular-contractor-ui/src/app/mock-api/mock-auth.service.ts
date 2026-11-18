import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BuildZyncStoreService } from '../data/buildzync-store.service';
import {
  Organisation,
  StaffAssignment,
  StaffInvitation,
  UserAccount,
  VerificationRequest,
} from '../data/models';

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  requiresMfa?: boolean;
  requiresOtp?: boolean;
  requiresPasswordChange?: boolean;
  redirectTo?: string;
  userId?: string;
}

@Injectable({ providedIn: 'root' })
export class MockAuthService {
  private readonly store = inject(BuildZyncStoreService);
  private readonly router = inject(Router);
  private pendingAdminEmail: string | null = null;

  signInContractor(email: string, password: string): AuthActionResult {
    const normalized = email.trim().toLowerCase();
    if (!normalized || !password.trim()) {
      return { ok: false, error: 'Enter your registered email address and password.' };
    }

    const user = this.store.state().users.find((u) => u.email.toLowerCase() === normalized);
    if (!user) {
      return { ok: false, error: 'No BuildZync account matches this email address.' };
    }
    if (user.accountCategory === 'PlatformAdmin') {
      return {
        ok: false,
        error: 'Platform Administrators must sign in through the dedicated Admin Auth portal (/admin/auth).',
      };
    }
    if (user.accountCategory === 'ProjectOwner') {
      return {
        ok: false,
        error: 'Project Owners access BuildZync via the Mobile App. Use the Demo Simulator to trigger Owner actions.',
      };
    }

    // Check stored password when account has explicit temporary or user-set password, plus QA sentinel
    const invalidPw =
      password.trim() === 'wrongpass' ||
      (user.passwordValue !== undefined && password.trim() !== user.passwordValue);
    if (invalidPw) {
      this.store.mutate(
        (d) => {
          d.users = d.users.map((u) =>
            u.id === user.id ? { ...u, failedLoginAttempts: u.failedLoginAttempts + 1 } : u,
          );
          return d;
        },
        {
          actionType: 'LOGIN_FAILED_CREDENTIALS',
          targetEntity: 'UserAccount',
          targetRecordId: user.id,
          outcome: 'Failed',
          details: `Invalid password attempt recorded for ${user.email}.`,
        },
      );
      return { ok: false, error: 'Incorrect email or password.' };
    }

    if (user.accountState === 'Suspended') {
      this.store.setSessionUser(user.id, false);
      this.store.mutate((d) => d, {
        actionType: 'LOGIN_BLOCKED_SUSPENDED',
        targetEntity: 'UserAccount',
        targetRecordId: user.id,
        outcome: 'Denied',
        details: `Suspended user ${user.email} blocked at sign-in.`,
      });
      return { ok: false, error: 'Account restricted by Platform Admin.', redirectTo: '/restricted/suspended' };
    }

    if (user.accountState === 'Pending') {
      return { ok: false, requiresOtp: true, userId: user.id };
    }

    if (user.mustChangePassword) {
      return { ok: false, requiresPasswordChange: true, userId: user.id };
    }

    this.store.mutate(
      (d) => {
        d.users = d.users.map((u) =>
          u.id === user.id
            ? { ...u, lastLoginAt: new Date().toISOString(), activeSessionCount: Math.max(1, u.activeSessionCount) }
            : u,
        );
        return d;
      },
      {
        actionType: 'CONTRACTOR_PORTAL_SIGN_IN',
        targetEntity: 'UserAccount',
        targetRecordId: user.id,
        outcome: 'Success',
        details: `${user.fullName} (${user.accountCategory}) signed in.`,
      },
    );

    this.store.setSessionUser(user.id, false);
    const redirectTo = this.routeForUser(user);
    return { ok: true, redirectTo, userId: user.id };
  }

  registerContractorCompany(input: {
    fullName: string;
    email: string;
    phone: string;
    legalName: string;
    businessRegNo?: string;
    cidaGrade?: string;
    district: string;
  }): AuthActionResult {
    const email = input.email.trim().toLowerCase();
    if (!input.fullName.trim() || !email || !input.legalName.trim()) {
      return { ok: false, error: 'Please complete your name, work email, and company name.' };
    }
    const existing = this.store.state().users.find((u) => u.email.toLowerCase() === email);
    if (existing) {
      return { ok: false, error: 'An account with this email already exists in BuildZync.' };
    }

    const now = new Date().toISOString();
    const userId = `usr_pm_${Date.now()}`;
    const orgId = `org_${Date.now()}`;

    const newUser: UserAccount = {
      id: userId,
      fullName: input.fullName.trim(),
      email,
      phone: input.phone.trim() || '+94 77 000 0000',
      accountCategory: 'ContractorPM',
      accountState: 'Pending',
      organisationId: orgId,
      organisationName: input.legalName.trim(),
      registeredAt: now,
      lastLoginAt: now,
      mfaEnabled: true,
      tokenVersion: 1,
      preferredLocale: 'en',
      avatarUrl: null,
      activeSessionCount: 0,
      failedLoginAttempts: 0,
      titleLabel: 'Main Contractor / Project Manager',
    };

    const newOrg: Organisation = {
      id: orgId,
      legalName: input.legalName.trim(),
      tradingName: input.legalName.trim(),
      businessRegNo: input.businessRegNo?.trim() || 'Pending Submission',
      cidaGrade: input.cidaGrade?.trim() || 'Not Submitted Yet',
      ownerPmUserId: userId,
      locationSummary: input.district.trim() || 'Colombo',
      serviceCategories: ['Residential'],
      serviceDistricts: [input.district.trim() || 'Colombo'],
      experienceYears: 5,
      onTimeRatePct: 100,
      ratingAvg: 0,
      reviewCount: 0,
      bio: 'Newly registered Sri Lankan civil and building construction contractor on BuildZync.',
      coverImageUrl: '/projects/hillside_residence.jpg',
      completedBuildsCount: 0,
      portfolio: [],
      verifiedReviews: [],
      verificationState: 'Unverified',
      verifiedScopeLabel: 'Unverified — Submit Registration Evidence',
      verificationExpiresAt: null,
    };

    const newVer: VerificationRequest = {
      id: `VER-${Date.now().toString().slice(-6)}`,
      orgId,
      companyName: input.legalName.trim(),
      applicantName: input.fullName.trim(),
      applicantEmail: email,
      businessRegNo: input.businessRegNo?.trim() || 'Pending Submission',
      cidaGrade: input.cidaGrade?.trim() || 'Not Submitted Yet',
      accountStateSnapshot: 'Active',
      verificationState: 'Unverified',
      currentEvidenceVersion: 0,
      evidenceHistory: [],
      checklist: [
        { code: 'CHK-REG', label: 'Legal name & Registrar No. match uploaded ROC certificate', checked: false, notes: '' },
        { code: 'CHK-CIDA', label: 'CIDA grade & expiry date valid within active cycle', checked: false, notes: '' },
        { code: 'CHK-DIR', label: 'Primary PM signatory identity matches company authority', checked: false, notes: '' },
      ],
      decisionHistory: [],
      submittedAt: now,
    };

    this.store.mutate(
      (d) => {
        d.users = [newUser, ...d.users];
        d.organisations = [newOrg, ...d.organisations];
        d.verificationRequests = [newVer, ...d.verificationRequests];
        return d;
      },
      {
        actionType: 'CONTRACTOR_COMPANY_REGISTERED',
        targetEntity: 'Organisation',
        targetRecordId: orgId,
        details: `Registered new contractor company ${newOrg.legalName} (${email}) pending OTP confirmation.`,
      },
    );

    return { ok: true, requiresOtp: true, userId };
  }

  verifyContractorOtp(email: string, code: string): AuthActionResult {
    const cleanCode = code.trim();
    if (cleanCode !== '123456' && cleanCode !== '000000') {
      return { ok: false, error: 'Invalid verification code. Use prototype OTP 123456.' };
    }
    const user = this.store
      .state()
      .users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) {
      return { ok: false, error: 'Account not found.' };
    }

    this.store.mutate(
      (d) => {
        d.users = d.users.map((u) =>
          u.id === user.id
            ? { ...u, accountState: 'Active', activeSessionCount: 1, lastLoginAt: new Date().toISOString() }
            : u,
        );
        return d;
      },
      {
        actionType: 'CONTRACTOR_OTP_VERIFIED',
        targetEntity: 'UserAccount',
        targetRecordId: user.id,
        details: `Account activated via simulated OTP for ${user.email}.`,
      },
    );

    this.store.setSessionUser(user.id, false);
    this.store.showToast('success', 'Company Account Activated', 'Complete your company verification in your dashboard.');
    return { ok: true, redirectTo: this.routeForUser({ ...user, accountState: 'Active' }) };
  }

  continueWithGoogle(email: string, fullName?: string, legalName?: string): AuthActionResult {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      return { ok: false, error: 'Select or enter a Google account email.' };
    }
    const existing = this.store.state().users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      if (existing.accountState === 'Suspended') {
        this.store.setSessionUser(existing.id, false);
        return { ok: false, error: 'Account restricted by Platform Admin.', redirectTo: '/restricted/suspended' };
      }
      if (existing.accountCategory === 'PlatformAdmin' || existing.accountCategory === 'ProjectOwner') {
        return { ok: false, error: 'Use a Contractor or Site Staff Google Workspace account here.' };
      }
      this.store.mutate(
        (d) => {
          d.users = d.users.map((u) =>
            u.id === existing.id
              ? { ...u, accountState: 'Active', activeSessionCount: 1, lastLoginAt: new Date().toISOString() }
              : u,
          );
          return d;
        },
        {
          actionType: 'GOOGLE_OAUTH_SIGN_IN',
          targetEntity: 'UserAccount',
          targetRecordId: existing.id,
          details: `${existing.fullName} signed in via Google OAuth.`,
        },
      );
      this.store.setSessionUser(existing.id, false);
      this.store.showToast('success', 'Signed in with Google', `Welcome back, ${existing.fullName}.`);
      return { ok: true, redirectTo: this.routeForUser({ ...existing, accountState: 'Active' }), userId: existing.id };
    }

    const regRes = this.registerContractorCompany({
      fullName: fullName?.trim() || 'Google Workspace Builder',
      email: cleanEmail,
      phone: '+94 77 450 2200',
      legalName: legalName?.trim() || 'Serendib Civil Engineering (Pvt) Ltd',
      businessRegNo: `PV-${Math.floor(100000 + Math.random() * 899999)}`,
      cidaGrade: 'CIDA C3',
      district: 'Colombo',
    });
    if (!regRes.ok || !regRes.userId) return regRes;

    this.store.mutate(
      (d) => {
        d.users = d.users.map((u) =>
          u.id === regRes.userId
            ? { ...u, accountState: 'Active', activeSessionCount: 1, lastLoginAt: new Date().toISOString() }
            : u,
        );
        return d;
      },
      {
        actionType: 'GOOGLE_OAUTH_SIGN_UP',
        targetEntity: 'UserAccount',
        targetRecordId: regRes.userId,
        details: `Created & activated Contractor PM account via Google (${cleanEmail}).`,
      },
    );
    this.store.setSessionUser(regRes.userId, false);
    this.store.showToast('success', 'Google Workspace Connected', 'Your Contractor workspace is ready.');
    return { ok: true, redirectTo: '/contractor/dashboard', userId: regRes.userId };
  }

  requestPasswordReset(email: string): AuthActionResult {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return { ok: false, error: 'Enter your registered work email.' };
    const user = this.store.state().users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) return { ok: false, error: 'No BuildZync account matches this email address.' };
    return { ok: true, userId: user.id };
  }

  completePasswordReset(email: string, otpCode: string, newPassword: string): AuthActionResult {
    const cleanEmail = email.trim().toLowerCase();
    const user = this.store.state().users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) return { ok: false, error: 'Account not found.' };
    if (otpCode.trim() !== '123456' && otpCode.trim() !== '000000') {
      return { ok: false, error: 'Invalid verification code. Enter code 123456.' };
    }
    if (newPassword.trim().length < 6) {
      return { ok: false, error: 'New password must be at least 6 characters.' };
    }
    this.store.mutate(
      (d) => {
        d.users = d.users.map((u) =>
          u.id === user.id ? { ...u, failedLoginAttempts: 0, tokenVersion: u.tokenVersion + 1 } : u,
        );
        return d;
      },
      {
        actionType: 'PASSWORD_RESET_COMPLETED',
        targetEntity: 'UserAccount',
        targetRecordId: user.id,
        details: `Password updated via recovery verification for ${user.email}.`,
      },
    );
    this.store.showToast('success', 'Password Updated', 'Sign in cleanly using your new password.');
    return { ok: true };
  }

  getStaffInviteByToken(token: string): StaffInvitation | null {
    return this.store.state().staffInvitations.find((inv) => inv.token === token.trim()) ?? null;
  }

  acceptStaffInvitation(input: {
    token: string;
    fullName: string;
    password: string;
    phone?: string;
    activateNow?: boolean;
  }): AuthActionResult {
    const inv = this.getStaffInviteByToken(input.token);
    if (!inv) {
      return { ok: false, error: 'Invitation token was not found.' };
    }
    if (inv.status === 'Expired') {
      return { ok: false, error: 'This staff invitation link has expired. Ask your Project Manager to resend.' };
    }
    if (inv.status === 'Revoked') {
      return { ok: false, error: 'This staff invitation was revoked by your Project Manager.' };
    }
    if (inv.status === 'Accepted') {
      return { ok: false, error: 'This invitation has already been accepted. Sign in with your staff email.' };
    }
    if (!input.fullName.trim() || !input.password.trim()) {
      return { ok: false, error: 'Enter your full name and set a workspace password.' };
    }

    const now = new Date().toISOString();
    const existing = this.store.state().users.find((u) => u.email.toLowerCase() === inv.inviteeEmail.toLowerCase());
    const userId = existing?.id ?? `usr_staff_${Date.now()}`;

    const staffUser: UserAccount = existing
      ? {
          ...existing,
          fullName: input.fullName.trim(),
          phone: input.phone?.trim() || existing.phone,
          accountCategory: inv.role,
          accountState: 'Active',
          activeSessionCount: 1,
          lastLoginAt: now,
        }
      : {
          id: userId,
          fullName: input.fullName.trim(),
          email: inv.inviteeEmail,
          phone: input.phone?.trim() || inv.inviteePhone,
          accountCategory: inv.role,
          accountState: 'Active',
          organisationId: inv.orgId,
          organisationName: inv.orgName,
          registeredAt: now,
          lastLoginAt: now,
          mfaEnabled: false,
          tokenVersion: 1,
          preferredLocale: 'en',
          avatarUrl: null,
          activeSessionCount: 1,
          failedLoginAttempts: 0,
          titleLabel:
            inv.role === 'SiteEngineer' ? 'Site Engineer (Assigned Technical Scope)' : 'Site Supervisor (Field Operations)',
        };

    const allProjects = this.store.state().projects;
    const newAssignments: StaffAssignment[] = inv.assignedProjectIds.map((pid, idx) => {
      const proj = allProjects.find((p) => p.id === pid);
      return {
        id: `asgn_${Date.now()}_${idx}`,
        orgId: inv.orgId,
        userId,
        userName: staffUser.fullName,
        userEmail: staffUser.email,
        role: inv.role,
        projectId: pid,
        projectTitle: proj?.title ?? pid,
        packageScope: inv.packageScope,
        canAttestReceipt: inv.role === 'SiteSupervisor' ? true : inv.canAttestReceipt,
        canSubmitDailyReport: true,
        status: 'Active',
        assignedAt: now,
      };
    });

    this.store.mutate(
      (d) => {
        if (!existing) {
          d.users = [staffUser, ...d.users];
        } else {
          d.users = d.users.map((u) => (u.id === userId ? staffUser : u));
        }
        d.staffInvitations = d.staffInvitations.map((item) =>
          item.id === inv.id ? { ...item, status: 'Accepted' } : item,
        );
        d.staffAssignments = [...newAssignments, ...d.staffAssignments];
        return d;
      },
      {
        actionType: 'STAFF_INVITATION_ACCEPTED',
        targetEntity: 'StaffInvitation',
        targetRecordId: inv.id,
        details: `${staffUser.fullName} activated ${inv.role} account under ${inv.orgName} for ${inv.assignedProjectIds.length} project(s).`,
      },
    );

    const pmUser = this.store.state().users.find(
      (u) => u.organisationId === inv.orgId && u.accountCategory === 'ContractorPM',
    );
    if (pmUser) {
      this.store.pushNotification({
        recipientUserId: pmUser.id,
        title: `${staffUser.fullName} Joined as ${inv.role === 'SiteEngineer' ? 'Site Engineer' : 'Site Supervisor'}`,
        message: `Invitation ${inv.token} was activated and linked to ${inv.assignedProjectIds.length} assigned site(s).`,
        category: 'Tasks',
        targetRoute: '/contractor/staff',
      });
    }

    if (input.activateNow !== false) {
      this.store.setSessionUser(userId, false);
    }

    const redirectTo = '/supervisor/dashboard';
    this.store.showToast('success', 'Staff Account Activated', `Welcome ${staffUser.fullName}.`);
    return { ok: true, redirectTo, userId };
  }

  signInAdminStep1(email: string, password: string): AuthActionResult {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password.trim()) {
      return { ok: false, error: 'Enter Administrator email and password.' };
    }
    const admin = this.store
      .state()
      .users.find((u) => u.accountCategory === 'PlatformAdmin' && u.email.toLowerCase() === cleanEmail);
    if (!admin) {
      return { ok: false, error: 'Invalid Platform Administrator credentials.' };
    }
    if (password.trim() === 'wrongpass') {
      return { ok: false, error: 'Incorrect password entered.' };
    }
    if (admin.accountState === 'Suspended') {
      return { ok: false, error: 'Admin account restricted.', redirectTo: '/restricted/suspended' };
    }

    this.pendingAdminEmail = admin.email;
    this.store.setSessionUser(admin.id, false);
    return { ok: true, requiresMfa: true, userId: admin.id };
  }

  verifyAdminMfa(mfaCode: string): AuthActionResult {
    const code = mfaCode.trim();
    if (code !== '123456' && code !== '654321') {
      return { ok: false, error: 'Invalid MFA authenticator code. Prototype code: 123456.' };
    }
    const admin =
      (this.pendingAdminEmail
        ? this.store.state().users.find((u) => u.email.toLowerCase() === this.pendingAdminEmail?.toLowerCase())
        : null) ??
      this.store.state().users.find((u) => u.accountCategory === 'PlatformAdmin' && u.accountState === 'Active');

    if (!admin) {
      return { ok: false, error: 'Platform Admin account not found.' };
    }

    this.store.mutate(
      (d) => {
        d.users = d.users.map((u) =>
          u.id === admin.id ? { ...u, lastLoginAt: new Date().toISOString(), activeSessionCount: 1 } : u,
        );
        return d;
      },
      {
        actionType: 'ADMIN_MFA_VERIFIED',
        targetEntity: 'AdminSession',
        targetRecordId: admin.id,
        details: `${admin.fullName} completed mandatory 6-digit MFA verification.`,
      },
    );

    this.pendingAdminEmail = null;
    this.store.setSessionUser(admin.id, true);
    this.store.showToast('success', 'Admin Session Verified', 'Platform Governance Portal unlocked.');
    return { ok: true, redirectTo: '/admin/dashboard', userId: admin.id };
  }

  switchDemoPersona(userId: string, grantAdminMfa = false): void {
    const user = this.store.state().users.find((u) => u.id === userId);
    if (!user) return;

    const isAdmin = user.accountCategory === 'PlatformAdmin';
    this.store.setSessionUser(user.id, isAdmin ? grantAdminMfa : false);

    if (user.accountState === 'Suspended') {
      void this.router.navigate(['/restricted/suspended']);
      return;
    }
    if (isAdmin) {
      void this.router.navigate([grantAdminMfa ? '/admin/dashboard' : '/admin/auth']);
      return;
    }
    void this.router.navigate([this.routeForUser(user)]);
  }

  signOut(toAdminLogin = false): void {
    this.store.signOut();
    void this.router.navigate([toAdminLogin ? '/admin/auth' : '/auth']);
  }

  completeFirstLoginPasswordChange(
    userId: string,
    newPassword: string,
    confirmPassword: string,
  ): AuthActionResult {
    const user = this.store.state().users.find((u) => u.id === userId);
    if (!user) return { ok: false, error: 'User account not found.' };
    const cleanNew = newPassword.trim();
    if (cleanNew.length < 8) {
      return { ok: false, error: 'New password must be at least 8 characters long.' };
    }
    if (user.tempPassword && cleanNew === user.tempPassword) {
      return { ok: false, error: 'Choose a new personal password different from your temporary password.' };
    }
    if (cleanNew !== confirmPassword.trim()) {
      return { ok: false, error: 'New Password and Confirm Password do not match.' };
    }

    const now = new Date().toISOString();
    this.store.mutate(
      (d) => {
        d.users = d.users.map((u) =>
          u.id === user.id
            ? {
                ...u,
                passwordValue: cleanNew,
                tempPassword: null,
                mustChangePassword: false,
                accountState: 'Active',
                lastLoginAt: now,
                activeSessionCount: Math.max(1, u.activeSessionCount),
              }
            : u,
        );
        return d;
      },
      {
        actionType: 'STAFF_FIRST_LOGIN_PASSWORD_CHANGED',
        targetEntity: 'UserAccount',
        targetRecordId: user.id,
        details: `${user.fullName} changed temporary password on first login and activated Site Supervisor access.`,
      },
    );

    const updated = this.store.state().users.find((u) => u.id === user.id) ?? user;
    this.store.setSessionUser(user.id, false);
    this.store.showToast(
      'success',
      'Account Activated',
      `Welcome ${user.fullName}! Your personal password has been set.`,
    );
    return { ok: true, redirectTo: this.routeForUser(updated), userId: user.id };
  }

  routeForUser(user: UserAccount): string {
    if (user.accountState === 'Suspended') return '/restricted/suspended';
    switch (user.accountCategory) {
      case 'ContractorPM':
        return '/contractor/dashboard';
      case 'SiteEngineer':
      case 'SiteSupervisor':
        return '/supervisor/dashboard';
      case 'PlatformAdmin':
        return this.store.adminMfaVerified() ? '/admin/dashboard' : '/admin/auth';
      default:
        return '/auth';
    }
  }
}

