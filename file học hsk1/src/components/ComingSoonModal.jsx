import React, { useEffect } from 'react';
import { Users, X, Sparkles } from 'lucide-react';

export default function ComingSoonModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coming-soon-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-gold-400/30 bg-ink-900 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thông báo"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-gold-400/30 bg-gradient-to-br from-gold-500/20 to-crimson-600/20 text-gold-400">
          <Users className="h-7 w-7" />
        </div>

        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-xs font-semibold text-gold-300">
          <Sparkles className="h-3.5 w-3.5" />
          Sắp ra mắt
        </div>

        <h3 id="coming-soon-title" className="text-xl font-bold text-white">
          Chế độ Đấu với bạn (PvP Online)
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          Tính năng tạo phòng mời bạn bè và tỷ thí thời gian thực đang được phát triển. Trong lúc
          chờ đợi, hãy luyện tập kỹ năng với chế độ{' '}
          <span className="font-semibold text-gold-300">Chiến đấu (Đấu Bot)</span> nhé!
        </p>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-gradient-to-r from-gold-500 to-amber-500 px-5 py-2.5 text-sm font-bold text-ink-950 transition hover:brightness-110"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
}
