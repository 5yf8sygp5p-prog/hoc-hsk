import React from 'react';
import {
  Sword,
  Crosshair,
  Flame,
  Shield,
  Swords,
  Users,
  Trophy,
  ScrollText,
  CheckCircle2,
  Crown,
  BookMarked,
  Zap,
} from 'lucide-react';
import { BATTLE_SCOPES, HERO_CLASSES, LEADERBOARD_TOP5, GAME_RULES } from '../data/gameData';

const CLASS_ICONS = {
  swordsman: Sword,
  archer: Crosshair,
  mage: Flame,
  monk: Shield,
};

const RANK_STYLES = {
  1: 'bg-gradient-to-br from-amber-300 to-amber-500 text-ink-950 shadow-gold',
  2: 'bg-gradient-to-br from-slate-200 to-slate-400 text-ink-950',
  3: 'bg-gradient-to-br from-orange-400 to-amber-700 text-white',
};

export default function BattleTab({
  words,
  selectedScopeId,
  onSelectScope,
  selectedHeroId,
  onSelectHero,
  onStartBotBattle,
  onOpenFriendModal,
}) {
  const countWordsInScope = (scope) =>
    words.filter((w) => w.lesson >= scope.minLesson && w.lesson <= scope.maxLesson).length;

  const activeScope = BATTLE_SCOPES.find((s) => s.id === selectedScopeId) || BATTLE_SCOPES[0];
  const activeHero = HERO_CLASSES.find((h) => h.id === selectedHeroId) || HERO_CLASSES[0];

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Main Left Column */}
      <div className="space-y-6 lg:col-span-8">
        {/* Step 1: Question Scope */}
        <div className="glass-panel rounded-2xl border border-white/10 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                <BookMarked className="h-5 w-5 text-gold-400" />
                1. Chọn phạm vi câu hỏi HSK 1
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Hệ thống sẽ bốc ngẫu nhiên câu hỏi từ vựng trong phạm vi bạn chọn.
              </p>
            </div>
            <span className="hidden rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-xs font-semibold text-gold-300 sm:inline-block">
              {countWordsInScope(activeScope)} từ vựng
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {BATTLE_SCOPES.map((scope) => {
              const isSelected = scope.id === selectedScopeId;
              const wordCount = countWordsInScope(scope);

              return (
                <button
                  key={scope.id}
                  type="button"
                  onClick={() => onSelectScope(scope.id)}
                  className={`group relative flex items-center justify-between rounded-xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-gold-400 bg-gradient-to-br from-gold-500/15 to-amber-600/5 shadow-gold'
                      : 'border-white/10 bg-ink-950/60 hover:border-white/25 hover:bg-ink-900'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-bold ${
                          isSelected ? 'text-gold-300' : 'text-white'
                        }`}
                      >
                        {scope.label}
                      </span>
                      <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                        {wordCount} từ
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{scope.subtitle}</p>
                  </div>

                  <CheckCircle2
                    className={`h-5 w-5 shrink-0 transition ${
                      isSelected ? 'text-gold-400' : 'text-slate-600 group-hover:text-slate-400'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Hero Class Selection */}
        <div className="glass-panel rounded-2xl border border-white/10 p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <Zap className="h-5 w-5 text-gold-400" />
              2. Chọn nhân vật xuất chiến (4 Môn phái Cổ trang)
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Mỗi nhân vật sở hữu ngoại hình 3D và tuyệt kỹ riêng khi trả lời câu hỏi HSK 1.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {HERO_CLASSES.map((hero) => {
              const IconComponent = CLASS_ICONS[hero.id] || Sword;
              const isSelected = hero.id === selectedHeroId;

              return (
                <button
                  key={hero.id}
                  type="button"
                  onClick={() => onSelectHero(hero.id)}
                  className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 ${
                    isSelected
                      ? `${hero.borderActive} bg-gradient-to-br ${hero.accent}`
                      : 'border-white/10 bg-ink-950/65 hover:-translate-y-0.5 hover:border-white/25 hover:bg-ink-900'
                  }`}
                >
                  {/* Decorative watermark Hanzi */}
                  <span className="pointer-events-none absolute -right-2 -top-3 select-none font-hanzi text-7xl font-black text-white/[0.04]">
                    {hero.hanziTitle}
                  </span>

                  <div className="relative flex items-start gap-3.5">
                    {/* Avatar / Icon */}
                    <div
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-ink-900/90 ${hero.iconColor}`}
                    >
                      <IconComponent className="h-7 w-7" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-bold text-white">{hero.name}</h3>
                        <span className="font-hanzi text-sm font-bold text-slate-400">
                          {hero.hanziTitle}
                        </span>
                      </div>

                      <span
                        className={`mt-1 inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${hero.badgeClass}`}
                      >
                        {hero.role}
                      </span>
                    </div>
                  </div>

                  {/* Skill description */}
                  <div className="relative mt-3.5 rounded-xl border border-white/10 bg-ink-950/70 p-3">
                    <p className="text-xs font-bold text-gold-300">
                      Tuyệt kỹ: {hero.skillName}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {hero.skillDescription}
                    </p>
                  </div>

                  {/* Mini stat bars */}
                  <div className="relative mt-3 grid grid-cols-3 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-400">Công</span>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-crimson-500"
                          style={{ width: `${hero.stats.atk}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-400">Thủ</span>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-sky-400"
                          style={{ width: `${hero.stats.def}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-400">Tốc</span>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gold-400"
                          style={{ width: `${hero.stats.spd}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onStartBotBattle}
              className="flex flex-1 items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-crimson-600 via-red-600 to-amber-500 px-6 py-3.5 text-base font-extrabold text-white shadow-crimson transition hover:brightness-110 active:scale-[0.99]"
            >
              <Swords className="h-5 w-5" />
              <span>Chiến đấu (Đấu Bot)</span>
            </button>

            <button
              type="button"
              onClick={onOpenFriendModal}
              className="flex items-center justify-center gap-2 rounded-xl border border-gold-400/35 bg-ink-900 px-6 py-3.5 text-sm font-bold text-gold-300 transition hover:border-gold-400 hover:bg-gold-400/10 sm:w-52"
            >
              <Users className="h-4 w-4" />
              <span>Đấu với bạn</span>
            </button>
          </div>

          <p className="mt-3 text-center text-xs text-slate-400 sm:text-left">
            Đang chọn:{' '}
            <strong className="text-white">{activeHero.name}</strong> · Phạm vi:{' '}
            <strong className="text-gold-300">{activeScope.label}</strong> (
            {countWordsInScope(activeScope)} từ)
          </p>
        </div>

        {/* Game Rules Box at Bottom */}
        <div className="glass-panel rounded-2xl border border-white/10 p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <ScrollText className="h-5 w-5 text-gold-400" />
            Luật chơi Đấu Trí HSK 1
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {GAME_RULES.map((rule, index) => (
              <div
                key={rule.title}
                className="flex gap-3 rounded-xl border border-white/10 bg-ink-950/60 p-3.5"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-gold-400/30 bg-gold-400/10 text-xs font-extrabold text-gold-300">
                  0{index + 1}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white">{rule.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{rule.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Top 5 Leaderboard */}
      <aside className="lg:col-span-4">
        <div className="glass-panel sticky top-24 rounded-2xl border border-gold-400/20 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <Trophy className="h-5 w-5 text-gold-400" />
              Bảng xếp hạng
            </h2>
            <span className="rounded-full border border-gold-400/30 bg-gold-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-gold-300">
              Top 5 Cao thủ
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Vinh danh các học giả đạt điểm Elo cao nhất tuần này.
          </p>

          <div className="mt-5 space-y-3">
            {LEADERBOARD_TOP5.map((player) => {
              const badgeStyle =
                RANK_STYLES[player.rank] || 'bg-ink-800 text-slate-300 border border-white/10';

              return (
                <div
                  key={player.rank}
                  className={`flex items-center gap-3.5 rounded-xl border p-3.5 transition ${
                    player.rank === 1
                      ? 'border-gold-400/40 bg-gradient-to-r from-gold-500/15 to-transparent'
                      : 'border-white/10 bg-ink-950/60 hover:border-white/20'
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold ${badgeStyle}`}
                  >
                    {player.rank === 1 ? <Crown className="h-4 w-4" /> : player.rank}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-bold text-white">{player.name}</p>
                      <span className="shrink-0 text-sm font-extrabold text-gold-300">
                        {player.score}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="truncate">
                        {player.className} · {player.title}
                      </span>
                      <span className="shrink-0 text-emerald-400">Thắng {player.winRate}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-xl border border-dashed border-gold-400/30 bg-gold-400/5 p-4 text-center">
            <p className="text-xs font-semibold text-gold-200">
              Sẵn sàng ghi tên lên Bảng Vàng?
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Hoàn thành các trận Đấu Bot để rèn phản xạ từ vựng HSK 1 trước khi mở khóa mùa giải
              PvP!
            </p>
          </div>
        </div>
      </aside>
    </section>
  );
}
