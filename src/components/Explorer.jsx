import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  GraduationCap,
  Headphones,
  Layers,
  MessageSquare,
  Mic,
  Puzzle,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { LESSON_TITLES } from '../data/gameData';
import { HSK1_LESSONS } from '../data/hsk1Lessons';
import { normalizeSearchText } from '../utils/textSearch';
import { speakChinese } from '../utils/speech';
import FlashcardMode from './study/FlashcardMode';
import PracticeQuizMode from './study/PracticeQuizMode';
import MatchingGameMode from './study/MatchingGameMode';
import ShadowingMode from './study/ShadowingMode';

const LESSONS = Array.from({ length: 15 }, (_, idx) => idx + 1);

const STUDY_TABS = [
  { id: 'vocab', label: 'Từ vựng & Ngữ pháp', icon: BookOpen },
  { id: 'flashcard', label: 'Flashcard lật thẻ', icon: Layers },
  { id: 'practice', label: 'Luyện tập & Nghe', icon: Headphones },
  { id: 'matching', label: 'Mini-game Nối từ', icon: Puzzle },
  { id: 'shadowing', label: 'Shadowing', icon: Mic },
];

const WORD_ORDER_BLOCK_STYLES = [
  'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]',
  'border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF]',
  'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]',
  'border-[#DDD6FE] bg-[#F5F3FF] text-[#5B21B6]',
  'border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239]',
  'border-[#99F6E4] bg-[#F0FDFA] text-[#115E59]',
];

export default function Explorer({
  words = [],
  lang = 'vi',
  bookmarks = { wordIds: [], sentences: [] },
  onToggleWordBookmark,
  onToggleSentenceBookmark,
}) {
  const savedWordSet = useMemo(() => new Set(bookmarks.wordIds || []), [bookmarks.wordIds]);
  const [activeSubMode, setActiveSubMode] = useState('vocab'); // 'vocab' | 'flashcard' | 'practice' | 'matching'
  const [selectedLesson, setSelectedLesson] = useState('all'); // 'all' | 1..15
  const [vocabSectionView, setVocabSectionView] = useState('both'); // 'both' | 'vocab' | 'grammar'
  const [grammarBrowseLesson, setGrammarBrowseLesson] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeWord, setActiveWord] = useState(null);

  useEffect(() => {
    if (!activeWord) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setActiveWord(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeWord]);

  // Keep grammar browser synced when user selects a specific lesson
  useEffect(() => {
    if (selectedLesson !== 'all') {
      setGrammarBrowseLesson(selectedLesson);
    }
  }, [selectedLesson]);

  // Scope words filtered by selectedLesson (applies to ALL 4 sub-modes)
  const lessonWords = useMemo(() => {
    if (selectedLesson === 'all') return words;
    return words.filter((w) => w.lesson === selectedLesson);
  }, [words, selectedLesson]);

  // Further filtered by search query for the Vocabulary Grid
  const searchedWords = useMemo(() => {
    const normalizedQuery = normalizeSearchText(searchQuery);
    if (!normalizedQuery) return lessonWords;

    return lessonWords.filter((word) => {
      const hanziMatch = (word.hanzi || '').includes(searchQuery.trim());
      const pinyinMatch = normalizeSearchText(word.pinyin).includes(normalizedQuery);
      const meaningMatch = normalizeSearchText(word.meaning).includes(normalizedQuery);
      return hanziMatch || pinyinMatch || meaningMatch;
    });
  }, [lessonWords, searchQuery]);

  const scopeLabel = useMemo(() => {
    if (selectedLesson === 'all') {
      return `Toàn bộ ${words.length} từ HSK 1`;
    }
    const title = LESSON_TITLES[selectedLesson] || '';
    return title ? `Bài ${selectedLesson}: ${title}` : `Bài ${selectedLesson}`;
  }, [selectedLesson, words.length]);

  const activeLessonNum = selectedLesson === 'all' ? grammarBrowseLesson : selectedLesson;

  const activeLessonData = useMemo(() => {
    const list = Array.isArray(HSK1_LESSONS) ? HSK1_LESSONS : [];
    return list.find((item) => item.lesson === activeLessonNum) || list[0] || null;
  }, [activeLessonNum]);

  const handleSpeak = (text, event) => {
    if (event) event.stopPropagation();
    if (!text) return;
    speakChinese(text);
  };

  return (
    <div className="space-y-5">
      {/* Top Study Hub Header + Global Lesson Filter Bar + 4 Sub-mode Tabs */}
      <section className="rounded-[14px] border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#059669]">
              <GraduationCap className="h-3.5 w-3.5" />
              Trung tâm Ôn tập HSK 1 · {words.length} từ / 15 bài
            </div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#1E293B]">
              Học & Luyện tập chuẩn HSK 1
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Phạm vi hiện tại:{' '}
              <strong className="font-semibold text-[#1E293B]">{scopeLabel}</strong> (
              {lessonWords.length} từ vựng) — áp dụng cho cả 4 chế độ học bên dưới.
            </p>
          </div>

          {/* 4 Sub-mode Navigation Tabs */}
          <div className="flex flex-wrap gap-2">
            {STUDY_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeSubMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSubMode(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-[10px] px-3.5 py-2.5 text-xs font-bold transition sm:text-sm ${
                    isActive
                      ? 'bg-[#10B981] text-white shadow-sm'
                      : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#10B981]/50 hover:bg-[#ECFDF5]/60 hover:text-[#059669]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Flexible Global Lesson Filter Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#F1F5F9] pt-4">
          <button
            type="button"
            onClick={() => setSelectedLesson('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              selectedLesson === 'all'
                ? 'bg-[#10B981] text-white shadow-sm'
                : 'border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
            }`}
          >
            Toàn bộ {words.length} từ HSK 1
          </button>

          {LESSONS.map((lessonNum) => {
            const isActive = selectedLesson === lessonNum;
            return (
              <button
                key={lessonNum}
                type="button"
                title={LESSON_TITLES[lessonNum] || `Bài ${lessonNum}`}
                onClick={() => setSelectedLesson(lessonNum)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-[#10B981] text-white shadow-sm'
                    : 'border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                Bài {lessonNum}
              </button>
            );
          })}
        </div>
      </section>

      {/* SUB-MODE 1: TỪ VỰNG & NGỮ PHÁP */}
      {activeSubMode === 'vocab' && (
        <div className="space-y-5">
          {/* Sub-section Filter + Search Bar */}
          <div className="flex flex-col gap-3 rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-sm md:flex-row md:items-center md:justify-between">
            <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
              {[
                { id: 'both', label: 'Từ vựng & Ngữ pháp' },
                { id: 'vocab', label: `Chỉ Từ vựng (${searchedWords.length})` },
                { id: 'grammar', label: 'Ngữ pháp & Hội thoại mẫu' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setVocabSectionView(opt.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    vocabSectionView === opt.id
                      ? 'bg-[#10B981] text-white shadow-sm'
                      : 'text-[#475569] hover:text-[#1E293B]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {vocabSectionView !== 'grammar' && (
              <div className="relative w-full md:w-80">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm Hanzi, Pinyin hoặc nghĩa..."
                  className="w-full rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-10 pr-9 text-sm text-[#1E293B] placeholder-[#94A3B8] outline-none transition focus:border-[#10B981] focus:bg-white focus:ring-2 focus:ring-[#10B981]/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Xóa tìm kiếm"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#94A3B8] transition hover:bg-[#F1F5F9] hover:text-[#475569]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* GRAMMAR & DIALOGUES SECTION */}
          {(vocabSectionView === 'both' || vocabSectionView === 'grammar') && activeLessonData && (
            <section className="rounded-[14px] border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm">
              <div className="flex flex-col gap-3 border-b border-[#F1F5F9] pb-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-bold text-[#059669]">
                      <Sparkles className="h-3.5 w-3.5" />
                      Bài {activeLessonData.lesson}
                    </span>
                    <h3 className="text-lg font-extrabold text-[#1E293B]">
                      Ngữ pháp & Hội thoại mẫu — {activeLessonData.title}
                    </h3>
                  </div>
                  {activeLessonData.theme && (
                    <p className="mt-1 text-sm text-[#64748B]">{activeLessonData.theme}</p>
                  )}
                </div>

                {/* When viewing 'all', allow quick browsing across lessons 1-15 for grammar & dialogue */}
                {selectedLesson === 'all' && (
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="grammar-lesson-select"
                      className="text-xs font-semibold text-[#64748B]"
                    >
                      Xem ngữ pháp:
                    </label>
                    <select
                      id="grammar-lesson-select"
                      value={grammarBrowseLesson}
                      onChange={(e) => setGrammarBrowseLesson(Number(e.target.value))}
                      className="rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#1E293B] outline-none transition focus:border-[#10B981]"
                    >
                      {LESSONS.map((num) => (
                        <option key={num} value={num}>
                          Bài {num}: {LESSON_TITLES[num] || ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
                {/* Grammar Points + Visual Word Order Diagrams */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                    <BookOpen className="h-4 w-4 text-[#10B981]" />
                    <span>Trọng điểm ngữ pháp & Sơ đồ trật tự từ</span>
                  </div>

                  {(activeLessonData.grammar || []).map((g, gIdx) => (
                    <div
                      key={gIdx}
                      className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h4 className="text-sm font-extrabold text-[#1E293B]">{g.title}</h4>
                        {g.pattern && (
                          <span className="rounded-md border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-bold text-[#059669]">
                            {g.pattern}
                          </span>
                        )}
                      </div>

                      {/* Visual Colored Word-Order Blocks joined by Arrows */}
                      {Array.isArray(g.wordOrder) && g.wordOrder.length > 0 && (
                        <div className="mt-3">
                          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                            Sơ đồ trật tự từ
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {g.wordOrder.map((block, bIdx) => (
                              <React.Fragment key={bIdx}>
                                <span
                                  className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-bold shadow-sm ${
                                    WORD_ORDER_BLOCK_STYLES[bIdx % WORD_ORDER_BLOCK_STYLES.length]
                                  }`}
                                >
                                  {block}
                                </span>
                                {bIdx < g.wordOrder.length - 1 && (
                                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      )}

                      {g.explanation && (
                        <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                          {g.explanation}
                        </p>
                      )}

                      {g.example && (
                        <div className="mt-3 flex items-start justify-between gap-3 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-3">
                          <div className="min-w-0 flex-1">
                            <p className="font-hanzi text-base font-bold text-[#1E293B]">
                              {g.example.hanzi}
                            </p>
                            <p className="mt-0.5 text-xs font-semibold text-[#10B981]">
                              {g.example.pinyin}
                            </p>
                            <p className="mt-0.5 text-xs text-[#64748B]">{g.example.meaning}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSpeak(g.example.hanzi)}
                            aria-label={`Nghe ví dụ ${g.example.hanzi}`}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] transition hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#059669]"
                          >
                            <Volume2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Sample Dialogues A/B with speaker button on every line */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                    <MessageSquare className="h-4 w-4 text-[#10B981]" />
                    <span>Hội thoại mẫu A / B (nhấn loa để nghe từng câu)</span>
                  </div>

                  {(activeLessonData.dialogues || []).map((dialogue, dIdx) => (
                    <div
                      key={dIdx}
                      className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-4"
                    >
                      <h4 className="mb-3 text-sm font-extrabold text-[#1E293B]">
                        {dialogue.title}
                      </h4>
                      <div className="space-y-2.5">
                        {(dialogue.lines || []).map((line, lIdx) => {
                          const isSpeakerA = line.speaker === 'A';
                          return (
                            <div
                              key={lIdx}
                              className="flex items-start justify-between gap-3 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] p-3"
                            >
                              <div className="flex min-w-0 flex-1 items-start gap-2.5">
                                <span
                                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                                    isSpeakerA
                                      ? 'bg-[#ECFDF5] text-[#059669]'
                                      : 'bg-[#EFF6FF] text-[#2563EB]'
                                  }`}
                                >
                                  {line.speaker}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="font-hanzi text-base font-bold text-[#1E293B]">
                                    {line.hanzi}
                                  </p>
                                  <p className="mt-0.5 text-xs font-semibold text-[#10B981]">
                                    {line.pinyin}
                                  </p>
                                  <p className="mt-0.5 text-xs text-[#64748B]">{line.meaning}</p>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleSpeak(line.hanzi)}
                                aria-label={`Nghe câu thoại ${line.hanzi}`}
                                title="Nghe phát âm tiếng Trung"
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] transition hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#059669]"
                              >
                                <Volume2 className="h-4 w-4" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* VOCABULARY GRID SECTION */}
          {(vocabSectionView === 'both' || vocabSectionView === 'vocab') && (
            <section className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#64748B]">
                  Danh sách từ vựng ({searchedWords.length} từ)
                </h3>
                <span className="text-xs text-[#94A3B8]">
                  Nhấn vào thẻ để xem chi tiết & ví dụ đầy đủ
                </span>
              </div>

              {searchedWords.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] px-6 py-14 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F1F5F9] text-[#94A3B8]">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <p className="mt-3 text-base font-bold text-[#1E293B]">
                    Không tìm thấy từ vựng phù hợp
                  </p>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Thử từ khóa khác hoặc chọn &ldquo;Toàn bộ {words.length} từ HSK 1&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedLesson('all');
                    }}
                    className="mt-4 rounded-[10px] bg-[#10B981] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#059669]"
                  >
                    Đặt lại bộ lọc
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {searchedWords.map((word) => (
                    <article
                      key={word.id}
                      onClick={() => setActiveWord(word)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveWord(word);
                        }
                      }}
                      className="group flex cursor-pointer flex-col justify-between rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-4 transition-all hover:-translate-y-0.5 hover:border-[#10B981] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-flex items-center rounded-md bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-semibold text-[#475569]">
                          Bài {word.lesson}
                        </span>

                        <div className="flex items-center gap-1">
                          {onToggleWordBookmark && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleWordBookmark(word.id);
                              }}
                              aria-label={`Lưu từ khó ${word.hanzi}`}
                              title={
                                savedWordSet.has(word.id)
                                  ? 'Bỏ lưu khỏi Mục của tôi'
                                  : 'Lưu vào Mục của tôi'
                              }
                              className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                                savedWordSet.has(word.id)
                                  ? 'border-amber-300 bg-amber-50 text-amber-500'
                                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8] hover:border-amber-300 hover:text-amber-500'
                              }`}
                            >
                              <Bookmark
                                className={`h-3.5 w-3.5 ${
                                  savedWordSet.has(word.id) ? 'fill-amber-400' : ''
                                }`}
                              />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => handleSpeak(word.hanzi, e)}
                            aria-label={`Nghe phát âm ${word.hanzi}`}
                            title="Nghe phát âm tiếng Trung"
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] transition hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#059669]"
                          >
                            <Volume2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="my-3 text-center">
                        <div className="font-hanzi text-3xl font-bold tracking-wide text-[#1E293B] transition-colors group-hover:text-[#059669]">
                          {word.hanzi}
                        </div>
                        <div className="mt-1 text-sm font-semibold text-[#10B981]">
                          {word.pinyin}
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-sm font-semibold text-[#334155]">
                          {word.meaning}
                        </p>
                      </div>

                      {/* Short example preview */}
                      {word.example_hanzi && (
                        <div className="border-t border-[#F1F5F9] pt-2.5 text-center">
                          <p className="truncate font-hanzi text-xs font-medium text-[#64748B]">
                            VD: {word.example_hanzi}
                          </p>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* SUB-MODE 2: FLASHCARD LẬT THẺ */}
      {activeSubMode === 'flashcard' && (
        <FlashcardMode words={lessonWords} scopeLabel={scopeLabel} />
      )}

      {/* SUB-MODE 3: LUYỆN TẬP & NGHE */}
      {activeSubMode === 'practice' && (
        <PracticeQuizMode
          words={lessonWords}
          selectedLesson={selectedLesson}
          lessonsData={HSK1_LESSONS}
        />
      )}

      {/* SUB-MODE 4: MINI-GAME NỐI TỪ */}
      {activeSubMode === 'matching' && <MatchingGameMode words={lessonWords} />}

      {/* SUB-MODE 5: SHADOWING */}
      {activeSubMode === 'shadowing' && (
        <ShadowingMode
          lang={lang}
          bookmarks={bookmarks}
          onToggleSentenceBookmark={onToggleSentenceBookmark}
        />
      )}

      {/* Light Mode Word Detail Modal */}
      {activeWord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
          onClick={() => setActiveWord(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="word-modal-title"
        >
          <div
            className="w-full max-w-md rounded-[16px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#ECFDF5] px-2.5 py-1 text-xs font-bold text-[#059669]">
                  Bài {activeWord.lesson}
                </span>
                {LESSON_TITLES[activeWord.lesson] && (
                  <span className="text-xs font-medium text-[#64748B]">
                    {LESSON_TITLES[activeWord.lesson]}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveWord(null)}
                aria-label="Đóng chi tiết từ vựng"
                className="rounded-lg p-1.5 text-[#94A3B8] transition hover:bg-[#F1F5F9] hover:text-[#1E293B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex flex-col items-center rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-5 text-center">
              <h3 id="word-modal-title" className="font-hanzi text-5xl font-bold text-[#1E293B]">
                {activeWord.hanzi}
              </h3>
              <p className="mt-2 text-lg font-semibold text-[#10B981]">{activeWord.pinyin}</p>
              <p className="mt-1 text-base font-medium text-[#334155]">{activeWord.meaning}</p>

              <button
                type="button"
                onClick={() => handleSpeak(activeWord.hanzi)}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#10B981] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#059669]"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Nghe phát âm</span>
              </button>
            </div>

            {/* Example sentence */}
            <div className="mt-4 rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Ví dụ minh họa
                </span>
                {activeWord.example_hanzi && (
                  <button
                    type="button"
                    onClick={() => handleSpeak(activeWord.example_hanzi)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#475569] transition hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#059669]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Nghe câu</span>
                  </button>
                )}
              </div>

              <p className="mt-2.5 font-hanzi text-xl font-bold text-[#1E293B]">
                {activeWord.example_hanzi}
              </p>
              <p className="mt-1 text-sm font-medium text-[#059669]">
                {activeWord.example_pinyin}
              </p>
              <p className="mt-1.5 text-sm text-[#475569]">{activeWord.example_meaning}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
