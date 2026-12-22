import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  CreditCard, 
  Wallet, 
  Layers, 
  Building2, 
  CheckCircle2, 
  Sparkles, 
  ArrowLeft,
  Lock,
  Percent,
  Calendar,
  Users,
  Store,
  Receipt,
  QrCode,
  User,
  BookOpen,
  Award,
  FileSignature,
  ArrowRight,
  Clock,
  LogIn
} from 'lucide-react';
import { Course, PaymentType, UserProfile, Transaction } from '../types';
import { saveTransactionToFirestore } from '../services/firestoreSync';

interface CheckoutModalProps {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onPaymentSuccess: (transaction: Transaction, updatedWalletBalance: number) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  course,
  isOpen,
  onClose,
  userProfile,
  onPaymentSuccess,
}) => {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [paymentType, setPaymentType] = useState<PaymentType>('bank-transfer');
  const [b2bSeatsCount, setB2bSeatsCount] = useState<number>(5);
  const [useWalletCashback, setUseWalletCashback] = useState<boolean>(false);
  const [payerName, setPayerName] = useState(userProfile.name);
  const [payerEmail, setPayerEmail] = useState('yassine.student@beinskills.ma');
  const [payerPhone, setPayerPhone] = useState('');
  const [payerCity, setPayerCity] = useState('الدار البيضاء');
  const [engineeringApproved, setEngineeringApproved] = useState(false);
  const [contractSigned, setContractSigned] = useState(false);
  const [companyName, setCompanyName] = useState('شركة النظم المبتكرة B2B');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [bankTransferRef] = useState(() => 'BS-VIR-' + Math.floor(100000 + Math.random() * 900000));
  const [userTransferReceiptId, setUserTransferReceiptId] = useState('');
  const [receiptFileName, setReceiptFileName] = useState('');

  if (!isOpen || !course) return null;

  const walletBalance = userProfile.wallet?.balance || 0;
  const basePrice = course.price;

  // Calculation logic based on chosen payment type
  let finalAmount = basePrice;
  let seatsBooked = 1;
  let discountAmount = 0;
  let installmentInfo = '';

  if (paymentType === 'b2b-group') {
    seatsBooked = b2bSeatsCount;
    const rawTotal = basePrice * b2bSeatsCount;
    discountAmount = Math.round(rawTotal * 0.15); // 15% B2B corporate discount
    finalAmount = rawTotal - discountAmount;
  } else if (paymentType === 'installments') {
    // 3 installments
    finalAmount = Math.round(basePrice / 3);
    installmentInfo = `الدفعة الأولى اليوم: ${finalAmount} درهم (متبقي دفعتان شهريتان بقيمة ${finalAmount} درهم/شهر)`;
  } else if (paymentType === 'wallet') {
    // Deduct full available wallet balance
    const deductible = Math.min(walletBalance, basePrice);
    discountAmount = deductible;
    finalAmount = Math.max(0, basePrice - deductible);
  } else if (paymentType === 'bank-transfer') {
    // Direct bank transfer via banking apps to platform intermediary RIB
    finalAmount = basePrice;
  }

  // If user checked additional cashback deduction in full or installment mode
  let walletDeductionApplied = 0;
  if (useWalletCashback && paymentType !== 'wallet' && walletBalance > 0) {
    walletDeductionApplied = Math.min(walletBalance, finalAmount);
    finalAmount = finalAmount - walletDeductionApplied;
  }

  const platformFee = Math.round(finalAmount * 0.20); // 20% Platform Commission
  const instructorPayout = finalAmount - platformFee; // 80% Net Instructor Payout

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      // Calculate updated wallet
      let newBalance = walletBalance;
      if (paymentType === 'wallet') {
        newBalance = Math.max(0, walletBalance - discountAmount);
      } else if (useWalletCashback && walletDeductionApplied > 0) {
        newBalance = Math.max(0, walletBalance - walletDeductionApplied);
      }
      // Add 5% cashback reward for payment
      const earnedCashback = Math.round(finalAmount * 0.05);
      newBalance += earnedCashback;

      const newTx: Transaction = {
        id: `TRX-${Date.now().toString().slice(-4)}`,
        courseId: course.id,
        courseTitle: course.title,
        instructorName: course.instructor.name,
        payerName: paymentType === 'b2b-group' ? `${companyName} (${payerName})` : payerName,
        payerEmail,
        payerPhone,
        payerCity,
        amount: finalAmount,
        currency: 'درهم',
        platformFee,
        instructorPayout,
        seatsCount: seatsBooked,
        paymentType,
        escrowStatus: 'held_in_escrow',
        enrollmentStatus: 'pending_admin_approval',
        bankTransferRef: paymentType === 'bank-transfer' ? bankTransferRef : undefined,
        receiptReference: userTransferReceiptId || undefined,
        receiptFileName: receiptFileName || undefined,
        contractSigned: true,
        engineeringApproved: true,
        date: new Date().toISOString().replace('T', ' ').slice(0, 16),
      };

      saveTransactionToFirestore(newTx);
      onPaymentSuccess(newTx, newBalance);
      setIsProcessing(false);
      setIsDone(true);
    }, 1000);
  };

  const handleEnterTraining = () => {
    setIsDone(false);
    setCurrentStep(1);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-2xl max-h-[92vh] bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-4 sm:px-6 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-[#7C3AED] to-[#06B6D4] text-white shadow-md">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white font-['Alexandria']">
                  بوابة التحصيل المالي والحجز الآمن
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  حساب وسيط محمي (Escrow)
                </span>
              </div>
              <p className="text-xs text-slate-400">
                أموالك محفوظة في حساب الضمان حتى بدء التكوين والتأكد من الجودة
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          
          {isDone ? (
            <div className="py-12 text-center space-y-4 animate-in fade-in">
              <div className="w-16 h-16 rounded-full bg-emerald-950 border-2 border-emerald-500 text-emerald-400 mx-auto flex items-center justify-center shadow-xl">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h4 className="text-xl font-black text-white font-['Alexandria']">
                تم إرسال طلب التسجيل بنجاح — بانتظار موافقة الإدارة ⏳
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                تم توثيق المصادقة على هندسة التكوين وتوقيع عقد الالتزامات وإرسال وصل الأداء لدورة <strong>{course.title}</strong>.
                <br />
                <strong className="text-amber-300">تنبيه هام:</strong> لا يُعدّ الطالب مسجلاً رسمياً في الدورة إلا بعد مراجعة الإدارة لوصل الأداء وباقي المعلومات والموافقة على الطلب في لوحة الإدارة.
              </p>
              {paymentType === 'bank-transfer' && (
                <div className="p-4 max-w-md mx-auto rounded-2xl bg-cyan-950/40 border border-cyan-600/50 space-y-2 text-center text-xs">
                  <div className="text-[11px] text-cyan-300 font-bold">مرجع التحويل البنكي المباشر (حساب الوساطة المالية):</div>
                  <div className="text-lg font-black text-white font-mono bg-slate-900 py-1.5 rounded-xl border border-cyan-500">
                    {bankTransferRef}
                  </div>
                  {receiptFileName && (
                    <div className="text-[11px] text-emerald-300 font-bold">
                      وصل الأداء المرفق: {receiptFileName} ✓
                    </div>
                  )}
                  <div className="text-[11px] text-slate-300 leading-relaxed">
                    بمجرد موافقة الإدارة على الوصل، يُفعَّل تسجيلك وتُحفظ الأموال لدى المنصة كوسيط مالي لتتبع سير التكوين وتقييم نتائجه قبل تحويل الصافي (80%) للمكوّن.
                  </div>
                </div>
              )}
              <div className="pt-3">
                <button
                  type="button"
                  onClick={handleEnterTraining}
                  className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-cyan-500 hover:opacity-95 text-slate-950 font-black text-sm shadow-xl transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>العودة للرئيسية (بانتظار موافقة الإدارة)</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleProcessPayment} className="space-y-5">

              {/* 3-Stage Enrollment Progress Stepper */}
              <div className="grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-[11px]">
                <div className={`p-2 rounded-xl flex items-center justify-center gap-1.5 font-bold transition-all ${
                  currentStep === 1
                    ? 'bg-[#7C3AED] text-white shadow-md'
                    : currentStep > 1
                    ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/60'
                    : 'text-slate-500'
                }`}>
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span>1. المعلومات الشخصية</span>
                </div>
                <div className={`p-2 rounded-xl flex items-center justify-center gap-1.5 font-bold transition-all ${
                  currentStep === 2
                    ? 'bg-[#06B6D4] text-slate-950 shadow-md'
                    : currentStep > 2
                    ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/60'
                    : 'text-slate-500'
                }`}>
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>2. هندسة التكوين</span>
                </div>
                <div className={`p-2 rounded-xl flex items-center justify-center gap-1.5 font-bold transition-all ${
                  currentStep === 3
                    ? 'bg-emerald-500 text-slate-950 shadow-md'
                    : 'text-slate-500'
                }`}>
                  <FileSignature className="w-3.5 h-3.5 shrink-0" />
                  <span>3. الأداء والعقد</span>
                </div>
              </div>
              
              {/* Selected Course Summary */}
              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={course.image}
                    alt={course.title}
                    className="w-12 h-12 rounded-xl object-cover shrink-0"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-white max-w-sm truncate">{course.title}</h4>
                    <span className="text-[11px] text-slate-400">
                      المكوّن: {course.instructor.name} • عن بُعد (100% Online)
                    </span>
                  </div>
                </div>
                <div className="text-left shrink-0">
                  <div className="text-[10px] text-slate-400">السعر الأساسي</div>
                  <div className="text-sm font-black text-[#06B6D4]">{course.price} درهم</div>
                </div>
              </div>

              {/* ================= STAGE 1: PERSONAL INFORMATION ================= */}
              {currentStep === 1 && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      <User className="w-4 h-4 text-[#7C3AED]" />
                      <span>المرحلة الأولى: تعبئة المعلومات الشخصية للباحث عن التكوين</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-300 block mb-1 font-bold">الاسم الكامل (سيظهر في الشهادة والعقد):</label>
                        <input
                          type="text"
                          required
                          value={payerName}
                          onChange={(e) => setPayerName(e.target.value)}
                          placeholder="الاسم والنسب الكامل"
                          className="w-full bg-slate-900 text-xs text-white p-2.5 rounded-xl border border-slate-700 outline-none focus:border-[#06B6D4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-300 block mb-1 font-bold">البريد الإلكتروني الشخصي:</label>
                        <input
                          type="email"
                          required
                          value={payerEmail}
                          onChange={(e) => setPayerEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="w-full bg-slate-900 text-xs text-white p-2.5 rounded-xl border border-slate-700 outline-none focus:border-[#06B6D4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-300 block mb-1 font-bold">رقم الهاتف للتتبع والتأكيد:</label>
                        <input
                          type="tel"
                          value={payerPhone}
                          onChange={(e) => setPayerPhone(e.target.value)}
                          placeholder="+212 6 XX XX XX XX"
                          className="w-full bg-slate-900 text-xs text-white p-2.5 rounded-xl border border-slate-700 outline-none focus:border-[#06B6D4]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-300 block mb-1 font-bold">المدينة / الجهة:</label>
                        <input
                          type="text"
                          value={payerCity}
                          onChange={(e) => setPayerCity(e.target.value)}
                          placeholder="الدار البيضاء، الرباط، طنجة..."
                          className="w-full bg-slate-900 text-xs text-white p-2.5 rounded-xl border border-slate-700 outline-none focus:border-[#06B6D4]"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!payerName.trim() || !payerEmail.trim()}
                    onClick={() => setCurrentStep(2)}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-95 text-white font-black text-sm shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                  >
                    <span>التالي: الاطلاع على هندسة التكوين والمصادقة</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* ================= STAGE 2: TRAINING ENGINEERING & APPROVAL ================= */}
              {currentStep === 2 && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-cyan-800/40 space-y-4">
                    <h4 className="text-xs font-bold text-cyan-300 flex items-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      <span>المرحلة الثانية: هندسة التكوين، المدة، نظام التقويمات، والشهادة المحصل عليها</span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                        <div className="text-[10px] text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-cyan-400" />
                          <span>مدة التكوين:</span>
                        </div>
                        <div className="font-bold text-white mt-1">{course.duration || '24 ساعة تدريبية'}</div>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                        <div className="text-[10px] text-slate-400 flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-emerald-400" />
                          <span>نظام التقويمات:</span>
                        </div>
                        <div className="font-bold text-white mt-1">حضور ≥ 80% + تقييم 3D</div>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                        <div className="text-[10px] text-slate-400 flex items-center gap-1">
                          <Award className="w-3 h-3 text-amber-400" />
                          <span>الشهادة المحصل عليها:</span>
                        </div>
                        <div className="font-bold text-white mt-1">شارة رقمية بجواز المهارات</div>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2 text-xs">
                      <div className="font-bold text-white">محاور وهندسة البرنامج التكويني:</div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        {course.description}
                      </p>
                      <ul className="list-disc list-inside text-[11px] text-slate-300 space-y-1 pt-1">
                        <li>التتبع المباشر عن بُعد عبر قاعة المنصة المدمجة مع اختبار اليقظة وإلزامية حضور 80% على الأقل.</li>
                        <li>نظام التقويم ثلاثي الأبعاد المعتمد (تقييم المكوّن 40% • المحتوى 40% • اللوجستيك 20%).</li>
                        <li>إصدار شهادة وشارة رقمية موثقة ومؤرخة تلقائياً في جواز مهاراتك (Skills Passport) بعد استيفاء الشروط.</li>
                      </ul>
                    </div>

                    <label className="flex items-start gap-2.5 p-3 rounded-xl bg-cyan-950/30 border border-cyan-700/50 cursor-pointer text-xs text-white">
                      <input
                        type="checkbox"
                        checked={engineeringApproved}
                        onChange={(e) => setEngineeringApproved(e.target.checked)}
                        className="mt-0.5 rounded accent-[#06B6D4] w-4 h-4 cursor-pointer shrink-0"
                      />
                      <span className="leading-relaxed">
                        أصادق وأوافق على <strong>هندسة التكوين</strong>، مدته الزمنية، نظام التقويمات (شرط 80% حضور)، وطبيعة الشهادة/الشارة الرقمية المحصل عليها.
                      </span>
                    </label>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(1)}
                      className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                      <span>السابق</span>
                    </button>
                    <button
                      type="button"
                      disabled={!engineeringApproved}
                      onClick={() => setCurrentStep(3)}
                      className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-[#06B6D4] to-emerald-500 hover:opacity-95 text-slate-950 font-black text-sm shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                    >
                      <span>التالي: الأداء المالي وتوقيع عقد التكوين</span>
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* ================= STAGE 3: PAYMENT & CONTRACT SIGNATURE ================= */}
              {currentStep === 3 && (
                <div className="space-y-4 animate-in fade-in">

              {/* 4 Payment Types (Required explicitly by user) */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 block">
                  اختر آلية التحصيل والدفع المناسبة لك:
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  
                  {/* Option A: الدفع الكامل مع الحجز الوسيط */}
                  <div
                    onClick={() => setPaymentType('escrow-full')}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      paymentType === 'escrow-full'
                        ? 'bg-gradient-to-r from-[#7C3AED]/25 to-[#06B6D4]/25 border-[#06B6D4] text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-[#06B6D4]" />
                        الدفع الكامل مع الضمان الوسيط (Escrow)
                      </span>
                      <span className="text-[10px] bg-emerald-950 text-emerald-400 px-1.5 py-0.5 rounded font-bold">
                        الأكثر أماناً
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      حجز فوري، ويبقى المبلغ معلقاً بأمان حتى بدء الدورة ورضاك عن التدريب.
                    </p>
                  </div>

                  {/* Option B: الدفع المجزأ / الأقساط */}
                  <div
                    onClick={() => setPaymentType('installments')}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      paymentType === 'installments'
                        ? 'bg-gradient-to-r from-[#7C3AED]/25 to-[#06B6D4]/25 border-[#7C3AED] text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Layers className="w-4 h-4 text-[#7C3AED]" />
                        الدفع المجزأ / الأقساط (Pay-per-Module)
                      </span>
                      <span className="text-[10px] bg-purple-950 text-purple-300 px-1.5 py-0.5 rounded font-bold">
                        3 دفعات
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      قسّم الرسوم على 3 دفعات شهرية ميسرة بدون فوائد إضافية.
                    </p>
                  </div>

                  {/* Option C: الدفع عبر محفظة المهارات */}
                  <div
                    onClick={() => setPaymentType('wallet')}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      paymentType === 'wallet'
                        ? 'bg-gradient-to-r from-amber-500/20 to-teal-500/20 border-amber-400 text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Wallet className="w-4 h-4 text-amber-400" />
                        محفظة المهارات (Skill Wallet Cashback)
                      </span>
                      <span className="text-[10px] bg-amber-950 text-amber-300 px-1.5 py-0.5 rounded font-bold">
                        رصيدك: {walletBalance} درهم
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      استخدم رصيد الكاشباك المكتسب من إنجازاتك ودوراتك السابقة.
                    </p>
                  </div>

                  {/* Option D: حجز مجموعات للمؤسسات B2B */}
                  <div
                    onClick={() => setPaymentType('b2b-group')}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      paymentType === 'b2b-group'
                        ? 'bg-gradient-to-r from-cyan-600/25 to-blue-600/25 border-cyan-400 text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-cyan-400" />
                        حجز مجموعات للشركات (B2B Group Booking)
                      </span>
                      <span className="text-[10px] bg-cyan-950 text-cyan-300 px-1.5 py-0.5 rounded font-bold">
                        خصم 15% للشركات
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      تسجيل متعدد لموظفي شركتك مع فاتورة ضريبية رسمية.
                    </p>
                  </div>

                  {/* Option E: التحويل البنكي المباشر عبر التطبيقات البنكية */}
                  <div
                    onClick={() => setPaymentType('bank-transfer')}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all sm:col-span-2 ${
                      paymentType === 'bank-transfer'
                        ? 'bg-gradient-to-r from-cyan-600/20 via-teal-600/20 to-emerald-600/20 border-cyan-400 text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-cyan-400" />
                        <span>التحويل البنكي المباشر عبر التطبيقات البنكية (الوسيط المالي)</span>
                      </span>
                      <span className="text-[10px] bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded font-bold border border-cyan-700">
                        موصى به ومعتمد
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      حوّل المبلغ مباشرة من تطبيقك البنكي إلى الحساب الوسيط للمنصة. تتولى المنصة تتبع التكوين وتقييم النتائج ثم تحويل المستحقات للمكوّن بعد خصم عمولتها (20%).
                    </p>
                  </div>

                </div>
              </div>

              {/* Sub-inputs if Direct Bank Transfer is chosen */}
              {paymentType === 'bank-transfer' && (
                <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-600/40 space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                      <Receipt className="w-4 h-4" />
                      <span>بيانات الحساب البنكي الوسيط للمنصة (BeInSkills Escrow):</span>
                    </span>
                    <span className="font-mono font-black text-xs text-white bg-slate-900 px-3 py-1 rounded-xl border border-cyan-500/50">
                      المرجع: {bankTransferRef}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">اسم المستفيد:</span>
                      <span className="text-white font-bold">BeInSkills Platform (حساب الوساطة المالية)</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">رقم الحساب البنكي (RIB):</span>
                      <span className="text-cyan-300 font-mono font-bold tracking-wider">230 780 00991122334455 66 01</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-300 block mb-1">
                      رقم مرجع العملية من تطبيقك البنكي:
                    </label>
                    <input
                      type="text"
                      value={userTransferReceiptId}
                      onChange={(e) => setUserTransferReceiptId(e.target.value)}
                      placeholder="مثال: VIR-2026-88412"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-300 block mb-1 font-bold">
                      إرفاق وصل الأداء البنكي (صورة أو PDF لمراجعة الإدارة):
                    </label>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => setReceiptFileName(e.target.files?.[0]?.name || '')}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-300 file:ml-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-cyan-600 file:text-white file:text-[11px] file:font-bold cursor-pointer"
                    />
                    {receiptFileName && (
                      <span className="text-[10px] text-emerald-400 mt-1 block">✓ تم اختيار الوصل: {receiptFileName}</span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    أدرج المرجع <strong className="text-cyan-300 font-mono">{bankTransferRef}</strong> في خانة "سبب التحويل" بتطبيقك البنكي. تلعب المنصة دور الوسيط المالي لتتبع سير التكوين وتقييم النتائج، ولا يُحوَّل المبلغ للمكوّن إلا بعد التحقق مع احتفاظ المنصة بعمولتها (20%).
                  </p>
                </div>
              )}

              {/* Escrow 3-Tranche Safeguard Banner */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-cyan-950/40 border border-cyan-800/40 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
                    <ShieldCheck className="w-4 h-4 text-[#06B6D4]" />
                    <span>حماية أموالك بنظام إفراج دفعات Escrow على 3 مراحل</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-800">
                    ضمان 100%
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-[10px] pt-1">
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="font-bold text-white block">مرحلة 1 (25%)</span>
                    <span className="text-slate-400">عند أول حصة مؤكدة</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="font-bold text-white block">مرحلة 2 (35%)</span>
                    <span className="text-slate-400">عند انتصاف الساعات</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="font-bold text-white block">مرحلة 3 (40%)</span>
                    <span className="text-slate-400">عند التخرج ونيل الشارة</span>
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 leading-relaxed pt-0.5">
                  • تبقى الدفعة الختامية محتجزة لمدة 48 ساعة بعد الدورة لضمان حقك في التقييم وطلب الاسترجاع العادل إذا أخلّ المدرب بالمنهج.
                </div>
              </div>

              {/* Sub-inputs if B2B is chosen */}
              {paymentType === 'b2b-group' && (
                <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-800/40 space-y-3 animate-in fade-in">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1 font-bold">اسم الشركة أو المؤسسة:</label>
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="اسم الشركة"
                        className="w-full bg-slate-900 text-xs text-white p-2.5 rounded-xl border border-slate-700 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-300 block mb-1 font-bold">عدد المقاعد المطلوبة:</label>
                      <select
                        value={b2bSeatsCount}
                        onChange={(e) => setB2bSeatsCount(Number(e.target.value))}
                        className="w-full bg-slate-900 text-xs text-white p-2.5 rounded-xl border border-slate-700 outline-none"
                      >
                        <option value={3}>3 مقاعد (-15% خصم)</option>
                        <option value={5}>5 مقاعد (-15% خصم)</option>
                        <option value={10}>10 مقاعد (-15% خصم)</option>
                        <option value={20}>20 مقعداً (-15% خصم خاص)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Wallet Cashback deduction affordance if learner has balance and isn't using pure wallet mode */}
              {walletBalance > 0 && paymentType !== 'wallet' && (
                <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-800/40 flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                    <input
                      type="checkbox"
                      checked={useWalletCashback}
                      onChange={(e) => setUseWalletCashback(e.target.checked)}
                      className="rounded accent-amber-500 w-4 h-4 cursor-pointer"
                    />
                    <span>
                      استخدام رصيد الكاشباك المتاح ({walletBalance} درهم) كخصم إضافي من الفاتورة
                    </span>
                  </label>
                  <span className="font-bold text-amber-300">-{Math.min(walletBalance, finalAmount)} درهم</span>
                </div>
              )}

              {/* Installment Info if selected */}
              {installmentInfo && (
                <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-800/50 text-xs text-purple-200 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-purple-400 shrink-0" />
                  <span>{installmentInfo}</span>
                </div>
              )}

              {/* Inline Training Contract Signature (Mandatory in Stage 3) */}
              <div className="p-4 rounded-2xl bg-slate-950/90 border border-purple-700/50 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-purple-300 flex items-center gap-1.5">
                    <FileSignature className="w-4 h-4" />
                    <span>عقد التكوين الإلكتروني (التزامات الأطراف وحماية المنصة):</span>
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800 font-bold">
                    إلزامي قبل التأكيد
                  </span>
                </div>
                <ul className="list-disc list-inside text-[11px] text-slate-300 space-y-1 leading-relaxed">
                  <li>المنصة مجرد وسيط تقني ومالي لتتبع سير التكوين وتقييم نتائجه، ولا تتحمل مسؤولية أي نزاع مدني أو جنائي بين المكوّن والمتدرب.</li>
                  <li>يتحمل المكوّن وحده كامل المسؤولية العلمية والقانونية عن محتوى الدورة.</li>
                  <li>يخضع طلب الاسترجاع الكلي أو الجزئي لمعايير وضوابط المنصة وقرارات فريق التحكيم التأديبي بها.</li>
                  <li>يلتزم المتدرب باحترام الحضور (80% لنيل الشارة) وعدم الالتفاف أو التواصل المالي خارج المنصة.</li>
                </ul>
                <label className="flex items-start gap-2.5 p-2.5 rounded-xl bg-purple-950/30 border border-purple-700/40 cursor-pointer text-white">
                  <input
                    type="checkbox"
                    checked={contractSigned}
                    onChange={(e) => setContractSigned(e.target.checked)}
                    className="mt-0.5 rounded accent-[#7C3AED] w-4 h-4 cursor-pointer shrink-0"
                  />
                  <span className="text-[11px] leading-relaxed">
                    أوقّع إلكترونياً بصفتي <strong>{payerName}</strong> على عقد التكوين وأوافق على كافة التزامات الأطراف وشروط الوساطة المالية.
                  </span>
                </label>
              </div>

              {/* Submit Payment CTA */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-4 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>السابق</span>
                </button>
                <button
                  type="submit"
                  disabled={isProcessing || !contractSigned}
                  className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#9333EA] to-[#06B6D4] hover:from-[#6D28D9] hover:to-[#0891B2] text-white font-black text-sm shadow-xl shadow-[#7C3AED]/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                >
                  {isProcessing ? (
                    <span>جاري توثيق العقد والإيداع في الحساب الوسيط...</span>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>توقيع العقد وتأكيد الأداء ({finalAmount} درهم)</span>
                      <ArrowLeft className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
              </div>
              )}

            </form>
          )}

        </div>

      </div>
    </div>
  );
};
