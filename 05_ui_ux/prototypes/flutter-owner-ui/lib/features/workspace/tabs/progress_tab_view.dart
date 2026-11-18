import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../../core/execution_ai_service.dart';
import '../../../core/formatting.dart';
import '../../../core/theme.dart';
import '../../../data/models.dart';
import '../../../state/app_state.dart';

class ProgressTabView extends StatelessWidget {
  final String projectId;

  const ProgressTabView({super.key, required this.projectId});

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final project = appState.getProjectById(projectId);
    final isChatUnlocked = project != null && project.isConfirmed;
    final milestones = appState.milestones
        .where((m) => m.projectId == projectId)
        .toList();

    return SingleChildScrollView(
      physics: const ClampingScrollPhysics(),
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              const Expanded(
                child: Text(
                  'Construction Milestones',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w800,
                    color: AppColors.navy,
                    letterSpacing: -0.2,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 10,
                  vertical: 4,
                ),
                decoration: BoxDecoration(
                  color: const Color(0xFFF1F5F9),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  '${milestones.length} Stages Tracked',
                  style: const TextStyle(
                    color: AppColors.textSecondary,
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),

          ...milestones.map((ms) => _buildMilestoneCard(context, ms, appState)),

          const SizedBox(height: 14),
          // Clarification shortcut (confirmed workflow only)
          if (isChatUnlocked)
            OutlinedButton.icon(
              style: OutlinedButton.styleFrom(
                padding:
                    const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(11),
                ),
                side: const BorderSide(color: AppColors.primary, width: 1.25),
              ),
              onPressed: () {
                context.push('/project/$projectId/actions/messages');
              },
              icon: const Icon(
                Icons.chat_bubble_outline,
                color: AppColors.primary,
                size: 16,
              ),
              label: const Text(
                'Ask Contractor Progress Clarification',
                style: TextStyle(
                  color: AppColors.primary,
                  fontWeight: FontWeight.w600,
                  fontSize: 12.5,
                ),
              ),
            ),
          const SizedBox(height: 32),
        ],
      ),
    );
  }

  Widget _buildMilestoneCard(
    BuildContext context,
    Milestone ms,
    AppState appState,
  ) {
    final tasks = appState.tasksForMilestone(ms.id);
    final publishedTasks = tasks
        .where(
          (t) => t.status == WorkTaskStatus.completed && t.publishedToOwner,
        )
        .toList();
    final pendingOwnerReviewCount = publishedTasks
        .where((t) => !t.ownerAccepted)
        .length;
    final taskPhotoCount = publishedTasks.fold<int>(
      0,
      (sum, t) => sum + t.verificationPhotos.length,
    );
    final displayPhotoCount = tasks.isNotEmpty
        ? taskPhotoCount
        : ms.photoUrls.length;
    final approvedTasksCount = publishedTasks.where((t) => t.ownerAccepted).length;
    final visualCheck = ExecutionAiService.inspectMilestoneEvidence(
      milestone: ms,
      photoCount: displayPhotoCount,
      approvedTasksCount: approvedTasksCount,
      totalTasksCount: tasks.length,
    );

    Color badgeBg;
    Color badgeText;
    String statusTitle;
    IconData statusIcon;

    switch (ms.status) {
      case MilestoneStatus.accepted:
        badgeBg = const Color(0xFFDCFCE7);
        badgeText = const Color(0xFF166534);
        statusTitle = 'Accepted';
        statusIcon = Icons.check_circle;
        break;
      case MilestoneStatus.reported:
        badgeBg = const Color(0xFFEFF6FF);
        badgeText = const Color(0xFF1D4ED8);
        statusTitle = 'Pending Verification';
        statusIcon = Icons.pending_actions;
        break;
      case MilestoneStatus.delayed:
        badgeBg = const Color(0xFFFEE2E2);
        badgeText = const Color(0xFF991B1B);
        statusTitle = 'Delay Notice';
        statusIcon = Icons.warning_amber_rounded;
        break;
      default:
        badgeBg = const Color(0xFFF1F5F9);
        badgeText = AppColors.textSecondary;
        statusTitle = 'Planned Stage';
        statusIcon = Icons.schedule;
    }

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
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
      child: InkWell(
        borderRadius: BorderRadius.circular(18),
        onTap: () {
          context.push('/project/$projectId/progress/${ms.id}');
        },
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(
                      ms.phaseName.toUpperCase(),
                      style: const TextStyle(
                        color: AppColors.textMuted,
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                        letterSpacing: 0.5,
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Flexible(
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 7,
                        vertical: 3,
                      ),
                      decoration: BoxDecoration(
                        color: badgeBg,
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(statusIcon, size: 12, color: badgeText),
                          const SizedBox(width: 4),
                          Flexible(
                            child: Text(
                              statusTitle,
                              style: TextStyle(
                                color: badgeText,
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                              ),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                ms.title,
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w800,
                  color: AppColors.navy,
                ),
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  const Icon(
                    Icons.calendar_today_outlined,
                    size: 13,
                    color: AppColors.textMuted,
                  ),
                  const SizedBox(width: 6),
                  Expanded(
                    child: Text(
                      'Planned Stage Date: ${DateFormatter.formatDate(ms.plannedDate)}',
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              // Progress Bar
              ClipRRect(
                borderRadius: BorderRadius.circular(6),
                child: LinearProgressIndicator(
                  value: ms.percentComplete / 100.0,
                  backgroundColor: const Color(0xFFF1F5F9),
                  valueColor: AlwaysStoppedAnimation<Color>(
                    ms.status == MilestoneStatus.accepted
                        ? const Color(0xFF16A34A)
                        : AppColors.primary,
                  ),
                  minHeight: 8,
                ),
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  Expanded(
                    child: Text(
                      tasks.isNotEmpty
                          ? '${ms.percentComplete}% Complete · ${publishedTasks.length}/${tasks.length} Tasks Published'
                          : '${ms.percentComplete}% Complete',
                      style: const TextStyle(
                        fontWeight: FontWeight.w700,
                        fontSize: 12,
                        color: AppColors.navy,
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(
                        Icons.photo_camera_outlined,
                        size: 14,
                        color: AppColors.textMuted,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        '$displayPhotoCount Site Photos',
                        style: const TextStyle(
                          fontSize: 11,
                          color: AppColors.textSecondary,
                        ),
                      ),
                      const SizedBox(width: 4),
                      const Icon(
                        Icons.chevron_right,
                        size: 16,
                        color: AppColors.textMuted,
                      ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 6,
                runSpacing: 6,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 3,
                    ),
                    decoration: BoxDecoration(
                      color: const Color(0xFFEEF2FF),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: const Color(0xFFC7D2FE)),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(
                          Icons.auto_awesome_rounded,
                          size: 11,
                          color: Color(0xFF4F46E5),
                        ),
                        const SizedBox(width: 4),
                        Text(
                          'AI Photo Check: ${visualCheck.readinessScore}% Readiness',
                          style: const TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w700,
                            color: Color(0xFF4F46E5),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              if (tasks.isNotEmpty) ...[
                const SizedBox(height: 12),
                const Divider(height: 1, color: AppColors.cardBorder),
                const SizedBox(height: 10),
                if (pendingOwnerReviewCount > 0) ...[
                  Container(
                    width: double.infinity,
                    margin: const EdgeInsets.only(bottom: 8),
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 6,
                    ),
                    decoration: BoxDecoration(
                      color: const Color(0xFFFFF7ED),
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(
                        color: AppColors.primary.withValues(alpha: 0.35),
                      ),
                    ),
                    child: Row(
                      children: [
                        const Icon(
                          Icons.fact_check_outlined,
                          size: 14,
                          color: AppColors.primary,
                        ),
                        const SizedBox(width: 6),
                        Expanded(
                          child: Text(
                            '$pendingOwnerReviewCount completed task awaiting your site photo review',
                            style: const TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                              color: Color(0xFF9A3412),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
                ...tasks.map((task) => _buildCompactTaskPreviewRow(task)),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildCompactTaskPreviewRow(MilestoneTask task) {
    final isPublishedDone =
        task.status == WorkTaskStatus.completed && task.publishedToOwner;
    final isPmGatePending =
        task.status == WorkTaskStatus.completed && !task.publishedToOwner;

    IconData icon;
    Color iconColor;
    String tagText;
    Color tagBg;
    Color tagColor;

    if (isPublishedDone && task.ownerAccepted) {
      icon = Icons.check_circle_rounded;
      iconColor = const Color(0xFF16A34A);
      tagText = '${task.verificationPhotos.length} Photos · Accepted';
      tagBg = const Color(0xFFDCFCE7);
      tagColor = const Color(0xFF166534);
    } else if (isPublishedDone && task.ownerIssueStatus == 'Open') {
      icon = Icons.report_problem_rounded;
      iconColor = const Color(0xFFDC2626);
      tagText = 'Issue Raised';
      tagBg = const Color(0xFFFEE2E2);
      tagColor = const Color(0xFF991B1B);
    } else if (isPublishedDone) {
      icon = Icons.photo_library_outlined;
      iconColor = AppColors.primary;
      tagText = '${task.verificationPhotos.length} Photos · Review';
      tagBg = const Color(0xFFEFF6FF);
      tagColor = const Color(0xFF1D4ED8);
    } else if (isPmGatePending) {
      icon = Icons.hourglass_top_rounded;
      iconColor = const Color(0xFFD97706);
      tagText = 'PM Review';
      tagBg = const Color(0xFFFFFBEB);
      tagColor = const Color(0xFF92400E);
    } else {
      icon = Icons.radio_button_checked;
      iconColor = AppColors.textMuted;
      tagText = '${task.progressPercent}%';
      tagBg = const Color(0xFFF1F5F9);
      tagColor = AppColors.textSecondary;
    }

    return Padding(
      padding: const EdgeInsets.only(bottom: 6),
      child: Row(
        children: [
          Icon(icon, size: 15, color: iconColor),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              task.title,
              style: const TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: AppColors.navy,
              ),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
          ),
          const SizedBox(width: 8),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
            decoration: BoxDecoration(
              color: tagBg,
              borderRadius: BorderRadius.circular(6),
            ),
            child: Text(
              tagText,
              style: TextStyle(
                fontSize: 10,
                fontWeight: FontWeight.w700,
                color: tagColor,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
