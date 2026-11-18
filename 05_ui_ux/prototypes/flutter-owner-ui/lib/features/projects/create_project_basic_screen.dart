import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../core/pre_award_ai_service.dart';
import '../../core/theme.dart';
import '../../data/models.dart';
import '../../shared/pre_award_ai_widgets.dart';
import '../../shared/widgets.dart';
import '../../state/app_state.dart';

class CreateProjectBasicScreen extends StatefulWidget {
  final String? existingDraftId;

  const CreateProjectBasicScreen({super.key, this.existingDraftId});

  @override
  State<CreateProjectBasicScreen> createState() =>
      _CreateProjectBasicScreenState();
}

class _CreateProjectBasicScreenState extends State<CreateProjectBasicScreen> {
  final _titleController = TextEditingController();
  final _districtController = TextEditingController(text: 'Kandy, Sri Lanka');
  final _addressController = TextEditingController();
  final _sizeController = TextEditingController();
  final _scopeController = TextEditingController();

  String _selectedCategory = 'Residential';
  String? _selectedImage;
  List<ProjectAttachment> _attachments = [];

  final List<String> _categories = const [
    'Residential',
    'Renovation',
    'Commercial',
    'Eco Villa',
    'Steel Framing',
  ];

  @override
  void initState() {
    super.initState();
    if (widget.existingDraftId != null) {
      final appState = context.read<AppState>();
      final existing = appState.getProjectById(widget.existingDraftId!);
      if (existing != null) {
        _titleController.text = existing.title;
        _districtController.text = existing.district;
        _addressController.text = existing.privateSiteAddress;
        _sizeController.text = existing.sizeDescription;
        _scopeController.text = existing.scopeSummary;
        _selectedCategory = existing.category;
        _selectedImage = existing.projectImage;
        _attachments = List.from(existing.attachments);
      }
    }
  }

  @override
  void dispose() {
    _titleController.dispose();
    _districtController.dispose();
    _addressController.dispose();
    _sizeController.dispose();
    _scopeController.dispose();
    super.dispose();
  }

  void _saveDraftAndExit() {
    final proj = _buildProject(ProjectStatus.draft);
    context.read<AppState>().saveProject(proj);
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Project draft saved to your private portfolio.'),
      ),
    );
    context.go('/my-projects');
  }

  void _proceedToFinance() {
    if (_titleController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a project title.')),
      );
      return;
    }
    final proj = _buildProject(ProjectStatus.draft);
    context.read<AppState>().saveProject(proj);
    context.push('/project/${proj.id}/create/finance');
  }

  Project _buildProject(ProjectStatus status) {
    final id =
        widget.existingDraftId ??
        'proj_${DateTime.now().millisecondsSinceEpoch}';
    return Project(
      id: id,
      title: _titleController.text.isNotEmpty
          ? _titleController.text
          : 'New Construction Project',
      category: _selectedCategory,
      district: _districtController.text.isNotEmpty
          ? _districtController.text
          : 'Kandy, Sri Lanka',
      privateSiteAddress: _addressController.text.isNotEmpty
          ? _addressController.text
          : 'Site Address Private',
      sizeDescription: _sizeController.text.isNotEmpty
          ? _sizeController.text
          : '2,800 sq.ft',
      scopeSummary: _scopeController.text.isNotEmpty
          ? _scopeController.text
          : 'Complete two-storey structure with modern architectural finishes.',
      ownerBudgetLkr: 18500000,
      requestedStartDate: DateTime(2026, 12, 1),
      status: status,
      projectImage: _selectedImage,
      attachments: _attachments,
      lastUpdated: DateTime.now(),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.navy,
        elevation: 0,
        title: const Text(
          'Create Project',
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
              // Step Progress Header (Step 1 of 2)
              _buildStepperHeader(),
              const SizedBox(height: 16),

              // Basic Project Form Card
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
                      'Project Type & Scope',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                        color: AppColors.navy,
                      ),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Choose the building category and enter initial specifications.',
                      style: TextStyle(
                        fontSize: 12.5,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Category Pill Switcher
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: Row(
                        children: _categories.map((cat) {
                          final isSelected = _selectedCategory == cat;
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
                                  setState(() => _selectedCategory = cat),
                            ),
                          );
                        }).toList(),
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Project Title
                    TextField(
                      controller: _titleController,
                      style: const TextStyle(
                        fontSize: 14.5,
                        color: AppColors.navy,
                        fontWeight: FontWeight.w600,
                      ),
                      decoration: InputDecoration(
                        labelText: 'Project Title *',
                        hintText: 'e.g. HillSide Residence',
                        prefixIcon: const Icon(
                          Icons.home_work_outlined,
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
                    const SizedBox(height: 14),

                    // District / Area
                    TextField(
                      controller: _districtController,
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
                        fillColor: const Color(0xFFFAFAFA),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: const BorderSide(
                            color: AppColors.cardBorder,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Exact Site Address (Private) Card Container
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
                          Row(
                            children: const [
                              Icon(
                                Icons.lock_outline_rounded,
                                size: 16,
                                color: AppColors.primary,
                              ),
                              SizedBox(width: 6),
                              Text(
                                'Private Site Address (Confidential)',
                                style: TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.navy,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 3),
                          const Text(
                            'Your exact plot address is never published publicly or visible to untendered contractors.',
                            style: TextStyle(
                              fontSize: 11,
                              color: AppColors.textMuted,
                            ),
                          ),
                          const SizedBox(height: 8),
                          TextField(
                            controller: _addressController,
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
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Estimated Size / Scale
                    TextField(
                      controller: _sizeController,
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
                        fillColor: const Color(0xFFFAFAFA),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: const BorderSide(
                            color: AppColors.cardBorder,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Scope of Work Description + AI Brief Writer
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
                          category: _selectedCategory,
                          district: _districtController.text,
                          sizeDescription: _sizeController.text,
                          currentScope: _scopeController.text,
                          onApplyDraft: (draft) {
                            setState(() {
                              if (_titleController.text.trim().isEmpty) {
                                _titleController.text = draft.suggestedTitle;
                              }
                              if (_sizeController.text.trim().isEmpty) {
                                _sizeController.text = draft.suggestedSize;
                              }
                              _scopeController.text = draft.structuredScope;
                            });
                          },
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    TextField(
                      controller: _scopeController,
                      maxLines: 3,
                      style: const TextStyle(
                        fontSize: 13.5,
                        color: AppColors.navy,
                        height: 1.4,
                      ),
                      decoration: InputDecoration(
                        labelText: 'Scope of Work / Key Requirements',
                        hintText: 'Specify structural frames, brick masonry, plumbing, electrical, and finish levels.',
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
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Project Concept Image Section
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
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'Project Cover Photo',
                          style: TextStyle(
                            fontSize: 15.5,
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
                      'Helps invited contractors visualize your plot and architectural design.',
                      style: TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 12),
                    if (_selectedImage != null) ...[
                      ClipRRect(
                        borderRadius: BorderRadius.circular(12),
                        child: Stack(
                          children: [
                            SafeAssetImage(
                              assetPath: _selectedImage,
                              height: 160,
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
                                      setState(() => _selectedImage = null),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 8),
                      TextButton.icon(
                        onPressed: () {
                          setState(() {
                            _selectedImage = 'assets/images/site_survey.jpg';
                          });
                        },
                        icon: const Icon(Icons.refresh, size: 16),
                        label: const Text('Change Sample Photo'),
                      ),
                    ] else ...[
                      InkWell(
                        onTap: () {
                          setState(() {
                            _selectedImage = 'assets/images/site_survey.jpg';
                          });
                        },
                        borderRadius: BorderRadius.circular(12),
                        child: Container(
                          height: 100,
                          decoration: BoxDecoration(
                            color: const Color(0xFFF8FAFC),
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(
                              color: const Color(0xFFCBD5E1),
                              style: BorderStyle.solid,
                              width: 1.2,
                            ),
                          ),
                          alignment: Alignment.center,
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: const [
                              Icon(
                                Icons.add_photo_alternate_outlined,
                                size: 28,
                                color: AppColors.primary,
                              ),
                              SizedBox(height: 6),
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
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Supporting Documents Section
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
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'Supporting Documents',
                          style: TextStyle(
                            fontSize: 15.5,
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
                    const Text(
                      'Attach concept plans, survey maps or BOQ drafts. Documents remain confidential until tender authorization.',
                      style: TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 12),
                    if (_attachments.isNotEmpty) ...[
                      ..._attachments.map(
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
                                size: 24,
                              ),
                              const SizedBox(width: 10),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      att.name,
                                      style: const TextStyle(
                                        fontSize: 13,
                                        fontWeight: FontWeight.w700,
                                        color: AppColors.navy,
                                      ),
                                    ),
                                    Text(
                                      'Private reference · ${(att.sizeBytes / 1024).round()} KB',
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
                                    _attachments.removeWhere(
                                      (a) => a.id == att.id,
                                    );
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
                          defaultFileName: 'Project-Plan-v${_attachments.length + 1}.pdf',
                        );
                        if (picked != null && mounted) {
                          setState(() {
                            _attachments.add(
                              ProjectAttachment(
                                id: 'att_${DateTime.now().millisecondsSinceEpoch}',
                                name: picked.name,
                                type: picked.type == 'Photo' ? 'photo' : 'document',
                                path: picked.assetPath,
                                sizeBytes: 2400000,
                                isSharedWithContractors: false,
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
              const SizedBox(height: 24),

              // Action Buttons
              BuildZyncButton(
                text: 'Next: Financial Details',
                icon: Icons.arrow_forward_rounded,
                onPressed: _proceedToFinance,
              ),
              const SizedBox(height: 12),

              BuildZyncButton(
                text: 'Save Draft & Exit',
                icon: Icons.save_outlined,
                isOutlined: true,
                onPressed: _saveDraftAndExit,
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
          _buildStepPill('1', 'Basic Details', true),
          const SizedBox(width: 8),
          Expanded(child: Container(height: 2, color: AppColors.primary)),
          const SizedBox(width: 8),
          _buildStepPill('2', 'Financials', false),
        ],
      ),
    );
  }

  Widget _buildStepPill(String number, String label, bool isActive) {
    return Row(
      children: [
        Container(
          width: 24,
          height: 24,
          decoration: BoxDecoration(
            color: isActive ? AppColors.primary : const Color(0xFFE2E8F0),
            shape: BoxShape.circle,
          ),
          alignment: Alignment.center,
          child: Text(
            number,
            style: TextStyle(
              color: isActive ? Colors.white : AppColors.textMuted,
              fontWeight: FontWeight.w700,
              fontSize: 12,
            ),
          ),
        ),
        const SizedBox(width: 6),
        Text(
          label,
          style: TextStyle(
            fontSize: 12.5,
            fontWeight: isActive ? FontWeight.w700 : FontWeight.w500,
            color: isActive ? AppColors.navy : AppColors.textMuted,
          ),
        ),
      ],
    );
  }
}
