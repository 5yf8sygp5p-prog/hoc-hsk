import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { speakChinese } from '../../utils/speech';

function shuffleArray(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function FlashcardMode({ words = [], scopeLabel = 'Toàn bộ HSK 1' }) {
  const [deck, setDeck] = useState(() => words);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [masteredIds, setMasteredIds] = useState(() => new Set());
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);

  // Sync deck when scope words change
  useEffect(() => {
    setDeck(words);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsShuffled(false);
    setOnlyUnmastered(false);
  }, [words]);

  const visibleDeck = useMemo(() => {
    if (!onlyUnmastered) return deck;
    return deck.filter((w) => !masteredIds.has(w.id));
  }, [deck, onlyUnmastered, masteredIds]);

  const safeIndex = visibleDeck.length > 0 ? Math.min(currentIndex, visibleDeck.length - 1) : 0;
  const currentWord = visibleDeck[safeIndex] || null;

  const masteredInScope = useMemo(() => {
    let count = 0;
    for (const w of words) {
      if (masteredIds.has(w.id)) count += 1;
    }
    return count;
  }, [words, masteredIds]);

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const handlePrev = useCallback(() => {
    if (visibleDeck.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + visibleDeck.length) % visibleDeck.length);
  }, [visibleDeck.length]);

  const handleNext = useCallback(() => {
    if (visibleDeck.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % visibleDeck.length);
  }, [visibleDeck.length]);

  const handleShuffle = useCallback(() => {
    setIsFlipped(false);
    setDeck((prev) => shuffleArray(prev));
    setCurrentIndex(0);
    setIsShuffled(true);
  }, []);

  const handleResetOrder = useCallback(() => {
    setIsFlipped(false);
    setDeck(words);
    setCurrentIndex(0);
    setIsShuffled(false);
  }, [words]);

  const handleToggleMastered = useCallback(() => {
    if (!currentWord) return;
    setMasteredIds((prev) => {
      const next = new Set(prev);
      if (next.has(currentWord.id)) {
        next.delete(currentWord.id);
      } else {
        next.add(currentWord.id);
      }
      return next;
    });
  }, [currentWord]);

  // Keyboard shortcuts: Space to flip, ArrowLeft / ArrowRight to navigate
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
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleFlip, handleNext, handlePrev]);

  const handleSpeak = (text, e) => {
    if (e) e.stopPropagation();
    if (!text) return;
    speakChinese(text);
  };

  if (words.length === 0) {
    return (
      <div className="rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center shadow-sm">
        <p className="text-base font-bold text-[#1E293B]">Không có từ vựng trong phạm vi này</p>
        <p className="mt-1 text-sm text-[#64748B]">Vui lòng chọn một bài học khác ở thanh phía trên.</p>
      </div>
    );
  }

  const isCurrentMastered = currentWord ? masteredIds.has(currentWord.id) : false;
  const progressPct =
    visibleDeck.length > 0 ? Math.round(((safeIndex + 1) / visibleDeck.length) * 100) : 100;

  return (
    <div className="space-y-5">
      {/* Top Stats & Deck Controls */}
      <div className="rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#059669]">
              <Sparkles className="h-3.5 w-3.5" />
              {scopeLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-[#475569]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
              Đã thuộc: <strong className="text-[#1E293B]">{masteredInScope}</strong> / {words.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setOnlyUnmastered((prev) => !prev);
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                onlyUnmastered
                  ? 'bg-[#10B981] text-white shadow-sm'
                  : 'border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
              }`}
            >
              {onlyUnmastered ? 'Đang lọc: Chưa thuộc' : 'Chỉ ôn từ chưa thuộc'}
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
              Xáo trộn
            </button>

            {isShuffled && (
              <button
                type="button"
                onClick={handleResetOrder}
                className="rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#64748B] transition hover:bg-[#F8FAFC] hover:text-[#1E293B]"
              >
                Theo thứ tự
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#64748B]">
            <span>
              Thẻ{' '}
              <span className="text-[#1E293B]">
                {visibleDeck.length > 0 ? safeIndex + 1 : 0} / {visibleDeck.length}
              </span>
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

      {/* Empty state when all words are mastered & filter is active */}
      {!currentWord ? (
        <div className="flex flex-col items-center justify-center rounded-[16px] border border-[#E2E8F0] bg-[#FFFFFF] px-6 py-14 text-center shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ECFDF5] text-[#10B981]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-lg font-extrabold text-[#1E293B]">
            Xuất sắc! Bạn đã thuộc hết tất cả thẻ trong phạm vi này
          </h3>
          <p className="mt-1 text-sm text-[#64748B]">
            Tắt bộ lọc &ldquo;Chỉ ôn từ chưa thuộc&rdquo; để xem lại toàn bộ bộ thẻ.
          </p>
          <button
            type="button"
            onClick={() => {
              setOnlyUnmastered(false);
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className="mt-5 rounded-[10px] bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#059669]"
          >
            Xem lại toàn bộ bộ thẻ
          </button>
        </div>
      ) : (
        <>
          {/* 3D Flip Card Stage */}
          <div className="mx-auto w-full max-w-2xl">
            <div
              onClick={handleFlip}
              role="button"
              tabIndex={0}
              aria-label="Nhấn để lật thẻ flashcard"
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
                className="relative h-[340px] w-full transition-transform duration-500 sm:h-[360px]"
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
                        Bài {currentWord.lesson}
                      </span>
                      {isCurrentMastered && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-xs font-bold text-[#059669]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Đã thuộc
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleSpeak(currentWord.hanzi, e)}
                      aria-label={`Nghe phát âm ${currentWord.hanzi}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-1.5 text-xs font-semibold text-[#334155] transition hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#059669]"
                    >
                      <Volume2 className="h-4 w-4" />
                      <span>Nghe phát âm</span>
                    </button>
                  </div>

                  <div className="flex flex-col items-center justify-center text-center">
                    <div className="font-hanzi text-6xl font-bold tracking-wider text-[#1E293B] sm:text-7xl">
                      {currentWord.hanzi}
                    </div>
                    <div className="mt-4 text-xl font-bold text-[#10B981] sm:text-2xl">
                      {currentWord.pinyin}
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-xs font-medium text-[#94A3B8]">
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>Nhấn vào thẻ hoặc phím Space để lật xem nghĩa & ví dụ</span>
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
                        Nghĩa & Ví dụ
                      </span>
                      <span className="font-hanzi text-sm font-bold text-[#1E293B]">
                        {currentWord.hanzi}
                      </span>
                      <span className="text-xs font-semibold text-[#10B981]">
                        {currentWord.pinyin}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleSpeak(currentWord.hanzi, e)}
                      aria-label={`Nghe phát âm ${currentWord.hanzi}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] transition hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#059669]"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="my-2 text-center">
                    <div className="text-2xl font-extrabold text-[#1E293B] sm:text-3xl">
                      {currentWord.meaning}
                    </div>
                  </div>

                  {/* Example Sentence Box */}
                  <div className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                        Câu ví dụ
                      </span>
                      {currentWord.example_hanzi && (
                        <button
                          type="button"
                          onClick={(e) => handleSpeak(currentWord.example_hanzi, e)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981] px-3 py-1 text-xs font-semibold text-white transition hover:bg-[#059669]"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Nghe câu ví dụ</span>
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

            {/* Action Bar: Prev / Flip / Mastered / Next */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handlePrev}
                disabled={visibleDeck.length <= 1}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#334155] shadow-sm transition hover:border-[#CBD5E1] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Thẻ trước</span>
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleFlip}
                  className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#334155] shadow-sm transition hover:border-[#10B981] hover:text-[#059669]"
                >
                  <RotateCw className="h-4 w-4" />
                  <span>Lật thẻ</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleMastered}
                  className={`inline-flex items-center gap-1.5 rounded-[10px] px-4 py-2.5 text-sm font-semibold shadow-sm transition ${
                    isCurrentMastered
                      ? 'bg-[#10B981] text-white hover:bg-[#059669]'
                      : 'border border-[#10B981] bg-[#ECFDF5] text-[#059669] hover:bg-[#D1FAE5]'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{isCurrentMastered ? 'Đã thuộc ✓' : 'Đánh dấu đã thuộc'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleNext}
                disabled={visibleDeck.length <= 1}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#334155] shadow-sm transition hover:border-[#CBD5E1] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>Thẻ tiếp</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-center text-xs text-[#94A3B8]">
              Phím tắt: <kbd className="rounded border border-[#E2E8F0] bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#475569]">Space</kbd> lật thẻ ·{' '}
              <kbd className="rounded border border-[#E2E8F0] bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#475569]">←</kbd>{' '}
              <kbd className="rounded border border-[#E2E8F0] bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#475569]">→</kbd> chuyển thẻ
            </p>
          </div>
        </>
      )}
    </div>
  );
}
