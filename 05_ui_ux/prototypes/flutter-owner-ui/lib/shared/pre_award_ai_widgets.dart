import 'dart:async';

import 'package:flutter/material.dart';

import '../core/formatting.dart';
import '../core/pre_award_ai_service.dart';
import '../core/theme.dart';
import '../data/models.dart';

const Color _kAiAccent = Color(0xFF4F46E5);
const Color _kAiSurface = Color(0xFFEEF2FF);
const Color _kAiBorder = Color(0xFFC7D2FE);

class AiCoPilotBadge extends StatelessWidget {
  final String label;
  final bool compact;

  const AiCoPilotBadge({
    super.key,
    this.label = 'AI Co-Pilot',
    this.compact = false,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: compact ? 7 : 9,
        vertical: compact ? 2.5 : 4,
      ),
      decoration: BoxDecoration(
        color: _kAiSurface,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: _kAiBorder),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            Icons.auto_awesome_rounded,
            size: compact ? 11 : 13,
            color: _kAiAccent,
          ),
          const SizedBox(width: 4),
          Text(
            label,
            style: TextStyle(
              fontSize: compact ? 10 : 11,
              fontWeight: FontWeight.w700,
              color: _kAiAccent,
            ),
          ),
        ],
      ),
    );
  }
}

/// Interactive "AI Brief Writer" button + modal bottom sheet used in both
/// DirectContractorIntakeScreen and CreateProjectBasicScreen.
class AiScopeWriterButton extends StatelessWidget {
  final String category;
  final String district;
  final String sizeDescription;
  final String currentScope;
  final void Function(AiScopeDraft draft) onApplyDraft;

  const AiScopeWriterButton({
    super.key,
    required this.category,
    required this.district,
    required this.sizeDescription,
    required this.currentScope,
    required this.onApplyDraft,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: () => _openWriterSheet(context),
      borderRadius: BorderRadius.circular(10),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(
          color: _kAiSurface,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: _kAiBorder),
        ),
        child: const Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(Icons.auto_awesome_rounded, size: 14, color: _kAiAccent),
            SizedBox(width: 5),
            Text(
              'AI Brief Writer',
              style: TextStyle(
                fontSize: 11.5,
                fontWeight: FontWeight.w700,
                color: _kAiAccent,
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _openWriterSheet(BuildContext context) {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => _AiScopeWriterModal(
        category: category,
        district: district,
        sizeDescription: sizeDescription,
        initialNotes: currentScope,
        onApplyDraft: onApplyDraft,
      ),
    );
  }
}

class _AiScopeWriterModal extends StatefulWidget {
  final String category;
  final String district;
  final String sizeDescription;
  final String initialNotes;
  final void Function(AiScopeDraft draft) onApplyDraft;

  const _AiScopeWriterModal({
    required this.category,
    required this.district,
    required this.sizeDescription,
    required this.initialNotes,
    required this.onApplyDraft,
  });

  @override
  State<_AiScopeWriterModal> createState() => _AiScopeWriterModalState();
}

class _AiScopeWriterModalState extends State<_AiScopeWriterModal> {
  late final TextEditingController _notesController;
  AiScopeDraft? _preview;
  bool _isGenerating = false;
  bool _isListening = false;
  int _listenSeconds = 0;
  String _voiceLang = 'EN';
  String? _voiceStatusBanner;
  Timer? _voiceTimer;

  static const Map<String, String> _sampleVoiceTranscripts = {
    'EN':
        'Two-storey 3 bedroom house in Kandy with double car porch, modern pantry, and rooftop terrace waterproofing.',
    'தமிழ்':
        'கண்டியில் 3 படுக்கையறை கொண்ட 2 மாடி வீடு, கார் போர்ச், நவீன சமையலறை மற்றும் ரூஃப் டாப் வாட்டர்ப்ரூஃபிங் தேவை.',
    'සිංහල':
        'මහනුවර නිදන කාමර 3ක දෙමහල් නිවසක්, වාහන නැවතුමක්, නවීන පැන්ට්‍රියක් සහ වහල ජල කාන්දු වැළැක්වීම අවශ්‍යයි.',
  };

  static const Map<String, String> _translatedToEnglishNotes = {
    'EN':
        'Two-storey 3 bedroom house in Kandy with double car porch, modern pantry, and rooftop terrace waterproofing.',
    'தமிழ்':
        '3 bedroom 2-storey house in Kandy with car porch, modern kitchen pantry & rooftop terrace waterproofing',
    'සිංහල':
        '3 bedroom 2-storey house in Kandy with car porch, modern pantry & roof terrace waterproofing',
  };

  static const List<String> _quickPrompts = [
    '3 bedroom 2-storey house, modern pantry, car porch & boundary wall',
    'Full bathroom & kitchen remodel + terrace waterproofing',
    'Eco villa with high timber ceiling, solar prep & courtyard',
    '2-floor commercial showroom with glass facade & 3-phase wiring',
  ];

  @override
  void initState() {
    super.initState();
    _notesController = TextEditingController(text: widget.initialNotes);
    _generateNow();
  }

  @override
  void dispose() {
    _voiceTimer?.cancel();
    _notesController.dispose();
    super.dispose();
  }

  void _toggleVoiceRecording() {
    if (_isListening) {
      _stopAndTranscribeVoice();
      return;
    }
    _voiceTimer?.cancel();
    setState(() {
      _isListening = true;
      _listenSeconds = 0;
      _voiceStatusBanner =
          'Listening in $_voiceLang... speak naturally about rooms, floors & finishes.';
    });
    _voiceTimer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (!mounted) {
        timer.cancel();
        return;
      }
      setState(() => _listenSeconds++);
      if (_listenSeconds >= 4) {
        _stopAndTranscribeVoice();
      }
    });
  }

  Future<void> _stopAndTranscribeVoice() async {
    _voiceTimer?.cancel();
    if (!mounted) return;
    final spokenText = _sampleVoiceTranscripts[_voiceLang]!;
    final analysisInput = _translatedToEnglishNotes[_voiceLang]!;

    setState(() {
      _isListening = false;
      _isGenerating = true;
      _notesController.text = spokenText;
      _voiceStatusBanner = _voiceLang == 'EN'
          ? 'Voice transcribed & analyzed into structured BOQ brief.'
          : 'Spoken $_voiceLang voice transcribed & translated to English engineering brief.';
    });

    await Future<void>.delayed(const Duration(milliseconds: 260));
    if (!mounted) return;
    final draft = PreAwardAiService.generateStructuredScope(
      roughNotes: analysisInput,
      category: widget.category,
      district: widget.district,
      sizeDescription: widget.sizeDescription,
    );
    setState(() {
      _preview = draft;
      _isGenerating = false;
    });
  }

  Future<void> _generateNow() async {
    setState(() {
      _isGenerating = true;
      _voiceStatusBanner = null;
    });
    await Future<void>.delayed(const Duration(milliseconds: 220));
    if (!mounted) return;
    final draft = PreAwardAiService.generateStructuredScope(
      roughNotes: _notesController.text,
      category: widget.category,
      district: widget.district,
      sizeDescription: widget.sizeDescription,
    );
    setState(() {
      _preview = draft;
      _isGenerating = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final bottomInset = MediaQuery.of(context).viewInsets.bottom;
    return Container(
      margin: EdgeInsets.only(top: 48, bottom: bottomInset),
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      child: SafeArea(
        top: false,
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(18, 12, 18, 20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [
              Center(
                child: Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: const Color(0xFFCBD5E1),
                    borderRadius: BorderRadius.circular(4),
                  ),
                ),
              ),
              const SizedBox(height: 14),
              Row(
                children: [
                  const AiCoPilotBadge(label: 'AI Scope & Brief Writer'),
                  const Spacer(),
                  IconButton(
                    icon: const Icon(Icons.close_rounded, size: 20),
                    onPressed: () => Navigator.of(context).pop(),
                    padding: EdgeInsets.zero,
                    constraints: const BoxConstraints(),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              const Text(
                'Speak or describe your build',
                style: TextStyle(
                  fontSize: 16.5,
                  fontWeight: FontWeight.w800,
                  color: AppColors.navy,
                ),
              ),
              const SizedBox(height: 4),
              const Text(
                'Record voice in EN / தமிழ் / සිංහල or type rough notes — AI structures it for contractors.',
                style: TextStyle(
                  fontSize: 12,
                  color: AppColors.textSecondary,
                ),
              ),
              const SizedBox(height: 12),

              // Voice Dictation Control Card
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: _isListening
                      ? const Color(0xFFFFF1F2)
                      : _kAiSurface.withValues(alpha: 0.7),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(
                    color: _isListening ? AppColors.error : _kAiBorder,
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      alignment: WrapAlignment.spaceBetween,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        Row(
                          mainAxisSize: MainAxisSize.min,
                          children: ['EN', 'தமிழ்', 'සිංහල'].map((lang) {
                            final selected = _voiceLang == lang;
                            return Padding(
                              padding: const EdgeInsets.only(right: 5),
                              child: GestureDetector(
                                onTap: _isListening
                                    ? null
                                    : () => setState(() => _voiceLang = lang),
                                child: Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 9,
                                    vertical: 4,
                                  ),
                                  decoration: BoxDecoration(
                                    color:
                                        selected ? _kAiAccent : Colors.white,
                                    borderRadius: BorderRadius.circular(8),
                                    border: Border.all(
                                      color:
                                          selected ? _kAiAccent : _kAiBorder,
                                    ),
                                  ),
                                  child: Text(
                                    lang,
                                    style: TextStyle(
                                      fontSize: 11,
                                      fontWeight: FontWeight.w700,
                                      color: selected
                                          ? Colors.white
                                          : AppColors.navy,
                                    ),
                                  ),
                                ),
                              ),
                            );
                          }).toList(),
                        ),
                        ElevatedButton.icon(
                          onPressed: _toggleVoiceRecording,
                          style: ElevatedButton.styleFrom(
                            backgroundColor:
                                _isListening ? AppColors.error : _kAiAccent,
                            foregroundColor: Colors.white,
                            minimumSize: const Size(0, 36),
                            padding: const EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: 8,
                            ),
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(10),
                            ),
                          ),
                          icon: Icon(
                            _isListening
                                ? Icons.stop_circle_outlined
                                : Icons.mic_rounded,
                            size: 16,
                          ),
                          label: Text(
                            _isListening
                                ? 'Stop (${_listenSeconds}s)'
                                : 'Speak Voice',
                            style: const TextStyle(
                              fontSize: 11.5,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ),
                      ],
                    ),
                    if (_voiceStatusBanner != null) ...[
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          Icon(
                            _isListening
                                ? Icons.graphic_eq_rounded
                                : Icons.translate_rounded,
                            size: 14,
                            color: _isListening ? AppColors.error : _kAiAccent,
                          ),
                          const SizedBox(width: 6),
                          Expanded(
                            child: Text(
                              _voiceStatusBanner!,
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w600,
                                color: _isListening
                                    ? AppColors.error
                                    : AppColors.navy,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: 10),
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: _quickPrompts.map((prompt) {
                    return Padding(
                      padding: const EdgeInsets.only(right: 8),
                      child: ActionChip(
                        label: Text(
                          prompt,
                          style: const TextStyle(fontSize: 11),
                        ),
                        backgroundColor: const Color(0xFFF8FAFC),
                        side: const BorderSide(color: AppColors.cardBorder),
                        onPressed: () {
                          _notesController.text = prompt;
                          _generateNow();
                        },
                      ),
                    );
                  }).toList(),
                ),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _notesController,
                maxLines: 2,
                style: const TextStyle(fontSize: 13, color: AppColors.navy),
                decoration: InputDecoration(
                  hintText:
                      'e.g. 3 bedrooms, rooftop terrace, Kandy slope plot...',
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
              const SizedBox(height: 10),
              Align(
                alignment: Alignment.centerRight,
                child: OutlinedButton.icon(
                  onPressed: _isGenerating ? null : _generateNow,
                  style: OutlinedButton.styleFrom(
                    foregroundColor: _kAiAccent,
                    side: const BorderSide(color: _kAiBorder),
                    minimumSize: const Size(0, 36),
                  ),
                  icon: const Icon(Icons.auto_awesome_rounded, size: 15),
                  label: Text(
                    _isGenerating ? 'Drafting...' : 'Refresh AI Draft',
                    style: const TextStyle(fontSize: 12),
                  ),
                ),
              ),
              if (_preview != null) ...[
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF8FAFC),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: _kAiBorder),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Suggested Title: ${_preview!.suggestedTitle}',
                        style: const TextStyle(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w800,
                          color: AppColors.navy,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Estimated Scale: ${_preview!.suggestedSize}',
                        style: const TextStyle(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w600,
                          color: _kAiAccent,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        _preview!.structuredScope,
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textSecondary,
                          height: 1.4,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 14),
                ElevatedButton.icon(
                  onPressed: () {
                    widget.onApplyDraft(_preview!);
                    Navigator.of(context).pop();
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: _kAiAccent,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 13),
                  ),
                  icon: const Icon(Icons.check_rounded, size: 18),
                  label: const Text('Apply Brief to Form'),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

/// Live Market Budget & Timeline Sanity Check card used on
/// DirectContractorIntakeScreen and CreateProjectFinanceScreen.
class AiBudgetSanityCard extends StatelessWidget {
  final String category;
  final String district;
  final String sizeDescription;
  final String scopeSummary;
  final int? enteredBudgetLkr;
  final int? enteredMonths;
  final void Function(int recommendedBudgetLkr, int recommendedMonths)?
      onApplyRecommended;

  const AiBudgetSanityCard({
    super.key,
    required this.category,
    required this.district,
    required this.sizeDescription,
    required this.scopeSummary,
    required this.enteredBudgetLkr,
    required this.enteredMonths,
    this.onApplyRecommended,
  });

  @override
  Widget build(BuildContext context) {
    final est = PreAwardAiService.estimateBudgetAndTimeline(
      category: category,
      district: district,
      sizeDescription: sizeDescription,
      scopeSummary: scopeSummary,
      enteredBudgetLkr: enteredBudgetLkr,
      enteredMonths: enteredMonths,
    );

    final Color statusColor;
    final Color statusBg;
    final IconData statusIcon;
    switch (est.health) {
      case AiBudgetHealth.realistic:
        statusColor = AppColors.success;
        statusBg = AppColors.successLight;
        statusIcon = Icons.verified_outlined;
      case AiBudgetHealth.tight:
        statusColor = AppColors.warning;
        statusBg = AppColors.warningLight;
        statusIcon = Icons.warning_amber_rounded;
      case AiBudgetHealth.generous:
        statusColor = AppColors.blue;
        statusBg = AppColors.blueLight;
        statusIcon = Icons.insights_rounded;
    }

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: const Color(0xFFFDFDFF),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: _kAiBorder),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: double.infinity,
            child: Wrap(
              spacing: 8,
              runSpacing: 6,
              alignment: WrapAlignment.spaceBetween,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                const AiCoPilotBadge(
                  label: 'AI Budget & Timeline Check',
                  compact: true,
                ),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 3,
                  ),
                  decoration: BoxDecoration(
                    color: statusBg,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(statusIcon, size: 12, color: statusColor),
                      const SizedBox(width: 4),
                      Flexible(
                        child: Text(
                          est.headline,
                          style: TextStyle(
                            fontSize: 10.5,
                            fontWeight: FontWeight.w700,
                            color: statusColor,
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 10),
          Text(
            'SL Market Band (~${est.sqFtEstimate} sq.ft · LKR ${est.ratePerSqFtLkr}/sq.ft): '
            '${CurrencyFormatter.formatLKRCompact(est.minBudgetLkr)} – ${CurrencyFormatter.formatLKRCompact(est.maxBudgetLkr)}',
            style: const TextStyle(
              fontSize: 12.5,
              fontWeight: FontWeight.w700,
              color: AppColors.navy,
            ),
          ),
          const SizedBox(height: 5),
          Text(
            est.guidance,
            style: const TextStyle(
              fontSize: 11.5,
              color: AppColors.textSecondary,
              height: 1.35,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            est.durationNote,
            style: const TextStyle(
              fontSize: 11.5,
              color: AppColors.textMuted,
              height: 1.35,
            ),
          ),
          if (onApplyRecommended != null &&
              (enteredBudgetLkr != est.recommendedBudgetLkr ||
                  enteredMonths != est.recommendedMonths)) ...[
            const SizedBox(height: 10),
            Align(
              alignment: Alignment.centerRight,
              child: TextButton.icon(
                onPressed: () => onApplyRecommended!(
                  est.recommendedBudgetLkr,
                  est.recommendedMonths,
                ),
                style: TextButton.styleFrom(
                  foregroundColor: _kAiAccent,
                  backgroundColor: _kAiSurface,
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 6,
                  ),
                  minimumSize: Size.zero,
                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                ),
                icon: const Icon(Icons.auto_fix_high_rounded, size: 14),
                label: Text(
                  'Use Benchmark (${CurrencyFormatter.formatLKRCompact(est.recommendedBudgetLkr)} · ${est.recommendedMonths} mo)',
                  style: const TextStyle(
                    fontSize: 11.5,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

/// AI Matchmaker bar + Match Score chip for ContractorDirectoryScreen.
class AiMatchmakerBanner extends StatelessWidget {
  final bool isEnabled;
  final String district;
  final int budgetMillions;
  final VoidCallback onToggle;
  final VoidCallback onConfigure;

  const AiMatchmakerBanner({
    super.key,
    required this.isEnabled,
    required this.district,
    required this.budgetMillions,
    required this.onToggle,
    required this.onConfigure,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(top: 10),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
      decoration: BoxDecoration(
        color: isEnabled ? _kAiSurface : const Color(0xFFF8FAFC),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: isEnabled ? _kAiBorder : AppColors.cardBorder,
        ),
      ),
      child: Row(
        children: [
          Icon(
            Icons.auto_awesome_rounded,
            size: 18,
            color: isEnabled ? _kAiAccent : AppColors.textMuted,
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  isEnabled ? 'AI Matchmaker Active' : 'AI Smart Contractor Match',
                  style: TextStyle(
                    fontSize: 12.5,
                    fontWeight: FontWeight.w700,
                    color: isEnabled ? _kAiAccent : AppColors.navy,
                  ),
                ),
                Text(
                  isEnabled
                      ? '$district · ~LKR ${budgetMillions}M target'
                      : 'Rank firms by CIDA fit, location & on-time history',
                  style: const TextStyle(
                    fontSize: 11,
                    color: AppColors.textSecondary,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ],
            ),
          ),
          if (isEnabled)
            TextButton(
              onPressed: onConfigure,
              style: TextButton.styleFrom(
                foregroundColor: _kAiAccent,
                minimumSize: Size.zero,
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                tapTargetSize: MaterialTapTargetSize.shrinkWrap,
              ),
              child: const Text(
                'Tune',
                style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700),
              ),
            ),
          Switch.adaptive(
            value: isEnabled,
            activeTrackColor: _kAiAccent,
            onChanged: (_) => onToggle(),
          ),
        ],
      ),
    );
  }
}

class AiMatchReasonStrip extends StatelessWidget {
  final ContractorAiMatch match;

  const AiMatchReasonStrip({super.key, required this.match});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(top: 8),
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(
        color: _kAiSurface.withValues(alpha: 0.7),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: _kAiBorder),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              AiCoPilotBadge(
                label: '${match.matchPercent}% AI Fit',
                compact: true,
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  match.reasons.first,
                  style: const TextStyle(
                    fontSize: 11.5,
                    fontWeight: FontWeight.w600,
                    color: AppColors.navy,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
          if (match.reasons.length > 1) ...[
            const SizedBox(height: 4),
            Text(
              '• ${match.reasons.skip(1).join('  •  ')}',
              style: const TextStyle(
                fontSize: 11,
                color: AppColors.textSecondary,
              ),
            ),
          ],
          if (match.watchOut != null) ...[
            const SizedBox(height: 4),
            Text(
              'Note: ${match.watchOut}',
              style: const TextStyle(
                fontSize: 10.5,
                color: AppColors.primaryDark,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ],
      ),
    );
  }
}

/// AI Quotation Comparator Summary Card for QuotationInboxScreen.
class AiQuotationComparatorCard extends StatelessWidget {
  final List<Quotation> quotes;
  final Project? project;
  final void Function(String quoteId) onInspectQuote;

  const AiQuotationComparatorCard({
    super.key,
    required this.quotes,
    required this.project,
    required this.onInspectQuote,
  });

  @override
  Widget build(BuildContext context) {
    if (quotes.isEmpty) return const SizedBox.shrink();
    final comp = PreAwardAiService.compareQuotations(
      quotes: quotes,
      project: project,
    );

    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      padding: const EdgeInsets.all(15),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: _kAiBorder, width: 1.3),
        boxShadow: const [
          BoxShadow(
            color: Color(0x084F46E5),
            blurRadius: 10,
            offset: Offset(0, 3),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const AiCoPilotBadge(label: 'AI Bid Intelligence'),
              const Spacer(),
              Text(
                '${quotes.length} ${quotes.length == 1 ? 'Bid' : 'Bids'} Scanned',
                style: const TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                  color: AppColors.textMuted,
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Text(
            comp.summaryText,
            style: const TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w700,
              color: AppColors.navy,
              height: 1.35,
            ),
          ),
          const SizedBox(height: 8),
          ...comp.comparisonHighlights.map(
            (line) => Padding(
              padding: const EdgeInsets.only(bottom: 3),
              child: Text(
                '• $line',
                style: const TextStyle(
                  fontSize: 11.5,
                  color: AppColors.textSecondary,
                  height: 1.35,
                ),
              ),
            ),
          ),
          if (comp.recommendedInspectFirstId.isNotEmpty) ...[
            const SizedBox(height: 10),
            Row(
              children: [
                const Expanded(
                  child: Text(
                    'Advisory only — Owner controls final bid selection.',
                    style: TextStyle(fontSize: 10.5, color: AppColors.textMuted),
                  ),
                ),
                TextButton(
                  onPressed: () =>
                      onInspectQuote(comp.recommendedInspectFirstId),
                  style: TextButton.styleFrom(
                    foregroundColor: _kAiAccent,
                    backgroundColor: _kAiSurface,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 6,
                    ),
                    minimumSize: Size.zero,
                    tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                  ),
                  child: const Text(
                    'Inspect Top Pick →',
                    style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700),
                  ),
                ),
              ],
            ),
          ],
        ],
      ),
    );
  }
}

/// Detailed AI Risk & Hidden-Cost Analysis Card for QuotationDetailScreen.
class AiQuotationRiskCard extends StatelessWidget {
  final AiQuotationAnalysis analysis;

  const AiQuotationRiskCard({super.key, required this.analysis});

  @override
  Widget build(BuildContext context) {
    final Color riskColor;
    final Color riskBg;
    final String riskLabel;
    switch (analysis.riskLevel) {
      case AiRiskLevel.low:
        riskColor = AppColors.success;
        riskBg = AppColors.successLight;
        riskLabel = 'Low Hidden-Cost Risk';
      case AiRiskLevel.medium:
        riskColor = AppColors.warning;
        riskBg = AppColors.warningLight;
        riskLabel = 'Medium Clarification Needed';
      case AiRiskLevel.high:
        riskColor = AppColors.error;
        riskBg = AppColors.errorLight;
        riskLabel = 'High Pricing Gap Risk';
    }

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: _kAiBorder, width: 1.3),
        boxShadow: const [
          BoxShadow(
            color: Color(0x064F46E5),
            blurRadius: 10,
            offset: Offset(0, 3),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: double.infinity,
            child: Wrap(
              spacing: 8,
              runSpacing: 6,
              alignment: WrapAlignment.spaceBetween,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                const AiCoPilotBadge(label: 'AI Bid Audit'),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 3,
                  ),
                  decoration: BoxDecoration(
                    color: riskBg,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    '$riskLabel · ${analysis.completenessScore}%',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                      color: riskColor,
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 10),
          Text(
            analysis.executiveSummary,
            style: const TextStyle(
              fontSize: 12.5,
              fontWeight: FontWeight.w700,
              color: AppColors.navy,
              height: 1.35,
            ),
          ),
          if (analysis.alerts.isNotEmpty) ...[
            const SizedBox(height: 10),
            ...analysis.alerts.map(
              (a) => Padding(
                padding: const EdgeInsets.only(bottom: 5),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Icon(
                      Icons.warning_amber_rounded,
                      size: 15,
                      color: AppColors.warning,
                    ),
                    const SizedBox(width: 6),
                    Expanded(
                      child: Text(
                        a,
                        style: const TextStyle(
                          fontSize: 11.5,
                          color: AppColors.textSecondary,
                          height: 1.35,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
          if (analysis.positives.isNotEmpty) ...[
            const SizedBox(height: 6),
            ...analysis.positives.map(
              (p) => Padding(
                padding: const EdgeInsets.only(bottom: 4),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Icon(
                      Icons.check_circle_outline_rounded,
                      size: 15,
                      color: AppColors.success,
                    ),
                    const SizedBox(width: 6),
                    Expanded(
                      child: Text(
                        p,
                        style: const TextStyle(
                          fontSize: 11.5,
                          color: AppColors.textSecondary,
                          height: 1.35,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
          if (analysis.attachmentNote != null) ...[
            const SizedBox(height: 8),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFFF8FAFC),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: AppColors.cardBorder),
              ),
              child: Text(
                analysis.attachmentNote!,
                style: const TextStyle(
                  fontSize: 11,
                  color: AppColors.textMuted,
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

/// Interactive AI-suggested clarification questions inside QuotationDetailScreen.
class AiClarificationSuggestionsBar extends StatelessWidget {
  final List<String> suggestions;
  final void Function(String question) onSelectQuestion;

  const AiClarificationSuggestionsBar({
    super.key,
    required this.suggestions,
    required this.onSelectQuestion,
  });

  @override
  Widget build(BuildContext context) {
    if (suggestions.isEmpty) return const SizedBox.shrink();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Row(
          children: [
            Icon(Icons.auto_awesome_rounded, size: 13, color: _kAiAccent),
            SizedBox(width: 5),
            Text(
              'AI Suggested Questions (tap to draft):',
              style: TextStyle(
                fontSize: 11.5,
                fontWeight: FontWeight.w700,
                color: _kAiAccent,
              ),
            ),
          ],
        ),
        const SizedBox(height: 7),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: suggestions.map((q) {
              return Padding(
                padding: const EdgeInsets.only(right: 8),
                child: InkWell(
                  onTap: () => onSelectQuestion(q),
                  borderRadius: BorderRadius.circular(10),
                  child: Container(
                    constraints: const BoxConstraints(maxWidth: 240),
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 8,
                    ),
                    decoration: BoxDecoration(
                      color: _kAiSurface,
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: _kAiBorder),
                    ),
                    child: Text(
                      q,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        color: AppColors.navy,
                        height: 1.25,
                      ),
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
        ),
      ],
    );
  }
}

/// Plain-Language CIDA Contract Explainer Card for AgreementReviewScreen.
class AiAgreementExplainerCard extends StatefulWidget {
  final String contractorName;
  final int agreedTotalLkr;
  final int durationMonths;
  final String agreementDocName;
  final bool isDirectPath;

  const AiAgreementExplainerCard({
    super.key,
    required this.contractorName,
    required this.agreedTotalLkr,
    required this.durationMonths,
    required this.agreementDocName,
    this.isDirectPath = false,
  });

  @override
  State<AiAgreementExplainerCard> createState() =>
      _AiAgreementExplainerCardState();
}

class _AiAgreementExplainerCardState extends State<AiAgreementExplainerCard> {
  bool _expanded = true;

  @override
  Widget build(BuildContext context) {
    final summary = PreAwardAiService.summarizeAgreement(
      contractorName: widget.contractorName,
      agreedTotalLkr: widget.agreedTotalLkr,
      durationMonths: widget.durationMonths,
      agreementDocName: widget.agreementDocName,
      isDirectPath: widget.isDirectPath,
    );

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: _kAiBorder, width: 1.3),
        boxShadow: const [
          BoxShadow(
            color: Color(0x064F46E5),
            blurRadius: 10,
            offset: Offset(0, 3),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          InkWell(
            onTap: () => setState(() => _expanded = !_expanded),
            child: Row(
              children: [
                const AiCoPilotBadge(label: 'AI Plain-Language Explainer'),
                const Spacer(),
                Icon(
                  _expanded
                      ? Icons.keyboard_arrow_up_rounded
                      : Icons.keyboard_arrow_down_rounded,
                  color: AppColors.textMuted,
                ),
              ],
            ),
          ),
          const SizedBox(height: 8),
          Text(
            summary.overview,
            style: const TextStyle(
              fontSize: 12.5,
              fontWeight: FontWeight.w700,
              color: AppColors.navy,
              height: 1.35,
            ),
          ),
          if (_expanded) ...[
            const SizedBox(height: 12),
            ...summary.clauses.map(
              (c) => Container(
                margin: const EdgeInsets.only(bottom: 10),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: c.requiresAttention
                      ? const Color(0xFFFFFBEB)
                      : const Color(0xFFF8FAFC),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: c.requiresAttention
                        ? AppColors.warning.withValues(alpha: 0.45)
                        : AppColors.cardBorder,
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Icon(
                          c.requiresAttention
                              ? Icons.priority_high_rounded
                              : Icons.gavel_rounded,
                          size: 15,
                          color: c.requiresAttention
                              ? AppColors.warning
                              : _kAiAccent,
                        ),
                        const SizedBox(width: 6),
                        Expanded(
                          child: Text(
                            c.title,
                            style: const TextStyle(
                              fontSize: 12.5,
                              fontWeight: FontWeight.w800,
                              color: AppColors.navy,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text(
                      c.plainSummary,
                      style: const TextStyle(
                        fontSize: 11.5,
                        color: AppColors.textSecondary,
                        height: 1.35,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'Owner Shield: ${c.ownerProtectionNote}',
                      style: const TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        color: AppColors.success,
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const Text(
              'Before You Confirm:',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w800,
                color: AppColors.navy,
              ),
            ),
            const SizedBox(height: 5),
            ...summary.preSignChecklist.map(
              (item) => Padding(
                padding: const EdgeInsets.only(bottom: 3),
                child: Text(
                  '✓ $item',
                  style: const TextStyle(
                    fontSize: 11.5,
                    color: AppColors.textSecondary,
                  ),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
