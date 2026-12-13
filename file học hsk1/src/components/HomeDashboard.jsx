import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Flame,
  Headphones,
  Keyboard,
  Sparkles,
  Star,
  Swords,
  Target,
  Zap,
} from 'lucide-react';
import { ChibiAvatar } from './ChibiAvatars';
import { DAILY_QUEST_DEFS, getLevelInfo } from '../data/questsStore';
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
  questState,
  savedCount = 0,
  mistakesCount = 0,
  onNavigate,
  onOpenStudyMode,
}) {
  const progressPct =
    totalWords > 0 ? Math.min(100, Math.round((srsStats.masteredCount / totalWords) * 100)) : 0;

  const levelInfo = getLevelInfo(questState?.xp || 0);
  const completedQuestsCount = (questState?.completedIds || []).length;

  return (
    <div className="space-y-6">
      {/* Greeting, Level XP & Quick 5-Min Study CTA */}
      <section className="saas-card flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between lg:p-6">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              <Sparkles className="h-3.5 w-3.5" />
              {tr(lang, `HSK 1 (${hskVersion}) · ${totalWords} từ`, `HSK 1 (${hskVersion}) · ${totalWords} Words`)}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-3 py-1 text-xs font-extrabold text-violet-700">
              <Award className="h-3.5 w-3.5" />
              Lv.{levelInfo.level} · {levelInfo.totalXp} XP
            </span>
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#1E293B]">
            {user?.nickname
              ? tr(lang, `Chào mừng trở lại, ${user.nickname}!`, `Welcome back, ${user.nickname}!`)
              : tr(lang, 'Chào mừng đến với HSK Arena!', 'Welcome to HSK Arena!')}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            {tr(
              lang,
              'Ôn tập thông minh với SRS, tập viết nét chữ Hán, YouTube Shadowing và Đấu trí 3D mỗi ngày.',
              'Master HSK 1 with SRS flashcards, Hanzi stroke writing, YouTube Shadowing, and 3D battles.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenStudyMode?.('flashcard', srsStats.dueCount > 0)}
            className="inline-flex items-center gap-2 rounded-[12px] bg-[#10B981] px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#059669]"
          >
            <Zap className="h-4 w-4 fill-amber-300 text-amber-200" />
            <span>{tr(lang, 'Học nhanh 5 phút', '5-Min Quick Study')}</span>
          </button>

          <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
            <button
              type="button"
              onClick={() => onChangeHskVersion?.('2.0')}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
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
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                hskVersion === '3.0'
                  ? 'bg-[#10B981] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              HSK 3.0 (500)
            </button>
          </div>
        </div>
      </section>

      {/* 3 Primary KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Card 1: Streak & Level XP */}
        <div className="saas-card-interactive p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              {tr(lang, 'Chuỗi học & Cấp độ', 'Streak & Level')}
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
              <Flame className="h-5 w-5 fill-amber-500" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#1E293B]">{streakDays}</span>
            <span className="text-sm font-semibold text-[#64748B]">
              {tr(lang, 'ngày', 'days')} · Lv.{levelInfo.level}
            </span>
          </div>
          <div className="mt-3">
            <div className="mb-1 flex justify-between text-[11px] font-semibold text-[#64748B]">
              <span>XP</span>
              <span>
                {levelInfo.currentLevelXp}/{levelInfo.nextLevelXp}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
              <div
                className="h-full rounded-full bg-violet-500 transition-all duration-300"
                style={{ width: `${Math.max(levelInfo.pct, levelInfo.totalXp > 0 ? 6 : 0)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 2: HSK 1 Mastery Progress */}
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
          <p className="mt-1 text-xs text-[#64748B]">
            {tr(
              lang,
              `Hoàn thành ${completedDaysCount}/${totalLessons} bài lộ trình`,
              `Completed ${completedDaysCount}/${totalLessons} lessons`
            )}
          </p>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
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

      {/* Daily Quests Card */}
      <section className="saas-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Target className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-[#1E293B]">
                {tr(lang, 'Nhiệm vụ hôm nay', 'Daily Quests')}
              </h2>
              <p className="text-xs text-[#64748B]">
                {tr(
                  lang,
                  `Hoàn thành ${completedQuestsCount}/${DAILY_QUEST_DEFS.length} nhiệm vụ để tích XP lên cấp!`,
                  `Complete ${completedQuestsCount}/${DAILY_QUEST_DEFS.length} quests today to earn XP!`
                )}
              </p>
            </div>
          </div>

          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">
            {completedQuestsCount}/{DAILY_QUEST_DEFS.length} ✓
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {DAILY_QUEST_DEFS.map((q) => {
            const count = Math.min(q.target, questState?.counts?.[q.id] || 0);
            const done = (questState?.completedIds || []).includes(q.id) || count >= q.target;
            const pct = Math.round((count / q.target) * 100);

            return (
              <div
                key={q.id}
                className={`flex flex-col justify-between rounded-[14px] border p-4 transition ${
                  done
                    ? 'border-emerald-200 bg-emerald-50/50'
                    : 'border-[#E2E8F0] bg-[#F8FAFC]/80'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-bold text-[#1E293B]">
                      {tr(lang, q.titleVi, q.titleEn)}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                        done
                          ? 'bg-emerald-500 text-white'
                          : 'bg-violet-100 text-violet-700'
                      }`}
                    >
                      +{q.xp} XP
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-[#64748B]">
                      <span>
                        {count}/{q.target}
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          done ? 'bg-emerald-500' : 'bg-[#10B981]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  {done ? (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" />
                      {tr(lang, 'Đã hoàn thành!', 'Completed!')}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        q.actionSubMode
                          ? onOpenStudyMode?.(q.actionSubMode, false)
                          : onNavigate?.(q.actionTab)
                      }
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 hover:text-emerald-800 hover:underline"
                    >
                      <span>{tr(lang, 'Làm ngay', 'Go now')}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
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
            title: tr(lang, 'Kho từ của tôi', 'My Word Vault'),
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
