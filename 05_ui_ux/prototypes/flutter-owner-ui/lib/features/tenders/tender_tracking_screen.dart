import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../core/formatting.dart';
import '../../core/theme.dart';
import '../../data/models.dart';
import '../../shared/widgets.dart';
import '../../state/app_state.dart';

class TenderTrackingScreen extends StatelessWidget {
  final String projectId;

  const TenderTrackingScreen({super.key, required this.projectId});

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final project = appState.getProjectById(projectId);
    final invitations = appState.invitations
        .where((i) => i.projectId == projectId)
        .toList();
    final quotes = appState.quotations
        .where((q) => q.projectId == projectId)
        .toList();

    if (project == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Tender Tracking')),
        body: const Center(child: Text('Project not found.')),
      );
    }

    final isDirect = project.status == ProjectStatus.directRequest;
    final primaryInv = invitations.isNotEmpty ? invitations.first : null;
    final submittedQuote = quotes.isNotEmpty ? quotes.first : null;

    final acceptedCount = invitations
        .where((i) => i.status == InvitationStatus.accepted)
        .length;
    final pendingCount = invitations
        .where((i) => i.status == InvitationStatus.pendingResponse)
        .length;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.navy,
        elevation: 0,
        title: Text(
          isDirect
              ? 'Direct Quote Request Status'
              : 'Tender Tracking & Responses',
          style: const TextStyle(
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
              // Project Scope Banner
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
                    Text(
                      project.title,
                      style: const TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w800,
                        color: AppColors.navy,
                        letterSpacing: -0.3,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      '${project.district} · Scope Version: v${project.scopeVersion}',
                      style: const TextStyle(
                        color: AppColors.textSecondary,
                        fontSize: 13,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Expanded(
                          child: Text(
                            'Response Deadline:',
                            style: TextStyle(
                              color: AppColors.textSecondary,
                              fontSize: 12.5,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Flexible(
                          child: Text(
                            invitations.isNotEmpty
                                ? DateFormatter.formatDateTime(
                                    invitations.first.expiresAt,
                                  )
                                : '5 Calendar Days',
                            textAlign: TextAlign.end,
                            style: const TextStyle(
                              fontWeight: FontWeight.w700,
                              color: AppColors.primary,
                              fontSize: 12.5,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),

              // Direct 1-on-1 Lifecycle Card OR Multi-Contractor Metrics Strip
              if (isDirect && primaryInv != null) ...[
                _buildDirectLifecycleCard(
                  context,
                  project: project,
                  inv: primaryInv,
                  submittedQuote: submittedQuote,
                  appState: appState,
                ),
                const SizedBox(height: 14),
              ] else ...[
                Container(
                  padding: const EdgeInsets.symmetric(
                    vertical: 14,
                    horizontal: 16,
                  ),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: AppColors.cardBorder, width: 1.2),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: [
                      _buildMetric('${invitations.length}', 'Invited'),
                      Container(
                        height: 30,
                        width: 1,
                        color: const Color(0xFFE2E8F0),
                      ),
                      _buildMetric('$acceptedCount', 'Accepted'),
                      Container(
                        height: 30,
                        width: 1,
                        color: const Color(0xFFE2E8F0),
                      ),
                      _buildMetric('$pendingCount', 'Pending'),
                    ],
                  ),
                ),
                const SizedBox(height: 14),
              ],

              // Invariant Information Notice
              Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: const Color(0xFFFFFBEB),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(
                    color: AppColors.warning.withValues(alpha: 0.4),
                  ),
                ),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: const [
                    Icon(
                      Icons.info_outline_rounded,
                      color: AppColors.warning,
                      size: 20,
                    ),
                    SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        'Invitation ACCEPTANCE indicates intent to quote. It is NOT an award. Formal selection and mutual contract signing are required before site mobilization.',
                        style: TextStyle(
                          fontSize: 12,
                          color: AppColors.navy,
                          height: 1.35,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Contractor Responses
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Contractor Responses',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w800,
                      color: AppColors.navy,
                    ),
                  ),
                  TextButton.icon(
                    onPressed: () => _showAddendumDialog(context, appState),
                    icon: const Icon(Icons.note_add_outlined, size: 16),
                    label: const Text(
                      'Issue Addendum',
                      style: TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w700,
                        color: AppColors.primary,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),

              if (invitations.isEmpty)
                Container(
                  padding: const EdgeInsets.all(24),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: const Center(
                    child: Text('No active invitations sent yet.'),
                  ),
                )
              else
                ...invitations.map(
                  (inv) {
                    final matchingQuote = quotes
                        .where((q) => q.contractorId == inv.contractorId)
                        .firstOrNull;
                    return _buildInvitationTile(
                      context,
                      inv,
                      appState,
                      matchingQuote: matchingQuote,
                    );
                  },
                ),

              const SizedBox(height: 20),

              // Quotation CTA
              if (isDirect && submittedQuote != null)
                BuildZyncButton(
                  onPressed: () {
                    context.push(
                      '/project/$projectId/tenders/quotes/${submittedQuote.id}',
                    );
                  },
                  icon: Icons.receipt_long_rounded,
                  text: 'Open Quotation Details (Clarify / Accept / Reject)',
                )
              else if (!isDirect)
                BuildZyncButton(
                  onPressed: () {
                    context.push('/project/$projectId/tenders/quotes');
                  },
                  icon: Icons.receipt_long_rounded,
                  text: 'View & Compare Submitted Quotations',
                )
              else
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF1F5F9),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: const Color(0xFFE2E8F0)),
                  ),
                  child: Row(
                    children: [
                      const Icon(
                        Icons.hourglass_empty_rounded,
                        size: 18,
                        color: AppColors.textSecondary,
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          primaryInv?.status == InvitationStatus.accepted
                              ? '${primaryInv?.contractorName ?? "Contractor"} accepted your request — waiting for their formal BOQ quotation.'
                              : 'Waiting for contractor response. Once accepted and quoted, full BOQ details, clarification chat & Accept/Reject buttons will unlock here.',
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: AppColors.textSecondary,
                            height: 1.35,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildMetric(String value, String label) {
    return Column(
      children: [
        Text(
          value,
          style: const TextStyle(
            fontSize: 22,
            fontWeight: FontWeight.w800,
            color: AppColors.navy,
          ),
        ),
        const SizedBox(height: 2),
        Text(
          label,
          style: const TextStyle(
            fontSize: 11.5,
            color: AppColors.textMuted,
            fontWeight: FontWeight.w600,
          ),
        ),
      ],
    );
  }

  Widget _buildDirectLifecycleCard(
    BuildContext context, {
    required Project project,
    required TenderInvitation inv,
    required Quotation? submittedQuote,
    required AppState appState,
  }) {
    final isPending = inv.status == InvitationStatus.pendingResponse;
    final isDeclined = inv.status == InvitationStatus.declined;
    final isAcceptedWaitingQuote =
        inv.status == InvitationStatus.accepted && submittedQuote == null;
    final isQuoteReady = submittedQuote != null;

    Color statusBg;
    Color statusFg;
    String headlineStatus;
    String statusDesc;

    if (isQuoteReady) {
      statusBg = const Color(0xFFDCFCE7);
      statusFg = const Color(0xFF166534);
      headlineStatus = 'Quotation Received (v${submittedQuote.version})';
      statusDesc =
          '${inv.contractorName} submitted a formal BOQ quotation for ${CurrencyFormatter.formatLKR(submittedQuote.totalAmountLkr)} (${submittedQuote.durationMonths} months). Inspect details, ask clarifications, and Accept or Reject.';
    } else if (isAcceptedWaitingQuote) {
      statusBg = const Color(0xFFEFF6FF);
      statusFg = const Color(0xFF1D4ED8);
      headlineStatus = 'Accepted · Quotation Waiting';
      statusDesc =
          '${inv.contractorName} accepted your direct request and is preparing their BOQ quotation.';
    } else if (isDeclined) {
      statusBg = const Color(0xFFFEE2E2);
      statusFg = const Color(0xFF991B1B);
      headlineStatus = 'Declined by Contractor';
      statusDesc =
          inv.declineReason ?? 'Contractor declined this direct request.';
    } else {
      statusBg = const Color(0xFFFFFBEB);
      statusFg = const Color(0xFF92400E);
      headlineStatus = 'Pending Contractor Acceptance';
      statusDesc =
          'Request sent to ${inv.contractorName}. Waiting for contractor to accept the invitation.';
    }

    return Container(
      padding: const EdgeInsets.all(16),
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
              const Text(
                'Request Progress',
                style: TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w800,
                  color: AppColors.navy,
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 9,
                  vertical: 4,
                ),
                decoration: BoxDecoration(
                  color: statusBg,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  headlineStatus,
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: statusFg,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          _buildStepRow(
            step: '1',
            title: 'Contractor Acceptance',
            subtitle: isPending
                ? 'Pending — waiting for ${inv.contractorName} to accept'
                : isDeclined
                ? 'Declined by ${inv.contractorName}'
                : 'Accepted by ${inv.contractorName}',
            isDone: inv.status == InvitationStatus.accepted || isQuoteReady,
            isActive: isPending,
            isError: isDeclined,
          ),
          const SizedBox(height: 8),
          _buildStepRow(
            step: '2',
            title: 'Quotation Preparation',
            subtitle: isQuoteReady
                ? 'BOQ Quotation submitted on ${DateFormatter.formatDate(submittedQuote.submittedAt)}'
                : isAcceptedWaitingQuote
                ? 'Waiting — contractor is preparing BOQ pricing'
                : 'Starts after contractor accepts request',
            isDone: isQuoteReady,
            isActive: isAcceptedWaitingQuote,
          ),
          const SizedBox(height: 8),
          _buildStepRow(
            step: '3',
            title: 'Review Details, Clarify & Accept / Reject',
            subtitle: isQuoteReady
                ? 'Ready for your inspection & decision'
                : 'Unlocks as soon as quotation arrives',
            isDone: false,
            isActive: isQuoteReady,
          ),
          const SizedBox(height: 12),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(11),
            decoration: BoxDecoration(
              color: const Color(0xFFF8FAFC),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: AppColors.cardBorder),
            ),
            child: Text(
              statusDesc,
              style: const TextStyle(
                fontSize: 12,
                color: AppColors.navy,
                height: 1.35,
              ),
            ),
          ),
          if (submittedQuote != null &&
              submittedQuote.attachments.isNotEmpty) ...[
            const SizedBox(height: 10),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFFF8FAFC),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppColors.cardBorder),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Icon(
                        Icons.attach_file_rounded,
                        size: 14,
                        color: AppColors.primary,
                      ),
                      const SizedBox(width: 5),
                      Text(
                        'Received Quotation Documents (${submittedQuote.attachments.length})',
                        style: const TextStyle(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w800,
                          color: AppColors.navy,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  ...submittedQuote.attachments.map((att) {
                    final sizeLabel = att.sizeBytes >= 1024 * 1024
                        ? '${(att.sizeBytes / (1024 * 1024)).toStringAsFixed(1)} MB'
                        : '${(att.sizeBytes / 1024).round()} KB';
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 6),
                      child: InkWell(
                        borderRadius: BorderRadius.circular(8),
                        onTap: () {
                          ModernDocumentViewerModal.show(
                            context,
                            title: att.name,
                            documentType: 'Quotation Document (PDF)',
                            subtitle:
                                'Submitted with Quote v${submittedQuote.version} · ${inv.contractorName}',
                            authorOrIssuer: inv.contractorName,
                            date: DateFormatter.formatDate(
                              submittedQuote.submittedAt,
                            ),
                            fileSize: sizeLabel,
                            isVerified: true,
                          );
                        },
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 7,
                          ),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: AppColors.cardBorder),
                          ),
                          child: Row(
                            children: [
                              const Icon(
                                Icons.picture_as_pdf_rounded,
                                size: 15,
                                color: AppColors.primary,
                              ),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  att.name,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w600,
                                    color: AppColors.navy,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 6),
                              Text(
                                sizeLabel,
                                style: const TextStyle(
                                  fontSize: 10.5,
                                  color: AppColors.textMuted,
                                ),
                              ),
                              const SizedBox(width: 6),
                              const Text(
                                'View',
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.primary,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    );
                  }),
                ],
              ),
            ),
          ],

          // Prototype Sync Preview Controls (simulate contractor actions cleanly)
          if (isPending || isAcceptedWaitingQuote) ...[
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFFF1F5F9),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0xFFCBD5E1)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const Text(
                    'CONTRACTOR PORTAL SYNC PREVIEW',
                    style: TextStyle(
                      fontSize: 9.5,
                      fontWeight: FontWeight.w800,
                      color: AppColors.textMuted,
                      letterSpacing: 0.4,
                    ),
                  ),
                  const SizedBox(height: 6),
                  if (isPending)
                    OutlinedButton.icon(
                      style: OutlinedButton.styleFrom(
                        backgroundColor: Colors.white,
                        foregroundColor: AppColors.navy,
                        side: const BorderSide(color: AppColors.primary),
                        padding: const EdgeInsets.symmetric(vertical: 8),
                      ),
                      onPressed: () {
                        appState.recordContractorInviteAccepted(inv.id);
                      },
                      icon: const Icon(
                        Icons.sync_rounded,
                        size: 16,
                        color: AppColors.primary,
                      ),
                      label: const Text(
                        'Preview: Contractor Accepts Request',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                  if (isAcceptedWaitingQuote)
                    OutlinedButton.icon(
                      style: OutlinedButton.styleFrom(
                        backgroundColor: Colors.white,
                        foregroundColor: AppColors.navy,
                        side: const BorderSide(color: AppColors.success),
                        padding: const EdgeInsets.symmetric(vertical: 8),
                      ),
                      onPressed: () {
                        appState.recordContractorQuotationSubmitted(
                          project.id,
                          inv.contractorId,
                          totalAmountLkr: project.ownerBudgetLkr > 0
                              ? project.ownerBudgetLkr
                              : 18750000,
                        );
                      },
                      icon: const Icon(
                        Icons.receipt_long_outlined,
                        size: 16,
                        color: AppColors.success,
                      ),
                      label: const Text(
                        'Preview: Contractor Sends Quotation',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildStepRow({
    required String step,
    required String title,
    required String subtitle,
    required bool isDone,
    required bool isActive,
    bool isError = false,
  }) {
    final Color circleColor = isError
        ? AppColors.error
        : isDone
        ? AppColors.success
        : isActive
        ? AppColors.primary
        : const Color(0xFFCBD5E1);

    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          width: 22,
          height: 22,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: circleColor,
            shape: BoxShape.circle,
          ),
          child: isDone
              ? const Icon(Icons.check, size: 13, color: Colors.white)
              : Text(
                  step,
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w800,
                    color: (isActive || isError)
                        ? Colors.white
                        : AppColors.navy,
                  ),
                ),
        ),
        const SizedBox(width: 10),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: const TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w700,
                  color: AppColors.navy,
                ),
              ),
              Text(
                subtitle,
                style: const TextStyle(
                  fontSize: 11.5,
                  color: AppColors.textSecondary,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildInvitationTile(
    BuildContext context,
    TenderInvitation inv,
    AppState appState, {
    Quotation? matchingQuote,
  }) {
    Color statusColor;
    String statusText;

    final remainingDays =
        inv.expiresAt.difference(appState.virtualClock).inDays;
    final windowHours =
        inv.expiresAt.difference(inv.sentAt).inDays.clamp(1, 30);

    switch (inv.status) {
      case InvitationStatus.accepted:
        if (matchingQuote != null) {
          statusColor = AppColors.success;
          statusText = 'Quotation Received (v${matchingQuote.version})';
        } else {
          statusColor = AppColors.blue;
          statusText = 'Accepted · Waiting for Quotation';
        }
        break;
      case InvitationStatus.pendingResponse:
        statusColor = AppColors.warning;
        statusText = remainingDays > 0
            ? 'Pending (${remainingDays}d left)'
            : 'Pending';
        break;
      case InvitationStatus.declined:
        statusColor = AppColors.error;
        statusText = 'Declined';
        break;
      case InvitationStatus.expired:
        statusColor = AppColors.textMuted;
        statusText = 'Expired ($windowHours-day window elapsed)';
        break;
      case InvitationStatus.cancelled:
        statusColor = AppColors.textMuted;
        statusText = 'Cancelled by Owner';
        break;
      default:
        statusColor = AppColors.blue;
        statusText = 'Dispatched';
    }

    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.cardBorder, width: 1.2),
        boxShadow: const [
          BoxShadow(
            color: Color(0x06000000),
            blurRadius: 8,
            offset: Offset(0, 2),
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
                  inv.contractorName,
                  style: const TextStyle(
                    fontSize: 15.5,
                    fontWeight: FontWeight.w800,
                    color: AppColors.navy,
                  ),
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: statusColor.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  statusText,
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: statusColor,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            '${inv.contractorLocation} · Dispatched ${DateFormatter.formatDate(inv.sentAt)}',
            style: const TextStyle(
              fontSize: 12,
              color: AppColors.textSecondary,
            ),
          ),
          if (inv.status == InvitationStatus.pendingResponse) ...[
            const SizedBox(height: 8),
            Align(
              alignment: Alignment.centerRight,
              child: TextButton(
                onPressed: () => _showCancelDialog(context, inv, appState),
                style: TextButton.styleFrom(
                  padding: EdgeInsets.zero,
                  minimumSize: const Size(60, 24),
                ),
                child: const Text(
                  'Cancel Invitation',
                  style: TextStyle(
                    fontSize: 12,
                    color: AppColors.error,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  void _showCancelDialog(
    BuildContext context,
    TenderInvitation inv,
    AppState appState,
  ) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Cancel Invitation?'),
        content: Text(
          'Are you sure you want to withdraw the invitation sent to ${inv.contractorName}?',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Keep'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: AppColors.error),
            onPressed: () {
              appState.cancelTenderInvitation(
                inv.id,
                'Cancelled by Project Owner',
              );
              Navigator.pop(ctx);
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Tender invitation cancelled.')),
              );
            },
            child: const Text('Yes, Cancel'),
          ),
        ],
      ),
    );
  }

  void _showAddendumDialog(BuildContext context, AppState appState) {
    final noteController = TextEditingController();
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Issue Tender Addendum'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Addendum will advance the project scope version and notify all invited contractors.',
              style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: noteController,
              decoration: const InputDecoration(
                labelText: 'Addendum Description *',
                hintText: 'e.g. Added detail to structural foundation footing',
              ),
              maxLines: 2,
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              if (noteController.text.trim().isEmpty) return;
              appState.issueTenderAddendum(
                projectId,
                noteController.text.trim(),
              );
              Navigator.pop(ctx);
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Addendum published. Scope version advanced.'),
                ),
              );
            },
            child: const Text('Publish Addendum'),
          ),
        ],
      ),
    );
  }
}
