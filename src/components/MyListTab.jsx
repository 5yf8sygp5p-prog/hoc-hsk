import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Volume2,
  Trash2,
  Swords,
  Plus,
  BookOpen,
  MessageSquareQuote,
} from 'lucide-react';
import { speakChinese } from '../utils/speech';

export default function MyListTab({
  words = [],
  bookmarks = { wordIds: [], sentences: [] },
  lang = 'vi',
  onToggleWordBookmark,
  onToggleSentenceBookmark,
  onBattleSavedWords,
}) {
  const [customHanzi, setCustomHanzi] = useState('');
  const [customPinyin, setCustomPinyin] = useState('');
  const [customMeaning, setCustomMeaning] = useState('');

  const savedWords = useMemo(() => {
    const idSet = new Set(bookmarks.wordIds || []);
    return words.filter((w) => idSet.has(w.id));
  }, [words, bookmarks.wordIds]);

  const savedSentences = bookmarks.sentences || [];

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!customHanzi.trim()) return;
    onToggleSentenceBookmark?.({
      id: `custom_${Date.now()}`,
      hanzi: customHanzi.trim(),
      pinyin: customPinyin.trim(),
      meaning: customMeaning.trim() || 'Câu ghi chú của tôi',
      meaning_en: customMeaning.trim() || 'My note',
      source: 'Tự ghi chú',
    });
    setCustomHanzi('');
    setCustomPinyin('');
    setCustomMeaning('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-[12px] border border-[#E2E8F0] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#1E293B]">
            <Bookmark className="h-5 w-5 fill-amber-400 text-amber-500" />
            Mục của tôi — Sổ tay từ &amp; câu khó
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Nơi lưu lại những từ vựng và mẫu câu khó bạn đã đánh dấu để ôn tập trung bất cứ lúc nào.
          </p>
        </div>

        <button
          type="button"
          disabled={savedWords.length < 4}
          onClick={() => onBattleSavedWords?.(savedWords)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
            savedWords.length >= 4
              ? 'bg-[#10B981] text-white shadow-sm hover:bg-[#059669]'
              : 'cursor-not-allowed border border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]'
          }`}
          title={
            savedWords.length < 4
              ? 'Lưu ít nhất 4 từ khó để mở chế độ Thi đấu ôn riêng'
              : 'Thi đấu với bộ từ khó bạn đã lưu'
          }
        >
          <Swords className="h-4 w-4" />
          <span>
            Thi đấu ôn từ đã lưu ({savedWords.length}
            {savedWords.length < 4 ? '/4' : ''})
          </span>
        </button>
      </div>

      {/* Saved Words */}
      <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-[#1E293B]">
            <BookOpen className="h-4 w-4 text-[#10B981]" />
            Từ vựng khó đã đánh dấu ({savedWords.length})
          </h3>
        </div>

        {savedWords.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-10 text-center">
            <Bookmark className="mx-auto h-8 w-8 text-[#CBD5E1]" />
            <p className="mt-2 text-sm font-semibold text-[#475569]">
              Chưa có từ vựng nào được đánh dấu
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Hãy bấm vào biểu tượng đánh dấu trên thẻ từ ở mục <strong>Khám phá HSK 1</strong> để
              lưu các từ khó vào đây nhé!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {savedWords.map((word) => (
              <div
                key={word.id}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 p-4 transition hover:border-[#10B981]/50 hover:bg-white"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-[#64748B] border border-[#E2E8F0]">
                    Bài {word.lesson}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => speakChinese(word.hanzi)}
                      className="rounded-lg p-1.5 text-[#10B981] hover:bg-[#ECFDF5]"
                      title="Nghe phát âm"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWordBookmark?.(word.id)}
                      className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-rose-50 hover:text-rose-500"
                      title="Xóa khỏi Mục của tôi"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="my-2">
                  <p className="font-hanzi text-3xl font-bold text-[#1E293B]">{word.hanzi}</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#059669]">{word.pinyin}</p>
                  <p className="mt-1 text-sm font-medium text-[#334155]">
                    {lang === 'en' ? word.meaning_en || word.meaning : word.meaning}
                  </p>
                </div>

                <div className="mt-2 border-t border-[#E2E8F0] pt-2 text-xs text-[#64748B]">
                  <span className="font-hanzi font-semibold text-[#334155]">
                    {word.example_hanzi}
                  </span>{' '}
                  — {lang === 'en' ? word.example_meaning_en || word.example_meaning : word.example_meaning}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Saved Sentences + Quick Add Note */}
      <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 shadow-sm">
        <h3 className="flex items-center gap-2 text-base font-extrabold text-[#1E293B]">
          <MessageSquareQuote className="h-4 w-4 text-[#10B981]" />
          Câu khó &amp; Ghi chú đã lưu ({savedSentences.length})
        </h3>

        {/* Quick Add Custom Sentence */}
        <form
          onSubmit={handleAddCustom}
          className="mt-3 grid grid-cols-1 gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 sm:grid-cols-12"
        >
          <input
            type="text"
            value={customHanzi}
            onChange={(e) => setCustomHanzi(e.target.value)}
            placeholder="Nhập câu chữ Hán cần nhớ..."
            className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#10B981] focus:outline-none sm:col-span-4"
          />
          <input
            type="text"
            value={customPinyin}
            onChange={(e) => setCustomPinyin(e.target.value)}
            placeholder="Pinyin (tùy chọn)"
            className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#10B981] focus:outline-none sm:col-span-3"
          />
          <input
            type="text"
            value={customMeaning}
            onChange={(e) => setCustomMeaning(e.target.value)}
            placeholder="Nghĩa (Việt / Anh)"
            className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#10B981] focus:outline-none sm:col-span-3"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#10B981] px-3 py-2 text-sm font-bold text-white transition hover:bg-[#059669] sm:col-span-2"
          >
            <Plus className="h-4 w-4" />
            Lưu câu
          </button>
        </form>

        {savedSentences.length === 0 ? (
          <p className="mt-4 text-center text-xs text-[#64748B]">
            Bạn có thể lưu câu khó từ mục <strong>Shadowing</strong> hoặc tự thêm câu mới ở ô trên.
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {savedSentences.map((s) => (
              <div
                key={s.id || s.hanzi}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 p-3.5"
              >
                <div>
                  <p className="font-hanzi text-lg font-bold text-[#1E293B]">{s.hanzi}</p>
                  {s.pinyin && <p className="text-xs font-semibold text-[#059669]">{s.pinyin}</p>}
                  <p className="mt-0.5 text-sm text-[#475569]">
                    {lang === 'en' ? s.meaning_en || s.meaning : s.meaning}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => speakChinese(s.hanzi)}
                    className="rounded-lg p-2 text-[#10B981] hover:bg-[#ECFDF5]"
                    title="Nghe câu"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSentenceBookmark?.(s)}
                    className="rounded-lg p-2 text-[#94A3B8] hover:bg-rose-50 hover:text-rose-500"
                    title="Xóa câu"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
