import React, { useEffect, useMemo, useRef, useState } from 'react';
import HanziWriter from 'hanzi-writer';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  PenTool,
  Play,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { speakChinese } from '../../utils/speech';
import { tr } from '../../data/i18n';
import TonePinyin from '../TonePinyin';

export default function HanziWriterModal({ word, lang = 'vi', onClose }) {
  const chars = useMemo(() => {
    const raw = String(word?.hanzi || '');
    return raw.match(/[\u4e00-\u9fff]/g) || [];
  }, [word?.hanzi]);

  const [charIdx, setCharIdx] = useState(0);
  const [mode, setMode] = useState('quiz'); // 'animate' | 'quiz'
  const [completedChars, setCompletedChars] = useState(() => new Set());
  const [mistakes, setMistakes] = useState(0);
  const [loadError, setLoadError] = useState(false);

  const canvasHostRef = useRef(null);
  const writerRef = useRef(null);

  const activeChar = chars[charIdx] || chars[0] || '';

  useEffect(() => {
    setCharIdx(0);
    setCompletedChars(new Set());
    setMistakes(0);
    setLoadError(false);
  }, [word?.id]);

  useEffect(() => {
    if (!activeChar || !canvasHostRef.current) return undefined;
    const host = canvasHostRef.current;
    host.innerHTML = '';
    setLoadError(false);
    setMistakes(0);

    let cancelled = false;
    try {
      const writer = HanziWriter.create(host, activeChar, {
        width: 240,
        height: 240,
        padding: 14,
        showOutline: true,
        showCharacter: mode === 'animate',
        strokeAnimationSpeed: 1.1,
        delayBetweenStrokes: 260,
        strokeColor: '#1E293B',
        outlineColor: '#CBD5E1',
        drawingColor: '#10B981',
        drawingWidth: 16,
        highlightColor: '#F59E0B',
        showHintAfterMisses: 2,
        onLoadCharDataError: () => {
          if (!cancelled) setLoadError(true);
        },
      });
      writerRef.current = writer;

      if (mode === 'animate') {
        writer.animateCharacter();
      } else {
        writer.quiz({
          onMistake: () => {
            if (!cancelled) setMistakes((m) => m + 1);
          },
          onComplete: () => {
            if (cancelled) return;
            setCompletedChars((prev) => new Set(prev).add(charIdx));
            try {
              confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
            } catch {
              // ignore
            }
          },
        });
      }
    } catch {
      setLoadError(true);
    }

    return () => {
      cancelled = true;
      writerRef.current = null;
      host.innerHTML = '';
    };
  }, [activeChar, mode, charIdx]);

  if (!word) return null;

  const handleReplay = () => {
    if (!writerRef.current) return;
    if (mode === 'animate') {
      writerRef.current.animateCharacter();
    } else {
      setMistakes(0);
      writerRef.current.quiz({
        onMistake: () => setMistakes((m) => m + 1),
        onComplete: () => {
          setCompletedChars((prev) => new Set(prev).add(charIdx));
          try {
            confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
          } catch {
            // ignore
          }
        },
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md rounded-[20px] border border-[#E2E8F0] bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              <PenTool className="h-3 w-3" />
              {tr(lang, 'Tập viết nét chữ Hán', 'Hanzi Stroke Practice')}
            </span>
            <div className="mt-1.5 flex items-baseline gap-2">
              <h3 className="font-hanzi text-2xl font-bold text-[#1E293B]">{word.hanzi}</h3>
              <TonePinyin text={word.pinyin} className="text-sm font-bold" />
            </div>
            <p className="text-xs font-medium text-[#64748B]">{word.meaning}</p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => speakChinese(word.hanzi)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-emerald-600 hover:border-[#10B981]"
              title={tr(lang, 'Nghe phát âm', 'Listen')}
            >
              <Volume2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={tr(lang, 'Đóng', 'Close')}
              className="rounded-lg p-1 text-[#94A3B8] hover:bg-[#F1F5F9] hover:text-[#1E293B]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Multi-character selector */}
        {chars.length > 1 && (
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {chars.map((ch, idx) => {
              const isSelected = idx === charIdx;
              const isDone = completedChars.has(idx);
              return (
                <button
                  key={`${ch}-${idx}`}
                  type="button"
                  onClick={() => setCharIdx(idx)}
                  className={`relative flex h-11 w-11 items-center justify-center rounded-xl border-2 font-hanzi text-xl font-bold transition ${
                    isSelected
                      ? 'border-[#10B981] bg-emerald-50 text-emerald-800'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1]'
                  }`}
                >
                  {ch}
                  {isDone && (
                    <CheckCircle2 className="absolute -right-1.5 -top-1.5 h-4 w-4 fill-emerald-500 text-white" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Mode Switcher: Watch vs Draw Quiz */}
        <div className="mt-4 flex justify-center">
          <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
            <button
              type="button"
              onClick={() => setMode('quiz')}
              className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                mode === 'quiz'
                  ? 'bg-[#10B981] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              ✍️ {tr(lang, 'Tự viết kiểm tra', 'Draw Practice')}
            </button>
            <button
              type="button"
              onClick={() => setMode('animate')}
              className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                mode === 'animate'
                  ? 'bg-[#10B981] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              ▶️ {tr(lang, 'Xem nét mẫu', 'Watch Order')}
            </button>
          </div>
        </div>

        {/* Tian Zi Ge (田字格) Writing Grid Canvas */}
        <div className="mt-4 flex flex-col items-center">
          <div className="relative flex h-[244px] w-[244px] items-center justify-center overflow-hidden rounded-[16px] border-2 border-[#CBD5E1] bg-[#FFFDF9] shadow-inner">
            {/* SVG dashed Tian Zi Ge guidelines */}
            <svg
              viewBox="0 0 240 240"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <line x1="120" y1="0" x2="120" y2="240" stroke="#E2E8F0" strokeDasharray="6 6" strokeWidth="1.5" />
              <line x1="0" y1="120" x2="240" y2="120" stroke="#E2E8F0" strokeDasharray="6 6" strokeWidth="1.5" />
              <line x1="0" y1="0" x2="240" y2="240" stroke="#F1F5F9" strokeDasharray="4 6" strokeWidth="1" />
              <line x1="240" y1="0" x2="0" y2="240" stroke="#F1F5F9" strokeDasharray="4 6" strokeWidth="1" />
            </svg>
            <div ref={canvasHostRef} className="relative z-10 touch-none" />
          </div>

          {loadError ? (
            <p className="mt-2.5 text-center text-xs font-medium text-rose-600">
              {tr(
                lang,
                'Không tải được dữ liệu nét viết (cần kết nối mạng cho lần đầu).',
                'Could not load stroke data (internet connection needed on first load).'
              )}
            </p>
          ) : completedChars.has(charIdx) && mode === 'quiz' ? (
            <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
              {tr(lang, 'Xuất sắc! Bạn đã viết chuẩn thứ tự nét!', 'Awesome! Perfect stroke order!')}
            </p>
          ) : (
            <p className="mt-2.5 text-xs text-[#64748B]">
              {mode === 'quiz'
                ? tr(
                    lang,
                    `Kéo chuột/ngón tay theo nét mờ (sai 2 lần sẽ hiện gợi ý · Lỗi: ${mistakes})`,
                    `Trace over the faint outline (hint after 2 misses · Mistakes: ${mistakes})`
                  )
                : tr(lang, 'Quan sát thứ tự nét chuẩn từ trái qua phải, trên xuống dưới.', 'Watch the standard stroke order.')}
            </p>
          )}
        </div>

        {/* Footer Controls */}
        <div className="mt-4 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-bold text-[#334155] hover:border-[#10B981] hover:text-emerald-700"
          >
            {mode === 'animate' ? <Play className="h-3.5 w-3.5" /> : <RotateCcw className="h-3.5 w-3.5" />}
            <span>
              {mode === 'animate'
                ? tr(lang, 'Chạy lại nét mẫu', 'Replay Animation')
                : tr(lang, 'Viết lại từ đầu', 'Reset Canvas')}
            </span>
          </button>

          {chars.length > 1 && charIdx + 1 < chars.length && (
            <button
              type="button"
              onClick={() => setCharIdx((i) => i + 1)}
              className="rounded-[10px] bg-[#10B981] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#059669]"
            >
              {tr(lang, `Chữ tiếp: ${chars[charIdx + 1]}`, `Next: ${chars[charIdx + 1]}`)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
