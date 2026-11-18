import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../core/formatting.dart';
import '../../core/theme.dart';
import '../../shared/widgets.dart';
import '../../state/app_state.dart';

class ProjectDraftReadinessScreen extends StatelessWidget {
  final String projectId;

  const ProjectDraftReadinessScreen({super.key, required this.projectId});

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final project = appState.getProjectById(projectId);

    if (project == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Project Draft')),
        body: const Center(child: Text('Project not found.')),
      );
    }

    final isTenderReady =
        project.title.isNotEmpty &&
        project.district.isNotEmpty &&
        project.ownerBudgetLkr > 0 &&
        project.scopeSummary.isNotEmpty;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.navy,
        elevation: 0,
        title: const Text(
          'Tender Readiness Summary',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w700,
            color: Colors.white,
          ),
        ),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => context.go('/my-projects'),
        ),
      ),
      body: AppBackground(
        blueprintOpacity: 0.06,
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 18),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Readiness Score Card
              Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(
                    color: isTenderReady
                        ? AppColors.success.withValues(alpha: 0.4)
                        : AppColors.warning.withValues(alpha: 0.4),
                    width: 1.5,
                  ),
                  boxShadow: const [
                    BoxShadow(
                      color: Color(0x06000000),
                      blurRadius: 10,
                      offset: Offset(0, 3),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(8),
                          decoration: BoxDecoration(
                            color: isTenderReady
                                ? AppColors.successLight
                                : AppColors.warningLight,
                            shape: BoxShape.circle,
                          ),
                          child: Icon(
                            isTenderReady
                                ? Icons.verified_rounded
                                : Icons.pending_actions_rounded,
                            color: isTenderReady
                                ? AppColors.success
                                : AppColors.warning,
                            size: 24,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                isTenderReady
                                    ? '100% Ready for Tender'
                                    : 'Incomplete Draft (Pending Details)',
                                style: TextStyle(
                                  fontSize: 16.5,
                                  fontWeight: FontWeight.w800,
                                  color: isTenderReady
                                      ? AppColors.success
                                      : AppColors.warning,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                isTenderReady
                                    ? 'Scope v${project.scopeVersion} baseline validated · Ready for contractor invite'
                                    : 'Please complete all required fields before issuing invitations.',
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: AppColors.textSecondary,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(4),
                      child: LinearProgressIndicator(
                        value: isTenderReady ? 1.0 : 0.65,
                        minHeight: 6,
                        backgroundColor: const Color(0xFFF1F5F9),
                        valueColor: AlwaysStoppedAnimation<Color>(
                          isTenderReady ? AppColors.success : AppColors.warning,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),

              // Project Snapshot Card
              Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(color: AppColors.cardBorder, width: 1.2),
                  boxShadow: const [
                    BoxShadow(
                      color: Color(0x06000000),
                      blurRadius: 10,
                      offset: Offset(0, 3),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            project.title,
                            style: const TextStyle(
                              fontSize: 19,
                              fontWeight: FontWeight.w800,
                              color: AppColors.navy,
                              letterSpacing: -0.2,
                            ),
                          ),
                        ),
                        IconButton(
                          icon: const Icon(
                            Icons.edit_outlined,
                            color: AppColors.primary,
                            size: 20,
                          ),
                          onPressed: () {
                            context.push('/project/${project.id}/create/basic');
                          },
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    _buildRow('Category', project.category),
                    const Divider(height: 14, color: AppColors.cardBorder),
                    _buildRow('District / Region', project.district),
                    const Divider(height: 14, color: AppColors.cardBorder),
                    _buildRow(
                      'Private Site Address',
                      project.privateSiteAddress,
                    ),
                    const Divider(height: 14, color: AppColors.cardBorder),
                    _buildRow('Estimated Size', project.sizeDescription),
                    const Divider(height: 14, color: AppColors.cardBorder),
                    _buildRow(
                      'Target Budget',
                      CurrencyFormatter.formatLKR(project.ownerBudgetLkr),
                    ),
                    const Divider(height: 14, color: AppColors.cardBorder),
                    _buildRow(
                      'Budget Visibility',
                      project.isBudgetDisclosed
                          ? 'Disclosed to Bidders'
                          : 'Private (Blind Tender)',
                    ),
                    const Divider(height: 14, color: AppColors.cardBorder),
                    _buildRow(
                      'Requested Start',
                      DateFormatter.formatDate(project.requestedStartDate),
                    ),
                    if (project.requestedDurationMonths != null ||
                        project.targetCompletionDate != null) ...[
                      const Divider(height: 14, color: AppColors.cardBorder),
                      _buildRow(
                        'Requested Handover',
                        [
                          if (project.requestedDurationMonths != null)
                            '${project.requestedDurationMonths} months',
                          if (project.targetCompletionDate != null)
                            DateFormatter.formatDate(
                              project.targetCompletionDate!,
                            ),
                        ].join(' · '),
                      ),
                    ],
                    const SizedBox(height: 12),
                    const Text(
                      'Scope Summary:',
                      style: TextStyle(
                        fontWeight: FontWeight.w700,
                        fontSize: 12.5,
                        color: AppColors.navy,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      project.scopeSummary,
                      style: const TextStyle(
                        color: AppColors.textSecondary,
                        fontSize: 13,
                        height: 1.4,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),

              // Attachments Review
              Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(color: AppColors.cardBorder, width: 1.2),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Uploaded Documents & Plans',
                      style: TextStyle(
                        fontSize: 15.5,
                        fontWeight: FontWeight.w800,
                        color: AppColors.navy,
                      ),
                    ),
                    const SizedBox(height: 6),
                    if (project.attachments.isEmpty)
                      const Text(
                        'No attachments uploaded yet. You can still invite contractors using the scope specifications.',
                        style: TextStyle(
                          color: AppColors.textMuted,
                          fontSize: 12.5,
                        ),
                      )
                    else
                      ...project.attachments.map(
                        (att) => Container(
                          margin: const EdgeInsets.only(top: 8),
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: const Color(0xFFF8FAFC),
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(color: const Color(0xFFE2E8F0)),
                          ),
                          child: Row(
                            children: [
                              Icon(
                                att.type == 'image'
                                    ? Icons.image_outlined
                                    : Icons.picture_as_pdf_outlined,
                                color: AppColors.primary,
                                size: 22,
                              ),
                              const SizedBox(width: 10),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      att.name,
                                      style: const TextStyle(
                                        fontSize: 13,
                                        fontWeight: FontWeight.w700,
                                        color: AppColors.navy,
                                      ),
                                    ),
                                    Text(
                                      att.isSharedWithContractors
                                          ? 'Shared with Bidders'
                                          : 'Private Reference',
                                      style: TextStyle(
                                        fontSize: 11,
                                        color: att.isSharedWithContractors
                                            ? AppColors.success
                                            : AppColors.textMuted,
                                        fontWeight: FontWeight.w600,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                  ],
                ),
              ),
              const SizedBox(height: 24),

              if (isTenderReady) ...[
                BuildZyncButton(
                  onPressed: () {
                    context.push('/project/${project.id}/tenders/composer');
                  },
                  icon: Icons.send_rounded,
                  text: 'Invite Contractors to Tender',
                ),
                const SizedBox(height: 12),
              ],

              BuildZyncButton(
                onPressed: () => context.go('/my-projects'),
                icon: Icons.arrow_back_rounded,
                isOutlined: true,
                text: 'Return to My Projects',
              ),
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildRow(String label, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: const TextStyle(
            color: AppColors.textSecondary,
            fontSize: 12.5,
            fontWeight: FontWeight.w500,
          ),
        ),
        Text(
          value,
          style: const TextStyle(
            fontWeight: FontWeight.w700,
            color: AppColors.navy,
            fontSize: 13,
          ),
        ),
      ],
    );
  }
}
