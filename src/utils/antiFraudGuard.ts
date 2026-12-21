// ==========================================
// AXIS 5: ANTI-FRAUD & ANTI-CIRCUMVENTION GUARD
// ==========================================

export interface CircumventionScanResult {
  isViolation: boolean;
  violations: string[];
  sanitizedText: string;
  riskScore: number; // 0 to 100
}

/**
 * Scans user-submitted text (messages, course descriptions, comments) for attempts
 * to bypass the platform (sharing phone numbers, WhatsApp/Telegram links,
 * personal emails, bank RIB/IBAN, or external payment links).
 */
export function scanForCircumvention(text: string): CircumventionScanResult {
  const violations: string[] = [];
  let sanitizedText = text;
  let riskScore = 0;

  // 1. Phone numbers (Moroccan +212 / 06 / 07 / 05 and international patterns)
  const phoneRegex = /(\+212|00212|0)[5-7][\s.-]?\d{2}[\s.-]?\d{2}[\s.-]?\d{2}[\s.-]?\d{2}|\b\d{8,14}\b/g;
  if (phoneRegex.test(text)) {
    violations.push('مشاركة رقم هاتف أو رقم اتصال شخصي خارج المنصة');
    sanitizedText = sanitizedText.replace(phoneRegex, '[محجوب - رقم هاتف]');
    riskScore += 40;
  }

  // 2. WhatsApp / Telegram / Social direct links
  const socialRegex = /(wa\.me|whatsapp|واتساب|واتس|t\.me|telegram|تيليغرام|instagram\.com|fb\.com)/gi;
  if (socialRegex.test(text)) {
    violations.push('محاولة توجيه التواصل عبر واتساب أو قنوات خارجية');
    sanitizedText = sanitizedText.replace(socialRegex, '[محجوب - قناة خارجية]');
    riskScore += 35;
  }

  // 3. Personal emails
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  if (emailRegex.test(text)) {
    violations.push('مشاركة بريد إلكتروني شخصي قبل تأكيد الحجز');
    sanitizedText = sanitizedText.replace(emailRegex, '[محجوب - بريد إلكتروني]');
    riskScore += 30;
  }

  // 4. External payment / RIB solicitation
  const paymentRegex = /(\b\d{24}\b|RIB|IBAN|paypal\.me|payoneer|تحويل مباشر لي|حسابي الشخصي|أرسل لي على)/gi;
  if (paymentRegex.test(text)) {
    violations.push('محاولة استقطاب دفع مالي خارج نظام الوساطة (Escrow)');
    sanitizedText = sanitizedText.replace(paymentRegex, '[محجوب - طلب دفع خارجي]');
    riskScore += 50;
  }

  return {
    isViolation: violations.length > 0,
    violations,
    sanitizedText,
    riskScore: Math.min(100, riskScore),
  };
}

/**
 * Checks whether a learner is eligible to submit a verified 3D evaluation.
 * Prevents fake or retaliatory reviews from non-enrolled or non-attending users.
 */
export function validateReviewEligibility(
  hasEnrolled: boolean,
  attendanceRate: number,
  alreadyReviewed: boolean
): { eligible: boolean; reason?: string } {
  if (!hasEnrolled) {
    return { eligible: false, reason: 'التقييم محصور فقط بالمتدربين المسجلين عبر نظام الوساطة بالمنصة.' };
  }
  if (alreadyReviewed) {
    return { eligible: false, reason: 'تم تسجيل تقييمك مسبقاً لهذه الدورة (يُمنع تكرار التقييم).' };
  }
  if (attendanceRate < 30) {
    return { eligible: false, reason: 'يجب حضور 30% على الأقل من الحصص الفعلية لتفعيل حق التقييم الموثق.' };
  }
  return { eligible: true };
}

/**
 * Generates a lightweight browser/session fingerprint key to detect
 * multiple learner accounts checking in from the exact same device in one session.
 */
export function getSessionDeviceSignature(): string {
  if (typeof window === 'undefined') return 'server-env';
  const raw = `${navigator.userAgent}|${screen.width}x${screen.height}|${Intl.DateTimeFormat().resolvedOptions().timeZone}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash << 5) - hash + raw.charCodeAt(i);
    hash |= 0;
  }
  return 'DEV-' + Math.abs(hash).toString(16).toUpperCase();
}
