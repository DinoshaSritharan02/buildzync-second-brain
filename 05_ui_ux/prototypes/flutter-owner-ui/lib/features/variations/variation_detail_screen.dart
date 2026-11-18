import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../core/formatting.dart';
import '../../core/theme.dart';
import '../../data/models.dart';
import '../../shared/widgets.dart';
import '../../state/app_state.dart';

class VariationDetailScreen extends StatelessWidget {
  final String projectId;
  final String variationId;

  const VariationDetailScreen({
    super.key,
    required this.projectId,
    required this.variationId,
  });

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final v = appState.variations.firstWhere(
      (item) => item.id == variationId,
      orElse: () => appState.variations.first,
    );

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.navy,
        elevation: 0,
        title: const Text(
          'Variation Assessment',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w700,
            color: Colors.white,
          ),
        ),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => context.pop(),
        ),
      ),
      body: AppBackground(
        child: SingleChildScrollView(
          physics: const ClampingScrollPhysics(),
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Proposal Summary Card
              Container(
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
                padding: const EdgeInsets.all(18),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            v.workItem,
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w800,
                              color: AppColors.navy,
                            ),
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 3,
                          ),
                          decoration: BoxDecoration(
                            color: const Color(0xFFF1F5F9),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            DateFormatter.formatDate(v.createdAt),
                            style: const TextStyle(
                              color: AppColors.textSecondary,
                              fontSize: 11,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    const Text(
                      'Change Description:',
                      style: TextStyle(
                        fontWeight: FontWeight.w700,
                        fontSize: 13,
                        color: AppColors.navy,
                      ),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      v.description,
                      style: const TextStyle(
                        color: AppColors.textSecondary,
                        fontSize: 13,
                      ),
                    ),
                    const SizedBox(height: 10),
                    const Text(
                      'Justification / Reason:',
                      style: TextStyle(
                        fontWeight: FontWeight.w700,
                        fontSize: 13,
                        color: AppColors.navy,
                      ),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      v.reason,
                      style: const TextStyle(
                        color: AppColors.textSecondary,
                        fontSize: 13,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Contractor Impact Assessment Card
              Container(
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
                padding: const EdgeInsets.all(18),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Contractor Impact Assessment',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                        color: AppColors.navy,
                      ),
                    ),
                    const SizedBox(height: 14),
                    if (v.assessedCostImpactLkr != null) ...[
                      _buildRow(
                        'Assessed Cost Impact',
                        '${v.assessedCostImpactLkr! >= 0 ? "+" : ""}${CurrencyFormatter.formatLKR(v.assessedCostImpactLkr!)}',
                        isBold: true,
                        valueColor: v.assessedCostImpactLkr! >= 0
                            ? const Color(0xFFD97706)
                            : const Color(0xFF16A34A),
                      ),
                      const SizedBox(height: 6),
                      _buildRow(
                        'Schedule Adjustment',
                        '+${v.assessedScheduleDays} calendar days',
                      ),
                      const SizedBox(height: 14),
                      const Divider(height: 1, color: AppColors.cardBorder),
                      const SizedBox(height: 12),
                      const Text(
                        'Contractor Assessment Notes:',
                        style: TextStyle(
                          fontWeight: FontWeight.w700,
                          fontSize: 13,
                          color: AppColors.navy,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        v.contractorNotes ?? 'Assessed in accordance with current market rates and material availability.',
                        style: const TextStyle(
                          color: AppColors.textSecondary,
                          fontSize: 13,
                        ),
                      ),
                    ] else ...[
                      const Text(
                        'Contractor has not completed impact assessment yet.',
                        style: TextStyle(color: AppColors.textMuted),
                      ),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Legal / Invariant Banner
              Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: const Color(0xFFEFF6FF),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: const Color(0xFFBFDBFE)),
                ),
                child: const Row(
                  children: [
                    Icon(
                      Icons.shield_outlined,
                      color: Color(0xFF2563EB),
                      size: 20,
                    ),
                    SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        'Strict contract invariant: Only formal Owner approval mutates approved contract total. Proposing a variation never alters active baseline.',
                        style: TextStyle(
                          fontSize: 11,
                          color: Color(0xFF1E40AF),
                          fontWeight: FontWeight.w600,
                          height: 1.3,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              if (v.status == VariationStatus.assessed) ...[
                BuildZyncButton(
                  onPressed: () {
                    appState.decideVariation(v.id, true);
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text(
                          'Variation approved. Project contract baseline updated.',
                        ),
                        backgroundColor: AppColors.success,
                      ),
                    );
                  },
                  text: 'Approve Variation & Update Baseline',
                  icon: Icons.check_circle_rounded,
                ),
                const SizedBox(height: 10),
                BuildZyncButton(
                  onPressed: () {
                    appState.decideVariation(v.id, false);
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Variation rejected.'),
                        backgroundColor: AppColors.error,
                      ),
                    );
                  },
                  text: 'Reject Variation Proposal',
                  icon: Icons.cancel_outlined,
                  isOutlined: true,
                ),
              ] else if (v.status == VariationStatus.proposed ||
                  v.status == VariationStatus.clarificationRequested) ...[
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFFFFFBEB),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: const Color(0xFFFDE68A)),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          const Icon(
                            Icons.hourglass_top_rounded,
                            color: Color(0xFFB45309),
                            size: 18,
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              v.status == VariationStatus.clarificationRequested
                                  ? 'Clarification Requested — Awaiting Contractor Assessment'
                                  : 'Awaiting Contractor Cost & Schedule Assessment',
                              style: const TextStyle(
                                fontWeight: FontWeight.w700,
                                fontSize: 13,
                                color: Color(0xFF92400E),
                              ),
                            ),
                          ),
                        ],
                      ),
                      if (v.ownerClarificationNotes != null &&
                          v.ownerClarificationNotes!.isNotEmpty) ...[
                        const SizedBox(height: 6),
                        Text(
                          'Clarification note: ${v.ownerClarificationNotes}',
                          style: const TextStyle(
                            fontSize: 12,
                            color: Color(0xFF92400E),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                BuildZyncButton(
                  onPressed: () {
                    final noteController = TextEditingController();
                    showDialog(
                      context: context,
                      builder: (dCtx) => AlertDialog(
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(18),
                        ),
                        title: const Text('Add Clarification Note'),
                        content: TextField(
                          controller: noteController,
                          maxLines: 3,
                          decoration: const InputDecoration(
                            hintText:
                                'Specify measurements, material expectations, or schedule priority...',
                          ),
                        ),
                        actions: [
                          TextButton(
                            onPressed: () => Navigator.pop(dCtx),
                            child: const Text('Cancel'),
                          ),
                          ElevatedButton(
                            onPressed: () {
                              final txt = noteController.text.trim();
                              if (txt.isEmpty) return;
                              appState.requestVariationClarification(v.id, txt);
                              Navigator.pop(dCtx);
                              ScaffoldMessenger.of(context).showSnackBar(
                                const SnackBar(
                                  content: Text(
                                    'Clarification note sent to contractor.',
                                  ),
                                ),
                              );
                            },
                            child: const Text('Send Note'),
                          ),
                        ],
                      ),
                    );
                  },
                  icon: Icons.edit_note_rounded,
                  text: 'Add Clarification Note',
                ),
                const SizedBox(height: 10),
                BuildZyncButton(
                  onPressed: () {
                    appState.withdrawVariationRequest(v.id);
                    if (context.mounted) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text('Variation proposal withdrawn.'),
                        ),
                      );
                      Navigator.of(context).pop();
                    }
                  },
                  icon: Icons.delete_outline_rounded,
                  isOutlined: true,
                  text: 'Withdraw Proposal',
                ),
              ] else ...[
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: v.status == VariationStatus.approved
                        ? const Color(0xFFDCFCE7)
                        : const Color(0xFFF1F5F9),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(
                      color: v.status == VariationStatus.approved
                          ? const Color(0xFFBBF7D0)
                          : AppColors.cardBorder,
                    ),
                  ),
                  child: Text(
                    'Variation status: ${v.status.name.toUpperCase()}',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontWeight: FontWeight.w700,
                      color: v.status == VariationStatus.approved
                          ? const Color(0xFF166534)
                          : AppColors.textSecondary,
                    ),
                  ),
                ),
              ],
              const SizedBox(height: 32),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildRow(
    String label,
    String value, {
    bool isBold = false,
    Color? valueColor,
  }) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: TextStyle(
            fontSize: isBold ? 14 : 13,
            fontWeight: isBold ? FontWeight.w700 : FontWeight.w500,
            color: isBold ? AppColors.navy : AppColors.textSecondary,
          ),
        ),
        Text(
          value,
          style: TextStyle(
            fontSize: isBold ? 15 : 13,
            fontWeight: isBold ? FontWeight.w800 : FontWeight.w700,
            color: valueColor ?? AppColors.navy,
          ),
        ),
      ],
    );
  }
}
