export type CourseMode = 'remote' | 'in-person';
export type CourseApprovalStatus = 'approved' | 'pending' | 'rejected';
export type ActiveViewRole = 'student' | 'instructor' | 'admin';
export type PaymentType = 'escrow-full' | 'installments' | 'wallet' | 'b2b-group' | 'bank-transfer';
export type EscrowStatus = 'held_in_escrow' | 'released' | 'refunded';
export type UserAccountRole = 'student' | 'instructor' | 'institute_b2b';
export type UserAccountStatus = 'active' | 'suspended' | 'blocked';

export type TrustCertificateTier = 'diamond' | 'gold' | 'silver';

export interface TrustCertificate {
  id: string;
  recipientName: string;
  recipientTitle: string;
  recipientType: 'instructor' | 'institute';
  tier: TrustCertificateTier;
  certificateNumber: string;
  issueDate: string;
  expiryDate: string;
  verificationHash: string;
  qrCodeUrl?: string;
  score: number; // e.g. 98/100
  satisfactionRate: number; // e.g. 99%
  completedCoursesCount: number;
  totalStudentsTrained: number;
  escrowReliabilityRate: number; // e.g. 100%
  accreditedDomains: string[];
  auditedBy: string;
  features: string[];
}

export interface Instructor {
  name: string;
  title: string;
  avatar: string;
  rating: number;
  reviewsCount: number;
  verified: boolean;
  trustTier?: TrustCertificateTier;
  trustCertificate?: TrustCertificate;
}

export interface Course {
  id: string;
  title: string;
  category: string;
  description: string;
  instructor: Instructor;
  mode: CourseMode;
  location: string;
  remainingSeats: number;
  totalSeats: number;
  price: number;
  currency: string;
  duration: string;
  level: 'مبتدئ' | 'متوسط' | 'متقدم' | 'جميع المستويات';
  image: string;
  syllabus: string[];
  features: string[];
  badgeName: string;
  badgeIcon: string;
  startDate: string;
  featured?: boolean;
  status?: CourseApprovalStatus;
  enrolledStudentsCount?: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  category: string;
  description: string;
  icon: string;
  dateEarned: string;
  isCustomAi?: boolean;
  imageUrl?: string;
  resolution?: '1K' | '2K' | '4K';
  rarity: 'برونزي' | 'فضي' | 'ذهبي' | 'ألماسي' | 'خاص بالذكاء الاصطناعي';
}

export interface WalletTransaction {
  id: string;
  type: 'earned' | 'spent';
  amount: number;
  reason: string;
  date: string;
}

export interface SkillWallet {
  balance: number;
  currency: string;
  history: WalletTransaction[];
}

export interface UserProfile {
  name: string;
  headline: string;
  avatar: string;
  level: number;
  levelTitle: string;
  xp: number;
  nextLevelXp: number;
  enrolledCourseIds: string[];
  completedCourseIds: string[];
  badges: AchievementBadge[];
  wallet?: SkillWallet;
}

export type EnrollmentApprovalStatus = 'pending_admin_approval' | 'approved' | 'rejected';

export interface Transaction {
  id: string;
  courseId: string;
  courseTitle: string;
  instructorName: string;
  payerName: string;
  payerEmail: string;
  payerPhone?: string;
  payerCity?: string;
  amount: number;
  currency: string;
  platformFee: number; // 20% platform commission
  instructorPayout: number; // 80% net instructor payout
  seatsCount: number;
  paymentType: PaymentType;
  escrowStatus: EscrowStatus;
  enrollmentStatus?: EnrollmentApprovalStatus;
  bankTransferRef?: string;
  receiptReference?: string;
  receiptFileName?: string;
  contractSigned?: boolean;
  engineeringApproved?: boolean;
  date: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserAccountRole;
  status: UserAccountStatus;
  verified: boolean;
  coursesCount: number;
  joinedDate: string;
  balance: number;
  trustTier?: TrustCertificateTier;
  trustCertificate?: TrustCertificate;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  modelUsed?: string;
}

export type GeminiModelType = 'gemini-3.1-flash-lite' | 'gemini-3.8-flash' | 'gemini-4-argon';

// ==========================================
// AXIS 4: ATTENDANCE & 3D EVALUATION TYPES
// ==========================================

export interface CourseSession {
  id: string;
  courseId: string;
  sessionNumber: number;
  title: string;
  date: string;
  time: string;
  durationMinutes: number;
  mode: CourseMode;
  locationOrLink: string;
  qrSecurityToken?: string;
  sessionPin?: string;
  completed: boolean;
}

export interface LearnerAttendanceRecord {
  learnerId: string;
  learnerName: string;
  learnerEmail: string;
  attendedSessionsCount: number;
  totalSessionsCount: number;
  attendanceRate: number; // percentage e.g. 85
  watchtimeMinutes?: number;
  verifiedByQr: boolean;
  badgeEligible: boolean; // attendanceRate >= 80
  badgeIssued: boolean;
}

export interface Evaluation3DSubmission {
  id: string;
  courseId: string;
  courseTitle: string;
  instructorName: string;
  learnerName: string;
  isAnonymous: boolean;
  submittedAt: string;
  // Dimension 1: Trainer Pedagogy (1-5)
  trainerPedagogyScore: number;
  trainerInteractivityScore: number;
  trainerPunctualityScore: number;
  trainerSubtotal: number; // %
  // Dimension 2: Content Quality (1-5)
  contentPracticalScore: number;
  contentModernityScore: number;
  contentClarityScore: number;
  contentSubtotal: number; // %
  // Dimension 3: Logistics & Tech (1-5)
  logisticsEquipmentScore: number;
  logisticsPlatformScore: number;
  logisticsSubtotal: number; // %
  // Overall Weighted Score (0-100%)
  overall3DScore: number;
  writtenFeedback: string;
}

// ==========================================
// AXIS 3: ESCROW TRANCHES & DISPUTE TYPES
// ==========================================

export interface EscrowTranche {
  trancheNumber: 1 | 2 | 3;
  title: string;
  percentage: number; // 25, 35, 40
  amount: number;
  status: 'pending' | 'ready_for_release' | 'released';
  conditionMet: boolean;
  conditionDescription: string;
  releasedAt?: string;
  bankTransferReference?: string;
}

export interface EscrowDispute {
  id: string;
  courseId: string;
  courseTitle: string;
  learnerName: string;
  learnerEmail: string;
  instructorName: string;
  amount: number;
  claimedAt: string;
  reasonCategory: 'hours_reduction' | 'syllabus_breach' | 'pre_course_cancellation' | 'trainer_absence';
  description: string;
  learnerAttendanceRate: number;
  status: 'under_review' | 'approved_full_refund' | 'approved_partial_refund' | 'rejected_funds_released';
  arbitrationVerdict?: string;
  resolvedAt?: string;
}

// ==========================================
// AXIS 5: ANTI-FRAUD & ANTI-CIRCUMVENTION TYPES
// ==========================================

export type FraudAlertSeverity = 'low' | 'medium' | 'high' | 'critical';
export type FraudAlertCategory =
  | 'off_platform_contact'
  | 'attendance_spoofing'
  | 'fake_review_attempt'
  | 'external_payment_solicitation';

export interface FraudAlert {
  id: string;
  userId: string;
  userName: string;
  userRole: UserAccountRole;
  category: FraudAlertCategory;
  severity: FraudAlertSeverity;
  detectedContent: string;
  timestamp: string;
  status: 'open' | 'warned' | 'escrow_frozen' | 'banned' | 'dismissed';
  disciplinaryActionNote?: string;
}


