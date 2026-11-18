import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../core/formatting.dart';
import '../../core/theme.dart';
import '../../data/models.dart';
import '../../shared/widgets.dart';
import '../../state/app_state.dart';

class MilestoneClaimDetailScreen extends StatefulWidget {
  final String projectId;
  final String claimId;

  const MilestoneClaimDetailScreen({
    super.key,
    required this.projectId,
    required this.claimId,
  });

  @override
  State<MilestoneClaimDetailScreen> createState() =>
      _MilestoneClaimDetailScreenState();
}

class _MilestoneClaimDetailScreenState
    extends State<MilestoneClaimDetailScreen> {
  void _openRecordPaymentModal(BuildContext context, MilestoneClaim claim) {
    final refController = TextEditingController(
      text: 'TXN-${DateTime.now().millisecondsSinceEpoch % 100000}',
    );
    String selectedMethod = 'Bank Transfer (Commercial Bank)';
    BuildZyncPickedAttachment? attachedReceipt;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (modalCtx, setModalState) => Padding(
          padding: EdgeInsets.only(
            left: 20,
            right: 20,
            top: 24,
            bottom: MediaQuery.of(ctx).viewInsets.bottom + 24,
          ),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  children: [
                    const Expanded(
                      child: Text(
                        'Record External Payment Sent',
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w800,
                          color: AppColors.navy,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                    IconButton(
                      icon: const Icon(Icons.close, color: AppColors.textMuted),
                      onPressed: () => Navigator.pop(ctx),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                const Text(
                  'Record bank transfer or slip reference for funds moved outside BuildZync.',
                  style: TextStyle(fontSize: 12, color: AppColors.textSecondary),
                ),
                const SizedBox(height: 16),
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF8FAFC),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: AppColors.cardBorder),
                  ),
                  child: Row(
                    children: [
                      const Expanded(
                        child: Text(
                          'Net Amount to Transfer:',
                          style: TextStyle(
                            fontSize: 13,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Text(
                        CurrencyFormatter.formatLKR(claim.claimAmountLkr),
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          color: AppColors.primary,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 14),
                DropdownButtonFormField<String>(
                  initialValue: selectedMethod,
                  decoration: InputDecoration(
                    labelText: 'Payment Method *',
                    filled: true,
                    fillColor: const Color(0xFFF8FAFC),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: const BorderSide(color: AppColors.cardBorder),
                    ),
                    enabledBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: const BorderSide(color: AppColors.cardBorder),
                    ),
                  ),
                  items: [
                    'Bank Transfer (Commercial Bank)',
                    'Bank Transfer (Sampath Bank)',
                    'Bank Transfer (HNB)',
                    'Bank Cheque Deposit',
                  ]
                      .map(
                        (m) => DropdownMenuItem(
                          value: m,
                          child: Text(m, style: const TextStyle(fontSize: 13)),
                        ),
                      )
                      .toList(),
                  onChanged: (val) => selectedMethod = val!,
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: refController,
                  decoration: InputDecoration(
                    labelText: 'Bank Reference / Slip Number *',
                    hintText: 'e.g., TXN-9847291',
                    filled: true,
                    fillColor: const Color(0xFFF8FAFC),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: const BorderSide(color: AppColors.cardBorder),
                    ),
                    enabledBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                      borderSide: const BorderSide(color: AppColors.cardBorder),
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                OutlinedButton.icon(
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                    side: BorderSide(
                      color: attachedReceipt != null
                          ? AppColors.success
                          : AppColors.cardBorder,
                    ),
                  ),
                  onPressed: () async {
                    final picked = await BuildZyncAttachmentPickerSheet.show(
                      modalCtx,
                      title: 'Attach Payment Slip or Receipt',
                      allowedTypes: const ['Receipt', 'PDF', 'Photo'],
                      defaultFileName: 'Transfer-Slip-${refController.text.trim()}.pdf',
                    );
                    if (picked != null) {
                      setModalState(() => attachedReceipt = picked);
                    }
                  },
                  icon: Icon(
                    attachedReceipt != null
                        ? Icons.verified_outlined
                        : Icons.upload_file_outlined,
                    size: 18,
                    color: attachedReceipt != null
                        ? AppColors.success
                        : AppColors.navy,
                  ),
                  label: Text(
                    attachedReceipt != null
                        ? 'Attached: ${attachedReceipt!.name}'
                        : 'Attach Bank Transfer Slip (Optional)',
                    style: TextStyle(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w600,
                      color: attachedReceipt != null
                          ? AppColors.success
                          : AppColors.navy,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                const SizedBox(height: 18),
                BuildZyncButton(
                  onPressed: () {
                    if (refController.text.trim().isEmpty) return;
                    context.read<AppState>().recordExternalPaymentSent(
                      projectId: widget.projectId,
                      claimId: claim.id,
                      amountSentLkr: claim.claimAmountLkr,
                      paymentMethod: selectedMethod,
                      referenceNumber: refController.text.trim(),
                      receiptDocumentName: attachedReceipt?.name,
                    );
                    Navigator.pop(ctx);
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text(
                          'External payment marked Sent. Awaiting contractor acknowledgment.',
                        ),
                        backgroundColor: AppColors.success,
                      ),
                    );
                  },
                  text: 'Confirm Payment Sent Record',
                  icon: Icons.check_circle_outline,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final claim = appState.claims.firstWhere(
      (c) => c.id == widget.claimId,
      orElse: () => appState.claims.first,
    );

    ExternalPaymentRecord? payment;
    try {
      payment = appState.payments.firstWhere((p) => p.claimId == claim.id);
    } catch (_) {}

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.navy,
        elevation: 0,
        title: const Text(
          'Milestone Claim & Payment',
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
              // Claim Summary Card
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
                        Expanded(
                          child: Text(
                            claim.milestoneTitle,
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w800,
                              color: AppColors.navy,
                            ),
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Flexible(
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 8,
                              vertical: 3,
                            ),
                            decoration: BoxDecoration(
                              color: claim.status == ClaimStatus.approved
                                  ? const Color(0xFFDCFCE7)
                                  : const Color(0xFFEFF6FF),
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              claim.status.name.toUpperCase(),
                              style: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                                color: claim.status == ClaimStatus.approved
                                    ? const Color(0xFF166534)
                                    : const Color(0xFF1D4ED8),
                              ),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'Submitted on ${DateFormatter.formatDate(claim.submittedAt)}',
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 14),
                    const Text(
                      'Claim Amount Payable',
                      style: TextStyle(
                        fontSize: 11,
                        color: AppColors.textMuted,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      CurrencyFormatter.formatLKR(claim.claimAmountLkr),
                      style: const TextStyle(
                        fontSize: 28,
                        fontWeight: FontWeight.w800,
                        color: AppColors.primary,
                        letterSpacing: -0.5,
                      ),
                    ),
                    const SizedBox(height: 14),
                    const Divider(height: 1, color: AppColors.cardBorder),
                    const SizedBox(height: 12),
                    _buildRow(
                      'Supporting Documentation',
                      claim.supportingEvidenceTitle,
                    ),
                    _buildRow('Claim Status', claim.status.name.toUpperCase()),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // 3-Category Cost Classification Deep-Dive Card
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
                            'Cost Classification Breakdown',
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
                            color: const Color(0xFFEFF6FF),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: const Text(
                            '3-Category Audit',
                            style: TextStyle(
                              color: Color(0xFF1D4ED8),
                              fontSize: 10,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Granular audit of scheduled base contract cost vs extra variation and site contingencies.',
                      style: TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 14),

                    // 1. Planned Base Cost
                    _buildCostBreakdownRow(
                      icon: Icons.assignment_outlined,
                      iconColor: const Color(0xFF2563EB),
                      cardColor: const Color(0xFFF8FAFC),
                      borderColor: AppColors.cardBorder,
                      labelColor: AppColors.navy,
                      amountColor: const Color(0xFF1D4ED8),
                      label: '1. Planned Base Scope Cost',
                      amountText: CurrencyFormatter.formatLKR(claim.plannedAmount),
                    ),
                    const SizedBox(height: 8),

                    // 2. Approved Scope Variation Cost
                    _buildCostBreakdownRow(
                      icon: Icons.edit_note_rounded,
                      iconColor: const Color(0xFFD97706),
                      cardColor: const Color(0xFFFFFBEB),
                      borderColor: const Color(0xFFFDE68A),
                      labelColor: const Color(0xFF92400E),
                      amountColor: claim.variationAmount > 0
                          ? const Color(0xFFD97706)
                          : AppColors.textMuted,
                      label: '2. Scope Variation Extra',
                      amountText: claim.variationAmount > 0
                          ? '+ ${CurrencyFormatter.formatLKR(claim.variationAmount)}'
                          : 'LKR 0 (None)',
                    ),
                    const SizedBox(height: 8),

                    // 3. Unforeseen / Site Contingency Extra Cost
                    _buildCostBreakdownRow(
                      icon: Icons.warning_amber_rounded,
                      iconColor: const Color(0xFF9333EA),
                      cardColor: const Color(0xFFFAF5FF),
                      borderColor: const Color(0xFFE9D5FF),
                      labelColor: const Color(0xFF6B21A8),
                      amountColor: claim.unforeseenAmount > 0
                          ? const Color(0xFF9333EA)
                          : AppColors.textMuted,
                      label: '3. Unforeseen / Site Contingency',
                      amountText: claim.unforeseenAmount > 0
                          ? '+ ${CurrencyFormatter.formatLKR(claim.unforeseenAmount)}'
                          : 'LKR 0 (None)',
                    ),

                    // Extra Cost Reason Justification Card (if applicable)
                    if (claim.extraCostReason != null) ...[
                      const SizedBox(height: 12),
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: const Color(0xFFF1F5F9),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppColors.cardBorder),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Row(
                              children: [
                                Icon(
                                  Icons.info_outline,
                                  size: 15,
                                  color: AppColors.primary,
                                ),
                                SizedBox(width: 6),
                                Expanded(
                                  child: Text(
                                    'Tracked Justification & Site Event Reason:',
                                    style: TextStyle(
                                      fontSize: 11,
                                      fontWeight: FontWeight.w700,
                                      color: AppColors.navy,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 6),
                            Text(
                              claim.extraCostReason!,
                              style: const TextStyle(
                                fontSize: 12,
                                color: AppColors.navy,
                                height: 1.35,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Reconciliation Status Card
              if (payment != null) ...[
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
                              'Reconciliation Status',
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
                          Flexible(
                            child: Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 4,
                              ),
                              decoration: BoxDecoration(
                                color: payment.contractorAcknowledged
                                    ? const Color(0xFFDCFCE7)
                                    : const Color(0xFFFFFBEB),
                                borderRadius: BorderRadius.circular(6),
                              ),
                              child: Text(
                                payment.contractorAcknowledged
                                    ? 'Reconciled'
                                    : 'Awaiting Acknowledgement',
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                  color: payment.contractorAcknowledged
                                      ? const Color(0xFF166534)
                                      : const Color(0xFF92400E),
                                ),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 14),
                      _buildRow(
                        'Approved Claim Amount',
                        CurrencyFormatter.formatLKR(claim.claimAmountLkr),
                      ),
                      _buildRow(
                        'Owner Marked Sent',
                        CurrencyFormatter.formatLKR(payment.amountSentLkr),
                      ),
                      _buildRow(
                        'Contractor Acknowledged',
                        payment.contractorAcknowledged
                            ? CurrencyFormatter.formatLKR(
                                payment.amountAcknowledgedLkr ??
                                    payment.amountSentLkr,
                              )
                            : 'LKR 0 (Awaiting Receipt)',
                      ),
                      const SizedBox(height: 14),
                      const Divider(height: 1, color: AppColors.cardBorder),
                      const SizedBox(height: 12),
                      const Text(
                        'Audit Trail Timeline:',
                        style: TextStyle(
                          fontWeight: FontWeight.w700,
                          fontSize: 13,
                          color: AppColors.navy,
                        ),
                      ),
                      const SizedBox(height: 8),
                      _buildTimelineItem(
                        'Owner recorded payment sent',
                        DateFormatter.formatDateTime(payment.dateSent),
                        true,
                      ),
                      _buildTimelineItem(
                        'Contractor receipt acknowledgement',
                        payment.contractorAcknowledged &&
                                payment.acknowledgedAt != null
                            ? DateFormatter.formatDateTime(
                                payment.acknowledgedAt!,
                              )
                            : 'Pending confirmation',
                        payment.contractorAcknowledged,
                      ),
                      _buildTimelineItem(
                        'Reconciled in project financial ledger',
                        '',
                        payment.contractorAcknowledged,
                      ),
                    ],
                  ),
                ),
                if (payment.receiptDocumentName != null &&
                    payment.receiptDocumentName!.isNotEmpty) ...[
                  const SizedBox(height: 6),
                  _buildRow('Receipt Slip', payment.receiptDocumentName!),
                ],
                const SizedBox(height: 16),

                if (!payment.contractorAcknowledged) ...[
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: const Color(0xFFFFFBEB),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: const Color(0xFFFDE68A)),
                    ),
                    child: const Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Icon(
                          Icons.hourglass_top_rounded,
                          color: Color(0xFFB45309),
                          size: 20,
                        ),
                        SizedBox(width: 10),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Awaiting Contractor Receipt Confirmation',
                                style: TextStyle(
                                  fontWeight: FontWeight.w700,
                                  fontSize: 13.5,
                                  color: Color(0xFF92400E),
                                ),
                              ),
                              SizedBox(height: 3),
                              Text(
                                'Payment transfer details are logged. The Contractor Portal will reconcile the ledger automatically once the contractor confirms bank credit.',
                                style: TextStyle(
                                  fontSize: 12,
                                  color: Color(0xFF92400E),
                                  height: 1.35,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 14),
                ],
              ],

              // Claim Decision CTAs
              if (claim.status == ClaimStatus.submitted) ...[
                BuildZyncButton(
                  onPressed: () {
                    appState.approveMilestoneClaim(claim.id);
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Claim approved by Owner.'),
                        backgroundColor: AppColors.success,
                      ),
                    );
                  },
                  text: 'Approve Milestone Claim',
                  icon: Icons.check_circle_outline,
                ),
                const SizedBox(height: 10),
                OutlinedButton.icon(
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(14),
                    ),
                    side: const BorderSide(color: AppColors.error),
                  ),
                  onPressed: () {
                    appState.rejectMilestoneClaim(
                      claim.id,
                      'Discrepancy in square meters or supporting test records.',
                    );
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text(
                          'Claim returned to contractor with feedback.',
                        ),
                        backgroundColor: AppColors.error,
                      ),
                    );
                  },
                  icon: const Icon(
                    Icons.cancel_outlined,
                    color: AppColors.error,
                    size: 18,
                  ),
                  label: const Text(
                    'Reject Claim / Request Clarification',
                    style: TextStyle(
                      color: AppColors.error,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
              ] else if (claim.status == ClaimStatus.approved &&
                  payment == null) ...[
                BuildZyncButton(
                  onPressed: () => _openRecordPaymentModal(context, claim),
                  icon: Icons.payments_outlined,
                  text: 'Record External Payment Sent',
                ),
              ],

              const SizedBox(height: 32),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildCostBreakdownRow({
    required IconData icon,
    required Color iconColor,
    required Color cardColor,
    required Color borderColor,
    required Color labelColor,
    required Color amountColor,
    required String label,
    required String amountText,
  }) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: cardColor,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: borderColor),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.only(top: 1),
            child: Icon(icon, size: 18, color: iconColor),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Wrap(
              alignment: WrapAlignment.spaceBetween,
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: 8,
              runSpacing: 2,
              children: [
                Text(
                  label,
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                    color: labelColor,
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
          ),
        ],
      ),
    );
  }

  Widget _buildRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 5),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            flex: 4,
            child: Text(
              label,
              style: const TextStyle(
                fontSize: 13,
                color: AppColors.textSecondary,
              ),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            flex: 5,
            child: Text(
              value,
              textAlign: TextAlign.right,
              style: const TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w700,
                color: AppColors.navy,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTimelineItem(String title, String time, bool isDone) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(
            isDone ? Icons.check_circle : Icons.radio_button_unchecked,
            size: 16,
            color: isDone ? const Color(0xFF16A34A) : AppColors.textMuted,
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: TextStyle(
                    fontWeight: isDone ? FontWeight.w700 : FontWeight.w500,
                    fontSize: 12,
                    color: AppColors.navy,
                  ),
                ),
                if (time.isNotEmpty)
                  Text(
                    time,
                    style: const TextStyle(
                      fontSize: 11,
                      color: AppColors.textMuted,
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
