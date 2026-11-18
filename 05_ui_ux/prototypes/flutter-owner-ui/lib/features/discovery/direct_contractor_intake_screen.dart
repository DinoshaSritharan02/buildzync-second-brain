import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../core/formatting.dart';
import '../../core/pre_award_ai_service.dart';
import '../../core/theme.dart';
import '../../data/models.dart';
import '../../shared/pre_award_ai_widgets.dart';
import '../../shared/widgets.dart';
import '../../state/app_state.dart';

class _ProjectFormBuffer {
  final titleController = TextEditingController();
  final districtController = TextEditingController();
  final addressController = TextEditingController();
  final sizeController = TextEditingController();
  final scopeController = TextEditingController();
  final budgetController = TextEditingController();
  final durationController = TextEditingController();

  String category = 'Residential';
  DateTime startDate = DateTime(2026, 12, 1);
  bool isBudgetDisclosed = true;
  String? projectImage;
  List<ProjectAttachment> attachments = [];

  static const List<String> categories = [
    'Residential',
    'Renovation',
    'Commercial',
    'Eco Villa',
    'Steel Framing',
  ];

  void loadDefaultsNew() {
    titleController.text = 'Luxury 2-Storey Villa Construction';
    districtController.text = 'Colombo, Western Province';
    addressController.text = '';
    sizeController.text = '3,200 sq.ft (2 Storey)';
    scopeController.text =
        'Turnkey architectural construction including foundation excavation, reinforced concrete superstructure, clay tile roofing, MEP infrastructure, and luxury terrazzo & titanium finishes.';
    budgetController.text = '18500000';
    durationController.text = '12';
    category = 'Residential';
    startDate = DateTime(2026, 12, 1);
    isBudgetDisclosed = true;
    projectImage = null;
    attachments = [];
  }

  void loadFromProject(Project p) {
    titleController.text = p.title;
    districtController.text = p.district;
    addressController.text = p.privateSiteAddress;
    sizeController.text = p.sizeDescription;
    scopeController.text = p.scopeSummary;
    budgetController.text = p.ownerBudgetLkr.toString();
    category = categories.contains(p.category) ? p.category : 'Residential';
    startDate = p.requestedStartDate;
    isBudgetDisclosed = p.isBudgetDisclosed;
    projectImage = p.projectImage;
    attachments = List.from(p.attachments);
    if (p.requestedDurationMonths != null) {
      durationController.text = p.requestedDurationMonths.toString();
    } else if (p.targetCompletionDate != null) {
      final derived =
          ((p.targetCompletionDate!.year - p.requestedStartDate.year) * 12 +
                  (p.targetCompletionDate!.month -
                      p.requestedStartDate.month))
              .clamp(1, 120);
      durationController.text = derived.toString();
    } else {
      durationController.text = '12';
    }
  }

  int get parsedMonths {
    final val = int.tryParse(durationController.text.trim());
    if (val == null || val < 1) return 12;
    return val.clamp(1, 120);
  }

  int get parsedBudget =>
      int.tryParse(budgetController.text.replaceAll(',', '').trim()) ??
      18500000;

  DateTime calculateTargetHandoverDate() {
    final months = parsedMonths;
    final totalMonths =
        (startDate.year * 12 + startDate.month - 1) + months;
    final targetYear = totalMonths ~/ 12;
    final targetMonth = (totalMonths % 12) + 1;
    final maxDay = DateUtils.getDaysInMonth(targetYear, targetMonth);
    final safeDay = startDate.day > maxDay ? maxDay : startDate.day;
    return DateTime(targetYear, targetMonth, safeDay);
  }

  void dispose() {
    titleController.dispose();
    districtController.dispose();
    addressController.dispose();
    sizeController.dispose();
    scopeController.dispose();
    budgetController.dispose();
    durationController.dispose();
  }
}

class DirectContractorIntakeScreen extends StatefulWidget {
  final String contractorId;

  const DirectContractorIntakeScreen({super.key, required this.contractorId});

  @override
  State<DirectContractorIntakeScreen> createState() =>
      _DirectContractorIntakeScreenState();
}

class _DirectContractorIntakeScreenState
    extends State<DirectContractorIntakeScreen> {
  final _draftFormKey = GlobalKey<FormState>();
  final _newFormKey = GlobalKey<FormState>();

  bool _useExistingDraft = true;
  String? _selectedDraftProjectId;
  String? _expandedDraftProjectId;

  final _draftBuffer = _ProjectFormBuffer();
  final _newBuffer = _ProjectFormBuffer();

  static const List<int> _durationPresets = [6, 9, 12, 18, 24];

  @override
  void initState() {
    super.initState();
    _newBuffer.loadDefaultsNew();

    final appState = context.read<AppState>();
    final drafts = appState.projects
        .where(
          (p) =>
              p.status == ProjectStatus.draft ||
              p.status == ProjectStatus.tenderReady,
        )
        .toList();
    if (drafts.isNotEmpty) {
      _selectedDraftProjectId = drafts.first.id;
      _draftBuffer.loadFromProject(drafts.first);
      _useExistingDraft = true;
    } else {
      _useExistingDraft = false;
    }
  }

  @override
  void dispose() {
    _draftBuffer.dispose();
    _newBuffer.dispose();
    super.dispose();
  }

  Project _buildUpdatedDraftProject(Project base) {
    final months = _draftBuffer.parsedMonths;
    final handoverDate = _draftBuffer.calculateTargetHandoverDate();
    return Project(
      id: base.id,
      title: _draftBuffer.titleController.text.trim(),
      category: _draftBuffer.category,
      district: _draftBuffer.districtController.text.trim(),
      privateSiteAddress: _draftBuffer.addressController.text.trim().isNotEmpty
          ? _draftBuffer.addressController.text.trim()
          : 'Site Address Private',
      sizeDescription: _draftBuffer.sizeController.text.trim().isNotEmpty
          ? _draftBuffer.sizeController.text.trim()
          : '2,800 sq.ft',
      scopeSummary: _draftBuffer.scopeController.text.trim(),
      ownerBudgetLkr: _draftBuffer.parsedBudget,
      isBudgetDisclosed: _draftBuffer.isBudgetDisclosed,
      requestedStartDate: _draftBuffer.startDate,
      requestedDurationMonths: months,
      targetCompletionDate: handoverDate,
      status: base.status,
      projectImage: _draftBuffer.projectImage,
      attachments: List.from(_draftBuffer.attachments),
      reportedProgressPercent: base.reportedProgressPercent,
      acceptedProgressPercent: base.acceptedProgressPercent,
      awardedContractorId: base.awardedContractorId,
      awardedContractorName: base.awardedContractorName,
      originalContractLkr: base.originalContractLkr,
      approvedContractLkr: base.approvedContractLkr,
      scopeVersion: base.scopeVersion,
      lastUpdated: DateTime.now(),
    );
  }

  void _saveDraftChanges(Project base) {
    if (_draftFormKey.currentState != null &&
        !_draftFormKey.currentState!.validate()) {
      return;
    }
    final updated = _buildUpdatedDraftProject(base);
    context.read<AppState>().saveProject(updated);
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Draft changes saved for "${updated.title}".'),
        backgroundColor: AppColors.success,
      ),
    );
  }

  void _submitDirectRequest(Contractor contractor) {
    if (!_useExistingDraft) {
      if (_newFormKey.currentState != null &&
          !_newFormKey.currentState!.validate()) {
        return;
      }
    } else if (_expandedDraftProjectId == _selectedDraftProjectId &&
        _draftFormKey.currentState != null &&
        !_draftFormKey.currentState!.validate()) {
      return;
    }

    final appState = context.read<AppState>();
    final buf = _useExistingDraft ? _draftBuffer : _newBuffer;
    final months = buf.parsedMonths;
    final handoverDate = buf.calculateTargetHandoverDate();

    if (_useExistingDraft && _selectedDraftProjectId != null) {
      final base = appState.getProjectById(_selectedDraftProjectId!);
      if (base != null) {
        appState.saveProject(_buildUpdatedDraftProject(base));
      }
    }

    final result = appState.createDirectContractorRequest(
      contractorId: contractor.id,
      projectTitle: buf.titleController.text.trim(),
      category: buf.category,
      district: buf.districtController.text.trim(),
      privateSiteAddress: buf.addressController.text.trim(),
      sizeDescription: buf.sizeController.text.trim(),
      scopeSummary: buf.scopeController.text.trim(),
      estimatedBudgetLkr: buf.parsedBudget,
      isBudgetDisclosed: buf.isBudgetDisclosed,
      requestedStartDate: buf.startDate,
      requestedDurationMonths: months,
      targetCompletionDate: handoverDate,
      projectImage: buf.projectImage,
      attachments: List.from(buf.attachments),
      existingProjectId: _useExistingDraft ? _selectedDraftProjectId : null,
    );

    final projectId = result['projectId']!;

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          'Direct quotation request sent to ${contractor.name}. You will be notified once their formal BOQ quotation is submitted.',
        ),
        backgroundColor: AppColors.success,
      ),
    );

    // Navigate directly to the direct quote request tracking screen
    context.go('/project/$projectId/tenders/tracking');
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final contractor = appState.contractors.firstWhere(
      (c) => c.id == widget.contractorId,
      orElse: () => appState.contractors.first,
    );

    final draftProjects = appState.projects
        .where(
          (p) =>
              p.status == ProjectStatus.draft ||
              p.status == ProjectStatus.tenderReady,
        )
        .toList();

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        backgroundColor: AppColors.navy,
        elevation: 0,
        title: const Text(
          'Direct Quote Request',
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
        blueprintOpacity: 0.05,
        child: SingleChildScrollView(
          physics: const ClampingScrollPhysics(),
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Targeted Contractor Hero Card
              _buildContractorHeaderCard(contractor),
              const SizedBox(height: 14),

              // Source Segmented Control (Draft Project vs Enter New Details)
              _buildSourceSegmentedControl(draftProjects.isNotEmpty),
              const SizedBox(height: 14),

              // Project Selector or New Project Form Fields
              if (_useExistingDraft && draftProjects.isNotEmpty)
                _buildDraftProjectsSelector(draftProjects, contractor)
              else
                Form(
                  key: _newFormKey,
                  child: _buildProjectFormCards(_newBuffer, contractor),
                ),

              const SizedBox(height: 20),

              // Submit Button
              BuildZyncButton(
                text: 'Request Quotation',
                icon: Icons.assignment_turned_in_rounded,
                onPressed: () => _submitDirectRequest(contractor),
              ),
              const SizedBox(height: 32),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildContractorHeaderCard(Contractor contractor) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: const Color(0xFFE2E8F0), width: 1.2),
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
            children: [
              SafeAssetImage(
                assetPath: contractor.thumbnail,
                width: 54,
                height: 54,
                fit: BoxFit.cover,
                borderRadius: 12,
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
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                        color: AppColors.navy,
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 3),
                    Text(
                      contractor.location,
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                        fontWeight: FontWeight.w500,
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        Flexible(
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 7,
                              vertical: 2,
                            ),
                            decoration: BoxDecoration(
                              color: AppColors.primaryLight,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              contractor.cidaGrade,
                              style: const TextStyle(
                                fontSize: 10.5,
                                fontWeight: FontWeight.w700,
                                color: AppColors.primary,
                              ),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(
                              Icons.star_rounded,
                              color: Color(0xFFF59E0B),
                              size: 15,
                            ),
                            const SizedBox(width: 3),
                            Text(
                              contractor.rating.toStringAsFixed(1),
                              style: const TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                                color: AppColors.navy,
                              ),
                            ),
                            const SizedBox(width: 4),
                            Text(
                              '(${contractor.reviewCount})',
                              style: const TextStyle(
                                fontSize: 11,
                                color: AppColors.textMuted,
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
            decoration: BoxDecoration(
              color: const Color(0xFFF0FDF4),
              borderRadius: BorderRadius.circular(10),
              border: Border.all(
                color: AppColors.success.withValues(alpha: 0.25),
              ),
            ),
            child: const Row(
              children: [
                Icon(
                  Icons.lock_outline_rounded,
                  size: 14,
                  color: Color(0xFF16A34A),
                ),
                SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Direct 1-on-1 Request: Sent directly to this contractor only (Not a public tender bid).',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      color: Color(0xFF166534),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSourceSegmentedControl(bool hasDrafts) {
    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: const Color(0xFFE2E8F0),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        children: [
          Expanded(
            child: InkWell(
              onTap: () {
                if (hasDrafts) {
                  setState(() => _useExistingDraft = true);
                }
              },
              borderRadius: BorderRadius.circular(9),
              child: Container(
                padding: const EdgeInsets.symmetric(vertical: 9, horizontal: 8),
                decoration: BoxDecoration(
                  color: _useExistingDraft ? Colors.white : Colors.transparent,
                  borderRadius: BorderRadius.circular(9),
                  boxShadow: _useExistingDraft
                      ? const [
                          BoxShadow(
                            color: Color(0x10000000),
                            blurRadius: 4,
                            offset: Offset(0, 1),
                          ),
                        ]
                      : null,
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      Icons.folder_open_rounded,
                      size: 17,
                      color: _useExistingDraft
                          ? AppColors.primary
                          : AppColors.textSecondary,
                    ),
                    const SizedBox(width: 6),
                    Flexible(
                      child: Text(
                        'Saved Projects',
                        style: TextStyle(
                          fontSize: 12.5,
                          fontWeight: _useExistingDraft
                              ? FontWeight.w800
                              : FontWeight.w600,
                          color: _useExistingDraft
                              ? AppColors.navy
                              : AppColors.textSecondary,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
          Expanded(
            child: InkWell(
              onTap: () => setState(() => _useExistingDraft = false),
              borderRadius: BorderRadius.circular(9),
              child: Container(
                padding: const EdgeInsets.symmetric(vertical: 9),
                decoration: BoxDecoration(
                  color: !_useExistingDraft ? Colors.white : Colors.transparent,
                  borderRadius: BorderRadius.circular(9),
                  boxShadow: !_useExistingDraft
                      ? const [
                          BoxShadow(
                            color: Color(0x10000000),
                            blurRadius: 4,
                            offset: Offset(0, 1),
                          ),
                        ]
                      : null,
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      Icons.edit_note_rounded,
                      size: 17,
                      color: !_useExistingDraft
                          ? AppColors.primary
                          : AppColors.textSecondary,
                    ),
                    const SizedBox(width: 6),
                    Flexible(
                      child: Text(
                        'Enter New Details',
                        style: TextStyle(
                          fontSize: 12.5,
                          fontWeight: !_useExistingDraft
                              ? FontWeight.w800
                              : FontWeight.w600,
                          color: !_useExistingDraft
                              ? AppColors.navy
                              : AppColors.textSecondary,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildDraftProjectsSelector(
    List<Project> draftProjects,
    Contractor contractor,
  ) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: const Color(0xFFE2E8F0), width: 1.2),
        boxShadow: const [
          BoxShadow(
            color: Color(0x04000000),
            blurRadius: 8,
            offset: Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Select Saved Project Draft',
            style: TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w800,
              color: AppColors.navy,
            ),
          ),
          const SizedBox(height: 6),
          const Text(
            'Tap any saved draft below to expand, inspect, and edit all project details or attached documents.',
            style: TextStyle(
              fontSize: 12,
              color: AppColors.textSecondary,
              height: 1.3,
            ),
          ),
          const SizedBox(height: 12),
          ...draftProjects.map((p) {
            final isSelected = p.id == _selectedDraftProjectId;
            final isExpanded = isSelected && p.id == _expandedDraftProjectId;
            return Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                InkWell(
                  onTap: () {
                    setState(() {
                      if (_selectedDraftProjectId != p.id) {
                        _selectedDraftProjectId = p.id;
                        _draftBuffer.loadFromProject(p);
                        _expandedDraftProjectId = p.id;
                      } else {
                        if (!isExpanded) {
                          _draftBuffer.loadFromProject(p);
                          _expandedDraftProjectId = p.id;
                        } else {
                          _expandedDraftProjectId = null;
                        }
                      }
                    });
                  },
                  borderRadius: BorderRadius.circular(12),
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 8),
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: isSelected
                          ? AppColors.primaryLight.withValues(alpha: 0.18)
                          : const Color(0xFFF8FAFC),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: isSelected
                            ? AppColors.primary
                            : const Color(0xFFE2E8F0),
                        width: isSelected ? 1.6 : 1.0,
                      ),
                    ),
                    child: Row(
                      children: [
                        Container(
                          width: 20,
                          height: 20,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            border: Border.all(
                              color: isSelected
                                  ? AppColors.primary
                                  : const Color(0xFF94A3B8),
                              width: isSelected ? 5.5 : 1.5,
                            ),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                p.title,
                                style: const TextStyle(
                                  fontSize: 14,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.navy,
                                ),
                              ),
                              Text(
                                '${p.district} · ${p.category} · Budget: ${CurrencyFormatter.formatLKR(p.ownerBudgetLkr)}',
                                style: const TextStyle(
                                  fontSize: 11.5,
                                  color: AppColors.textSecondary,
                                ),
                              ),
                              const SizedBox(height: 3),
                              Text(
                                isExpanded
                                    ? 'Editing saved draft details below'
                                    : 'Tap to expand & edit full details',
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                  color: isExpanded
                                      ? AppColors.primary
                                      : AppColors.textMuted,
                                ),
                              ),
                            ],
                          ),
                        ),
                        Icon(
                          isExpanded
                              ? Icons.keyboard_arrow_up_rounded
                              : Icons.keyboard_arrow_down_rounded,
                          color: isSelected
                              ? AppColors.primary
                              : AppColors.textMuted,
                          size: 22,
                        ),
                      ],
                    ),
                  ),
                ),

                // Inline Expandable Full Project Editor under tapped draft
                AnimatedSize(
                  duration: const Duration(milliseconds: 220),
                  curve: Curves.easeInOut,
                  child: isExpanded
                      ? Container(
                          margin: const EdgeInsets.only(bottom: 12),
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: const Color(0xFFF8FAFC),
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(
                              color: AppColors.primary.withValues(alpha: 0.35),
                              width: 1.2,
                            ),
                          ),
                          child: Form(
                            key: _draftFormKey,
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.stretch,
                              children: [
                                Row(
                                  children: [
                                    const Icon(
                                      Icons.edit_note_rounded,
                                      size: 18,
                                      color: AppColors.primary,
                                    ),
                                    const SizedBox(width: 6),
                                    const Expanded(
                                      child: Text(
                                        'Edit Saved Project Details',
                                        style: TextStyle(
                                          fontSize: 13.5,
                                          fontWeight: FontWeight.w800,
                                          color: AppColors.navy,
                                        ),
                                      ),
                                    ),
                                    TextButton(
                                      onPressed: () => setState(
                                        () => _expandedDraftProjectId = null,
                                      ),
                                      style: TextButton.styleFrom(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 8,
                                          vertical: 4,
                                        ),
                                        minimumSize: Size.zero,
                                        tapTargetSize:
                                            MaterialTapTargetSize.shrinkWrap,
                                      ),
                                      child: const Text(
                                        'Collapse',
                                        style: TextStyle(
                                          fontSize: 11.5,
                                          fontWeight: FontWeight.w700,
                                          color: AppColors.textSecondary,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 10),
                                _buildProjectFormCards(
                                  _draftBuffer,
                                  contractor,
                                ),
                                const SizedBox(height: 12),
                                SizedBox(
                                  width: double.infinity,
                                  child: OutlinedButton.icon(
                                    onPressed: () => _saveDraftChanges(p),
                                    style: OutlinedButton.styleFrom(
                                      foregroundColor: AppColors.navy,
                                      backgroundColor: Colors.white,
                                      side: const BorderSide(
                                        color: AppColors.primary,
                                        width: 1.4,
                                      ),
                                      padding: const EdgeInsets.symmetric(
                                        vertical: 12,
                                      ),
                                      shape: RoundedRectangleBorder(
                                        borderRadius: BorderRadius.circular(12),
                                      ),
                                    ),
                                    icon: const Icon(
                                      Icons.save_outlined,
                                      size: 18,
                                      color: AppColors.primary,
                                    ),
                                    label: const Text(
                                      'Save Draft Changes',
                                      style: TextStyle(
                                        fontSize: 13.5,
                                        fontWeight: FontWeight.w700,
                                      ),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        )
                      : const SizedBox.shrink(),
                ),
              ],
            );
          }),
        ],
      ),
    );
  }

  Widget _buildProjectFormCards(
    _ProjectFormBuffer buf,
    Contractor contractor,
  ) {
    final budgetVal = buf.parsedBudget;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // Card 1: Project Type, Location & Scope (matches CreateProjectBasicScreen)
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(18),
            border: Border.all(color: const Color(0xFFE2E8F0), width: 1.2),
            boxShadow: const [
              BoxShadow(
                color: Color(0x04000000),
                blurRadius: 8,
                offset: Offset(0, 2),
              ),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(6),
                    decoration: BoxDecoration(
                      color: AppColors.primaryLight,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: const Icon(
                      Icons.description_outlined,
                      size: 16,
                      color: AppColors.primary,
                    ),
                  ),
                  const SizedBox(width: 8),
                  const Expanded(
                    child: Text(
                      'Project Type & Scope',
                      style: TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w800,
                        color: AppColors.navy,
                      ),
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 4),
              const Text(
                'Choose the building category and enter full site specifications.',
                style: TextStyle(
                  fontSize: 12,
                  color: AppColors.textSecondary,
                ),
              ),
              const SizedBox(height: 12),

              // Category Pill Switcher
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: _ProjectFormBuffer.categories.map((cat) {
                    final isSelected = buf.category == cat;
                    return Padding(
                      padding: const EdgeInsets.only(right: 8),
                      child: ChoiceChip(
                        label: Text(cat),
                        selected: isSelected,
                        selectedColor: AppColors.primary,
                        backgroundColor: const Color(0xFFF1F5F9),
                        labelStyle: TextStyle(
                          color: isSelected
                              ? Colors.white
                              : AppColors.textSecondary,
                          fontWeight: isSelected
                              ? FontWeight.w700
                              : FontWeight.w500,
                          fontSize: 12.5,
                        ),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(10),
                          side: BorderSide(
                            color: isSelected
                                ? AppColors.primary
                                : AppColors.cardBorder,
                          ),
                        ),
                        onSelected: (_) =>
                            setState(() => buf.category = cat),
                      ),
                    );
                  }).toList(),
                ),
              ),
              const SizedBox(height: 14),

              // Project Title Field
              TextFormField(
                controller: buf.titleController,
                style: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                  color: AppColors.navy,
                ),
                decoration: InputDecoration(
                  labelText: 'Project Title *',
                  hintText: 'e.g. Negombo Coastal Villa',
                  prefixIcon: const Icon(
                    Icons.home_work_outlined,
                    color: AppColors.primary,
                  ),
                  filled: true,
                  fillColor: const Color(0xFFF8FAFC),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Color(0xFFE2E8F0)),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Color(0xFFE2E8F0)),
                  ),
                  focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(
                      color: AppColors.primary,
                      width: 1.6,
                    ),
                  ),
                ),
                validator: (val) => val == null || val.trim().isEmpty
                    ? 'Project title is required'
                    : null,
              ),
              const SizedBox(height: 12),

              // District / General Region Field
              TextFormField(
                controller: buf.districtController,
                style: const TextStyle(
                  fontSize: 14,
                  color: AppColors.navy,
                ),
                decoration: InputDecoration(
                  labelText: 'District / General Region *',
                  hintText: 'e.g. Kandy, Central Province',
                  prefixIcon: const Icon(
                    Icons.location_on_outlined,
                    color: AppColors.textMuted,
                  ),
                  filled: true,
                  fillColor: const Color(0xFFF8FAFC),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Color(0xFFE2E8F0)),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Color(0xFFE2E8F0)),
                  ),
                  focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(
                      color: AppColors.primary,
                      width: 1.6,
                    ),
                  ),
                ),
                validator: (val) => val == null || val.trim().isEmpty
                    ? 'District / region is required'
                    : null,
              ),
              const SizedBox(height: 12),

              // Private Site Address (Confidential) Container
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: const Color(0xFFF8FAFC),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: const Color(0xFFE2E8F0)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Row(
                      children: [
                        Icon(
                          Icons.lock_outline_rounded,
                          size: 16,
                          color: AppColors.primary,
                        ),
                        SizedBox(width: 6),
                        Expanded(
                          child: Text(
                            'Private Site Address (Confidential)',
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              color: AppColors.navy,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 3),
                    Text(
                      'Shared privately with ${contractor.name} only upon your request.',
                      style: const TextStyle(
                        fontSize: 11,
                        color: AppColors.textMuted,
                      ),
                    ),
                    const SizedBox(height: 8),
                    TextFormField(
                      controller: buf.addressController,
                      style: const TextStyle(
                        fontSize: 13.5,
                        color: AppColors.navy,
                      ),
                      decoration: InputDecoration(
                        hintText: 'e.g. No. 18, Richmond Hill, Kandy',
                        filled: true,
                        fillColor: Colors.white,
                        contentPadding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 10,
                        ),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(10),
                          borderSide: const BorderSide(
                            color: AppColors.cardBorder,
                          ),
                        ),
                        enabledBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(10),
                          borderSide: const BorderSide(
                            color: AppColors.cardBorder,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),

              // Estimated Size / Scale Field
              TextFormField(
                controller: buf.sizeController,
                style: const TextStyle(
                  fontSize: 14,
                  color: AppColors.navy,
                ),
                decoration: InputDecoration(
                  labelText: 'Estimated Size / Scale',
                  hintText: 'e.g. 2,800 sq.ft (2 Storey)',
                  prefixIcon: const Icon(
                    Icons.square_foot_rounded,
                    color: AppColors.textMuted,
                  ),
                  filled: true,
                  fillColor: const Color(0xFFF8FAFC),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Color(0xFFE2E8F0)),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Color(0xFFE2E8F0)),
                  ),
                  focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(
                      color: AppColors.primary,
                      width: 1.6,
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 12),

              // Scope Summary Field with AI Brief Writer
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Expanded(
                    child: Text(
                      'Work Scope & Requirements',
                      style: TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w700,
                        color: AppColors.navy,
                      ),
                    ),
                  ),
                  AiScopeWriterButton(
                    category: buf.category,
                    district: buf.districtController.text,
                    sizeDescription: buf.sizeController.text,
                    currentScope: buf.scopeController.text,
                    onApplyDraft: (draft) {
                      setState(() {
                        if (buf.titleController.text.trim().isEmpty) {
                          buf.titleController.text = draft.suggestedTitle;
                        }
                        if (buf.sizeController.text.trim().isEmpty) {
                          buf.sizeController.text = draft.suggestedSize;
                        }
                        buf.scopeController.text = draft.structuredScope;
                      });
                    },
                  ),
                ],
              ),
              const SizedBox(height: 8),
              TextFormField(
                controller: buf.scopeController,
                maxLines: 3,
                style: const TextStyle(
                  fontSize: 13,
                  height: 1.35,
                  color: AppColors.navy,
                ),
                decoration: InputDecoration(
                  labelText: 'Scope of Work / Key Requirements *',
                  hintText:
                      'Specify structural frames, brick masonry, plumbing, electrical, and finish levels.',
                  filled: true,
                  fillColor: const Color(0xFFF8FAFC),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Color(0xFFE2E8F0)),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Color(0xFFE2E8F0)),
                  ),
                  focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(
                      color: AppColors.primary,
                      width: 1.6,
                    ),
                  ),
                ),
                validator: (val) => val == null || val.trim().isEmpty
                    ? 'Work scope is required'
                    : null,
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),

        // Card 2: Budget & Construction Schedule (matches CreateProjectFinanceScreen)
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(18),
            border: Border.all(color: const Color(0xFFE2E8F0), width: 1.2),
            boxShadow: const [
              BoxShadow(
                color: Color(0x04000000),
                blurRadius: 8,
                offset: Offset(0, 2),
              ),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(6),
                    decoration: BoxDecoration(
                      color: AppColors.primaryLight,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: const Icon(
                      Icons.payments_outlined,
                      size: 16,
                      color: AppColors.primary,
                    ),
                  ),
                  const SizedBox(width: 8),
                  const Expanded(
                    child: Text(
                      'Budget & Construction Schedule',
                      style: TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w800,
                        color: AppColors.navy,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 4),
              const Text(
                'Define your financial ceiling, target start date, and handover timeline.',
                style: TextStyle(
                  fontSize: 12,
                  color: AppColors.textSecondary,
                ),
              ),
              const SizedBox(height: 14),

              // Target Budget Field
              TextFormField(
                controller: buf.budgetController,
                keyboardType: TextInputType.number,
                onChanged: (_) => setState(() {}),
                style: const TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w700,
                  color: AppColors.navy,
                ),
                decoration: InputDecoration(
                  labelText: 'Owner Target Budget (LKR) *',
                  prefixText: 'LKR ',
                  prefixStyle: const TextStyle(
                    fontWeight: FontWeight.w700,
                    color: AppColors.primary,
                  ),
                  filled: true,
                  fillColor: const Color(0xFFF8FAFC),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Color(0xFFE2E8F0)),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Color(0xFFE2E8F0)),
                  ),
                  focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(
                      color: AppColors.primary,
                      width: 1.6,
                    ),
                  ),
                ),
                validator: (val) => val == null || val.trim().isEmpty
                    ? 'Target budget is required'
                    : null,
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
                      fontSize: 12,
                      color: AppColors.primaryDark,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
              ],
              const SizedBox(height: 16),

              // Target Ground-Breaking Date
              const Text(
                'Target Ground-Breaking Date *',
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w700,
                  color: AppColors.navy,
                ),
              ),
              const SizedBox(height: 6),
              InkWell(
                onTap: () async {
                  final now = DateTime.now();
                  final firstDate =
                      buf.startDate.isBefore(now) ? buf.startDate : now;
                  final picked = await showDatePicker(
                    context: context,
                    initialDate: buf.startDate,
                    firstDate: firstDate,
                    lastDate: DateTime(2030),
                  );
                  if (picked != null) {
                    setState(() => buf.startDate = picked);
                  }
                },
                borderRadius: BorderRadius.circular(12),
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 14,
                    vertical: 12,
                  ),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF8FAFC),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: const Color(0xFFE2E8F0)),
                  ),
                  child: Row(
                    children: [
                      const Icon(
                        Icons.calendar_today_rounded,
                        color: AppColors.primary,
                        size: 19,
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              DateFormatter.formatDate(buf.startDate),
                              style: const TextStyle(
                                fontSize: 14,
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
              const SizedBox(height: 16),

              // Requested Handover Duration (Months)
              const Text(
                'Requested Handover Duration (Months) *',
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w700,
                  color: AppColors.navy,
                ),
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: _durationPresets.map((months) {
                  final isSelected = buf.parsedMonths == months;
                  return InkWell(
                    onTap: () {
                      setState(() {
                        buf.durationController.text = months.toString();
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
              TextFormField(
                controller: buf.durationController,
                keyboardType: TextInputType.number,
                onChanged: (_) => setState(() {}),
                style: const TextStyle(
                  fontSize: 14.5,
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
                  fillColor: const Color(0xFFF8FAFC),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Color(0xFFE2E8F0)),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Color(0xFFE2E8F0)),
                  ),
                ),
                validator: (val) {
                  final parsed = int.tryParse((val ?? '').trim());
                  if (parsed == null || parsed < 1) {
                    return 'Enter valid duration in months';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 8),
              Builder(
                builder: (_) {
                  final months = buf.parsedMonths;
                  final targetDate = buf.calculateTargetHandoverDate();
                  return Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 6,
                    ),
                    decoration: BoxDecoration(
                      color: AppColors.primaryLight.withValues(alpha: 0.5),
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
              AiBudgetSanityCard(
                category: buf.category,
                district: buf.districtController.text,
                sizeDescription: buf.sizeController.text,
                scopeSummary: buf.scopeController.text,
                enteredBudgetLkr: budgetVal > 0 ? budgetVal : null,
                enteredMonths: buf.parsedMonths,
                onApplyRecommended: (recBudget, recMonths) {
                  setState(() {
                    buf.budgetController.text = recBudget.toString();
                    buf.durationController.text = recMonths.toString();
                  });
                },
              ),
              const SizedBox(height: 14),

              // Budget Disclosure Toggle
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 10,
                ),
                decoration: BoxDecoration(
                  color: const Color(0xFFF8FAFC),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: const Color(0xFFE2E8F0)),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Disclose target budget to contractor',
                            style: TextStyle(
                              fontSize: 12.5,
                              fontWeight: FontWeight.w700,
                              color: AppColors.navy,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            buf.isBudgetDisclosed
                                ? 'Contractor will tailor material grades to match your target budget.'
                                : 'Budget kept private; contractor will price standard market BOQ.',
                            style: const TextStyle(
                              fontSize: 11,
                              color: AppColors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ),
                    Switch.adaptive(
                      value: buf.isBudgetDisclosed,
                      activeTrackColor: AppColors.primaryLight,
                      activeThumbColor: AppColors.primary,
                      onChanged: (val) =>
                          setState(() => buf.isBudgetDisclosed = val),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),

        // Card 3: Cover Photo & Supporting Documents (matches CreateProjectBasicScreen)
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(18),
            border: Border.all(color: const Color(0xFFE2E8F0), width: 1.2),
            boxShadow: const [
              BoxShadow(
                color: Color(0x04000000),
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
                  const Text(
                    'Project Cover Photo',
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w800,
                      color: AppColors.navy,
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 6,
                      vertical: 2,
                    ),
                    decoration: BoxDecoration(
                      color: const Color(0xFFF1F5F9),
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: const Text(
                      'OPTIONAL',
                      style: TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.w700,
                        color: AppColors.textMuted,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 4),
              const Text(
                'Helps the contractor visualize your plot and architectural style.',
                style: TextStyle(
                  fontSize: 12,
                  color: AppColors.textSecondary,
                ),
              ),
              const SizedBox(height: 10),
              if (buf.projectImage != null) ...[
                ClipRRect(
                  borderRadius: BorderRadius.circular(12),
                  child: Stack(
                    children: [
                      SafeAssetImage(
                        assetPath: buf.projectImage,
                        height: 150,
                        width: double.infinity,
                        fit: BoxFit.cover,
                        fallbackIcon: Icons.landscape_outlined,
                      ),
                      Positioned(
                        top: 8,
                        right: 8,
                        child: Container(
                          decoration: BoxDecoration(
                            color: Colors.black54,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: IconButton(
                            icon: const Icon(
                              Icons.delete_outline,
                              color: Colors.white,
                              size: 18,
                            ),
                            onPressed: () =>
                                setState(() => buf.projectImage = null),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ] else ...[
                InkWell(
                  onTap: () {
                    setState(() {
                      buf.projectImage = 'assets/images/site_survey.jpg';
                    });
                  },
                  borderRadius: BorderRadius.circular(12),
                  child: Container(
                    height: 86,
                    decoration: BoxDecoration(
                      color: const Color(0xFFF8FAFC),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: const Color(0xFFCBD5E1),
                        width: 1.2,
                      ),
                    ),
                    alignment: Alignment.center,
                    child: const Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          Icons.add_photo_alternate_outlined,
                          size: 26,
                          color: AppColors.primary,
                        ),
                        SizedBox(height: 5),
                        Text(
                          'Tap to attach plot or architectural rendering',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
              const SizedBox(height: 16),
              const Divider(color: AppColors.cardBorder),
              const SizedBox(height: 12),

              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Supporting Documents',
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w800,
                      color: AppColors.navy,
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 6,
                      vertical: 2,
                    ),
                    decoration: BoxDecoration(
                      color: const Color(0xFFF1F5F9),
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: const Text(
                      'PRIVATE',
                      style: TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.w700,
                        color: AppColors.textMuted,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 4),
              Text(
                'Attach architectural plans, survey maps, or BOQ files to share directly with ${contractor.name}.',
                style: const TextStyle(
                  fontSize: 12,
                  color: AppColors.textSecondary,
                ),
              ),
              const SizedBox(height: 10),
              if (buf.attachments.isNotEmpty) ...[
                ...buf.attachments.map(
                  (att) => Container(
                    margin: const EdgeInsets.only(bottom: 8),
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      color: const Color(0xFFF8FAFC),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: const Color(0xFFE2E8F0)),
                    ),
                    child: Row(
                      children: [
                        const Icon(
                          Icons.picture_as_pdf_outlined,
                          color: AppColors.primary,
                          size: 22,
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                att.name,
                                style: const TextStyle(
                                  fontSize: 12.5,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.navy,
                                ),
                              ),
                              Text(
                                'Direct request attachment · ${(att.sizeBytes / 1024).round()} KB',
                                style: const TextStyle(
                                  fontSize: 11,
                                  color: AppColors.textMuted,
                                ),
                              ),
                            ],
                          ),
                        ),
                        IconButton(
                          icon: const Icon(
                            Icons.close_rounded,
                            size: 18,
                            color: AppColors.textMuted,
                          ),
                          onPressed: () {
                            setState(() {
                              buf.attachments.removeWhere((a) => a.id == att.id);
                            });
                          },
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 6),
              ],
              OutlinedButton.icon(
                style: OutlinedButton.styleFrom(
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(10),
                  ),
                ),
                onPressed: () async {
                  final picked = await BuildZyncAttachmentPickerSheet.show(
                    context,
                    title: 'Attach Project Plan or Specification',
                    allowedTypes: const ['PDF', 'DWG', 'Photo'],
                    defaultFileName:
                        'Project-Plan-v${buf.attachments.length + 1}.pdf',
                  );
                  if (picked != null && mounted) {
                    setState(() {
                      buf.attachments.add(
                        ProjectAttachment(
                          id: 'att_${DateTime.now().millisecondsSinceEpoch}',
                          name: picked.name,
                          type: picked.type == 'Photo' ? 'photo' : 'document',
                          path: picked.assetPath,
                          sizeBytes: 2400000,
                          isSharedWithContractors: true,
                        ),
                      );
                    });
                  }
                },
                icon: const Icon(Icons.upload_file_rounded, size: 18),
                label: const Text('Add Document (PDF / DWG)'),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
