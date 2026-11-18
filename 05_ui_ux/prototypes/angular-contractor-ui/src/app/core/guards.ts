import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { BuildZyncStoreService } from '../data/buildzync-store.service';
import { ContractorInternalRole } from '../data/models';

export const authGuard: CanActivateFn = () => {
  const store = inject(BuildZyncStoreService);
  const router = inject(Router);
  const user = store.currentUser();

  if (!user) {
    return router.createUrlTree(['/auth']);
  }
  if (user.accountState === 'Suspended') {
    return router.createUrlTree(['/restricted/suspended']);
  }
  if (user.accountCategory === 'PlatformAdmin') {
    if (!store.adminMfaVerified()) {
      return router.createUrlTree(['/admin/auth']);
    }
    return router.createUrlTree(['/admin/dashboard']);
  }
  if (
    user.accountCategory !== 'ContractorPM' &&
    user.accountCategory !== 'SiteEngineer' &&
    user.accountCategory !== 'SiteSupervisor'
  ) {
    return router.createUrlTree(['/restricted/access-denied']);
  }
  return true;
};

export function contractorRoleGuard(allowedRoles: ContractorInternalRole[]): CanActivateFn {
  return (route, state) => {
    const store = inject(BuildZyncStoreService);
    const router = inject(Router);
    const user = store.currentUser();

    if (!user) {
      return router.createUrlTree(['/auth']);
    }
    if (user.accountState === 'Suspended') {
      return router.createUrlTree(['/restricted/suspended']);
    }
    if (user.accountCategory === 'PlatformAdmin') {
      return router.createUrlTree(['/restricted/access-denied'], {
        queryParams: { from: state.url, reason: 'Platform Admin cannot open Contractor tenant workflows.' },
      });
    }
    if (!allowedRoles.includes(user.accountCategory as ContractorInternalRole)) {
      store.mutate((d) => d, {
        actionType: 'UNAUTHORIZED_ROLE_ROUTE_DENIED',
        targetEntity: 'Route',
        targetRecordId: state.url,
        outcome: 'Denied',
        details: `${user.fullName} (${user.accountCategory}) attempted unauthorized route ${state.url}.`,
      });
      return router.createUrlTree(['/restricted/access-denied'], {
        queryParams: { from: state.url, required: allowedRoles.join(', ') },
      });
    }
    return true;
  };
}

export const projectScopeGuard: CanActivateFn = (route) => {
  const store = inject(BuildZyncStoreService);
  const router = inject(Router);
  const user = store.currentUser();
  const projectId = route.paramMap.get('projectId') ?? '';

  if (!user) {
    return router.createUrlTree(['/auth']);
  }
  if (user.accountState === 'Suspended') {
    return router.createUrlTree(['/restricted/suspended']);
  }
  if (!projectId || !store.canAccessProject(projectId)) {
    store.mutate((d) => d, {
      actionType: 'PROJECT_SCOPE_ACCESS_DENIED',
      targetEntity: 'Project',
      targetRecordId: projectId || 'unknown',
      outcome: 'Denied',
      details: `${user.fullName} (${user.accountCategory}) denied access to unassigned/restricted project ${projectId}.`,
    });
    return router.createUrlTree(['/restricted/project', projectId || 'unknown']);
  }
  return true;
};

export const adminMfaGuard: CanActivateFn = () => {
  const store = inject(BuildZyncStoreService);
  const router = inject(Router);
  const user = store.currentUser();

  if (!user || user.accountCategory !== 'PlatformAdmin') {
    return router.createUrlTree(['/admin/auth']);
  }
  if (user.accountState === 'Suspended') {
    return router.createUrlTree(['/restricted/suspended']);
  }
  if (!store.adminMfaVerified()) {
    return router.createUrlTree(['/admin/auth'], {
      queryParams: { mfa: 'required' },
    });
  }
  return true;
};

export const landingRedirectGuard: CanActivateFn = () => {
  const store = inject(BuildZyncStoreService);
  const router = inject(Router);
  const user = store.currentUser();

  if (!user) {
    return router.createUrlTree(['/auth']);
  }
  if (user.accountState === 'Suspended') {
    return router.createUrlTree(['/restricted/suspended']);
  }
  if (user.accountCategory === 'PlatformAdmin') {
    return store.adminMfaVerified()
      ? router.createUrlTree(['/admin/dashboard'])
      : router.createUrlTree(['/admin/auth']);
  }
  if (user.accountCategory === 'SiteEngineer' || user.accountCategory === 'SiteSupervisor') {
    return router.createUrlTree(['/supervisor/dashboard']);
  }
  return router.createUrlTree(['/contractor/dashboard']);
};

