import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../core/formatting.dart';
import '../../core/theme.dart';
import '../../data/models.dart';
import '../../shared/widgets.dart';
import '../../state/app_state.dart';

class DigitalHandoverScreen extends StatelessWidget {
  final String projectId;

  const DigitalHandoverScreen({super.key, required this.projectId});

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final handover = appState.handovers.firstWhere(
      (h) => h.projectId == projectId,
      orElse: () => appState.handovers.first,
    );

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.navy,
        elevation: 0,
        title: const Text(
          'Digital Handover Review',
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
              // Handover Package Card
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
                            'Handover Package ${handover.version}',
                            style: const TextStyle(
                              fontSize: 17,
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
                            color: const Color(0xFFDCFCE7),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: const Text(
                            'Final Stage',
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w700,
                              color: Color(0xFF166534),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'Submitted on ${DateFormatter.formatDate(handover.submissionDate)}',
                      style: const TextStyle(
                        color: AppColors.textSecondary,
                        fontSize: 12,
                      ),
                    ),
                    const SizedBox(height: 14),
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: const Color(0xFFEFF6FF),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: const Color(0xFFBFDBFE)),
                      ),
                      child: const Row(
                        children: [
                          Icon(
                            Icons.info_outline,
                            size: 18,
                            color: Color(0xFF2563EB),
                          ),
                          SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              'Official Handover Dossier containing municipal authority certificates, structural engineer compliance sign-offs, as-built technical drawings, and transferrable manufacturer warranties.',
                              style: TextStyle(
                                fontSize: 11,
                                color: Color(0xFF1E40AF),
                                fontWeight: FontWeight.w500,
                                height: 1.35,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Completion Checklist Card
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
                      'Completion Checklist',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                        color: AppColors.navy,
                      ),
                    ),
                    const SizedBox(height: 12),
                    ...handover.checklistItems.map((item) {
                      final isComplete = handover.completedChecklist.contains(
                        item,
                      );
                      return InkWell(
                        onTap: isComplete
                            ? () {
                                ModernDocumentViewerModal.show(
                                  context,
                                  title: '${item.replaceAll(' ', '-')}.pdf',
                                  documentType: 'Statutory Compliance Record',
                                  subtitle:
                                      'Official verified certificate and engineering sign-off for $item.',
                                  authorOrIssuer:
                                      'Municipal Council of Kandy & Chartered Lead Engineer',
                                );
                              }
                            : null,
                        borderRadius: BorderRadius.circular(8),
                        child: Padding(
                          padding: const EdgeInsets.symmetric(
                            vertical: 7,
                            horizontal: 4,
                          ),
                          child: Row(
                            children: [
                              Icon(
                                isComplete
                                    ? Icons.check_circle
                                    : Icons.radio_button_unchecked,
                                color: isComplete
                                    ? const Color(0xFF16A34A)
                                    : AppColors.textMuted,
                                size: 18,
                              ),
                              const SizedBox(width: 10),
                              Expanded(
                                child: Text(
                                  item,
                                  style: TextStyle(
                                    fontSize: 13,
                                    fontWeight: isComplete
                                        ? FontWeight.w600
                                        : FontWeight.w400,
                                    color: isComplete
                                        ? AppColors.navy
                                        : AppColors.textMuted,
                                  ),
                                ),
                              ),
                              if (isComplete) ...[
                                const SizedBox(width: 6),
                                const Icon(
                                  Icons.visibility_outlined,
                                  size: 16,
                                  color: AppColors.primary,
                                ),
                              ],
                            ],
                          ),
                        ),
                      );
                    }),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Warranties & Operation Manuals Card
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
                      'Warranties & Operation Manuals',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                        color: AppColors.navy,
                      ),
                    ),
                    const SizedBox(height: 12),
                    ...handover.warrantyDocuments.map(
                      (w) => Container(
                        margin: const EdgeInsets.only(bottom: 8),
                        decoration: BoxDecoration(
                          color: const Color(0xFFF8FAFC),
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: AppColors.cardBorder),
                        ),
                        child: InkWell(
                          onTap: () {
                            ModernDocumentViewerModal.show(
                              context,
                              title: w,
                              documentType: '10-Year Warranty Certificate',
                              subtitle:
                                  'Manufacturer warranty and certified contractor guarantee certificate.',
                              authorOrIssuer:
                                  'Manufacturer & Certified Applicator',
                            );
                          },
                          borderRadius: BorderRadius.circular(10),
                          child: Padding(
                            padding: const EdgeInsets.all(10),
                            child: Row(
                              children: [
                                const Icon(
                                  Icons.shield_outlined,
                                  color: AppColors.primary,
                                  size: 20,
                                ),
                                const SizedBox(width: 10),
                                Expanded(
                                  child: Text(
                                    w,
                                    style: const TextStyle(
                                      fontSize: 13,
                                      fontWeight: FontWeight.w600,
                                      color: AppColors.navy,
                                    ),
                                  ),
                                ),
                                IconButton(
                                  icon: const Icon(
                                    Icons.download_outlined,
                                    size: 18,
                                    color: AppColors.primary,
                                  ),
                                  onPressed: () {
                                    ModernDocumentViewerModal.show(
                                      context,
                                      title: w,
                                      documentType:
                                          '10-Year Warranty Certificate',
                                    );
                                  },
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                    ),
                    ...handover.manualDocuments.map(
                      (m) => Container(
                        margin: const EdgeInsets.only(bottom: 8),
                        decoration: BoxDecoration(
                          color: const Color(0xFFF8FAFC),
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: AppColors.cardBorder),
                        ),
                        child: InkWell(
                          onTap: () {
                            ModernDocumentViewerModal.show(
                              context,
                              title: m,
                              documentType: 'Operation & Maintenance Manual',
                              subtitle:
                                  'Original commissioning and maintenance guide.',
                              authorOrIssuer: 'Equipment Manufacturer',
                            );
                          },
                          borderRadius: BorderRadius.circular(10),
                          child: Padding(
                            padding: const EdgeInsets.all(10),
                            child: Row(
                              children: [
                                const Icon(
                                  Icons.menu_book_outlined,
                                  color: Color(0xFF2563EB),
                                  size: 20,
                                ),
                                const SizedBox(width: 10),
                                Expanded(
                                  child: Text(
                                    m,
                                    style: const TextStyle(
                                      fontSize: 13,
                                      fontWeight: FontWeight.w600,
                                      color: AppColors.navy,
                                    ),
                                  ),
                                ),
                                IconButton(
                                  icon: const Icon(
                                    Icons.download_outlined,
                                    size: 18,
                                    color: Color(0xFF2563EB),
                                  ),
                                  onPressed: () {
                                    ModernDocumentViewerModal.show(
                                      context,
                                      title: m,
                                      documentType:
                                          'Operation & Maintenance Manual',
                                    );
                                  },
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Outstanding Defects Card
              if (handover.outstandingDefects.isNotEmpty) ...[
                Container(
                  decoration: BoxDecoration(
                    color: const Color(0xFFFFFBEB),
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(
                      color: const Color(0xFFFDE68A),
                      width: 1.2,
                    ),
                  ),
                  padding: const EdgeInsets.all(18),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Row(
                        children: [
                          Icon(
                            Icons.warning_amber_rounded,
                            color: Color(0xFFD97706),
                            size: 18,
                          ),
                          SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              'Outstanding Defects (Retained Liability)',
                              style: TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w700,
                                color: Color(0xFFB45309),
                              ),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      ...handover.outstandingDefects.map(
                        (d) => Padding(
                          padding: const EdgeInsets.only(left: 26, bottom: 4),
                          child: Text(
                            '• $d',
                            style: const TextStyle(
                              fontSize: 12,
                              color: Color(0xFF92400E),
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),
              ],

              if (handover.status == HandoverStatus.submitted ||
                  handover.status == HandoverStatus.underReview) ...[
                BuildZyncButton(
                  onPressed: () {
                    appState.acknowledgeHandover(handover.id);
                    _openHandoverReviewPortal(context, appState, handover);
                  },
                  icon: Icons.verified_rounded,
                  text: 'Acknowledge Handover Package',
                ),
                const SizedBox(height: 10),
                BuildZyncButton(
                  onPressed: () =>
                      _showReturnHandoverDialog(context, appState, handover),
                  icon: Icons.assignment_return_outlined,
                  isOutlined: true,
                  text: 'Return for Rectification',
                ),
              ] else if (handover.status ==
                  HandoverStatus.returnedForCompletion) ...[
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
                      const Row(
                        children: [
                          Icon(
                            Icons.assignment_return_rounded,
                            color: Color(0xFFD97706),
                            size: 18,
                          ),
                          SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              'Returned to Contractor for Completion',
                              style: TextStyle(
                                color: Color(0xFF92400E),
                                fontWeight: FontWeight.w700,
                                fontSize: 13.5,
                              ),
                            ),
                          ),
                        ],
                      ),
                      if (handover.returnReason != null &&
                          handover.returnReason!.isNotEmpty) ...[
                        const SizedBox(height: 6),
                        Text(
                          'Reason: ${handover.returnReason}',
                          style: const TextStyle(
                            color: Color(0xFF92400E),
                            fontSize: 12,
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
                const SizedBox(height: 10),
                BuildZyncButton(
                  onPressed: () {
                    appState.acknowledgeHandover(handover.id);
                    _openHandoverReviewPortal(context, appState, handover);
                  },
                  icon: Icons.verified_rounded,
                  text: 'Accept After Rectification',
                ),
              ] else if (handover.status == HandoverStatus.acknowledged) ...[
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFFDCFCE7),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: const Color(0xFFBBF7D0)),
                  ),
                  child: Text(
                    handover.acknowledgedAt != null
                        ? 'Handover formally acknowledged & certified on ${DateFormatter.formatDate(handover.acknowledgedAt!)}.'
                        : 'Handover has been formally acknowledged & certified.',
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                      color: Color(0xFF166534),
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
                const SizedBox(height: 14),
                _buildHandoverReviewCard(context, appState, handover),
              ] else ...[
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF1F5F9),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: AppColors.cardBorder),
                  ),
                  child: const Text(
                    'Handover package is in draft preparation by contractor.',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      color: AppColors.textSecondary,
                      fontWeight: FontWeight.w600,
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

  void _showReturnHandoverDialog(
    BuildContext context,
    AppState appState,
    DigitalHandover handover,
  ) {
    final reasonController = TextEditingController(
      text: handover.outstandingDefects.isNotEmpty
          ? 'Please complete pending checklist items and resolve listed defects prior to sign-off.'
          : '',
    );
    showDialog(
      context: context,
      builder: (dCtx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
        title: const Text('Return Handover Package'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Specify what must be completed or rectified before final handover acceptance:',
              style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: reasonController,
              maxLines: 3,
              decoration: const InputDecoration(
                labelText: 'Rectification Reason *',
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dCtx),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              final reason = reasonController.text.trim();
              if (reason.isEmpty) return;
              appState.returnHandoverForCompletion(handover.id, reason);
              Navigator.pop(dCtx);
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Handover package returned to contractor.'),
                ),
              );
            },
            child: const Text('Return Package'),
          ),
        ],
      ),
    );
  }

  Widget _buildHandoverReviewCard(
    BuildContext context,
    AppState appState,
    DigitalHandover handover,
  ) {
    final project = appState.getProjectById(handover.projectId);
    final contractorId = project?.awardedContractorId;
    final contractor = contractorId != null
        ? appState.contractors.cast<Contractor?>().firstWhere(
            (c) => c?.id == contractorId,
            orElse: () => null,
          )
        : null;

    if (handover.ownerRating != null) {
      final stars = handover.ownerRating!.round().clamp(1, 5);
      return Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: const Color(0xFFFDE68A), width: 1.4),
          boxShadow: const [
            BoxShadow(
              color: Color(0x08000000),
              blurRadius: 10,
              offset: Offset(0, 3),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Wrap(
              spacing: 8,
              runSpacing: 8,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 4,
                  ),
                  decoration: BoxDecoration(
                    color: const Color(0xFFFEF3C7),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: const Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        Icons.verified_rounded,
                        size: 14,
                        color: Color(0xFFD97706),
                      ),
                      SizedBox(width: 4),
                      Text(
                        'Verified Handover Review',
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          color: Color(0xFF92400E),
                        ),
                      ),
                    ],
                  ),
                ),
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: List.generate(
                    5,
                    (i) => Icon(
                      i < stars ? Icons.star_rounded : Icons.star_outline_rounded,
                      size: 18,
                      color: const Color(0xFFF59E0B),
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 10),
            if (contractor != null) ...[
              Text(
                contractor.name,
                style: const TextStyle(
                  fontSize: 14.5,
                  fontWeight: FontWeight.w800,
                  color: AppColors.navy,
                ),
              ),
              const SizedBox(height: 4),
            ],
            Text(
              handover.ownerReviewComment ?? '',
              style: const TextStyle(
                fontSize: 13,
                color: AppColors.textSecondary,
                height: 1.4,
              ),
            ),
            if (contractor != null) ...[
              const SizedBox(height: 12),
              Align(
                alignment: Alignment.centerLeft,
                child: OutlinedButton.icon(
                  onPressed: () => context.push('/contractor/${contractor.id}'),
                  icon: const Icon(Icons.open_in_new_rounded, size: 16),
                  label: const Text('Open Contractor Profile & Reviews'),
                ),
              ),
            ],
          ],
        ),
      );
    }

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFFFFFBEB),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: const Color(0xFFFDE68A), width: 1.3),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Row(
            children: [
              Icon(Icons.star_rounded, color: Color(0xFFF59E0B), size: 22),
              SizedBox(width: 8),
              Expanded(
                child: Text(
                  'Rate & Review Contractor Performance',
                  style: TextStyle(
                    fontSize: 14.5,
                    fontWeight: FontWeight.w800,
                    color: AppColors.navy,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            contractor != null
                ? 'Share your verified handover rating for ${contractor.name} to help future owners.'
                : 'Share your verified rating and feedback for the delivered project.',
            style: const TextStyle(
              fontSize: 12.5,
              color: AppColors.textSecondary,
              height: 1.35,
            ),
          ),
          const SizedBox(height: 12),
          BuildZyncButton(
            onPressed: () =>
                _openHandoverReviewPortal(context, appState, handover),
            icon: Icons.rate_review_outlined,
            text: 'Open Review & Rating Portal',
          ),
        ],
      ),
    );
  }

  void _openHandoverReviewPortal(
    BuildContext context,
    AppState appState,
    DigitalHandover handover,
  ) {
    final project = appState.getProjectById(handover.projectId);
    final contractorId = project?.awardedContractorId;
    final contractor = contractorId != null
        ? appState.contractors.cast<Contractor?>().firstWhere(
            (c) => c?.id == contractorId,
            orElse: () => null,
          )
        : null;

    int selectedStars = 5;
    final commentController = TextEditingController();
    final selectedTags = <String>{'Quality Finishes'};
    const highlightTags = [
      'On-Time Delivery',
      'Quality Finishes',
      'Clean Site Handover',
      'Transparent Billing',
    ];

    String ratingDescriptor(int stars) {
      switch (stars) {
        case 5:
          return '5.0 · Exceptional Craftsmanship & Handover';
        case 4:
          return '4.0 · Very Good Project Delivery';
        case 3:
          return '3.0 · Satisfactory Completion';
        case 2:
          return '2.0 · Below Expected Standards';
        default:
          return '1.0 · Significant Delays / Quality Issues';
      }
    }

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (modalCtx) => StatefulBuilder(
        builder: (ctx, setModalState) => Padding(
          padding: EdgeInsets.fromLTRB(
            20,
            14,
            20,
            MediaQuery.of(ctx).viewInsets.bottom + 24,
          ),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Center(
                  child: Container(
                    width: 42,
                    height: 4,
                    decoration: BoxDecoration(
                      color: AppColors.cardBorder,
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                ),
                const SizedBox(height: 14),
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: AppColors.successLight,
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: const Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            Icons.verified_rounded,
                            size: 14,
                            color: AppColors.success,
                          ),
                          SizedBox(width: 5),
                          Text(
                            'HANDOVER CERTIFIED',
                            style: TextStyle(
                              fontSize: 10.5,
                              fontWeight: FontWeight.w800,
                              color: Color(0xFF166534),
                              letterSpacing: 0.4,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const Spacer(),
                    IconButton(
                      icon: const Icon(Icons.close, color: AppColors.textMuted),
                      onPressed: () => Navigator.pop(modalCtx),
                    ),
                  ],
                ),
                const Text(
                  'Contractor Review Portal',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w800,
                    color: AppColors.navy,
                  ),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Your handover is certified! Rate the contractor’s workmanship, timeline adherence, and handover readiness.',
                  style: TextStyle(
                    fontSize: 12.5,
                    color: AppColors.textSecondary,
                    height: 1.35,
                  ),
                ),
                const SizedBox(height: 14),

                if (contractor != null) ...[
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: const Color(0xFFF8FAFC),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: AppColors.cardBorder),
                    ),
                    child: Row(
                      children: [
                        SafeAssetImage(
                          assetPath: contractor.thumbnail,
                          width: 46,
                          height: 46,
                          fit: BoxFit.cover,
                          borderRadius: 10,
                          fallbackIcon: Icons.business_rounded,
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                contractor.name,
                                style: const TextStyle(
                                  fontSize: 14.5,
                                  fontWeight: FontWeight.w800,
                                  color: AppColors.navy,
                                ),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                              const SizedBox(height: 2),
                              Text(
                                '${project?.title ?? "Project"} · ${contractor.cidaGrade}',
                                style: const TextStyle(
                                  fontSize: 11.5,
                                  color: AppColors.textSecondary,
                                  fontWeight: FontWeight.w500,
                                ),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                ],

                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 14,
                    vertical: 14,
                  ),
                  decoration: BoxDecoration(
                    color: const Color(0xFFFFFBEB),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: const Color(0xFFFDE68A)),
                  ),
                  child: Column(
                    children: [
                      const Text(
                        'Overall Experience Rating',
                        style: TextStyle(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w700,
                          color: AppColors.navy,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: List.generate(5, (index) {
                          final starVal = index + 1;
                          final active = starVal <= selectedStars;
                          return IconButton(
                            key: Key('handover_star_$starVal'),
                            onPressed: () =>
                                setModalState(() => selectedStars = starVal),
                            iconSize: 36,
                            padding: const EdgeInsets.symmetric(horizontal: 4),
                            constraints: const BoxConstraints(),
                            icon: Icon(
                              active
                                  ? Icons.star_rounded
                                  : Icons.star_outline_rounded,
                              color: active
                                  ? const Color(0xFFF59E0B)
                                  : const Color(0xFFCBD5E1),
                            ),
                          );
                        }),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        ratingDescriptor(selectedStars),
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w700,
                          color: Color(0xFFB45309),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 14),

                const Text(
                  'Key Highlights',
                  style: TextStyle(
                    fontSize: 12.5,
                    fontWeight: FontWeight.w700,
                    color: AppColors.navy,
                  ),
                ),
                const SizedBox(height: 8),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: highlightTags.map((tag) {
                    final isSelected = selectedTags.contains(tag);
                    return FilterChip(
                      label: Text(tag),
                      selected: isSelected,
                      selectedColor: AppColors.primaryLight,
                      checkmarkColor: AppColors.primaryDark,
                      labelStyle: TextStyle(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w600,
                        color: isSelected
                            ? AppColors.primaryDark
                            : AppColors.textSecondary,
                      ),
                      onSelected: (val) {
                        setModalState(() {
                          if (val) {
                            selectedTags.add(tag);
                          } else {
                            selectedTags.remove(tag);
                          }
                        });
                      },
                    );
                  }).toList(),
                ),
                const SizedBox(height: 14),

                TextField(
                  controller: commentController,
                  maxLines: 3,
                  decoration: const InputDecoration(
                    labelText: 'Written Project Review',
                    hintText:
                        'Describe build quality, team communication, and final handover completeness...',
                  ),
                ),
                const SizedBox(height: 16),

                BuildZyncButton(
                  onPressed: () {
                    final rawText = commentController.text.trim();
                    final tagSummary = selectedTags.isNotEmpty
                        ? '[${selectedTags.join(' · ')}]'
                        : '';
                    final finalComment = rawText.isNotEmpty
                        ? (tagSummary.isNotEmpty
                            ? '$rawText ($tagSummary)'
                            : rawText)
                        : (tagSummary.isNotEmpty
                            ? 'Verified handover accepted. Highlights: $tagSummary.'
                            : 'Verified digital handover accepted by owner.');

                    appState.submitHandoverReview(
                      handoverId: handover.id,
                      rating: selectedStars.toDouble(),
                      comment: finalComment,
                    );
                    Navigator.pop(modalCtx);
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(
                        content: Text(
                          'Thank you! $selectedStars-star verified review published.',
                        ),
                        backgroundColor: AppColors.success,
                        action: contractor != null
                            ? SnackBarAction(
                                label: 'View Profile',
                                textColor: Colors.white,
                                onPressed: () =>
                                    context.push('/contractor/${contractor.id}'),
                              )
                            : null,
                      ),
                    );
                  },
                  icon: Icons.rate_review_rounded,
                  text: 'Submit Review & Publish',
                ),
                const SizedBox(height: 8),
                TextButton(
                  onPressed: () {
                    Navigator.pop(modalCtx);
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text(
                          'Handover acknowledged. You can submit your contractor review anytime from this screen.',
                        ),
                        backgroundColor: AppColors.success,
                      ),
                    );
                  },
                  child: const Text('Review Later'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
