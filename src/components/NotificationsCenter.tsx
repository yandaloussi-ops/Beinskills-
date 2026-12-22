import React, { useState } from 'react';
import { Bell, CheckCircle2, ShieldCheck, KeyRound, DollarSign, MessageSquare } from 'lucide-react';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  type: 'approval' | 'exam' | 'escrow' | 'message';
}

export const NotificationsCenter: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([
    {
      id: 'N-1',
      title: 'موافقة الإدارة على وصل الأداء ✓',
      body: 'تمت مراجعة وصل التحويل البنكي وتفعيل تسجيلك رسمياً في الدورة.',
      time: 'منذ 5 د',
      read: false,
      type: 'approval',
    },
    {
      id: 'N-2',
      title: 'كود الامتحان الآلي جاهز (AI QCM)',
      body: 'كودك الشخصي EXM-2026-4918 مفعّل للدخول لغرفة الامتحان متى شئت.',
      time: 'منذ 20 د',
      read: false,
      type: 'exam',
    },
    {
      id: 'N-3',
      title: 'تحرير الدفعة الأولى (25%) من الضمان',
      body: 'تم التأكد من انطلاق الحصة الأولى وتوثيقها بالصوت والصورة.',
      time: 'منذ ساعة',
      read: true,
      type: 'escrow',
    },
  ]);

  const unreadCount = items.filter((i) => !i.read).length;

  const markAllRead = () => {
    setItems((prev) => prev.map((i) => ({ ...i, read: true })));
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        className="relative p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/70 text-slate-200 hover:text-cyan-300 transition-all cursor-pointer"
        title="مركز الإشعارات الفورية"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-2 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl z-50 overflow-hidden animate-in fade-in">
          <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5 text-cyan-400" />
              <span>الإشعارات الفورية ({unreadCount} جديد)</span>
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-[10px] text-cyan-400 hover:underline font-bold cursor-pointer"
              >
                تحديد الكل كمقروء
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-800 max-h-80 overflow-y-auto">
            {items.map((item) => (
              <div
                key={item.id}
                onClick={() =>
                  setItems((prev) =>
                    prev.map((i) => (i.id === item.id ? { ...i, read: true } : i))
                  )
                }
                className={`p-3 text-xs space-y-1 cursor-pointer transition-colors ${
                  item.read ? 'bg-slate-900/50 text-slate-400' : 'bg-cyan-950/20 text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    {item.type === 'approval' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                    {item.type === 'exam' && <KeyRound className="w-3.5 h-3.5 text-amber-400" />}
                    {item.type === 'escrow' && <DollarSign className="w-3.5 h-3.5 text-cyan-400" />}
                    {item.type === 'message' && <MessageSquare className="w-3.5 h-3.5 text-purple-400" />}
                    {item.title}
                  </span>
                  <span className="text-[10px] text-slate-500">{item.time}</span>
                </div>
                <p className="text-[11px] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
