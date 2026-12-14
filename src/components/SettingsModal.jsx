import React, { useEffect, useState } from 'react';
import {
  X,
  Palette,
  Globe,
  Volume2,
  Check,
  Sun,
  Moon,
  Sparkles,
  Pencil,
  LayoutGrid,
  Type,
  ALargeSmall,
} from 'lucide-react';
import { speakChinese } from '../utils/speech';
import {
  getAppearanceSettings,
  saveAppearanceSettings,
} from '../utils/appearance';
import { tr } from '../data/i18n';
import TonePinyin, {
  getToneColorsEnabled,
  setToneColorsEnabled,
} from './TonePinyin';

const SPEED_OPTIONS = [
  { value: 0.78, vi: 'Chậm (0.8x)', en: 'Slow (0.8x)' },
  { value: 0.9, vi: 'Chuẩn tự nhiên (0.9x)', en: 'Natural (0.9x)' },
  { value: 1.04, vi: 'Trôi chảy (1.05x)', en: 'Fluent (1.05x)' },
];

const UI_STYLES = [
  {
    id: 'modern',
    icon: Sparkles,
    vi: 'Hiện đại',
    en: 'Modern',
    descVi: 'Bo góc mềm, đổ bóng nhẹ tinh gọn',
    descEn: 'Soft corners & clean SaaS elevation',
  },
  {
    id: 'sketch',
    icon: Pencil,
    vi: 'Vẽ tay',
    en: 'Sketch',
    descVi: 'Nền giấy kem kẻ ô, khung nét mực ấm áp',
    descEn: 'Warm paper grid with ink borders',
  },
  {
    id: 'neo',
    icon: LayoutGrid,
    vi: 'Neo',
    en: 'Neo',
    descVi: 'Viền đậm sắc nét, bóng đổ khối cá tính',
    descEn: 'Bold outlines & crisp block shadows',
  },
];

const FONT_OPTIONS = [
  {
    id: 'be-vietnam',
    label: 'Be Vietnam Pro',
    sample: 'Tiếng Việt Aa 123',
    family: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  {
    id: 'itim',
    label: 'Itim',
    sample: 'Tiếng Việt Aa 123',
    family: "'Itim', cursive, sans-serif",
  },
  {
    id: 'nunito',
    label: 'Nunito',
    sample: 'Tiếng Việt Aa 123',
    family: "'Nunito', system-ui, sans-serif",
  },
  {
    id: 'merriweather',
    label: 'Merriweather',
    sample: 'Tiếng Việt Aa 123',
    family: "'Merriweather', Georgia, serif",
  },
  {
    id: 'system',
    labelVi: 'Mặc định hệ thống',
    labelEn: 'System Default',
    sample: 'Tiếng Việt Aa 123',
    family: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
];

const SIZE_OPTIONS = [
  { id: 'sm', vi: 'Nhỏ', en: 'Small', scale: '90%', sampleClass: 'text-xs' },
  { id: 'md', vi: 'Vừa', en: 'Medium', scale: '100%', sampleClass: 'text-sm' },
  { id: 'lg', vi: 'Lớn', en: 'Large', scale: '110%', sampleClass: 'text-base' },
  { id: 'xl', vi: 'Rất lớn', en: 'XL', scale: '122%', sampleClass: 'text-lg' },
];

export default function SettingsModal({
  isOpen,
  onClose,
  lang = 'vi',
  onChangeLang,
  voiceSettings = { gender: 'female', rate: 0.9 },
  onChangeVoiceSettings,
}) {
  const [toneColors, setToneColors] = useState(() => getToneColorsEnabled());
  const [appearance, setAppearance] = useState(() => getAppearanceSettings());

  useEffect(() => {
    if (!isOpen) return undefined;
    setAppearance(getAppearanceSettings());
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const updateAppearance = (partial) => {
    const saved = saveAppearanceSettings(partial);
    setAppearance(saved);
  };

  const handleTestVoice = (genderOverride) => {
    const g = genderOverride || voiceSettings.gender || 'female';
    speakChinese('你好！很高兴认识你，我们一起学习汉语吧！', {
      gender: g,
      rate: voiceSettings.rate || 0.9,
    });
  };

  const activeStyleInfo = UI_STYLES.find((s) => s.id === appearance.uiStyle) || UI_STYLES[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="saas-card flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden bg-white shadow-2xl">
        <div className="h-1.5 w-full shrink-0 bg-gradient-to-r from-[#10B981] via-[#14B8A6] to-[#3B82F6]" />

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#10B981]">
              <Palette className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-[#1E293B]">
                {tr(lang, 'Cài đặt', 'Settings')}
              </h2>
              <p className="text-xs text-[#64748B]">
                {tr(
                  lang,
                  'Chế độ hiển thị, giao diện, font chữ, cỡ chữ và giọng đọc.',
                  'Display mode, visual theme, typography, font size & unified voice.'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={tr(lang, 'Đóng', 'Close')}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] transition hover:bg-[#F8FAFC] hover:text-[#1E293B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="space-y-6 overflow-y-auto px-6 py-5">
          {/* 1. Display Mode (Light / Dark) */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
              <Sun className="h-3.5 w-3.5 text-[#10B981]" />
              <span>{tr(lang, 'Chế độ hiển thị', 'Display Mode')}</span>
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'light', icon: Sun, vi: 'Sáng', en: 'Light' },
                { id: 'dark', icon: Moon, vi: 'Tối', en: 'Dark' },
              ].map((m) => {
                const Icon = m.icon;
                const active = appearance.themeMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updateAppearance({ themeMode: m.id })}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-4 py-3 text-center transition ${
                      active
                        ? 'border-[#10B981] bg-[#ECFDF5] text-[#047857] ring-1 ring-[#10B981]/30'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1] hover:bg-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="flex items-center gap-1 text-sm font-extrabold">
                      {lang === 'en' ? m.en : m.vi}
                      {active && <Check className="h-3.5 w-3.5 text-[#10B981]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. UI Style (Modern / Sketch / Neo) */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
              <Pencil className="h-3.5 w-3.5 text-[#10B981]" />
              <span>{tr(lang, 'Giao diện', 'Interface Style')}</span>
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {UI_STYLES.map((st) => {
                const Icon = st.icon;
                const active = appearance.uiStyle === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => updateAppearance({ uiStyle: st.id })}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-center transition ${
                      active
                        ? 'border-[#10B981] bg-[#ECFDF5] text-[#047857] ring-1 ring-[#10B981]/30'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1] hover:bg-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="flex items-center gap-1 text-xs font-extrabold">
                      {lang === 'en' ? st.en : st.vi}
                      {active && <Check className="h-3.5 w-3.5 text-[#10B981]" />}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] italic text-[#64748B]">
              {lang === 'en' ? activeStyleInfo.descEn : activeStyleInfo.descVi}
            </p>
          </div>

          {/* 3. Font Family */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
              <Type className="h-3.5 w-3.5 text-[#10B981]" />
              <span>{tr(lang, 'Font chữ giao diện', 'Interface Font')}</span>
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {FONT_OPTIONS.map((f) => {
                const active = appearance.fontFamily === f.id;
                const name = f.label || (lang === 'en' ? f.labelEn : f.labelVi);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => updateAppearance({ fontFamily: f.id })}
                    style={{ fontFamily: f.family }}
                    className={`flex flex-col items-center justify-center rounded-xl border px-3 py-2.5 text-center transition ${
                      active
                        ? 'border-[#10B981] bg-[#ECFDF5] text-[#047857] ring-1 ring-[#10B981]/30'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1] hover:bg-white'
                    }`}
                  >
                    <span className="text-sm font-bold">{f.sample}</span>
                    <span className="mt-0.5 flex items-center gap-1 text-[11px] opacity-80">
                      {name}
                      {active && <Check className="h-3 w-3 text-[#10B981]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Font Size */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
              <ALargeSmall className="h-3.5 w-3.5 text-[#10B981]" />
              <span>{tr(lang, 'Cỡ chữ hiển thị', 'Font Size')}</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {SIZE_OPTIONS.map((sz) => {
                const active = appearance.fontSize === sz.id;
                return (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => updateAppearance({ fontSize: sz.id })}
                    className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition ${
                      active
                        ? 'border-[#10B981] bg-[#ECFDF5] text-[#047857] ring-1 ring-[#10B981]/30'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1] hover:bg-white'
                    }`}
                  >
                    <span className={`font-extrabold leading-tight ${sz.sampleClass}`}>Aa</span>
                    <span className="mt-1 text-[11px] font-bold">
                      {lang === 'en' ? sz.en : sz.vi}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Study & Interface Language */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
              <Globe className="h-3.5 w-3.5 text-[#10B981]" />
              <span>{tr(lang, 'Ngôn ngữ học & giao diện', 'Study & Interface Language')}</span>
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onChangeLang?.('vi')}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                  lang === 'vi'
                    ? 'border-[#10B981] bg-[#ECFDF5] text-[#047857] ring-1 ring-[#10B981]/30'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1] hover:bg-white'
                }`}
              >
                <div>
                  <div className="text-sm font-extrabold">Việt – Trung</div>
                  <div className="mt-0.5 text-[11px] opacity-80">100% Tiếng Việt</div>
                </div>
                {lang === 'vi' && <Check className="h-4 w-4 shrink-0 text-[#10B981]" />}
              </button>

              <button
                type="button"
                onClick={() => onChangeLang?.('en')}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                  lang === 'en'
                    ? 'border-[#10B981] bg-[#ECFDF5] text-[#047857] ring-1 ring-[#10B981]/30'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1] hover:bg-white'
                }`}
              >
                <div>
                  <div className="text-sm font-extrabold">English – Chinese</div>
                  <div className="mt-0.5 text-[11px] opacity-80">100% English</div>
                </div>
                {lang === 'en' && <Check className="h-4 w-4 shrink-0 text-[#10B981]" />}
              </button>
            </div>
          </div>

          {/* 6. Unified Mandarin AI Voice */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
              <Volume2 className="h-3.5 w-3.5 text-[#10B981]" />
              <span>{tr(lang, 'Giọng đọc tiếng Trung (Đồng nhất toàn app)', 'Unified Mandarin AI Voice')}</span>
            </label>
            <p className="mb-2.5 text-[11px] text-[#64748B]">
              {tr(
                lang,
                'Mọi từ vựng, ví dụ, hội thoại mẫu và bảng Pinyin đều dùng chung đúng 1 giọng AI chuẩn.',
                'All vocabulary, examples, dialogues, and Pinyin use one consistent Neural AI voice.'
              )}
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onChangeVoiceSettings?.({ gender: 'female' });
                  handleTestVoice('female');
                }}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                  voiceSettings.gender !== 'male'
                    ? 'border-[#10B981] bg-[#ECFDF5] text-[#047857] ring-1 ring-[#10B981]/30'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1] hover:bg-white'
                }`}
              >
                <div>
                  <div className="text-sm font-extrabold">
                    {tr(lang, 'Giọng Nữ (Xiaoxiao)', 'Female (Xiaoxiao)')}
                  </div>
                  <div className="mt-0.5 text-[11px] opacity-80">
                    {tr(lang, 'Chuẩn Bắc Kinh · Khuyên dùng', 'Standard Beijing · Default')}
                  </div>
                </div>
                {voiceSettings.gender !== 'male' && (
                  <Check className="h-4 w-4 shrink-0 text-[#10B981]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onChangeVoiceSettings?.({ gender: 'male' });
                  handleTestVoice('male');
                }}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                  voiceSettings.gender === 'male'
                    ? 'border-[#10B981] bg-[#ECFDF5] text-[#047857] ring-1 ring-[#10B981]/30'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1] hover:bg-white'
                }`}
              >
                <div>
                  <div className="text-sm font-extrabold">
                    {tr(lang, 'Giọng Nam (Yunxi)', 'Male (Yunxi)')}
                  </div>
                  <div className="mt-0.5 text-[11px] opacity-80">
                    {tr(lang, 'Trầm ấm, rõ thanh điệu', 'Deep, clear & natural')}
                  </div>
                </div>
                {voiceSettings.gender === 'male' && (
                  <Check className="h-4 w-4 shrink-0 text-[#10B981]" />
                )}
              </button>
            </div>

            {/* Voice Speed */}
            <div className="mt-3">
              <span className="text-[11px] font-bold text-[#64748B]">
                {tr(lang, 'Tốc độ phát âm:', 'Speaking speed:')}
              </span>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {SPEED_OPTIONS.map((opt) => {
                  const active = Math.abs((voiceSettings.rate || 0.9) - opt.value) < 0.04;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onChangeVoiceSettings?.({ rate: opt.value })}
                      className={`rounded-lg border px-2 py-1.5 text-xs font-bold transition ${
                        active
                          ? 'border-[#10B981] bg-[#ECFDF5] text-[#047857]'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-white'
                      }`}
                    >
                      {lang === 'en' ? opt.en : opt.vi}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Preview Voice Button */}
            <button
              type="button"
              onClick={() => handleTestVoice()}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 text-xs font-bold text-[#047857] transition hover:bg-[#D1FAE5]"
            >
              <Volume2 className="h-4 w-4" />
              <span>
                {tr(
                  lang,
                  'Nghe thử giọng chuẩn tiếng Trung',
                  'Preview Unified Mandarin Voice'
                )}
              </span>
            </button>
          </div>

          {/* 7. Tone-Colored Pinyin Toggle */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-3">
            <div>
              <p className="text-xs font-extrabold text-[#1E293B]">
                {tr(lang, 'Tô màu Pinyin theo 4 thanh điệu', 'Tone-Colored Pinyin')}
              </p>
              <p className="mt-0.5 text-[11px] font-bold">
                <TonePinyin text="mā · má · mǎ · mà" forceEnabled={toneColors} />
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !toneColors;
                setToneColors(next);
                setToneColorsEnabled(next);
              }}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                toneColors
                  ? 'bg-[#10B981] text-white'
                  : 'border border-[#CBD5E1] bg-white text-[#64748B]'
              }`}
            >
              {toneColors ? tr(lang, 'Đang bật', 'ON') : tr(lang, 'Đã tắt', 'OFF')}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 justify-end border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#10B981] px-5 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-[#059669]"
          >
            {tr(lang, 'Hoàn tất', 'Done')}
          </button>
        </div>
      </div>
    </div>
  );
}
