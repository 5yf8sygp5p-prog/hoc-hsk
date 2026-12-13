import React from 'react';
import {
  BookOpen,
  Headphones,
  Home,
  Languages,
  LogOut,
  Pencil,
  Swords,
} from 'lucide-react';
import { getAvatarInitial, getAvatarColor } from '../data/authStore.js';
import { tr } from '../data/i18n.js';

export default function Sidebar({
  activeTab,
  onTabChange,
  totalWords = 500,
  dueCount = 0,
  lang = 'vi',
  user = null,
  onOpenAuth,
  onLogout,
}) {
  const navItems = [
    {
      id: 'home',
      label: tr(lang, 'Trang chủ', 'Home'),
      short: tr(lang, 'Trang chủ', 'Home'),
      icon: Home,
    },
    {
      id: 'study',
      label: tr(lang, 'Học & Ôn', 'Learn & Review'),
      short: tr(lang, 'Học & Ôn', 'Study'),
      icon: BookOpen,
      badge: dueCount > 0 ? dueCount : totalWords,
      badgeAlert: dueCount > 0,
    },
    {
      id: 'pinyin',
      label: tr(lang, 'Bảng Pinyin', 'Pinyin Chart'),
      short: 'Pinyin',
      icon: Languages,
    },
    {
      id: 'shadowing',
      label: 'Shadowing',
      short: 'Shadow',
      icon: Headphones,
    },
    {
      id: 'battle',
      label: tr(lang, 'Đấu trí 3D', '3D Arena'),
      short: tr(lang, 'Đấu 3D', 'Arena'),
      icon: Swords,
      badge: '3D',
    },
  ];

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[224px] flex-col border-r border-[#E2E8F0] bg-[#FFFFFF] md:flex">
        {/* Brand / Logo */}
        <div className="flex h-16 items-center gap-3 border-b border-[#E2E8F0] px-4">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#10B981] to-[#0D9488] text-white shadow-sm"
            aria-hidden="true"
          >
            <span className="font-hanzi text-xl font-bold leading-none">汉</span>
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-extrabold tracking-tight text-[#1E293B]">
              HSK Arena
            </h1>
            <p className="truncate text-[11px] font-medium text-[#64748B]">
              {tr(lang, `${totalWords} từ chuẩn HSK 1`, `${totalWords} HSK 1 Words`)}
            </p>
          </div>
        </div>

        {/* 5 Primary Navigation Tabs */}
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
                className={`group flex w-full items-center justify-between rounded-[12px] px-3 py-2.5 text-left text-sm font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                    : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                      isActive
                        ? 'text-emerald-600'
                        : 'text-[#94A3B8] group-hover:text-[#475569]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>

                {item.badge !== undefined && (
                  <span
                    className={`ml-1.5 shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      item.badgeAlert
                        ? 'bg-amber-500 text-white'
                        : isActive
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

        {/* Compact Account Card Footer */}
        {user && (
          <div className="border-t border-[#E2E8F0] p-3">
            <div className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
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
                  <span className="text-[10px] font-semibold text-emerald-600">
                    {user.provider === 'facebook'
                      ? 'Facebook'
                      : user.provider === 'google'
                        ? 'Google'
                        : tr(lang, 'Đã đồng bộ', 'Synced')}
                  </span>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenAuth?.()}
                  className="flex flex-1 items-center justify-center gap-1 rounded-[8px] border border-[#E2E8F0] bg-white px-2 py-1 text-[11px] font-semibold text-[#475569] hover:border-[#CBD5E1] hover:text-[#1E293B]"
                >
                  <Pencil className="h-3 w-3" />
                  <span>{tr(lang, 'Hồ sơ', 'Profile')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onLogout?.()}
                  title={tr(lang, 'Đăng xuất', 'Sign Out')}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] border border-[#E2E8F0] bg-white text-[#64748B] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Bottom Navigation (Exact 5 Tabs) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 flex border-t border-[#E2E8F0] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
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
              className={`relative flex min-w-0 flex-1 flex-col items-center gap-0.5 px-1 py-2 text-[10px] font-bold transition ${
                isActive ? 'text-emerald-600' : 'text-[#64748B]'
              }`}
            >
              <span
                className={`flex h-7 w-11 items-center justify-center rounded-full transition ${
                  isActive ? 'bg-emerald-50' : ''
                }`}
              >
                <Icon
                  className={`h-[19px] w-[19px] ${isActive ? 'text-emerald-600' : ''}`}
                />
              </span>
              <span className="w-full truncate text-center">{item.short}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
