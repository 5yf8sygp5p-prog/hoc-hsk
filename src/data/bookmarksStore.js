const BASE_KEY = 'hsk1_ppg_bookmarks_v1';

export function getBookmarkStorageKey(user) {
  if (user && user.id) return `${BASE_KEY}_${user.id}`;
  return BASE_KEY;
}

export function loadBookmarks(user = null) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { wordIds: [], sentences: [] };
    }
    const raw = window.localStorage.getItem(getBookmarkStorageKey(user));
    if (!raw) return { wordIds: [], sentences: [] };
    const parsed = JSON.parse(raw);
    return {
      wordIds: Array.isArray(parsed.wordIds) ? parsed.wordIds : [],
      sentences: Array.isArray(parsed.sentences) ? parsed.sentences : [],
    };
  } catch {
    return { wordIds: [], sentences: [] };
  }
}

export function saveBookmarks(bookmarks, user = null) {
  const safe = {
    wordIds: Array.isArray(bookmarks?.wordIds) ? Array.from(new Set(bookmarks.wordIds)) : [],
    sentences: Array.isArray(bookmarks?.sentences) ? bookmarks.sentences : [],
  };
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(getBookmarkStorageKey(user), JSON.stringify(safe));
    }
  } catch {
    // Ignore storage errors
  }
  return safe;
}

export function toggleWordBookmark(bookmarks, wordId, user = null) {
  const exists = bookmarks.wordIds.includes(wordId);
  const nextWordIds = exists
    ? bookmarks.wordIds.filter((id) => id !== wordId)
    : [wordId, ...bookmarks.wordIds];
  return saveBookmarks({ ...bookmarks, wordIds: nextWordIds }, user);
}

export function toggleSentenceBookmark(bookmarks, sentence, user = null) {
  const exists = bookmarks.sentences.some((s) => s.hanzi === sentence.hanzi);
  const nextSentences = exists
    ? bookmarks.sentences.filter((s) => s.hanzi !== sentence.hanzi)
    : [
        {
          id: sentence.id || `sent_${Date.now()}`,
          hanzi: sentence.hanzi,
          pinyin: sentence.pinyin || '',
          meaning: sentence.meaning || sentence.vi || '',
          meaning_en: sentence.meaning_en || sentence.en || '',
          source: sentence.source || 'Ghi chú',
        },
        ...bookmarks.sentences,
      ];
  return saveBookmarks({ ...bookmarks, sentences: nextSentences }, user);
}
