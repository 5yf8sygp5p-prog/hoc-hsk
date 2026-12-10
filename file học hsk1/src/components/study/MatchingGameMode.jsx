import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  RefreshCw,
  Sparkles,
  Target,
  Trophy,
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

function formatTimer(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function MatchingGameMode({ words = [] }) {
  const [pairOption, setPairOption] = useState(6); // 6 | 8
  const [leftCards, setLeftCards] = useState([]);
  const [rightCards, setRightCards] = useState([]);
  const [selectedLeftId, setSelectedLeftId] = useState(null);
  const [selectedRightId, setSelectedRightId] = useState(null);
  const [matchedIds, setMatchedIds] = useState(() => new Set());
  const [wrongPair, setWrongPair] = useState(null); // { leftId, rightId } | null
  const [moves, setMoves] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  const actualPairCount = Math.min(pairOption, words.length);
  const isVictory = actualPairCount > 0 && matchedIds.size === actualPairCount;

  const startNewRound = useCallback(
    (targetPairs = pairOption) => {
      const count = Math.min(targetPairs, words.length);
      const picked = shuffleArray(words).slice(0, count);
      setLeftCards(shuffleArray(picked));
      setRightCards(shuffleArray(picked));
      setSelectedLeftId(null);
      setSelectedRightId(null);
      setMatchedIds(new Set());
      setWrongPair(null);
      setMoves(0);
      setElapsedSeconds(0);
      setTimerActive(false);
    },
    [words, pairOption]
  );

  // Re-initialize whenever words or pairOption changes
  useEffect(() => {
    startNewRound(pairOption);
  }, [words, pairOption, startNewRound]);

  // Live timer
  useEffect(() => {
    if (!timerActive || isVictory) return undefined;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerActive, isVictory]);

  const checkMatch = (leftId, rightId) => {
    setMoves((prev) => prev + 1);
    if (leftId === rightId) {
      const matchedWord = leftCards.find((w) => w.id === leftId);
      if (matchedWord) {
        speakChinese(matchedWord.hanzi);
      }
      setMatchedIds((prev) => {
        const next = new Set(prev);
        next.add(leftId);
        return next;
      });
      setSelectedLeftId(null);
      setSelectedRightId(null);
    } else {
      setWrongPair({ leftId, rightId });
      window.setTimeout(() => {
        setWrongPair(null);
        setSelectedLeftId(null);
        setSelectedRightId(null);
      }, 480);
    }
  };

  const handleSelectLeft = (wordId) => {
    if (wrongPair || matchedIds.has(wordId)) return;
    if (!timerActive) setTimerActive(true);

    if (selectedLeftId === wordId) {
      setSelectedLeftId(null);
      return;
    }

    if (selectedRightId !== null) {
      setSelectedLeftId(wordId);
      checkMatch(wordId, selectedRightId);
    } else {
      setSelectedLeftId(wordId);
    }
  };

  const handleSelectRight = (wordId) => {
    if (wrongPair || matchedIds.has(wordId)) return;
    if (!timerActive) setTimerActive(true);

    if (selectedRightId === wordId) {
      setSelectedRightId(null);
      return;
    }

    if (selectedLeftId !== null) {
      setSelectedRightId(wordId);
      checkMatch(selectedLeftId, wordId);
    } else {
      setSelectedRightId(wordId);
    }
  };

  if (words.length < 2) {
    return (
      <div className="rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center shadow-sm">
        <p className="text-base font-bold text-[#1E293B]">
          Cần ít nhất 2 từ vựng để chơi Mini-game Nối từ
        </p>
        <p className="mt-1 text-sm text-[#64748B]">Vui lòng chọn một phạm vi bài học khác.</p>
      </div>
    );
  }

  const accuracy = moves > 0 ? Math.min(100, Math.round((matchedIds.size / moves) * 100)) : 100;
  const progressPct =
    actualPairCount > 0 ? Math.round((matchedIds.size / actualPairCount) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Inline keyframe for wrong-pair shake */}
      <style>{`
        @keyframes matchShake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        .animate-match-shake {
          animation: matchShake 0.42s ease-in-out;
        }
      `}</style>

      {/* Top Controls & Live Stats */}
      <div className="rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Pair Count Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#64748B]">Số cặp:</span>
            <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
              {[6, 8].map((count) => {
                const disabled = words.length < count && count === 8 && words.length <= 6;
                return (
                  <button
                    key={count}
                    type="button"
                    disabled={disabled}
                    onClick={() => setPairOption(count)}
                    className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                      pairOption === count
                        ? 'bg-[#10B981] text-white shadow-sm'
                        : 'text-[#475569] hover:text-[#1E293B]'
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                  >
                    {count} cặp
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Stats */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-bold text-[#1E293B]">
              <Clock className="h-3.5 w-3.5 text-[#10B981]" />
              {formatTimer(elapsedSeconds)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#059669]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Đã nối: {matchedIds.size}/{actualPairCount}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-[#475569]">
              <Target className="h-3.5 w-3.5 text-[#64748B]" />
              Lượt: {moves} ({accuracy}%)
            </span>
            <button
              type="button"
              onClick={() => startNewRound(pairOption)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-3 py-1 text-xs font-semibold text-[#475569] transition hover:border-[#10B981] hover:text-[#059669]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Ván mới
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
          <div
            className="h-full rounded-full bg-[#10B981] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Victory Banner */}
      {isVictory && (
        <div className="flex flex-col items-center justify-between gap-4 rounded-[14px] border-2 border-[#10B981] bg-[#ECFDF5] p-5 sm:flex-row">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#10B981] text-white shadow-sm">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#065F46]">
                Hoàn thành xuất sắc! Đã nối đúng {actualPairCount}/{actualPairCount} cặp
              </h3>
              <p className="text-sm font-medium text-[#047857]">
                Thời gian: <strong>{formatTimer(elapsedSeconds)}</strong> · Số lượt thử:{' '}
                <strong>{moves}</strong> · Độ chính xác: <strong>{accuracy}%</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => startNewRound(pairOption)}
            className="inline-flex shrink-0 items-center gap-2 rounded-[10px] bg-[#10B981] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#059669]"
          >
            <Sparkles className="h-4 w-4" />
            Chơi ván mới
          </button>
        </div>
      )}

      {/* Matching Board: 2 Columns */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Left Column: Hanzi */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Cột 1 · Chữ Hán (Hanzi)
            </h3>
            <span className="text-xs text-[#94A3B8]">Chọn 1 thẻ bên trái</span>
          </div>

          <div className="space-y-2.5">
            {leftCards.map((word) => {
              const isMatched = matchedIds.has(word.id);
              const isSelected = selectedLeftId === word.id;
              const isWrong = wrongPair?.leftId === word.id;

              let cardStyle =
                'border-[#E2E8F0] bg-[#FFFFFF] text-[#1E293B] hover:border-[#10B981]/70 hover:bg-[#F8FAFC]';
              if (isMatched) {
                cardStyle = 'border-[#10B981] bg-[#ECFDF5] text-[#065F46] cursor-default';
              } else if (isWrong) {
                cardStyle =
                  'border-[#EF4444] bg-[#FEF2F2] text-[#991B1B] animate-match-shake';
              } else if (isSelected) {
                cardStyle =
                  'border-[#10B981] bg-[#ECFDF5]/60 text-[#065F46] ring-2 ring-[#10B981]/25';
              }

              return (
                <div
                  key={`left-${word.id}`}
                  role="button"
                  tabIndex={isMatched ? -1 : 0}
                  onClick={() => handleSelectLeft(word.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectLeft(word.id);
                    }
                  }}
                  className={`flex min-h-[70px] cursor-pointer items-center justify-between rounded-[12px] border-2 px-4 py-3 shadow-sm transition ${cardStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-hanzi text-2xl font-bold tracking-wide sm:text-3xl">
                      {word.hanzi}
                    </span>
                    {isMatched && <CheckCircle2 className="h-5 w-5 text-[#10B981]" />}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakChinese(word.hanzi);
                    }}
                    aria-label={`Nghe phát âm ${word.hanzi}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#64748B] transition hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#059669]"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Pinyin + Meaning */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Cột 2 · Pinyin & Nghĩa tiếng Việt
            </h3>
            <span className="text-xs text-[#94A3B8]">Nối với thẻ bên phải</span>
          </div>

          <div className="space-y-2.5">
            {rightCards.map((word) => {
              const isMatched = matchedIds.has(word.id);
              const isSelected = selectedRightId === word.id;
              const isWrong = wrongPair?.rightId === word.id;

              let cardStyle =
                'border-[#E2E8F0] bg-[#FFFFFF] text-[#1E293B] hover:border-[#10B981]/70 hover:bg-[#F8FAFC]';
              if (isMatched) {
                cardStyle = 'border-[#10B981] bg-[#ECFDF5] text-[#065F46] cursor-default';
              } else if (isWrong) {
                cardStyle =
                  'border-[#EF4444] bg-[#FEF2F2] text-[#991B1B] animate-match-shake';
              } else if (isSelected) {
                cardStyle =
                  'border-[#10B981] bg-[#ECFDF5]/60 text-[#065F46] ring-2 ring-[#10B981]/25';
              }

              return (
                <button
                  key={`right-${word.id}`}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handleSelectRight(word.id)}
                  className={`flex min-h-[70px] w-full items-center justify-between rounded-[12px] border-2 px-4 py-3 text-left shadow-sm transition ${cardStyle}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-[#10B981]">{word.pinyin}</div>
                    <div className="mt-0.5 text-sm font-semibold text-[#1E293B]">
                      {word.meaning}
                    </div>
                  </div>
                  {isMatched && <CheckCircle2 className="ml-2 h-5 w-5 shrink-0 text-[#10B981]" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
