import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../../core/formatting.dart';
import '../../../core/theme.dart';
import '../../../data/models.dart';
import '../../../shared/execution_ai_widgets.dart';
import '../../../shared/widgets.dart';
import '../../../state/app_state.dart';

class MilestoneClarificationMessage {
  final String sender;
  final String text;
  final DateTime time;
  final bool isOwner;

  const MilestoneClarificationMessage({
    required this.sender,
    required this.text,
    required this.time,
    required this.isOwner,
  });
}

class MilestoneDetailScreen extends StatefulWidget {
  final String projectId;
  final String milestoneId;

  const MilestoneDetailScreen({
    super.key,
    required this.projectId,
    required this.milestoneId,
  });

  @override
  State<MilestoneDetailScreen> createState() => _MilestoneDetailScreenState();
}

class _MilestoneDetailScreenState extends State<MilestoneDetailScreen> {
  final TextEditingController _chatController = TextEditingController();
  final TextEditingController _taskChatController = TextEditingController();
  late List<MilestoneClarificationMessage> _clarificationMessages;
  String? _openTaskChatId;

  @override
  void initState() {
    super.initState();
    _clarificationMessages = [
      MilestoneClarificationMessage(
        sender: 'Contractor Lead Engineer',
        text:
            'Stage execution completed as per structural specifications. Site photographs, slump test certificates, and rebar inspection logs have been attached for owner certification.',
        time: DateTime.now().subtract(const Duration(days: 1, hours: 3)),
        isOwner: false,
      ),
      MilestoneClarificationMessage(
        sender: 'You (Project Owner)',
        text:
            'Reviewing the concrete batch test reports. Has the site engineer verified the cube test results after 7 days curing?',
        time: DateTime.now().subtract(const Duration(hours: 18)),
        isOwner: true,
      ),
      MilestoneClarificationMessage(
        sender: 'Contractor Lead Engineer',
        text:
            'Yes, 7-day cube strength achieved 22.4 N/mm² (exceeding minimum requirement). Full signed lab report is included in Technical Reports below.',
        time: DateTime.now().subtract(const Duration(hours: 5)),
        isOwner: false,
      ),
    ];
  }

  @override
  void dispose() {
    _chatController.dispose();
    _taskChatController.dispose();
    super.dispose();
  }

  void _sendClarificationMessage() {
    final text = _chatController.text.trim();
    if (text.isEmpty) return;
    setState(() {
      _clarificationMessages.add(
        MilestoneClarificationMessage(
          sender: 'You (Project Owner)',
          text: text,
          time: DateTime.now(),
          isOwner: true,
        ),
      );
    });
    _chatController.clear();
  }

  void _openTaskIssueModal(
    BuildContext context,
    MilestoneTask task,
    AppState appState,
  ) {
    final issueTitleCtrl = TextEditingController(
      text: 'Task Inspection Issue: ${task.title}',
    );
    final issueDescCtrl = TextEditingController();

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => Padding(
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
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Expanded(
                    child: Text(
                      'Flag Task Quality Issue',
                      style: TextStyle(
                        fontSize: 17,
                        fontWeight: FontWeight.w800,
                        color: AppColors.navy,
                      ),
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close, color: AppColors.textMuted),
                    onPressed: () => Navigator.pop(ctx),
                  ),
                ],
              ),
              Text(
                'Task: ${task.title}',
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                  color: AppColors.primary,
                ),
              ),
              const SizedBox(height: 6),
              const Text(
                'Contractor PM will see this alert on the task card and can dispatch a rectification sub-task to the Site Supervisor.',
                style: TextStyle(fontSize: 12, color: AppColors.textSecondary),
              ),
              const SizedBox(height: 14),
              TextField(
                controller: issueTitleCtrl,
                decoration: InputDecoration(
                  labelText: 'Issue Title *',
                  filled: true,
                  fillColor: const Color(0xFFF8FAFC),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: AppColors.cardBorder),
                  ),
                ),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: issueDescCtrl,
                maxLines: 3,
                decoration: InputDecoration(
                  labelText: 'Defect / Rectification Note *',
                  hintText:
                      'Describe what needs to be rectified based on the site photos...',
                  filled: true,
                  fillColor: const Color(0xFFF8FAFC),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: AppColors.cardBorder),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              BuildZyncButton(
                onPressed: () {
                  final title = issueTitleCtrl.text.trim();
                  final note = issueDescCtrl.text.trim();
                  if (title.isEmpty || note.isEmpty) {
                    ScaffoldMessenger.of(ctx).showSnackBar(
                      const SnackBar(
                        content: Text('Please enter an issue title and note.'),
                      ),
                    );
                    return;
                  }
                  appState.flagMilestoneTaskIssue(
                    taskId: task.id,
                    issueTitle: title,
                    issueNote: note,
                  );
                  Navigator.pop(ctx);
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text(
                        'Issue flagged to Contractor PM for task rectification.',
                      ),
                      backgroundColor: Color(0xFFD97706),
                    ),
                  );
                },
                icon: Icons.report_problem_rounded,
                text: 'Send Issue to Contractor PM',
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final project = appState.getProjectById(widget.projectId);
    final isChatUnlocked = project != null && project.isConfirmed;
    final ms = appState.milestones.firstWhere(
      (m) => m.id == widget.milestoneId,
      orElse: () => appState.milestones.first,
    );
    final tasks = appState.tasksForMilestone(ms.id);
    final publishedCompletedTasks = tasks
        .where(
          (t) => t.status == WorkTaskStatus.completed && t.publishedToOwner,
        )
        .toList();
    final acceptedTaskCount = publishedCompletedTasks
        .where((t) => t.ownerAccepted)
        .length;
    final allTasksAccepted = appState.areAllMilestoneTasksAccepted(ms.id);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.navy,
        elevation: 0,
        title: Text(
          ms.title,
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
              // Status Header Card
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
                            'Milestone Stage: ${ms.phaseName}',
                            style: const TextStyle(
                              color: AppColors.textSecondary,
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        const SizedBox(width: 8),
                        _buildStatusBadge(ms.status),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Text(
                      ms.title,
                      style: const TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w800,
                        color: AppColors.navy,
                      ),
                    ),
                    const SizedBox(height: 10),
                    if (ms.reportedDate != null)
                      Row(
                        children: [
                          const Icon(
                            Icons.calendar_today_outlined,
                            size: 13,
                            color: AppColors.textMuted,
                          ),
                          const SizedBox(width: 6),
                          Text(
                            'Reported: ${DateFormatter.formatDate(ms.reportedDate!)}',
                            style: const TextStyle(
                              fontSize: 12,
                              color: AppColors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    if (ms.acceptedDate != null) ...[
                      const SizedBox(height: 4),
                      Row(
                        children: [
                          const Icon(
                            Icons.check_circle_outline,
                            size: 13,
                            color: AppColors.success,
                          ),
                          const SizedBox(width: 6),
                          Text(
                            'Accepted: ${DateFormatter.formatDate(ms.acceptedDate!)}',
                            style: const TextStyle(
                              fontSize: 12,
                              color: AppColors.success,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Tasks & Per-Task Site Photo Evidence (Contractor WBS Flow)
              if (tasks.isNotEmpty) ...[
                _buildTasksSectionHeader(
                  acceptedTaskCount: acceptedTaskCount,
                  publishedCount: publishedCompletedTasks.length,
                  totalCount: tasks.length,
                ),
                const SizedBox(height: 12),
                ...tasks.map(
                  (task) => _buildTaskCard(
                    context,
                    task,
                    appState,
                    isChatUnlocked: isChatUnlocked,
                  ),
                ),
                const SizedBox(height: 4),
              ] else ...[
              // Dated Photo Gallery Card with Tap-to-Zoom (Fallback if milestone has no child tasks)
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
                        const Expanded(
                          child: Text(
                            'Dated Site Photographs',
                            style: TextStyle(
                              fontSize: 16,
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
                          child: const Row(
                            children: [
                              Icon(Icons.zoom_in, size: 12, color: AppColors.primary),
                              SizedBox(width: 4),
                              Text(
                                'Tap to Inspect',
                                style: TextStyle(
                                  fontSize: 10,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.primary,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Evidence submitted with contractor stage progress report. Tap any photo to zoom in.',
                      style: TextStyle(
                        color: AppColors.textSecondary,
                        fontSize: 12,
                      ),
                    ),
                    const SizedBox(height: 14),
                    GridView.builder(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      itemCount: ms.photoUrls.length,
                      gridDelegate:
                          const SliverGridDelegateWithFixedCrossAxisCount(
                            crossAxisCount: 2,
                            crossAxisSpacing: 10,
                            mainAxisSpacing: 10,
                            childAspectRatio: 1.3,
                          ),
                      itemBuilder: (context, idx) {
                        return InkWell(
                          onTap: () {
                            ModernPhotoViewerModal.show(
                              context,
                              imagePath: ms.photoUrls[idx],
                              title: '${ms.title} · Capture #${idx + 1}',
                              subtitle: 'High resolution site progress inspection',
                              date: ms.reportedDate != null
                                  ? DateFormatter.formatDate(ms.reportedDate!)
                                  : null,
                            );
                          },
                          borderRadius: BorderRadius.circular(12),
                          child: ClipRRect(
                            borderRadius: BorderRadius.circular(12),
                            child: Stack(
                              fit: StackFit.expand,
                              children: [
                                Image.asset(
                                  ms.photoUrls[idx],
                                  fit: BoxFit.cover,
                                  errorBuilder: (context, error, stackTrace) =>
                                      Container(
                                        color: const Color(0xFFF1F5F9),
                                        child: const Icon(
                                          Icons.image_not_supported_outlined,
                                          color: AppColors.textMuted,
                                        ),
                                      ),
                                ),
                                Positioned(
                                  bottom: 6,
                                  left: 6,
                                  child: Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 6,
                                      vertical: 2,
                                    ),
                                    decoration: BoxDecoration(
                                      color: Colors.black.withValues(alpha: 0.6),
                                      borderRadius: BorderRadius.circular(4),
                                    ),
                                    child: Text(
                                      'Site #${idx + 1} 🔍',
                                      style: const TextStyle(
                                        color: Colors.white,
                                        fontSize: 10,
                                        fontWeight: FontWeight.w600,
                                      ),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              ],

              AiVisualMilestoneCard(
                milestone: ms,
                photoCount: tasks.isNotEmpty
                    ? publishedCompletedTasks.fold<int>(
                        0,
                        (sum, t) => sum + t.verificationPhotos.length,
                      )
                    : ms.photoUrls.length,
                approvedTasksCount: acceptedTaskCount,
                totalTasksCount: tasks.length,
              ),
              const SizedBox(height: 16),

              // Technical Reports Card
              if (ms.technicalReports.isNotEmpty) ...[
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
                        'Technical QA Reports & Tests',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          color: AppColors.navy,
                        ),
                      ),
                      const SizedBox(height: 12),
                      ...ms.technicalReports.map(
                        (r) => Container(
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
                                title: '${r.replaceAll(' ', '-')}.pdf',
                                documentType: 'Technical Quality Audit',
                                subtitle: 'Certified laboratory and site test result record.',
                              );
                            },
                            borderRadius: BorderRadius.circular(10),
                            child: Padding(
                              padding: const EdgeInsets.all(10),
                              child: Row(
                                children: [
                                  const Icon(
                                    Icons.verified,
                                    color: AppColors.success,
                                    size: 18,
                                  ),
                                  const SizedBox(width: 10),
                                  Expanded(
                                    child: Text(
                                      r,
                                      style: const TextStyle(
                                        fontSize: 12,
                                        fontWeight: FontWeight.w600,
                                        color: AppColors.navy,
                                      ),
                                    ),
                                  ),
                                  const Icon(
                                    Icons.visibility_outlined,
                                    size: 16,
                                    color: AppColors.primary,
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
              ],

              // Inline Milestone Clarification & Site Discussion Chat Card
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
                        const Expanded(
                          child: Text(
                            'Milestone Clarification Chat',
                            style: TextStyle(
                              fontSize: 15.5,
                              fontWeight: FontWeight.w800,
                              color: AppColors.navy,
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
                            color: const Color(0xFFEFF6FF),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: const Text(
                            'Live Channel',
                            style: TextStyle(
                              color: Color(0xFF2563EB),
                              fontSize: 10,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Ask questions or resolve issues directly with the contractor before certifying work completion.',
                      style: TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Chat Messages Stream
                    ..._clarificationMessages.map((msg) {
                      return Align(
                        alignment: msg.isOwner
                            ? Alignment.centerRight
                            : Alignment.centerLeft,
                        child: Container(
                          margin: const EdgeInsets.only(bottom: 8),
                          constraints: const BoxConstraints(maxWidth: 290),
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: msg.isOwner
                                ? AppColors.primary.withValues(alpha: 0.1)
                                : const Color(0xFFF1F5F9),
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(
                              color: msg.isOwner
                                  ? AppColors.primary.withValues(alpha: 0.3)
                                  : AppColors.cardBorder,
                            ),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                msg.sender,
                                style: TextStyle(
                                  fontSize: 10.5,
                                  fontWeight: FontWeight.w700,
                                  color: msg.isOwner
                                      ? AppColors.primary
                                      : AppColors.navy,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                msg.text,
                                style: const TextStyle(
                                  fontSize: 12.5,
                                  height: 1.35,
                                  color: AppColors.navy,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Align(
                                alignment: Alignment.bottomRight,
                                child: Text(
                                  DateFormatter.formatDate(msg.time),
                                  style: const TextStyle(
                                    fontSize: 9.5,
                                    color: AppColors.textMuted,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      );
                    }),

                    const SizedBox(height: 8),

                    // Chat Input Row (only enabled once project is confirmed)
                    if (isChatUnlocked)
                      Row(
                        children: [
                          Expanded(
                            child: TextField(
                              controller: _chatController,
                              style: const TextStyle(fontSize: 13),
                              decoration: InputDecoration(
                                hintText:
                                    'Type clarification or query for contractor...',
                                filled: true,
                                fillColor: const Color(0xFFF8FAFC),
                                contentPadding: const EdgeInsets.symmetric(
                                  horizontal: 14,
                                  vertical: 10,
                                ),
                                border: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(12),
                                  borderSide: const BorderSide(
                                    color: AppColors.cardBorder,
                                  ),
                                ),
                                enabledBorder: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(12),
                                  borderSide: const BorderSide(
                                    color: AppColors.cardBorder,
                                  ),
                                ),
                              ),
                              onSubmitted: (_) => _sendClarificationMessage(),
                            ),
                          ),
                          const SizedBox(width: 8),
                          IconButton.filled(
                            style: IconButton.styleFrom(
                              backgroundColor: AppColors.primary,
                            ),
                            onPressed: _sendClarificationMessage,
                            icon: const Icon(Icons.send_rounded, size: 18),
                          ),
                        ],
                      )
                    else
                      Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: const Color(0xFFFFFBEB),
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: const Color(0xFFFDE68A)),
                        ),
                        child: const Row(
                          children: [
                            Icon(
                              Icons.lock_outline_rounded,
                              size: 16,
                              color: Color(0xFFD97706),
                            ),
                            SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                'Direct chat unlocks after the project is confirmed.',
                                style: TextStyle(
                                  fontSize: 11.5,
                                  fontWeight: FontWeight.w600,
                                  color: Color(0xFF92400E),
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

              // Milestone Quality Acceptance CTAs (unlocked only after ALL milestone tasks are accepted)
              if (ms.status == MilestoneStatus.reported) ...[
                if (!allTasksAccepted) ...[
                  Container(
                    margin: const EdgeInsets.only(bottom: 12),
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: const Color(0xFFFFFBEB),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(
                        color: const Color(0xFFFDE68A),
                        width: 1.2,
                      ),
                    ),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Icon(
                          Icons.lock_clock_outlined,
                          size: 18,
                          color: Color(0xFFD97706),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            'Milestone Sign-Off Locked ($acceptedTaskCount/${tasks.length} Tasks Accepted)\nAll tasks in this milestone must be completed, approved by the Contractor PM, and accepted by you after inspecting their site photos before signing off the milestone.',
                            style: const TextStyle(
                              fontSize: 11.5,
                              fontWeight: FontWeight.w600,
                              color: Color(0xFF92400E),
                              height: 1.35,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
                BuildZyncButton(
                  onPressed: allTasksAccepted
                      ? () {
                          final ok = appState.acceptMilestoneQuality(ms.id);
                          if (!ok) return;
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text(
                                'Milestone accepted and certified by Owner.',
                              ),
                              backgroundColor: AppColors.success,
                            ),
                          );
                        }
                      : null,
                  icon: Icons.verified,
                  text: allTasksAccepted
                      ? 'Accept Milestone Work & Sign Off'
                      : 'Accept All Tasks First ($acceptedTaskCount/${tasks.length})',
                ),
              ] else ...[
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFFDCFCE7),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: const Color(0xFFBBF7D0)),
                  ),
                  child: const Row(
                    children: [
                      Icon(
                        Icons.check_circle,
                        color: Color(0xFF16A34A),
                        size: 20,
                      ),
                      SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          'This milestone is formally accepted and certified by the Project Owner.',
                          style: TextStyle(
                            color: Color(0xFF166534),
                            fontWeight: FontWeight.w700,
                            fontSize: 12,
                          ),
                        ),
                      ),
                    ],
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

  Widget _buildStatusBadge(MilestoneStatus status) {
    switch (status) {
      case MilestoneStatus.accepted:
        return const StatusPill(
          label: 'Accepted',
          backgroundColor: Color(0xFFDCFCE7),
          textColor: Color(0xFF166534),
        );
      case MilestoneStatus.reported:
        return const StatusPill(
          label: 'Pending Review',
          backgroundColor: Color(0xFFEFF6FF),
          textColor: Color(0xFF1D4ED8),
        );
      default:
        return const StatusPill(
          label: 'In Progress',
          backgroundColor: Color(0xFFF1F5F9),
          textColor: AppColors.textSecondary,
        );
    }
  }

  Widget _buildTasksSectionHeader({
    required int acceptedTaskCount,
    required int publishedCount,
    required int totalCount,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Expanded(
              child: Text(
                'Milestone Tasks & Site Photos',
                style: TextStyle(
                  fontSize: 16.5,
                  fontWeight: FontWeight.w800,
                  color: AppColors.navy,
                ),
              ),
            ),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
              decoration: BoxDecoration(
                color: acceptedTaskCount == publishedCount && publishedCount > 0
                    ? const Color(0xFFDCFCE7)
                    : const Color(0xFFEFF6FF),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(
                '$acceptedTaskCount/$publishedCount Accepted · $totalCount Total',
                style: TextStyle(
                  fontSize: 10.5,
                  fontWeight: FontWeight.w700,
                  color:
                      acceptedTaskCount == publishedCount && publishedCount > 0
                      ? const Color(0xFF166534)
                      : const Color(0xFF1D4ED8),
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 4),
        const Text(
          'Site Supervisors upload photo proof on task completion. After Contractor PM approval, inspect the site images under each task and accept or flag issues.',
          style: TextStyle(
            fontSize: 11.5,
            color: AppColors.textSecondary,
            height: 1.35,
          ),
        ),
      ],
    );
  }

  Widget _buildTaskCard(
    BuildContext context,
    MilestoneTask task,
    AppState appState, {
    required bool isChatUnlocked,
  }) {
    final isPublishedCompleted =
        task.status == WorkTaskStatus.completed && task.publishedToOwner;
    final isPmGatePending =
        task.status == WorkTaskStatus.completed && !task.publishedToOwner;
    final isChatOpen = _openTaskChatId == task.id;

    // 1. Completed internally by Site Supervisor, waiting for Contractor PM Review Gate
    if (isPmGatePending) {
      return Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: const Color(0xFFFFFBEB),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: const Color(0xFFFDE68A), width: 1.2),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(
                  Icons.hourglass_top_rounded,
                  size: 16,
                  color: Color(0xFFD97706),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    task.title,
                    style: const TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w700,
                      color: AppColors.navy,
                    ),
                  ),
                ),
                const StatusPill(
                  label: 'Awaiting PM Review',
                  backgroundColor: Color(0xFFFEF3C7),
                  textColor: Color(0xFF92400E),
                ),
              ],
            ),
            const SizedBox(height: 6),
            Text(
              'Completed on site by ${task.assigneeName}. Verification photos will appear here once approved & published by the Contractor PM.',
              style: const TextStyle(
                fontSize: 11.5,
                color: Color(0xFF92400E),
                height: 1.35,
              ),
            ),
          ],
        ),
      );
    }

    // 2. Ongoing / Planned / Blocked Task (not yet completed)
    if (!isPublishedCompleted) {
      final isBlocked = task.status == WorkTaskStatus.blocked;
      return Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppColors.cardBorder, width: 1.1),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    task.title,
                    style: const TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w700,
                      color: AppColors.navy,
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                StatusPill(
                  label: isBlocked
                      ? 'Blocked'
                      : task.status == WorkTaskStatus.inProgress
                      ? 'In Progress · ${task.progressPercent}%'
                      : 'Planned',
                  backgroundColor: isBlocked
                      ? const Color(0xFFFEE2E2)
                      : const Color(0xFFF1F5F9),
                  textColor: isBlocked
                      ? const Color(0xFF991B1B)
                      : AppColors.textSecondary,
                ),
              ],
            ),
            const SizedBox(height: 6),
            Text(
              '${task.assigneeName} · Target: ${DateFormatter.formatDate(task.dueDate)}',
              style: const TextStyle(
                fontSize: 11.5,
                color: AppColors.textSecondary,
              ),
            ),
            const SizedBox(height: 8),
            ClipRRect(
              borderRadius: BorderRadius.circular(4),
              child: LinearProgressIndicator(
                value: task.progressPercent / 100.0,
                backgroundColor: const Color(0xFFF1F5F9),
                valueColor: const AlwaysStoppedAnimation<Color>(
                  AppColors.primary,
                ),
                minHeight: 6,
              ),
            ),
          ],
        ),
      );
    }

    // 3. Completed & Published to Owner -> Full Site Photo Inspection + Accept / Flag Issue
    final hasOpenIssue =
        task.ownerIssueNote != null && task.ownerIssueStatus == 'Open';
    StatusPill badge;
    if (task.ownerAccepted) {
      badge = const StatusPill(
        label: 'Accepted by Owner',
        backgroundColor: Color(0xFFDCFCE7),
        textColor: Color(0xFF166534),
      );
    } else if (hasOpenIssue) {
      badge = const StatusPill(
        label: 'Issue Raised',
        backgroundColor: Color(0xFFFEE2E2),
        textColor: Color(0xFF991B1B),
      );
    } else {
      badge = const StatusPill(
        label: 'Inspect Photos',
        backgroundColor: Color(0xFFEFF6FF),
        textColor: Color(0xFF1D4ED8),
      );
    }

    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(
          color: task.ownerAccepted
              ? const Color(0xFFBBF7D0)
              : hasOpenIssue
              ? const Color(0xFFFCA5A5)
              : AppColors.primary.withValues(alpha: 0.45),
          width: 1.3,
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
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (task.parentTaskId != null) ...[
                      Container(
                        margin: const EdgeInsets.only(bottom: 4),
                        padding: const EdgeInsets.symmetric(
                          horizontal: 6,
                          vertical: 2,
                        ),
                        decoration: BoxDecoration(
                          color: const Color(0xFFFEE2E2),
                          borderRadius: BorderRadius.circular(4),
                        ),
                        child: const Text(
                          'RECTIFICATION TASK',
                          style: TextStyle(
                            fontSize: 9.5,
                            fontWeight: FontWeight.w800,
                            color: Color(0xFF991B1B),
                          ),
                        ),
                      ),
                    ],
                    Text(
                      task.title,
                      style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w800,
                        color: AppColors.navy,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              badge,
            ],
          ),
          const SizedBox(height: 6),
          Row(
            children: [
              const Icon(
                Icons.engineering_outlined,
                size: 13,
                color: AppColors.textMuted,
              ),
              const SizedBox(width: 5),
              Expanded(
                child: Text(
                  '${task.assigneeName}${task.completedAt != null ? " · Completed ${DateFormatter.formatDate(task.completedAt!)}" : ""}',
                  style: const TextStyle(
                    fontSize: 11.5,
                    color: AppColors.textSecondary,
                  ),
                ),
              ),
            ],
          ),
          if (task.completionNote != null &&
              task.completionNote!.isNotEmpty) ...[
            const SizedBox(height: 10),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFFF8FAFC),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: AppColors.cardBorder),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'SITE COMPLETION NOTE',
                    style: TextStyle(
                      fontSize: 9.5,
                      fontWeight: FontWeight.w800,
                      color: AppColors.textMuted,
                      letterSpacing: 0.4,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    task.completionNote!,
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
          if (task.verificationPhotos.isNotEmpty) ...[
            const SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Site Verification Photos (${task.verificationPhotos.length})',
                  style: const TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                    color: AppColors.navy,
                  ),
                ),
                const Text(
                  'Tap photo to inspect',
                  style: TextStyle(
                    fontSize: 10.5,
                    fontWeight: FontWeight.w600,
                    color: AppColors.primary,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            SizedBox(
              height: 104,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                itemCount: task.verificationPhotos.length,
                separatorBuilder: (_, _) => const SizedBox(width: 10),
                itemBuilder: (context, idx) {
                  final photoPath = task.verificationPhotos[idx];
                  return InkWell(
                    onTap: () {
                      ModernPhotoViewerModal.show(
                        context,
                        imagePath: photoPath,
                        title: '${task.title} · Photo #${idx + 1}',
                        subtitle:
                            task.completionNote ?? 'Supervisor verification',
                        date: task.completedAt != null
                            ? DateFormatter.formatDate(task.completedAt!)
                            : null,
                      );
                    },
                    borderRadius: BorderRadius.circular(12),
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(12),
                      child: SizedBox(
                        width: 144,
                        height: 104,
                        child: Stack(
                          fit: StackFit.expand,
                          children: [
                            Image.asset(
                              photoPath,
                              fit: BoxFit.cover,
                              errorBuilder: (_, _, _) => Container(
                                color: const Color(0xFFF1F5F9),
                                child: const Icon(
                                  Icons.image_not_supported_outlined,
                                  color: AppColors.textMuted,
                                ),
                              ),
                            ),
                            Positioned(
                              bottom: 6,
                              left: 6,
                              child: Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 6,
                                  vertical: 2,
                                ),
                                decoration: BoxDecoration(
                                  color: Colors.black.withValues(alpha: 0.65),
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: Text(
                                  'Photo #${idx + 1} 🔍',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 10,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),
          ],
          if (task.ownerIssueNote != null) ...[
            const SizedBox(height: 10),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFFFEF2F2),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: const Color(0xFFFCA5A5)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'OWNER ISSUE REPORTED (${task.ownerIssueStatus ?? 'Open'})',
                    style: const TextStyle(
                      fontSize: 10,
                      fontWeight: FontWeight.w800,
                      color: Color(0xFF991B1B),
                    ),
                  ),
                  const SizedBox(height: 3),
                  Text(
                    task.ownerIssueNote!,
                    style: const TextStyle(
                      fontSize: 11.5,
                      color: Color(0xFF7F1D1D),
                    ),
                  ),
                ],
              ),
            ),
          ],
          const SizedBox(height: 12),
          if (!task.ownerAccepted)
            Row(
              children: [
                Expanded(
                  child: ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF16A34A),
                      foregroundColor: Colors.white,
                      elevation: 0,
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(10),
                      ),
                    ),
                    onPressed: () {
                      appState.acceptMilestoneTask(task.id);
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text('Accepted task: ${task.title}'),
                          backgroundColor: AppColors.success,
                        ),
                      );
                    },
                    icon: const Icon(Icons.check_circle_outline, size: 16),
                    label: const Text(
                      'Accept Task',
                      style: TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                OutlinedButton.icon(
                  style: OutlinedButton.styleFrom(
                    foregroundColor: const Color(0xFFD97706),
                    side: const BorderSide(color: Color(0xFFD97706)),
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 10,
                    ),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                  onPressed: () => _openTaskIssueModal(context, task, appState),
                  icon: const Icon(Icons.report_problem_outlined, size: 16),
                  label: const Text(
                    'Flag Issue',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
              ],
            )
          else
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
              decoration: BoxDecoration(
                color: const Color(0xFFF0FDF4),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: const Color(0xFFBBF7D0)),
              ),
              child: Row(
                children: [
                  const Icon(
                    Icons.verified_rounded,
                    size: 16,
                    color: Color(0xFF16A34A),
                  ),
                  const SizedBox(width: 6),
                  Expanded(
                    child: Text(
                      task.ownerAcceptedAt != null
                          ? 'Site photos verified & task accepted on ${DateFormatter.formatDate(task.ownerAcceptedAt!)}'
                          : 'Site photos verified & task accepted by Owner',
                      style: const TextStyle(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w700,
                        color: Color(0xFF166534),
                      ),
                    ),
                  ),
                ],
              ),
            ),

          // Task-level Client Clarification Thread Toggle
          const SizedBox(height: 8),
          InkWell(
            onTap: () {
              setState(() {
                _openTaskChatId = isChatOpen ? null : task.id;
              });
            },
            borderRadius: BorderRadius.circular(8),
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: 4),
              child: Row(
                children: [
                  const Icon(
                    Icons.chat_bubble_outline_rounded,
                    size: 14,
                    color: AppColors.primary,
                  ),
                  const SizedBox(width: 6),
                  Text(
                    'Task Clarification (${task.clarificationThread.length})',
                    style: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                      color: AppColors.primary,
                    ),
                  ),
                  const Spacer(),
                  Icon(
                    isChatOpen
                        ? Icons.keyboard_arrow_up_rounded
                        : Icons.keyboard_arrow_down_rounded,
                    size: 18,
                    color: AppColors.primary,
                  ),
                ],
              ),
            ),
          ),
          if (isChatOpen) ...[
            const SizedBox(height: 6),
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFFF8FAFC),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppColors.cardBorder),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (task.clarificationThread.isEmpty)
                    const Text(
                      'No task clarification notes yet.',
                      style: TextStyle(
                        fontSize: 11.5,
                        color: AppColors.textMuted,
                      ),
                    )
                  else
                    ...task.clarificationThread.map(
                      (msg) => Padding(
                        padding: const EdgeInsets.only(bottom: 6),
                        child: Text(
                          msg,
                          style: const TextStyle(
                            fontSize: 11.5,
                            color: AppColors.navy,
                            height: 1.35,
                          ),
                        ),
                      ),
                    ),
                  if (isChatUnlocked) ...[
                    const SizedBox(height: 6),
                    Row(
                      children: [
                        Expanded(
                          child: TextField(
                            controller: _taskChatController,
                            style: const TextStyle(fontSize: 12),
                            decoration: InputDecoration(
                              hintText: 'Ask about this task...',
                              isDense: true,
                              filled: true,
                              fillColor: Colors.white,
                              contentPadding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 8,
                              ),
                              border: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(10),
                                borderSide: const BorderSide(
                                  color: AppColors.cardBorder,
                                ),
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: 6),
                        IconButton.filled(
                          style: IconButton.styleFrom(
                            backgroundColor: AppColors.primary,
                            minimumSize: const Size(36, 36),
                          ),
                          onPressed: () {
                            final text = _taskChatController.text.trim();
                            if (text.isEmpty) return;
                            appState.addTaskClarificationMessage(task.id, text);
                            _taskChatController.clear();
                          },
                          icon: const Icon(Icons.send_rounded, size: 16),
                        ),
                      ],
                    ),
                  ],
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }
}
