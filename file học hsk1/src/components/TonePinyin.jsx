import React, { useEffect, useState } from 'react';

const TONE_PREF_KEY = 'hsk1_tone_colors_v1';
const TONE_EVENT = 'hsk1-tone-colors-changed';

export function getToneColorsEnabled() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    const raw = window.localStorage.getItem(TONE_PREF_KEY);
    return raw === null ? true : raw === '1';
  } catch {
    return true;
  }
}

export function setToneColorsEnabled(enabled) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(TONE_PREF_KEY, enabled ? '1' : '0');
      window.dispatchEvent(new CustomEvent(TONE_EVENT, { detail: Boolean(enabled) }));
    }
  } catch {
    // ignore
  }
}

const TONE_REGEX = {
  1: /[āēīōūǖĀĒĪŌŪǕ]/,
  2: /[áéíóúǘÁÉÍÓÚǗ]/,
  3: /[ǎěǐǒǔǚǍĚǏǑǓǙ]/,
  4: /[àèìòùǜÀÈÌÒÙǛ]/,
};

const TONE_CLASSES = {
  1: 'text-rose-600',      // Tone 1: high flat (coral red)
  2: 'text-emerald-600',   // Tone 2: rising (emerald)
  3: 'text-blue-600',      // Tone 3: dipping (royal blue)
  4: 'text-violet-600',    // Tone 4: falling (purple)
  0: 'text-slate-500',     // Neutral tone
};

function detectTone(syllable) {
  if (TONE_REGEX[1].test(syllable)) return 1;
  if (TONE_REGEX[2].test(syllable)) return 2;
  if (TONE_REGEX[3].test(syllable)) return 3;
  if (TONE_REGEX[4].test(syllable)) return 4;
  return 0;
}

// Split pinyin string into syllable-sized tokens while keeping spaces & punctuation intact
function splitPinyinTokens(text) {
  return String(text || '').match(/[A-Za-züÜāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+|[^A-Za-züÜāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+/g) || [];
}

export default function TonePinyin({ text = '', className = '', forceEnabled = null }) {
  const [enabled, setEnabled] = useState(() =>
    forceEnabled !== null ? forceEnabled : getToneColorsEnabled()
  );

  useEffect(() => {
    if (forceEnabled !== null) {
      setEnabled(forceEnabled);
      return undefined;
    }
    const handler = (e) => setEnabled(Boolean(e.detail));
    window.addEventListener(TONE_EVENT, handler);
    return () => window.removeEventListener(TONE_EVENT, handler);
  }, [forceEnabled]);

  if (!text) return null;
  if (!enabled) {
    return <span className={className}>{text}</span>;
  }

  const tokens = splitPinyinTokens(text);
  return (
    <span className={className}>
      {tokens.map((tok, idx) => {
        if (!/[A-Za-züÜāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(tok)) {
          return <React.Fragment key={idx}>{tok}</React.Fragment>;
        }
        const tone = detectTone(tok);
        return (
          <span key={idx} className={TONE_CLASSES[tone]}>
            {tok}
          </span>
        );
      })}
    </span>
  );
}
