import { doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { Transaction } from '../types';

/**
 * Persists a new enrollment & bank-transfer transaction to Firestore (`transactions/{txId}`).
 * Gracefully handles offline/unauthenticated demo environments without blocking the UI.
 */
export async function saveTransactionToFirestore(tx: Transaction, payerUid?: string): Promise<boolean> {
  try {
    await setDoc(doc(db, 'transactions', tx.id), {
      ...tx,
      payerUid: payerUid || 'demo-learner',
      escrowStatus: 'held_in_escrow',
      enrollmentStatus: tx.enrollmentStatus || 'pending_admin_approval',
      syncedAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    console.warn('[FirestoreSync] Transaction saved locally (Firestore sync skipped):', err);
    return false;
  }
}

/**
 * Updates the Admin enrollment approval decision in Firestore (`transactions/{txId}`).
 */
export async function updateEnrollmentDecisionInFirestore(
  txId: string,
  decision: 'approved' | 'rejected'
): Promise<boolean> {
  try {
    await updateDoc(doc(db, 'transactions', txId), {
      enrollmentStatus: decision,
      reviewedAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    console.warn('[FirestoreSync] Approval updated locally (Firestore sync skipped):', err);
    return false;
  }
}

/**
 * Persists an AI QCM Exam result & certificate verification record in Firestore.
 */
export async function saveExamResultToFirestore(payload: {
  certId: string;
  courseId: string;
  courseTitle: string;
  studentName: string;
  qcmPercentage: number;
  attendancePercentage: number;
  finalWeightedScore: number;
  verificationHash: string;
  passed: boolean;
}): Promise<boolean> {
  try {
    await setDoc(doc(db, 'evaluations_3d', payload.certId), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    console.warn('[FirestoreSync] Exam result saved locally:', err);
    return false;
  }
}
