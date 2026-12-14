// Pronunciation engine for Mandarin Chinese (zh-CN)
// 1. Primary: High-quality Microsoft Edge TTS Audio Sprites (12 packed MP3s for all 500 HSK 1 words + examples)
//    - Uses Web Audio API (AudioContext + AudioBufferSourceNode) for millisecond-accurate slice playback & speed control
// 2. Fallback: Web Speech API (speechSynthesis) for any phrase outside the 500-word pack (dialogues, Pinyin chart, custom text)

import audioSprites from '../data/audioSprites.json';

let cachedVoices = [];
let activeUtterance = null;
let activeSource = null;
let audioCtx = null;
let unlocked = false;
let currentPlayToken = 0;

// Cache decoded AudioBuffers & in-flight fetches keyed by "/audio/{gender}_{pack}.mp3"
const bufferCache = new Map();
const pendingBuffers = new Map();

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  return audioCtx;
}

export function unlockChineseAudio() {
  if (typeof window === 'undefined') return;
  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!unlocked && ctx) {
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
      unlocked = true;
    }
  } catch {
    // Ignore unlock errors
  }
}

if (typeof window !== 'undefined') {
  const onFirstTap = () => {
    unlockChineseAudio();
    window.removeEventListener('touchstart', onFirstTap, true);
    window.removeEventListener('pointerdown', onFirstTap, true);
  };
  window.addEventListener('touchstart', onFirstTap, { capture: true, passive: true });
  window.addEventListener('pointerdown', onFirstTap, { capture: true, passive: true });
}

function getSpeechSettings() {
  try {
    const voiceGender = localStorage.getItem('hsk1_voice_gender') === 'male' ? 'male' : 'female';
    const rawRate = Number.parseFloat(localStorage.getItem('hsk1_voice_rate') || '0.9');
    const rate = Number.isFinite(rawRate) ? Math.min(1.25, Math.max(0.65, rawRate)) : 0.9;
    return { voiceGender, rate };
  } catch {
    return { voiceGender: 'female', rate: 0.9 };
  }
}

export function getVoiceSettings() {
  const { voiceGender, rate } = getSpeechSettings();
  return { gender: voiceGender, rate };
}

export function saveVoiceSettings(next = {}) {
  const gender = next.gender === 'male' ? 'male' : 'female';
  const rawRate = Number.parseFloat(next.rate ?? '0.9');
  const rate = Number.isFinite(rawRate) ? Math.min(1.25, Math.max(0.65, rawRate)) : 0.9;
  try {
    localStorage.setItem('hsk1_voice_gender', gender);
    localStorage.setItem('hsk1_voice_rate', String(rate));
  } catch {
    // ignore storage errors
  }
  return { gender, rate };
}

export function getSavedVoiceGender() {
  return getSpeechSettings().voiceGender;
}

export function setSavedVoiceGender(gender) {
  try {
    localStorage.setItem('hsk1_voice_gender', gender === 'male' ? 'male' : 'female');
  } catch {
    // ignore storage errors
  }
}

export function getSavedVoiceRate() {
  return getSpeechSettings().rate;
}

export function setSavedVoiceRate(rate) {
  try {
    localStorage.setItem('hsk1_voice_rate', String(rate));
  } catch {
    // ignore storage errors
  }
}

function loadPackBuffer(url) {
  if (bufferCache.has(url)) {
    return Promise.resolve(bufferCache.get(url));
  }
  if (pendingBuffers.has(url)) {
    return pendingBuffers.get(url);
  }
  const ctx = getAudioContext();
  if (!ctx || typeof fetch === 'undefined') {
    return Promise.reject(new Error('Web Audio unavailable'));
  }

  const promise = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.arrayBuffer();
    })
    .then((arr) => ctx.decodeAudioData(arr))
    .then((decoded) => {
      bufferCache.set(url, decoded);
      pendingBuffers.delete(url);
      return decoded;
    })
    .catch((err) => {
      pendingBuffers.delete(url);
      throw err;
    });

  pendingBuffers.set(url, promise);
  return promise;
}

// Build normalized lookup index once per gender so minor punctuation differences still match the exact same Edge TTS voice
const NORMALIZED_INDEX = { female: {}, male: {} };
for (const g of ['female', 'male']) {
  const map = audioSprites?.[g] || {};
  for (const [k, v] of Object.entries(map)) {
    const stripped = k.replace(/[。！？，、.,!?\s—\-]/g, '');
    if (stripped && !NORMALIZED_INDEX[g][stripped]) {
      NORMALIZED_INDEX[g][stripped] = v;
    }
  }
}

function resolveSpriteEntry(text, voiceGender) {
  const clean = String(text || '').trim();
  const g = voiceGender === 'male' ? 'male' : 'female';
  const genderMap = audioSprites?.[g] || audioSprites?.female;
  if (!clean || !genderMap) return null;

  const stripped = clean.replace(/[。！？，、.,!?\s—\-]/g, '');
  const hit =
    genderMap[clean] ||
    genderMap[stripped] ||
    NORMALIZED_INDEX[g]?.[stripped];

  if (!hit) return null;
  const [pack, start, duration] = hit;
  return {
    url: `/audio/${g}_${pack}.mp3`,
    start,
    duration,
  };
}

export function preloadChineseAudio(texts = []) {
  if (typeof window === 'undefined') return;
  const { voiceGender } = getSpeechSettings();
  const list = Array.isArray(texts) ? texts : [texts];
  const seenUrls = new Set();

  for (const t of list) {
    const entry = resolveSpriteEntry(t, voiceGender);
    if (entry && !seenUrls.has(entry.url)) {
      seenUrls.add(entry.url);
      loadPackBuffer(entry.url).catch(() => {});
    }
  }
}

function stopCurrentAudio() {
  if (activeSource) {
    try {
      activeSource.onended = null;
      activeSource.stop();
      activeSource.disconnect();
    } catch {
      // ignore already stopped
    }
    activeSource = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  activeUtterance = null;
}

function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  cachedVoices = window.speechSynthesis.getVoices();
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}

const FEMALE_HINTS = ['tingting', 'ting-ting', 'xiaoxiao', 'xiaoyi', 'meijia', 'sinji', 'lili', 'huihui', 'yaoyao', 'female', 'woman', 'mei-jia'];
const MALE_HINTS = ['yunxi', 'yunjian', 'yunyang', 'kangkang', 'zhiwei', 'daniel', 'sin-ji-male', 'male', 'man'];

function scoreVoice(voice, targetGender) {
  const lang = (voice.lang || '').toLowerCase();
  const name = (voice.name || '').toLowerCase();
  let score = 0;

  if (lang === 'zh-cn' || lang === 'cmn-hans-cn' || lang === 'zh_cn') score += 50;
  else if (lang.startsWith('zh')) score += 25;
  else return -100;

  if (name.includes('natural') || name.includes('neural') || name.includes('online')) score += 45;
  if (name.includes('google') || name.includes('microsoft') || name.includes('siri') || name.includes('premium') || name.includes('enhanced')) score += 25;

  const isFemale = FEMALE_HINTS.some((h) => name.includes(h));
  const isMale = MALE_HINTS.some((h) => name.includes(h));

  if (targetGender === 'female') {
    if (isFemale) score += 60;
    if (isMale) score -= 40;
  } else {
    if (isMale) score += 60;
    if (isFemale) score -= 40;
  }

  return score;
}

function pickBestChineseVoice(targetGender) {
  const voices = cachedVoices.length ? cachedVoices : loadVoices();
  const zhVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('zh'));
  if (!zhVoices.length) return null;
  const ranked = [...zhVoices].sort((a, b) => scoreVoice(b, targetGender) - scoreVoice(a, targetGender));
  return ranked[0] || null;
}

function speakWithWebSpeech(text, { rate, gender, onEnd } = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
    onEnd?.();
    return false;
  }

  const synth = window.speechSynthesis;
  const targetGender = gender || getSpeechSettings().voiceGender;
  const targetRate = typeof rate === 'number' ? rate : getSpeechSettings().rate;

  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'zh-CN';
  utter.rate = targetRate;
  utter.pitch = targetGender === 'male' ? 0.88 : 1.06;
  utter.volume = 1;

  const voice = pickBestChineseVoice(targetGender);
  if (voice) {
    utter.voice = voice;
  }

  utter.onend = () => {
    activeUtterance = null;
    onEnd?.();
  };
  utter.onerror = () => {
    activeUtterance = null;
    onEnd?.();
  };

  activeUtterance = utter;
  synth.speak(utter);
  return true;
}

export function speakChinese(text, options = {}) {
  const normalized =
    typeof options === 'number' ? { rate: options } : options || {};
  const { rate, gender, onEnd } = normalized;
  const cleanText = String(text || '').trim();
  if (!cleanText || typeof window === 'undefined') {
    onEnd?.();
    return false;
  }

  unlockChineseAudio();
  stopCurrentAudio();
  const token = ++currentPlayToken;

  const settings = getSpeechSettings();
  const targetGender = gender === 'male' || gender === 'female' ? gender : settings.voiceGender;
  const targetRate = typeof rate === 'number' ? rate : settings.rate;

  const sprite = resolveSpriteEntry(cleanText, targetGender);
  const ctx = getAudioContext();

  if (sprite && ctx) {
    loadPackBuffer(sprite.url)
      .then((buffer) => {
        if (token !== currentPlayToken) return;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.value = targetRate;
        source.connect(ctx.destination);
        source.onended = () => {
          if (activeSource === source) activeSource = null;
          if (token === currentPlayToken) onEnd?.();
        };
        activeSource = source;
        // Start slightly inside safe bounds and play exact duration (+20ms tail buffer)
        const safeOffset = Math.max(0, sprite.start);
        const safeDur = Math.max(0.05, Math.min(sprite.duration + 0.02, buffer.duration - safeOffset));
        source.start(0, safeOffset, safeDur);
      })
      .catch(() => {
        if (token === currentPlayToken) {
          speakWithWebSpeech(cleanText, { rate: targetRate, gender: targetGender, onEnd });
        }
      });
    return true;
  }

  return speakWithWebSpeech(cleanText, { rate: targetRate, gender: targetGender, onEnd });
}

export function stopSpeaking() {
  currentPlayToken++;
  stopCurrentAudio();
}
