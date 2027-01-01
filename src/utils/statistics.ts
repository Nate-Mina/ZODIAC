import { QUESTIONS, ZODIAC_META, ZODIAC_PROFILES } from '../data/zodiacData';
import {
  ElementShare,
  EvaluationRecord,
  PeerConsensus,
  QuestionAnswer,
  SignRanking,
  StatisticalResult,
} from '../types';

export function nCr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  if (r === 0 || r === n) return 1;
  if (r === 1) return n;
  let res = 1;
  for (let i = 1; i <= r; i++) {
    res = (res * (n - i + 1)) / i;
  }
  return res;
}

export function calculateBinomialPValue(k: number, n: number): number {
  if (n === 0) return 1.0;
  let probSum = 0;
  for (let i = k; i <= n; i++) {
    probSum += nCr(n, i) * Math.pow(0.5, n);
  }
  return Math.min(1.0, probSum);
}

const ELEMENT_COLORS: Record<'Fire' | 'Earth' | 'Air' | 'Water', string> = {
  Fire: '#fb7185',  // rose-400
  Earth: '#34d399', // emerald-400
  Air: '#38bdf8',   // sky-400
  Water: '#22d3ee', // cyan-400
};

/**
 * Calibrated softmax likelihood distribution across all 12 signs.
 * Always sums to 100%, feels appropriately uncertain on Q1–Q3, and sharpens
 * decisively toward the leader as more questions are answered.
 */
function applyLikelihoodScores(rankings: SignRanking[]): SignRanking[] {
  if (rankings.length === 0) return rankings;
  const maxEval = rankings[0].evaluated;
  if (maxEval === 0) {
    const uniform = 100 / rankings.length;
    return rankings.map((r) => ({ ...r, likelihoodPct: uniform }));
  }

  const maxMatches = Math.max(...rankings.map((r) => r.matches));
  // Smoothly scale sharpness with coverage so early answers stay humble and full 36-trait results separate clearly.
  const coverageFactor = Math.min(1, Math.max(0.6, maxEval / QUESTIONS.length));
  const beta = 0.45 + 0.2 * coverageFactor;
  const weights = rankings.map((r) => Math.exp(beta * (r.matches - maxMatches)));
  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;

  return rankings.map((r, i) => ({
    ...r,
    likelihoodPct: (weights[i] / totalWeight) * 100,
  }));
}

export function computeElementBreakdown(rankings: SignRanking[]): ElementShare[] {
  const elements: Array<'Fire' | 'Earth' | 'Air' | 'Water'> = ['Fire', 'Earth', 'Air', 'Water'];
  return elements.map((el) => {
    const matching = rankings.filter((r) => ZODIAC_META[r.sign]?.element === el);
    const pct = matching.reduce((sum, r) => sum + r.likelihoodPct, 0);
    const avgMatchPct =
      matching.length > 0
        ? matching.reduce((sum, r) => sum + r.pct, 0) / matching.length
        : 0;
    return {
      element: el,
      pct,
      avgMatchPct,
      signs: matching.map((r) => r.sign),
      colorHex: ELEMENT_COLORS[el],
    };
  });
}

export function computeSignRankings(
  userAnswers: QuestionAnswer[],
  profiles: Record<string, number[]> = ZODIAC_PROFILES
): SignRanking[] {
  const results: SignRanking[] = [];
  const signs = Object.keys(profiles);

  signs.forEach((signName) => {
    const vector = profiles[signName] || ZODIAC_PROFILES[signName];
    let matches = 0;
    let evalCount = 0;
    let signatureMatches = 0;

    QUESTIONS.forEach((q) => {
      const ans = userAnswers.find((a) => a.questionId === q.id);
      if (ans && ans.userVal !== null) {
        evalCount++;
        if (ans.userVal === vector[q.archetypeKey]) {
          matches++;
          if (q.targetSign === signName) {
            signatureMatches++;
          }
        }
      }
    });

    const pct = evalCount > 0 ? (matches / evalCount) * 100 : 0;
    results.push({
      sign: signName,
      matches,
      evaluated: evalCount,
      pct,
      likelihoodPct: 0,
      signatureMatches,
    });
  });

  const withLikelihood = applyLikelihoodScores(results);
  withLikelihood.sort((a, b) => {
    if (b.matches !== a.matches) return b.matches - a.matches;
    if (b.pct !== a.pct) return b.pct - a.pct;
    // Objective non-alphabetical tie-breaker: signature-trait matches (does not add weight to total score).
    if ((b.signatureMatches || 0) !== (a.signatureMatches || 0)) {
      return (b.signatureMatches || 0) - (a.signatureMatches || 0);
    }
    return a.sign.localeCompare(b.sign);
  });
  return withLikelihood;
}

export function guessZodiacSign(
  answersMap: Record<number, number | null>,
  profiles: Record<string, number[]> = ZODIAC_PROFILES
): {
  guessedSign: string;
  topPct: number;
  topLikelihoodPct: number;
  evaluated: number;
  rankings: SignRanking[];
} {
  const dummyAnswers: QuestionAnswer[] = [];
  let evaluated = 0;
  QUESTIONS.forEach((q) => {
    const userVal = answersMap[q.id];
    if (userVal === 1 || userVal === 0) {
      evaluated++;
      dummyAnswers.push({
        questionId: q.id,
        userVal,
        expectedVal: 0,
        isMatch: null,
      });
    } else {
      dummyAnswers.push({
        questionId: q.id,
        userVal: null,
        expectedVal: 0,
        isMatch: null,
      });
    }
  });

  const rankings = computeSignRankings(dummyAnswers, profiles);
  return {
    guessedSign: rankings[0]?.sign || 'Aries',
    topPct: rankings[0]?.pct || 0,
    topLikelihoodPct: rankings[0]?.likelihoodPct || 0,
    evaluated,
    rankings,
  };
}

export function computeStatisticalAnalysis(
  calculatedSignOrNull: string | null,
  answersMap: Record<number, number | null>,
  profiles: Record<string, number[]> = ZODIAC_PROFILES
): StatisticalResult {
  const { guessedSign } = guessZodiacSign(answersMap, profiles);
  const isGuessedMode = !calculatedSignOrNull;
  const primarySign = calculatedSignOrNull || guessedSign;
  const signVector = profiles[primarySign] || ZODIAC_PROFILES[primarySign] || ZODIAC_PROFILES['Aries'];
  let matches = 0;
  let evaluated = 0;
  const userAnswers: QuestionAnswer[] = [];

  QUESTIONS.forEach((q) => {
    const userVal = answersMap[q.id];
    const expectedVal = signVector[q.archetypeKey] as 1 | 0;

    if (userVal === 1 || userVal === 0) {
      evaluated++;
      const isMatch = userVal === expectedVal;
      if (isMatch) matches++;
      userAnswers.push({
        questionId: q.id,
        userVal,
        expectedVal,
        isMatch,
      });
    } else {
      userAnswers.push({
        questionId: q.id,
        userVal: null,
        expectedVal,
        isMatch: null,
      });
    }
  });

  const observedPct = evaluated > 0 ? (matches / evaluated) * 100 : 0;
  const netAdjusted = evaluated > 0 ? ((observedPct - 50) / 50) * 100 : 0;
  const pValue = calculateBinomialPValue(matches, evaluated);
  const rankings = computeSignRankings(userAnswers, profiles);
  const elementBreakdown = computeElementBreakdown(rankings);

  const subjectRankIdx = rankings.findIndex((r) => r.sign === primarySign);
  const subjectRank = subjectRankIdx !== -1 ? subjectRankIdx + 1 : 12;

  const first = rankings[0];
  const second = rankings[1];
  const traitLead = first && second ? first.matches - second.matches : 0;
  const confidenceMarginPct =
    first && second ? Math.max(0, first.likelihoodPct - second.likelihoodPct) : 0;
  const isTie = Boolean(evaluated > 0 && first && second && first.matches === second.matches);

  let confidenceLevel: 'high' | 'moderate' | 'low' | 'tied' = 'low';
  if (isTie) {
    confidenceLevel = 'tied';
  } else if (evaluated >= 18 && traitLead >= 3) {
    confidenceLevel = 'high';
  } else if (evaluated >= 10 && traitLead >= 2) {
    confidenceLevel = 'moderate';
  }

  return {
    sign: primarySign,
    guessedSign,
    isGuessedMode,
    actualSign: calculatedSignOrNull,
    matches,
    evaluated,
    observedPct,
    netAdjusted,
    pValue,
    userAnswers,
    rankings,
    elementBreakdown,
    mostSimilar: first || { sign: primarySign, matches: 0, evaluated: 0, pct: 0, likelihoodPct: 0 },
    leastSimilar: rankings[rankings.length - 1] || { sign: primarySign, matches: 0, evaluated: 0, pct: 0, likelihoodPct: 0 },
    subjectRank,
    traitLead,
    confidenceMarginPct,
    isTie,
    confidenceLevel,
  };
}

export function computePeerConsensus(
  subjectId: string,
  subjectName: string,
  birthDate: string,
  calculatedSign: string,
  evaluations: EvaluationRecord[],
  profiles: Record<string, number[]> = ZODIAC_PROFILES
): PeerConsensus {
  const totalRaters = evaluations.length;
  const signVector = profiles[calculatedSign] || ZODIAC_PROFILES[calculatedSign] || ZODIAC_PROFILES['Aries'];

  const consensusVector: PeerConsensus['consensusVector'] = {};
  let consensusMatches = 0;
  let consensusEvaluated = 0;
  let totalPairwiseAgreements = 0;
  let totalPairwiseComparisons = 0;

  QUESTIONS.forEach((q) => {
    let votesA = 0;
    let votesB = 0;
    let votesNeutral = 0;

    evaluations.forEach((ev) => {
      const val = ev.answers?.[q.id];
      if (val === 1) votesA++;
      else if (val === 0) votesB++;
      else votesNeutral++;
    });

    const totalBinaryVotes = votesA + votesB;
    let consensusVal: 1 | 0 | null = null;
    if (votesA > votesB) consensusVal = 1;
    else if (votesB > votesA) consensusVal = 0;

    const agreementPct =
      totalBinaryVotes > 0 ? (Math.max(votesA, votesB) / totalBinaryVotes) * 100 : 0;

    const expectedVal = signVector[q.archetypeKey] as 1 | 0;
    const matchesExpected = consensusVal !== null ? consensusVal === expectedVal : null;

    if (totalBinaryVotes >= 2) {
      totalPairwiseComparisons += (totalBinaryVotes * (totalBinaryVotes - 1)) / 2;
      totalPairwiseAgreements +=
        (votesA * (votesA - 1)) / 2 + (votesB * (votesB - 1)) / 2;
    }

    consensusVector[q.id] = {
      consensusVal,
      votesA,
      votesB,
      votesNeutral,
      agreementPct,
      matchesExpected,
    };
  });

  const mockUserAnswers: QuestionAnswer[] = [];
  QUESTIONS.forEach((q) => {
    const item = consensusVector[q.id];
    const expectedVal = signVector[q.archetypeKey] as 1 | 0;
    if (item.consensusVal !== null) {
      consensusEvaluated++;
      if (item.matchesExpected) consensusMatches++;
      mockUserAnswers.push({
        questionId: q.id,
        userVal: item.consensusVal,
        expectedVal,
        isMatch: item.matchesExpected,
      });
    } else {
      mockUserAnswers.push({
        questionId: q.id,
        userVal: null,
        expectedVal,
        isMatch: null,
      });
    }
  });

  const consensusObservedPct = consensusEvaluated > 0 ? (consensusMatches / consensusEvaluated) * 100 : 0;
  const consensusNetAdjusted = consensusEvaluated > 0 ? ((consensusObservedPct - 50) / 50) * 100 : 0;
  const interRaterReliabilityPct =
    totalPairwiseComparisons > 0
      ? (totalPairwiseAgreements / totalPairwiseComparisons) * 100
      : 100;

  const allSignRankings = computeSignRankings(mockUserAnswers, profiles);

  const ratersList = evaluations.map((ev) => ({
    raterId: ev.raterId,
    raterName: ev.raterName,
    relationship: ev.relationship,
    authProvider: ev.authProvider,
    observedPct: ev.stats?.observedPct || 0,
    netAdjusted: ev.stats?.netAdjusted || 0,
    createdAt: ev.createdAt,
  }));

  return {
    subjectId,
    subjectName,
    birthDate,
    calculatedSign,
    totalRaters,
    ratersList,
    consensusVector,
    consensusMatches,
    consensusEvaluated,
    consensusObservedPct,
    consensusNetAdjusted,
    interRaterReliabilityPct,
    allSignRankings,
  };
}

export function generateCsvRow(
  subjectId: string,
  birthDate: string,
  sign: string,
  raterName: string,
  relationship: string,
  answers: Record<number, number | null>,
  observedPct: number,
  netAdjusted: number,
  raterId?: string
): string {
  const answerCols = QUESTIONS.map((q) => {
    const ans = answers[q.id];
    return ans !== undefined && ans !== null ? ans : 'NA';
  }).join(',');

  return `"${subjectId}","${birthDate}","${sign}","${raterName}","${relationship}","${raterId || 'ANON'}",${answerCols},"${observedPct.toFixed(1)}%","${netAdjusted >= 0 ? '+' : ''}${netAdjusted.toFixed(1)}%"`;
}

export function generateCsvHeader(): string {
  const questionHeaders = QUESTIONS.map((q) => `"Q${q.id}_${q.title.replace(/"/g, '""')}"`).join(',');
  return `"SubjectID","BirthDate","ZodiacSign","RaterName","Relationship","RaterID",${questionHeaders},"ObservedMatchPct","NetAdjustedSignalPct"`;
}
