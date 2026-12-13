import React from 'react';
import {
  BookOpen,
  Languages,
  CalendarCheck,
  Swords,
  LogIn,
  LogOut,
  Pencil,
  Star,
  Settings,
} from 'lucide-react';
import { getAvatarInitial, getAvatarColor } from '../data/authStore.js';
import { tr } from '../data/i18n.js';

export default function Sidebar({
  activeTab,
  onTabChange,
  totalWords = 500,
  totalDays = 30,
  completedDaysCount = 0,
  savedCount = 0,
  lang = 'vi',
  onOpenSettings,
  user = null,
  onOpenAuth,
  onLogout,
}) {
  const navItems = [
    {
      id: 'roadmap',
      label: tr(lang, 'Lộ trình học', 'Daily Roadmap'),
      short: tr(lang, 'Lộ trình', 'Roadmap'),
      icon: CalendarCheck,
      badge: `${completedDaysCount}/${totalDays}`,
    },
    {
      id: 'explore',
      label: tr(lang, 'Khám phá HSK 1', 'Explore HSK 1'),
      short: tr(lang, 'Khám phá', 'Explore'),
      icon: BookOpen,
      badge: totalWords,
    },
    {
      id: 'pinyin',
      label: tr(lang, 'Bảng Pinyin', 'Pinyin Chart'),
      short: 'Pinyin',
      icon: Languages,
      badge: '57',
    },
    {
      id: 'my-list',
      label: tr(lang, '★ Mục của tôi', '★ My Stars'),
      short: tr(lang, '★ Của tôi', '★ Stars'),
      icon: Star,
      badge: savedCount,
      isStar: true,
    },
    {
      id: 'battle',
      label: tr(lang, 'Thi đấu', '3D Arena'),
      short: tr(lang, 'Thi đấu', 'Arena'),
      icon: Swords,
      badge: '3D',
    },
  ];

  return (
    <>
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[220px] flex-col border-r border-[#E2E8F0] bg-[#FFFFFF] md:flex">
      {/* Brand / Logo */}
      <div className="flex items-center gap-3 border-b border-[#E2E8F0] px-4 py-5">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#10B981] to-[#0D9488] text-white shadow-sm"
          aria-hidden="true"
        >
          <span className="font-hanzi text-xl font-bold leading-none">汉</span>
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-[15px] font-extrabold tracking-tight text-[#1E293B]">
            {tr(lang, 'Học HSK 1', 'Learn HSK 1')}
          </h1>
          <p className="truncate text-[11px] font-medium text-[#64748B]">
            {tr(lang, `Tiếng Trung ${totalWords} từ`, `${totalWords} Essential Words`)}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav
        className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4"
        aria-label={tr(lang, 'Điều hướng chính', 'Main navigation')}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange?.(item.id)}
              className={`group flex w-full items-center justify-between rounded-[10px] px-3 py-2.5 text-left text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-[#ECFDF5] text-[#059669] ring-1 ring-inset ring-[#10B981]/30'
                  : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    item.isStar
                      ? 'fill-amber-400 text-amber-500'
                      : isActive
                        ? 'text-[#10B981]'
                        : 'text-[#94A3B8] group-hover:text-[#475569]'
                  }`}
                />
                <span className="leading-snug">{item.label}</span>
              </span>

              {item.badge !== undefined && (
                <span
                  className={`ml-1.5 shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    isActive
                      ? 'bg-[#10B981] text-white'
                      : 'bg-[#F1F5F9] text-[#64748B]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer: Settings Button & Account Card */}
      <div className="space-y-2.5 border-t border-[#E2E8F0] p-3">
        <button
          type="button"
          onClick={() => onOpenSettings?.()}
          className="flex w-full items-center justify-between rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#334155] transition hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#047857]"
        >
          <span className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-[#10B981]" />
            <span>{tr(lang, 'Cài đặt', 'Settings')}</span>
          </span>
          <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-extrabold text-[#059669] border border-[#E2E8F0]">
            {lang === 'en' ? 'EN' : 'VI'}
          </span>
        </button>

        {/* Account / Profile Card */}
        {!user ? (
          <div className="rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-2.5 shadow-xs">
            <button
              type="button"
              onClick={() => onOpenAuth?.()}
              className="flex w-full items-center justify-center gap-1.5 rounded-[9px] bg-[#10B981] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#059669]"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" />
              <span>{tr(lang, 'Đăng nhập', 'Sign In')}</span>
            </button>
            <p className="mt-1.5 text-center text-[10px] font-semibold text-[#64748B]">
              {tr(lang, 'Lưu bài học & đặt tên nick', 'Save progress & set nickname')}
            </p>
          </div>
        ) : (
          <div className="rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-2.5 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white shadow-xs"
                style={{
                  backgroundColor:
                    user.avatarColor || getAvatarColor(user.id || user.nickname),
                }}
              >
                {getAvatarInitial(user.nickname)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-[#1E293B]">
                  {user.nickname}
                </p>
                <span className="inline-block rounded-full bg-[#ECFDF5] px-1.5 py-0.5 text-[9px] font-bold text-[#059669]">
                  {user.provider === 'facebook'
                    ? 'Facebook'
                    : user.provider === 'google'
                      ? 'Google'
                      : tr(lang, 'Tài khoản', 'Account')}
                </span>
              </div>
            </div>

            <div className="mt-2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenAuth?.()}
                className="flex flex-1 items-center justify-center gap-1 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-[11px] font-semibold text-[#475569] transition-colors hover:border-[#CBD5E1] hover:bg-[#FFFFFF] hover:text-[#1E293B]"
              >
                <Pencil className="h-3 w-3" />
                <span>{tr(lang, 'Hồ sơ', 'Profile')}</span>
              </button>
              <button
                type="button"
                onClick={() => onLogout?.()}
                title={tr(lang, 'Đăng xuất', 'Sign Out')}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>

    {/* ===== Mobile: top bar ===== */}
    <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-[#E2E8F0] bg-white/95 px-3 backdrop-blur md:hidden">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#10B981] to-[#0D9488] text-white shadow-sm">
          <span className="font-hanzi text-lg font-bold leading-none">汉</span>
        </div>
        <span className="text-[15px] font-extrabold tracking-tight text-[#1E293B]">HSK Arena</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onOpenSettings?.()}
          aria-label={tr(lang, 'Cài đặt', 'Settings')}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#10B981]"
        >
          <Settings className="h-4 w-4" />
        </button>
        {user ? (
          <button
            type="button"
            onClick={() => onOpenAuth?.()}
            aria-label={user.nickname}
            className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-extrabold text-white"
            style={{ backgroundColor: user.avatarColor || getAvatarColor(user.id || user.nickname) }}
          >
            {getAvatarInitial(user.nickname)}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onOpenAuth?.()}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#10B981] px-3.5 text-xs font-bold text-white"
          >
            <LogIn className="h-3.5 w-3.5" />
            {tr(lang, 'Đăng nhập', 'Sign In')}
          </button>
        )}
      </div>
    </header>

    {/* ===== Mobile: bottom navigation ===== */}
    <nav
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-[#E2E8F0] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      aria-label={tr(lang, 'Điều hướng dưới', 'Bottom navigation')}
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onTabChange?.(item.id)}
            className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-bold transition ${
              isActive ? 'text-[#059669]' : 'text-[#64748B]'
            }`}
          >
            <span
              className={`flex h-7 w-11 items-center justify-center rounded-full transition ${
                isActive ? 'bg-[#ECFDF5]' : ''
              }`}
            >
              <Icon
                className={`h-[19px] w-[19px] ${
                  item.isStar ? 'fill-amber-400 text-amber-500' : isActive ? 'text-[#10B981]' : ''
                }`}
              />
            </span>
            <span className="w-full truncate text-center">{item.short || item.label}</span>
          </button>
        );
      })}
    </nav>
    </>
  );
}
