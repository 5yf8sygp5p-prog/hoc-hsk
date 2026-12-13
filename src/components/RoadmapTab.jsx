import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Lightbulb,
  MessageSquare,
  Star,
  Swords,
  Volume2,
} from 'lucide-react';
import { getLocalizedLessons } from '../data/hsk1Lessons';
import { getPinyinBasics, tr } from '../data/i18n';
import { speakChinese } from '../utils/speech';

const WORD_ORDER_STYLES = [
  'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]',
  'border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF]',
  'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]',
  'border-[#DDD6FE] bg-[#F5F3FF] text-[#5B21B6]',
  'border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239]',
];

export default function RoadmapTab({
  words = [],
  progress,
  lang = 'vi',
  hskVersion = '3.0',
  bookmarks = { wordIds: [], sentences: [] },
  onToggleWordBookmark,
  onToggleDayComplete,
  onPracticeDayInBattle,
}) {
  const DAYS = useMemo(
    () => Array.from({ length: hskVersion === '2.0' ? 15 : 30 }, (_, i) => i + 1),
    [hskVersion]
  );
  const safeProgress = progress || {
    stars: 0,
    completedDays: [],
  };

  const completedDays = Array.isArray(safeProgress.completedDays)
    ? safeProgress.completedDays
    : [];
  const stars = Number.isFinite(safeProgress.stars) ? safeProgress.stars : 0;

  const [showDay0, setShowDay0] = useState(true);
  const [selectedDay, setSelectedDay] = useState(() => {
    const firstIncomplete = DAYS.find((d) => !completedDays.includes(d));
    return firstIncomplete || 1;
  });

  const savedWordSet = useMemo(() => new Set(bookmarks.wordIds || []), [bookmarks.wordIds]);
  const pinyinBasics = useMemo(() => getPinyinBasics(lang), [lang]);
  const localizedLessons = useMemo(() => getLocalizedLessons(lang), [lang]);

  const currentLesson = useMemo(
    () => localizedLessons.find((l) => l.lesson === selectedDay) || localizedLessons[0],
    [localizedLessons, selectedDay]
  );

  const dayWords = useMemo(
    () => words.filter((w) => Number(w.lesson) === selectedDay),
    [words, selectedDay]
  );

  const isSelectedDayCompleted = completedDays.includes(selectedDay);

  return (
    <div className="min-h-full bg-[#F5F7FA] px-4 py-6 text-[#1E293B] sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        {/* Header */}
        <header className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#047857]">
              <GraduationCap className="h-3.5 w-3.5" />
              {tr(
                lang,
                'Lộ trình 15 ngày cho người mới bắt đầu từ con số 0',
                '15-Day Step-by-Step Curriculum for Absolute Beginners'
              )}
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#1E293B]">
              {tr(lang, 'Lộ Trình Học HSK 1 Từng Ngày', 'Daily HSK 1 Study Roadmap')}
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              {tr(
                lang,
                'Mỗi ngày chỉ cần 10–15 phút: học 10 từ mới (bấm ★ lưu từ khó) và nắm vững mẫu câu cơ bản.',
                'Just 10–15 minutes a day: learn 10 new words (tap ★ to save tricky ones) and master core patterns.'
              )}
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-2.5 sm:min-w-[220px]">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-semibold text-[#64748B]">
                <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                {tr(lang, 'Sao HSK', 'HSK Stars')}
              </div>
              <div className="mt-0.5 text-lg font-extrabold text-[#1E293B]">{stars} ⭐</div>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-semibold text-[#64748B]">
                <BookOpen className="h-3.5 w-3.5 text-[#10B981]" />
                {tr(lang, 'Tiến độ', 'Progress')}
              </div>
              <div className="mt-0.5 text-lg font-extrabold text-[#10B981]">
                {completedDays.length}/15
              </div>
            </div>
          </div>
        </header>

        {/* SECTION 1: Day 0 — Beginner Pinyin & 4 Tones */}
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
                  {tr(
                    lang,
                    '1. Ngày 0 — Nhập môn cho người chưa biết gì (4 Thanh điệu & Pinyin)',
                    '1. Day 0 — Beginner Guide (4 Mandarin Tones & Pinyin)'
                  )}
                </h2>
                <p className="text-sm text-[#64748B]">
                  {tr(
                    lang,
                    'Chưa từng học tiếng Trung? Nghe thử 4 thanh điệu kinh điển này trước khi vào Ngày 1 nhé!',
                    'Brand new to Chinese? Listen to the 4 classic tones before starting Day 1!'
                  )}
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#475569]">
              {showDay0
                ? tr(lang, 'Thu gọn', 'Collapse')
                : tr(lang, 'Mở hướng dẫn', 'Expand')}
              {showDay0 ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </span>
          </button>

          {showDay0 && (
            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {pinyinBasics.tones.map((t) => (
                  <div
                    key={t.tone}
                    className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition hover:border-[#10B981]"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                          style={{
                            backgroundColor: `${t.accent}1A`,
                            color: t.accent,
                          }}
                        >
                          {t.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => speakChinese(t.hanzi)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#1E293B] shadow-sm transition hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#047857]"
                          title={tr(lang, `Nghe ${t.pinyin}`, `Listen to ${t.pinyin}`)}
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-baseline gap-2.5">
                        <span className="text-3xl font-extrabold text-[#1E293B]">{t.hanzi}</span>
                        <span className="text-lg font-bold text-[#059669]">{t.pinyin}</span>
                        <span className="text-xs font-semibold text-[#64748B]">
                          ({t.meaning})
                        </span>
                      </div>

                      <p className="mt-2 text-xs font-bold text-[#334155]">{t.contour}</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#64748B]">{t.guide}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {pinyinBasics.tips.map((tip, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl border border-[#E2E8F0] bg-white p-3.5"
                  >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#D97706]">
                      <Lightbulb className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <h3 className="text-xs font-bold text-[#1E293B]">{tip.title}</h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#64748B]">
                        {tip.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* SECTION 2: 15-Day Curriculum */}
        <section className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#10B981]">
                <BookOpen className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#1E293B]">
                  {tr(
                    lang,
                    '2. Giáo trình HSK 1 từng ngày (Ngày 1 → Ngày 15)',
                    '2. Day-by-Day HSK 1 Curriculum (Day 1 → Day 15)'
                  )}
                </h2>
                <p className="text-sm text-[#64748B]">
                  {tr(
                    lang,
                    'Chọn từng ngày bên dưới để học 10 từ vựng, mẫu câu ngữ pháp và hội thoại thực tế.',
                    'Select a day below to study 10 words, core grammar structures, and real dialogues.'
                  )}
                </p>
              </div>
            </div>

            <div className="text-xs font-bold text-[#047857]">
              {tr(
                lang,
                `Đã hoàn thành ${completedDays.length} / 15 ngày`,
                `Completed ${completedDays.length} / 15 days`
              )}
            </div>
          </div>

          {/* 15-Day Strip */}
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-15">
            {DAYS.map((dayNum) => {
              const isSelected = selectedDay === dayNum;
              const isDone = completedDays.includes(dayNum);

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
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] hover:bg-white'
                  }`}
                >
                  <span className="text-[10px] font-semibold opacity-85">
                    {tr(lang, 'Ngày', 'Day')}
                  </span>
                  <span className="text-sm font-extrabold">{dayNum}</span>
                  {isDone && (
                    <span
                      className={`mt-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full ${
                        isSelected ? 'bg-white text-[#10B981]' : 'bg-[#10B981] text-white'
                      }`}
                    >
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Day Detail Card */}
          {currentLesson && (
            <div className="mt-6 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              <div className="flex flex-col gap-3 border-b border-[#E2E8F0] pb-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#10B981] px-3 py-0.5 text-xs font-bold text-white">
                      {tr(lang, `Ngày ${selectedDay} / 15`, `Day ${selectedDay} / 15`)}
                    </span>
                    {isSelectedDayCompleted && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-bold text-[#047857]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {tr(lang, 'Đã hoàn thành', 'Completed')}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-xl font-extrabold text-[#1E293B]">
                    {currentLesson.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-[#64748B]">{currentLesson.theme}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleDayComplete?.(selectedDay)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                      isSelectedDayCompleted
                        ? 'border border-[#10B981] bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5]'
                        : 'border border-[#CBD5E1] bg-white text-[#1E293B] hover:border-[#10B981] hover:text-[#047857]'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                    {isSelectedDayCompleted
                      ? tr(lang, `Đã xong Ngày ${selectedDay} ✓`, `Day ${selectedDay} Done ✓`)
                      : tr(
                          lang,
                          `Hoàn thành Ngày ${selectedDay} (+30 ⭐)`,
                          `Complete Day ${selectedDay} (+30 ⭐)`
                        )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onPracticeDayInBattle?.(selectedDay)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#059669]"
                  >
                    <Swords className="h-4 w-4" />
                    {tr(
                      lang,
                      `Thi đấu ôn Ngày ${selectedDay}`,
                      `Battle Quiz · Day ${selectedDay}`
                    )}
                  </button>
                </div>
              </div>

              {/* 10 New Words of the Day (EVERY word has ★ Star button!) */}
              <div className="mt-5">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#1E293B]">
                    {tr(
                      lang,
                      `Từ vựng mới của Ngày ${selectedDay} (${dayWords.length} từ)`,
                      `New Words for Day ${selectedDay} (${dayWords.length} words)`
                    )}
                  </h4>
                  <span className="text-xs text-[#64748B]">
                    {tr(
                      lang,
                      'Bấm ★ để lưu từ khó · Bấm loa để nghe phát âm',
                      'Tap ★ to star tricky words · Tap speaker to listen'
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                  {dayWords.map((word) => {
                    const isStarred = savedWordSet.has(word.id);
                    return (
                      <div
                        key={word.id || `${word.lesson}-${word.hanzi}`}
                        className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-3.5 transition hover:border-[#10B981]/60 hover:shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <div>
                            <div className="font-hanzi text-2xl font-extrabold text-[#1E293B]">
                              {word.hanzi}
                            </div>
                            <div className="text-xs font-bold text-[#059669]">{word.pinyin}</div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onToggleWordBookmark?.(word.id)}
                              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition ${
                                isStarred
                                  ? 'border-amber-300 bg-amber-50 text-amber-500'
                                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8] hover:border-amber-300 hover:text-amber-500'
                              }`}
                              title={tr(lang, 'Đánh dấu ★', 'Star ★')}
                            >
                              <Star
                                className={`h-3.5 w-3.5 ${isStarred ? 'fill-amber-400' : ''}`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => speakChinese(word.hanzi)}
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#10B981] transition hover:border-[#10B981] hover:bg-[#ECFDF5]"
                              title={tr(lang, 'Nghe phát âm', 'Listen')}
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="mt-2 border-t border-[#F1F5F9] pt-2 text-xs font-semibold text-[#334155]">
                          {word.meaning}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Grammar & Dialogue Grid */}
              <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1E293B]">
                    <GraduationCap className="h-4 w-4 text-[#10B981]" />
                    {tr(
                      lang,
                      'Mẫu câu & Trật tự từ trọng tâm',
                      'Core Sentence Patterns & Word Order'
                    )}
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
                              <div className="font-hanzi text-sm font-bold text-[#1E293B]">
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
                    {tr(
                      lang,
                      'Hội thoại mẫu A / B (Bấm loa để luyện nghe)',
                      'Sample A / B Dialogues (Tap speaker to listen)'
                    )}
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
                                <div className="flex min-w-0 items-start gap-2.5">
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
                                    <div className="font-hanzi text-sm font-bold text-[#1E293B]">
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
