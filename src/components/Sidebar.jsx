import React from 'react';
import { BookOpen, CalendarCheck, Swords, Sparkles } from 'lucide-react';

export default function Sidebar({
  activeTab,
  onTabChange,
  totalWords = 150,
  checkInDays = 0,
}) {
  const navItems = [
    {
      id: 'roadmap',
      label: 'Lộ trình & Điểm danh',
      icon: CalendarCheck,
      badge: `${checkInDays} ngày`,
    },
    {
      id: 'explore',
      label: 'Khám phá HSK 1',
      icon: BookOpen,
      badge: totalWords,
    },
    {
      id: 'battle',
      label: 'Đấu trí',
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
            HSK 1 Đấu Trí
          </h1>
          <p className="truncate text-[11px] font-medium text-[#64748B]">
            Học từ vựng & Võ đài
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5 px-3 py-4" aria-label="Điều hướng chính">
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

      {/* Footer Tip Card */}
      <div className="border-t border-[#E2E8F0] p-3">
        <div className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#059669]">
            <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
            <span>Mục tiêu HSK 1</span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-[#64748B]">
            Nắm vững {totalWords} từ vựng chuẩn qua 15 bài học và thử sức trên võ đài 3D.
          </p>
        </div>
      </div>
    </aside>
  );
}
