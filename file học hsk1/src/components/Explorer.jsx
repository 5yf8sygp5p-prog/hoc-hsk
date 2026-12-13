import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Headphones,
  Keyboard,
  Layers,
  MessageSquare,
  PenTool,
  Puzzle,
  Search,
  Sparkles,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { getLocalizedLessons } from '../data/hsk1Lessons';
import { getLessonTitle, tr } from '../data/i18n';
import { normalizeSearchText } from '../utils/textSearch';
import { speakChinese } from '../utils/speech';
import TonePinyin from './TonePinyin';
import HanziWriterModal from './study/HanziWriterModal';
import RoadmapTab from './RoadmapTab';
import MyListTab from './MyListTab';
import FlashcardMode from './study/FlashcardMode';
import PracticeQuizMode from './study/PracticeQuizMode';
import MatchingGameMode from './study/MatchingGameMode';
import DictationMode from './study/DictationMode';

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
  hskVersion = '3.0',
  onChangeHskVersion,
  progress,
  onToggleDayComplete,
  onPracticeDayInBattle,
  bookmarks = { wordIds: [], sentences: [] },
  onToggleWordBookmark,
  onToggleSentenceBookmark,
  onBattleSavedWords,
  srsMap = {},
  onRateSrs,
  onRecordMistake,
  onPracticeComplete,
  launchIntent = null,
}) {
  const [activeSubMode, setActiveSubMode] = useState('vocab');
  const [dueOnlyFlag, setDueOnlyFlag] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState('all');
  const [vocabSectionView, setVocabSectionView] = useState('both');
  const [grammarBrowseLesson, setGrammarBrowseLesson] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeWord, setActiveWord] = useState(null);
  const [writingWord, setWritingWord] = useState(null);

  const LESSONS = useMemo(
    () => Array.from({ length: hskVersion === '2.0' ? 15 : 30 }, (_, idx) => idx + 1),
    [hskVersion]
  );

  useEffect(() => {
    if (hskVersion === '2.0' && selectedLesson !== 'all' && selectedLesson > 15) {
      setSelectedLesson('all');
      setGrammarBrowseLesson(1);
    }
  }, [hskVersion, selectedLesson]);

  useEffect(() => {
    if (launchIntent?.subMode) {
      setActiveSubMode(launchIntent.subMode);
      setDueOnlyFlag(Boolean(launchIntent.dueOnly));
      if (launchIntent.dueOnly) setSelectedLesson('all');
    }
  }, [launchIntent]);

  const savedWordSet = useMemo(() => new Set(bookmarks.wordIds || []), [bookmarks.wordIds]);
  const localizedLessons = useMemo(() => getLocalizedLessons(lang), [lang]);

  const studyTabs = useMemo(
    () => [
      {
        id: 'vocab',
        label: tr(lang, 'Từ vựng & Ngữ pháp', 'Vocab & Grammar'),
        icon: BookOpen,
      },
      {
        id: 'roadmap',
        label: tr(lang, 'Lộ trình bài', 'Roadmap'),
        icon: CalendarCheck,
      },
      {
        id: 'flashcard',
        label: tr(lang, 'Flashcard SRS', 'SRS Flashcards'),
        icon: Layers,
      },
      {
        id: 'dictation',
        label: tr(lang, 'Dictation', 'Dictation'),
        icon: Keyboard,
      },
      {
        id: 'practice',
        label: tr(lang, 'Trắc nghiệm & Nghe', 'Practice Quiz'),
        icon: Headphones,
      },
      {
        id: 'matching',
        label: tr(lang, 'Nối từ', 'Word Match'),
        icon: Puzzle,
      },
      {
        id: 'vault',
        label: tr(lang, 'Kho từ của tôi', 'Word Vault'),
        icon: Star,
      },
    ],
    [lang]
  );

  useEffect(() => {
    if (!activeWord) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setActiveWord(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeWord]);

  useEffect(() => {
    if (selectedLesson !== 'all') {
      setGrammarBrowseLesson(selectedLesson);
    }
  }, [selectedLesson]);

  const lessonWords = useMemo(() => {
    if (selectedLesson === 'all') return words;
    return words.filter((w) => w.lesson === selectedLesson);
  }, [words, selectedLesson]);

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
      return tr(
        lang,
        `Toàn bộ ${words.length} từ HSK 1`,
        `All ${words.length} HSK 1 Words`
      );
    }
    const title = getLessonTitle(selectedLesson, lang);
    return tr(lang, `Bài ${selectedLesson}: ${title}`, `Lesson ${selectedLesson}: ${title}`);
  }, [selectedLesson, words.length, lang]);

  const activeLessonNum = selectedLesson === 'all' ? grammarBrowseLesson : selectedLesson;

  const activeLessonData = useMemo(() => {
    return (
      localizedLessons.find((item) => item.lesson === activeLessonNum) ||
      localizedLessons[0] ||
      null
    );
  }, [localizedLessons, activeLessonNum]);

  const handleSpeak = (text, event) => {
    if (event) event.stopPropagation();
    if (!text) return;
    speakChinese(text);
  };

  return (
    <div className="space-y-5">
      {/* Top Study Hub Header: Compact HSK 2.0/3.0 + 3 Logical Sub-Tab Groups + Single-Row Lesson Strip */}
      <section className="saas-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              <GraduationCap className="h-3.5 w-3.5" />
              {tr(
                lang,
                `HSK 1 (${hskVersion}) · ${words.length} từ / ${LESSONS.length} bài`,
                `HSK 1 (${hskVersion}) · ${words.length} Words / ${LESSONS.length} Lessons`
              )}
            </div>

            {onChangeHskVersion && (
              <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
                <button
                  type="button"
                  onClick={() => onChangeHskVersion('2.0')}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                    hskVersion === '2.0'
                      ? 'bg-[#10B981] text-white shadow-xs'
                      : 'text-[#64748B] hover:text-[#1E293B]'
                  }`}
                >
                  HSK 2.0 (150)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeHskVersion('3.0')}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                    hskVersion === '3.0'
                      ? 'bg-[#10B981] text-white shadow-xs'
                      : 'text-[#64748B] hover:text-[#1E293B]'
                  }`}
                >
                  HSK 3.0 (500)
                </button>
              </div>
            )}
          </div>

          <p className="text-xs font-medium text-[#64748B]">
            {tr(lang, 'Phạm vi:', 'Scope:')}{' '}
            <strong className="font-bold text-[#1E293B]">{scopeLabel}</strong> ({lessonWords.length}{' '}
            {tr(lang, 'từ', 'words')})
          </p>
        </div>

        {/* 3 Logical Study Groups (Learn | Practice | Personal) */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[#F1F5F9] pt-3.5">
          {[
            {
              groupLabel: tr(lang, 'Học bài', 'Learn'),
              ids: ['vocab', 'roadmap'],
            },
            {
              groupLabel: tr(lang, 'Luyện tập', 'Practice'),
              ids: ['flashcard', 'dictation', 'practice', 'matching'],
            },
            {
              groupLabel: tr(lang, 'Cá nhân', 'My Vault'),
              ids: ['vault'],
            },
          ].map((grp) => (
            <div
              key={grp.groupLabel}
              className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-1"
            >
              <span className="hidden px-2 text-[10px] font-extrabold uppercase tracking-wider text-[#94A3B8] sm:inline">
                {grp.groupLabel}
              </span>
              {grp.ids.map((tabId) => {
                const tab = studyTabs.find((t) => t.id === tabId);
                if (!tab) return null;
                const Icon = tab.icon;
                const isActive = activeSubMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveSubMode(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      isActive
                        ? 'bg-[#10B981] text-white shadow-xs'
                        : 'text-[#475569] hover:bg-white hover:text-[#1E293B]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Single-Row Horizontal Scrollable Lesson Filter Strip (hidden on Roadmap & Vault) */}
        {activeSubMode !== 'roadmap' && activeSubMode !== 'vault' && (
          <div className="mt-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto border-t border-[#F1F5F9] pt-3 pb-1">
            <button
              type="button"
              onClick={() => setSelectedLesson('all')}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                selectedLesson === 'all'
                  ? 'bg-[#10B981] text-white shadow-xs'
                  : 'border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
              }`}
            >
              {tr(lang, `Tất cả (${words.length})`, `All (${words.length})`)}
            </button>

            {LESSONS.map((lessonNum) => {
              const isActive = selectedLesson === lessonNum;
              return (
                <button
                  key={lessonNum}
                  type="button"
                  title={getLessonTitle(lessonNum, lang)}
                  onClick={() => setSelectedLesson(lessonNum)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-[#10B981] text-white shadow-xs'
                      : 'border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {tr(lang, `Bài ${lessonNum}`, `L${lessonNum}`)}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* SUB-MODE 1: VOCAB & GRAMMAR */}
      {activeSubMode === 'vocab' && (
        <div className="space-y-5">
          <div className="flex flex-col gap-3 rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-sm md:flex-row md:items-center md:justify-between">
            <div className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-1">
              {[
                { id: 'both', label: tr(lang, 'Từ vựng & Ngữ pháp', 'Vocab & Grammar') },
                {
                  id: 'vocab',
                  label: tr(
                    lang,
                    `Chỉ Từ vựng (${searchedWords.length})`,
                    `Vocabulary Only (${searchedWords.length})`
                  ),
                },
                {
                  id: 'grammar',
                  label: tr(lang, 'Ngữ pháp & Hội thoại mẫu', 'Grammar & Dialogues'),
                },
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
                  placeholder={tr(
                    lang,
                    'Tìm Hanzi, Pinyin hoặc nghĩa...',
                    'Search Hanzi, Pinyin, or meaning...'
                  )}
                  className="w-full rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-10 pr-9 text-sm text-[#1E293B] placeholder-[#94A3B8] outline-none transition focus:border-[#10B981] focus:bg-white focus:ring-2 focus:ring-[#10B981]/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={tr(lang, 'Xóa tìm kiếm', 'Clear search')}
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
                      {tr(lang, `Bài ${activeLessonData.lesson}`, `Lesson ${activeLessonData.lesson}`)}
                    </span>
                    <h3 className="text-lg font-extrabold text-[#1E293B]">
                      {tr(lang, 'Ngữ pháp & Hội thoại mẫu', 'Grammar & Sample Dialogues')} —{' '}
                      {activeLessonData.title}
                    </h3>
                  </div>
                  {activeLessonData.theme && (
                    <p className="mt-1 text-sm text-[#64748B]">{activeLessonData.theme}</p>
                  )}
                </div>

                {selectedLesson === 'all' && (
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="grammar-lesson-select"
                      className="text-xs font-semibold text-[#64748B]"
                    >
                      {tr(lang, 'Xem ngữ pháp:', 'Browse lesson:')}
                    </label>
                    <select
                      id="grammar-lesson-select"
                      value={grammarBrowseLesson}
                      onChange={(e) => setGrammarBrowseLesson(Number(e.target.value))}
                      className="rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#1E293B] outline-none transition focus:border-[#10B981]"
                    >
                      {LESSONS.map((num) => (
                        <option key={num} value={num}>
                          {tr(lang, `Bài ${num}`, `Lesson ${num}`)}: {getLessonTitle(num, lang)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
                {/* Grammar Points */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                    <BookOpen className="h-4 w-4 text-[#10B981]" />
                    <span>
                      {tr(
                        lang,
                        'Trọng điểm ngữ pháp & Sơ đồ trật tự từ',
                        'Key Grammar & Word-Order Diagrams'
                      )}
                    </span>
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

                      {Array.isArray(g.wordOrder) && g.wordOrder.length > 0 && (
                        <div className="mt-3">
                          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                            {tr(lang, 'Sơ đồ trật tự từ', 'Word Order')}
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
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] transition hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#059669]"
                          >
                            <Volume2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Sample Dialogues A/B */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                    <MessageSquare className="h-4 w-4 text-[#10B981]" />
                    <span>
                      {tr(
                        lang,
                        'Hội thoại mẫu A / B (nhấn loa để nghe từng câu)',
                        'Sample A / B Dialogues (tap speaker to listen)'
                      )}
                    </span>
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
                                      ? 'bg-[#10B981] text-white'
                                      : 'bg-[#3B82F6] text-white'
                                  }`}
                                >
                                  {line.speaker}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="font-hanzi text-base font-bold text-[#1E293B]">
                                    {line.hanzi}
                                  </p>
                                  <p className="text-xs font-semibold text-[#10B981]">
                                    {line.pinyin}
                                  </p>
                                  <p className="mt-0.5 text-xs text-[#64748B]">{line.meaning}</p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleSpeak(line.hanzi)}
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

          {/* VOCABULARY GRID */}
          {(vocabSectionView === 'both' || vocabSectionView === 'vocab') && (
            <section className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-base font-extrabold text-[#1E293B]">
                  {tr(lang, 'Danh sách từ vựng', 'Vocabulary List')} ({searchedWords.length})
                </h3>
                <span className="text-xs text-[#64748B]">
                  {tr(
                    lang,
                    'Bấm ★ để đánh dấu từ khó · Bấm thẻ để xem chi tiết',
                    'Tap ★ to star tricky words · Tap card for details'
                  )}
                </span>
              </div>

              {searchedWords.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] px-6 py-14 text-center">
                  <Search className="h-10 w-10 text-[#CBD5E1]" />
                  <h4 className="mt-3 text-base font-bold text-[#1E293B]">
                    {tr(lang, 'Không tìm thấy từ vựng phù hợp', 'No matching words found')}
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedLesson('all');
                    }}
                    className="mt-4 rounded-[10px] bg-[#10B981] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#059669]"
                  >
                    {tr(lang, 'Đặt lại bộ lọc', 'Reset Filters')}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                  {searchedWords.map((word) => {
                    const isStarred = savedWordSet.has(word.id);
                    return (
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
                        className="saas-card-interactive group flex cursor-pointer flex-col justify-between p-4 focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            {tr(lang, `Bài ${word.lesson}`, `L${word.lesson}`)}
                          </span>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => handleSpeak(word.hanzi, e)}
                              title={tr(lang, 'Nghe phát âm', 'Listen')}
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] transition hover:border-[#10B981] hover:bg-emerald-50 hover:text-emerald-700"
                            >
                              <Volume2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleWordBookmark?.(word.id);
                              }}
                              title={
                                isStarred
                                  ? tr(lang, 'Bỏ dấu ★', 'Remove ★')
                                  : tr(lang, 'Đánh dấu ★ vào Kho từ', 'Star ★ to Word Vault')
                              }
                              className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                                isStarred
                                  ? 'border-amber-300 bg-amber-50 text-amber-500'
                                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8] hover:border-amber-300 hover:text-amber-500'
                              }`}
                            >
                              <Star
                                className={`h-4 w-4 ${isStarred ? 'fill-amber-400' : ''}`}
                              />
                            </button>
                          </div>
                        </div>

                        <div className="my-3 text-center">
                          <div className="font-hanzi text-3xl font-bold tracking-wide text-[#1E293B] transition-colors group-hover:text-[#059669]">
                            {word.hanzi}
                          </div>
                          <div className="mt-1 text-sm font-bold">
                            <TonePinyin text={word.pinyin} />
                          </div>
                          <p className="mt-1.5 line-clamp-2 text-sm font-semibold text-[#334155]">
                            {word.meaning}
                          </p>
                        </div>

                        {word.example_hanzi && (
                          <div className="border-t border-[#F1F5F9] pt-2.5 text-center">
                            <p className="truncate font-hanzi text-xs font-medium text-[#64748B]">
                              {tr(lang, 'VD:', 'Ex:')} {word.example_hanzi}
                            </p>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* SUB-MODE: ROADMAP */}
      {activeSubMode === 'roadmap' && (
        <RoadmapTab
          words={words}
          lang={lang}
          hskVersion={hskVersion}
          progress={progress}
          bookmarks={bookmarks}
          onToggleWordBookmark={onToggleWordBookmark}
          onToggleDayComplete={onToggleDayComplete}
          onPracticeDayInBattle={onPracticeDayInBattle}
        />
      )}

      {/* SUB-MODE 2: FLASHCARDS (SRS) */}
      {activeSubMode === 'flashcard' && (
        <FlashcardMode
          words={lessonWords}
          scopeLabel={scopeLabel}
          lang={lang}
          savedWordIds={bookmarks.wordIds}
          onToggleWordBookmark={onToggleWordBookmark}
          srsMap={srsMap}
          onRateSrs={onRateSrs}
          initialDueOnly={dueOnlyFlag}
          onOpenWriter={setWritingWord}
        />
      )}

      {/* SUB-MODE 2B: DICTATION (PINYIN + HANZI TILES) */}
      {activeSubMode === 'dictation' && (
        <DictationMode
          words={lessonWords}
          lang={lang}
          savedWordIds={bookmarks.wordIds}
          onToggleWordBookmark={onToggleWordBookmark}
          onRecordMistake={onRecordMistake}
          onComplete={onPracticeComplete}
        />
      )}

      {/* SUB-MODE 3: PRACTICE & LISTENING */}
      {activeSubMode === 'practice' && (
        <PracticeQuizMode
          words={lessonWords}
          selectedLesson={selectedLesson}
          lessonsData={localizedLessons}
          lang={lang}
          savedWordIds={bookmarks.wordIds}
          onToggleWordBookmark={onToggleWordBookmark}
          onRecordMistake={onRecordMistake}
          onComplete={onPracticeComplete}
        />
      )}

      {/* SUB-MODE 4: WORD MATCHING */}
      {activeSubMode === 'matching' && (
        <MatchingGameMode
          words={lessonWords}
          lang={lang}
          savedWordIds={bookmarks.wordIds}
          onToggleWordBookmark={onToggleWordBookmark}
        />
      )}

      {/* SUB-MODE 5: UNIFIED WORD VAULT (STARRED / MISTAKES / SRS) */}
      {activeSubMode === 'vault' && (
        <MyListTab
          words={words}
          bookmarks={bookmarks}
          srsMap={srsMap}
          lang={lang}
          onToggleWordBookmark={onToggleWordBookmark}
          onToggleSentenceBookmark={onToggleSentenceBookmark}
          onBattleSavedWords={onBattleSavedWords}
          onOpenSrsFlashcards={(dueOnly) => {
            setDueOnlyFlag(Boolean(dueOnly));
            setSelectedLesson('all');
            setActiveSubMode('flashcard');
          }}
        />
      )}

      {/* Word Detail Modal */}
      {activeWord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
          onClick={() => setActiveWord(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-[16px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#ECFDF5] px-2.5 py-1 text-xs font-bold text-[#059669]">
                  {tr(lang, `Bài ${activeWord.lesson}`, `Lesson ${activeWord.lesson}`)}
                </span>
                <span className="text-xs font-medium text-[#64748B]">
                  {getLessonTitle(activeWord.lesson, lang)}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleWordBookmark?.(activeWord.id)}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                    savedWordSet.has(activeWord.id)
                      ? 'border-amber-300 bg-amber-50 text-amber-500'
                      : 'border-[#E2E8F0] text-[#94A3B8] hover:border-amber-300 hover:text-amber-500'
                  }`}
                  title={tr(lang, 'Đánh dấu ★', 'Star ★')}
                >
                  <Star
                    className={`h-4 w-4 ${
                      savedWordSet.has(activeWord.id) ? 'fill-amber-400' : ''
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveWord(null)}
                  className="rounded-lg p-1.5 text-[#94A3B8] transition hover:bg-[#F1F5F9] hover:text-[#1E293B]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-col items-center rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-5 text-center">
              <h3 className="font-hanzi text-5xl font-bold text-[#1E293B]">{activeWord.hanzi}</h3>
              <p className="mt-2 text-lg font-bold">
                <TonePinyin text={activeWord.pinyin} />
              </p>
              <p className="mt-1 text-base font-medium text-[#334155]">{activeWord.meaning}</p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSpeak(activeWord.hanzi)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#059669]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>{tr(lang, 'Nghe phát âm', 'Pronounce')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = activeWord;
                    setActiveWord(null);
                    setWritingWord(target);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981] bg-white px-4 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
                >
                  <PenTool className="h-3.5 w-3.5" />
                  <span>{tr(lang, 'Tập viết nét', 'Practice Writing')}</span>
                </button>
              </div>
            </div>

            <div className="mt-4 rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  {tr(lang, 'Ví dụ minh họa', 'Example Sentence')}
                </span>
                {activeWord.example_hanzi && (
                  <button
                    type="button"
                    onClick={() => handleSpeak(activeWord.example_hanzi)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#475569] transition hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#059669]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>{tr(lang, 'Nghe câu', 'Listen')}</span>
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
      {/* Hanzi Stroke Writer Modal */}
      {writingWord && (
        <HanziWriterModal
          word={writingWord}
          lang={lang}
          onClose={() => setWritingWord(null)}
        />
      )}
    </div>
  );
}
