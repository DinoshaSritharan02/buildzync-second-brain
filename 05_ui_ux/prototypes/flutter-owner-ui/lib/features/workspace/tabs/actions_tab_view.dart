import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../../core/theme.dart';
import '../../../state/app_state.dart';

class ActionsTabView extends StatelessWidget {
  final String projectId;

  const ActionsTabView({super.key, required this.projectId});

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final project = appState.getProjectById(projectId);
    final isChatUnlocked = project != null && project.isConfirmed;
    final pendingDecisions = appState.decisions
        .where((d) => d.projectId == projectId && !d.isDecided)
        .length;
    final pendingVariations = appState.variations
        .where((v) => v.projectId == projectId)
        .length;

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
                  'Project Action Centre',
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
                child: const Text(
                  'Owner Hub',
                  style: TextStyle(
                    color: AppColors.textSecondary,
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          const Text(
            'Material decisions, change variations, project chat, and digital handover.',
            style: TextStyle(color: AppColors.textSecondary, fontSize: 12),
          ),
          const SizedBox(height: 16),

          // 1. Client Finish & Material Decisions (O-21, O-22)
          _buildActionCard(
            context,
            icon: Icons.palette_outlined,
            iconColor: AppColors.primary,
            iconBg: const Color(0xFFFFEDD5),
            title: 'Owner Decisions & Finishes',
            subtitle:
                '$pendingDecisions Pending Selections (Flooring, Paint, Fixtures)',
            badgeText: pendingDecisions > 0 ? '$pendingDecisions Due' : null,
            badgeColor: AppColors.primary,
            onTap: () {
              context.push('/project/$projectId/actions/decisions');
            },
          ),
          const SizedBox(height: 12),

          // 2. Variations & Change Requests (O-23, O-24)
          _buildActionCard(
            context,
            icon: Icons.layers_outlined,
            iconColor: const Color(0xFF2563EB),
            iconBg: const Color(0xFFEFF6FF),
            title: 'Variations & Change Requests',
            subtitle:
                '$pendingVariations Tracked Changes (Scope additions & credits)',
            badgeText: pendingVariations > 0
                ? '$pendingVariations Changes'
                : null,
            badgeColor: const Color(0xFF2563EB),
            onTap: () {
              context.push('/project/$projectId/actions/variations');
            },
          ),
          const SizedBox(height: 12),

          // 3. Project Messages (O-25)
          _buildActionCard(
            context,
            icon: isChatUnlocked
                ? Icons.chat_bubble_outline
                : Icons.lock_outline_rounded,
            iconColor: isChatUnlocked
                ? const Color(0xFF16A34A)
                : AppColors.textMuted,
            iconBg: isChatUnlocked
                ? const Color(0xFFF0FDF4)
                : const Color(0xFFF1F5F9),
            title: 'Project Messages',
            subtitle: isChatUnlocked
                ? 'Direct record-linked communication with assigned Contractor'
                : 'Chat unlocks after project confirmation inside the workflow',
            badgeText: isChatUnlocked ? null : 'Locked',
            badgeColor: AppColors.textMuted,
            onTap: () {
              if (!isChatUnlocked) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text(
                      'Direct chat is only available after the project is confirmed.',
                    ),
                  ),
                );
                return;
              }
              context.push('/project/$projectId/actions/messages');
            },
          ),
          const SizedBox(height: 12),

          // 4. Digital Handover Package (O-28)
          _buildActionCard(
            context,
            icon: Icons.assignment_turned_in_outlined,
            iconColor: AppColors.navy,
            iconBg: const Color(0xFFF1F5F9),
            title: 'Digital Handover Review',
            subtitle:
                'Final drawings, warranties, manuals & completion checklist',
            onTap: () {
              context.push('/project/$projectId/actions/handover');
            },
          ),
          const SizedBox(height: 32),
        ],
      ),
    );
  }

  Widget _buildActionCard(
    BuildContext context, {
    required IconData icon,
    required Color iconColor,
    required Color iconBg,
    required String title,
    required String subtitle,
    String? badgeText,
    Color? badgeColor,
    required VoidCallback onTap,
  }) {
    return Container(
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
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              Container(
                width: 44,
                height: 44,
                decoration: BoxDecoration(
                  color: iconBg,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Icon(icon, color: iconColor, size: 22),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: const TextStyle(
                        fontWeight: FontWeight.w700,
                        fontSize: 15,
                        color: AppColors.navy,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      subtitle,
                      style: const TextStyle(
                        fontSize: 11,
                        color: AppColors.textSecondary,
                      ),
                    ),
                  ],
                ),
              ),
              if (badgeText != null) ...[
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 3,
                  ),
                  decoration: BoxDecoration(
                    color: badgeColor ?? AppColors.primary,
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    badgeText,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 10,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
                const SizedBox(width: 8),
              ],
              const Icon(
                Icons.chevron_right,
                size: 20,
                color: AppColors.textMuted,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
