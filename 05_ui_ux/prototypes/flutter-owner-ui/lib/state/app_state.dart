import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../data/models.dart';
import '../data/seed_data.dart';

class AppState extends ChangeNotifier {
  UserProfile _currentUser = SeedData.activeOwner;
  String _currentLocale = 'en';
  DateTime _virtualClock = DateTime(2026, 11, 10, 13, 0);

  // Entities in memory (connected & synchronized)
  List<Contractor> _contractors = [];
  List<Project> _projects = [];
  List<TenderInvitation> _invitations = [];
  List<Quotation> _quotations = [];
  List<Agreement> _agreements = [];
  List<PublishedDocument> _documents = [];
  List<Milestone> _milestones = [];
  List<MilestoneTask> _milestoneTasks = [];
  List<MilestoneClaim> _claims = [];
  List<ExternalPaymentRecord> _payments = [];
  List<OwnerDecisionItem> _decisions = [];
  List<VariationRequest> _variations = [];
  List<DigitalHandover> _handovers = [];
  List<AppNotification> _notifications = [];
  List<ChatMessage> _messages = [];

  // Temporary preserved intent for guest-to-login transitions
  String? _intendedPostAuthRoute;

  AppState() {
    _initializeData();
  }

  // Getters
  UserProfile get currentUser => _currentUser;
  bool get isAuthenticated => _currentUser.isAuthenticated;
  bool get isGuest => _currentUser.isGuest;
  String get currentLocale => _currentLocale;
  DateTime get virtualClock => _virtualClock;
  String? get intendedPostAuthRoute => _intendedPostAuthRoute;

  List<Contractor> get contractors => List.unmodifiable(_contractors);
  List<Contractor> get savedContractors =>
      _contractors.where((c) => c.isSaved).toList();
  List<Project> get projects => List.unmodifiable(_projects);
  List<TenderInvitation> get invitations => List.unmodifiable(_invitations);
  List<Quotation> get quotations => List.unmodifiable(_quotations);
  List<Agreement> get agreements => List.unmodifiable(_agreements);

  void addAgreement(Agreement agreement) {
    _agreements.add(agreement);
    notifyListeners();
  }

  List<PublishedDocument> get documents => List.unmodifiable(_documents);
  List<Milestone> get milestones => List.unmodifiable(_milestones);
  List<MilestoneTask> get milestoneTasks => List.unmodifiable(_milestoneTasks);
  List<MilestoneTask> tasksForMilestone(String milestoneId) =>
      _milestoneTasks.where((t) => t.milestoneId == milestoneId).toList();
  List<MilestoneClaim> get claims => List.unmodifiable(_claims);
  List<ExternalPaymentRecord> get payments => List.unmodifiable(_payments);
  List<OwnerDecisionItem> get decisions => List.unmodifiable(_decisions);
  List<VariationRequest> get variations => List.unmodifiable(_variations);
  List<DigitalHandover> get handovers => List.unmodifiable(_handovers);
  List<AppNotification> get notifications => List.unmodifiable(_notifications);
  List<ChatMessage> get messages => List.unmodifiable(_messages);

  int get unreadNotificationCount =>
      _notifications.where((n) => !n.isRead).length;

  void _initializeData() {
    _contractors = SeedData.contractors;
    _projects = SeedData.projects;
    _invitations = SeedData.tenderInvitations;
    _quotations = SeedData.quotations;
    _agreements = SeedData.agreements;
    _documents = SeedData.documents;
    _milestones = SeedData.milestones;
    _milestoneTasks = SeedData.milestoneTasks;
    _claims = SeedData.claims;
    _payments = SeedData.paymentRecords;
    _decisions = SeedData.decisions;
    _variations = SeedData.variations;
    _handovers = SeedData.handovers;
    _notifications = SeedData.notifications;
    _messages = SeedData.initialMessages;
  }

  // Locale switching with persistence
  Future<void> setLocale(String langCode) async {
    _currentLocale = langCode;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('selected_locale', langCode);
  }

  Future<void> loadPersistedSettings() async {
    final prefs = await SharedPreferences.getInstance();
    final savedLocale = prefs.getString('selected_locale');
    if (savedLocale != null) {
      _currentLocale = savedLocale;
      notifyListeners();
    }
  }

  // Auth Operations
  void setGuestSession([String? intendedRoute]) {
    _currentUser = UserProfile.guest();
    _intendedPostAuthRoute = intendedRoute;
    notifyListeners();
  }

  void loginOwner([String? name, String? email]) {
    _currentUser = UserProfile(
      id: 'owner_charan',
      name: name ?? 'Charan Perera',
      email: email ?? 'charan.owner@buildzync.com',
      phone: '+94 77 123 4567',
      address: 'No. 42, Richmond Hill Road, Kandy',
      nicNumber: '198523401928',
      cidaOwnerId: 'BZ-OWN-8821',
      isAuthenticated: true,
      isGuest: false,
    );
    notifyListeners();
  }

  void updateUserProfile({
    String? name,
    String? email,
    String? phone,
    String? address,
    String? nicNumber,
    String? profilePhoto,
  }) {
    _currentUser = _currentUser.copyWith(
      name: name,
      email: email,
      phone: phone,
      address: address,
      nicNumber: nicNumber,
      profilePhoto: profilePhoto,
    );
    notifyListeners();
  }

  void clearIntendedRoute() {
    _intendedPostAuthRoute = null;
    notifyListeners();
  }

  void signOut() {
    _currentUser = UserProfile.guest();
    _intendedPostAuthRoute = null;
    notifyListeners();
  }

  // Reference Clock & Invitation Expiry Evaluation
  void advanceClockByDays(int days) {
    _virtualClock = _virtualClock.add(Duration(days: days));
    // Check for tender invitation expiries
    for (int i = 0; i < _invitations.length; i++) {
      if (_invitations[i].status == InvitationStatus.pendingResponse &&
          _virtualClock.isAfter(_invitations[i].expiresAt)) {
        _invitations[i] = _invitations[i].copyWith(
          status: InvitationStatus.expired,
        );
      }
    }
    notifyListeners();
  }

  void resetClock() {
    _virtualClock = DateTime(2026, 11, 10, 13, 0);
    notifyListeners();
  }

  void resetWorkspaceState() {
    _initializeData();
    _currentUser = SeedData.activeOwner;
    _virtualClock = DateTime(2026, 11, 10, 13, 0);
    notifyListeners();
  }

  // Contractor Shortlist (Favorite) Operations
  void toggleSaveContractor(String contractorId) {
    final idx = _contractors.indexWhere((c) => c.id == contractorId);
    if (idx != -1) {
      final updated = _contractors[idx].copyWith(
        isSaved: !_contractors[idx].isSaved,
      );
      _contractors[idx] = updated;
      notifyListeners();
    }
  }

  // Project Creation & Intake
  void saveProject(Project project) {
    final idx = _projects.indexWhere((p) => p.id == project.id);
    if (idx != -1) {
      _projects[idx] = project;
    } else {
      _projects.add(project);
    }
    notifyListeners();
  }

  Project? getProjectById(String id) {
    try {
      return _projects.firstWhere((p) => p.id == id);
    } catch (_) {
      return null;
    }
  }

  // Tender Operations
  bool canInviteContractor(String projectId, String contractorId) {
    final existing = _invitations.where(
      (i) => i.projectId == projectId && i.contractorId == contractorId,
    );
    if (existing.isNotEmpty) return false;
    final count = _invitations
        .where(
          (i) =>
              i.projectId == projectId &&
              i.status != InvitationStatus.cancelled,
        )
        .length;
    return count < 3;
  }

  bool sendTenderInvitations(
    String projectId,
    List<String> contractorIds, {
    int submissionWindowDays = 5,
    int acceptanceValidityDays = 10,
  }) {
    if (contractorIds.length < 2 || contractorIds.length > 3) {
      return false;
    }
    final proj = getProjectById(projectId);
    if (proj == null) return false;

    for (final cId in contractorIds) {
      final contractor = _contractors.firstWhere((c) => c.id == cId);
      final inv = TenderInvitation(
        id: 'inv_${DateTime.now().millisecondsSinceEpoch}_$cId',
        projectId: projectId,
        contractorId: cId,
        contractorName: contractor.name,
        contractorLocation: contractor.location,
        scopeVersion: proj.scopeVersion,
        sentAt: _virtualClock,
        expiresAt: _virtualClock.add(Duration(days: submissionWindowDays)),
        status: InvitationStatus.pendingResponse,
      );
      _invitations.add(inv);
    }

    saveProject(proj.copyWith(status: ProjectStatus.tendering));
    notifyListeners();
    return true;
  }

  void cancelTenderInvitation(String invitationId, String reason) {
    final idx = _invitations.indexWhere((i) => i.id == invitationId);
    if (idx != -1) {
      _invitations[idx] = _invitations[idx].copyWith(
        status: InvitationStatus.cancelled,
        cancellationReason: reason,
      );
      notifyListeners();
    }
  }

  void issueTenderAddendum(String projectId, String addendumNotes) {
    final proj = getProjectById(projectId);
    if (proj == null) return;
    final updatedVersion = proj.scopeVersion + 1;
    saveProject(
      proj.copyWith(
        scopeVersion: updatedVersion,
        scopeSummary:
            '${proj.scopeSummary}\n[Addendum v$updatedVersion]: $addendumNotes',
        lastUpdated: _virtualClock,
      ),
    );
    notifyListeners();
  }

  // Quotation & Clarification Operations
  void addQuotationClarification(String quoteId, String message) {
    final idx = _quotations.indexWhere((q) => q.id == quoteId);
    if (idx != -1) {
      final updatedList = List<String>.from(
        _quotations[idx].clarificationMessages,
      )..add('Owner: $message');
      _quotations[idx] = _quotations[idx].copyWith(
        clarificationMessages: updatedList,
      );
      notifyListeners();
    }
  }

  // Agreement Operations
  Agreement getOrCreateAgreement({
    required String projectId,
    required String contractorId,
    required int agreedTotalLkr,
    String? agreementDocumentName,
  }) {
    final existingIdx = _agreements.indexWhere((a) => a.projectId == projectId);
    if (existingIdx != -1) {
      return _agreements[existingIdx];
    }
    final contractor = _contractors.firstWhere(
      (c) => c.id == contractorId,
      orElse: () => _contractors.first,
    );
    final newAgr = Agreement(
      id: 'agr_${DateTime.now().millisecondsSinceEpoch}',
      projectId: projectId,
      contractorId: contractor.id,
      contractorName: contractor.name,
      version: 1,
      agreedTotalLkr: agreedTotalLkr,
      agreementDocumentName:
          agreementDocumentName ?? 'Standard-CIDA-Agreement-v1.pdf',
    );
    _agreements.add(newAgr);
    notifyListeners();
    return newAgr;
  }

  Map<String, String> createDirectContractorRequest({
    required String contractorId,
    required String projectTitle,
    required String category,
    required String district,
    String? privateSiteAddress,
    String? sizeDescription,
    required String scopeSummary,
    required int estimatedBudgetLkr,
    required bool isBudgetDisclosed,
    DateTime? requestedStartDate,
    int? requestedDurationMonths,
    DateTime? targetCompletionDate,
    String? projectImage,
    List<ProjectAttachment>? attachments,
    String? existingProjectId,
  }) {
    final contractor = _contractors.firstWhere(
      (c) => c.id == contractorId,
      orElse: () => _contractors.first,
    );

    final String projectId = existingProjectId ??
        'proj_dir_${DateTime.now().millisecondsSinceEpoch}';
    Project? project =
        existingProjectId != null ? getProjectById(existingProjectId) : null;

    if (project == null) {
      final startDate =
          requestedStartDate ?? _virtualClock.add(const Duration(days: 14));
      final durationMonths = requestedDurationMonths ?? 12;
      final endDate = targetCompletionDate ??
          DateTime(startDate.year, startDate.month + durationMonths, startDate.day);

      project = Project(
        id: projectId,
        title: projectTitle.isNotEmpty
            ? projectTitle
            : 'Direct Project - ${contractor.name}',
        category: category.isNotEmpty ? category : 'Residential',
        district: district.isNotEmpty ? district : contractor.location,
        privateSiteAddress:
            privateSiteAddress != null && privateSiteAddress.trim().isNotEmpty
                ? privateSiteAddress.trim()
                : 'Site Address Private',
        sizeDescription:
            sizeDescription != null && sizeDescription.trim().isNotEmpty
                ? sizeDescription.trim()
                : '2,800 sq.ft (2 Storey)',
        scopeSummary: scopeSummary.isNotEmpty
            ? scopeSummary
            : 'Direct turnkey construction contract with ${contractor.name}',
        ownerBudgetLkr: estimatedBudgetLkr > 0 ? estimatedBudgetLkr : 18500000,
        isBudgetDisclosed: isBudgetDisclosed,
        requestedStartDate: startDate,
        requestedDurationMonths: durationMonths,
        targetCompletionDate: endDate,
        status: ProjectStatus.directRequest,
        awardedContractorId: contractor.id,
        awardedContractorName: contractor.name,
        projectImage: projectImage,
        attachments: attachments ?? const [],
        lastUpdated: _virtualClock,
      );
      saveProject(project);
    } else {
      project = project.copyWith(
        title: projectTitle.isNotEmpty ? projectTitle : project.title,
        category: category.isNotEmpty ? category : project.category,
        district: district.isNotEmpty ? district : project.district,
        privateSiteAddress:
            privateSiteAddress != null && privateSiteAddress.trim().isNotEmpty
                ? privateSiteAddress.trim()
                : project.privateSiteAddress,
        sizeDescription:
            sizeDescription != null && sizeDescription.trim().isNotEmpty
                ? sizeDescription.trim()
                : project.sizeDescription,
        scopeSummary:
            scopeSummary.isNotEmpty ? scopeSummary : project.scopeSummary,
        ownerBudgetLkr: estimatedBudgetLkr > 0
            ? estimatedBudgetLkr
            : project.ownerBudgetLkr,
        isBudgetDisclosed: isBudgetDisclosed,
        requestedStartDate: requestedStartDate ?? project.requestedStartDate,
        requestedDurationMonths:
            requestedDurationMonths ?? project.requestedDurationMonths,
        targetCompletionDate:
            targetCompletionDate ?? project.targetCompletionDate,
        projectImage: projectImage ?? project.projectImage,
        attachments: attachments ?? project.attachments,
        status: ProjectStatus.directRequest,
        awardedContractorId: contractor.id,
        awardedContractorName: contractor.name,
        lastUpdated: _virtualClock,
      );
      saveProject(project);
    }

    final invId = 'inv_dir_${DateTime.now().millisecondsSinceEpoch}_${contractor.id}';
    final existingInvIdx = _invitations.indexWhere(
      (i) => i.projectId == projectId && i.contractorId == contractor.id,
    );
    if (existingInvIdx == -1) {
      _invitations.add(
        TenderInvitation(
          id: invId,
          projectId: projectId,
          contractorId: contractor.id,
          contractorName: contractor.name,
          contractorLocation: contractor.location,
          scopeVersion: project.scopeVersion,
          sentAt: _virtualClock,
          expiresAt: _virtualClock.add(const Duration(days: 5)),
          status: InvitationStatus.pendingResponse,
        ),
      );
    }

    _notifications.insert(
      0,
      AppNotification(
        id: 'notif_dir_${DateTime.now().millisecondsSinceEpoch}',
        title: 'Direct Quotation Request Sent',
        message:
            'Request sent to ${contractor.name} for ${project.title}. Response window: 5 days.',
        category: 'Tender',
        targetRoute: '/project/$projectId/tenders',
        relatedEntityId: projectId,
        timestamp: _virtualClock,
        isRead: false,
      ),
    );

    notifyListeners();
    return {
      'projectId': projectId,
      'invitationId': invId,
    };
  }

  void cancelDirectContractorRequest(String projectId) {
    final proj = getProjectById(projectId);
    if (proj != null) {
      saveProject(proj.copyWith(
        status: ProjectStatus.draft,
        awardedContractorId: null,
        awardedContractorName: null,
        lastUpdated: _virtualClock,
      ));
      for (int i = 0; i < _invitations.length; i++) {
        if (_invitations[i].projectId == projectId &&
            (_invitations[i].status == InvitationStatus.pendingResponse ||
                _invitations[i].status == InvitationStatus.accepted)) {
          _invitations[i] = _invitations[i].copyWith(
            status: InvitationStatus.cancelled,
            cancellationReason: 'Rejected / Cancelled by Project Owner',
          );
        }
      }
      _quotations.removeWhere((q) => q.projectId == projectId);
      notifyListeners();
    }
  }

  void confirmOwnerAgreement(String agreementId) {
    final idx = _agreements.indexWhere((a) => a.id == agreementId);
    if (idx != -1) {
      final agr = _agreements[idx].copyWith(
        ownerConfirmed: true,
        ownerConfirmedAt: _virtualClock,
      );
      _agreements[idx] = agr;
      _checkProjectActivation(agr);
      notifyListeners();
    }
  }

  void _checkProjectActivation(Agreement agr) {
    if (agr.ownerConfirmed && agr.contractorConfirmed) {
      final aIdx = _agreements.indexWhere((a) => a.id == agr.id);
      if (aIdx != -1 && !_agreements[aIdx].isActivated) {
        _agreements[aIdx] = _agreements[aIdx].copyWith(isActivated: true);
      }
      final proj = getProjectById(agr.projectId);
      if (proj != null) {
        saveProject(
          proj.copyWith(
            status: ProjectStatus.active,
            awardedContractorId: agr.contractorId,
            awardedContractorName: agr.contractorName,
            originalContractLkr: agr.agreedTotalLkr,
            approvedContractLkr: agr.agreedTotalLkr,
          ),
        );
      }
    }
  }

  // Document Acknowledgement
  void acknowledgeDocumentRevision(String docId) {
    final idx = _documents.indexWhere((d) => d.id == docId);
    if (idx != -1) {
      _documents[idx] = _documents[idx].copyWith(isAcknowledged: true);
      notifyListeners();
    }
  }

  void addDocumentComment(String docId, String comment) {
    final idx = _documents.indexWhere((d) => d.id == docId);
    if (idx != -1) {
      final updatedThread = List<String>.from(_documents[idx].commentThread)
        ..add('Owner: $comment');
      _documents[idx] = _documents[idx].copyWith(commentThread: updatedThread);
      notifyListeners();
    }
  }

  // Milestone & Task Quality Acceptance
  void acceptMilestoneTask(String taskId) {
    final idx = _milestoneTasks.indexWhere((t) => t.id == taskId);
    if (idx != -1) {
      _milestoneTasks[idx] = _milestoneTasks[idx].copyWith(
        ownerAccepted: true,
        ownerAcceptedAt: _virtualClock,
      );
      notifyListeners();
    }
  }

  void flagMilestoneTaskIssue({
    required String taskId,
    required String issueTitle,
    required String issueNote,
  }) {
    final idx = _milestoneTasks.indexWhere((t) => t.id == taskId);
    if (idx != -1) {
      final task = _milestoneTasks[idx];
      _milestoneTasks[idx] = task.copyWith(
        ownerAccepted: false,
        ownerIssueNote: '$issueTitle: $issueNote',
        ownerIssueStatus: 'Open',
      );
      notifyListeners();
    }
  }

  void addTaskClarificationMessage(String taskId, String text) {
    final idx = _milestoneTasks.indexWhere((t) => t.id == taskId);
    if (idx == -1) return;
    final task = _milestoneTasks[idx];
    final project = getProjectById(task.projectId);
    if (project == null || !project.isConfirmed) return;
    final updated = List<String>.from(task.clarificationThread)
      ..add('Owner: $text');
    _milestoneTasks[idx] = task.copyWith(clarificationThread: updated);
    notifyListeners();
  }

  bool areAllMilestoneTasksAccepted(String milestoneId) {
    final tasks = tasksForMilestone(milestoneId);
    if (tasks.isEmpty) return true;
    return tasks.every(
      (t) =>
          t.status == WorkTaskStatus.completed &&
          t.publishedToOwner &&
          t.ownerAccepted,
    );
  }

  // Milestone Quality Acceptance (requires all child tasks accepted first)
  bool acceptMilestoneQuality(String milestoneId) {
    if (!areAllMilestoneTasksAccepted(milestoneId)) {
      return false;
    }
    final idx = _milestones.indexWhere((m) => m.id == milestoneId);
    if (idx == -1) return false;

    _milestones[idx] = _milestones[idx].copyWith(
      status: MilestoneStatus.accepted,
      acceptedDate: _virtualClock,
    );
    // Re-calculate accepted progress dynamically from project milestones
    final projId = _milestones[idx].projectId;
    final proj = getProjectById(projId);
    final projMilestones = _milestones
        .where((m) => m.projectId == projId)
        .toList();
    if (proj != null && projMilestones.isNotEmpty) {
      final totalReported = projMilestones.fold<int>(
        0,
        (sum, m) => sum + m.percentComplete,
      );
      final totalAccepted = projMilestones
          .where((m) => m.status == MilestoneStatus.accepted)
          .fold<int>(0, (sum, m) => sum + m.percentComplete);
      final avgAccepted = (totalAccepted / projMilestones.length).round();
      final scaledAccepted = totalReported > 0
          ? (totalAccepted / totalReported * proj.reportedProgressPercent)
              .round()
          : avgAccepted;
      final nextAccepted = math
          .max(
            proj.acceptedProgressPercent,
            proj.reportedProgressPercent > 0 ? scaledAccepted : avgAccepted,
          )
          .clamp(0, 100);
      saveProject(
        proj.copyWith(
          acceptedProgressPercent: nextAccepted,
          lastUpdated: _virtualClock,
        ),
      );
    }
    notifyListeners();
    return true;
  }

  void rejectMilestoneQuality(String milestoneId, String reason) {
    final idx = _milestones.indexWhere((m) => m.id == milestoneId);
    if (idx != -1) {
      _milestones[idx] = _milestones[idx].copyWith(
        status: MilestoneStatus.delayed,
        delayReason: reason,
      );
      notifyListeners();
    }
  }

  // Finance Claims & External Payments
  void approveMilestoneClaim(String claimId) {
    final idx = _claims.indexWhere((c) => c.id == claimId);
    if (idx != -1) {
      _claims[idx] = _claims[idx].copyWith(status: ClaimStatus.approved);
      notifyListeners();
    }
  }

  void rejectMilestoneClaim(String claimId, String reason) {
    final idx = _claims.indexWhere((c) => c.id == claimId);
    if (idx != -1) {
      _claims[idx] = _claims[idx].copyWith(
        status: ClaimStatus.rejected,
        rejectionReason: reason,
      );
      notifyListeners();
    }
  }

  void recordExternalPaymentSent({
    required String projectId,
    required String claimId,
    required int amountSentLkr,
    required String paymentMethod,
    required String referenceNumber,
    String? receiptDocumentName,
  }) {
    final newPayment = ExternalPaymentRecord(
      id: 'pay_${DateTime.now().millisecondsSinceEpoch}',
      projectId: projectId,
      claimId: claimId,
      amountSentLkr: amountSentLkr,
      dateSent: _virtualClock,
      paymentMethod: paymentMethod,
      referenceNumber: referenceNumber,
      receiptDocumentName: receiptDocumentName,
      contractorAcknowledged:
          false, // Stays unconfirmed until external contractor confirms
      isDiscrepancy: false,
    );
    _payments.add(newPayment);

    // Update claim status to paidSent
    final claimIdx = _claims.indexWhere((c) => c.id == claimId);
    if (claimIdx != -1) {
      _claims[claimIdx] = _claims[claimIdx].copyWith(
        status: ClaimStatus.paidSent,
      );
    }
    notifyListeners();
  }

  // Finish Decisions & Material Governance
  void decideFinishOption(
    String decisionId,
    String optionId,
    bool isApproved, {
    String? notes,
  }) {
    final idx = _decisions.indexWhere((d) => d.id == decisionId);
    if (idx != -1) {
      final d = _decisions[idx];
      final opt = d.options.firstWhere(
        (o) => o.id == optionId,
        orElse: () => DecisionOption(
          id: optionId,
          name: 'Custom Option',
          specification: '',
          costImpactLkr: 0,
          timeImpactDays: 0,
        ),
      );

      _decisions[idx] = d.copyWith(
        isDecided: true,
        selectedOptionId: optionId,
        selectedOptionName: opt.name,
        decisionResult: isApproved ? 'Approved' : 'Rejected',
        ownerNotes: notes,
        claimStatus: isApproved ? 'ClaimSubmitted' : 'NotClaimed',
        claimedAmountLkr: isApproved
            ? (opt.costImpactLkr > 0 ? opt.costImpactLkr : 200000)
            : null,
      );
      notifyListeners();
    }
  }

  // Reject all curated options for a material item
  void rejectDecisionOptions(String decisionId, String reason) {
    final idx = _decisions.indexWhere((d) => d.id == decisionId);
    if (idx != -1) {
      _decisions[idx] = _decisions[idx].copyWith(
        isDecided: true,
        decisionResult: 'Rejected',
        ownerNotes: reason,
        claimStatus: 'NotClaimed',
      );
      notifyListeners();
    }
  }

  // Standard Material Specification (Accept / Reject)
  void decideStandardMaterial(
    String decisionId,
    bool isApproved, {
    String? notes,
  }) {
    final idx = _decisions.indexWhere((d) => d.id == decisionId);
    if (idx != -1) {
      final d = _decisions[idx];
      _decisions[idx] = d.copyWith(
        isDecided: true,
        decisionResult: isApproved ? 'Approved' : 'Rejected',
        ownerNotes: notes,
        claimStatus: isApproved ? 'ClaimSubmitted' : 'NotClaimed',
        claimedAmountLkr: isApproved ? (d.estimatedCostLkr ?? 64750) : null,
      );
      notifyListeners();
    }
  }

  // Release Material Advance Claim Payment (Owner records payment transfer)
  void recordMaterialAdvancePaymentSent(
    String decisionId, {
    required String bankName,
    required String referenceNumber,
    String? notes,
  }) {
    final idx = _decisions.indexWhere((d) => d.id == decisionId);
    if (idx != -1) {
      final d = _decisions[idx];
      _decisions[idx] = d.copyWith(
        claimStatus: 'PaymentSent',
        paymentBankName: bankName,
        paymentReferenceNumber: referenceNumber,
        paymentSentDate: _virtualClock,
      );

      // Add audit notification to Owner feed
      _notifications.insert(
        0,
        AppNotification(
          id: 'notif_adv_sent_${DateTime.now().millisecondsSinceEpoch}',
          title: 'Advance Payment Transfer Submitted',
          message:
              'Payment of LKR ${(d.claimedAmountLkr ?? 0)} via $bankName (Ref: $referenceNumber) sent for ${d.title}. Contractor PM notified to verify bank credit.',
          category: 'Finance',
          targetRoute: '/project/${d.projectId}/actions/decisions',
          relatedEntityId: d.id,
          timestamp: DateTime.now(),
          isRead: false,
        ),
      );
      notifyListeners();
    }
  }

  // PM Verification of Material Advance Payment
  void pmVerifyMaterialAdvancePayment(String decisionId) {
    final idx = _decisions.indexWhere((d) => d.id == decisionId);
    if (idx != -1) {
      final d = _decisions[idx];
      _decisions[idx] = d.copyWith(
        claimStatus: 'PaymentReceived',
      );

      // Add audit notification to Owner feed
      _notifications.insert(
        0,
        AppNotification(
          id: 'notif_adv_ver_${DateTime.now().millisecondsSinceEpoch}',
          title: 'Material Advance Payment Verified by PM',
          message:
              'Contractor PM verified bank credit of LKR ${(d.claimedAmountLkr ?? 0)} for ${d.title}. Vendor purchase order released!',
          category: 'Finance',
          targetRoute: '/project/${d.projectId}/actions/decisions',
          relatedEntityId: d.id,
          timestamp: DateTime.now(),
          isRead: false,
        ),
      );
      notifyListeners();
    }
  }

  // Release Material Advance Claim Payment (Owner submits transfer; PM confirms separately)
  void payMaterialAdvanceClaim(
    String decisionId, {
    String paymentMethod = 'Commercial Bank Transfer',
    String? referenceNumber,
  }) {
    recordMaterialAdvancePaymentSent(
      decisionId,
      bankName: paymentMethod,
      referenceNumber: referenceNumber ?? 'TXN-998821',
    );
  }

  // Variations
  void submitVariationRequest({
    required String projectId,
    required String workItem,
    required String description,
    required String reason,
  }) {
    final newVar = VariationRequest(
      id: 'var_${DateTime.now().millisecondsSinceEpoch}',
      projectId: projectId,
      workItem: workItem,
      description: description,
      reason: reason,
      status: VariationStatus.proposed,
      createdAt: _virtualClock,
    );
    _variations.add(newVar);
    notifyListeners();
  }

  void requestVariationClarification(String variationId, String note) {
    final idx = _variations.indexWhere((v) => v.id == variationId);
    if (idx != -1) {
      _variations[idx] = _variations[idx].copyWith(
        status: VariationStatus.clarificationRequested,
        ownerClarificationNotes: note,
      );
      notifyListeners();
    }
  }

  void withdrawVariationRequest(String variationId) {
    final idx = _variations.indexWhere((v) => v.id == variationId);
    if (idx != -1 &&
        (_variations[idx].status == VariationStatus.proposed ||
            _variations[idx].status == VariationStatus.clarificationRequested)) {
      _variations.removeAt(idx);
      notifyListeners();
    }
  }

  void decideVariation(String variationId, bool isApproved) {
    final idx = _variations.indexWhere((v) => v.id == variationId);
    if (idx != -1) {
      final v = _variations[idx];
      if (v.status == VariationStatus.approved ||
          v.status == VariationStatus.rejected) {
        return;
      }
      final bool applyImpact =
          isApproved && v.assessedCostImpactLkr != null && !v.appliedToContract;
      _variations[idx] = v.copyWith(
        status: isApproved
            ? VariationStatus.approved
            : VariationStatus.rejected,
        appliedToContract: applyImpact ? true : v.appliedToContract,
      );

      // If approved, update approved contract baseline exactly once
      if (applyImpact) {
        final proj = getProjectById(v.projectId);
        if (proj != null) {
          saveProject(
            proj.copyWith(
              originalContractLkr: proj.originalContractLkr > 0
                  ? proj.originalContractLkr
                  : proj.approvedContractLkr,
              approvedContractLkr:
                  proj.approvedContractLkr + v.assessedCostImpactLkr!,
            ),
          );
        }
      }
      notifyListeners();
    }
  }

  // Handover
  void acknowledgeHandover(String handoverId) {
    final idx = _handovers.indexWhere((h) => h.id == handoverId);
    if (idx != -1) {
      final handover = _handovers[idx].copyWith(
        status: HandoverStatus.acknowledged,
        acknowledgedAt: _virtualClock,
      );
      _handovers[idx] = handover;

      final proj = getProjectById(handover.projectId);
      if (proj != null && proj.status != ProjectStatus.handedOver) {
        saveProject(
          proj.copyWith(
            status: ProjectStatus.handedOver,
            lastUpdated: _virtualClock,
          ),
        );
      }
      notifyListeners();
    }
  }

  void returnHandoverForCompletion(String handoverId, String reason) {
    final idx = _handovers.indexWhere((h) => h.id == handoverId);
    if (idx != -1) {
      final handover = _handovers[idx].copyWith(
        status: HandoverStatus.returnedForCompletion,
        returnReason: reason,
        returnedAt: _virtualClock,
      );
      _handovers[idx] = handover;
      _notifications.insert(
        0,
        AppNotification(
          id: 'notif_hnd_ret_${DateTime.now().millisecondsSinceEpoch}',
          title: 'Handover Returned for Rectification',
          message:
              'Handover package ${handover.version} returned to contractor: $reason',
          category: 'Handover',
          targetRoute: '/project/${handover.projectId}/handover',
          relatedEntityId: handover.id,
          timestamp: _virtualClock,
          isRead: false,
        ),
      );
      notifyListeners();
    }
  }

  void submitHandoverReview({
    required String handoverId,
    required double rating,
    required String comment,
  }) {
    final hIdx = _handovers.indexWhere((h) => h.id == handoverId);
    if (hIdx == -1) return;

    final handover = _handovers[hIdx];
    final clampedRating = rating.clamp(1.0, 5.0);
    final cleanComment = comment.trim().isNotEmpty
        ? comment.trim()
        : 'Verified digital handover completed and approved.';

    _handovers[hIdx] = handover.copyWith(
      ownerRating: clampedRating,
      ownerReviewComment: cleanComment,
      ownerReviewedAt: _virtualClock,
    );

    final project = getProjectById(handover.projectId);
    final contractorId = project?.awardedContractorId;
    if (contractorId != null) {
      final cIdx = _contractors.indexWhere((c) => c.id == contractorId);
      if (cIdx != -1) {
        final contractor = _contractors[cIdx];
        const months = [
          'Jan',
          'Feb',
          'Mar',
          'Apr',
          'May',
          'Jun',
          'Jul',
          'Aug',
          'Sep',
          'Oct',
          'Nov',
          'Dec',
        ];
        final dateLabel =
            '${months[_virtualClock.month - 1]} ${_virtualClock.year}';
        final newReview = ContractorReview(
          author: _currentUser.name,
          project: project?.title ?? 'Verified Project',
          rating: clampedRating,
          date: dateLabel,
          comment: cleanComment,
          isVerifiedOwner: true,
        );
        final nextCount = contractor.reviewCount + 1;
        final weightedAvg = double.parse(
          (((contractor.rating * contractor.reviewCount) + clampedRating) /
                  nextCount)
              .toStringAsFixed(1),
        );
        _contractors[cIdx] = contractor.copyWith(
          rating: weightedAvg,
          reviewCount: nextCount,
          verifiedReviews: [newReview, ...contractor.verifiedReviews],
        );

        _notifications.insert(
          0,
          AppNotification(
            id: 'notif_rev_${DateTime.now().millisecondsSinceEpoch}',
            title: 'Contractor Review Published',
            message:
                'Your ${clampedRating.toStringAsFixed(1)}-star verified review for ${contractor.name} is now live on the Contractor Portal.',
            category: 'Handover',
            targetRoute: '/contractor/${contractor.id}',
            relatedEntityId: contractor.id,
            timestamp: _virtualClock,
            isRead: false,
          ),
        );
      }
    }

    notifyListeners();
  }

  // Notifications
  void markNotificationAsRead(String notifId) {
    final idx = _notifications.indexWhere((n) => n.id == notifId);
    if (idx != -1) {
      _notifications[idx] = _notifications[idx].copyWith(isRead: true);
      notifyListeners();
    }
  }

  // Messages
  void sendMessage({
    required String projectId,
    required String text,
    String? linkedRecordType,
    String? linkedRecordId,
  }) {
    final project = getProjectById(projectId);
    if (project == null || !project.isConfirmed) return;
    final newMsg = ChatMessage(
      id: 'msg_${DateTime.now().millisecondsSinceEpoch}',
      projectId: projectId,
      sender: 'Owner',
      text: text,
      timestamp: _virtualClock,
      linkedRecordType: linkedRecordType,
      linkedRecordId: linkedRecordId,
    );
    _messages.add(newMsg);
    notifyListeners();
  }

  void rejectQuotation(String quotationId) {
    final idx = _quotations.indexWhere((q) => q.id == quotationId);
    if (idx != -1) {
      _quotations[idx] = _quotations[idx].copyWith(
        status: QuotationStatus.notSelected,
      );
      notifyListeners();
    }
  }

  // ==========================================
  // CONTRACTOR PORTAL SYNC HANDLERS (Webhook / External Portal Updates)
  // ==========================================
  void recordContractorInviteAccepted(String invitationId) {
    final idx = _invitations.indexWhere((i) => i.id == invitationId);
    if (idx != -1) {
      _invitations[idx] = _invitations[idx].copyWith(
        status: InvitationStatus.accepted,
      );
      notifyListeners();
    }
  }

  void recordContractorQuotationSubmitted(
    String projectId,
    String contractorId, {
    int? totalAmountLkr,
    List<ProjectAttachment>? attachments,
  }) {
    final contractor = _contractors.firstWhere((c) => c.id == contractorId);
    final total = totalAmountLkr ?? 18750000;
    final slug = contractor.name.replaceAll(RegExp(r'[^A-Za-z0-9]+'), '_');
    final quoteAttachments =
        attachments ??
        [
          ProjectAttachment(
            id: 'qatt_${_virtualClock.millisecondsSinceEpoch}_1',
            name: '${slug}_Signed_BOQ_Quotation_v1.pdf',
            type: 'document',
            path: 'assets/docs/${slug.toLowerCase()}_boq_v1.pdf',
            sizeBytes: 1680000,
            isSharedWithContractors: true,
          ),
          ProjectAttachment(
            id: 'qatt_${_virtualClock.millisecondsSinceEpoch}_2',
            name: '${slug}_Execution_Schedule_&_Specs.pdf',
            type: 'document',
            path: 'assets/docs/${slug.toLowerCase()}_schedule.pdf',
            sizeBytes: 890000,
            isSharedWithContractors: true,
          ),
        ];
    final newQuote = Quotation(
      id: 'quote_ext_${DateTime.now().millisecondsSinceEpoch}',
      projectId: projectId,
      contractorId: contractorId,
      contractorName: contractor.name,
      version: 1,
      totalAmountLkr: total,
      durationMonths: 9,
      proposedStartDate: _virtualClock.add(const Duration(days: 30)),
      proposedEndDate: _virtualClock.add(const Duration(days: 300)),
      validityDate: _virtualClock.add(const Duration(days: 45)),
      lineItems: [
        QuotationLineItem(
          title: 'Substructure',
          description: 'Foundation & excavation',
          amountLkr: (total * 0.22).round(),
        ),
        QuotationLineItem(
          title: 'Superstructure',
          description: 'Concrete & blocks',
          amountLkr: (total * 0.36).round(),
        ),
        QuotationLineItem(
          title: 'Roofing',
          description: 'Timber framing & tiles',
          amountLkr: (total * 0.19).round(),
        ),
        QuotationLineItem(
          title: 'MEP Services',
          description: 'Plumbing & electrical',
          amountLkr: (total * 0.13).round(),
        ),
        QuotationLineItem(
          title: 'Finishes',
          description: 'Plaster & painting',
          amountLkr: (total * 0.10).round(),
        ),
      ],
      inclusions: ['Complete scaffolding and safety nets'],
      exclusions: ['Interior furniture'],
      status: QuotationStatus.submitted,
      submittedAt: _virtualClock,
      attachments: quoteAttachments,
    );
    _quotations.add(newQuote);
    final invIdx = _invitations.indexWhere(
      (i) => i.projectId == projectId && i.contractorId == contractorId,
    );
    if (invIdx != -1) {
      _invitations[invIdx] = _invitations[invIdx].copyWith(
        status: InvitationStatus.accepted,
      );
    }
    notifyListeners();
  }

  void recordContractorAgreementConfirmation(String agreementId) {
    final idx = _agreements.indexWhere((a) => a.id == agreementId);
    if (idx != -1) {
      final agr = _agreements[idx].copyWith(
        contractorConfirmed: true,
        contractorConfirmedAt: _virtualClock,
      );
      _agreements[idx] = agr;
      _checkProjectActivation(agr);
      notifyListeners();
    }
  }

  void recordContractorPaymentAcknowledgment(String paymentId) {
    final idx = _payments.indexWhere((p) => p.id == paymentId);
    if (idx != -1) {
      _payments[idx] = _payments[idx].copyWith(
        contractorAcknowledged: true,
        acknowledgedAt: _virtualClock,
        amountAcknowledgedLkr: _payments[idx].amountSentLkr,
      );
      // Reconcile corresponding claim
      final claimIdx = _claims.indexWhere(
        (c) => c.id == _payments[idx].claimId,
      );
      if (claimIdx != -1) {
        _claims[claimIdx] = _claims[claimIdx].copyWith(
          status: ClaimStatus.paidAcknowledged,
        );
      }
      notifyListeners();
    }
  }
}
