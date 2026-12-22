import React, { useState } from 'react';
import {
  X,
  BookOpen,
  GraduationCap,
  Users,
  Printer,
  CheckCircle2,
  ShieldCheck,
  Video,
  Brain,
  Award,
  DollarSign
} from 'lucide-react';

interface UserGuidesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserGuidesModal: React.FC<UserGuidesModalProps> = ({ isOpen, onClose }) => {
  const [activeGuide, setActiveGuide] = useState<'student' | 'instructor'>('student');

  if (!isOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[78] flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in"
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:px-6 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-[#7C3AED] to-[#06B6D4] text-white">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white font-['Alexandria']">
                دليل استعمال منصة BeInSkills الرسمي (للطلبة والمكوّنين)
              </h3>
              <p className="text-[11px] text-slate-400">
                دليل عملي خطوة بخطوة • قابل للطباعة والحفظ كملف PDF
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer"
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

        {/* Guide Switcher */}
        <div className="px-4 sm:px-6 py-3 bg-slate-950/60 border-b border-slate-800 flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => setActiveGuide('student')}
            className={`px-4 py-2 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
              activeGuide === 'student'
                ? 'bg-[#06B6D4] text-slate-950 shadow-md'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>دليل استعمال الطالب (الباحث عن التكوين)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveGuide('instructor')}
            className={`px-4 py-2 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
              activeGuide === 'instructor'
                ? 'bg-[#7C3AED] text-white shadow-md'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>دليل استعمال المكوّن والمؤسسة</span>
          </button>
        </div>

        {/* Guide Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs text-slate-300 leading-relaxed">
          {activeGuide === 'student' ? (
            <>
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                <h4 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>1. التسجيل في التكوين (المراحل الثلاث الإلزامية)</span>
                </h4>
                <ul className="list-disc list-inside space-y-1">
                  <li><strong>المرحلة الأولى:</strong> تعبئة معلوماتك الشخصية بدقة (الاسم الكامل كما سيظهر في الشهادة، البريد، الهاتف، والمدينة).</li>
                  <li><strong>المرحلة الثانية:</strong> الاطلاع على هندسة التكوين، مدته، نظام التقويمات، والشهادة المحصل عليها ثم المصادقة عليها.</li>
                  <li><strong>المرحلة الثالثة:</strong> التحويل البنكي المباشر عبر تطبيقك البنكي إلى حساب الوساطة المالية للمنصة (RIB)، إرفاق وصل الأداء، والتوقيع الإلكتروني على عقد التكوين.</li>
                  <li><strong>موافقة الإدارة:</strong> لا يُعدّ تسجيلك رسمياً إلا بعد مراجعة الإدارة لوصل الأداء والموافقة على طلبك (يصلك إشعار فوري).</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                <h4 className="text-sm font-bold text-emerald-300 flex items-center gap-2">
                  <Video className="w-4 h-4" />
                  <span>2. حضور الدروس عن بُعد واختبار اليقظة العشوائي</span>
                </h4>
                <ul className="list-disc list-inside space-y-1">
                  <li>تتم جميع الحصص داخل قاعة <strong>BeInSkills المدمجة (100% عن بُعد)</strong> دون روابط خارجية.</li>
                  <li>أثناء الحصة يظهر لك <strong>اختبار يقظة عشوائي (60 ثانية)</strong> لتأكيد متابعتك الفعلية للدرس.</li>
                  <li>تحقيق نسبة حضور ويقظة <strong>≥ 80%</strong> شرط أساسي لفتح الامتحان والشارة الرقمية (يمثل الحضور والالتزام <strong>60%</strong> من المعدل النهائي).</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                <h4 className="text-sm font-bold text-amber-300 flex items-center gap-2">
                  <Brain className="w-4 h-4" />
                  <span>3. الامتحان الآلي بالذكاء الاصطناعي (AI QCM) والشهادة الموقعة</span>
                </h4>
                <ul className="list-disc list-inside space-y-1">
                  <li>تدخل متى شئت بكودك الشخصي إلى غرفة الامتحان (<strong>20 سؤالاً في 20 دقيقة</strong>) مولّدة آلياً من الـ Syllabus دون تدخل الأستاذ.</li>
                  <li>عتبة النجاح في الامتحان هي <strong>50% (10/20)</strong>، ويمثل الامتحان <strong>40%</strong> من المعدل النهائي + <strong>60%</strong> للحضور والالتزام.</li>
                  <li>فور النجاح تُفتح لك <strong>الشهادة الأكاديمية الموثقة بالتوقيع الإلكتروني المزدوج</strong> ورمز QR للتحقق الفوري من طرف أرباب العمل.</li>
                </ul>
              </div>
            </>
          ) : (
            <>
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                <h4 className="text-sm font-bold text-purple-300 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  <span>1. التعاقد الإلكتروني ورفع هندسة التكوين (Syllabus PDF)</span>
                </h4>
                <ul className="list-disc list-inside space-y-1">
                  <li>التعاقد مع المنصة هو شراكة وساطة مستقلة (وليس عقد شغل)، ويتحمل المكوّن وحده مسؤولية المحتوى العلمي.</li>
                  <li>عند إنشاء دورة عن بُعد، يجب رفع ملف <strong>Syllabus PDF</strong> مفصّل؛ لأنه المرجع الذي يولّد منه الذكاء الاصطناعي امتحان الطلبة لاحقاً دون تدخل المكوّن.</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                <h4 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
                  <Video className="w-4 h-4" />
                  <span>2. البث الحي المدمج والمراقبة الصامتة للجودة</span>
                </h4>
                <ul className="list-disc list-inside space-y-1">
                  <li>تُطلق حصصك من لوحة المكوّن عبر زر <strong>«بدء البث الحي المدمج (عن بعد)»</strong>.</li>
                  <li>يمكنك إرسال <strong>«نبضة يقظة فورية»</strong> للطلبة لقياس التفاعل الحي، وتراقب الإدارة الجودة بالصوت والصورة عبر الدخول الصامت دون مقاطعة الدرس.</li>
                  <li>يُمنع منعاً باتاً تبادل أرقام الهاتف أو روابط الواتساب أو طلب تحويلات مالية خارج المنصة تحت طائلة العقوبات التأديبية.</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                <h4 className="text-sm font-bold text-emerald-300 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  <span>3. نظام الوساطة المالية (Escrow) وتحرير المستحقات (80%)</span>
                </h4>
                <ul className="list-disc list-inside space-y-1">
                  <li>تحتفظ المنصة بعمولتها الثابتة (<strong>20%</strong>) وتحوّل صافي مستحقاتك (<strong>80%</strong>) إلى حسابك البنكي (RIB) على 3 دفعات مرحلية: <strong>25%</strong> عند الانطلاق، <strong>35%</strong> عند منتصف الساعات، و<strong>40%</strong> عند الختام وإصدار الشارات + 48 ساعة أمان.</li>
                  <li>استعمل <strong>«القناة الرسمية: الإدارة ↔ المكوّنين»</strong> لتوثيق كافة المراسلات وطلبات الصرف.</li>
                </ul>
              </div>
            </>
          )}
        </div>

        <div className="p-3 sm:px-6 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer"
          >
            إغلاق والعودة للمنصة
          </button>
        </div>
      </div>
    </div>
  );
};
