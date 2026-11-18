import 'package:flutter/material.dart';

import '../core/execution_ai_service.dart';
import '../core/theme.dart';
import '../data/models.dart';

const Color _kAiAccent = Color(0xFF4F46E5);
const Color _kAiSurface = Color(0xFFEEF2FF);
const Color _kAiBorder = Color(0xFFC7D2FE);

/// Trilingual Chat Read Language Selector for ProjectMessagesScreen
class AiChatLanguageFilterBar extends StatelessWidget {
  final String selectedLang;
  final ValueChanged<String> onSelected;

  const AiChatLanguageFilterBar({
    super.key,
    required this.selectedLang,
    required this.onSelected,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
      decoration: const BoxDecoration(
        color: _kAiSurface,
        border: Border(bottom: BorderSide(color: _kAiBorder, width: 1)),
      ),
      child: Wrap(
        spacing: 6,
        runSpacing: 6,
        crossAxisAlignment: WrapCrossAlignment.center,
        children: [
          const Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.translate_rounded, size: 14, color: _kAiAccent),
              SizedBox(width: 5),
              Text(
                'AI Read Bridge:',
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  color: Color(0xFF312E81),
                ),
              ),
            ],
          ),
          ...ExecutionAiService.chatLanguages.map((lang) {
            final isSelected = selectedLang == lang;
            return InkWell(
              borderRadius: BorderRadius.circular(20),
              onTap: () => onSelected(lang),
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                decoration: BoxDecoration(
                  color: isSelected ? _kAiAccent : Colors.white,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(
                    color: isSelected ? _kAiAccent : _kAiBorder,
                  ),
                ),
                child: Text(
                  lang,
                  style: TextStyle(
                    fontSize: 10.5,
                    fontWeight: FontWeight.w700,
                    color: isSelected ? Colors.white : const Color(0xFF312E81),
                  ),
                ),
              ),
            );
          }),
        ],
      ),
    );
  }
}

/// Compact Voice + AI Formalize helper strip above Project Chat input
class AiChatComposeTools extends StatelessWidget {
  final VoidCallback onOpenVoiceSheet;
  final VoidCallback onPolishDraft;

  const AiChatComposeTools({
    super.key,
    required this.onOpenVoiceSheet,
    required this.onPolishDraft,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Wrap(
        spacing: 8,
        runSpacing: 6,
        children: [
          InkWell(
            onTap: onOpenVoiceSheet,
            borderRadius: BorderRadius.circular(20),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
              decoration: BoxDecoration(
                color: _kAiSurface,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: _kAiBorder),
              ),
              child: const Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.mic_none_rounded, size: 13, color: _kAiAccent),
                  SizedBox(width: 4),
                  Text(
                    'Voice Note (EN / தமிழ் / සිංහල)',
                    style: TextStyle(
                      fontSize: 10.5,
                      fontWeight: FontWeight.w700,
                      color: _kAiAccent,
                    ),
                  ),
                ],
              ),
            ),
          ),
          InkWell(
            onTap: onPolishDraft,
            borderRadius: BorderRadius.circular(20),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: _kAiBorder),
              ),
              child: const Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.auto_awesome_rounded, size: 12, color: _kAiAccent),
                  SizedBox(width: 4),
                  Text(
                    'Translate & Formalize EN',
                    style: TextStyle(
                      fontSize: 10.5,
                      fontWeight: FontWeight.w700,
                      color: _kAiAccent,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// Interactive Voice Dictation Sheet for Owner Chat
Future<void> showOwnerChatVoiceSheet({
  required BuildContext context,
  required ValueChanged<String> onApplyText,
}) async {
  String selectedLang = 'தமிழ்';
  final controller = TextEditingController();

  try {
    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(22)),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => Padding(
          padding: EdgeInsets.only(
            left: 18,
            right: 18,
            top: 18,
            bottom: MediaQuery.of(ctx).viewInsets.bottom + 20,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  const Icon(Icons.auto_awesome_rounded, size: 18, color: _kAiAccent),
                  const SizedBox(width: 8),
                  const Expanded(
                    child: Text(
                      'Voice Message Translator',
                      style: TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w800,
                        color: AppColors.navy,
                      ),
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close, size: 18),
                    onPressed: () => Navigator.pop(ctx),
                  ),
                ],
              ),
              const Text(
                'Speak or type in Tamil, Sinhala, or English — AI formats a clear message for your contractor.',
                style: TextStyle(fontSize: 12, color: AppColors.textSecondary),
              ),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: ['தமிழ்', 'සිංහල', 'EN'].map((lang) {
                  final active = selectedLang == lang;
                  return ChoiceChip(
                    label: Text(lang),
                    selected: active,
                    selectedColor: _kAiAccent,
                    labelStyle: TextStyle(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w700,
                      color: active ? Colors.white : AppColors.navy,
                    ),
                    onSelected: (_) => setModalState(() => selectedLang = lang),
                  );
                }).toList(),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: controller,
                maxLines: 3,
                style: const TextStyle(fontSize: 13),
                decoration: InputDecoration(
                  hintText: selectedLang == 'தமிழ்'
                      ? 'தமிழ் குரல் / செய்தி இங்கே...'
                      : selectedLang == 'සිංහල'
                          ? 'සිංහල පණිවිඩය මෙතැනට...'
                          : 'Speak or type your contractor update question...',
                  filled: true,
                  fillColor: const Color(0xFFF8FAFC),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: _kAiBorder),
                  ),
                ),
              ),
              const SizedBox(height: 14),
              ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                  backgroundColor: _kAiAccent,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 12),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
                onPressed: () {
                  final result = ExecutionAiService.polishDraftForContractor(
                    controller.text,
                    selectedLang,
                  );
                  onApplyText(result);
                  Navigator.pop(ctx);
                },
                icon: const Icon(Icons.auto_awesome_rounded, size: 16),
                label: const Text(
                  'Insert Formalized English Draft',
                  style: TextStyle(fontWeight: FontWeight.w700),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  } finally {
    controller.dispose();
  }
}

/// AI Visual Milestone Photo Readiness Card (Owner Milestone Detail Screen)
/// Strictly uses existing Milestone Task inspection flow — NO separate Snag functions.
class AiVisualMilestoneCard extends StatelessWidget {
  final Milestone milestone;
  final int photoCount;
  final int approvedTasksCount;
  final int totalTasksCount;

  const AiVisualMilestoneCard({
    super.key,
    required this.milestone,
    required this.photoCount,
    this.approvedTasksCount = 0,
    this.totalTasksCount = 0,
  });

  @override
  Widget build(BuildContext context) {
    final result = ExecutionAiService.inspectMilestoneEvidence(
      milestone: milestone,
      photoCount: photoCount,
      approvedTasksCount: approvedTasksCount,
      totalTasksCount: totalTasksCount,
    );

    final Color scoreBg = result.isAligned
        ? const Color(0xFFDCFCE7)
        : const Color(0xFFFEF3C7);
    final Color scoreFg = result.isAligned
        ? const Color(0xFF166534)
        : const Color(0xFF92400E);

    return Container(
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [_kAiSurface, Colors.white],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: _kAiBorder, width: 1.2),
      ),
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Wrap(
            spacing: 8,
            runSpacing: 6,
            alignment: WrapAlignment.spaceBetween,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: _kAiAccent,
                  borderRadius: BorderRadius.circular(20),
                ),
                child: const Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.auto_awesome_rounded, size: 11, color: Colors.white),
                    SizedBox(width: 4),
                    Text(
                      'AI Visual Pre-Check',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 10.5,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: scoreBg,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  '${result.readinessScore}% Readiness · ${result.stageMatchLabel}',
                  style: TextStyle(
                    color: scoreFg,
                    fontSize: 10.5,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          ...result.checks.map(
            (chk) => Padding(
              padding: const EdgeInsets.only(bottom: 7),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Icon(
                    chk.isPass
                        ? Icons.check_circle_rounded
                        : Icons.visibility_outlined,
                    size: 15,
                    color: chk.isPass
                        ? const Color(0xFF16A34A)
                        : const Color(0xFFD97706),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          chk.label,
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: AppColors.navy,
                          ),
                        ),
                        Text(
                          chk.detail,
                          style: const TextStyle(
                            fontSize: 11,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
          const Divider(height: 14, color: _kAiBorder),
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Icon(Icons.info_outline, size: 13, color: _kAiAccent),
              const SizedBox(width: 6),
              Expanded(
                child: Text(
                  result.disclaimer,
                  style: const TextStyle(
                    fontSize: 10.5,
                    color: Color(0xFF3730A3),
                    fontStyle: FontStyle.italic,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
