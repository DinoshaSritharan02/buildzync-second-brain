import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../../core/formatting.dart';
import '../../../core/theme.dart';
import '../../../data/models.dart';
import '../../../state/app_state.dart';

class FinanceTabView extends StatefulWidget {
  final String projectId;

  const FinanceTabView({super.key, required this.projectId});

  @override
  State<FinanceTabView> createState() => _FinanceTabViewState();
}

class _FinanceTabViewState extends State<FinanceTabView> {
  String _selectedFilter = 'All';

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final project = appState.getProjectById(widget.projectId);
    final claims = appState.claims
        .where((c) => c.projectId == widget.projectId)
        .toList();
    final payments = appState.payments
        .where((p) => p.projectId == widget.projectId)
        .toList();

    final approvedVariations = appState.variations
        .where(
          (v) =>
              v.projectId == widget.projectId &&
              v.status == VariationStatus.approved,
        )
        .fold<int>(0, (sum, v) => sum + (v.assessedCostImpactLkr ?? 0));

    // Dynamic Financial Calculations (baseline excludes variations to prevent double-counting)
    final originalAgreedContract = project?.baselineContractLkr ?? 0;
    final totalAuthorizedBudget = originalAgreedContract + approvedVariations;

    // Actual payments made & acknowledged by contractor
    final totalSent = payments.fold<int>(0, (sum, p) => sum + p.amountSentLkr);
    final totalPaidAcknowledged = payments
        .where((p) => p.contractorAcknowledged)
        .fold<int>(0, (sum, p) => sum + (p.amountAcknowledgedLkr ?? p.amountSentLkr));

    final remainingCommittedBalance =
        (totalAuthorizedBudget - totalPaidAcknowledged).clamp(0, totalAuthorizedBudget);
    final disbursementPercent = totalAuthorizedBudget > 0
        ? (totalPaidAcknowledged / totalAuthorizedBudget * 100).clamp(0, 100).toDouble()
        : 0.0;

    // 3-Category Cost Classification Aggregations
    final totalPlannedBaseCost = claims.fold<int>(
      0,
      (sum, c) => sum + c.plannedAmount,
    );
    final totalVariationExtraCost = claims.fold<int>(
      0,
      (sum, c) => sum + c.variationAmount,
    );
    final totalUnforeseenExtraCost = claims.fold<int>(
      0,
      (sum, c) => sum + c.unforeseenAmount,
    );
    final totalExtraCosts = totalVariationExtraCost + totalUnforeseenExtraCost;

    // Filtered claims stream
    final filteredClaims = claims.where((c) {
      if (_selectedFilter == 'Paid') {
        return c.status == ClaimStatus.paidAcknowledged;
      } else if (_selectedFilter == 'In Transit') {
        return c.status == ClaimStatus.paidSent;
      } else if (_selectedFilter == 'Pending') {
        return c.status == ClaimStatus.submitted ||
            c.status == ClaimStatus.clarificationRequested;
      }
      return true;
    }).toList();

    return SingleChildScrollView(
      physics: const ClampingScrollPhysics(),
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Section Title
          Row(
            children: [
              const Expanded(
                child: Text(
                  'Financial Health & Claims',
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
                  '${claims.length} Milestone Claims',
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

          // 1. Executive Financial Control Hero Card
          Container(
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFF0F172A), Color(0xFF1E293B)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(20),
              boxShadow: [
                BoxShadow(
                  color: const Color(0xFF0F172A).withValues(alpha: 0.3),
                  blurRadius: 14,
                  offset: const Offset(0, 5),
                ),
              ],
            ),
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Wrap(
                  alignment: WrapAlignment.spaceBetween,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  spacing: 8,
                  runSpacing: 6,
                  children: [
                    const Text(
                      'TOTAL AUTHORIZED BUDGET',
                      style: TextStyle(
                        color: Colors.white60,
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                        letterSpacing: 1.1,
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 3,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.white.withValues(alpha: 0.15),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        'Baseline: ${CurrencyFormatter.formatLKR(originalAgreedContract)}',
                        style: const TextStyle(
                          color: Colors.white70,
                          fontSize: 10,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                Text(
                  CurrencyFormatter.formatLKR(totalAuthorizedBudget),
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 26,
                    fontWeight: FontWeight.w800,
                    letterSpacing: -0.5,
                  ),
                ),
                const SizedBox(height: 16),

                // Paid vs Remaining Split
                Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Row(
                            children: [
                              Icon(
                                Icons.check_circle_outline,
                                color: Color(0xFF4ADE80),
                                size: 14,
                              ),
                              SizedBox(width: 4),
                              Expanded(
                                child: Text(
                                  'Paid to Contractor',
                                  style: TextStyle(
                                    color: Colors.white70,
                                    fontSize: 11.5,
                                    fontWeight: FontWeight.w600,
                                  ),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 4),
                          Text(
                            CurrencyFormatter.formatLKR(totalPaidAcknowledged),
                            style: const TextStyle(
                              color: Color(0xFF4ADE80),
                              fontSize: 16,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                        ],
                      ),
                    ),
                    Container(
                      height: 36,
                      width: 1,
                      color: Colors.white24,
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Row(
                            children: [
                              Icon(
                                Icons.hourglass_bottom_rounded,
                                color: Color(0xFFFBBF24),
                                size: 14,
                              ),
                              SizedBox(width: 4),
                              Expanded(
                                child: Text(
                                  'Remaining Balance',
                                  style: TextStyle(
                                    color: Colors.white70,
                                    fontSize: 11.5,
                                    fontWeight: FontWeight.w600,
                                  ),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 4),
                          Text(
                            CurrencyFormatter.formatLKR(remainingCommittedBalance),
                            style: const TextStyle(
                              color: Color(0xFFFBBF24),
                              fontSize: 16,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),

                // Linear Progress bar
                ClipRRect(
                  borderRadius: BorderRadius.circular(6),
                  child: LinearProgressIndicator(
                    value: disbursementPercent / 100,
                    minHeight: 8,
                    backgroundColor: Colors.white12,
                    valueColor: const AlwaysStoppedAnimation<Color>(AppColors.primary),
                  ),
                ),
                const SizedBox(height: 6),
                Wrap(
                  alignment: WrapAlignment.spaceBetween,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  spacing: 8,
                  runSpacing: 4,
                  children: [
                    Text(
                      '${disbursementPercent.toStringAsFixed(1)}% Disbursed across Milestones',
                      style: const TextStyle(
                        color: Colors.white60,
                        fontSize: 10.5,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    if (totalSent > totalPaidAcknowledged)
                      Text(
                        '${CurrencyFormatter.formatLKR(totalSent - totalPaidAcknowledged)} in Transit',
                        style: const TextStyle(
                          color: Color(0xFFFDE68A),
                          fontSize: 10.5,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),

          // 2. Dual-Track Cost Architecture (Planned Scope vs Extra Cost Breakdown)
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
                  children: [
                    const Expanded(
                      child: Text(
                        'Cost Classification Architecture',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          color: AppColors.navy,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 3,
                      ),
                      decoration: BoxDecoration(
                        color: const Color(0xFFF0FDF4),
                        borderRadius: BorderRadius.circular(6),
                        border: Border.all(color: const Color(0xFFBBF7D0)),
                      ),
                      child: const Row(
                        children: [
                          Icon(Icons.tune_rounded, size: 12, color: Color(0xFF166534)),
                          SizedBox(width: 4),
                          Text(
                            '3-Category Audit',
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w700,
                              color: Color(0xFF166534),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                const Text(
                  'Every milestone claim is tracked separately between Planned Contract Base and Extra Cost Deviations.',
                  style: TextStyle(
                    fontSize: 12,
                    color: AppColors.textSecondary,
                  ),
                ),
                const SizedBox(height: 16),

                // Category 1: Planned Contract Base Cost
                _buildCostCategoryCard(
                  icon: Icons.assignment_outlined,
                  iconBg: const Color(0xFFEFF6FF),
                  iconColor: const Color(0xFF2563EB),
                  cardBg: const Color(0xFFF8FAFC),
                  borderColor: AppColors.cardBorder,
                  titleColor: AppColors.navy,
                  subtitleColor: AppColors.textSecondary,
                  amountColor: const Color(0xFF1E40AF),
                  title: 'Planned Base Scope Cost',
                  subtitle: 'Original scheduled contract milestone allocations',
                  amountText: CurrencyFormatter.formatLKR(totalPlannedBaseCost),
                ),
                const SizedBox(height: 10),

                // Category 2: Approved Scope Variations
                _buildCostCategoryCard(
                  icon: Icons.edit_note_rounded,
                  iconBg: const Color(0xFFFEF3C7),
                  iconColor: const Color(0xFFD97706),
                  cardBg: const Color(0xFFFFFBEB),
                  borderColor: const Color(0xFFFDE68A),
                  titleColor: const Color(0xFF92400E),
                  subtitleColor: const Color(0xFFB45309),
                  amountColor: const Color(0xFFD97706),
                  title: 'Approved Scope Variations',
                  subtitle: 'Owner-requested architectural & finish additions',
                  amountText:
                      '+ ${CurrencyFormatter.formatLKR(totalVariationExtraCost)}',
                ),
                const SizedBox(height: 10),

                // Category 3: Unforeseen Site Contingency Extra Costs
                _buildCostCategoryCard(
                  icon: Icons.warning_amber_rounded,
                  iconBg: const Color(0xFFF3E8FF),
                  iconColor: const Color(0xFF9333EA),
                  cardBg: const Color(0xFFFAF5FF),
                  borderColor: const Color(0xFFE9D5FF),
                  titleColor: const Color(0xFF6B21A8),
                  subtitleColor: const Color(0xFF7E22CE),
                  amountColor: const Color(0xFF9333EA),
                  title: 'Unforeseen / Site Extra Costs',
                  subtitle:
                      'Bedrock, heavy rainfall dewatering & soil stabilizing',
                  amountText:
                      '+ ${CurrencyFormatter.formatLKR(totalUnforeseenExtraCost)}',
                ),
                const SizedBox(height: 14),

                // Net Extra Cost Summary Pill
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF1F5F9),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Row(
                    children: [
                      const Expanded(
                        child: Text(
                          'Total Cumulative Extra Costs Tracked:',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: AppColors.navy,
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Text(
                        CurrencyFormatter.formatLKR(totalExtraCosts),
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w800,
                          color: AppColors.primary,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),

          // 3. Milestone Claims History Header & Filters
          Row(
            children: [
              const Expanded(
                child: Text(
                  'Payment Claims History',
                  style: TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w800,
                    color: AppColors.navy,
                    letterSpacing: -0.2,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(width: 8),
              Text(
                '${filteredClaims.length} records',
                style: const TextStyle(
                  color: AppColors.textMuted,
                  fontSize: 11.5,
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),

          // Filter chips
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            physics: const ClampingScrollPhysics(),
            child: Row(
              children: ['All', 'Paid', 'In Transit', 'Pending'].map((filter) {
                final isSelected = _selectedFilter == filter;
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: Text(filter),
                    selected: isSelected,
                    selectedColor: AppColors.primary,
                    backgroundColor: Colors.white,
                    side: BorderSide(
                      color: isSelected ? AppColors.primary : AppColors.cardBorder,
                    ),
                    labelStyle: TextStyle(
                      color: isSelected ? Colors.white : AppColors.navy,
                      fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                      fontSize: 12,
                    ),
                    onSelected: (selected) {
                      if (selected) {
                        setState(() => _selectedFilter = filter);
                      }
                    },
                  ),
                );
              }).toList(),
            ),
          ),
          const SizedBox(height: 14),

          // Milestone Claims List
          if (filteredClaims.isEmpty) ...[
            Container(
              padding: const EdgeInsets.all(28),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: AppColors.cardBorder),
              ),
              child: const Center(
                child: Text(
                  'No milestone claims under this filter.',
                  style: TextStyle(color: AppColors.textMuted),
                ),
              ),
            ),
          ] else ...[
            ...filteredClaims.map((claim) => _buildClaimCard(context, claim)),
          ],
          const SizedBox(height: 32),
        ],
      ),
    );
  }

  Widget _buildClaimCard(BuildContext context, MilestoneClaim claim) {
    final hasExtra = claim.extraAmount > 0;

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: AppColors.cardBorder, width: 1.2),
        boxShadow: const [
          BoxShadow(
            color: Color(0x06000000),
            blurRadius: 8,
            offset: Offset(0, 2),
          ),
        ],
      ),
      child: InkWell(
        borderRadius: BorderRadius.circular(18),
        onTap: () {
          context.push('/project/${widget.projectId}/finance/claim/${claim.id}');
        },
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Title & Status
              Row(
                children: [
                  Expanded(
                    child: Text(
                      claim.milestoneTitle,
                      style: const TextStyle(
                        fontWeight: FontWeight.w800,
                        fontSize: 14.5,
                        color: AppColors.navy,
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Flexible(child: _buildClaimBadge(claim.status)),
                ],
              ),
              const SizedBox(height: 6),
              Row(
                children: [
                  Expanded(
                    child: Text(
                      'Submitted ${DateFormatter.formatDate(claim.submittedAt)}',
                      style: const TextStyle(
                        color: AppColors.textSecondary,
                        fontSize: 12,
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    CurrencyFormatter.formatLKR(claim.claimAmountLkr),
                    style: const TextStyle(
                      fontWeight: FontWeight.w800,
                      fontSize: 16,
                      color: AppColors.primary,
                      letterSpacing: -0.2,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              const Divider(height: 1, color: AppColors.cardBorder),
              const SizedBox(height: 10),

              // 3-Category Cost Classification Badges Row
              Wrap(
                spacing: 8,
                runSpacing: 6,
                children: [
                  // Planned Base
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: const Color(0xFFEFF6FF),
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Text(
                      'Planned: ${CurrencyFormatter.formatLKR(claim.plannedAmount)}',
                      style: const TextStyle(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w700,
                        color: Color(0xFF1D4ED8),
                      ),
                    ),
                  ),

                  // Variation Extra (if any)
                  if (claim.variationAmount > 0)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: const Color(0xFFFFFBEB),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        'Variation: +${CurrencyFormatter.formatLKR(claim.variationAmount)}',
                        style: const TextStyle(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w700,
                          color: Color(0xFFD97706),
                        ),
                      ),
                    ),

                  // Unforeseen Extra (if any)
                  if (claim.unforeseenAmount > 0)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: const Color(0xFFFAF5FF),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        'Unforeseen: +${CurrencyFormatter.formatLKR(claim.unforeseenAmount)}',
                        style: const TextStyle(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w700,
                          color: Color(0xFF9333EA),
                        ),
                      ),
                    ),
                ],
              ),

              // Reason Tracking Pill (if extra cost was billed)
              if (hasExtra && claim.extraCostReason != null) ...[
                const SizedBox(height: 10),
                Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF8FAFC),
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: AppColors.cardBorder),
                  ),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Icon(
                        Icons.track_changes_rounded,
                        size: 14,
                        color: AppColors.primary,
                      ),
                      const SizedBox(width: 6),
                      Expanded(
                        child: Text(
                          'Tracked Justification: ${claim.extraCostReason!}',
                          style: const TextStyle(
                            fontSize: 11,
                            color: AppColors.navy,
                            height: 1.35,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildClaimBadge(ClaimStatus status) {
    Color bg;
    Color text;
    String label;

    switch (status) {
      case ClaimStatus.paidAcknowledged:
        bg = const Color(0xFFDCFCE7);
        text = const Color(0xFF166534);
        label = 'Paid & Acknowledged';
        break;
      case ClaimStatus.paidSent:
        bg = const Color(0xFFFFFBEB);
        text = const Color(0xFFD97706);
        label = 'Payment Sent (In Transit)';
        break;
      case ClaimStatus.approved:
        bg = const Color(0xFFEFF6FF);
        text = const Color(0xFF1D4ED8);
        label = 'Certified Ready for Pay';
        break;
      case ClaimStatus.rejected:
        bg = const Color(0xFFFEE2E2);
        text = const Color(0xFF991B1B);
        label = 'Returned';
        break;
      default:
        bg = const Color(0xFFF1F5F9);
        text = AppColors.textSecondary;
        label = 'Under Review';
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(6),
      ),
      child: Text(
        label,
        style: TextStyle(
          color: text,
          fontSize: 10,
          fontWeight: FontWeight.w700,
        ),
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
      ),
    );
  }

  Widget _buildCostCategoryCard({
    required IconData icon,
    required Color iconBg,
    required Color iconColor,
    required Color cardBg,
    required Color borderColor,
    required Color titleColor,
    required Color subtitleColor,
    required Color amountColor,
    required String title,
    required String subtitle,
    required String amountText,
  }) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: cardBg,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: borderColor),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: iconBg,
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, color: iconColor, size: 20),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Wrap(
                  alignment: WrapAlignment.spaceBetween,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  spacing: 8,
                  runSpacing: 2,
                  children: [
                    Text(
                      title,
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w700,
                        color: titleColor,
                      ),
                    ),
                    Text(
                      amountText,
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w800,
                        color: amountColor,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                Text(
                  subtitle,
                  style: TextStyle(
                    fontSize: 11,
                    color: subtitleColor,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
