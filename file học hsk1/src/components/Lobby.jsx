import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Image as ImageIcon,
  Info,
  Lock,
  Sparkles,
  Swords,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  BATTLE_SCOPES,
  GAME_RULES,
  HERO_CLASSES,
  LEADERBOARD_TOP5,
} from '../data/gameData';
import { OUTFIT_SKINS } from '../data/skinsAndProgress';
import { ChibiAvatar } from './ChibiAvatars';

const CLASS_NAME_TO_ID = {
  Blossom: 'swordsman',
  Bubbles: 'archer',
  Bliss: 'mage',
  Buttercup: 'monk',
  'Kiếm khách': 'swordsman',
  'Cung thủ': 'archer',
  'Pháp sư': 'mage',
  'Võ tăng': 'monk',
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

const ARENA_BACKGROUNDS = [
  {
    id: 'starry',
    label: 'Bầu trời sao',
    subtitle: 'Mây hồng & ngàn sao lấp lánh',
    image: '/backgrounds/starry-sky.jpg',
  },
  {
    id: 'townsville',
    label: 'Thành phố Townsville',
    subtitle: 'Bầu trời rực rỡ & ánh sáng sắc màu',
    image: '/backgrounds/townsville.jpg',
  },
];

export default function Lobby({
  words = [],
  selectedScopeId,
  onSelectScope,
  selectedHeroId,
  onSelectHero,
  selectedSkinId = 'classic',
  onSelectSkin,
  unlockedSkinIds = ['classic'],
  arenaBg = 'starry',
  onSelectArenaBg,
  user = null,
  onStartBattle,
  onGoToRoadmap,
}) {
  const [isFriendModalOpen, setIsFriendModalOpen] = useState(false);

  const scopeWordCounts = useMemo(() => {
    const counts = {};
    for (const scope of BATTLE_SCOPES) {
      counts[scope.id] = words.filter(
        (w) => w.lesson >= scope.minLesson && w.lesson <= scope.maxLesson
      ).length;
    }
    return counts;
  }, [words]);

  const selectedHero = useMemo(
    () => HERO_CLASSES.find((h) => h.id === selectedHeroId) || HERO_CLASSES[0],
    [selectedHeroId]
  );

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,68%)_minmax(0,32%)]">
      {/* LEFT COLUMN (~68%): Setup + Action Buttons + Rules */}
      <section className="space-y-6 rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm">
        {/* Warm greeting badge when signed in */}
        {user?.nickname && (
          <div className="flex items-center justify-between gap-3 rounded-[10px] border border-[#A7F3D0] bg-gradient-to-r from-[#ECFDF5] via-[#F0FDF4] to-[#FFFFFF] px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#10B981]/15 text-[#059669]">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <span className="truncate text-sm font-extrabold text-[#065F46]">
                Xin chào, {user.nickname}!
              </span>
            </div>
            <span className="shrink-0 rounded-full bg-[#10B981]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#059669]">
              Sẵn sàng đấu trí
            </span>
          </div>
        )}

        {/* 1. Chọn trình độ câu hỏi */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#1E293B]">
              Chọn trình độ câu hỏi
            </h2>
            <span className="text-xs font-medium text-[#64748B]">
              Phạm vi từ vựng HSK 1
            </span>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {BATTLE_SCOPES.map((scope) => {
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
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          isSelected
                            ? 'bg-[#10B981] text-white'
                            : 'bg-[#F1F5F9] text-[#475569]'
                        }`}
                      >
                        {wordCount} từ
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

        {/* 2. Chọn nhân vật */}
        <div className="border-t border-[#F1F5F9] pt-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#1E293B]">
              Chọn nhân vật
            </h2>
            <span className="text-xs font-medium text-[#64748B]">
              Mỗi môn phái có nội tại riêng
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {HERO_CLASSES.map((hero) => {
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
                    <ChibiAvatar
                      classId={hero.id}
                      size={82}
                      skinId={selectedSkinId}
                    />
                  </div>

                  <div className="mt-2 flex items-center gap-1">
                    <span className="text-sm font-bold text-[#1E293B]">
                      {hero.name}
                    </span>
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

          {/* Chọn trang phục (Mở khóa bằng Điểm danh) */}
          <div className="mt-4 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC]/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-xs font-extrabold text-[#1E293B]">
                Chọn trang phục{' '}
                <span className="font-semibold text-[#64748B]">
                  (Mở khóa bằng Điểm danh)
                </span>
              </span>
              <span className="text-[11px] font-semibold text-[#059669]">
                Đã mở {unlockedSkinIds.length}/{OUTFIT_SKINS.length}
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {OUTFIT_SKINS.map((skin) => {
                const isUnlocked = unlockedSkinIds.includes(skin.id);
                const isSelected = isUnlocked && selectedSkinId === skin.id;

                if (isUnlocked) {
                  return (
                    <button
                      key={skin.id}
                      type="button"
                      title={skin.description}
                      onClick={() => onSelectSkin?.(skin.id)}
                      className={`group relative flex flex-col items-start rounded-[10px] border px-3 py-2 text-left transition-all ${
                        isSelected
                          ? 'border-[#10B981] bg-[#ECFDF5] ring-1 ring-[#10B981]/30'
                          : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1.5">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/10"
                            style={{ backgroundColor: skin.accent || '#10B981' }}
                            aria-hidden="true"
                          />
                          <span
                            className={`truncate text-xs font-bold ${
                              isSelected ? 'text-[#059669]' : 'text-[#1E293B]'
                            }`}
                          >
                            {skin.name}
                          </span>
                        </span>
                        {isSelected && (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                        )}
                      </div>
                      <span
                        className={`mt-1 truncate text-[10px] font-semibold ${
                          isSelected ? 'text-[#059669]' : 'text-[#64748B]'
                        }`}
                      >
                        {isSelected ? 'Đang mặc' : skin.badge || 'Đã mở khóa'}
                      </span>
                    </button>
                  );
                }

                return (
                  <button
                    key={skin.id}
                    type="button"
                    title={`${skin.description || skin.name} — Nhấn để tới Lộ trình & Điểm danh`}
                    onClick={() => onGoToRoadmap?.()}
                    className="group relative flex flex-col items-start rounded-[10px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-left transition-all hover:border-[#10B981]/60 hover:bg-[#ECFDF5]/40"
                  >
                    <div className="flex w-full items-center justify-between gap-1.5">
                      <span className="truncate text-xs font-bold text-[#64748B] group-hover:text-[#334155]">
                        {skin.name}
                      </span>
                      <Lock className="h-3.5 w-3.5 shrink-0 text-[#94A3B8] group-hover:text-[#10B981]" />
                    </div>
                    <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-[#94A3B8] group-hover:text-[#059669]">
                      Mốc {skin.requiredDays} ngày
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chọn bối cảnh sân đấu */}
          <div className="mt-3.5 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC]/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1E293B]">
                <ImageIcon className="h-3.5 w-3.5 text-[#10B981]" />
                Chọn bối cảnh sân đấu
              </span>
              <span className="text-[11px] font-medium text-[#64748B]">
                Hiển thị toàn màn hình 3D
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {ARENA_BACKGROUNDS.map((bg) => {
                const isSelected = arenaBg === bg.id;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => onSelectArenaBg?.(bg.id)}
                    className={`group relative flex items-center gap-3 overflow-hidden rounded-[10px] border p-2 text-left transition-all ${
                      isSelected
                        ? 'border-[#10B981] bg-[#ECFDF5] ring-1 ring-[#10B981]/30'
                        : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-[8px] border border-black/10 bg-slate-100">
                      <img
                        src={bg.image}
                        alt={bg.label}
                        draggable={false}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`truncate text-xs font-bold ${
                            isSelected ? 'text-[#059669]' : 'text-[#1E293B]'
                          }`}
                        >
                          {bg.label}
                        </span>
                        {isSelected && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-[#64748B]">
                        {bg.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Hero Skill Detail Strip */}
          {selectedHero && (
            <div className="mt-3 flex items-start gap-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
              <p className="text-xs leading-relaxed text-[#475569]">
                <span className="font-bold text-[#1E293B]">
                  Tuyệt kỹ {selectedHero.name} — {selectedHero.skillName}:{' '}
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
            <span>Chiến đấu</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFriendModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#10B981] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#059669] active:scale-[0.99]"
          >
            <Users className="h-4 w-4" />
            <span>Đấu với bạn</span>
          </button>
        </div>

        {/* 4. Luật chơi */}
        <div className="border-t border-[#F1F5F9] pt-5">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-[#10B981]" />
            <h3 className="text-sm font-extrabold text-[#1E293B]">Luật chơi</h3>
          </div>

          <ul className="mt-3 space-y-2.5 pl-4 text-sm text-[#64748B] list-disc marker:text-[#10B981]">
            {GAME_RULES.map((rule) => (
              <li key={rule.title} className="leading-relaxed">
                <span className="font-semibold text-[#334155]">
                  {rule.title}:{' '}
                </span>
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
              Bảng xếp hạng tháng 12/2026
            </h2>
            <p className="text-xs text-[#64748B]">Top 5 cao thủ HSK 1</p>
          </div>
        </div>

        <ol className="mt-4 space-y-3">
          {LEADERBOARD_TOP5.map((player) => {
            const classId = CLASS_NAME_TO_ID[player.className] || 'swordsman';
            const rankStyle =
              RANK_BADGE_STYLES[player.rank] || RANK_BADGE_STYLES[5];
            const ringStyle =
              AVATAR_RING_STYLES[classId] || AVATAR_RING_STYLES.swordsman;

            return (
              <li
                key={player.rank}
                className="flex items-center gap-3 rounded-[10px] border border-[#F1F5F9] bg-[#F8FAFC]/70 p-2.5 transition hover:border-[#E2E8F0] hover:bg-[#F8FAFC]"
              >
                {/* Rank badge */}
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold ${rankStyle}`}
                >
                  #{player.rank}
                </span>

                {/* Colorful circular chibi avatar */}
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full ring-2 ${ringStyle}`}
                >
                  <ChibiAvatar classId={classId} size={38} />
                </div>

                {/* Name & class */}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#1E293B]">
                    {player.name}
                  </p>
                  <p className="truncate text-xs text-[#64748B]">
                    {player.className}
                  </p>
                </div>

                {/* Elo score */}
                <div className="shrink-0 text-right">
                  <span className="text-sm font-extrabold text-[#059669]">
                    {player.score.toLocaleString('vi-VN')}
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

      {/* Light Mode "Đấu với bạn" Modal */}
      {isFriendModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
          onClick={() => setIsFriendModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="friend-modal-title"
        >
          <div
            className="w-full max-w-sm rounded-[16px] border border-[#E2E8F0] bg-[#FFFFFF] p-6 text-center shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setIsFriendModalOpen(false)}
                aria-label="Đóng thông báo"
                className="rounded-lg p-1 text-[#94A3B8] transition hover:bg-[#F1F5F9] hover:text-[#1E293B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF5] text-[#10B981]">
              <Users className="h-6 w-6" />
            </div>

            <h3
              id="friend-modal-title"
              className="mt-3 text-lg font-extrabold text-[#1E293B]"
            >
              Tính năng đang phát triển
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
              Chế độ tạo phòng và thi đấu trực tiếp cùng bạn bè sẽ sớm ra mắt trong bản cập nhật tiếp theo.
            </p>

            <button
              type="button"
              onClick={() => setIsFriendModalOpen(false)}
              className="mt-5 w-full rounded-[10px] bg-[#10B981] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#059669]"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
