import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../core/execution_ai_service.dart';
import '../../core/formatting.dart';
import '../../core/theme.dart';
import '../../shared/execution_ai_widgets.dart';
import '../../shared/widgets.dart';
import '../../state/app_state.dart';

class ProjectMessagesScreen extends StatefulWidget {
  final String projectId;

  const ProjectMessagesScreen({super.key, required this.projectId});

  @override
  State<ProjectMessagesScreen> createState() => _ProjectMessagesScreenState();
}

class _ProjectMessagesScreenState extends State<ProjectMessagesScreen> {
  final _messageController = TextEditingController();
  String _selectedReadLang = 'Original';

  @override
  void dispose() {
    _messageController.dispose();
    super.dispose();
  }

  void _sendMessage() {
    final text = _messageController.text.trim();
    if (text.isEmpty) return;
    context.read<AppState>().sendMessage(
      projectId: widget.projectId,
      text: text,
    );
    _messageController.clear();
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final messages = appState.messages
        .where((m) => m.projectId == widget.projectId)
        .toList();
    final project = appState.getProjectById(widget.projectId);
    final isChatUnlocked = project != null && project.isConfirmed;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.navy,
        elevation: 0,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Project Messages',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w800,
                color: Colors.white,
              ),
            ),
            Text(
              'With ${project?.awardedContractorName ?? "Summit Build Studio"}',
              style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
            ),
          ],
        ),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => context.pop(),
        ),
      ),
      body: AppBackground(
        child: Column(
          children: [
            if (!isChatUnlocked)
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 16,
                  vertical: 12,
                ),
                decoration: const BoxDecoration(
                  color: Color(0xFFFFFBEB),
                  border: Border(
                    bottom: BorderSide(color: Color(0xFFFDE68A), width: 1),
                  ),
                ),
                child: const Row(
                  children: [
                    Icon(
                      Icons.lock_outline_rounded,
                      size: 18,
                      color: Color(0xFFD97706),
                    ),
                    SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        'Chat locked until project confirmation. You can send tender requests to contractors, and chat inside the project workflow once confirmed.',
                        style: TextStyle(
                          fontSize: 11.5,
                          color: Color(0xFF92400E),
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            // Advisory Notice Banner
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
              decoration: const BoxDecoration(
                color: Color(0xFFEFF6FF),
                border: Border(
                  bottom: BorderSide(color: Color(0xFFBFDBFE), width: 1),
                ),
              ),
              child: const Row(
                children: [
                  Icon(Icons.info_outline, size: 16, color: Color(0xFF2563EB)),
                  SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'Legal notice: Chat messages never substitute for formal contractual decisions, payment claims, or variation sign-offs.',
                      style: TextStyle(
                        fontSize: 11,
                        color: Color(0xFF1E40AF),
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ),
                ],
              ),
            ),

            // Trilingual AI Read Bridge
            AiChatLanguageFilterBar(
              selectedLang: _selectedReadLang,
              onSelected: (lang) => setState(() => _selectedReadLang = lang),
            ),

            // Message thread
            Expanded(
              child: ListView.builder(
                physics: const ClampingScrollPhysics(),
                padding: const EdgeInsets.all(16),
                itemCount: messages.length,
                itemBuilder: (context, index) {
                  final msg = messages[index];
                  final isOwner = msg.sender == 'Owner';

                  return Align(
                    alignment: isOwner
                        ? Alignment.centerRight
                        : Alignment.centerLeft,
                    child: Container(
                      margin: const EdgeInsets.only(bottom: 12),
                      padding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 12,
                      ),
                      constraints: BoxConstraints(
                        maxWidth: MediaQuery.of(context).size.width * 0.78,
                      ),
                      decoration: BoxDecoration(
                        color: isOwner ? AppColors.primary : Colors.white,
                        borderRadius: BorderRadius.circular(18).copyWith(
                          bottomRight: isOwner
                              ? const Radius.circular(2)
                              : const Radius.circular(18),
                          bottomLeft: !isOwner
                              ? const Radius.circular(2)
                              : const Radius.circular(18),
                        ),
                        border: isOwner
                            ? null
                            : Border.all(
                                color: AppColors.cardBorder,
                                width: 1.2,
                              ),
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
                          if (!isOwner) ...[
                            Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Text(
                                  project?.awardedContractorName ??
                                      'Contractor',
                                  style: const TextStyle(
                                    fontWeight: FontWeight.w700,
                                    fontSize: 11,
                                    color: AppColors.primary,
                                  ),
                                ),
                                const SizedBox(width: 4),
                                const Text(
                                  '· Lead QS',
                                  style: TextStyle(
                                    fontSize: 10,
                                    color: AppColors.textMuted,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 4),
                          ],
                          Text(
                            msg.text,
                            style: TextStyle(
                              color: isOwner ? Colors.white : AppColors.navy,
                              fontSize: 13,
                              height: 1.35,
                            ),
                          ),
                          if (_selectedReadLang != 'Original') ...[
                            const SizedBox(height: 6),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 9,
                                vertical: 5,
                              ),
                              decoration: BoxDecoration(
                                color: isOwner
                                    ? Colors.white.withValues(alpha: 0.18)
                                    : const Color(0xFFEEF2FF),
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Text(
                                ExecutionAiService.translateChatMessage(
                                  msg.text,
                                  _selectedReadLang,
                                ),
                                style: TextStyle(
                                  color: isOwner
                                      ? Colors.white
                                      : const Color(0xFF3730A3),
                                  fontSize: 11.5,
                                  height: 1.3,
                                ),
                              ),
                            ),
                          ],
                          const SizedBox(height: 6),
                          Align(
                            alignment: Alignment.bottomRight,
                            child: Text(
                              DateFormatter.formatDate(msg.timestamp),
                              style: TextStyle(
                                color: isOwner
                                    ? Colors.white.withValues(alpha: 0.75)
                                    : AppColors.textMuted,
                                fontSize: 10,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),

            // Input field
            if (isChatUnlocked)
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 16,
                  vertical: 10,
                ),
                decoration: const BoxDecoration(
                  color: Colors.white,
                  border: Border(
                    top: BorderSide(color: AppColors.cardBorder, width: 1.2),
                  ),
                ),
                child: SafeArea(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      AiChatComposeTools(
                        onOpenVoiceSheet: () => showOwnerChatVoiceSheet(
                          context: context,
                          onApplyText: (text) {
                            _messageController.text = text;
                            _messageController.selection =
                                TextSelection.fromPosition(
                                  TextPosition(offset: text.length),
                                );
                          },
                        ),
                        onPolishDraft: () {
                          final polished =
                              ExecutionAiService.polishDraftForContractor(
                                _messageController.text,
                                'EN',
                              );
                          _messageController.text = polished;
                          _messageController.selection =
                              TextSelection.fromPosition(
                                TextPosition(offset: polished.length),
                              );
                        },
                      ),
                      Row(
                        children: [
                          Expanded(
                            child: TextField(
                              controller: _messageController,
                              style: const TextStyle(fontSize: 13),
                              decoration: InputDecoration(
                                hintText: 'Type a message to contractor...',
                                hintStyle: const TextStyle(
                                  fontSize: 13,
                                  color: AppColors.textMuted,
                                ),
                                filled: true,
                                fillColor: const Color(0xFFF8FAFC),
                                contentPadding: const EdgeInsets.symmetric(
                                  horizontal: 16,
                                  vertical: 10,
                                ),
                                border: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(20),
                                  borderSide: const BorderSide(
                                    color: AppColors.cardBorder,
                                  ),
                                ),
                                enabledBorder: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(20),
                                  borderSide: const BorderSide(
                                    color: AppColors.cardBorder,
                                  ),
                                ),
                                focusedBorder: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(20),
                                  borderSide: const BorderSide(
                                    color: AppColors.primary,
                                  ),
                                ),
                              ),
                              onSubmitted: (_) => _sendMessage(),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Container(
                            decoration: BoxDecoration(
                              color: AppColors.primary,
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: IconButton(
                              icon: const Icon(
                                Icons.send,
                                color: Colors.white,
                                size: 18,
                              ),
                              onPressed: _sendMessage,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              )
            else
              Container(
                width: double.infinity,
                padding: const EdgeInsets.symmetric(
                  horizontal: 16,
                  vertical: 14,
                ),
                decoration: const BoxDecoration(
                  color: Colors.white,
                  border: Border(
                    top: BorderSide(color: AppColors.cardBorder, width: 1.2),
                  ),
                ),
                child: const SafeArea(
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(
                        Icons.lock_outline_rounded,
                        size: 16,
                        color: AppColors.textMuted,
                      ),
                      SizedBox(width: 8),
                      Flexible(
                        child: Text(
                          'Direct chat is only available after the project is confirmed.',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
