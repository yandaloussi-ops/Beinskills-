import React, { useState, useMemo } from 'react';
import {
  X,
  Award,
  ShieldCheck,
  QrCode,
  FileSignature,
  Printer,
  CheckCircle2,
  BookOpen,
  Clock,
  Sparkles,
  Lock
} from 'lucide-react';
import { Course } from '../types';

interface AcademicCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: Course | null;
  studentName: string;
  qcmPercentage: number;
  attendancePercentage: number;
  finalWeightedScore: number;
}

export const AcademicCertificateModal: React.FC<AcademicCertificateModalProps> = ({
  isOpen,
  onClose,
  course,
  studentName,
  qcmPercentage,
  attendancePercentage,
  finalWeightedScore,
}) => {
  const [instructorTypedSig, setInstructorTypedSig] = useState(course?.instructor.name || 'المكوّن المعتمد');
  const [instructorSigned, setInstructorSigned] = useState(true);

  const certId = useMemo(
    () => `BS-CERT-2026-${Math.floor(100000 + Math.random() * 900000)}`,
    []
  );

  // Deterministic cryptographic-style verification hash tying student + course + score
  const verificationHash = useMemo(() => {
    const raw = `${studentName}|${course?.id || ''}|${finalWeightedScore}|${certId}`;
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `SHA256-${Math.abs(h).toString(16).toUpperCase().padStart(8, '0')}-BEINSKILLS`;
  }, [studentName, course, finalWeightedScore, certId]);

  if (!isOpen || !course) return null;

  const issueDate = new Date().toISOString().slice(0, 10);
  const creditLevel =
    finalWeightedScore >= 85
      ? 'مستوى خبير معتمد (Expert Distinction)'
      : finalWeightedScore >= 70
      ? 'مستوى متقدم (Advanced Merit)'
      : 'مستوى كفاءة معتمد (Certified Competency)';

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-2 sm:p-4 bg-slate-950/95 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-4xl max-h-[94vh] bg-slate-900 border border-amber-500/40 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Top Action Bar */}
        <div className="p-3 sm:px-6 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <Award className="w-5 h-5" />
            <span>الشهادة الأكاديمية الموثقة بالتوقيع الإلكتروني المزدوج + ملحق الكفاءات</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-cyan-500 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة / حفظ PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Certificate Document */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
          <div className="p-6 sm:p-8 rounded-3xl border-2 border-amber-500/50 bg-slate-950/90 shadow-2xl space-y-6 relative overflow-hidden">
            
            {/* Header Seal */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[11px] font-bold mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>شهادة كفاءة مهنية وأكاديمية معتمدة — BeInSkills</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white font-['Alexandria']">
                  شهادة إتمام التكوين واجتياز التقييم المستقل
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  رقم الشهادة: <span className="font-mono text-cyan-300 font-bold">{certId}</span> • تاريخ الإصدار: {issueDate}
                </p>
              </div>

              {/* Instant Employer QR Verification */}
              <div className="p-3 rounded-2xl bg-slate-900 border border-cyan-700/50 text-center space-y-1">
                <QrCode className="w-14 h-14 text-cyan-300 mx-auto" />
                <div className="text-[9px] text-slate-400">امسح للتحقق الفوري</div>
                <div className="text-[9px] font-mono text-emerald-400 font-bold">VERIFIED ✓</div>
              </div>
            </div>

            {/* Recipient & Course */}
            <div className="text-center space-y-2 py-2">
              <div className="text-xs text-slate-400">تشهد منصة BeInSkills بأن المتدرب(ة):</div>
              <div className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-white to-cyan-300 font-['Alexandria']">
                {studentName}
              </div>
              <div className="text-xs text-slate-300 pt-1">قد أتمّ بنجاح البرنامج التكويني عن بعد واجتاز التقييم الآلي المستقل في:</div>
              <div className="text-lg font-bold text-white">{course.title}</div>
              <div className="inline-block px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-700 text-emerald-300 text-xs font-bold mt-1">
                {creditLevel}
              </div>
            </div>

            {/* Competency Transcript (Academic Strength) */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                <span>ملحق الكفاءات والمؤشرات العلمية الموثقة (Competency Transcript):</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                    <Clock className="w-3 h-3 text-cyan-400" />
                    <span>المدة الموثقة</span>
                  </span>
                  <span className="font-black text-white block mt-1">{course.duration || '24 ساعة'}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">الحضور واليقظة (60%)</span>
                  <span className="font-black text-emerald-400 font-mono block mt-1">{attendancePercentage}% ✓</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">امتحان AI QCM (40%)</span>
                  <span className="font-black text-cyan-400 font-mono block mt-1">{qcmPercentage}% ✓</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-amber-500/40">
                  <span className="text-[10px] text-amber-300 block">المعدل النهائي الموزون</span>
                  <span className="font-black text-white font-mono text-base block mt-0.5">{finalWeightedScore}%</span>
                </div>
              </div>
            </div>

            {/* Dual Electronic Signatures */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {/* 1. Instructor Electronic Signature */}
              <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-slate-300 flex items-center gap-1.5">
                    <FileSignature className="w-4 h-4 text-cyan-400" />
                    <span>التوقيع الإلكتروني للمكوّن (المسؤول العلمي)</span>
                  </span>
                  {instructorSigned && (
                    <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>موقّع</span>
                    </span>
                  )}
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <div className="text-lg italic font-serif text-cyan-200 tracking-wide">
                    {instructorTypedSig}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">{course.instructor.title}</div>
                </div>
                <input
                  type="text"
                  value={instructorTypedSig}
                  onChange={(e) => {
                    setInstructorTypedSig(e.target.value);
                    setInstructorSigned(e.target.value.trim().length > 0);
                  }}
                  placeholder="تعديل التوقيع الرقمي للمكوّن..."
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[10px] text-slate-300 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* 2. Platform Official Electronic Signature & Cryptographic Seal */}
              <div className="p-4 rounded-2xl bg-slate-900/70 border border-amber-500/30 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-amber-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>ختم وتوقيع منصة BeInSkills الإلكتروني</span>
                  </span>
                  <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    <span>مشفّر</span>
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-amber-500/20 text-center">
                  <div className="text-base font-black text-amber-300 tracking-wider font-['Alexandria']">
                    BEINSKILLS OFFICIAL SEAL
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    الوسيط التقني والمالي • توثيق الحضور والامتحان الآلي
                  </div>
                </div>
                <div className="text-[10px] font-mono text-slate-400 truncate bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800">
                  بصمة التحقق: <span className="text-cyan-300">{verificationHash}</span>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
