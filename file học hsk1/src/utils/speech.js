const VOICE_STORAGE_KEY = 'hsk1_ppg_voice_v1';
const YOUDAO_TTS_BASE = 'https://dict.youdao.com/dictvoice';
const AUDIO_CACHE_LIMIT = 64;
const PLAY_START_TIMEOUT_MS = 1800;

const audioCache = new Map();
let activeAudio = null;
let activeTimeoutId = null;
let currentRequestId = 0;

let cachedVoices = [];
let voicesListenerAttached = false;

export function getVoiceSettings() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { gender: 'female', rate: 0.9 };
    }
    const raw = window.localStorage.getItem(VOICE_STORAGE_KEY);
    if (!raw) return { gender: 'female', rate: 0.9 };
    const parsed = JSON.parse(raw);
    return {
      gender: parsed?.gender === 'male' ? 'male' : 'female',
      rate:
        typeof parsed?.rate === 'number' && parsed.rate >= 0.65 && parsed.rate <= 1.25
          ? parsed.rate
          : 0.9,
    };
  } catch {
    return { gender: 'female', rate: 0.9 };
  }
}

export function saveVoiceSettings(next) {
  const current = getVoiceSettings();
  const merged = {
    gender: next?.gender === 'male' ? 'male' : next?.gender === 'female' ? 'female' : current.gender,
    rate:
      typeof next?.rate === 'number' && next.rate >= 0.65 && next.rate <= 1.25
        ? next.rate
        : current.rate,
  };
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(VOICE_STORAGE_KEY, JSON.stringify(merged));
    }
  } catch {
    // Ignore storage errors
  }
  return merged;
}

function isBrowserSpeechSupported() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

function refreshVoices() {
  if (!isBrowserSpeechSupported()) return [];
  try {
    const list = window.speechSynthesis.getVoices();
    if (Array.isArray(list) && list.length > 0) {
      cachedVoices = list;
    }
  } catch {
    // Ignore getVoices error
  }
  return cachedVoices;
}

function ensureVoicesPreloaded() {
  if (!isBrowserSpeechSupported()) return;
  refreshVoices();
  if (!voicesListenerAttached) {
    voicesListenerAttached = true;
    try {
      const synth = window.speechSynthesis;
      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', refreshVoices);
      } else {
        synth.onvoiceschanged = refreshVoices;
      }
    } catch {
      // Ignore listener attachment errors
    }
  }
}

ensureVoicesPreloaded();

/**
 * Adds natural Mandarin sentence ending so TTS produces warm, complete tone
 * contours & emotional inflection rather than clipped single-syllable output.
 */
function shapeExpressiveMandarinText(rawText) {
  const clean = String(rawText || '').trim();
  if (!clean) return '';
  if (/[。！？!?，、；：…]$/.test(clean)) {
    return clean;
  }
  return `${clean}。`;
}

function scoreMandarinVoice(voice, gender = 'female') {
  if (!voice) return -1;
  const lang = String(voice.lang || '').replace('_', '-').toLowerCase();
  const name = String(voice.name || '');
  const lowerName = name.toLowerCase();

  // Strictly avoid Cantonese unless nothing else exists
  const isCantonese =
    lang.includes('zh-hk') ||
    lang.includes('yue') ||
    lowerName.includes('cantonese') ||
    lowerName.includes('hong kong') ||
    lowerName.includes('sinji') ||
    lowerName.includes('sin-ji');

  const isMainland =
    lang === 'zh-cn' ||
    lang.startsWith('zh-cn-') ||
    lang.startsWith('cmn-hans') ||
    lang.includes('hans');

  const isAnyMandarin = isMainland || lang === 'zh' || lang.startsWith('zh-tw');
  if (!isAnyMandarin && !isCantonese) return -1;
  if (isCantonese) return 1;

  const isMaleVoice =
    /yunxi|yunjian|yunyang|yunze|kangkang|reed|eddy|rocko|grandpa|li-mu|limu|binbin|male/i.test(
      name
    );
  const isFemaleVoice =
    /xiaoxiao|xiaoyi|xiaohan|xiaomo|xiaoxuan|tingting|ting-ting|shelley|sandy|flo|meijia|lili|huihui|yaoyao|female/i.test(
      name
    );

  let score = isMainland ? 100 : 55;

  if (gender === 'male') {
    if (/yunxi|yunjian|yunyang/i.test(name)) score += 120; // Top neural expressive male
    else if (/reed/i.test(name)) score += 95; // Warm natural Apple Mainland male
    else if (/eddy/i.test(name)) score += 90; // Clear Apple Mainland male
    else if (/rocko|kangkang|li-mu|limu/i.test(name)) score += 80;
    else if (isMaleVoice) score += 70;
    else if (/google\s*普通话/i.test(name)) score += 35; // Pitch-shifted fallback
    else if (isFemaleVoice) score -= 30;
  } else {
    if (/xiaoxiao|xiaoyi|xiaohan/i.test(name)) score += 120; // Top neural expressive female
    else if (/(tingting|ting-ting).*(premium|enhanced)/i.test(name)) score += 105;
    else if (/google\s*普通话/i.test(name)) score += 95;
    else if (/shelley|sandy/i.test(name)) score += 88;
    else if (/tingting|ting-ting|meijia|lili/i.test(name)) score += 80;
    else if (isFemaleVoice) score += 65;
    else if (isMaleVoice) score -= 35;
  }

  if (/natural|neural|online|premium|enhanced/i.test(name)) {
    score += 20;
  }

  return score;
}

function pickBestVoice(gender = 'female') {
  const voices = cachedVoices.length > 0 ? cachedVoices : refreshVoices();
  if (!voices || voices.length === 0) return { voice: null, isNativeGenderMatch: false };

  let bestVoice = null;
  let bestScore = -1;

  for (const v of voices) {
    const s = scoreMandarinVoice(v, gender);
    if (s > bestScore) {
      bestScore = s;
      bestVoice = v;
    }
  }

  const name = String(bestVoice?.name || '');
  const isNativeMale =
    /yunxi|yunjian|yunyang|yunze|kangkang|reed|eddy|rocko|li-mu|limu|binbin|male/i.test(name);

  return {
    voice: bestScore > 0 ? bestVoice : null,
    isNativeGenderMatch: gender === 'male' ? isNativeMale : true,
  };
}

function clearPendingTimeout() {
  if (activeTimeoutId !== null) {
    clearTimeout(activeTimeoutId);
    activeTimeoutId = null;
  }
}

function stopActiveHtmlAudio() {
  clearPendingTimeout();
  if (activeAudio) {
    try {
      activeAudio.onplaying = null;
      activeAudio.onerror = null;
      activeAudio.onended = null;
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore audio element reset errors
    }
    activeAudio = null;
  }
}

export function stopSpeaking() {
  currentRequestId += 1;
  stopActiveHtmlAudio();

  if (isBrowserSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore speechSynthesis cancel errors
    }
  }
}

function speakWithBrowserFallback(cleanText, options = {}, requestId, gender = 'female', baseRate = 0.9) {
  if (requestId !== currentRequestId) return;
  if (!isBrowserSpeechSupported()) return;

  try {
    window.speechSynthesis.cancel();
    const expressiveText = shapeExpressiveMandarinText(cleanText);
    const utterance = new window.SpeechSynthesisUtterance(expressiveText);
    const { voice, isNativeGenderMatch } = pickBestVoice(gender);

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || 'zh-CN';
    } else {
      utterance.lang = 'zh-CN';
    }

    const targetRate = typeof options.rate === 'number' ? options.rate : baseRate;
    utterance.rate = Math.min(1.2, Math.max(0.65, targetRate * 0.96));

    if (gender === 'male') {
      // Warm resonant male pitch (natural 0.96 if true male voice, deeper 0.78 if shifting neutral voice)
      utterance.pitch = isNativeGenderMatch ? 0.96 : 0.76;
    } else {
      // Gentle expressive female inflection
      utterance.pitch = 1.06;
    }
    utterance.volume = 1;

    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully no-op
  }
}

function getOrCreateCachedAudio(cleanText) {
  const url = `${YOUDAO_TTS_BASE}?audio=${encodeURIComponent(cleanText)}&le=zh&type=1`;
  if (audioCache.has(url)) {
    const cached = audioCache.get(url);
    audioCache.delete(url);
    audioCache.set(url, cached);
    return cached;
  }

  const audio = new Audio(url);
  audio.preload = 'auto';

  if (audioCache.size >= AUDIO_CACHE_LIMIT) {
    const oldestKey = audioCache.keys().next().value;
    audioCache.delete(oldestKey);
  }
  audioCache.set(url, audio);
  return audio;
}

export function speakChinese(text, options = {}) {
  const cleanText = typeof text === 'string' ? text.trim() : String(text ?? '').trim();
  if (!cleanText) return;
  if (typeof window === 'undefined') return;

  stopSpeaking();
  const requestId = currentRequestId;

  const saved = getVoiceSettings();
  const gender = options.gender || saved.gender || 'female';
  const effectiveRate = typeof options.rate === 'number' ? options.rate : saved.rate || 0.9;

  // Check if user selected Male voice OR if a top-tier Neural voice is available
  if (gender === 'male') {
    speakWithBrowserFallback(cleanText, options, requestId, 'male', effectiveRate);
    return;
  }

  // Female voice: if Microsoft Xiaoxiao Neural is present (Edge), prefer it for maximum emotional prosody;
  // otherwise use Youdao Studio Beijing Female recording with automatic neural fallback!
  const { voice: topFemale } = pickBestVoice('female');
  if (topFemale && /xiaoxiao|xiaoyi/i.test(topFemale.name || '')) {
    speakWithBrowserFallback(cleanText, options, requestId, 'female', effectiveRate);
    return;
  }

  if (typeof Audio === 'undefined') {
    speakWithBrowserFallback(cleanText, options, requestId, 'female', effectiveRate);
    return;
  }

  let fallbackTriggered = false;
  const triggerFallback = () => {
    if (fallbackTriggered || requestId !== currentRequestId) return;
    fallbackTriggered = true;
    stopActiveHtmlAudio();
    speakWithBrowserFallback(cleanText, options, requestId, 'female', effectiveRate);
  };

  try {
    const expressiveQuery = shapeExpressiveMandarinText(cleanText);
    const audio = getOrCreateCachedAudio(expressiveQuery);
    activeAudio = audio;

    try {
      audio.currentTime = 0;
    } catch {
      // Ignore seek error before metadata loads
    }

    const playbackRate = Math.min(1.18, Math.max(0.7, effectiveRate / 0.92));
    audio.playbackRate = playbackRate;
    audio.defaultPlaybackRate = playbackRate;

    let started = false;
    audio.onplaying = () => {
      if (requestId !== currentRequestId) return;
      started = true;
      clearPendingTimeout();
    };

    audio.onended = () => {
      if (requestId !== currentRequestId) return;
      clearPendingTimeout();
      if (activeAudio === audio) activeAudio = null;
    };

    audio.onerror = () => {
      triggerFallback();
    };

    activeTimeoutId = setTimeout(() => {
      if (!started) triggerFallback();
    }, PLAY_START_TIMEOUT_MS);

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        triggerFallback();
      });
    }
  } catch {
    triggerFallback();
  }
}

export default {
  speakChinese,
  stopSpeaking,
  getVoiceSettings,
  saveVoiceSettings,
};
