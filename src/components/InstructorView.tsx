import React, { useState } from 'react';
import { 
  Home,
  GraduationCap, 
  Users, 
  DollarSign, 
  Award, 
  Plus, 
  Clock, 
  CheckCircle2, 
  TrendingUp, 
  ShieldCheck, 
  Calendar,
  AlertCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Video,
  MapPin,
  Sparkles,
  Send,
  FileText,
  BadgeCheck,
  Check,
  Download,
  Lock,
  LogOut,
  Eye,
  EyeOff,
  Star,
  Flame,
  QrCode,
  Layers,
  Sliders,
  Laptop,
  AlertTriangle,
  MessageSquare
} from 'lucide-react';
import { Course, Transaction, TrustCertificate, UserAccount, EscrowTranche } from '../types';
import { Language, translations } from '../translations';
import { TrustPassportCard } from './TrustPassportCard';
import { ALL_SPECIALIZATIONS } from '../data/specializationsData';
import { AttendanceManagerModal } from './AttendanceManagerModal';
import { Evaluation3DModal } from './Evaluation3DModal';
import { LiveClassroomModal } from './LiveClassroomModal';
import { CommunicationsHubModal } from './CommunicationsHubModal';

interface InstructorViewProps {
  instructorAccount: UserAccount;
  courses: Course[];
  transactions: Transaction[];
  onOpenCreateCourse: () => void;
  onRequestPayout: (courseTitle: string, amount: number) => void;
  onOpenCertificateModal?: (cert: TrustCertificate) => void;
  onBackToLearner?: () => void;
  onBackToDirectory?: () => void;
  onSwitchAccount?: () => void;
  onLogoutInstructor?: () => void;
  onCourseCreated?: (newCourse: Course) => void;
  onLoginAsThisInstructor?: () => void;
  isPublicView?: boolean;
  currentLang?: Language;
}

interface EnrolledLearnerItem {
  id: string;
  name: string;
  email: string;
  enrolledDate: string;
  paymentStatus: 'paid_escrow' | 'installment';
  attendanceRate: number;
  badgeIssued: boolean;
}

export const InstructorView: React.FC<InstructorViewProps> = ({
  instructorAccount,
  courses,
  transactions,
  onOpenCreateCourse,
  onRequestPayout,
  onOpenCertificateModal,
  onBackToLearner,
  onBackToDirectory,
  onSwitchAccount,
  onLogoutInstructor,
  onCourseCreated,
  onLoginAsThisInstructor,
  isPublicView = false,
  currentLang = 'ar',
}) => {
  const t = translations[currentLang];
  const [activeTab, setActiveTab] = useState<'tracking' | 'publisher' | 'accounting' | 'passport'>('tracking');
  const [payoutRequestedMessage, setPayoutRequestedMessage] = useState<string | null>(null);
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(courses[0]?.id || null);
  const [showFullEmails, setShowFullEmails] = useState(false);

  // Axis 4 & Live Classroom Modals
  const [attendanceModalCourse, setAttendanceModalCourse] = useState<Course | null>(null);
  const [evaluation3DModalCourse, setEvaluation3DModalCourse] = useState<Course | null>(null);
  const [liveClassroomCourse, setLiveClassroomCourse] = useState<Course | null>(null);
  const [showCommsHub, setShowCommsHub] = useState(false);

  // Mock enrolled learners per course for live management
  const [learnersByCourse, setLearnersByCourse] = useState<Record<string, EnrolledLearnerItem[]>>({
    'course-ai-mastery': [
      { id: 'lrn-1', name: 'أحمد التازي', email: 'ahmed.tazi@gmail.com', enrolledDate: '2026-11-01', paymentStatus: 'paid_escrow', attendanceRate: 100, badgeIssued: false },
      { id: 'lrn-2', name: 'سناء بناني', email: 'sanaa.b@yahoo.fr', enrolledDate: '2026-11-03', paymentStatus: 'paid_escrow', attendanceRate: 90, badgeIssued: false },
      { id: 'lrn-3', name: 'عمر القاسمي', email: 'omar.q@outlook.com', enrolledDate: '2026-11-04', paymentStatus: 'installment', attendanceRate: 85, badgeIssued: false },
      { id: 'lrn-warn', name: 'طارق الحسني', email: 'tariq.h@gmail.com', enrolledDate: '2026-11-05', paymentStatus: 'paid_escrow', attendanceRate: 64, badgeIssued: false },
    ],
    'course-fullstack-cloud': [
      { id: 'lrn-4', name: 'ياسين الفاسي', email: 'yassine.f@gmail.com', enrolledDate: '2026-11-02', paymentStatus: 'paid_escrow', attendanceRate: 95, badgeIssued: false },
      { id: 'lrn-5', name: 'لبنى الشريف', email: 'loubna.c@gmail.com', enrolledDate: '2026-11-04', paymentStatus: 'paid_escrow', attendanceRate: 88, badgeIssued: false },
      { id: 'lrn-warn2', name: 'مهدي العراقي', email: 'mehdi.i@gmail.com', enrolledDate: '2026-11-06', paymentStatus: 'paid_escrow', attendanceRate: 52, badgeIssued: false },
    ],
  });

  // Badge Issuance feedback
  const [badgeToast, setBadgeToast] = useState<string | null>(null);

  const handleIssueBadge = (courseId: string, learnerId: string, learnerName: string) => {
    const list = learnersByCourse[courseId] || [];
    const learner = list.find((l) => l.id === learnerId);
    
    // Safety Lock: Attendance must be >= 80%
    if (learner && learner.attendanceRate < 80) {
      setBadgeToast(`⚠️ نظام الحماية التعاقدية: لا يمكن منح الشارة للمتدرب "${learnerName}" لأن نسبة حضوره (${learner.attendanceRate}%) أقل من عتبة الـ 80% الإلزامية!`);
      setTimeout(() => setBadgeToast(null), 5000);
      return;
    }

    setLearnersByCourse((prev) => ({
      ...prev,
      [courseId]: list.map((l) => (l.id === learnerId ? { ...l, badgeIssued: true } : l)),
    }));
    setBadgeToast(`تم إصدار شارة التخرج واعتمادها في جواز مهارات "${learnerName}" بنجاح! 🎓`);
    setTimeout(() => setBadgeToast(null), 4000);
  };

  // Instructor Motivational & Performance Stats
  const totalCourses = courses.length;
  const totalStudents = courses.reduce((acc, c) => acc + (c.enrolledStudentsCount || (c.totalSeats - c.remainingSeats)), 0);
  const totalSeats = courses.reduce((acc, c) => acc + c.totalSeats, 0);
  const occupancyRate = totalSeats > 0 ? Math.round((totalStudents / totalSeats) * 100) : 84;
  
  // Escrow & Earnings for THIS instructor only (Kept strictly in accounting tab)
  const netInstructorTotal = transactions.reduce((acc, t) => acc + t.instructorPayout, 0);

  const pendingEscrow = transactions
    .filter((t) => t.escrowStatus === 'held_in_escrow')
    .reduce((acc, t) => acc + t.instructorPayout, 0);

  const releasedPayout = transactions
    .filter((t) => t.escrowStatus === 'released')
    .reduce((acc, t) => acc + t.instructorPayout, 0);

  const handleRequestPayoutClick = (courseTitle: string, amount: number) => {
    onRequestPayout(courseTitle, amount);
    setPayoutRequestedMessage(`تم تقديم طلب تحرير مستحقات Escrow بمبلغ ${amount.toLocaleString()} درهم إلى الإدارة للمراجعة والصرف البنكي!`);
    setTimeout(() => setPayoutRequestedMessage(null), 4000);
  };

  // Helper to mask emails for privacy
  const formatEmailPrivacy = (email: string) => {
    if (showFullEmails) return email;
    const parts = email.split('@');
    if (parts.length !== 2) return '***@***';
    const namePart = parts[0];
    const domain = parts[1];
    const maskedName = namePart.length > 2 ? `${namePart.slice(0, 2)}***` : '***';
    return `${maskedName}@${domain}`;
  };

  // Form state for publishing new course inside Publisher Tab
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState(ALL_SPECIALIZATIONS[0]?.id || '');
  const [newSpecialty, setNewSpecialty] = useState(ALL_SPECIALIZATIONS[0]?.specializations[0]?.name || '');
  const [newMode, setNewMode] = useState<'remote' | 'in-person'>('remote');
  const [newLocation, setNewLocation] = useState('Google Meet / القاعة الافتراضية');
  const [newPrice, setNewPrice] = useState('1800');
  const [newSeats, setNewSeats] = useState('15');
  const [newDuration, setNewDuration] = useState('30 ساعة (4 أسابيع)');
  const [newLevel, setNewLevel] = useState<'مبتدئ' | 'متوسط' | 'متقدم' | 'جميع المستويات'>('جميع المستويات');
  const [newBadgeName, setNewBadgeName] = useState('');
  const [newSyllabus, setNewSyllabus] = useState('المحور الأول: الأسس النظرية والمفاهيمية\nالمحور الثاني: التطبيقات العملية ودراسة الحالة\nالمحور الثالث: مشروع التخرج النهائي');
  const [publishSuccess, setPublishSuccess] = useState(false);

  const handlePublishCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newCourseObj: Course = {
      id: `course-${Date.now()}`,
      title: newTitle.trim(),
      category: activeCategoryObj.name,
      description: `برنامج تكويني متخصص في ${newSpecialty} مقدم من ${instructorAccount.name}.`,
      instructor: {
        name: instructorAccount.name,
        title: 'مكوّن معتمد في المنصة',
        avatar: courses[0]?.instructor.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        rating: 5.0,
        reviewsCount: 1,
        verified: true,
        trustTier: instructorAccount.trustTier || 'silver',
      },
      mode: newMode,
      location: newLocation,
      remainingSeats: Number(newSeats),
      totalSeats: Number(newSeats),
      enrolledStudentsCount: 0,
      price: Number(newPrice),
      currency: 'درهم',
      duration: newDuration,
      level: newLevel,
      image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
      syllabus: newSyllabus.split('\n').filter(Boolean),
      features: ['تطبيقات عملية معتمدة', 'إصدار شارة في جواز المهارات', 'ضمان مالي Escrow'],
      badgeName: newBadgeName || `شارة إتقان ${newTitle.slice(0, 20)}`,
      badgeIcon: 'Award',
      startDate: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
      featured: true,
      status: 'approved',
    };

    onCourseCreated?.(newCourseObj);
    setPublishSuccess(true);
    setTimeout(() => {
      setPublishSuccess(false);
      setActiveTab('tracking');
    }, 2000);
  };

  const activeCategoryObj = ALL_SPECIALIZATIONS.find((c) => c.id === newCategory) || ALL_SPECIALIZATIONS[0];

  const getTierDisplay = (tier?: string) => {
    switch (tier) {
      case 'diamond':
        return <span className="text-[10px] bg-cyan-950 text-[#06B6D4] px-3 py-1 rounded-full border border-cyan-800 font-bold">💎 رتبة الثقة الماسية (Diamond Tier)</span>;
      case 'gold':
        return <span className="text-[10px] bg-amber-950 text-amber-300 px-3 py-1 rounded-full border border-amber-800 font-bold">🥇 رتبة الثقة الذهبية (Gold Tier)</span>;
      case 'silver':
      default:
        return <span className="text-[10px] bg-slate-800 text-slate-300 px-3 py-1 rounded-full border border-slate-700 font-bold">🥈 رتبة الثقة الفضية (Silver Tier)</span>;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in font-['Alexandria']">
      
      {/* Toast notifications */}
      {payoutRequestedMessage && (
        <div className="p-4 rounded-2xl bg-emerald-950/90 border border-emerald-600 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in shadow-xl">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{payoutRequestedMessage}</span>
        </div>
      )}
      {badgeToast && (
        <div className="p-4 rounded-2xl bg-cyan-950/90 border border-cyan-500 text-cyan-200 text-xs flex items-center gap-2 animate-in fade-in shadow-xl">
          <Sparkles className="w-4 h-4 shrink-0 text-[#06B6D4]" />
          <span>{badgeToast}</span>
        </div>
      )}

      {/* Instructor Banner Header */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-[#06B6D4]/30 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/30 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
        <div className="flex items-center gap-4 text-center sm:text-right">
          <div className="relative">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#06B6D4] flex items-center justify-center text-white text-2xl font-black shadow-xl ring-2 ring-[#06B6D4]">
              {instructorAccount.name.charAt(0)}
            </div>
            <div className="absolute -bottom-1 -left-1 bg-emerald-500 text-slate-950 p-1 rounded-lg shadow">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {isPublicView
                  ? `الملف المهني والبرامج التدريبية: ${instructorAccount.name}`
                  : `لوحة تميز وإدارة المكوّن: ${instructorAccount.name}`}
              </h2>
              {getTierDisplay(instructorAccount.trustTier)}
            </div>
            <p className="text-xs text-slate-300 mt-1">
              {isPublicView ? (
                <span>مكوّن معتمد حاصل على جواز الثقة • استعرض البرامج التدريبية المتاحة وجواز الاعتماد المهني</span>
              ) : (
                <span>الحساب: <span className="font-mono text-cyan-300">{instructorAccount.email}</span> • فضاء متابعة التكوينات، رصد تفاعل ومستوى المتدربين، ومنح شارات جواز المهارات</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* 1. Always: Return to Home (العودة للرئيسية) */}
          {onBackToLearner && (
            <button
              onClick={onBackToLearner}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
              title="العودة للصفحة الرئيسية للمنصة"
            >
              <Home className="w-4 h-4 text-white" />
              <span>العودة للرئيسية</span>
            </button>
          )}

          {/* 2. Return to Instructors & Institutes Directory */}
          {onBackToDirectory && (
            <button
              onClick={onBackToDirectory}
              className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white text-xs font-bold border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
              title="العودة لدليل المكوّنين ومؤسسات التكوين"
            >
              <GraduationCap className="w-4 h-4 text-[#06B6D4]" />
              <span>العودة لدليل المكوّنين والمراكز</span>
            </button>
          )}

          {/* 3. If Public View: Optional Login for Owner */}
          {isPublicView && onLoginAsThisInstructor && (
            <button
              onClick={onLoginAsThisInstructor}
              className="px-3.5 py-2.5 rounded-2xl bg-purple-950/80 hover:bg-purple-900 text-purple-200 text-xs font-bold border border-purple-700/60 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
              title="الدخول لإدارة هذا البروفايل ونشر الدورات"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>دخول المكوّن لإدارة حسابه 🔑</span>
            </button>
          )}

          {/* 4. If Private Dashboard: Account Switcher & Create Course */}
          {!isPublicView && onSwitchAccount && (
            <button
              onClick={onSwitchAccount}
              className="px-3.5 py-2.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
              title="التبديل إلى حساب مكوّن آخر أو الخروج"
            >
              <LogOut className="w-3.5 h-3.5 text-amber-400" />
              <span>تبديل الحساب</span>
            </button>
          )}

          {!isPublicView && (
            <button
              onClick={() => setActiveTab('publisher')}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white text-xs sm:text-sm font-bold shadow-xl shadow-[#7C3AED]/20 hover:shadow-cyan-500/25 transition-all flex items-center gap-2 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>إعلان تكوين جديد</span>
            </button>
          )}
        </div>
      </div>

      {/* 4 Motivating & Competitive Indicators (المؤشرات التعريفية التنافسية والتحفيزية) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Metric 1: Quality Score */}
        <div className="glass-card p-4 rounded-2xl border border-cyan-500/30 bg-slate-950/60">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-medium">
            <span>مؤشر جودة التدريب</span>
            <Award className="w-4 h-4 text-[#06B6D4]" />
          </div>
          <div className="text-2xl font-black text-[#06B6D4] mt-1 font-mono">
            99 / 100
          </div>
          <div className="text-[10px] text-cyan-300 mt-1">مستوى الاعتماد الفائق (Diamond Quality)</div>
        </div>

        {/* Metric 2: Satisfaction Rate */}
        <div className="glass-card p-4 rounded-2xl border border-emerald-500/30 bg-slate-950/60">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-medium">
            <span>نسبة رضا المتدربين</span>
            <Star className="w-4 h-4 text-emerald-400 fill-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">
            99.4%
          </div>
          <div className="text-[10px] text-emerald-300 mt-1">تقييم ممتاز مبني على آراء المتدربين</div>
        </div>

        {/* Metric 3: Alumni */}
        <div className="glass-card p-4 rounded-2xl border border-purple-500/30 bg-slate-950/60">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-medium">
            <span>إجمالي الخريجين المؤهلين</span>
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-purple-300 mt-1 font-mono">
            +620 متخرج
          </div>
          <div className="text-[10px] text-purple-400 mt-1">نالوا شارات الاعتماد في جواز المهارات</div>
        </div>

        {/* Metric 4: Seat Occupancy & Urgency */}
        <div className="glass-card p-4 rounded-2xl border border-amber-500/30 bg-slate-950/60">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-medium">
            <span>نسبة الإقبال وإشغال المقاعد</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-300 mt-1 font-mono">
            {occupancyRate}%
          </div>
          <div className="text-[10px] text-amber-400 mt-1">{totalStudents} متدرب مسجل عبر {totalCourses} برامج</div>
        </div>

      </div>

      {/* Operational View Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-bold overflow-x-auto">
        <button
          onClick={() => setActiveTab('tracking')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'tracking'
              ? 'bg-slate-800 text-[#06B6D4] border border-[#06B6D4]/40 shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <GraduationCap className="w-4 h-4 text-[#06B6D4]" />
          <span>{isPublicView ? `التكوينات المعتمدة (${courses.length})` : `متابعة التكوينات ومؤشرات المتدربين (${courses.length})`}</span>
        </button>

        <button
          onClick={() => setActiveTab('passport')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'passport'
              ? 'bg-slate-800 text-purple-300 border border-purple-500/40 shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Award className="w-4 h-4 text-[#7C3AED]" />
          <span>جواز الثقة والاعتماد المؤسسي (Trust Passport)</span>
        </button>

        {!isPublicView && (
          <button
            onClick={() => setActiveTab('publisher')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'publisher'
                ? 'bg-slate-800 text-[#7C3AED] border border-[#7C3AED]/40 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>إعلان تكوين جديد (Publisher)</span>
          </button>
        )}

        {!isPublicView && (
          <button
            onClick={() => setActiveTab('accounting')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'accounting'
                ? 'bg-slate-800 text-emerald-400 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span>الوضعية المحاسباتية والـ Escrow الخاصة بك (خاص ومحمي)</span>
          </button>
        )}

        {!isPublicView && (
          <button
            type="button"
            onClick={() => setShowCommsHub(true)}
            className="px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap bg-slate-900 text-cyan-300 hover:bg-cyan-950/60 border border-cyan-700/40"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>مركز التواصل مع الإدارة والطلبة</span>
          </button>
        )}
      </div>

      {/* ================= TAB 1: TRACKING & LEARNERS ================= */}
      {activeTab === 'tracking' && (
        <div className="space-y-6">
          
          {/* Trust Passport for Instructors */}
          <section className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#06B6D4]" />
                <h3 className="text-base font-bold text-white">
                  جواز الثقة والاعتماد المهني الخاص بك (Instructor Trust Passport)
                </h3>
              </div>
              <span className="text-xs text-slate-400">
                درجة موثقة برقم تجاري وشهادات رسمية تدعم مكانتك التنافسية
              </span>
            </div>

            <TrustPassportCard
              onOpenCertificateModal={(cert) => onOpenCertificateModal?.(cert)}
              currentLang={currentLang}
            />
          </section>

          {/* 3D Evaluation Quality Index Section (Axis 4) */}
          <section className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900/90 to-purple-950/40 border border-slate-800 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[#7C3AED]/20 text-purple-300 border border-purple-500/40">
                  <Layers className="w-3.5 h-3.5 text-[#06B6D4]" />
                  <span>مؤشر التقييم ثلاثي الأبعاد المعتمد (Certified 3D Evaluation Radar)</span>
                </div>
                <h3 className="text-base sm:text-lg font-black text-white">
                  محصلة تقييمات المتدربين الشفافة والمحمية للمكوّن والمحتوى واللوجستيك
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setEvaluation3DModalCourse(courses[0] || null)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-95 text-white text-xs font-bold shadow-md cursor-pointer transition-all"
              >
                <Sliders className="w-3.5 h-3.5 text-cyan-200" />
                <span>معاينة نموذج التقييم ثلاثي الأبعاد 3D</span>
              </button>
            </div>

            {/* 3 Pillars of 3D Evaluation */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {/* Pillar 1: Trainer Pedagogy */}
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-purple-800/40 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <GraduationCap className="w-4 h-4 text-[#06B6D4]" />
                    <span>أداء المكوّن البيداغوجي</span>
                  </div>
                  <span className="font-mono font-black text-base text-purple-400">99.2%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-purple-500 rounded-full" style={{ width: '99.2%' }}></div>
                </div>
                <p className="text-[11px] text-slate-400">
                  كفاءة الشرح، التفاعل النشط، والالتزام الصارم بمواعيد الحصص.
                </p>
              </div>

              {/* Pillar 2: Content & Syllabus */}
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-cyan-800/40 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Laptop className="w-4 h-4 text-cyan-400" />
                    <span>جودة المحتوى والمنهج</span>
                  </div>
                  <span className="font-mono font-black text-base text-cyan-400">98.6%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-cyan-400 rounded-full" style={{ width: '98.6%' }}></div>
                </div>
                <p className="text-[11px] text-slate-400">
                  قيمة الورشات التطبيقية، المنهج الحديث، وملاءمة المشاريع للسوق.
                </p>
              </div>

              {/* Pillar 3: Logistics & Tech */}
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-emerald-800/40 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Building2 className="w-4 h-4 text-emerald-400" />
                    <span>الظروف اللوجستية والبث</span>
                  </div>
                  <span className="font-mono font-black text-base text-emerald-400">97.4%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full" style={{ width: '97.4%' }}></div>
                </div>
                <p className="text-[11px] text-slate-400">
                  تجهيزات القاعة المريحة للحضوري، واستقرار منصة البث لعن بُعد.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-cyan-950/30 border border-cyan-800/40 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-300">
              <span className="flex items-center gap-1.5 font-bold text-cyan-300">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span>المحصلة الإجمالية الموزونة: 98.4 / 100 (رتبة الجودة الماسية الفائقة Diamond Tier)</span>
              </span>
              <span className="text-[11px] text-slate-400">
                مبني على 124 تقييماً موثقاً بهويات محمية مجهولة
              </span>
            </div>
          </section>

          {/* Active Courses List with Trackers */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">
                التكوينات التابعة لحسابك ومؤشرات حجز المقاعد
              </h3>
              <span className="text-xs text-[#06B6D4] font-bold">
                {courses.length} دورات معتمدة
              </span>
            </div>

            {courses.length === 0 ? (
              <div className="p-10 rounded-2xl bg-slate-900/60 border border-slate-800 text-center space-y-3">
                <GraduationCap className="w-10 h-10 text-slate-500 mx-auto" />
                <h4 className="text-base font-bold text-white">لا توجد تكوينات منشورة باسمك حالياً</h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  يمكنك البدء بنشر تكوينك الأول عبر زر "إعلان تكوين جديد" لتحديد المنهج واستقبال المتدربين.
                </p>
                <button
                  onClick={() => setActiveTab('publisher')}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white text-xs font-bold cursor-pointer"
                >
                  نشر أول تكوين لك الآن
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {courses.map((course) => {
                  const enrolledCount = course.enrolledStudentsCount || (course.totalSeats - course.remainingSeats);
                  const isExpanded = expandedCourseId === course.id;
                  const learners = learnersByCourse[course.id] || [
                    { id: 'mock-1', name: 'رشيد العلمي', email: 'rachid.alami@gmail.com', enrolledDate: '2026-11-05', paymentStatus: 'paid_escrow' as const, attendanceRate: 100, badgeIssued: false },
                    { id: 'mock-2', name: 'مريم الصقلي', email: 'meryem.s@yahoo.fr', enrolledDate: '2026-11-07', paymentStatus: 'paid_escrow' as const, attendanceRate: 95, badgeIssued: false },
                  ];

                  const coursePercent = Math.round((enrolledCount / course.totalSeats) * 100);

                  return (
                    <div
                      key={course.id}
                      className="glass-card rounded-2xl border border-slate-800 bg-slate-900/80 overflow-hidden transition-all shadow-xl"
                    >
                      {/* Course Summary Row */}
                      <div className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        
                        <div className="flex items-center gap-3.5">
                          <img
                            src={course.image}
                            alt={course.title}
                            className="w-16 h-16 rounded-2xl object-cover shrink-0 ring-1 ring-slate-700"
                          />
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-base font-bold text-white line-clamp-1">{course.title}</h4>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
                                نشط ومفتوح
                              </span>
                            </div>
                            <span className="text-xs text-slate-400 block mt-0.5">
                              {course.category} • {course.mode === 'remote' ? 'عن بُعد تفاعلي' : 'حضوري'} • {course.duration}
                            </span>
                            <span className="text-xs text-cyan-300 font-bold block mt-1">
                              رسوم المقعد: {course.price} درهم • الشارة الممنوحة: {course.badgeName}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
                          <div className="text-left min-w-[140px]">
                            <div className="flex items-center justify-between text-[11px] text-slate-400">
                              <span>حجز المقاعد:</span>
                              <span className="font-bold text-amber-300 font-mono">{enrolledCount} / {course.totalSeats}</span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-slate-950 mt-1 overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-amber-400 to-[#06B6D4] rounded-full" style={{ width: `${coursePercent}%` }}></div>
                            </div>
                            <span className="text-[10px] text-amber-400 font-bold block mt-0.5">
                              (متبقي {course.remainingSeats} مقاعد فقط!)
                            </span>
                          </div>

                          <button
                            onClick={() => setExpandedCourseId(isExpanded ? null : course.id)}
                            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white cursor-pointer flex items-center gap-1.5 text-xs font-bold transition-all shadow-sm"
                          >
                            <span>{isExpanded ? 'إخفاء التفاصيل' : (isPublicView ? 'تفاصيل المنهج والتسجيل' : 'متابعة المسجلين')}</span>
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </div>

                      </div>

                      {/* Course Expandable Management Drawer */}
                      {isExpanded && (
                        <div className="border-t border-slate-800 p-5 bg-slate-950/60 space-y-4">
                          
                          {/* PUBLIC VIEW: Display Syllabus & Enrollment Details */}
                          {isPublicView ? (
                            <div className="space-y-4">
                              <div>
                                <h5 className="text-xs font-bold text-[#06B6D4] uppercase tracking-wider">نبذة عن البرنامج:</h5>
                                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{course.description}</p>
                              </div>

                              <div>
                                <h5 className="text-xs font-bold text-purple-300 uppercase tracking-wider mb-2">محاور المنهج التدريبي المعتمد (Syllabus):</h5>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {course.syllabus.map((unit, idx) => (
                                    <div key={idx} className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200">
                                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                      <span>{unit}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-cyan-950/40 border border-cyan-800/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                                <div>
                                  <div className="text-xs font-bold text-white">رسوم التسجيل المعتمدة: {course.price} {course.currency}</div>
                                  <div className="text-[11px] text-slate-400 mt-0.5">الدفع مؤمن بحساب وسيط Escrow بنسبة 100% ويمنح شارة معتمدة</div>
                                </div>
                                <button
                                  onClick={() => onBackToLearner?.()}
                                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#06B6D4] to-teal-500 hover:from-cyan-400 text-slate-950 text-xs font-black shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
                                >
                                  حجز مقعد الآن في سوق التكوينات
                                </button>
                              </div>
                            </div>
                          ) : (
                            /* PRIVATE VIEW: Display Attendance & Badge Issuance Table */
                            <div className="space-y-4">
                              <div className="flex items-center justify-between flex-wrap gap-2">
                                <div className="flex items-center gap-2">
                                  <Users className="w-4 h-4 text-[#06B6D4]" />
                                  <h5 className="text-xs sm:text-sm font-bold text-white">
                                    رصد الحضور وإصدار شارات جواز المهارات للمسجلين ({learners.length} متدربين)
                                  </h5>
                                </div>

                                {/* Action Buttons: Smart Attendance & Privacy mask */}
                                <div className="flex items-center gap-2 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => setLiveClassroomCourse(course)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:opacity-95 text-white text-[11px] font-bold border border-emerald-400/40 cursor-pointer shadow-md transition-all"
                                  >
                                    <Video className="w-3.5 h-3.5 text-white" />
                                    <span>بدء البث الحي المدمج (عن بعد)</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => setAttendanceModalCourse(course)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-900 to-cyan-900 hover:from-purple-800 text-white text-[11px] font-bold border border-cyan-500/40 cursor-pointer shadow-md transition-all"
                                  >
                                    <QrCode className="w-3.5 h-3.5 text-cyan-300" />
                                    <span>إدارة الحضور والـ QR الذكي</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => setEvaluation3DModalCourse(course)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-purple-300 hover:text-white text-[11px] font-bold border border-purple-700/40 cursor-pointer"
                                  >
                                    <Sliders className="w-3.5 h-3.5 text-[#06B6D4]" />
                                    <span>التقييم ثلاثي الأبعاد 3D</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => setShowFullEmails(!showFullEmails)}
                                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold cursor-pointer"
                                  >
                                    {showFullEmails ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                    <span>{showFullEmails ? 'إخفاء البريد' : 'إظهار البريد'}</span>
                                  </button>
                                </div>
                              </div>

                              <div className="overflow-x-auto">
                                <table className="w-full text-right text-xs">
                                  <thead>
                                    <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                                      <th className="p-2.5">المتدرب</th>
                                      <th className="p-2.5">تاريخ التسجيل</th>
                                      <th className="p-2.5">حالة الرسوم (Escrow)</th>
                                      <th className="p-2.5">نسبة الحضور التراكمية</th>
                                      <th className="p-2.5 text-center">إصدار الشارة لجواز المهارات</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-800/60">
                                    {learners.map((learner) => (
                                      <tr key={learner.id} className="hover:bg-slate-900/50">
                                        <td className="p-2.5 font-bold text-white">
                                          {learner.name}
                                          <span className="block text-[10px] text-slate-500 font-mono">
                                            {formatEmailPrivacy(learner.email)}
                                          </span>
                                        </td>
                                        <td className="p-2.5 text-slate-400 font-mono">{learner.enrolledDate}</td>
                                        <td className="p-2.5">
                                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800">
                                            مؤمّنة في الضمان ✓
                                          </span>
                                        </td>
                                        <td className="p-2.5">
                                          <div className="flex items-center gap-2">
                                            <span className={`font-mono font-bold text-xs ${
                                              learner.attendanceRate >= 80 ? 'text-cyan-300' : 'text-rose-400'
                                            }`}>
                                              {learner.attendanceRate}%
                                            </span>
                                            {learner.attendanceRate < 80 && (
                                              <span className="text-[10px] text-rose-400 font-bold bg-rose-950/60 px-1.5 py-0.5 rounded border border-rose-800">
                                                دون عتبة 80% ⚠
                                              </span>
                                            )}
                                          </div>
                                        </td>
                                        <td className="p-2.5 text-center">
                                          {learner.badgeIssued ? (
                                            <span className="inline-flex items-center gap-1 text-[10px] text-cyan-300 font-bold bg-cyan-950/80 px-2 py-0.5 rounded-lg border border-cyan-700">
                                              <BadgeCheck className="w-3.5 h-3.5" />
                                              <span>تم الإصدار بالجواز</span>
                                            </span>
                                          ) : learner.attendanceRate >= 80 ? (
                                            <button
                                              onClick={() => handleIssueBadge(course.id, learner.id, learner.name)}
                                              className="inline-flex items-center gap-1 text-[11px] font-bold text-white bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] px-3 py-1 rounded-lg hover:shadow-md cursor-pointer"
                                            >
                                              <Sparkles className="w-3 h-3 text-amber-300" />
                                              <span>منح الشارة</span>
                                            </button>
                                          ) : (
                                            <button
                                              disabled
                                              title="محظور بقفل الأمان: نسبة الحضور دون 80% (مخالفة لميثاق التدريب والعقد الإلكتروني)"
                                              className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg cursor-not-allowed opacity-75"
                                            >
                                              <Lock className="w-3 h-3 text-rose-400" />
                                              <span>محظور (&lt; 80%)</span>
                                            </button>
                                          )}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}

                        </div>
                      )}

                    </div>
                  );
                })}
              </div>
            )}

          </div>

        </div>
      )}

      {/* ================= TAB: TRUST PASSPORT ================= */}
      {activeTab === 'passport' && (
        <div className="space-y-6">
          <section className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#06B6D4]" />
                <h3 className="text-base font-bold text-white">
                  جواز الثقة والاعتماد المؤسسي الرسمي (Certified Trust Passport)
                </h3>
              </div>
              <span className="text-xs text-slate-400">
                درجة موثقة برقم تجاري وشهادات رسمية تدعم موثوقية التكوينات
              </span>
            </div>

            <TrustPassportCard
              onOpenCertificateModal={(cert) => onOpenCertificateModal?.(cert)}
              currentLang={currentLang}
            />
          </section>

          {/* 3D Evaluation Quality Index Section (Axis 4) */}
          <section className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900/90 to-purple-950/40 border border-slate-800 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[#7C3AED]/20 text-purple-300 border border-purple-500/40">
                  <Layers className="w-3.5 h-3.5 text-[#06B6D4]" />
                  <span>مؤشر التقييم ثلاثي الأبعاد المعتمد (Certified 3D Evaluation Radar)</span>
                </div>
                <h3 className="text-base sm:text-lg font-black text-white">
                  محصلة تقييمات المتدربين الشفافة والمحمية للمكوّن والمحتوى واللوجستيك
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setEvaluation3DModalCourse(courses[0] || null)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-95 text-white text-xs font-bold shadow-md cursor-pointer transition-all"
              >
                <Sliders className="w-3.5 h-3.5 text-cyan-200" />
                <span>معاينة نموذج التقييم ثلاثي الأبعاد 3D</span>
              </button>
            </div>

            {/* 3 Pillars of 3D Evaluation */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {/* Pillar 1: Trainer Pedagogy */}
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-purple-800/40 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <GraduationCap className="w-4 h-4 text-[#06B6D4]" />
                    <span>أداء المكوّن البيداغوجي</span>
                  </div>
                  <span className="font-mono font-black text-base text-purple-400">99.2%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-purple-500 rounded-full" style={{ width: '99.2%' }}></div>
                </div>
                <p className="text-[11px] text-slate-400">
                  كفاءة الشرح، التفاعل النشط، والالتزام الصارم بمواعيد الحصص.
                </p>
              </div>

              {/* Pillar 2: Content & Syllabus */}
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-cyan-800/40 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Laptop className="w-4 h-4 text-cyan-400" />
                    <span>جودة المحتوى والمنهج</span>
                  </div>
                  <span className="font-mono font-black text-base text-cyan-400">98.6%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-cyan-400 rounded-full" style={{ width: '98.6%' }}></div>
                </div>
                <p className="text-[11px] text-slate-400">
                  قيمة الورشات التطبيقية، المنهج الحديث، وملاءمة المشاريع للسوق.
                </p>
              </div>

              {/* Pillar 3: Logistics & Tech */}
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-emerald-800/40 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Building2 className="w-4 h-4 text-emerald-400" />
                    <span>الظروف اللوجستية والبث</span>
                  </div>
                  <span className="font-mono font-black text-base text-emerald-400">97.4%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full" style={{ width: '97.4%' }}></div>
                </div>
                <p className="text-[11px] text-slate-400">
                  تجهيزات القاعة المريحة للحضوري، واستقرار منصة البث لعن بُعد.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-cyan-950/30 border border-cyan-800/40 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-300">
              <span className="flex items-center gap-1.5 font-bold text-cyan-300">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span>المحصلة الإجمالية الموزونة: 98.4 / 100 (رتبة الجودة الماسية الفائقة Diamond Tier)</span>
              </span>
              <span className="text-[11px] text-slate-400">
                مبني على 124 تقييماً موثقاً بهويات محمية مجهولة
              </span>
            </div>
          </section>
        </div>
      )}

      {/* ================= TAB 2: COURSE PUBLISHER ================= */}
      {activeTab === 'publisher' && (
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-800 bg-slate-900/90 space-y-6">
          
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#06B6D4]" />
              <span>إعلان ونشر تكوين جديد باسم: {instructorAccount.name}</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              املأ تفاصيل التكوين، الجدول الزمني، والمخرجات المهارية لنشره في سوق BeInSkills
            </p>
          </div>

          {publishSuccess ? (
            <div className="p-8 rounded-2xl bg-emerald-950/60 border border-emerald-500 text-center space-y-3 animate-in zoom-in-95">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <h4 className="text-lg font-bold text-white">تم نشر التكوين بنجاح!</h4>
              <p className="text-xs text-emerald-200">
                التكوين معروض الآن في سوق BeInSkills المفتوح ومتاح لحجز المقاعد.
              </p>
            </div>
          ) : (
            <form onSubmit={handlePublishCourse} className="space-y-4 text-xs">
              
              <div>
                <label className="block text-slate-300 font-bold mb-1">عنوان التكوين الاحترافي:</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="مثال: المعسكر المتقدم في الإخراج السينمائي وهندسة الصوت"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none focus:border-[#06B6D4]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">قطاع التكوين الأساسي:</label>
                  <select
                    value={newCategory}
                    onChange={(e) => {
                      setNewCategory(e.target.value);
                      const cat = ALL_SPECIALIZATIONS.find((c) => c.id === e.target.value);
                      if (cat?.specializations[0]) setNewSpecialty(cat.specializations[0].name);
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none focus:border-[#06B6D4]"
                  >
                    {ALL_SPECIALIZATIONS.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">التخصص الدقيق:</label>
                  <select
                    value={newSpecialty}
                    onChange={(e) => setNewSpecialty(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none focus:border-[#06B6D4]"
                  >
                    {activeCategoryObj.specializations.map((spec) => (
                      <option key={spec.name} value={spec.name}>{spec.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">صيغة التكوين:</label>
                  <select
                    value={newMode}
                    onChange={(e) => setNewMode(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none focus:border-[#06B6D4]"
                  >
                    <option value="remote">عن بُعد تفاعلي (Online Live)</option>
                    <option value="in-person">حضوري بقاعة تدريبية (In-Person)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">سعر المقعد (درهم):</label>
                  <input
                    type="number"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none focus:border-[#06B6D4]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">عدد المقاعد الإجمالي:</label>
                  <input
                    type="number"
                    required
                    value={newSeats}
                    onChange={(e) => setNewSeats(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none focus:border-[#06B6D4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">المدة الزمنية الإجمالية:</label>
                  <input
                    type="text"
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    placeholder="مثال: 4 أسابيع (24 ساعة تطبيقية)"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none focus:border-[#06B6D4]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">مستوى التكوين:</label>
                  <select
                    value={newLevel}
                    onChange={(e) => setNewLevel(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none focus:border-[#06B6D4]"
                  >
                    <option value="جميع المستويات">جميع المستويات</option>
                    <option value="مبتدئ">مبتدئ</option>
                    <option value="متوسط">متوسط</option>
                    <option value="متقدم">متقدم</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">اسم شارة التخرج (التي ستمنح في جواز المهارات):</label>
                <input
                  type="text"
                  value={newBadgeName}
                  onChange={(e) => setNewBadgeName(e.target.value)}
                  placeholder="مثال: شارة مخرج سينمائي معتمد / Certified Screenplay Master"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none focus:border-[#06B6D4]"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">المنهج التدريبي التفصيلي (Syllabus):</label>
                <textarea
                  rows={4}
                  value={newSyllabus}
                  onChange={(e) => setNewSyllabus(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 outline-none focus:border-[#06B6D4] resize-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('tracking')}
                  className="px-4 py-2.5 rounded-xl text-slate-400 hover:text-white bg-slate-800 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl font-bold text-white bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:shadow-lg shadow-cyan-500/20 cursor-pointer"
                >
                  نشر التكوين في سوق المنصة
                </button>
              </div>

            </form>
          )}

        </div>
      )}

      {/* ================= TAB 3: ACCOUNTING & ESCROW (STRICTLY PRIVATE) ================= */}
      {activeTab === 'accounting' && (
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-emerald-500/30 bg-slate-900/90 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <span>الوضعية المحاسباتية والضمان المالي الخاص بك (Escrow) 🔒</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  فضاء مالي مشفر ومحصور بحسابك: <span className="text-cyan-300 font-bold">{instructorAccount.name}</span>
                </p>
              </div>
            </div>

            <button
              onClick={() => handleRequestPayoutClick('كافة المستحقات المتاحة', releasedPayout || netInstructorTotal)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-all cursor-pointer shadow-lg shadow-emerald-400/20"
            >
              طلب تحويل بنكي للمستحقات
            </button>
          </div>

          {/* 3 Private Financial KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
              <div className="text-[11px] text-slate-400 font-medium">صافي مستحقاتك المحققة:</div>
              <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">
                {netInstructorTotal.toLocaleString()} <span className="text-xs">درهم</span>
              </div>
              <div className="text-[10px] text-slate-400 mt-1">حصتك الصافية (80% بعد خصم رسوم المنصة 20%)</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/70 border border-amber-500/30">
              <div className="text-[11px] text-slate-400 font-medium">أموالك المحتجزة في الضمان (Escrow):</div>
              <div className="text-2xl font-black text-amber-300 mt-1 font-mono">
                {pendingEscrow.toLocaleString()} <span className="text-xs">درهم</span>
              </div>
              <div className="text-[10px] text-amber-400/90 mt-1">تُحرر تباعاً مع تقدم الساعات التدريبية</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
              <div className="text-[11px] text-slate-400 font-medium">دفعات تم تحويلها لحسابك البنكي:</div>
              <div className="text-2xl font-black text-[#06B6D4] mt-1 font-mono">
                {releasedPayout.toLocaleString()} <span className="text-xs">درهم</span>
              </div>
              <div className="text-[10px] text-cyan-400 mt-1">تحويلات بنكية مكتملة</div>
            </div>
          </div>

          {/* ================= AXIS 3: ESCROW 3-TRANCHE MILESTONES ARCHITECTURE ================= */}
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-emerald-500/30 space-y-5">
            <div className="flex items-start justify-between flex-wrap gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>آلية الصرف التدريجي للضمان المالي (Escrow Milestone System)</span>
                </div>
                <h4 className="text-base font-bold text-white flex items-center gap-2">
                  <span>خارطة تحرير المستحقات المرحلية (25% • 35% • 40%)</span>
                </h4>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                  يتم تأمين أموال التكوينات في حساب الضمان البنكي (Escrow) وتحريرها لحسابك تباعاً وفق إنجاز مراحل التكوين الموثقة بنظام الحضور الذكي وتقييم الجودة الثلاثي، مع اقتطاع عمولة المنصة الثابتة (20%) وصرف الصافي (80%) فور استيفاء شروط المرحلة.
                </p>
              </div>

              {/* RIB Details Badge */}
              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-700 text-right text-xs space-y-1">
                <div className="text-[10px] text-slate-400">الحساب البنكي المعتمد للصرف (RIB):</div>
                <div className="font-mono text-cyan-300 font-bold text-xs tracking-wider">
                  230 780 00456123987456 12 01
                </div>
                <div className="text-[10px] text-emerald-400 flex items-center justify-end gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>موثق ومطابق للاسم القانوني</span>
                </div>
              </div>
            </div>

            {/* Courses Milestone Breakdown */}
            <div className="space-y-4">
              {courses.map((course) => {
                const courseStudents = course.currentStudents || 0;
                const courseGross = course.price * courseStudents;
                const courseNet = Math.round(courseGross * 0.8);
                const t1Amount = Math.round(courseNet * 0.25);
                const t2Amount = Math.round(courseNet * 0.35);
                const t3Amount = Math.round(courseNet * 0.40);

                // Simulation based on course progress / students
                const isT1Released = courseStudents > 0;
                const isT2Released = (course.rating || 0) >= 4.5 && courseStudents >= 5;
                const isT3Released = false; // Buffer 48h active

                return (
                  <div key={course.id} className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                        <span className="font-bold text-white text-sm">{course.title}</span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                          {courseStudents} متدرب مسجل
                        </span>
                      </div>
                      <div className="text-xs">
                        <span className="text-slate-400">إجمالي صافي الدورة (80%): </span>
                        <span className="text-emerald-400 font-bold font-mono text-sm">{courseNet.toLocaleString()} درهم</span>
                      </div>
                    </div>

                    {/* 3 Milestone Tranches Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {/* Tranche 1 */}
                      <div className={`p-3.5 rounded-xl border text-xs space-y-2 transition-all ${
                        isT1Released
                          ? 'bg-emerald-950/20 border-emerald-500/40 text-slate-200'
                          : 'bg-slate-900/40 border-slate-800 text-slate-400'
                      }`}>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-emerald-400">الدفعة 1 (25%)</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            isT1Released ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                          }`}>
                            {isT1Released ? 'محرر ومتاح للصرف ✓' : 'قيد الانتظار ⏳'}
                          </span>
                        </div>
                        <div className="font-mono text-base font-black text-white">
                          {t1Amount.toLocaleString()} <span className="text-xs font-normal text-slate-400">درهم</span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-tight">
                          <span className="text-slate-300 font-medium">الشرط:</span> انطلاق الدورة وتثبيت الحضور لأول حصة تدريبية بنجاح.
                        </p>
                        {isT1Released && (
                          <button
                            onClick={() => handleRequestPayoutClick(`الدفعة 1 (25%) - ${course.title}`, t1Amount)}
                            className="w-full mt-1 py-1.5 px-3 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 font-bold text-[11px] transition-all cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <DollarSign className="w-3.5 h-3.5" />
                            <span>طلب تحويل الدفعة 1</span>
                          </button>
                        )}
                      </div>

                      {/* Tranche 2 */}
                      <div className={`p-3.5 rounded-xl border text-xs space-y-2 transition-all ${
                        isT2Released
                          ? 'bg-emerald-950/20 border-emerald-500/40 text-slate-200'
                          : 'bg-slate-900/40 border-slate-800 text-slate-400'
                      }`}>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-cyan-400">الدفعة 2 (35%)</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            isT2Released ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-amber-300'
                          }`}>
                            {isT2Released ? 'محرر ومتاح للصرف ✓' : 'قيد الإنجاز ⏳'}
                          </span>
                        </div>
                        <div className="font-mono text-base font-black text-white">
                          {t2Amount.toLocaleString()} <span className="text-xs font-normal text-slate-400">درهم</span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-tight">
                          <span className="text-slate-300 font-medium">الشرط:</span> إنجاز 50% من الساعات التدريبية وتأكيد سير المنهج.
                        </p>
                        {isT2Released ? (
                          <button
                            onClick={() => handleRequestPayoutClick(`الدفعة 2 (35%) - ${course.title}`, t2Amount)}
                            className="w-full mt-1 py-1.5 px-3 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30 font-bold text-[11px] transition-all cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <DollarSign className="w-3.5 h-3.5" />
                            <span>طلب تحويل الدفعة 2</span>
                          </button>
                        ) : (
                          <div className="text-[10px] text-slate-500 flex items-center gap-1 pt-1">
                            <Clock className="w-3 h-3 text-amber-400/70" />
                            <span>يتطلب إثبات حضور 50% من الساعات</span>
                          </div>
                        )}
                      </div>

                      {/* Tranche 3 */}
                      <div className={`p-3.5 rounded-xl border text-xs space-y-2 transition-all ${
                        isT3Released
                          ? 'bg-emerald-950/20 border-emerald-500/40 text-slate-200'
                          : 'bg-slate-900/40 border-slate-800 text-slate-400'
                      }`}>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-amber-400">الدفعة 3 (40%)</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            isT3Released ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}>
                            {isT3Released ? 'محرر ومتاح للصرف ✓' : 'مؤمّن في الضمان (Escrow) 🔒'}
                          </span>
                        </div>
                        <div className="font-mono text-base font-black text-white">
                          {t3Amount.toLocaleString()} <span className="text-xs font-normal text-slate-400">درهم</span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-tight">
                          <span className="text-slate-300 font-medium">الشرط:</span> ختام التكوين + تسليم الشارات بجواز المهارات + فترة أمان 48h.
                        </p>
                        <div className="text-[10px] text-amber-400/80 flex items-center gap-1 pt-1">
                          <ShieldCheck className="w-3 h-3 shrink-0" />
                          <span>فترة أمان 48 ساعة لفحص عدم وجود طعون أو نزاعات</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Transactions ledger */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold text-slate-300">سجل المعاملات والتحصيلات الخاصة بدوراتك:</h4>
            {transactions.length === 0 ? (
              <div className="p-8 rounded-2xl bg-slate-950/60 border border-slate-800 text-center space-y-2">
                <DollarSign className="w-8 h-8 text-slate-600 mx-auto" />
                <div className="text-sm font-bold text-white">لا توجد معاملات مسجلة بعد لهذا الحساب</div>
                <p className="text-xs text-slate-400">
                  ستظهر المدفوعات والضمانات البنكية المحتجزة فور تسجيل المتدربين في برامجك التدريبية.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-800/80 bg-slate-950/60 rounded-2xl border border-slate-800 overflow-hidden text-xs">
                {transactions.map((tx) => (
                  <div key={tx.id} className="p-4 flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <div className="font-bold text-white">{tx.courseTitle}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        المسدد: {tx.payerName} ({formatEmailPrivacy(tx.payerEmail)}) • {tx.date}
                      </div>
                    </div>

                    <div className="text-left flex items-center gap-4">
                      <div>
                        <span className="text-[10px] text-slate-400 block">صافي مستحقاتك (80%):</span>
                        <span className="font-bold text-emerald-400 font-mono text-sm">
                          +{tx.instructorPayout} درهم
                        </span>
                      </div>

                      <span
                        className={`text-[10px] px-2.5 py-1 rounded-full border font-bold ${
                          tx.escrowStatus === 'released'
                            ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                            : 'bg-amber-950/80 text-amber-300 border-amber-800'
                        }`}
                      >
                        {tx.escrowStatus === 'released' ? 'محرر ومتاح للصرف ✓' : 'مؤمّن في الضمان (Escrow) 🔒'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Axis 4 Modals */}
      {attendanceModalCourse && (
        <AttendanceManagerModal
          isOpen={!!attendanceModalCourse}
          onClose={() => setAttendanceModalCourse(null)}
          course={attendanceModalCourse}
          currentLang={currentLang}
          onIssueBadgeToLearner={(learnerId, learnerName) => {
            handleIssueBadge(attendanceModalCourse.id, learnerId, learnerName);
          }}
        />
      )}

      {evaluation3DModalCourse && (
        <Evaluation3DModal
          isOpen={!!evaluation3DModalCourse}
          onClose={() => setEvaluation3DModalCourse(null)}
          course={evaluation3DModalCourse}
          currentLang={currentLang}
          onEvaluationSubmitted={(submission) => {
            setBadgeToast(`تم تسجيل تقييمك بنجاح! بمؤشر جودة إجمالي: ${submission.overall3DScore}% 🌟`);
            setTimeout(() => setBadgeToast(null), 5000);
          }}
        />
      )}

      {liveClassroomCourse && (
        <LiveClassroomModal
          isOpen={!!liveClassroomCourse}
          onClose={() => setLiveClassroomCourse(null)}
          course={liveClassroomCourse}
          viewerRole="instructor"
          viewerName={instructorAccount.name}
        />
      )}

      <CommunicationsHubModal
        isOpen={showCommsHub}
        onClose={() => setShowCommsHub(false)}
        userRole="instructor"
        userName={instructorAccount.name}
      />

    </div>
  );
};
