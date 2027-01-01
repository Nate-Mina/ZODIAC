export interface TraitQuestion {
  id: number;
  title: string;
  optionA: string;
  optionB: string;
  archetypeKey: number;
  targetSign?: string;
  traitType?: 'Action' | 'Mindset' | 'Social';
}

export type AnswerValue = 1 | 0 | 'not_sure' | null;

export interface QuestionAnswer {
  questionId: number;
  userVal: 1 | 0 | null; // 1 = optionA, 0 = optionB, null = not_sure
  expectedVal: 1 | 0;
  isMatch: boolean | null;
}

export interface SignRanking {
  sign: string;
  matches: number;
  evaluated: number;
  pct: number;
  likelihoodPct: number;
  signatureMatches?: number;
}

export interface ElementShare {
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  pct: number;
  avgMatchPct: number;
  signs: string[];
  colorHex: string;
}

export interface StatisticalResult {
  sign: string;
  guessedSign: string;
  isGuessedMode: boolean;
  actualSign: string | null;
  matches: number;
  evaluated: number;
  observedPct: number;
  netAdjusted: number;
  pValue: number;
  userAnswers: QuestionAnswer[];
  rankings: SignRanking[];
  elementBreakdown: ElementShare[];
  mostSimilar: SignRanking;
  leastSimilar: SignRanking;
  subjectRank: number; // 1-12
  traitLead: number;
  confidenceMarginPct: number;
  isTie: boolean;
  confidenceLevel: 'high' | 'moderate' | 'low' | 'tied';
}

export interface EvaluationRecord {
  id?: string;
  subjectId: string;
  subjectName: string;
  birthDate?: string;
  calculatedSign: string;
  guessedSign?: string;
  isGuessed?: boolean;
  raterId: string;
  raterName: string;
  raterEmail?: string | null;
  raterPhotoURL?: string | null;
  authProvider: 'google' | 'facebook' | 'anonymous' | 'custom';
  relationship: string;
  answers: Record<number, number | null>; // questionId -> 1, 0, or null
  stats: {
    matches: number;
    evaluated: number;
    observedPct: number;
    netAdjusted: number;
    pValue: number;
    zodiacRank: number;
    mostSimilarSign: string;
    leastSimilarSign: string;
  };
  createdAt: string;
}

export interface SubjectSummary {
  subjectId: string;
  subjectName: string;
  birthDate?: string;
  calculatedSign: string;
  guessedSign?: string;
  isGuessed?: boolean;
  evaluationsCount: number;
  lastEvaluatedAt: string;
  avgObservedPct: number;
  avgNetAdjusted: number;
}

export interface PeerConsensus {
  subjectId: string;
  subjectName: string;
  birthDate?: string;
  calculatedSign: string;
  guessedSign?: string;
  isGuessed?: boolean;
  totalRaters: number;
  ratersList: Array<{
    raterId: string;
    raterName: string;
    relationship: string;
    authProvider: string;
    observedPct: number;
    netAdjusted: number;
    createdAt: string;
  }>;
  consensusVector: Record<number, {
    consensusVal: 1 | 0 | null;
    votesA: number;
    votesB: number;
    votesNeutral: number;
    agreementPct: number;
    matchesExpected: boolean | null;
  }>;
  consensusMatches: number;
  consensusEvaluated: number;
  consensusObservedPct: number;
  consensusNetAdjusted: number;
  interRaterReliabilityPct: number;
  allSignRankings: SignRanking[];
}

export interface AuthUserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  provider: 'google' | 'facebook' | 'anonymous';
}

export interface AccuracyEntry {
  id: string;
  subjectLabel: string;
  guessedSign: string;
  actualSign: string;
  actualRank: number; // 1–12
  topPct: number;
  isExactHit: boolean;
  isTopThree: boolean;
  createdAt: string;
  source: 'local' | 'cloud';
}

