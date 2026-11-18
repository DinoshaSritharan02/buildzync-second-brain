import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../core/theme.dart';
import '../../data/models.dart';
import '../../shared/widgets.dart';
import '../../state/app_state.dart';

class TenderComposerScreen extends StatefulWidget {
  final String projectId;

  const TenderComposerScreen({super.key, required this.projectId});

  @override
  State<TenderComposerScreen> createState() => _TenderComposerScreenState();
}

class _TenderComposerScreenState extends State<TenderComposerScreen> {
  final Set<String> _selectedContractorIds = {};
  final Set<String> _sharedAttachmentIds = {};
  String _contractorFilter = 'location'; // 'location', 'saved', 'all'
  int _submissionDays = 5;
  int _acceptanceDays = 10;

  @override
  void initState() {
    super.initState();
    final appState = context.read<AppState>();
    final project = appState.getProjectById(widget.projectId);
    if (project != null) {
      for (final att in project.attachments) {
        if (att.isSharedWithContractors) {
          _sharedAttachmentIds.add(att.id);
        }
      }

      // Check if any contractors match the project location, otherwise default to saved or all
      final hasLocationMatch = appState.contractors.any(
        (c) => _matchesProjectLocation(c, project),
      );
      if (!hasLocationMatch) {
        _contractorFilter = appState.contractors.any((c) => c.isSaved)
            ? 'saved'
            : 'all';
      }
    }
  }

  bool _matchesProjectLocation(Contractor c, Project project) {
    final cLoc = c.location.toLowerCase();
    final pDist = project.district.toLowerCase();
    if (cLoc.contains(pDist) || pDist.contains(cLoc)) return true;
    if (pDist.contains('kandy') &&
        (cLoc.contains('central') || cLoc.contains('kandy'))) {
      return true;
    }
    if (pDist.contains('colombo') &&
        (cLoc.contains('western') || cLoc.contains('colombo'))) {
      return true;
    }
    if (pDist.contains('galle') &&
        (cLoc.contains('southern') || cLoc.contains('galle'))) {
      return true;
    }
    return false;
  }

  void _sendInvitations() {
    if (_selectedContractorIds.length < 2) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text(
            'Competitive tendering requires at least 2 contractors for bid comparison (Max 3). For a single contractor, use Direct Quote Request on their profile.',
          ),
          backgroundColor: AppColors.warning,
        ),
      );
      return;
    }

    if (_selectedContractorIds.length > 3) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Maximum 3 Contractors allowed per tender invitation.'),
        ),
      );
      return;
    }

    final appState = context.read<AppState>();
    final proj = appState.getProjectById(widget.projectId);
    if (proj != null) {
      final updatedAttachments = proj.attachments.map((att) {
        return att.copyWith(
          isSharedWithContractors: _sharedAttachmentIds.contains(att.id),
        );
      }).toList();
      appState.saveProject(proj.copyWith(attachments: updatedAttachments));
    }

    // Send invitations with owner-configured timelines
    appState.sendTenderInvitations(
      widget.projectId,
      _selectedContractorIds.toList(),
      submissionWindowDays: _submissionDays,
      acceptanceValidityDays: _acceptanceDays,
    );

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          'Sent tender invitations to ${_selectedContractorIds.length} Contractor(s). $_submissionDays-day quote deadline active.',
        ),
        backgroundColor: AppColors.success,
      ),
    );

    context.go('/project/${widget.projectId}/tenders/tracking');
  }

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final project = appState.getProjectById(widget.projectId);

    if (project == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Tender Composer')),
        body: const Center(child: Text('Project not found.')),
      );
    }

    // Compute contractor subsets
    final locationMatchedContractors = appState.contractors
        .where((c) => _matchesProjectLocation(c, project))
        .toList();
    final savedContractors = appState.contractors
        .where((c) => c.isSaved)
        .toList();

    List<Contractor> displayedContractors;
    if (_contractorFilter == 'location') {
      displayedContractors = locationMatchedContractors;
    } else if (_contractorFilter == 'saved') {
      displayedContractors = savedContractors;
    } else {
      displayedContractors = appState.contractors;
    }

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.navy,
        elevation: 0,
        title: const Text(
          'Tender Invitation Composer',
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
          physics: const ClampingScrollPhysics(),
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
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 3,
                          ),
                          decoration: BoxDecoration(
                            color: AppColors.primaryLight,
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            'SCOPE BASELINE v${project.scopeVersion}',
                            style: const TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                              color: AppColors.primary,
                              letterSpacing: 0.6,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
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
                      '${project.district} · Category: ${project.category}',
                      style: const TextStyle(
                        color: AppColors.textSecondary,
                        fontSize: 13,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Configurable Response & Acceptance Windows
                    Container(
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: const Color(0xFFF8FAFC),
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: const Color(0xFFE2E8F0)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: const [
                              Icon(
                                Icons.schedule_rounded,
                                color: AppColors.primary,
                                size: 18,
                              ),
                              SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  'Tender Response & Acceptance Deadlines',
                                  style: TextStyle(
                                    fontSize: 13,
                                    fontWeight: FontWeight.w700,
                                    color: AppColors.navy,
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 10),
                          const Text(
                            'Quotation Submission Deadline:',
                            style: TextStyle(
                              fontSize: 12,
                              color: AppColors.textSecondary,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Wrap(
                            spacing: 8,
                            runSpacing: 6,
                            children: [3, 5, 7, 14].map((days) {
                              final isSelected = _submissionDays == days;
                              return ChoiceChip(
                                label: Text(
                                  '$days Days${days == 5 ? " (Standard)" : ""}',
                                  style: TextStyle(
                                    fontSize: 11.5,
                                    fontWeight: isSelected
                                        ? FontWeight.w700
                                        : FontWeight.w500,
                                    color: isSelected
                                        ? Colors.white
                                        : AppColors.navy,
                                  ),
                                ),
                                selected: isSelected,
                                selectedColor: AppColors.primary,
                                backgroundColor: Colors.white,
                                onSelected: (_) =>
                                    setState(() => _submissionDays = days),
                              );
                            }).toList(),
                          ),
                          const SizedBox(height: 10),
                          const Text(
                            'Owner Award / Acceptance Closing Window:',
                            style: TextStyle(
                              fontSize: 12,
                              color: AppColors.textSecondary,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Wrap(
                            spacing: 8,
                            runSpacing: 6,
                            children: [5, 10, 14, 30].map((days) {
                              final isSelected = _acceptanceDays == days;
                              return ChoiceChip(
                                label: Text(
                                  '$days Days${days == 10 ? " (Standard)" : ""}',
                                  style: TextStyle(
                                    fontSize: 11.5,
                                    fontWeight: isSelected
                                        ? FontWeight.w700
                                        : FontWeight.w500,
                                    color: isSelected
                                        ? Colors.white
                                        : AppColors.navy,
                                  ),
                                ),
                                selected: isSelected,
                                selectedColor: AppColors.navy,
                                backgroundColor: Colors.white,
                                onSelected: (_) =>
                                    setState(() => _acceptanceDays = days),
                              );
                            }).toList(),
                          ),
                          const SizedBox(height: 8),
                          Container(
                            padding: const EdgeInsets.all(8),
                            decoration: BoxDecoration(
                              color: AppColors.primaryLight.withValues(
                                alpha: 0.15,
                              ),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Row(
                              children: [
                                const Icon(
                                  Icons.info_outline,
                                  size: 14,
                                  color: AppColors.primary,
                                ),
                                const SizedBox(width: 6),
                                Expanded(
                                  child: Text(
                                    'Contractors must quote within $_submissionDays days. Acceptance window expires in $_acceptanceDays days after dispatch.',
                                    style: const TextStyle(
                                      fontSize: 11,
                                      fontWeight: FontWeight.w600,
                                      color: AppColors.primary,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Selective Attachment Sharing
              if (project.attachments.isNotEmpty) ...[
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
                        'Select Shareable Attachments',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          color: AppColors.navy,
                        ),
                      ),
                      const SizedBox(height: 4),
                      const Text(
                        'Choose which uploaded documents will be disclosed to invited bidders.',
                        style: TextStyle(
                          fontSize: 12.5,
                          color: AppColors.textSecondary,
                        ),
                      ),
                      const SizedBox(height: 12),
                      ...project.attachments.map((att) {
                        final isShared = _sharedAttachmentIds.contains(att.id);
                        return Container(
                          margin: const EdgeInsets.only(bottom: 8),
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 8,
                          ),
                          decoration: BoxDecoration(
                            color: isShared
                                ? AppColors.primaryLight.withValues(alpha: 0.15)
                                : const Color(0xFFF8FAFC),
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(
                              color: isShared
                                  ? AppColors.primary
                                  : const Color(0xFFE2E8F0),
                            ),
                          ),
                          child: Row(
                            children: [
                              Checkbox(
                                value: isShared,
                                activeColor: AppColors.primary,
                                onChanged: (val) {
                                  setState(() {
                                    if (val == true) {
                                      _sharedAttachmentIds.add(att.id);
                                    } else {
                                      _sharedAttachmentIds.remove(att.id);
                                    }
                                  });
                                },
                              ),
                              const SizedBox(width: 6),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      att.name,
                                      style: const TextStyle(
                                        fontSize: 13.5,
                                        fontWeight: FontWeight.w700,
                                        color: AppColors.navy,
                                      ),
                                    ),
                                    Text(
                                      isShared
                                          ? 'Will be shared with bidders'
                                          : 'Private (Kept hidden)',
                                      style: TextStyle(
                                        fontSize: 11,
                                        fontWeight: FontWeight.w600,
                                        color: isShared
                                            ? AppColors.primary
                                            : AppColors.textMuted,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        );
                      }),
                    ],
                  ),
                ),
                const SizedBox(height: 16),
              ],

              // Contractor Selection (Max 3 Rule) with Location & Saved Filter Tabs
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
                        const Expanded(
                          child: Text(
                            'Select Contractors',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w800,
                              color: AppColors.navy,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 9,
                            vertical: 3,
                          ),
                          decoration: BoxDecoration(
                            color: _selectedContractorIds.length == 3
                                ? AppColors.primaryLight
                                : const Color(0xFFF1F5F9),
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Text(
                            '${_selectedContractorIds.length} of 3 Selected',
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              color: _selectedContractorIds.length >= 2
                                  ? AppColors.primary
                                  : AppColors.textSecondary,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Invite 2 or 3 verified Contractors for comparative bidding (Min 2 required). For a single contractor, use Direct Quote Request on their profile.',
                      style: TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Filter Options: Location Match | Saved Shortlist | All Verified
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      physics: const ClampingScrollPhysics(),
                      child: Row(
                        children: [
                          _buildFilterChip(
                            icon: Icons.location_on,
                            label:
                                'Location: ${project.district} (${locationMatchedContractors.length})',
                            isSelected: _contractorFilter == 'location',
                            onTap: () =>
                                setState(() => _contractorFilter = 'location'),
                          ),
                          const SizedBox(width: 8),
                          _buildFilterChip(
                            icon: Icons.bookmark,
                            label: 'Saved (${savedContractors.length})',
                            isSelected: _contractorFilter == 'saved',
                            onTap: () =>
                                setState(() => _contractorFilter = 'saved'),
                          ),
                          const SizedBox(width: 8),
                          _buildFilterChip(
                            icon: Icons.people_outline,
                            label: 'All (${appState.contractors.length})',
                            isSelected: _contractorFilter == 'all',
                            onTap: () =>
                                setState(() => _contractorFilter = 'all'),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Contractor list or empty filter state
                    if (displayedContractors.isEmpty) ...[
                      Container(
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: const Color(0xFFF8FAFC),
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(color: AppColors.cardBorder),
                        ),
                        child: Column(
                          children: [
                            const Icon(
                              Icons.search_off_rounded,
                              size: 32,
                              color: AppColors.textMuted,
                            ),
                            const SizedBox(height: 8),
                            Text(
                              _contractorFilter == 'saved'
                                  ? 'No saved contractors yet.'
                                  : 'No contractors directly located in ${project.district}.',
                              textAlign: TextAlign.center,
                              style: const TextStyle(
                                fontSize: 13,
                                color: AppColors.textSecondary,
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                            const SizedBox(height: 10),
                            OutlinedButton(
                              style: OutlinedButton.styleFrom(
                                side: const BorderSide(
                                  color: AppColors.primary,
                                ),
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(10),
                                ),
                              ),
                              onPressed: () =>
                                  setState(() => _contractorFilter = 'all'),
                              child: const Text(
                                'View All Verified Contractors',
                                style: TextStyle(
                                  color: AppColors.primary,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ] else ...[
                      ...displayedContractors.map((c) {
                        final isSelected = _selectedContractorIds.contains(
                          c.id,
                        );
                        final isBlocked =
                            !isSelected && _selectedContractorIds.length >= 3;
                        final isLocMatch = _matchesProjectLocation(c, project);

                        return Container(
                          margin: const EdgeInsets.only(bottom: 10),
                          decoration: BoxDecoration(
                            border: Border.all(
                              color: isSelected
                                  ? AppColors.primary
                                  : const Color(0xFFE2E8F0),
                              width: isSelected ? 1.6 : 1.0,
                            ),
                            borderRadius: BorderRadius.circular(14),
                            color: isSelected
                                ? AppColors.primaryLight.withValues(alpha: 0.15)
                                : Colors.white,
                            boxShadow: const [
                              BoxShadow(
                                color: Color(0x04000000),
                                blurRadius: 6,
                                offset: Offset(0, 2),
                              ),
                            ],
                          ),
                          child: InkWell(
                            onTap: isBlocked
                                ? () {
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      const SnackBar(
                                        content: Text(
                                          'Maximum 3 Contractors can be invited at a time.',
                                        ),
                                      ),
                                    );
                                  }
                                : () {
                                    setState(() {
                                      if (isSelected) {
                                        _selectedContractorIds.remove(c.id);
                                      } else {
                                        _selectedContractorIds.add(c.id);
                                      }
                                    });
                                  },
                            borderRadius: BorderRadius.circular(14),
                            child: Padding(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 10,
                              ),
                              child: Row(
                                crossAxisAlignment: CrossAxisAlignment.center,
                                children: [
                                  Checkbox(
                                    value: isSelected,
                                    activeColor: AppColors.primary,
                                    onChanged: isBlocked
                                        ? null
                                        : (val) {
                                            setState(() {
                                              if (val == true) {
                                                if (_selectedContractorIds
                                                        .length <
                                                    3) {
                                                  _selectedContractorIds.add(
                                                    c.id,
                                                  );
                                                }
                                              } else {
                                                _selectedContractorIds.remove(
                                                  c.id,
                                                );
                                              }
                                            });
                                          },
                                  ),
                                  // Bounded image with safe fallback
                                  SafeAssetImage(
                                    assetPath: c.thumbnail,
                                    width: 52,
                                    height: 52,
                                    fit: BoxFit.cover,
                                    borderRadius: 10,
                                    fallbackIcon: Icons.business,
                                  ),
                                  const SizedBox(width: 12),
                                  // Bounded text details column
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Row(
                                          children: [
                                            Expanded(
                                              child: Text(
                                                c.name,
                                                style: TextStyle(
                                                  fontWeight: FontWeight.w800,
                                                  fontSize: 14.5,
                                                  color: isBlocked
                                                      ? AppColors.textMuted
                                                      : AppColors.navy,
                                                ),
                                                maxLines: 1,
                                                overflow: TextOverflow.ellipsis,
                                              ),
                                            ),
                                            Row(
                                              mainAxisSize: MainAxisSize.min,
                                              children: [
                                                const Icon(
                                                  Icons.star,
                                                  color: Color(0xFFF59E0B),
                                                  size: 14,
                                                ),
                                                const SizedBox(width: 2),
                                                Text(
                                                  c.rating.toStringAsFixed(1),
                                                  style: const TextStyle(
                                                    fontSize: 12,
                                                    fontWeight: FontWeight.w700,
                                                    color: AppColors.navy,
                                                  ),
                                                ),
                                              ],
                                            ),
                                          ],
                                        ),
                                        const SizedBox(height: 3),
                                        Text(
                                          '${c.location} · ${c.cidaGrade}',
                                          style: TextStyle(
                                            fontSize: 11.5,
                                            color: isBlocked
                                                ? AppColors.textMuted
                                                : AppColors.textSecondary,
                                          ),
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                        ),
                                        const SizedBox(height: 6),
                                        // Location match and Saved tags
                                        Wrap(
                                          spacing: 6,
                                          runSpacing: 4,
                                          children: [
                                            if (isLocMatch)
                                              Container(
                                                padding:
                                                    const EdgeInsets.symmetric(
                                                      horizontal: 6,
                                                      vertical: 2,
                                                    ),
                                                decoration: BoxDecoration(
                                                  color: const Color(
                                                    0xFFDCFCE7,
                                                  ),
                                                  borderRadius:
                                                      BorderRadius.circular(4),
                                                ),
                                                child: Text(
                                                  '📍 ${project.district} Location Match',
                                                  style: const TextStyle(
                                                    fontSize: 10,
                                                    fontWeight: FontWeight.w700,
                                                    color: Color(0xFF166534),
                                                  ),
                                                ),
                                              ),
                                            if (c.isSaved)
                                              Container(
                                                padding:
                                                    const EdgeInsets.symmetric(
                                                      horizontal: 6,
                                                      vertical: 2,
                                                    ),
                                                decoration: BoxDecoration(
                                                  color: const Color(
                                                    0xFFFEF3C7,
                                                  ),
                                                  borderRadius:
                                                      BorderRadius.circular(4),
                                                ),
                                                child: const Text(
                                                  '⭐ Saved',
                                                  style: TextStyle(
                                                    fontSize: 10,
                                                    fontWeight: FontWeight.w700,
                                                    color: Color(0xFF92400E),
                                                  ),
                                                ),
                                              ),
                                          ],
                                        ),
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        );
                      }),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: 24),

              // Submit Tender Button
              BuildZyncButton(
                onPressed: _sendInvitations,
                text: _selectedContractorIds.length < 2
                    ? 'Select at least 2 Contractors (${_selectedContractorIds.length}/3)'
                    : 'Dispatch Invitations (${_selectedContractorIds.length}/3)',
                icon: Icons.send_rounded,
              ),
              const SizedBox(height: 32),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildFilterChip({
    required IconData icon,
    required String label,
    required bool isSelected,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(10),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primary : const Color(0xFFF8FAFC),
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
            color: isSelected ? AppColors.primary : AppColors.cardBorder,
            width: 1.2,
          ),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              icon,
              size: 14,
              color: isSelected ? Colors.white : AppColors.textSecondary,
            ),
            const SizedBox(width: 6),
            Text(
              label,
              style: TextStyle(
                fontSize: 12,
                fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                color: isSelected ? Colors.white : AppColors.navy,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
