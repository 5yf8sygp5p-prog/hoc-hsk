import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Sword,
  Crosshair,
  Flame,
  Shield,
  Sparkles,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

const CLASS_ICONS = {
  swordsman: Sword,
  archer: Crosshair,
  mage: Flame,
  monk: Shield,
};

const LOADING_STEPS = [
  'Đang triệu hồi nhân vật cổ trang...',
  'Đang nạp bộ câu hỏi từ vựng HSK 1...',
  'Đang kết nối đối thủ Bot AI...',
  'Đã sẵn sàng tiến vào Đấu trường 3D!',
];

export default function MatchWaitingScreen({ hero, scope, scopeWords, onCancel }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);

  const HeroIcon = CLASS_ICONS[hero.id] || Sword;

  // Pick 6 random preview words from the selected scope for study tips while waiting
  const previewTips = useMemo(() => {
    const pool = [...scopeWords];
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 6);
  }, [scopeWords]);

  useEffect(() => {
    const stepTimer = setInterval(() => {
      setStepIndex((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
    }, 1100);

    const tipTimer = setInterval(() => {
      setTipIndex((prev) => (previewTips.length > 0 ? (prev + 1) % previewTips.length : 0));
    }, 3500);

    return () => {
      clearInterval(stepTimer);
      clearInterval(tipTimer);
    };
  }, [previewTips.length]);

  const currentTip = previewTips[tipIndex];
  const isReady = stepIndex === LOADING_STEPS.length - 1;

  return (
    <div className="mx-auto flex min-h-[calc(100vh-84px)] max-w-4xl flex-col justify-center px-4 py-10 sm:px-6">
      <div className="glass-panel relative overflow-hidden rounded-3xl border border-gold-400/30 p-6 shadow-2xl sm:p-10">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-ink-950/70 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-gold-400/50 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại Sảnh chờ
          </button>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-xs font-semibold text-gold-300">
            <Sparkles className="h-3.5 w-3.5" />
            {scope.label} · {scopeWords.length} từ vựng
          </span>
        </div>

        {/* VS Matchup Display */}
        <div className="mt-8 grid grid-cols-1 items-center gap-6 md:grid-cols-3">
          {/* Player Card */}
          <div className="flex flex-col items-center rounded-2xl border border-gold-400/35 bg-gradient-to-b from-gold-500/15 to-ink-950/70 p-6 text-center">
            <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-gold-400/40 bg-ink-900 text-gold-400 shadow-gold animate-float">
              <HeroIcon className="h-10 w-10" />
            </div>
            <span className="mt-4 rounded-full bg-gold-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-gold-300">
              Người chơi
            </span>
            <h3 className="mt-2 text-xl font-extrabold text-white">{hero.name}</h3>
            <p className="font-hanzi text-sm text-slate-400">{hero.hanziTitle}</p>
            <p className="mt-2 text-xs text-slate-300">Kỹ năng: {hero.skillName}</p>
          </div>

          {/* Center VS Indicator */}
          <div className="flex flex-col items-center justify-center text-center">
            <div className="relative flex h-20 w-20 items-center justify-center">
              <span className="absolute inset-0 rounded-full border-2 border-crimson-500/60 animate-pulse-ring" />
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-gold-400/50 bg-gradient-to-br from-crimson-600 to-amber-500 text-xl font-black text-white shadow-crimson">
                VS
              </div>
            </div>
            <p className="mt-4 text-sm font-bold text-white">Chế độ Đấu Bot AI</p>
            <p className="mt-1 text-xs text-slate-400">10 hiệp đấu trí · HSK 1</p>
          </div>

          {/* Bot Opponent Card */}
          <div className="flex flex-col items-center rounded-2xl border border-crimson-500/35 bg-gradient-to-b from-crimson-600/15 to-ink-950/70 p-6 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-crimson-500/40 bg-ink-900 text-crimson-400">
              <Bot className="h-10 w-10" />
            </div>
            <span className="mt-4 rounded-full bg-crimson-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-red-300">
              Đối thủ AI
            </span>
            <h3 className="mt-2 text-xl font-extrabold text-white">Mặc Gia Khôi Lỗi</h3>
            <p className="font-hanzi text-sm text-slate-400">墨家傀儡</p>
            <p className="mt-2 text-xs text-slate-300">Trình độ: Nhập Môn HSK 1</p>
          </div>
        </div>

        {/* Status Progress */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-ink-950/75 p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {isReady ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              ) : (
                <Loader2 className="h-5 w-5 animate-spin text-gold-400" />
              )}
              <span className="text-sm font-semibold text-white">
                {LOADING_STEPS[stepIndex]}
              </span>
            </div>
            <span className="text-xs font-bold text-gold-300">
              {Math.round(((stepIndex + 1) / LOADING_STEPS.length) * 100)}%
            </span>
          </div>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-crimson-500 via-amber-500 to-gold-300 transition-all duration-500"
              style={{ width: `${((stepIndex + 1) / LOADING_STEPS.length) * 100}%` }}
            />
          </div>

          {isReady && (
            <p className="mt-3 text-xs leading-relaxed text-emerald-300/90">
              Màn hình chờ trận đã khởi tạo thành công với đầy đủ dữ liệu nhân vật và bộ câu hỏi{' '}
              <strong>{scope.label}</strong>. Sân đấu 3D Three.js sẽ được tích hợp ở bước tiếp theo!
            </p>
          )}
        </div>

        {/* Quick HSK 1 Flashcard Tip while waiting */}
        {currentTip && (
          <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-2xl border border-gold-400/20 bg-gold-400/5 px-5 py-4 sm:flex-row">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-300">
                Ôn nhanh trước giờ xuất chiến (Bài {currentTip.lesson})
              </p>
              <p className="mt-1 text-sm text-slate-200">
                <span className="font-hanzi text-lg font-bold text-white">{currentTip.hanzi}</span>{' '}
                <span className="text-gold-400">({currentTip.pinyin})</span> —{' '}
                <span className="font-medium">{currentTip.meaning}</span>
              </p>
            </div>
            <span className="shrink-0 text-xs text-slate-400">
              Ví dụ: {currentTip.example_hanzi}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
