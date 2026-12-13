import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  PenTool,
  RotateCw,
  Shuffle,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import { preloadChineseAudio, speakChinese } from '../../utils/speech';
import { tr } from '../../data/i18n';
import { getDueWords } from '../../data/srsStore';
import TonePinyin from '../TonePinyin';

function shuffleArray(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function FlashcardMode({
  words = [],
  scopeLabel,
  lang = 'vi',
  savedWordIds = [],
  onToggleWordBookmark,
  srsMap = {},
  onRateSrs,
  initialDueOnly = false,
  onOpenWriter,
}) {
  const [deck, setDeck] = useState(() => words);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [onlyDue, setOnlyDue] = useState(initialDueOnly);
  const [sessionDoneCount, setSessionDoneCount] = useState(0);

  const savedSet = useMemo(() => new Set(savedWordIds), [savedWordIds]);
  const displayScopeLabel = scopeLabel || tr(lang, 'Toàn bộ HSK 1', 'All HSK 1');

  useEffect(() => {
    setOnlyDue(initialDueOnly);
  }, [initialDueOnly]);

  const dueWords = useMemo(() => getDueWords(words, srsMap), [words, srsMap]);

  // Sync deck when scope words or due filter changes
  useEffect(() => {
    const base = onlyDue ? dueWords : words;
    setDeck(base);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsShuffled(false);
  }, [words, onlyDue]); // intentionally not resetting on every srsMap rating to keep smooth session flow

  const safeIndex = deck.length > 0 ? Math.min(currentIndex, deck.length - 1) : 0;
  const currentWord = deck[safeIndex] || null;
  const isCurrentStarred = currentWord ? savedSet.has(currentWord.id) : false;
  const currentSrs = currentWord ? srsMap[currentWord.id] : null;

  // Preload current + next flashcard MP3s for instant playback
  useEffect(() => {
    const toPreload = [];
    if (currentWord) {
      toPreload.push(currentWord.hanzi, currentWord.example_hanzi);
    }
    const nextWord = deck.length > 1 ? deck[(safeIndex + 1) % deck.length] : null;
    if (nextWord) {
      toPreload.push(nextWord.hanzi);
    }
    if (toPreload.length > 0) preloadChineseAudio(toPreload);
  }, [currentWord, deck, safeIndex]);

  const masteredInScope = useMemo(() => {
    let count = 0;
    for (const w of words) {
      if (srsMap[w.id]?.intervalDays >= 3) count += 1;
    }
    return count;
  }, [words, srsMap]);

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const handlePrev = useCallback(() => {
    if (deck.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + deck.length) % deck.length);
  }, [deck.length]);

  const handleNext = useCallback(() => {
    if (deck.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % deck.length);
  }, [deck.length]);

  const handleShuffle = useCallback(() => {
    setIsFlipped(false);
    setDeck((prev) => shuffleArray(prev));
    setCurrentIndex(0);
    setIsShuffled(true);
  }, []);

  const handleResetOrder = useCallback(() => {
    setIsFlipped(false);
    setDeck(onlyDue ? dueWords : words);
    setCurrentIndex(0);
    setIsShuffled(false);
  }, [words, dueWords, onlyDue]);

  // SRS 4-button rating handler
  const handleRate = useCallback(
    (rating) => {
      if (!currentWord) return;
      onRateSrs?.(currentWord.id, rating);
      setSessionDoneCount((c) => c + 1);
      setIsFlipped(false);

      if (rating === 'again') {
        // Re-queue current card 2 positions later for immediate reinforcement
        setDeck((prev) => {
          if (prev.length <= 1) return prev;
          const copy = [...prev];
          const [card] = copy.splice(safeIndex, 1);
          const insertAt = Math.min(copy.length, safeIndex + 2);
          copy.splice(insertAt, 0, card);
          return copy;
        });
      } else if (onlyDue) {
        // Remove completed card from due queue
        setDeck((prev) => prev.filter((_, idx) => idx !== safeIndex));
        setCurrentIndex((prev) => Math.max(0, Math.min(prev, deck.length - 2)));
      } else if (deck.length > 1) {
        setCurrentIndex((prev) => (prev + 1) % deck.length);
      }
    },
    [currentWord, onRateSrs, safeIndex, onlyDue, deck.length]
  );

  // Keyboard shortcuts: Space to flip, ArrowLeft/ArrowRight to navigate, 1-4 to rate SRS
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleFlip();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === '1') {
        handleRate('again');
      } else if (e.key === '2') {
        handleRate('hard');
      } else if (e.key === '3') {
        handleRate('good');
      } else if (e.key === '4') {
        handleRate('easy');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleFlip, handleNext, handlePrev, handleRate]);

  const handleSpeak = (text, e) => {
    if (e) e.stopPropagation();
    if (!text) return;
    speakChinese(text);
  };

  if (words.length === 0) {
    return (
      <div className="rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center shadow-sm">
        <p className="text-base font-bold text-[#1E293B]">
          {tr(lang, 'Không có từ vựng trong phạm vi này', 'No vocabulary in this scope')}
        </p>
      </div>
    );
  }

  const progressPct =
    deck.length > 0 ? Math.round(((safeIndex + 1) / deck.length) * 100) : 100;

  const srsButtons = [
    {
      id: 'again',
      keyHint: '1',
      label: tr(lang, 'Quên', 'Again'),
      sub: tr(lang, 'Ôn ngay', 'Now'),
      cls: 'border-rose-200 bg-rose-50 text-rose-700 hover:border-rose-400 hover:bg-rose-100',
    },
    {
      id: 'hard',
      keyHint: '2',
      label: tr(lang, 'Khó', 'Hard'),
      sub: tr(lang, '1 ngày', '1 day'),
      cls: 'border-amber-200 bg-amber-50 text-amber-700 hover:border-amber-400 hover:bg-amber-100',
    },
    {
      id: 'good',
      keyHint: '3',
      label: tr(lang, 'Tốt', 'Good'),
      sub: tr(lang, '3 ngày', '3 days'),
      cls: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-400 hover:bg-emerald-100',
    },
    {
      id: 'easy',
      keyHint: '4',
      label: tr(lang, 'Dễ', 'Easy'),
      sub: tr(lang, '7 ngày', '7 days'),
      cls: 'border-sky-200 bg-sky-50 text-sky-700 hover:border-sky-400 hover:bg-sky-100',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Top Stats & SRS Filter Controls */}
      <div className="rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#059669]">
              <Sparkles className="h-3.5 w-3.5" />
              {displayScopeLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-[#475569]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
              {tr(lang, 'Nhớ tốt:', 'Mastered:')}{' '}
              <strong className="text-[#1E293B]">{masteredInScope}</strong> / {words.length}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
              <Clock className="h-3.5 w-3.5" />
              {tr(lang, `Đến hạn ôn: ${dueWords.length}`, `Due today: ${dueWords.length}`)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyDue((prev) => !prev)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                onlyDue
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'border border-[#E2E8F0] bg-white text-[#475569] hover:border-amber-300 hover:bg-amber-50'
              }`}
            >
              {onlyDue
                ? tr(lang, `Đang ôn từ đến hạn (${deck.length})`, `Reviewing Due (${deck.length})`)
                : tr(lang, `Ôn từ đến hạn (${dueWords.length})`, `Due Only (${dueWords.length})`)}
            </button>

            <button
              type="button"
              onClick={handleShuffle}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                isShuffled
                  ? 'border border-[#10B981] bg-[#ECFDF5] text-[#059669]'
                  : 'border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
              }`}
            >
              <Shuffle className="h-3.5 w-3.5" />
              {tr(lang, 'Xáo trộn', 'Shuffle')}
            </button>

            {isShuffled && (
              <button
                type="button"
                onClick={handleResetOrder}
                className="rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#64748B] transition hover:bg-[#F8FAFC] hover:text-[#1E293B]"
              >
                {tr(lang, 'Theo thứ tự', 'Reset order')}
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#64748B]">
            <span>
              {tr(lang, 'Thẻ', 'Card')}{' '}
              <span className="text-[#1E293B]">
                {deck.length > 0 ? safeIndex + 1 : 0} / {deck.length}
              </span>
              {sessionDoneCount > 0 && (
                <span className="ml-2 text-[#059669]">
                  · {tr(lang, `Đã ôn phiên này: ${sessionDoneCount}`, `Rated this session: ${sessionDoneCount}`)}
                </span>
              )}
            </span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
            <div
              className="h-full rounded-full bg-[#10B981] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Empty due state */}
      {!currentWord ? (
        <div className="flex flex-col items-center justify-center rounded-[16px] border border-[#E2E8F0] bg-[#FFFFFF] px-6 py-14 text-center shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ECFDF5] text-[#10B981]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-lg font-extrabold text-[#1E293B]">
            {tr(
              lang,
              'Tuyệt vời! Bạn đã ôn xong hết các từ đến hạn hôm nay!',
              'Awesome! You have finished all SRS cards due today!'
            )}
          </h3>
          <p className="mt-1 text-sm text-[#64748B]">
            {tr(
              lang,
              'Bấm nút bên dưới để tiếp tục học thêm thẻ mới và lên lịch ôn SRS.',
              'Click below to study new flashcards and schedule them into SRS.'
            )}
          </p>
          <button
            type="button"
            onClick={() => setOnlyDue(false)}
            className="mt-5 rounded-[10px] bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#059669]"
          >
            {tr(lang, 'Học toàn bộ bộ thẻ', 'Study Full Deck')}
          </button>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-2xl">
          {/* 3D Flip Card */}
          <div
            onClick={handleFlip}
            role="button"
            tabIndex={0}
            aria-label={tr(lang, 'Nhấn để lật thẻ flashcard', 'Click to flip flashcard')}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleFlip();
              }
            }}
            className="group cursor-pointer select-none focus:outline-none"
            style={{ perspective: '1200px' }}
          >
            <div
              className="relative h-[330px] w-full transition-transform duration-500 sm:h-[350px]"
              style={{
                transformStyle: 'preserve-3d',
                transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              }}
            >
              {/* FRONT FACE */}
              <div
                className="absolute inset-0 flex flex-col justify-between rounded-[18px] border-2 border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-md transition-colors group-hover:border-[#10B981]/60 sm:p-8"
                style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-bold text-[#475569]">
                      {tr(lang, `Bài ${currentWord.lesson}`, `Lesson ${currentWord.lesson}`)}
                    </span>
                    {currentWord.version === '3.0' && (
                      <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-600">
                        HSK 3.0
                      </span>
                    )}
                    {currentSrs && (
                      <span className="rounded-full bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-bold text-[#059669]">
                        {currentSrs.intervalDays === 0
                          ? tr(lang, 'Ôn lại ngay', 'Reviewing')
                          : tr(lang, `Chu kỳ ${currentSrs.intervalDays} ngày`, `${currentSrs.intervalDays}d interval`)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {onOpenWriter && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenWriter(currentWord);
                        }}
                        title={tr(lang, 'Tập viết nét chữ Hán', 'Practice Stroke Order')}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-bold text-[#334155] transition hover:border-[#10B981] hover:bg-emerald-50 hover:text-emerald-700"
                      >
                        <PenTool className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">{tr(lang, 'Viết', 'Write')}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => handleSpeak(currentWord.hanzi, e)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#334155] transition hover:border-[#10B981] hover:bg-emerald-50 hover:text-emerald-700"
                    >
                      <Volume2 className="h-4 w-4" />
                      <span>{tr(lang, 'Nghe', 'Listen')}</span>
                    </button>

                    {onToggleWordBookmark && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWordBookmark(currentWord.id);
                        }}
                        title={
                          isCurrentStarred
                            ? tr(lang, 'Bỏ dấu ★', 'Remove ★')
                            : tr(lang, 'Đánh dấu ★', 'Star ★')
                        }
                        className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                          isCurrentStarred
                            ? 'border-amber-300 bg-amber-50 text-amber-500'
                            : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8] hover:border-amber-300 hover:text-amber-500'
                        }`}
                      >
                        <Star className={`h-4 w-4 ${isCurrentStarred ? 'fill-amber-400' : ''}`} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center text-center">
                  <div className="font-hanzi text-6xl font-bold tracking-wider text-[#1E293B] sm:text-7xl">
                    {currentWord.hanzi}
                  </div>
                  <div className="mt-4 text-xl font-bold sm:text-2xl">
                    <TonePinyin text={currentWord.pinyin} />
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs font-medium text-[#94A3B8]">
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>
                    {tr(
                      lang,
                      'Nhấn thẻ hoặc phím Space để lật xem nghĩa & đánh giá SRS',
                      'Tap card or press Space to flip & rate memory'
                    )}
                  </span>
                </div>
              </div>

              {/* BACK FACE */}
              <div
                className="absolute inset-0 flex flex-col justify-between rounded-[18px] border-2 border-[#10B981] bg-[#FFFFFF] p-6 shadow-md sm:p-8"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#059669]">
                      {tr(lang, 'Nghĩa & Ví dụ', 'Meaning & Example')}
                    </span>
                    <span className="font-hanzi text-sm font-bold text-[#1E293B]">
                      {currentWord.hanzi}
                    </span>
                    <span className="text-xs font-semibold text-[#10B981]">
                      {currentWord.pinyin}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {onToggleWordBookmark && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWordBookmark(currentWord.id);
                        }}
                        className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                          isCurrentStarred
                            ? 'border-amber-300 bg-amber-50 text-amber-500'
                            : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8] hover:border-amber-300 hover:text-amber-500'
                        }`}
                      >
                        <Star className={`h-4 w-4 ${isCurrentStarred ? 'fill-amber-400' : ''}`} />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => handleSpeak(currentWord.hanzi, e)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] transition hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#059669]"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="my-2 text-center">
                  <div className="text-2xl font-extrabold text-[#1E293B] sm:text-3xl">
                    {currentWord.meaning}
                  </div>
                </div>

                <div className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      {tr(lang, 'Câu ví dụ', 'Example Sentence')}
                    </span>
                    {currentWord.example_hanzi && (
                      <button
                        type="button"
                        onClick={(e) => handleSpeak(currentWord.example_hanzi, e)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981] px-3 py-1 text-xs font-semibold text-white transition hover:bg-[#059669]"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>{tr(lang, 'Nghe ví dụ', 'Play example')}</span>
                      </button>
                    )}
                  </div>
                  <p className="mt-2 font-hanzi text-xl font-bold text-[#1E293B]">
                    {currentWord.example_hanzi}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#059669]">
                    {currentWord.example_pinyin}
                  </p>
                  <p className="mt-1 text-sm text-[#475569]">{currentWord.example_meaning}</p>
                </div>
              </div>
            </div>
          </div>

          {/* GVocab SRS 4-Button Memory Rating Bar */}
          <div className="mt-4 rounded-[14px] border border-[#E2E8F0] bg-white p-3.5 shadow-sm">
            <p className="mb-2.5 text-center text-xs font-bold text-[#64748B]">
              {tr(
                lang,
                'Đánh giá trí nhớ SRS (lịch ôn lặp lại ngắt quãng):',
                'SRS Memory Rating (Spaced Repetition):'
              )}
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {srsButtons.map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => handleRate(btn.id)}
                  className={`flex flex-col items-center rounded-[10px] border px-3 py-2.5 transition active:scale-[0.98] ${btn.cls}`}
                >
                  <span className="text-sm font-extrabold">{btn.label}</span>
                  <span className="mt-0.5 text-[11px] font-semibold opacity-85">{btn.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Prev / Flip / Next Navigation */}
          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handlePrev}
              disabled={deck.length <= 1}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#334155] shadow-sm transition hover:border-[#CBD5E1] hover:bg-[#F8FAFC] disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>{tr(lang, 'Thẻ trước', 'Prev')}</span>
            </button>

            <button
              type="button"
              onClick={handleFlip}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#334155] shadow-sm transition hover:border-[#10B981] hover:text-[#059669]"
            >
              <RotateCw className="h-4 w-4" />
              <span>{tr(lang, 'Lật thẻ', 'Flip')}</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={deck.length <= 1}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#334155] shadow-sm transition hover:border-[#CBD5E1] hover:bg-[#F8FAFC] disabled:opacity-50"
            >
              <span>{tr(lang, 'Thẻ tiếp', 'Next')}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-2.5 text-center text-xs text-[#94A3B8]">
            {tr(lang, 'Phím tắt:', 'Shortcuts:')} <kbd className="rounded border border-[#E2E8F0] bg-white px-1.5 py-0.5 font-mono text-[11px]">Space</kbd>{' '}
            {tr(lang, 'lật thẻ', 'flip')} · <kbd className="rounded border border-[#E2E8F0] bg-white px-1.5 py-0.5 font-mono text-[11px]">1–4</kbd>{' '}
            {tr(lang, 'chấm điểm SRS', 'rate SRS')}
          </p>
        </div>
      )}
    </div>
  );
}
