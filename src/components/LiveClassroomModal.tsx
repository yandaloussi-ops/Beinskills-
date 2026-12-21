import React, { useState, useEffect } from 'react';
import {
  X,
  Video,
  ShieldCheck,
  Radio,
  Eye,
  BellRing,
  CheckCircle2,
  Clock,
  Users,
  AlertTriangle,
  Sparkles,
  Lock
} from 'lucide-react';
import { Course } from '../types';

interface LiveClassroomModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: Course | null;
  viewerRole: 'student' | 'instructor' | 'admin';
  viewerName: string;
}

export const LiveClassroomModal: React.FC<LiveClassroomModalProps> = ({
  isOpen,
  onClose,
  course,
  viewerRole,
  viewerName,
}) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [attentionPromptActive, setAttentionPromptActive] = useState(false);
  const [attentionCountdown, setAttentionCountdown] = useState(60);
  const [checksPassed, setChecksPassed] = useState(1);
  const [checksMissed, setChecksMissed] = useState(0);
  const [instructorPulseToast, setInstructorPulseToast] = useState<string | null>(null);
  const [liveEngagementRate, setLiveEngagementRate] = useState(94);

  // Session elapsed timer
  useEffect(() => {
    if (!isOpen) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

  // Automatic random attention check for students (triggers at 45s for demo, then periodically)
  useEffect(() => {
    if (!isOpen || viewerRole !== 'student') return;
    const timeout = setTimeout(() => {
      setAttentionPromptActive(true);
      setAttentionCountdown(60);
    }, 45000);
    return () => clearTimeout(timeout);
  }, [isOpen, viewerRole]);

  // Attention check countdown
  useEffect(() => {
    if (!attentionPromptActive) return;
    if (attentionCountdown <= 0) {
      setAttentionPromptActive(false);
      setChecksMissed((prev) => prev + 1);
      return;
    }
    const cd = setInterval(() => {
      setAttentionCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(cd);
  }, [attentionPromptActive, attentionCountdown]);

  if (!isOpen || !course) return null;

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600).toString().padStart(2, '0');
    const m = Math.floor((secs % 3600) / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const totalChecks = checksPassed + checksMissed;
  const effectiveAttentionScore = totalChecks > 0 ? Math.round((checksPassed / totalChecks) * 100) : 100;

  // Embedded Jitsi room URL scoped to BeInSkills course ID
  // Admin enters muted (Silent Observer Mode)
  const roomSlug = `BeInSkills-Online-${course.id.replace(/[^a-zA-Z0-9]/g, '')}`;
  const jitsiHashConfig =
    viewerRole === 'admin'
      ? '#config.startWithAudioMuted=true&config.startWithVideoMuted=true&config.prejoinPageEnabled=false'
      : '#config.prejoinPageEnabled=false';
  const iframeUrl = `https://meet.jit.si/${roomSlug}${jitsiHashConfig}`;

  const handleConfirmAttention = () => {
    setAttentionPromptActive(false);
    setChecksPassed((prev) => prev + 1);
  };

  const handleTriggerInstructorPulse = () => {
    setInstructorPulseToast('تم إرسال «نبضة يقظة فورية» إلى جميع الطلبة المتصلين (مهلة 60 ثانية للاستجابة)');
    setLiveEngagementRate(Math.floor(88 + Math.random() * 10));
    setTimeout(() => setInstructorPulseToast(null), 4500);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-2 sm:p-4 bg-slate-950/95 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-6xl h-[92vh] bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Top Control & Telemetry Header */}
        <div className="p-3 sm:px-5 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-[#7C3AED] to-[#06B6D4] text-white">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold text-white font-['Alexandria']">
                  {course.title}
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-950 text-red-400 border border-red-700 text-[10px] font-bold animate-pulse">
                  <Radio className="w-3 h-3" />
                  <span>REC • تسجيل سحابي للمنصة</span>
                </span>
                {viewerRole === 'admin' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-600 text-[10px] font-bold">
                    <Eye className="w-3 h-3" />
                    <span>وضع المراقب الصامت للإدارة (Silent Audit)</span>
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                قاعة BeInSkills المدمجة (100% عن بعد) • المكوّن: {course.instructor.name} • مدة البث الفعلي:{' '}
                <span className="text-cyan-300 font-mono font-bold">{formatTime(elapsedSeconds)}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {viewerRole === 'student' && (
              <button
                type="button"
                onClick={() => {
                  setAttentionPromptActive(true);
                  setAttentionCountdown(60);
                }}
                className="px-3 py-1.5 rounded-xl bg-cyan-950/60 hover:bg-cyan-900/60 text-cyan-300 border border-cyan-700/60 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <BellRing className="w-3.5 h-3.5" />
                <span>تجربة اختبار اليقظة</span>
              </button>
            )}

            {viewerRole === 'instructor' && (
              <button
                type="button"
                onClick={handleTriggerInstructorPulse}
                className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <BellRing className="w-3.5 h-3.5" />
                <span>إرسال نبضة يقظة فورية للطلبة</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="مغادرة القاعة"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Instructor Pulse Toast */}
        {instructorPulseToast && (
          <div className="px-5 py-2.5 bg-amber-950/90 border-b border-amber-700 text-amber-200 text-xs flex items-center justify-between">
            <span className="flex items-center gap-2 font-bold">
              <Sparkles className="w-4 h-4 text-amber-400" />
              {instructorPulseToast}
            </span>
            <span className="font-mono font-bold text-emerald-300">نسبة التفاعل الحي: {liveEngagementRate}%</span>
          </div>
        )}

        {/* Main Embedded Live Audio/Video Area */}
        <div className="relative flex-1 bg-slate-950 overflow-hidden">
          <iframe
            src={iframeUrl}
            title={`BeInSkills Live - ${course.title}`}
            allow="camera; microphone; fullscreen; display-capture; autoplay"
            className="w-full h-full border-0"
          />

          {/* Dynamic Anti-Piracy Watermark */}
          <div className="pointer-events-none select-none absolute bottom-4 left-4 px-3 py-1.5 rounded-xl bg-slate-950/70 border border-slate-700/50 text-[10px] text-slate-300/80 font-mono flex items-center gap-1.5 backdrop-blur-sm">
            <Lock className="w-3 h-3 text-cyan-400" />
            <span>BeInSkills Protected Stream • {viewerName} • {course.id}</span>
          </div>

          {/* Random Student Attention Check Popup */}
          {attentionPromptActive && viewerRole === 'student' && (
            <div className="absolute inset-0 z-20 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
              <div className="max-w-md w-full p-6 rounded-3xl bg-slate-900 border-2 border-cyan-400 shadow-2xl text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-cyan-950 border border-cyan-500 text-cyan-300 mx-auto flex items-center justify-center animate-bounce">
                  <BellRing className="w-7 h-7" />
                </div>
                <h4 className="text-lg font-black text-white font-['Alexandria']">
                  اختبار اليقظة العشوائي للطلبة ⏱️
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  لإثبات حضورك الفعلي واحتساب هذه الحصة ضمن نسبة الـ <strong>80%</strong> المطلوبة لنيل شارة جواز المهارات، يرجى تأكيد متابعتك للدرس الآن:
                </p>
                <div className="text-2xl font-black font-mono text-amber-400">
                  {attentionCountdown} ثانية متبقية
                </div>
                <button
                  type="button"
                  onClick={handleConfirmAttention}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:opacity-95 text-slate-950 font-black text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>أؤكد وجودي ومتابعتي للدرس الآن ✓</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Telemetry Status Bar */}
        <div className="px-4 py-2.5 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-[11px]">
          <div className="flex items-center gap-4 text-slate-300">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>التتبع المدمج بالصوت والصورة مفعّل لصالح الوساطة المالية (Escrow)</span>
            </span>
            <span className="hidden sm:flex items-center gap-1 text-slate-400">
              <Users className="w-3.5 h-3.5 text-cyan-400" />
              <span>المتصلون الآن: {course.currentStudents || 12} متدرب</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {viewerRole === 'student' ? (
              <span className={`px-2.5 py-1 rounded-full font-bold border ${
                effectiveAttentionScore >= 80
                  ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700'
                  : 'bg-amber-950/70 text-amber-300 border-amber-700'
              }`}>
                مؤشر اليقظة والحضور الفعلي: {effectiveAttentionScore}% (المطلوب ≥ 80%)
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full font-bold bg-cyan-950/70 text-cyan-300 border border-cyan-700 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>تفاعل الطلبة الحي: {liveEngagementRate}%</span>
              </span>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
