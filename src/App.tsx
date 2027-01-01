import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';

import { QUESTIONS, ZODIAC_PROFILES, parseDateToSign } from './data/zodiacData';
import {
  AccuracyEntry,
  AnswerValue,
  AuthUserProfile,
  EvaluationRecord,
  PeerConsensus,
  StatisticalResult,
  SubjectSummary,
} from './types';
import {
  computePeerConsensus,
  computeStatisticalAnalysis,
  generateCsvHeader,
  generateCsvRow,
} from './utils/statistics';
import {
  loginWithGoogle,
  loginWithFacebook,
  loginAnonymously,
  logout,
  subscribeAuth,
  saveEvaluationToFirestore,
  subscribeEvaluationsForSubject,
  subscribeRecentSubjects,
  subscribeRecentEvaluations,
} from './lib/firebase';

import { Header } from './components/Header';
import { QuizStepper } from './components/QuizStepper';
import { RevealResultView } from './components/RevealResultView';
import { AccuracyScoreboard } from './components/AccuracyScoreboard';
import { StatisticalAnalysisSection } from './components/StatisticalAnalysisSection';
import { PeerConsensusModal } from './components/PeerConsensusModal';
import { ShareModal } from './components/ShareModal';
import { GoogleFormsModal } from './components/GoogleFormsModal';
import { SignProfilesEditorModal } from './components/SignProfilesEditorModal';
import { ResultsExplanationSection } from './components/ResultsExplanationSection';
import { SubmitActualSignModal } from './components/SubmitActualSignModal';
import { ToastContainer, ToastMessage } from './components/Toast';
import {
  SoundMode,
  getSoundMode,
  setSoundMode,
  cycleSoundMode,
  playClickSound,
} from './utils/sound';

const LOCAL_SCOREBOARD_KEY = 'zodiac_almanac_accuracy_log_v1';
const LOCAL_CUSTOM_PROFILES_KEY = 'zodiac_custom_profiles_v1';
const LOCAL_QUIZ_PROGRESS_KEY = 'zodiac_quiz_progress_v1';

interface SavedQuizProgress {
  answers: Record<number, AnswerValue>;
  currentIndex: number;
  hasStarted: boolean;
  isRevealed: boolean;
  birthDate: string;
  submittedActualSign?: string | null;
  subjectId: string;
  subjectName: string;
  raterName: string;
  relationship: string;
  questionOrder: number[];
  isShuffled: boolean;
}

function buildDefaultOrder(): number[] {
  return QUESTIONS.map((q) => q.id);
}

function shuffleIds(ids: number[]): number[] {
  const arr = [...ids];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function isValidOrder(order: unknown): order is number[] {
  if (!Array.isArray(order) || order.length !== QUESTIONS.length) return false;
  const set = new Set(order);
  return set.size === QUESTIONS.length && QUESTIONS.every((q) => set.has(q.id));
}

function loadQuizProgress(): SavedQuizProgress | null {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('subjectId') || params.get('name')) return null;
    const raw = localStorage.getItem(LOCAL_QUIZ_PROGRESS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedQuizProgress>;
    if (!parsed || typeof parsed !== 'object') return null;

    const cleanAnswers: Record<number, AnswerValue> = {};
    if (parsed.answers && typeof parsed.answers === 'object') {
      const validIds = new Set(QUESTIONS.map((q) => q.id));
      for (const [k, v] of Object.entries(parsed.answers)) {
        const id = Number(k);
        if (validIds.has(id) && (v === 1 || v === 0 || v === 'not_sure')) {
          cleanAnswers[id] = v;
        }
      }
    }

    const questionOrder = isValidOrder(parsed.questionOrder)
      ? parsed.questionOrder
      : buildDefaultOrder();

    return {
      answers: cleanAnswers,
      currentIndex:
        typeof parsed.currentIndex === 'number'
          ? Math.max(0, Math.min(QUESTIONS.length - 1, parsed.currentIndex))
          : 0,
      hasStarted: Boolean(parsed.hasStarted),
      isRevealed: Boolean(parsed.isRevealed && Object.keys(cleanAnswers).length > 0),
      birthDate: typeof parsed.birthDate === 'string' ? parsed.birthDate : '',
      submittedActualSign:
        typeof parsed.submittedActualSign === 'string' && parsed.submittedActualSign in ZODIAC_PROFILES
          ? parsed.submittedActualSign
          : null,
      subjectId: typeof parsed.subjectId === 'string' && parsed.subjectId ? parsed.subjectId : 'SUBJ-104',
      subjectName: typeof parsed.subjectName === 'string' ? parsed.subjectName : '',
      raterName: typeof parsed.raterName === 'string' && parsed.raterName ? parsed.raterName : 'Self',
      relationship: typeof parsed.relationship === 'string' && parsed.relationship ? parsed.relationship : 'Self',
      questionOrder,
      isShuffled: Boolean(parsed.isShuffled),
    };
  } catch {
    return null;
  }
}

function saveQuizProgress(state: SavedQuizProgress): void {
  try {
    localStorage.setItem(LOCAL_QUIZ_PROGRESS_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function clearQuizProgress(): void {
  try {
    localStorage.removeItem(LOCAL_QUIZ_PROGRESS_KEY);
  } catch {
    // ignore storage errors
  }
}

function loadCustomProfiles(): Record<string, number[]> {
  try {
    const raw = localStorage.getItem(LOCAL_CUSTOM_PROFILES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: Record<string, number[]> = {};
    for (const [sign, vec] of Object.entries(parsed)) {
      if (
        sign in ZODIAC_PROFILES &&
        Array.isArray(vec) &&
        vec.length === QUESTIONS.length &&
        vec.every((n) => n === 0 || n === 1)
      ) {
        clean[sign] = vec;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function saveCustomProfiles(overrides: Record<string, number[]>): void {
  try {
    localStorage.setItem(LOCAL_CUSTOM_PROFILES_KEY, JSON.stringify(overrides));
  } catch {
    // ignore storage quota errors
  }
}

function loadLocalAccuracyLog(): AccuracyEntry[] {
  try {
    const raw = localStorage.getItem(LOCAL_SCOREBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalAccuracyLog(entries: AccuracyEntry[]): void {
  try {
    localStorage.setItem(LOCAL_SCOREBOARD_KEY, JSON.stringify(entries.slice(0, 100)));
  } catch {
    // ignore storage quota errors
  }
}

export default function App() {
  // Initial saved progress (null when opening a shared friend invite URL)
  const initialProgress = useMemo(() => loadQuizProgress(), []);
  const [hasResumedSession, setHasResumedSession] = useState<boolean>(() =>
    Boolean(initialProgress && Object.keys(initialProgress.answers).length > 0)
  );

  // User auth state
  const [user, setUser] = useState<AuthUserProfile | null>(null);

  // Quiz flow state
  const [hasStarted, setHasStarted] = useState<boolean>(() => initialProgress?.hasStarted || false);
  const [currentIndex, setCurrentIndex] = useState<number>(() => initialProgress?.currentIndex || 0);
  const [isRevealed, setIsRevealed] = useState<boolean>(() => initialProgress?.isRevealed || false);
  const [activeNav, setActiveNav] = useState<'quiz' | 'scoreboard' | 'stats'>('quiz');
  const [isStatsExpanded, setIsStatsExpanded] = useState<boolean>(false);

  // Question ordering & shuffle
  const [questionOrder, setQuestionOrder] = useState<number[]>(() =>
    initialProgress?.questionOrder || buildDefaultOrder()
  );
  const [isShuffled, setIsShuffled] = useState<boolean>(() => initialProgress?.isShuffled || false);

  const orderedQuestions = useMemo(() => {
    const byId = new Map(QUESTIONS.map((q) => [q.id, q]));
    return questionOrder.map((id) => byId.get(id)).filter((q): q is typeof QUESTIONS[number] => Boolean(q));
  }, [questionOrder]);

  // Subject & evaluator metadata (optional for users)
  const [subjectId, setSubjectId] = useState<string>(() => initialProgress?.subjectId || 'SUBJ-104');
  const [subjectName, setSubjectName] = useState<string>(() => initialProgress?.subjectName || '');
  const [birthDate, setBirthDate] = useState<string>(() => initialProgress?.birthDate || '');
  const [submittedActualSign, setSubmittedActualSign] = useState<string | null>(
    () => initialProgress?.submittedActualSign || null
  );
  const [raterName, setRaterName] = useState<string>(() => initialProgress?.raterName || 'Self');
  const [relationship, setRelationship] = useState<string>(() => initialProgress?.relationship || 'Self');

  // Answers map: questionId -> 1 | 0 | 'not_sure'
  const [answers, setAnswers] = useState<Record<number, AnswerValue>>(
    () => initialProgress?.answers || {}
  );
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [lastSavedEvalId, setLastSavedEvalId] = useState<string | null>(null);

  // Modals
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [isConsensusModalOpen, setIsConsensusModalOpen] = useState<boolean>(false);
  const [isGoogleFormsModalOpen, setIsGoogleFormsModalOpen] = useState<boolean>(false);
  const [isProfilesModalOpen, setIsProfilesModalOpen] = useState<boolean>(false);
  const [isSubmitSignModalOpen, setIsSubmitSignModalOpen] = useState<boolean>(false);
  const [isSubmittingActualSign, setIsSubmittingActualSign] = useState<boolean>(false);

  // Custom sign profile overrides (stored locally)
  const [customProfiles, setCustomProfiles] = useState<Record<string, number[]>>(() =>
    loadCustomProfiles()
  );

  // Data from Firestore & local scoreboard
  const [subjectEvaluations, setSubjectEvaluations] = useState<EvaluationRecord[]>([]);
  const [recentSubjects, setRecentSubjects] = useState<SubjectSummary[]>([]);
  const [cloudEvaluations, setCloudEvaluations] = useState<EvaluationRecord[]>([]);
  const [localScoreboard, setLocalScoreboard] = useState<AccuracyEntry[]>(() => loadLocalAccuracyLog());

  // Toasts & sound preference (Normal / Fast / Muted)
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [soundMode, setSoundModeState] = useState<SoundMode>(() => getSoundMode());

  const handleCycleSoundMode = () => {
    setSoundModeState((prev) => {
      const next = cycleSoundMode(prev);
      setSoundMode(next);
      if (next !== 'muted') {
        playClickSound(next);
      }
      return next;
    });
  };

  // Play a gentle click sound whenever the user clicks anywhere
  useEffect(() => {
    const handleGlobalClick = () => {
      playClickSound();
    };
    document.addEventListener('click', handleGlobalClick, true);
    return () => {
      document.removeEventListener('click', handleGlobalClick, true);
    };
  }, []);

  // Auto-save quiz progress locally so refresh resumes seamlessly
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('subjectId') || params.get('name')) return;
    saveQuizProgress({
      answers,
      currentIndex,
      hasStarted,
      isRevealed,
      birthDate,
      submittedActualSign,
      subjectId,
      subjectName,
      raterName,
      relationship,
      questionOrder,
      isShuffled,
    });
  }, [
    answers,
    currentIndex,
    hasStarted,
    isRevealed,
    birthDate,
    submittedActualSign,
    subjectId,
    subjectName,
    raterName,
    relationship,
    questionOrder,
    isShuffled,
  ]);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Initialize URL parameters if opening a shared link
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const urlSubjectId = searchParams.get('subjectId');
    const urlBDate = searchParams.get('bdate');
    const urlName = searchParams.get('name');

    if (urlSubjectId) setSubjectId(urlSubjectId);
    if (urlBDate) setBirthDate(urlBDate);
    if (urlName) setSubjectName(urlName);
    if (urlSubjectId || urlName) {
      setRelationship('Close Friend');
      setRaterName('Friend');
    }
  }, []);

  // Firebase Auth subscription
  useEffect(() => {
    const unsubscribe = subscribeAuth((authUser) => {
      setUser(authUser);
      if (authUser?.displayName && (raterName === 'Self' || raterName === 'Friend')) {
        setRaterName(authUser.displayName);
      }
    });
    return () => unsubscribe();
  }, []);

  // Firestore subject evaluations
  useEffect(() => {
    if (!subjectId.trim()) return;
    const unsubscribe = subscribeEvaluationsForSubject(subjectId.trim(), (evals) => {
      setSubjectEvaluations(evals);
    });
    return () => unsubscribe();
  }, [subjectId]);

  // Firestore recent subjects
  useEffect(() => {
    const unsubscribe = subscribeRecentSubjects((subjects) => {
      setRecentSubjects(subjects);
    });
    return () => unsubscribe();
  }, []);

  // Firestore recent evaluations (for accuracy scoreboard)
  useEffect(() => {
    const unsubscribe = subscribeRecentEvaluations((evals) => {
      setCloudEvaluations(evals);
    });
    return () => unsubscribe();
  }, []);

  // Actual sun sign from birthday or direct sign selection
  const actualSign = useMemo(() => {
    return birthDate ? parseDateToSign(birthDate) : submittedActualSign;
  }, [birthDate, submittedActualSign]);

  // Answered count (explicit A, B, or skipped)
  const answeredCount = useMemo(() => {
    return Object.values(answers).filter((v) => v === 1 || v === 0 || v === 'not_sure').length;
  }, [answers]);

  // Binary evaluated count (A or B only)
  const numericAnswersMap = useMemo(() => {
    const map: Record<number, number | null> = {};
    QUESTIONS.forEach((q) => {
      const v = answers[q.id];
      if (v === 1) map[q.id] = 1;
      else if (v === 0) map[q.id] = 0;
      else map[q.id] = null;
    });
    return map;
  }, [answers]);

  // Merged sign profiles (defaults + user custom overrides)
  const effectiveProfiles = useMemo<Record<string, number[]>>(() => {
    return { ...ZODIAC_PROFILES, ...customProfiles };
  }, [customProfiles]);

  const customSignsSet = useMemo<Set<string>>(() => {
    return new Set(Object.keys(customProfiles));
  }, [customProfiles]);

  // Live statistical analysis
  const currentStats = useMemo<StatisticalResult>(() => {
    return computeStatisticalAnalysis(actualSign, numericAnswersMap, effectiveProfiles);
  }, [actualSign, numericAnswersMap, effectiveProfiles]);

  const guessedSign = currentStats.guessedSign;
  const effectiveSign = actualSign || guessedSign || 'Aries';

  // Peer consensus
  const peerConsensus = useMemo<PeerConsensus | null>(() => {
    if (!subjectId.trim()) return null;
    return computePeerConsensus(
      subjectId.trim(),
      subjectName || subjectId,
      birthDate || '',
      effectiveSign,
      subjectEvaluations,
      effectiveProfiles
    );
  }, [subjectId, subjectName, birthDate, effectiveSign, subjectEvaluations, effectiveProfiles]);

  // Combined Accuracy Scoreboard (local + cloud verified evaluations, deduplicated by id)
  const scoreboardEntries = useMemo<AccuracyEntry[]>(() => {
    const seen = new Set<string>();
    const combined: AccuracyEntry[] = [];

    // Prefer local entries first so newly checked birthdays appear immediately
    for (const entry of localScoreboard) {
      if (!seen.has(entry.id)) {
        seen.add(entry.id);
        combined.push(entry);
      }
    }

    // Merge cloud evaluations that included a real birthday or directly submitted actual sign
    for (const ev of cloudEvaluations) {
      if (!ev.guessedSign || ev.isGuessed) continue;
      const realSign =
        (ev.birthDate ? parseDateToSign(ev.birthDate) : null) ||
        (ev.calculatedSign && ev.calculatedSign in ZODIAC_PROFILES ? ev.calculatedSign : null);
      if (!realSign) continue;
      const id = ev.id || `${ev.subjectId}_${ev.createdAt}`;
      if (seen.has(id)) continue;
      seen.add(id);

      const rank = ev.stats?.zodiacRank || (ev.guessedSign === realSign ? 1 : 6);
      combined.push({
        id,
        subjectLabel: ev.subjectName || ev.subjectId || 'Anonymous',
        guessedSign: ev.guessedSign,
        actualSign: realSign,
        actualRank: rank,
        topPct: ev.stats?.observedPct || 0,
        isExactHit: ev.guessedSign.toLowerCase() === realSign.toLowerCase(),
        isTopThree: rank >= 1 && rank <= 3,
        createdAt: ev.createdAt,
        source: 'cloud',
      });
    }

    combined.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return combined;
  }, [localScoreboard, cloudEvaluations]);

  // Record a verified guess vs real sign entry
  const logAccuracyEntry = (
    evalId: string,
    stats: StatisticalResult,
    realSign: string,
    label: string
  ) => {
    const actualRank = stats.rankings.findIndex((r) => r.sign === realSign) + 1 || 12;
    const entry: AccuracyEntry = {
      id: evalId,
      subjectLabel: label,
      guessedSign: stats.guessedSign,
      actualSign: realSign,
      actualRank,
      topPct: stats.rankings[0]?.pct || stats.observedPct,
      isExactHit: stats.guessedSign.toLowerCase() === realSign.toLowerCase(),
      isTopThree: actualRank <= 3,
      createdAt: new Date().toISOString(),
      source: 'local',
    };
    setLocalScoreboard((prev) => {
      const next = [entry, ...prev.filter((item) => item.id !== evalId)];
      saveLocalAccuracyLog(next);
      return next;
    });
  };

  // Auth handlers
  const handleLoginGoogle = async () => {
    try {
      const profile = await loginWithGoogle();
      setUser(profile);
      addToast(`Signed in as ${profile.displayName || profile.email}.`, 'success');
    } catch {
      addToast('Google sign-in was cancelled or unavailable.', 'info');
    }
  };

  const handleLoginFacebook = async () => {
    try {
      const profile = await loginWithFacebook();
      setUser(profile);
      addToast(`Signed in as ${profile.displayName}.`, 'success');
    } catch {
      addToast('Facebook sign-in unavailable; starting a guest session.', 'info');
      handleLoginAnonymous();
    }
  };

  const handleLoginAnonymous = async () => {
    try {
      const profile = await loginAnonymously();
      setUser(profile);
      addToast('Continuing with guest sync session.', 'info');
    } catch {
      addToast('Could not start guest session right now.', 'error');
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    addToast('Signed out.', 'info');
  };

  // Save evaluation helper
  const persistEvaluation = async (
    stats: StatisticalResult,
    bdate: string,
    overrideId?: string,
    overrideActualSign?: string | null,
    overrideName?: string
  ): Promise<{ evalId: string; savedToCloud: boolean }> => {
    const realSign =
      (bdate ? parseDateToSign(bdate) : null) ||
      (overrideActualSign && overrideActualSign in ZODIAC_PROFILES ? overrideActualSign : null) ||
      (overrideActualSign === undefined ? submittedActualSign : null);
    const evalId = overrideId || `eval_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const raterUid = user?.uid || `anon_${evalId.slice(-6)}`;
    const resolvedName = (overrideName !== undefined ? overrideName : subjectName).trim();
    const record: EvaluationRecord = {
      id: evalId,
      subjectId: subjectId.trim() || 'SUBJ-QUIZ',
      subjectName: resolvedName || subjectId.trim() || 'Guest',
      birthDate: bdate || '',
      calculatedSign: realSign || stats.guessedSign,
      guessedSign: stats.guessedSign,
      isGuessed: !realSign,
      raterId: raterUid,
      raterName: raterName.trim() || 'Self',
      raterEmail: user?.email || null,
      raterPhotoURL: user?.photoURL || null,
      authProvider: user?.provider || 'anonymous',
      relationship,
      answers: numericAnswersMap,
      stats: {
        matches: stats.matches,
        evaluated: stats.evaluated,
        observedPct: stats.observedPct,
        netAdjusted: stats.netAdjusted,
        pValue: stats.pValue,
        zodiacRank: stats.subjectRank,
        mostSimilarSign: stats.mostSimilar.sign,
        leastSimilarSign: stats.leastSimilar.sign,
      },
      createdAt: new Date().toISOString(),
    };

    try {
      await saveEvaluationToFirestore(record);
      return { evalId, savedToCloud: true };
    } catch {
      // Offline / guest fallback — still keep local state
      return { evalId, savedToCloud: false };
    }
  };

  // Answer handler (also keeps local scoreboard entry synced when editing after reveal)
  const handleSelectAnswer = (qId: number, val: AnswerValue) => {
    setAnswers((prev) => {
      const next = { ...prev, [qId]: val };
      if (isRevealed && actualSign && lastSavedEvalId) {
        const nextNumeric: Record<number, number | null> = {};
        QUESTIONS.forEach((q) => {
          const v = next[q.id];
          if (v === 1) nextNumeric[q.id] = 1;
          else if (v === 0) nextNumeric[q.id] = 0;
          else nextNumeric[q.id] = null;
        });
        const updatedStats = computeStatisticalAnalysis(actualSign, nextNumeric, effectiveProfiles);
        logAccuracyEntry(
          lastSavedEvalId,
          updatedStats,
          actualSign,
          subjectName.trim() || subjectId.trim() || 'Guest'
        );
      }
      return next;
    });
  };

  // Toggle question shuffle order (keeps already-answered choices intact)
  const handleToggleShuffle = () => {
    setIsShuffled((prev) => {
      const nextShuffled = !prev;
      const nextOrder = nextShuffled ? shuffleIds(buildDefaultOrder()) : buildDefaultOrder();
      setQuestionOrder(nextOrder);
      setCurrentIndex(0);
      addToast(
        nextShuffled
          ? 'Questions shuffled to reduce order bias.'
          : 'Restored standard question order.',
        'info'
      );
      return nextShuffled;
    });
  };

  // Big Reveal handler
  const handleRevealSign = async () => {
    const evalCount = currentStats.evaluated;
    if (evalCount === 0) {
      addToast('Pick option A or B on at least one question first.', 'error');
      return;
    }

    setIsRevealed(true);
    setHasStarted(true);
    setActiveNav('quiz');
    setIsSubmitSignModalOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    confetti({
      particleCount: 80,
      spread: 75,
      origin: { y: 0.45 },
      colors: ['#6366f1', '#a855f7', '#ec4899', '#34d399'],
    });

    setIsSaving(true);
    const { evalId } = await persistEvaluation(currentStats, birthDate);
    setLastSavedEvalId(evalId);
    setIsSaving(false);

    if (actualSign) {
      logAccuracyEntry(
        evalId,
        currentStats,
        actualSign,
        subjectName.trim() || subjectId.trim() || 'Guest'
      );
      addToast(
        currentStats.guessedSign === actualSign
          ? `Exact match! Guessed ${currentStats.guessedSign} and logged to scoreboard.`
          : `Guessed ${currentStats.guessedSign}; real sign is ${actualSign}.`,
        'success'
      );
    } else {
      addToast(`Your guessed sign is ${currentStats.guessedSign}.`, 'success');
    }
  };

  // Inline birthday verification on the Reveal screen
  const handleCheckBirthday = async (dateStr: string) => {
    const realSign = parseDateToSign(dateStr);
    if (!realSign) {
      addToast('Please pick a valid birthday.', 'error');
      return;
    }
    setBirthDate(dateStr);
    setSubmittedActualSign(realSign);
    const updatedStats = computeStatisticalAnalysis(realSign, numericAnswersMap, effectiveProfiles);
    const evalId = lastSavedEvalId || `eval_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setLastSavedEvalId(evalId);

    logAccuracyEntry(
      evalId,
      updatedStats,
      realSign,
      subjectName.trim() || subjectId.trim() || 'Guest'
    );

    if (updatedStats.guessedSign.toLowerCase() === realSign.toLowerCase()) {
      confetti({
        particleCount: 65,
        spread: 65,
        origin: { y: 0.55 },
        colors: ['#34d399', '#6366f1', '#a855f7'],
      });
      addToast(`Exact hit! Guessed ${updatedStats.guessedSign} — logged to scoreboard.`, 'success');
    } else {
      const rank = updatedStats.rankings.findIndex((r) => r.sign === realSign) + 1;
      addToast(`Real sign ${realSign} ranked #${rank} of 12 — logged to scoreboard.`, 'info');
    }

    setIsSaving(true);
    await persistEvaluation(updatedStats, dateStr, evalId, realSign);
    setIsSaving(false);
  };

  // Post-quiz popup submission (name + actual Zodiac sign -> Firebase)
  const handleSubmitActualSign = async ({
    name,
    actualSign: chosenSign,
    birthDate: chosenBirthDate,
  }: {
    name: string;
    actualSign: string;
    birthDate: string;
  }) => {
    const trimmedName = name.trim();
    const resolvedBirthDate =
      chosenBirthDate && parseDateToSign(chosenBirthDate) === chosenSign ? chosenBirthDate : '';

    setSubjectName(trimmedName);
    setBirthDate(resolvedBirthDate);
    setSubmittedActualSign(chosenSign);

    const updatedStats = computeStatisticalAnalysis(chosenSign, numericAnswersMap, effectiveProfiles);
    const evalId = lastSavedEvalId || `eval_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setLastSavedEvalId(evalId);

    logAccuracyEntry(evalId, updatedStats, chosenSign, trimmedName || subjectId.trim() || 'Guest');

    setIsSubmittingActualSign(true);
    setIsSaving(true);
    const { savedToCloud } = await persistEvaluation(
      updatedStats,
      resolvedBirthDate,
      evalId,
      chosenSign,
      trimmedName
    );
    setIsSaving(false);
    setIsSubmittingActualSign(false);
    setIsSubmitSignModalOpen(false);

    if (updatedStats.guessedSign.toLowerCase() === chosenSign.toLowerCase()) {
      confetti({
        particleCount: 70,
        spread: 70,
        origin: { y: 0.5 },
        colors: ['#34d399', '#6366f1', '#a855f7'],
      });
    }

    if (savedToCloud) {
      addToast(
        `Saved ${trimmedName} (${chosenSign}) to Firebase and updated the scoreboard.`,
        'success'
      );
    } else {
      addToast(
        `Logged ${trimmedName} (${chosenSign}) locally. Could not reach Firebase right now.`,
        'error'
      );
    }
  };

  // Fill a sample 100% profile (tucked inside Tools menu)
  const handleSampleFill = (specifiedSign?: string, overrideVector?: number[]) => {
    const signs = Object.keys(effectiveProfiles);
    const targetSign = specifiedSign || signs[Math.floor(Math.random() * signs.length)];
    const targetVector = overrideVector || effectiveProfiles[targetSign];
    const sampleAnswers: Record<number, AnswerValue> = {};
    QUESTIONS.forEach((q) => {
      sampleAnswers[q.id] = targetVector[q.archetypeKey] as 1 | 0;
    });
    setAnswers(sampleAnswers);
    setBirthDate('');
    setSubmittedActualSign(null);
    setIsSubmitSignModalOpen(false);
    setHasStarted(true);
    setCurrentIndex(QUESTIONS.length - 1);
    setIsRevealed(false);
    addToast(`Loaded ${targetSign} 100% profile — click "Reveal my sign" to verify.`, 'success');
  };

  // Custom sign profile editors
  const handleSaveCustomProfile = (sign: string, vector: number[]) => {
    setCustomProfiles((prev) => {
      const next = { ...prev, [sign]: [...vector] };
      saveCustomProfiles(next);
      return next;
    });
    addToast(`Saved custom ${sign} profile (${QUESTIONS.length} questions).`, 'success');
  };

  const handleResetCustomSign = (sign: string) => {
    setCustomProfiles((prev) => {
      const next = { ...prev };
      delete next[sign];
      saveCustomProfiles(next);
      return next;
    });
    addToast(`Reset ${sign} to default balanced profile.`, 'info');
  };

  const handleResetAllCustomProfiles = () => {
    setCustomProfiles({});
    saveCustomProfiles({});
    addToast('All 12 sign profiles restored to balanced defaults.', 'info');
  };

  // Reset quiz
  const handleResetQuiz = () => {
    setAnswers({});
    setCurrentIndex(0);
    setIsRevealed(false);
    setHasStarted(false);
    setBirthDate('');
    setSubmittedActualSign(null);
    setIsSubmitSignModalOpen(false);
    setLastSavedEvalId(null);
    setHasResumedSession(false);
    setQuestionOrder(isShuffled ? shuffleIds(buildDefaultOrder()) : buildDefaultOrder());
    clearQuizProgress();
    setActiveNav('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    addToast('Quiz reset.', 'info');
  };

  // CSV utilities (tucked inside Tools menu)
  const handleCopyCsv = () => {
    const row = generateCsvRow(
      subjectId,
      birthDate || '',
      effectiveSign,
      raterName,
      relationship,
      numericAnswersMap,
      currentStats.observedPct,
      currentStats.netAdjusted,
      user?.uid || 'ANON'
    );
    navigator.clipboard.writeText(row);
    addToast('CSV row copied to clipboard.', 'success');
  };

  const handleDownloadCsv = () => {
    const header = generateCsvHeader();
    const row = generateCsvRow(
      subjectId,
      birthDate || '',
      effectiveSign,
      raterName,
      relationship,
      numericAnswersMap,
      currentStats.observedPct,
      currentStats.netAdjusted,
      user?.uid || 'ANON'
    );
    const blob = new Blob([`${header}\n${row}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `zodiac_almanac_${subjectId || 'quiz'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    addToast('CSV file downloaded.', 'success');
  };

  const handleClearLocalScoreboard = () => {
    setLocalScoreboard([]);
    saveLocalAccuracyLog([]);
    addToast('Cleared local scoreboard history.', 'info');
  };

  // Navigation handler
  const handleNavigate = (section: 'quiz' | 'scoreboard' | 'stats') => {
    setActiveNav(section);
    if (section === 'quiz') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (section === 'scoreboard') {
      document.getElementById('scoreboard')?.scrollIntoView({ behavior: 'smooth' });
    } else if (section === 'stats') {
      setIsStatsExpanded(true);
      window.setTimeout(() => {
        document.getElementById('statistics')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased">
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      <Header
        activeSection={activeNav}
        onNavigate={handleNavigate}
        user={user}
        onLoginGoogle={handleLoginGoogle}
        onLoginFacebook={handleLoginFacebook}
        onLoginAnonymous={handleLoginAnonymous}
        onLogout={handleLogout}
        onOpenShareModal={() => setIsShareModalOpen(true)}
        onOpenConsensusModal={() => setIsConsensusModalOpen(true)}
        onOpenGoogleFormsModal={() => setIsGoogleFormsModalOpen(true)}
        onOpenProfilesEditor={() => setIsProfilesModalOpen(true)}
        customProfilesCount={customSignsSet.size}
        onCopyCsv={handleCopyCsv}
        onDownloadCsv={handleDownloadCsv}
        onResetQuiz={handleResetQuiz}
        onSampleFill={handleSampleFill}
        peerEvaluationsCount={subjectEvaluations.length}
        soundMode={soundMode}
        onCycleSoundMode={handleCycleSoundMode}
        topRankings={currentStats.rankings}
        answeredCount={currentStats.evaluated}
      />

      <main className="flex-1">
        {/* Primary Stage: Welcome / Step-by-Step Quiz OR Big Reveal */}
        {isRevealed ? (
          <RevealResultView
            stats={currentStats}
            answers={answers}
            effectiveProfiles={effectiveProfiles}
            totalQuestions={QUESTIONS.length}
            subjectName={subjectName}
            birthDate={birthDate}
            onCheckBirthday={handleCheckBirthday}
            onSelectAnswer={handleSelectAnswer}
            onRetake={handleResetQuiz}
            onReviewAnswers={() => {
              setIsRevealed(false);
              setHasStarted(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenShareModal={() => setIsShareModalOpen(true)}
            onScrollToScoreboard={() => handleNavigate('scoreboard')}
            onScrollToStats={() => handleNavigate('stats')}
            isSaving={isSaving}
          />
        ) : (
          <QuizStepper
            hasStarted={hasStarted}
            onStart={() => setHasStarted(true)}
            currentIndex={currentIndex}
            setCurrentIndex={setCurrentIndex}
            answers={answers}
            onSelectAnswer={handleSelectAnswer}
            answeredCount={currentStats.evaluated}
            guessedSign={guessedSign}
            rankings={currentStats.rankings}
            onReveal={handleRevealSign}
            subjectId={subjectId}
            setSubjectId={setSubjectId}
            subjectName={subjectName}
            setSubjectName={setSubjectName}
            birthDate={birthDate}
            setBirthDate={setBirthDate}
            raterName={raterName}
            setRaterName={setRaterName}
            relationship={relationship}
            setRelationship={setRelationship}
            recentSubjects={recentSubjects}
            onSelectRecentSubject={(s) => {
              setSubjectId(s.subjectId);
              setSubjectName(s.subjectName);
              setBirthDate(s.birthDate || '');
              addToast(`Loaded ${s.subjectName || s.subjectId}.`, 'info');
            }}
            onReset={handleResetQuiz}
            stats={currentStats}
            effectiveProfiles={effectiveProfiles}
            onCheckBirthday={handleCheckBirthday}
            orderedQuestions={orderedQuestions}
            isShuffled={isShuffled}
            onToggleShuffle={handleToggleShuffle}
            hasResumedSession={hasResumedSession}
          />
        )}

        {/* Guess vs Real Sign Accuracy Scoreboard */}
        <AccuracyScoreboard
          entries={scoreboardEntries}
          onClearLocal={handleClearLocalScoreboard}
        />

        {/* Optional Collapsible Statistical Breakdown */}
        <StatisticalAnalysisSection
          stats={currentStats}
          isExpanded={isStatsExpanded}
          onToggleExpand={() => setIsStatsExpanded((v) => !v)}
          answeredCount={currentStats.evaluated}
        />

        {/* Plain-Language Results Explanation */}
        <ResultsExplanationSection
          stats={currentStats}
          answers={answers}
          effectiveProfiles={effectiveProfiles}
          actualSignOverride={actualSign}
          subjectName={subjectName}
          onOpenSubmitModal={() => setIsSubmitSignModalOpen(true)}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="font-bold text-slate-200">Zodiac Sign Guesser</div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span>{QUESTIONS.length} balanced traits</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setIsConsensusModalOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Peer Matrix
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setIsShareModalOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Invite Friends
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        subjectId={subjectId}
        birthDate={birthDate}
        subjectName={subjectName}
        calculatedSign={isRevealed || currentStats.evaluated > 0 ? guessedSign : null}
        actualSign={actualSign}
        topPct={currentStats.rankings[0]?.pct || currentStats.observedPct}
        answeredCount={currentStats.evaluated}
        rankings={currentStats.rankings}
      />

      <PeerConsensusModal
        isOpen={isConsensusModalOpen}
        onClose={() => setIsConsensusModalOpen(false)}
        consensus={peerConsensus}
        subjectId={subjectId}
        currentStats={currentStats}
        onOpenShareModal={() => setIsShareModalOpen(true)}
      />

      <GoogleFormsModal
        isOpen={isGoogleFormsModalOpen}
        onClose={() => setIsGoogleFormsModalOpen(false)}
      />

      <SignProfilesEditorModal
        isOpen={isProfilesModalOpen}
        onClose={() => setIsProfilesModalOpen(false)}
        profiles={effectiveProfiles}
        customSigns={customSignsSet}
        onSaveProfile={handleSaveCustomProfile}
        onResetSign={handleResetCustomSign}
        onResetAll={handleResetAllCustomProfiles}
        onTestSignInQuiz={(sign, vec) => handleSampleFill(sign, vec)}
      />

      <SubmitActualSignModal
        isOpen={isSubmitSignModalOpen}
        onClose={() => setIsSubmitSignModalOpen(false)}
        guessedSign={guessedSign}
        initialName={subjectName}
        initialSign={actualSign}
        initialBirthDate={birthDate}
        isSubmitting={isSubmittingActualSign}
        onSubmit={handleSubmitActualSign}
      />
    </div>
  );
}
