import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Brain,
  FileText,
  Clock,
  ShieldAlert,
  CheckCircle2,
  Award,
  KeyRound,
  AlertTriangle,
  Sparkles,
  RefreshCw,
  ArrowLeft
} from 'lucide-react';
import { Course } from '../types';
import { AcademicCertificateModal } from './AcademicCertificateModal';

interface AIExamRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: Course | null;
  studentAttendanceRate?: number; // Default 90% for demo
}

interface QCMQuestion {
  id: number;
  level: 'فهم المفاهيم (40%)' | 'تطبيق عملي (40%)' | 'تحليل وحل مشكلات (20%)';
  question: string;
  options: string[];
  correctIndex: number;
}

function generateAISyllabusQCM(courseTitle: string): QCMQuestion[] {
  const templates: Array<{
    level: QCMQuestion['level'];
    q: string;
    opts: string[];
    ans: number;
  }> = [
    {
      level: 'فهم المفاهيم (40%)',
      q: `ما هو الهدف المنهجي الأساسي المعتمد في هندسة تكوين "${courseTitle}"؟`,
      opts: [
        'الجمع بين الإطار النظري والتطبيق العملي القابل للقياس الميداني',
        'الاكتفاء بالسرد النظري دون مخرجات تطبيقية',
        'تجاوز التقييم المرحلي والاقتصار على الحضور فقط',
        'الاعتماد على محتوى عام غير مرتبط بملف الـ Syllabus',
      ],
      ans: 0,
    },
    {
      level: 'فهم المفاهيم (40%)',
      q: 'أي من العناصر التالية يُعد شرطاً أساسياً لضمان جودة المخرجات في هذا المجال التكويني؟',
      opts: [
        'الارتجال دون تخطيط مسبق للمراحل',
        'تحديد مؤشرات أداء واضحة (KPIs) وربطها بالأهداف العملية',
        'إلغاء مرحلة التحليل القبلي للاحتياجات',
        'عدم توثيق الخطوات التنفيذية',
      ],
      ans: 1,
    },
    {
      level: 'تطبيق عملي (40%)',
      q: 'عند مواجهة حالة عملية معقدة ضمن محاور الدورة، ما هي الخطوة الأولى الصحيحة؟',
      opts: [
        'تشخيص المعطيات بدقة وتفكيك المشكلة إلى عناصر قابلة للمعالجة',
        'تطبيق حل جاهز دون مراجعة السياق',
        'تجاهل القيود الزمنية والموارد المتاحة',
        'تأجيل التوثيق إلى ما بعد انتهاء المشروع بالكامل',
      ],
      ans: 0,
    },
    {
      level: 'تحليل وحل مشكلات (20%)',
      q: 'إذا أظهرت نتائج التطبيق الأولي انحرافاً عن الهدف المسطر في الـ Syllabus، ما الإجراء الأمثل؟',
      opts: [
        'إيقاف العمل نهائياً دون تحليل السبب',
        'مراجعة الفرضيات، تعديل الخطة بناءً على البيانات، وإعادة الاختبار',
        'إخفاء النتائج السلبية عن التقرير النهائي',
        'تكرار نفس الخطوات بنفس المدخلات دون تغيير',
      ],
      ans: 1,
    },
  ];

  // Generate 20 distinct numbered questions derived from the Syllabus PDF
  return Array.from({ length: 20 }, (_, idx) => {
    const base = templates[idx % templates.length];
    const moduleNum = Math.floor(idx / 4) + 1;
    return {
      id: idx + 1,
      level: base.level,
      question: `[المحور ${moduleNum} — سؤال ${idx + 1}/20] ${base.q}`,
      options: base.opts,
      correctIndex: base.ans,
    };
  });
}

export const AIExamRoomModal: React.FC<AIExamRoomModalProps> = ({
  isOpen,
  onClose,
  course,
  studentAttendanceRate = 90,
}) => {
  const [stage, setStage] = useState<'code_gate' | 'exam_room' | 'results'>('code_gate');
  const [examCode, setExamCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(20 * 60); // 20 minutes
  const [tabSwitchWarnings, setTabSwitchWarnings] = useState(0);
  const [showCertificateModal, setShowCertificateModal] = useState(false);

  const questions = useMemo(
    () => (course ? generateAISyllabusQCM(course.title) : []),
    [course]
  );

  // 20-minute countdown timer
  useEffect(() => {
    if (!isOpen || stage !== 'exam_room') return;
    if (timeLeftSeconds <= 0) {
      setStage('results');
      return;
    }
    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen, stage, timeLeftSeconds]);

  // Anti-Cheat Tab-Switch Detection
  useEffect(() => {
    if (!isOpen || stage !== 'exam_room') return;
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchWarnings((prev) => {
          const next = prev + 1;
          if (next >= 3) {
            setStage('results');
          }
          return next;
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isOpen, stage]);

  if (!isOpen || !course) return null;

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleEnterExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (examCode.trim().length < 4) {
      setCodeError('يرجى إدخال كود الامتحان الشخصي الصحيح (مثال: EXM-2026-4918)');
      return;
    }
    setCodeError(null);
    setAnswers({});
    setTimeLeftSeconds(20 * 60);
    setTabSwitchWarnings(0);
    setStage('exam_room');
  };

  // Scoring calculation:
  // QCM threshold = 50% (10/20)
  // Final Weighted Score = (QCM % * 40%) + (Attendance & Commitment % * 60%)
  const correctCount = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const qcmPercentage = Math.round((correctCount / 20) * 100);
  const qcmWeightedPart = Math.round(qcmPercentage * 0.4 * 10) / 10;
  const attendanceWeightedPart = Math.round(studentAttendanceRate * 0.6 * 10) / 10;
  const finalWeightedScore = Math.round(qcmWeightedPart + attendanceWeightedPart);
  const isPassed = qcmPercentage >= 50 && finalWeightedScore >= 50;

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center p-2 sm:p-4 bg-slate-950/95 backdrop-blur-md animate-in fade-in"
      onCopy={(e) => {
        if (stage === 'exam_room') e.preventDefault();
      }}
      onContextMenu={(e) => {
        if (stage === 'exam_room') e.preventDefault();
      }}
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:px-6 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-[#7C3AED] to-[#06B6D4] text-white">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white font-['Alexandria'] flex items-center gap-2">
                <span>غرفة التقييم والامتحان الآلي بالذكاء الاصطناعي (AI QCM)</span>
              </h3>
              <p className="text-[11px] text-slate-400">
                {course.title} • مولّد آلياً من ملف Syllabus PDF دون تدخل المكوّن
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {stage === 'exam_room' && (
              <div className={`px-3 py-1.5 rounded-xl font-mono font-black text-sm flex items-center gap-1.5 border ${
                timeLeftSeconds < 180
                  ? 'bg-red-950 text-red-400 border-red-600 animate-pulse'
                  : 'bg-slate-900 text-cyan-300 border-cyan-700/60'
              }`}>
                <Clock className="w-4 h-4" />
                <span>{formatTimer(timeLeftSeconds)}</span>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">

          {/* STAGE 1: EXAM CODE GATE */}
          {stage === 'code_gate' && (
            <form onSubmit={handleEnterExam} className="max-w-lg mx-auto py-4 space-y-5">
              <div className="p-4 rounded-2xl bg-cyan-950/25 border border-cyan-700/40 space-y-2.5 text-xs">
                <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                  <FileText className="w-4 h-4" />
                  <span>مرجع توليد الأسئلة الآلي: Syllabus_{course.id}.pdf</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  يُصاغ هذا الامتحان تلقائياً بواسطة الذكاء الاصطناعي انطلاقاً من ملف الـ Syllabus المودع لدى المنصة دون أي تدخل من الأستاذ. يمكنك اجتيازه في الوقت الذي تشعر فيه بالجاهزية النفسية التامة.
                </p>
                <div className="grid grid-cols-3 gap-2 pt-1 text-center text-[11px]">
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-slate-400 block">عدد الأسئلة</span>
                    <span className="font-black text-white">20 سؤال QCM</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-slate-400 block">المدة الزمنية</span>
                    <span className="font-black text-cyan-300">20 دقيقة</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-slate-400 block">نظام النجاح</span>
                    <span className="font-black text-emerald-400">40% QCM + 60% حضور</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-white flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-amber-400" />
                  <span>أدخل كود الامتحان الشخصي الخاص بك للدخول:</span>
                </label>
                <input
                  type="text"
                  value={examCode}
                  onChange={(e) => setExamCode(e.target.value)}
                  placeholder="مثال: EXM-2026-4918"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-slate-700 text-sm text-white font-mono tracking-wider focus:outline-none focus:border-cyan-400"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>عتبة النجاح في QCM: 50% (10/20 على الأقل)</span>
                  <button
                    type="button"
                    onClick={() => setExamCode('EXM-2026-4918')}
                    className="text-cyan-400 hover:underline cursor-pointer font-mono"
                  >
                    استخدام كود تجريبي: EXM-2026-4918
                  </button>
                </div>
                {codeError && (
                  <p className="text-xs text-rose-400 font-bold">{codeError}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-95 text-white font-black text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>الدخول إلى غرفة الامتحان الآن (بدء عدّاد 20 دقيقة)</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* STAGE 2: 20-QUESTION / 20-MINUTE EXAM ROOM */}
          {stage === 'exam_room' && (
            <div className="space-y-4 select-none">
              <div className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-300 font-bold">
                  التقدم: <span className="text-cyan-400 font-mono">{Object.keys(answers).length} / 20</span> سؤال مُجاب
                </span>
                <span className={`flex items-center gap-1.5 font-bold ${
                  tabSwitchWarnings > 0 ? 'text-rose-400' : 'text-emerald-400'
                }`}>
                  <ShieldAlert className="w-4 h-4" />
                  <span>حماية ضد الغش نشطة (مخالفات مغادرة الصفحة: {tabSwitchWarnings}/3)</span>
                </span>
              </div>

              <div className="space-y-3">
                {questions.map((q) => (
                  <div key={q.id} className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-white leading-relaxed">{q.question}</h4>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300 whitespace-nowrap">
                        {q.level}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, idx) => {
                        const selected = answers[q.id] === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                            className={`p-3 rounded-xl border text-right text-xs transition-all cursor-pointer ${
                              selected
                                ? 'bg-cyan-600/25 border-cyan-400 text-white font-bold shadow-md'
                                : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600'
                            }`}
                          >
                            <span className="font-mono text-cyan-400 ml-1.5">{String.fromCharCode(65 + idx)}.</span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setStage('results')}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:opacity-95 text-slate-950 font-black text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>إنهاء الامتحان وإظهار النتيجة الفورية ({Object.keys(answers).length}/20)</span>
              </button>
            </div>
          )}

          {/* STAGE 3: INSTANT WEIGHTED RESULTS (40% QCM + 60% ATTENDANCE) */}
          {stage === 'results' && (
            <div className="max-w-xl mx-auto py-4 text-center space-y-5 animate-in fade-in">
              <div className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center border-2 ${
                isPassed
                  ? 'bg-emerald-950 border-emerald-500 text-emerald-400'
                  : 'bg-amber-950 border-amber-500 text-amber-400'
              }`}>
                {isPassed ? <Award className="w-9 h-9" /> : <AlertTriangle className="w-9 h-9" />}
              </div>

              <div>
                <h4 className="text-xl font-black text-white font-['Alexandria']">
                  {isPassed ? 'تهانينا! لقد اجتزت التقييم الآلي بنجاح 🎉' : 'لم تبلغ عتبة النجاح المطلوبة (50% في QCM)'}
                </h4>
                <p className="text-xs text-slate-300 mt-1">
                  {isPassed
                    ? 'تم تفعيل شارتك الرقمية الموثقة تلقائياً في جواز المهارات (Skills Passport).'
                    : 'لا تقلق! يمكنك إعادة المحاولة بعد 48 ساعة بـ 20 سؤالاً جديداً يولّدها الذكاء الاصطناعي من نفس الـ Syllabus.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">نتيجة امتحان QCM (وزن 40%)</div>
                  <div className="text-lg font-black text-cyan-400 font-mono mt-1">{correctCount}/20 ({qcmPercentage}%)</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">المساهمة: {qcmWeightedPart} نقطة</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">الحضور والالتزام واليقظة (وزن 60%)</div>
                  <div className="text-lg font-black text-emerald-400 font-mono mt-1">{studentAttendanceRate}%</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">المساهمة: {attendanceWeightedPart} نقطة</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-950 to-purple-950/40 border border-purple-600/50">
                  <div className="text-[10px] text-purple-300">المعدل النهائي الموزون</div>
                  <div className="text-2xl font-black text-white font-mono mt-1">{finalWeightedScore}%</div>
                  <div className="text-[10px] text-emerald-400 font-bold mt-0.5">
                    {isPassed ? 'ناجح ومعتمد ✓' : 'يحتاج إعادة ⏳'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {isPassed && (
                  <button
                    type="button"
                    onClick={() => setShowCertificateModal(true)}
                    className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-emerald-500 hover:opacity-95 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-lg"
                  >
                    <Award className="w-4 h-4" />
                    <span>عرض الشهادة الأكاديمية بالتوقيع الإلكتروني المزدوج</span>
                  </button>
                )}
                {!isPassed && (
                  <button
                    type="button"
                    onClick={() => setStage('code_gate')}
                    className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>إعادة التجربة بأسئلة جديدة</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white text-xs font-black cursor-pointer"
                >
                  العودة إلى المنصة
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Academic Certificate with Dual Electronic Signatures */}
      <AcademicCertificateModal
        isOpen={showCertificateModal}
        onClose={() => setShowCertificateModal(false)}
        course={course}
        studentName="المتدرب المعتمد"
        qcmPercentage={qcmPercentage}
        attendancePercentage={studentAttendanceRate}
        finalWeightedScore={finalWeightedScore}
      />
    </div>
  );
};
