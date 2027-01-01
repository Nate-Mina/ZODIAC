import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp,
} from 'firebase/firestore';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { EvaluationRecord, AuthUserProfile, SubjectSummary } from '../types';

// Initialize Firebase App singleton
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('profile');
googleProvider.addScope('email');

export const facebookProvider = new FacebookAuthProvider();
facebookProvider.addScope('public_profile');
facebookProvider.addScope('email');

// Auth actions
export async function loginWithGoogle(): Promise<AuthUserProfile> {
  const result = await signInWithPopup(auth, googleProvider);
  return {
    uid: result.user.uid,
    displayName: result.user.displayName,
    email: result.user.email,
    photoURL: result.user.photoURL,
    provider: 'google',
  };
}

export async function loginWithFacebook(): Promise<AuthUserProfile> {
  const result = await signInWithPopup(auth, facebookProvider);
  return {
    uid: result.user.uid,
    displayName: result.user.displayName,
    email: result.user.email,
    photoURL: result.user.photoURL,
    provider: 'facebook',
  };
}

export async function loginAnonymously(): Promise<AuthUserProfile> {
  const result = await signInAnonymously(auth);
  return {
    uid: result.user.uid,
    displayName: result.user.displayName || `Guest Rater #${result.user.uid.slice(0, 5).toUpperCase()}`,
    email: null,
    photoURL: null,
    provider: 'anonymous',
  };
}

export async function logout(): Promise<void> {
  await signOut(auth);
}

export function subscribeAuth(callback: (user: AuthUserProfile | null) => void) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      let provider: 'google' | 'facebook' | 'anonymous' = 'anonymous';
      if (user.providerData.some((p) => p.providerId === 'google.com')) {
        provider = 'google';
      } else if (user.providerData.some((p) => p.providerId === 'facebook.com')) {
        provider = 'facebook';
      }
      callback({
        uid: user.uid,
        displayName: user.displayName || (user.isAnonymous ? `Guest #${user.uid.slice(0, 5).toUpperCase()}` : 'Peer Rater'),
        email: user.email,
        photoURL: user.photoURL,
        provider,
      });
    } else {
      callback(null);
    }
  });
}

// Firestore operations
export async function saveEvaluationToFirestore(evaluation: EvaluationRecord): Promise<string> {
  const evalId = evaluation.id || `eval_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const evalRef = doc(db, 'evaluations', evalId);

  const cleanData = {
    ...evaluation,
    id: evalId,
    timestamp: Timestamp.now(),
  };

  await setDoc(evalRef, cleanData, { merge: true });

  // Update or create subject summary document
  try {
    const subjectRef = doc(db, 'subjects', evaluation.subjectId.trim());
    await setDoc(
      subjectRef,
      {
        subjectId: evaluation.subjectId.trim(),
        subjectName: evaluation.subjectName.trim() || evaluation.subjectId.trim(),
        birthDate: evaluation.birthDate,
        calculatedSign: evaluation.calculatedSign,
        lastEvaluatedAt: new Date().toISOString(),
        updatedAt: Timestamp.now(),
      },
      { merge: true }
    );
  } catch (err) {
    console.warn('Subject doc update error:', err);
  }

  return evalId;
}

export function subscribeEvaluationsForSubject(
  subjectId: string,
  callback: (evaluations: EvaluationRecord[]) => void
) {
  if (!subjectId) return () => {};
  const q = query(
    collection(db, 'evaluations'),
    where('subjectId', '==', subjectId.trim()),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const records: EvaluationRecord[] = [];
      snapshot.forEach((docSnap) => {
        records.push(docSnap.data() as EvaluationRecord);
      });
      callback(records);
    },
    (error) => {
      console.warn('Evaluations listener error (fallback to local):', error);
    }
  );
}

export function subscribeRecentSubjects(
  callback: (subjects: SubjectSummary[]) => void
) {
  const q = query(
    collection(db, 'subjects'),
    orderBy('lastEvaluatedAt', 'desc'),
    limit(20)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const subjects: SubjectSummary[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        subjects.push({
          subjectId: data.subjectId || docSnap.id,
          subjectName: data.subjectName || data.subjectId || docSnap.id,
          birthDate: data.birthDate || '',
          calculatedSign: data.calculatedSign || '',
          evaluationsCount: data.evaluationsCount || 1,
          lastEvaluatedAt: data.lastEvaluatedAt || new Date().toISOString(),
          avgObservedPct: data.avgObservedPct || 0,
          avgNetAdjusted: data.avgNetAdjusted || 0,
        });
      });
      callback(subjects);
    },
    (error) => {
      console.warn('Subjects listener error:', error);
    }
  );
}

export function subscribeRecentEvaluations(
  callback: (evaluations: EvaluationRecord[]) => void
) {
  const q = query(
    collection(db, 'evaluations'),
    orderBy('createdAt', 'desc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const records: EvaluationRecord[] = [];
      snapshot.forEach((docSnap) => {
        records.push(docSnap.data() as EvaluationRecord);
      });
      callback(records);
    },
    (error) => {
      console.warn('Recent evaluations listener error:', error);
    }
  );
}

