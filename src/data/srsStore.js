// Spaced Repetition System (SRS) store for Flashcards
// Ratings: 'again' (now), 'hard' (1 day), 'good' (3 days), 'easy' (7 days)

const DAY_MS = 24 * 60 * 60 * 1000;

export const SRS_INTERVALS = {
  again: 0,
  hard: 1,
  good: 3,
  easy: 7,
};

export function getSrsStorageKey(user) {
  const uid = user?.id ? String(user.id) : 'guest';
  return `hsk1_srs_v1_${uid}`;
}

export function loadSrsMap(user) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw = window.localStorage.getItem(getSrsStorageKey(user));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSrsMap(map, user) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(getSrsStorageKey(user), JSON.stringify(map || {}));
    }
  } catch {
    // ignore quota errors
  }
  return map;
}

export function rateWordSrs(prevMap, wordId, rating) {
  const now = Date.now();
  const prev = prevMap[wordId] || { reps: 0, lapses: 0, intervalDays: 0 };
  const days = SRS_INTERVALS[rating] ?? 3;
  const dueAt = rating === 'again' ? now : now + days * DAY_MS;

  return {
    ...prevMap,
    [wordId]: {
      rating,
      intervalDays: days,
      dueAt,
      reps: rating === 'again' ? prev.reps : (prev.reps || 0) + 1,
      lapses: rating === 'again' ? (prev.lapses || 0) + 1 : prev.lapses || 0,
      updatedAt: now,
    },
  };
}

export function recordWordMistake(prevMap, wordId) {
  const now = Date.now();
  const prev = prevMap[wordId] || { reps: 0, lapses: 0, intervalDays: 0 };
  return {
    ...prevMap,
    [wordId]: {
      ...prev,
      rating: 'again',
      intervalDays: 0,
      dueAt: now,
      lapses: (prev.lapses || 0) + 1,
      updatedAt: now,
    },
  };
}

export function getMistakeWords(words = [], srsMap = {}) {
  return words
    .filter((w) => (srsMap[w.id]?.lapses || 0) > 0)
    .sort((a, b) => (srsMap[b.id]?.lapses || 0) - (srsMap[a.id]?.lapses || 0));
}

export function getDueWords(words = [], srsMap = {}, now = Date.now()) {
  const due = [];
  for (const w of words) {
    const rec = srsMap[w.id];
    if (rec && rec.dueAt <= now) {
      due.push(w);
    }
  }
  // Sort most overdue / "again" cards first
  due.sort((a, b) => (srsMap[a.id]?.dueAt || 0) - (srsMap[b.id]?.dueAt || 0));
  return due;
}

export function getSrsStats(words = [], srsMap = {}, now = Date.now()) {
  let dueCount = 0;
  let masteredCount = 0;
  let learningCount = 0;
  for (const w of words) {
    const rec = srsMap[w.id];
    if (!rec) continue;
    if (rec.dueAt <= now) dueCount += 1;
    if (rec.intervalDays >= 3) masteredCount += 1;
    else learningCount += 1;
  }
  return {
    dueCount,
    masteredCount,
    learningCount,
    reviewedCount: masteredCount + learningCount,
  };
}
