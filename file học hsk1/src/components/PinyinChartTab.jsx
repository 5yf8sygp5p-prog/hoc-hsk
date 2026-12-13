import React, { useState } from 'react';
import { Languages, Mic2, Volume2 } from 'lucide-react';
import { FINAL_GROUPS, INITIAL_GROUPS, TONES } from '../data/pinyinData';
import { speakChinese } from '../utils/speech';
import { tr } from '../data/i18n';

function ToneGlyph({ path, active }) {
  return (
    <svg viewBox="0 0 80 46" className="h-10 w-20" aria-hidden="true">
      <path
        d={path}
        fill="none"
        stroke={active ? '#059669' : '#10B981'}
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function PinyinChartTab({ lang = 'vi' }) {
  const [active, setActive] = useState(null); // { kind, item }

  const play = (kind, item) => {
    setActive({ kind, item });
    speakChinese(item.char, { rate: 0.85 });
  };

  const meaning = (it) => tr(lang, it.meaningVi, it.meaningEn);
  const tip = (it) => tr(lang, it.tipVi, it.tipEn);

  const renderGroups = (groups, kind) =>
    groups.map((group) => (
      <div key={group.id} className="mt-4 first:mt-0">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#64748B]">
          {tr(lang, group.vi, group.en)}
        </p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-8">
          {group.items.map((it) => {
            const isActive = active?.item === it;
            return (
              <button
                key={it.sym}
                type="button"
                onClick={() => play(kind, it)}
                className={`group flex flex-col items-center rounded-[12px] border px-2 py-2.5 text-center transition active:scale-[0.97] ${
                  isActive
                    ? 'border-[#10B981] bg-[#ECFDF5] ring-2 ring-[#10B981]/25'
                    : 'border-[#E2E8F0] bg-white hover:border-[#10B981]/60 hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="text-xl font-extrabold text-[#059669]">{it.sym}</span>
                <span className="mt-0.5 font-hanzi text-sm font-bold text-[#1E293B]">{it.char}</span>
                <span className="text-[11px] font-semibold text-[#64748B]">{it.py}</span>
              </button>
            );
          })}
        </div>
      </div>
    ));

  return (
    <div className="space-y-5">
      <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#10B981]">
            <Languages className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-[#1E293B]">
              {tr(lang, 'Bảng Pinyin tương tác', 'Interactive Pinyin Chart')}
            </h2>
            <p className="text-xs text-[#64748B]">
              {tr(
                lang,
                '21 thanh mẫu · 36 vận mẫu · 4 thanh điệu. Bấm vào từng ô để nghe phát âm chuẩn.',
                '21 initials · 36 finals · 4 tones. Tap any tile to hear the pronunciation.'
              )}
            </p>
          </div>
        </div>

        {/* Detail panel */}
        <div className="mt-4 rounded-[12px] border border-[#A7F3D0] bg-gradient-to-r from-[#ECFDF5] to-white p-4">
          {!active ? (
            <p className="text-sm font-medium text-[#047857]">
              {tr(
                lang,
                '👆 Chọn một âm bên dưới để xem ví dụ & cách đặt khẩu hình.',
                '👆 Pick a sound below to see an example and mouth-shape guide.'
              )}
            </p>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#10B981] text-white shadow-sm">
                  <span className="text-2xl font-extrabold leading-none">{active.item.sym}</span>
                  <span className="mt-1 text-[11px] font-semibold opacity-90">
                    {active.item.py}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-hanzi text-2xl font-bold text-[#1E293B]">
                      {active.item.exHanzi}
                    </span>
                    <span className="text-sm font-semibold text-[#059669]">
                      {active.item.exPinyin}
                    </span>
                    <span className="text-sm text-[#475569]">— {meaning(active.item)}</span>
                  </div>
                  <p className="mt-1.5 flex items-start gap-1.5 text-sm leading-relaxed text-[#334155]">
                    <Mic2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                    <span>
                      <strong>{tr(lang, 'Khẩu hình: ', 'Mouth shape: ')}</strong>
                      {tip(active.item)}
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => speakChinese(active.item.char, { rate: 0.8 })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981] bg-white px-3.5 py-2 text-xs font-bold text-[#059669] transition hover:bg-[#ECFDF5]"
                >
                  <Volume2 className="h-4 w-4" />
                  {tr(lang, 'Âm', 'Sound')}
                </button>
                <button
                  type="button"
                  onClick={() => speakChinese(active.item.exHanzi, { rate: 0.85 })}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#059669]"
                >
                  <Volume2 className="h-4 w-4" />
                  {tr(lang, 'Ví dụ', 'Example')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tones */}
      <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 shadow-sm">
        <h3 className="text-base font-extrabold text-[#1E293B]">
          {tr(lang, '4 thanh điệu (+ thanh nhẹ)', '4 Tones (+ Neutral)')}
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-5">
          {TONES.map((tone) => {
            const isActive = active?.kind === 'tone' && active.item.id === tone.id;
            return (
              <button
                key={tone.id}
                type="button"
                onClick={() => play('tone', { ...tone, sym: tone.py, exHanzi: tone.char, exPinyin: tone.py, meaningVi: tone.meaningVi, meaningEn: tone.meaningEn })}
                className={`flex flex-col items-center rounded-[12px] border p-3 text-center transition active:scale-[0.98] ${
                  isActive
                    ? 'border-[#10B981] bg-[#ECFDF5] ring-2 ring-[#10B981]/25'
                    : 'border-[#E2E8F0] bg-white hover:border-[#10B981]/60'
                }`}
              >
                <ToneGlyph path={tone.path} active={isActive} />
                <span className="mt-1 font-hanzi text-2xl font-bold text-[#1E293B]">{tone.char}</span>
                <span className="text-sm font-extrabold text-[#059669]">{tone.py}</span>
                <span className="mt-1 text-[11px] font-bold text-[#475569]">
                  {tr(lang, tone.nameVi, tone.nameEn)}
                </span>
                <span className="mt-0.5 text-[11px] leading-snug text-[#64748B]">
                  {tr(lang, tone.tipVi, tone.tipEn)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Initials */}
      <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 shadow-sm">
        <h3 className="text-base font-extrabold text-[#1E293B]">
          {tr(lang, 'Thanh mẫu (21 âm đầu)', 'Initials (21 consonants)')}
        </h3>
        {renderGroups(INITIAL_GROUPS, 'initial')}
      </section>

      {/* Finals */}
      <section className="rounded-[12px] border border-[#E2E8F0] bg-white p-5 shadow-sm">
        <h3 className="text-base font-extrabold text-[#1E293B]">
          {tr(lang, 'Vận mẫu (36 âm cuối)', 'Finals (36 vowels & endings)')}
        </h3>
        {renderGroups(FINAL_GROUPS, 'final')}
      </section>
    </div>
  );
}
