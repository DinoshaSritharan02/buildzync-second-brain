import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import 'app_shell.dart';
import '../state/app_state.dart';
import '../features/auth/start_screen.dart';
import '../features/auth/language_selection_screen.dart';
import '../features/auth/welcome_screen.dart';
import '../features/auth/auth_workspace_screen.dart';
import '../features/discovery/contractor_directory_screen.dart';
import '../features/discovery/contractor_profile_screen.dart';
import '../features/discovery/direct_contractor_intake_screen.dart';
import '../features/dashboard/home_screen.dart';
import '../features/projects/my_projects_screen.dart';
import '../features/projects/create_project_basic_screen.dart';
import '../features/projects/create_project_finance_screen.dart';
import '../features/projects/project_draft_readiness_screen.dart';
import '../features/tenders/tender_composer_screen.dart';
import '../features/tenders/tender_tracking_screen.dart';
import '../features/quotations/quotation_inbox_screen.dart';
import '../features/quotations/quotation_detail_screen.dart';
import '../features/agreement/agreement_review_screen.dart';
import '../features/workspace/project_workspace_overview_screen.dart';
import '../features/progress/milestone_detail_screen.dart';
import '../features/documents/document_detail_screen.dart';
import '../features/finance/milestone_claim_detail_screen.dart';
import '../features/approvals/owner_decision_centre_screen.dart';
import '../features/approvals/finish_decision_detail_screen.dart';
import '../features/variations/variation_list_screen.dart';
import '../features/variations/variation_detail_screen.dart';
import '../features/messages/project_messages_screen.dart';
import '../features/handover/digital_handover_screen.dart';
import '../features/notifications/notification_centre_screen.dart';
import '../features/account/account_settings_screen.dart';

final GlobalKey<NavigatorState> _rootNavigatorKey = GlobalKey<NavigatorState>();
final GlobalKey<NavigatorState> _shellNavigatorKey =
    GlobalKey<NavigatorState>();

final GoRouter appRouter = GoRouter(
  navigatorKey: _rootNavigatorKey,
  initialLocation: '/start',
  routes: [
    // Brand Splash / Start Screen
    GoRoute(
      path: '/start',
      builder: (context, state) => const StartScreen(),
    ),

    // Language Selection Onboarding
    GoRoute(
      path: '/language',
      builder: (context, state) => const LanguageSelectionScreen(),
    ),

    // Welcome / Guest Entry (O-01)
    GoRoute(
      path: '/welcome',
      builder: (context, state) => const WelcomeScreen(),
    ),

    // Unified Auth Workspace (O-04)
    GoRoute(
      path: '/auth',
      builder: (context, state) {
        final mode = state.uri.queryParameters['mode'] ?? 'login';
        return AuthWorkspaceScreen(initialMode: mode);
      },
    ),

    // Notifications (O-29)
    GoRoute(
      path: '/notifications',
      builder: (context, state) => const NotificationCentreScreen(),
    ),

    // Account & Settings (O-30)
    GoRoute(
      path: '/account',
      builder: (context, state) => const AccountSettingsScreen(),
    ),

    // Contractor Public Profile (O-03)
    GoRoute(
      path: '/contractor/:id',
      builder: (context, state) {
        final id = state.pathParameters['id'] ?? 'c1_harborline';
        return ContractorProfileScreen(contractorId: id);
      },
    ),

    // Direct Contractor Project Intake & Quotation Request
    GoRoute(
      path: '/contractor/:id/direct-intake',
      builder: (context, state) {
        final id = state.pathParameters['id'] ?? 'c1_harborline';
        return DirectContractorIntakeScreen(contractorId: id);
      },
    ),

    // Project Creation Step 1: Basic Details (O-06)
    GoRoute(
      path: '/project/:id/create/basic',
      builder: (context, state) {
        final id = state.pathParameters['id'];
        return CreateProjectBasicScreen(
          existingDraftId: id == 'new' ? null : id,
        );
      },
    ),

    // Project Creation Step 2: Financial Details (O-07)
    GoRoute(
      path: '/project/:id/create/finance',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        return CreateProjectFinanceScreen(projectId: id);
      },
    ),

    // Project Draft Readiness Summary (O-08)
    GoRoute(
      path: '/project/:id/draft-readiness',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        return ProjectDraftReadinessScreen(projectId: id);
      },
    ),

    // Direct Request / Tender Tracking Shortcut
    GoRoute(
      path: '/project/:id/tenders',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        return TenderTrackingScreen(projectId: id);
      },
    ),

    // Tender Composer (O-09)
    GoRoute(
      path: '/project/:id/tenders/composer',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        return TenderComposerScreen(projectId: id);
      },
    ),

    // Tender Tracking (O-10)
    GoRoute(
      path: '/project/:id/tenders/tracking',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        return TenderTrackingScreen(projectId: id);
      },
    ),

    // Quotation Inbox & Compare (O-11)
    GoRoute(
      path: '/project/:id/tenders/quotes',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        return QuotationInboxScreen(projectId: id);
      },
    ),

    // Quotation Details & Clarification (O-12)
    GoRoute(
      path: '/project/:id/tenders/quotes/:quoteId',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        final qId = state.pathParameters['quoteId']!;
        return QuotationDetailScreen(projectId: id, quoteId: qId);
      },
    ),

    // Direct Quotation shortcut
    GoRoute(
      path: '/quotation/:quoteId',
      builder: (context, state) {
        final qId = state.pathParameters['quoteId']!;
        final appState = Provider.of<AppState>(context, listen: false);
        final quote = appState.quotations.firstWhere(
          (q) => q.id == qId,
          orElse: () => appState.quotations.first,
        );
        return QuotationDetailScreen(projectId: quote.projectId, quoteId: qId);
      },
    ),

    // Selection & Agreement Review (O-13)
    GoRoute(
      path: '/project/:id/agreement/select/:quoteId',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        final qId = state.pathParameters['quoteId']!;
        return AgreementReviewScreen(projectId: id, quoteId: qId);
      },
    ),

    // Direct Contractor Agreement Path B (O-13)
    GoRoute(
      path: '/project/:id/agreement/direct',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        return AgreementReviewScreen(projectId: id, isDirectPath: true);
      },
    ),

    // Active Project Workspace (O-14 & 5 Contextual Tabs)
    GoRoute(
      path: '/project/:id/workspace',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        final tabParam = state.uri.queryParameters['tab'];
        final initialTab = int.tryParse(tabParam ?? '0') ?? 0;
        return ProjectWorkspaceOverviewScreen(
          projectId: id,
          initialTabIndex: initialTab,
        );
      },
    ),

    // Milestone Detail & Quality (O-18)
    GoRoute(
      path: '/project/:id/progress/:msId',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        final msId = state.pathParameters['msId']!;
        return MilestoneDetailScreen(projectId: id, milestoneId: msId);
      },
    ),
    GoRoute(
      path: '/project/:id/progress/milestone/:msId',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        final msId = state.pathParameters['msId']!;
        return MilestoneDetailScreen(projectId: id, milestoneId: msId);
      },
    ),

    // Document Viewer & Comments (O-16)
    GoRoute(
      path: '/project/:id/documents/:docId',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        final docId = state.pathParameters['docId']!;
        return DocumentDetailScreen(projectId: id, documentId: docId);
      },
    ),

    // Milestone Claim Detail & Payment (O-20)
    GoRoute(
      path: '/project/:id/finance/claim/:claimId',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        final cId = state.pathParameters['claimId']!;
        return MilestoneClaimDetailScreen(projectId: id, claimId: cId);
      },
    ),

    // Owner Decision Centre (O-21)
    GoRoute(
      path: '/project/:id/actions/decisions',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        return OwnerDecisionCentreScreen(projectId: id);
      },
    ),

    // Finish Decision Detail (O-22)
    GoRoute(
      path: '/project/:id/actions/decisions/:decId',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        final decId = state.pathParameters['decId']!;
        return FinishDecisionDetailScreen(projectId: id, decisionId: decId);
      },
    ),

    // Variation List (O-23)
    GoRoute(
      path: '/project/:id/actions/variations',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        return VariationListScreen(projectId: id);
      },
    ),

    // Variation Detail (O-24)
    GoRoute(
      path: '/project/:id/actions/variations/:varId',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        final varId = state.pathParameters['varId']!;
        return VariationDetailScreen(projectId: id, variationId: varId);
      },
    ),

    // Project Messages (O-25)
    GoRoute(
      path: '/project/:id/actions/messages',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        return ProjectMessagesScreen(projectId: id);
      },
    ),

    // Alias redirect for /projects
    GoRoute(
      path: '/projects',
      redirect: (context, state) => '/my-projects',
    ),

    // Digital Handover (O-28)
    GoRoute(
      path: '/project/:id/actions/handover',
      builder: (context, state) {
        final id = state.pathParameters['id']!;
        return DigitalHandoverScreen(projectId: id);
      },
    ),

    // ==========================================
    // GLOBAL 3-TAB SHELL ROUTES
    // ==========================================
    ShellRoute(
      navigatorKey: _shellNavigatorKey,
      builder: (context, state, child) {
        return GlobalShellScaffold(child: child);
      },
      routes: [
        GoRoute(path: '/home', builder: (context, state) => const HomeScreen()),
        GoRoute(
          path: '/explore',
          builder: (context, state) => const ContractorDirectoryScreen(),
        ),
        GoRoute(
          path: '/my-projects',
          builder: (context, state) => const MyProjectsScreen(),
        ),
      ],
    ),
  ],
);
