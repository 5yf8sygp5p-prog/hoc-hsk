import React, { useMemo, useState } from 'react';
import { Search, Volume2, X, BookOpen, Filter, Sparkles } from 'lucide-react';
import { LESSON_TITLES } from '../data/gameData';
import { normalizeSearchText } from '../utils/textSearch';

const LESSONS = Array.from({ length: 15 }, (_, idx) => idx + 1);

function speakChinese(text) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully ignore speech synthesis errors in unsupported environments
  }
}

export default function ExploreTab({ words }) {
  const [query, setQuery] = useState('');
  const [selectedLesson, setSelectedLesson] = useState('all');
  const [activeWord, setActiveWord] = useState(null);

  const filteredWords = useMemo(() => {
    const rawTrimmed = query.trim().toLowerCase();
    const normalizedQuery = normalizeSearchText(query);

    return words.filter((item) => {
      if (selectedLesson !== 'all' && item.lesson !== selectedLesson) {
        return false;
      }
      if (!rawTrimmed) return true;

      return (
        item.hanzi.includes(rawTrimmed) ||
        item.pinyin.toLowerCase().includes(rawTrimmed) ||
        item.meaning.toLowerCase().includes(rawTrimmed) ||
        normalizeSearchText(item.pinyin).includes(normalizedQuery) ||
        normalizeSearchText(item.meaning).includes(normalizedQuery)
      );
    });
  }, [words, query, selectedLesson]);

  return (
    <section className="space-y-6">
      {/* Search & Filter Panel */}
      <div className="glass-panel rounded-2xl border border-white/10 p-4 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-white">
              <BookOpen className="h-5 w-5 text-gold-400" />
              Kho Từ Vựng Chuẩn HSK 1
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Tra cứu đầy đủ 150 từ vựng theo 15 bài của Giáo trình Chuẩn HSK 1. Bấm vào thẻ để xem
              câu ví dụ và nghe phát âm.
            </p>
          </div>

          {/* Search input */}
          <div className="relative w-full md:w-96">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm theo Hanzi, Pinyin hoặc Nghĩa tiếng Việt..."
              aria-label="Tìm kiếm từ vựng HSK 1"
              className="w-full rounded-xl border border-white/15 bg-ink-950/80 py-2.5 pl-10 pr-9 text-sm text-white placeholder-slate-500 transition focus:border-gold-400/70 focus:outline-none focus:ring-2 focus:ring-gold-400/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Lesson Filter 1-15 */}
        <div className="mt-5">
          <div className="mb-2.5 flex items-center justify-between text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium uppercase tracking-wider">
              <Filter className="h-3.5 w-3.5 text-gold-400" />
              Lọc theo bài học (Bài 1 – 15)
            </span>
            <span>
              Hiển thị <strong className="text-gold-300">{filteredWords.length}</strong> /{' '}
              {words.length} từ
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedLesson('all')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                selectedLesson === 'all'
                  ? 'border-gold-400 bg-gold-400 text-ink-950 shadow-gold'
                  : 'border-white/10 bg-ink-950/60 text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              Tất cả ({words.length})
            </button>

            {LESSONS.map((lessonNum) => {
              const isActive = selectedLesson === lessonNum;
              return (
                <button
                  key={lessonNum}
                  type="button"
                  title={`Bài ${lessonNum}: ${LESSON_TITLES[lessonNum]}`}
                  onClick={() => setSelectedLesson(lessonNum)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? 'border-gold-400 bg-gold-400 text-ink-950 shadow-gold'
                      : 'border-white/10 bg-ink-950/60 text-slate-300 hover:border-gold-400/40 hover:text-white'
                  }`}
                >
                  Bài {lessonNum}
                </button>
              );
            })}
          </div>

          {selectedLesson !== 'all' && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-gold-400/20 bg-gold-400/5 px-3 py-1.5 text-xs text-gold-200">
              <Sparkles className="h-3.5 w-3.5 text-gold-400" />
              <span>
                Bài {selectedLesson}: <strong>{LESSON_TITLES[selectedLesson]}</strong>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Vocabulary Grid */}
      {filteredWords.length === 0 ? (
        <div className="glass-panel flex flex-col items-center justify-center rounded-2xl border border-white/10 px-6 py-16 text-center">
          <Search className="mb-3 h-10 w-10 text-slate-600" />
          <h3 className="text-lg font-semibold text-white">Không tìm thấy từ vựng phù hợp</h3>
          <p className="mt-1 max-w-md text-sm text-slate-400">
            Thử tìm với Hanzi (ví dụ: 你好), Pinyin không dấu (ni hao) hoặc nghĩa tiếng Việt (xin
            chào).
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedLesson('all');
            }}
            className="mt-4 rounded-xl border border-gold-400/40 bg-gold-400/10 px-4 py-2 text-xs font-semibold text-gold-300 transition hover:bg-gold-400/20"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filteredWords.map((word) => (
            <article
              key={word.id}
              onClick={() => setActiveWord(word)}
              className="group relative flex cursor-pointer flex-col justify-between rounded-2xl border border-white/10 bg-ink-900/80 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-400/50 hover:bg-ink-850 hover:shadow-gold"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-md border border-white/10 bg-ink-950/70 px-2 py-0.5 text-[11px] font-medium text-slate-400">
                  Bài {word.lesson}
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakChinese(word.hanzi);
                  }}
                  aria-label={`Nghe phát âm ${word.hanzi}`}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-gold-400/15 hover:text-gold-300"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>

              <div className="my-3 text-center">
                <p className="font-hanzi text-4xl font-bold tracking-wide text-white transition group-hover:text-gold-300">
                  {word.hanzi}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-gold-400">{word.pinyin}</p>
              </div>

              <div className="border-t border-white/10 pt-2.5 text-center">
                <p className="line-clamp-2 text-sm font-medium text-slate-200">{word.meaning}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Modal for Example Sentence */}
      {activeWord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveWord(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl border border-gold-400/35 bg-ink-900 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveWord(null)}
              aria-label="Đóng chi tiết từ vựng"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-semibold text-gold-300">
              <span className="rounded-full border border-gold-400/30 bg-gold-400/10 px-2.5 py-0.5">
                Từ #{activeWord.id}
              </span>
              <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-slate-300">
                Bài {activeWord.lesson} · {LESSON_TITLES[activeWord.lesson]}
              </span>
            </div>

            <div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-ink-950/70 p-5">
              <div>
                <p className="font-hanzi text-5xl font-bold text-white">{activeWord.hanzi}</p>
                <p className="mt-2 text-lg font-semibold text-gold-400">{activeWord.pinyin}</p>
                <p className="mt-1 text-base text-slate-200">{activeWord.meaning}</p>
              </div>
              <button
                type="button"
                onClick={() => speakChinese(activeWord.hanzi)}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gold-400/40 bg-gold-400/15 text-gold-300 transition hover:bg-gold-400 hover:text-ink-950"
                title="Nghe phát âm từ"
              >
                <Volume2 className="h-6 w-6" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-white/10 bg-ink-850/70 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Câu ví dụ
                </span>
                <button
                  type="button"
                  onClick={() => speakChinese(activeWord.example_hanzi)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-gold-300 transition hover:bg-gold-400/15"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Đọc câu
                </button>
              </div>
              <p className="mt-2 font-hanzi text-xl font-semibold text-white">
                {activeWord.example_hanzi}
              </p>
              <p className="mt-1 text-sm text-gold-300/90">{activeWord.example_pinyin}</p>
              <p className="mt-1 text-sm text-slate-300">{activeWord.example_meaning}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
