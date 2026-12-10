import React from 'react';
import {
  BookOpen,
  CalendarCheck,
  Swords,
  Sparkles,
  LogIn,
  LogOut,
  Pencil,
  Bookmark,
  Globe,
} from 'lucide-react';
import { getAvatarInitial, getAvatarColor } from '../data/authStore.js';

export default function Sidebar({
  activeTab,
  onTabChange,
  totalWords = 150,
  completedDaysCount = 0,
  savedCount = 0,
  lang = 'vi',
  onChangeLang,
  user = null,
  onOpenAuth,
  onLogout,
}) {
  const navItems = [
    {
      id: 'roadmap',
      label: 'Lộ trình học',
      icon: CalendarCheck,
      badge: `${completedDaysCount}/15`,
    },
    {
      id: 'explore',
      label: 'Khám phá HSK 1',
      icon: BookOpen,
      badge: totalWords,
    },
    {
      id: 'my-list',
      label: 'Mục của tôi',
      icon: Bookmark,
      badge: savedCount,
    },
    {
      id: 'battle',
      label: 'Thi đấu',
      icon: Swords,
      badge: '3D',
    },
  ];

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-[220px] flex-col border-r border-[#E2E8F0] bg-[#FFFFFF]">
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
            Học HSK 1
          </h1>
          <p className="truncate text-[11px] font-medium text-[#64748B]">
            Tiếng Trung 150 từ
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4" aria-label="Điều hướng chính">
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
                    isActive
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

      {/* Footer: Language Switcher & Account Card */}
      <div className="space-y-2.5 border-t border-[#E2E8F0] p-3">
        {/* Language Pair Switcher (Việt-Trung / Anh-Trung) */}
        <div className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-[#475569]">
            <Globe className="h-3.5 w-3.5 text-[#10B981]" />
            <span>Ngoại ngữ</span>
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#E2E8F0]/70 p-0.5">
            <button
              type="button"
              onClick={() => onChangeLang?.('vi')}
              className={`rounded-md py-1 text-[11px] font-bold transition ${
                lang === 'vi'
                  ? 'bg-white text-[#059669] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              Việt–Trung
            </button>
            <button
              type="button"
              onClick={() => onChangeLang?.('en')}
              className={`rounded-md py-1 text-[11px] font-bold transition ${
                lang === 'en'
                  ? 'bg-white text-[#059669] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              Anh–Trung
            </button>
          </div>
        </div>

        {/* Account / Profile Card */}
        {!user ? (
          <div className="rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-2.5 shadow-xs">
            <button
              type="button"
              onClick={() => onOpenAuth?.()}
              className="flex w-full items-center justify-center gap-1.5 rounded-[9px] bg-[#10B981] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#059669]"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" />
              <span>Đăng nhập</span>
            </button>
            <p className="mt-1.5 text-center text-[10px] font-semibold text-[#475569]">
              Google / Facebook
            </p>
            <p className="mt-0.5 text-center text-[11px] leading-tight text-[#64748B]">
              Lưu bài học &amp; đặt tên nick
            </p>
          </div>
        ) : (
          <div className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white shadow-xs"
                style={{
                  backgroundColor: user.avatarColor || getAvatarColor(user.id || user.nickname),
                }}
                aria-hidden="true"
              >
                {getAvatarInitial(user.nickname)}
              </div>

              <div className="min-w-0 flex-1">
                <p
                  className="truncate text-xs font-extrabold text-[#1E293B]"
                  title={user.nickname}
                >
                  {user.nickname}
                </p>
                <span
                  className={`mt-0.5 inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    user.provider === 'facebook'
                      ? 'bg-[#EFF6FF] text-[#1877F2]'
                      : 'border border-[#E2E8F0] bg-[#FFFFFF] text-[#475569]'
                  }`}
                >
                  {user.provider === 'facebook' ? 'Facebook' : 'Google'}
                </span>
              </div>
            </div>

            <div className="mt-2.5 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenAuth?.()}
                className="flex flex-1 items-center justify-center gap-1 rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] px-2 py-1.5 text-[11px] font-semibold text-[#334155] transition-colors hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#059669]"
                title="Chỉnh sửa hồ sơ & sao lưu"
              >
                <Pencil className="h-3 w-3 shrink-0" />
                <span>Chỉnh sửa</span>
              </button>

              <button
                type="button"
                onClick={() => onLogout?.()}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] border border-[#E2E8F0] bg-[#FFFFFF] text-[#64748B] transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                aria-label="Đăng xuất"
                title="Đăng xuất"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
