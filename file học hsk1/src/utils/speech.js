/**
 * Natural Expressive Mandarin Chinese Pronunciation Engine (2-Tier).
 *
 * Tier 1: Studio-quality Mandarin audio via Youdao Dictionary TTS (Beijing Mandarin female voice)
 *         with HTMLAudioElement caching, active playback cancellation, and 1800ms timeout guard.
 * Tier 2: Smart-ranked neural/enhanced Web Speech API (speechSynthesis) fallback with
 *         zh-CN voice prioritization and natural HSK 1 prosody.
 */

const YOUDAO_TTS_BASE = 'https://dict.youdao.com/dictvoice';
const TIER1_TIMEOUT_MS = 1800;
const MAX_AUDIO_CACHE_SIZE = 200;

const audioCache = new Map();

let activeAudio = null;
let activeUtterance = null;
let fallbackTimerId = null;
let activeRequestId = 0;

let cachedVoices = [];
let cachedBestVoice = null;
let voicesListenerAttached = false;

function getSpeechSynthesis() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  return window.speechSynthesis;
}

function clearFallbackTimer() {
  if (fallbackTimerId !== null) {
    clearTimeout(fallbackTimerId);
    fallbackTimerId = null;
  }
}

function detachAudioHandlers(audio) {
  if (!audio) return;
  audio.onplaying = null;
  audio.onended = null;
  audio.onerror = null;
}

function stopActiveAudio() {
  clearFallbackTimer();
  if (!activeAudio) return;
  const audio = activeAudio;
  activeAudio = null;
  detachAudioHandlers(audio);
  try {
    audio.pause();
    audio.currentTime = 0;
  } catch {
    // Ignore media element state errors
  }
}

function buildYoudaoUrl(cleanText) {
  return `${YOUDAO_TTS_BASE}?audio=${encodeURIComponent(cleanText)}&le=zh&type=1`;
}

function getOrCreateAudio(cleanText) {
  const existing = audioCache.get(cleanText);
  if (existing) {
    // Refresh LRU order
    audioCache.delete(cleanText);
    audioCache.set(cleanText, existing);
    return existing;
  }

  const audio = new Audio(buildYoudaoUrl(cleanText));
  audio.preload = 'auto';

  if (audioCache.size >= MAX_AUDIO_CACHE_SIZE) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey !== undefined) {
      audioCache.delete(oldestKey);
    }
  }
  audioCache.set(cleanText, audio);
  return audio;
}

/**
 * Scores a SpeechSynthesisVoice for Mandarin Chinese (zh-CN) naturalness.
 * Returns -1 for non-Chinese voices.
 *
 * Priority order:
 * 1. Online/Neural zh-CN voices (Xiaoxiao, Yunxi, Xiaoyi, Natural, Neural)
 * 2. Google 普通话（中国大陆）
 * 3. Apple Enhanced/Premium (Tingting Enhanced/Premium, Meijia, Lili)
 * 4. Any other zh-CN / zh_CN voice
 * 5. Other non-Cantonese zh voices (only if no zh-CN exists)
 * 6. Cantonese zh-HK (last resort only if no zh-CN / Mandarin exists)
 */
function scoreMandarinVoice(voice) {
  if (!voice) return -1;

  const lang = (voice.lang || '').replace(/_/g, '-').toLowerCase();
  const name = (voice.name || '').toLowerCase();

  const isChineseLang = lang.startsWith('zh') || lang.startsWith('cmn');
  if (!isChineseLang) return -1;

  const isCantonese =
    lang.includes('hk') ||
    lang.includes('yue') ||
    name.includes('cantonese') ||
    name.includes('sinji') ||
    name.includes('sin-ji');

  const isZhCN =
    lang === 'zh-cn' ||
    lang === 'zh-hans-cn' ||
    lang === 'zh-hans' ||
    lang === 'cmn-hans-cn';

  // Avoid Cantonese unless literally no Mandarin/zh-CN voice exists
  if (isCantonese) {
    return 10;
  }

  // Tier 1: Online/Neural Mandarin voices
  const isTopNeuralName =
    name.includes('xiaoxiao') ||
    name.includes('yunxi') ||
    name.includes('xiaoyi');
  const isNeuralKeyword =
    name.includes('natural') || name.includes('neural');

  if (isZhCN && (isTopNeuralName || isNeuralKeyword)) {
    let score = 1000;
    if (name.includes('xiaoxiao')) score += 40;
    else if (name.includes('yunxi')) score += 30;
    else if (name.includes('xiaoyi')) score += 25;
    if (isNeuralKeyword) score += 15;
    if (voice.localService === false) score += 5;
    return score;
  }

  // Tier 2: Google 普通话（中国大陆）
  if (
    name.includes('google') &&
    (name.includes('普通话') || name.includes('中国大陆') || isZhCN)
  ) {
    return 850;
  }

  // Tier 3: Apple Enhanced/Premium Mandarin voices
  const isPremium = name.includes('premium');
  const isEnhanced = name.includes('enhanced');
  const isTingting = name.includes('tingting') || name.includes('ting-ting');
  const isMeijia = name.includes('meijia');
  const isLili = name.includes('lili');

  if (isTingting && (isPremium || isEnhanced)) {
    return isPremium ? 740 : 720;
  }
  if (isMeijia || isLili) {
    let score = isZhCN ? 680 : 650;
    if (isPremium) score += 20;
    else if (isEnhanced) score += 10;
    return score;
  }
  if (isZhCN && (isPremium || isEnhanced)) {
    return isPremium ? 660 : 640;
  }

  // Tier 4: Any other zh-CN voice (e.g. standard Tingting, Microsoft Huihui/Kangkang)
  if (isZhCN) {
    return isTingting ? 520 : 500;
  }

  // Non-zh-CN neural/natural Mandarin (e.g. zh-TW) only if no zh-CN exists
  if (isTopNeuralName || isNeuralKeyword) {
    return 300;
  }

  // Other non-Cantonese zh voices (e.g. zh-TW, zh-SG)
  return 200;
}

function refreshVoices() {
  const synth = getSpeechSynthesis();
  if (!synth || typeof synth.getVoices !== 'function') {
    return [];
  }

  try {
    const voices = synth.getVoices() || [];
    if (voices.length > 0) {
      cachedVoices = voices;
      let best = null;
      let bestScore = -1;
      for (const voice of voices) {
        const score = scoreMandarinVoice(voice);
        if (score > bestScore) {
          bestScore = score;
          best = voice;
        }
      }
      cachedBestVoice = best;
    }
    return cachedVoices;
  } catch {
    return cachedVoices;
  }
}

function initVoicePreloading() {
  const synth = getSpeechSynthesis();
  if (!synth || voicesListenerAttached) return;

  voicesListenerAttached = true;
  refreshVoices();

  try {
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', refreshVoices);
    } else {
      synth.onvoiceschanged = refreshVoices;
    }
  } catch {
    // Ignore restricted environments where listeners cannot be attached
  }
}

// Pre-load voices immediately on module import
initVoicePreloading();

function getBestMandarinVoice() {
  initVoicePreloading();
  if (!cachedBestVoice || cachedVoices.length === 0) {
    refreshVoices();
  }
  return cachedBestVoice;
}

function speakWithSynthesis(cleanText, options, requestId) {
  if (requestId !== activeRequestId) return;

  const synth = getSpeechSynthesis();
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
    if (typeof options.onError === 'function') {
      options.onError(new Error('Speech synthesis is unavailable'));
    }
    return;
  }

  try {
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'zh-CN';
    utterance.rate = typeof options.rate === 'number' ? options.rate : 0.85;
    utterance.pitch = typeof options.pitch === 'number' ? options.pitch : 1.04;
    if (typeof options.volume === 'number') {
      utterance.volume = Math.min(1, Math.max(0, options.volume));
    }

    const bestVoice = getBestMandarinVoice();
    if (bestVoice) {
      utterance.voice = bestVoice;
      if (bestVoice.lang) {
        utterance.lang = bestVoice.lang;
      }
    }

    activeUtterance = utterance;

    utterance.onstart = (event) => {
      if (requestId !== activeRequestId) return;
      if (typeof options.onStart === 'function') {
        options.onStart(event);
      }
    };

    utterance.onend = (event) => {
      if (activeUtterance === utterance) {
        activeUtterance = null;
      }
      if (requestId !== activeRequestId) return;
      if (typeof options.onEnd === 'function') {
        options.onEnd(event);
      }
    };

    utterance.onerror = (event) => {
      if (activeUtterance === utterance) {
        activeUtterance = null;
      }
      if (requestId !== activeRequestId) return;
      if (typeof options.onError === 'function') {
        options.onError(event);
      }
    };

    synth.speak(utterance);
  } catch (err) {
    activeUtterance = null;
    if (requestId === activeRequestId && typeof options.onError === 'function') {
      options.onError(err);
    }
  }
}

export function stopSpeaking() {
  activeRequestId += 1;
  stopActiveAudio();
  activeUtterance = null;

  const synth = getSpeechSynthesis();
  if (!synth) return;
  try {
    synth.cancel();
  } catch {
    // Ignore errors from browsers with restricted speechSynthesis state
  }
}

export function speakChinese(text, options = {}) {
  const cleanText = typeof text === 'string' ? text.trim() : '';
  if (!cleanText) {
    return;
  }

  // Cancel any active Tier 1 HTMLAudio or Tier 2 speechSynthesis playback
  stopSpeaking();
  const requestId = activeRequestId;

  const canUseHtmlAudio =
    typeof window !== 'undefined' && typeof Audio !== 'undefined';
  const cachedAudio = canUseHtmlAudio ? audioCache.get(cleanText) : null;
  const isOffline =
    typeof navigator !== 'undefined' && navigator.onLine === false;

  // If HTMLAudio is unavailable or offline without a ready cached clip, go straight to Tier 2
  if (!canUseHtmlAudio || (isOffline && (!cachedAudio || cachedAudio.readyState < 2))) {
    speakWithSynthesis(cleanText, options, requestId);
    return;
  }

  let started = false;
  let fellBack = false;

  const triggerFallback = (audioToCleanup) => {
    if (fellBack || started || requestId !== activeRequestId) return;
    fellBack = true;
    clearFallbackTimer();

    if (audioToCleanup) {
      detachAudioHandlers(audioToCleanup);
      try {
        audioToCleanup.pause();
        audioToCleanup.currentTime = 0;
      } catch {
        // Ignore cleanup errors
      }
      if (activeAudio === audioToCleanup) {
        activeAudio = null;
      }
      // Evict failed clip from cache so future attempts can retry cleanly
      if (audioCache.get(cleanText) === audioToCleanup) {
        audioCache.delete(cleanText);
      }
    }

    speakWithSynthesis(cleanText, options, requestId);
  };

  try {
    const audio = getOrCreateAudio(cleanText);
    detachAudioHandlers(audio);

    try {
      audio.pause();
      audio.currentTime = 0;
    } catch {
      // Ignore seek/pause errors on uninitialized audio
    }

    audio.playbackRate = options.rate
      ? Math.min(1.15, Math.max(0.7, options.rate / 0.9))
      : 0.95;

    if (typeof options.volume === 'number') {
      audio.volume = Math.min(1, Math.max(0, options.volume));
    }

    activeAudio = audio;

    audio.onplaying = (event) => {
      if (requestId !== activeRequestId || fellBack) {
        try {
          audio.pause();
        } catch {
          // Ignore
        }
        return;
      }
      if (!started) {
        started = true;
        clearFallbackTimer();
        if (typeof options.onStart === 'function') {
          options.onStart(event);
        }
      }
    };

    audio.onended = (event) => {
      clearFallbackTimer();
      detachAudioHandlers(audio);
      if (activeAudio === audio) {
        activeAudio = null;
      }
      if (requestId !== activeRequestId || fellBack) return;
      if (typeof options.onEnd === 'function') {
        options.onEnd(event);
      }
    };

    audio.onerror = () => {
      triggerFallback(audio);
    };

    // Guard against hanging network/blocked requests: fall back if playback hasn't started in 1800ms
    fallbackTimerId = setTimeout(() => {
      fallbackTimerId = null;
      if (!started && requestId === activeRequestId) {
        triggerFallback(audio);
      }
    }, TIER1_TIMEOUT_MS);

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        triggerFallback(audio);
      });
    }
  } catch {
    triggerFallback(activeAudio);
  }
}

export default {
  speakChinese,
  stopSpeaking,
};
