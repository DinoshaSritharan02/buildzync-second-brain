import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../core/theme.dart';
import '../../data/models.dart';
import '../../shared/widgets.dart';
import '../../state/app_state.dart';

class MyProjectsScreen extends StatefulWidget {
  const MyProjectsScreen({super.key});

  @override
  State<MyProjectsScreen> createState() => _MyProjectsScreenState();
}

class _MyProjectsScreenState extends State<MyProjectsScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 5, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();

    // GUEST AUTH GATE: Guest users have no private projects (OWN-UC-001)
    if (appState.isGuest) {
      return Scaffold(
        backgroundColor: AppColors.background,
        body: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Card(
                elevation: 2,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(24),
                  side: const BorderSide(color: AppColors.cardBorder),
                ),
                child: Padding(
                  padding: const EdgeInsets.all(24),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        padding: const EdgeInsets.all(18),
                        decoration: const BoxDecoration(
                          color: AppColors.primaryLight,
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(
                          Icons.lock_outline_rounded,
                          color: AppColors.primary,
                          size: 44,
                        ),
                      ),
                      const SizedBox(height: 20),
                      const Text(
                        'Sign In to View Your Projects',
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          fontSize: 21,
                          fontWeight: FontWeight.w800,
                          color: AppColors.navy,
                        ),
                      ),
                      const SizedBox(height: 10),
                      const Text(
                        'Project workspaces, milestones, financial claims, and approved variations are private to registered project owners.',
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          fontSize: 13.5,
                          color: AppColors.textSecondary,
                          height: 1.4,
                        ),
                      ),
                      const SizedBox(height: 24),
                      BuildZyncButton(
                        text: 'Sign In to Your Account',
                        icon: Icons.login_rounded,
                        onPressed: () {
                          appState.setGuestSession('/my-projects');
                          context.push('/auth');
                        },
                      ),
                      const SizedBox(height: 12),
                      BuildZyncButton(
                        text: 'Create a Free Account',
                        icon: Icons.person_add_outlined,
                        isOutlined: true,
                        onPressed: () {
                          appState.setGuestSession('/my-projects');
                          context.push('/auth?mode=register');
                        },
                      ),
                      const SizedBox(height: 16),
                      TextButton.icon(
                        onPressed: () => context.go('/explore'),
                        icon: const Icon(Icons.explore_outlined, size: 18),
                        label: const Text('Browse Public Contractor Directory'),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      );
    }

    final projects = appState.projects;

    final drafts = projects
        .where((p) => p.status == ProjectStatus.draft)
        .toList();
    final directRequests = projects
        .where((p) => p.status == ProjectStatus.directRequest)
        .toList();
    final tendering = projects
        .where(
          (p) =>
              p.status == ProjectStatus.tendering ||
              p.status == ProjectStatus.tenderReady,
        )
        .toList();
    final active = projects
        .where((p) => p.status == ProjectStatus.active)
        .toList();
    final completed = projects
        .where(
          (p) =>
              p.status == ProjectStatus.completed ||
              p.status == ProjectStatus.handedOver,
        )
        .toList();

    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            // Top Header Bar
            Container(
              decoration: const BoxDecoration(
                color: Colors.white,
                border: Border(
                  bottom: BorderSide(color: AppColors.cardBorder, width: 1),
                ),
              ),
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 8,
                                vertical: 3,
                              ),
                              decoration: BoxDecoration(
                                color: AppColors.primaryLight,
                                borderRadius: BorderRadius.circular(6),
                              ),
                              child: const Text(
                                'PORTFOLIO DASHBOARD',
                                style: TextStyle(
                                  fontSize: 10.5,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.primary,
                                  letterSpacing: 0.8,
                                ),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                            const SizedBox(height: 4),
                            const Text(
                              'My Projects',
                              style: TextStyle(
                                fontSize: 24,
                                fontWeight: FontWeight.w800,
                                color: AppColors.navy,
                                letterSpacing: -0.3,
                              ),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 10),
                      BuildZyncButton(
                        text: 'New Project',
                        icon: Icons.add,
                        height: 38,
                        shrinkWrap: true,
                        onPressed: () {
                          context.push('/project/new/create/basic');
                        },
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  // Segmented Tabs with Pill Indicator
                  Container(
                    height: 44,
                    decoration: BoxDecoration(
                      color: const Color(0xFFF1F5F9),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: TabBar(
                      controller: _tabController,
                      indicator: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(10),
                        boxShadow: const [
                          BoxShadow(
                            color: Color(0x12000000),
                            blurRadius: 4,
                            offset: Offset(0, 1),
                          ),
                        ],
                      ),
                      indicatorSize: TabBarIndicatorSize.tab,
                      labelColor: AppColors.navy,
                      unselectedLabelColor: AppColors.textSecondary,
                      labelStyle: const TextStyle(
                        fontWeight: FontWeight.w700,
                        fontSize: 12.5,
                        fontFamily: 'Inter',
                      ),
                      unselectedLabelStyle: const TextStyle(
                        fontWeight: FontWeight.w500,
                        fontSize: 12.5,
                        fontFamily: 'Inter',
                      ),
                      isScrollable: true,
                      tabAlignment: TabAlignment.start,
                      tabs: [
                        Tab(text: 'Active (${active.length})'),
                        Tab(text: 'Direct Requests (${directRequests.length})'),
                        Tab(text: 'Tendering (${tendering.length})'),
                        Tab(text: 'Drafts (${drafts.length})'),
                        Tab(text: 'Done (${completed.length})'),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            // Tab Views
            Expanded(
              child: TabBarView(
                controller: _tabController,
                children: [
                  _buildProjectList(
                    context,
                    active,
                    'No active projects under construction.',
                    actionLabel: 'Create Project',
                    onAction: () => context.push('/project/new/create/basic'),
                  ),
                  _buildProjectList(
                    context,
                    directRequests,
                    'No direct contractor quote requests pending.',
                    actionLabel: 'Explore Contractors',
                    onAction: () => context.go('/explore'),
                  ),
                  _buildProjectList(
                    context,
                    tendering,
                    'No projects currently in tendering.',
                    actionLabel: 'Browse Directory',
                    onAction: () => context.go('/explore'),
                  ),
                  _buildProjectList(
                    context,
                    drafts,
                    'No draft projects saved.',
                    actionLabel: 'Start Draft',
                    onAction: () => context.push('/project/new/create/basic'),
                  ),
                  _buildProjectList(
                    context,
                    completed,
                    'No completed or handed over projects.',
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildProjectList(
    BuildContext context,
    List<Project> list,
    String emptyMsg, {
    String? actionLabel,
    VoidCallback? onAction,
  }) {
    if (list.isEmpty) {
      return EmptyStateView(
        icon: Icons.folder_open_rounded,
        title: 'No Projects Found',
        description: emptyMsg,
        actionLabel: actionLabel,
        onAction: onAction,
      );
    }

    return ListView.separated(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
      itemCount: list.length,
      separatorBuilder: (_, _) => const SizedBox(height: 14),
      itemBuilder: (context, index) {
        final proj = list[index];
        return _buildProjectCard(context, proj);
      },
    );
  }

  Widget _buildProjectCard(BuildContext context, Project proj) {
    return PressableCard(
      onTap: () {
        final appState = context.read<AppState>();
        if (proj.status == ProjectStatus.draft) {
          context.push('/project/${proj.id}/create/basic');
        } else if (proj.status == ProjectStatus.tenderReady) {
          context.push('/project/${proj.id}/draft-readiness');
        } else if (proj.status == ProjectStatus.directRequest) {
          final quote = appState.quotations
              .where((q) => q.projectId == proj.id)
              .firstOrNull;
          if (quote != null) {
            context.push('/quotation/${quote.id}');
          } else {
            context.push('/project/${proj.id}/tenders/tracking');
          }
        } else if (proj.status == ProjectStatus.tendering) {
          context.push('/project/${proj.id}/tenders/tracking');
        } else {
          context.go('/project/${proj.id}/workspace');
        }
      },
      padding: const EdgeInsets.all(16),
      margin: EdgeInsets.zero,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SafeAssetImage(
                assetPath: proj.projectImage ?? 'assets/images/site_survey.jpg',
                width: 80,
                height: 80,
                fit: BoxFit.cover,
                borderRadius: 14,
                fallbackIcon: Icons.home_work_outlined,
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            proj.title,
                            style: const TextStyle(
                              fontSize: 17,
                              fontWeight: FontWeight.w800,
                              color: AppColors.navy,
                              letterSpacing: -0.2,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        _buildStatusPill(proj.status),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        const Icon(
                          Icons.location_on_outlined,
                          size: 13,
                          color: AppColors.textMuted,
                        ),
                        const SizedBox(width: 3),
                        Expanded(
                          child: Text(
                            '${proj.district} · ${proj.category}',
                            style: const TextStyle(
                              color: AppColors.textSecondary,
                              fontSize: 12,
                              fontWeight: FontWeight.w500,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    if (proj.status == ProjectStatus.active) ...[
                      Row(
                        children: [
                          Expanded(
                            child: ClipRRect(
                              borderRadius: BorderRadius.circular(4),
                              child: AnimatedProgressBar(
                                progress: proj.reportedProgressPercent / 100.0,
                                height: 6,
                              ),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Text(
                            '${proj.reportedProgressPercent}%',
                            style: const TextStyle(
                              fontWeight: FontWeight.w800,
                              fontSize: 13,
                              color: AppColors.navy,
                            ),
                          ),
                        ],
                      ),
                    ] else ...[
                      Text(
                        proj.scopeSummary,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontSize: 12.5,
                          color: AppColors.textSecondary,
                          height: 1.3,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
            decoration: BoxDecoration(
              color: const Color(0xFFF8FAFC),
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: const Color(0xFFE2E8F0)),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                if (proj.status == ProjectStatus.active) ...[
                  Expanded(
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(
                          Icons.engineering_outlined,
                          size: 14,
                          color: AppColors.textMuted,
                        ),
                        const SizedBox(width: 6),
                        Expanded(
                          child: Text(
                            proj.awardedContractorName ?? 'Harborline Builders',
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                              color: AppColors.navy,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: const [
                      Text(
                        'Open Workspace',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: AppColors.primary,
                        ),
                      ),
                      SizedBox(width: 3),
                      Icon(
                        Icons.arrow_forward_ios_rounded,
                        size: 11,
                        color: AppColors.primary,
                      ),
                    ],
                  ),
                ] else if (proj.status == ProjectStatus.directRequest) ...[
                  Expanded(
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(
                          Icons.person_pin_circle_outlined,
                          size: 14,
                          color: Color(0xFF6D28D9),
                        ),
                        const SizedBox(width: 6),
                        Expanded(
                          child: Text(
                            proj.awardedContractorName != null
                                ? 'Direct Quote: ${proj.awardedContractorName}'
                                : 'Direct Contractor Quote Ready',
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                              color: AppColors.navy,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: const [
                      Text(
                        'Review Quote',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: Color(0xFF6D28D9),
                        ),
                      ),
                      SizedBox(width: 3),
                      Icon(
                        Icons.arrow_forward_ios_rounded,
                        size: 11,
                        color: Color(0xFF6D28D9),
                      ),
                    ],
                  ),
                ] else if (proj.status == ProjectStatus.tendering ||
                    proj.status == ProjectStatus.tenderReady) ...[
                  Expanded(
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(
                          Icons.gavel_rounded,
                          size: 14,
                          color: AppColors.warning,
                        ),
                        const SizedBox(width: 6),
                        const Expanded(
                          child: Text(
                            '3 Bids Submitted · Reviewing',
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                              color: AppColors.navy,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: const [
                      Text(
                        'View Tenders',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: AppColors.primary,
                        ),
                      ),
                      SizedBox(width: 3),
                      Icon(
                        Icons.arrow_forward_ios_rounded,
                        size: 11,
                        color: AppColors.primary,
                      ),
                    ],
                  ),
                ] else ...[
                  Expanded(
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(
                          Icons.edit_note_rounded,
                          size: 16,
                          color: AppColors.primary,
                        ),
                        const SizedBox(width: 6),
                        const Expanded(
                          child: Text(
                            'Draft Ready · 65% Completed',
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                              color: AppColors.navy,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: const [
                      Text(
                        'Continue Setup',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: AppColors.primary,
                        ),
                      ),
                      SizedBox(width: 3),
                      Icon(
                        Icons.arrow_forward_ios_rounded,
                        size: 11,
                        color: AppColors.primary,
                      ),
                    ],
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatusPill(ProjectStatus status) {
    switch (status) {
      case ProjectStatus.active:
        return StatusPill.active();
      case ProjectStatus.directRequest:
        return StatusPill.directRequest();
      case ProjectStatus.tendering:
        return StatusPill.tendering();
      case ProjectStatus.draft:
        return StatusPill.draft();
      case ProjectStatus.completed:
        return StatusPill.completed();
      default:
        return StatusPill.draft();
    }
  }
}
