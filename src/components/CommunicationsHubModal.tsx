import React, { useState } from 'react';
import {
  X,
  MessageSquare,
  Users,
  ShieldCheck,
  Send,
  AlertTriangle,
  Building2,
  Lock,
  CheckCircle2
} from 'lucide-react';
import { scanForCircumvention } from '../utils/antiFraudGuard';

interface CommunicationsHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  userRole: 'student' | 'instructor' | 'admin';
  userName: string;
}

interface ChatMessage {
  id: string;
  senderName: string;
  senderRole: 'student' | 'instructor' | 'admin';
  content: string;
  timestamp: string;
  channel: 'student_lounge' | 'admin_instructor';
  isOfficialNotice?: boolean;
}

export const CommunicationsHubModal: React.FC<CommunicationsHubModalProps> = ({
  isOpen,
  onClose,
  userRole,
  userName,
}) => {
  const [activeChannel, setActiveChannel] = useState<'student_lounge' | 'admin_instructor'>(
    userRole === 'student' ? 'student_lounge' : 'admin_instructor'
  );
  const [inputText, setInputText] = useState('');
  const [blockWarning, setBlockWarning] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'MSG-1',
      senderName: 'ياسين المنصوري (متدرب)',
      senderRole: 'student',
      content: 'السلام عليكم، هل بدأ أحدكم بمراجعة المحور الثالث من ملف الـ Syllabus استعداداً لامتحان الـ QCM؟',
      timestamp: '14:10',
      channel: 'student_lounge',
    },
    {
      id: 'MSG-2',
      senderName: 'سلمى الإدريسي (متدربة)',
      senderRole: 'student',
      content: 'وعليكم السلام! نعم، ركزت على الحالات العملية في المحور الثالث وكانت واضحة جداً في تسجيل الحصة.',
      timestamp: '14:15',
      channel: 'student_lounge',
    },
    {
      id: 'MSG-3',
      senderName: 'إدارة منصة BeInSkills',
      senderRole: 'admin',
      content: 'إشعار رسمي: تمت مراجعة تسجيل الحصة الثانية عبر المراقبة الصامتة؛ نسبة تفاعل الطلبة بلغت 94% ومطابقة الـ Syllabus ممتازة. تم تفعيل جاهزية الدفعة الأولى (25%) في حساب الضمان.',
      timestamp: '11:30',
      channel: 'admin_instructor',
      isOfficialNotice: true,
    },
    {
      id: 'MSG-4',
      senderName: 'د. طارق بنجلون (مكوّن)',
      senderRole: 'instructor',
      content: 'شكراً لفريق الجودة، تم رفع التحديث الأخير لملف الـ Syllabus PDF وتأكيد جاهزية القاعة المدمجة للحصة القادمة.',
      timestamp: '12:05',
      channel: 'admin_instructor',
    },
  ]);

  if (!isOpen) return null;

  const filteredMessages = messages.filter((m) => m.channel === activeChannel);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;

    // Apply Axis 5 Anti-Circumvention Guard on Student Lounge
    if (activeChannel === 'student_lounge') {
      const scan = scanForCircumvention(trimmed);
      if (scan.isViolation) {
        setBlockWarning(
          `تم حجب الرسالة تلقائياً (درجة الخطر ${scan.riskScore}%): ${scan.violations[0]}. يُمنع تبادل الهواتف أو الروابط أو الدفع خارج المنصة.`
        );
        return;
      }
    }

    setBlockWarning(null);
    const newMsg: ChatMessage = {
      id: `MSG-${Date.now()}`,
      senderName: userName,
      senderRole: userRole,
      content: trimmed,
      timestamp: new Date().toTimeString().slice(0, 5),
      channel: activeChannel,
      isOfficialNotice: userRole === 'admin' && activeChannel === 'admin_instructor',
    };
    setMessages((prev) => [...prev, newMsg]);
    setInputText('');
  };

  return (
    <div className="fixed inset-0 z-[72] flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-3xl h-[85vh] bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:px-6 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-[#7C3AED] to-[#06B6D4] text-white">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white font-['Alexandria']">
                مركز التواصل والمحادثات المؤمّن (BeInSkills Hub)
              </h3>
              <p className="text-[11px] text-slate-400">
                محادثات محمية بفلتر منع الالتفاف + سجل رسمي مؤرّخ بين الإدارة والمكوّنين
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

        {/* Channel Switcher */}
        <div className="px-4 sm:px-6 py-2.5 bg-slate-950/60 border-b border-slate-800 flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setActiveChannel('student_lounge');
              setBlockWarning(null);
            }}
            className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeChannel === 'student_lounge'
                ? 'bg-[#06B6D4] text-slate-950 shadow-md'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>فضاء نقاش الطلبة (محمي ضد الالتفاف)</span>
          </button>

          {userRole !== 'student' && (
            <button
              type="button"
              onClick={() => {
                setActiveChannel('admin_instructor');
                setBlockWarning(null);
              }}
              className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeChannel === 'admin_instructor'
                  ? 'bg-[#7C3AED] text-white shadow-md'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>القناة الرسمية: الإدارة ↔ المكوّنين</span>
            </button>
          )}
        </div>

        {/* Security Notice */}
        <div className="px-4 sm:px-6 py-2 bg-slate-950/40 border-b border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between gap-2">
          {activeChannel === 'student_lounge' ? (
            <span className="flex items-center gap-1.5 text-cyan-300">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>فلتر الحماية نشط: يُمنع تلقائياً مشاركة أرقام الهاتف، روابط الواتساب، أو أي تواصل مالي خارج المنصة.</span>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-purple-300">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>قناة رسمية موثقة ومؤرّخة لتقارير الجودة، الموافقات، وإشعارات الضمان المالي (Escrow).</span>
            </span>
          )}
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
          {filteredMessages.map((msg) => {
            const isMine = msg.senderName === userName;
            return (
              <div
                key={msg.id}
                className={`p-3.5 rounded-2xl border text-xs space-y-1.5 max-w-[85%] ${
                  msg.isOfficialNotice
                    ? 'bg-purple-950/30 border-purple-700/60 text-purple-100 mx-auto max-w-full'
                    : isMine
                    ? 'bg-cyan-950/40 border-cyan-700/50 text-white mr-auto'
                    : 'bg-slate-950/80 border-slate-800 text-slate-200 ml-auto'
                }`}
              >
                <div className="flex items-center justify-between gap-3 text-[10px]">
                  <span className="font-bold text-cyan-300 flex items-center gap-1">
                    {msg.isOfficialNotice && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                    {msg.senderName}
                  </span>
                  <span className="text-slate-500 font-mono">{msg.timestamp}</span>
                </div>
                <p className="leading-relaxed">{msg.content}</p>
              </div>
            );
          })}
        </div>

        {/* Anti-Fraud Block Warning */}
        {blockWarning && (
          <div className="mx-4 sm:mx-6 mb-2 p-3 rounded-xl bg-red-950/80 border border-red-600 text-red-200 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{blockWarning}</span>
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSendMessage} className="p-4 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              activeChannel === 'student_lounge'
                ? 'اكتب سؤالك أو ملاحظتك العلمية للطلبة...'
                : 'اكتب مراسلة رسمية موثقة...'
            }
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-95 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>إرسال</span>
          </button>
        </form>

      </div>
    </div>
  );
};
