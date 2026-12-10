import React from 'react';
import { BookOpen, Swords, Sparkles } from 'lucide-react';

export default function Navbar({ activeTab, onTabChange, totalWords }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-ink-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-gold-400/40 bg-gradient-to-br from-crimson-600 to-amber-600 shadow-crimson">
            <span className="font-hanzi text-2xl font-bold text-white leading-none">漢</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
                HSK 1 <span className="text-gold-400">Đấu Trí 3D</span>
              </h1>
              <span className="hidden items-center gap-1 rounded-full border border-gold-400/30 bg-gold-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-gold-300 sm:inline-flex">
                <Sparkles className="h-3 w-3" />
                {totalWords} từ chuẩn
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Học tiếng Trung HSK 1 &amp; Võ đài cổ trang Trung Hoa
            </p>
          </div>
        </div>

        {/* Main 2-tab switcher */}
        <nav
          aria-label="Điều hướng chính"
          className="grid grid-cols-2 rounded-xl border border-white/10 bg-ink-900/90 p-1 sm:flex sm:items-center sm:gap-1"
        >
          <button
            type="button"
            onClick={() => onTabChange('explore')}
            className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
              activeTab === 'explore'
                ? 'bg-gradient-to-r from-gold-500 to-amber-500 text-ink-950 shadow-gold'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Khám phá HSK 1</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('battle')}
            className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
              activeTab === 'battle'
                ? 'bg-gradient-to-r from-crimson-600 to-amber-500 text-white shadow-crimson'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Swords className="h-4 w-4" />
            <span>Đấu trí</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
