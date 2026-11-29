// Safe localStorage persistence and score calculation utility for ECHOES

const STORAGE_KEYS = {
  ACTIVE_CASE: 'echoes_active_case_v1',
  HISTORY: 'echoes_history_v1',
  ACHIEVEMENTS: 'echoes_achievements_v1',
  SETTINGS: 'echoes_settings_v1',
};

// Safe JSON parser with fallback
const safeParse = (str, fallback) => {
  if (!str) return fallback;
  try {
    return JSON.parse(str);
  } catch (err) {
    console.warn('ECHOES Storage parse error:', err);
    return fallback;
  }
};

/* ─── Active Investigation State ─── */
export const loadActiveCase = () => {
  if (typeof window === 'undefined') return null;
  return safeParse(localStorage.getItem(STORAGE_KEYS.ACTIVE_CASE), null);
};

export const saveActiveCase = (state) => {
  if (typeof window === 'undefined') return;
  try {
    if (!state) {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_CASE);
    } else {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_CASE, JSON.stringify(state));
    }
  } catch (err) {
    console.warn('Failed to save active ECHOES case:', err);
  }
};

export const clearActiveCase = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEYS.ACTIVE_CASE);
};

/* ─── Completed Records / Case History ─── */
export const loadRecords = () => {
  if (typeof window === 'undefined') return [];
  return safeParse(localStorage.getItem(STORAGE_KEYS.HISTORY), []);
};

export const saveRecord = (record) => {
  if (typeof window === 'undefined') return [];
  const existing = loadRecords();
  // Check if case was already completed previously with higher score
  const idx = existing.findIndex((r) => r.mysteryId === record.mysteryId);
  let updated;
  if (idx >= 0) {
    if (record.finalScore > existing[idx].finalScore) {
      existing[idx] = { ...existing[idx], ...record, date: new Date().toISOString() };
    }
    updated = [...existing];
  } else {
    updated = [{ ...record, date: new Date().toISOString() }, ...existing];
  }
  try {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
  } catch (err) {
    console.warn('Failed to save ECHOES record:', err);
  }
  return updated;
};

/* ─── Achievements ─── */
export const loadAchievements = () => {
  if (typeof window === 'undefined') return [];
  return safeParse(localStorage.getItem(STORAGE_KEYS.ACHIEVEMENTS), []);
};

export const unlockAchievement = (achievementId) => {
  if (typeof window === 'undefined') return [];
  const existing = loadAchievements();
  if (!existing.includes(achievementId)) {
    const next = [...existing, achievementId];
    try {
      localStorage.setItem(STORAGE_KEYS.ACHIEVEMENTS, JSON.stringify(next));
    } catch (err) {
      console.warn('Failed to unlock achievement:', err);
    }
    return next;
  }
  return existing;
};

/* ─── Settings ─── */
export const DEFAULT_SETTINGS = {
  soundEnabled: true,
  soundVolume: 0.8,
  reducedMotion: false,
  preferredDifficulty: 'Medium', // Easy | Medium | Hard
};

export const loadSettings = () => {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  const saved = safeParse(localStorage.getItem(STORAGE_KEYS.SETTINGS), null);
  return saved ? { ...DEFAULT_SETTINGS, ...saved } : DEFAULT_SETTINGS;
};

export const saveSettings = (newSettings) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(newSettings));
  } catch (err) {
    console.warn('Failed to save ECHOES settings:', err);
  }
};

/* ─── Trust in Memory & Scoring Formula ─── */
/**
 * Calculates deterministic performance, Trust Score %, and grade letter
 */
export const evaluatePerformance = ({
  evidenceCount,
  examinedCount,
  connectionsMade,
  totalConnections,
  timelineCorrect,
  contradictionsFound,
  totalContradictions,
  deductionCorrectCount,
  totalDeductions,
  hintsUsedCount,
  secondsElapsed,
  difficultyMultiplier = 1.0,
}) => {
  // 1. Evidence Thoroughness (up to 200 pts)
  const evidenceRatio = evidenceCount > 0 ? examinedCount / evidenceCount : 1;
  const evidenceScore = Math.round(evidenceRatio * 200);

  // 2. Deduction Links & Clue Connections (up to 250 pts)
  const connectionRatio = totalConnections > 0 ? connectionsMade / totalConnections : 1;
  const connectionScore = Math.round(connectionRatio * 250);

  // 3. Timeline Accuracy (up to 200 pts)
  const timelineScore = timelineCorrect ? 200 : 50;

  // 4. Contradiction Detection (up to 150 pts)
  const contraRatio = totalContradictions > 0 ? contradictionsFound / totalContradictions : 1;
  const contraScore = Math.round(contraRatio * 150);

  // 5. Final Deduction Accuracy (up to 300 pts)
  const deductionRatio = totalDeductions > 0 ? deductionCorrectCount / totalDeductions : 0;
  const deductionScore = Math.round(deductionRatio * 300);

  // Penalty: Hints (minus 35 pts per hint)
  const hintPenalty = hintsUsedCount * 35;

  // Time bonus (faster than 8 minutes gets bonus up to 100 pts)
  let timeBonus = 0;
  if (secondsElapsed < 480) {
    timeBonus = Math.max(0, Math.round((480 - secondsElapsed) * 0.2));
  }

  // Base raw score (max around 1100)
  const rawScore = Math.max(
    100,
    evidenceScore + connectionScore + timelineScore + contraScore + deductionScore + timeBonus - hintPenalty
  );

  // Multiply by difficulty
  const finalScore = Math.round(rawScore * difficultyMultiplier);

  // Trust in Memory (Percentage 0 - 100%)
  // Weighted: 40% final deduction, 25% connections, 20% timeline, 15% contradictions
  let trustPercent = Math.round(
    deductionRatio * 40 +
    connectionRatio * 25 +
    (timelineCorrect ? 20 : 0) +
    contraRatio * 15 -
    hintsUsedCount * 5
  );
  trustPercent = Math.min(100, Math.max(10, trustPercent));

  // Letter Grade
  let grade = 'C';
  if (trustPercent >= 92 && finalScore >= 900) grade = 'S';
  else if (trustPercent >= 80) grade = 'A';
  else if (trustPercent >= 65) grade = 'B';
  else grade = 'C';

  return {
    finalScore,
    trustPercent,
    grade,
    breakdown: {
      evidenceScore,
      connectionScore,
      timelineScore,
      contraScore,
      deductionScore,
      timeBonus,
      hintPenalty,
    },
  };
};
