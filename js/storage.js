/**
 * storage.js
 * LocalStorage-backed study history, bookmarks, wrong-question tracking, mock exam history, and theme settings.
 */

const STORAGE_KEY = 'aptitude_lab_jp_v1';

const DEFAULT_STATE = {
  theme: 'light', // 'light' | 'dark'
  answers: {}, // { [questionId]: { attempts, correctCount, lastCorrect, lastTimeSec, updatedAt } }
  bookmarks: [], // string[]
  drillStats: {}, // { [generatorId]: { total, correct, totalSec, bestStreak, currentStreak } }
  mockHistory: [], // Array<{ id, testId, label, score, total, pct, elapsedSec, date }>
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      answers: parsed.answers || {},
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      drillStats: parsed.drillStats || {},
      mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function recordQuestionAttempt(state, questionId, isCorrect, elapsedSec) {
  const prev = state.answers[questionId] || {
    attempts: 0,
    correctCount: 0,
    lastCorrect: false,
    lastTimeSec: 0,
  };
  state.answers[questionId] = {
    attempts: prev.attempts + 1,
    correctCount: prev.correctCount + (isCorrect ? 1 : 0),
    lastCorrect: isCorrect,
    lastTimeSec: Math.max(1, Math.round(elapsedSec)),
    updatedAt: Date.now(),
  };
  saveState(state);
}

export function toggleBookmark(state, questionId) {
  const idx = state.bookmarks.indexOf(questionId);
  if (idx >= 0) {
    state.bookmarks.splice(idx, 1);
    saveState(state);
    return false;
  } else {
    state.bookmarks.push(questionId);
    saveState(state);
    return true;
  }
}

export function recordDrillResult(state, generatorId, isCorrect, elapsedSec) {
  const prev = state.drillStats[generatorId] || {
    total: 0,
    correct: 0,
    totalSec: 0,
    bestStreak: 0,
    currentStreak: 0,
  };
  const nextStreak = isCorrect ? prev.currentStreak + 1 : 0;
  state.drillStats[generatorId] = {
    total: prev.total + 1,
    correct: prev.correct + (isCorrect ? 1 : 0),
    totalSec: prev.totalSec + Math.max(1, Math.round(elapsedSec)),
    currentStreak: nextStreak,
    bestStreak: Math.max(prev.bestStreak, nextStreak),
  };
  saveState(state);
}

export function recordMockResult(state, result) {
  state.mockHistory.unshift({
    ...result,
    id: `mock-${Date.now()}`,
    date: new Date().toISOString(),
  });
  if (state.mockHistory.length > 30) {
    state.mockHistory.length = 30;
  }
  saveState(state);
}

export function resetAllProgress(state) {
  const theme = state.theme;
  const fresh = structuredClone(DEFAULT_STATE);
  fresh.theme = theme;
  saveState(fresh);
  return fresh;
}
