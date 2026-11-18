import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../core/formatting.dart';
import '../../core/theme.dart';
import '../../data/models.dart';
import '../../shared/pre_award_ai_widgets.dart';
import '../../shared/widgets.dart';
import '../../state/app_state.dart';

class AgreementReviewScreen extends StatefulWidget {
  final String projectId;
  final String? quoteId;
  final bool isDirectPath;

  const AgreementReviewScreen({
    super.key,
    required this.projectId,
    this.quoteId,
    this.isDirectPath = false,
  });

  @override
  State<AgreementReviewScreen> createState() => _AgreementReviewScreenState();
}

class _AgreementReviewScreenState extends State<AgreementReviewScreen> {
  int _currentStep =
      1; // 1: Select/Scope, 2: Documents, 3: Agreement, 4: Mutual Confirmation
  String? _selectedContractorId;
  int _agreedAmountLkr = 0;
  String _agreementDocName = 'Standard-Building-Agreement-v1.pdf';

  @override
  void initState() {
    super.initState();
    final appState = context.read<AppState>();
    final project = appState.getProjectById(widget.projectId);
    final slug = (project?.title ?? 'Project')
        .replaceAll(RegExp(r'[^A-Za-z0-9]+'), '-')
        .replaceAll(RegExp(r'^-|-$'), '');
    _agreementDocName = '$slug-Building-Agreement-v1.pdf';

    if (widget.quoteId != null) {
      final q = appState.quotations.firstWhere(
        (q) => q.id == widget.quoteId,
        orElse: () => appState.quotations.first,
      );
      _selectedContractorId = q.contractorId;
      _agreedAmountLkr = q.totalAmountLkr;
    } else if (project != null) {
      _selectedContractorId =
          project.awardedContractorId ?? appState.contractors.first.id;
      _agreedAmountLkr = project.approvedContractLkr > 0
          ? project.approvedContractLkr
          : project.ownerBudgetLkr;
    } else {
      _selectedContractorId = appState.contractors.first.id;
    }
  }

  void _confirmOwnerAgreement(Agreement existingAgreement) {
    final appState = context.read<AppState>();
    appState.confirmOwnerAgreement(existingAgreement.id);

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text(
          'Owner agreement confirmed! Awaiting Contractor confirmation.',
        ),
        backgroundColor: AppColors.success,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final contractor = appState.contractors.firstWhere(
      (c) => c.id == _selectedContractorId,
      orElse: () => appState.contractors.first,
    );

    final agreement = appState.getOrCreateAgreement(
      projectId: widget.projectId,
      contractorId: contractor.id,
      agreedTotalLkr: _agreedAmountLkr,
      agreementDocumentName: _agreementDocName,
    );

    final isBothConfirmed =
        agreement.ownerConfirmed && agreement.contractorConfirmed;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.navy,
        elevation: 0,
        title: Text(
          widget.isDirectPath
              ? 'Direct Contractor Agreement'
              : 'Selection & Agreement',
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
              // 4-step Stepper Header matching Phase 06 references
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 14,
                  vertical: 12,
                ),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppColors.cardBorder, width: 1.2),
                ),
                child: Row(
                  children: [
                    _buildStepperItem(1, 'Select', _currentStep >= 1),
                    _buildStepperDivider(_currentStep >= 2),
                    _buildStepperItem(2, 'Docs', _currentStep >= 2),
                    _buildStepperDivider(_currentStep >= 3),
                    _buildStepperItem(3, 'Contract', _currentStep >= 3),
                    _buildStepperDivider(_currentStep >= 4),
                    _buildStepperItem(4, 'Activate', _currentStep >= 4),
                  ],
                ),
              ),
              const SizedBox(height: 18),

              // Step 1: Selection & Scope
              if (_currentStep == 1) ...[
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
                              widget.isDirectPath
                                  ? 'Direct Selection (Path B)'
                                  : 'Preferred Contractor Bid',
                              style: const TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w700,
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
                              color: AppColors.primaryLight,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: const Text(
                              'Step 1 of 4',
                              style: TextStyle(
                                color: AppColors.primary,
                                fontSize: 11,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 14),
                      Row(
                        children: [
                          Container(
                            width: 50,
                            height: 50,
                            decoration: BoxDecoration(
                              color: const Color(0xFFF1F5F9),
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: const Icon(
                              Icons.business,
                              color: AppColors.primary,
                              size: 26,
                            ),
                          ),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  contractor.name,
                                  style: const TextStyle(
                                    fontSize: 16,
                                    fontWeight: FontWeight.w800,
                                    color: AppColors.navy,
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  '${contractor.cidaGrade} · ${contractor.location}',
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
                      const SizedBox(height: 16),
                      const Divider(height: 1, color: AppColors.cardBorder),
                      const SizedBox(height: 14),
                      Row(
                        children: [
                          const Expanded(
                            child: Text(
                              'Agreed Contract Value:',
                              style: TextStyle(
                                color: AppColors.textSecondary,
                                fontSize: 13,
                              ),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                          const SizedBox(width: 8),
                          Text(
                            CurrencyFormatter.formatLKR(_agreedAmountLkr),
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w800,
                              color: AppColors.primary,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 14),
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: const Color(0xFFF8FAFC),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppColors.cardBorder),
                        ),
                        child: const Row(
                          children: [
                            Icon(
                              Icons.shield_outlined,
                              color: AppColors.primary,
                              size: 18,
                            ),
                            SizedBox(width: 10),
                            Expanded(
                              child: Text(
                                'BuildZync protects this contract with statutory escrow milestone verification.',
                                style: TextStyle(
                                  fontSize: 11,
                                  color: AppColors.textSecondary,
                                  height: 1.3,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 18),
                BuildZyncButton(
                  onPressed: () => setState(() => _currentStep = 2),
                  text: 'Proceed to Contractor Documents Check',
                  icon: Icons.arrow_forward,
                ),
              ],

              // Step 2: Contractor Documents Check
              if (_currentStep == 2) ...[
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
                              'Contractor Compliance Records',
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w700,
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
                              color: AppColors.primaryLight,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: const Text(
                              'Step 2 of 4',
                              style: TextStyle(
                                color: AppColors.primary,
                                fontSize: 11,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      const Text(
                        'Review insurance certificates, CIDA/ICTAD grading, and statutory tax clearance.',
                        style: TextStyle(
                          color: AppColors.textSecondary,
                          fontSize: 12,
                        ),
                      ),
                      const SizedBox(height: 16),
                      _buildDocumentCheckItem(
                        icon: Icons.verified_user_outlined,
                        title: 'Contractor All-Risk Insurance & CIDA M3',
                        subtitle: 'Verified valid until 31 Dec 2027',
                        isValidated: true,
                      ),
                      const SizedBox(height: 10),
                      _buildDocumentCheckItem(
                        icon: Icons.receipt_long_outlined,
                        title: 'Business Registration & Tax Clearance',
                        subtitle: 'PV-00349182 · VAT Compliant',
                        isValidated: true,
                      ),
                      const SizedBox(height: 10),
                      _buildDocumentCheckItem(
                        icon: Icons.engineering_outlined,
                        title: 'Key Personnel & Safety Officer Profile',
                        subtitle: 'Lead Engineer Chartered C.Eng IESL',
                        isValidated: true,
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 18),
                Row(
                  children: [
                    Expanded(
                      child: BuildZyncButton(
                        onPressed: () => setState(() => _currentStep = 1),
                        text: 'Back',
                        isOutlined: true,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      flex: 2,
                      child: BuildZyncButton(
                        onPressed: () => setState(() => _currentStep = 3),
                        text: 'Prepare Agreement',
                        icon: Icons.arrow_forward,
                      ),
                    ),
                  ],
                ),
              ],

              // Step 3: Owner Uploads & Prepares Agreement
              if (_currentStep == 3) ...[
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
                              'Attach Formal Agreement',
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w700,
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
                              color: AppColors.primaryLight,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: const Text(
                              'Step 3 of 4',
                              style: TextStyle(
                                color: AppColors.primary,
                                fontSize: 11,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      const Text(
                        'This formal contract agreement document will be sent for mutual digital confirmation.',
                        style: TextStyle(
                          color: AppColors.textSecondary,
                          fontSize: 12,
                        ),
                      ),
                      const SizedBox(height: 16),
                      Container(
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          color: const Color(0xFFF8FAFC),
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(color: AppColors.cardBorder),
                        ),
                        child: Column(
                          children: [
                            Row(
                              children: [
                                Container(
                                  padding: const EdgeInsets.all(10),
                                  decoration: BoxDecoration(
                                    color: const Color(0xFFFFEDD5),
                                    borderRadius: BorderRadius.circular(10),
                                  ),
                                  child: const Icon(
                                    Icons.picture_as_pdf,
                                    color: AppColors.primary,
                                    size: 28,
                                  ),
                                ),
                                const SizedBox(width: 14),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        _agreementDocName,
                                        style: const TextStyle(
                                          fontWeight: FontWeight.w700,
                                          fontSize: 13,
                                          color: AppColors.navy,
                                        ),
                                      ),
                                      const SizedBox(height: 2),
                                      const Text(
                                        'Standard CIDA Form of Contract · v1.0 · 1.8 MB',
                                        style: TextStyle(
                                          fontSize: 11,
                                          color: AppColors.textSecondary,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                const Icon(
                                  Icons.check_circle,
                                  color: AppColors.success,
                                  size: 20,
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            const Divider(height: 1, color: AppColors.cardBorder),
                            const SizedBox(height: 10),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.end,
                              children: [
                                Flexible(
                                  child: OutlinedButton.icon(
                                    style: OutlinedButton.styleFrom(
                                      minimumSize: const Size(0, 36),
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 12,
                                        vertical: 8,
                                      ),
                                      visualDensity: VisualDensity.compact,
                                      side: const BorderSide(
                                        color: AppColors.primary,
                                      ),
                                      shape: RoundedRectangleBorder(
                                        borderRadius: BorderRadius.circular(8),
                                      ),
                                    ),
                                    onPressed: () {
                                      ModernDocumentViewerModal.show(
                                        context,
                                        title: _agreementDocName,
                                        documentType: 'CIDA Form of Agreement',
                                        subtitle:
                                            'Standard ICTAD / CIDA Building Construction Agreement v1.0',
                                        authorOrIssuer:
                                            'Project Owner & ${contractor.name}',
                                      );
                                    },
                                    icon: const Icon(
                                      Icons.visibility_outlined,
                                      size: 15,
                                      color: AppColors.primary,
                                    ),
                                    label: const Text(
                                      'Preview Agreement',
                                      style: TextStyle(
                                        fontSize: 12,
                                        fontWeight: FontWeight.w700,
                                        color: AppColors.primary,
                                      ),
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Flexible(
                                  child: ElevatedButton.icon(
                                    style: ElevatedButton.styleFrom(
                                      minimumSize: const Size(0, 36),
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 12,
                                        vertical: 8,
                                      ),
                                      visualDensity: VisualDensity.compact,
                                      backgroundColor: AppColors.navy,
                                      foregroundColor: Colors.white,
                                      elevation: 0,
                                      shape: RoundedRectangleBorder(
                                        borderRadius: BorderRadius.circular(8),
                                      ),
                                    ),
                                    onPressed: () {
                                      ModernDocumentViewerModal.show(
                                        context,
                                        title: _agreementDocName,
                                        documentType: 'CIDA Form of Agreement',
                                        subtitle:
                                            'Standard ICTAD / CIDA Building Construction Agreement v1.0',
                                      );
                                    },
                                    icon: const Icon(
                                      Icons.download_rounded,
                                      size: 15,
                                    ),
                                    label: const Text(
                                      'Download PDF',
                                      style: TextStyle(
                                        fontSize: 12,
                                        fontWeight: FontWeight.w700,
                                      ),
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),
                      const Row(
                        children: [
                          Icon(
                            Icons.info_outline,
                            size: 16,
                            color: AppColors.textMuted,
                          ),
                          SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              'Both parties must confirm this exact version before the workspace is unlocked.',
                              style: TextStyle(
                                fontSize: 11,
                                color: AppColors.textMuted,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 14),
                AiAgreementExplainerCard(
                  contractorName: contractor.name,
                  agreedTotalLkr: _agreedAmountLkr,
                  durationMonths: 12,
                  agreementDocName: _agreementDocName,
                  isDirectPath: widget.isDirectPath,
                ),
                const SizedBox(height: 18),
                Row(
                  children: [
                    Expanded(
                      child: BuildZyncButton(
                        onPressed: () => setState(() => _currentStep = 2),
                        text: 'Back',
                        isOutlined: true,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      flex: 2,
                      child: BuildZyncButton(
                        onPressed: () => setState(() => _currentStep = 4),
                        text: 'Send for Mutual Confirmation',
                        icon: Icons.send,
                      ),
                    ),
                  ],
                ),
              ],

              // Step 4: Mutual Confirmation Status & Active Unlock
              if (_currentStep == 4) ...[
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
                              'Agreement ${agreement.id}',
                              style: const TextStyle(
                                fontWeight: FontWeight.w800,
                                fontSize: 16,
                                color: AppColors.navy,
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
                              color: isBothConfirmed
                                  ? AppColors.successLight
                                  : AppColors.warningLight,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              isBothConfirmed
                                  ? 'Active'
                                  : 'Awaiting Confirmation',
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w700,
                                color: isBothConfirmed
                                    ? AppColors.success
                                    : AppColors.warning,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      _buildConfirmationStatusTile(
                        role: 'Project Owner',
                        name: 'You (Owner)',
                        isConfirmed: agreement.ownerConfirmed,
                      ),
                      const SizedBox(height: 10),
                      _buildConfirmationStatusTile(
                        role: 'Contractor',
                        name: contractor.name,
                        isConfirmed: agreement.contractorConfirmed,
                      ),
                      const SizedBox(height: 16),
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: const Color(0xFFF8FAFC),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppColors.cardBorder),
                        ),
                        child: Row(
                          children: [
                            const Icon(
                              Icons.picture_as_pdf,
                              color: AppColors.primary,
                              size: 22,
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Text(
                                agreement.agreementDocumentName,
                                style: const TextStyle(
                                  fontWeight: FontWeight.w700,
                                  fontSize: 12.5,
                                  color: AppColors.navy,
                                ),
                              ),
                            ),
                            TextButton.icon(
                              onPressed: () {
                                ModernDocumentViewerModal.show(
                                  context,
                                  title: agreement.agreementDocumentName,
                                  documentType: 'CIDA Form of Agreement',
                                  subtitle:
                                      'Mutually signed and confirmed construction contract.',
                                  authorOrIssuer:
                                      'Project Owner & ${contractor.name}',
                                );
                              },
                              icon: const Icon(Icons.visibility_outlined, size: 14),
                              label: const Text(
                                'View',
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: isBothConfirmed
                              ? AppColors.successLight
                              : const Color(0xFFFFFBEB),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: isBothConfirmed
                                ? const Color(0xFFBBF7D0)
                                : const Color(0xFFFDE68A),
                          ),
                        ),
                        child: Row(
                          children: [
                            Icon(
                              isBothConfirmed
                                  ? Icons.check_circle
                                  : Icons.info_outline,
                              color: isBothConfirmed
                                  ? AppColors.success
                                  : const Color(0xFFD97706),
                              size: 20,
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Text(
                                isBothConfirmed
                                    ? 'Both parties confirmed identical agreement version. The active project workspace is open.'
                                    : 'Project is pending dual confirmation. The workspace opens once both parties sign.',
                                style: TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w600,
                                  color: isBothConfirmed
                                      ? const Color(0xFF166534)
                                      : const Color(0xFF92400E),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 18),

                if (!agreement.ownerConfirmed) ...[
                  BuildZyncButton(
                    onPressed: () => _confirmOwnerAgreement(agreement),
                    text: 'Confirm Agreement as Owner',
                    icon: Icons.check_circle_outline,
                  ),
                  const SizedBox(height: 12),
                ],

                if (!agreement.contractorConfirmed) ...[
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
                                'Awaiting Contractor Counter-Signature',
                                style: TextStyle(
                                  fontWeight: FontWeight.w700,
                                  fontSize: 13.5,
                                  color: Color(0xFF92400E),
                                ),
                              ),
                              SizedBox(height: 3),
                              Text(
                                'Your digital acceptance is locked. Once the contractor confirms via the Contractor Portal, the workspace activates automatically.',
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
                  const SizedBox(height: 12),
                ],

                if (isBothConfirmed) ...[
                  BuildZyncButton(
                    onPressed: () {
                      context.go('/project/${widget.projectId}/workspace');
                    },
                    icon: Icons.rocket_launch_rounded,
                    text: 'Open Active Project Workspace',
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

  Widget _buildDocumentCheckItem({
    required IconData icon,
    required String title,
    required String subtitle,
    required bool isValidated,
  }) {
    return Container(
      decoration: BoxDecoration(
        color: const Color(0xFFF8FAFC),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.cardBorder),
      ),
      child: InkWell(
        onTap: () {
          ModernDocumentViewerModal.show(
            context,
            title: '${title.replaceAll(' ', '-')}.pdf',
            documentType: 'Contractor Compliance Record',
            subtitle: subtitle,
            authorOrIssuer: 'CIDA / Ministry of Construction Compliance Registry',
          );
        },
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Row(
            children: [
              Icon(icon, color: AppColors.primary, size: 22),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: const TextStyle(
                        fontWeight: FontWeight.w700,
                        fontSize: 13,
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
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  IconButton(
                    icon: const Icon(
                      Icons.visibility_outlined,
                      size: 18,
                      color: AppColors.primary,
                    ),
                    onPressed: () {
                      ModernDocumentViewerModal.show(
                        context,
                        title: '${title.replaceAll(' ', '-')}.pdf',
                        documentType: 'Contractor Compliance Record',
                        subtitle: subtitle,
                      );
                    },
                  ),
                  if (isValidated)
                    const Icon(
                      Icons.check_circle,
                      color: AppColors.success,
                      size: 20,
                    ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildConfirmationStatusTile({
    required String role,
    required String name,
    required bool isConfirmed,
  }) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: const Color(0xFFF8FAFC),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.cardBorder),
      ),
      child: Row(
        children: [
          CircleAvatar(
            radius: 16,
            backgroundColor: isConfirmed
                ? AppColors.successLight
                : const Color(0xFFF1F5F9),
            child: Icon(
              isConfirmed ? Icons.check : Icons.access_time,
              size: 16,
              color: isConfirmed ? AppColors.success : AppColors.textMuted,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  role,
                  style: const TextStyle(
                    fontSize: 11,
                    color: AppColors.textMuted,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                Text(
                  name,
                  style: const TextStyle(
                    fontWeight: FontWeight.w700,
                    fontSize: 13,
                    color: AppColors.navy,
                  ),
                ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
            decoration: BoxDecoration(
              color: isConfirmed
                  ? AppColors.successLight
                  : AppColors.warningLight,
              borderRadius: BorderRadius.circular(6),
            ),
            child: Text(
              isConfirmed ? 'Confirmed' : 'Pending',
              style: TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w700,
                color: isConfirmed ? AppColors.success : AppColors.warning,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStepperItem(int step, String label, bool isActive) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 28,
          height: 28,
          decoration: BoxDecoration(
            color: isActive ? AppColors.primary : const Color(0xFFE2E8F0),
            shape: BoxShape.circle,
          ),
          alignment: Alignment.center,
          child: Text(
            '$step',
            style: TextStyle(
              color: isActive ? Colors.white : AppColors.textSecondary,
              fontWeight: FontWeight.w700,
              fontSize: 12,
            ),
          ),
        ),
        const SizedBox(height: 4),
        Text(
          label,
          style: TextStyle(
            fontSize: 10,
            fontWeight: isActive ? FontWeight.w700 : FontWeight.w500,
            color: isActive ? AppColors.navy : AppColors.textMuted,
          ),
        ),
      ],
    );
  }

  Widget _buildStepperDivider(bool isActive) {
    return Expanded(
      child: Container(
        height: 2,
        margin: const EdgeInsets.only(bottom: 14),
        color: isActive ? AppColors.primary : const Color(0xFFE2E8F0),
      ),
    );
  }
}
