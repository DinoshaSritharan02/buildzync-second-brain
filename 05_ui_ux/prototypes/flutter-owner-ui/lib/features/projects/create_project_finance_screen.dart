import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../core/formatting.dart';
import '../../core/theme.dart';
import '../../data/models.dart';
import '../../shared/pre_award_ai_widgets.dart';
import '../../shared/widgets.dart';
import '../../state/app_state.dart';

class CreateProjectFinanceScreen extends StatefulWidget {
  final String projectId;

  const CreateProjectFinanceScreen({super.key, required this.projectId});

  @override
  State<CreateProjectFinanceScreen> createState() =>
      _CreateProjectFinanceScreenState();
}

class _CreateProjectFinanceScreenState
    extends State<CreateProjectFinanceScreen> {
  final _budgetController = TextEditingController(text: '18500000');
  final _durationController = TextEditingController(text: '12');
  DateTime _startDate = DateTime(2026, 12, 1);
  bool _discloseBudget = false;

  static const List<int> _durationPresets = [6, 9, 12, 18, 24];

  @override
  void initState() {
    super.initState();
    final appState = context.read<AppState>();
    final proj = appState.getProjectById(widget.projectId);
    if (proj != null) {
      _budgetController.text = proj.ownerBudgetLkr.toString();
      _startDate = proj.requestedStartDate;
      _discloseBudget = proj.isBudgetDisclosed;
      if (proj.requestedDurationMonths != null) {
        _durationController.text = proj.requestedDurationMonths.toString();
      } else if (proj.targetCompletionDate != null) {
        final derivedMonths =
            ((proj.targetCompletionDate!.year - proj.requestedStartDate.year) *
                        12 +
                    (proj.targetCompletionDate!.month -
                        proj.requestedStartDate.month))
                .clamp(1, 120);
        _durationController.text = derivedMonths.toString();
      }
    }
  }

  @override
  void dispose() {
    _budgetController.dispose();
    _durationController.dispose();
    super.dispose();
  }

  int get _parsedMonths {
    final val = int.tryParse(_durationController.text.trim());
    if (val == null || val < 1) return 12;
    return val.clamp(1, 120);
  }

  DateTime _calculateTargetHandoverDate(DateTime start, int months) {
    final totalMonths = (start.year * 12 + start.month - 1) + months;
    final targetYear = totalMonths ~/ 12;
    final targetMonth = (totalMonths % 12) + 1;
    final maxDay = DateUtils.getDaysInMonth(targetYear, targetMonth);
    final safeDay = start.day > maxDay ? maxDay : start.day;
    return DateTime(targetYear, targetMonth, safeDay);
  }

  void _saveFinancials(bool isReviewReady) {
    final appState = context.read<AppState>();
    final proj = appState.getProjectById(widget.projectId);
    if (proj == null) return;

    final budgetInt =
        int.tryParse(_budgetController.text.replaceAll(',', '').trim()) ??
        18500000;
    final months = _parsedMonths;
    final handoverDate = _calculateTargetHandoverDate(_startDate, months);

    final updated = proj.copyWith(
      ownerBudgetLkr: budgetInt,
      requestedStartDate: _startDate,
      requestedDurationMonths: months,
      targetCompletionDate: handoverDate,
      isBudgetDisclosed: _discloseBudget,
      status: isReviewReady ? ProjectStatus.tenderReady : ProjectStatus.draft,
      lastUpdated: DateTime.now(),
    );

    appState.saveProject(updated);

    if (isReviewReady) {
      context.push('/project/${widget.projectId}/draft-readiness');
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Project financial details saved.')),
      );
      context.go('/my-projects');
    }
  }

  @override
  Widget build(BuildContext context) {
    final budgetVal =
        int.tryParse(_budgetController.text.replaceAll(',', '').trim()) ?? 0;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.navy,
        elevation: 0,
        title: const Text(
          'Financial Details',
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
        blueprintOpacity: 0.06,
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Stepper Header (Step 2 of 2)
              _buildStepperHeader(),
              const SizedBox(height: 16),

              // Financial Details Card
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
                    const Text(
                      'Budget & Construction Schedule',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                        color: AppColors.navy,
                      ),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Define your overall financial ceiling and targeted site mobilization date.',
                      style: TextStyle(
                        fontSize: 12.5,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Target Budget Field
                    TextField(
                      controller: _budgetController,
                      keyboardType: TextInputType.number,
                      onChanged: (_) => setState(() {}),
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                        color: AppColors.navy,
                      ),
                      decoration: InputDecoration(
                        labelText: 'Owner Target Budget (LKR) *',
                        prefixText: 'LKR ',
                        prefixStyle: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w700,
                          color: AppColors.primary,
                        ),
                        filled: true,
                        fillColor: const Color(0xFFFAFAFA),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: const BorderSide(
                            color: AppColors.cardBorder,
                          ),
                        ),
                      ),
                    ),
                    if (budgetVal > 0) ...[
                      const SizedBox(height: 6),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: AppColors.primaryLight.withValues(alpha: 0.5),
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Text(
                          'Formatted: ${CurrencyFormatter.formatLKR(budgetVal)}',
                          style: const TextStyle(
                            fontSize: 12.5,
                            color: AppColors.primaryDark,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
                    ],
                    const SizedBox(height: 18),

                    // Target Groundbreaking Start Date
                    const Text(
                      'Target Ground-Breaking Date *',
                      style: TextStyle(
                        fontSize: 13.5,
                        fontWeight: FontWeight.w700,
                        color: AppColors.navy,
                      ),
                    ),
                    const SizedBox(height: 6),
                    InkWell(
                      onTap: () async {
                        final picked = await showDatePicker(
                          context: context,
                          initialDate: _startDate,
                          firstDate: DateTime.now(),
                          lastDate: DateTime(2030),
                        );
                        if (picked != null) {
                          setState(() => _startDate = picked);
                        }
                      },
                      borderRadius: BorderRadius.circular(12),
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 12,
                        ),
                        decoration: BoxDecoration(
                          color: const Color(0xFFFAFAFA),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppColors.cardBorder),
                        ),
                        child: Row(
                          children: [
                            const Icon(
                              Icons.calendar_today_rounded,
                              color: AppColors.primary,
                              size: 20,
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    DateFormatter.formatDate(_startDate),
                                    style: const TextStyle(
                                      fontSize: 14.5,
                                      fontWeight: FontWeight.w700,
                                      color: AppColors.navy,
                                    ),
                                  ),
                                  const Text(
                                    'Tap to select project start date',
                                    style: TextStyle(
                                      fontSize: 11,
                                      color: AppColors.textMuted,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const Icon(
                              Icons.arrow_drop_down,
                              color: AppColors.textMuted,
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 18),

                    // Requested Handover Duration (Months)
                    const Text(
                      'Requested Handover Duration (Months) *',
                      style: TextStyle(
                        fontSize: 13.5,
                        fontWeight: FontWeight.w700,
                        color: AppColors.navy,
                      ),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Specify how many months from start you expect project handover.',
                      style: TextStyle(
                        fontSize: 11.5,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: _durationPresets.map((months) {
                        final isSelected = _parsedMonths == months;
                        return InkWell(
                          onTap: () {
                            setState(() {
                              _durationController.text = months.toString();
                            });
                          },
                          borderRadius: BorderRadius.circular(10),
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: 7,
                            ),
                            decoration: BoxDecoration(
                              color: isSelected
                                  ? AppColors.primaryLight.withValues(alpha: 0.7)
                                  : const Color(0xFFF8FAFC),
                              borderRadius: BorderRadius.circular(10),
                              border: Border.all(
                                color: isSelected
                                    ? AppColors.primary
                                    : AppColors.cardBorder,
                                width: isSelected ? 1.3 : 1.0,
                              ),
                            ),
                            child: Text(
                              '$months mo',
                              style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                                color: isSelected
                                    ? AppColors.primaryDark
                                    : AppColors.navy,
                              ),
                            ),
                          ),
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      key: const Key('handover_duration_months_field'),
                      controller: _durationController,
                      keyboardType: TextInputType.number,
                      onChanged: (_) => setState(() {}),
                      style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                        color: AppColors.navy,
                      ),
                      decoration: InputDecoration(
                        labelText: 'Expected Completion Duration',
                        hintText: 'e.g. 12',
                        suffixText: 'months',
                        suffixStyle: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                          color: AppColors.textSecondary,
                        ),
                        prefixIcon: const Icon(
                          Icons.event_available_rounded,
                          color: AppColors.primary,
                          size: 20,
                        ),
                        filled: true,
                        fillColor: const Color(0xFFFAFAFA),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: const BorderSide(
                            color: AppColors.cardBorder,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 8),
                    Builder(
                      builder: (_) {
                        final months = _parsedMonths;
                        final targetDate = _calculateTargetHandoverDate(
                          _startDate,
                          months,
                        );
                        return Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 6,
                          ),
                          decoration: BoxDecoration(
                            color: AppColors.primaryLight.withValues(
                              alpha: 0.5,
                            ),
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(
                                Icons.schedule_rounded,
                                size: 14,
                                color: AppColors.primaryDark,
                              ),
                              const SizedBox(width: 6),
                              Flexible(
                                child: Text(
                                  'Target Handover: ${DateFormatter.formatDate(targetDate)} ($months months)',
                                  style: const TextStyle(
                                    fontSize: 12,
                                    color: AppColors.primaryDark,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        );
                      },
                    ),
                    const SizedBox(height: 14),
                    Builder(
                      builder: (ctx) {
                        final proj = ctx.read<AppState>().getProjectById(
                          widget.projectId,
                        );
                        return AiBudgetSanityCard(
                          category: proj?.category ?? 'Residential',
                          district: proj?.district ?? 'Kandy, Sri Lanka',
                          sizeDescription: proj?.sizeDescription ?? '2,800 sq.ft',
                          scopeSummary: proj?.scopeSummary ?? '',
                          enteredBudgetLkr: budgetVal > 0 ? budgetVal : null,
                          enteredMonths: _parsedMonths,
                          onApplyRecommended: (recBudget, recMonths) {
                            setState(() {
                              _budgetController.text = recBudget.toString();
                              _durationController.text = recMonths.toString();
                            });
                          },
                        );
                      },
                    ),
                    const SizedBox(height: 18),
                    const Divider(color: AppColors.cardBorder),
                    const SizedBox(height: 10),

                    // Budget Visibility Switch Tile
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: const Color(0xFFF8FAFC),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: const Color(0xFFE2E8F0)),
                      ),
                      child: Row(
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text(
                                  'Disclose budget to bidders?',
                                  style: TextStyle(
                                    fontWeight: FontWeight.w700,
                                    fontSize: 13.5,
                                    color: AppColors.navy,
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  _discloseBudget
                                      ? 'Contractors can view your target budget during tender.'
                                      : 'Blind tender: Contractors submit independent quotations without seeing your budget.',
                                  style: const TextStyle(
                                    fontSize: 11.5,
                                    color: AppColors.textSecondary,
                                    height: 1.3,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Switch(
                            value: _discloseBudget,
                            activeThumbColor: AppColors.primary,
                            onChanged: (val) =>
                                setState(() => _discloseBudget = val),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),

              // Action Buttons
              BuildZyncButton(
                text: 'Review & Tender Readiness',
                icon: Icons.checklist_rounded,
                onPressed: () => _saveFinancials(true),
              ),
              const SizedBox(height: 12),

              BuildZyncButton(
                text: 'Save Draft & Exit',
                icon: Icons.save_outlined,
                isOutlined: true,
                onPressed: () => _saveFinancials(false),
              ),
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildStepperHeader() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.cardBorder),
      ),
      child: Row(
        children: [
          Flexible(
            flex: 4,
            child: _buildStepPill('1', 'Basic Details', true, isComplete: true),
          ),
          const SizedBox(width: 8),
          Expanded(flex: 2, child: Container(height: 2, color: AppColors.primary)),
          const SizedBox(width: 8),
          Flexible(
            flex: 3,
            child: _buildStepPill('2', 'Financials', true, isComplete: false),
          ),
        ],
      ),
    );
  }

  Widget _buildStepPill(
    String number,
    String label,
    bool isActive, {
    required bool isComplete,
  }) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 24,
          height: 24,
          decoration: BoxDecoration(
            color: isActive ? AppColors.primary : const Color(0xFFE2E8F0),
            shape: BoxShape.circle,
          ),
          alignment: Alignment.center,
          child: isComplete
              ? const Icon(Icons.check, size: 14, color: Colors.white)
              : Text(
                  number,
                  style: TextStyle(
                    color: isActive ? Colors.white : AppColors.textMuted,
                    fontWeight: FontWeight.w700,
                    fontSize: 12,
                  ),
                ),
        ),
        const SizedBox(width: 6),
        Flexible(
          child: Text(
            label,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(
              fontSize: 12.5,
              fontWeight: isActive ? FontWeight.w700 : FontWeight.w500,
              color: isActive ? AppColors.navy : AppColors.textMuted,
            ),
          ),
        ),
      ],
    );
  }
}
