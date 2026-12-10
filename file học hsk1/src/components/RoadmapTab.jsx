import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  Gift,
  GraduationCap,
  Lock,
  MessageSquare,
  Sparkles,
  Star,
  Swords,
  Volume2,
} from 'lucide-react';
import { HSK1_LESSONS } from '../data/hsk1Lessons';
import {
  CHECKIN_MILESTONES,
  OUTFIT_SKINS,
  PINYIN_BASICS,
  getUnlockedSkinIds,
  hasCheckedInToday,
} from '../data/skinsAndProgress';
import { speakChinese } from '../utils/speech';

const DAYS = Array.from({ length: 15 }, (_, idx) => idx + 1);

const WORD_ORDER_STYLES = [
  'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]',
  'border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF]',
  'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]',
  'border-[#DDD6FE] bg-[#F5F3FF] text-[#5B21B6]',
  'border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239]',
];

export default function RoadmapTab({
  words = [],
  progress = { checkInDays: 0, lastCheckInDate: null, stars: 0, completedDays: [], selectedSkinId: 'classic' },
  onCheckIn,
  onSimulateNextDay,
  onToggleDayComplete,
  selectedSkinId,
  onSelectSkin,
  onPracticeDayInBattle,
}) {
  const completedDays = progress?.completedDays || [];
  const checkInDays = progress?.checkInDays || 0;
  const stars = progress?.stars || 0;
  const activeSkinId = selectedSkinId || progress?.selectedSkinId || 'classic';
  const checkedInToday = hasCheckedInToday(progress);

  const initialDay = useMemo(() => {
    const firstUnfinished = DAYS.find((d) => !completedDays.includes(d));
    return firstUnfinished || 1;
  }, []);

  const [selectedDay, setSelectedDay] = useState(initialDay);
  const [showDay0, setShowDay0] = useState(true);

  const unlockedSkinIds = useMemo(() => getUnlockedSkinIds(checkInDays), [checkInDays]);

  const currentLesson = useMemo(
    () => HSK1_LESSONS.find((l) => l.lesson === selectedDay) || HSK1_LESSONS[0],
    [selectedDay]
  );

  const dayWords = useMemo(
    () => words.filter((w) => w.lesson === selectedDay),
    [words, selectedDay]
  );

  const isSelectedDayCompleted = completedDays.includes(selectedDay);
  const checkInProgressPct = Math.min(100, Math.round((checkInDays / 14) * 100));
  const studyProgressPct = Math.round((completedDays.length / 15) * 100);

  return (
    <div className="min-h-full bg-[#F5F7FA] px-4 py-6 text-[#1E293B] sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        {/* Header */}
        <header className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#047857]">
              <GraduationCap className="h-3.5 w-3.5" />
              Lộ trình 15 ngày cho người mới bắt đầu từ con số 0
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#1E293B]">
              Học HSK 1 Từng Ngày &amp; Điểm Danh Nhận Trang Phục
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Mỗi ngày chỉ cần 10–15 phút: học 10 từ mới, nắm 1 mẫu câu, rồi vào Đấu trí 3D để nhớ lâu gấp đôi!
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-2.5 sm:min-w-[300px]">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-semibold text-[#64748B]">
                <Flame className="h-3.5 w-3.5 text-[#F97316]" />
                Điểm danh
              </div>
              <div className="mt-0.5 text-lg font-extrabold text-[#1E293B]">
                {checkInDays} <span className="text-xs font-semibold text-[#64748B]">ngày</span>
              </div>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-semibold text-[#64748B]">
                <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                Sao HSK
              </div>
              <div className="mt-0.5 text-lg font-extrabold text-[#1E293B]">{stars} ⭐</div>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-semibold text-[#64748B]">
                <BookOpen className="h-3.5 w-3.5 text-[#10B981]" />
                Tiến độ
              </div>
              <div className="mt-0.5 text-lg font-extrabold text-[#10B981]">
                {completedDays.length}/15
              </div>
            </div>
          </div>
        </header>

        {/* SECTION 1: Daily Check-in & Outfit Unlock */}
        <section className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#10B981]">
                  <CalendarCheck className="h-4 w-4" />
                </span>
                <h2 className="text-lg font-bold text-[#1E293B]">
                  1. Điểm danh hàng ngày &amp; Mở khóa Trang phục 3D
                </h2>
              </div>
              <p className="mt-1 text-sm text-[#64748B]">
                Điểm danh đều đặn để tích Sao HSK và mở khóa trang phục cổ trang, ngân hà, Trạng Nguyên cho nhân vật chiến đấu!
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onCheckIn && onCheckIn()}
                disabled={checkedInToday}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
                  checkedInToday
                    ? 'cursor-default border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
                    : 'bg-[#10B981] text-white shadow-sm hover:bg-[#059669] active:scale-[0.99]'
                }`}
              >
                {checkedInToday ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Đã điểm danh hôm nay ✓
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Điểm danh hôm nay (+50 ⭐)
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onSimulateNextDay && onSimulateNextDay()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-3 text-xs font-bold text-[#475569] transition hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#047857]"
                title="Tăng nhanh 1 ngày điểm danh để trải nghiệm mở khóa trang phục"
              >
                <Gift className="h-4 w-4 text-[#10B981]" />
                +1 ngày (Thử mở quà)
              </button>
            </div>
          </div>

          {/* Progress Bar toward 14-day milestone */}
          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#64748B]">
              <span>Hành trình điểm danh mở full bộ trang phục</span>
              <span className="text-[#047857]">
                {Math.min(checkInDays, 14)} / 14 ngày ({checkInProgressPct}%)
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className="h-full rounded-full bg-[#10B981] transition-all duration-500"
                style={{ width: `${checkInProgressPct}%` }}
              />
            </div>
          </div>

          {/* 4 Milestone Reward Cards */}
          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {CHECKIN_MILESTONES.map((milestone) => {
              const reached = checkInDays >= milestone.days;
              const skin = milestone.skinId
                ? OUTFIT_SKINS.find((s) => s.id === milestone.skinId)
                : null;
              const isEquipped = skin && activeSkinId === skin.id;
              const accentColor = skin?.accent || '#10B981';

              return (
                <div
                  key={milestone.days}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                    reached
                      ? 'border-[#A7F3D0] bg-[#F0FDF9]'
                      : 'border-[#E2E8F0] bg-[#F8FAFC]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold"
                        style={{
                          backgroundColor: reached ? `${accentColor}1A` : '#E2E8F0',
                          color: reached ? accentColor : '#475569',
                        }}
                      >
                        <Award className="h-3.5 w-3.5" />
                        Ngày {milestone.days}
                      </span>
                      {reached ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#059669]">
                          <Check className="h-3.5 w-3.5" />
                          Đã đạt
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#94A3B8]">
                          <Lock className="h-3 w-3" />
                          Còn {milestone.days - checkInDays} ngày
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2.5 text-sm font-bold text-[#1E293B]">{milestone.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">{milestone.reward}</p>
                    {skin && (
                      <p className="mt-1.5 text-[11px] font-medium text-[#475569]">
                        {skin.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-3.5 pt-2.5 border-t border-[#E2E8F0]/70">
                    {skin ? (
                      reached ? (
                        <button
                          type="button"
                          onClick={() => onSelectSkin && onSelectSkin(skin.id)}
                          className={`w-full rounded-lg px-3 py-2 text-xs font-bold transition ${
                            isEquipped
                              ? 'border border-[#10B981] bg-[#ECFDF5] text-[#047857]'
                              : 'bg-[#10B981] text-white hover:bg-[#059669]'
                          }`}
                        >
                          {isEquipped ? 'Đang mặc ✓' : 'Mặc trang phục'}
                        </button>
                      ) : (
                        <div className="flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#94A3B8]">
                          <Lock className="h-3.5 w-3.5" />
                          Mở ở mốc {milestone.days} ngày
                        </div>
                      )
                    ) : (
                      <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
                        <span>Trang phục mặc định</span>
                        <button
                          type="button"
                          onClick={() => onSelectSkin && onSelectSkin('classic')}
                          className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                            activeSkinId === 'classic'
                              ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                              : 'border border-[#CBD5E1] bg-white text-[#475569] hover:border-[#10B981] hover:text-[#047857]'
                          }`}
                        >
                          {activeSkinId === 'classic' ? 'Đang mặc ✓' : 'Mặc Nguyên bản'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Unlocked Wardrobe Summary Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs">
            <span className="font-semibold text-[#475569]">
              Tủ trang phục đã mở:{' '}
              <strong className="text-[#047857]">
                {unlockedSkinIds.length}/{OUTFIT_SKINS.length}
              </strong>
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {OUTFIT_SKINS.map((skin) => {
                const isUnlocked = unlockedSkinIds.includes(skin.id);
                const isActive = activeSkinId === skin.id;
                return (
                  <button
                    key={skin.id}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => isUnlocked && onSelectSkin && onSelectSkin(skin.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold transition ${
                      isActive
                        ? 'bg-[#10B981] text-white'
                        : isUnlocked
                        ? 'border border-[#CBD5E1] bg-white text-[#334155] hover:border-[#10B981] hover:text-[#047857]'
                        : 'cursor-not-allowed border border-[#E2E8F0] bg-[#F1F5F9] text-[#94A3B8]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: isActive ? '#FFFFFF' : skin.accent }}
                    />
                    {skin.name}
                    {!isUnlocked && <Lock className="h-3 w-3" />}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 2: Day 0 — Beginner Pinyin & 4 Tones */}
        <section className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm">
          <button
            type="button"
            onClick={() => setShowDay0((prev) => !prev)}
            className="flex w-full items-center justify-between gap-3 text-left"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#10B981]">
                <Volume2 className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#1E293B]">
                  2. Ngày 0 — Nhập môn cho người chưa biết gì (4 Thanh điệu &amp; Pinyin)
                </h2>
                <p className="text-sm text-[#64748B]">
                  Chưa từng học tiếng Trung? Nghe thử 4 thanh điệu kinh điển này trước khi vào Ngày 1 nhé!
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#475569]">
              {showDay0 ? 'Thu gọn' : 'Mở hướng dẫn'}
              {showDay0 ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </span>
          </button>

          {showDay0 && (
            <div className="mt-5 space-y-4">
              {/* 4 Tones Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {PINYIN_BASICS.tones.map((item) => (
                  <div
                    key={item.tone}
                    className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition hover:border-[#10B981]/60 hover:bg-white"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                          style={{
                            backgroundColor: `${item.accent}1A`,
                            color: item.accent,
                          }}
                        >
                          {item.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => speakChinese(item.hanzi, { rate: 0.8 })}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#10B981] shadow-sm transition hover:border-[#10B981] hover:bg-[#ECFDF5]"
                          title={`Nghe phát âm ${item.hanzi} (${item.pinyin})`}
                          aria-label={`Nghe phát âm ${item.pinyin}`}
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-baseline gap-2.5">
                        <span className="text-3xl font-extrabold text-[#1E293B]">{item.hanzi}</span>
                        <span className="text-xl font-bold text-[#059669]">{item.pinyin}</span>
                      </div>
                      <div className="mt-1 text-sm font-bold text-[#334155]">
                        Nghĩa: {item.meaning}
                      </div>
                      <div className="mt-1 text-xs font-semibold text-[#64748B]">{item.contour}</div>
                    </div>
                    <p className="mt-2.5 border-t border-[#E2E8F0] pt-2 text-xs leading-relaxed text-[#64748B]">
                      {item.guide}
                    </p>
                  </div>
                ))}
              </div>

              {/* 4 Beginner Pinyin Tips */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {PINYIN_BASICS.tips.map((tip) => (
                  <div
                    key={tip.title}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                  >
                    <h3 className="text-xs font-bold text-[#047857]">{tip.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">{tip.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* SECTION 3: 15-Day HSK 1 Study Roadmap */}
        <section className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#10B981]">
                <BookOpen className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#1E293B]">
                  3. Giáo trình HSK 1 từng ngày (Ngày 1 → Ngày 15)
                </h2>
                <p className="text-sm text-[#64748B]">
                  Chọn một ngày để học 10 từ vựng, xem cấu trúc câu &amp; nghe hội thoại mẫu.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-[#047857]">
              <span>Hoàn thành: {completedDays.length}/15 ngày ({studyProgressPct}%)</span>
            </div>
          </div>

          {/* 15-Day Selector Strip */}
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-[repeat(15,minmax(0,1fr))]">
            {DAYS.map((dayNum) => {
              const isDone = completedDays.includes(dayNum);
              const isSelected = selectedDay === dayNum;
              return (
                <button
                  key={dayNum}
                  type="button"
                  onClick={() => setSelectedDay(dayNum)}
                  className={`relative flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-xs font-bold transition ${
                    isSelected
                      ? 'border-[#10B981] bg-[#10B981] text-white shadow-sm'
                      : isDone
                      ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] hover:border-[#10B981]'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#10B981]/60 hover:bg-white'
                  }`}
                >
                  <span className="text-[10px] font-semibold opacity-80">Ngày</span>
                  <span className="text-sm font-extrabold">{dayNum}</span>
                  {isDone && (
                    <span
                      className={`mt-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full ${
                        isSelected ? 'bg-white/25 text-white' : 'bg-[#10B981] text-white'
                      }`}
                    >
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Day Detailed Study Card */}
          {currentLesson && (
            <div className="mt-5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              {/* Day Header & Actions */}
              <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#10B981] px-3 py-0.5 text-xs font-bold text-white">
                      Ngày {selectedDay} / 15
                    </span>
                    {isSelectedDayCompleted && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-bold text-[#047857]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Đã hoàn thành
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-xl font-extrabold text-[#1E293B]">
                    {currentLesson.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-[#64748B]">Chủ đề: {currentLesson.theme}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleDayComplete && onToggleDayComplete(selectedDay)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                      isSelectedDayCompleted
                        ? 'border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5]'
                        : 'border border-[#10B981] bg-white text-[#047857] hover:bg-[#ECFDF5]'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {isSelectedDayCompleted
                      ? `Đã hoàn thành Ngày ${selectedDay} ✓`
                      : `Hoàn thành Ngày ${selectedDay} (+30 ⭐)`}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onPracticeDayInBattle && onPracticeDayInBattle(selectedDay)
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#059669]"
                  >
                    <Swords className="h-4 w-4" />
                    Vào Đấu trí ôn Ngày {selectedDay}
                  </button>
                </div>
              </div>

              {/* 10 New Words of the Day */}
              <div className="mt-5">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#1E293B]">
                    Từ vựng mới của Ngày {selectedDay} ({dayWords.length} từ)
                  </h4>
                  <span className="text-xs text-[#64748B]">
                    Bấm biểu tượng loa để nghe phát âm chuẩn Bắc Kinh
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                  {dayWords.map((word) => (
                    <div
                      key={word.id || `${word.lesson}-${word.hanzi}`}
                      className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-3.5 transition hover:border-[#10B981]/60 hover:shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-2xl font-extrabold text-[#1E293B]">
                            {word.hanzi}
                          </div>
                          <div className="text-xs font-bold text-[#059669]">{word.pinyin}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakChinese(word.hanzi)}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#10B981] transition hover:border-[#10B981] hover:bg-[#ECFDF5]"
                          title={`Nghe phát âm ${word.hanzi}`}
                          aria-label={`Nghe phát âm ${word.hanzi}`}
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-2 border-t border-[#F1F5F9] pt-2 text-xs font-semibold text-[#334155]">
                        {word.meaning}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Grammar & Dialogue Grid */}
              <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* Key Grammar */}
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1E293B]">
                    <GraduationCap className="h-4 w-4 text-[#10B981]" />
                    Mẫu câu &amp; Trật tự từ trọng tâm
                  </div>

                  <div className="mt-3 space-y-3.5">
                    {(currentLesson.grammar || []).map((g, idx) => (
                      <div
                        key={g.title || idx}
                        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                      >
                        <div className="text-xs font-extrabold text-[#047857]">{g.title}</div>
                        <div className="mt-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 font-mono text-xs font-semibold text-[#1E293B]">
                          {g.pattern}
                        </div>

                        {Array.isArray(g.wordOrder) && g.wordOrder.length > 0 && (
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            {g.wordOrder.map((part, pIdx) => (
                              <span
                                key={`${part}-${pIdx}`}
                                className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                                  WORD_ORDER_STYLES[pIdx % WORD_ORDER_STYLES.length]
                                }`}
                              >
                                {part}
                              </span>
                            ))}
                          </div>
                        )}

                        <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                          {g.explanation}
                        </p>

                        {g.example && (
                          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2">
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-[#1E293B]">
                                {g.example.hanzi}
                              </div>
                              <div className="text-xs font-medium text-[#047857]">
                                {g.example.pinyin}
                              </div>
                              <div className="text-xs text-[#475569]">{g.example.meaning}</div>
                            </div>
                            <button
                              type="button"
                              onClick={() => speakChinese(g.example.hanzi)}
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#10B981] shadow-sm transition hover:bg-[#10B981] hover:text-white"
                              title="Nghe câu ví dụ"
                              aria-label="Nghe câu ví dụ"
                            >
                              <Volume2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sample A/B Dialogue */}
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1E293B]">
                    <MessageSquare className="h-4 w-4 text-[#10B981]" />
                    Hội thoại mẫu A / B (Bấm loa để luyện nghe)
                  </div>

                  <div className="mt-3 space-y-3.5">
                    {(currentLesson.dialogues || []).slice(0, 2).map((dlg, dIdx) => (
                      <div
                        key={dlg.title || dIdx}
                        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                      >
                        <div className="mb-2.5 text-xs font-extrabold text-[#334155]">
                          {dlg.title}
                        </div>
                        <div className="space-y-2">
                          {(dlg.lines || []).map((line, lIdx) => {
                            const isSpeakerA = line.speaker === 'A';
                            return (
                              <div
                                key={`${line.speaker}-${lIdx}`}
                                className="flex items-center justify-between gap-2.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2"
                              >
                                <div className="flex items-start gap-2.5 min-w-0">
                                  <span
                                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                                      isSpeakerA
                                        ? 'bg-[#ECFDF5] text-[#047857]'
                                        : 'bg-[#EFF6FF] text-[#1D4ED8]'
                                    }`}
                                  >
                                    {line.speaker}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-sm font-bold text-[#1E293B]">
                                      {line.hanzi}
                                    </div>
                                    <div className="text-xs font-medium text-[#059669]">
                                      {line.pinyin}
                                    </div>
                                    <div className="text-xs text-[#64748B]">{line.meaning}</div>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => speakChinese(line.hanzi)}
                                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#10B981] transition hover:border-[#10B981] hover:bg-[#ECFDF5]"
                                  title={`Nghe câu thoại: ${line.hanzi}`}
                                  aria-label={`Nghe câu thoại ${line.hanzi}`}
                                >
                                  <Volume2 className="h-4 w-4" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
