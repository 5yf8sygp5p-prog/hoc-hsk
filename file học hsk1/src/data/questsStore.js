// Daily Quests & XP / Level persistence (resets daily by local date)

export const DAILY_QUEST_DEFS = [
  {
    id: 'srs',
    target: 5,
    xp: 20,
    titleVi: 'Ôn 5 thẻ Flashcard SRS',
    titleEn: 'Review 5 SRS Flashcards',
    actionTab: 'study',
    actionSubMode: 'flashcard',
  },
  {
    id: 'practice',
    target: 1,
    xp: 30,
    titleVi: 'Hoàn thành 1 bài Dictation / Trắc nghiệm',
    titleEn: 'Finish 1 Dictation or Quiz session',
    actionTab: 'study',
    actionSubMode: 'dictation',
  },
  {
    id: 'battleWin',
    target: 1,
    xp: 40,
    titleVi: 'Chiến thắng 1 trận Đấu trí 3D',
    titleEn: 'Win 1 3D Arena Battle',
    actionTab: 'battle',
    actionSubMode: null,
  },
];

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getQuestsStorageKey(user) {
  const uid = user?.id ? String(user.id) : 'guest';
  return `hsk1_quests_v1_${uid}`;
}

export function createFreshQuestState(existingXp = 0) {
  return {
    xp: Number.isFinite(existingXp) ? existingXp : 0,
    dateKey: getTodayKey(),
    counts: { srs: 0, practice: 0, battleWin: 0 },
    completedIds: [],
  };
}

export function loadQuestState(user) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createFreshQuestState(0);
    }
    const raw = window.localStorage.getItem(getQuestsStorageKey(user));
    if (!raw) return createFreshQuestState(0);
    const parsed = JSON.parse(raw);
    const today = getTodayKey();
    if (parsed.dateKey !== today) {
      return createFreshQuestState(parsed.xp || 0);
    }
    return {
      xp: Number(parsed.xp) || 0,
      dateKey: today,
      counts: {
        srs: Number(parsed.counts?.srs) || 0,
        practice: Number(parsed.counts?.practice) || 0,
        battleWin: Number(parsed.counts?.battleWin) || 0,
      },
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
    };
  } catch {
    return createFreshQuestState(0);
  }
}

export function saveQuestState(state, user) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(getQuestsStorageKey(user), JSON.stringify(state));
    }
  } catch {
    // ignore
  }
  return state;
}

export function recordQuestEvent(prevState, questId, amount = 1, bonusXp = 0) {
  const today = getTodayKey();
  const base =
    prevState?.dateKey === today ? prevState : createFreshQuestState(prevState?.xp || 0);

  const def = DAILY_QUEST_DEFS.find((q) => q.id === questId);
  const prevCount = base.counts[questId] || 0;
  const nextCount = prevCount + amount;
  const alreadyDone = base.completedIds.includes(questId);

  let completedQuest = null;
  let xpGained = bonusXp;
  const nextCompleted = [...base.completedIds];

  if (def && !alreadyDone && nextCount >= def.target) {
    completedQuest = def;
    xpGained += def.xp;
    nextCompleted.push(questId);
  }

  const nextState = {
    ...base,
    xp: base.xp + xpGained,
    counts: {
      ...base.counts,
      [questId]: nextCount,
    },
    completedIds: nextCompleted,
  };

  return { nextState, completedQuest, xpGained };
}

export function getLevelInfo(xp = 0) {
  const safeXp = Math.max(0, Number(xp) || 0);
  const perLevel = 100;
  const level = Math.min(20, Math.floor(safeXp / perLevel) + 1);
  const currentLevelXp = safeXp % perLevel;
  const pct = level >= 20 ? 100 : Math.round((currentLevelXp / perLevel) * 100);
  return { level, currentLevelXp, nextLevelXp: perLevel, pct, totalXp: safeXp };
}
