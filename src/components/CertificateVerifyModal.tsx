import React, { useState } from 'react';
import {
  X,
  Search,
  ShieldCheck,
  Award,
  CheckCircle2,
  AlertCircle,
  QrCode,
  Clock,
  FileSignature,
  Sparkles
} from 'lucide-react';

interface CertificateVerifyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface VerifiedCertRecord {
  certId: string;
  studentName: string;
  courseTitle: string;
  instructorName: string;
  duration: string;
  attendanceRate: number;
  qcmScore: number;
  finalWeightedScore: number;
  issueDate: string;
  verificationHash: string;
  distinction: string;
}

const REGISTRY_RECORDS: Record<string, VerifiedCertRecord> = {
  'BS-CERT-2026-849210': {
    certId: 'BS-CERT-2026-849210',
    studentName: 'ياسين المنصوري',
    courseTitle: 'إتقان الذكاء الاصطناعي التوليدي وبناء الأنظمة الذكية',
    instructorName: 'د. طارق بنجلون',
    duration: '24 ساعة عن بعد',
    attendanceRate: 94,
    qcmScore: 85,
    finalWeightedScore: 90,
    issueDate: '2026-12-20',
    verificationHash: 'SHA256-9F4A21C8-BEINSKILLS',
    distinction: 'مستوى خبير معتمد (Expert Distinction)',
  },
  'BS-CERT-2026-512044': {
    certId: 'BS-CERT-2026-512044',
    studentName: 'سلمى الإدريسي',
    courseTitle: 'إدارة المشاريع الرقمية الحديثة والمنهجيات الرشيقة (Agile)',
    instructorName: 'أ. نادية العلوي',
    duration: '30 ساعة عن بعد',
    attendanceRate: 88,
    qcmScore: 80,
    finalWeightedScore: 85,
    issueDate: '2026-12-18',
    verificationHash: 'SHA256-7C3B10E2-BEINSKILLS',
    distinction: 'مستوى خبير معتمد (Expert Distinction)',
  },
};

export const CertificateVerifyModal: React.FC<CertificateVerifyModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [foundRecord, setFoundRecord] = useState<VerifiedCertRecord | null>(null);

  if (!isOpen) return null;

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim().toUpperCase();
    setSearched(true);
    const exact = REGISTRY_RECORDS[cleaned] ||
      Object.values(REGISTRY_RECORDS).find((r) => r.verificationHash === cleaned);
    setFoundRecord(exact || null);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[78] flex items-center justify-center p-3 sm:p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in"
    >
      <div className="relative w-full max-w-2xl bg-slate-900 border border-emerald-500/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 sm:px-6 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/20 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white font-['Alexandria']">
                بوابة التحقق العامة من الشهادات (Public Verification)
              </h3>
              <p className="text-[11px] text-slate-400">
                مخصصة لأرباب العمل والجامعات للتأكد الفوري من صحة شواهد BeInSkills دون تسجيل دخول
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          <form onSubmit={handleVerify} className="space-y-3">
            <label className="text-xs font-bold text-slate-200 block">
              أدخل رقم الشهادة أو بصمة التشفير (SHA-256) الموجودة أسفل الشهادة:
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="مثال: BS-CERT-2026-849210"
                  className="w-full pl-3 pr-9 py-3 rounded-2xl bg-slate-950 border border-slate-700 text-xs text-white font-mono focus:outline-none focus:border-emerald-400"
                />
                <QrCode className="w-4 h-4 text-slate-400 absolute right-3 top-3.5" />
              </div>
              <button
                type="submit"
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>تحقق الآن</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
              <span>أرقام تجريبية للفحص الفوري:</span>
              <button
                type="button"
                onClick={() => setQuery('BS-CERT-2026-849210')}
                className="text-cyan-400 hover:underline font-mono cursor-pointer"
              >
                BS-CERT-2026-849210
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => setQuery('BS-CERT-2026-512044')}
                className="text-cyan-400 hover:underline font-mono cursor-pointer"
              >
                BS-CERT-2026-512044
              </button>
            </div>
          </form>

          {searched && foundRecord && (
            <div className="p-5 rounded-2xl bg-emerald-950/25 border border-emerald-500/50 space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-emerald-800/40 pb-3">
                <div className="flex items-center gap-2 text-emerald-300 font-black text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>شهادة أصلية وموثقة رسمياً ✓</span>
                </div>
                <span className="text-[10px] font-mono text-cyan-300 bg-slate-950 px-2.5 py-1 rounded-full border border-cyan-800">
                  {foundRecord.certId}
                </span>
              </div>

              <div className="space-y-1 text-xs">
                <div className="text-slate-400">اسم الحاصل(ة) على الشهادة:</div>
                <div className="text-lg font-black text-white font-['Alexandria']">{foundRecord.studentName}</div>
                <div className="text-cyan-300 font-bold pt-1">{foundRecord.courseTitle}</div>
                <div className="text-[11px] text-slate-400">
                  المكوّن المعتمد: {foundRecord.instructorName} • تاريخ الإصدار: {foundRecord.issueDate}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                    <Clock className="w-3 h-3 text-cyan-400" />المدة
                  </span>
                  <span className="font-bold text-white block mt-0.5">{foundRecord.duration}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">الحضور واليقظة (60%)</span>
                  <span className="font-black text-emerald-400 font-mono block mt-0.5">{foundRecord.attendanceRate}%</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">امتحان AI QCM (40%)</span>
                  <span className="font-black text-cyan-400 font-mono block mt-0.5">{foundRecord.qcmScore}%</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-amber-500/40">
                  <span className="text-[10px] text-amber-300 block">المعدل النهائي</span>
                  <span className="font-black text-white font-mono block mt-0.5">{foundRecord.finalWeightedScore}%</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-2 border-t border-emerald-800/40">
                <span className="text-amber-300 font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  {foundRecord.distinction}
                </span>
                <span className="text-emerald-300 flex items-center gap-1">
                  <FileSignature className="w-3.5 h-3.5" />
                  التوقيع الإلكتروني المزدوج سليم ✓
                </span>
              </div>
            </div>
          )}

          {searched && !foundRecord && (
            <div className="p-5 rounded-2xl bg-rose-950/30 border border-rose-700/50 text-center space-y-2 animate-in fade-in">
              <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
              <div className="text-sm font-bold text-white">لم يتم العثور على شهادة بهذا الرقم</div>
              <p className="text-xs text-slate-300">
                يرجى التأكد من كتابة رقم الشهادة بشكل صحيح (مثال: BS-CERT-2026-849210) أو التواصل مع إدارة BeInSkills.
              </p>
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer"
            >
              إغلاق والعودة للمنصة
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
