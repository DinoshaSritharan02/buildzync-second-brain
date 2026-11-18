enum ProjectStatus {
  draft,
  tenderReady,
  directRequest,
  tendering,
  awarded,
  active,
  onHold,
  completed,
  handedOver,
}

enum InvitationStatus {
  sent,
  pendingResponse,
  accepted,
  declined,
  expired,
  cancelled,
}

enum QuotationStatus {
  submitted,
  underReview,
  revised,
  preferred,
  selected,
  notSelected,
  expired,
  withdrawn,
}

enum MilestoneStatus {
  planned,
  inProgress,
  reported,
  inspected,
  accepted,
  delayed,
}

enum ClaimStatus {
  submitted,
  clarificationRequested,
  approved,
  rejected,
  paidSent,
  paidAcknowledged,
  disputed,
}

enum VariationStatus {
  proposed,
  assessmentPending,
  assessed,
  clarificationRequested,
  approved,
  rejected,
}

enum HandoverStatus {
  draft,
  submitted,
  underReview,
  acknowledged,
  returnedForCompletion,
}

class UserProfile {
  final String id;
  final String name;
  final String email;
  final String phone;
  final String address;
  final String nicNumber;
  final String cidaOwnerId;
  final String? profilePhoto;
  final bool isAuthenticated;
  final bool isGuest;

  UserProfile({
    required this.id,
    required this.name,
    required this.email,
    required this.phone,
    this.address = 'No. 42, Richmond Hill Road, Kandy',
    this.nicNumber = '198523401928',
    this.cidaOwnerId = 'BZ-OWN-8821',
    this.profilePhoto,
    this.isAuthenticated = true,
    this.isGuest = false,
  });

  factory UserProfile.guest() {
    return UserProfile(
      id: 'guest_001',
      name: 'Guest User',
      email: '',
      phone: '',
      address: '',
      nicNumber: '',
      cidaOwnerId: '',
      profilePhoto: null,
      isAuthenticated: false,
      isGuest: true,
    );
  }

  UserProfile copyWith({
    String? id,
    String? name,
    String? email,
    String? phone,
    String? address,
    String? nicNumber,
    String? cidaOwnerId,
    String? profilePhoto,
    bool? isAuthenticated,
    bool? isGuest,
  }) {
    return UserProfile(
      id: id ?? this.id,
      name: name ?? this.name,
      email: email ?? this.email,
      phone: phone ?? this.phone,
      address: address ?? this.address,
      nicNumber: nicNumber ?? this.nicNumber,
      cidaOwnerId: cidaOwnerId ?? this.cidaOwnerId,
      profilePhoto: profilePhoto ?? this.profilePhoto,
      isAuthenticated: isAuthenticated ?? this.isAuthenticated,
      isGuest: isGuest ?? this.isGuest,
    );
  }
}

class ContractorProject {
  final String title;
  final String category;
  final String year;
  final String size;
  final String image;
  final String description;

  const ContractorProject({
    required this.title,
    required this.category,
    required this.year,
    required this.size,
    required this.image,
    required this.description,
  });
}

class ContractorReview {
  final String author;
  final String project;
  final double rating;
  final String date;
  final String comment;
  final bool isVerifiedOwner;

  const ContractorReview({
    required this.author,
    required this.project,
    required this.rating,
    required this.date,
    required this.comment,
    this.isVerifiedOwner = true,
  });
}

class Contractor {
  final String id;
  final String name;
  final String location;
  final List<String> services;
  final String verificationBadge; // "Verified Scope", "Declared Details", etc.
  final String thumbnail;
  final List<String> portfolioPhotos;
  final double rating;
  final int reviewCount;
  final String experienceYears;
  final String bio;
  final bool isSaved;
  final String cidaGrade;
  final String businessRegNo;
  final String onTimeRate;
  final List<ContractorProject> previousProjects;
  final List<ContractorReview> verifiedReviews;

  Contractor({
    required this.id,
    required this.name,
    required this.location,
    required this.services,
    required this.verificationBadge,
    required this.thumbnail,
    required this.portfolioPhotos,
    required this.rating,
    required this.reviewCount,
    required this.experienceYears,
    required this.bio,
    this.isSaved = false,
    this.cidaGrade = 'CIDA SP-1 Verified',
    this.businessRegNo = 'PV-00284910',
    this.onTimeRate = '98%',
    this.previousProjects = const [],
    this.verifiedReviews = const [],
  });

  Contractor copyWith({
    bool? isSaved,
    double? rating,
    int? reviewCount,
    List<ContractorReview>? verifiedReviews,
  }) {
    return Contractor(
      id: id,
      name: name,
      location: location,
      services: services,
      verificationBadge: verificationBadge,
      thumbnail: thumbnail,
      portfolioPhotos: portfolioPhotos,
      rating: rating ?? this.rating,
      reviewCount: reviewCount ?? this.reviewCount,
      experienceYears: experienceYears,
      bio: bio,
      isSaved: isSaved ?? this.isSaved,
      cidaGrade: cidaGrade,
      businessRegNo: businessRegNo,
      onTimeRate: onTimeRate,
      previousProjects: previousProjects,
      verifiedReviews: verifiedReviews ?? this.verifiedReviews,
    );
  }
}

class ProjectAttachment {
  final String id;
  final String name;
  final String type; // "image" or "document"
  final String path;
  final int sizeBytes;
  final bool isSharedWithContractors;

  ProjectAttachment({
    required this.id,
    required this.name,
    required this.type,
    required this.path,
    required this.sizeBytes,
    this.isSharedWithContractors = false,
  });

  ProjectAttachment copyWith({bool? isSharedWithContractors}) {
    return ProjectAttachment(
      id: id,
      name: name,
      type: type,
      path: path,
      sizeBytes: sizeBytes,
      isSharedWithContractors:
          isSharedWithContractors ?? this.isSharedWithContractors,
    );
  }
}

class Project {
  final String id;
  final String title;
  final String category; // "Residential", "Renovation", "Commercial"
  final String district;
  final String privateSiteAddress;
  final String sizeDescription;
  final String scopeSummary;
  final int ownerBudgetLkr;
  final bool isBudgetDisclosed;
  final DateTime requestedStartDate;
  final int? requestedDurationMonths;
  final DateTime? targetCompletionDate;
  final ProjectStatus status;
  final String? projectImage;
  final List<ProjectAttachment> attachments;
  final int reportedProgressPercent;
  final int acceptedProgressPercent;
  final String? awardedContractorId;
  final String? awardedContractorName;
  final int originalContractLkr;
  final int approvedContractLkr;
  final int scopeVersion;
  final DateTime lastUpdated;

  int get baselineContractLkr =>
      originalContractLkr > 0 ? originalContractLkr : approvedContractLkr;

  bool get isConfirmed =>
      status == ProjectStatus.awarded ||
      status == ProjectStatus.active ||
      status == ProjectStatus.onHold ||
      status == ProjectStatus.completed ||
      status == ProjectStatus.handedOver;

  Project({
    required this.id,
    required this.title,
    required this.category,
    required this.district,
    required this.privateSiteAddress,
    required this.sizeDescription,
    required this.scopeSummary,
    required this.ownerBudgetLkr,
    this.isBudgetDisclosed = false,
    required this.requestedStartDate,
    this.requestedDurationMonths,
    this.targetCompletionDate,
    required this.status,
    this.projectImage,
    this.attachments = const [],
    this.reportedProgressPercent = 0,
    this.acceptedProgressPercent = 0,
    this.awardedContractorId,
    this.awardedContractorName,
    this.originalContractLkr = 0,
    this.approvedContractLkr = 0,
    this.scopeVersion = 1,
    required this.lastUpdated,
  });

  Project copyWith({
    String? title,
    String? category,
    String? district,
    String? privateSiteAddress,
    String? sizeDescription,
    String? scopeSummary,
    int? ownerBudgetLkr,
    bool? isBudgetDisclosed,
    DateTime? requestedStartDate,
    int? requestedDurationMonths,
    DateTime? targetCompletionDate,
    ProjectStatus? status,
    String? projectImage,
    List<ProjectAttachment>? attachments,
    int? reportedProgressPercent,
    int? acceptedProgressPercent,
    String? awardedContractorId,
    String? awardedContractorName,
    int? originalContractLkr,
    int? approvedContractLkr,
    int? scopeVersion,
    DateTime? lastUpdated,
  }) {
    return Project(
      id: id,
      title: title ?? this.title,
      category: category ?? this.category,
      district: district ?? this.district,
      privateSiteAddress: privateSiteAddress ?? this.privateSiteAddress,
      sizeDescription: sizeDescription ?? this.sizeDescription,
      scopeSummary: scopeSummary ?? this.scopeSummary,
      ownerBudgetLkr: ownerBudgetLkr ?? this.ownerBudgetLkr,
      isBudgetDisclosed: isBudgetDisclosed ?? this.isBudgetDisclosed,
      requestedStartDate: requestedStartDate ?? this.requestedStartDate,
      requestedDurationMonths:
          requestedDurationMonths ?? this.requestedDurationMonths,
      targetCompletionDate: targetCompletionDate ?? this.targetCompletionDate,
      status: status ?? this.status,
      projectImage: projectImage ?? this.projectImage,
      attachments: attachments ?? this.attachments,
      reportedProgressPercent:
          reportedProgressPercent ?? this.reportedProgressPercent,
      acceptedProgressPercent:
          acceptedProgressPercent ?? this.acceptedProgressPercent,
      awardedContractorId: awardedContractorId ?? this.awardedContractorId,
      awardedContractorName:
          awardedContractorName ?? this.awardedContractorName,
      originalContractLkr: originalContractLkr ?? this.originalContractLkr,
      approvedContractLkr: approvedContractLkr ?? this.approvedContractLkr,
      scopeVersion: scopeVersion ?? this.scopeVersion,
      lastUpdated: lastUpdated ?? this.lastUpdated,
    );
  }
}

class TenderInvitation {
  final String id;
  final String projectId;
  final String contractorId;
  final String contractorName;
  final String contractorLocation;
  final int scopeVersion;
  final DateTime sentAt;
  final DateTime expiresAt; // 5 days window
  final InvitationStatus status;
  final String? declineReason;
  final String? cancellationReason;

  TenderInvitation({
    required this.id,
    required this.projectId,
    required this.contractorId,
    required this.contractorName,
    required this.contractorLocation,
    required this.scopeVersion,
    required this.sentAt,
    required this.expiresAt,
    required this.status,
    this.declineReason,
    this.cancellationReason,
  });

  TenderInvitation copyWith({
    InvitationStatus? status,
    String? cancellationReason,
    String? declineReason,
  }) {
    return TenderInvitation(
      id: id,
      projectId: projectId,
      contractorId: contractorId,
      contractorName: contractorName,
      contractorLocation: contractorLocation,
      scopeVersion: scopeVersion,
      sentAt: sentAt,
      expiresAt: expiresAt,
      status: status ?? this.status,
      declineReason: declineReason ?? this.declineReason,
      cancellationReason: cancellationReason ?? this.cancellationReason,
    );
  }
}

class QuotationLineItem {
  final String title;
  final String description;
  final int? amountLkr; // null means "Unpriced"
  final bool isIncluded;

  QuotationLineItem({
    required this.title,
    required this.description,
    this.amountLkr,
    this.isIncluded = true,
  });
}

class Quotation {
  final String id;
  final String projectId;
  final String contractorId;
  final String contractorName;
  final int version;
  final int totalAmountLkr;
  final int durationMonths;
  final DateTime proposedStartDate;
  final DateTime proposedEndDate;
  final DateTime validityDate;
  final List<QuotationLineItem> lineItems;
  final List<String> inclusions;
  final List<String> exclusions;
  final QuotationStatus status;
  final DateTime submittedAt;
  final List<String> clarificationMessages;
  final List<ProjectAttachment> attachments;

  Quotation({
    required this.id,
    required this.projectId,
    required this.contractorId,
    required this.contractorName,
    required this.version,
    required this.totalAmountLkr,
    required this.durationMonths,
    required this.proposedStartDate,
    required this.proposedEndDate,
    required this.validityDate,
    required this.lineItems,
    required this.inclusions,
    required this.exclusions,
    required this.status,
    required this.submittedAt,
    this.clarificationMessages = const [],
    this.attachments = const [],
  });

  Quotation copyWith({
    QuotationStatus? status,
    int? version,
    int? totalAmountLkr,
    List<QuotationLineItem>? lineItems,
    List<String>? clarificationMessages,
    List<ProjectAttachment>? attachments,
  }) {
    return Quotation(
      id: id,
      projectId: projectId,
      contractorId: contractorId,
      contractorName: contractorName,
      version: version ?? this.version,
      totalAmountLkr: totalAmountLkr ?? this.totalAmountLkr,
      durationMonths: durationMonths,
      proposedStartDate: proposedStartDate,
      proposedEndDate: proposedEndDate,
      validityDate: validityDate,
      lineItems: lineItems ?? this.lineItems,
      inclusions: inclusions,
      exclusions: exclusions,
      status: status ?? this.status,
      submittedAt: submittedAt,
      clarificationMessages:
          clarificationMessages ?? this.clarificationMessages,
      attachments: attachments ?? this.attachments,
    );
  }
}

class Agreement {
  final String id;
  final String projectId;
  final String contractorId;
  final String contractorName;
  final int version;
  final int agreedTotalLkr;
  final String agreementDocumentName;
  final bool ownerConfirmed;
  final DateTime? ownerConfirmedAt;
  final bool contractorConfirmed;
  final DateTime? contractorConfirmedAt;
  final bool isActivated;

  Agreement({
    required this.id,
    required this.projectId,
    required this.contractorId,
    required this.contractorName,
    required this.version,
    required this.agreedTotalLkr,
    required this.agreementDocumentName,
    this.ownerConfirmed = false,
    this.ownerConfirmedAt,
    this.contractorConfirmed = false,
    this.contractorConfirmedAt,
    this.isActivated = false,
  });

  Agreement copyWith({
    bool? ownerConfirmed,
    DateTime? ownerConfirmedAt,
    bool? contractorConfirmed,
    DateTime? contractorConfirmedAt,
    bool? isActivated,
    int? version,
  }) {
    return Agreement(
      id: id,
      projectId: projectId,
      contractorId: contractorId,
      contractorName: contractorName,
      version: version ?? this.version,
      agreedTotalLkr: agreedTotalLkr,
      agreementDocumentName: agreementDocumentName,
      ownerConfirmed: ownerConfirmed ?? this.ownerConfirmed,
      ownerConfirmedAt: ownerConfirmedAt ?? this.ownerConfirmedAt,
      contractorConfirmed: contractorConfirmed ?? this.contractorConfirmed,
      contractorConfirmedAt:
          contractorConfirmedAt ?? this.contractorConfirmedAt,
      isActivated: isActivated ?? this.isActivated,
    );
  }
}

class PublishedDocument {
  final String id;
  final String projectId;
  final String title;
  final String
  category; // "Architectural", "Structural", "QS / BOQ", "Agreement"
  final String revision; // "v1.0", "v2.0"
  final bool isSuperseded;
  final bool requiresAcknowledgement;
  final bool isAcknowledged;
  final DateTime publishedAt;
  final String fileFormat;
  final int sizeKb;
  final List<String> commentThread;

  PublishedDocument({
    required this.id,
    required this.projectId,
    required this.title,
    required this.category,
    required this.revision,
    this.isSuperseded = false,
    this.requiresAcknowledgement = false,
    this.isAcknowledged = false,
    required this.publishedAt,
    this.fileFormat = 'PDF',
    this.sizeKb = 2400,
    this.commentThread = const [],
  });

  PublishedDocument copyWith({
    bool? isAcknowledged,
    bool? isSuperseded,
    List<String>? commentThread,
  }) {
    return PublishedDocument(
      id: id,
      projectId: projectId,
      title: title,
      category: category,
      revision: revision,
      isSuperseded: isSuperseded ?? this.isSuperseded,
      requiresAcknowledgement: requiresAcknowledgement,
      isAcknowledged: isAcknowledged ?? this.isAcknowledged,
      publishedAt: publishedAt,
      fileFormat: fileFormat,
      sizeKb: sizeKb,
      commentThread: commentThread ?? this.commentThread,
    );
  }
}

class Milestone {
  final String id;
  final String projectId;
  final String title;
  final String phaseName;
  final MilestoneStatus status;
  final int percentComplete;
  final DateTime plannedDate;
  final DateTime? reportedDate;
  final DateTime? acceptedDate;
  final String? delayReason;
  final List<String> photoUrls;
  final List<String> technicalReports;
  final List<String> defects;
  final bool requiresOwnerAcceptance;
  final String? progressNotes;

  Milestone({
    required this.id,
    required this.projectId,
    required this.title,
    required this.phaseName,
    required this.status,
    required this.percentComplete,
    required this.plannedDate,
    this.reportedDate,
    this.acceptedDate,
    this.delayReason,
    this.photoUrls = const [],
    this.technicalReports = const [],
    this.defects = const [],
    this.requiresOwnerAcceptance = false,
    this.progressNotes,
  });

  Milestone copyWith({
    MilestoneStatus? status,
    int? percentComplete,
    DateTime? reportedDate,
    DateTime? acceptedDate,
    String? delayReason,
    List<String>? photoUrls,
    List<String>? defects,
    String? progressNotes,
  }) {
    return Milestone(
      id: id,
      projectId: projectId,
      title: title,
      phaseName: phaseName,
      status: status ?? this.status,
      percentComplete: percentComplete ?? this.percentComplete,
      plannedDate: plannedDate,
      reportedDate: reportedDate ?? this.reportedDate,
      acceptedDate: acceptedDate ?? this.acceptedDate,
      delayReason: delayReason ?? this.delayReason,
      photoUrls: photoUrls ?? this.photoUrls,
      technicalReports: technicalReports,
      defects: defects ?? this.defects,
      requiresOwnerAcceptance: requiresOwnerAcceptance,
      progressNotes: progressNotes ?? this.progressNotes,
    );
  }
}

enum WorkTaskStatus {
  planned,
  inProgress,
  blocked,
  completed,
}

class MilestoneTask {
  final String id;
  final String milestoneId;
  final String projectId;
  final String title;
  final String assigneeName;
  final WorkTaskStatus status;
  final int progressPercent;
  final DateTime dueDate;
  final DateTime? completedAt;
  final String? instructionNote;
  final String? completionNote;
  final List<String> verificationPhotos;
  final bool publishedToOwner;
  final bool ownerAccepted;
  final DateTime? ownerAcceptedAt;
  final String? ownerIssueNote;
  final String? ownerIssueStatus; // 'Open', 'RectificationAssigned', 'Resolved'
  final String? parentTaskId;
  final List<String> clarificationThread;

  MilestoneTask({
    required this.id,
    required this.milestoneId,
    required this.projectId,
    required this.title,
    required this.assigneeName,
    required this.status,
    required this.progressPercent,
    required this.dueDate,
    this.completedAt,
    this.instructionNote,
    this.completionNote,
    this.verificationPhotos = const [],
    this.publishedToOwner = false,
    this.ownerAccepted = false,
    this.ownerAcceptedAt,
    this.ownerIssueNote,
    this.ownerIssueStatus,
    this.parentTaskId,
    this.clarificationThread = const [],
  });

  MilestoneTask copyWith({
    WorkTaskStatus? status,
    int? progressPercent,
    DateTime? completedAt,
    String? completionNote,
    List<String>? verificationPhotos,
    bool? publishedToOwner,
    bool? ownerAccepted,
    DateTime? ownerAcceptedAt,
    String? ownerIssueNote,
    String? ownerIssueStatus,
    List<String>? clarificationThread,
  }) {
    return MilestoneTask(
      id: id,
      milestoneId: milestoneId,
      projectId: projectId,
      title: title,
      assigneeName: assigneeName,
      status: status ?? this.status,
      progressPercent: progressPercent ?? this.progressPercent,
      dueDate: dueDate,
      completedAt: completedAt ?? this.completedAt,
      instructionNote: instructionNote,
      completionNote: completionNote ?? this.completionNote,
      verificationPhotos: verificationPhotos ?? this.verificationPhotos,
      publishedToOwner: publishedToOwner ?? this.publishedToOwner,
      ownerAccepted: ownerAccepted ?? this.ownerAccepted,
      ownerAcceptedAt: ownerAcceptedAt ?? this.ownerAcceptedAt,
      ownerIssueNote: ownerIssueNote ?? this.ownerIssueNote,
      ownerIssueStatus: ownerIssueStatus ?? this.ownerIssueStatus,
      parentTaskId: parentTaskId,
      clarificationThread: clarificationThread ?? this.clarificationThread,
    );
  }
}

class MilestoneClaim {
  final String id;
  final String projectId;
  final String milestoneId;
  final String milestoneTitle;
  final int claimAmountLkr;
  final ClaimStatus status;
  final DateTime submittedAt;
  final String supportingEvidenceTitle;
  final String? rejectionReason;
  final String? clarificationText;
  final int? plannedBaseCostLkr;
  final int? variationExtraCostLkr;
  final int? unforeseenExtraCostLkr;
  final String? extraCostReason;

  MilestoneClaim({
    required this.id,
    required this.projectId,
    required this.milestoneId,
    required this.milestoneTitle,
    required this.claimAmountLkr,
    required this.status,
    required this.submittedAt,
    required this.supportingEvidenceTitle,
    this.rejectionReason,
    this.clarificationText,
    this.plannedBaseCostLkr,
    this.variationExtraCostLkr,
    this.unforeseenExtraCostLkr,
    this.extraCostReason,
  });

  int get plannedAmount => plannedBaseCostLkr ?? claimAmountLkr;
  int get variationAmount => variationExtraCostLkr ?? 0;
  int get unforeseenAmount => unforeseenExtraCostLkr ?? 0;
  int get extraAmount => variationAmount + unforeseenAmount;

  MilestoneClaim copyWith({
    ClaimStatus? status,
    String? rejectionReason,
    String? clarificationText,
    int? plannedBaseCostLkr,
    int? variationExtraCostLkr,
    int? unforeseenExtraCostLkr,
    String? extraCostReason,
  }) {
    return MilestoneClaim(
      id: id,
      projectId: projectId,
      milestoneId: milestoneId,
      milestoneTitle: milestoneTitle,
      claimAmountLkr: claimAmountLkr,
      status: status ?? this.status,
      submittedAt: submittedAt,
      supportingEvidenceTitle: supportingEvidenceTitle,
      rejectionReason: rejectionReason ?? this.rejectionReason,
      clarificationText: clarificationText ?? this.clarificationText,
      plannedBaseCostLkr: plannedBaseCostLkr ?? this.plannedBaseCostLkr,
      variationExtraCostLkr:
          variationExtraCostLkr ?? this.variationExtraCostLkr,
      unforeseenExtraCostLkr:
          unforeseenExtraCostLkr ?? this.unforeseenExtraCostLkr,
      extraCostReason: extraCostReason ?? this.extraCostReason,
    );
  }
}

class ExternalPaymentRecord {
  final String id;
  final String projectId;
  final String claimId;
  final int amountSentLkr;
  final int? amountAcknowledgedLkr;
  final DateTime dateSent;
  final String paymentMethod; // "Bank Transfer", "Cheque", "Online Deposit"
  final String referenceNumber;
  final String? receiptDocumentName;
  final bool contractorAcknowledged;
  final DateTime? acknowledgedAt;
  final bool isDiscrepancy;

  ExternalPaymentRecord({
    required this.id,
    required this.projectId,
    required this.claimId,
    required this.amountSentLkr,
    this.amountAcknowledgedLkr,
    required this.dateSent,
    required this.paymentMethod,
    required this.referenceNumber,
    this.receiptDocumentName,
    this.contractorAcknowledged = false,
    this.acknowledgedAt,
    this.isDiscrepancy = false,
  });

  ExternalPaymentRecord copyWith({
    String? receiptDocumentName,
    bool? contractorAcknowledged,
    DateTime? acknowledgedAt,
    int? amountAcknowledgedLkr,
    bool? isDiscrepancy,
  }) {
    return ExternalPaymentRecord(
      id: id,
      projectId: projectId,
      claimId: claimId,
      amountSentLkr: amountSentLkr,
      amountAcknowledgedLkr:
          amountAcknowledgedLkr ?? this.amountAcknowledgedLkr,
      dateSent: dateSent,
      paymentMethod: paymentMethod,
      referenceNumber: referenceNumber,
      receiptDocumentName: receiptDocumentName ?? this.receiptDocumentName,
      contractorAcknowledged:
          contractorAcknowledged ?? this.contractorAcknowledged,
      acknowledgedAt: acknowledgedAt ?? this.acknowledgedAt,
      isDiscrepancy: isDiscrepancy ?? this.isDiscrepancy,
    );
  }
}

class OwnerDecisionItem {
  final String id;
  final String projectId;
  final String title;
  final String category; // "Flooring", "Wall Paint", "Door Hardware", "Structural", "Finishes"
  final DateTime dueDate;
  final bool isDecided;
  final String? selectedOptionId;
  final String? selectedOptionName;
  final String? decisionResult; // "Pending", "Approved", "Rejected"
  final String? ownerNotes;
  final List<DecisionOption> options;
  final bool isStandardApproval;
  final String? standardMaterialName;
  final String? standardSpecification;
  final int? standardQty;
  final String? standardUnit;
  final int? estimatedCostLkr;
  final String? claimStatus; // "NotClaimed", "ClaimSubmitted", "PaymentSent", "PaymentReceived"
  final int? claimedAmountLkr;
  final String? paymentBankName;
  final String? paymentReferenceNumber;
  final DateTime? paymentSentDate;

  OwnerDecisionItem({
    required this.id,
    required this.projectId,
    required this.title,
    required this.category,
    required this.dueDate,
    this.isDecided = false,
    this.selectedOptionId,
    this.selectedOptionName,
    this.decisionResult,
    this.ownerNotes,
    this.options = const [],
    this.isStandardApproval = false,
    this.standardMaterialName,
    this.standardSpecification,
    this.standardQty,
    this.standardUnit,
    this.estimatedCostLkr,
    this.claimStatus = 'NotClaimed',
    this.claimedAmountLkr,
    this.paymentBankName,
    this.paymentReferenceNumber,
    this.paymentSentDate,
  });

  OwnerDecisionItem copyWith({
    bool? isDecided,
    String? selectedOptionId,
    String? selectedOptionName,
    String? decisionResult,
    String? ownerNotes,
    List<DecisionOption>? options,
    bool? isStandardApproval,
    String? standardMaterialName,
    String? standardSpecification,
    int? standardQty,
    String? standardUnit,
    int? estimatedCostLkr,
    String? claimStatus,
    int? claimedAmountLkr,
    String? paymentBankName,
    String? paymentReferenceNumber,
    DateTime? paymentSentDate,
  }) {
    return OwnerDecisionItem(
      id: id,
      projectId: projectId,
      title: title,
      category: category,
      dueDate: dueDate,
      isDecided: isDecided ?? this.isDecided,
      selectedOptionId: selectedOptionId ?? this.selectedOptionId,
      selectedOptionName: selectedOptionName ?? this.selectedOptionName,
      decisionResult: decisionResult ?? this.decisionResult,
      ownerNotes: ownerNotes ?? this.ownerNotes,
      options: options ?? this.options,
      isStandardApproval: isStandardApproval ?? this.isStandardApproval,
      standardMaterialName: standardMaterialName ?? this.standardMaterialName,
      standardSpecification: standardSpecification ?? this.standardSpecification,
      standardQty: standardQty ?? this.standardQty,
      standardUnit: standardUnit ?? this.standardUnit,
      estimatedCostLkr: estimatedCostLkr ?? this.estimatedCostLkr,
      claimStatus: claimStatus ?? this.claimStatus,
      claimedAmountLkr: claimedAmountLkr ?? this.claimedAmountLkr,
      paymentBankName: paymentBankName ?? this.paymentBankName,
      paymentReferenceNumber: paymentReferenceNumber ?? this.paymentReferenceNumber,
      paymentSentDate: paymentSentDate ?? this.paymentSentDate,
    );
  }
}

class DecisionOption {
  final String id;
  final String name;
  final String specification;
  final int costImpactLkr;
  final int timeImpactDays;
  final String? imagePath;

  DecisionOption({
    required this.id,
    required this.name,
    required this.specification,
    required this.costImpactLkr,
    required this.timeImpactDays,
    this.imagePath,
  });
}

class VariationRequest {
  final String id;
  final String projectId;
  final String workItem;
  final String description;
  final String reason;
  final VariationStatus status;
  final DateTime createdAt;
  final int?
  assessedCostImpactLkr; // positive for addition, negative for saving
  final int? assessedScheduleDays;
  final String? contractorNotes;
  final String? ownerClarificationNotes;
  final bool appliedToContract;
  final DateTime? assessedAt;

  VariationRequest({
    required this.id,
    required this.projectId,
    required this.workItem,
    required this.description,
    required this.reason,
    required this.status,
    required this.createdAt,
    this.assessedCostImpactLkr,
    this.assessedScheduleDays,
    this.contractorNotes,
    this.ownerClarificationNotes,
    this.appliedToContract = false,
    this.assessedAt,
  });

  VariationRequest copyWith({
    VariationStatus? status,
    int? assessedCostImpactLkr,
    int? assessedScheduleDays,
    String? contractorNotes,
    String? ownerClarificationNotes,
    bool? appliedToContract,
    DateTime? assessedAt,
  }) {
    return VariationRequest(
      id: id,
      projectId: projectId,
      workItem: workItem,
      description: description,
      reason: reason,
      status: status ?? this.status,
      createdAt: createdAt,
      assessedCostImpactLkr:
          assessedCostImpactLkr ?? this.assessedCostImpactLkr,
      assessedScheduleDays: assessedScheduleDays ?? this.assessedScheduleDays,
      contractorNotes: contractorNotes ?? this.contractorNotes,
      ownerClarificationNotes:
          ownerClarificationNotes ?? this.ownerClarificationNotes,
      appliedToContract: appliedToContract ?? this.appliedToContract,
      assessedAt: assessedAt ?? this.assessedAt,
    );
  }
}

class DigitalHandover {
  final String id;
  final String projectId;
  final String version;
  final HandoverStatus status;
  final DateTime submissionDate;
  final List<String> checklistItems;
  final List<String> completedChecklist;
  final List<String> warrantyDocuments;
  final List<String> manualDocuments;
  final List<String> outstandingDefects;
  final DateTime? acknowledgedAt;
  final String? returnReason;
  final DateTime? returnedAt;
  final double? ownerRating;
  final String? ownerReviewComment;
  final DateTime? ownerReviewedAt;

  DigitalHandover({
    required this.id,
    required this.projectId,
    required this.version,
    required this.status,
    required this.submissionDate,
    required this.checklistItems,
    required this.completedChecklist,
    required this.warrantyDocuments,
    required this.manualDocuments,
    required this.outstandingDefects,
    this.acknowledgedAt,
    this.returnReason,
    this.returnedAt,
    this.ownerRating,
    this.ownerReviewComment,
    this.ownerReviewedAt,
  });

  DigitalHandover copyWith({
    HandoverStatus? status,
    DateTime? acknowledgedAt,
    String? returnReason,
    DateTime? returnedAt,
    double? ownerRating,
    String? ownerReviewComment,
    DateTime? ownerReviewedAt,
  }) {
    return DigitalHandover(
      id: id,
      projectId: projectId,
      version: version,
      status: status ?? this.status,
      submissionDate: submissionDate,
      checklistItems: checklistItems,
      completedChecklist: completedChecklist,
      warrantyDocuments: warrantyDocuments,
      manualDocuments: manualDocuments,
      outstandingDefects: outstandingDefects,
      acknowledgedAt: acknowledgedAt ?? this.acknowledgedAt,
      returnReason: returnReason ?? this.returnReason,
      returnedAt: returnedAt ?? this.returnedAt,
      ownerRating: ownerRating ?? this.ownerRating,
      ownerReviewComment: ownerReviewComment ?? this.ownerReviewComment,
      ownerReviewedAt: ownerReviewedAt ?? this.ownerReviewedAt,
    );
  }
}

class AppNotification {
  final String id;
  final String title;
  final String message;
  final String
  category; // "Tender", "Progress", "Finance", "Approvals", "Handover"
  final String targetRoute;
  final String? relatedEntityId;
  final DateTime timestamp;
  final bool isRead;

  AppNotification({
    required this.id,
    required this.title,
    required this.message,
    required this.category,
    required this.targetRoute,
    this.relatedEntityId,
    required this.timestamp,
    this.isRead = false,
  });

  AppNotification copyWith({bool? isRead}) {
    return AppNotification(
      id: id,
      title: title,
      message: message,
      category: category,
      targetRoute: targetRoute,
      relatedEntityId: relatedEntityId,
      timestamp: timestamp,
      isRead: isRead ?? this.isRead,
    );
  }
}

class ChatMessage {
  final String id;
  final String projectId;
  final String sender; // "Owner" or "Contractor"
  final String text;
  final DateTime timestamp;
  final String?
  linkedRecordType; // "Quotation", "Document", "Claim", "Variation", "Issue"
  final String? linkedRecordId;

  ChatMessage({
    required this.id,
    required this.projectId,
    required this.sender,
    required this.text,
    required this.timestamp,
    this.linkedRecordType,
    this.linkedRecordId,
  });
}
