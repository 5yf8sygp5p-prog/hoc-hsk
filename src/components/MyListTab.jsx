import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Layers,
  MessageSquareQuote,
  Plus,
  Star,
  Swords,
  Trash2,
  Volume2,
} from 'lucide-react';
import { speakChinese } from '../utils/speech';
import { tr } from '../data/i18n';
import { getDueWords, getMistakeWords } from '../data/srsStore';

export default function MyListTab({
  words = [],
  bookmarks = { wordIds: [], sentences: [] },
  srsMap = {},
  lang = 'vi',
  onToggleWordBookmark,
  onToggleSentenceBookmark,
  onBattleSavedWords,
  onOpenSrsFlashcards,
}) {
  const [vaultFilter, setVaultFilter] = useState('saved'); // 'saved' | 'mistakes' | 'srs'
  const [customHanzi, setCustomHanzi] = useState('');
  const [customPinyin, setCustomPinyin] = useState('');
  const [customMeaning, setCustomMeaning] = useState('');

  const savedWordSet = useMemo(() => new Set(bookmarks.wordIds || []), [bookmarks.wordIds]);
  const savedWords = useMemo(
    () => words.filter((w) => savedWordSet.has(w.id)),
    [words, savedWordSet]
  );
  const mistakeWords = useMemo(() => getMistakeWords(words, srsMap), [words, srsMap]);
  const dueWords = useMemo(() => getDueWords(words, srsMap), [words, srsMap]);
  const savedSentences = bookmarks.sentences || [];

  const activeWordList =
    vaultFilter === 'saved'
      ? savedWords
      : vaultFilter === 'mistakes'
        ? mistakeWords
        : dueWords;

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!customHanzi.trim()) return;
    onToggleSentenceBookmark?.({
      id: `custom_${Date.now()}`,
      hanzi: customHanzi.trim(),
      pinyin: customPinyin.trim(),
      meaning: customMeaning.trim() || 'Câu ghi chú của tôi',
      meaning_en: customMeaning.trim() || 'My custom note',
      source: 'Note',
    });
    setCustomHanzi('');
    setCustomPinyin('');
    setCustomMeaning('');
  };

  const filterPills = [
    {
      id: 'saved',
      label: tr(lang, `★ Đã lưu (${savedWords.length})`, `★ Starred (${savedWords.length})`),
      icon: Star,
    },
    {
      id: 'mistakes',
      label: tr(lang, `Hay sai (${mistakeWords.length})`, `Mistakes (${mistakeWords.length})`),
      icon: AlertTriangle,
    },
    {
      id: 'srs',
      label: tr(lang, `Cần ôn SRS (${dueWords.length})`, `SRS Due (${dueWords.length})`),
      icon: Clock,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header + 3 Unified Filter Pills */}
      <div className="saas-card p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#1E293B]">
              <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
              {tr(lang, '★ Kho từ của tôi (Đã lưu · Hay sai · SRS)', '★ My Word Vault (Starred · Mistakes · SRS)')}
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              {tr(
                lang,
                'Quản lý tập trung mọi từ bạn đánh dấu ★, các từ trả lời sai và từ đến hạn ôn SRS.',
                'Review all your ★ starred words, recent mistakes, and SRS cards due today in one place.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {vaultFilter === 'srs' && dueWords.length > 0 && onOpenSrsFlashcards && (
              <button
                type="button"
                onClick={() => onOpenSrsFlashcards(true)}
                className="inline-flex items-center gap-1.5 rounded-[12px] bg-amber-500 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-amber-600"
              >
                <Layers className="h-4 w-4" />
                <span>{tr(lang, 'Ôn Flashcard SRS ngay', 'Review SRS Now')}</span>
              </button>
            )}

            <button
              type="button"
              disabled={activeWordList.length < 4}
              onClick={() => onBattleSavedWords?.(activeWordList)}
              className={`inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2 text-xs font-bold transition ${
                activeWordList.length >= 4
                  ? 'bg-[#10B981] text-white shadow-xs hover:bg-[#059669]'
                  : 'cursor-not-allowed border border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]'
              }`}
              title={
                activeWordList.length < 4
                  ? tr(lang, 'Cần ít nhất 4 từ để đấu 3D', 'Need at least 4 words for 3D Battle')
                  : tr(lang, 'Thi đấu 3D với danh sách từ này', 'Battle 3D with these words')
              }
            >
              <Swords className="h-4 w-4" />
              <span>
                {tr(lang, `Đấu 3D (${activeWordList.length})`, `3D Battle (${activeWordList.length})`)}
              </span>
            </button>
          </div>
        </div>

        {/* 3 Sub-Filter Pills */}
        <div className="mt-4 inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-1">
          {filterPills.map((pill) => {
            const Icon = pill.icon;
            const active = vaultFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setVaultFilter(pill.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-[#10B981] text-white shadow-xs'
                    : 'text-[#475569] hover:bg-white hover:text-[#1E293B]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{pill.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Unified Word Grid */}
      <section className="saas-card p-5">
        {activeWordList.length === 0 ? (
          <p className="rounded-[12px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-10 text-center text-sm text-[#64748B]">
            {vaultFilter === 'saved'
              ? tr(
                  lang,
                  'Chưa có từ nào được đánh dấu ★. Bấm ngôi sao trên bất kỳ từ nào để lưu vào đây!',
                  'No ★ starred words yet. Click the star icon on any word to save it here!'
                )
              : vaultFilter === 'mistakes'
                ? tr(
                    lang,
                    'Tuyệt vời! Bạn chưa có từ hay sai nào. Các từ trả lời sai hoặc bấm "Quên" sẽ tự lưu vào đây.',
                    'Great job! No mistake words yet. Any missed word or "Again" card will appear here.'
                  )
                : tr(
                    lang,
                    'Không có từ nào đến hạn ôn SRS hôm nay!',
                    'No SRS cards are due for review today!'
                  )}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeWordList.map((word) => {
              const isStarred = savedWordSet.has(word.id);
              const lapses = srsMap[word.id]?.lapses || 0;

              return (
                <div
                  key={word.id}
                  className="saas-card-interactive flex flex-col justify-between p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        {tr(lang, `Bài ${word.lesson}`, `L${word.lesson}`)}
                      </span>
                      {vaultFilter === 'mistakes' && lapses > 0 && (
                        <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-600">
                          {tr(lang, `Sai ${lapses} lần`, `${lapses}x missed`)}
                        </span>
                      )}
                    </div>

                    {/* Fixed consistent Speaker + ★ cluster */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => speakChinese(word.hanzi)}
                        title={tr(lang, 'Nghe phát âm', 'Listen')}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] transition hover:border-[#10B981] hover:bg-emerald-50 hover:text-emerald-700"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleWordBookmark?.(word.id)}
                        title={
                          isStarred
                            ? tr(lang, 'Bỏ dấu ★', 'Remove ★')
                            : tr(lang, 'Đánh dấu ★', 'Star ★')
                        }
                        className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                          isStarred
                            ? 'border-amber-300 bg-amber-50 text-amber-500'
                            : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8] hover:border-amber-300 hover:text-amber-500'
                        }`}
                      >
                        <Star className={`h-4 w-4 ${isStarred ? 'fill-amber-400' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="flex items-baseline gap-2">
                      <span className="font-hanzi text-2xl font-bold text-[#1E293B]">
                        {word.hanzi}
                      </span>
                      <span className="text-sm font-semibold text-emerald-600">
                        {word.pinyin}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#334155]">{word.meaning}</p>
                    {word.example_hanzi && (
                      <p className="mt-1.5 truncate font-hanzi text-xs text-[#64748B]">
                        {word.example_hanzi}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Saved Sentences & Quick Notes (shown under ★ Saved tab) */}
      {vaultFilter === 'saved' && (
        <section className="saas-card p-5">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-[#1E293B]">
            <MessageSquareQuote className="h-4 w-4 text-[#10B981]" />
            {tr(
              lang,
              `Câu khó & Ghi chú (${savedSentences.length})`,
              `Saved Sentences & Notes (${savedSentences.length})`
            )}
          </h3>

          <form
            onSubmit={handleAddCustom}
            className="mt-3 grid grid-cols-1 gap-2 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-3 sm:grid-cols-[1fr_1fr_1fr_auto]"
          >
            <input
              type="text"
              value={customHanzi}
              onChange={(e) => setCustomHanzi(e.target.value)}
              placeholder={tr(lang, 'Chữ Hán (VD: 没关系)', 'Hanzi (e.g. 没关系)')}
              className="rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-sm outline-none focus:border-[#10B981]"
            />
            <input
              type="text"
              value={customPinyin}
              onChange={(e) => setCustomPinyin(e.target.value)}
              placeholder="Pinyin"
              className="rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-sm outline-none focus:border-[#10B981]"
            />
            <input
              type="text"
              value={customMeaning}
              onChange={(e) => setCustomMeaning(e.target.value)}
              placeholder={tr(lang, 'Nghĩa / ghi chú', 'Meaning / note')}
              className="rounded-[10px] border border-[#E2E8F0] bg-white px-3 py-2 text-sm outline-none focus:border-[#10B981]"
            />
            <button
              type="submit"
              disabled={!customHanzi.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-[#10B981] px-4 py-2 text-sm font-bold text-white hover:bg-[#059669] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>{tr(lang, 'Lưu', 'Add')}</span>
            </button>
          </form>

          {savedSentences.length > 0 && (
            <div className="mt-4 space-y-2.5">
              {savedSentences.map((s) => (
                <div
                  key={s.id || s.hanzi}
                  className="flex items-start justify-between gap-3 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                >
                  <div>
                    <p className="font-hanzi text-lg font-bold text-[#1E293B]">{s.hanzi}</p>
                    {s.pinyin && (
                      <p className="text-xs font-semibold text-emerald-600">{s.pinyin}</p>
                    )}
                    <p className="mt-0.5 text-sm text-[#475569]">
                      {lang === 'en' ? s.meaning_en || s.meaning : s.meaning}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakChinese(s.hanzi)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-emerald-600 hover:border-[#10B981]"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSentenceBookmark?.(s)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#94A3B8] hover:border-rose-300 hover:text-rose-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
