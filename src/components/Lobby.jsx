import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Info,
  Sparkles,
  Swords,
  Trophy,
  Users,
} from 'lucide-react';
import {
  getBattleScopes,
  getGameRules,
  getHeroClasses,
  getLeaderboard,
  tr,
} from '../data/i18n';
import { ChibiAvatar } from './ChibiAvatars';
import FriendBattleModal from './FriendBattleModal';
import useLeaderboard from '../utils/useLeaderboard';

const CLASS_NAME_TO_ID = {
  Blossom: 'swordsman',
  Bubbles: 'archer',
  Bliss: 'mage',
  Buttercup: 'monk',
};

const RANK_BADGE_STYLES = {
  1: 'bg-amber-100 text-amber-700 border-amber-300',
  2: 'bg-slate-100 text-slate-700 border-slate-300',
  3: 'bg-orange-100 text-orange-700 border-orange-300',
  4: 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0]',
  5: 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0]',
};

const AVATAR_RING_STYLES = {
  swordsman: 'bg-pink-50 ring-pink-200',
  archer: 'bg-sky-50 ring-sky-200',
  mage: 'bg-purple-50 ring-purple-200',
  monk: 'bg-emerald-50 ring-emerald-200',
};

export default function Lobby({
  words = [],
  lang = 'vi',
  hskVersion = '3.0',
  onChangeHskVersion,
  dueCount = 0,
  onStartSrsReview,
  selectedScopeId,
  onSelectScope,
  selectedHeroId,
  onSelectHero,
  user = null,
  onStartBattle,
  onStartPvp,
}) {
  const [isFriendModalOpen, setIsFriendModalOpen] = useState(false);

  const scopes = useMemo(() => getBattleScopes(lang, hskVersion), [lang, hskVersion]);
  const heroes = useMemo(() => getHeroClasses(lang), [lang]);
  const rules = useMemo(() => getGameRules(lang), [lang]);
  const sampleLeaderboard = useMemo(() => getLeaderboard(lang), [lang]);
  const {
    players: leaderboard,
    isLive,
    isEmptyLive,
    monthKey,
  } = useLeaderboard(sampleLeaderboard);
  const [boardYear, boardMonth] = isLive ? monthKey.split('-') : ['2026', '12'];

  const scopeWordCounts = useMemo(() => {
    const counts = {};
    for (const scope of scopes) {
      counts[scope.id] = words.filter(
        (w) => w.lesson >= scope.minLesson && w.lesson <= scope.maxLesson
      ).length;
    }
    return counts;
  }, [words, scopes]);

  const selectedHero = useMemo(
    () => heroes.find((h) => h.id === selectedHeroId) || heroes[0],
    [heroes, selectedHeroId]
  );

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,68%)_minmax(0,32%)]">
      {/* LEFT COLUMN (~68%) */}
      <section className="space-y-6 rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm">
        {user?.nickname && (
          <div className="flex items-center justify-between gap-3 rounded-[10px] border border-[#A7F3D0] bg-gradient-to-r from-[#ECFDF5] via-[#F0FDF4] to-[#FFFFFF] px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#10B981]/15 text-[#059669]">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <span className="truncate text-sm font-extrabold text-[#065F46]">
                {tr(lang, `Xin chào, ${user.nickname}!`, `Welcome, ${user.nickname}!`)}
              </span>
            </div>
            <span className="shrink-0 rounded-full bg-[#10B981]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#059669]">
              {tr(lang, 'Sẵn sàng xuất trận', 'Ready for Battle')}
            </span>
          </div>
        )}

        {/* Today's SRS Due Review Card */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-amber-200 bg-gradient-to-r from-amber-50 via-[#FFFBEB] to-white px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <Clock className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-[#1E293B]">
                {tr(
                  lang,
                  `Hôm nay cần ôn: ${dueCount} từ`,
                  `Due for review today: ${dueCount} words`
                )}
              </p>
              <p className="text-xs text-[#64748B]">
                {dueCount > 0
                  ? tr(
                      lang,
                      'Ôn nhanh Flashcard SRS để ghi nhớ bền vững trước khi quên.',
                      'Review due SRS flashcards before you forget them.'
                    )
                  : tr(
                      lang,
                      'Chưa có từ quá hạn! Bấm mở Flashcard SRS để bắt đầu lên lịch ôn.',
                      'No overdue cards! Open SRS Flashcards to schedule new words.'
                    )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onStartSrsReview?.(dueCount > 0)}
            className="shrink-0 rounded-[10px] bg-amber-500 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-amber-600"
          >
            {dueCount > 0
              ? tr(lang, `Ôn ngay (${dueCount})`, `Review Now (${dueCount})`)
              : tr(lang, 'Mở Flashcard SRS', 'Open SRS Deck')}
          </button>
        </div>

        {/* 1. Question Scope + HSK 2.0 / 3.0 Filter */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#1E293B]">
              {tr(lang, 'Chọn trình độ câu hỏi', 'Select Question Scope')}
            </h2>

            {onChangeHskVersion && (
              <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
                <button
                  type="button"
                  onClick={() => onChangeHskVersion('2.0')}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    hskVersion === '2.0'
                      ? 'bg-[#10B981] text-white shadow-xs'
                      : 'text-[#64748B] hover:text-[#1E293B]'
                  }`}
                >
                  HSK 2.0 (150)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeHskVersion('3.0')}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    hskVersion === '3.0'
                      ? 'bg-[#10B981] text-white shadow-xs'
                      : 'text-[#64748B] hover:text-[#1E293B]'
                  }`}
                >
                  HSK 3.0 (500)
                </button>
              </div>
            )}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {scopes.map((scope) => {
              const isSelected = selectedScopeId === scope.id;
              const wordCount = scopeWordCounts[scope.id] ?? 0;

              return (
                <button
                  key={scope.id}
                  type="button"
                  onClick={() => onSelectScope?.(scope.id)}
                  className={`flex items-start justify-between gap-3 rounded-[12px] border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-[#10B981] bg-[#ECFDF5] ring-1 ring-[#10B981]/30'
                      : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-bold ${
                          isSelected ? 'text-[#059669]' : 'text-[#1E293B]'
                        }`}
                      >
                        {scope.label}
                      </span>
                      <span
                        className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          isSelected
                            ? 'bg-[#10B981] text-white'
                            : 'bg-[#F1F5F9] text-[#475569]'
                        }`}
                      >
                        {wordCount} {tr(lang, 'từ', 'words')}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">{scope.subtitle}</p>
                  </div>

                  {isSelected && (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#10B981]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Character Selection */}
        <div className="border-t border-[#F1F5F9] pt-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#1E293B]">
              {tr(lang, 'Chọn nhân vật', 'Choose Your Hero')}
            </h2>
            <span className="text-xs font-medium text-[#64748B]">
              {tr(lang, 'Mỗi nhân vật có tuyệt kỹ riêng', 'Each hero has a unique signature skill')}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {heroes.map((hero) => {
              const isSelected = selectedHeroId === hero.id;

              return (
                <button
                  key={hero.id}
                  type="button"
                  title={`${hero.skillName}: ${hero.skillDescription}`}
                  onClick={() => onSelectHero?.(hero.id)}
                  className={`group relative flex flex-col items-center rounded-[12px] border p-3.5 text-center transition-all ${
                    isSelected
                      ? 'border-[#10B981] bg-[#ECFDF5]/60 ring-2 ring-[#10B981]/25'
                      : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {isSelected && (
                    <span className="absolute right-2.5 top-2.5">
                      <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                    </span>
                  )}

                  <div className="my-1 transition-transform duration-200 group-hover:scale-105">
                    <ChibiAvatar classId={hero.id} size={82} skinId="classic" />
                  </div>

                  <div className="mt-2 flex items-center gap-1">
                    <span className="text-sm font-bold text-[#1E293B]">{hero.name}</span>
                  </div>

                  <span className="mt-0.5 text-[11px] font-medium text-[#64748B]">
                    {hero.role}
                  </span>

                  <span
                    className={`mt-2 line-clamp-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      isSelected
                        ? 'bg-[#10B981]/15 text-[#059669]'
                        : 'bg-[#F1F5F9] text-[#475569]'
                    }`}
                  >
                    {hero.skillName}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedHero && (
            <div className="mt-3 flex items-start gap-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
              <p className="text-xs leading-relaxed text-[#475569]">
                <span className="font-bold text-[#1E293B]">
                  {tr(lang, 'Tuyệt kỹ', 'Signature Skill')} {selectedHero.name} —{' '}
                  {selectedHero.skillName}:{' '}
                </span>
                {selectedHero.skillDescription}
              </p>
            </div>
          )}
        </div>

        {/* 3. Action Buttons */}
        <div className="grid grid-cols-1 gap-3 border-t border-[#F1F5F9] pt-5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onStartBattle?.()}
            className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#10B981] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#059669] active:scale-[0.99]"
          >
            <Swords className="h-4 w-4" />
            <span>{tr(lang, 'Chiến đấu', 'Start Battle')}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFriendModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#10B981] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#059669] active:scale-[0.99]"
          >
            <Users className="h-4 w-4" />
            <span>{tr(lang, 'Đấu với bạn', 'Play with Friends')}</span>
          </button>
        </div>

        {/* 4. Game Rules */}
        <div className="border-t border-[#F1F5F9] pt-5">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-[#10B981]" />
            <h3 className="text-sm font-extrabold text-[#1E293B]">
              {tr(lang, 'Luật chơi', 'How to Play')}
            </h3>
          </div>

          <ul className="mt-3 list-disc space-y-2.5 pl-4 text-sm text-[#64748B] marker:text-[#10B981]">
            {rules.map((rule) => (
              <li key={rule.title} className="leading-relaxed">
                <span className="font-semibold text-[#334155]">{rule.title}: </span>
                <span>{rule.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* RIGHT COLUMN (~32%): Leaderboard */}
      <aside className="rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm">
        <div className="flex items-center gap-2.5 border-b border-[#F1F5F9] pb-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#1E293B]">
              {tr(
                lang,
                `Bảng xếp hạng tháng ${Number(boardMonth)}/${boardYear}`,
                `Leaderboard · ${boardMonth}/${boardYear}`
              )}
            </h2>
            <p className="flex items-center gap-1.5 text-xs text-[#64748B]">
              {isLive ? (
                <>
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  {tr(lang, 'Trực tiếp · Top 5 cao thủ', 'Live · Top 5 champions')}
                </>
              ) : (
                tr(lang, 'Dữ liệu mẫu · Top 5', 'Sample data · Top 5')
              )}
            </p>
          </div>
        </div>

        {isEmptyLive && (
          <p className="mt-4 rounded-[10px] bg-[#F8FAFC] p-3 text-center text-sm text-[#64748B]">
            {tr(
              lang,
              'Chưa có ai trên bảng tháng này. Đăng nhập và thắng một trận để lên top!',
              'Nobody is on the board yet. Sign in and win a match to take the top spot!'
            )}
          </p>
        )}
        <ol className="mt-4 space-y-3">
          {leaderboard.map((player) => {
            const classId = player.classId || CLASS_NAME_TO_ID[player.className] || 'swordsman';
            const rankStyle = RANK_BADGE_STYLES[player.rank] || RANK_BADGE_STYLES[5];
            const ringStyle = AVATAR_RING_STYLES[classId] || AVATAR_RING_STYLES.swordsman;

            return (
              <li
                key={`${player.rank}-${player.name}`}
                className="flex items-center gap-3 rounded-[10px] border border-[#F1F5F9] bg-[#F8FAFC]/70 p-2.5 transition hover:border-[#E2E8F0] hover:bg-[#F8FAFC]"
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold ${rankStyle}`}
                >
                  #{player.rank}
                </span>

                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full ring-2 ${ringStyle}`}
                >
                  <ChibiAvatar classId={classId} size={38} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#1E293B]">{player.name}</p>
                  <p className="truncate text-xs text-[#64748B]">
                    {player.className} ·{' '}
                    {player.title ||
                      tr(
                        lang,
                        `${player.wins} thắng / ${player.matches} trận`,
                        `${player.wins} wins / ${player.matches} matches`
                      )}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <span className="text-sm font-extrabold text-[#059669]">
                    {player.score.toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN')}
                  </span>
                  <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#94A3B8]">
                    Elo
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </aside>

      <FriendBattleModal
        isOpen={isFriendModalOpen}
        onClose={() => setIsFriendModalOpen(false)}
        lang={lang}
        user={user}
        heroId={selectedHeroId}
        words={words}
        onStartPvp={(info) => {
          setIsFriendModalOpen(false);
          onStartPvp?.(info);
        }}
      />

    </div>
  );
}
