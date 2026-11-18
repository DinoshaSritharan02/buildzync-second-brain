import { Routes } from '@angular/router';
import {
  adminMfaGuard,
  authGuard,
  contractorRoleGuard,
  projectScopeGuard,
} from './core/guards';
import { ContractorShellComponent } from './layouts/contractor-shell.component';
import { AdminShellComponent } from './layouts/admin-shell.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./features/landing/landing-page.component').then((m) => m.LandingPageComponent),
  },
  {
    path: 'auth',
    loadComponent: () =>
      import('./features/auth/auth-workspace.component').then((m) => m.AuthWorkspaceComponent),
  },
  {
    path: 'staff-invite/:token',
    loadComponent: () =>
      import('./features/auth/auth-workspace.component').then((m) => m.AuthWorkspaceComponent),
  },
  {
    path: 'admin/auth',
    loadComponent: () =>
      import('./features/auth/admin-auth.component').then((m) => m.AdminAuthComponent),
  },
  {
    path: 'restricted/suspended',
    loadComponent: () =>
      import('./features/auth/restricted-states.component').then((m) => m.RestrictedStatesComponent),
  },
  {
    path: 'restricted/access-denied',
    loadComponent: () =>
      import('./features/auth/restricted-states.component').then((m) => m.RestrictedStatesComponent),
  },
  {
    path: 'restricted/project/:projectId',
    loadComponent: () =>
      import('./features/auth/restricted-states.component').then((m) => m.RestrictedStatesComponent),
  },

  /* ---------------- CONTRACTOR & SCOPED SITE STAFF SHELL ---------------- */
  {
    path: 'contractor',
    component: ContractorShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        canActivate: [contractorRoleGuard(['ContractorPM'])],
        loadComponent: () =>
          import('./features/contractor/contractor-dashboard.component').then(
            (m) => m.ContractorDashboardComponent,
          ),
      },
      {
        path: 'verification',
        canActivate: [contractorRoleGuard(['ContractorPM'])],
        loadComponent: () =>
          import('./features/contractor/company-verification.component').then(
            (m) => m.CompanyVerificationComponent,
          ),
      },
      {
        path: 'projects',
        canActivate: [contractorRoleGuard(['ContractorPM'])],
        loadComponent: () =>
          import('./features/contractor/projects-portfolio.component').then(
            (m) => m.ProjectsPortfolioComponent,
          ),
      },
      {
        path: 'projects/:projectId',
        canActivate: [contractorRoleGuard(['ContractorPM', 'SiteEngineer', 'SiteSupervisor']), projectScopeGuard],
        loadComponent: () =>
          import('./features/contractor/project-workspace.component').then(
            (m) => m.ProjectWorkspaceComponent,
          ),
      },
      {
        path: 'tenders',
        canActivate: [contractorRoleGuard(['ContractorPM'])],
        loadComponent: () =>
          import('./features/contractor/tenders-quotations.component').then(
            (m) => m.TendersQuotationsComponent,
          ),
      },
      {
        path: 'ai-vault',
        canActivate: [contractorRoleGuard(['ContractorPM'])],
        loadComponent: () =>
          import('./features/contractor/company-ai-vault.component').then(
            (m) => m.CompanyAiVaultComponent,
          ),
      },
      {
        path: 'staff',
        canActivate: [contractorRoleGuard(['ContractorPM'])],
        loadComponent: () =>
          import('./features/contractor/staff-management.component').then(
            (m) => m.StaffManagementComponent,
          ),
      },
      {
        path: 'clients',
        canActivate: [contractorRoleGuard(['ContractorPM'])],
        loadComponent: () =>
          import('./features/contractor/client-directory.component').then(
            (m) => m.ClientDirectoryComponent,
          ),
      },
      {
        path: 'notifications',
        canActivate: [contractorRoleGuard(['ContractorPM', 'SiteEngineer', 'SiteSupervisor'])],
        loadComponent: () =>
          import('./features/contractor/reports-audit-settings.component').then(
            (m) => m.ContractorNotificationsComponent,
          ),
      },
      {
        path: 'reports',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'settings',
        canActivate: [contractorRoleGuard(['ContractorPM', 'SiteEngineer', 'SiteSupervisor'])],
        loadComponent: () =>
          import('./features/contractor/reports-audit-settings.component').then(
            (m) => m.ContractorSettingsComponent,
          ),
      },
    ],
  },

  /* ---------------- LEGACY ENGINEER REDIRECTS (CONSOLIDATED TO SUPERVISOR) ---------------- */
  { path: 'engineer', redirectTo: 'supervisor/dashboard', pathMatch: 'full' },
  { path: 'engineer/dashboard', redirectTo: 'supervisor/dashboard', pathMatch: 'full' },
  { path: 'engineer/projects', redirectTo: 'supervisor/sites', pathMatch: 'full' },
  { path: 'engineer/tasks', redirectTo: 'supervisor/tasks', pathMatch: 'full' },
  { path: 'engineer/drawings', redirectTo: 'supervisor/drawings', pathMatch: 'full' },
  { path: 'engineer/qa', redirectTo: 'supervisor/issues', pathMatch: 'full' },
  { path: 'engineer/materials', redirectTo: 'supervisor/receipts', pathMatch: 'full' },
  { path: 'engineer/chat', redirectTo: 'supervisor/chat', pathMatch: 'full' },

  /* ---------------- SITE SUPERVISOR & FIELD ENGINEERING SCOPED ROUTES ---------------- */
  {
    path: 'supervisor',
    component: ContractorShellComponent,
    canActivate: [authGuard, contractorRoleGuard(['SiteSupervisor', 'SiteEngineer'])],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/site-supervisor/site-supervisor-views.component').then(
            (m) => m.SupervisorDashboardComponent,
          ),
      },
      {
        path: 'sites',
        loadComponent: () =>
          import('./features/site-supervisor/site-supervisor-views.component').then(
            (m) => m.SupervisorSitesComponent,
          ),
      },
      {
        path: 'sites/:projectId',
        loadComponent: () =>
          import('./features/site-supervisor/site-supervisor-views.component').then(
            (m) => m.SupervisorProjectWorkspaceComponent,
          ),
      },
      {
        path: 'tasks',
        loadComponent: () =>
          import('./features/site-supervisor/site-supervisor-views.component').then(
            (m) => m.SupervisorTasksComponent,
          ),
      },
      {
        path: 'attendance',
        loadComponent: () =>
          import('./features/site-supervisor/site-supervisor-views.component').then(
            (m) => m.SupervisorAttendanceComponent,
          ),
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./features/site-supervisor/site-supervisor-views.component').then(
            (m) => m.SupervisorDailyReportsComponent,
          ),
      },
      {
        path: 'receipts',
        loadComponent: () =>
          import('./features/site-supervisor/site-supervisor-views.component').then(
            (m) => m.SupervisorGateReceiptsComponent,
          ),
      },
      {
        path: 'drawings',
        loadComponent: () =>
          import('./features/site-supervisor/site-supervisor-views.component').then(
            (m) => m.SupervisorDrawingsViewComponent,
          ),
      },
      {
        path: 'issues',
        redirectTo: 'tasks',
        pathMatch: 'full',
      },
      {
        path: 'chat',
        loadComponent: () =>
          import('./features/site-supervisor/site-supervisor-views.component').then(
            (m) => m.SupervisorTeamChatComponent,
          ),
      },
    ],
  },

  /* ---------------- PLATFORM ADMIN PORTAL (STRICTLY 7 MODULES) ---------------- */
  {
    path: 'admin',
    component: AdminShellComponent,
    canActivate: [adminMfaGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/admin-dashboard.component').then(
            (m) => m.AdminDashboardComponent,
          ),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/admin/admin-users.component').then((m) => m.AdminUsersComponent),
      },
      {
        path: 'projects',
        loadComponent: () =>
          import('./features/admin/admin-projects.component').then((m) => m.AdminProjectsComponent),
      },
      {
        path: 'verification',
        loadComponent: () =>
          import('./features/admin/admin-verification.component').then(
            (m) => m.AdminVerificationComponent,
          ),
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/admin/admin-notifications.component').then(
            (m) => m.AdminNotificationsComponent,
          ),
      },
      {
        path: 'audit',
        loadComponent: () =>
          import('./features/admin/admin-audit.component').then(
            (m) => m.AdminAuditComponent,
          ),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/admin/admin-settings.component').then((m) => m.AdminSettingsComponent),
      },
    ],
  },

  { path: '**', redirectTo: '' },
];
