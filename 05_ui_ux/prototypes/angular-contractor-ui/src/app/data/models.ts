/* ==========================================================================
   BuildZync Shared Domain Models — Owner Mobile + Contractor Web + Admin Web
   Enforces strict 4-dimension status separation and all 20 business rules.
   ========================================================================== */

export type SystemRole =
  | 'ProjectOwner'
  | 'ContractorPM'
  | 'SiteEngineer'
  | 'SiteSupervisor'
  | 'PlatformAdmin';

export type ContractorInternalRole = 'ContractorPM' | 'SiteEngineer' | 'SiteSupervisor';

/* Four Mandatory Independent Status Dimensions (Never Merge!) */
export type UserAccountState = 'Pending' | 'Active' | 'Suspended';

export type BusinessVerificationState =
  | 'Unverified'
  | 'Pending Review'
  | 'Needs Information'
  | 'Verified'
  | 'Rejected'
  | 'Expired'
  | 'Revoked'
  | 'Appealed';

export type NotificationDeliveryState = 'Queued' | 'Pending' | 'Sent' | 'Failed';

export type ProjectStatus =
  | 'Draft'
  | 'TenderReady'
  | 'Tendering'
  | 'DirectRequest'
  | 'AgreementPending'
  | 'Active'
  | 'OnHold'
  | 'Completed'
  | 'HandedOver'
  | 'Closed'
  | 'Cancelled'
  | 'PrivateInternal';

export type LocaleCode = 'en' | 'ta' | 'si';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  accountCategory: SystemRole;
  accountState: UserAccountState;
  organisationId: string | null;
  organisationName: string | null;
  registeredAt: string;
  lastLoginAt: string;
  mfaEnabled: boolean;
  tokenVersion: number;
  preferredLocale: LocaleCode;
  avatarUrl: string | null;
  activeSessionCount: number;
  failedLoginAttempts: number;
  titleLabel: string;
  tempPassword?: string | null;
  mustChangePassword?: boolean;
  passwordValue?: string;
}

export interface PortfolioBuildItem {
  id: string;
  title: string;
  category: string;
  year: string;
  size: string;
  imageUrl: string;
  description: string;
}

export interface VerifiedOwnerReview {
  id: string;
  author: string;
  project: string;
  rating: number;
  date: string;
  comment: string;
  isVerifiedOwner: boolean;
}

export interface Organisation {
  id: string;
  legalName: string;
  tradingName: string;
  businessRegNo: string;
  cidaGrade: string;
  ownerPmUserId: string;
  locationSummary: string;
  headOfficeAddress?: string;
  serviceCategories: string[];
  serviceDistricts: string[];
  experienceYears: number;
  onTimeRatePct: number;
  ratingAvg: number;
  reviewCount: number;
  bio: string;
  coverImageUrl?: string;
  completedBuildsCount?: number;
  portfolio: PortfolioBuildItem[];
  verifiedReviews?: VerifiedOwnerReview[];
  verificationState: BusinessVerificationState;
  verifiedScopeLabel: string;
  verificationExpiresAt: string | null;
}

export interface StaffInvitation {
  id: string;
  orgId: string;
  orgName: string;
  inviteeName: string;
  inviteeEmail: string;
  inviteePhone: string;
  role: 'SiteEngineer' | 'SiteSupervisor';
  assignedProjectIds: string[];
  packageScope: string;
  canAttestReceipt: boolean;
  status: 'PendingInvite' | 'Accepted' | 'Revoked' | 'Expired';
  invitedByPmName: string;
  invitedAt: string;
  expiresAt: string;
  token: string;
}

export interface StaffAssignment {
  id: string;
  orgId: string;
  userId: string;
  userName: string;
  userEmail: string;
  role: 'SiteEngineer' | 'SiteSupervisor';
  projectId: string;
  projectTitle: string;
  packageScope: string;
  canAttestReceipt: boolean;
  canSubmitDailyReport: boolean;
  status: 'Active' | 'Revoked';
  assignedAt: string;
  revokedAt?: string;
  revokedReason?: string;
}

export interface ProjectAttachment {
  id: string;
  name: string;
  type: 'image' | 'document';
  url: string;
  sizeLabel: string;
  isSharedWithContractors: boolean;
}

export interface ProjectStatusHistoryItem {
  id: string;
  projectId: string;
  oldStatus: ProjectStatus | 'New';
  newStatus: ProjectStatus;
  changedByRole: string;
  note: string;
  timestamp: string;
}

export interface Project {
  id: string;
  title: string;
  category: string;
  district: string;
  privateSiteAddress: string;
  unlockedSiteAddress?: string;
  sizeDescription: string;
  scopeSummary: string;
  ownerUserId: string | null;
  ownerName: string | null;
  awardedOrgId: string | null;
  awardedContractorName: string | null;
  originType: 'OwnerOriginated' | 'ContractorOriginated';
  ownerLinked: boolean;
  ownerBudgetLkr: number;
  isBudgetDisclosed: boolean;
  originalContractLkr: number | null;
  approvedContractLkr: number | null;
  requestedStartDate: string;
  targetCompletionDate: string;
  status: ProjectStatus;
  coverImageUrl: string;
  attachments: ProjectAttachment[];
  scopeVersion: number;
  agreementVersion: number;
  reportedProgressPercent: number;
  acceptedProgressPercent: number;
  lastUpdatedAt: string;
  createdAt: string;
}

export interface PrivateOwnerInvite {
  id: string;
  projectId: string;
  projectTitle: string;
  orgId: string;
  orgName: string;
  invitedOwnerEmail: string;
  invitedOwnerName: string;
  sharedScopeNote: string;
  token: string;
  status: 'Pending' | 'Accepted' | 'Declined' | 'Expired' | 'Revoked';
  sentAt: string;
  expiresAt: string;
  respondedAt?: string;
}

export type InvitationStatus = 'PendingResponse' | 'Accepted' | 'Declined' | 'Expired' | 'Cancelled';

export interface TenderInvitation {
  id: string;
  projectId: string;
  projectTitle: string;
  projectDistrict: string;
  projectCategory: string;
  contractorOrgId: string;
  contractorName: string;
  isDirectRequest: boolean;
  scopeVersion: number;
  acknowledgedScopeVersion: number;
  submissionWindowDays: number;
  acceptanceValidityDays: number;
  sentAt: string;
  expiresAt: string;
  awardClosesAt: string;
  status: InvitationStatus;
  ownerBudgetDisclosedLkr: number | null;
  addendumNotes: { version: number; note: string; issuedAt: string }[];
  declineReason?: string;
  cancelReason?: string;
}

export interface QuotationLineItem {
  id: string;
  title: string;
  description: string;
  amountLkr: number | null; // Strictly null = Unpriced, NEVER 0
}

export interface QuotationClarification {
  id: string;
  senderRole: 'Owner' | 'ContractorPM';
  senderName: string;
  message: string;
  attachmentName?: string;
  scopeVersion: number;
  timestamp: string;
}

export type QuotationStatus =
  | 'Draft'
  | 'Submitted'
  | 'Revised'
  | 'Superseded'
  | 'Withdrawn'
  | 'Selected'
  | 'NotSelected'
  | 'Expired';

export interface Quotation {
  id: string;
  projectId: string;
  invitationId: string;
  contractorOrgId: string;
  contractorName: string;
  version: number;
  scopeVersion: number;
  totalAmountLkr: number; // Sum of non-null lines
  durationMonths: number;
  proposedStartDate: string;
  proposedEndDate: string;
  validityDate: string;
  lineItems: QuotationLineItem[];
  inclusions: string[];
  exclusions: string[];
  attachments: string[];
  clarifications: QuotationClarification[];
  status: QuotationStatus;
  submittedAt: string | null;
}

export interface Agreement {
  id: string;
  projectId: string;
  quotationId: string;
  quoteVersion: number;
  contractorOrgId: string;
  contractorName: string;
  version: number;
  agreedTotalLkr: number;
  agreementDocumentName: string;
  ownerConfirmed: boolean;
  ownerConfirmedAt: string | null;
  contractorConfirmed: boolean;
  contractorConfirmedAt: string | null;
  isActivated: boolean;
  declineReason?: string;
}

export interface WorkPackage {
  id: string;
  projectId: string;
  code: string;
  title: string;
  agreementVersion: number;
  linkedDocRevision: string;
  status: 'Active' | 'Completed';
}

export type MilestoneStatus =
  | 'Planned'
  | 'InProgress'
  | 'Reported'
  | 'Inspected'
  | 'Accepted'
  | 'Rejected'
  | 'Delayed';

export interface MilestoneSnapshot {
  id: string;
  version: number;
  percentComplete: number;
  notes: string;
  delayReason: string | null;
  photoUrls: string[];
  publishedBy: string;
  publishedAt: string;
}

export interface Milestone {
  id: string;
  projectId: string;
  workPackageId: string;
  title: string;
  phaseName: string;
  sequenceOrder: number;
  weightPct: number;
  budgetLkr?: number;
  status: MilestoneStatus;
  percentComplete: number;
  plannedDate: string;
  reportedDate: string | null;
  acceptedDate: string | null;
  delayReason: string | null;
  progressNotes: string;
  photoUrls: string[];
  technicalReports: string[];
  defects: string[];
  requiresOwnerAcceptance: boolean;
  snapshots: MilestoneSnapshot[];
}

export type TaskOwnerApprovalStatus =
  | 'PendingSubmission'
  | 'SubmittedForReview'
  | 'OwnerAccepted'
  | 'ChangesRequested';

export interface TaskChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'ContractorPM' | 'ProjectOwner' | 'SiteSupervisor';
  message: string;
  sentAt: string;
}

export interface ProjectTask {
  id: string;
  projectId: string;
  milestoneId: string;
  workPackageId: string;
  title: string;
  description: string;
  assigneeUserId: string;
  assigneeName: string;
  assigneeRole: 'SiteEngineer' | 'SiteSupervisor';
  plannedStart: string;
  dueDate: string;
  predecessorTaskIds: string[];
  linkedDocId: string | null;
  linkedDocRevision: string | null;
  instructionText: string;
  instructionAcknowledged: boolean;
  instructionAcknowledgedAt: string | null;
  readinessState: 'Ready' | 'BlockedDesign' | 'BlockedMaterial' | 'BlockedLabor';
  blockerNotes: string | null;
  status: 'Planned' | 'Assigned' | 'InProgress' | 'Completed';
  ownerApprovalStatus?: TaskOwnerApprovalStatus;
  ownerFeedback?: string | null;
  submittedToOwnerAt?: string | null;
  ownerAcceptedAt?: string | null;
  // Field Verification & Client Communication
  supervisorPhotoUrls?: string[];
  supervisorCompletionNotes?: string | null;
  supervisorSubmittedAt?: string | null;
  clientChatThread?: TaskChatMessage[];
  linkedRectificationTaskId?: string | null;
  isRectificationTask?: boolean;
  originalIssueTaskId?: string | null;
}

export interface TechnicalRfi {
  id: string;
  projectId: string;
  taskId: string;
  linkedDocRevision: string;
  subject: string;
  question: string;
  evidenceFile: string | null;
  raisedByUserId: string;
  raisedByName: string;
  status: 'Open' | 'Answered' | 'Closed';
  responseText?: string;
  respondedBy?: string;
  createdAt: string;
}

export interface WorkforceMember {
  id: string;
  orgId: string;
  projectId: string;
  fullName: string;
  trade: string;
  dailyRateLkr: number; // PM-only visibility
  active: boolean;
  loginAccountEnabled: false; // Strictly false per Scope Lock
}

export interface AttendanceRecord {
  id: string;
  projectId: string;
  workerId: string;
  workerName: string;
  trade: string;
  date: string;
  status: 'Present' | 'HalfDay' | 'Absent';
  hoursWorked: number;
  recordedByUserId: string;
  recordedByName: string;
  pmReviewed: boolean;
  milestoneId?: string;
  salaryClaimStatus?: 'PendingPool' | 'ClaimSubmitted' | 'PaidReceived';
  linkedClaimId?: string;
  paidToCrew?: boolean;
  correctionHistory: {
    previousStatus: string;
    newStatus: string;
    reason: string;
    actorName: string;
    timestamp: string;
  }[];
}

export interface AttendanceMusterVerification {
  id: string;
  projectId: string;
  date: string;
  milestoneId?: string;
  musterPhotoUrl: string | null;
  photoPurgedAfterVerification: boolean;
  submittedByUserId: string;
  submittedByName: string;
  submittedAt: string;
  presentCountAtSubmission: number;
  status: 'PendingPMVerification' | 'VerifiedLocked' | 'FlaggedDiscrepancy';
  verifiedByPmName?: string;
  verifiedAt?: string;
  pmNotes?: string;
}

export interface DailySiteReport {
  id: string;
  projectId: string;
  taskId: string | null;
  reportDate: string;
  workSummary: string;
  quantitiesCompleted: string;
  weather: 'Clear' | 'Cloudy' | 'Heavy Rain';
  delayHours: number;
  blockerNotes: string | null;
  photoUrls: string[];
  submittedByUserId: string;
  submittedByName: string;
  submittedRole: 'SiteEngineer' | 'SiteSupervisor';
  pmReviewStatus: 'Submitted' | 'Reviewed' | 'ClarificationRequested';
  pmComment?: string;
  createdAt: string;
}

export interface MaterialRequest {
  id: string;
  projectId: string;
  taskId: string;
  taskTitle: string;
  materialName: string;
  specification: string;
  unit: string;
  requestedQty: number;
  needByDate: string;
  requestedByUserId: string;
  requestedByName: string;
  status: 'PendingPM' | 'ApprovedForQuote' | 'Ordered' | 'Fulfilled' | 'Rejected';
  pmDecisionNotes?: string;
  createdAt: string;
  requiresOwnerSelection?: boolean;
  selectionCategory?: string;
  linkedDecisionId?: string | null;
  selectionStatus?: 'NotRequired' | 'PendingCuration' | 'PublishedToOwner' | 'OwnerSelected' | 'OwnerConfirmed' | 'RejectedByOwner';
  selectedOptionName?: string | null;
}

export interface ExternalVendor {
  id: string;
  orgId: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  specialty: string;
}

export interface ExternalVendorQuote {
  id: string;
  projectId: string;
  materialRequestId: string;
  vendorId: string;
  vendorName: string;
  quoteRefNo: string;
  unitPriceLkr: number;
  qty: number;
  taxLkr: number;
  totalLkr: number;
  validUntil: string;
  deliveryEtaDays: number;
  attachmentName: string;
  selected: boolean;
  recordedByPmName: string;
  createdAt: string;
}

export interface ExternalPurchaseOrder {
  id: string;
  projectId: string;
  materialRequestId: string;
  vendorId: string;
  vendorName: string;
  poNumber: string;
  materialName: string;
  selectedSpecification?: string;
  unit: string;
  orderedQty: number;
  unitPriceLkr: number; // REDACTED from Supervisor & Engineer
  totalPoLkr: number;   // REDACTED from Supervisor & Engineer
  expectedDeliveryDate: string;
  linkedVariationId: string | null;
  status: 'IssuedExternal' | 'PartiallyDelivered' | 'Delivered' | 'Closed';
  paymentStatus?: 'PendingDisbursement' | 'PaidDisbursed';
  paymentRef?: string | null;
  paidAt?: string | null;
  approvedByPmName: string;
  createdAt: string;
}

export interface MaterialReceipt {
  id: string;
  projectId: string;
  poId: string;
  poNumber: string;
  materialName: string;
  deliveryNoteNo: string;
  receivedDate: string;
  acceptedQty: number;
  rejectedQty: number;
  damagedQty: number;
  photoUrl: string;
  notes: string;
  attestedByUserId: string;
  attestedByName: string;
  attestedRole: 'SiteSupervisor' | 'ContractorPM';
  pmDisputed: boolean;
  disputeResolutionNotes?: string;
  isPaymentDisbursed?: boolean;
  expenseId?: string | null;
}

export interface ContractorCostPlanLine {
  category: string;
  internalEstimateLkr: number;
  actualSpentLkr: number;
  committedPoLkr: number;
}

export interface ContractorExpense {
  id: string;
  projectId: string;
  milestoneId?: string | null;
  category: 'Materials' | 'Labor' | 'Equipment' | 'Overhead' | 'VendorInvoice';
  description: string;
  poId: string | null;
  vendorInvoiceNo: string | null;
  equipmentVendor?: string;
  rentalDays?: number;
  dailyRateLkr?: number;
  amountLkr: number;
  paidStatus: 'Committed' | 'PartiallyPaid' | 'PaidExternal';
  paymentRef: string | null;
  receiptFileName: string | null;
  date: string;
  isManualEntryOnly: true;
}

export type ClaimStatus =
  | 'Draft'
  | 'Submitted'
  | 'Approved'
  | 'Rejected'
  | 'ClarificationRequested'
  | 'PaidSent'
  | 'PaidAcknowledged'
  | 'Disputed';

export interface MilestoneClaim {
  id: string;
  projectId: string;
  milestoneId: string;
  milestoneTitle: string;
  claimCategory?: 'MilestoneProgress' | 'LabourDraw' | 'MaterialAdvance' | 'MachineryExtra';
  linkedAttendanceIds?: string[];
  claimAmountLkr: number;
  plannedBaseCostLkr: number;
  variationExtraCostLkr: number;
  unforeseenExtraCostLkr: number;
  extraCostReason: string | null;
  supportingEvidenceTitle: string;
  evidenceFiles: string[];
  status: ClaimStatus;
  ownerDecisionNotes?: string;
  submittedAt: string;
}

export interface ExternalPaymentRecord {
  id: string;
  projectId: string;
  claimId: string;
  amountSentLkr: number;
  dateSent: string;
  paymentMethod: string;
  referenceNumber: string;
  amountAcknowledgedLkr: number | null;
  acknowledgedAt: string | null;
  contractorAcknowledged: boolean;
  isDiscrepancy: boolean;
  disputeNotes?: string;
}

export interface DocumentRevisionItem {
  id: string;
  revision: string;
  fileName: string;
  fileUrl: string;
  uploadedByName: string;
  uploadedAt: string;
  techReviewerName: string | null;
  techReviewDate: string | null;
  techReviewOutcome: string | null;
  isPublishedToOwner: boolean;
  isSuperseded: boolean;
  isWithdrawn: boolean;
  requiresAcknowledgement: boolean;
  isAcknowledgedByOwner: boolean;
  acknowledgedAt: string | null;
}

export interface ProjectDocument {
  id: string;
  projectId: string;
  title: string;
  category: 'Architectural' | 'Structural' | 'QS / BOQ' | 'MEP' | 'Contracts' | 'Agreement';
  revisions: DocumentRevisionItem[];
  comments: { id: string; authorRole: string; authorName: string; text: string; revision: string; timestamp: string }[];
}

export interface DecisionOption {
  id: string;
  name: string;
  specification: string;
  costImpactLkr: number;
  timeImpactDays: number;
  imageUrl: string;
}

export interface OwnerDecisionItem {
  id: string;
  projectId: string;
  title: string;
  category: string;
  dueDate: string;
  version: number;
  isDecided: boolean;
  decisionResult: 'Pending' | 'Approved' | 'Rejected' | 'ClarificationRequested' | 'Expired';
  selectedOptionId: string | null;
  selectedOptionName: string | null;
  ownerNotes?: string;
  options: DecisionOption[];
  linkedMaterialRequestId?: string | null;
  claimId?: string | null;
  claimStatus?: 'NotClaimed' | 'ClaimSubmitted' | 'PaymentSent' | 'PaymentReceived';
  claimedAmountLkr?: number;
  paymentBankName?: string;
  paymentReferenceNumber?: string;
  paymentSentDate?: string;
}

export type VariationStatus = 'Proposed' | 'Assessed' | 'Approved' | 'Rejected' | 'Withdrawn';

export interface VariationRequest {
  id: string;
  projectId: string;
  originRole: 'Owner' | 'ContractorPM';
  workItem: string;
  workPackageId: string | null;
  description: string;
  reason: string;
  status: VariationStatus;
  assessmentVersion: number;
  assessedCostImpactLkr: number | null;
  assessedScheduleDays: number | null;
  contractorNotes: string | null;
  appliedToBaseline: boolean;
  createdAt: string;
  assessedAt: string | null;
  decidedAt: string | null;
}

export type IssueStatus = 'Open' | 'ResponseSubmitted' | 'Reopened' | 'ResolvedAccepted';

export interface SiteIssue {
  id: string;
  projectId: string;
  title: string;
  category: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  location: string;
  description: string;
  status: IssueStatus;
  reportedByContractor: boolean;
  reporterName: string;
  photoUrl: string;
  attachedEvidenceFiles: string[];
  discussionThread: { id: string; senderRole: 'Owner' | 'Contractor'; senderName: string; text: string; timestamp: string }[];
  contractorResolutionText: string | null;
  contractorResolutionPhoto: string | null;
  reopenReason: string | null;
  createdAt: string;
  resolvedAt: string | null;
}

export interface QualityInspection {
  id: string;
  projectId: string;
  milestoneId: string;
  milestoneTitle: string;
  inspectorName: string;
  qualificationRef: string;
  checklistSummary: string;
  outcome: 'Pass' | 'Conditional' | 'Fail';
  findings: string;
  openDefects: { id: string; description: string; severity: 'Minor' | 'Major'; status: 'Open' | 'Rectified' | 'ReinspectedPass'; fixPhoto?: string }[];
  inspectedAt: string;
}

export type HandoverStatus = 'Draft' | 'Submitted' | 'ReturnedForCompletion' | 'Acknowledged';

export interface DigitalHandover {
  id: string;
  projectId: string;
  version: string;
  status: HandoverStatus;
  submissionDate: string | null;
  acknowledgedAt: string | null;
  returnReason: string | null;
  checklistItems: string[];
  completedChecklist: string[];
  warrantyDocuments: string[];
  manualDocuments: string[];
  asBuiltDocuments: string[];
  outstandingDefects: string[];
}

export interface ChatMessage {
  id: string;
  projectId: string;
  channel: 'OwnerContractor' | 'InternalTeam';
  senderName: string;
  senderRole: SystemRole;
  text: string;
  attachmentName?: string;
  linkedRecordType?: 'Quotation' | 'Document' | 'Progress' | 'Claim' | 'Variation' | 'Issue';
  linkedRecordId?: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  recipientUserId: string | 'ALL_ACTIVE' | 'CONTRACTORS' | 'OWNERS';
  title: string;
  message: string;
  category: 'Tender' | 'Finance' | 'Progress' | 'Approvals' | 'Verification' | 'Governance' | 'Announcement' | 'Tasks';
  targetRoute: string;
  isRead: boolean;
  timestamp: string;
}

export interface PlatformAnnouncement {
  id: string;
  title: string;
  messageBody: string;
  targetAudience: 'All Users' | 'Project Owners' | 'Contractors';
  status: 'Draft' | 'Scheduled' | 'Published';
  scheduledAt: string | null;
  publishedAt: string | null;
  createdByAdmin: string;
}

export interface NotificationDeliveryRecord {
  id: string;
  notificationId: string;
  title: string;
  recipientName: string;
  recipientCategory: string;
  channel: 'InApp' | 'Email';
  deliveryState: NotificationDeliveryState;
  attemptCount: number;
  errorCode: string | null;
  lastAttemptAt: string;
}

export interface VerificationEvidenceVersion {
  version: number;
  uploadedAt: string;
  files: { docType: string; fileName: string; sizeLabel: string }[];
}

export interface VerificationChecklistItem {
  code: string;
  label: string;
  checked: boolean;
  notes: string;
}

export interface VerificationDecisionRecord {
  id: string;
  evidenceVersion: number;
  decision: BusinessVerificationState;
  verifiedScope: string;
  expiresAt: string | null;
  reason: string;
  adminName: string;
  timestamp: string;
}

export interface VerificationRequest {
  id: string;
  orgId: string;
  companyName: string;
  applicantName: string;
  applicantEmail: string;
  businessRegNo: string;
  cidaGrade: string;
  accountStateSnapshot: UserAccountState; // Strictly separate from verificationState!
  verificationState: BusinessVerificationState;
  currentEvidenceVersion: number;
  evidenceHistory: VerificationEvidenceVersion[];
  checklist: VerificationChecklistItem[];
  decisionHistory: VerificationDecisionRecord[];
  appealStatement?: string;
  submittedAt: string;
}

export interface AccountRestrictionRecord {
  id: string;
  targetUserId: string;
  targetUserName: string;
  action: 'Restrict' | 'Reactivate';
  previousState: UserAccountState;
  newState: UserAccountState;
  reason: string;
  actingAdminName: string;
  timestamp: string;
}

export interface AuditEvent {
  id: string;
  actorUserId: string;
  actorName: string;
  actorRole: string;
  actionType: string;
  targetEntity: string;
  targetRecordId: string;
  outcome: 'Success' | 'Denied' | 'Failed';
  details: string;
  correlationId: string;
  timestamp: string;
}

export interface ServiceCategory {
  id: string;
  slug: string;
  nameEn: string;
  nameTa: string;
  nameSi: string;
  status: 'Active' | 'Inactive';
}

export interface NotificationTemplate {
  id: string;
  templateKey: string;
  name: string;
  subject: string;
  body: string;
  version: number;
  status: 'Published' | 'Draft';
  channel?: 'Email' | 'InApp';
  audience?: string;
  updatedAt?: string;
}

export interface PolicyHelpDoc {
  id: string;
  docType: 'Terms of Service' | 'Privacy Policy' | 'Verification Disclaimer' | 'Field Operations FAQ';
  title: string;
  version: string;
  content: string;
  publishedAt: string;
  status?: 'Published' | 'Draft';
  audience?: string;
}

export interface PrivacyControlSetting {
  key: string;
  label: string;
  value: string;
  description: string;
}

export interface ConfigChangeRecord {
  id: string;
  configArea: 'Category' | 'Template' | 'Policy' | 'Privacy' | 'AdminProfile';
  itemChanged: string;
  previousValue: string;
  newValue: string;
  actorAdminName: string;
  timestamp: string;
}

/* ==========================================================================
   PER-COMPANY PRIVATE AI KNOWLEDGE VAULT (Strictly Scoped by orgId)
   ========================================================================== */
export type CompanyAiDocType =
  | 'PastBOQ'
  | 'SupplierRateCard'
  | 'LabourCostSheet'
  | 'StandardTerms';

export type CompanyAiPricingStyle = 'ValueFocused' | 'Balanced' | 'LuxuryTurnkey';

export interface CompanyAiDocument {
  id: string;
  orgId: string;
  title: string;
  docType: CompanyAiDocType;
  fileName: string;
  sizeLabel: string;
  uploadedAt: string;
  parsedSummary: string;
  isIndexed: boolean;
}

export interface CompanyAiProfile {
  orgId: string;
  isConfigured: boolean;
  pricingStyle: CompanyAiPricingStyle;
  baseRatePerSqFtLkr: number;
  targetProfitMarginPct: number;
  overheadPct: number;
  masonDailyRateLkr: number;
  helperDailyRateLkr: number;
  preferredFinishBrands: string;
  warrantyMonths: number;
  standardInclusions: string[];
  standardExclusions: string[];
  costNotes: string;
  documents: CompanyAiDocument[];
  lastTrainedAt: string;
}

