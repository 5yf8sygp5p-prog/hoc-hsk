import React from 'react';
import {
  BookOpen,
  Flame,
  Globe,
  LogIn,
  Settings,
} from 'lucide-react';
import { getAvatarColor, getAvatarInitial } from '../data/authStore';
import { tr } from '../data/i18n';

export default function Topbar({
  activeTab,
  lang = 'vi',
  onChangeLang,
  streakDays = 1,
  masteredCount = 0,
  totalWords = 500,
  user = null,
  onOpenSettings,
  onOpenAuth,
}) {
  const tabTitles = {
    home: tr(lang, 'Trang chủ', 'Dashboard'),
    study: tr(lang, 'Học & Ôn HSK 1', 'Learn & Review'),
    pinyin: tr(lang, 'Bảng Pinyin tương tác', 'Interactive Pinyin'),
    shadowing: tr(lang, 'Luyện Shadowing', 'YouTube Shadowing'),
    battle: tr(lang, 'Đấu trí 3D', '3D Battle Arena'),
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: Brand on mobile, contextual page title on desktop */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#10B981] to-[#0D9488] text-white shadow-sm md:hidden">
          <span className="font-hanzi text-lg font-bold leading-none">汉</span>
        </div>
        <h2 className="truncate text-base font-extrabold tracking-tight text-[#1E293B] sm:text-lg">
          {tabTitles[activeTab] || 'HSK Arena'}
        </h2>
      </div>

      {/* Right: Quick Stats Pills + VI/EN + Settings + Account */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
        {/* Streak Pill */}
        <div
          title={tr(lang, 'Chuỗi ngày học liên tiếp', 'Current study streak')}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-1.5 text-xs font-extrabold text-amber-700"
        >
          <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
          <span>{streakDays}</span>
          <span className="hidden sm:inline">{tr(lang, 'ngày', 'd')}</span>
        </div>

        {/* Mastered Words Pill */}
        <div
          title={tr(lang, 'Số từ đã nhớ tốt (SRS)', 'Mastered words (SRS)')}
          className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-700 sm:inline-flex"
        >
          <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
          <span>
            {masteredCount}/{totalWords}
          </span>
        </div>

        {/* Quick VI / EN Toggle */}
        <button
          type="button"
          onClick={() => onChangeLang?.(lang === 'vi' ? 'en' : 'vi')}
          title={tr(lang, 'Chuyển sang Tiếng Anh', 'Switch to Vietnamese')}
          className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-extrabold text-[#334155] transition hover:border-[#10B981] hover:bg-emerald-50 hover:text-emerald-700"
        >
          <Globe className="h-3.5 w-3.5 text-[#10B981]" />
          <span>{lang === 'en' ? 'EN' : 'VI'}</span>
        </button>

        {/* Settings */}
        <button
          type="button"
          onClick={() => onOpenSettings?.()}
          aria-label={tr(lang, 'Cài đặt', 'Settings')}
          title={tr(lang, 'Cài đặt giọng đọc & ngôn ngữ', 'Voice & Language Settings')}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] transition hover:border-[#10B981] hover:bg-emerald-50 hover:text-emerald-700"
        >
          <Settings className="h-4 w-4" />
        </button>

        {/* Account Avatar / Sign In */}
        {user ? (
          <button
            type="button"
            onClick={() => onOpenAuth?.()}
            title={user.nickname}
            className="flex h-9 items-center gap-2 rounded-full border border-[#E2E8F0] bg-white pl-1 pr-3 text-xs font-bold text-[#1E293B] shadow-xs transition hover:border-[#10B981]"
          >
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-extrabold text-white"
              style={{
                backgroundColor:
                  user.avatarColor || getAvatarColor(user.id || user.nickname),
              }}
            >
              {getAvatarInitial(user.nickname)}
            </span>
            <span className="hidden max-w-[90px] truncate lg:inline">{user.nickname}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onOpenAuth?.()}
            aria-label={tr(lang, 'Đăng nhập', 'Sign In')}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#10B981] px-3.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#059669]"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{tr(lang, 'Đăng nhập', 'Sign In')}</span>
          </button>
        )}
      </div>
    </header>
  );
}
