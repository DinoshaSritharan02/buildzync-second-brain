import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../core/formatting.dart';
import '../../core/theme.dart';
import '../../data/models.dart';
import '../../shared/widgets.dart';
import '../../state/app_state.dart';

class FinishDecisionDetailScreen extends StatefulWidget {
  final String projectId;
  final String decisionId;

  const FinishDecisionDetailScreen({
    super.key,
    required this.projectId,
    required this.decisionId,
  });

  @override
  State<FinishDecisionDetailScreen> createState() =>
      _FinishDecisionDetailScreenState();
}

class _FinishDecisionDetailScreenState
    extends State<FinishDecisionDetailScreen> {
  String? _selectedOptionId;

  void _showRejectDialog(BuildContext context, AppState appState, OwnerDecisionItem decision) {
    final reasonController = TextEditingController();
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text(
          'Reject / Request Alternative',
          style: TextStyle(fontWeight: FontWeight.w800, color: AppColors.navy),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Please provide feedback to the Contractor PM so they can submit a compliant alternative:',
              style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: reasonController,
              maxLines: 3,
              decoration: const InputDecoration(
                hintText: 'e.g. Rate is too high, prefer a local SLS-certified brand, or color mismatch...',
                border: OutlineInputBorder(),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.danger,
              foregroundColor: Colors.white,
            ),
            onPressed: () {
              final reason = reasonController.text.trim().isEmpty
                  ? 'Owner requested revised material options.'
                  : reasonController.text.trim();
              Navigator.of(ctx).pop();

              if (decision.isStandardApproval) {
                appState.decideStandardMaterial(decision.id, false, notes: reason);
              } else {
                appState.rejectDecisionOptions(decision.id, reason);
              }

              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Rejection & feedback sent to Contractor PM.'),
                  backgroundColor: AppColors.danger,
                ),
              );
            },
            child: const Text('Confirm Rejection'),
          ),
        ],
      ),
    );
  }

  void _showPaymentDialog(BuildContext context, AppState appState, OwnerDecisionItem decision) {
    String selectedBank = 'Commercial Bank of Ceylon';
    final refController = TextEditingController(
      text: 'TXN-${DateTime.now().millisecondsSinceEpoch.toString().substring(7)}',
    );
    final notesController = TextEditingController(text: 'Paid via Online Banking transfer');

    final banks = [
      'Commercial Bank of Ceylon',
      'Sampath Bank',
      'Hatton National Bank (HNB)',
      'Bank of Ceylon (BOC)',
      'Nations Trust Bank (NTB)',
      'People\'s Bank',
      'Seylan Bank',
      'DFCC Bank',
    ];

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
          title: Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: const Color(0xFFFEF3C7),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: const Icon(Icons.receipt_long_rounded, color: Color(0xFFD97706), size: 22),
              ),
              const SizedBox(width: 10),
              const Expanded(
                child: Text(
                  'Record Advance Payment',
                  style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: AppColors.navy),
                ),
              ),
            ],
          ),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF8FAFC),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: const Color(0xFFE2E8F0)),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Advance Amount Due:',
                        style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: AppColors.textSecondary),
                      ),
                      Text(
                        CurrencyFormatter.formatLKR(decision.claimedAmountLkr ?? 0),
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w800,
                          color: Color(0xFFD97706),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 14),
                const Text(
                  'Transferred From (Select Bank) *',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.navy),
                ),
                const SizedBox(height: 6),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: Colors.grey.shade300),
                  ),
                  child: DropdownButtonHideUnderline(
                    child: DropdownButton<String>(
                      isExpanded: true,
                      value: selectedBank,
                      items: banks
                          .map((b) => DropdownMenuItem(
                                value: b,
                                child: Text(b, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                              ))
                          .toList(),
                      onChanged: (val) {
                        if (val != null) {
                          setDialogState(() => selectedBank = val);
                        }
                      },
                    ),
                  ),
                ),
                const SizedBox(height: 14),
                const Text(
                  'Transaction Reference # / Slip No *',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.navy),
                ),
                const SizedBox(height: 6),
                TextField(
                  controller: refController,
                  decoration: InputDecoration(
                    hintText: 'e.g. TXN-998821 or Bank Ref',
                    hintStyle: const TextStyle(fontSize: 12.5),
                    contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
                  ),
                ),
                const SizedBox(height: 14),
                const Text(
                  'Payment Remarks / Notes (Optional)',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.navy),
                ),
                const SizedBox(height: 6),
                TextField(
                  controller: notesController,
                  decoration: InputDecoration(
                    hintText: 'e.g. Sent via Online banking transfer',
                    hintStyle: const TextStyle(fontSize: 12.5),
                    contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
                  ),
                ),
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: const Color(0xFFEFF6FF),
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: const Color(0xFFBFDBFE)),
                  ),
                  child: const Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Icon(Icons.shield_outlined, color: Color(0xFF1D4ED8), size: 16),
                      SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          'Contractor PM will check company bank statement and verify funds before committing vendor PO.',
                          style: TextStyle(fontSize: 11, color: Color(0xFF1E40AF), height: 1.35),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.of(ctx).pop(),
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.primary,
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              ),
              onPressed: () {
                final ref = refController.text.trim();
                if (ref.isEmpty) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('Please enter transaction reference number or slip ID.'),
                      backgroundColor: AppColors.danger,
                    ),
                  );
                  return;
                }
                Navigator.of(ctx).pop();
                appState.recordMaterialAdvancePaymentSent(
                  decision.id,
                  bankName: selectedBank,
                  referenceNumber: ref,
                  notes: notesController.text.trim(),
                );
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text('Payment details submitted via $selectedBank (Ref: $ref). Contractor PM notified for verification.'),
                    backgroundColor: AppColors.success,
                  ),
                );
              },
              child: const Text('Submit Transfer & Notify PM', style: TextStyle(fontWeight: FontWeight.w700)),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final decision = appState.decisions.firstWhere(
      (d) => d.id == widget.decisionId,
      orElse: () => appState.decisions.first,
    );

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.navy,
        elevation: 0,
        title: Text(
          decision.category,
          style: const TextStyle(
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
              // Header Card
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
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                          decoration: BoxDecoration(
                            color: decision.isStandardApproval
                                ? const Color(0xFFEFF6FF)
                                : const Color(0xFFFAF5FF),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            decision.isStandardApproval
                                ? 'Standard Material Spec Review'
                                : 'Brand / Finish Choice Required',
                            style: TextStyle(
                              fontSize: 10.5,
                              fontWeight: FontWeight.w700,
                              color: decision.isStandardApproval
                                  ? const Color(0xFF1E40AF)
                                  : const Color(0xFF7C3AED),
                            ),
                          ),
                        ),
                        const Spacer(),
                        Text(
                          'Due: ${DateFormatter.formatDate(decision.dueDate)}',
                          style: const TextStyle(
                            color: AppColors.textSecondary,
                            fontSize: 12,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text(
                      decision.title,
                      style: const TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w800,
                        color: AppColors.navy,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      decision.isStandardApproval
                          ? 'Contractor requested to procure this standard technical material. Accept or reject the specification.'
                          : 'Select your preferred brand or finish option to guide contractor procurement.',
                      style: const TextStyle(
                        color: AppColors.textSecondary,
                        fontSize: 12.5,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // DECISION STATUS BANNER
              if (decision.isDecided) ...[
                if (decision.decisionResult == 'Approved') ...[
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: const Color(0xFFDCFCE7),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: const Color(0xFFBBF7D0)),
                    ),
                    child: Row(
                      children: [
                        const Icon(
                          Icons.check_circle,
                          color: Color(0xFF16A34A),
                          size: 20,
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            decision.isStandardApproval
                                ? 'Specification Approved: ${decision.standardMaterialName ?? decision.title}'
                                : 'Choice Confirmed: ${decision.selectedOptionName ?? decision.selectedOptionId}',
                            style: const TextStyle(
                              fontWeight: FontWeight.w700,
                              color: Color(0xFF166534),
                              fontSize: 13,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 14),

                  // MATERIAL ADVANCE PAYMENT CARD (CASHFLOW PROTECTION)
                  if (decision.claimStatus == 'ClaimSubmitted') ...[
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: const Color(0xFFFFFBEB),
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: const Color(0xFFFDE68A), width: 1.5),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              const Icon(Icons.account_balance_wallet_outlined, color: Color(0xFFD97706), size: 22),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  'Material Advance Claim Due: ${CurrencyFormatter.formatLKR(decision.claimedAmountLkr ?? 0)}',
                                  style: const TextStyle(
                                    fontWeight: FontWeight.w800,
                                    fontSize: 14.5,
                                    color: Color(0xFF92400E),
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 8),
                          const Text(
                            '🛡️ Cashflow Protection: Contractor PM will not commit funds until advance is cleared. Release payment now so supplier order can be placed without delay.',
                            style: TextStyle(fontSize: 12, color: Color(0xFF78350F), height: 1.4),
                          ),
                          const SizedBox(height: 14),
                          BuildZyncButton(
                            onPressed: () => _showPaymentDialog(context, appState, decision),
                            text: 'Release Material Advance (${CurrencyFormatter.formatLKR(decision.claimedAmountLkr ?? 0)})',
                            icon: Icons.check_circle_outline,
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),
                  ] else if (decision.claimStatus == 'PaymentSent') ...[
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: const Color(0xFFEFF6FF),
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: const Color(0xFF93C5FD), width: 1.5),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              const Icon(Icons.hourglass_top_rounded, color: Color(0xFF1D4ED8), size: 22),
                              const SizedBox(width: 8),
                              const Expanded(
                                child: Text(
                                  'Advance Payment Transfer Sent',
                                  style: TextStyle(
                                    fontWeight: FontWeight.w800,
                                    fontSize: 14.5,
                                    color: Color(0xFF1E40AF),
                                  ),
                                ),
                              ),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                decoration: BoxDecoration(
                                  color: const Color(0xFFDBEAFE),
                                  borderRadius: BorderRadius.circular(6),
                                ),
                                child: const Text(
                                  'Awaiting PM Check',
                                  style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w700, color: Color(0xFF1D4ED8)),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 10),
                          Container(
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: Colors.white,
                              borderRadius: BorderRadius.circular(10),
                              border: Border.all(color: const Color(0xFFDBEAFE)),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    const Text('Transferred Amount:', style: TextStyle(fontSize: 12, color: AppColors.textSecondary)),
                                    Text(
                                      CurrencyFormatter.formatLKR(decision.claimedAmountLkr ?? 0),
                                      style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13, color: Color(0xFF1E40AF)),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 6),
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    const Text('Transferred Bank:', style: TextStyle(fontSize: 12, color: AppColors.textSecondary)),
                                    Text(
                                      decision.paymentBankName ?? 'Commercial Bank of Ceylon',
                                      style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 12.5, color: AppColors.textPrimary),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 6),
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    const Text('Reference / Slip #:', style: TextStyle(fontSize: 12, color: AppColors.textSecondary)),
                                    Text(
                                      decision.paymentReferenceNumber ?? 'TXN-998821',
                                      style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12, color: AppColors.navy),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 10),
                          const Text(
                            '🛡️ Cashflow & Audit Protection: Contractor PM is cross-checking the company bank statement. Once verified, the supplier order will be placed immediately.',
                            style: TextStyle(fontSize: 11.5, color: Color(0xFF1E3A8A), height: 1.4),
                          ),
                          const SizedBox(height: 12),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                            decoration: BoxDecoration(
                              color: const Color(0xFFF1F5F9),
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(color: const Color(0xFFCBD5E1)),
                            ),
                            child: const Row(
                              children: [
                                Icon(Icons.hourglass_top_rounded, size: 16, color: Color(0xFF475569)),
                                SizedBox(width: 8),
                                Expanded(
                                  child: Text(
                                    'Awaiting Contractor PM bank receipt confirmation in Contractor Portal.',
                                    style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Color(0xFF475569)),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),
                  ] else if (decision.claimStatus == 'PaymentReceived') ...[
                    Container(
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: const Color(0xFFF0FDF4),
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: const Color(0xFF86EFAC)),
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.verified, color: Color(0xFF15803D), size: 20),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Material Advance Payment Cleared: ${CurrencyFormatter.formatLKR(decision.claimedAmountLkr ?? 0)}',
                                  style: const TextStyle(fontWeight: FontWeight.w700, color: Color(0xFF166534), fontSize: 13),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  'Verified by PM via ${decision.paymentBankName ?? "Commercial Bank"} (Ref: ${decision.paymentReferenceNumber ?? "TXN"}). Vendor PO released safely.',
                                  style: const TextStyle(fontSize: 11.5, color: Color(0xFF15803D)),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),
                  ],
                ] else if (decision.decisionResult == 'Rejected') ...[
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: const Color(0xFFFEF2F2),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: const Color(0xFFFECACA)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            const Icon(Icons.cancel_outlined, color: AppColors.danger, size: 20),
                            const SizedBox(width: 8),
                            const Text(
                              'Rejected by Project Owner',
                              style: TextStyle(fontWeight: FontWeight.w700, color: AppColors.danger, fontSize: 13.5),
                            ),
                          ],
                        ),
                        if (decision.ownerNotes != null) ...[
                          const SizedBox(height: 6),
                          Text(
                            'Owner Feedback: "${decision.ownerNotes}"',
                            style: const TextStyle(fontSize: 12, color: Color(0xFF991B1B), fontStyle: FontStyle.italic),
                          ),
                        ],
                        const SizedBox(height: 4),
                        const Text(
                          'Contractor PM has been notified to curate new alternatives or adjust specifications.',
                          style: TextStyle(fontSize: 11, color: AppColors.textSecondary),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                ],
              ],

              // CASE A: STANDARD MATERIAL SPECIFICATION REVIEW (NO VARIANTS)
              if (decision.isStandardApproval) ...[
                Container(
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: AppColors.cardBorder, width: 1.2),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Technical Specification Details',
                        style: TextStyle(fontWeight: FontWeight.w800, fontSize: 15, color: AppColors.navy),
                      ),
                      const SizedBox(height: 12),
                      _buildInfoRow('Material', decision.standardMaterialName ?? decision.title),
                      const SizedBox(height: 8),
                      _buildInfoRow('Quantity', '${decision.standardQty ?? 35} ${decision.standardUnit ?? "Bags"}'),
                      const SizedBox(height: 8),
                      _buildInfoRow('Specification', decision.standardSpecification ?? 'SLS Certified Construction Grade'),
                      const SizedBox(height: 8),
                      if (decision.estimatedCostLkr != null)
                        _buildInfoRow('Estimated Value', CurrencyFormatter.formatLKR(decision.estimatedCostLkr!)),
                    ],
                  ),
                ),
                const SizedBox(height: 20),

                if (!decision.isDecided) ...[
                  BuildZyncButton(
                    onPressed: () {
                      appState.decideStandardMaterial(decision.id, true);
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text('Standard material specification approved!'),
                          backgroundColor: AppColors.success,
                        ),
                      );
                    },
                    text: 'Accept & Approve Specification',
                    icon: Icons.check_circle_outline,
                  ),
                  const SizedBox(height: 10),
                  OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(
                      foregroundColor: AppColors.danger,
                      side: const BorderSide(color: AppColors.danger, width: 1.2),
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(11)),
                    ),
                    onPressed: () => _showRejectDialog(context, appState, decision),
                    icon: const Icon(Icons.cancel_outlined, size: 16),
                    label: const Text(
                      'Reject / Request Alternative Spec',
                      style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600),
                    ),
                  ),
                ],
              ]

              // CASE B: MULTI-OPTION / BRAND SELECTION
              else ...[
                const Text(
                  'Available Brand & Finish Options',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w800,
                    color: AppColors.navy,
                  ),
                ),
                const SizedBox(height: 10),

                ...decision.options.map((opt) {
                  final isChosen =
                      _selectedOptionId == opt.id ||
                      (decision.isDecided && decision.selectedOptionId == opt.id);
                  return Container(
                    margin: const EdgeInsets.only(bottom: 12),
                    decoration: BoxDecoration(
                      color: isChosen ? const Color(0xFFFFF7ED) : Colors.white,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(
                        color: isChosen ? AppColors.primary : AppColors.cardBorder,
                        width: isChosen ? 2 : 1.2,
                      ),
                      boxShadow: const [
                        BoxShadow(
                          color: Color(0x06000000),
                          blurRadius: 8,
                          offset: Offset(0, 2),
                        ),
                      ],
                    ),
                    child: InkWell(
                      borderRadius: BorderRadius.circular(16),
                      onTap: decision.isDecided
                          ? null
                          : () => setState(() => _selectedOptionId = opt.id),
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            if (opt.imagePath != null) ...[
                              SafeAssetImage(
                                assetPath: opt.imagePath,
                                height: 110,
                                width: double.infinity,
                                fit: BoxFit.cover,
                                borderRadius: 10,
                                fallbackIcon: Icons.texture_rounded,
                              ),
                              const SizedBox(height: 12),
                            ],
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Expanded(
                                  child: Text(
                                    opt.name,
                                    style: const TextStyle(
                                      fontWeight: FontWeight.w800,
                                      fontSize: 15,
                                      color: AppColors.navy,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Icon(
                                  isChosen
                                      ? Icons.radio_button_checked
                                      : Icons.radio_button_unchecked,
                                  color: isChosen
                                      ? AppColors.primary
                                      : AppColors.textMuted,
                                ),
                              ],
                            ),
                            const SizedBox(height: 4),
                            Text(
                              opt.specification,
                              style: const TextStyle(
                                color: AppColors.textSecondary,
                                fontSize: 12,
                              ),
                            ),
                            const SizedBox(height: 12),
                            Row(
                              children: [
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
                                    opt.costImpactLkr == 0
                                        ? 'No Cost Impact'
                                        : '+ ${CurrencyFormatter.formatLKR(opt.costImpactLkr)}',
                                    style: TextStyle(
                                      fontSize: 11,
                                      fontWeight: FontWeight.w700,
                                      color: opt.costImpactLkr == 0
                                          ? AppColors.textSecondary
                                          : AppColors.primary,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 8),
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
                                    'Schedule Impact: +${opt.timeImpactDays} Days',
                                    style: const TextStyle(
                                      fontSize: 11,
                                      fontWeight: FontWeight.w600,
                                      color: AppColors.textSecondary,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ),
                  );
                }),

                const SizedBox(height: 20),

                if (!decision.isDecided) ...[
                  BuildZyncButton(
                    onPressed: _selectedOptionId == null
                        ? null
                        : () {
                            appState.decideFinishOption(
                              decision.id,
                              _selectedOptionId!,
                              true,
                            );
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(
                                content: Text('Material option confirmed & approved!'),
                                backgroundColor: AppColors.success,
                              ),
                            );
                          },
                    text: 'Confirm Choice & Approve Procurement',
                    icon: Icons.check_circle_outline,
                  ),
                  const SizedBox(height: 10),
                  OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(
                      foregroundColor: AppColors.danger,
                      side: const BorderSide(color: AppColors.danger, width: 1.2),
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(11)),
                    ),
                    onPressed: () => _showRejectDialog(context, appState, decision),
                    icon: const Icon(Icons.cancel_outlined, size: 16),
                    label: const Text(
                      'Reject All Options / Request Other Alternatives',
                      style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600),
                    ),
                  ),
                ],
              ],

              const SizedBox(height: 32),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SizedBox(
          width: 120,
          child: Text(
            label,
            style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5, color: AppColors.textSecondary),
          ),
        ),
        Expanded(
          child: Text(
            value,
            style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13, color: AppColors.navy),
          ),
        ),
      ],
    );
  }
}
