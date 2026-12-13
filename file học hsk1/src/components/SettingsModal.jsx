import React, { useEffect } from 'react';
import { X, Settings, Globe, Volume2, Check } from 'lucide-react';
import { speakChinese } from '../utils/speech';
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

export default function SettingsModal({
  isOpen,
  onClose,
  lang = 'vi',
  onChangeLang,
  voiceSettings = { gender: 'female', rate: 0.9 },
  onChangeVoiceSettings,
}) {
  const [toneColors, setToneColors] = React.useState(() => getToneColorsEnabled());

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTestVoice = (genderOverride) => {
    const g = genderOverride || voiceSettings.gender || 'female';
    speakChinese('你好！很高兴认识你，我们一起学习汉语吧！', {
      gender: g,
      rate: voiceSettings.rate || 0.9,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-[20px] border border-[#E2E8F0] bg-white shadow-2xl">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#10B981] via-[#14B8A6] to-[#3B82F6]" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#10B981]">
              <Settings className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-[#1E293B]">
                {tr(lang, 'Cài đặt học tập', 'Learning Settings')}
              </h2>
              <p className="text-xs text-[#64748B]">
                {tr(
                  lang,
                  'Tùy chỉnh ngôn ngữ hiển thị & giọng đọc tiếng Trung',
                  'Customize interface language & Mandarin pronunciation voice'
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

        {/* Body */}
        <div className="space-y-5 px-6 py-5">
          {/* 1. Language Pair Option */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
              <Globe className="h-3.5 w-3.5 text-[#10B981]" />
              <span>{tr(lang, '1. Ngôn ngữ học & giao diện', '1. Study & Interface Language')}</span>
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onChangeLang?.('vi')}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition ${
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
                className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition ${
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

          {/* 2. Voice Gender Option (Male / Female) */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
              <Volume2 className="h-3.5 w-3.5 text-[#10B981]" />
              <span>{tr(lang, '2. Giọng đọc tiếng Trung (Truyền cảm)', '2. Expressive Mandarin Voice')}</span>
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onChangeVoiceSettings?.({ gender: 'female' });
                  handleTestVoice('female');
                }}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition ${
                  voiceSettings.gender !== 'male'
                    ? 'border-[#10B981] bg-[#ECFDF5] text-[#047857] ring-1 ring-[#10B981]/30'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1] hover:bg-white'
                }`}
              >
                <div>
                  <div className="text-sm font-extrabold">
                    {tr(lang, 'Giọng Nữ', 'Female Voice')}
                  </div>
                  <div className="mt-0.5 text-[11px] opacity-80">
                    {tr(lang, 'Dịu dàng, nhấn nhá chuẩn', 'Warm & expressive Beijing')}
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
                className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition ${
                  voiceSettings.gender === 'male'
                    ? 'border-[#10B981] bg-[#ECFDF5] text-[#047857] ring-1 ring-[#10B981]/30'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1] hover:bg-white'
                }`}
              >
                <div>
                  <div className="text-sm font-extrabold">
                    {tr(lang, 'Giọng Nam', 'Male Voice')}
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
                  'Nghe thử câu mẫu tiếng Trung',
                  'Preview Mandarin Sample Sentence'
                )}
              </span>
            </button>
          </div>

          {/* Section 3: Tone-Colored Pinyin Toggle */}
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
        <div className="flex justify-end border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-3.5">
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
