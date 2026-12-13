import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Clock,
  Flame,
  Headphones,
  Keyboard,
  Sparkles,
  Star,
  Swords,
} from 'lucide-react';
import { ChibiAvatar } from './ChibiAvatars';
import { tr } from '../data/i18n';

export default function HomeDashboard({
  lang = 'vi',
  user = null,
  hskVersion = '3.0',
  onChangeHskVersion,
  totalWords = 500,
  totalLessons = 30,
  completedDaysCount = 0,
  streakDays = 1,
  srsStats = { dueCount: 0, masteredCount: 0 },
  savedCount = 0,
  mistakesCount = 0,
  onNavigate,
  onOpenStudyMode,
}) {
  const progressPct =
    totalWords > 0 ? Math.min(100, Math.round((srsStats.masteredCount / totalWords) * 100)) : 0;

  return (
    <div className="space-y-6">
      {/* Greeting & HSK Version Switcher */}
      <section className="saas-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" />
            {tr(lang, `HSK 1 (${hskVersion}) · ${totalWords} từ vựng`, `HSK 1 (${hskVersion}) · ${totalWords} Words`)}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#1E293B]">
            {user?.nickname
              ? tr(lang, `Chào mừng trở lại, ${user.nickname}!`, `Welcome back, ${user.nickname}!`)
              : tr(lang, 'Chào mừng đến với HSK Arena!', 'Welcome to HSK Arena!')}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            {tr(
              lang,
              'Ôn tập thông minh với SRS, luyện nghe Shadowing và thi đấu 3D mỗi ngày.',
              'Master HSK 1 with SRS flashcards, synced YouTube Shadowing, and 3D battles.'
            )}
          </p>
        </div>

        <div className="inline-flex shrink-0 self-start rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1 sm:self-center">
          <button
            type="button"
            onClick={() => onChangeHskVersion?.('2.0')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              hskVersion === '2.0'
                ? 'bg-[#10B981] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            HSK 2.0 (150)
          </button>
          <button
            type="button"
            onClick={() => onChangeHskVersion?.('3.0')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              hskVersion === '3.0'
                ? 'bg-[#10B981] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            HSK 3.0 (500)
          </button>
        </div>
      </section>

      {/* 3 Primary KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Card 1: Streak */}
        <div className="saas-card-interactive p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              {tr(lang, 'Chuỗi học tập', 'Study Streak')}
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
              <Flame className="h-5 w-5 fill-amber-500" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-[#1E293B]">{streakDays}</span>
            <span className="text-sm font-semibold text-[#64748B]">
              {tr(lang, 'ngày liên tiếp', 'days in a row')}
            </span>
          </div>
          <p className="mt-2 text-xs text-[#64748B]">
            {tr(
              lang,
              `Đã hoàn thành ${completedDaysCount}/${totalLessons} bài lộ trình.`,
              `Completed ${completedDaysCount}/${totalLessons} roadmap lessons.`
            )}
          </p>
        </div>

        {/* Card 2: HSK 1 Progress */}
        <div className="saas-card-interactive p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              {tr(lang, 'Tiến độ HSK 1', 'HSK 1 Mastery')}
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <BookOpen className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-emerald-600">
              {srsStats.masteredCount}
            </span>
            <span className="text-sm font-semibold text-[#64748B]">/ {totalWords}</span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
            <div
              className="h-full rounded-full bg-[#10B981] transition-all duration-300"
              style={{ width: `${Math.max(progressPct, srsStats.masteredCount > 0 ? 4 : 0)}%` }}
            />
          </div>
        </div>

        {/* Card 3: Due SRS Today */}
        <div className="saas-card-interactive flex flex-col justify-between border-amber-200/80 bg-gradient-to-br from-amber-50/60 to-white p-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                {tr(lang, 'Hôm nay cần ôn (SRS)', 'Due for Review Today')}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                <Clock className="h-5 w-5" />
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold text-[#1E293B]">
                {srsStats.dueCount}
              </span>
              <span className="text-sm font-semibold text-[#64748B]">
                {tr(lang, 'từ vựng', 'words')}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenStudyMode?.('flashcard', srsStats.dueCount > 0)}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-[10px] bg-amber-500 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-amber-600"
          >
            <span>
              {srsStats.dueCount > 0
                ? tr(lang, `Ôn ngay (${srsStats.dueCount} từ)`, `Review Now (${srsStats.dueCount})`)
                : tr(lang, 'Học Flashcard SRS', 'Open SRS Flashcards')}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Hero Banner: 3D Power of Four Arena */}
      <section className="relative overflow-hidden rounded-[20px] border border-emerald-200 bg-gradient-to-r from-[#10B981] via-[#059669] to-[#0D9488] p-6 text-white shadow-[0_12px_30px_-10px_rgba(16,185,129,0.45)] sm:p-7">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-lg">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-xs">
              <Swords className="h-3.5 w-3.5" />
              Power of Four · 3D Quiz Battle
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {tr(
                lang,
                'Đấu trí 3D — Vừa chơi vừa thuộc 500 từ HSK 1!',
                '3D Quiz Arena — Master 500 HSK 1 Words in Action!'
              )}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-emerald-50">
              {tr(
                lang,
                'Chọn Blossom, Bubbles, Bliss hoặc Buttercup để đấu Bot AI hoặc tạo phòng 1–1 cùng bạn bè với hiệu ứng tuyệt kỹ 3D sống động.',
                'Pick Blossom, Bubbles, Bliss, or Buttercup to battle AI or challenge friends in live 1v1 rooms with 3D signature skills.'
              )}
            </p>
            <button
              type="button"
              onClick={() => onNavigate?.('battle')}
              className="mt-5 inline-flex items-center gap-2 rounded-[12px] bg-white px-5 py-2.5 text-sm font-extrabold text-emerald-700 shadow-md transition hover:-translate-y-0.5 hover:bg-emerald-50"
            >
              <Swords className="h-4 w-4" />
              <span>{tr(lang, 'Vào Đấu trí 3D', 'Enter 3D Arena')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex shrink-0 items-center -space-x-3 self-center">
            {['swordsman', 'archer', 'mage', 'monk'].map((id) => (
              <div
                key={id}
                className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/80 bg-white/95 shadow-md sm:h-20 sm:w-20"
              >
                <ChibiAvatar classId={id} size={62} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Shortcuts Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: tr(lang, 'Lộ trình theo bài', 'Daily Roadmap'),
            desc: tr(lang, `${totalLessons} bài học + Ngữ pháp A/B`, `${totalLessons} lessons + Dialogues`),
            icon: CalendarCheck,
            pill: 'bg-emerald-50 text-emerald-700',
            onClick: () => onOpenStudyMode?.('roadmap'),
          },
          {
            title: tr(lang, 'Nghe chép Dictation', 'Dictation Practice'),
            desc: tr(lang, 'Gõ Pinyin & ghép câu chữ Hán', 'Type Pinyin & build sentences'),
            icon: Keyboard,
            pill: 'bg-sky-50 text-sky-700',
            onClick: () => onOpenStudyMode?.('dictation'),
          },
          {
            title: tr(lang, '★ Kho từ của tôi', '★ My Word Vault'),
            desc: tr(
              lang,
              `${savedCount} đã lưu · ${mistakesCount} hay sai`,
              `${savedCount} starred · ${mistakesCount} mistakes`
            ),
            icon: Star,
            pill: 'bg-amber-50 text-amber-700',
            onClick: () => onOpenStudyMode?.('vault'),
          },
          {
            title: tr(lang, 'YouTube Shadowing', 'YouTube Shadowing'),
            desc: tr(lang, 'Video đồng bộ câu + ghi âm', 'Synced video + voice recorder'),
            icon: Headphones,
            pill: 'bg-purple-50 text-purple-700',
            onClick: () => onNavigate?.('shadowing'),
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              type="button"
              onClick={card.onClick}
              className="saas-card-interactive flex items-start gap-3.5 p-4 text-left"
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.pill}`}>
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold text-[#1E293B]">{card.title}</h3>
                <p className="mt-0.5 text-xs text-[#64748B]">{card.desc}</p>
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
}
