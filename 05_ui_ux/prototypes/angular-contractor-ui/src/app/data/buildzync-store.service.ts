import { Injectable, computed, signal } from '@angular/core';
import {
  AppNotification,
  AuditEvent,
  Organisation,
  Project,
  SystemRole,
  UserAccount,
} from './models';
import { BuildZyncStateSnapshot, createInitialSeedSnapshot } from './seed-data';

export interface ToastNotice {
  id: string;
  tone: 'success' | 'info' | 'warning' | 'danger';
  title: string;
  message: string;
}

const STORAGE_KEY = 'buildzync_web_prototype_state_v1';
const SESSION_USER_KEY = 'buildzync_web_demo_user_v1';
const ADMIN_MFA_KEY = 'buildzync_web_admin_mfa_v1';

@Injectable({ providedIn: 'root' })
export class BuildZyncStoreService {
  readonly state = signal<BuildZyncStateSnapshot>(this.loadInitialState());
  readonly currentUserId = signal<string>(this.loadInitialUserId());
  readonly adminMfaVerified = signal<boolean>(this.loadInitialMfa());
  readonly lastUpdatedAt = signal<string>(new Date().toISOString());
  readonly toasts = signal<ToastNotice[]>([]);

  readonly currentUser = computed<UserAccount | null>(() => {
    const uid = this.currentUserId();
    return this.state().users.find((u) => u.id === uid) ?? null;
  });

  readonly currentRole = computed<SystemRole | null>(() => {
    return this.currentUser()?.accountCategory ?? null;
  });

  readonly isAuthenticated = computed<boolean>(() => {
    const u = this.currentUser();
    if (!u) return false;
    if (u.accountCategory === 'PlatformAdmin') {
      return this.adminMfaVerified() && u.accountState === 'Active';
    }
    return u.accountState === 'Active';
  });

  readonly isSuspended = computed<boolean>(() => {
    return this.currentUser()?.accountState === 'Suspended';
  });

  readonly currentOrganisation = computed<Organisation | null>(() => {
    const orgId = this.currentUser()?.organisationId;
    if (!orgId) return null;
    return this.state().organisations.find((o) => o.id === orgId) ?? null;
  });

  readonly assignedProjectIdsForStaff = computed<string[]>(() => {
    const u = this.currentUser();
    if (!u) return [];
    if (u.accountCategory === 'ContractorPM') {
      return this.state()
        .projects.filter((p) => p.awardedOrgId === u.organisationId || p.status === 'Tendering')
        .map((p) => p.id);
    }
    if (u.accountCategory === 'SiteEngineer' || u.accountCategory === 'SiteSupervisor') {
      return this.state()
        .staffAssignments.filter((a) => a.userId === u.id && a.status === 'Active')
        .map((a) => a.projectId);
    }
    return [];
  });

  readonly visibleContractorProjects = computed<Project[]>(() => {
    const u = this.currentUser();
    const s = this.state();
    if (!u) return [];
    if (u.accountCategory === 'ContractorPM') {
      // PM sees all company awarded/private/direct projects + tender projects where org has an invite
      const orgInvitedProjIds = new Set(
        s.tenderInvitations
          .filter((inv) => inv.contractorOrgId === u.organisationId)
          .map((inv) => inv.projectId),
      );
      return s.projects.filter(
        (p) => p.awardedOrgId === u.organisationId || orgInvitedProjIds.has(p.id),
      );
    }
    if (u.accountCategory === 'SiteEngineer' || u.accountCategory === 'SiteSupervisor') {
      const assigned = new Set(this.assignedProjectIdsForStaff());
      return s.projects.filter((p) => assigned.has(p.id));
    }
    return [];
  });

  readonly visibleNotifications = computed<AppNotification[]>(() => {
    const u = this.currentUser();
    if (!u) return [];
    return this.state().notifications.filter((n) => {
      if (n.recipientUserId === u.id) return true;
      if (n.recipientUserId === 'ALL_ACTIVE' && u.accountState === 'Active') return true;
      if (
        n.recipientUserId === 'CONTRACTORS' &&
        (u.accountCategory === 'ContractorPM' ||
          u.accountCategory === 'SiteEngineer' ||
          u.accountCategory === 'SiteSupervisor')
      ) {
        return true;
      }
      return false;
    });
  });

  readonly unreadNotificationsCount = computed<number>(() => {
    return this.visibleNotifications().filter((n) => !n.isRead).length;
  });

  canAccessProject(projectId: string): boolean {
    const u = this.currentUser();
    if (!u || u.accountState === 'Suspended') return false;
    if (u.accountCategory === 'PlatformAdmin') return true; // metadata-only
    return this.visibleContractorProjects().some((p) => p.id === projectId);
  }

  hasActiveSupervisorForProject(projectId: string): boolean {
    return this.state().staffAssignments.some(
      (a) => a.projectId === projectId && a.role === 'SiteSupervisor' && a.status === 'Active',
    );
  }

  mutate(
    updater: (draft: BuildZyncStateSnapshot) => BuildZyncStateSnapshot,
    audit?: { actionType: string; targetEntity: string; targetRecordId: string; details: string; outcome?: 'Success' | 'Denied' | 'Failed' },
  ): void {
    const now = new Date().toISOString();
    this.state.update((curr) => {
      const cloned = structuredClone(curr);
      const next = updater(cloned);
      if (audit) {
        const actor = this.currentUser();
        const event: AuditEvent = {
          id: `aud_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          actorUserId: actor?.id ?? 'system',
          actorName: actor?.fullName ?? 'System',
          actorRole: actor?.accountCategory ?? 'System',
          actionType: audit.actionType,
          targetEntity: audit.targetEntity,
          targetRecordId: audit.targetRecordId,
          outcome: audit.outcome ?? 'Success',
          details: audit.details,
          correlationId: `CORR-${Date.now().toString(36).toUpperCase()}`,
          timestamp: now,
        };
        next.auditEvents = [event, ...next.auditEvents];
      }
      this.persistSnapshot(next);
      return next;
    });
    this.lastUpdatedAt.set(now);
  }

  pushNotification(input: Omit<AppNotification, 'id' | 'isRead' | 'timestamp'>): void {
    const note: AppNotification = {
      ...input,
      id: `ntf_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      isRead: false,
      timestamp: new Date().toISOString(),
    };
    this.mutate((d) => {
      d.notifications = [note, ...d.notifications];
      return d;
    });
  }

  markNotificationRead(id: string): void {
    this.mutate((d) => {
      d.notifications = d.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n));
      return d;
    });
  }

  markAllNotificationsRead(): void {
    const visibleIds = new Set(this.visibleNotifications().map((n) => n.id));
    this.mutate((d) => {
      d.notifications = d.notifications.map((n) => (visibleIds.has(n.id) ? { ...n, isRead: true } : n));
      return d;
    });
  }

  /** Resolves a notification directly to the exact redesigned project workspace tab or module explaining why it arrived. */
  resolveNotificationRoute(n: AppNotification): string {
    const raw = (n.targetRoute || '').trim();
    const combined = `${n.title} ${n.message}`.toLowerCase();

    if (this.currentRole() === 'SiteSupervisor' || this.currentRole() === 'SiteEngineer') {
      const assignedProjects = this.visibleContractorProjects();
      const matchedSupProj =
        assignedProjects.find((p) => combined.includes(p.title.toLowerCase()) || raw.includes(p.id)) ??
        assignedProjects[0] ??
        null;

      if (raw.startsWith('/supervisor/sites/') && raw.includes('?tab=')) {
        return raw;
      }

      if (matchedSupProj) {
        const base = `/supervisor/sites/${matchedSupProj.id}`;
        if (raw.startsWith('/supervisor/sites/') && raw.length > '/supervisor/sites/'.length && !raw.includes('?tab=')) {
          if (/muster|attendance|crew/.test(combined)) return `${raw}?tab=attendance`;
          if (/delivery|discrepancy|material|po-|receipt/.test(combined)) return `${raw}?tab=receipts`;
          if (/drawing|revision|doc/.test(combined)) return `${raw}?tab=drawings`;
          if (/report|daily/.test(combined)) return `${raw}?tab=reports`;
          if (/chat|message/.test(combined)) return `${raw}?tab=chat`;
          return `${raw}?tab=tasks`;
        }
        if (raw === '/supervisor/attendance' || /muster|attendance|crew/.test(combined)) {
          return `${base}?tab=attendance`;
        }
        if (raw === '/supervisor/receipts' || /delivery|discrepancy|material|po-|receipt/.test(combined)) {
          return `${base}?tab=receipts`;
        }
        if (raw === '/supervisor/drawings' || /drawing|revision|doc/.test(combined)) {
          return `${base}?tab=drawings`;
        }
        if (raw === '/supervisor/reports' || /report|daily/.test(combined)) {
          return `${base}?tab=reports`;
        }
        if (raw === '/supervisor/chat' || /chat|message/.test(combined)) {
          return `${base}?tab=chat`;
        }
        if (
          raw === '/supervisor/tasks' ||
          raw === '/supervisor/issues' ||
          /task|instruction|rectification/.test(combined)
        ) {
          return `${base}?tab=tasks`;
        }
      }

      if (raw.startsWith('/supervisor/') && raw !== '/supervisor/issues') {
        return raw === '/supervisor/dashboard' ? '/supervisor/sites' : raw;
      }
      return matchedSupProj ? `/supervisor/sites/${matchedSupProj.id}?tab=tasks` : '/supervisor/sites';
    }

    const matchedProj =
      this.state().projects.find((p) => combined.includes(p.title.toLowerCase()) || raw.includes(p.id)) ??
      this.state().projects.find((p) => p.ownerLinked && p.status === 'Active');

    if (
      !raw ||
      raw === '/contractor/finance' ||
      raw === '/contractor/workspace' ||
      raw.startsWith('/approvals/') ||
      raw.startsWith('/project/')
    ) {
      if (!matchedProj) return '/contractor/projects';
      if (/selection|spec|material|finish|curat|decision|po-/.test(combined)) {
        return `/contractor/projects/${matchedProj.id}?tab=materials`;
      }
      if (/variation/.test(combined)) {
        return `/contractor/projects/${matchedProj.id}?tab=variations`;
      }
      return `/contractor/projects/${matchedProj.id}?tab=finance`;
    }

    if (raw.startsWith('/contractor/projects/') && !raw.includes('?tab=')) {
      if (/payment|claim|remittance|txn-|invoice|receipt discrepancy/.test(combined) && !/delivery|po-/.test(combined)) {
        return `${raw}?tab=finance`;
      }
      if (/delivery|discrepancy|material|po-/.test(combined)) return `${raw}?tab=materials`;
      if (/variation/.test(combined)) return `${raw}?tab=variations`;
      if (/drawing|rfi|revision|doc/.test(combined)) return `${raw}?tab=documents`;
      if (/defect|issue|qa|inspection|handover/.test(combined)) return `${raw}?tab=quality`;
      if (/milestone|progress|wbs/.test(combined)) return `${raw}?tab=planning`;
    }

    if (raw === '/contractor/notifications') {
      if (n.category === 'Verification' || /cida|verif/.test(combined)) return '/contractor/verification';
      if (n.category === 'Tender') return '/contractor/tenders';
      if (n.category === 'Finance' && matchedProj) return `/contractor/projects/${matchedProj.id}?tab=finance`;
      return '/contractor/dashboard';
    }

    return raw;
  }

  setSessionUser(userId: string, adminMfa = false): void {
    this.currentUserId.set(userId);
    this.adminMfaVerified.set(adminMfa);
    try {
      localStorage.setItem(SESSION_USER_KEY, userId);
      localStorage.setItem(ADMIN_MFA_KEY, String(adminMfa));
    } catch {
      // ignore storage failure
    }
  }

  signOut(): void {
    this.currentUserId.set('');
    this.adminMfaVerified.set(false);
    try {
      localStorage.removeItem(SESSION_USER_KEY);
      localStorage.setItem(ADMIN_MFA_KEY, 'false');
    } catch {
      // ignore
    }
  }

  resetDemoData(): void {
    const fresh = createInitialSeedSnapshot();
    this.state.set(fresh);
    this.currentUserId.set('usr_pm_nimal');
    this.adminMfaVerified.set(false);
    this.persistSnapshot(fresh);
    try {
      localStorage.setItem(SESSION_USER_KEY, 'usr_pm_nimal');
      localStorage.setItem(ADMIN_MFA_KEY, 'false');
    } catch {
      // ignore
    }
    this.showToast('info', 'Demo Reset Complete', 'Restored all BuildZync Sri Lankan projects, staff assignments & Admin verification queues.');
  }

  showToast(tone: ToastNotice['tone'], title: string, message: string): void {
    const id = `tst_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    this.toasts.update((list) => [...list, { id, tone, title, message }]);
    setTimeout(() => {
      this.dismissToast(id);
    }, 4500);
  }

  dismissToast(id: string): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private persistSnapshot(snapshot: BuildZyncStateSnapshot): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // ignore quota limits in test/headless
    }
  }

  private loadInitialState(): BuildZyncStateSnapshot {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as BuildZyncStateSnapshot;
        const seed = createInitialSeedSnapshot();
        if (Array.isArray(parsed.projects)) {
          const freshCovers = new Map(seed.projects.map((p) => [p.id, p.coverImageUrl]));
          let changed = false;
          parsed.projects = parsed.projects.map((p) => {
            if (!p.coverImageUrl || p.coverImageUrl.startsWith('/assets/')) {
              changed = true;
              return {
                ...p,
                coverImageUrl: freshCovers.get(p.id) ?? '/projects/coastal_villa.jpg',
              };
            }
            return p;
          });
          if (Array.isArray(parsed.organisations)) {
            const seedOrgs = new Map(seed.organisations.map((o) => [o.id, o]));
            parsed.organisations = parsed.organisations.map((o) => {
              const ref = seedOrgs.get(o.id);
              const nextPortfolio = (o.portfolio ?? []).map((pf) => {
                if (pf.imageUrl?.startsWith('/assets/')) {
                  changed = true;
                  return {
                    ...pf,
                    imageUrl:
                      ref?.portfolio.find((sp) => sp.id === pf.id)?.imageUrl ?? '/projects/hillside_residence.jpg',
                  };
                }
                return pf;
              });
              if (!o.coverImageUrl || !o.verifiedReviews || !o.headOfficeAddress) {
                changed = true;
              }
              return {
                ...o,
                coverImageUrl: o.coverImageUrl || ref?.coverImageUrl || '/projects/coastal_villa.jpg',
                headOfficeAddress: o.headOfficeAddress || ref?.headOfficeAddress || 'Colombo, Sri Lanka',
                completedBuildsCount: o.completedBuildsCount ?? ref?.completedBuildsCount ?? 8,
                verifiedReviews: o.verifiedReviews ?? ref?.verifiedReviews ?? [],
                portfolio: nextPortfolio,
              };
            });
          }
          if (changed) {
            this.persistSnapshot(parsed);
          }
        }
        if (!Array.isArray(parsed.companyAiProfiles)) {
          parsed.companyAiProfiles = seed.companyAiProfiles;
        }
        return parsed;
      }
    } catch {
      // fallback
    }
    return createInitialSeedSnapshot();
  }

  private loadInitialUserId(): string {
    try {
      const saved = localStorage.getItem(SESSION_USER_KEY);
      if (saved !== null) return saved;
    } catch {
      // ignore
    }
    return '';
  }

  private loadInitialMfa(): boolean {
    try {
      return localStorage.getItem(ADMIN_MFA_KEY) === 'true';
    } catch {
      return false;
    }
  }
}

